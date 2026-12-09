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

/// El anclaje: el borde del área de trabajo al que la ventana está pegada. Es el
/// **mismo** tipo que el de la regla pura: un solo vocabulario (#314).
pub use crate::visibility::Anchor;

/// Si la persona está arrastrando la tira ahora mismo (#314): mientras dura,
/// la app **no corrige nada**.
///
/// Los dos números de la puerta: hasta cuándo vale y cuál fue el último aviso
/// aplicado.
///
/// La puerta no es una bandera, es un **plazo**: cada aviso del front lo
/// renueva, así que si el desarme se pierde la puerta caduca sola y la regla
/// no puede quedar muerta hasta el siguiente gesto.
///
/// El IPC es **asíncrono**: una renovación ya en vuelo puede procesarse
/// después del desarme y volver a armar la puerta (#314). Por eso cada aviso
/// lleva su secuencia y uno más viejo que el último aplicado se descarta.
#[derive(Debug, Default)]
struct DragGate {
    /// Hasta cuándo vale el último aviso de arrastre.
    deadline: Option<std::time::Instant>,
    /// La secuencia del último aviso **aplicado**.
    seq: u64,
}

/// El estado de la puerta del arrastre (#314).
fn drag_state() -> &'static std::sync::Mutex<DragGate> {
    static STATE: std::sync::OnceLock<std::sync::Mutex<DragGate>> = std::sync::OnceLock::new();
    STATE.get_or_init(|| std::sync::Mutex::new(DragGate::default()))
}

/// Cuánto vive la puerta sin que el front la renueve (#314).
///
/// El front la renueva cada pocos segundos mientras dura el gesto, muy por
/// debajo de este plazo.
pub(crate) const DRAG_GATE_TTL: Duration = Duration::from_secs(10);

/// Arma la puerta hasta `deadline`.
///
/// Es el seam que permite probar la caducidad sin esperar: la puerta se
/// puede armar con un plazo vencido. Sólo lo usan las pruebas.
#[cfg(test)]
pub(crate) fn arm_drag_until(deadline: std::time::Instant) {
    drag_state()
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .deadline = Some(deadline);
}

/// La puerta la arma el frontend (`set_drag_active`): cada aviso renueva el
/// plazo y lleva la secuencia con la que se emitió.
///
/// Un aviso cuya secuencia es **más vieja** que la del último aplicado se
/// descarta: llegó tarde (el comando es asíncrono) y no puede rearmar la
/// puerta que un desarme posterior ya bajó. Desarmar la puerta que estaba
/// armada vuelve a intentar la corrección de cada ventana vigilada: durante el
/// gesto la regla no dijo nada, así que la ventana pudo quedar fuera de
/// pantalla.
pub(crate) fn set_dragging(active: bool, seq: u64) {
    let disarmed = {
        let mut gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
        if seq < gate.seq {
            // Un aviso viejo no puede rearmar la puerta (ni desarmar la nueva).
            return;
        }
        gate.seq = seq;
        let was_armed = gate.deadline.is_some();
        gate.deadline = active.then(|| std::time::Instant::now() + DRAG_GATE_TTL);
        was_armed && !active
    };
    if disarmed {
        retry_watched_windows();
    }
}

/// Ahora, en milisegundos desde epoch (#314, S16).
///
/// Es la escala de la semilla: un número que ningún contador de avisos puede
/// alcanzar, así que el frontend puede seguir contando por encima de lo que
/// el backend ya aplicó.
fn ahora_en_ms() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

/// La semilla de la secuencia del arrastre (#314, S16).
///
/// El contador del frontend se reinicia en cada carga del webview y el del
/// backend no: tras una recarga, el primer aviso del front (su número vuelve
/// a cero) sería más viejo que el último aplicado, el backend lo descartaría y
/// la puerta nunca se armaría —la regla pelearía con la persona que
/// arrastra—. El backend dice la semilla y el frontend la usa como base: sus
/// números quedan por encima de los que el backend ya aplicó.
///
/// La semilla **sólo** sube la secuencia de la puerta: no arma ni desarma y no
/// toca el plazo.
pub(crate) fn mint_drag_seq() -> u64 {
    mint_drag_seq_at(ahora_en_ms())
}

/// La semilla con el reloj ya calculado: el seam que permite comprobar el
/// clampeo cuando el reloj del sistema salta hacia atrás.
pub(crate) fn mint_drag_seq_at(now_ms: u64) -> u64 {
    let mut gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
    // El clampeo: la semilla nunca baja, ni aunque el reloj salte hacia atrás.
    let semilla = now_ms.max(gate.seq.saturating_add(1));
    gate.seq = semilla;
    semilla
}

/// La secuencia que el backend aplicó por última vez, para las pruebas.
#[cfg(test)]
pub(crate) fn drag_gate_seq() -> u64 {
    drag_state().lock().unwrap_or_else(|e| e.into_inner()).seq
}

/// Deja la puerta como recién arrancada, para las pruebas: sin plazo y con la
/// secuencia a cero (los avisos de un test no pueden descartar los del otro).
#[cfg(test)]
pub(crate) fn reset_drag_gate() {
    *drag_state().lock().unwrap_or_else(|e| e.into_inner()) = DragGate::default();
}

/// La puerta es una **bandera global**: se consulta desde cualquier hilo, no
/// desde el componente.
///
/// Pasado el plazo se desarma sola: un desarme perdido no puede dejar la
/// regla sin corregir hasta el siguiente gesto.
///
/// Al vencer el plazo se programa además el reintento de las ventanas
/// vigiladas (#314, S17): la ventana que quedó fuera de pantalla durante el
/// gesto no se recupera sola, y un desarme perdido es justo el caso en que
/// no llega ningún `Moved` nuevo. Como el plazo queda en `None`, sólo la
/// primera consulta que descubre la caducidad lo programa.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
pub(crate) fn dragging() -> bool {
    let (armada, caducada) = {
        let mut gate = drag_state().lock().unwrap_or_else(|e| e.into_inner());
        match gate.deadline {
            Some(deadline) if std::time::Instant::now() < deadline => (true, false),
            Some(_) => {
                gate.deadline = None;
                (false, true)
            }
            None => (false, false),
        }
    };
    if caducada {
        // El reintento se programa **fuera** del lock de la puerta: el
        // reintento toma el lock de las ventanas vigiladas y no puede quedar
        // anidado con el de la puerta.
        retry_watched_windows();
    }
    armada
}

/// Los monitores conectados, en el marco del sistema (la lista del frontend).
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

/// La geometría real de la ventana en el marco del sistema (el read-back de
/// X11). `None` si todavía no se puede leer: sin posición real no se puede
/// medir el desplazamiento.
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

/// La decisión de la regla, sin la ventana: se puede probar sola.
///
/// `current` es la posición real de la ventana en el marco del sistema y
/// `compositor_position` la misma ventana en el marco del compositor.
#[cfg(target_os = "linux")]
pub(crate) fn decide_visible_bounds(
    requested: crate::visibility::Rect,
    system: &[crate::visibility::Monitor],
    compositor_monitors: Option<&[crate::visibility::Monitor]>,
    current: Option<crate::visibility::Rect>,
    compositor_position: Option<(i32, i32)>,
    anchor: Option<crate::visibility::Anchor>,
    elegido: Option<&str>,
) -> Option<crate::detail_geometry::Bounds> {
    // Mientras la persona arrastra, la app no corrige nada (#314).
    if dragging() {
        return None;
    }
    decide_visible_bounds_unchecked(
        requested,
        system,
        compositor_monitors,
        current,
        compositor_position,
        anchor,
        elegido,
    )
}

/// De dónde sale la pantalla de destino (#314).
///
/// La colocación respeta la elección de la persona (la del config); la
/// recuperación, en cambio, vuelve a la pantalla donde el compositor soltó la
/// ventana: la **pantalla dueña**.
#[cfg(target_os = "linux")]
#[derive(Clone, Copy, PartialEq, Eq)]
enum Destino {
    /// El monitor que la persona eligió (el del config).
    Elegido,
    /// La pantalla que contiene la posición observada: la dueña de la ventana.
    DelCompositor,
}

/// Lo que decidió la regla en el marco del compositor (#314).
#[cfg(target_os = "linux")]
enum ResultadoDelCompositor {
    /// La ventana ya está en una pantalla alcanzable: no se mueve nada.
    Visible,
    /// La ventana se devuelve a este punto (en el marco del sistema, donde la
    /// ventana se coloca de verdad).
    Corregir(crate::detail_geometry::Bounds),
    /// No hay pantalla alcanzable: en este marco no se puede decidir.
    SinPantalla,
}

/// El monitor de destino cuando no hay dueña (#314).
///
/// El vacío (la ventana fuera de toda pantalla) es el caso reportado en
/// #314: ahí el destino **no** puede depender del orden de la lista de
/// monitores. La lista del compositor viene en su orden crudo
/// (`hyprctl monitors -j`), así que el orden no puede decidir.
///
/// El destino es, entonces, el monitor que la persona eligió (si está en la
/// lista) y, si no, el de más solape con un desempate estable.
#[cfg(target_os = "linux")]
fn monitor_de_respaldo<'a>(
    rect: &crate::visibility::Rect,
    monitores: &'a [crate::visibility::Monitor],
    elegido: Option<&str>,
) -> Option<&'a crate::visibility::Monitor> {
    crate::visibility::monitor_elegido(elegido, monitores)
        .or_else(|| monitor_con_mas_solape(rect, monitores))
}

/// El monitor de más solape con el rectángulo, con un **desempate estable**
/// (#314): a igualdad de solape gana el que esté antes por nombre.
///
/// Sin este desempate, dos monitores con el mismo solape darían destinos
/// distintos según el orden de la lista, que es el orden crudo del
/// proveedor.
#[cfg(target_os = "linux")]
fn monitor_con_mas_solape<'a>(
    rect: &crate::visibility::Rect,
    monitores: &'a [crate::visibility::Monitor],
) -> Option<&'a crate::visibility::Monitor> {
    let mut mejor: Option<(&crate::visibility::Monitor, i64)> = None;
    for monitor in monitores {
        let solape = monitor.rect.overlap(rect);
        mejor = match mejor {
            None => Some((monitor, solape)),
            Some((mejor_monitor, mejor_solape)) => match solape.cmp(&mejor_solape) {
                // Más solape: gana el nuevo.
                std::cmp::Ordering::Greater => Some((monitor, solape)),
                // Menos solape: sigue el mejor.
                std::cmp::Ordering::Less => Some((mejor_monitor, mejor_solape)),
                // El desempate: el nombre decide, no el orden de la lista.
                std::cmp::Ordering::Equal => {
                    if nombre_del_monitor(monitor) < nombre_del_monitor(mejor_monitor) {
                        Some((monitor, solape))
                    } else {
                        Some((mejor_monitor, mejor_solape))
                    }
                }
            },
        };
    }
    mejor.map(|(monitor, _)| monitor)
}

/// El nombre del monitor, para el desempate (#314).
#[cfg(target_os = "linux")]
fn nombre_del_monitor(monitor: &crate::visibility::Monitor) -> &str {
    monitor.name.as_deref().unwrap_or("")
}

/// La decisión en el marco del compositor (#314).
///
/// El desplazamiento entre los dos marcos se **mide** en cada comprobación y
/// la vuelta al del sistema usa ese desplazamiento. Los candidatos son las
/// pantallas **alcanzables**: mandar la ventana a una inalcanzable la
/// dejaría en el vacío.
///
/// El destino es la pantalla que contiene la posición observada (la dueña) o,
/// si se pide lo contrario, el monitor que la persona eligió: en los dos
/// casos se busca **en la lista de alcanzables**, nunca en la del sistema.
#[cfg(target_os = "linux")]
fn decide_in_the_compositor(
    requested: crate::visibility::Rect,
    current: crate::visibility::Rect,
    system: &[crate::visibility::Monitor],
    compositor_monitors: &[crate::visibility::Monitor],
    position: (i32, i32),
    anchor: Option<crate::visibility::Anchor>,
    destino: Destino,
    elegido: Option<&str>,
) -> ResultadoDelCompositor {
    use crate::visibility::{self, Verdict};

    let frames = crate::compositor::Frames::new(system, compositor_monitors);
    let measured = crate::compositor::Offset::measured((current.x, current.y), position);
    let reachable = frames.reachable(measured);
    if reachable.is_empty() {
        return ResultadoDelCompositor::SinPantalla;
    }
    let current_in_compositor =
        crate::visibility::Rect::new(position.0, position.1, current.w, current.h);
    let monitor = match destino {
        // La dueña: la pantalla que contiene la posición observada. En el
        // vacío no hay dueña: el destino es el monitor que la persona eligió
        // (si es alcanzable) y, si no, el de más solape.
        Destino::DelCompositor => visibility::owner_of(&current_in_compositor, &reachable)
            .or_else(|| monitor_de_respaldo(&current_in_compositor, &reachable, elegido)),
        // El monitor que la persona eligió, si está entre las alcanzables.
        Destino::Elegido => visibility::monitor_elegido(elegido, &reachable)
            .or_else(|| monitor_de_respaldo(&current_in_compositor, &reachable, elegido)),
    };
    let veredicto = match monitor {
        Some(monitor) => visibility::contain(
            &current_in_compositor,
            std::slice::from_ref(monitor),
            anchor,
        ),
        // Sin pantallas con las que decidir: no se mueve nada.
        None => crate::visibility::Verdict::NoMonitor,
    };
    match veredicto {
        Verdict::Corrected(corrected) => {
            let (x, y) = measured.to_system((corrected.x, corrected.y));
            ResultadoDelCompositor::Corregir(crate::detail_geometry::Bounds {
                x,
                y,
                w: requested.w,
                h: requested.h,
            })
        }
        Verdict::Visible => ResultadoDelCompositor::Visible,
        // Sin monitores no hay con qué decidir: no se mueve nada.
        Verdict::NoMonitor => ResultadoDelCompositor::SinPantalla,
    }
}

/// La misma decisión **sin** la puerta del arrastre: la pregunta «¿manda la
/// persona ahora mismo?» la hace el que la invoca, no la regla.
///
/// `elegido` es el monitor que la persona eligió (#314, S3): si está
/// disponible en el marco en el que se decide, la contención se resuelve
/// **contra ese monitor** (no salta a otro); si no, es lo de siempre.
///
/// Esta es la decisión de la **colocación**: el destino es el monitor que la
/// persona eligió. La de la **recuperación** la decide
/// [`decide_after_move`], que va a la pantalla dueña.
#[cfg(target_os = "linux")]
pub(crate) fn decide_visible_bounds_unchecked(
    requested: crate::visibility::Rect,
    system: &[crate::visibility::Monitor],
    compositor_monitors: Option<&[crate::visibility::Monitor]>,
    current: Option<crate::visibility::Rect>,
    compositor_position: Option<(i32, i32)>,
    anchor: Option<crate::visibility::Anchor>,
    elegido: Option<&str>,
) -> Option<crate::detail_geometry::Bounds> {
    use crate::visibility::{self, Verdict};

    // Con compositor: la comparación es en su marco (el que ve la persona) y la
    // vuelta al del sistema usa el desplazamiento **medido** de esta ventana.
    if let (Some(compositor_monitors), Some(current)) = (compositor_monitors, current) {
        let Some(position) = compositor_position else {
            // El compositor está pero nuestra ventana no aparece en él: no
            // sabemos dónde está, y «no está en el compositor» no es lo mismo
            // que «está en el vacío». No se mueve nada.
            return None;
        };
        // El destino es el monitor que la persona eligió: la colocación
        // respeta su elección.
        match decide_in_the_compositor(
            requested,
            current,
            system,
            compositor_monitors,
            position,
            anchor,
            Destino::Elegido,
            elegido,
        ) {
            ResultadoDelCompositor::Corregir(bounds) => return Some(bounds),
            ResultadoDelCompositor::Visible => return None,
            // Sin pantalla alcanzable: la decisión sigue siendo la del sistema.
            ResultadoDelCompositor::SinPantalla => {}
        }
    }

    // Sin compositor (o sin con qué decidir en el suyo): el marco del sistema.
    match visibility::contain_elegido(&requested, system, anchor, elegido) {
        Verdict::Visible | Verdict::NoMonitor => None,
        Verdict::Corrected(r) => Some(crate::detail_geometry::Bounds {
            x: r.x,
            y: r.y,
            w: r.w,
            h: r.h,
        }),
    }
}

/// Los números que necesita la regla, leídos del sistema y del compositor.
///
/// Se leen **una vez**: el movimiento y la colocación consultan los mismos
/// números.
#[cfg(target_os = "linux")]
struct RuleInputs {
    /// Los monitores del sistema (el marco de la petición).
    system: Vec<crate::visibility::Monitor>,
    /// Los monitores del compositor (el marco de lo que ve la persona).
    compositor_monitors: Option<Vec<crate::visibility::Monitor>>,
    /// La posición real de la ventana en el marco del sistema (read-back).
    current: Option<crate::visibility::Rect>,
    compositor_position: Option<(i32, i32)>,
}
#[cfg(target_os = "linux")]
async fn rule_inputs(window: &tauri::WebviewWindow) -> Option<RuleInputs> {
    let system = system_monitors(window)?;
    let frame = crate::compositor::frame();
    let compositor_monitors = frame.monitors();
    let current = read_window_rect(window).await;
    let compositor_position =
        current.and_then(|c| frame.window_position(crate::compositor::APP_CLASS, c.w, c.h));
    Some(RuleInputs {
        system,
        compositor_monitors,
        current,
        compositor_position,
    })
}

/// La contención de la ventana, con el monitor que la persona eligió (#314, S3).
/// `elegido` es el nombre del monitor que se respeta: si está **disponible**
/// en el marco en el que se decide, la contención se resuelve contra él.
#[cfg(target_os = "linux")]
pub(crate) async fn visible_bounds_chosen(
    window: &tauri::WebviewWindow,
    requested: crate::visibility::Rect,
    anchor: Option<crate::visibility::Anchor>,
    elegido: Option<&str>,
) -> Option<crate::detail_geometry::Bounds> {
    let inputs = rule_inputs(window).await?;
    decide_visible_bounds(
        requested,
        &inputs.system,
        inputs.compositor_monitors.as_deref(),
        inputs.current,
        inputs.compositor_position,
        anchor,
        elegido,
    )
}

/// Lo que decidió la regla en el camino de la **recuperación** (#314).
///
/// «No lo puedo decidir» no es «está donde debe»: son dos estados
/// distintos, y el primero no puede cerrar el episodio.
#[cfg(target_os = "linux")]
enum ResultadoDeLaDecision {
    /// La ventana ya está donde debía: no hay nada que corregir.
    EnSuSitio,
    /// La ventana se devuelve a este punto (en el marco del sistema, donde la
    /// ventana se coloca de verdad).
    Corregir(crate::detail_geometry::Bounds),
    /// No se pudo decidir: no se sabe dónde está la ventana.
    SinDecision,
}

/// La decisión de la recuperación, con sus tres estados (#314).
///
/// El destino es la **pantalla dueña** (#314): la que contiene la posición
/// observada (dónde soltó la ventana el compositor). El monitor que la
/// persona eligió (el del config) es sólo el **respaldo**, para cuando no hay
/// observación del compositor: con observación, una ventana que ya está
/// visible en su pantalla no se mueve.
///
/// Cuando el compositor **no lista nuestra ventana** (pasa durante un
/// arrastre del compositor), no se sabe dónde está: la decisión es
/// `SinDecision`, no «está donde debe». Tampoco se cae al marco del sistema:
/// durante un arrastre el desplazamiento medido no es 0 y se decidiría en el
/// marco equivocado (moviendo la ventana mientras el compositor la arrastra).
#[cfg(target_os = "linux")]
fn decide_despues_del_movimiento(
    current: Option<crate::visibility::Rect>,
    system: &[crate::visibility::Monitor],
    compositor_monitors: Option<&[crate::visibility::Monitor]>,
    compositor_position: Option<(i32, i32)>,
    anchor: Option<crate::visibility::Anchor>,
    elegido: Option<&str>,
) -> ResultadoDeLaDecision {
    use crate::visibility::{self, Verdict};

    // Quien arrastra manda: durante el arrastre no se corrige nada.
    if dragging() {
        return ResultadoDeLaDecision::EnSuSitio;
    }
    let Some(current) = current else {
        return ResultadoDeLaDecision::SinDecision;
    };
    // Con observación del compositor, el destino es la pantalla dueña.
    if let Some(compositor_monitors) = compositor_monitors {
        let Some(position) = compositor_position else {
            // El compositor está pero nuestra ventana no aparece en él: no
            // sabemos dónde está, y «no está en el compositor» no es lo mismo
            // que «está en el vacío».
            return ResultadoDeLaDecision::SinDecision;
        };
        return match decide_in_the_compositor(
            current,
            current,
            system,
            compositor_monitors,
            position,
            anchor,
            Destino::DelCompositor,
            elegido,
        ) {
            ResultadoDelCompositor::Corregir(bounds) => ResultadoDeLaDecision::Corregir(bounds),
            // Sin pantalla alcanzable no hay destino: no se mueve nada.
            ResultadoDelCompositor::Visible | ResultadoDelCompositor::SinPantalla => {
                ResultadoDeLaDecision::EnSuSitio
            }
        };
    }
    // Sin observación del compositor: el destino es el monitor que la persona
    // eligió, que es el respaldo de la regla. En el vacío (la ventana fuera de
    // toda pantalla) el destino tampoco puede depender del orden de la lista.
    let destino = monitor_de_respaldo(&current, system, elegido);
    let Some(destino) = destino else {
        return ResultadoDeLaDecision::EnSuSitio;
    };
    match visibility::contain(&current, std::slice::from_ref(destino), anchor) {
        Verdict::Visible | Verdict::NoMonitor => ResultadoDeLaDecision::EnSuSitio,
        Verdict::Corrected(r) => ResultadoDeLaDecision::Corregir(crate::detail_geometry::Bounds {
            x: r.x,
            y: r.y,
            w: r.w,
            h: r.h,
        }),
    }
}

/// La decisión de la recuperación, sin los estados: `None` cuando no hay nada
/// que mover.
///
/// Es la forma que usan las pruebas: lo que importa es *dónde* dejaría la
/// ventana la regla.
#[cfg(target_os = "linux")]
#[cfg_attr(not(test), allow(dead_code))]
pub(crate) fn decide_after_move(
    current: Option<crate::visibility::Rect>,
    system: &[crate::visibility::Monitor],
    compositor_monitors: Option<&[crate::visibility::Monitor]>,
    compositor_position: Option<(i32, i32)>,
    anchor: Option<crate::visibility::Anchor>,
    elegido: Option<&str>,
) -> Option<crate::detail_geometry::Bounds> {
    match decide_despues_del_movimiento(
        current,
        system,
        compositor_monitors,
        compositor_position,
        anchor,
        elegido,
    ) {
        ResultadoDeLaDecision::Corregir(bounds) => Some(bounds),
        ResultadoDeLaDecision::EnSuSitio | ResultadoDeLaDecision::SinDecision => None,
    }
}

/// Lo que pasó al devolver la ventana a una pantalla (#314).
///
/// El episodio se cierra **sólo** cuando la ventana está efectivamente donde
/// debe: una lectura fallida no lo dice, y tampoco un «no lo pude decidir».
#[cfg(target_os = "linux")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum Recuperacion {
    /// La ventana ya estaba donde debía: no hay nada que corregir.
    EnSuSitio,
    /// El gestor no concedió el movimiento: el enfriamiento queda anotado y
    /// el intento siguiente queda programado.
    Rechazada,
    /// No se pudo leer la posición: no se sabe dónde está la ventana.
    SinLectura,
    /// No se pudo decidir: el compositor no lista nuestra ventana (o no se
    /// sabe en qué marco está). No es «está donde debe»: el episodio sigue
    /// abierto.
    SinDecision,
    /// Otra colocación sustituyó a esta: es una cancelación, no un rechazo.
    Sustituido,
}

/// Por el camino de la colocación: la misma regla, el mismo ciclo y la misma
/// generación (una colocación posterior cancela a esta).
///
/// Devuelve qué pasó: el episodio se cierra sólo cuando la ventana está
/// efectivamente donde debía.
#[cfg(target_os = "linux")]
pub(crate) async fn recover_after_move(
    window: &tauri::WebviewWindow,
    anchor: Option<crate::visibility::Anchor>,
) -> Recuperacion {
    // Sólo se decide en el transporte en el que la ventana se puede mover
    // (X11/XWayland), como hace `place()`: en Wayland nativo `window.move_`
    // no la mueve, así que decidir ahí sería un rechazo sin fin.
    if !se_puede_mover(transport_on_ui(window).await) {
        return Recuperacion::EnSuSitio;
    }
    let Some(inputs) = rule_inputs(window).await else {
        // Sin los números de la regla no hay nada que decidir: la lectura
        // falló y el episodio sigue abierto.
        return Recuperacion::SinLectura;
    };
    // El monitor preferido de este camino es el del **config** (`dock_monitor`):
    // es el respaldo, para cuando no hay observación del compositor.
    let elegido = dock_monitor(window);
    // Sin la posición real de la ventana no se puede decidir nada.
    let Some(current) = inputs.current else {
        return Recuperacion::SinLectura;
    };
    let corrected = match decide_despues_del_movimiento(
        Some(current),
        &inputs.system,
        inputs.compositor_monitors.as_deref(),
        inputs.compositor_position,
        anchor,
        elegido.as_deref(),
    ) {
        // La ventana ya estaba donde debía.
        ResultadoDeLaDecision::EnSuSitio => return Recuperacion::EnSuSitio,
        // No se pudo decidir: el episodio sigue abierto (no es «está donde
        // debe»).
        ResultadoDeLaDecision::SinDecision => return Recuperacion::SinDecision,
        ResultadoDeLaDecision::Corregir(corrected) => corrected,
    };
    let movimiento = move_window_to(window, corrected).await;
    let applied = movimiento == ResultadoDelMovimiento::Aplicado;
    match movimiento {
        // La ventana volvió a una pantalla: el episodio se cierra (lo hace el
        // propio movimiento, que ya la dejó donde debía).
        ResultadoDelMovimiento::Aplicado => Recuperacion::EnSuSitio,
        // Otra colocación sustituyó a esta: es una cancelación, no un
        // rechazo. El episodio se cierra (esa colocación trae su propia
        // regla) y no hay nada que reintentar.
        ResultadoDelMovimiento::Sustituido => Recuperacion::Sustituido,
        // El gestor no concedió el movimiento: el enfriamiento queda anotado
        // y el intento siguiente, programado.
        ResultadoDelMovimiento::Rechazado => Recuperacion::Rechazada,
    }
}

/// Lo que pasó al mover la ventana (#314).
#[cfg(target_os = "linux")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum ResultadoDelMovimiento {
    /// La ventana quedó donde debía.
    Aplicado,
    /// Otra colocación sustituyó a esta: es una cancelación, no un rechazo.
    Sustituido,
    /// El gestor no concedió el movimiento.
    Rechazado,
}

/// Si este desenlace es un **rechazo** (#314): el gestor no concedió el
/// movimiento.
///
/// `Superseded` **no** lo es: es una cancelación (otra colocación sustituyó
/// a esta), así que no hace crecer el enfriamiento ni avisa del fallo.
#[cfg(target_os = "linux")]
pub(crate) fn es_rechazo(status: Status) -> bool {
    status != Status::Superseded
}

/// Si en este transporte la ventana se puede mover (#314): sólo en
/// X11/XWayland, como en `place()`.
///
/// En Wayland nativo `window.move_` no mueve la ventana: decidir ahí sería
/// un rechazo sin fin.
#[cfg(target_os = "linux")]
pub(crate) fn se_puede_mover(transport: Transport) -> bool {
    transport == Transport::X11
}

/// Mueve la ventana al punto corregido (#314), por el camino de la colocación.
#[cfg(target_os = "linux")]
async fn move_window_to(
    window: &tauri::WebviewWindow,
    bounds: crate::detail_geometry::Bounds,
) -> ResultadoDelMovimiento {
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
        // La ventana volvió a una pantalla: el episodio se cierra, el próximo
        // fallo volvería a avisar y no queda ningún intento pendiente.
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        if let Some(watch) = watches.get_mut(&label) {
            watch.close_episode();
        }
        return ResultadoDelMovimiento::Aplicado;
    }
    if !es_rechazo(report.status) {
        // Otra colocación sustituyó a esta: es una cancelación, no un rechazo.
        // No hace crecer el enfriamiento ni avisa del fallo.
        return ResultadoDelMovimiento::Sustituido;
    }
    // Un rechazo significa que otro tiene el control de la ventana (el
    // gestor de ventanas la está arrastrando): no se reintenta hasta que
    // pasa el enfriamiento; pasado, se vuelve a intentar (una ventana que
    // no se ve es difícil de mover). El aviso no se repite dentro del
    // mismo episodio: el motivo se dice una vez, no en cada intento.
    if refuse_watched(&label, Instant::now()) {
        eprintln!(
            "quorb:#314: la ventana fuera de pantalla no se pudo devolver: {:?}",
            report.reason
        );
    }
    ResultadoDelMovimiento::Rechazado
}

/// Anota el rechazo de una ventana vigilada y **programa** el intento
/// siguiente para cuando termine el enfriamiento (#314): un rechazo no es el
/// final, la ventana sigue sin verse.
///
/// Devuelve si toca avisar del fallo: el motivo se dice una vez por episodio.
#[cfg(target_os = "linux")]
pub(crate) fn refuse_watched(label: &str, now: Instant) -> bool {
    let (warn, delay) = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let watch = watches.entry(label.to_string()).or_default();
        if watch.destruida() {
            // La ventana ya no existe: no hay rechazo que anotar (#314).
            return false;
        }
        watch.refuse(now);
        (watch.warn_refusal(), watch.retry_in(now))
    };
    if let Some(delay) = delay {
        schedule_retry(label, delay);
    }
    warn
}

/// Las ventanas a las que la regla de visibilidad se aplica (#314).
///
/// La regla es de la **tira** y de su **panel de detalle**: las demás
/// ventanas (Ajustes, el overlay, el selector de idioma) no se vigilan, no se
/// leen y no se corrigen. Ajustes es una ventana normal: el gestor de
/// ventanas ya la mantiene dentro del área de trabajo y la regla no le hace
/// falta (además, el ciclo de corrección fija el tamaño de la ventana).
pub(crate) fn la_regla_manda_en(etiqueta: &str) -> bool {
    etiqueta == crate::WIDGET || etiqueta == crate::DETAIL
}

/// La ventana se movió (#314): se anota dónde está y se difiere la corrección.
///
/// Corregir mientras la persona mueve la ventana no sirve: el gestor de
/// ventanas tiene su propio agarre e ignora nuestra posición (el read-back no
/// cuadra), así que cada intento se rechaza y se repite. La corrección espera
/// a que la ventana se quede quieta un momento (`MOVE_STILL_FOR`).
#[cfg(target_os = "linux")]
pub(crate) async fn on_window_moved(window: &tauri::WebviewWindow) {
    // La regla es de la tira y de su panel de detalle (#314): las demás
    // ventanas ni se leen ni se vigilan.
    if !la_regla_manda_en(window.label()) {
        return;
    }
    let label = window.label().to_string();
    if dragging() {
        // La persona está arrastrando: la ventana se **registra** en la
        // vigilancia (así el desarme y la caducidad del plazo la encuentran),
        // pero **sin** anotar la posición: durante el gesto no se corrige
        // nada.
        registra_movimiento_durante_el_gesto(&label, Some(window));
        return;
    }
    let current = read_window_rect(window).await;
    {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let watch = watches.entry(label.clone()).or_default();
        // El vigía guarda la ventana: el intento programado la necesita.
        watch.track(window);
    }
    // La decisión y el diferimiento van con datos planos: la etiqueta y el
    // rectángulo observado.
    registra_movimiento(&label, current);
}

/// El movimiento de una ventana **durante el gesto** (#314).
///
/// La ventana se registra en la vigilancia aunque la puerta esté armada: sin
/// esa entrada, ni el desarme ni la caducidad del plazo tienen a quién
/// reintentar (la ventana se movió sólo durante el gesto y quedó fuera de
/// pantalla).
///
/// **No** se anota la posición: durante el gesto la app no corrige nada.
#[cfg(target_os = "linux")]
pub(crate) fn registra_movimiento_durante_el_gesto(
    etiqueta: &str,
    window: Option<&tauri::WebviewWindow>,
) {
    if !la_regla_manda_en(etiqueta) {
        return;
    }
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    let watch = watches.entry(etiqueta.to_string()).or_default();
    if let Some(window) = window {
        watch.track(window);
    }
}

/// El movimiento de una ventana, con datos planos (#314): anota dónde está y
/// difiere la corrección.
///
/// La etiqueta y el rectángulo observado son todo lo que la decisión
/// necesita; la ventana nativa se guarda aparte (el intento programado la
/// necesita para corregir).
#[cfg(target_os = "linux")]
pub(crate) fn registra_movimiento(label: &str, current: Option<crate::visibility::Rect>) {
    // La regla es de la tira y de su panel de detalle (#314): las demás
    // ventanas no se vigilan.
    if !la_regla_manda_en(label) {
        return;
    }
    // La puerta se consulta aquí: este camino decide por sí mismo.
    if dragging() {
        return;
    }
    {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let watch = watches.entry(label.to_string()).or_default();
        watch.observe(current, Instant::now());
    }
    // El intento se difiere: si la ventana se mueve otra vez, el siguiente
    // movimiento vuelve a diferirlo **y deja a éste sin actuar** (sólo el
    // intento más reciente manda).
    schedule_retry(label, MOVE_STILL_FOR);
}

/// Programa un intento de corrección para una ventana vigilada dentro de
/// `delay` (#314).
///
/// El intento reserva su número: si se programa otro después, éste ya no actúa
/// (sólo el más reciente manda, aunque su lectura de la ventana llegue tarde y
/// el más viejo despierte el último).
///
/// En las pruebas no se duerme ni se toca una ventana nativa: el intento se
/// anota, para comprobar **qué** se programó y **cuándo**.
#[cfg(target_os = "linux")]
pub(crate) fn schedule_retry(label: &str, delay: Duration) {
    let (window, attempt) = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        let watch = watches.entry(label.to_string()).or_default();
        if watch.destruida() {
            // La ventana ya no existe: un intento en vuelo no puede recrear
            // su vigilancia (#314).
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
        // Sin la ventana anotada no hay a quién corregir.
        return;
    };
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(delay).await;
        attempt_correction(&window, attempt).await;
    });
}

/// Tras desarmar la puerta, cada ventana vigilada vuelve a intentarlo en el
/// acto (#314): durante el gesto la regla no dijo nada y la ventana pudo
/// quedar fuera de pantalla.
#[cfg(target_os = "linux")]
fn retry_watched_windows() {
    let now = Instant::now();
    let retries: Vec<(String, Duration)> = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        watches
            .iter_mut()
            .filter_map(|(label, watch)| {
                if watch.destruida() {
                    // La ventana ya no existe: no hay a quién devolver.
                    return None;
                }
                watch.release(now);
                watch.retry_in(now).map(|delay| (label.clone(), delay))
            })
            .collect()
    };
    for (label, delay) in retries {
        schedule_retry(&label, delay);
    }
}

/// Fuera de Linux no hay corrección que reintentar.
#[cfg(not(target_os = "linux"))]
fn retry_watched_windows() {}

/// Olvida la ventana vigilada (#314, S18): la ventana se destruyó, así que su
/// entrada ya no sirve para nada y no debe volver a programar intentos.
///
/// La entrada queda **marcada** como destruida (no se borra): un intento en
/// vuelo la recrearía al buscarla y la ventana destruida volvería a la
/// vigilancia para siempre.
#[cfg(target_os = "linux")]
pub(crate) fn forget_window(label: &str) {
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches.entry(label.to_string()).or_default().destruye();
}

/// Fuera de Linux no hay ventanas vigiladas que olvidar.
#[cfg(not(target_os = "linux"))]
pub(crate) fn forget_window(_label: &str) {}

/// Si el intento puede actuar ahora (#314).
///
/// Lo deciden dos estados: la puerta del arrastre (quien arrastra manda: con
/// la puerta armada el intento no hace nada) y la vigilancia de la ventana
/// (que dice si la ventana lleva quieta lo suficiente y si este intento es el
/// más reciente de los programados).
///
/// Es una decisión de valores: se puede comprobar sola, sin ventana nativa.
///
/// Vive en el camino de Linux, que es el único que la usa (con la puerta
/// armada el intento no hace nada): en las demás plataformas no se compila.
#[cfg(target_os = "linux")]
pub(crate) fn puede_actuar(puerta_armada: bool, vigilancia_lista: bool) -> bool {
    !puerta_armada && vigilancia_lista
}

/// Lo que el intento tiene que hacer (#314).
///
/// Es una decisión de valores: se puede comprobar sola, sin ventana nativa.
#[cfg(target_os = "linux")]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum Paso {
    /// La puerta del arrastre está armada: no se corrige nada. No hace falta
    /// reprogramar: el desarme y la caducidad del plazo ya lo hacen.
    PuertaArmada,
    /// Otro intento es más reciente: ese manda (no habría dos cadenas).
    Superado,
    /// Todavía no es el momento: el intento se reprograma dentro de este plazo.
    Esperar(Duration),
    /// El intento puede actuar.
    Actuar,
}

/// El paso del intento (#314): lo decide la vigilancia de la ventana.
#[cfg(target_os = "linux")]
fn paso_del_intento(watch: &MoveWatch, now: Instant, attempt: u64, puerta_armada: bool) -> Paso {
    // La puerta del arrastre y la vigilancia deciden si el intento puede
    // actuar.
    if !puede_actuar(puerta_armada, watch.es_el_mas_reciente(attempt)) {
        return if puerta_armada {
            Paso::PuertaArmada
        } else {
            Paso::Superado
        };
    }
    if watch.may_act(now, attempt) {
        return Paso::Actuar;
    }
    // Todavía no es el momento: el enfriamiento o la ventana que se mueve.
    match watch.espera_para_el_siguiente(now) {
        Some(espera) => Paso::Esperar(espera),
        None => Paso::Actuar,
    }
}

/// Prepara el intento (#314): si no puede actuar, se reprograma.
///
/// La cadena no depende de que pase algo externo: un intento que no puede
/// actuar deja el siguiente programado.
#[cfg(target_os = "linux")]
pub(crate) fn prepara_el_intento(
    etiqueta: &str,
    now: Instant,
    attempt: u64,
    puerta_armada: bool,
) -> Paso {
    let paso = {
        let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
        match watches.get_mut(etiqueta) {
            Some(watch) if watch.destruida() => {
                // La ventana ya no existe: no hay cadena que seguir (#314).
                Paso::Superado
            }
            Some(watch) => paso_del_intento(watch, now, attempt, puerta_armada),
            // Sin vigilancia no hay nada que hacer: no hay cadena que seguir.
            None => Paso::Superado,
        }
    };
    if let Paso::Esperar(espera) = paso {
        // El intento se reprograma solo: la cadena sigue viva sin que pase
        // nada externo.
        schedule_retry(etiqueta, espera);
    }
    paso
}

/// Cierra el episodio o deja el intento pendiente (#314).
///
/// El episodio se cierra **sólo** cuando la ventana está efectivamente donde
/// debe: una lectura fallida no lo dice, y un «no lo pude decidir» tampoco.
///
/// Devuelve si el episodio quedó cerrado.
#[cfg(target_os = "linux")]
pub(crate) fn resuelve_el_episodio(etiqueta: &str, resultado: Recuperacion, now: Instant) -> bool {
    match resultado {
        Recuperacion::EnSuSitio => {
            let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
            let watch = watches.entry(etiqueta.to_string()).or_default();
            if watch.destruida() {
                // La ventana ya no existe: no hay episodio que cerrar.
                return false;
            }
            watch.close_episode();
            true
        }
        Recuperacion::Sustituido => {
            // Otra colocación sustituyó a esta: es una cancelación, no un
            // rechazo. El episodio se cierra (esa colocación trae su propia
            // regla) y no queda ningún reintento pendiente.
            let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
            let watch = watches.entry(etiqueta.to_string()).or_default();
            if watch.destruida() {
                return false;
            }
            watch.close_episode();
            true
        }
        Recuperacion::Rechazada => {
            // El enfriamiento ya quedó anotado y el intento siguiente ya está
            // programado (lo hace el propio rechazo).
            false
        }
        Recuperacion::SinLectura | Recuperacion::SinDecision => {
            // Los dos «no supe»: no se pudo leer la ventana o no se pudo
            // decidir dónde está. El episodio **no** se cierra: la cadena se
            // reprograma con el retroceso creciente de su propio tope.
            let espera = {
                let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
                let watch = watches.entry(etiqueta.to_string()).or_default();
                if watch.destruida() {
                    // La ventana ya no existe: no hay nada que reintentar.
                    return false;
                }
                let visible = watch.es_visible();
                watch.anota_no_supo();
                match accion_del_no_supo(visible, watch.no_supo()) {
                    AccionDelNoSupo::Parar => {
                        // El ciclo se para: no queda nada corriendo en
                        // silencio. Un movimiento nuevo o la colocación lo
                        // reinician.
                        watch.cierra_el_no_supo();
                        None
                    }
                    AccionDelNoSupo::Reintentar(espera) => {
                        watch.programa_el_no_supo(now, espera);
                        Some(espera)
                    }
                }
            };
            if let Some(espera) = espera {
                schedule_retry(etiqueta, espera);
            }
            false
        }
    }
}

/// Lo que hace el ciclo de «no supe» (#314).
#[cfg(target_os = "linux")]
enum AccionDelNoSupo {
    /// Parar: no queda nada corriendo en silencio.
    Parar,
    /// Reintentar dentro de este plazo.
    Reintentar(Duration),
}

/// Qué hacer tras un «no supe» (#314).
///
/// Una ventana **oculta** no está «fuera de pantalla» (no está en ninguna
/// pantalla): el ciclo se para. Cuando la ventana vuelva a estar visible, el
/// recálculo lo pide el camino de la colocación (el frontend llama
/// `setWidgetBounds` → `place()` → la regla), así que no hace falta ningún
/// evento nuevo.
///
/// Una ventana visible pero no decidible se reintenta con el **retroceso
/// creciente** (2 s → 4 s → 8 s → 16 s → 30 s), hasta el **tope** de
/// intentos del episodio.
#[cfg(target_os = "linux")]
fn accion_del_no_supo(visible: bool, no_supo: u32) -> AccionDelNoSupo {
    if !visible || no_supo > NO_SUPO_MAX {
        return AccionDelNoSupo::Parar;
    }
    AccionDelNoSupo::Reintentar(espera_creciente(no_supo))
}

/// El tope de intentos de «no supe» por episodio (#314).
///
/// Es el tope de **esa** cadena: el de los rechazos es otro (y su reintento
/// no se abandona nunca). Al agotarlo, el episodio se cierra y no queda nada
/// corriendo en silencio.
#[cfg(target_os = "linux")]
pub(crate) const NO_SUPO_MAX: u32 = 6;

/// El intento diferido: si la ventana ha podido quedar quieta, se corrige.
#[cfg(target_os = "linux")]
async fn attempt_correction(window: &tauri::WebviewWindow, attempt: u64) {
    let etiqueta = window.label().to_string();
    // La persona volvió a agarrar la tira dentro de la espera: la app no
    // corrige en mitad de un arrastre (#314). No hace falta reprogramar: el
    // desarme y la caducidad del plazo ya lo hacen.
    let puerta_armada = dragging();
    match prepara_el_intento(&etiqueta, Instant::now(), attempt, puerta_armada) {
        // La puerta armada u otro intento más reciente: ese manda.
        Paso::PuertaArmada | Paso::Superado => return,
        // Todavía no es el momento: el intento quedó reprogramado.
        Paso::Esperar(_) => return,
        Paso::Actuar => {}
    }
    let anchor = ancla_de_la_correccion(window);
    let resultado = recover_after_move(window, anchor).await;
    resuelve_el_episodio(&etiqueta, resultado, Instant::now());
}

/// El anclaje de la corrección (#314).
///
/// La tira vuelve a pegarse al borde que tenía (el que dice la config). El
/// panel de detalle se recupera con su **propio** criterio: sin anclaje, se
/// lo desplaza lo mínimo, como en su colocación.
#[cfg(target_os = "linux")]
fn ancla_de_la_correccion(window: &tauri::WebviewWindow) -> Option<crate::visibility::Anchor> {
    if lleva_anclaje(window.label()) {
        Some(dock_anchor(window))
    } else {
        None
    }
}

/// Si la ventana lleva anclaje (#314): sólo la tira.
///
/// El panel de detalle se coloca **sin** anclaje (se lo desplaza lo
/// mínimo): su recuperación tiene que usar el mismo criterio.
#[cfg(target_os = "linux")]
pub(crate) fn lleva_anclaje(etiqueta: &str) -> bool {
    etiqueta != crate::DETAIL
}

// ───── el estado de la corrección, por ventana (#314) ─────

/// Cuánto espera la ventana a quedar quieta antes de corregirla (#314).
///
/// Mientras la persona la mueve, el gestor de ventanas tiene su propio
/// agarre e ignora nuestra posición: corregir durante el movimiento no sólo no
/// sirve, multiplica los intentos (y el ruido).
#[cfg(target_os = "linux")]
pub(crate) const MOVE_STILL_FOR: Duration = Duration::from_millis(400);

/// Cuánto se espera tras un rechazo antes de volver a intentarlo (#314).
///
/// Un rechazo significa que otro tiene el control de la ventana: reintentar en
/// seguida sólo repite el rechazo.
///
/// Es la **base** del enfriamiento: con rechazos seguidos el espera crece
/// (`MOVE_COOLDOWN_MAX`).
#[cfg(target_os = "linux")]
pub(crate) const MOVE_COOLDOWN: Duration = Duration::from_secs(2);

/// El tope del enfriamiento (#314, S18): el espera no pasa de aquí, por más
/// que el gestor siga rechazando.
///
/// El reintento nunca se abandona (si el gestor concede más tarde, la ventana
/// vuelve): lo que acota el tope es la insistencia, no la oportunidad.
#[cfg(target_os = "linux")]
pub(crate) const MOVE_COOLDOWN_MAX: Duration = Duration::from_secs(30);

/// La espera que **crece** con los intentos de una cadena (#314):
/// 2 s → 4 s → 8 s → 16 s → 30 s.
///
/// La usan las dos cadenas (la de los rechazos y la de los «no supe»): cada
/// una con su contador, pero el mismo crecimiento y el mismo tope.
#[cfg(target_os = "linux")]
fn espera_creciente(veces: u32) -> Duration {
    // El desplazamiento se acota antes de desplazar: un episodio con muchos
    // intentos no puede desbordar el desplazamiento del número.
    let factor = 1u32 << veces.saturating_sub(1).min(8);
    (MOVE_COOLDOWN * factor).min(MOVE_COOLDOWN_MAX)
}

/// Lo que el backend recuerda de una ventana entre movimientos (#314).
///
/// El reloj se inyecta (`now`) para que las pruebas no esperen.
#[cfg(target_os = "linux")]
#[derive(Debug, Default)]
pub(crate) struct MoveWatch {
    /// La ventana que se vigila: el intento programado la necesita.
    window: Option<tauri::WebviewWindow>,
    /// La posición en la que se la vio por última vez.
    last: Option<crate::visibility::Rect>,
    /// Desde cuándo lleva esa posición.
    since: Option<Instant>,
    /// Hasta cuándo no se intenta corregir: tras un rechazo, otro tiene el
    /// control de la ventana.
    ///
    /// Es el plazo de la cadena de **rechazos**.
    cooldown_until: Option<Instant>,
    /// Hasta cuándo no se intenta corregir tras un **«no supe»** (no se pudo
    /// leer la ventana o no se pudo decidir dónde está).
    ///
    /// Es el plazo de la cadena de **«no supe»**: son dos cadenas
    /// independientes, con sus propios contadores. La de los rechazos no se
    /// abandona nunca; la de los «no supe» tiene tope.
    no_supo_until: Option<Instant>,
    /// Cuándo toca el intento programado (#314): al terminar el enfriamiento
    /// de un rechazo o, si la puerta se desarmó, en el acto.
    ///
    /// Es el reloj del **intento programado**. El enfriamiento (hasta cuándo
    /// no se intenta) es otro plazo: tras un rechazo los dos coinciden, y el
    /// desarme los alinea (el intento espera al enfriamiento si lo hay).
    retry_at: Option<Instant>,
    /// El número del último intento programado (#314).
    attempt: u64,
    /// Los rechazos **consecutivos** de este episodio (#314, S18): el
    /// enfriamiento crece con ellos.
    rechazos: u32,
    /// Los «no supe» **consecutivos** de este episodio (#314): el retroceso
    /// crece con ellos, hasta el tope del episodio.
    no_supo: u32,
    /// Si ya se avisó del fallo de este episodio.
    warned: bool,
    /// La ventana fue destruida (#314): su vigilancia no puede volver a
    /// crearse.
    ///
    /// Sin esta marca, un intento en vuelo la recrearía (al buscar su
    /// entrada) y la ventana destruida quedaría vigilada para siempre.
    destruida: bool,
    /// Si la ventana está visible, cuando se sabe sin preguntar a la ventana
    /// (el seam de las pruebas; en producción lo dice `is_visible`).
    visible: Option<bool>,
}

#[cfg(target_os = "linux")]
impl MoveWatch {
    /// Anota la ventana que se vigila: el intento programado la necesita.
    ///
    /// La ventana **nueva** (la que volvió a aparecer después de destruirse
    /// la anterior) despeja la marca de destrucción: es otra ventana.
    pub(crate) fn track(&mut self, window: &tauri::WebviewWindow) {
        self.window = Some(window.clone());
        self.destruida = false;
    }

    /// Si la ventana fue destruida (#314): su vigilancia no puede volver a
    /// crearse.
    pub(crate) fn destruida(&self) -> bool {
        self.destruida
    }

    /// La ventana fue destruida (#314): se olvida su vigilancia.
    ///
    /// La entrada se queda marcada (no se borra) para que un intento en
    /// vuelo no la recree: una ventana destruida no debe volver a la
    /// vigilancia.
    pub(crate) fn destruye(&mut self) {
        self.window = None;
        self.last = None;
        self.since = None;
        self.cooldown_until = None;
        self.no_supo_until = None;
        self.retry_at = None;
        self.rechazos = 0;
        self.no_supo = 0;
        self.warned = false;
        self.destruida = true;
    }

    /// Si la ventana está visible (#314).
    ///
    /// Una ventana oculta no está en ninguna pantalla: no hay nada que
    /// corregir. En producción lo dice la propia ventana (`is_visible`); el
    /// seam de las pruebas permite fingirlo sin ventana real.
    pub(crate) fn es_visible(&self) -> bool {
        match self.visible {
            Some(visible) => visible,
            // Sin ventana que preguntar se asume visible: la consulta que
            // falla no dice que la ventana esté oculta.
            None => self
                .window
                .as_ref()
                .map(|window| window.is_visible().unwrap_or(true))
                .unwrap_or(true),
        }
    }

    /// Anota un «no supe» (#314): la ventana sigue sin saber dónde está.
    pub(crate) fn anota_no_supo(&mut self) {
        self.no_supo += 1;
    }

    /// Cuántos «no supe» lleva este episodio (#314).
    pub(crate) fn no_supo(&self) -> u32 {
        self.no_supo
    }

    /// Programa el siguiente intento de la cadena de «no supe» (#314).
    pub(crate) fn programa_el_no_supo(&mut self, now: Instant, espera: Duration) {
        self.no_supo_until = Some(now + espera);
    }

    /// El tope de la cadena de «no supe» se agotó (#314): la cadena se cierra
    /// y no queda nada corriendo en silencio.
    ///
    /// La cadena de **rechazos** no se toca: son dos contadores
    /// independientes y el tope de una no corta a la otra.
    pub(crate) fn cierra_el_no_supo(&mut self) {
        self.no_supo = 0;
        self.no_supo_until = None;
    }

    /// Reserva el número del próximo intento (#314).
    ///
    /// Dos `Moved` en la misma posición dejan el mismo `since` y los dos
    /// intentos pasan `ready`: con el número, el que se programó primero deja
    /// de actuar en cuanto se programa el siguiente (y también si su lectura
    /// llega desordenada respecto de la del más reciente).
    pub(crate) fn next_attempt(&mut self) -> u64 {
        self.attempt += 1;
        self.attempt
    }

    /// Si este intento toca ahora **y** sigue siendo el más reciente.
    pub(crate) fn may_act(&self, now: Instant, attempt: u64) -> bool {
        self.attempt == attempt && self.ready(now)
    }

    /// Anota la posición en la que está la ventana ahora.
    ///
    /// Una lectura fallida **no dice nada**: no se sabe dónde está la
    /// ventana, así que se conserva la observación anterior (la posición y el
    /// plazo). Un `None` no es «está en el vacío» (una ventana fuera de
    /// pantalla se lee bien: sigue siendo visible para el gestor).
    pub(crate) fn observe(&mut self, current: Option<crate::visibility::Rect>, now: Instant) {
        let Some(current) = current else {
            return;
        };
        if Some(current) != self.last {
            // La ventana se movió: el plazo vuelve a empezar.
            self.last = Some(current);
            self.since = Some(now);
        }
    }

    /// Si este intento es el más reciente de los programados (#314).
    pub(crate) fn es_el_mas_reciente(&self, attempt: u64) -> bool {
        self.attempt == attempt
    }

    /// Cuánto falta para el siguiente intento (#314); `None` si el intento puede
    /// actuar ahora.
    ///
    /// Lo retrasan cuatro cosas: que la ventana se quede quieta, que termine el
    /// enfriamiento del rechazo, que termine el retroceso del «no supe» y el
    /// plazo que dejó la última lectura fallida. El siguiente intento es lo
    /// que tarde más de las cuatro.
    pub(crate) fn espera_para_el_siguiente(&self, now: Instant) -> Option<Duration> {
        if self.ready(now) {
            return None;
        }
        let quieta = match self.since {
            Some(since) => since + MOVE_STILL_FOR,
            // Sin posición conocida no se sabe si la ventana está quieta: se
            // espera el mismo plazo que tras un movimiento.
            None => now + MOVE_STILL_FOR,
        };
        let cuando = match self.cooldown_until {
            Some(until) => quieta.max(until),
            None => quieta,
        };
        let cuando = match self.no_supo_until {
            Some(until) => cuando.max(until),
            None => cuando,
        };
        let cuando = match self.retry_at {
            Some(at) => cuando.max(at),
            None => cuando,
        };
        Some(cuando.saturating_duration_since(now))
    }

    /// Si toca corregir ahora: la ventana lleva quieta y no hay enfriamiento.
    pub(crate) fn ready(&self, now: Instant) -> bool {
        if let Some(until) = self.cooldown_until {
            if now < until {
                // Enfriamiento: otro tiene el control de la ventana.
                return false;
            }
        }
        if let Some(until) = self.no_supo_until {
            if now < until {
                // Retroceso del «no supe»: todavía no se vuelve a preguntar.
                return false;
            }
        }
        match (self.last, self.since) {
            (Some(_), Some(since)) => now.duration_since(since) >= MOVE_STILL_FOR,
            _ => false,
        }
    }

    /// Anota un rechazo: no se reintenta hasta que pase el enfriamiento y, al
    /// terminarse, queda programado el intento siguiente (#314).
    ///
    /// El enfriamiento **crece** con los rechazos del episodio (2 s → 4 s →
    /// 8 s → 16 s → 30 s): un rechazo puede repetirse mucho tiempo y esperar
    /// lo mismo entre intento e intento no gana nada, sólo insiste (#314,
    /// S18).
    pub(crate) fn refuse(&mut self, now: Instant) {
        self.rechazos += 1;
        let until = now + self.cooldown();
        self.cooldown_until = Some(until);
        // Un rechazo no es el final: la ventana sigue fuera y hay que volver a
        // intentarlo en cuanto el gestor nos deje.
        self.retry_at = Some(until);
    }

    /// El enfriamiento que toca tras el último rechazo: crece con los
    /// rechazos del episodio y no pasa del tope (#314, S18).
    fn cooldown(&self) -> Duration {
        espera_creciente(self.rechazos)
    }

    /// La puerta se desarmó: el arrastre terminó y la ventana pudo quedar fuera
    /// de pantalla, así que el intento toca ya (#314).
    ///
    /// Si hay enfriamiento pendiente, el intento espera a que termine: otro
    /// tiene el control de la ventana y no se puede mover.
    pub(crate) fn release(&mut self, now: Instant) {
        self.retry_at = Some(match self.cooldown_until {
            Some(until) => until.max(now),
            None => now,
        });
    }

    /// Lo que falta para el intento programado; `None` si no hay ninguno.
    pub(crate) fn retry_in(&self, now: Instant) -> Option<Duration> {
        self.retry_at.map(|at| at.saturating_duration_since(now))
    }

    /// Si hay que avisar del fallo de este episodio: dentro del mismo
    /// episodio el aviso no se repite.
    pub(crate) fn warn_refusal(&mut self) -> bool {
        if self.warned {
            return false;
        }
        self.warned = true;
        true
    }

    /// El episodio se cierra: el próximo fallo vuelve a avisar y el intento
    /// programado se cancela (la ventana ya está donde debía: sin esto, el
    /// reintento volvería a corregirla para siempre).
    ///
    /// Los dos contadores se reinician con el episodio: uno nuevo empieza con
    /// el enfriamiento de base (#314, S18).
    pub(crate) fn close_episode(&mut self) {
        self.warned = false;
        self.rechazos = 0;
        self.cooldown_until = None;
        self.no_supo = 0;
        self.no_supo_until = None;
        self.retry_at = None;
    }
}

/// El estado de corrección de cada ventana (#314).
#[cfg(target_os = "linux")]
fn window_watches() -> &'static Mutex<HashMap<String, MoveWatch>> {
    static STATE: std::sync::OnceLock<Mutex<HashMap<String, MoveWatch>>> =
        std::sync::OnceLock::new();
    STATE.get_or_init(|| Mutex::new(HashMap::new()))
}

/// Los intentos que se programaron, para las pruebas: en vez de dormir y tocar
/// una ventana nativa, el programa anota `(ventana, espera)`.
#[cfg(all(test, target_os = "linux"))]
fn retries() -> &'static Mutex<Vec<(String, Duration)>> {
    static RETRIES: std::sync::OnceLock<Mutex<Vec<(String, Duration)>>> =
        std::sync::OnceLock::new();
    RETRIES.get_or_init(|| Mutex::new(Vec::new()))
}

/// Los intentos programados hasta ahora.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn scheduled_retries() -> Vec<(String, Duration)> {
    retries().lock().unwrap_or_else(|e| e.into_inner()).clone()
}

/// Olvida los intentos anotados (no las ventanas vigiladas), para las pruebas.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn clear_retries() {
    retries().lock().unwrap_or_else(|e| e.into_inner()).clear();
}

/// Deja el estado de corrección como recién arrancado, para las pruebas: sin
/// ventanas vigiladas y sin intentos programados.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn reset_watches() {
    window_watches()
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .clear();
    clear_retries();
}

/// Anota la posición observada de una ventana con el reloj ya calculado: el
/// seam que permite comprobar los plazos sin esperar.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn observa_en(etiqueta: &str, current: Option<crate::visibility::Rect>, now: Instant) {
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    let watch = watches.entry(etiqueta.to_string()).or_default();
    watch.observe(current, now);
}

/// Reserva el número del próximo intento de una ventana: el seam que permite
/// preguntar por un intento concreto.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn reserva_intento(etiqueta: &str) -> u64 {
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches
        .entry(etiqueta.to_string())
        .or_default()
        .next_attempt()
}

/// Si la ventana vigilada está visible, para las pruebas (#314): sin una
/// ventana real no hay nada que preguntar.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn marca_visibilidad(etiqueta: &str, visible: bool) {
    let mut watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches.entry(etiqueta.to_string()).or_default().visible = Some(visible);
}

/// Si el episodio de una ventana sigue abierto (para las pruebas): un
/// episodio cerrado vuelve a avisar del fallo.
#[cfg(all(test, target_os = "linux"))]
pub(crate) fn episodio_abierto(etiqueta: &str) -> bool {
    let watches = window_watches().lock().unwrap_or_else(|e| e.into_inner());
    watches.get(etiqueta).map(|w| w.warned).unwrap_or(false)
}

/// El anclaje que dice la configuración: el borde al que la tira está pegada.
/// La ventana que quedó fuera vuelve pegada al **mismo** borde, no a uno
/// arbitrario.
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

/// El monitor donde vive la tira, según el config: el destino preferido de los
/// caminos que no tienen `Placement` (el del movimiento y el del detalle —el
/// panel es de la tira y sale en su pantalla—).
///
/// La preferencia sale del **config**; cuando exista la dueña observada, la
/// sustituye.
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

/// La generación vigente: la corrección de visibilidad la usa para no
/// cancelar una colocación más nueva.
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
            // La comparación va en el marco del compositor si lo hay (el que ve
            // la persona) y, sin él, en el del sistema. El gate de #180 no se
            // toca: aquí no se lee la posición nativa del front.
            let requested = crate::visibility::Rect::new(
                placement.bounds.x,
                placement.bounds.y,
                placement.bounds.w,
                placement.bounds.h,
            );
            // El monitor que se respeta es el del **config** (`dock_monitor`): el
            // frontend no lo manda.
            let elegido = dock_monitor(window);
            if let Some(corrected) = visible_bounds_chosen(
                window,
                requested,
                Some(placement.anchor),
                elegido.as_deref(),
            )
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
