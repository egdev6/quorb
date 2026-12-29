//! El app-id de la sesión del portal y el `.desktop` que el compositor exige.

use std::ffi::OsStr;
use std::io::Write;
use std::path::{Path, PathBuf};

use crate::shortcuts::AppIdState;

use super::{
    is_app_info_missing, is_interface_missing, is_portal_absent, is_portal_rejection, BoxFuture,
};

const REGISTRY_INTERFACE: &str = "org.freedesktop.host.portal.Registry";

#[allow(dead_code)]
pub(crate) trait HostRegistry {
    fn is_sandboxed(&self) -> bool;

    fn register<'a>(&'a mut self, app_id: &'a str) -> BoxFuture<'a, Result<(), ashpd::Error>>;
}

#[allow(dead_code)]
pub(crate) trait DesktopEntryFs {
    fn entry_path(&self, app_id: &str) -> Option<PathBuf>;

    fn entry_exists(&self, path: &Path) -> bool;

    fn create_entry(&mut self, path: &Path, contents: &str) -> Result<(), String>;

    fn exec_path(&self) -> Option<String>;
}

fn desktop_entry_path(data_dir: &Path, app_id: &str) -> Option<PathBuf> {
    let safe = !app_id.is_empty()
        && app_id != "."
        && app_id != ".."
        && !app_id.chars().any(|ch| matches!(ch, '/' | '\\' | '\0'));
    safe.then(|| {
        data_dir
            .join("applications")
            .join(format!("{app_id}.desktop"))
    })
}

#[allow(dead_code)]
pub(crate) fn user_data_dir(
    xdg_data_home: Option<&OsStr>,
    home: Option<&OsStr>,
) -> Option<PathBuf> {
    if let Some(value) = xdg_data_home.filter(|value| !value.is_empty()) {
        let path = PathBuf::from(value);
        // Un `XDG_DATA_HOME` relativo se ignora, como pide la especificación.
        if path.is_absolute() {
            return Some(path);
        }
    }
    let home = home.filter(|value| !value.is_empty())?;
    Some(PathBuf::from(home).join(".local").join("share"))
}

#[allow(dead_code)]
pub(crate) fn desktop_exec_path(
    appimage: Option<&OsStr>,
    current_exe: Option<&Path>,
) -> Option<String> {
    // En AppImage `current_exe()` está dentro del montaje temporal: sirve `$APPIMAGE`.
    if let Some(appimage) = appimage.filter(|value| !value.is_empty()) {
        return Some(PathBuf::from(appimage).to_string_lossy().into_owned());
    }
    current_exe
        .filter(|path| !path.as_os_str().is_empty())
        .map(|path| path.to_string_lossy().into_owned())
}

fn needs_exec_quoting(exec: &str) -> bool {
    exec.is_empty()
        || exec.chars().any(|ch| {
            ch.is_whitespace()
                || matches!(
                    ch,
                    '"' | '\''
                        | '\\'
                        | '>'
                        | '<'
                        | '~'
                        | '|'
                        | '&'
                        | ';'
                        | '$'
                        | '*'
                        | '?'
                        | '#'
                        | '('
                        | ')'
                        | '`'
                )
        })
}

fn quote_exec(exec: &str) -> String {
    if !needs_exec_quoting(exec) {
        return exec.to_owned();
    }
    let escaped = exec
        .replace('\\', "\\\\")
        .replace('"', "\\\"")
        .replace('`', "\\`")
        .replace('$', "\\$");
    format!("\"{escaped}\"")
}

#[allow(dead_code)]
pub(crate) fn desktop_entry_contents(exec: &str) -> String {
    format!(
        "[Desktop Entry]\nType=Application\nName=Quorb\nExec={}\nIcon=quorb\nTerminal=false\nNoDisplay=true\nCategories=Utility;\n",
        quote_exec(exec)
    )
}

#[allow(dead_code)]
pub(crate) struct UserDesktopEntry {
    data_dir: Option<PathBuf>,
    exec: Option<String>,
}

impl UserDesktopEntry {
    pub(crate) fn from_env() -> Self {
        let data_dir = user_data_dir(
            std::env::var_os("XDG_DATA_HOME").as_deref(),
            std::env::var_os("HOME").as_deref(),
        );
        let current_exe = std::env::current_exe().ok();
        let exec = desktop_exec_path(
            std::env::var_os("APPIMAGE").as_deref(),
            current_exe.as_deref(),
        );
        Self { data_dir, exec }
    }

    #[cfg(test)]
    pub(crate) fn with_paths(data_dir: Option<PathBuf>, exec: Option<String>) -> Self {
        Self { data_dir, exec }
    }
}

impl DesktopEntryFs for UserDesktopEntry {
    fn entry_path(&self, app_id: &str) -> Option<PathBuf> {
        self.data_dir
            .as_deref()
            .and_then(|data_dir| desktop_entry_path(data_dir, app_id))
    }

    fn entry_exists(&self, path: &Path) -> bool {
        path.exists()
    }

    fn create_entry(&mut self, path: &Path, contents: &str) -> Result<(), String> {
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent).map_err(|error| error.to_string())?;
        }
        match std::fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(path)
        {
            Ok(mut file) => file
                .write_all(contents.as_bytes())
                .map_err(|error| error.to_string()),
            Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => Ok(()),
            Err(error) => Err(error.to_string()),
        }
    }

    fn exec_path(&self) -> Option<String> {
        self.exec.clone()
    }
}

#[allow(dead_code)]
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum AppIdResolution {
    State(AppIdState),
    PortalAbsent,
    PortalUnknown,
}

fn ensure_desktop_entry(desktop: &mut impl DesktopEntryFs, app_id: &str) -> Result<(), String> {
    let Some(path) = desktop.entry_path(app_id) else {
        return Err("no user data directory for the app-id desktop entry".to_owned());
    };
    if desktop.entry_exists(&path) {
        return Ok(());
    }
    let Some(exec) = desktop.exec_path() else {
        return Err("no stable executable path for the app-id desktop entry".to_owned());
    };
    desktop.create_entry(&path, &desktop_entry_contents(&exec))
}

#[allow(dead_code)]
pub(crate) async fn resolve_app_id(
    registry: &mut impl HostRegistry,
    desktop: &mut impl DesktopEntryFs,
    app_id: &str,
) -> AppIdResolution {
    if app_id.trim().is_empty() {
        return AppIdResolution::State(AppIdState::Missing);
    }
    if registry.is_sandboxed() {
        // En Flatpak/Snap el portal deduce el app id del sandbox y `Register` no aplica.
        return AppIdResolution::State(AppIdState::Resolved);
    }
    match registry.register(app_id).await {
        Ok(()) => AppIdResolution::State(AppIdState::Resolved),
        Err(error) if is_app_info_missing(&error) => {
            if let Err(error) = ensure_desktop_entry(desktop, app_id) {
                eprintln!("Could not install the app-id desktop entry: {error}");
                return AppIdResolution::State(AppIdState::Rejected);
            }
            // Un solo reintento: un segundo fallo deja el app-id rechazado, sin bucle.
            match registry.register(app_id).await {
                Ok(()) => AppIdResolution::State(AppIdState::Resolved),
                Err(error) => {
                    eprintln!(
                        "Portal app-id Register failed again after installing the desktop entry: {error}"
                    );
                    AppIdResolution::State(AppIdState::Rejected)
                }
            }
        }
        Err(error) => classify_register_error(&error),
    }
}

fn classify_register_error(error: &ashpd::Error) -> AppIdResolution {
    if is_portal_absent(error) {
        return AppIdResolution::PortalAbsent;
    }
    if is_interface_missing(error, REGISTRY_INTERFACE) {
        return AppIdResolution::State(AppIdState::RegistryUnavailable);
    }
    if is_portal_rejection(error) {
        return AppIdResolution::State(AppIdState::Rejected);
    }
    AppIdResolution::PortalUnknown
}

#[allow(dead_code)]
pub(crate) struct AshpdHostRegistry {
    connection: zbus::Connection,
}

impl AshpdHostRegistry {
    pub(crate) fn from_connection(connection: zbus::Connection) -> Self {
        Self { connection }
    }

    pub(crate) fn connection(&self) -> &zbus::Connection {
        &self.connection
    }
}

impl HostRegistry for AshpdHostRegistry {
    fn is_sandboxed(&self) -> bool {
        ashpd::is_sandboxed()
    }

    fn register<'a>(&'a mut self, app_id: &'a str) -> BoxFuture<'a, Result<(), ashpd::Error>> {
        Box::pin(async move {
            let app_id: ashpd::AppID = app_id.parse()?;
            ashpd::register_host_app_with_connection(self.connection.clone(), app_id).await
        })
    }
}

#[cfg(test)]
pub(crate) mod test_support {
    use super::DesktopEntryFs;
    use std::path::{Path, PathBuf};

    /// Doble del sistema de archivos: registra cada escritura y nunca toca el home real.
    pub(crate) struct FakeDesktopEntry {
        pub(crate) data_dir: Option<PathBuf>,
        pub(crate) exec: Option<String>,
        pub(crate) exists: bool,
        pub(crate) writes: Vec<(PathBuf, String)>,
        pub(crate) write_error: Option<String>,
    }

    impl FakeDesktopEntry {
        pub(crate) fn new() -> Self {
            Self {
                data_dir: Some(PathBuf::from("/home/user/.local/share")),
                exec: Some("/usr/bin/quorb".to_owned()),
                exists: false,
                writes: vec![],
                write_error: None,
            }
        }

        pub(crate) fn existing() -> Self {
            Self {
                exists: true,
                ..Self::new()
            }
        }

        pub(crate) fn failing_write(message: &str) -> Self {
            Self {
                write_error: Some(message.to_owned()),
                ..Self::new()
            }
        }

        pub(crate) fn without_data_dir() -> Self {
            Self {
                data_dir: None,
                ..Self::new()
            }
        }
    }

    impl DesktopEntryFs for FakeDesktopEntry {
        fn entry_path(&self, app_id: &str) -> Option<PathBuf> {
            self.data_dir
                .as_ref()
                .map(|dir| dir.join("applications").join(format!("{app_id}.desktop")))
        }

        fn entry_exists(&self, _path: &Path) -> bool {
            self.exists
        }

        fn create_entry(&mut self, path: &Path, contents: &str) -> Result<(), String> {
            self.writes.push((path.to_path_buf(), contents.to_owned()));
            match &self.write_error {
                Some(error) => Err(error.clone()),
                None => Ok(()),
            }
        }

        fn exec_path(&self) -> Option<String> {
            self.exec.clone()
        }
    }
}

#[cfg(test)]
mod tests {
    use super::test_support::FakeDesktopEntry;
    use super::*;
    use crate::portal::test_errors;
    use futures::executor::block_on;
    use std::collections::VecDeque;
    use std::ffi::{OsStr, OsString};
    use std::path::{Path, PathBuf};

    const APP_ID: &str = "es.egdev.quorb";

    struct FakeRegistry {
        sandboxed: bool,
        results: VecDeque<Result<(), ashpd::Error>>,
        registered: Vec<String>,
    }

    impl FakeRegistry {
        fn new(sandboxed: bool, results: Vec<Result<(), ashpd::Error>>) -> Self {
            Self {
                sandboxed,
                results: results.into(),
                registered: vec![],
            }
        }

        fn accepting() -> Self {
            Self::new(false, vec![Ok(())])
        }
    }

    impl HostRegistry for FakeRegistry {
        fn is_sandboxed(&self) -> bool {
            self.sandboxed
        }

        fn register<'a>(&'a mut self, app_id: &'a str) -> BoxFuture<'a, Result<(), ashpd::Error>> {
            self.registered.push(app_id.to_owned());
            let result = self.results.pop_front().unwrap_or(Ok(()));
            Box::pin(futures::future::ready(result))
        }
    }

    fn resolve(
        registry: &mut FakeRegistry,
        desktop: &mut impl DesktopEntryFs,
        app_id: &str,
    ) -> AppIdResolution {
        block_on(resolve_app_id(registry, desktop, app_id))
    }

    fn not_allowed(message: &str) -> ashpd::Error {
        ashpd::Error::Portal(ashpd::PortalError::NotAllowed(message.to_owned()))
    }

    struct TempRoot {
        path: PathBuf,
    }

    impl TempRoot {
        fn new(tag: &str) -> Self {
            let nonce = std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos();
            let path = std::env::temp_dir().join(format!(
                "quorb-portal-desktop-{tag}-{}-{nonce}",
                std::process::id()
            ));
            std::fs::create_dir_all(&path).unwrap();
            Self { path }
        }
    }

    impl Drop for TempRoot {
        fn drop(&mut self) {
            let _ = std::fs::remove_dir_all(&self.path);
        }
    }

    #[test]
    fn empty_app_id_is_missing_and_never_calls_register() {
        let mut registry = FakeRegistry::accepting();
        let mut desktop = FakeDesktopEntry::new();
        assert_eq!(
            resolve(&mut registry, &mut desktop, ""),
            AppIdResolution::State(AppIdState::Missing)
        );
        assert!(registry.registered.is_empty());
        assert!(desktop.writes.is_empty());
    }

    #[test]
    fn register_success_resolves_the_app_id() {
        let mut registry = FakeRegistry::accepting();
        let mut desktop = FakeDesktopEntry::new();
        let resolution = resolve(&mut registry, &mut desktop, APP_ID);
        assert_eq!(resolution, AppIdResolution::State(AppIdState::Resolved));
        assert_eq!(registry.registered, vec![APP_ID.to_owned()]);
        assert!(desktop.writes.is_empty());
    }

    #[test]
    fn register_rejection_is_rejected_not_resolved() {
        let rejections = [
            not_allowed("permission denied"),
            test_errors::portal_failed(),
            test_errors::portal_not_found_error(),
            test_errors::portal_invalid_argument(),
            test_errors::portal_exist(),
            ashpd::Error::InvalidAppID,
        ];
        for error in rejections {
            let mut registry = FakeRegistry::new(false, vec![Err(error)]);
            let mut desktop = FakeDesktopEntry::new();
            let resolution = resolve(&mut registry, &mut desktop, APP_ID);
            assert_eq!(resolution, AppIdResolution::State(AppIdState::Rejected));
            assert!(!AppIdState::Rejected.is_resolved());
            assert_eq!(registry.registered.len(), 1);
            assert!(desktop.writes.is_empty());
        }
    }

    #[test]
    fn the_real_registry_error_shape_installs_the_entry_and_retries_once() {
        let error: ashpd::Error = test_errors::method_error(
            "org.freedesktop.portal.Error.Failed",
            "Could not register app ID: App info not found for 'es.egdev.quorb'",
        )
        .into();
        let mut registry = FakeRegistry::new(false, vec![Err(error), Ok(())]);
        let mut desktop = FakeDesktopEntry::new();
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Resolved)
        );
        assert_eq!(desktop.writes.len(), 1);
        assert_eq!(registry.registered.len(), 2);
    }

    #[test]
    fn a_real_registry_rejection_is_rejected_not_unknown() {
        for name in [
            "org.freedesktop.portal.Error.Failed",
            "org.freedesktop.portal.Error.NotAllowed",
            "org.freedesktop.portal.Error.NotFound",
            "org.freedesktop.portal.Error.InvalidArgument",
            "org.freedesktop.portal.Error.Exist",
        ] {
            let error: ashpd::Error = test_errors::method_error(name, "permission denied").into();
            let mut registry = FakeRegistry::new(false, vec![Err(error)]);
            let mut desktop = FakeDesktopEntry::new();
            let resolution = resolve(&mut registry, &mut desktop, APP_ID);
            assert_eq!(
                resolution,
                AppIdResolution::State(AppIdState::Rejected),
                "{name} is a real registry rejection, not unknown"
            );
            assert_ne!(resolution, AppIdResolution::PortalUnknown);
            assert_eq!(registry.registered.len(), 1);
            assert!(desktop.writes.is_empty());
        }
    }

    #[test]
    fn missing_app_info_creates_the_entry_and_retries_register_once() {
        let mut registry =
            FakeRegistry::new(false, vec![Err(test_errors::portal_not_allowed()), Ok(())]);
        let mut desktop = FakeDesktopEntry::new();
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Resolved)
        );
        assert_eq!(
            registry.registered,
            vec![APP_ID.to_owned(), APP_ID.to_owned()]
        );
        assert_eq!(desktop.writes.len(), 1);
        let (path, contents) = &desktop.writes[0];
        assert_eq!(
            path,
            &PathBuf::from(format!(
                "/home/user/.local/share/applications/{APP_ID}.desktop"
            ))
        );
        assert_eq!(contents, &desktop_entry_contents("/usr/bin/quorb"));
    }

    #[test]
    fn existing_desktop_entry_is_not_rewritten_and_register_still_retries_once() {
        let mut registry =
            FakeRegistry::new(false, vec![Err(test_errors::portal_not_allowed()), Ok(())]);
        let mut desktop = FakeDesktopEntry::existing();
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Resolved)
        );
        assert!(desktop.writes.is_empty());
        assert_eq!(registry.registered.len(), 2);
    }

    #[test]
    fn register_failure_for_another_reason_never_writes_the_entry() {
        for error in [
            test_errors::portal_failed(),
            not_allowed("permission denied"),
        ] {
            let mut registry = FakeRegistry::new(false, vec![Err(error)]);
            let mut desktop = FakeDesktopEntry::new();
            assert_eq!(
                resolve(&mut registry, &mut desktop, APP_ID),
                AppIdResolution::State(AppIdState::Rejected)
            );
            assert!(desktop.writes.is_empty());
            assert_eq!(registry.registered.len(), 1);
        }
    }

    #[test]
    fn write_failure_leaves_the_app_id_rejected_without_retrying_register() {
        let mut registry =
            FakeRegistry::new(false, vec![Err(test_errors::portal_not_allowed()), Ok(())]);
        let mut desktop = FakeDesktopEntry::failing_write("read-only home");
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Rejected)
        );
        assert_eq!(desktop.writes.len(), 1);
        assert_eq!(registry.registered.len(), 1);
    }

    #[test]
    fn missing_data_dir_is_a_rejected_write_failure_without_retrying_register() {
        let mut registry =
            FakeRegistry::new(false, vec![Err(test_errors::portal_not_allowed()), Ok(())]);
        let mut desktop = FakeDesktopEntry::without_data_dir();
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Rejected)
        );
        assert!(desktop.writes.is_empty());
        assert_eq!(registry.registered.len(), 1);
    }

    #[test]
    fn retry_failure_stays_rejected_after_a_single_retry_never_a_loop() {
        let mut registry = FakeRegistry::new(
            false,
            vec![
                Err(test_errors::portal_not_allowed()),
                Err(test_errors::portal_not_allowed()),
                Ok(()),
            ],
        );
        let mut desktop = FakeDesktopEntry::new();
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Rejected)
        );
        assert_eq!(registry.registered.len(), 2);
        assert_eq!(desktop.writes.len(), 1);
    }

    #[test]
    fn portal_without_registry_is_registry_unavailable() {
        let missing = [
            test_errors::portal_not_found_for("org.freedesktop.host.portal.Registry"),
            test_errors::unknown_method(),
            test_errors::unknown_interface(),
        ];
        for error in missing {
            let mut registry = FakeRegistry::new(false, vec![Err(error)]);
            let mut desktop = FakeDesktopEntry::new();
            let resolution = resolve(&mut registry, &mut desktop, APP_ID);
            assert_eq!(
                resolution,
                AppIdResolution::State(AppIdState::RegistryUnavailable)
            );
            assert!(!AppIdState::RegistryUnavailable.is_resolved());
            assert!(desktop.writes.is_empty());
        }
    }

    #[test]
    fn missing_portal_on_register_is_absent_not_rejected_and_writes_nothing() {
        for error in [
            test_errors::service_unknown(),
            test_errors::name_has_no_owner(),
        ] {
            let mut registry = FakeRegistry::new(false, vec![Err(error)]);
            let mut desktop = FakeDesktopEntry::new();
            let resolution = resolve(&mut registry, &mut desktop, APP_ID);
            assert_eq!(resolution, AppIdResolution::PortalAbsent);
            assert_ne!(resolution, AppIdResolution::State(AppIdState::Rejected));
            assert!(desktop.writes.is_empty());
        }
    }

    #[test]
    fn other_register_failures_are_unknown() {
        let failures = [
            ashpd::Error::Zbus(zbus::Error::Failure("connection dropped".into())),
            ashpd::Error::Portal(ashpd::PortalError::Cancelled("cancelled".into())),
        ];
        for error in failures {
            let mut registry = FakeRegistry::new(false, vec![Err(error)]);
            let mut desktop = FakeDesktopEntry::new();
            assert_eq!(
                resolve(&mut registry, &mut desktop, APP_ID),
                AppIdResolution::PortalUnknown
            );
            assert!(desktop.writes.is_empty());
        }
    }

    #[test]
    fn sandboxed_app_never_calls_register_and_is_not_resolved_by_a_skipped_call() {
        let mut registry = FakeRegistry::new(true, vec![Err(test_errors::portal_not_allowed())]);
        let mut desktop = FakeDesktopEntry::new();
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Resolved)
        );
        assert!(registry.registered.is_empty());
        assert!(desktop.writes.is_empty());
    }

    #[test]
    fn resolving_again_calls_register_again() {
        let mut registry =
            FakeRegistry::new(false, vec![Err(test_errors::service_unknown()), Ok(())]);
        let mut desktop = FakeDesktopEntry::new();
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::PortalAbsent
        );
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Resolved)
        );
        assert_eq!(registry.registered.len(), 2);
        assert!(desktop.writes.is_empty());
    }

    #[test]
    fn entry_is_created_only_under_the_data_dir_applications_with_the_app_id_name() {
        let root = TempRoot::new("create");
        let mut registry =
            FakeRegistry::new(false, vec![Err(test_errors::portal_not_allowed()), Ok(())]);
        let mut desktop = UserDesktopEntry::with_paths(
            Some(root.path.clone()),
            Some("/usr/bin/quorb".to_owned()),
        );
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Resolved)
        );
        let applications = root.path.join("applications");
        let entry = applications.join(format!("{APP_ID}.desktop"));
        assert_eq!(
            std::fs::read_to_string(&entry).unwrap(),
            desktop_entry_contents("/usr/bin/quorb")
        );
        let root_entries: Vec<OsString> = std::fs::read_dir(&root.path)
            .unwrap()
            .map(|entry| entry.unwrap().file_name())
            .collect();
        assert_eq!(root_entries, vec![OsString::from("applications")]);
        let application_entries: Vec<OsString> = std::fs::read_dir(&applications)
            .unwrap()
            .map(|entry| entry.unwrap().file_name())
            .collect();
        assert_eq!(
            application_entries,
            vec![OsString::from(format!("{APP_ID}.desktop"))]
        );
    }

    #[test]
    fn existing_entry_on_disk_is_left_byte_for_byte_untouched() {
        let root = TempRoot::new("existing");
        let applications = root.path.join("applications");
        std::fs::create_dir_all(&applications).unwrap();
        let entry = applications.join(format!("{APP_ID}.desktop"));
        std::fs::write(&entry, "[Desktop Entry]\nName=Keep me\n").unwrap();
        let mut registry =
            FakeRegistry::new(false, vec![Err(test_errors::portal_not_allowed()), Ok(())]);
        let mut desktop = UserDesktopEntry::with_paths(
            Some(root.path.clone()),
            Some("/usr/bin/quorb".to_owned()),
        );
        assert_eq!(
            resolve(&mut registry, &mut desktop, APP_ID),
            AppIdResolution::State(AppIdState::Resolved)
        );
        assert_eq!(
            std::fs::read_to_string(&entry).unwrap(),
            "[Desktop Entry]\nName=Keep me\n"
        );
        assert_eq!(registry.registered.len(), 2);
    }

    #[test]
    fn data_dir_prefers_xdg_data_home_and_falls_back_to_home() {
        let home = OsStr::new("/home/user");
        assert_eq!(
            user_data_dir(Some(OsStr::new("/custom/data")), Some(home)),
            Some(PathBuf::from("/custom/data"))
        );
        assert_eq!(
            user_data_dir(None, Some(home)),
            Some(PathBuf::from("/home/user/.local/share"))
        );
        assert_eq!(
            user_data_dir(Some(OsStr::new("")), Some(home)),
            Some(PathBuf::from("/home/user/.local/share"))
        );
        assert_eq!(
            user_data_dir(Some(OsStr::new("relative/path")), Some(home)),
            Some(PathBuf::from("/home/user/.local/share"))
        );
        assert_eq!(user_data_dir(None, None), None);
    }

    #[test]
    fn appimage_uses_the_outer_appimage_path_and_normal_installs_use_current_exe() {
        assert_eq!(
            desktop_exec_path(
                Some(OsStr::new("/home/user/Apps/Quorb.AppImage")),
                Some(Path::new("/tmp/.mount_Quorb123/usr/bin/quorb")),
            ),
            Some("/home/user/Apps/Quorb.AppImage".to_owned())
        );
        assert_eq!(
            desktop_exec_path(None, Some(Path::new("/usr/bin/quorb"))),
            Some("/usr/bin/quorb".to_owned())
        );
        assert_eq!(
            desktop_exec_path(Some(OsStr::new("")), Some(Path::new("/usr/bin/quorb"))),
            Some("/usr/bin/quorb".to_owned())
        );
        assert_eq!(desktop_exec_path(None, None), None);
    }

    #[test]
    fn desktop_entry_contents_are_minimal_valid_and_hidden_from_menus() {
        assert_eq!(
            desktop_entry_contents("/usr/bin/quorb"),
            "[Desktop Entry]\n\
             Type=Application\n\
             Name=Quorb\n\
             Exec=/usr/bin/quorb\n\
             Icon=quorb\n\
             Terminal=false\n\
             NoDisplay=true\n\
             Categories=Utility;\n"
        );
        let spaced = desktop_entry_contents("/home/a b/Quorb.AppImage");
        assert!(
            spaced.contains("Exec=\"/home/a b/Quorb.AppImage\"\n"),
            "a path with spaces is quoted in Exec: {spaced}"
        );
    }
}
