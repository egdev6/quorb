//! Eventos de monitores de Hyprland (#314): sólo agregados/quitados y recargas
//! de config; posición y resolución sólo las ve el temporizador (y la escala,
//! `ScaleFactorChanged`).

use std::io::{BufRead, BufReader};
use std::os::unix::net::UnixStream;
use std::path::{Path, PathBuf};

const MONITOR_EVENTS: [&str; 5] = [
    "monitoradded",
    "monitoraddedv2",
    "monitorremoved",
    "monitorremovedv2",
    "configreloaded",
];

pub(crate) fn socket_path(runtime_dir: Option<&str>, signature: Option<&str>) -> Option<PathBuf> {
    let runtime_dir = runtime_dir.filter(|s| !s.is_empty())?;
    let signature = signature.filter(|s| !s.is_empty())?;
    Some(PathBuf::from(format!(
        "{runtime_dir}/hypr/{signature}/.socket2.sock"
    )))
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

pub(crate) fn connect_and_forward(path: &Path, on_event: impl FnMut()) -> std::io::Result<()> {
    let stream = UnixStream::connect(path)?;
    forward_monitor_events(BufReader::new(stream), on_event);
    Ok(())
}

pub(crate) fn start(on_event: impl Fn() + Send + 'static) {
    let runtime_dir = std::env::var("XDG_RUNTIME_DIR").ok();
    let signature = std::env::var("HYPRLAND_INSTANCE_SIGNATURE").ok();
    let Some(path) = socket_path(runtime_dir.as_deref(), signature.as_deref()) else {
        return;
    };
    let spawned = std::thread::Builder::new()
        .name("hyprland-events".into())
        .spawn(move || {
            let reason = connect_and_forward(&path, move || on_event())
                .map_or_else(|e| format!("sin conexión: {e}"), |_| "cerrado".to_string());
            eprintln!("quorb: Hyprland: {reason}; sólo quedan GDK y el temporizador");
        });
    // Sin hilo no hay reintento posible: una sola línea y sigue GDK + temporizador.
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

    #[test]
    fn socket_path_builds_path_and_rejects_missing_parts() {
        assert_eq!(
            socket_path(Some("/run/user/1000"), Some("sig1")),
            Some(PathBuf::from("/run/user/1000/hypr/sig1/.socket2.sock"))
        );
        for (rt, sig) in [
            (None, Some("sig1")),
            (Some("/run"), None),
            (Some(""), Some("sig1")),
            (Some("/run"), Some("")),
        ] {
            assert_eq!(socket_path(rt, sig), None, "{rt:?} {sig:?}");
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
        let path = std::env::temp_dir().join(format!("quorb-hypr-{}.sock", std::process::id()));
        let _ = std::fs::remove_file(&path);
        let listener = UnixListener::bind(&path).unwrap();
        let server = std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            let payload = b"monitoradded>>X\nworkspace>>1\nconfigreloaded>>\n";
            stream.write_all(payload).unwrap();
        });
        let calls = Cell::new(0);
        let result = connect_and_forward(&path, || calls.set(calls.get() + 1));
        let _ = std::fs::remove_file(&path);
        assert!(result.is_ok(), "connect_and_forward: {result:?}");
        server.join().unwrap();
        assert_eq!(calls.get(), 2);
    }
}
