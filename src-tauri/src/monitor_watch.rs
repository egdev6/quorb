//! Vigilancia de monitores (#314): emite `monitors-changed` sólo cuando la
//! firma completa cambia; el temporizador de 5 s es la red de seguridad.

use crate::WIDGET;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager, WebviewWindow};

pub(crate) const EVENT: &str = "monitors-changed";
pub(crate) const POLL: Duration = Duration::from_secs(5);

#[derive(Clone, Debug, PartialEq)]
pub(crate) struct MonitorSignature {
    name: String,
    rect: (i32, i32, u32, u32),
    work_area: (i32, i32, u32, u32),
    scale_bits: u64,
}

impl MonitorSignature {
    pub(crate) fn new(
        name: String,
        rect: (i32, i32, u32, u32),
        work_area: (i32, i32, u32, u32),
        scale: f64,
    ) -> Self {
        Self {
            name,
            rect,
            work_area,
            // Bits: la firma compara sin depender de la igualdad de flotantes.
            scale_bits: scale.to_bits(),
        }
    }
}

#[derive(Default)]
pub(crate) struct ChangeGate {
    last: Option<Vec<MonitorSignature>>,
}

impl ChangeGate {
    pub(crate) fn observe(&mut self, now: Vec<MonitorSignature>) -> bool {
        match &self.last {
            None => {
                self.last = Some(now);
                false
            }
            Some(last) if *last == now => false,
            Some(_) => {
                self.last = Some(now);
                true
            }
        }
    }
}

static GATE: Mutex<ChangeGate> = Mutex::new(ChangeGate { last: None });
static STARTED: AtomicBool = AtomicBool::new(false);

/// `notify` corre fuera del candado: un receptor lento no frena otras revisiones.
pub(crate) fn check_and_notify(
    gate: &Mutex<ChangeGate>,
    read: impl FnOnce() -> Option<Vec<MonitorSignature>>,
    notify: impl FnOnce(),
) {
    // La lectura va bajo el candado: dos revisiones a la vez no pueden pisar una
    // lectura nueva con una vieja. Una lectura fallida no emite ni mueve la base.
    let changed = {
        let mut locked = gate.lock().unwrap_or_else(|e| e.into_inner());
        let Some(now) = read() else { return };
        locked.observe(now)
    };
    if changed {
        notify();
    }
}

fn read_signature(window: &WebviewWindow) -> Option<Vec<MonitorSignature>> {
    let monitors = window.available_monitors().ok()?;
    Some(
        monitors
            .iter()
            .map(|m| {
                let position = m.position();
                let size = m.size();
                let work = m.work_area();
                MonitorSignature::new(
                    m.name().cloned().unwrap_or_default(),
                    (position.x, position.y, size.width, size.height),
                    (
                        work.position.x,
                        work.position.y,
                        work.size.width,
                        work.size.height,
                    ),
                    m.scale_factor(),
                )
            })
            .collect(),
    )
}

/// Único camino de revisión: eventos y temporizador pasan por la misma puerta.
/// Bloquea hasta que el hilo de UI responde: se llama desde `spawn_blocking`.
pub(crate) fn recheck(app: &AppHandle) {
    let Some(window) = app.get_webview_window(WIDGET) else {
        return;
    };
    check_and_notify(
        &GATE,
        || read_signature(&window),
        || {
            if let Err(e) = app.emit(EVENT, ()) {
                eprintln!("quorb: no pude avisar de monitores cambiados: {e}");
            }
        },
    );
}

/// El socket puede avisar antes de que GDK actualice su lista; la firma filtra reintentos.
#[cfg(target_os = "linux")]
fn recheck_after_event(app: AppHandle) {
    tauri::async_runtime::spawn(async move {
        // Esperas acumuladas: revisa a los 0, 0,5 y 2 s del evento.
        for ms in [0u64, 500, 1500] {
            tokio::time::sleep(Duration::from_millis(ms)).await;
            let tick = app.clone();
            let _ = tauri::async_runtime::spawn_blocking(move || recheck(&tick)).await;
        }
    });
}

#[cfg(target_os = "linux")]
fn connect_display_events(app: &AppHandle) {
    let app = app.clone();
    if let Err(e) = app.clone().run_on_main_thread(move || {
        let Some(display) = gtk::gdk::Display::default() else {
            eprintln!("quorb: no hay display GDK; los monitores se revisan cada 5 s");
            return;
        };
        // En el hilo de UI no se consulta a Tauri (esperaría a ese mismo hilo):
        // sólo se programa la revisión.
        let added_app = app.clone();
        display.connect_monitor_added(move |_, _| {
            let app = added_app.clone();
            tauri::async_runtime::spawn_blocking(move || recheck(&app));
        });
        let removed_app = app;
        display.connect_monitor_removed(move |_, _| {
            let app = removed_app.clone();
            tauri::async_runtime::spawn_blocking(move || recheck(&app));
        });
    }) {
        eprintln!("quorb: no pude conectar las señales de monitor: {e}");
    }
}

pub(crate) fn start(app: AppHandle) {
    if STARTED.swap(true, Ordering::SeqCst) {
        return;
    }
    #[cfg(target_os = "linux")]
    connect_display_events(&app);
    #[cfg(target_os = "linux")]
    crate::hyprland_events::start({
        let app = app.clone();
        move || recheck_after_event(app.clone())
    });
    tauri::async_runtime::spawn(async move {
        while app.get_webview_window(WIDGET).is_none() {
            tokio::time::sleep(Duration::from_secs(1)).await;
        }
        // La primera pasada sólo fija la base, tomada en cuanto existe la ventana.
        loop {
            let tick = app.clone();
            let _ = tauri::async_runtime::spawn_blocking(move || recheck(&tick)).await;
            tokio::time::sleep(POLL).await;
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::Cell;
    use std::sync::Mutex;

    /// Firma base para cambiar una sola dimensión por caso.
    fn signature(
        name: &str,
        rect: (i32, i32, u32, u32),
        work_area: (i32, i32, u32, u32),
        scale: f64,
    ) -> MonitorSignature {
        MonitorSignature::new(name.to_string(), rect, work_area, scale)
    }

    fn base() -> MonitorSignature {
        signature("DP-1", (0, 0, 1920, 1080), (0, 0, 1920, 1040), 1.0)
    }

    fn hdmi() -> MonitorSignature {
        signature("HDMI-1", (0, 0, 1920, 1080), (0, 0, 1920, 1040), 1.0)
    }

    /// La firma compara nombre, rect, área de trabajo y escala: cada uno solo
    /// ya la hace distinta y números iguales son iguales.
    #[test]
    fn monitor_signature_compares_every_dimension() {
        let rect: (i32, i32, u32, u32) = (0, 0, 1920, 1080);
        let work: (i32, i32, u32, u32) = (0, 0, 1920, 1040);
        let moved: (i32, i32, u32, u32) = (1, 0, 1920, 1080);
        let shrunk: (i32, i32, u32, u32) = (0, 0, 1920, 1000);
        let d = |rect, work, scale| signature("DP-1", rect, work, scale);
        let cases = [
            ("equal", base(), base(), false),
            ("name", base(), hdmi(), true),
            ("rect", base(), d(moved, work, 1.0), true),
            ("work area", base(), d(rect, shrunk, 1.0), true),
            ("scale", base(), d(rect, work, 1.5), true),
        ];
        for (case, left, right, differ) in cases {
            assert_eq!(left != right, differ, "caso: {case}");
        }
    }

    #[test]
    fn gate_first_observation_only_records() {
        let mut gate = ChangeGate::default();
        assert!(!gate.observe(vec![base()]));
    }

    #[test]
    fn gate_same_observation_does_not_notify() {
        let mut gate = ChangeGate::default();
        assert!(!gate.observe(vec![base()]));
        assert!(!gate.observe(vec![base()]));
    }

    #[test]
    fn gate_different_observation_notifies_and_becomes_baseline() {
        let mut gate = ChangeGate::default();
        gate.observe(vec![base()]);
        let other = hdmi();
        assert!(gate.observe(vec![other.clone()]));
        assert!(!gate.observe(vec![other]));
    }

    #[test]
    fn gate_alternating_observations_notify_each_change() {
        let mut gate = ChangeGate::default();
        let a = vec![base()];
        let b = vec![hdmi()];
        assert!(!gate.observe(a.clone()));
        assert!(gate.observe(b));
        assert!(gate.observe(a));
    }

    #[test]
    fn check_and_notify_first_read_does_not_notify() {
        let gate = Mutex::new(ChangeGate::default());
        let calls = Cell::new(0);
        check_and_notify(&gate, || Some(vec![base()]), || calls.set(calls.get() + 1));
        assert_eq!(calls.get(), 0);
    }

    #[test]
    fn check_and_notify_unchanged_does_not_notify() {
        let gate = Mutex::new(ChangeGate::default());
        check_and_notify(&gate, || Some(vec![base()]), || {});
        let calls = Cell::new(0);
        check_and_notify(&gate, || Some(vec![base()]), || calls.set(calls.get() + 1));
        assert_eq!(calls.get(), 0);
    }

    #[test]
    fn check_and_notify_changed_notifies_once() {
        let gate = Mutex::new(ChangeGate::default());
        check_and_notify(&gate, || Some(vec![base()]), || {});
        let calls = Cell::new(0);
        check_and_notify(&gate, || Some(vec![hdmi()]), || calls.set(calls.get() + 1));
        check_and_notify(&gate, || Some(vec![hdmi()]), || calls.set(calls.get() + 1));
        assert_eq!(calls.get(), 1);
    }

    #[test]
    fn check_and_notify_failed_read_does_not_notify_or_move_baseline() {
        let gate = Mutex::new(ChangeGate::default());
        check_and_notify(&gate, || Some(vec![base()]), || {});
        let calls = Cell::new(0);
        check_and_notify(&gate, || None, || calls.set(calls.get() + 1));
        check_and_notify(&gate, || Some(vec![base()]), || calls.set(calls.get() + 1));
        assert_eq!(calls.get(), 0);
    }

    /// La lectura va bajo el candado: una lectura vieja no pisa a una nueva.
    #[test]
    fn check_and_notify_reads_while_holding_the_lock() {
        let gate = Mutex::new(ChangeGate::default());
        let held = Cell::new(false);
        check_and_notify(
            &gate,
            || {
                held.set(gate.try_lock().is_err());
                Some(vec![base()])
            },
            || {},
        );
        assert!(held.get());
    }

    /// Varios disparadores a la vez emiten una sola vez por un cambio real.
    #[test]
    fn concurrent_checks_notify_once_for_one_change() {
        use std::sync::atomic::AtomicUsize;
        use std::sync::Arc;
        let gate = Arc::new(Mutex::new(ChangeGate::default()));
        check_and_notify(&gate, || Some(vec![base()]), || {});
        let calls = Arc::new(AtomicUsize::new(0));
        let handles: Vec<_> = (0..8)
            .map(|_| {
                let (gate, calls) = (gate.clone(), calls.clone());
                std::thread::spawn(move || {
                    check_and_notify(
                        &gate,
                        || Some(vec![hdmi()]),
                        || {
                            calls.fetch_add(1, Ordering::SeqCst);
                        },
                    )
                })
            })
            .collect();
        for handle in handles {
            handle.join().unwrap();
        }
        assert_eq!(calls.load(Ordering::SeqCst), 1);
    }

    /// Una lista vacía transitoria (desconexión a medias) es un cambio de ida y de vuelta.
    #[test]
    fn check_and_notify_empty_list_is_a_change_both_ways() {
        let gate = Mutex::new(ChangeGate::default());
        check_and_notify(&gate, || Some(vec![base()]), || {});
        let calls = Cell::new(0);
        check_and_notify(&gate, || Some(vec![]), || calls.set(calls.get() + 1));
        check_and_notify(&gate, || Some(vec![base()]), || calls.set(calls.get() + 1));
        assert_eq!(calls.get(), 2);
    }

    #[test]
    fn check_and_notify_notifies_after_releasing_lock() {
        let gate = Mutex::new(ChangeGate::default());
        check_and_notify(&gate, || Some(vec![base()]), || {});
        let unlocked = Cell::new(false);
        check_and_notify(
            &gate,
            || Some(vec![hdmi()]),
            || unlocked.set(gate.try_lock().is_ok()),
        );
        assert!(unlocked.get());
    }
}
