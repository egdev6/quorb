//! Catálogos tipados es/en para los textos nativos: bandeja, títulos de las
//! ventanas creadas en Rust y diálogo de consentimiento de Codex.
//!
//! Sin crate de i18n (decisión A de #66): un `Msg` por texto y un `match`
//! exhaustivo por locale — añadir una variante sin traducirla no compila, y
//! `ALL_MSGS` recorre la paridad de catálogos en los tests. El español nace de
//! los literales actuales, byte a byte (R6).

/// Idioma de la interfaz. Espejo Rust de `AppConfig.locale` (config.rs), que
/// ya llega saneado a `es|en`; el parseo tolera espacios/capitalización.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Locale {
    Es,
    En,
}

/// Un texto nativo por variante.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Msg {
    /// Bandeja: «Mostrar / ocultar widget».
    TrayToggle,
    /// Bandeja: «Actualizar ahora».
    TrayRefresh,
    /// Bandeja: «Ajustes…».
    TraySettings,
    /// Bandeja: «Salir».
    TrayQuit,
    /// Nexo: motivo para rechazar un «Salir» del hub porque Ajustes tiene
    /// cambios sin guardar o un guardado en curso (#281). Solo lo construye la
    /// integración de Windows; en el resto se queda como catálogo traducido.
    #[cfg_attr(not(windows), allow(dead_code))]
    NexoQuitBlocked,
    /// Nexo: motivo para rechazar un «Salir» del hub porque un autoguardado
    /// falló y sigue sin resolverse (#281).
    #[cfg_attr(not(windows), allow(dead_code))]
    NexoQuitSaveFailed,
    /// Nexo: motivo para rechazar un «Salir» del hub porque un ajuste se guardó
    /// pero su efecto nativo no llegó a aplicarse (#281).
    #[cfg_attr(not(windows), allow(dead_code))]
    NexoQuitApplyFailed,
    /// Prefijo del título de Ajustes: «Ajustes · {canal}».
    SettingsTitle,
    /// Prefijo del error nativo al aplicar el zoom de Ajustes.
    SettingsZoomError,
    /// Sufijo del título del panel de detalle: «{canal} · detalle».
    DetailTitle,
    /// Sufijo del título de la ventana de efectos: «{canal} · efectos».
    OverlayTitle,
    /// Diálogo de Codex: título.
    CodexConsentTitle,
    /// Diálogo de Codex: mensaje (anclas de canal y carpeta gestionada).
    CodexConsentMessage,
    /// Diálogo de Codex: botón de confirmación.
    CodexConsentInstall,
    /// Diálogo de Codex: botón de cancelación.
    CodexConsentCancel,
    /// Email #245: asunto del aviso.
    EmailSubject,
    EmailUsageSubject,
    EmailUsageBody,
    EmailUsageMeterBody,
    EmailDropSubject,
    EmailDropBody,
    EmailDropMeterBody,
    /// Proveedor: «No encuentro credenciales en: {list}» (sin ruta explícita
    /// y ningún candidato existe; `resolve_path`).
    CredentialsNotFound,
    /// Proveedor: «No existe {path}» (ruta explícita que no es un fichero).
    PathNotFound,
    /// Resolvedor de sesión (host): «No encuentro credenciales en {path}».
    CredentialsNotFoundAt,
    /// Resolvedor de sesión (WSL): «No encuentro credenciales en {distro}: {path}».
    CredentialsNotFoundDistro,
    /// Lectura de sesión: «No puedo leer {path}: {error}».
    CannotRead,
    /// Lectura de sesión: «JSON inválido en {path}: {error}».
    InvalidJson,
    /// Claude: «Inicia sesión en Claude Code.»
    SignInClaude,
    /// Gemini: «Inicia sesión en Gemini CLI con tu cuenta de Google.»
    SignInGemini,
    /// Codex: «Ejecuta «codex login».»
    SignInCodex,
    /// Grok: «Ejecuta «grok login».»
    SignInGrok,
    /// Cursor: «No encuentro la sesión de Cursor en {path}. Inicia sesión en Cursor.»
    CursorSessionNotFound,
    /// Cursor: «Sesión de Cursor caducada. Abre Cursor para renovarla.»
    CursorSessionExpired,
    /// Claude (macOS): el consentimiento del Keychain no llegó a tiempo.
    /// Solo se construye en macOS (`KeychainOutcome::TimedOut`); en las demás
    /// plataformas el catálogo la mantiene por paridad, sin aviso (patrón de
    /// #246 para textos por plataforma).
    #[cfg_attr(not(target_os = "macos"), allow(dead_code))]
    KeychainTimedOut,
    /// Cursor: «Cursor no tiene sesión iniciada.»
    CursorNoSession,
    /// Claude: sesión caducada antes de consultar (el token local expiró).
    ClaudeSessionExpired,
    /// Claude: el endpoint rechazó el token (401/403).
    ClaudeTokenRejected,
    /// Claude: credenciales sin `claudeAiOauth` (login con API key).
    ClaudeNoOauth,
    /// Codex: `auth.json` solo con API key, sin cuenta de ChatGPT.
    CodexApiKeyOnly,
    /// Codex: `auth.json` sin el objeto `tokens`.
    CodexNoTokens,
    /// Codex: el endpoint rechazó la sesión (401/403).
    CodexSessionExpired,
    /// Grok: `auth.json` sin ninguna entrada con token.
    GrokNoCredentials,
    /// Grok: el endpoint rechazó la sesión (401/403).
    GrokSessionExpired,
    /// Gemini: sin `refresh_token` y con el token de acceso caducado.
    GeminiSessionExpired,
    /// Gemini: Google no renovó la sesión con el `refresh_token`.
    GeminiRefreshFailed,
    /// Gemini: el endpoint de cuotas rechazó la sesión (401).
    GeminiSessionRejected,
}

/// Todas las variantes: los tests de paridad recorren esta lista y el match
/// exhaustivo de `text` obliga a que ninguna quede sin traducir.
#[cfg(test)]
pub const ALL_MSGS: &[Msg] = &[
    Msg::TrayToggle,
    Msg::TrayRefresh,
    Msg::TraySettings,
    Msg::TrayQuit,
    Msg::NexoQuitBlocked,
    Msg::NexoQuitSaveFailed,
    Msg::NexoQuitApplyFailed,
    Msg::SettingsTitle,
    Msg::SettingsZoomError,
    Msg::DetailTitle,
    Msg::OverlayTitle,
    Msg::CodexConsentTitle,
    Msg::CodexConsentMessage,
    Msg::CodexConsentInstall,
    Msg::CodexConsentCancel,
    Msg::EmailSubject,
    Msg::EmailUsageSubject,
    Msg::EmailUsageBody,
    Msg::EmailUsageMeterBody,
    Msg::EmailDropSubject,
    Msg::EmailDropBody,
    Msg::EmailDropMeterBody,
    Msg::CredentialsNotFound,
    Msg::PathNotFound,
    Msg::CredentialsNotFoundAt,
    Msg::CredentialsNotFoundDistro,
    Msg::CannotRead,
    Msg::InvalidJson,
    Msg::SignInClaude,
    Msg::SignInGemini,
    Msg::SignInCodex,
    Msg::SignInGrok,
    Msg::CursorSessionNotFound,
    Msg::CursorSessionExpired,
    Msg::KeychainTimedOut,
    Msg::CursorNoSession,
    Msg::ClaudeSessionExpired,
    Msg::ClaudeTokenRejected,
    Msg::ClaudeNoOauth,
    Msg::CodexApiKeyOnly,
    Msg::CodexNoTokens,
    Msg::CodexSessionExpired,
    Msg::GrokNoCredentials,
    Msg::GrokSessionExpired,
    Msg::GeminiSessionExpired,
    Msg::GeminiRefreshFailed,
    Msg::GeminiSessionRejected,
];

/// Texto original del diálogo de consentimiento de Codex, byte a byte (nace de
/// codex_setup.rs). Las sustituciones de canal y carpeta se aplican encima en
/// `codex_consent_message`.
pub const CODEX_CONSENT_MESSAGE_ES: &str = "Se instalará el CLI oficial de Codex solo para Quorb.\n\n\
• Paquete: @openai/codex@0.162.1 (versión fijada)\n\
• Registro canónico de npm: https://registry.npmjs.org/\n\
• Carpeta gestionada: ~/.quorb/tools/codex-0.162.1 (fuera del registro global)\n\
• Requisito: Node.js 22 o superior ya instalado (no se instala Node ni se pide elevación)\n\
• Se descargará el binario nativo y se verificará antes de activarlo\n\n\
No se modifica el registro global de npm, no se cambia el PATH del sistema ni de otros programas, y no se inicia sesión ni se guardan credenciales: el acceso con tu cuenta de ChatGPT lo haces después con «Iniciar sesión».\n\n\
¿Instalar Codex ahora?";

pub fn text(locale: Locale, msg: Msg) -> &'static str {
    match (locale, msg) {
        (Locale::Es, Msg::TrayToggle) => "Mostrar / ocultar widget",
        (Locale::En, Msg::TrayToggle) => "Show / hide widget",
        (Locale::Es, Msg::TrayRefresh) => "Actualizar ahora",
        (Locale::En, Msg::TrayRefresh) => "Refresh now",
        (Locale::Es, Msg::TraySettings) => "Ajustes…",
        (Locale::En, Msg::TraySettings) => "Settings…",
        (Locale::Es, Msg::TrayQuit) => "Salir",
        (Locale::En, Msg::TrayQuit) => "Quit",
        (Locale::Es, Msg::NexoQuitBlocked) => {
            "Hay cambios sin guardar en Ajustes. Guárdalos o descártalos antes de salir."
        }
        (Locale::En, Msg::NexoQuitBlocked) => {
            "There are unsaved changes in Settings. Save or discard them before quitting."
        }
        (Locale::Es, Msg::NexoQuitSaveFailed) => {
            "No se pudo guardar un cambio en Ajustes. Reinténtalo antes de salir."
        }
        (Locale::En, Msg::NexoQuitSaveFailed) => {
            "A Settings change could not be saved. Try again before quitting."
        }
        (Locale::Es, Msg::NexoQuitApplyFailed) => {
            "No se pudo aplicar un ajuste de Ajustes (p. ej. «siempre encima»). Revísalo antes de salir."
        }
        (Locale::En, Msg::NexoQuitApplyFailed) => {
            "A Settings change could not be applied (e.g. “always on top”). Check it before quitting."
        }
        (Locale::Es, Msg::SettingsTitle) => "Ajustes",
        (Locale::En, Msg::SettingsTitle) => "Settings",
        (Locale::Es, Msg::SettingsZoomError) => "No se pudo aplicar el zoom de Ajustes",
        (Locale::En, Msg::SettingsZoomError) => "Could not apply Settings zoom",
        (Locale::Es, Msg::DetailTitle) => "detalle",
        (Locale::En, Msg::DetailTitle) => "details",
        (Locale::Es, Msg::OverlayTitle) => "efectos",
        (Locale::En, Msg::OverlayTitle) => "effects",
        (Locale::Es, Msg::CodexConsentTitle) => "Instalar Codex",
        (Locale::En, Msg::CodexConsentTitle) => "Install Codex",
        (Locale::Es, Msg::CodexConsentMessage) => CODEX_CONSENT_MESSAGE_ES,
        (Locale::En, Msg::CodexConsentMessage) => CODEX_CONSENT_MESSAGE_EN,
        (Locale::Es, Msg::CodexConsentInstall) => "Instalar",
        (Locale::En, Msg::CodexConsentInstall) => "Install",
        (Locale::Es, Msg::CodexConsentCancel) => "Cancelar",
        (Locale::En, Msg::CodexConsentCancel) => "Cancel",
        (Locale::Es, Msg::EmailSubject) => "Quorb: alerta de consumo",
        (Locale::En, Msg::EmailSubject) => "Quorb: usage alert",
        (Locale::Es, Msg::EmailUsageSubject) => "Quorb · {provider}: consumo al {percent}",
        (Locale::En, Msg::EmailUsageSubject) => "Quorb · {provider}: usage at {percent}",
        (Locale::Es, Msg::EmailUsageBody) => "El consumo observado en {provider} ha alcanzado el {percent} del límite.\n\nSe ha alcanzado el umbral de aviso configurado en Quorb.",
        (Locale::En, Msg::EmailUsageBody) => "Observed usage in {provider} has reached {percent} of the limit.\n\nThe alert threshold configured in Quorb has been reached.",
        (Locale::Es, Msg::EmailUsageMeterBody) => "El consumo observado en {provider} ha alcanzado el {percent} del {meter}.\n\nSe ha alcanzado el umbral de aviso configurado en Quorb.",
        (Locale::En, Msg::EmailUsageMeterBody) => "Observed usage in {provider} has reached {percent} of the {meter}.\n\nThe alert threshold configured in Quorb has been reached.",
        (Locale::Es, Msg::EmailDropSubject) => "Quorb · {provider}: consumo por debajo del umbral de aviso",
        (Locale::En, Msg::EmailDropSubject) => "Quorb · {provider}: usage below the alert threshold",
        (Locale::Es, Msg::EmailDropBody) => "El consumo observado en {provider} ha bajado por debajo del umbral de aviso configurado en Quorb.\n\nConsumo actual: {percent}.",
        (Locale::En, Msg::EmailDropBody) => "Observed usage in {provider} has dropped below the alert threshold configured in Quorb.\n\nCurrent usage: {percent}.",
        (Locale::Es, Msg::EmailDropMeterBody) => "El consumo observado en {provider} ({meter}) ha bajado por debajo del umbral de aviso configurado en Quorb.\n\nConsumo actual: {percent}.",
        (Locale::En, Msg::EmailDropMeterBody) => "Observed usage in {provider} ({meter}) has dropped below the alert threshold configured in Quorb.\n\nCurrent usage: {percent}.",
        (Locale::Es, Msg::CredentialsNotFound) => "No encuentro credenciales en: {list}",
        (Locale::En, Msg::CredentialsNotFound) => "No credentials found in: {list}",
        (Locale::Es, Msg::PathNotFound) => "No existe {path}",
        (Locale::En, Msg::PathNotFound) => "Path not found: {path}",
        (Locale::Es, Msg::CredentialsNotFoundAt) => "No encuentro credenciales en {path}",
        (Locale::En, Msg::CredentialsNotFoundAt) => "No credentials found in {path}",
        (Locale::Es, Msg::CredentialsNotFoundDistro) => {
            "No encuentro credenciales en {distro}: {path}"
        }
        (Locale::En, Msg::CredentialsNotFoundDistro) => {
            "No credentials found in {distro}: {path}"
        }
        (Locale::Es, Msg::CannotRead) => "No puedo leer {path}: {error}",
        (Locale::En, Msg::CannotRead) => "Cannot read {path}: {error}",
        (Locale::Es, Msg::InvalidJson) => "JSON inválido en {path}: {error}",
        (Locale::En, Msg::InvalidJson) => "Invalid JSON in {path}: {error}",
        (Locale::Es, Msg::SignInClaude) => "Inicia sesión en Claude Code.",
        (Locale::En, Msg::SignInClaude) => "Sign in to Claude Code.",
        (Locale::Es, Msg::SignInGemini) => {
            "Inicia sesión en Gemini CLI con tu cuenta de Google."
        }
        (Locale::En, Msg::SignInGemini) => "Sign in to Gemini CLI with your Google account.",
        (Locale::Es, Msg::SignInCodex) => "Ejecuta «codex login».",
        (Locale::En, Msg::SignInCodex) => "Run “codex login”.",
        (Locale::Es, Msg::SignInGrok) => "Ejecuta «grok login».",
        (Locale::En, Msg::SignInGrok) => "Run “grok login”.",
        (Locale::Es, Msg::CursorSessionNotFound) => {
            "No encuentro la sesión de Cursor en {path}. Inicia sesión en Cursor."
        }
        (Locale::En, Msg::CursorSessionNotFound) => {
            "Cursor session not found at {path}. Sign in to Cursor."
        }
        (Locale::Es, Msg::CursorSessionExpired) => {
            "Sesión de Cursor caducada. Abre Cursor para renovarla."
        }
        (Locale::En, Msg::CursorSessionExpired) => {
            "Cursor session expired. Open Cursor to renew it."
        }
        (Locale::Es, Msg::KeychainTimedOut) => "La autorización del Keychain no se completó a tiempo. Concede el acceso a «Claude Code-credentials» y espera al próximo refresco.",
        (Locale::En, Msg::KeychainTimedOut) => "Keychain authorization did not complete in time. Grant access to “Claude Code-credentials” and wait for the next refresh.",
        (Locale::Es, Msg::CursorNoSession) => "Cursor no tiene sesión iniciada.",
        (Locale::En, Msg::CursorNoSession) => "Cursor is not signed in.",
        (Locale::Es, Msg::ClaudeSessionExpired) => {
            "La sesión ha caducado. «Renovar sesión» abre Claude Code, que la renueva; Quorb se actualiza solo."
        }
        (Locale::En, Msg::ClaudeSessionExpired) => {
            "The session has expired. “Renew session” opens Claude Code, which renews it; Quorb updates itself."
        }
        (Locale::Es, Msg::ClaudeTokenRejected) => {
            "Token rechazado. «Renovar sesión» abre Claude Code para renovarlo; Quorb se actualiza solo."
        }
        (Locale::En, Msg::ClaudeTokenRejected) => {
            "Token rejected. “Renew session” opens Claude Code to renew it; Quorb updates itself."
        }
        (Locale::Es, Msg::ClaudeNoOauth) => {
            "Credenciales sin «claudeAiOauth» (¿login con API key?)"
        }
        (Locale::En, Msg::ClaudeNoOauth) => {
            "Credentials without “claudeAiOauth” (signed in with an API key?)"
        }
        (Locale::Es, Msg::CodexApiKeyOnly) => {
            "Codex está autenticado con API key, no con tu cuenta de ChatGPT. Ejecuta «codex login»."
        }
        (Locale::En, Msg::CodexApiKeyOnly) => {
            "Codex is authenticated with an API key, not with your ChatGPT account. Run “codex login”."
        }
        (Locale::Es, Msg::CodexNoTokens) => "auth.json sin tokens. Ejecuta «codex login».",
        (Locale::En, Msg::CodexNoTokens) => "auth.json has no tokens. Run “codex login”.",
        (Locale::Es, Msg::CodexSessionExpired) => {
            "Sesión caducada. Ejecuta «codex» para renovarla."
        }
        (Locale::En, Msg::CodexSessionExpired) => {
            "Session expired. Run “codex” to renew it."
        }
        (Locale::Es, Msg::GrokNoCredentials) => {
            "auth.json sin credenciales válidas. Ejecuta «grok login»."
        }
        (Locale::En, Msg::GrokNoCredentials) => {
            "auth.json has no valid credentials. Run “grok login”."
        }
        (Locale::Es, Msg::GrokSessionExpired) => {
            "Sesión caducada. Ejecuta «grok login» para renovarla."
        }
        (Locale::En, Msg::GrokSessionExpired) => {
            "Session expired. Run “grok login” to renew it."
        }
        (Locale::Es, Msg::GeminiSessionExpired) => {
            "La sesión de Gemini CLI ha caducado. Ábrelo para renovarla."
        }
        (Locale::En, Msg::GeminiSessionExpired) => {
            "The Gemini CLI session has expired. Open it to renew it."
        }
        (Locale::Es, Msg::GeminiRefreshFailed) => {
            "Google no ha renovado la sesión de Gemini CLI. Ábrelo e inicia sesión de nuevo."
        }
        (Locale::En, Msg::GeminiRefreshFailed) => {
            "Google did not renew the Gemini CLI session. Open it and sign in again."
        }
        (Locale::Es, Msg::GeminiSessionRejected) => {
            "Sesión de Gemini rechazada. Abre Gemini CLI para renovarla."
        }
        (Locale::En, Msg::GeminiSessionRejected) => {
            "Gemini session rejected. Open Gemini CLI to renew it."
        }
    }
}

/// Asunto del email de aviso (#245).
pub fn email_subject(locale: Locale) -> &'static str {
    text(locale, Msg::EmailSubject)
}

/// Cuerpo del email de prueba explícita, sin datos de consumo (#245).
pub fn email_test_body(locale: Locale) -> &'static str {
    match locale {
        Locale::Es => "Quorb: prueba explícita de email (sin datos de consumo).",
        Locale::En => "Quorb: explicit email test (no usage data).",
    }
}

/// Conservative provider-specific descriptions; never infer duration from a suffix.
pub fn email_meter(locale: Locale, provider: &str, meter: &str) -> Option<&'static str> {
    let (es, en) = match (provider, meter) {
        ("claude" | "codex" | "zai" | "opencode_go", "weekly") => {
            ("límite semanal", "weekly limit")
        }
        ("claude", "weekly_opus") => ("límite semanal de Opus", "weekly Opus limit"),
        ("claude", "weekly_sonnet") => ("límite semanal de Sonnet", "weekly Sonnet limit"),
        ("claude", "weekly_apps") => ("límite semanal de aplicaciones", "weekly apps limit"),
        ("openrouter", "key_limit_daily") => ("límite diario", "daily limit"),
        ("openrouter", "key_limit_weekly") => ("límite semanal", "weekly limit"),
        ("openrouter", "key_limit_monthly") => ("límite mensual", "monthly limit"),
        ("anthropic_api" | "openai_api", "budget_monthly") => {
            ("presupuesto mensual", "monthly budget")
        }
        ("opencode_go", "five_hour") => ("límite de 5 horas", "5-hour limit"),
        ("opencode_go", "monthly") => ("límite del ciclo de facturación", "billing-cycle limit"),
        _ => return None,
    };
    Some(match locale {
        Locale::Es => es,
        Locale::En => en,
    })
}

/// Traducción inglesa del diálogo de consentimiento. Mismas anclas de
/// sustitución que el original («only for Quorb.», «~/.quorb/») y mismo
/// formato de viñetas y saltos que el español.
pub const CODEX_CONSENT_MESSAGE_EN: &str = "The official Codex CLI will be installed only for Quorb.\n\n\
• Package: @openai/codex@0.162.1 (pinned version)\n\
• Canonical npm registry: https://registry.npmjs.org/\n\
• Managed folder: ~/.quorb/tools/codex-0.162.1 (outside the global registry)\n\
• Requirement: Node.js 22 or newer already installed (Node is not installed and no elevation is requested)\n\
• The native binary will be downloaded and verified before being activated\n\n\
The global npm registry is not modified, the system PATH is not changed for this or any other program, and no sign-in happens nor are credentials stored: you sign in with your ChatGPT account afterwards, using “Sign in”.\n\n\
Install Codex now?";

/// El config guarda el locale ya saneado, pero se aceptan espacios y cualquier
/// capitalización: lo desconocido vuelve a `Es` (decisión B de #66).
pub fn locale_from_config(raw: &str) -> Locale {
    match raw.trim().to_ascii_lowercase().as_str() {
        "en" => Locale::En,
        _ => Locale::Es,
    }
}

/// Etiquetas de la bandeja, en orden: toggle, refresh, settings, quit.
pub fn tray_labels(locale: Locale) -> [&'static str; 4] {
    [
        text(locale, Msg::TrayToggle),
        text(locale, Msg::TrayRefresh),
        text(locale, Msg::TraySettings),
        text(locale, Msg::TrayQuit),
    ]
}

/// Título de la ventana de Ajustes: «Ajustes · {canal}».
pub fn settings_title(locale: Locale, channel: &str) -> String {
    format!("{} · {channel}", text(locale, Msg::SettingsTitle))
}

pub fn settings_zoom_error(locale: Locale, error: &str) -> String {
    format!("{}: {error}", text(locale, Msg::SettingsZoomError))
}

/// Título del panel de detalle: «{canal} · detalle».
pub fn detail_title(locale: Locale, channel: &str) -> String {
    format!("{channel} · {}", text(locale, Msg::DetailTitle))
}

/// Título de la ventana de efectos: «{canal} · efectos».
pub fn overlay_title(locale: Locale, channel: &str) -> String {
    format!("{channel} · {}", text(locale, Msg::OverlayTitle))
}

/// Botones del diálogo de Codex: (confirmar, cancelar).
pub fn codex_consent_buttons(locale: Locale) -> (&'static str, &'static str) {
    (
        text(locale, Msg::CodexConsentInstall),
        text(locale, Msg::CodexConsentCancel),
    )
}

/// Mensaje del diálogo de consentimiento con el nombre del canal y la carpeta
/// gestionada ya sustituidos (mismas anclas que el texto original).
pub fn codex_consent_message(locale: Locale, channel: &str, home_dir: &str) -> String {
    let raw = text(locale, Msg::CodexConsentMessage);
    let (only_anchor, only_with_channel) = match locale {
        Locale::Es => ("solo para Quorb.", format!("solo para {channel}.")),
        Locale::En => ("only for Quorb.", format!("only for {channel}.")),
    };
    raw.replace(only_anchor, &only_with_channel)
        .replace("~/.quorb/", &format!("~/{home_dir}/"))
}

/// Sustituye `{nombre}` por su valor en UNA sola pasada sobre la plantilla:
/// lo ya insertado no se vuelve a examinar, así que un valor que contiene
/// `{error}`, `{path}` o `{distro}` viaja literal (rutas y errores externos
/// nunca se reinterpretan, S5.3 de la review de #272).
fn fill(template: &str, values: &[(&str, &str)]) -> String {
    let mut out = String::with_capacity(template.len());
    let mut rest = template;
    while let Some(open) = rest.find('{') {
        out.push_str(&rest[..open]);
        rest = &rest[open..];
        let hit = values.iter().find(|(name, _)| {
            rest[1..]
                .strip_prefix(name)
                .is_some_and(|tail| tail.starts_with('}'))
        });
        match hit {
            Some((name, value)) => {
                out.push_str(value);
                rest = &rest[name.len() + 2..];
            }
            None => {
                out.push('{');
                rest = &rest[1..];
            }
        }
    }
    out.push_str(rest);
    out
}

/// «No encuentro credenciales en: {lista}» — sin ruta explícita y ningún
/// candidato existe (`resolve_path`). Las rutas viajan literales (L4, #66).
pub fn credentials_not_found(locale: Locale, list: &str) -> String {
    text(locale, Msg::CredentialsNotFound).replace("{list}", list)
}

/// «No existe {ruta}» — la ruta explícita de la config no es un fichero.
pub fn path_not_found(locale: Locale, path: &str) -> String {
    text(locale, Msg::PathNotFound).replace("{path}", path)
}

/// «No encuentro credenciales en {ruta}» — resolvedor de sesión en host.
pub fn credentials_not_found_at(locale: Locale, path: &str) -> String {
    text(locale, Msg::CredentialsNotFoundAt).replace("{path}", path)
}

/// «No encuentro credenciales en {distro}: {ruta}» — resolvedor en WSL.
pub fn credentials_not_found_in_distro(locale: Locale, distro: &str, path: &str) -> String {
    fill(
        text(locale, Msg::CredentialsNotFoundDistro),
        &[("distro", distro), ("path", path)],
    )
}

/// «No puedo leer {ruta}: {error}» — el fichero existe pero no se lee; el
/// error del sistema o de WSL viaja literal, sin traducir.
pub fn cannot_read(locale: Locale, path: &str, error: &str) -> String {
    fill(
        text(locale, Msg::CannotRead),
        &[("path", path), ("error", error)],
    )
}

/// «JSON inválido en {ruta}: {error}» — se leyó pero no es JSON válido.
pub fn invalid_json(locale: Locale, path: &str, error: &str) -> String {
    fill(
        text(locale, Msg::InvalidJson),
        &[("path", path), ("error", error)],
    )
}

/// «No encuentro la sesión de Cursor en {ruta}. Inicia sesión en Cursor.»
pub fn cursor_session_not_found(locale: Locale, path: &str) -> String {
    text(locale, Msg::CursorSessionNotFound).replace("{path}", path)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Paridad de catálogos: todo texto existe y no está vacío en ningún idioma.
    /// `ALL_MSGS` + el match exhaustivo de `text` cubren el alta de variantes.
    #[test]
    fn every_message_has_non_empty_es_and_en() {
        for &msg in ALL_MSGS {
            assert!(!text(Locale::Es, msg).is_empty(), "{msg:?} sin texto en es");
            assert!(!text(Locale::En, msg).is_empty(), "{msg:?} sin texto en en");
        }
    }

    /// R6 (#66): el español nace de los literales actuales, byte a byte.
    /// Cualquier cambio accidental del texto original se detecta aquí.
    #[test]
    fn spanish_texts_are_the_current_literals_verbatim() {
        let es = |msg| text(Locale::Es, msg);
        assert_eq!(es(Msg::TrayToggle), "Mostrar / ocultar widget");
        assert_eq!(es(Msg::TrayRefresh), "Actualizar ahora");
        assert_eq!(es(Msg::TraySettings), "Ajustes…");
        assert_eq!(es(Msg::TrayQuit), "Salir");
        assert_eq!(es(Msg::SettingsTitle), "Ajustes");
        assert_eq!(es(Msg::DetailTitle), "detalle");
        assert_eq!(es(Msg::OverlayTitle), "efectos");
        assert_eq!(es(Msg::CodexConsentTitle), "Instalar Codex");
        assert_eq!(es(Msg::CodexConsentInstall), "Instalar");
        assert_eq!(es(Msg::CodexConsentCancel), "Cancelar");
        assert_eq!(es(Msg::CodexConsentMessage), CODEX_CONSENT_MESSAGE_ES);
    }

    /// Textos del email #245 por idioma: inglés byte a byte (era el literal
    /// original) y su traducción española, con paridad vía `ALL_MSGS`.
    #[test]
    fn email_texts_match_locale() {
        assert_eq!(email_subject(Locale::En), "Quorb: usage alert");
        assert_eq!(email_subject(Locale::Es), "Quorb: alerta de consumo");
        assert_eq!(
            email_test_body(Locale::En),
            "Quorb: explicit email test (no usage data)."
        );
        assert_eq!(
            email_test_body(Locale::Es),
            "Quorb: prueba explícita de email (sin datos de consumo)."
        );
    }

    /// Parseo del locale guardado: known → su variante; desconocido → `Es`.
    #[test]
    fn locale_parses_es_en_and_falls_back_to_es() {
        assert_eq!(locale_from_config("es"), Locale::Es);
        assert_eq!(locale_from_config("en"), Locale::En);
        // Tolerante a espacios y capitalización (el config ya llega saneado).
        assert_eq!(locale_from_config("EN"), Locale::En);
        assert_eq!(locale_from_config(" en "), Locale::En);
        assert_eq!(locale_from_config("Es"), Locale::Es);
        // Desconocido/ausente/vacío → español.
        for raw in ["fr", "en-US", "es_ES", "", "   "] {
            assert_eq!(locale_from_config(raw), Locale::Es, "locale {raw:?}");
        }
    }

    /// Etiquetas de la bandeja por idioma, en el orden del menú.
    #[test]
    fn tray_labels_match_locale() {
        assert_eq!(
            tray_labels(Locale::Es),
            [
                "Mostrar / ocultar widget",
                "Actualizar ahora",
                "Ajustes…",
                "Salir"
            ]
        );
        assert_eq!(
            tray_labels(Locale::En),
            ["Show / hide widget", "Refresh now", "Settings…", "Quit"]
        );
    }

    /// Títulos de ventanas nativas por idioma (los puntos medios se conservan).
    #[test]
    fn window_titles_match_locale() {
        assert_eq!(settings_title(Locale::Es, "Quorb"), "Ajustes · Quorb");
        assert_eq!(settings_title(Locale::En, "Quorb"), "Settings · Quorb");
        assert_eq!(detail_title(Locale::Es, "Quorb"), "Quorb · detalle");
        assert_eq!(detail_title(Locale::En, "Quorb"), "Quorb · details");
        assert_eq!(overlay_title(Locale::Es, "Quorb"), "Quorb · efectos");
        assert_eq!(overlay_title(Locale::En, "Quorb"), "Quorb · effects");
    }

    /// Título y botones del diálogo de consentimiento de Codex por idioma.
    #[test]
    fn codex_consent_texts_match_locale() {
        assert_eq!(text(Locale::Es, Msg::CodexConsentTitle), "Instalar Codex");
        assert_eq!(text(Locale::En, Msg::CodexConsentTitle), "Install Codex");
        assert_eq!(codex_consent_buttons(Locale::Es), ("Instalar", "Cancelar"));
        assert_eq!(codex_consent_buttons(Locale::En), ("Install", "Cancel"));
    }

    /// R6 (#66) para los mensajes de proveedores: el español nace de los
    /// literales actuales del backend, byte a byte.
    #[test]
    fn provider_messages_spanish_are_the_current_literals_verbatim() {
        let es = |msg| text(Locale::Es, msg);
        assert_eq!(
            es(Msg::CredentialsNotFound),
            "No encuentro credenciales en: {list}"
        );
        assert_eq!(es(Msg::PathNotFound), "No existe {path}");
        assert_eq!(
            es(Msg::CredentialsNotFoundAt),
            "No encuentro credenciales en {path}"
        );
        assert_eq!(
            es(Msg::CredentialsNotFoundDistro),
            "No encuentro credenciales en {distro}: {path}"
        );
        assert_eq!(es(Msg::CannotRead), "No puedo leer {path}: {error}");
        assert_eq!(es(Msg::InvalidJson), "JSON inválido en {path}: {error}");
        assert_eq!(es(Msg::SignInClaude), "Inicia sesión en Claude Code.");
        assert_eq!(
            es(Msg::SignInGemini),
            "Inicia sesión en Gemini CLI con tu cuenta de Google."
        );
        assert_eq!(es(Msg::SignInCodex), "Ejecuta «codex login».");
        assert_eq!(es(Msg::SignInGrok), "Ejecuta «grok login».");
        assert_eq!(
            es(Msg::CursorSessionNotFound),
            "No encuentro la sesión de Cursor en {path}. Inicia sesión en Cursor."
        );
        assert_eq!(
            es(Msg::CursorSessionExpired),
            "Sesión de Cursor caducada. Abre Cursor para renovarla."
        );
        assert_eq!(
            es(Msg::KeychainTimedOut),
            "La autorización del Keychain no se completó a tiempo. Concede el acceso a «Claude Code-credentials» y espera al próximo refresco."
        );
        assert_eq!(es(Msg::CursorNoSession), "Cursor no tiene sesión iniciada.");
        assert_eq!(
            es(Msg::ClaudeSessionExpired),
            "La sesión ha caducado. «Renovar sesión» abre Claude Code, que la renueva; Quorb se actualiza solo."
        );
        assert_eq!(
            es(Msg::ClaudeTokenRejected),
            "Token rechazado. «Renovar sesión» abre Claude Code para renovarlo; Quorb se actualiza solo."
        );
        assert_eq!(
            es(Msg::ClaudeNoOauth),
            "Credenciales sin «claudeAiOauth» (¿login con API key?)"
        );
        assert_eq!(
            es(Msg::CodexApiKeyOnly),
            "Codex está autenticado con API key, no con tu cuenta de ChatGPT. Ejecuta «codex login»."
        );
        assert_eq!(
            es(Msg::CodexNoTokens),
            "auth.json sin tokens. Ejecuta «codex login»."
        );
        assert_eq!(
            es(Msg::CodexSessionExpired),
            "Sesión caducada. Ejecuta «codex» para renovarla."
        );
        assert_eq!(
            es(Msg::GrokNoCredentials),
            "auth.json sin credenciales válidas. Ejecuta «grok login»."
        );
        assert_eq!(
            es(Msg::GrokSessionExpired),
            "Sesión caducada. Ejecuta «grok login» para renovarla."
        );
        assert_eq!(
            es(Msg::GeminiSessionExpired),
            "La sesión de Gemini CLI ha caducado. Ábrelo para renovarla."
        );
        assert_eq!(
            es(Msg::GeminiRefreshFailed),
            "Google no ha renovado la sesión de Gemini CLI. Ábrelo e inicia sesión de nuevo."
        );
        assert_eq!(
            es(Msg::GeminiSessionRejected),
            "Sesión de Gemini rechazada. Abre Gemini CLI para renovarla."
        );
    }

    /// S5.3 (review #272): la sustitución es de una sola pasada; un valor que
    /// contiene `{error}`, `{path}` o `{distro}` se inserta literal y nunca se
    /// vuelve a sustituir.
    #[test]
    fn placeholders_inside_values_are_inserted_literally() {
        assert_eq!(
            cannot_read(Locale::Es, "/tmp/{error}/creds.json", "boom"),
            "No puedo leer /tmp/{error}/creds.json: boom"
        );
        assert_eq!(
            invalid_json(Locale::En, "/tmp/{error}/creds.json", "boom"),
            "Invalid JSON in /tmp/{error}/creds.json: boom"
        );
        // El error externo también es literal: un `{path}` suyo no se toca.
        assert_eq!(
            cannot_read(Locale::Es, "/a", "fallo en {path}"),
            "No puedo leer /a: fallo en {path}"
        );
        assert_eq!(
            credentials_not_found_in_distro(Locale::Es, "Ub{path}untu", "/home/u/c.json"),
            "No encuentro credenciales en Ub{path}untu: /home/u/c.json"
        );
        assert_eq!(
            credentials_not_found_in_distro(Locale::En, "Ubuntu", "/home/{distro}/c.json"),
            "No credentials found in Ubuntu: /home/{distro}/c.json"
        );
    }

    /// Las plantillas con anclas `{…}` tienen las mismas anclas en ambos
    /// idiomas: una sustitución no puede quedarse a medias por locale.
    #[test]
    fn provider_message_templates_keep_same_anchors_in_both_locales() {
        fn anchors(s: &str) -> Vec<&str> {
            let mut found: Vec<&str> = s
                .match_indices('{')
                .filter_map(|(i, _)| s[i..].find('}').map(|e| &s[i + 1..i + e]))
                .collect();
            found.sort_unstable();
            found
        }
        for &msg in ALL_MSGS {
            let (es, en) = (text(Locale::Es, msg), text(Locale::En, msg));
            assert_eq!(anchors(es), anchors(en), "{msg:?} con anclas dispares");
        }
    }

    /// Mensajes de proveedor ensamblados: rutas y errores externos viajan
    /// literales; la frase propia respeta la locale.
    #[test]
    fn provider_messages_assemble_paths_and_errors_verbatim() {
        let path = "/home/u/.claude/.credentials.json";
        assert_eq!(
            credentials_not_found(Locale::Es, &format!("{path}, /var/c.json")),
            "No encuentro credenciales en: /home/u/.claude/.credentials.json, /var/c.json"
        );
        assert_eq!(
            credentials_not_found(Locale::En, &format!("{path}, /var/c.json")),
            "No credentials found in: /home/u/.claude/.credentials.json, /var/c.json"
        );
        assert_eq!(
            path_not_found(Locale::Es, path),
            "No existe /home/u/.claude/.credentials.json"
        );
        assert_eq!(
            path_not_found(Locale::En, path),
            "Path not found: /home/u/.claude/.credentials.json"
        );
        assert_eq!(
            credentials_not_found_at(Locale::Es, path),
            "No encuentro credenciales en /home/u/.claude/.credentials.json"
        );
        assert_eq!(
            credentials_not_found_in_distro(Locale::En, "Ubuntu", path),
            "No credentials found in Ubuntu: /home/u/.claude/.credentials.json"
        );
        assert_eq!(
            cannot_read(Locale::Es, path, "permiso denegado"),
            "No puedo leer /home/u/.claude/.credentials.json: permiso denegado"
        );
        assert_eq!(
            invalid_json(Locale::En, path, "EOF while parsing"),
            "Invalid JSON in /home/u/.claude/.credentials.json: EOF while parsing"
        );
        assert_eq!(
            cursor_session_not_found(Locale::Es, "C:/Users/u/state.vscdb"),
            "No encuentro la sesión de Cursor en C:/Users/u/state.vscdb. Inicia sesión en Cursor."
        );
        assert_eq!(
            cursor_session_not_found(Locale::En, "C:/Users/u/state.vscdb"),
            "Cursor session not found at C:/Users/u/state.vscdb. Sign in to Cursor."
        );
    }

    /// El mensaje ensamblado con la identidad estable ("Quorb", ".quorb") es el
    /// literal original byte a byte; en inglés se aplican las mismas
    /// sustituciones de canal y carpeta.
    #[test]
    fn codex_consent_message_applies_channel_and_home_dir() {
        assert_eq!(
            codex_consent_message(Locale::Es, "Quorb", ".quorb"),
            CODEX_CONSENT_MESSAGE_ES
        );
        // Con otro canal/carpeta (identidad ficticia, no la retirada Dev),
        // ambos textos sustituyen por las mismas anclas.
        for locale in [Locale::Es, Locale::En] {
            let msg = codex_consent_message(locale, "Quorb Beta", ".quorb-beta");
            assert!(
                !msg.contains("solo para Quorb."),
                "{locale:?}: canal sin sustituir"
            );
            assert!(
                !msg.contains("only for Quorb."),
                "{locale:?}: canal sin sustituir"
            );
            assert!(
                !msg.contains("~/.quorb/"),
                "{locale:?}: carpeta sin sustituir"
            );
            assert!(
                msg.contains("~/.quorb-beta/tools/"),
                "{locale:?}: carpeta sustituida"
            );
        }
        let en = codex_consent_message(Locale::En, "Quorb Beta", ".quorb-beta");
        assert!(
            en.contains("only for Quorb Beta."),
            "inglés sin canal sustituido"
        );
        assert!(
            en.contains("Install Codex now?"),
            "inglés sin pregunta final"
        );
    }
}
