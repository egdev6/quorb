//! La sonda real del portal por D-Bus.

use crate::shortcuts::{ProbeOutcome, ShortcutProbe};

use super::app_id::{
    resolve_app_id, AppIdResolution, AshpdHostRegistry, DesktopEntryFs, HostRegistry,
    UserDesktopEntry,
};
use super::{is_interface_missing, is_portal_absent, BoxFuture};

const GLOBAL_SHORTCUTS_INTERFACE: &str = "org.freedesktop.portal.GlobalShortcuts";
const PORTAL_DESTINATION: &str = "org.freedesktop.portal.Desktop";
const PORTAL_PATH: &str = "/org/freedesktop/portal/desktop";

#[allow(dead_code)]
pub(crate) trait PortalProbeBackend: HostRegistry {
    fn global_shortcuts_version<'a>(&'a mut self) -> BoxFuture<'a, Result<u32, ashpd::Error>>;
}

#[allow(dead_code)]
pub(crate) async fn probe_portal_with(
    backend: &mut impl PortalProbeBackend,
    desktop: &mut impl DesktopEntryFs,
    app_id: &str,
) -> ProbeOutcome {
    // `Register` va primero: es la llamada que separa "no hay portal" de
    // "el portal rechazó el app-id".
    let app_id = match resolve_app_id(backend, desktop, app_id).await {
        AppIdResolution::State(state) => state,
        AppIdResolution::PortalAbsent => return ProbeOutcome::Absent,
        AppIdResolution::PortalUnknown => return ProbeOutcome::Unknown,
    };
    match backend.global_shortcuts_version().await {
        Ok(version) => ProbeOutcome::Present { version, app_id },
        Err(error) => classify_version_error(&error),
    }
}

fn classify_version_error(error: &ashpd::Error) -> ProbeOutcome {
    if is_portal_absent(error) || is_interface_missing(error, GLOBAL_SHORTCUTS_INTERFACE) {
        ProbeOutcome::Absent
    } else {
        ProbeOutcome::Unknown
    }
}

struct AshpdProbeBackend {
    registry: AshpdHostRegistry,
}

impl HostRegistry for AshpdProbeBackend {
    fn is_sandboxed(&self) -> bool {
        self.registry.is_sandboxed()
    }

    fn register<'a>(&'a mut self, app_id: &'a str) -> BoxFuture<'a, Result<(), ashpd::Error>> {
        self.registry.register(app_id)
    }
}

impl PortalProbeBackend for AshpdProbeBackend {
    fn global_shortcuts_version<'a>(&'a mut self) -> BoxFuture<'a, Result<u32, ashpd::Error>> {
        Box::pin(async move {
            let connection = self.registry.connection().clone();
            // `ashpd` colapsa todo fallo de `version` en v1: la propiedad leída
            // directo es la llamada real.
            let proxy: zbus::Proxy<'_> = zbus::proxy::Builder::new(&connection)
                .destination(PORTAL_DESTINATION)?
                .path(PORTAL_PATH)?
                .interface(GLOBAL_SHORTCUTS_INTERFACE)?
                .cache_properties(zbus::proxy::CacheProperties::No)
                .build()
                .await?;
            let version = proxy.get_property::<u32>("version").await?;
            Ok(version)
        })
    }
}

#[allow(dead_code)]
pub(crate) struct PortalProbe {
    app_id: String,
    desktop: UserDesktopEntry,
}

impl Default for PortalProbe {
    fn default() -> Self {
        Self::new(super::DEFAULT_APP_ID)
    }
}

#[allow(dead_code)]
impl PortalProbe {
    pub(crate) fn new(app_id: impl Into<String>) -> Self {
        Self {
            app_id: app_id.into(),
            desktop: UserDesktopEntry::from_env(),
        }
    }

    pub(crate) async fn probe_async(&mut self) -> ProbeOutcome {
        // Sin bus de sesión no se puede saber si el portal está: desconocido, nunca ausente.
        let Ok(connection) = zbus::Connection::session().await else {
            return ProbeOutcome::Unknown;
        };
        let mut backend = AshpdProbeBackend {
            registry: AshpdHostRegistry::from_connection(connection),
        };
        probe_portal_with(&mut backend, &mut self.desktop, &self.app_id).await
    }
}

impl ShortcutProbe for PortalProbe {
    fn probe(&mut self) -> ProbeOutcome {
        // El seam es síncrono y D-Bus asíncrono: el future corre en su hilo
        // y un pánico queda `Unknown`.
        std::thread::scope(|scope| {
            scope
                .spawn(|| tauri::async_runtime::block_on(self.probe_async()))
                .join()
                .unwrap_or(ProbeOutcome::Unknown)
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::portal::app_id::test_support::FakeDesktopEntry;
    use crate::portal::test_errors;
    use crate::shortcuts::AppIdState;
    use futures::executor::block_on;
    use std::collections::VecDeque;

    const APP_ID: &str = "es.egdev.quorb";

    struct FakeBackend {
        sandboxed: bool,
        register_results: VecDeque<Result<(), ashpd::Error>>,
        version_results: VecDeque<Result<u32, ashpd::Error>>,
        calls: Vec<&'static str>,
        registered: Vec<String>,
    }

    impl FakeBackend {
        fn new(
            sandboxed: bool,
            register_results: Vec<Result<(), ashpd::Error>>,
            version_results: Vec<Result<u32, ashpd::Error>>,
        ) -> Self {
            Self {
                sandboxed,
                register_results: register_results.into(),
                version_results: version_results.into(),
                calls: vec![],
                registered: vec![],
            }
        }
    }

    impl HostRegistry for FakeBackend {
        fn is_sandboxed(&self) -> bool {
            self.sandboxed
        }

        fn register<'a>(&'a mut self, app_id: &'a str) -> BoxFuture<'a, Result<(), ashpd::Error>> {
            self.calls.push("register");
            self.registered.push(app_id.to_owned());
            let result = self.register_results.pop_front().unwrap_or(Ok(()));
            Box::pin(futures::future::ready(result))
        }
    }

    impl PortalProbeBackend for FakeBackend {
        fn global_shortcuts_version<'a>(&'a mut self) -> BoxFuture<'a, Result<u32, ashpd::Error>> {
            self.calls.push("version");
            let result = self
                .version_results
                .pop_front()
                .expect("the probe reads the version once per run");
            Box::pin(futures::future::ready(result))
        }
    }

    fn probe(backend: &mut FakeBackend, app_id: &str) -> ProbeOutcome {
        let mut desktop = FakeDesktopEntry::new();
        block_on(probe_portal_with(backend, &mut desktop, app_id))
    }

    fn not_allowed(message: &str) -> ashpd::Error {
        ashpd::Error::Portal(ashpd::PortalError::NotAllowed(message.to_owned()))
    }

    #[test]
    fn present_reports_the_version_and_the_resolved_app_id() {
        let mut backend = FakeBackend::new(false, vec![Ok(())], vec![Ok(2)]);
        let outcome = probe(&mut backend, APP_ID);
        assert_eq!(
            outcome,
            ProbeOutcome::Present {
                version: 2,
                app_id: AppIdState::Resolved
            }
        );
        assert_eq!(backend.calls, vec!["register", "version"]);
        assert_eq!(backend.registered, vec![APP_ID.to_owned()]);
    }

    #[test]
    fn the_real_missing_app_info_shape_installs_the_entry_and_retries_once() {
        let error: ashpd::Error = test_errors::method_error(
            "org.freedesktop.portal.Error.Failed",
            "Could not register app ID: App info not found for 'es.egdev.quorb'",
        )
        .into();
        let mut backend = FakeBackend::new(false, vec![Err(error), Ok(())], vec![Ok(2)]);
        let mut desktop = FakeDesktopEntry::new();
        let outcome = block_on(probe_portal_with(&mut backend, &mut desktop, APP_ID));
        assert_eq!(
            outcome,
            ProbeOutcome::Present {
                version: 2,
                app_id: AppIdState::Resolved
            }
        );
        assert_eq!(desktop.writes.len(), 1);
        assert_eq!(backend.calls, vec!["register", "register", "version"]);
    }

    #[test]
    fn the_real_register_rejection_shape_reports_rejected() {
        let error: ashpd::Error = test_errors::method_error(
            "org.freedesktop.portal.Error.NotAllowed",
            "permission denied",
        )
        .into();
        let mut backend = FakeBackend::new(false, vec![Err(error)], vec![Ok(2)]);
        let outcome = probe(&mut backend, APP_ID);
        assert_eq!(
            outcome,
            ProbeOutcome::Present {
                version: 2,
                app_id: AppIdState::Rejected
            }
        );
        assert_ne!(outcome, ProbeOutcome::Unknown);
        assert_eq!(backend.calls, vec!["register", "version"]);
    }

    #[test]
    fn register_rejection_still_reports_the_portal_as_present() {
        let mut backend = FakeBackend::new(
            false,
            vec![Err(not_allowed("permission denied"))],
            vec![Ok(1)],
        );
        let outcome = probe(&mut backend, APP_ID);
        assert_eq!(
            outcome,
            ProbeOutcome::Present {
                version: 1,
                app_id: AppIdState::Rejected
            }
        );
        assert_ne!(outcome, ProbeOutcome::Absent);
        assert_ne!(outcome, ProbeOutcome::Unknown);
        assert_eq!(backend.calls, vec!["register", "version"]);
    }

    #[test]
    fn missing_app_info_creates_the_entry_and_retries_register_once() {
        let mut backend = FakeBackend::new(
            false,
            vec![Err(test_errors::app_info_not_found()), Ok(())],
            vec![Ok(2)],
        );
        let mut desktop = FakeDesktopEntry::new();
        let outcome = block_on(probe_portal_with(&mut backend, &mut desktop, APP_ID));
        assert_eq!(
            outcome,
            ProbeOutcome::Present {
                version: 2,
                app_id: AppIdState::Resolved
            }
        );
        assert_eq!(backend.calls, vec!["register", "register", "version"]);
        assert_eq!(
            backend.registered,
            vec![APP_ID.to_owned(), APP_ID.to_owned()]
        );
        assert_eq!(desktop.writes.len(), 1);
        let (path, contents) = &desktop.writes[0];
        assert_eq!(
            path,
            &std::path::PathBuf::from(format!(
                "/home/user/.local/share/applications/{APP_ID}.desktop"
            ))
        );
        assert!(contents.contains("NoDisplay=true"));
    }

    #[test]
    fn empty_app_id_is_present_with_a_missing_app_id() {
        let mut backend = FakeBackend::new(false, vec![Ok(())], vec![Ok(1)]);
        let outcome = probe(&mut backend, "  ");
        assert_eq!(
            outcome,
            ProbeOutcome::Present {
                version: 1,
                app_id: AppIdState::Missing
            }
        );
        assert_eq!(backend.calls, vec!["version"]);
        assert!(backend.registered.is_empty());
    }

    #[test]
    fn portal_without_registry_is_present_with_registry_unavailable() {
        let mut backend = FakeBackend::new(
            false,
            vec![Err(test_errors::portal_not_found_for(
                "org.freedesktop.host.portal.Registry",
            ))],
            vec![Ok(2)],
        );
        assert_eq!(
            probe(&mut backend, APP_ID),
            ProbeOutcome::Present {
                version: 2,
                app_id: AppIdState::RegistryUnavailable
            }
        );
    }

    #[test]
    fn missing_portal_on_register_is_absent_and_never_reads_the_version() {
        for error in [
            test_errors::service_unknown(),
            test_errors::name_has_no_owner(),
        ] {
            let mut backend = FakeBackend::new(false, vec![Err(error)], vec![Ok(4)]);
            let mut desktop = FakeDesktopEntry::new();
            let outcome = block_on(probe_portal_with(&mut backend, &mut desktop, APP_ID));
            assert_eq!(outcome, ProbeOutcome::Absent);
            assert_eq!(backend.calls, vec!["register"]);
            assert!(desktop.writes.is_empty());
        }
    }

    #[test]
    fn missing_portal_on_the_version_read_is_absent() {
        let mut backend = FakeBackend::new(true, vec![], vec![Err(test_errors::service_unknown())]);
        let outcome = probe(&mut backend, APP_ID);
        assert_eq!(outcome, ProbeOutcome::Absent);
        assert_eq!(backend.calls, vec!["version"]);
        assert!(backend.registered.is_empty());
    }

    #[test]
    fn portal_without_the_global_shortcuts_interface_is_absent() {
        for error in [
            test_errors::portal_not_found_for("org.freedesktop.portal.GlobalShortcuts"),
            test_errors::unknown_method(),
            test_errors::unknown_interface(),
            test_errors::invalid_args_for("org.freedesktop.portal.GlobalShortcuts"),
        ] {
            let mut backend = FakeBackend::new(true, vec![], vec![Err(error)]);
            assert_eq!(probe(&mut backend, APP_ID), ProbeOutcome::Absent);
        }
    }

    #[test]
    fn other_version_failures_are_unknown_never_absent() {
        let mut backend = FakeBackend::new(
            true,
            vec![],
            vec![Err(ashpd::Error::Zbus(zbus::Error::Failure(
                "connection dropped".into(),
            )))],
        );
        let outcome = probe(&mut backend, APP_ID);
        assert_eq!(outcome, ProbeOutcome::Unknown);
        assert_ne!(outcome, ProbeOutcome::Absent);
    }

    #[test]
    fn probing_again_re_registers_and_does_not_keep_the_previous_state() {
        let mut backend = FakeBackend::new(
            false,
            vec![Err(not_allowed("permission denied")), Ok(())],
            vec![Ok(1), Ok(2)],
        );
        assert_eq!(
            probe(&mut backend, APP_ID),
            ProbeOutcome::Present {
                version: 1,
                app_id: AppIdState::Rejected
            }
        );
        assert_eq!(
            probe(&mut backend, APP_ID),
            ProbeOutcome::Present {
                version: 2,
                app_id: AppIdState::Resolved
            }
        );
        assert_eq!(
            backend.calls,
            vec!["register", "version", "register", "version"]
        );
    }
}
