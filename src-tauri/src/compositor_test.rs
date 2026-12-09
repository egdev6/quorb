use std::time::{Duration, Instant};

use crate::compositor::run_bounded;

#[cfg(unix)]
#[test]
fn a_compositor_probe_that_does_not_answer_degrades_to_none_within_its_bound() {
    let started = Instant::now();
    let out = run_bounded("sleep", &["5"], Duration::from_millis(100));
    let elapsed = started.elapsed();
    assert_eq!(out, None);
    assert!(
        elapsed < Duration::from_secs(2),
        "the probe must not wait for a compositor that does not answer (took {elapsed:?})"
    );
}

#[cfg(unix)]
#[test]
fn a_compositor_probe_returns_stdout_when_it_answers() {
    let out = run_bounded("echo", &["[]"], Duration::from_secs(2));
    assert_eq!(out.as_deref(), Some("[]\n"));
}

#[cfg(unix)]
#[test]
fn a_compositor_probe_that_fails_degrades_to_none() {
    assert_eq!(run_bounded("false", &[], Duration::from_secs(2)), None);
}

#[test]
fn a_missing_compositor_binary_degrades_to_none() {
    assert_eq!(
        run_bounded(
            "quorb-no-such-compositor-binary",
            &[],
            Duration::from_secs(2)
        ),
        None
    );
}
