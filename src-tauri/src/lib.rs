mod channel;
mod cli_process;
mod codex_setup;
// El marco del compositor (#314): sólo Linux tiene compositor.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
mod compositor;
#[cfg(test)]
mod compositor_test;
mod config;
mod config_transaction;
mod detail_geometry;
mod email;
mod history;
#[cfg(target_os = "linux")]
mod hyprland_events;
mod i18n;
mod installer_locale;
mod login;
mod model;
mod monitor_watch;
// La política pura de la bandeja unificada de Nexo (#281): ids y acciones del
// menú del hub, sin Tauri. Se compila en todas las plataformas para poder
// testearla; el plugin en sí sólo se registra en Windows.
#[cfg_attr(not(windows), allow(dead_code))]
mod nexo_policy;
// El relé nativo de los cruces del puntero (#264/S16/S17) necesita GTK:
// sólo existe en Linux.
#[cfg(target_os = "linux")]
mod pointer_crossing;
// El cliente del portal de atajos globales (#312): sólo Linux tiene compositor.
#[cfg(target_os = "linux")]
mod portal;
mod providers;
mod secrets;
// El modelo de estados y la sonda del portal (#312) todavía no los consume
// nadie: el slice 2 los enchufa con el cliente real. Cada elemento pendiente
// lleva su propio `allow(dead_code)` dentro del módulo, para no silenciar el
// módulo entero.
mod shortcuts;
mod uninstall;
// La regla pura de visibilidad (#314): píxeles físicos, sin SO, sin GDK.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
mod visibility;
#[cfg(test)]
mod visibility_test;
// El módulo se compila también en Windows/macOS (el comando se invoca siempre),
// pero allí sus piezas de Linux no se usan: sin avisos de código muerto.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
mod detail_placement;
#[cfg(test)]
mod detail_placement_test;
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
mod widget_placement;
#[cfg(test)]
mod widget_placement_test;
mod window_clip;
// Las decisiones puras del perfil por compositor (#250) se compilan en todos los
// sistemas, pero solo Linux las consume: sin avisos de código muerto en el resto.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
mod window_fit;
#[cfg(test)]
mod window_fit_test;
// El tier en vivo del ajuste de ventana: hace falta GTK (sólo Linux).
#[cfg(all(test, target_os = "linux"))]
mod window_fit_gtk_test;
#[cfg(target_os = "windows")]
mod windows_backdrop;
mod wm_compat;
pub mod wsl;

use config::{AppConfig, ConfigOrigin};
use model::UsageReport;
use serde::{Deserialize, Serialize};
use shortcuts::{degraded_under_wayland, RegistrationRoute, ShortcutRegistrar};
use std::collections::BTreeMap;
use std::path::PathBuf;
#[cfg(windows)]
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Mutex;
use std::time::Duration;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{
    AppHandle, Emitter, Manager, State, WebviewUrl, WebviewWindow, WebviewWindowBuilder,
    WindowEvent,
};
use tauri::{LogicalSize, Monitor, PhysicalPosition, PhysicalRect, PhysicalSize};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};
// El relé nativo del puntero (#264/S16/S17) sólo existe en Linux.
#[cfg(target_os = "linux")]
use pointer_crossing::forward_pointer_events;
// En scope para el dispatch estático del adaptador en `account_session`
// (el de `session_resolver` ya es `dyn` y no lo necesita).
use wsl::WslAdapter;

pub(crate) const WIDGET: &str = "widget";
/// Selector de idioma del primer arranque (#235). Ventana aparte de la tira.
const LOCALE_PICKER: &str = "locale";
const SETTINGS: &str = "settings";
/// Alto inicial de Ajustes (px lógicos), limitado a la pantalla; si el contenido
/// no cabe, la sección se desplaza. El zoom por defecto sigue a escala 1 (#390):
/// los componentes y tokens del design system ya vienen compactados.
const SETTINGS_HEIGHT: f64 = 920.0;
const SETTINGS_MIN_WIDTH: f64 = 480.0;
const SETTINGS_MIN_HEIGHT: f64 = 520.0;
const OVERLAY: &str = "overlay";
pub(crate) const DETAIL: &str = "detail";
/// Las ventanas que declaran su tipo de ventana antes de su primer `show`
/// (#250): la tira y el detalle.
///
/// El compositor lee el tipo de ventana al mapear, así que declararlo al
/// **crear** la ventana lo deja antes de cualquier `show`, sin depender del
/// orden entre dos colas (#250, S19).
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
const TYPE_HINT_WINDOWS: &[&str] = &[WIDGET, DETAIL];
/// El canal por el que el frontend recibe el foco de nuestras ventanas
/// (`src/lib/anchor-focus.ts`): el payload es `(etiqueta, tiene_foco)`.
const FOCUS_EVENT: &str = "window-focus";
const TRAY_ID: &str = "main";
/// Evento con el que Rust pregunta al frontend de Ajustes si se puede salir
/// cuando el hub pide un «Salir» (#281). El payload es el token de la petición.
#[cfg(windows)]
const NEXO_QUIT_EVENT: &str = "nexo-quit-request";
/// Rechazo de `nexo_quit_answer` cuando no lo invoca la ventana de Ajustes.
#[cfg(windows)]
const WRONG_QUIT_WINDOW: &str = "Solo Ajustes puede responder a un «Salir» del hub.";

#[tauri::command]
async fn set_surface_clip(
    window: WebviewWindow,
    clip: window_clip::Clip,
    backdrop: Option<bool>,
) -> Result<(), String> {
    // Only plain wire geometry and a window handle cross the async boundary.
    // The compositor, queue, visuals and completion actions stay on the UI thread.
    let (tx, mut rx) = tauri::async_runtime::channel(1);
    let ui_window = window.clone();
    window
        .run_on_main_thread(move || {
            let result = window_clip::apply(&ui_window, clip, backdrop.unwrap_or(true));
            // Cancellation needs no native cleanup: the UI-owned cache retains the layer.
            let _ = tx.try_send(result);
        })
        .map_err(|e| e.to_string())?;
    rx.recv()
        .await
        .ok_or_else(|| "Surface clip UI callback was dropped".to_string())?
}

#[tauri::command]
async fn set_detail_bounds(
    window: WebviewWindow,
    bounds: detail_geometry::Bounds,
) -> Result<detail_placement::Report, String> {
    // La generación se reserva al llegar la petición: otra posterior la
    // cancela. Es la generación **propia** del detalle, nunca la del widget.
    let generation = detail_placement::next_generation();
    detail_placement::place(&window, bounds, generation).await
}

/// Coloca la tira en la superficie nativa y devuelve la geometría que quedó en
/// pantalla. En X11 se lee de vuelta; en el resto, la solicitud, como antes.
#[tauri::command]
async fn set_widget_bounds(
    window: WebviewWindow,
    bounds: widget_placement::Placement,
) -> Result<widget_placement::Report, String> {
    // La generación se reserva al llegar la petición: otra posterior la cancela.
    let generation = widget_placement::next_generation();
    widget_placement::place(&window, bounds, generation).await
}

/// Cancela la colocación pendiente: el usuario empezó a arrastrar la tira.
#[tauri::command]
async fn cancel_widget_placement() {
    widget_placement::cancel();
}

/// La persona empezó a arrastrar la tira, o terminó de arrastrarla (#314):
/// mientras dura el arrastre el backend **no corrige nada**. El comando es
/// asíncrono: el backend descarta los avisos con una secuencia vieja.
#[tauri::command]
async fn set_drag_active(active: bool, seq: u64) {
    widget_placement::set_dragging(active, seq);
}

/// La semilla de la secuencia del arrastre (#314, S16): el contador del frontend
/// se reinicia con el webview y el del backend no.
#[tauri::command]
fn drag_session_seq() -> u64 {
    widget_placement::mint_drag_seq()
}

/// Atajos registrados → acción, y errores y avisos del último registro
/// (para Ajustes). Los `errors` son fallos de registro (parse o register);
/// los `warnings` avisos no bloqueantes, p. ej. registro bajo Wayland vía
/// X11/XWayland sin efecto global (issue #181).
#[derive(Default)]
struct Shortcuts {
    map: Mutex<Vec<(Shortcut, &'static str)>>,
    errors: Mutex<Vec<String>>,
    warnings: Mutex<Vec<String>>,
}

/// (Re)registra los atajos globales según la config.
fn apply_shortcuts(app: &AppHandle, cfg: &config::ShortcutsConfig) {
    let gs = app.global_shortcut();
    let _ = gs.unregister_all();
    // #181 (punto 1): en Linux global-hotkey solo trae backend X11 (XGrabKey
    // pasivo por XWayland); bajo Wayland register() devuelve Ok sin efecto
    // global. La decisión (qué es error, qué es aviso, qué se conserva) vive
    // en `compute_shortcuts`, pura y testeable; acá solo se inyecta el
    // registro real y el estado de sesión.
    let entries = [
        ("toggle", "Mostrar / ocultar", cfg.toggle.as_str()),
        ("open_peak", "Abrir el más cargado", cfg.open_peak.as_str()),
        ("refresh", "Actualizar", cfg.refresh.as_str()),
    ];
    // La ruta dice qué backend es dueño de los atajos (#312): en Linux el grab
    // de X11, en Windows y macOS el registro nativo.
    let route = if cfg!(target_os = "linux") {
        RegistrationRoute::X11
    } else {
        RegistrationRoute::Native
    };
    let (map, errors, warnings) = compute_shortcuts(
        cfg.enabled,
        degraded_under_wayland(route, wm_compat::is_wayland_session()),
        &entries,
        &mut |sc: &Shortcut| gs.register(sc.clone()).map_err(|e| e.to_string()),
    );
    if let Some(state) = app.try_state::<Shortcuts>() {
        *state.map.lock().unwrap() = map;
        *state.errors.lock().unwrap() = errors;
        *state.warnings.lock().unwrap() = warnings;
    }
}

/// Entrada de atajo para `compute_shortcuts`: (acción, etiqueta, combinación).
/// Acción y etiqueta son literales estáticos (van al map y a los mensajes);
/// la combinación vive en la config prestada.
type ShortcutEntry<'a> = (&'static str, &'static str, &'a str);

/// Decisión pura de registro de atajos (issue #181, ajuste del mantenedor):
/// dada la config, si el backend de registro está degradado bajo Wayland y el
/// resultado de registrar cada atajo, arma el map y separa **errores reales**
/// (combinación no válida o fallo de `register`) de **avisos de capacidad**
/// (bajo Wayland el registro X11/XWayland puede no tener efecto global aunque
/// `register()` devuelva `Ok`). Con `enabled: false` no hay registro ni falso
/// aviso. Pura: los tests cubren la matriz completa sin `AppHandle`.
///
/// El registro entra por el seam `ShortcutRegistrar` (#312) y no por un
/// `impl FnMut` directo: así el cliente del portal entra después detrás del
/// mismo contrato sin cambiar esta decisión. La implementación blanket del
/// trait mantiene el caso simple — un closure — funcionando igual.
fn compute_shortcuts(
    enabled: bool,
    degraded_under_wayland: bool,
    entries: &[ShortcutEntry<'_>],
    registrar: &mut impl ShortcutRegistrar,
) -> (Vec<(Shortcut, &'static str)>, Vec<String>, Vec<String>) {
    let mut map = vec![];
    let mut errors = vec![];
    let mut warnings = vec![];
    if !enabled {
        return (map, errors, warnings);
    }
    for &(action, label, text) in entries {
        if text.is_empty() {
            continue;
        }
        match text.parse::<Shortcut>() {
            Ok(sc) => match registrar.register(&sc) {
                Ok(()) => {
                    map.push((sc, action));
                    if degraded_under_wayland {
                        warnings.push(wayland_shortcut_warning(label, text));
                    }
                }
                Err(e) => errors.push(format!(
                    "{label} ({text}): no se pudo registrar, ¿lo usa otra app? ({e})"
                )),
            },
            Err(e) => errors.push(format!("{label} ({text}): combinación no válida ({e})")),
        }
    }
    (map, errors, warnings)
}

/// Aviso de atajo registrado bajo Wayland (issue #181): identifica el atajo y
/// la combinación, explica la causa y nunca afirma activación — dice que puede
/// no responder. Pura, para tests directos.
fn wayland_shortcut_warning(label: &str, text: &str) -> String {
    format!("{label} ({text}): en Wayland el registro se hace vía X11/XWayland y puede no tener efecto global; el atajo puede no responder.")
}

fn on_shortcut(app: &AppHandle, action: &str) {
    match action {
        "toggle" => toggle_widget(app),
        "open_peak" => {
            if let Some(w) = app.get_webview_window(WIDGET) {
                let _ = w.show();
            }
            let _ = app.emit_to(WIDGET, "open-peak", ());
        }
        "refresh" => {
            let _ = app.emit("refresh-now", ());
        }
        _ => {}
    }
}

#[tauri::command]
fn shortcut_errors(state: State<'_, Shortcuts>) -> Vec<String> {
    state.errors.lock().unwrap().clone()
}

/// Avisos no bloqueantes del último registro de atajos (issue #181), espejo de
/// `shortcut_errors` para el panel de Ajustes.
#[tauri::command]
fn shortcut_warnings(state: State<'_, Shortcuts>) -> Vec<String> {
    state.warnings.lock().unwrap().clone()
}

struct AppState {
    config: Mutex<AppConfig>,
    config_path: PathBuf,
    http: reqwest::Client,
    history: history::History,
    /// Solo el resultado sanitizado más reciente; sin historial de eventos.
    email_status: Mutex<email::EmailStatus>,
    /// Home del default user de cada distro WSL, resuelto una sola vez
    /// (el proceso de sesión se consulta cada 15 s y `resolve_home` lanza
    /// dos procesos wsl.exe). Se invalida solo al cambiar la distro
    /// configurada (#91, revisión del mantenedor 2026-11-02).
    wsl_homes: wsl::WslHomeCache,
    /// Single-flight para aperturas de login CLI en curso. Protege contra
    /// doble clic en «Iniciar sesión» (HealthStep/CliConnect) y contra reenvíos
    /// duplicados: mientras un `provider` esté en este set, una segunda llamada
    /// a `open_login` con el mismo id devuelve `Err` sin abrir una segunda terminal.
    login_in_flight: Mutex<std::collections::HashSet<String>>,
}

/// Resultado de un patch atómico. Los fallos nativos se reportan por campo
/// **después** de persistir la config: son recuperables, no un rollback.
#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
struct ConfigPatchOutcome {
    config: AppConfig,
    native_error: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    settings_zoom_error: Option<String>,
}

/// ¿El patch pide re-aplicar el efecto nativo de «siempre encima»? Decide por
/// **presencia del campo**, no por cambio de valor: un reintento debe re-aplicar
/// aunque la config ya tuviera el mismo valor (la persistencia pudo pasar y el
/// efecto nativo fallar).
fn patch_touches_always_on_top(patch: &config::WidgetPatch) -> bool {
    patch.always_on_top.is_some()
}

/// Aplica «siempre encima» al widget y al detalle. Devuelve el **primer** error
/// legible en vez de descartarlo: el fallo nativo es visible y recuperable.
fn apply_always_on_top(app: &AppHandle, value: bool) -> Option<String> {
    let mut error = None;
    for label in [WIDGET, DETAIL] {
        if let Some(w) = app.get_webview_window(label) {
            if let Err(e) = w.set_always_on_top(value) {
                if error.is_none() {
                    error = Some(always_on_top_error(&e.to_string()));
                }
            }
        }
    }
    error
}

fn always_on_top_error(detail: &str) -> String {
    format!("No se pudo aplicar «siempre encima»: {detail}")
}

/// Locale actual de la config guardada, para ventanas nuevas y la bandeja.
fn current_locale(app: &AppHandle) -> i18n::Locale {
    app.try_state::<AppState>()
        .map(|s| i18n::locale_from_config(&s.config.lock().unwrap().locale))
        .unwrap_or(i18n::Locale::Es)
}

/// Menú de la bandeja con los textos del idioma dado. Ids y handlers siempre
/// iguales: al re-etiquetar solo cambia el texto visible.
fn tray_menu(manager: &AppHandle, labels: [&str; 4]) -> tauri::Result<Menu<tauri::Wry>> {
    let [toggle_label, refresh_label, settings_label, quit_label] = labels;
    let toggle = MenuItem::with_id(manager, "toggle", toggle_label, true, None::<&str>)?;
    let refresh = MenuItem::with_id(manager, "refresh", refresh_label, true, None::<&str>)?;
    let settings = MenuItem::with_id(manager, "settings", settings_label, true, None::<&str>)?;
    let sep = PredefinedMenuItem::separator(manager)?;
    let quit = MenuItem::with_id(manager, "quit", quit_label, true, None::<&str>)?;
    Menu::with_items(manager, &[&toggle, &refresh, &settings, &sep, &quit])
}

/// Textos nativos a re-aplicar tras un cambio de idioma.
#[derive(Debug, PartialEq)]
struct LocaleRelabel {
    tray: [&'static str; 4],
    /// (etiqueta de ventana, título) de Ajustes, detalle y efectos.
    titles: [(&'static str, String); 3],
}

/// Decide si un guardado cambia el idioma y, si es así, con qué textos se
/// re-etiquetan la bandeja y las ventanas. Puro: sin Tauri, testeable.
fn locale_relabel(old: &str, new: &str, channel: &str) -> Option<LocaleRelabel> {
    if old == new {
        return None;
    }
    let locale = i18n::locale_from_config(new);
    Some(LocaleRelabel {
        tray: i18n::tray_labels(locale),
        titles: [
            (SETTINGS, i18n::settings_title(locale, channel)),
            (DETAIL, i18n::detail_title(locale, channel)),
            (OVERLAY, i18n::overlay_title(locale, channel)),
        ],
    })
}

/// Ejecuta un plan de re-etiquetado con efectos inyectados: la bandeja una vez
/// y el título de cada ventana.
fn run_locale_relabel(
    plan: &LocaleRelabel,
    mut set_tray: impl FnMut([&'static str; 4]),
    mut set_title: impl FnMut(&str, &str),
) {
    set_tray(plan.tray);
    for (label, title) in &plan.titles {
        set_title(label, title);
    }
}

/// Aplica un cambio de idioma guardado a la bandeja y a los títulos de las
/// ventanas nativas. Silencioso: un fallo nativo puntual (p. ej. una ventana ya
/// cerrada) no debe abortar el guardado de la config.
fn apply_locale(app: &AppHandle, old: &str, new: &str) {
    let Some(plan) = locale_relabel(old, new, channel::current().name) else {
        return;
    };
    run_locale_relabel(
        &plan,
        |labels| {
            if let Some(tray) = app.tray_by_id(TRAY_ID) {
                match tray_menu(app, labels) {
                    Ok(menu) => {
                        let _ = tray.set_menu(Some(menu));
                    }
                    Err(e) => eprintln!("No pude reconstruir el menú de la bandeja: {e}"),
                }
            }
        },
        |label, title| {
            if let Some(w) = app.get_webview_window(label) {
                let _ = w.set_title(title);
            }
        },
    );
    // El menú del hub de Nexo también sigue al idioma (labels localizadas).
    #[cfg(windows)]
    nexo_sync_menu(app);
}

// ───────────────────────── comandos ─────────────────────────

#[tauri::command]
fn updater_mode() -> &'static str {
    if cfg!(target_os = "macos") {
        "manual"
    } else {
        "native"
    }
}

#[tauri::command]
fn get_config(state: State<'_, AppState>) -> AppConfig {
    state.config.lock().unwrap().clone()
}

/// Sustituye la config bajo el lock y la persiste en el mismo paso, para que
/// `save_config` y `patch_config` no se pisen a medias (merge atómico).
/// Devuelve (anterior, nueva). La invalidación de credenciales y la publicación
/// comparten el lock; los efectos de UI se aplican después de soltarlo.
fn update_config(
    state: &AppState,
    mutate: impl FnOnce(&mut AppConfig),
) -> Result<(AppConfig, AppConfig), String> {
    config_transaction::update(
        &state.config,
        |current| {
            let mut next = current.clone();
            mutate(&mut next);
            next.sanitized()
        },
        |old, next| {
            invalidate_nine_router_before_destination_publish(
                &old.nine_router.base_url,
                &next.nine_router.base_url,
                forget_nine_router_secrets,
            )
            .map(|_| ())
        },
        |next| config::save(&state.config_path, next),
    )
}

#[tauri::command]
fn save_config(
    app: AppHandle,
    state: State<'_, AppState>,
    config: AppConfig,
) -> Result<AppConfig, String> {
    let (old, config) = update_config(&state, |current| current.apply_saved_config(config))?;
    // La invalidación de 9Router ya ocurrió dentro de la transacción de config.
    // Las cuentas eliminadas se llevan sus secretos del almacén del sistema.
    for gone in old
        .accounts
        .iter()
        .filter(|a| !config.accounts.iter().any(|b| b.id == a.id))
    {
        secrets::forget_account(gone);
    }
    let old_shortcuts = old.shortcuts;
    if old_shortcuts != config.shortcuts {
        apply_shortcuts(&app, &config.shortcuts);
    }
    // Un cambio de idioma re-etiqueta la bandeja y los títulos nativos.
    apply_locale(&app, &old.locale, &config.locale);
    // Contrato legacy de `save_config`: mantiene el efecto nativo de siempre encima.
    // El resultado del patch vivo (`patch_config`) es el que reporta el fallo.
    let _ = apply_always_on_top(&app, config.always_on_top);
    let _ = app.emit("config-changed", &config);
    Ok(config)
}

/// ¿El guardado cambia el destino de 9Router? Compara ignorando la barra final y
/// los espacios. Cuando cambia, las credenciales guardadas (del destino anterior)
/// dejan de ser válidas para el nuevo y hay que invalidarlas.
fn nine_router_destination_changed(old_base: &str, new_base: &str) -> bool {
    providers::nine_router::normalize_base(old_base)
        != providers::nine_router::normalize_base(new_base)
}

/// Orden fail-safe al cambiar destino: invalidar secretos y solo entonces permitir
/// publicar la URL nueva. Si `forget` falla, el caller no debe persistir B.
/// Devuelve `true` cuando hubo que invalidar.
fn invalidate_nine_router_before_destination_publish(
    old_base: &str,
    new_base: &str,
    forget: impl FnOnce() -> Result<(), String>,
) -> Result<bool, String> {
    if !nine_router_destination_changed(old_base, new_base) {
        return Ok(false);
    }
    forget()?;
    Ok(true)
}

/// Borra contraseña, cookie **y** vínculo al destino. Invalida renovaciones pendientes.
fn forget_nine_router_secrets() -> Result<(), String> {
    providers::nine_router_creds::forget_all()
}

/// Merge atómico de los campos vivos sobre la config actual: nunca toca
/// cuentas ni secretos. Devuelve la config persistida y los fallos nativos.
#[tauri::command]
fn patch_config(
    app: AppHandle,
    state: State<'_, AppState>,
    patch: config::WidgetPatch,
) -> Result<ConfigPatchOutcome, String> {
    let apply_top = patch_touches_always_on_top(&patch);
    let apply_zoom = patch.settings_zoom.is_some();
    let (old, config) = update_config(&state, |current| current.apply_widget_patch(patch))?;
    let native_error = if apply_top {
        apply_always_on_top(&app, config.always_on_top)
    } else {
        None
    };
    let settings_zoom_error = if apply_zoom {
        app.get_webview_window(SETTINGS)
            .and_then(|window| apply_settings_zoom(&window, config.settings_zoom_factor()).err())
            .map(|e| {
                i18n::settings_zoom_error(i18n::locale_from_config(&config.locale), &e.to_string())
            })
    } else {
        None
    };
    // Hoy el patch no incluye `locale`, pero si algún día lo cambiara aquí se
    // re-etiqueta igual que en `save_config` (mismo espejo de efectos nativos).
    apply_locale(&app, &old.locale, &config.locale);
    let _ = app.emit("config-changed", &config);
    Ok(ConfigPatchOutcome {
        config,
        native_error,
        settings_zoom_error,
    })
}

/// El frontend propone el acople de la tira; el backend valida y escribe borde,
/// desplazamiento y pantalla en una transacción, y lo publica por `config-changed`.
#[tauri::command]
fn set_dock_placement(
    app: AppHandle,
    state: State<'_, AppState>,
    placement: config::DockPlacement,
) -> Result<AppConfig, String> {
    placement.validate()?;
    let (_, config) = update_config(&state, |current| current.apply_dock_placement(placement))?;
    let _ = app.emit("config-changed", &config);
    Ok(config)
}

/// La pantalla de la tira sigue a la observada (#314, S12).
///
/// La escritura va por la transacción atómica (nunca el archivo a mano) y
/// sale por `config-changed`: el front lo ve al momento y el detalle va con la
/// tira en vez de quedarse en la pantalla anterior.
#[cfg(target_os = "linux")]
pub(crate) fn write_dock_monitor(app: &AppHandle, monitor: &str) -> Result<(), String> {
    let state = app
        .try_state::<AppState>()
        .ok_or_else(|| "no hay estado de la app".to_string())?;
    let (_, config) = update_config(&state, |current| {
        current.dock_monitor = Some(monitor.to_string());
    })?;
    let _ = app.emit("config-changed", &config);
    Ok(())
}

#[tauri::command]
fn email_status(state: State<'_, AppState>) -> email::EmailStatus {
    *state.email_status.lock().unwrap()
}

/// `None` es una prueba explícita; `Some` requiere también ambos interruptores.
#[tauri::command]
async fn send_email_alert(
    app: AppHandle,
    state: State<'_, AppState>,
    event: Option<email::EmailEvent>,
) -> Result<email::EmailStatus, String> {
    let (cfg, locale) = {
        let config = state.config.lock().unwrap();
        (
            config.alerts.clone(),
            crate::i18n::locale_from_config(&config.locale),
        )
    };
    let result = email::send(&cfg, locale, event).await;
    *state.email_status.lock().unwrap() = result;
    let _ = app.emit("email-status", result);
    Ok(result)
}

#[tauri::command]
fn secret_status(state: State<'_, AppState>) -> BTreeMap<String, bool> {
    let accounts = state.config.lock().unwrap().accounts.clone();
    secrets::status(&accounts)
}

#[tauri::command]
fn set_secret(app: AppHandle, key: String, value: String) -> Result<(), String> {
    // P2: las claves de 9Router solo mutan vía el coordinador (login/logout/save URL).
    // El setter genérico saltaría el lock y la generación.
    if providers::nine_router_creds::is_managed_key(&key) {
        return Err(
            "Las credenciales de 9Router solo se gestionan al conectar o desconectar.".into(),
        );
    }
    secrets::set(&key, &value)?;
    let _ = app.emit("config-changed", ());
    Ok(())
}

/// ¿Está la distro elegida disponible SIN despertarla (revisión PR #248)?
///
/// `list_distributions` (F4) solo enumera: no lanza procesos dentro del
/// guest. Una distro Stopped o en transición (o una WSL rota) se reporta
/// como entorno inaccesible y el SONDEO no la despierta: los sondeos
/// (`fetch_usage`, `session_stamp`) devuelven ese estado en vez de arrancar
/// la VM. La acción explícita del usuario (login WSL futuro, #92) es quien
/// la activa.
fn distro_available(adapter: &dyn wsl::WslAdapter, distro: &str) -> Result<(), String> {
    let distros = adapter
        .list_distributions()
        .map_err(|e| format!("WSL: {e:?}"))?;
    match distros
        .iter()
        .find(|d| wsl::distro_name_matches(distro, &d.name))
    {
        Some(d) if matches!(d.state, wsl::DistroState::Running) => Ok(()),
        Some(_) => Err(format!(
            "La distro «{distro}» no está en marcha: arráncala (o haz login) para leer sus sesiones"
        )),
        None => Err(format!("La distro «{distro}» no está instalada en WSL")),
    }
}

/// Resolvedor de sesiones del entorno configurado (#91): `None` en host (el
/// comportamiento de siempre, incluido el respaldo del Keychain de macOS), y
/// en WSL el resolvedor de la distro elegida, con el home de su default user
/// resuelto por el adaptador (`resolve_home`, F7).
///
/// `Err` cuando el adaptador no puede resolver el home (WSL sin instalar,
/// distro ausente): el llamador decide cómo reflejarlo; nunca se cae a una
/// cuenta de otro entorno.
///
/// `resolve_home` lanza dos procesos WSL y va en un hilo propio
/// (`spawn_blocking`), igual que las lecturas del resolvedor: nada de esto
/// bloquea el executor async (revisión PR #220). El home se resuelve UNA
/// vez por distro (`homes`) y se reutiliza en los ticks de `session_stamp`
/// (cada 15 s), para no mantener la VM de WSL activa (revisión del
/// mantenedor, 2026-11-02).
///
/// `adapter` es `Arc<dyn WslAdapter>` (no el tipo concreto) para poder probar
/// el guard de distro con `MockWslAdapter`; en runtime llega el real.
async fn session_resolver(
    cfg: &AppConfig,
    adapter: std::sync::Arc<dyn wsl::WslAdapter>,
    homes: &wsl::WslHomeCache,
) -> Result<Option<wsl::SessionResolver>, String> {
    match cfg.session_env() {
        wsl::SessionEnv::Host => Ok(None),
        wsl::SessionEnv::Wsl { distro } => {
            // No despertar la distro en un sondeo (revisiones PR #248/#253): si no
            // está Running, el entorno está inaccesible y NO se lanzan
            // procesos del guest. `resolve_home` (SÍ despierta) solo se
            // alcanza con la distro en marcha.
            distro_available(adapter.as_ref(), &distro)?;
            let home = match homes.home_for(&distro) {
                Some(h) => h,
                None => {
                    let a = adapter.clone();
                    let d = distro.clone();
                    let home = tokio::task::spawn_blocking(move || a.resolve_home(&d))
                        .await
                        .map_err(|e| format!("WSL: {e}"))?
                        .map_err(|e| format!("WSL: {e:?}"))?;
                    homes.insert(&distro, home.clone());
                    home
                }
            };
            Ok(Some(wsl::SessionResolver::for_wsl(
                adapter,
                distro,
                home,
                crate::i18n::locale_from_config(&cfg.locale),
            )))
        }
    }
}

#[tauri::command]
async fn fetch_usage(state: State<'_, AppState>) -> Result<Vec<UsageReport>, String> {
    let cfg = state.config.lock().unwrap().clone();
    let adapter = std::sync::Arc::new(wsl::RealWslAdapter::new());
    let reports = match session_resolver(&cfg, adapter.clone(), &state.wsl_homes).await {
        // Host: el comportamiento de siempre (sin resolvedor).
        Ok(None) => providers::fetch_all(&cfg, &state.http, providers::SessionAccess::Host).await,
        // WSL: las sesiones de los CLIs se resuelven y se leen dentro de la distro.
        Ok(Some(resolver)) => {
            providers::fetch_all(&cfg, &state.http, providers::SessionAccess::Wsl(&resolver)).await
        }
        // El entorno configurado no se puede resolver (distro detenida,
        // inexistente o WSL roto): SOLO los proveedores cuya sesión vive
        // en ese entorno reportan el fallo; los independientes (Copilot,
        // APIs, 9Router…) se consultan igual. Nunca una lectura silenciosa
        // del otro entorno (#91, revisión PR #248).
        Err(e) => {
            providers::fetch_all(&cfg, &state.http, providers::SessionAccess::Unavailable(&e)).await
        }
    };
    state
        .history
        .record(&reports, chrono::Utc::now().timestamp());
    Ok(reports)
}

/// Lecturas guardadas de un proveedor en las últimas `hours` horas.
#[tauri::command]
fn get_history(state: State<'_, AppState>, provider: String, hours: u32) -> Vec<history::Sample> {
    let since = chrono::Utc::now().timestamp() - i64::from(hours.clamp(1, 24 * 30)) * 3600;
    state.history.query(&provider, since)
}

/// Respuestas en crudo de la API de NaN (Ajustes › NaN › Probar).
#[tauri::command]
async fn nan_probe(state: State<'_, AppState>) -> Result<String, String> {
    let cfg = state.config.lock().unwrap().clone();
    providers::nan::probe(&cfg.nan, &state.http).await
}

/// Guarda la contraseña del dashboard de 9Router y prueba el login; devuelve las
/// stats en crudo (Ajustes › 9Router › Probar). `base_url` es la del borrador de
/// Ajustes si el usuario la cambió sin guardar; si no, la persistida.
///
/// Las credenciales están vinculadas al servidor. Una prueba contra otro destino
/// usa una sesión temporal aislada. Para persistir, config y ticket se capturan
/// bajo el mismo lock que el guardado y logout; tras la red la generación debe
/// seguir vigente. Ningún lock de configuración se mantiene durante el `.await`.
#[tauri::command]
async fn nine_router_login(
    app: AppHandle,
    state: State<'_, AppState>,
    password: String,
    base_url: Option<String>,
) -> Result<String, String> {
    let (cfg, ticket) = config_transaction::snapshot_with_ticket(
        &state.config,
        providers::nine_router_creds::begin_write_ticket,
    );
    let saved_base = cfg.nine_router.base_url.trim();
    let draft_base = base_url
        .map(|u| u.trim().to_string())
        .filter(|u| !u.is_empty());
    let base = draft_base.clone().unwrap_or_else(|| saved_base.to_string());
    if providers::nine_router::same_destination(saved_base, draft_base.as_deref()) {
        // Ticket antes del await: si hay logout / otro destino / otra conexión,
        // la respuesta de A no debe restaurar ni sobrescribir (persist_if_generation).
        let cookie = providers::nine_router::login(&state.http, &base, &password).await?;
        match providers::nine_router_creds::persist_if_generation(&base, &password, &cookie, ticket)
        {
            Ok(()) => {}
            Err(providers::nine_router_creds::PersistError::Stale) => {
                return Err(
                    "La sesión de 9Router cambió durante el login. Vuelve a conectar.".into(),
                );
            }
            Err(providers::nine_router_creds::PersistError::Store(e)) => return Err(e),
        }
        let _ = app.emit("config-changed", ());
        // P2: la conexión no cambia la config, así que `config-changed` no obliga a
        // refrescar los datos del widget (que se refrescan por `needsRefresh`, que
        // mira la config, no las credenciales). Se pide el refresco explícito para
        // que el orbe refleje la sesión recién establecida sin esperar al ciclo.
        let _ = app.emit("refresh-now", ());
        providers::nine_router::probe(&state.http, &cfg.nine_router, Some(&base)).await
    } else {
        // Destino del borrador ≠ persistido: prueba aislada, sin persistir nada.
        providers::nine_router::probe_with_password(&state.http, &cfg.nine_router, &base, &password)
            .await
    }
}

/// Desconecta 9Router: borra contraseña, cookie y vínculo al destino.
/// Si el almacén no confirma el borrado, se propaga el error (no se informa éxito).
#[tauri::command]
fn nine_router_logout(app: AppHandle, state: State<'_, AppState>) -> Result<(), String> {
    config_transaction::with_locked(&state.config, forget_nine_router_secrets)?;
    let _ = app.emit("config-changed", ());
    // P2: desconectar también debe refrescar el widget al instante (misma razón
    // que en el login: la config no cambia, solo la sesión).
    let _ = app.emit("refresh-now", ());
    Ok(())
}

/// NaN: envía el enlace de acceso al correo (mismo flujo que `nan auth login --email`).
#[tauri::command]
async fn nan_login_request(state: State<'_, AppState>, email: String) -> Result<(), String> {
    providers::nan_cloud::login_request(&state.http, &email).await
}

/// NaN: usa el enlace pegado para abrir sesión, la guarda en el almacén seguro y devuelve el usuario.
/// `account`: id de una cuenta adicional de NaN; sin él, la sesión es la de la principal.
#[tauri::command]
async fn nan_login_complete(
    app: AppHandle,
    state: State<'_, AppState>,
    link: String,
    account: Option<String>,
) -> Result<String, String> {
    let cookie = providers::nan_cloud::login_complete(&link).await?;
    let who = providers::nan_cloud::whoami(&state.http, &cookie)
        .await
        .map_err(|e| match e {
            providers::nan_cloud::CloudError::Expired => {
                "NaN no ha aceptado la sesión del enlace. Pide otro e inténtalo de nuevo."
                    .to_string()
            }
            providers::nan_cloud::CloudError::Other(m) => m,
        })?;
    let key = match account.as_deref() {
        Some(id) if id.starts_with("nan:") && config::is_account_id(id) => {
            secrets::scoped(secrets::NAN_SESSION, id)
        }
        Some(_) => return Err("Cuenta de NaN no válida".into()),
        None => secrets::NAN_SESSION.to_string(),
    };
    secrets::set(&key, &cookie)?;
    let _ = app.emit("config-changed", ());
    Ok(who)
}

#[derive(Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
struct EffectRequest {
    /// confetti | glow | custom
    kind: String,
    /// exceeded | reset (elige el archivo del efecto propio)
    moment: String,
    /// Rectángulo del monitor en píxeles físicos.
    x: i32,
    y: i32,
    width: u32,
    height: u32,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
struct EffectPayload {
    kind: String,
    moment: String,
    media_path: Option<String>,
    media_size: String,
    media_sound: bool,
    accent: String,
}

/// Lanza un efecto a pantalla completa en la ventana overlay (transparente y que deja pasar los clics).
#[tauri::command]
fn play_effect(
    app: AppHandle,
    state: State<'_, AppState>,
    req: EffectRequest,
) -> Result<(), String> {
    let cfg = state.config.lock().unwrap().clone();
    let w = app
        .get_webview_window(OVERLAY)
        .ok_or("No existe la ventana de efectos")?;
    let mut media_path = None;
    if req.kind == "custom" {
        let path = cfg
            .alerts
            .media_for(&req.moment)
            .map(str::to_string)
            .ok_or("No hay archivo para el efecto propio de este aviso")?;
        // Solo ese archivo queda accesible desde el webview (asset protocol).
        app.asset_protocol_scope()
            .allow_file(&path)
            .map_err(|e| e.to_string())?;
        media_path = Some(path);
    }
    w.set_position(PhysicalPosition::new(req.x, req.y))
        .map_err(|e| e.to_string())?;
    w.set_size(PhysicalSize::new(req.width.max(1), req.height.max(1)))
        .map_err(|e| e.to_string())?;
    // `show()` primero: tao 0.37.1 hace `window.window().unwrap()` en
    // `set_ignore_cursor_events`, y hasta que la ventana se mapea (show) no
    // existe el GdkWindow → panic en Wayland (tao#1204). Si el click-through
    // no funciona, es un no-op silencioso (recomendación de `wm_compat`).
    w.show().map_err(|e| e.to_string())?;
    let _ = w.set_ignore_cursor_events(true);
    app.emit_to(
        OVERLAY,
        "play-effect",
        EffectPayload {
            kind: req.kind,
            moment: req.moment,
            media_path,
            media_size: cfg.alerts.media_size.clone(),
            media_sound: cfg.alerts.media_sound,
            accent: cfg.accent_color.clone(),
        },
    )
    .map_err(|e| e.to_string())
}

#[tauri::command]
fn overlay_done(app: AppHandle) {
    if let Some(w) = app.get_webview_window(OVERLAY) {
        let _ = w.hide();
    }
}

/// Huella de los ficheros de sesión de los CLIs (ver `providers::session_stamp`).
///
/// `Result` porque es un comando `async`: Tauri exige que los commands async
/// con `State` devuelvan `Result` (el futuro vive más que el borrow).
#[tauri::command]
async fn session_stamp(state: State<'_, AppState>) -> Result<u64, String> {
    let cfg = state.config.lock().unwrap().clone();
    let adapter = std::sync::Arc::new(wsl::RealWslAdapter::new());
    match session_resolver(&cfg, adapter.clone(), &state.wsl_homes).await {
        // WSL: la huella se lee dentro de la distro (misma fuente que los fetch).
        Ok(resolver) => Ok(providers::session_stamp(&cfg, resolver.as_ref()).await),
        // El entorno no se puede resolver (distro detenida, inexistente o WSL
        // roto): ERROR, no 0. El sello 0 significa «sin sesiones» (legítimo);
        // confundirlo con «distro inaccesible» haría que el widget viera una
        // ausencia de sesiones cuando en realidad no pudo comprobar nada — y
        // con la distro detenida el sondeo NO la despierta (revisión PR #248).
        Err(e) => Err(e),
    }
}

/// Comprueba la conexión de una cuenta (principal o adicional) con la config guardada,
/// aunque esté oculta en el widget. `None` si el id no existe.
#[tauri::command]
async fn check_provider(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<UsageReport>, String> {
    let cfg = state.config.lock().unwrap().clone();
    let adapter = std::sync::Arc::new(wsl::RealWslAdapter::new());
    // La referencia al resolvedor (o al motivo del fallo) no puede salir del
    // brazo del `match`: el fetch se hace DENTRO de cada rama.
    let report = match session_resolver(&cfg, adapter.clone(), &state.wsl_homes).await {
        Ok(None) => {
            providers::fetch_one(&cfg, &id, &state.http, providers::SessionAccess::Host).await
        }
        Ok(Some(r)) => {
            providers::fetch_one(&cfg, &id, &state.http, providers::SessionAccess::Wsl(&r)).await
        }
        Err(e) => {
            providers::fetch_one(
                &cfg,
                &id,
                &state.http,
                providers::SessionAccess::Unavailable(&e),
            )
            .await
        }
    };
    Ok(report)
}

/// ¿Está instalado el CLI de login de Claude, Codex y Gemini?
/// `async` lo saca del hilo principal: consulta el PATH fresco del registro.
/// `session_env`/`wsl_distro` (opcionales) son el ENTORNO DEL BORRADOR que
/// muestra Ajustes (revisión PR #92, punto 10): si vienen, la detección
/// consulta ese entorno y no la config persistida — así el aviso «falta la
/// CLI» y el estado del botón responden a lo que el usuario ve, no a lo que
/// quedó guardado. Sin override (p. ej. el widget), se usa la persistida.
#[tauri::command(async)]
async fn cli_status(
    state: State<'_, AppState>,
    session_env: Option<String>,
    wsl_distro: Option<String>,
) -> Result<BTreeMap<String, String>, String> {
    let mut cfg = state.config.lock().unwrap().clone();
    if let Some(env) = session_env
        .as_deref()
        .map(str::trim)
        .filter(|e| !e.is_empty())
    {
        cfg.session_env = if env == "wsl" {
            crate::config::SessionEnvConfig::Wsl
        } else {
            crate::config::SessionEnvConfig::Host
        };
        cfg.wsl_distro = wsl_distro.unwrap_or_default();
    }
    // #92: la detección en WSL lanza procesos `wsl.exe` (enumeración + `command
    // -v`), así que va en un hilo bloqueante: en el hilo del executor
    // congelaría la UI (hasta 20 s de timeout por operación).
    let map = tauri::async_runtime::spawn_blocking(move || {
        let adapter = wsl::RealWslAdapter::new();
        let distro = match cfg.session_env() {
            wsl::SessionEnv::Wsl { distro } => Some(distro),
            wsl::SessionEnv::Host => None,
        };
        let wsl = distro.as_deref().map(|d| login::WslLogin {
            adapter: &adapter,
            distro: d,
        });
        login::cli_status(&cfg, wsl)
            .into_iter()
            .map(|(p, s)| (p, s.as_str().to_string()))
            .collect::<BTreeMap<_, _>>()
    })
    .await
    .map_err(|e| e.to_string())?;
    Ok(map)
}

/// ¿Existe el fichero de sesión de una cuenta? `home` se inyecta para poder
/// probar con carpetas propias; `true` es presencia, no validez de la sesión.
fn account_session_file_found(cfg: &AppConfig, id: &str, home: &std::path::Path) -> bool {
    providers::session_file(cfg, id, home).is_some_and(|p| p.is_file())
}

/// ¿Hay fichero de sesión del CLI para una cuenta? `true` es presencia, no
/// validez de la sesión. Sigue al ENTORNO elegido (revisión PR #92): en WSL
/// la sesión vive dentro de la distro y el sondeo debe consultarla ahí — el
/// disco del host no ve la sesión del guest y, peor, daría por buena una
/// sesión de Windows que no tiene relación con el entorno WSL.
#[tauri::command]
async fn account_session(state: State<'_, AppState>, id: String) -> Result<bool, String> {
    let cfg = state.config.lock().unwrap().clone();
    let adapter = std::sync::Arc::new(wsl::RealWslAdapter::new());
    match cfg.session_env() {
        wsl::SessionEnv::Host => Ok(account_session_file_found(&cfg, &id, &providers::home())),
        wsl::SessionEnv::Wsl { distro } => {
            // El SONDEO no despierta una distro detenida (contrato W1 §2,
            // revisión PR #92): igual que la detección, se consulta el
            // estado con `list_distributions` (no lanza nada) y solo se lee
            // dentro del guest cuando está Running. Una distro apagada es
            // «no hay sesión visible», no una excusa para despertarla cada
            // 3 s desde Ajustes.
            let running = tauri::async_runtime::spawn_blocking({
                let adapter = adapter.clone();
                let distro = distro.clone();
                move || {
                    adapter
                        .list_distributions()
                        .ok()
                        .and_then(|ds| {
                            ds.into_iter()
                                .find(|d| wsl::distro_name_matches(&distro, &d.name))
                        })
                        .is_some_and(|d| matches!(d.state, wsl::DistroState::Running))
                }
            })
            .await
            .map_err(|e| format!("WSL: {e}"))?;
            if !running {
                return Ok(false);
            }
            let resolver = session_resolver(&cfg, adapter, &state.wsl_homes).await?;
            let Some(r) = resolver else {
                // Sin distro resuelta (p. ej. no configurada): nada que
                // sondear; no caer al disco del host.
                return Ok(false);
            };
            tauri::async_runtime::spawn_blocking(move || {
                // Cuenta principal (id de proveedor) o adicional: la MISMA
                // resolución del entorno (#91). Principal con
                // `credentials_path` > ruta por defecto del guest.
                let path: Result<Option<String>, String> =
                    if let Some(a) = cfg.accounts.iter().find(|a| a.id == id) {
                        crate::providers::account_session_path(a, Some(&r))
                    } else {
                        let kind = match id.as_str() {
                            "claude" => Some(crate::providers::CliSessionKind::Claude),
                            "codex" => Some(crate::providers::CliSessionKind::Codex),
                            "gemini" => Some(crate::providers::CliSessionKind::Gemini),
                            "grok" => Some(crate::providers::CliSessionKind::Grok),
                            _ => None,
                        };
                        let Some(kind) = kind else {
                            return Ok(false);
                        };
                        let c = match id.as_str() {
                            "claude" => &cfg.claude,
                            "codex" => &cfg.codex,
                            "gemini" => &cfg.gemini,
                            _ => &cfg.grok,
                        };
                        r.resolve(
                            c.credentials_path.as_deref(),
                            &r.default_path(crate::providers::session_relative(kind).as_path()),
                        )
                        .map(|p| Some(p.to_string_lossy().into_owned()))
                        .map_err(|e| format!("WSL: {e:?}"))
                    };
                match path? {
                    // Proveedor sin sesión CLI en este entorno.
                    None => Ok(false),
                    Some(path) => {
                        use crate::wsl::SessionError;
                        match r.read(std::path::Path::new(&path)) {
                            Ok(_) => Ok(true),
                            // Sin fichero en la distro: no hay sesión.
                            Err(SessionError::Absent(_)) => Ok(false),
                            // El guard de la distro también "lee" el fichero
                            // de sesión; si falla de otra forma, no es
                            // "conectada" — se informa para no dar por buena
                            // una sesión que no se pudo comprobar.
                            Err(e) => Err(format!("WSL: {e:?}")),
                        }
                    }
                }
            })
            .await
            .map_err(|e| format!("WSL: {e}"))?
        }
    }
}

#[tauri::command]
async fn open_login(state: State<'_, AppState>, provider: String) -> Result<(), String> {
    // Single-flight: si hay una apertura en curso para este id, no abrir
    // una segunda terminal (doble clic / reenvío del frontend).
    // `unwrap_or_else(into_inner)`: si otro hanco pánicara con el lock tomado,
    // el mutex queda envenenado y con `unwrap` todos los `open_login` futuros
    // paniquearían en cascada. Con `into_inner` seguimos operando el set.
    // El guard del single-flight vive en un bloque propio: el comando es
    // async y `MutexGuard` no es `Send`, así que debe morir antes del await.
    {
        let mut inflight = state
            .login_in_flight
            .lock()
            .unwrap_or_else(|p| p.into_inner());
        if !inflight.insert(provider.clone()) {
            return Err("Ya hay una apertura de terminal en curso para esta cuenta. Si no se abrió, inténtalo de nuevo.".into());
        }
    }
    // Liberado el single-flight, el login corre fuera del executor.
    let cfg = state.config.lock().unwrap().clone();
    // #92: en WSL el login consulta la distro (y su home), así que son
    // procesos bloqueantes: fuera del executor, en un hilo propio.
    let provider_for_task = provider.clone();
    let task = tauri::async_runtime::spawn_blocking(move || {
        let adapter = wsl::RealWslAdapter::new();
        let distro = match cfg.session_env() {
            wsl::SessionEnv::Wsl { distro } => Some(distro),
            wsl::SessionEnv::Host => None,
        };
        let wsl = distro.as_deref().map(|d| login::WslLogin {
            adapter: &adapter,
            distro: d,
        });
        login::open(&provider_for_task, &cfg, wsl)
    });
    let r = match task.await {
        Ok(r) => r,
        Err(e) => Err(format!("No pude abrir la terminal: {e}")),
    };
    state
        .login_in_flight
        .lock()
        .unwrap_or_else(|p| p.into_inner())
        .remove(&provider);
    r
}

/// Estado de solo lectura de la instalación asistida de Codex (sin procesos).
/// `async` lo saca del hilo principal: hace lecturas de FS/registro al sondear.
#[tauri::command(async)]
fn codex_setup_status(
    state: State<'_, codex_setup::CodexSetupState>,
) -> codex_setup::CodexSetupStatus {
    codex_setup::status(state.inner())
}

/// Instala el CLI de Codex en la carpeta gestionada de Quorb. Solo desde Ajustes,
/// con confirmación nativa previa y rechazo de invocaciones concurrentes.
#[tauri::command]
async fn install_codex(
    app: AppHandle,
    window: WebviewWindow,
) -> Result<codex_setup::CodexInstallResult, String> {
    // #92: en modo WSL no se ofrece el instalador de Windows como solución a
    // una CLI ausente dentro de la distro; la instalación automática en WSL
    // queda fuera del alcance, y el login ya dirige a instalar allí.
    let install_cfg = app.state::<AppState>().config.lock().unwrap().clone();
    if matches!(install_cfg.session_env(), wsl::SessionEnv::Wsl { .. }) {
        return Err(
            "El modo WSL no usa el instalador de Codex de Windows: instala Codex dentro \
             de la distro (p. ej. `sudo npm i -g @openai/codex`). La instalación automática \
             en WSL queda fuera de alcance."
                .to_string(),
        );
    }
    let label = window.label().to_string();
    if !codex_setup::settings_window_ok(&label) {
        return Err(codex_setup::MSG_WRONG_WINDOW.to_string());
    }
    // Todo el trabajo (diálogo nativo, procesos) va en un hilo bloqueante para no
    // congelar el hilo principal de la interfaz.
    tauri::async_runtime::spawn_blocking(move || {
        use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
        let state = app.state::<codex_setup::CodexSetupState>();
        let platform = codex_setup::Platform::current();
        let node = codex_setup::discover_node_in(&codex_setup::node_search_roots(platform));
        let tools_root = codex_setup::tools_root(&providers::home());
        let base_env = codex_setup::process_env_map();
        let locale = current_locale(&app);
        let (install_label, cancel_label) = i18n::codex_consent_buttons(locale);
        let confirm = || {
            app.dialog()
                .message(codex_setup::consent_message(locale))
                .title(i18n::text(locale, i18n::Msg::CodexConsentTitle))
                .kind(MessageDialogKind::Info)
                .buttons(MessageDialogButtons::OkCancelCustom(
                    install_label.into(),
                    cancel_label.into(),
                ))
                // Dueño nativo: la confirmación se ancla a la ventana de Ajustes.
                .parent(&window)
                .blocking_show()
        };
        codex_setup::install_codex_flow(
            state.inner(),
            platform,
            node.as_ref(),
            &tools_root,
            &base_env,
            &codex_setup::ProcessRunner,
            &confirm,
        )
    })
    .await
    .map_err(|_| codex_setup::MSG_GENERIC_ERROR.to_string())?
}

// Async: crear ventanas desde un comando síncrono puede bloquearse en Windows.
#[tauri::command]
async fn open_settings(app: AppHandle) -> Result<(), String> {
    show_settings(&app).map_err(|e| e.to_string())
}

/// Never show a detached panel while its widget is hidden (including an in-flight hover).
#[tauri::command]
fn show_detail(app: AppHandle) -> Result<bool, String> {
    let widget = app
        .get_webview_window(WIDGET)
        .ok_or("No existe el widget")?;
    if !widget.is_visible().map_err(|e| e.to_string())? {
        return Ok(false);
    }
    let detail = app
        .get_webview_window(DETAIL)
        .ok_or("No existe el panel de detalle")?;
    show_detail_window(&detail).map_err(|e| e.to_string())?;
    Ok(true)
}

/// Muestra la ventana de detalle.
///
/// El `show` va por la **cola de Tao**, como la ocultación y la geometría: un
/// `show` directo (GTK en el hilo de UI) se ejecutaría sin esperar a las
/// operaciones pendientes de la cola y la ventana podría quedar escondida o
/// con la geometría vieja (#250, S19).
///
/// El tipo de ventana (`Utility` en XWayland) no se declara aquí: se declara
/// al **crear** la ventana (`start_main_ui`), antes de cualquier `show`,
/// porque el compositor lo lee al mapear.
fn show_detail_window(detail: &tauri::WebviewWindow) -> tauri::Result<()> {
    detail.show()
}

#[tauri::command]
fn set_tray_tooltip(app: AppHandle, text: String) {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        let _ = tray.set_tooltip(Some(text));
    }
}

// ───────────────────────── ventanas ─────────────────────────

fn cap_settings_inner_size(
    size: LogicalSize<f64>,
    work_area: Option<LogicalSize<f64>>,
) -> LogicalSize<f64> {
    work_area.map_or(size, |area| {
        LogicalSize::new(size.width.min(area.width), size.height.min(area.height))
    })
}

/// El mínimo de diseño está en px CSS; el zoom lo convierte a px lógicos nativos.
/// Si el monitor no puede alojarlo, prevalece el área de trabajo.
fn settings_min_inner_size(zoom: f64, work_area: Option<LogicalSize<f64>>) -> LogicalSize<f64> {
    let zoom = zoom.max(1.0);
    cap_settings_inner_size(
        LogicalSize::new(SETTINGS_MIN_WIDTH * zoom, SETTINGS_MIN_HEIGHT * zoom),
        work_area,
    )
}

fn settings_position_in_work_area(
    position: PhysicalPosition<i32>,
    area: &PhysicalRect<i32, u32>,
    outer: PhysicalSize<u32>,
) -> PhysicalPosition<i32> {
    let fit = |point: i32, origin: i32, available: u32, length: u32| {
        let slack = i32::try_from(available.saturating_sub(length)).unwrap_or(i32::MAX);
        point.clamp(origin, origin.saturating_add(slack))
    };
    PhysicalPosition::new(
        fit(position.x, area.position.x, area.size.width, outer.width),
        fit(position.y, area.position.y, area.size.height, outer.height),
    )
}

fn apply_settings_zoom(window: &WebviewWindow, zoom: f64) -> tauri::Result<()> {
    let monitor = window
        .current_monitor()
        .ok()
        .flatten()
        .or_else(|| window.primary_monitor().ok().flatten());
    let area = monitor.as_ref().map(Monitor::work_area);
    let scale = window.scale_factor()?;
    let inner = window.inner_size()?;
    let outer = window.outer_size().unwrap_or(inner);
    let frame = PhysicalSize::new(
        outer.width.saturating_sub(inner.width),
        outer.height.saturating_sub(inner.height),
    );
    let work_area = area.map(|area| {
        PhysicalSize::new(
            area.size.width.saturating_sub(frame.width).max(1),
            area.size.height.saturating_sub(frame.height).max(1),
        )
        .to_logical(scale)
    });
    let minimum = settings_min_inner_size(zoom, work_area);
    let current = inner.to_logical::<f64>(scale);
    let maximized = window.is_maximized()?;
    window.set_min_size(Some(minimum))?;
    if maximized {
        // Tao puede desmaximizar la ventana al actualizar sus límites en Windows.
        #[cfg(windows)]
        window.maximize()?;
    } else if current.width < minimum.width || current.height < minimum.height {
        let grown = cap_settings_inner_size(
            LogicalSize::new(
                current.width.max(minimum.width),
                current.height.max(minimum.height),
            ),
            work_area,
        );
        window.set_size(grown)?;
        // El resize nativo puede conservar el origen y desbordar por derecha o abajo.
        if let (Some(area), Ok(position)) = (area, window.outer_position()) {
            let inner = grown.to_physical::<u32>(scale);
            let outer = PhysicalSize::new(
                inner.width.saturating_add(frame.width),
                inner.height.saturating_add(frame.height),
            );
            let fitted = settings_position_in_work_area(position, area, outer);
            if fitted != position {
                window.set_position(fitted)?;
            }
        }
    }
    window.set_zoom(zoom)
}

fn show_settings(app: &AppHandle) -> tauri::Result<()> {
    if let Some(w) = app.get_webview_window(SETTINGS) {
        w.show()?;
        w.unminimize()?;
        return w.set_focus();
    }
    let monitor = app.primary_monitor().ok().flatten();
    let work_area = monitor
        .as_ref()
        .map(|m| m.work_area().size.to_logical(m.scale_factor()));
    let zoom = app.try_state::<AppState>().map_or(1.0, |state| {
        state.config.lock().unwrap().settings_zoom_factor()
    });
    let minimum = settings_min_inner_size(zoom, work_area);
    // Conserva el alto inicial preferido, dejando sitio para barra y título.
    let height = monitor.as_ref().map_or(SETTINGS_HEIGHT, |m| {
        SETTINGS_HEIGHT.min(m.size().height as f64 / m.scale_factor() - 96.0)
    });
    let preferred = cap_settings_inner_size(LogicalSize::new(1040.0, height), work_area);
    let window = WebviewWindowBuilder::new(app, SETTINGS, WebviewUrl::App("index.html".into()))
        .title(i18n::settings_title(
            current_locale(app),
            channel::current().name,
        ))
        .inner_size(
            preferred.width.max(minimum.width),
            preferred.height.max(minimum.height),
        )
        .min_inner_size(minimum.width, minimum.height)
        .prevent_overflow()
        .center()
        .visible(zoom == 1.0)
        .build()?;
    // No tocar el zoom predeterminado del motor. El personalizado es nativo
    // y se compone con la escala del sistema.
    if zoom != 1.0 {
        let applied = window.set_zoom(zoom);
        // Ante un fallo, deja visible Ajustes para que se pueda cambiar el valor.
        window.show()?;
        window.set_focus()?;
        applied?;
    }
    Ok(())
}

fn hide_detail(app: &AppHandle) {
    if let Some(detail) = app.get_webview_window(DETAIL) {
        let _ = detail.hide();
    }
    let _ = app.emit_to(DETAIL, "detail-state", None::<()>);
}

fn toggle_widget(app: &AppHandle) {
    if let Some(w) = app.get_webview_window(WIDGET) {
        if w.is_visible().unwrap_or(false) {
            let _ = w.hide();
            hide_detail(app);
            let _ = app.emit_to(WIDGET, "widget-hidden", ());
        } else {
            let _ = w.show();
            // La ventana vuelve a ser visible: el widget reintenta la
            // colocación (la anterior pudo quedarse sin leer mientras
            // estaba oculta) (#179). Si la geometría cacheada ya coincide,
            // su deduplicación no vuelve a pedirla.
            let _ = app.emit_to(WIDGET, "widget-shown", ());
        }
    }
}

/// La app se llamaba «egdev AI Usage» (identificador `es.egdev.ai-usage`).
/// Si existe un fichero de entonces y aún no hay uno nuevo, se copia.
fn migrate_legacy_dir(dir: &std::path::Path, file: &str) {
    if !channel::current().migrate_legacy {
        return;
    }
    let target = dir.join(file);
    if target.exists() {
        return;
    }
    let Some(legacy) = dir.parent().map(|p| p.join("es.egdev.ai-usage").join(file)) else {
        return;
    };
    if legacy.is_file() {
        let _ = std::fs::create_dir_all(dir);
        let _ = std::fs::copy(legacy, target);
    }
}

/// Linux/macOS conservan su política; Windows sólo pregunta si faltaba la config.
fn locale_picker_needed_on(os: &str, cfg: &AppConfig, origin: ConfigOrigin) -> bool {
    !cfg.locale_selected
        && match os {
            "linux" | "macos" => true,
            "windows" => origin == ConfigOrigin::Missing,
            _ => false,
        }
}

/// Gate de producción, compartido por setup y la prueba del target compilado.
fn locale_picker_needed(cfg: &AppConfig, origin: ConfigOrigin) -> bool {
    locale_picker_needed_on(std::env::consts::OS, cfg, origin)
}

/// Destino de una segunda instancia: el selector abierto tiene prioridad (S14).
fn second_instance_target(picker_open: bool) -> &'static str {
    if picker_open {
        LOCALE_PICKER
    } else {
        WIDGET
    }
}

/// Título del selector de primer arranque (#227). Fijo y bilingüe: se muestra
/// antes de elegir idioma, así que no pasa por la traducción. No empieza por el
/// nombre de la app, como Ajustes, para que la regla de KWin documentada en
/// docs/build-linux.md §6.2 no lo alcance.
fn locale_picker_title(channel: &str) -> String {
    format!("Idioma / Language · {channel}")
}

/// Pantalla de primer arranque (S8, P1): ventana aparte, con decoraciones y sin
/// transparencia ni «siempre encima».
fn open_locale_picker(app: &AppHandle) -> tauri::Result<()> {
    WebviewWindowBuilder::new(app, LOCALE_PICKER, WebviewUrl::App("index.html".into()))
        .title(locale_picker_title(channel::current().name))
        .inner_size(420.0, 240.0)
        .min_inner_size(420.0, 240.0)
        .center()
        .focused(true)
        .build()?;
    Ok(())
}

/// Elección del selector de primer arranque (S2): guarda idioma y bandera con el
/// mismo `config::save`, cierra el selector y levanta la UI principal.
#[tauri::command]
fn choose_locale(app: AppHandle, state: State<'_, AppState>, locale: String) -> Result<(), String> {
    if app.get_webview_window(LOCALE_PICKER).is_none() {
        return Err("el selector de idioma no está abierto".into());
    }
    let mut next = state.config.lock().unwrap().clone();
    next.choose_locale(&locale)?;
    // No pasa por `save_config`: en el primer arranque todavía no existe ninguna
    // superficie que relabelar, ni atajos ni cuentas que invalidar, y el único
    // cambio es idioma + bandera. `start_main_ui` construye todo después desde esta
    // config ya guardada. `sanitized()` mantiene el mismo invariante que el resto.
    let next = next.sanitized();
    config::save(&state.config_path, &next)?;
    *state.config.lock().unwrap() = next;
    // `destroy` no dispara CloseRequested: no cuenta como cierre sin elegir (D6).
    if let Some(w) = app.get_webview_window(LOCALE_PICKER) {
        w.destroy().map_err(|e| e.to_string())?;
    }
    // La elección ya está guardada y el selector cerrado: sin UI principal el proceso
    // quedaría vivo sin superficie (D6). Se termina en ese caso.
    if let Err(e) = start_main_ui(&app) {
        eprintln!("No pude levantar la UI principal tras elegir idioma: {e}");
        app.exit(1);
        return Err(e.to_string());
    }
    Ok(())
}

/// Crea la superficie principal: tira, detalle, overlay, bandeja y atajos.
/// Lee la configuración del estado. `setup` la llama en el arranque normal; el
/// selector de primer arranque (#235) la llamará tras la elección de idioma.
fn start_main_ui(app: &AppHandle) -> tauri::Result<()> {
    let cfg = app.state::<AppState>().config.lock().unwrap().clone();
    let window_config = app
        .config()
        .app
        .windows
        .iter()
        .find(|w| w.label == WIDGET)
        .ok_or(tauri::Error::WindowNotFound)?;
    let widget = WebviewWindowBuilder::from_config(app, window_config)?.build()?;
    // Relé nativo del puntero (#264/S16): GTK entrega el `leave` que el DOM no ve.
    #[cfg(target_os = "linux")]
    forward_pointer_events(&widget, WIDGET);
    // El frontend coloca la tira en su borde y la muestra (evita un parpadeo).
    let _ = widget.set_always_on_top(cfg.always_on_top);

    // El detalle tiene su propia superficie: abrirlo nunca redimensiona la tira.
    let locale = i18n::locale_from_config(&cfg.locale);
    let detail_builder =
        WebviewWindowBuilder::new(app, DETAIL, WebviewUrl::App("index.html".into()))
            .title(i18n::detail_title(locale, channel::current().name))
            .inner_size(330.0, 260.0)
            .decorations(false)
            .transparent(true)
            .shadow(false)
            .always_on_top(cfg.always_on_top)
            .skip_taskbar(true)
            .resizable(false)
            .focused(false)
            .visible(false);
    #[cfg(target_os = "windows")]
    let detail_builder = detail_builder.no_redirection_bitmap(true);
    // El nombre lleva `_` porque fuera de Linux el relé no existe.
    let _detail = detail_builder.build()?;
    // Relé nativo del puntero (#264/S16): la ventana del detalle se
    // dimensiona a la tarjeta visible, así que el cruce del toplevel es
    // también el cruce de la tarjeta.
    #[cfg(target_os = "linux")]
    forward_pointer_events(&_detail, DETAIL);

    // Ventana de efectos: transparente, sin foco, encima de todo y sin capturar el ratón.
    let _overlay = WebviewWindowBuilder::new(app, OVERLAY, WebviewUrl::App("index.html".into()))
        .title(i18n::overlay_title(locale, channel::current().name))
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .resizable(false)
        .focused(false)
        .focusable(false)
        .visible(false)
        .build()?;
    // Sin `set_ignore_cursor_events` aquí: la ventana aún está oculta
    // y no tiene GdkWindow → tao 0.37.1 panicea (`window.window()
    // .unwrap()` en `CursorIgnoreEvents`, bug tao#1204). Se aplica en
    // `play_effect()` después de `show()`.

    // En macOS y Linux una ventana queda clavada en su escritorio/Space a menos
    // que se marque «visible en todos los escritorios» (en macOS
    // NSWindow.canJoinAllSpaces, en Linux X11/XWayland _NET_WM_STATE_STICKY vía
    // gtk_window_stick): sin esto la tira no sigue al usuario entre
    // escritorios/Spaces ni sobre apps fullscreen, y el detalle/overlay quedarían
    // en un escritorio distinto al de la tira. En Windows siempre-encima ya cubre el caso.
    // Va tras crear DETAIL y OVERLAY: si corre antes, no los encuentra y quedan clavados.
    #[cfg(any(target_os = "macos", target_os = "linux"))]
    for label in [WIDGET, DETAIL, OVERLAY] {
        if let Some(w) = app.get_webview_window(label) {
            if let Err(e) = w.set_visible_on_all_workspaces(true) {
                eprintln!("No pude marcar «{label}» visible en todos los escritorios: {e}");
            }
        }
    }

    // XWayland (#250): los compositores que colocan la tira en mosaico
    // (Hyprland, medido: floating=false y SizeRefused) la flotan y respetan
    // las pistas del ciclo X11 si la ventana declara su tipo antes del primer
    // `show`. Ambas ventanas (la tira y el detalle) lo declaran aquí, al
    // crearlas: el compositor lee el tipo al mapear, así que declararlo al
    // crear deja el orden garantizado (el `show` va por la cola de Tao y no
    // lo adelanta, S19).
    #[cfg(target_os = "linux")]
    if window_fit::fit_profile().x11_float_hint {
        for label in TYPE_HINT_WINDOWS {
            if let Some(w) = app.get_webview_window(label) {
                let ui_window = w.clone();
                let _ = w.run_on_main_thread(move || {
                    // El transporte se lee aquí: GDK sólo se puede tocar en el
                    // hilo de UI.
                    let plan = window_fit::fit_plan_now();
                    if let Ok(gtk_window) = ui_window.gtk_window() {
                        let mut surface = window_fit::GtkFitSurface(&gtk_window);
                        window_fit::apply_type_hint(&mut surface, &plan);
                    }
                });
            }
        }
    }

    apply_shortcuts(app, &cfg.shortcuts);
    monitor_watch::start(app.clone());
    // En Windows la bandeja la crea el plugin de Nexo de forma lazy (según el
    // hub); fuera de Windows se crea aquí como siempre. (#281)
    #[cfg(not(windows))]
    build_tray(app)?;
    // En Windows el icono del plugin sólo puede existir cuando la UI principal ya
    // está: en el primer arranque el selector de idioma sigue abierto y el icono
    // se solaparía con él (#281). Al terminar la UI se marca como lista y se pide
    // el icono. Con el hub unificado `set_visible` no hace nada: manda el hub.
    #[cfg(windows)]
    {
        MAIN_UI_READY.store(true, Ordering::SeqCst);
        if let Some(handle) = tauri_plugin_nexo::handle(app) {
            handle.set_visible(true);
        }
    }
    Ok(())
}

/// Crea la bandeja nativa de Quorb y devuelve el icono para que tanto el
/// arranque (fuera de Windows) como la factory lazy del plugin de Nexo lo
/// puedan construir. El locale se lee del estado vigente: los labels del menú
/// siguen al idioma actual igual que en `apply_locale`.
fn build_tray(app: &AppHandle) -> tauri::Result<tauri::tray::TrayIcon<tauri::Wry>> {
    let locale = current_locale(app);
    let menu = tray_menu(app, i18n::tray_labels(locale))?;

    let mut builder = TrayIconBuilder::with_id(TRAY_ID)
        .tooltip(channel::current().name)
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| dispatch_tray_action(app, event.id.as_ref()))
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                toggle_widget(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }
    builder.build(app)
}

/// La UI principal ya existe (#235, #281).
///
/// En Windows la bandeja la crea la factory del plugin de Nexo, pero el icono no
/// debe aparecer antes de que `start_main_ui` haya levantado la UI: en el primer
/// arranque el selector de idioma sigue abierto y el icono se solaparía con él.
/// La factory rechaza mientras esta bandera no esté puesta, y `start_main_ui` la
/// pone al terminar (entonces el plugin pide el icono y lo crea).
#[cfg(windows)]
static MAIN_UI_READY: AtomicBool = AtomicBool::new(false);

/// Factory del icono para el plugin de Nexo.
///
/// El plugin la llama en cuanto decide que Quorb debe tener icono propio (sin hub
/// unificado, o al caer el hub). Se rechaza mientras la UI principal no exista:
/// así el primer arranque se comporta como en `main`, donde la bandeja se crea al
/// final de `start_main_ui`. El plugin reintenta la creación cuando el host pide
/// el icono después de que la UI esté lista.
#[cfg(windows)]
fn nexo_tray_factory(app: &AppHandle) -> tauri::Result<tauri::tray::TrayIcon<tauri::Wry>> {
    if !MAIN_UI_READY.load(Ordering::SeqCst) {
        // `tauri::Error::Io` es el error genérico disponible sin dependencias
        // nuevas; el plugin solo lo registra y vuelve a intentarlo más tarde.
        return Err(tauri::Error::Io(std::io::Error::other(
            "la UI principal todavía no está lista",
        )));
    }
    build_tray(app)
}

/// Un «Salir» del hub pendiente de respuesta del frontend de Ajustes (#281).
#[cfg(windows)]
#[derive(Default)]
struct NexoQuitState {
    /// La petición viva: `(token, responder)`. Como mucho una: el hub no
    /// solapa peticiones de «Salir».
    pending: Mutex<Option<(u64, tauri_plugin_nexo::QuitResponder)>>,
    /// Siguiente token de petición; distingue respuestas de peticiones viejas.
    next_token: AtomicU64,
}

/// Decide un «Salir» del hub.
///
/// Sin la ventana de Ajustes abierta no hay nada que perder: se acepta, igual
/// que en la bandeja nativa. Con Ajustes abierta la única fuente de verdad es el
/// frontend, así que se le pregunta y se espera su respuesta; el plugin concede
/// unos 9 s y rechaza solo si nadie contesta.
#[cfg(windows)]
fn nexo_decide_quit(app: &AppHandle, reply: tauri_plugin_nexo::QuitResponder) {
    use tauri_plugin_nexo::QuitDecision;
    let settings_open = app.get_webview_window(SETTINGS).is_some();
    match nexo_policy::quit_plan(settings_open) {
        nexo_policy::QuitPlan::Accept => reply.respond(QuitDecision::Accept),
        nexo_policy::QuitPlan::Ask => {
            let state = app.state::<NexoQuitState>();
            let token = state.next_token.fetch_add(1, Ordering::SeqCst);
            *state.pending.lock().unwrap() = Some((token, reply));
            if app.emit_to(SETTINGS, NEXO_QUIT_EVENT, token).is_err() {
                // No se pudo preguntar: no se puede probar que sea seguro salir,
                // así que se rechaza con el motivo localizado. El plugin
                // rechazaría igual por tiempo agotado, pero el motivo propio
                // está traducido y explica por qué no se sale.
                nexo_answer_quit(app, token, false, i18n::Msg::NexoQuitBlocked);
            }
        }
    }
}

/// Aplica la respuesta del frontend de Ajustes a la petición de «Salir».
///
/// `allow = false` significa que hay cambios sin guardar o un guardado en curso:
/// se rechaza el «Salir» con el motivo localizado en el idioma vigente.
#[cfg(windows)]
fn nexo_answer_quit(app: &AppHandle, token: u64, allow: bool, block_reason: i18n::Msg) {
    use tauri_plugin_nexo::QuitDecision;
    let state = app.state::<NexoQuitState>();
    let mut pending = state.pending.lock().unwrap();
    if !matches!(&*pending, Some((expected, _)) if *expected == token) {
        return;
    }
    let Some((_, reply)) = pending.take() else {
        return;
    };
    drop(pending);
    if allow {
        reply.respond(QuitDecision::Accept);
    } else {
        let reason = i18n::text(current_locale(app), block_reason);
        reply.respond(QuitDecision::Refuse(reason.to_string()));
    }
}

/// Respuesta del frontend de Ajustes a un «Salir» del hub (#281).
///
/// El frontend reporta si hay cambios sin guardar o un guardado en curso; la
/// decisión final vive en `nexo_policy`, que es lo que se testea.
///
/// Solo la ventana de Ajustes puede responder: es la única que conoce el estado
/// real. Otra webview de Quorb podría contestar «no hay nada pendiente» y dejar
/// salir la app con trabajo sin guardar, así que se valida el origen igual que
/// `install_codex`.
#[cfg(windows)]
#[tauri::command]
fn nexo_quit_answer(
    app: AppHandle,
    window: WebviewWindow,
    token: u64,
    dirty: bool,
    saving: bool,
    failed: bool,
    apply_failed: bool,
) -> Result<(), String> {
    let label = window.label().to_string();
    if !nexo_policy::quit_answer_window_ok(&label) {
        return Err(WRONG_QUIT_WINDOW.into());
    }
    let state = nexo_policy::settings_state(dirty, saving, failed, apply_failed);
    let block = nexo_policy::quit_block(state);
    let reason = match block {
        Some(nexo_policy::QuitBlock::SaveFailed) => i18n::Msg::NexoQuitSaveFailed,
        Some(nexo_policy::QuitBlock::ApplyFailed) => i18n::Msg::NexoQuitApplyFailed,
        _ => i18n::Msg::NexoQuitBlocked,
    };
    nexo_answer_quit(&app, token, block.is_none(), reason);
    Ok(())
}

/// Fuera de Windows no hay hub de Nexo: el comando existe para que la lista de
/// handlers sea la misma en todas las plataformas (#281).
#[cfg(not(windows))]
#[tauri::command]
fn nexo_quit_answer(
    _app: AppHandle,
    _window: WebviewWindow,
    _token: u64,
    _dirty: bool,
    _saving: bool,
    _failed: bool,
    _apply_failed: bool,
) -> Result<(), String> {
    Err("Nexo no está disponible en esta plataforma".into())
}

/// Traduce un clic de menú (nativo o del hub) a su acción, por id estable.
fn dispatch_tray_action(app: &AppHandle, id: &str) {
    match nexo_policy::tray_action(id) {
        Some(nexo_policy::TrayAction::Toggle) => toggle_widget(app),
        Some(nexo_policy::TrayAction::Refresh) => {
            let _ = app.emit("refresh-now", ());
        }
        Some(nexo_policy::TrayAction::Settings) => {
            let _ = show_settings(app);
        }
        Some(nexo_policy::TrayAction::Quit) => quit_from_tray(app),
        None => {}
    }
}

/// Salir desde la bandeja nativa. En Windows con el plugin de Nexo activo, se
/// cierra primero la sesión con el hub (`shutdown_and_wait` → envía `bye`
/// cuando puede) y luego se sale; sin plugin, el cierre es directo.
fn quit_from_tray(app: &AppHandle) {
    #[cfg(windows)]
    if let Some(handle) = tauri_plugin_nexo::handle(app) {
        let app = app.clone();
        tauri::async_runtime::spawn(async move {
            handle.shutdown_and_wait().await;
            app.exit(0);
        });
        return;
    }
    app.exit(0);
}

/// `show` del hub: muestra, des-minimiza y enfoca la tira (la «ventana
/// principal» de Quorb es el widget anclado, no una ventana `main`).
#[cfg(windows)]
fn show_widget(app: &AppHandle) {
    if let Some(w) = app.get_webview_window(WIDGET) {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
        // El frontend reintenta la colocación si la geometría cambió mientras
        // el widget estaba oculto (#179), igual que al mostrarlo desde la bandeja.
        let _ = app.emit_to(WIDGET, "widget-shown", ());
    }
}

/// Ítems del menú del hub a partir de las labels de la bandeja nativa. El
/// emparejamiento id→label usa `nexo_policy::hub_labels` (explícito por
/// significado), así que el orden de `i18n::tray_labels` no importa.
#[cfg(windows)]
fn nexo_menu_items(locale: i18n::Locale) -> Vec<tauri_plugin_nexo::MenuItem> {
    use tauri_plugin_nexo::MenuItem;
    nexo_policy::hub_labels(
        i18n::text(locale, i18n::Msg::TrayToggle),
        i18n::text(locale, i18n::Msg::TrayRefresh),
        i18n::text(locale, i18n::Msg::TraySettings),
    )
    .into_iter()
    .map(|(id, label)| MenuItem {
        id: id.into(),
        label: label.into(),
        enabled: true,
        checked: None,
    })
    .collect()
}

/// Sincroniza los menús de Nexo con el idioma vigente:
/// - el menú del hub (via `replace_menu`), que se registró con los labels por
///   defecto porque el plugin se construye antes de leer la config, y
/// - la bandeja nativa si ya existe. Tras el gating de `nexo_tray_factory` la
///   bandeja no puede adelantarse al arranque, pero el chequeo es barato y
///   cubre el relabelado en caliente desde `apply_locale`.
/// Silencioso: un fallo nativo puntual no aborta el arranque ni el guardado.
#[cfg(windows)]
fn nexo_sync_menu(app: &AppHandle) {
    let locale = current_locale(app);
    if let Some(handle) = tauri_plugin_nexo::handle(app) {
        let _ = handle.replace_menu(nexo_menu_items(locale));
    }
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        match tray_menu(app, i18n::tray_labels(locale)) {
            Ok(menu) => {
                let _ = tray.set_menu(Some(menu));
            }
            Err(e) => eprintln!("No pude reconstruir el menú de la bandeja: {e}"),
        }
    }
}

/// Construye el plugin de Nexo (solo Windows). La factory del tray es lazy:
/// si el hub acepta la unificación no se llama, sin Nexo se llama al instante,
/// y si el hub cae el plugin restaura el icono con la misma factory.
///
/// La factory no crea el icono hasta que la UI principal exista (#281): en el
/// primer arranque el selector de idioma sigue abierto y el icono se solaparía
/// con él, igual que en `main`.
#[cfg(windows)]
fn nexo_plugin() -> tauri::plugin::TauriPlugin<tauri::Wry> {
    use tauri_plugin_nexo::{AppInfo, Options};

    let app_info = AppInfo {
        id: "quorb".into(),
        name: "Quorb".into(),
        version: env!("CARGO_PKG_VERSION").into(),
    };
    // El menú se registra con los labels por defecto; `setup` lo reemplaza con
    // el idioma real de la config.
    let base = Options::new(app_info.clone(), nexo_tray_factory)
        .show(show_widget)
        .quit(
            |app, _reason, reply| nexo_decide_quit(app, reply),
            |app| app.exit(0),
        );
    // Si el menú no cabe en los límites del protocolo se registra el motivo y se
    // sigue sin menú del hub, en vez de tumbar el arranque: el resto de
    // capacidades (show, quit) no dependen del menú.
    let options = match base.menu(nexo_menu_items(i18n::Locale::Es), |app, id| {
        dispatch_tray_action(app, id)
    }) {
        Ok(options) => options,
        Err(error) => {
            eprintln!("El menú del hub de Nexo excede los límites del protocolo; se sigue sin él: {error}");
            Options::new(app_info, nexo_tray_factory)
                .show(show_widget)
                .quit(
                    |app, _reason, reply| nexo_decide_quit(app, reply),
                    |app| app.exit(0),
                )
        }
    };
    tauri_plugin_nexo::configured(options)
}

// ───────────────────────── arranque ─────────────────────────

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    if let Some(code) = uninstall::dispatch(&std::env::args().skip(1).collect::<Vec<_>>()) {
        std::process::exit(code);
    }
    let builder = tauri::Builder::default()
        // Debe ir el primero: si ya está abierta, muestra el selector de idioma
        // (si está abierto) o el widget existente.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            let target = second_instance_target(app.get_webview_window(LOCALE_PICKER).is_some());
            if let Some(w) = app.get_webview_window(target) {
                let _ = w.show();
                let _ = w.set_focus();
            }
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init());
    // Bandeja unificada de Nexo: solo Windows (#281). El plugin arranca su
    // cliente en el setup y crea la bandeja nativa de forma lazy según el hub.
    #[cfg(windows)]
    let builder = builder.plugin(nexo_plugin());
    // Peticiones de «Salir» del hub a la espera de que Ajustes responda (#281).
    #[cfg(windows)]
    let builder = builder.manage(NexoQuitState::default());
    #[cfg(not(target_os = "macos"))]
    let builder = builder.plugin(tauri_plugin_updater::Builder::new().build());
    let builder = builder
        .plugin(tauri_plugin_process::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    let action = app.try_state::<Shortcuts>().and_then(|s| {
                        let map = s.map.lock().unwrap();
                        let found = map.iter().find(|(sc, _)| sc == shortcut).map(|(_, a)| *a);
                        found
                    });
                    if let Some(a) = action {
                        on_shortcut(app, a);
                    }
                })
                .build(),
        )
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .setup(|app| {
            #[cfg(target_os = "windows")]
            windows_backdrop::initialize_ui_thread();
            let config_dir = app.path().app_config_dir()?;
            let data_dir = app.path().app_data_dir()?;
            migrate_legacy_dir(&config_dir, "config.json");
            migrate_legacy_dir(&data_dir, "history.json");
            let config_path = config_dir.join("config.json");
            // On Windows, a fresh install may carry the NSIS language choice (#233).
            let (cfg, config_origin) = installer_locale::startup_config(
                std::env::consts::OS,
                &config_dir,
                env!("CARGO_PKG_VERSION"),
            );
            let http = reqwest::Client::builder()
                .timeout(Duration::from_secs(20))
                .user_agent(concat!("quorb/", env!("CARGO_PKG_VERSION")))
                .build()?;

            let history = history::History::load(data_dir.join("history.json"));
            app.manage(Shortcuts::default());
            app.manage(codex_setup::CodexSetupState::default());
            app.manage(AppState {
                config: Mutex::new(cfg),
                config_path,
                http,
                history,
                email_status: Mutex::new(email::EmailStatus::Idle),
                login_in_flight: Mutex::new(std::collections::HashSet::new()),
                wsl_homes: wsl::WslHomeCache::default(),
            });
            // El menú del hub de Nexo se registró con los labels por defecto;
            // aquí se reemplaza con el idioma real de la config (#281).
            #[cfg(windows)]
            nexo_sync_menu(app.handle());
            // Con el selector pendiente, la UI principal espera a la elección (S3, D6).
            let picker = locale_picker_needed(
                &app.state::<AppState>().config.lock().unwrap(),
                config_origin,
            );
            if picker {
                open_locale_picker(app.handle())?;
            } else {
                start_main_ui(app.handle())?;
            }
            Ok(())
        })
        .on_window_event(|window, event| {
            #[cfg(target_os = "windows")]
            windows_backdrop::on_window_event(window, event);
            // El foco de nuestras propias ventanas (#170): el panel anclado se
            // suelta cuando el foco sale de las dos (la tira y el detalle).
            // Es un evento de ventana nativo, no del DOM: llega igual en X11,
            // Wayland, Windows y macOS.
            if let WindowEvent::Focused(focused) = event {
                if window.label() == WIDGET || window.label() == DETAIL {
                    let _ =
                        window.emit_to(WIDGET, FOCUS_EVENT, (window.label().to_string(), focused));
                }
            }
            // La ventana se movió (#314): sólo en Linux, donde están el compositor y el read-back.
            if let WindowEvent::Moved(position) = event {
                // La posición del evento no se usa: la regla la lee del read-back.
                let _ = position;
                #[cfg(target_os = "linux")]
                {
                    // La regla es de la tira y de su panel de detalle (#314): las
                    // demás no se vigilan. El movimiento se atiende **también
                    // durante el arrastre**: la ventana se registra en la
                    // vigilancia (para que el desarme la encuentre), pero no se
                    // corrige nada.
                    if widget_placement::rule_applies_to(window.label()) {
                        if let Some(moved) = window.app_handle().get_webview_window(window.label())
                        {
                            widget_placement::on_window_moved(&moved);
                        }
                    }
                }
            }
            // La escala está en la firma y GDK no avisa de ella: se revisa en el momento.
            if let WindowEvent::ScaleFactorChanged { .. } = event {
                let app = window.app_handle().clone();
                tauri::async_runtime::spawn_blocking(move || monitor_watch::recheck(&app));
            }
            // La ventana se destruyó (#314, S18): su vigilancia se borra — no
            // hay ventana a la que devolver a su pantalla.
            if let WindowEvent::Destroyed = event {
                if widget_placement::rule_applies_to(window.label()) {
                    widget_placement::forget_window(window.label());
                }
            }
            // Cerrar el widget lo oculta; la app sigue en la bandeja.
            if window.label() == WIDGET {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                    hide_detail(window.app_handle());
                    let _ = window.app_handle().emit_to(WIDGET, "widget-hidden", ());
                }
            } else if window.label() == LOCALE_PICKER {
                // Cerrar sin elegir termina el proceso; no se escribe configuración (D6).
                if let WindowEvent::CloseRequested { .. } = event {
                    window.app_handle().exit(0);
                }
            } else if window.label() == DETAIL {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    hide_detail(window.app_handle());
                    let _ = window.app_handle().emit_to(WIDGET, "detail-dismiss", ());
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            updater_mode,
            get_config,
            save_config,
            choose_locale,
            patch_config,
            set_dock_placement,
            secret_status,
            set_secret,
            email_status,
            send_email_alert,
            fetch_usage,
            open_login,
            codex_setup_status,
            install_codex,
            session_stamp,
            account_session,
            cli_status,
            check_provider,
            open_settings,
            nexo_quit_answer,
            show_detail,
            set_detail_bounds,
            set_widget_bounds,
            cancel_widget_placement,
            set_drag_active,
            drag_session_seq,
            set_surface_clip,
            set_tray_tooltip,
            get_history,
            nan_probe,
            nan_login_request,
            nan_login_complete,
            nine_router_login,
            nine_router_logout,
            play_effect,
            overlay_done,
            shortcut_errors,
            shortcut_warnings,
            wm_compat::get_wm_info,
        ]);
    #[cfg(target_os = "windows")]
    {
        let app = builder
            .build(tauri::generate_context!())
            .expect("error al arrancar Quorb");
        let exit_code = app.run_return(|_, event| {
            if matches!(event, tauri::RunEvent::Exit) {
                windows_backdrop::begin_shutdown();
            }
        });
        // Tauri has returned its UI thread to us. Finish an owned queue shutdown
        // with a bounded native message pump, then release our WinRT apartment.
        windows_backdrop::finish_shutdown();
        if exit_code != 0 {
            std::process::exit(exit_code);
        }
    }
    #[cfg(not(target_os = "windows"))]
    builder
        .run(tauri::generate_context!())
        .expect("error al arrancar Quorb");
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::config::Account;

    #[test]
    fn widget_window_is_created_by_start_main_ui_not_by_tauri() {
        // S4 (#235): Tauri no crea la tira al arrancar; la crea `start_main_ui`,
        // para que el selector de primer arranque pueda ir antes.
        let conf: serde_json::Value =
            serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        let widget = conf["app"]["windows"]
            .as_array()
            .unwrap()
            .iter()
            .find(|w| w["label"] == WIDGET)
            .expect("ventana widget declarada");
        assert_eq!(widget["create"], serde_json::json!(false));
    }

    struct LocaleStartupFixture {
        root: std::path::PathBuf,
    }

    impl LocaleStartupFixture {
        fn new(tag: &str) -> Self {
            let nonce = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos();
            let root = std::env::temp_dir().join(format!(
                "quorb-f1-locale-startup-{tag}-{}-{nonce}",
                std::process::id()
            ));
            std::fs::create_dir(&root).unwrap();
            Self { root }
        }

        fn file(&self, name: &str) -> std::path::PathBuf {
            self.root.join(name)
        }
    }

    impl Drop for LocaleStartupFixture {
        fn drop(&mut self) {
            let _ = std::fs::remove_dir_all(&self.root);
        }
    }

    #[test]
    fn settings_zoom_min_size_keeps_the_designed_floor() {
        let expected = LogicalSize::new(480.0, 520.0);
        assert_eq!(settings_min_inner_size(1.0, None), expected);
        assert_eq!(settings_min_inner_size(0.85, None), expected);
    }

    #[test]
    fn settings_zoom_min_size_scales_to_150_percent() {
        let expected = LogicalSize::new(720.0, 780.0);
        let large_work_area = LogicalSize::new(1920.0, 1040.0);
        assert_eq!(settings_min_inner_size(1.5, None), expected);
        assert_eq!(
            settings_min_inner_size(1.5, Some(large_work_area)),
            expected
        );
    }

    #[test]
    fn settings_zoom_min_size_caps_each_axis_at_the_work_area() {
        for (area, expected) in [
            ((640.0, 900.0), (640.0, 780.0)),
            ((800.0, 700.0), (720.0, 700.0)),
            ((640.0, 700.0), (640.0, 700.0)),
            ((420.0, 500.0), (420.0, 500.0)),
        ] {
            assert_eq!(
                settings_min_inner_size(1.5, Some(LogicalSize::new(area.0, area.1))),
                LogicalSize::new(expected.0, expected.1)
            );
        }
    }

    #[test]
    fn settings_zoom_growth_fits_the_outer_window_inside_the_work_area() {
        let area = PhysicalRect {
            position: PhysicalPosition::new(-1000, 40),
            size: PhysicalSize::new(1000, 860),
        };
        let outer = PhysicalSize::new(736, 818);
        let inside = PhysicalPosition::new(-900, 60);
        assert_eq!(settings_position_in_work_area(inside, &area, outer), inside);
        assert_eq!(
            settings_position_in_work_area(PhysicalPosition::new(-500, 300), &area, outer),
            PhysicalPosition::new(-736, 82)
        );
    }

    #[test]
    fn settings_zoom_legacy_and_missing_config_use_the_default_without_writes() {
        let fixture = LocaleStartupFixture::new("settings-zoom-legacy");
        let path = fixture.file("config.json");
        let (fresh, origin) = config::load(&path);
        assert_eq!(origin, ConfigOrigin::Missing);
        assert_eq!(fresh.settings_zoom_factor(), 1.0);
        assert!(serde_json::to_value(fresh).unwrap()["settingsZoom"].is_null());
        assert!(!path.exists());

        let raw = r#"{"locale":"en","dockEdge":"left","refreshMinutes":17}"#;
        std::fs::write(&path, raw).unwrap();
        let (legacy, origin) = config::load(&path);
        assert_eq!(origin, ConfigOrigin::Existing);
        assert_eq!(legacy.settings_zoom_factor(), 1.0);
        let legacy = serde_json::to_value(legacy).unwrap();
        assert!(legacy["settingsZoom"].is_null());
        assert_eq!(legacy["dockEdge"], "left");
        assert_eq!(legacy["locale"], "en");
        assert_eq!(legacy["refreshMinutes"], 17);
        assert_eq!(std::fs::read_to_string(&path).unwrap(), raw);
    }

    #[test]
    fn settings_zoom_file_normalizes_the_range_and_discards_invalid_values() {
        let fixture = LocaleStartupFixture::new("settings-zoom-values");
        let path = fixture.file("config.json");
        for (raw, expected) in [
            ("-2", Some(1.0)),
            ("0.85", Some(1.0)),
            ("1", Some(1.0)),
            ("1.1", Some(1.1)),
            ("1.2", Some(1.2)),
            ("1.3", Some(1.3)),
            ("1.4", Some(1.4)),
            ("1.5", Some(1.5)),
            ("4", Some(1.5)),
            ("1.24", Some(1.2)),
            ("1.26", Some(1.3)),
            (r#""1.4""#, None),
            (r#""NaN""#, None),
            ("null", None),
            ("false", None),
            ("[1.4]", None),
            (r#"{"value":1.4}"#, None),
        ] {
            let input =
                format!(r#"{{"settingsZoom":{raw},"refreshMinutes":17,"dockEdge":"left"}}"#);
            std::fs::write(&path, &input).unwrap();
            let (cfg, origin) = config::load(&path);
            assert_eq!(origin, ConfigOrigin::Existing);
            let cfg = serde_json::to_value(cfg).unwrap();
            assert_eq!(cfg["settingsZoom"].as_f64(), expected, "{raw}");
            assert_eq!(cfg["refreshMinutes"], 17, "{raw}");
            assert_eq!(cfg["dockEdge"], "left", "{raw}");
            assert_eq!(std::fs::read_to_string(&path).unwrap(), input);
        }
    }

    #[test]
    fn settings_zoom_file_with_unrepresentable_number_loads_unreadable_config_defaults() {
        let fixture = LocaleStartupFixture::new("settings-zoom-unreadable");
        let path = fixture.file("config.json");
        let raw = r#"{"locale":"en","localeSelected":false,"dockEdge":"left","refreshMinutes":17,"settingsZoom":1e999}"#;
        std::fs::write(&path, raw).unwrap();
        let error = serde_json::from_str::<AppConfig>(raw).unwrap_err();
        assert!(error.to_string().contains("number out of range"), "{error}");

        let (cfg, origin) = config::load(&path);
        let defaults = AppConfig {
            locale_selected: true,
            ..AppConfig::default()
        }
        .sanitized();
        assert_eq!(origin, ConfigOrigin::Existing);
        assert_eq!(cfg, defaults); // Sibling fields do not survive whole-file fallback.
        assert_eq!(cfg.settings_zoom_factor(), 1.0);
        assert_eq!(std::fs::read_to_string(&path).unwrap(), raw);
    }

    fn settings_zoom_state(fixture: &LocaleStartupFixture, text: &str) -> AppState {
        let config_path = fixture.file("config.json");
        std::fs::write(&config_path, text).unwrap();
        AppState {
            config: Mutex::new(config::load(&config_path).0),
            config_path,
            http: reqwest::Client::new(),
            history: history::History::load(fixture.file("history.json")),
            email_status: Mutex::new(email::EmailStatus::Idle),
            wsl_homes: wsl::WslHomeCache::default(),
            login_in_flight: Mutex::new(std::collections::HashSet::new()),
        }
    }

    fn settings_zoom_patch_json(state: &AppState, raw: &str) -> Result<AppConfig, String> {
        // El comando decodifica el patch antes de entrar en la transacción real.
        let patch = serde_json::from_str::<config::WidgetPatch>(raw).map_err(|e| e.to_string())?;
        update_config(state, |current| current.apply_widget_patch(patch)).map(|(_, next)| next)
    }

    #[test]
    fn settings_zoom_patch_persists_only_the_canonical_factor_and_reloads_it() {
        let fixture = LocaleStartupFixture::new("settings-zoom-persist");
        let state = settings_zoom_state(
            &fixture,
            r#"{"dockEdge":"left","dockOffset":0.3,"dockMonitor":"test-display","refreshMinutes":17}"#,
        );
        let mut expected = serde_json::to_value(config::load(&state.config_path).0).unwrap();
        for (raw, factor) in [("1.4", 1.4), ("4", 1.5), ("0.85", 1.0)] {
            let saved =
                settings_zoom_patch_json(&state, &format!(r#"{{"settingsZoom":{raw}}}"#)).unwrap();
            expected["settingsZoom"] = serde_json::json!(factor);
            assert_eq!(serde_json::to_value(&saved).unwrap(), expected);
            assert_eq!(
                config::load(&state.config_path),
                (saved, ConfigOrigin::Existing)
            );
        }
    }

    #[test]
    fn settings_zoom_rejected_patch_leaves_even_valid_sibling_fields_untouched() {
        let fixture = LocaleStartupFixture::new("settings-zoom-reject");
        let original = r#"{"settingsZoom":1.4,"showResets":true,"dockEdge":"left"}"#;
        let state = settings_zoom_state(&fixture, original);
        let before = config::load(&state.config_path);
        for (raw, expected_error) in [
            (r#""1.3""#, "expected f64"),
            ("true", "expected f64"),
            ("null", "expected f64"),
            ("[]", "expected f64"),
            ("{}", "expected f64"),
            ("1e999", "number out of range"),
        ] {
            let input = format!(r#"{{"settingsZoom":{raw},"showResets":false}}"#);
            let error = settings_zoom_patch_json(&state, &input).unwrap_err();
            assert!(error.contains(expected_error), "{raw}: {error}");
            assert_eq!(config::load(&state.config_path), before);
            assert_eq!(
                std::fs::read_to_string(&state.config_path).unwrap(),
                original
            );
        }
    }

    #[test]
    fn settings_zoom_does_not_change_widget_patches_or_get_overwritten_by_a_full_save() {
        let fixture = LocaleStartupFixture::new("settings-zoom-preserve");
        let state = settings_zoom_state(
            &fixture,
            r#"{"settingsZoom":1.4,"dockEdge":"left","dockOffset":0.3,"dockMonitor":"test-display"}"#,
        );
        let patched = settings_zoom_patch_json(&state, r#"{"showResets":false}"#).unwrap();
        assert!(!patched.show_resets);
        assert_eq!(serde_json::to_value(patched).unwrap()["settingsZoom"], 1.4);

        let stale = serde_json::from_str(r#"{"refreshMinutes":17,"showResets":false}"#).unwrap();
        let (_, saved) = update_config(&state, |cfg| cfg.apply_saved_config(stale)).unwrap();
        assert_eq!(saved.refresh_minutes, 17);
        assert!(!saved.show_resets);
        assert_eq!(saved.dock_edge, "left");
        assert_eq!(saved.dock_offset, 0.3);
        assert_eq!(saved.dock_monitor.as_deref(), Some("test-display"));
        assert_eq!(serde_json::to_value(&saved).unwrap()["settingsZoom"], 1.4);
        assert_eq!(config::load(&state.config_path).0, saved);
    }

    #[test]
    fn locale_picker_is_required_on_fresh_macos() {
        assert!(
            locale_picker_needed_on("macos", &AppConfig::default(), ConfigOrigin::Missing),
            "fresh macOS must show the locale picker before the main UI"
        );
    }

    #[test]
    fn locale_picker_platform_policy_preserves_existing_choices() {
        let fixture = LocaleStartupFixture::new("platform-policy");
        let missing = fixture.file("missing.json");
        let (fresh, fresh_origin) = config::load(&missing);
        assert!(!missing.exists(), "loading must not create a config");

        let chosen_path = fixture.file("chosen.json");
        let mut chosen = fresh.clone();
        chosen.choose_locale("en").unwrap();
        config::save(&chosen_path, &chosen.sanitized()).unwrap();
        let (chosen, chosen_origin) = config::load(&chosen_path);

        for (os, needs_picker) in [("macos", true), ("linux", true), ("freebsd", false)] {
            assert_eq!(
                locale_picker_needed_on(os, &fresh, fresh_origin),
                needs_picker,
                "{os}"
            );
        }
        for os in ["macos", "linux", "windows", "freebsd"] {
            assert!(!locale_picker_needed_on(os, &chosen, chosen_origin), "{os}");
        }
        assert!(
            !missing.exists(),
            "the startup gate must not persist a choice"
        );
    }

    #[test]
    fn locale_picker_windows_existing_configs_keep_their_startup_policy() {
        let fixture = LocaleStartupFixture::new("windows-existing");
        let unselected = serde_json::to_string(&AppConfig::default()).unwrap();
        for (name, raw) in [
            (
                "selected.json",
                r#"{"locale":"en","localeSelected":true,"refreshMinutes":12}"#,
            ),
            ("unselected.json", unselected.as_str()),
            ("legacy.json", r#"{"locale":"en","refreshMinutes":12}"#),
            ("corrupt.json", "{ not json"),
        ] {
            let path = fixture.file(name);
            std::fs::write(&path, raw).unwrap();
            let (cfg, origin) = config::load(&path);
            assert_eq!(origin, ConfigOrigin::Existing, "{name}");
            assert!(
                !locale_picker_needed_on("windows", &cfg, origin),
                "existing Windows configuration must retain its startup policy: {name}"
            );
            assert_eq!(std::fs::read_to_string(&path).unwrap(), raw, "{name}");
            if name == "unselected.json" {
                assert!(!cfg.locale_selected);
                for os in ["linux", "macos"] {
                    assert!(locale_picker_needed_on(os, &cfg, origin), "{os}");
                }
            }
        }

        let unreadable = fixture.file("read-error.json");
        std::fs::create_dir(&unreadable).unwrap();
        let (cfg, origin) = config::load(&unreadable);
        assert_eq!(origin, ConfigOrigin::Existing);
        assert!(cfg.locale_selected);
        assert!(!locale_picker_needed_on("windows", &cfg, origin));
        assert!(unreadable.is_dir());
        assert_eq!(std::fs::read_dir(&unreadable).unwrap().count(), 0);
    }

    #[test]
    fn locale_picker_is_required_on_windows_after_missing_config_load() {
        let fixture = LocaleStartupFixture::new("windows-missing");
        let path = fixture.file("config.json");
        let (fresh, origin) = config::load(&path);
        assert_eq!(origin, ConfigOrigin::Missing);
        assert!(!fresh.locale_selected);
        let needs_picker = locale_picker_needed_on("windows", &fresh, origin);
        assert!(!path.exists(), "the decision must not create config.json");
        assert!(
            needs_picker,
            "fresh Windows without an installer choice must show the shared locale picker"
        );
    }

    #[test]
    fn locale_picker_production_gate_matches_compiled_target() {
        // Se ejercita el mismo gate que setup, no solo la tabla de plataformas.
        assert_eq!(
            locale_picker_needed(&AppConfig::default(), ConfigOrigin::Missing),
            cfg!(any(
                target_os = "linux",
                target_os = "macos",
                target_os = "windows"
            ))
        );
        let chosen = AppConfig {
            locale_selected: true,
            ..AppConfig::default()
        };
        assert!(!locale_picker_needed(&chosen, ConfigOrigin::Missing));
    }

    /// #227: la regla de KWin documentada en docs/build-linux.md §6.2 solo debe
    /// alcanzar a la tira, el detalle y el overlay; ni a Ajustes ni al selector.
    #[cfg(target_os = "linux")]
    #[test]
    fn documented_kwin_rule_matches_only_strip_detail_and_overlay() {
        // Solo el bloque `ini` de §6.2: un `title=` en otra sección no es la regla.
        let doc = include_str!("../../docs/build-linux.md");
        let section = doc.split_once("### 6.2 ").expect("sección 6.2").1;
        let block = section
            .split_once("```ini\n")
            .and_then(|(_, rest)| rest.split_once("```"))
            .expect("bloque ini de la regla en §6.2")
            .0;
        let mut rules = block.lines().filter_map(|l| l.strip_prefix("title="));
        let pattern = rules.next().expect("regla de KWin documentada (title=)");
        assert!(rules.next().is_none(), "una sola línea title= en la regla");
        let rule = regex::Regex::new(pattern).expect("expresión válida");

        let conf: serde_json::Value =
            serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        let strip = conf["app"]["windows"]
            .as_array()
            .unwrap()
            .iter()
            .find(|w| w["label"] == WIDGET)
            .and_then(|w| w["title"].as_str())
            .expect("título de la tira");
        let channel = channel::STABLE.name;
        assert!(rule.is_match(strip), "tira: {strip}");
        for locale in [i18n::Locale::Es, i18n::Locale::En] {
            for title in [
                i18n::detail_title(locale, channel),
                i18n::overlay_title(locale, channel),
            ] {
                assert!(rule.is_match(&title), "debe coincidir: {title}");
            }
            let settings = i18n::settings_title(locale, channel);
            assert!(!rule.is_match(&settings), "no debe coincidir: {settings}");
        }
        let picker = locale_picker_title(channel);
        assert!(!rule.is_match(&picker), "no debe coincidir: {picker}");
    }

    #[test]
    fn second_instance_focuses_open_picker_before_the_widget() {
        // S14: con el selector abierto, relanzar Quorb le da el foco a él.
        assert_eq!(second_instance_target(true), LOCALE_PICKER);
        assert_eq!(second_instance_target(false), WIDGET);
    }

    #[test]
    fn locale_relabel_is_planned_only_when_the_locale_changes() {
        assert!(locale_relabel("es", "es", "Quorb").is_none());
        assert!(locale_relabel("en", "en", "Quorb").is_none());
        let plan = locale_relabel("es", "en", "Quorb").expect("es -> en relabels");
        assert_eq!(
            plan.tray,
            ["Show / hide widget", "Refresh now", "Settings…", "Quit"]
        );
        assert_eq!(
            plan.titles
                .iter()
                .map(|(label, _)| *label)
                .collect::<Vec<_>>(),
            vec![SETTINGS, DETAIL, OVERLAY]
        );
        assert_eq!(
            plan.titles[0].1,
            i18n::settings_title(i18n::Locale::En, "Quorb")
        );
        let back = locale_relabel("en", "es", "Quorb").expect("en -> es relabels");
        assert_eq!(
            back.tray,
            [
                "Mostrar / ocultar widget",
                "Actualizar ahora",
                "Ajustes…",
                "Salir"
            ]
        );
        assert_eq!(
            back.titles[0].1,
            i18n::settings_title(i18n::Locale::Es, "Quorb")
        );
    }

    #[test]
    fn locale_relabel_applies_the_tray_once_and_every_window_title() {
        let plan = locale_relabel("es", "en", "Quorb Beta").unwrap();
        let mut trays = Vec::new();
        let mut titles = Vec::new();
        run_locale_relabel(
            &plan,
            |labels| trays.push(labels),
            |label, title| titles.push((label.to_string(), title.to_string())),
        );
        assert_eq!(trays, vec![plan.tray]);
        assert_eq!(
            titles,
            plan.titles
                .iter()
                .map(|(l, t)| (l.to_string(), t.clone()))
                .collect::<Vec<_>>()
        );
        assert!(
            titles.iter().all(|(_, t)| t.contains("Quorb Beta")),
            "titles keep the channel name: {titles:?}"
        );
    }

    #[test]
    fn updater_policy_matches_compiled_target() {
        #[cfg(target_os = "macos")]
        assert_eq!(updater_mode(), "manual");
        #[cfg(not(target_os = "macos"))]
        assert_eq!(updater_mode(), "native");
    }

    /// P1 (4º feedback): guardar una Base URL de 9Router distinta invalida los
    /// secretos del destino anterior. Sin esto, el siguiente fetch enviaría la
    /// cookie de A a B (o al revés), rompiendo la conexión anterior y exponiendo
    /// credenciales a otro destino. Escenario: conectado a A → cambiar a B →
    /// «Guardar» → los secretos de A no deben sobrevivir al guardado.
    #[test]
    fn saving_a_new_nine_router_base_url_invalidates_old_secrets() {
        // Mismo destino (con o sin barra final/espacios): los secretos siguen valiendo.
        assert!(!nine_router_destination_changed(
            "http://localhost:20128",
            "http://localhost:20128"
        ));
        assert!(!nine_router_destination_changed(
            "http://localhost:20128/",
            "http://localhost:20128"
        ));
        assert!(!nine_router_destination_changed(
            "  http://localhost:20128  ",
            "http://localhost:20128/"
        ));
        // Otro destino: hay que invalidar (se borran contraseña y cookie).
        assert!(nine_router_destination_changed(
            "http://localhost:20128",
            "http://localhost:3000"
        ));
        assert!(nine_router_destination_changed(
            "http://localhost:20128",
            "http://otro-host:20128"
        ));
        assert!(nine_router_destination_changed(
            "http://localhost:20128",
            "https://localhost:20128"
        ));
    }

    /// P1 (5º feedback): si el almacén rechaza el borrado, no se puede publicar B.
    #[test]
    fn destination_change_refuses_publish_when_forget_fails() {
        let err = invalidate_nine_router_before_destination_publish(
            "http://localhost:20128",
            "http://localhost:3000",
            || Err("store locked".into()),
        )
        .expect_err("forget fallido debe abortar el guardado de B");
        assert!(err.contains("store locked"));
    }

    /// P1 (5º feedback): el borrado ocurre (y debe completarse) antes de que el
    /// caller publique el destino nuevo — orden fail-safe frente a refrescos.
    #[test]
    fn destination_change_forgets_before_caller_may_publish() {
        let mut forgot = false;
        let mut published = false;
        let changed = invalidate_nine_router_before_destination_publish(
            "http://a:20128",
            "http://b:20128",
            || {
                assert!(!published, "no publicar B antes de invalidar");
                forgot = true;
                Ok(())
            },
        )
        .expect("forget ok");
        assert!(changed);
        assert!(forgot);
        // Solo tras Ok el caller puede persistir/publicar B.
        published = true;
        assert!(published && forgot);
    }

    #[test]
    fn same_destination_skips_forget() {
        let mut forgot = false;
        let changed = invalidate_nine_router_before_destination_publish(
            "http://localhost:20128/",
            "http://localhost:20128",
            || {
                forgot = true;
                Ok(())
            },
        )
        .unwrap();
        assert!(!changed);
        assert!(!forgot);
    }

    /// P2 (review consolidado): el setter genérico no debe tocar secretos de 9Router.
    #[test]
    fn generic_secret_setter_rejects_nine_router_keys() {
        assert!(providers::nine_router_creds::is_managed_key(
            secrets::NINE_ROUTER_PASSWORD
        ));
        assert!(providers::nine_router_creds::is_managed_key(
            secrets::NINE_ROUTER_SESSION
        ));
        assert!(providers::nine_router_creds::is_managed_key(
            secrets::NINE_ROUTER_BOUND_URL
        ));
        assert!(!providers::nine_router_creds::is_managed_key(
            secrets::NAN_API_KEY
        ));
    }

    /// Carpeta temporal propia de cada prueba: sin dependencias nuevas y sin
    /// tocar ninguna ruta real del usuario.
    fn temp_home(tag: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!(
            "quorb-account-session-{}-{tag}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn account_with_dir(provider: &str, dir: &std::path::Path) -> Account {
        Account {
            id: format!("{provider}:w1"),
            provider: provider.into(),
            config_dir: Some(dir.to_string_lossy().into_owned()),
            ..Default::default()
        }
    }

    #[test]
    fn account_session_ignores_unknown_accounts() {
        let home = temp_home("unknown");
        assert!(!account_session_file_found(
            &AppConfig::default(),
            "claude:w1",
            &home
        ));
        let cfg = AppConfig {
            accounts: vec![account_with_dir("claude", &home)],
            ..Default::default()
        };
        assert!(!account_session_file_found(&cfg, "claude:otra", &home));
    }

    #[test]
    fn account_session_is_file_presence_not_validity() {
        let home = temp_home("presence");
        let dir = home.join("claude-w1");
        std::fs::create_dir_all(&dir).unwrap();
        let cfg = AppConfig {
            accounts: vec![account_with_dir("claude", &dir)],
            ..Default::default()
        };
        let file = dir.join(".credentials.json");

        // Sin fichero: no hay nada.
        assert!(!account_session_file_found(&cfg, "claude:w1", &home));
        // Un directorio con ese nombre tampoco es una sesión.
        std::fs::create_dir(&file).unwrap();
        assert!(!account_session_file_found(&cfg, "claude:w1", &home));
        std::fs::remove_dir(&file).unwrap();
        // Fichero vacío: presencia, no validez de la sesión.
        std::fs::write(&file, b"").unwrap();
        assert!(account_session_file_found(&cfg, "claude:w1", &home));
    }

    #[test]
    fn account_session_without_cli_credentials_is_always_false() {
        let home = temp_home("nocreds");
        let dir = home.join("openrouter-w1");
        std::fs::create_dir_all(&dir).unwrap();
        let cfg = AppConfig {
            accounts: vec![account_with_dir("openrouter", &dir)],
            ..Default::default()
        };
        // OpenRouter no usa sesión de CLI: ni con ficheros en la carpeta hay presencia.
        std::fs::write(dir.join("auth.json"), b"{}").unwrap();
        assert!(!account_session_file_found(&cfg, "openrouter:w1", &home));
    }

    /// Revisiones PR #248/#253: el SONDEO no despierta una distro detenida. Con la
    /// distro Stopped, `session_resolver` devuelve error ANTES de `resolve_home`
    /// (que es quien lanzaría procesos del guest): la única llamada al
    /// adaptador es la enumeración (F4), que no despierta.
    #[test]
    fn session_resolver_does_not_wake_a_stopped_distro() {
        use crate::wsl::{distro, DistroState, MockWslAdapter, WslAdapter};
        let mock = std::sync::Arc::new(MockWslAdapter::new());
        mock.set_distributions(vec![distro("Ubuntu-22.04", DistroState::Stopped)]);
        let mut cfg = AppConfig::default();
        cfg.session_env = crate::config::SessionEnvConfig::Wsl;
        cfg.wsl_distro = "Ubuntu-22.04".into();
        let homes = wsl::WslHomeCache::default();
        let adapter: std::sync::Arc<dyn WslAdapter> = mock.clone();
        let rt = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();
        // `SessionResolver` no implementa `Debug`: `expect_err` no aplica.
        let err = match rt.block_on(session_resolver(&cfg, adapter.clone(), &homes)) {
            Err(e) => e,
            Ok(_) => panic!("distro detenida: el entorno no debe estar accesible"),
        };
        assert!(err.contains("no está en marcha"), "{err}");
        let calls = mock.calls();
        assert!(
            calls
                .iter()
                .all(|c| matches!(c, crate::wsl::WslCall::ListDistributions)),
            "sin procesos del guest: {calls:?}"
        );
    }

    /// Con la distro Running, el resolvedor se construye y su home se cachea
    /// (revisiones PR #248/#253: la transición detenida → en marcha vuelve a leer).
    #[test]
    fn session_resolver_resolves_when_the_distro_is_running() {
        use crate::wsl::{distro, DistroState, MockWslAdapter, WslAdapter};
        let mock = std::sync::Arc::new(MockWslAdapter::new());
        mock.set_distributions(vec![distro("Ubuntu-22.04", DistroState::Running)]);
        mock.set_home("Ubuntu-22.04", std::path::PathBuf::from("/home/user"));
        let mut cfg = AppConfig::default();
        cfg.session_env = crate::config::SessionEnvConfig::Wsl;
        cfg.wsl_distro = "Ubuntu-22.04".into();
        let homes = wsl::WslHomeCache::default();
        let adapter: std::sync::Arc<dyn WslAdapter> = mock.clone();
        let rt = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();
        let resolver = rt
            .block_on(session_resolver(&cfg, adapter.clone(), &homes))
            .expect("distro en marcha: resolvedor disponible");
        assert!(resolver.is_some());
        assert_eq!(resolver.unwrap().home(), std::path::Path::new("/home/user"));
        // El home queda cacheado: una segunda resolución no relanza
        // `resolve_home` (sí vuelve a comprobar la distro con el guard, que no
        // despierta; por eso se cuenta `ResolveHome`, no el total de llamadas).
        let resolve_homes = |calls: &[crate::wsl::WslCall]| {
            calls
                .iter()
                .filter(|c| matches!(c, crate::wsl::WslCall::ResolveHome(_)))
                .count()
        };
        let before = mock.calls();
        assert_eq!(resolve_homes(&before), 1, "la primera resolución lo pidió");
        rt.block_on(session_resolver(&cfg, adapter, &homes))
            .expect("cacheado");
        assert_eq!(
            resolve_homes(&mock.calls()),
            resolve_homes(&before),
            "home resuelto una sola vez"
        );
    }

    /// Una distro detenida sigue siendo inaccesible con el home cacheado;
    /// al volver a arrancar, se reutiliza el mismo home sin despertar el guest.
    #[test]
    fn session_resolver_rechecks_distro_state_without_waking_it() {
        use crate::wsl::{distro, DistroState, MockWslAdapter, WslAdapter, WslCall};
        let mock = std::sync::Arc::new(MockWslAdapter::new());
        mock.set_distributions(vec![distro("Ubuntu-22.04", DistroState::Running)]);
        let expected_home = std::path::Path::new("/home/user");
        mock.set_home("Ubuntu-22.04", expected_home.to_path_buf());
        let mut cfg = AppConfig::default();
        cfg.session_env = crate::config::SessionEnvConfig::Wsl;
        cfg.wsl_distro = "Ubuntu-22.04".into();
        let homes = wsl::WslHomeCache::default();
        let adapter: std::sync::Arc<dyn WslAdapter> = mock.clone();
        let rt = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .unwrap();

        let resolver = rt
            .block_on(session_resolver(&cfg, adapter.clone(), &homes))
            .expect("distro en marcha: resolvedor disponible")
            .expect("modo WSL: resolvedor presente");
        assert_eq!(resolver.home(), expected_home);
        let before_stopped = mock.calls();
        assert_eq!(
            before_stopped,
            vec![
                WslCall::ListDistributions,
                WslCall::ResolveHome("Ubuntu-22.04".into()),
            ]
        );

        mock.set_distributions(vec![distro("Ubuntu-22.04", DistroState::Stopped)]);
        let err = rt
            .block_on(session_resolver(&cfg, adapter.clone(), &homes))
            .err()
            .expect("distro detenida: el entorno no debe estar accesible");
        assert_eq!(
            err,
            "La distro «Ubuntu-22.04» no está en marcha: arráncala (o haz login) para leer sus sesiones"
        );
        let after_stopped = mock.calls();
        assert_eq!(
            &after_stopped[..before_stopped.len()],
            before_stopped.as_slice()
        );
        assert_eq!(
            &after_stopped[before_stopped.len()..],
            &[WslCall::ListDistributions],
            "sondear una distro detenida no debe ejecutar operaciones del guest"
        );

        mock.set_distributions(vec![distro("Ubuntu-22.04", DistroState::Running)]);
        let resolver = rt
            .block_on(session_resolver(&cfg, adapter, &homes))
            .expect("distro en marcha de nuevo: resolvedor disponible")
            .expect("modo WSL: resolvedor presente");
        assert_eq!(resolver.home(), expected_home);
        assert_eq!(
            mock.calls(),
            vec![
                WslCall::ListDistributions,
                WslCall::ResolveHome("Ubuntu-22.04".into()),
                WslCall::ListDistributions,
                WslCall::ListDistributions,
            ],
            "comprobar cada estado y reutilizar el home cacheado"
        );
    }

    #[test]
    fn patch_touches_always_on_top_by_presence_not_change() {
        // Mismo valor que la base: el reintento debe re-aplicar el efecto igual.
        let same: config::WidgetPatch = serde_json::from_str(r#"{"alwaysOnTop":true}"#).unwrap();
        assert!(patch_touches_always_on_top(&same));
        assert!(patch_touches_always_on_top(&same));
        // Un patch que no menciona el campo no re-aplica nada.
        let other: config::WidgetPatch = serde_json::from_str(r#"{"dockEdge":"left"}"#).unwrap();
        assert!(!patch_touches_always_on_top(&other));
    }

    #[test]
    fn always_on_top_error_is_visible() {
        let msg = always_on_top_error("acceso denegado");
        assert!(msg.contains("siempre encima"));
        assert!(msg.contains("acceso denegado"));
    }

    /// #181 (punto 1): el aviso de atajo bajo Wayland identifica el atajo y la
    /// combinación, explica la causa (registro vía X11/XWayland) y nunca afirma
    /// activación: dice que «puede» no responder.
    #[test]
    fn wayland_shortcut_warning_identifies_shortcut_and_never_claims_activation() {
        let msg = wayland_shortcut_warning("Mostrar / ocultar", "Ctrl+Alt+U");
        assert!(
            msg.contains("Mostrar / ocultar"),
            "debe nombrar el atajo: {msg}"
        );
        assert!(
            msg.contains("Ctrl+Alt+U"),
            "debe mostrar la combinación: {msg}"
        );
        assert!(msg.contains("Wayland"), "debe explicar la sesión: {msg}");
        assert!(
            msg.contains("X11/XWayland"),
            "debe explicar la causa: {msg}"
        );
        assert!(
            msg.contains("puede no tener efecto global"),
            "no debe prometer efecto: {msg}"
        );
        assert!(
            msg.contains("puede no responder"),
            "debe decir qué observar: {msg}"
        );
        assert!(
            !msg.to_lowercase().contains("activad"),
            "nunca afirma activación: {msg}"
        );
        assert!(
            !msg.to_lowercase().contains("funciona"),
            "nunca promete funcionamiento: {msg}"
        );
    }

    // #181 (matriz de la aprobación del mantenedor): la decisión pura de
    // registro cubre los caminos que antes quedaban dentro de apply_shortcuts.
    fn entries() -> Vec<ShortcutEntry<'static>> {
        vec![
            ("toggle", "Mostrar / ocultar", "Ctrl+Alt+U"),
            ("refresh", "Actualizar", "Ctrl+Alt+R"),
        ]
    }

    #[test]
    fn wayland_with_ok_registration_warns_limited_scope() {
        let (map, errors, warnings) =
            compute_shortcuts(true, true, &entries(), &mut |_: &Shortcut| Ok(()));
        assert_eq!(map.len(), 2, "registro best-effort conservado");
        assert!(errors.is_empty(), "sin errores reales: {errors:?}");
        assert_eq!(warnings.len(), 2, "un aviso por atajo registrado");
        assert!(warnings.iter().all(|w| w.contains("puede no responder")));
    }

    #[test]
    fn x11_with_ok_registration_has_no_warning() {
        let (map, errors, warnings) =
            compute_shortcuts(true, false, &entries(), &mut |_: &Shortcut| Ok(()));
        assert_eq!(map.len(), 2);
        assert!(errors.is_empty());
        assert!(warnings.is_empty(), "X11 no genera aviso de capacidad");
    }

    #[test]
    fn disabled_shortcuts_produce_no_registration_nor_false_warning() {
        let (map, errors, warnings) =
            compute_shortcuts(false, true, &entries(), &mut |_: &Shortcut| Ok(()));
        assert!(map.is_empty());
        assert!(errors.is_empty());
        assert!(
            warnings.is_empty(),
            "sin falso aviso con atajos desactivados"
        );
    }

    #[test]
    fn real_registration_errors_are_preserved_alongside_capacity_diagnosis() {
        let (map, errors, warnings) =
            compute_shortcuts(true, true, &entries(), &mut |_: &Shortcut| {
                Err("ya en uso".to_string())
            });
        assert!(map.is_empty(), "fallo de registro no agrega al map");
        assert_eq!(errors.len(), 2, "errores reales intactos");
        assert!(errors.iter().all(|e| e.contains("no se pudo registrar")));
        assert!(
            warnings.is_empty(),
            "el fallo ya informa: sin aviso de capacidad"
        );
    }

    #[test]
    fn parse_errors_do_not_become_capacity_warnings() {
        let bad = vec![("toggle", "Mostrar / ocultar", "no-es-un-atajo")];
        let (map, errors, warnings) =
            compute_shortcuts(true, true, &bad, &mut |_: &Shortcut| Ok(()));
        assert!(map.is_empty());
        assert_eq!(errors.len(), 1);
        assert!(errors[0].contains("combinación no válida"));
        assert!(warnings.is_empty());
    }

    #[test]
    fn empty_shortcut_text_is_skipped_silently() {
        let mixed = vec![
            ("toggle", "Mostrar / ocultar", ""),
            ("refresh", "Actualizar", "Ctrl+Alt+R"),
        ];
        let (map, errors, warnings) =
            compute_shortcuts(true, false, &mixed, &mut |_: &Shortcut| Ok(()));
        assert_eq!(map.len(), 1);
        assert!(errors.is_empty());
        assert!(warnings.is_empty());
    }

    #[test]
    fn locale_gate_handles_empty_and_non_utf8_existing_files() {
        let fixture = LocaleStartupFixture::new("independent-invalid");
        for (name, bytes) in [
            ("empty", &b""[..]),
            ("non-utf8", &b"\xff"[..]),
            ("null", &b"null"[..]),
        ] {
            let path = fixture.file(name);
            std::fs::write(&path, bytes).unwrap();
            let (cfg, origin) = config::load(&path);
            assert_eq!(origin, ConfigOrigin::Existing, "{name}");
            assert_eq!(
                cfg,
                AppConfig {
                    locale_selected: true,
                    ..AppConfig::default()
                }
                .sanitized(),
                "{name}"
            );
            for os in ["windows", "linux", "macos"] {
                assert!(!locale_picker_needed_on(os, &cfg, origin), "{name}: {os}");
            }
            assert_eq!(std::fs::read(&path).unwrap(), bytes);
        }

        let (fresh, origin) = config::load(&fixture.file("absent"));
        for os in ["windows", "linux", "macos"] {
            assert!(locale_picker_needed_on(os, &fresh, origin), "{os}");
        }
        assert!(!locale_picker_needed_on("freebsd", &fresh, origin));
    }

    #[cfg(unix)]
    #[test]
    fn dangling_config_symlink_is_existing_not_fresh() {
        let fixture = LocaleStartupFixture::new("dangling");
        let path = fixture.file("config.json");
        std::os::unix::fs::symlink(fixture.file("unavailable-config.json"), &path).unwrap();

        let (cfg, origin) = config::load(&path);
        assert_eq!(origin, ConfigOrigin::Existing);
        assert_eq!(cfg, AppConfig::default().sanitized());
        assert!(!locale_picker_needed_on("windows", &cfg, origin));
        // Linux/macOS keep their previous policy for an absent readable target.
        assert!(locale_picker_needed_on("linux", &cfg, origin));
        assert!(locale_picker_needed_on("macos", &cfg, origin));
        assert!(!fixture.file("unavailable-config.json").exists());
    }
}
