//! Contrato de la regla pura de visibilidad (#314).
//!
//! La regla se prueba sin ventana, sin SO y sin frames: sólo números. Los
//! casos del compositor (bajo XWayland el marco del sistema no es el que ve
//! la persona) van por el camino vivo, en `widget_placement_test.rs`.

use super::compositor::*;
use super::visibility::*;

fn monitor(name: &str, x: i32, y: i32, w: u32, h: u32) -> Monitor {
    Monitor {
        name: Some(name.to_string()),
        rect: Rect::new(x, y, w, h),
    }
}

#[test]
fn a_rect_inside_its_monitor_is_left_alone() {
    let mons = monitor("eDP-1", 0, 0, 1920, 1080);
    let verdict = contain(
        &Rect::new(100, 200, 48, 194),
        &[mons.clone()],
        Some(Anchor::Right),
    );
    assert_eq!(verdict, Verdict::Visible);
}

#[test]
fn a_rect_whose_monitor_does_not_start_at_zero_is_judged_by_its_own_coordinates() {
    let mons = monitor("HDMI-A-1", 1920, 0, 2560, 1080);
    let inside = Rect::new(2000, 100, 48, 194);
    assert_eq!(
        contain(&inside, &[mons.clone()], Some(Anchor::Right)),
        Verdict::Visible
    );

    let other = monitor("eDP-1", 0, 0, 1920, 1080);
    match contain(&inside, &[other.clone()], Some(Anchor::Right)) {
        Verdict::Corrected(r) => {
            assert!(other.rect.contains(&r));
            assert_eq!(r, Rect::new(1920 - 48, 100, 48, 194));
        }
        other => panic!("esperaba corrección, obtuve {other:?}"),
    }
}

#[test]
fn negative_coordinates_are_valid_and_are_not_clamped_to_zero() {
    // Monitor a la izquierda del origen: el compositor las usa.
    let mons = monitor("HDMI-A-1", -2560, 0, 2560, 1080);
    let inside = Rect::new(-2500, 50, 48, 194);
    assert_eq!(
        contain(&inside, &[mons.clone()], Some(Anchor::Left)),
        Verdict::Visible
    );

    // Se recorta contra el borde real, no contra el 0.
    let outside = Rect::new(-3000, 50, 48, 194);
    match contain(&outside, &[mons.clone()], Some(Anchor::Left)) {
        Verdict::Corrected(r) => assert_eq!(r, Rect::new(-2560, 50, 48, 194)),
        other => panic!("esperaba corrección, obtuve {other:?}"),
    }
}

#[test]
fn mixed_dpi_is_not_a_special_case_because_the_rule_works_in_physical_pixels() {
    // Dos monitores con escalas distintas (1.0 y 2.0) ya expresadas en
    // físicos: el de escala 2 son 2560 px físicos de un monitor "lógico" de 1280.
    let mons = monitor("HDMI-A-1", 1920, 0, 2560, 1080);
    // 96 px físicos = 48 lógicos a escala 2.
    let requested = Rect::new(4300, 100, 96, 194);
    assert_eq!(
        contain(&requested, &[mons.clone()], Some(Anchor::Right)),
        Verdict::Visible
    );

    let shrunk = monitor("HDMI-A-1", 1920, 0, 1280, 1080);
    match contain(&requested, &[shrunk.clone()], Some(Anchor::Right)) {
        Verdict::Corrected(r) => {
            assert_eq!(r, Rect::new(3200 - 96, 100, 96, 194));
            assert!(shrunk.rect.contains(&r));
        }
        other => panic!("esperaba corrección, obtuve {other:?}"),
    }
}

#[test]
fn a_disconnected_monitor_leaves_the_window_outside_and_it_is_corrected() {
    let owner = monitor("eDP-1", 0, 0, 1920, 1080);
    let requested = Rect::new(4400, 100, 48, 194);
    match contain(&requested, &[owner.clone()], Some(Anchor::Right)) {
        Verdict::Corrected(r) => {
            assert!(owner.rect.contains(&r));
            assert_eq!(r, Rect::new(1920 - 48, 100, 48, 194));
        }
        other => panic!("esperaba corrección, obtuve {other:?}"),
    }
}

#[test]
fn without_a_monitor_nothing_is_moved() {
    let requested = Rect::new(5000, 5000, 48, 194);
    assert_eq!(
        contain(&requested, &[], Some(Anchor::Right)),
        Verdict::NoMonitor
    );
}

#[test]
fn the_anchor_decides_which_edge_the_window_hugs() {
    let mons = monitor("eDP-1", 0, 0, 1920, 1080);
    let requested = Rect::new(1900, 0, 48, 194);
    match contain(&requested, &[mons.clone()], Some(Anchor::Right)) {
        Verdict::Corrected(r) => assert_eq!(r.x, 1920 - 48),
        other => panic!("esperaba corrección, obtuve {other:?}"),
    }
    match contain(&requested, &[mons.clone()], Some(Anchor::Left)) {
        Verdict::Corrected(r) => assert_eq!(r.x, 0),
        other => panic!("esperaba corrección, obtuve {other:?}"),
    }
}

#[test]
fn without_anchor_the_window_is_only_pulled_inside() {
    let mons = monitor("eDP-1", 0, 0, 1920, 1080);
    let requested = Rect::new(1900, 100, 48, 194);
    match contain(&requested, &[mons.clone()], None) {
        Verdict::Corrected(r) => {
            assert!(mons.rect.contains(&r));
            assert_eq!(r, Rect::new(1872, 100, 48, 194));
        }
        other => panic!("esperaba corrección, obtuve {other:?}"),
    }
}

#[test]
fn a_rect_bigger_than_the_monitor_becomes_the_monitor() {
    let mons = monitor("eDP-1", 0, 0, 1920, 1080);
    let requested = Rect::new(0, 0, 2560, 1080);
    match contain(&requested, &[mons.clone()], Some(Anchor::Right)) {
        Verdict::Corrected(r) => assert_eq!(r, Rect::new(0, 0, 1920, 1080)),
        other => panic!("esperaba corrección, obtuve {other:?}"),
    }
}

// ─────────────── el marco del compositor (#314) ───────────────
//
// Números medidos el 2026-11-29 en la máquina del owner: X, eDP-1 0..1920 y
// HDMI-A-1 1920..4480; compositor, eDP-1 0..1920 y HDMI-A-1 −2560..0. El
// desplazamiento entre los dos marcos es global: 4480 px.
//
// Ningún proceso real: sólo se prueba **qué pantallas son alcanzables**
// con un desplazamiento medido (lo demás, por el camino vivo, en
// `widget_placement_test.rs`).

/// Los monitores del compositor (medidos): eDP-1 en 0..1920, HDMI-A-1 en
/// −2560..0.
fn compositor_monitors() -> Vec<Monitor> {
    vec![
        monitor("eDP-1", 0, 0, 1920, 1080),
        monitor("HDMI-A-1", -2560, 0, 2560, 1080),
    ]
}

/// Los monitores de X (medidos): eDP-1 en 0..1920, HDMI-A-1 en 1920..4480.
fn x_monitors() -> Vec<Monitor> {
    vec![
        monitor("eDP-1", 0, 0, 1920, 1080),
        monitor("HDMI-A-1", 1920, 0, 2560, 1080),
    ]
}

/// Los nombres de las pantallas del compositor que son alcanzables con un
/// desplazamiento dado.
fn reachable_names(offset: i32) -> Vec<String> {
    let x = x_monitors();
    let compositor = compositor_monitors();
    Frames::new(&x, &compositor)
        .reachable(Offset { x: offset, y: 0 })
        .iter()
        .filter_map(|m| m.name.clone())
        .collect()
}

#[test]
fn only_the_screens_the_measured_displacement_reaches_are_reachable() {
    // Con el corrimiento medido hoy (4480) sólo el HDMI-A-1 del compositor es
    // alcanzable: el eDP-1 caería en 4480..6400, donde el sistema no tiene
    // ninguna pantalla.
    assert_eq!(reachable_names(4480), vec!["HDMI-A-1".to_string()]);
    // Con el corrimiento 0 (medido en otra sesión) es al revés.
    assert_eq!(reachable_names(0), vec!["eDP-1".to_string()]);
    // Un corrimiento que no llega a ninguna pantalla: no hay ninguna alcanzable.
    assert!(reachable_names(3000).is_empty());
}

// ───── la pantalla dueña ─────
//
// La dueña es la pantalla que tiene la ventana encima. Sin dueña no hay a qué
// pantalla volver, así que en el vacío la respuesta es «ninguna».

#[test]
fn the_owner_of_a_rect_is_the_screen_it_sits_on() {
    let mons = vec![
        monitor("eDP-1", 0, 0, 1920, 1080),
        monitor("HDMI-A-1", 1920, 0, 2560, 1080),
    ];
    assert_eq!(
        owner_of(&Rect::new(100, 100, 48, 194), &mons).and_then(|m| m.name.clone()),
        Some("eDP-1".to_string())
    );
    assert_eq!(
        owner_of(&Rect::new(2000, 100, 48, 194), &mons).and_then(|m| m.name.clone()),
        Some("HDMI-A-1".to_string())
    );
}

#[test]
fn a_rect_partially_off_the_screen_still_belongs_to_it() {
    // El marco medido del compositor: el HDMI-A-1 está en −2560..0.
    let mons = vec![monitor("HDMI-A-1", -2560, 0, 2560, 1080)];
    // La ventana se sale por la derecha: sigue siendo de esa pantalla (y hay
    // que recortarla), no del vacío.
    let rect = Rect::new(-10, 100, 48, 194);
    assert_eq!(
        owner_of(&rect, &mons).and_then(|m| m.name.clone()),
        Some("HDMI-A-1".to_string())
    );
}

#[test]
fn a_rect_in_the_void_has_no_owner() {
    // Marco medido del compositor: eDP-1 en 0..1920 y HDMI-A-1 en −2560..0.
    // A la derecha del eDP-1 está el vacío: la tira que «queda invisible».
    let mons = vec![
        monitor("eDP-1", 0, 0, 1920, 1080),
        monitor("HDMI-A-1", -2560, 0, 2560, 1080),
    ];
    let void = Rect::new(1920, 100, 48, 194);
    assert_eq!(owner_of(&void, &mons).map(|m| m.name.clone()), None);
}

// ───── el monitor que la persona eligió (#314, S3) ─────
//
// El monitor elegido es el **destino**: si la ventana no cabe en él, se
// recorta para caber **dentro** de él (no salta a otra pantalla). Sólo si no
// está disponible vale el respaldo de siempre.

/// El monitor elegido, cuando está disponible, es el destino.
#[test]
fn the_chosen_monitor_is_the_target_when_it_is_available() {
    let mons = vec![
        monitor("eDP-1", 0, 0, 1920, 1080),
        monitor("HDMI-A-1", 1920, 0, 2560, 1080),
    ];
    // La ventana está dentro del HDMI-A-1 y fuera del eDP-1.
    let requested = Rect::new(2000, 100, 48, 194);
    // Sin monitor elegido: cabe en una pantalla, no se toca nada.
    assert_eq!(
        contain_in_chosen_monitor(&requested, &mons, Some(Anchor::Right), None),
        Verdict::Visible
    );
    // Con el eDP-1 elegido: el destino es el eDP-1, no el de más solape.
    match contain_in_chosen_monitor(&requested, &mons, Some(Anchor::Right), Some("eDP-1")) {
        Verdict::Corrected(r) => {
            assert!(mons[0].rect.contains(&r), "queda dentro del elegido: {r:?}");
            assert_eq!(r, Rect::new(1920 - 48, 100, 48, 194));
        }
        other => panic!("esperaba corrección contra el elegido, obtuve {other:?}"),
    }
}

/// La ventana que no cabe en el monitor elegido se recorta **dentro** de él.
#[test]
fn the_window_that_does_not_fit_is_clipped_inside_the_chosen_monitor() {
    let mons = vec![
        monitor("eDP-1", 0, 0, 1920, 1080),
        monitor("HDMI-A-1", 1920, 0, 2560, 1080),
    ];
    // La ventana está fuera de las dos pantallas.
    let requested = Rect::new(5000, 100, 48, 194);
    match contain_in_chosen_monitor(&requested, &mons, Some(Anchor::Right), Some("HDMI-A-1")) {
        Verdict::Corrected(r) => {
            assert!(mons[1].rect.contains(&r), "queda dentro del elegido: {r:?}");
            assert_eq!(r, Rect::new(4480 - 48, 100, 48, 194));
        }
        other => panic!("esperaba corrección contra el elegido, obtuve {other:?}"),
    }
    // El mismo rect sin monitor elegido va al respaldo (el primero de la
    // lista): el elegido **cambia** el destino.
    match contain_in_chosen_monitor(&requested, &mons, Some(Anchor::Right), None) {
        Verdict::Corrected(r) => assert_eq!(r, Rect::new(1920 - 48, 100, 48, 194)),
        other => panic!("esperaba el respaldo, obtuve {other:?}"),
    }
}

/// Un monitor elegido que no está disponible deja la regla **como está**: no
/// se inventa destino.
#[test]
fn an_unavailable_chosen_monitor_leaves_the_rule_as_it_is() {
    let mons = vec![
        monitor("eDP-1", 0, 0, 1920, 1080),
        monitor("HDMI-A-1", 1920, 0, 2560, 1080),
    ];
    let requested = Rect::new(5000, 100, 48, 194);
    let without_chosen = contain_in_chosen_monitor(&requested, &mons, Some(Anchor::Right), None);
    // El nombre no está en la lista: la pantalla no está conectada.
    let unavailable =
        contain_in_chosen_monitor(&requested, &mons, Some(Anchor::Right), Some("DP-3"));
    assert_eq!(without_chosen, unavailable, "el respaldo es el de siempre");
    // Y el nombre se busca en la lista que se le da (la del marco en el que se
    // decide), no en otra.
    assert_eq!(
        chosen_monitor(Some("HDMI-A-1"), &mons).and_then(|m| m.name.clone()),
        Some("HDMI-A-1".to_string())
    );
    assert!(chosen_monitor(Some("DP-3"), &mons).is_none());
    assert!(chosen_monitor(None, &mons).is_none());
}
