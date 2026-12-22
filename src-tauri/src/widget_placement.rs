//! Colocación nativa del widget en Linux/X11 (#179).
//!
//! La ventana del widget nace con `resizable: false`; bajo X11 el gestor
//! descarta cualquier resize programático (pistas fijas min=max=320×260) y la
//! tira nunca alcanza el borde del área de trabajo. Este módulo abre el
//! permiso de resize **sólo alrededor del resize programático** y fija la
//! ventana con pistas iguales (`min == max == tamaño de la tira`): el gestor no
//! puede ofrecer otro tamaño y, con el permiso retirado, GTK no muestra cursor
//! de redimensionar ni acepta un arrastre de borde.
//!
//! Lo que conserva el tamaño cuando el permiso se retira es la **petición de
//! tamaño** del widget (`gtk_widget_set_size_request`): al retirar el
//! permiso, GTK recalcula la configuración de la ventana con el tamaño
//! mínimo pedido y el gestor lo respeta (medido: 61×181 sobrevive; sin la
//! petición, la ventana volvía a 320×260).
//!
//! El ciclo es: pedir tamaño → pedir posición → leer lo que concedió el
//! gestor → recolocar con la geometría efectiva → leer de vuelta (el tamaño
//! **y** la posición). El permiso de resize se retira **dentro** de la llamada
//! de tamaño, así que desde el read-back ya nunca está abierto. La
//! visibilidad es del frontend: el backend nunca muestra la ventana. Los
//! read-backs salen de GDK: la señal de visibilidad es
//! `gdk_window_is_viewable()` y el origen sale de `gdk_window_get_origin`
//! (relativo a la raíz). El retorno de esa llamada **no** significa nada
//! (GDK3 lo documenta como «not meaningful, ignore»): la garantía de «hay
//! origen» la da la visibilidad, que ya se consultó antes de leer (#314).

use serde::{Deserialize, Serialize};
#[cfg(target_os = "linux")]
use std::collections::HashMap;
use std::future::Future;
use std::sync::atomic::{AtomicU64, Ordering};
#[cfg(target_os = "linux")]
use std::sync::Mutex;
use std::time::Duration;
#[cfg(target_os = "linux")]
use std::time::Instant;

use crate::detail_geometry::Bounds;

/// Tolerancia al comparar la geometría efectiva con la pedida: el gestor
/// redondea el tamaño lógico a píxeles de dispositivo enteros.
const TOLERANCE: i32 = 1;
/// Lecturas permitidas por fase mientras el gestor se estabiliza.
pub const READS: usize = 4;
/// Espera de estabilización entre lecturas.
pub const SETTLE: Duration = Duration::from_millis(15);
/// Intentos por llamada nativa: una llamada que no se puede confirmar se
/// reintenta una vez y, si tampoco, la colocación informa del fallo.
const CALL_ATTEMPTS: usize = 2;
/// Espera máxima de una llamada al hilo de UI: una colocación no puede
/// quedarse esperando para siempre.
const UI_TIMEOUT: Duration = Duration::from_secs(2);

/// Cómo respondió la superficie nativa a una colocación.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Status {
    /// La geometría efectiva se leyó del compositor y coincide con la pedida.
    Applied,
    /// La solicitud se aplicó pero no se pudo leer (plataformas sin read-back).
    Unverified,
    /// El gestor no concedió la geometría pedida.
    Limited,
    /// La colocación se canceló: otra posterior la sustituyó.
    Superseded,
}

/// Motivo por el que una colocación no pudo verificarse: un **código**, no
/// texto de interfaz (la etiqueta la pone el frontend).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum Reason {
    /// El gestor no concedió el tamaño pedido.
    SizeRefused,
    /// El gestor no colocó la tira donde se pidió.
    PositionRefused,
    /// La ventana todavía no era visible: no hay read-back del compositor.
    NotViewable,
    /// La lectura nativa falló (o la llamada nativa no se pudo confirmar: el
    /// hilo de UI no respondió).
    ReadFailed,
    /// La colocación fue sustituida por otra más reciente.
    Superseded,
}

/// Resultado de una colocación: la geometría que quedó en pantalla.
#[derive(Clone, Debug, Serialize)]
pub struct Report {
    pub status: Status,
    /// La geometría efectiva leída; `None` si no se pudo leer o se canceló.
    pub bounds: Option<Bounds>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub reason: Option<Reason>,
    /// True cuando la geometría viene del read-back del compositor (X11):
    /// sólo esa geometría admite la tolerancia de ±1 px del redondeo; la
    /// pidió (Windows, macOS, Wayland nativo) se compara exacta.
    #[serde(default)]
    pub read_back: bool,
}

pub use crate::visibility::Anchor;

/// La puerta del arrastre (#314): un **plazo**, no una bandera, así que un
/// desarme perdido la caduca sola. El IPC es asíncrono: cada aviso lleva su
/// secuencia y uno más viejo se descarta.
#[derive(Debug, Default)]
struct DragGate {
    deadline: Option<std::time::Instant>,
    seq: u64,
    /// El vigilante de la caducidad tiene dueño único (#314, S4).
    watcher: bool,
}

fn drag_state() -> &'static std::sync::Mutex<DragGate> {
    static STATE: std::sync::OnceLock<std::sync::Mutex<DragGate>> = std::sync::OnceLock::new();
    STATE.get_or_init(|| std::sync::Mutex::new(DragGate::default()))
}

/// La puerta caduca a los 10 s si el front deja de renovarla: un desarme
/// perdido no puede dejar la regla muerta.
pub(crate) const DRAG_GATE_TTL: Duration = Duration::from_secs(10);

#[cfg(test)]
pub(crate) fn arm_drag_until(deadline: std::time::Instant) {
    drag_state()
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .deadline = Some(deadline);
}

/// La puerta la arma el frontend (`set_drag_active`): cada aviso renueva el
/// plazo. Desarmarla reintenta la corrección de cada ventana vigilada.
pub(crate) fn set_dragging(active: bool, seq: u64) {
    let (disarmed, armed) = {
        let mut gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
        if seq < gate.seq {
            return;
        }
        gate.seq = seq;
        let was_armed = gate.deadline.is_some();
        gate.deadline = active.then(|| std::time::Instant::now() + DRAG_GATE_TTL);
        (was_armed && !active, !was_armed && active)
    };
    if disarmed {
        retry_watched_windows();
    }
    #[cfg(target_os = "linux")]
    if armed {
        // La puerta acaba de armarse: su propia caducidad programa el
        // reintento de las ventanas vigiladas (#314, S2).
        watch_gate_expiry();
    }
    #[cfg(not(target_os = "linux"))]
    let _ = armed;
}

/// La escala de la semilla: un número que ningún contador de avisos alcanza.
fn now_in_ms() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

/// La semilla de la secuencia del arrastre (#314, S16): el contador del
/// frontend se reinicia con el webview y el del backend no, así que sin la
/// semilla el primer aviso tras una recarga no se aplicaría.
pub(crate) fn mint_drag_seq() -> u64 {
    mint_drag_seq_at(now_in_ms())
}

/// El seam que permite comprobar el clampeo cuando el reloj salta hacia atrás.
pub(crate) fn mint_drag_seq_at(now_ms: u64) -> u64 {
    let mut gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
    // El clampeo: la semilla nunca baja.
    let seed = now_ms.max(gate.seq.saturating_add(1));
    gate.seq = seed;
    seed
}

#[cfg(test)]
pub(crate) fn drag_gate_seq() -> u64 {
    drag_state().lock().unwrap_or_else(|e| e.into_inner()).seq
}

/// Para las pruebas: los avisos de un test no pueden descartar los del otro.
#[cfg(test)]
pub(crate) fn reset_drag_gate() {
    *drag_state().lock().unwrap_or_else(|e| e.into_inner()) = DragGate::default();
}

/// Si la persona está arrastrando la tira ahora mismo (#314). Es una
/// **consulta pura**: no limpia el plazo ni programa nada.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub(crate) fn dragging() -> bool {
    let gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
    gate.deadline
        .is_some_and(|deadline| std::time::Instant::now() < deadline)
}

#[cfg(target_os = "linux")]
fn system_monitors(window: &tauri::WebviewWindow) -> Option<Vec<crate::visibility::Monitor>> {
    Some(
        window
            .available_monitors()
            .ok()?
            .iter()
            .map(|m| {
                let position = m.position();
                let size = m.size();
                crate::visibility::Monitor {
                    name: m.name().cloned(),
                    rect: crate::visibility::Rect::new(
                        position.x,
                        position.y,
                        size.width,
                        size.height,
                    ),
                }
            })
            .collect(),
    )
}

#[cfg(target_os = "linux")]
async fn read_window_rect(window: &tauri::WebviewWindow) -> Option<crate::visibility::Rect> {
    let scale = window.scale_factor().unwrap_or(1.0);
    let mut surface = UiSurface::new(window.clone(), scale, current_generation()).await;
    let geometry = surface.read_geometry().await.ok()??;
    Some(crate::visibility::Rect::new(
        geometry.origin.0,
        geometry.origin.1,
        geometry.size.0.max(0) as u32,
        geometry.size.1.max(0) as u32,
    ))
}

/// De dónde sale la pantalla de destino (#314): la colocación respeta la
/// elección de la persona; la recuperación vuelve a la pantalla donde el
/// compositor soltó la ventana.
#[cfg(target_os = "linux")]
#[derive(Clone, Copy, PartialEq, Eq)]
enum Destination {
    Chosen,
    FromCompositor,
}

#[cfg(target_os = "linux")]
enum CompositorResult {
    Visible,
    Correct(crate::detail_geometry::Bounds),
    NoScreen,
}

/// El monitor de destino cuando no hay dueña (#314): el destino **no** puede
/// depender del orden de la lista del compositor.
#[cfg(target_os = "linux")]
fn fallback_monitor<'a>(
    rect: &crate::visibility::Rect,
    monitors: &'a [crate::visibility::Monitor],
    chosen: Option<&str>,
) -> Option<&'a crate::visibility::Monitor> {
    crate::visibility::chosen_monitor(chosen, monitors)
        .or_else(|| monitor_with_most_overlap(rect, monitors))
}

/// El monitor de más solape, con un **desempate estable** por nombre (#314):
/// sin él, el destino dependería del orden crudo de la lista.
#[cfg(target_os = "linux")]
fn monitor_with_most_overlap<'a>(
    rect: &crate::visibility::Rect,
    monitors: &'a [crate::visibility::Monitor],
) -> Option<&'a crate::visibility::Monitor> {
    let mut best: Option<(&crate::visibility::Monitor, i64)> = None;
    for monitor in monitors {
        let overlap = monitor.rect.overlap(rect);
        best = match best {
            None => Some((monitor, overlap)),
            Some((best_monitor, best_overlap)) => match overlap.cmp(&best_overlap) {
                std::cmp::Ordering::Greater => Some((monitor, overlap)),
                std::cmp::Ordering::Less => Some((best_monitor, best_overlap)),
                // El desempate: el nombre decide, no el orden de la lista.
                std::cmp::Ordering::Equal => {
                    if monitor_name(monitor) < monitor_name(best_monitor) {
                        Some((monitor, overlap))
                    } else {
                        Some((best_monitor, best_overlap))
                    }
                }
            },
        };
    }
    best.map(|(monitor, _)| monitor)
}

#[cfg(target_os = "linux")]
fn monitor_name(monitor: &crate::visibility::Monitor) -> &str {
    monitor.name.as_deref().unwrap_or("")
}

/// La decisión en el marco del compositor (#314).
/// El desplazamiento entre los dos marcos se **mide** en cada comprobación y
/// los candidatos son las pantallas **alcanzables**: a una inalcanzable la
/// ventana quedaría en el vacío. El destino se busca **en esas**, no en las del
/// sistema.
#[cfg(target_os = "linux")]
fn decide_in_the_compositor(
    requested: crate::visibility::Rect,
    current: crate::visibility::Rect,
    system: &[crate::visibility::Monitor],
    compositor_monitors: &[crate::visibility::Monitor],
    position: (i32, i32),
    anchor: Option<crate::visibility::Anchor>,
    destination: Destination,
    chosen: Option<&str>,
) -> CompositorResult {
    use crate::visibility::{self, Verdict};

    let frames = crate::compositor::Frames::new(system, compositor_monitors);
    let measured = crate::compositor::Offset::measured((current.x, current.y), position);
    let reachable = frames.reachable(measured);
    if reachable.is_empty() {
        return CompositorResult::NoScreen;
    }
    let current_in_compositor =
        crate::visibility::Rect::new(position.0, position.1, current.w, current.h);
    let monitor = match destination {
        // La dueña: la pantalla que contiene la posición observada. En el
        // vacío no hay dueña: el destino es el elegido o el de más solape.
        Destination::FromCompositor => visibility::owner_of(&current_in_compositor, &reachable)
            .or_else(|| fallback_monitor(&current_in_compositor, &reachable, chosen)),
        Destination::Chosen => visibility::chosen_monitor(chosen, &reachable)
            .or_else(|| fallback_monitor(&current_in_compositor, &reachable, chosen)),
    };
    let verdict = match monitor {
        Some(monitor) => visibility::contain(
            &current_in_compositor,
            std::slice::from_ref(monitor),
            anchor,
        ),
        None => crate::visibility::Verdict::NoMonitor,
    };
    match verdict {
        Verdict::Corrected(corrected) => {
            let (x, y) = measured.to_system((corrected.x, corrected.y));
            CompositorResult::Correct(crate::detail_geometry::Bounds {
                x,
                y,
                w: requested.w,
                h: requested.h,
            })
        }
        Verdict::Visible => CompositorResult::Visible,
        Verdict::NoMonitor => CompositorResult::NoScreen,
    }
}

/// La decisión de la regla, sin la ventana: se puede probar sola. Es **pura**:
/// la pregunta «¿manda la persona ahora mismo?» la hace el que la invoca.
#[cfg(target_os = "linux")]
pub(crate) fn decide_visible_bounds(
    requested: crate::visibility::Rect,
    system: &[crate::visibility::Monitor],
    compositor_monitors: Option<&[crate::visibility::Monitor]>,
    current: Option<crate::visibility::Rect>,
    compositor_position: Option<(i32, i32)>,
    anchor: Option<crate::visibility::Anchor>,
    chosen: Option<&str>,
) -> Option<crate::detail_geometry::Bounds> {
    use crate::visibility::{self, Verdict};

    // Con compositor: la comparación va en su marco y la vuelta al del sistema
    // usa el desplazamiento **medido** de esta ventana.
    if let (Some(compositor_monitors), Some(current)) = (compositor_monitors, current) {
        let Some(position) = compositor_position else {
            // «No está en el compositor» no es «está en el vacío».
            return None;
        };
        match decide_in_the_compositor(
            requested,
            current,
            system,
            compositor_monitors,
            position,
            anchor,
            Destination::Chosen,
            chosen,
        ) {
            CompositorResult::Correct(bounds) => return Some(bounds),
            CompositorResult::Visible => return None,
            CompositorResult::NoScreen => {}
        }
    }

    match visibility::contain_in_chosen_monitor(&requested, system, anchor, chosen) {
        Verdict::Visible | Verdict::NoMonitor => None,
        Verdict::Corrected(r) => Some(crate::detail_geometry::Bounds {
            x: r.x,
            y: r.y,
            w: r.w,
            h: r.h,
        }),
    }
}

#[cfg(target_os = "linux")]
struct RuleInputs {
    system: Vec<crate::visibility::Monitor>,
    compositor_monitors: Option<Vec<crate::visibility::Monitor>>,
    current: Option<crate::visibility::Rect>,
    compositor_position: Option<(i32, i32)>,
}
#[cfg(target_os = "linux")]
async fn rule_inputs(window: &tauri::WebviewWindow) -> Option<RuleInputs> {
    let system = system_monitors(window)?;
    let current = read_window_rect(window).await;
    let observation = crate::compositor::observe(current.map(|c| (c.w, c.h))).await;
    Some(RuleInputs {
        system,
        compositor_monitors: observation.monitors,
        current,
        compositor_position: observation.window_position,
    })
}

/// La contención de la ventana, con el monitor que la persona eligió (#314, S3).
#[cfg(target_os = "linux")]
pub(crate) async fn visible_bounds_chosen(
    window: &tauri::WebviewWindow,
    requested: crate::visibility::Rect,
    anchor: Option<crate::visibility::Anchor>,
    chosen: Option<&str>,
) -> Option<crate::detail_geometry::Bounds> {
    // Mientras la persona arrastra, la app no corrige nada (#314): la puerta se mira antes de leer nada.
    if dragging() {
        return None;
    }
    let inputs = rule_inputs(window).await?;
    // Y se vuelve a mirar después de leer: la lectura tarda (el compositor va
    // con límite) y la persona puede agarrar la tira mientras tanto.
    if dragging() {
        return None;
    }
    decide_visible_bounds(
        requested,
        &inputs.system,
        inputs.compositor_monitors.as_deref(),
        inputs.current,
        inputs.compositor_position,
        anchor,
        chosen,
    )
}

#[cfg(target_os = "linux")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum MoveDecision {
    InPlace,
    /// La ventana se devuelve a este punto (en el marco del sistema, donde la
    /// ventana se coloca de verdad).
    Correct(crate::detail_geometry::Bounds),
    Undecided,
}

/// La decisión de la recuperación, con sus tres estados (#314).
/// Es **pura**: sólo recibe valores. La puerta del arrastre la mira el
/// intento, antes de corregir.
///
/// El destino es la **pantalla dueña** (#314); el monitor elegido es sólo el
/// **respaldo**, sin observación del compositor. «No lo puedo decidir» no es
/// «está donde debe».
#[cfg(target_os = "linux")]
pub(crate) fn decide_after_move(
    current: Option<crate::visibility::Rect>,
    system: &[crate::visibility::Monitor],
    compositor_monitors: Option<&[crate::visibility::Monitor]>,
    compositor_position: Option<(i32, i32)>,
    anchor: Option<crate::visibility::Anchor>,
    chosen: Option<&str>,
) -> MoveDecision {
    use crate::visibility::{self, Verdict};

    let Some(current) = current else {
        return MoveDecision::Undecided;
    };
    if let Some(compositor_monitors) = compositor_monitors {
        let Some(position) = compositor_position else {
            // «No está en el compositor» no es «está en el vacío».
            return MoveDecision::Undecided;
        };
        return match decide_in_the_compositor(
            current,
            current,
            system,
            compositor_monitors,
            position,
            anchor,
            Destination::FromCompositor,
            chosen,
        ) {
            CompositorResult::Correct(bounds) => MoveDecision::Correct(bounds),
            CompositorResult::Visible | CompositorResult::NoScreen => MoveDecision::InPlace,
        };
    }
    let destination = fallback_monitor(&current, system, chosen);
    let Some(destination) = destination else {
        return MoveDecision::InPlace;
    };
    match visibility::contain(&current, std::slice::from_ref(destination), anchor) {
        Verdict::Visible | Verdict::NoMonitor => MoveDecision::InPlace,
        Verdict::Corrected(r) => MoveDecision::Correct(crate::detail_geometry::Bounds {
            x: r.x,
            y: r.y,
            w: r.w,
            h: r.h,
        }),
    }
}

#[cfg(target_os = "linux")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum Recovery {
    InPlace,
    /// El gestor no concedió el movimiento: el aviso sale una vez por
    /// episodio y el reintento espera al enfriamiento (#314, S3).
    Refused,
    Unknown,
    Superseded,
}

/// La pantalla a la que la config debe seguir (#314, S12/S14).
///
/// `None` cuando no hay nada que escribir.
#[cfg(target_os = "linux")]
pub(crate) fn decide_config_reconcile(
    label: &str,
    observed: Option<&str>,
    configured: Option<&str>,
    dragging: bool,
    configured_present: bool,
    refusal_open: bool,
) -> Option<String> {
    // Sólo la tira escribe la config (#314, S12): el panel es de la tira.
    if label != crate::WIDGET {
        return None;
    }
    // En el drop no se observa nada (#314, S14): la persona propone.
    if dragging {
        return None;
    }
    // Sin observación no hay nada que seguir: el destino es el del config.
    let observed = observed?;
    // Ya dice lo mismo: no hay nada que escribir.
    if Some(observed) == configured {
        return None;
    }
    // Con una pantalla elegida, sólo se sigue si sigue conectada y no hay un
    // rechazo abierto (#314, S1): la elección de la persona no se pisa.
    if configured.is_some() && (!configured_present || refusal_open) {
        return None;
    }
    Some(observed.to_string())
}

/// La config sigue a la pantalla observada (#314, S12/S14).
///
/// La escritura va por la transacción atómica y sale por `config-changed`;
/// un fallo al escribir no puede romper la colocación.
#[cfg(target_os = "linux")]
pub(crate) fn reconcile_owner_monitor<W: FnOnce(&str) -> Result<(), String>>(
    label: &str,
    observed: Option<&str>,
    configured: Option<&str>,
    dragging: bool,
    configured_present: bool,
    refusal_open: bool,
    write: W,
) -> Option<String> {
    let Some(target) = decide_config_reconcile(
        label,
        observed,
        configured,
        dragging,
        configured_present,
        refusal_open,
    ) else {
        return None;
    };
    if let Err(error) = write(&target) {
        eprintln!("quorb:#314: no se pudo seguir la pantalla de la tira: {error}");
    }
    Some(target)
}

/// Compara por nombre con el compositor: si el config y el compositor nombran
/// distinto la misma pantalla, se da por desconectada (no se pisa, pero
/// tampoco se sigue) (#314, S1).
#[cfg(target_os = "linux")]
pub(crate) fn screen_is_connected(name: &str, monitors: &[crate::visibility::Monitor]) -> bool {
    monitors
        .iter()
        .any(|monitor| monitor.name.as_deref() == Some(name))
}

/// La pantalla que dice la observación (#314, D15): la dueña de la
/// posición observada, si es una pantalla alcanzable y tiene nombre.
#[cfg(target_os = "linux")]
pub(crate) fn observed_owner_screen(
    system: &[crate::visibility::Monitor],
    compositor_monitors: Option<&[crate::visibility::Monitor]>,
    current: Option<crate::visibility::Rect>,
    compositor_position: Option<(i32, i32)>,
) -> Option<String> {
    let compositor_monitors = compositor_monitors?;
    let (x, y) = compositor_position?;
    let current = current?;
    // La dueña tiene que ser alcanzable: si no, el config apuntaría a una
    // pantalla donde la ventana no puede estar (#314, D15).
    let frames = crate::compositor::Frames::new(system, compositor_monitors);
    let measured = crate::compositor::Offset::measured((current.x, current.y), (x, y));
    let reachable = frames.reachable(measured);
    let rect = crate::visibility::Rect::new(x, y, current.w, current.h);
    crate::visibility::owner_of(&rect, &reachable).and_then(|monitor| monitor.name.clone())
}

#[cfg(target_os = "linux")]
pub(crate) async fn recover_after_move(
    window: &tauri::WebviewWindow,
    anchor: Option<crate::visibility::Anchor>,
) -> Recovery {
    if !can_move(transport_on_ui(window).await) {
        return Recovery::InPlace;
    }
    let Some(inputs) = rule_inputs(window).await else {
        // Sin los números de la regla no hay nada que decidir: la lectura falló.
        return Recovery::Unknown;
    };
    // La puerta se vuelve a mirar tras la lectura: si la persona agarró la
    // tira mientras tanto, no se corrige a mitad de un arrastre. `Unknown` y
    // no `InPlace`: el episodio sigue como estaba (cerrarlo lo dejaría mudo).
    if dragging() {
        return Recovery::Unknown;
    }
    // El monitor preferido de este camino es el del **config**: el respaldo.
    let chosen = dock_monitor(window);
    let configured_present = chosen.as_deref().is_some_and(|name| {
        screen_is_connected(name, inputs.compositor_monitors.as_deref().unwrap_or(&[]))
    });
    // La config sigue a la pantalla observada (#314, S12/S14): sin esto, el
    // panel se queda en la pantalla anterior y la tira se separa de él.
    reconcile_owner_monitor(
        window.label(),
        observed_owner_screen(
            &inputs.system,
            inputs.compositor_monitors.as_deref(),
            inputs.current,
            inputs.compositor_position,
        )
        .as_deref(),
        chosen.as_deref(),
        dragging(),
        configured_present,
        refusal_open(window.label()),
        |monitor| crate::write_dock_monitor(tauri::Manager::app_handle(window), monitor),
    );
    let Some(current) = inputs.current else {
        return Recovery::Unknown;
    };
    let corrected = match decide_after_move(
        Some(current),
        &inputs.system,
        inputs.compositor_monitors.as_deref(),
        inputs.compositor_position,
        anchor,
        chosen.as_deref(),
    ) {
        MoveDecision::InPlace => return Recovery::InPlace,
        // No se pudo decidir: el episodio sigue abierto.
        MoveDecision::Undecided => return Recovery::Unknown,
        MoveDecision::Correct(corrected) => corrected,
    };
    match move_window_to(window, corrected).await {
        MoveOutcome::Applied => Recovery::InPlace,
        MoveOutcome::Superseded => Recovery::Superseded,
        MoveOutcome::Refused => Recovery::Refused,
    }
}

#[cfg(target_os = "linux")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum MoveOutcome {
    Applied,
    Superseded,
    Refused,
}

/// Si este desenlace es un **rechazo** (#314): el gestor no concedió el
/// movimiento. `Superseded` **no** lo es: es una cancelación.
#[cfg(target_os = "linux")]
pub(crate) fn is_refusal(status: Status) -> bool {
    status != Status::Superseded
}

/// Si en este transporte la ventana se puede mover (#314): sólo en X11/XWayland.
/// En Wayland nativo `window.move_` no mueve la ventana.
#[cfg(target_os = "linux")]
pub(crate) fn can_move(transport: Transport) -> bool {
    transport == Transport::X11
}

#[cfg(target_os = "linux")]
async fn move_window_to(
    window: &tauri::WebviewWindow,
    bounds: crate::detail_geometry::Bounds,
) -> MoveOutcome {
    let scale = window.scale_factor().unwrap_or(1.0);
    let generation = current_generation();
    let placement = Placement {
        bounds,
        // El punto corregido es exacto: no hay borde al que re-anclar.
        anchor: crate::visibility::Anchor::Top,
        scale,
    };
    let mut surface = UiSurface::new(window.clone(), scale, generation).await;
    let report = drive(&mut surface, &placement, || superseded(generation)).await;
    let label = window.label().to_string();
    if report.status == Status::Applied {
        // La ventana volvió a una pantalla: el episodio se cierra.
        close_episode(&label);
        return MoveOutcome::Applied;
    }
    if !is_refusal(report.status) {
        return MoveOutcome::Superseded;
    }
    // Un rechazo significa que otro tiene el control de la ventana: no se
    // reintenta en seguida, sino cuando termine el enfriamiento (#314, S3).
    if note_refusal(&label, Instant::now()) {
        eprintln!(
            "quorb:#314: la ventana fuera de pantalla no se pudo devolver: {:?}",
            report.reason
        );
    }
    MoveOutcome::Refused
}

/// Un rechazo no es el final: la ventana sigue sin verse, así que el intento
/// siguiente queda programado para cuando termine el enfriamiento (#314, S3).
///
/// El aviso sale una vez por episodio: el motivo se dice una vez.
#[cfg(target_os = "linux")]
pub(crate) fn note_refusal(label: &str, now: Instant) -> bool {
    let visible = window_visible(label);
    let (warn, wait) = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let watch = watches.entry(label.to_string()).or_default();
        if watch.destroyed() {
            // La ventana ya no existe: no hay rechazo que anotar (#314).
            return false;
        }
        let wait = watch.refuse(now);
        (watch.warn_refusal(), wait)
    };
    // El reintento se programa **fuera** del lock y sólo con la ventana
    // visible: una ventana oculta en la bandeja no tiene nada que corregir.
    if visible {
        schedule_attempt(label, wait);
    }
    warn
}

/// La cadena no depende de que pase nada externo: un intento que no puede
/// actuar deja el siguiente programado (#314, S5).
#[cfg(target_os = "linux")]
pub(crate) fn prepare_attempt(label: &str, now: Instant, attempt: u64, gate_armed: bool) -> Step {
    if !may_act(label, attempt, gate_armed) {
        return if gate_armed {
            Step::GateArmed
        } else {
            Step::Superseded
        };
    }
    // Una ventana oculta no está en ninguna pantalla: su cadena para (#314, S2).
    if !window_visible(label) {
        return Step::Hidden;
    }
    // La ventana puede morir entre la guarda y la espera: el hilo de UI la
    // destruye en cualquier momento.
    #[cfg(all(test, target_os = "linux"))]
    destroy_watch_before_the_wait(label);
    let wait = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let Some(watch) = watches.get_mut(label) else {
            // Sin vigilancia no hay nada que hacer: no hay cadena que seguir.
            return Step::Superseded;
        };
        if watch.destroyed() {
            // La ventana ya no existe: no hay nada que corregir ni que
            // reintentar.
            return Step::Superseded;
        }
        watch.wait_until(now)
    };
    match wait {
        Some(wait) => {
            // El intento se reprograma solo: la cadena sigue viva sin que pase
            // nada externo.
            schedule_attempt(label, wait);
            Step::Wait(wait)
        }
        None => Step::Act,
    }
}

/// La visibilidad de la ventana (#314): un viaje al hilo de UI.
///
/// La guarda mira el lock de la vigilancia **antes** y **después** de la
/// pregunta: si estuviera tomado, el hilo de UI podría pedir el mismo lock y
/// los dos se esperarían (#314).
#[cfg(target_os = "linux")]
fn ask_visibility(window: Option<&tauri::WebviewWindow>, forced: Option<bool>) -> bool {
    #[cfg(all(test, target_os = "linux"))]
    note_visibility_sample(true);
    let visible = match forced {
        Some(forced) => forced,
        None => match window {
            Some(window) => window.is_visible().unwrap_or(true),
            // Sin ventana que preguntar se asume visible: la consulta que
            // falla no dice que la ventana esté oculta.
            None => true,
        },
    };
    #[cfg(all(test, target_os = "linux"))]
    note_visibility_sample(false);
    visible
}

/// La visibilidad de la ventana, con la pregunta fuera del lock (#314).
#[cfg(target_os = "linux")]
fn window_visible(label: &str) -> bool {
    let (window, forced) = {
        let watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        match watches.get(label) {
            Some(watch) => (watch.window.clone(), watch.visible),
            None => (None, None),
        }
    };
    ask_visibility(window.as_ref(), forced)
}

/// Un «no supe» no cierra el episodio (#314, S4): la ventana sigue sin saber
/// dónde está, así que el intento se reprograma con el retroceso creciente.
///
/// La cadena tiene tope: agotado, no queda nada corriendo en silencio. Una
/// ventana oculta no está en ninguna pantalla: su ciclo para.
#[cfg(target_os = "linux")]
pub(crate) fn resolve_unknown(label: &str, now: Instant) {
    let visible = window_visible(label);
    let wait = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let watch = watches.entry(label.to_string()).or_default();
        if watch.destroyed() {
            // La ventana ya no existe: no hay nada que reintentar.
            return;
        }
        let count = watch.note_unknown();
        if !visible || count > UNKNOWN_MAX {
            // El ciclo se para: no se programa más.
            watch.close_unknown();
            None
        } else {
            let wait = growing_backoff(count);
            watch.set_unknown_until(now, wait);
            Some(wait)
        }
    };
    if let Some(wait) = wait {
        schedule_attempt(label, wait);
    }
}

/// El plazo vencido es una puerta desarmada: un desarme perdido es justo el
/// caso en que la ventana que quedó fuera no recibe ningún `Moved` nuevo.
#[cfg(target_os = "linux")]
pub(crate) fn retry_on_gate_expiry() {
    if drag_gate_expired() {
        retry_watched_windows();
    }
}

#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub(crate) fn drag_gate_expired() -> bool {
    let mut gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
    match gate.deadline {
        Some(deadline) if std::time::Instant::now() < deadline => false,
        Some(_) => {
            gate.deadline = None;
            true
        }
        None => false,
    }
}

/// Reclama la propiedad del vigilante de la caducidad (#314, S4): sólo uno
/// corre a la vez.
#[cfg(target_os = "linux")]
pub(crate) fn claim_gate_watcher() -> bool {
    let mut gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
    if gate.watcher {
        return false;
    }
    gate.watcher = true;
    true
}

/// La espera del vigilante; sin plazo suelta la propiedad en la misma guarda
/// para no perder un rearme que llegue a la vez (#314, S4).
#[cfg(target_os = "linux")]
pub(crate) fn next_gate_wait() -> Option<Duration> {
    let mut gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
    match gate.deadline {
        Some(deadline) => {
            Some(deadline.saturating_duration_since(Instant::now()) + Duration::from_millis(50))
        }
        None => {
            gate.watcher = false;
            None
        }
    }
}

/// El vigilante de la caducidad, sin su temporizador (#314, S2): cuando el
/// plazo venció, las ventanas vigiladas vuelven a intentarlo.
#[cfg(target_os = "linux")]
pub(crate) async fn guard_gate_expiry(wait: Duration) {
    tokio::time::sleep(wait).await;
    retry_on_gate_expiry();
}

/// La puerta vigila su propia caducidad (#314, S2): si el desarme se pierde,
/// la ventana que quedó fuera de pantalla ya no tiene ningún `Moved` que la
/// despierte.
///
/// En las pruebas el vigilante no se arma: un temporizador de fondo añadiría
/// intentos a la lista global de intentos y volvería las pruebas intermitentes.
#[cfg(target_os = "linux")]
fn watch_gate_expiry() {
    #[cfg(not(test))]
    if claim_gate_watcher() {
        tauri::async_runtime::spawn(async {
            while let Some(wait) = next_gate_wait() {
                guard_gate_expiry(wait).await;
            }
        });
    }
}

/// Las ventanas a las que la regla de visibilidad se aplica (#314): la
/// **tira** y su **panel de detalle**.
pub(crate) fn rule_applies_to(label: &str) -> bool {
    label == crate::WIDGET || label == crate::DETAIL
}

/// La ventana se movió (#314): se difiere la corrección. Corregir mientras la
/// persona mueve la ventana no sirve: el gestor ignora nuestra posición.
#[cfg(target_os = "linux")]
pub(crate) fn on_window_moved(window: &tauri::WebviewWindow) {
    if !rule_applies_to(window.label()) {
        return;
    }
    let label = window.label().to_string();
    {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let watch = watches.entry(label.clone()).or_default();
        // El vigía guarda la ventana **también durante el gesto**: el desarme
        // tiene que encontrar la ventana que sólo se movió mientras arrastraba.
        watch.track(window);
    }
    // Con la puerta armada no se programa nada: el desarme lo hace.
    record_move(&label);
}

/// El movimiento de una ventana, con datos planos (#314): difiere el intento.
#[cfg(target_os = "linux")]
pub(crate) fn record_move(label: &str) {
    if !rule_applies_to(label) {
        return;
    }
    // La ventana se registra aunque la puerta esté armada: sin esa entrada, el
    // desarme no tiene a quién reintentar.
    {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        watches.entry(label.to_string()).or_default();
    }
    if dragging() {
        return;
    }
    // El intento se difiere: si la ventana se mueve otra vez, el siguiente
    // movimiento deja a éste sin actuar (sólo el más reciente manda).
    schedule_attempt(label, MOVE_STILL_FOR);
}

/// Programa un intento de corrección para una ventana vigilada (#314): el
/// intento reserva su número, así que si se programa otro, éste ya no actúa.
#[cfg(target_os = "linux")]
pub(crate) fn schedule_attempt(label: &str, delay: Duration) {
    let (window, attempt) = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let watch = watches.entry(label.to_string()).or_default();
        if watch.destroyed() {
            return;
        }
        (watch.window.clone(), watch.next_attempt())
    };
    #[cfg(test)]
    retries()
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .push((label.to_string(), delay));
    let Some(window) = window else {
        return;
    };
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(delay).await;
        attempt_correction(&window, attempt).await;
    });
}

/// Tras desarmar la puerta, cada ventana vigilada vuelve a intentarlo (#314).
#[cfg(target_os = "linux")]
fn retry_watched_windows() {
    let now = Instant::now();
    let delays: Vec<(String, Duration)> = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        watches
            .iter_mut()
            .filter(|(_, watch)| !watch.destroyed())
            .map(|(label, watch)| {
                // Un enfriamiento pendiente manda: otro tiene el control de la
                // ventana.
                let wait = watch.wait_until(now).unwrap_or(Duration::ZERO);
                (label.clone(), wait.max(MOVE_STILL_FOR))
            })
            .collect()
    };
    for (label, delay) in delays {
        schedule_attempt(&label, delay);
    }
}

#[cfg(not(target_os = "linux"))]
fn retry_watched_windows() {}

/// Olvida la ventana vigilada (#314, S18).
///
/// La entrada queda **marcada** como destruida: un intento en vuelo la recrearía.
#[cfg(target_os = "linux")]
pub(crate) fn forget_window(label: &str) {
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches.entry(label.to_string()).or_default().destroy();
}

#[cfg(not(target_os = "linux"))]
pub(crate) fn forget_window(_label: &str) {}

/// Si el intento puede actuar ahora (#314): lo deciden la puerta del arrastre y
/// la vigilancia (si este intento es el más reciente de los programados).
#[cfg(target_os = "linux")]
pub(crate) fn may_act(label: &str, attempt: u64, gate_armed: bool) -> bool {
    if gate_armed {
        return false;
    }
    let watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    match watches.get(label) {
        Some(watch) => !watch.destroyed() && watch.attempt == attempt,
        None => false,
    }
}

#[cfg(target_os = "linux")]
pub(crate) fn close_episode(label: &str) {
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    if let Some(watch) = watches.get_mut(label) {
        watch.close_episode();
    }
}

/// Si esa ventana tiene un rechazo abierto (#314, S1); sin vigilancia, no.
#[cfg(target_os = "linux")]
pub(crate) fn refusal_open(label: &str) -> bool {
    let watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches.get(label).is_some_and(|watch| watch.refusal_open())
}

#[cfg(target_os = "linux")]
async fn attempt_correction(window: &tauri::WebviewWindow, attempt: u64) {
    let label = window.label().to_string();
    // Sin desarme no llega ningún `Moved` nuevo: la caducidad de la puerta
    // programa el reintento de las ventanas vigiladas (#314, S2).
    retry_on_gate_expiry();
    match prepare_attempt(&label, Instant::now(), attempt, dragging()) {
        // La puerta armada, otro intento más reciente o la ventana oculta: no
        // se corrige ni se reprograma.
        Step::GateArmed | Step::Superseded | Step::Hidden => return,
        // El enfriamiento o el «no supe» siguen mandando: el intento quedó
        // reprogramado.
        Step::Wait(_) => return,
        Step::Act => {}
    }
    let anchor = correction_anchor(window);
    match recover_after_move(window, anchor).await {
        Recovery::InPlace | Recovery::Superseded => close_episode(&label),
        // Un rechazo ya avisó (una vez por episodio) y ya programó su reintento.
        Recovery::Refused => {}
        // Un «no supe» no cierra el episodio: la cadena se reprograma con su
        // retroceso creciente (#314, S4).
        Recovery::Unknown => resolve_unknown(&label, Instant::now()),
    }
}

/// El anclaje de la corrección (#314): la tira vuelve al borde que tenía (el
/// que dice la config); el panel de detalle se recupera sin anclaje.
#[cfg(target_os = "linux")]
fn correction_anchor(window: &tauri::WebviewWindow) -> Option<crate::visibility::Anchor> {
    if has_anchor(window.label()) {
        Some(dock_anchor(window))
    } else {
        None
    }
}

/// Si la ventana lleva anclaje (#314): sólo la tira; el detalle se coloca **sin** anclaje.
#[cfg(target_os = "linux")]
pub(crate) fn has_anchor(label: &str) -> bool {
    label != crate::DETAIL
}

/// Cuánto espera la ventana a quedar quieta antes de corregirla (#314).
///
/// Mientras la persona la mueve, el gestor de ventanas tiene su propio agarre
/// e ignora nuestra posición: corregir durante el movimiento multiplica los intentos.
#[cfg(target_os = "linux")]
pub(crate) const MOVE_STILL_FOR: Duration = Duration::from_millis(400);

/// Un rechazo significa que otro tiene el control de la ventana: reintentar
/// en seguida sólo repite el rechazo (#314, S7).
#[cfg(target_os = "linux")]
pub(crate) const MOVE_COOLDOWN: Duration = Duration::from_secs(2);

/// La espera no pasa de aquí, por más que el gestor siga rechazando.
///
/// Lo que acota el tope es la insistencia, no la oportunidad: el reintento
/// nunca se abandona (si el gestor concede más tarde, la ventana vuelve).
#[cfg(target_os = "linux")]
pub(crate) const MOVE_COOLDOWN_MAX: Duration = Duration::from_secs(30);

/// El tope es de **esa** cadena: el de los rechazos es otro (y su reintento
/// no se abandona nunca) (#314, S6).
#[cfg(target_os = "linux")]
pub(crate) const UNKNOWN_MAX: u32 = 6;

/// La espera que **crece** con los intentos de una cadena (#314, S3):
/// 2 s → 4 s → 8 s → 16 s → 30 s.
///
/// La usan las dos cadenas (la de los rechazos y la de los «no supe»): cada
/// una con su contador, pero el mismo crecimiento y el mismo tope.
#[cfg(target_os = "linux")]
fn growing_backoff(attempts: u32) -> Duration {
    // El desplazamiento se acota antes de desplazar: un episodio con muchos
    // intentos no puede desbordar el desplazamiento del número.
    let factor = 1u32 << attempts.saturating_sub(1).min(8);
    (MOVE_COOLDOWN * factor).min(MOVE_COOLDOWN_MAX)
}

#[cfg(target_os = "linux")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum Step {
    /// La puerta del arrastre está armada: no se corrige nada. No hace falta
    /// reprogramar: el desarme y la caducidad del plazo ya lo hacen.
    GateArmed,
    /// Otro intento es más reciente: ese manda (no habría dos cadenas).
    Superseded,
    /// La ventana está oculta: no se corrige ni se reprograma (#314, S2).
    Hidden,
    /// El enfriamiento o el «no supe» siguen mandando: el intento se
    /// reprograma dentro del plazo.
    Wait(Duration),
    Act,
}

/// Lo que el backend recuerda de una ventana entre movimientos (#314): cada
/// `Moved` difiere un intento, y el episodio lleva la cuenta de los rechazos
/// y de los «no supe».
#[cfg(target_os = "linux")]
#[derive(Debug, Default)]
pub(crate) struct MoveWatch {
    window: Option<tauri::WebviewWindow>,
    /// El fin del enfriamiento: otro tiene el control de la ventana.
    cooldown_until: Option<Instant>,
    unknown_until: Option<Instant>,
    attempt: u64,
    /// El enfriamiento crece con los rechazos del episodio.
    refusals: u32,
    /// El retroceso crece con los «no supe» del episodio.
    unknowns: u32,
    warned: bool,
    destroyed: bool,
    /// El seam de las pruebas: sin ventana real no hay nada que preguntar.
    visible: Option<bool>,
}

#[cfg(target_os = "linux")]
impl MoveWatch {
    /// La ventana **nueva** (la que volvió a aparecer después de destruirse la
    /// anterior) despeja la marca de destrucción: es otra ventana.
    pub(crate) fn track(&mut self, window: &tauri::WebviewWindow) {
        self.window = Some(window.clone());
        self.destroyed = false;
    }

    pub(crate) fn destroyed(&self) -> bool {
        self.destroyed
    }

    /// La entrada se queda marcada (no se borra) para que un intento en vuelo
    /// no la recree.
    pub(crate) fn destroy(&mut self) {
        self.window = None;
        self.warned = false;
        self.cooldown_until = None;
        self.unknown_until = None;
        self.refusals = 0;
        self.unknowns = 0;
        self.destroyed = true;
    }

    /// Reserva el número del próximo intento (#314): el primero deja de actuar
    /// cuando se programa el siguiente.
    pub(crate) fn next_attempt(&mut self) -> u64 {
        self.attempt += 1;
        self.attempt
    }

    /// Hay un rechazo abierto en el episodio (#314, S1).
    pub(crate) fn refusal_open(&self) -> bool {
        self.refusals > 0
    }

    /// Dentro del mismo episodio el aviso no se repite.
    pub(crate) fn warn_refusal(&mut self) -> bool {
        if self.warned {
            return false;
        }
        self.warned = true;
        true
    }

    /// El episodio se cierra: el próximo fallo vuelve a avisar y los dos
    /// contadores empiezan de cero (un episodio nuevo, con su base).
    pub(crate) fn close_episode(&mut self) {
        self.warned = false;
        self.refusals = 0;
        self.cooldown_until = None;
        self.unknowns = 0;
        self.unknown_until = None;
    }

    /// Anota un rechazo: hasta cuándo no se reintenta (#314, S3).
    ///
    /// El enfriamiento **crece** con los rechazos del episodio (2 s → 4 s →
    /// 8 s → 16 s → 30 s): un rechazo puede repetirse mucho tiempo y esperar
    /// lo mismo entre intento e intento no gana nada, sólo insiste.
    pub(crate) fn refuse(&mut self, now: Instant) -> Duration {
        self.refusals += 1;
        let wait = growing_backoff(self.refusals);
        self.cooldown_until = Some(now + wait);
        wait
    }

    /// Anota un «no supe»: la ventana sigue sin saber dónde está (#314, S4).
    pub(crate) fn note_unknown(&mut self) -> u32 {
        self.unknowns += 1;
        self.unknowns
    }

    /// La cadena de «no supe» para (#314, S6): su plazo se limpia y el contador
    /// **no** se reinicia, así que la cadena no vuelve a arrancar sola.
    ///
    /// La cadena de **rechazos** no se toca: son dos contadores
    /// independientes y el tope de una no corta a la otra.
    pub(crate) fn close_unknown(&mut self) {
        self.unknown_until = None;
    }

    pub(crate) fn set_unknown_until(&mut self, now: Instant, wait: Duration) {
        self.unknown_until = Some(now + wait);
    }

    /// Cuánto falta para el siguiente intento (#314); `None` si puede actuar
    /// ahora.
    ///
    /// Un plazo vencido se limpia: si no, el intento esperaría un plazo ya
    /// pasado y la cadena no volvería a actuar nunca.
    pub(crate) fn wait_until(&mut self, now: Instant) -> Option<Duration> {
        let mut until: Option<Instant> = None;
        if let Some(deadline) = self.cooldown_until {
            if deadline > now {
                until = Some(deadline);
            } else {
                self.cooldown_until = None;
            }
        }
        if let Some(deadline) = self.unknown_until {
            if deadline > now {
                until = Some(until.map_or(deadline, |u: Instant| u.max(deadline)));
            } else {
                self.unknown_until = None;
            }
        }
        until.map(|until| until - now)
    }
}

#[cfg(target_os = "linux")]
fn window_watches() -> &'static Mutex<HashMap<String, MoveWatch>> {
    static STATE: std::sync::OnceLock<Mutex<HashMap<String, MoveWatch>>> =
        std::sync::OnceLock::new();
    STATE.get_or_init(|| Mutex::new(HashMap::new()))
}

#[cfg(all(test, target_os = "linux"))]
fn retries() -> &'static Mutex<Vec<(String, Duration)>> {
    static RETRIES: std::sync::OnceLock<Mutex<Vec<(String, Duration)>>> =
        std::sync::OnceLock::new();
    RETRIES.get_or_init(|| Mutex::new(Vec::new()))
}

#[cfg(all(test, target_os = "linux"))]
pub(crate) fn scheduled_retries() -> Vec<(String, Duration)> {
    retries().lock().unwrap_or_else(|e| e.into_inner()).clone()
}

#[cfg(all(test, target_os = "linux"))]
pub(crate) fn clear_retries() {
    retries().lock().unwrap_or_else(|e| e.into_inner()).clear();
}

#[cfg(all(test, target_os = "linux"))]
pub(crate) fn reset_watches() {
    window_watches()
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .clear();
    clear_retries();
    #[cfg(all(test, target_os = "linux"))]
    visibility_guards()
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .clear();
    // El seam de la destrucción también se limpia: un test que lo arma y
    // falla antes de gastarlo no puede dejarle la ventana muerta al
    // siguiente.
    DESTROY_BEFORE_WAIT.store(false, std::sync::atomic::Ordering::SeqCst);
}

#[cfg(all(test, target_os = "linux"))]
pub(crate) fn reserve_attempt(label: &str) -> u64 {
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches.entry(label.to_string()).or_default().next_attempt()
}

/// La visibilidad de la ventana vigilada: el seam permite fingirla sin una
/// ventana real (#314).
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn set_visibility(label: &str, visible: bool) {
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches.entry(label.to_string()).or_default().visible = Some(visible);
}

/// Si el episodio de una ventana sigue abierto: un episodio cerrado vuelve a
/// avisar del fallo.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn episode_open(label: &str) -> bool {
    let watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches
        .get(label)
        .map(|watch| watch.warned)
        .unwrap_or(false)
}

/// Si el lock de la vigilancia está tomado ahora mismo: la pregunta al gestor
/// no puede hacerse con él.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn watches_lock_held() -> bool {
    matches!(
        window_watches().try_lock(),
        Err(std::sync::TryLockError::WouldBlock)
    )
}

/// Las guardas de la pregunta de visibilidad: si el lock estaba tomado antes
/// y después de la pregunta.
#[cfg(all(test, target_os = "linux"))]
fn visibility_guards() -> &'static Mutex<Vec<(bool, bool)>> {
    static GUARDS: std::sync::OnceLock<Mutex<Vec<(bool, bool)>>> = std::sync::OnceLock::new();
    GUARDS.get_or_init(|| Mutex::new(Vec::new()))
}

/// Anota una guarda de la pregunta: hace falta saber si es la de antes.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn note_visibility_sample(before: bool) {
    visibility_guards()
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .push((before, watches_lock_held()));
}

#[cfg(all(test, target_os = "linux"))]
pub(crate) fn visibility_guard_samples() -> Vec<(bool, bool)> {
    visibility_guards()
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .clone()
}

/// La ventana vigilada puede morir entre la guarda del intento y su espera
/// (#314): el hilo de UI la destruye en cualquier momento.
///
/// El seam lo reproduce en las pruebas.
#[cfg(all(test, target_os = "linux"))]
static DESTROY_BEFORE_WAIT: std::sync::atomic::AtomicBool =
    std::sync::atomic::AtomicBool::new(false);

/// Destruye la ventana vigilada entre la guarda del intento y su espera: así
/// se reproduce la carrera.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn destroy_the_watch_before_the_wait() {
    DESTROY_BEFORE_WAIT.store(true, std::sync::atomic::Ordering::SeqCst);
}

/// La ventana puede morir entre la guarda del intento y su espera (#314).
#[cfg(all(test, target_os = "linux"))]
fn destroy_watch_before_the_wait(label: &str) {
    if DESTROY_BEFORE_WAIT.swap(false, std::sync::atomic::Ordering::SeqCst) {
        forget_window(label);
    }
}

/// El anclaje que dice la configuración: la ventana que quedó fuera vuelve pegada al **mismo** borde.
#[cfg(target_os = "linux")]
fn dock_anchor(window: &tauri::WebviewWindow) -> crate::visibility::Anchor {
    use tauri::Manager;
    let Some(state) = window.app_handle().try_state::<crate::AppState>() else {
        return crate::visibility::Anchor::Top;
    };
    let edge = {
        let guard = state.config.lock().unwrap_or_else(|e| e.into_inner());
        guard.dock_edge.clone()
    };
    anchor_for_edge(&edge)
}

/// El monitor donde vive la tira, según el config: el destino preferido de los caminos sin `Placement`.
#[cfg(target_os = "linux")]
pub(crate) fn dock_monitor(window: &tauri::WebviewWindow) -> Option<String> {
    use tauri::Manager;
    let state = window.app_handle().try_state::<crate::AppState>()?;
    let guard = state.config.lock().unwrap_or_else(|e| e.into_inner());
    guard.dock_monitor.clone()
}

#[cfg(target_os = "linux")]
pub fn anchor_for_edge(edge: &str) -> crate::visibility::Anchor {
    match edge {
        "bottom" => crate::visibility::Anchor::Bottom,
        "left" => crate::visibility::Anchor::Left,
        "right" => crate::visibility::Anchor::Right,
        _ => crate::visibility::Anchor::Top,
    }
}

/// Lo que pide el frontend: el rectángulo, el borde anclado y el factor con el
/// que se calculó (en DPI mixto, el de la ventana puede ser otro).
#[derive(Clone, Copy, Debug, Deserialize)]
pub struct Placement {
    #[serde(flatten)]
    pub bounds: Bounds,
    pub anchor: Anchor,
    /// El factor de escala con el que se calculó el rectángulo.
    pub scale: f64,
}

impl Placement {
    /// Valida la petición **antes de tocar la superficie nativa**: el
    /// rectángulo tiene que ser utilizable y el factor de escala tiene que ser
    /// finito y positivo (con 0 la conversión a píxeles lógicos no tiene
    /// sentido: `to_logical` daría infinito y su recorte sería un tamaño de
    /// 2³¹ píxeles).
    pub fn validate(&self, label: &str) -> Result<Bounds, String> {
        let bounds = self.bounds.validate_widget(label)?;
        if !self.scale.is_finite() || self.scale <= 0.0 {
            return Err(format!("Invalid widget placement scale: {}", self.scale));
        }
        Ok(bounds)
    }
}

/// La geometría efectiva que se leyó del compositor (píxeles físicos).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Geometry {
    /// Origen absoluto del cliente.
    pub origin: (i32, i32),
    /// Tamaño del cliente.
    pub size: (i32, i32),
}

static GENERATION: AtomicU64 = AtomicU64::new(0);

/// Las operaciones nativas que el ciclo necesita: la implementación real salta
/// al hilo de UI y el doble de los tests responde en el acto.
pub trait Surface {
    /// Pide el tamaño fijo: la petición de tamaño del widget, las pistas
    /// `min == max` y el resize. El permiso de resize se abre **sólo** para el
    /// resize programático y se retira en la misma llamada nativa: fuera de
    /// ella no hay cursor de redimensionar ni arrastre de borde.
    ///
    /// `false` = la llamada nativa no se pudo confirmar (el hilo de UI no
    /// respondió o el permiso no quedó cerrado): el ciclo no puede seguir como
    /// si el tamaño se hubiera aplicado.
    fn request_size(&mut self, width: i32, height: i32) -> impl Future<Output = bool> + Send;
    /// Mueve la superficie nativa. `false` = la llamada no se pudo confirmar.
    fn request_position(&mut self, x: i32, y: i32) -> impl Future<Output = bool> + Send;
    /// Fija las pistas de tamaño de la ventana (la petición de tamaño del
    /// widget y las pistas `min == max`) **sin** redimensionarla: la deja
    /// sujeta a ese tamaño. En el camino `limited` ése es el **pedido**, no el
    /// que el compositor concedió: soltar las pistas haría crecer la ventana
    /// a su tamaño por defecto.
    fn set_size_constraints(
        &mut self,
        width: i32,
        height: i32,
    ) -> impl Future<Output = bool> + Send;
    /// Lee la geometría del compositor. `None` si todavía no es visible (es
    /// reintentable); `Err` sólo si la lectura falló de verdad.
    fn read_geometry(&mut self) -> impl Future<Output = Result<Option<Geometry>, String>> + Send;
    /// Espera a que el gestor responda.
    fn settle(&mut self) -> impl Future<Output = ()> + Send;
}

/// Transporte de la superficie nativa: X11/XWayland o native Wayland.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Transport {
    /// X11 o XWayland: la ventana es un cliente X11 con posición absoluta.
    X11,
    /// Native Wayland: sin posición absoluta ni pistas de tamaño del gestor.
    Other,
}

/// Clasifica el tipo del display de GDK: X11 y XWayland comparten
/// `GdkX11Display`. Tras la unificación (#180) `transport()` deriva de
/// `kind_from_type_name`; esta función queda como pin pura de tests.
#[cfg(test)]
pub fn transport_from_type_name(name: &str) -> Transport {
    if name.contains("X11") {
        Transport::X11
    } else {
        Transport::Other
    }
}

/// Clasificación única del display GDK efectivo (issue #180, revisión del
/// mantenedor: una sola detección del backend). X11 y XWayland comparten
/// `GdkX11Display`; Wayland nativo es `GdkWaylandDisplay`; lo demás
/// (broadway u otro backend exótico) o un display sin inicializar es
/// desconocido. `transport()` (colocación) y `wm_compat::get_wm_info`
/// (Ajustes/arrastre) derivan de esta misma caché para no poder discrepar.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum DisplayKind {
    X11,
    Wayland,
    Unknown,
}

/// Clasifica el nombre del tipo del display de GDK (puro, testeable sin
/// tocar GDK).
#[cfg(any(target_os = "linux", test))]
pub fn kind_from_type_name(name: &str) -> DisplayKind {
    if name.contains("X11") {
        DisplayKind::X11
    } else if name.contains("Wayland") {
        DisplayKind::Wayland
    } else {
        DisplayKind::Unknown
    }
}

/// Píxeles lógicos que pide GTK para un tamaño físico (GTK mide en lógicos).
pub fn to_logical(physical: i32, scale: f64) -> i32 {
    (physical as f64 / scale).round() as i32
}

/// El origen que se informa: el de la raíz (`gdk_window_get_origin`).
///
/// La tupla es **cruda**: el binding de GDK (`gdk 0.18.2`) devuelve
/// `(retorno, x, y)` de `gdk_window_get_origin`, así que el retorno va
/// **primero** y las coordenadas después. El retorno se **ignora por
/// contrato**: GDK3 lo documenta como «not meaningful, ignore», así que no es
/// un indicador de éxito ni de fallo —usarlo como flag hacía que una
/// ventana con `y == 0` (la tira docked arriba) se leyera como «no hay
/// origen» (#314).
///
/// La garantía de «hay origen» la da `is_viewable()`, que el lector consulta
/// antes de leer: una ventana visible está mapeada y por lo tanto tiene
/// posición en la raíz.
///
/// La conversión a píxeles físicos la hace esta misma función, con el
/// factor que informa cada lector (el de su ventana: en DPI mixto el factor
/// de la petición puede ser el de otro monitor). Es **la misma** conversión
/// que aplicaba el lector antes de este cambio; lo que cambia aquí es de
/// dónde salen las coordenadas, no su unidad.
pub fn rooted_origin(raw: (i32, i32, i32), scale: f64) -> (i32, i32) {
    let (_ret, x, y) = raw;
    (to_physical(x, scale), to_physical(y, scale))
}

/// Píxeles físicos que representa un tamaño lógico de GTK.
pub fn to_physical(logical: i32, scale: f64) -> i32 {
    (logical as f64 * scale).round() as i32
}

/// True cuando el tamaño concedido coincide con el pedido.
pub fn size_matches(requested: (i32, i32), granted: (i32, i32)) -> bool {
    matches_pair(requested, granted)
}

/// True cuando la posición concedida coincide con la pedida.
pub fn position_matches(requested: (i32, i32), granted: (i32, i32)) -> bool {
    matches_pair(requested, granted)
}

fn matches_pair(requested: (i32, i32), granted: (i32, i32)) -> bool {
    (requested.0 - granted.0).abs() <= TOLERANCE && (requested.1 - granted.1).abs() <= TOLERANCE
}

/// La posición que conserva el borde anclado con el tamaño efectivo: si el
/// gestor concede otra altura, el borde derecho o inferior no se despega.
pub fn anchored_position(placement: &Placement, size: (i32, i32)) -> (i32, i32) {
    match placement.anchor {
        Anchor::Top | Anchor::Left => (placement.bounds.x, placement.bounds.y),
        Anchor::Bottom => (
            placement.bounds.x,
            placement.bounds.y + placement.bounds.h as i32 - size.1,
        ),
        Anchor::Right => (
            placement.bounds.x + placement.bounds.w as i32 - size.0,
            placement.bounds.y,
        ),
    }
}

/// Corre el ciclo: tamaño (con el permiso de resize abierto **sólo** durante
/// el resize) → posición → read-back → recolocar → read-back final (el tamaño
/// **y** la posición). Las lecturas están acotadas y una colocación posterior
/// detiene el ciclo.
pub async fn drive<S: Surface>(
    surface: &mut S,
    placement: &Placement,
    mut superseded: impl FnMut() -> bool,
) -> Report {
    let wanted = (placement.bounds.w as i32, placement.bounds.h as i32);
    // El tamaño se pide primero: si la ventana todavía no está visible, el
    // gestor la coloca así al mapearla (sin el destello del tamaño por
    // defecto). El cancelador se comprueba **antes** de cada fase nativa: una
    // colocación posterior (o un arrastre) no debe dejar la ventana movida a
    // medias.
    if superseded() {
        return superseded_report();
    }
    if !request_size_checked(surface, wanted).await {
        // La llamada nativa no se pudo confirmar: el ciclo no sigue como si el
        // tamaño se hubiera aplicado.
        return failed_report(Reason::ReadFailed);
    }
    let wanted_position = anchored_position(placement, wanted);
    if superseded() {
        release_size(surface, &mut superseded).await;
        return superseded_report();
    }
    if !request_position_checked(surface, wanted_position).await {
        release_size(surface, &mut superseded).await;
        return failed_report(Reason::ReadFailed);
    }

    // El read-back sólo vale con la ventana visible y colocada por el
    // gestor: es lo que prueba que el compositor concedió la geometría.
    let mut effective = match read_until(surface, wanted).await {
        Ok(effective) => effective,
        Err(reason) => {
            release_size(surface, &mut superseded).await;
            return failed_report(reason);
        }
    };
    if !size_matches(wanted, effective.size) {
        // El compositor todavía no ha concedido el tamaño pedido: se le pide
        // otra vez (las pistas siguen siendo las **pedidas**: nunca se
        // sustituyen por un tamaño que el usuario no pidió).
        if superseded() {
            release_size(surface, &mut superseded).await;
            return superseded_report();
        }
        if !request_size_checked(surface, wanted).await {
            release_size(surface, &mut superseded).await;
            return failed_report(Reason::ReadFailed);
        }
        effective = match read_until(surface, wanted).await {
            Ok(effective) => effective,
            Err(reason) => {
                release_size(surface, &mut superseded).await;
                return failed_report(reason);
            }
        };
    }
    let target = anchored_position(placement, effective.size);
    if superseded() {
        release_size(surface, &mut superseded).await;
        return superseded_report();
    }
    if !request_position_checked(surface, target).await {
        release_size(surface, &mut superseded).await;
        return failed_report(Reason::ReadFailed);
    }

    // La lectura final: el tamaño **y** la posición, ya con el permiso de
    // resize retirado. Retirarlo es justo lo que hace que GTK recalcule la
    // configuración de la ventana, así que el tamaño se verifica aquí y no
    // antes: el informe dice lo que quedó en pantalla.
    let mut final_geometry = None;
    for _ in 0..READS {
        surface.settle().await;
        match surface.read_geometry().await {
            Ok(Some(geometry)) => {
                let settled = size_matches(wanted, geometry.size)
                    && position_matches(target, geometry.origin);
                final_geometry = Some(geometry);
                if settled {
                    break;
                }
            }
            Ok(None) => {}
            Err(_) => return failed_report(Reason::ReadFailed),
        }
    }
    match final_geometry {
        Some(geometry) => report_of(wanted, geometry, target),
        None => failed_report(Reason::NotViewable),
    }
}

/// Pide el tamaño con un presupuesto acotado de reintentos: una llamada
/// nativa que no se puede confirmar no se da por buena.
async fn request_size_checked<S: Surface>(surface: &mut S, size: (i32, i32)) -> bool {
    for attempt in 0..CALL_ATTEMPTS {
        if surface.request_size(size.0, size.1).await {
            return true;
        }
        if attempt + 1 < CALL_ATTEMPTS {
            surface.settle().await;
        }
    }
    false
}

/// Deja la ventana sujeta al tamaño que tiene de verdad.
///
/// Al fallar, la ventana puede haberse quedado con otro tamaño que el pedido:
/// las pistas se dejan en el que tiene (una lectura de respaldo). **No** se
/// sueltan: medido, soltar la petición de tamaño y las pistas hace que GTK
/// recalcule la configuración con el tamaño por defecto (la ventana crecía a
/// 320×260).
///
/// Sólo si esta colocación sigue vigente: una colocación posterior ya fijó
/// sus pistas y pisarlas dejaría la ventana sujeta a un tamaño viejo.
async fn release_size<S: Surface, F: FnMut() -> bool>(surface: &mut S, superseded: &mut F) {
    if superseded() {
        return;
    }
    if let Ok(Some(geometry)) = surface.read_geometry().await {
        surface
            .set_size_constraints(geometry.size.0, geometry.size.1)
            .await;
    }
}

/// Mueve la ventana con un presupuesto acotado de reintentos.
async fn request_position_checked<S: Surface>(surface: &mut S, position: (i32, i32)) -> bool {
    for attempt in 0..CALL_ATTEMPTS {
        if surface.request_position(position.0, position.1).await {
            return true;
        }
        if attempt + 1 < CALL_ATTEMPTS {
            surface.settle().await;
        }
    }
    false
}

/// Lee hasta que el gestor conceda el tamaño pedido (o se agote el presupuesto).
/// `None` (aún no visible) es reintentable; sólo un fallo real es error.
async fn read_until<S: Surface>(surface: &mut S, wanted: (i32, i32)) -> Result<Geometry, Reason> {
    let mut last: Option<Geometry> = None;
    for _ in 0..READS {
        surface.settle().await;
        match surface.read_geometry().await {
            Ok(Some(geometry)) => {
                if size_matches(wanted, geometry.size) {
                    return Ok(geometry);
                }
                last = Some(geometry);
            }
            Ok(None) => {}
            Err(_) => return Err(Reason::ReadFailed),
        }
    }
    last.ok_or(Reason::NotViewable)
}

/// Compone el informe final con la geometría que quedó en pantalla.
fn report_of(wanted: (i32, i32), effective: Geometry, target: (i32, i32)) -> Report {
    let size_ok = size_matches(wanted, effective.size);
    let position_ok = position_matches(target, effective.origin);
    Report {
        status: if size_ok && position_ok {
            Status::Applied
        } else {
            Status::Limited
        },
        bounds: Some(Bounds {
            x: effective.origin.0,
            y: effective.origin.1,
            w: effective.size.0.max(0) as u32,
            h: effective.size.1.max(0) as u32,
        }),
        reason: if size_ok && position_ok {
            None
        } else if size_ok {
            Some(Reason::PositionRefused)
        } else {
            Some(Reason::SizeRefused)
        },
        // La geometría es la que leyó el compositor: sólo ella admite la
        // tolerancia del redondeo.
        read_back: true,
    }
}

/// Una colocación cancelada: la geometría quedó a medias y no se informa.
pub(crate) fn superseded_report() -> Report {
    Report {
        status: Status::Superseded,
        bounds: None,
        reason: Some(Reason::Superseded),
        read_back: false,
    }
}

/// Una colocación sin lectura fiable: no hay geometría que cachear.
pub(crate) fn failed_report(reason: Reason) -> Report {
    Report {
        status: Status::Unverified,
        bounds: None,
        reason: Some(reason),
        read_back: false,
    }
}

/// El ajuste de la tira en la ruta sin ciclo (#250): pide las pistas de tamaño
/// que el plan pide, con el factor con el que se calculó la petición.
///
/// El cancelador se comprueba **dentro** del hilo de UI, como en
/// `UiSurface::set_size_constraints`: con las pistas `min == max` fijadas, una
/// colocación caducada dejaría su tamaño bloqueado y la colocación siguiente
/// quedaría limitada a él (S9).
pub(crate) fn fit_widget<S: crate::window_fit::FitSurface>(
    surface: &mut S,
    plan: &crate::window_fit::FitPlan,
    physical: (i32, i32),
    scale: f64,
    mut superseded: impl FnMut() -> bool,
) -> crate::window_fit::FitOutcome {
    if superseded() {
        // La colocación está caducada: no se toca la ventana.
        return crate::window_fit::FitOutcome::Superseded;
    }
    if crate::window_fit::apply_size_hints(
        surface,
        plan,
        physical,
        crate::window_fit::ScaleSource::Request(scale),
    ) {
        crate::window_fit::FitOutcome::Applied
    } else {
        crate::window_fit::FitOutcome::NotRequested
    }
}

/// El informe de la ruta sin ciclo según el desenlace del cierre: `None`
/// cuando la colocación sigue su curso (las pistas se aplicaron o el plan no
/// pedía ninguna).
///
/// El cierre que no corrió (fallo del hilo de UI o timeout) se informa con su
/// motivo en vez de descartarse en silencio (S10), y una colocación sustituida
/// se informa como `superseded` (S9).
pub(crate) fn fit_report(outcome: Option<crate::window_fit::FitOutcome>) -> Option<Report> {
    match outcome {
        Some(crate::window_fit::FitOutcome::Applied)
        | Some(crate::window_fit::FitOutcome::NotRequested) => None,
        // La colocación fue sustituida por otra posterior: no hay geometría
        // que informar (quedó a medias).
        Some(crate::window_fit::FitOutcome::Superseded) => Some(superseded_report()),
        // El cierre no corrió: la colocación lo informa con su motivo.
        None => Some(failed_report(Reason::ReadFailed)),
    }
}

/// Reserva la siguiente generación: una colocación posterior cancela la pendiente.
pub fn next_generation() -> u64 {
    GENERATION.fetch_add(1, Ordering::SeqCst) + 1
}

/// La generación vigente: la corrección de visibilidad la usa para no cancelar una colocación más nueva.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub fn current_generation() -> u64 {
    GENERATION.load(Ordering::SeqCst)
}

/// Cancela la colocación pendiente (el usuario empezó a arrastrar la tira).
pub fn cancel() {
    GENERATION.fetch_add(1, Ordering::SeqCst);
}

/// True cuando una colocación posterior sustituyó a la `generation` dada.
pub fn superseded(generation: u64) -> bool {
    GENERATION.load(Ordering::SeqCst) != generation
}

/// Coloca el widget en la superficie nativa y devuelve la geometría efectiva.
#[cfg_attr(not(target_os = "linux"), allow(unused_variables))]
pub async fn place(
    window: &tauri::WebviewWindow,
    placement: Placement,
    generation: u64,
) -> Result<Report, String> {
    // Antes de tocar la superficie nativa: sólo la ventana del widget puede
    // colocarse, el rectángulo tiene que ser utilizable (no cero, acotado y
    // sin desbordamiento) y el factor de escala tiene que ser positivo y
    // finito. Vale para todos los transportes.
    let bounds = placement.validate(window.label())?;
    #[cfg(target_os = "linux")]
    {
        // GDK sólo se puede tocar en el hilo de UI: la detección del transporte
        // va allí, como todas las llamadas nativas.
        let transport = transport_on_ui(window).await;
        if transport == Transport::X11 {
            let mut surface = UiSurface::new(window.clone(), placement.scale, generation).await;
            let report = drive(&mut surface, &placement, || superseded(generation)).await;
            // La regla de visibilidad (#314): si el rectángulo pedido no cabe en
            // una pantalla, se repite la colocación con el rectángulo corregido.
            // El gate de #180 no se toca.
            let requested = crate::visibility::Rect::new(
                placement.bounds.x,
                placement.bounds.y,
                placement.bounds.w,
                placement.bounds.h,
            );
            // El monitor que se respeta es el del **config** (`dock_monitor`).
            let chosen = dock_monitor(window);
            if let Some(corrected) =
                visible_bounds_chosen(window, requested, Some(placement.anchor), chosen.as_deref())
                    .await
            {
                let mut surface = UiSurface::new(window.clone(), placement.scale, generation).await;
                let corrected = Placement {
                    bounds: crate::detail_geometry::Bounds {
                        x: corrected.x,
                        y: corrected.y,
                        w: corrected.w,
                        h: corrected.h,
                    },
                    ..placement
                };
                return Ok(drive(&mut surface, &corrected, || superseded(generation)).await);
            }
            return Ok(report);
        }
        // Wayland nativo (#250): los compositores que no respetan el tamaño de
        // la ventana reciben aquí las pistas que el ciclo X11 sí manda, antes
        // de aplicar la petición. El plan decide: sin su bandera no se toca
        // la ventana (GNOME y el resto conservan el comportamiento de siempre).
        let plan = crate::window_fit::fit_plan(crate::window_fit::fit_profile(), transport);
        if plan.size_hints() {
            let (w, h) = (bounds.w as i32, bounds.h as i32);
            let scale = placement.scale;
            let outcome = on_ui(window, move |gtk_window| {
                let mut surface = crate::window_fit::GtkFitSurface(gtk_window);
                fit_widget(&mut surface, &plan, (w, h), scale, || {
                    superseded(generation)
                })
            })
            .await;
            // El desenlace del cierre se informa: una colocación sustituida o
            // un cierre que no corrió no se descartan en silencio (S9, S10).
            if let Some(report) = fit_report(outcome) {
                return Ok(report);
            }
        }
    }
    // Sin read-back en esta plataforma: la solicitud se aplica como antes, y
    // la llamada nativa sigue en el hilo de UI.
    let (tx, mut rx) = tauri::async_runtime::channel(1);
    let ui_window = window.clone();
    window
        .run_on_main_thread(move || {
            let _ = tx.try_send(crate::detail_geometry::apply_widget(&ui_window, bounds));
        })
        .map_err(|e| e.to_string())?;
    rx.recv()
        .await
        .ok_or_else(|| "Widget bounds UI callback was dropped".to_string())?
        .map(|()| Report {
            status: Status::Unverified,
            bounds: None,
            reason: None,
            read_back: false,
        })
}

/// Fija las pistas de tamaño de la ventana: la **petición de tamaño** del
/// widget y las pistas `min == max`.
///
/// La petición de tamaño es lo que conserva el tamaño concedido cuando GTK
/// recalcula la configuración de la ventana (al retirar el permiso de resize):
/// medido, sin ella la ventana volvía a su tamaño por defecto. Las pistas
/// `min == max` son las que impiden al gestor ofrecer otro tamaño.
#[cfg(target_os = "linux")]
pub fn set_size_constraints<W: gtk::prelude::GtkWindowExt + gtk::prelude::WidgetExt>(
    window: &W,
    width: i32,
    height: i32,
) {
    window.set_size_request(width, height);
    let geometry = gtk::gdk::Geometry::new(
        width,
        height,
        width,
        height,
        0,
        0,
        0,
        0,
        0.0,
        0.0,
        gtk::gdk::Gravity::Center,
    );
    window.set_geometry_hints(
        None::<&gtk::Widget>,
        Some(&geometry),
        gtk::gdk::WindowHints::MIN_SIZE | gtk::gdk::WindowHints::MAX_SIZE,
    );
}

/// Fija el tamaño de la ventana nativa (#179).
///
/// Pistas iguales (`min == max == tamaño`): el gestor no puede ofrecer otro
/// tamaño y GTK recorta cualquier reconfiguración. Además, la **petición de
/// tamaño** del widget: al retirar el permiso de resize, GTK recalcula la
/// configuración con ese mínimo y el tamaño concedido se conserva (medido:
/// sin ella la ventana volvía a su tamaño por defecto). El permiso de resize
/// se activa aquí y se retira nada más terminar el resize.
#[cfg(target_os = "linux")]
pub fn fix_size<W: gtk::prelude::GtkWindowExt + gtk::prelude::WidgetExt>(
    window: &W,
    width: i32,
    height: i32,
) {
    set_size_constraints(window, width, height);
    window.set_resizable(true);
    window.resize(width, height);
}

/// Aplica el tamaño y **retira el permiso de resize en la misma llamada
/// nativa** (#179).
///
/// El permiso de resize se abre sólo para el resize programático: al
/// retirarlo, `tao` deja de ofrecer cursor de redimensionar y de arrancar un
/// arrastre de borde. La petición de tamaño del widget conserva el tamaño
/// concedido cuando GTK recalcula la configuración.
///
/// Devuelve el estado del permiso **después** de la llamada (`true` =
/// cerrado). `set_resizable` no puede fallar, así que este valor no es un
/// canal de error ni una confirmación del resize: es el estado con el que
/// sigue el ciclo (cerrado ⇒ el gestor no ofrece cursor de redimensionado
/// ni arranca un arrastre de borde).
#[cfg(target_os = "linux")]
pub fn apply_size<W: gtk::prelude::GtkWindowExt + gtk::prelude::WidgetExt>(
    window: &W,
    width: i32,
    height: i32,
) -> bool {
    fix_size(window, width, height);
    window.set_resizable(false);
    !window.is_resizable()
}

/// Corre una llamada nativa en el hilo de UI y espera su resultado.
#[cfg(target_os = "linux")]
pub(crate) async fn on_ui<T: Send + 'static>(
    window: &tauri::WebviewWindow,
    call: impl FnOnce(&gtk::ApplicationWindow) -> T + Send + 'static,
) -> Option<T> {
    let (tx, mut rx) = tauri::async_runtime::channel(1);
    let target = window.clone();
    let inner = window.clone();
    target
        .run_on_main_thread(move || {
            // La ventana GTK sólo se usa aquí: nunca cruza a otro hilo.
            let value = inner.gtk_window().ok().map(|gtk| call(&gtk));
            let _ = tx.try_send(value);
        })
        .ok()?;
    // La espera está acotada: una llamada nativa que no responde no puede
    // dejar la colocación esperando para siempre.
    match tokio::time::timeout(UI_TIMEOUT, rx.recv()).await {
        Ok(Some(value)) => value,
        _ => None,
    }
}

/// La superficie GTK: cada llamada nativa ocurre en el hilo de UI.
#[cfg(target_os = "linux")]
struct UiSurface {
    window: tauri::WebviewWindow,
    /// El factor con el que se calculó la petición (no el de la ventana: en DPI
    /// mixto pueden diferir).
    scale: f64,
    /// La generación de la colocación: el cierre la comprueba dentro del hilo
    /// de UI, para que una colocación posterior no mueva la ventana a medias.
    generation: u64,
    /// El último tamaño pedido (físico): sirve para saber si el tamaño
    /// efectivo ya es el pedido (nada que esperar al compositor).
    requested: (i32, i32),
}

#[cfg(target_os = "linux")]
impl UiSurface {
    async fn new(window: tauri::WebviewWindow, scale: f64, generation: u64) -> Self {
        Self {
            window,
            scale,
            generation,
            requested: (0, 0),
        }
    }
}

#[cfg(target_os = "linux")]
impl Surface for UiSurface {
    async fn request_size(&mut self, width: i32, height: i32) -> bool {
        let (w, h) = (
            to_logical(width, self.scale),
            to_logical(height, self.scale),
        );
        self.requested = (width, height);
        let generation = self.generation;
        on_ui(&self.window, move |window| {
            if superseded(generation) {
                // La colocación está caducada: no se toca la ventana (y el
                // permiso sigue cerrado).
                return true;
            }
            // La pista de tamaño, las pistas `min == max` y el resize, con el
            // permiso de resize abierto **sólo** para el resize: la misma
            // llamada lo retira.
            let closed = apply_size(window, w, h);
            // El estado del permiso al terminar: tiene que quedar cerrado.
            closed
        })
        .await
        .unwrap_or(false)
    }

    async fn request_position(&mut self, x: i32, y: i32) -> bool {
        let (x, y) = (to_logical(x, self.scale), to_logical(y, self.scale));
        let generation = self.generation;
        on_ui(&self.window, move |window| {
            // La generación se comprueba **dentro** del hilo de UI: entre la
            // comprobación y el `move_` no cabe otra colocación.
            if superseded(generation) {
                return true;
            }
            use gtk::prelude::*;
            window.move_(x, y);
            true
        })
        .await
        .unwrap_or(false)
    }

    async fn set_size_constraints(&mut self, width: i32, height: i32) -> bool {
        let (w, h) = (
            to_logical(width, self.scale),
            to_logical(height, self.scale),
        );
        let generation = self.generation;
        on_ui(&self.window, move |window| {
            // La generación se comprueba **dentro** del hilo de UI, como en el
            // tamaño y en la posición: si esta colocación está caducada, sus
            // pistas no pisan las de la colocación que la sustituyó.
            if superseded(generation) {
                return true;
            }
            // La petición de tamaño y las pistas `min == max`, sin tocar el
            // tamaño de la ventana.
            set_size_constraints(window, w, h);
            true
        })
        .await
        .unwrap_or(false)
    }

    async fn read_geometry(&mut self) -> Result<Option<Geometry>, String> {
        on_ui(&self.window, move |window| {
            use gtk::prelude::*;
            // Sin ventana GDK todavía no hay superficie que leer.
            let Some(gdk_window) = window.window() else {
                return Ok(None);
            };
            // La señal real de visibilidad: la ventana y sus ancestros están
            // mapeados.
            if !gdk_window.is_viewable() {
                return Ok(None);
            }
            // La geometría que el servidor X tiene ahora mismo, en píxeles
            // físicos del **propio** monitor de la ventana: en DPI mixto el
            // factor de la petición puede ser otro.
            let scale = window.scale_factor() as f64;
            let (_, _, gw, gh) = gdk_window.geometry();
            let size = (to_physical(gw, scale), to_physical(gh, scale));
            // El origen: `gdk_window_get_origin` da las coordenadas relativas
            // a la raíz (que es lo que se informa). La tupla cruda es
            // `(retorno, x, y)` —el retorno va primero— y ese retorno **no**
            // significa nada (GDK3 lo documenta como «not meaningful,
            // ignore»), así que no puede ser un flag de éxito: la garantía
            // de «hay origen» la da `is_viewable()`, que ya se consultó
            // arriba. Por eso no se usa el respaldo de
            // `gdk_window_get_geometry`: es relativo al padre (el marco de
            // la decoración si el gestor reparenta la ventana) y mezclaría
            // dos espacios de coordenadas.
            let (ox, oy) = rooted_origin(gdk_window.origin(), scale);
            Ok(Some(Geometry {
                origin: (ox, oy),
                size,
            }))
        })
        .await
        .ok_or_else(|| "the native window could not be read".to_string())?
    }

    async fn settle(&mut self) {
        // El hilo de UI queda libre mientras el gestor responde.
        tokio::time::sleep(SETTLE).await;
    }
}

/// La única lectura del display GDK del binario (issue #180, revisión del
/// mantenedor: una sola detección del backend): cacheada en `OnceLock` y
/// **sólo en el hilo de UI** — GDK no se puede tocar desde otro hilo.
/// `transport()` (colocación) y `wm_compat::get_wm_info` (Ajustes/arrastre)
/// derivan de esta misma caché para no poder discrepar.
#[cfg(target_os = "linux")]
fn display_kind() -> DisplayKind {
    static DISPLAY_KIND: std::sync::OnceLock<DisplayKind> = std::sync::OnceLock::new();
    *DISPLAY_KIND.get_or_init(|| {
        use gtk::prelude::*;
        match gtk::gdk::Display::default() {
            Some(display) => kind_from_type_name(display.type_().name()),
            None => DisplayKind::Unknown,
        }
    })
}

/// El transporte de la superficie nativa, derivado del display real (caché
/// de `display_kind`, hilo de UI): X11/XWayland o native Wayland. `pub(crate)`
/// para que `start_main_ui` evalúe el transporte en el sitio de la llamada
/// del type hint (#250); corre en el hilo principal de `setup`.
#[cfg(target_os = "linux")]
pub(crate) fn transport() -> Transport {
    match display_kind() {
        DisplayKind::X11 => Transport::X11,
        DisplayKind::Wayland | DisplayKind::Unknown => Transport::Other,
    }
}

/// Detecta el transporte en el hilo de UI (GDK no admite otro hilo).
#[cfg(target_os = "linux")]
pub(crate) async fn transport_on_ui(window: &tauri::WebviewWindow) -> Transport {
    on_ui(window, |_| transport())
        .await
        .unwrap_or(Transport::Other)
}

/// Sonda del backend GDK efectivo para `wm_compat` (issue #180): la misma
/// lectura cacheada que decide la colocación, ejecutada en el hilo de UI.
/// Best-effort: sin display, tipo desconocido o hilo de UI que no responde
/// a tiempo degrada a `None` y decide el fallback por env
/// (`wm_compat::display_backend_from_env`).
#[cfg(target_os = "linux")]
pub async fn display_backend_on_ui(
    window: &tauri::WebviewWindow,
) -> Option<crate::wm_compat::DisplayBackend> {
    match on_ui(window, |_| display_kind()).await? {
        DisplayKind::X11 => Some(crate::wm_compat::DisplayBackend::X11),
        DisplayKind::Wayland => Some(crate::wm_compat::DisplayBackend::Wayland),
        DisplayKind::Unknown => None,
    }
}
