//! La fuente del marco del compositor (#314).
//!
//! Bajo XWayland el marco del sistema (X) no es el marco del compositor: el
//! desplazamiento medido es de 4480 px en x (medido el 2026-11-27) y cambia
//! durante la sesión, así que se mide en cada comprobación.
//!
//! El compositor se elige **por capacidad**, no por su nombre: donde no hay
//! uno, `Unavailable` responde `None` en todo y la regla sigue decidiendo en
//! el marco del sistema (degradación).

use crate::visibility::{Monitor, Rect};

/// La clase de las ventanas de la app: el compositor las distingue por ella.
pub const APP_CLASS: &str = "Quorb";

/// El marco del compositor: los monitores que ve la persona y dónde está
/// nuestra ventana.
///
/// Es **una** capacidad, no un catálogo: el que sabe contestarla es el
/// compositor que haya (aquí, Hyprland).
pub trait CompositorFrame: Send + Sync {
    /// Los monitores en el marco del compositor (píxeles físicos con escala 1:
    /// el caso medido).
    fn monitors(&self) -> Option<Vec<Monitor>>;
    /// La posición de una ventana propia en el marco del compositor.
    ///
    /// `class` y el tamaño la identifican: si hay varias con la misma clase y
    /// tamaño, no se adivina (`None`).
    fn window_position(&self, class: &str, width: u32, height: u32) -> Option<(i32, i32)>;
}

/// Sin compositor: la degradación (responde `None` en todo).
pub struct Unavailable;

impl CompositorFrame for Unavailable {
    fn monitors(&self) -> Option<Vec<Monitor>> {
        None
    }

    fn window_position(&self, _class: &str, _width: u32, _height: u32) -> Option<(i32, i32)> {
        None
    }
}

/// La pantalla del compositor que tiene la ventana ahora mismo: la de más
/// solape. `None` si la ventana está en el vacío o no hay compositor.
// Es la capacidad que usará la observación de la dueña.
#[allow(dead_code)]
pub fn window_owner(
    frame: &dyn CompositorFrame,
    class: &str,
    width: u32,
    height: u32,
) -> Option<String> {
    let monitors = frame.monitors()?;
    let (x, y) = frame.window_position(class, width, height)?;
    let rect = crate::visibility::Rect::new(x, y, width, height);
    crate::visibility::owner_of(&rect, &monitors).and_then(|m| m.name.clone())
}

/// El desplazamiento entre los dos marcos, **medido**.
///
/// La convención es una sola: `desplazamiento = sistema − compositor`.
///
/// No se cachea: cambia durante la sesión (medido: 4480, luego 0, luego 4480
/// otra vez, con el layout de monitores idéntico).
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

/// Los dos marcos a la vez: los monitores del sistema y los del compositor.
///
/// La comparación va en el marco del compositor y la vuelta al del sistema usa
/// el desplazamiento **medido** de la ventana (un corrimiento global): un
/// desplazamiento por monitor es una foto de otra sesión.
pub struct Frames<'a> {
    /// Los monitores del sistema operativo (el marco de la petición).
    pub system: &'a [Monitor],
    /// Los monitores del compositor (el marco de lo que se ve).
    pub compositor: &'a [Monitor],
}

impl<'a> Frames<'a> {
    pub fn new(system: &'a [Monitor], compositor: &'a [Monitor]) -> Self {
        Self { system, compositor }
    }
    /// Las pantallas del compositor que se pueden **alcanzar**: las que,
    /// trasladadas al marco del sistema con el desplazamiento **medido**,
    /// caen dentro de alguna pantalla del sistema.
    ///
    /// Es la lista contra la que se recorta: mandar la ventana a una
    /// inalcanzable la dejaría en el vacío.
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

/// El marco del compositor disponible: se pregunta si hay uno que conteste el
/// marco del usuario. Donde no lo hay, [`Unavailable`] responde `None` en todo.
pub fn frame() -> Box<dyn CompositorFrame> {
    if let Some(hyprland) = hyprland::available() {
        return Box::new(hyprland);
    }
    Box::new(Unavailable)
}

/// Bound on each compositor query: placement waits on it, so a compositor
/// that does not answer in time counts as "no compositor" (#314).
pub(crate) const HYPRCTL_TIMEOUT: std::time::Duration = std::time::Duration::from_millis(750);

/// Runs a compositor query with a hard time bound (the same runner as the
/// tray probes in `wm_compat`); any failure or timeout is `None`.
pub(crate) fn run_bounded(
    program: &str,
    args: &[&str],
    timeout: std::time::Duration,
) -> Option<String> {
    let output = crate::cli_process::run_inherited_env(program, args, timeout).ok()?;
    (output.code == 0).then_some(output.stdout)
}

/// What the rule needs from the compositor for one decision.
pub(crate) struct Observation {
    pub monitors: Option<Vec<Monitor>>,
    pub window_position: Option<(i32, i32)>,
}

/// Reads the compositor frame off the async workers (`spawn_blocking`): the
/// queries block, even if bounded.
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

/// La implementación de referencia para Linux: Hyprland (`hyprctl monitors -j`
/// y `hyprctl clients -j`).
mod hyprland {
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
    }

    fn run(args: &[&str]) -> Option<String> {
        super::run_bounded("hyprctl", args, super::HYPRCTL_TIMEOUT)
    }

    fn monitors() -> Option<Vec<Monitor>> {
        let raw = run(&["monitors", "-j"])?;
        let list: Vec<MonitorJson> = serde_json::from_str(&raw).ok()?;
        let monitors: Vec<Monitor> = list
            .into_iter()
            .map(|m| Monitor {
                name: Some(m.name),
                rect: Rect::new(m.x as i32, m.y as i32, m.width as u32, m.height as u32),
            })
            .collect();
        if monitors.is_empty() {
            None
        } else {
            Some(monitors)
        }
    }

    /// ¿Contesta el compositor?
    pub fn available() -> Option<Hyprland> {
        monitors().map(|monitors| Hyprland { monitors })
    }

    impl CompositorFrame for Hyprland {
        fn monitors(&self) -> Option<Vec<Monitor>> {
            Some(self.monitors.clone())
        }

        fn window_position(&self, class: &str, width: u32, height: u32) -> Option<(i32, i32)> {
            let raw = run(&["clients", "-j"])?;
            let clients: Vec<ClientJson> = serde_json::from_str(&raw).ok()?;
            let mut found = clients.iter().filter(|c| {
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
