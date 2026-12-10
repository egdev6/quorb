//! La fuente del marco del compositor (#314): bajo XWayland el marco del
//! sistema (X) no es el del compositor, y el desplazamiento cambia durante la
//! sesión: se mide en cada comprobación.

use crate::visibility::{Monitor, Rect};

/// La clase de las ventanas de la app: el compositor las distingue por ella.
pub const APP_CLASS: &str = "Quorb";

/// El marco del compositor: los monitores que ve la persona y dónde está
/// nuestra ventana. Es **una** capacidad, no un catálogo.
pub trait CompositorFrame: Send + Sync {
    fn monitors(&self) -> Option<Vec<Monitor>>;
    /// `class` y el tamaño la identifican: si hay varias, no se adivina (`None`).
    fn window_position(&self, class: &str, width: u32, height: u32) -> Option<(i32, i32)>;
}

pub struct Unavailable;

impl CompositorFrame for Unavailable {
    fn monitors(&self) -> Option<Vec<Monitor>> {
        None
    }

    fn window_position(&self, _class: &str, _width: u32, _height: u32) -> Option<(i32, i32)> {
        None
    }
}

/// El desplazamiento entre los dos marcos, **medido**: `sistema − compositor`.
/// No se cachea: cambia durante la sesión.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Offset {
    pub x: i32,
    pub y: i32,
}

impl Offset {
    pub fn measured(system: (i32, i32), compositor: (i32, i32)) -> Self {
        Self {
            x: system.0 - compositor.0,
            y: system.1 - compositor.1,
        }
    }

    pub fn to_system(self, compositor: (i32, i32)) -> (i32, i32) {
        (compositor.0 + self.x, compositor.1 + self.y)
    }
}

/// Los dos marcos a la vez: el desplazamiento por monitor sería una foto de otra sesión.
pub struct Frames<'a> {
    pub system: &'a [Monitor],
    pub compositor: &'a [Monitor],
}

impl<'a> Frames<'a> {
    pub fn new(system: &'a [Monitor], compositor: &'a [Monitor]) -> Self {
        Self { system, compositor }
    }
    /// Las pantallas que se pueden **alcanzar**: trasladadas al marco del
    /// sistema con el desplazamiento medido, caen dentro de alguna pantalla.
    pub fn reachable(&self, offset: Offset) -> Vec<Monitor> {
        self.compositor
            .iter()
            .filter(|monitor| {
                let moved = Rect::new(
                    monitor.rect.x + offset.x,
                    monitor.rect.y + offset.y,
                    monitor.rect.w,
                    monitor.rect.h,
                );
                self.system
                    .iter()
                    .any(|system| system.rect.contains(&moved))
            })
            .cloned()
            .collect()
    }
}

pub fn frame() -> Box<dyn CompositorFrame> {
    if let Some(hyprland) = hyprland::available() {
        return Box::new(hyprland);
    }
    Box::new(Unavailable)
}

/// Bound on each compositor query: placement waits on it, so a compositor
/// that does not answer in time counts as "no compositor" (#314).
pub(crate) const HYPRCTL_TIMEOUT: std::time::Duration = std::time::Duration::from_millis(750);

pub(crate) fn run_bounded(
    program: &str,
    args: &[&str],
    timeout: std::time::Duration,
) -> Option<String> {
    let output = crate::cli_process::run_inherited_env(program, args, timeout).ok()?;
    (output.code == 0).then_some(output.stdout)
}

pub(crate) struct Observation {
    pub monitors: Option<Vec<Monitor>>,
    pub window_position: Option<(i32, i32)>,
}

/// Reads the compositor frame off the async workers (`spawn_blocking`).
pub(crate) async fn observe(window_size: Option<(u32, u32)>) -> Observation {
    tauri::async_runtime::spawn_blocking(move || {
        let frame = frame();
        Observation {
            monitors: frame.monitors(),
            window_position: window_size.and_then(|(w, h)| frame.window_position(APP_CLASS, w, h)),
        }
    })
    .await
    .unwrap_or(Observation {
        monitors: None,
        window_position: None,
    })
}

pub(crate) mod hyprland {
    use super::{CompositorFrame, Monitor, Rect};
    use serde::Deserialize;

    #[derive(Deserialize)]
    struct MonitorJson {
        name: String,
        x: i64,
        y: i64,
        width: i64,
        height: i64,
    }

    #[derive(Deserialize)]
    struct ClientJson {
        class: String,
        at: (i64, i64),
        size: (i64, i64),
    }

    pub struct Hyprland {
        monitors: Vec<Monitor>,
        clients: Vec<ClientJson>,
    }

    fn run(args: &[&str]) -> Option<String> {
        super::run_bounded("hyprctl", args, super::HYPRCTL_TIMEOUT)
    }

    /// El marco existe sólo si **las dos** consultas responden (#314, S23): a
    /// medias es «sin compositor», no «el compositor no lista nuestra ventana».
    pub(crate) fn from_outputs(monitors: Option<&str>, clients: Option<&str>) -> Option<Hyprland> {
        let raw_monitors = monitors?;
        let raw_clients = clients?;
        let list: Vec<MonitorJson> = serde_json::from_str(raw_monitors).ok()?;
        let monitors: Vec<Monitor> = list
            .into_iter()
            .map(|m| Monitor {
                name: Some(m.name),
                rect: Rect::new(m.x as i32, m.y as i32, m.width as u32, m.height as u32),
            })
            .collect();
        if monitors.is_empty() {
            return None;
        }
        let clients: Vec<ClientJson> = serde_json::from_str(raw_clients).ok()?;
        Some(Hyprland { monitors, clients })
    }

    pub fn available() -> Option<Hyprland> {
        // Sin monitores no hace falta preguntar por los clientes: acota la espera.
        let monitors = run(&["monitors", "-j"])?;
        let clients = run(&["clients", "-j"]);
        from_outputs(Some(&monitors), clients.as_deref())
    }

    impl CompositorFrame for Hyprland {
        fn monitors(&self) -> Option<Vec<Monitor>> {
            Some(self.monitors.clone())
        }

        fn window_position(&self, class: &str, width: u32, height: u32) -> Option<(i32, i32)> {
            let mut found = self.clients.iter().filter(|c| {
                c.class == class && c.size.0 as u32 == width && c.size.1 as u32 == height
            });
            let Some(first) = found.next() else {
                return None;
            };
            if found.next().is_some() {
                return None;
            }
            Some((first.at.0 as i32, first.at.1 as i32))
        }
    }
}
