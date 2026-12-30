//! El cliente del portal de atajos globales (`org.freedesktop.portal.GlobalShortcuts`).

mod app_id;
mod errors;
mod probe;

use std::future::Future;
use std::pin::Pin;

#[allow(dead_code)]
pub(crate) const DEFAULT_APP_ID: &str = "es.egdev.quorb";

#[allow(dead_code)]
pub(crate) type BoxFuture<'a, T> = Pin<Box<dyn Future<Output = T> + Send + 'a>>;

pub(crate) use errors::{
    is_app_info_missing, is_interface_missing, is_portal_absent, is_portal_rejection,
};
#[allow(unused_imports)]
pub(crate) use probe::PortalProbe;

#[cfg(test)]
pub(crate) use errors::test_errors;
