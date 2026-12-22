use std::time::{Duration, Instant};

use crate::compositor::{hyprland, run_bounded, CompositorFrame};

/// The monitors answer of a Hyprland session (one screen, in its own frame).
const MONITORS: &str = r#"[{"name":"eDP-1","x":0,"y":0,"width":1920,"height":1080}]"#;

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

/// A compositor that answers only one of the two queries is **no compositor**
/// (#314, S23): half an answer is not a frame.
#[test]
fn a_compositor_that_answers_only_the_monitors_is_no_compositor() {
    assert!(
        hyprland::from_outputs(Some(MONITORS), None).is_none(),
        "the clients query did not answer: there is no compositor frame"
    );
}

/// The other half of the same rule: without the monitors there is no frame
/// either.
#[test]
fn a_compositor_that_answers_only_the_clients_is_no_compositor() {
    assert!(
        hyprland::from_outputs(None, Some("[]")).is_none(),
        "the monitors query did not answer: there is no compositor frame"
    );
}

/// Both queries answered but our window is not listed: the frame exists (the
/// compositor is there) and the window has no position (#314, D8).
#[test]
fn a_compositor_without_our_window_has_a_frame_but_no_position() {
    let frame = hyprland::from_outputs(Some(MONITORS), Some("[]")).expect("the frame exists");
    assert_eq!(
        frame.window_position("Quorb", 148, 48),
        None,
        "our window is not listed: there is no position to measure"
    );
}

/// Both queries answered and our window is listed once: its position is the
/// one the compositor reports.
#[test]
fn a_compositor_with_one_matching_window_reports_its_position() {
    let clients = r#"[{"class":"Quorb","at":[10,20],"size":[148,48]}]"#;
    let frame = hyprland::from_outputs(Some(MONITORS), Some(clients)).expect("the frame exists");
    assert_eq!(
        frame.window_position("Quorb", 148, 48),
        Some((10, 20)),
        "the only matching client is our window"
    );
}

/// Two windows with the same class and size are not guessed (#314).
#[test]
fn two_windows_with_the_same_class_and_size_are_not_guessed() {
    let clients = r#"[{"class":"Quorb","at":[10,20],"size":[148,48]},{"class":"Quorb","at":[30,40],"size":[148,48]}]"#;
    let frame = hyprland::from_outputs(Some(MONITORS), Some(clients)).expect("the frame exists");
    assert_eq!(
        frame.window_position("Quorb", 148, 48),
        None,
        "two windows match: there is no way to tell which one is ours"
    );
}
