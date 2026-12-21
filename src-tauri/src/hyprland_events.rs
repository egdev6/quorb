//! Eventos de monitores de Hyprland (#314): sólo agregados/quitados y recargas
//! de config; posición y resolución sólo las ve el temporizador (y la escala,
//! `ScaleFactorChanged`).

use std::io::{BufRead, BufReader};
use std::os::unix::net::UnixStream;
use std::path::{Path, PathBuf};
use std::time::Duration;

const MONITOR_EVENTS: [&str; 5] = [
    "monitoradded",
    "monitoraddedv2",
    "monitorremoved",
    "monitorremovedv2",
    "configreloaded",
];

/// Espera entre reintentos: el socket puede no existir todavía o cerrarse.
const RETRY_DELAY: Duration = Duration::from_secs(5);

/// Candidatos en orden: `$XDG_RUNTIME_DIR` y, si no está, el `/tmp/hypr` histórico.
pub(crate) fn socket_candidates(
    runtime_dir: Option<&str>,
    signature: Option<&str>,
) -> Vec<PathBuf> {
    let Some(signature) = signature.filter(|s| !s.is_empty()) else {
        return Vec::new();
    };
    let mut paths = Vec::new();
    if let Some(runtime_dir) = runtime_dir.filter(|s| !s.is_empty()) {
        paths.push(PathBuf::from(format!(
            "{runtime_dir}/hypr/{signature}/.socket2.sock"
        )));
    }
    paths.push(PathBuf::from(format!(
        "/tmp/hypr/{signature}/.socket2.sock"
    )));
    paths
}

pub(crate) fn is_monitor_event(line: &str) -> bool {
    line.split_once(">>")
        .is_some_and(|(name, _)| MONITOR_EVENTS.contains(&name))
}

pub(crate) fn forward_monitor_events(reader: impl BufRead, mut on_event: impl FnMut()) {
    for line in reader.split(b'\n') {
        let Ok(line) = line else { break };
        // lossy: una línea con UTF-8 inválido no corta el resto.
        if is_monitor_event(&String::from_utf8_lossy(&line)) {
            on_event();
        }
    }
}

pub(crate) fn connect_and_forward(
    path: &Path,
    on_connect: impl FnOnce(),
    on_event: impl FnMut(),
) -> std::io::Result<()> {
    let stream = UnixStream::connect(path)?;
    on_connect();
    forward_monitor_events(BufReader::new(stream), on_event);
    Ok(())
}

/// Aviso de la reconexión; `start` lo escribe en stderr (el texto vive allí, en el log).
#[derive(Debug, PartialEq)]
pub(crate) enum Notice {
    Closed,
    ConnectFailed(String),
}

/// Atiende el socket y reintenta si se cierra o no existe; `wait` falso termina.
/// Avisa por `report` sólo cuando cambia el estado: una conexión viva que se cierra
/// siempre, y un fallo de conexión una vez mientras se repita el mismo error (un
/// archivo de socket huérfano no genera un aviso cada 5 s). Si el archivo desaparece,
/// el siguiente fallo vuelve a avisarse.
pub(crate) fn forward_with_retry(
    candidates: &[PathBuf],
    on_event: impl Fn(),
    wait: impl Fn() -> bool,
    mut report: impl FnMut(Notice),
) {
    let mut last_error: Option<String> = None;
    let mut connected_before = false;
    loop {
        if let Some(path) = candidates.iter().find(|p| p.exists()) {
            match connect_and_forward(
                path,
                || {
                    if connected_before {
                        on_event();
                    }
                    connected_before = true;
                },
                || on_event(),
            ) {
                Ok(()) => {
                    report(Notice::Closed);
                    last_error = None;
                }
                Err(e) => {
                    let msg = e.to_string();
                    if last_error.as_deref() != Some(msg.as_str()) {
                        report(Notice::ConnectFailed(msg.clone()));
                        last_error = Some(msg);
                    }
                }
            }
        } else {
            last_error = None;
        }
        if !wait() {
            return;
        }
    }
}

pub(crate) fn start(on_event: impl Fn() + Send + 'static) {
    let runtime_dir = std::env::var("XDG_RUNTIME_DIR").ok();
    let signature = std::env::var("HYPRLAND_INSTANCE_SIGNATURE").ok();
    let candidates = socket_candidates(runtime_dir.as_deref(), signature.as_deref());
    if candidates.is_empty() {
        return;
    }
    // Hilo desacoplado a propósito: se descarta el JoinHandle y el bucle vive hasta
    // que termina el proceso; no hay cierre ordenado porque sólo espera y duerme,
    // y el sistema operativo lo termina al salir.
    let spawned = std::thread::Builder::new()
        .name("hyprland-events".into())
        .spawn(move || {
            forward_with_retry(
                &candidates,
                || on_event(),
                || {
                    std::thread::sleep(RETRY_DELAY);
                    true
                },
                |notice| match notice {
                    Notice::Closed => {
                        eprintln!("quorb: Hyprland cerró el socket de eventos; se reconecta")
                    }
                    Notice::ConnectFailed(e) => {
                        eprintln!("quorb: no pude conectar al socket de Hyprland: {e}")
                    }
                },
            );
        });
    // Sin hilo siguen GDK y el temporizador.
    if let Err(e) = spawned {
        eprintln!("quorb: no pude escuchar los eventos de Hyprland: {e}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::io::{Cursor, Write};
    use std::os::unix::net::UnixListener;
    use std::path::PathBuf;
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::sync::mpsc;
    use std::time::Duration;

    /// Ruta corta para el socket de prueba: `sun_path` admite 108 bytes.
    fn short_sock(tag: &str) -> PathBuf {
        let name = format!("q{}-{tag}.sock", std::process::id());
        let dir = std::env::temp_dir();
        let base = if dir.as_os_str().len() + name.len() + 1 > 100 {
            PathBuf::from("/tmp")
        } else {
            dir
        };
        base.join(name)
    }

    #[test]
    fn socket_candidates_tries_runtime_dir_then_the_legacy_path() {
        assert_eq!(
            socket_candidates(Some("/run/user/1000"), Some("sig1")),
            vec![
                PathBuf::from("/run/user/1000/hypr/sig1/.socket2.sock"),
                PathBuf::from("/tmp/hypr/sig1/.socket2.sock"),
            ]
        );
        // Sin XDG_RUNTIME_DIR sólo queda la ruta histórica.
        assert_eq!(
            socket_candidates(None, Some("sig1")),
            vec![PathBuf::from("/tmp/hypr/sig1/.socket2.sock")]
        );
        assert_eq!(
            socket_candidates(Some(""), Some("sig1")),
            vec![PathBuf::from("/tmp/hypr/sig1/.socket2.sock")]
        );
        for (rt, sig) in [(None, None), (Some("/run"), None), (Some("/run"), Some(""))] {
            assert!(socket_candidates(rt, sig).is_empty(), "{rt:?} {sig:?}");
        }
    }

    /// Sólo los cinco eventos exactos de monitores, con `>>`.
    #[test]
    fn is_monitor_event_accepts_only_monitor_names() {
        for (line, expected) in [
            ("monitoradded>>HDMI-A-1", true),
            ("monitoraddedv2>>1,HDMI-A-1,desc", true),
            ("monitorremoved>>DP-1", true),
            ("monitorremovedv2>>2,DP-1,desc", true),
            ("configreloaded>>", true),
            ("workspace>>1", false),
            ("focusedmon>>eDP-1,1", false),
            ("activewindow>>x", false),
            ("", false),
            ("monitoradded", false),
            ("monitoraddedx>>y", false),
        ] {
            assert_eq!(is_monitor_event(line), expected, "línea: {line:?}");
        }
    }

    /// Basura y una línea con UTF-8 inválido no cortan el resto.
    #[test]
    fn forward_monitor_events_skips_noise_and_invalid_utf8() {
        let mut bytes = b"mkdir>>/tmp\nmonitoradded>>X\n".to_vec();
        bytes.extend_from_slice(&[0xff, 0xfe, b'\n']);
        bytes.extend_from_slice(b"workspace>>1\nconfigreloaded>>\nmonitorremoved>>Y\n");
        let mut calls = 0;
        forward_monitor_events(Cursor::new(bytes), || calls += 1);
        assert_eq!(calls, 3);
    }

    /// El nombre es lo anterior al primer `>>`; datos con `>>` o `\r` no lo cambian.
    #[test]
    fn is_monitor_event_uses_first_separator() {
        for (line, expected) in [
            ("monitoradded>>a>>b", true),
            ("monitoradded>>", true),
            ("configreloaded>>\r", true),
            ("activewindow>>kitty,monitoradded>>x", false),
        ] {
            assert_eq!(is_monitor_event(line), expected, "línea: {line:?}");
        }
    }

    /// Un error de lectura termina el bucle: seguir giraría sin parar sobre un error persistente.
    #[test]
    fn forward_monitor_events_stops_on_read_error() {
        struct Failing;
        impl std::io::Read for Failing {
            fn read(&mut self, _: &mut [u8]) -> std::io::Result<usize> {
                Err(std::io::Error::other("x"))
            }
        }
        let reader = std::io::Read::chain(Cursor::new(b"monitoradded>>X\n".to_vec()), Failing);
        let mut calls = 0;
        forward_monitor_events(BufReader::new(reader), || calls += 1);
        assert_eq!(calls, 1);
    }

    /// Un socket Unix real: dos eventos entre tres líneas y fin de stream.
    #[test]
    fn connect_and_forward_reads_from_unix_socket() {
        let path = short_sock("conn");
        let _ = std::fs::remove_file(&path);
        let listener = UnixListener::bind(&path).unwrap();
        let server = std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            let payload = b"monitoradded>>X\nworkspace>>1\nconfigreloaded>>\n";
            stream.write_all(payload).unwrap();
        });
        let calls = Cell::new(0);
        let result = connect_and_forward(&path, || {}, || calls.set(calls.get() + 1));
        let _ = std::fs::remove_file(&path);
        assert!(result.is_ok(), "connect_and_forward: {result:?}");
        server.join().unwrap();
        assert_eq!(calls.get(), 2);
    }

    /// Tras cerrarse el socket se reconecta y el siguiente evento llega igual.
    #[test]
    fn forward_with_retry_reconnects_after_the_socket_closes() {
        let path = short_sock("retry");
        let _ = std::fs::remove_file(&path);
        let listener = UnixListener::bind(&path).unwrap();
        let (tx, rx) = mpsc::channel::<()>();
        let stop = AtomicBool::new(false);
        let candidate = path.clone();
        std::thread::scope(|scope| {
            let handle = scope.spawn(|| {
                forward_with_retry(
                    &[candidate],
                    || {
                        let _ = tx.send(());
                    },
                    || {
                        std::thread::sleep(Duration::from_millis(5));
                        !stop.load(Ordering::Relaxed)
                    },
                    |_| {},
                );
            });
            let (mut first, _) = listener.accept().unwrap();
            first.write_all(b"monitoradded>>A\n").unwrap();
            drop(first);
            let (mut second, _) = listener.accept().unwrap();
            second.write_all(b"monitorremoved>>A\n").unwrap();
            assert!(rx.recv_timeout(Duration::from_secs(5)).is_ok());
            assert!(rx.recv_timeout(Duration::from_secs(5)).is_ok());
            stop.store(true, Ordering::Relaxed);
            drop(second);
            handle.join().unwrap();
        });
        let _ = std::fs::remove_file(&path);
    }

    /// Al reconectar se revisan los monitores una vez; la primera conexión no avisa.
    #[test]
    fn forward_with_retry_checks_monitors_once_after_reconnecting() {
        let path = short_sock("review");
        let _ = std::fs::remove_file(&path);
        let listener = UnixListener::bind(&path).unwrap();
        let (tx, rx) = mpsc::channel::<()>();
        let stop = AtomicBool::new(false);
        let candidate = path.clone();
        std::thread::scope(|scope| {
            let handle = scope.spawn(|| {
                forward_with_retry(
                    &[candidate],
                    || {
                        let _ = tx.send(());
                    },
                    || {
                        std::thread::sleep(Duration::from_millis(5));
                        !stop.load(Ordering::Relaxed)
                    },
                    |_| {},
                );
            });
            let (first, _) = listener.accept().unwrap();
            drop(first);
            let (second, _) = listener.accept().unwrap();
            let checked = rx.recv_timeout(Duration::from_secs(2)).is_ok();
            stop.store(true, Ordering::Relaxed);
            drop(second);
            handle.join().unwrap();
            assert!(checked, "debe revisar los monitores al reconectar");
        });
        let _ = std::fs::remove_file(&path);
        assert_eq!(rx.try_iter().count(), 0, "no debe haber eventos extra");
    }

    /// Hyprland caído con el archivo del socket aún en disco: el mismo error no se
    /// repite en cada reintento, se avisa una sola vez.
    #[test]
    fn forward_with_retry_reports_a_persistent_failure_once() {
        let path = short_sock("stale");
        let _ = std::fs::remove_file(&path);
        std::fs::write(&path, b"").unwrap();
        let rounds = Cell::new(0);
        let mut reports: Vec<Notice> = Vec::new();
        forward_with_retry(
            std::slice::from_ref(&path),
            || {},
            || {
                rounds.set(rounds.get() + 1);
                rounds.get() < 4
            },
            |notice| reports.push(notice),
        );
        let _ = std::fs::remove_file(&path);
        assert_eq!(rounds.get(), 4, "el bucle reintentó cuatro veces");
        assert_eq!(reports.len(), 1, "avisos: {reports:?}");
        assert!(matches!(reports[0], Notice::ConnectFailed(_)));
    }

    /// Si el archivo desaparece y vuelve a fallar, es otro estado: se avisa de nuevo.
    #[test]
    fn forward_with_retry_reports_again_after_the_socket_file_disappears() {
        let path = short_sock("flap");
        let _ = std::fs::remove_file(&path);
        std::fs::write(&path, b"").unwrap();
        let rounds = Cell::new(0);
        let mut reports: Vec<Notice> = Vec::new();
        forward_with_retry(
            std::slice::from_ref(&path),
            || {},
            || {
                rounds.set(rounds.get() + 1);
                match rounds.get() {
                    1 => std::fs::remove_file(&path).unwrap(),
                    2 => std::fs::write(&path, b"").unwrap(),
                    _ => {}
                }
                rounds.get() < 3
            },
            |notice| reports.push(notice),
        );
        let _ = std::fs::remove_file(&path);
        assert_eq!(reports.len(), 2, "avisos: {reports:?}");
    }
}
