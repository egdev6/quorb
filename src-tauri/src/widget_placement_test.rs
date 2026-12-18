//! Contrato determinista del ciclo de colocación nativa (#179).
//!
//! El doble de `Surface` modela al gestor de ventanas: **la visibilidad la
//! decide el frontend** (el backend nunca mapea la ventana), el compositor
//! responde tarde, el permiso de resize se abre **sólo** alrededor del resize
//! programático y ninguna llamada nativa se da por buena sin confirmar. Las
//! aserciones miran el resultado del ciclo, no sólo el orden de las llamadas.

use super::widget_placement::*;
use crate::detail_geometry::Bounds;
use crate::window_fit::{fit_plan, FitOutcome};
use crate::window_fit_test::{hyprland_profile, FakeFitSurface};

/// Gestor de ventanas simulado: la visibilidad es del frontend, el compositor
/// responde tarde y el permiso de resize sólo vive durante el resize.
struct Fake {
    /// (origen, tamaño) que concede el gestor una vez colocada la ventana.
    granted: Geometry,
    /// (origen, tamaño) que la ventana conserva mientras el gestor calla.
    pending: Geometry,
    /// Lecturas que el gestor necesita antes de conceder la geometría.
    delay: usize,
    /// Lecturas que aún no ven la ventana (todavía no visible).
    hidden: usize,
    /// Lecturas hechas y estabilizaciones esperadas.
    reads: usize,
    settles: usize,
    /// Si la ventana es visible: lo decide el frontend, no el backend.
    viewable: bool,
    /// Si la lectura falla (no hay respuesta de la superficie nativa).
    fail_read: bool,
    /// Llamadas nativas que no se pueden confirmar (las primeras N).
    fail_calls: usize,
    /// Llamadas de posición que no se pueden confirmar (las primeras N).
    fail_position_calls: usize,
    /// El tamaño en efecto **después** de un número de lecturas: el
    /// compositor puede cambiar el tamaño más tarde (su respuesta llega
    /// asíncrona), y el informe tiene que reflejar lo que quedó en pantalla.
    size_after_reads: Option<(usize, (i32, i32))>,
    /// Las pistas que ya fijó la colocación sucesora (la que cancela a
    /// esta): se aplican en la primera lectura, como en la carrera real (la
    /// sucesora escribe sus pistas antes de que la cancelada suelte el
    /// tamaño).
    successor_constraints: Option<(i32, i32)>,
    /// Si el permiso de resize está activo.
    resizable: bool,
    /// Llamadas nativas, en orden.
    calls: Vec<String>,
}

impl Fake {
    /// El gestor concede la geometría pedida, tras una lectura.
    fn granting() -> Self {
        Fake {
            granted: Geometry {
                origin: (1859, 899),
                size: (61, 181),
            },
            pending: Geometry {
                origin: (800, 425),
                size: (320, 260),
            },
            delay: 1,
            hidden: 0,
            reads: 0,
            settles: 0,
            viewable: true,
            fail_read: false,
            fail_calls: 0,
            fail_position_calls: 0,
            size_after_reads: None,
            successor_constraints: None,
            resizable: false,
            calls: Vec::new(),
        }
    }

    /// El gestor nunca concede la geometría: conserva la anterior.
    fn refusing() -> Self {
        Fake {
            delay: usize::MAX,
            ..Fake::granting()
        }
    }

    /// La ventana que el frontend todavía no ha mostrado.
    fn hidden_window() -> Self {
        Fake {
            viewable: false,
            ..Fake::granting()
        }
    }

    /// El índice de la llamada "permission open" y el de "permission closed".
    fn permission_window(&self) -> (usize, usize) {
        let open = self
            .calls
            .iter()
            .position(|c| c == "permission open")
            .expect("el permiso se abre para el resize");
        let closed = self
            .calls
            .iter()
            .position(|c| c == "permission closed")
            .expect("el permiso se retira");
        (open, closed)
    }
}

impl Surface for Fake {
    async fn request_size(&mut self, width: i32, height: i32) -> bool {
        if self.fail_calls > 0 {
            self.fail_calls -= 1;
            self.calls
                .push(format!("size {width}x{height} (sin confirmar)"));
            return false;
        }
        self.calls.push(format!("size {width}x{height}"));
        // El permiso de resize se abre **sólo** para el resize programático y
        // se retira en la misma llamada: fuera de ella no hay cursor de
        // redimensionar ni arrastre de borde.
        self.calls.push("permission open".into());
        self.calls.push("permission closed".into());
        self.resizable = false;
        true
    }

    async fn request_position(&mut self, x: i32, y: i32) -> bool {
        if self.fail_position_calls > 0 {
            self.fail_position_calls -= 1;
            self.calls.push(format!("position {x},{y} (sin confirmar)"));
            return false;
        }
        self.calls.push(format!("position {x},{y}"));
        true
    }

    async fn set_size_constraints(&mut self, width: i32, height: i32) -> bool {
        self.calls.push(format!("constraints {width}x{height}"));
        true
    }

    async fn read_geometry(&mut self) -> Result<Option<Geometry>, String> {
        self.reads += 1;
        if self.fail_read {
            return Err("the native surface did not answer".into());
        }
        // Todavía no visible: no es un fallo, es "todavía no".
        if self.reads <= self.hidden {
            return Ok(None);
        }
        // Sin visibilidad no hay prueba del compositor: la geometría no se lee.
        if !self.viewable {
            return Ok(None);
        }
        // La colocación sucesora ya fijó sus pistas: la cancelada no puede
        // pisarlas con una lectura vieja.
        if let Some((w, h)) = self.successor_constraints.take() {
            self.calls.push(format!("constraints {w}x{h}"));
        }
        let geometry = if self.reads > self.delay {
            self.granted
        } else {
            self.pending
        };
        // El compositor puede cambiar el tamaño más tarde (su respuesta llega
        // asíncrona): el informe tiene que reflejar lo que quedó en pantalla.
        let geometry = match self.size_after_reads {
            Some((after, size)) if self.reads >= after => Geometry {
                origin: geometry.origin,
                size,
            },
            _ => geometry,
        };
        Ok(Some(geometry))
    }

    async fn settle(&mut self) {
        self.settles += 1;
    }
}

fn placement(anchor: Anchor) -> Placement {
    Placement {
        bounds: Bounds {
            x: 1859,
            y: 899,
            w: 61,
            h: 181,
        },
        anchor,
        scale: 1.0,
    }
}

/// Corre el ciclo con el doble: sin temporizadores, sin hilo de UI.
fn run(fake: &mut Fake, placement: &Placement, superseded: bool) -> Report {
    futures::executor::block_on(drive(fake, placement, || superseded))
}

/// Corre el ciclo con un cancelador que decide en cada fase.
fn run_with(fake: &mut Fake, placement: &Placement, superseded: impl FnMut() -> bool) -> Report {
    futures::executor::block_on(drive(fake, placement, superseded))
}

#[test]
fn the_cycle_reports_the_geometry_the_window_manager_granted() {
    let mut fake = Fake::granting();
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Applied);
    assert_eq!(
        report.bounds,
        Some(Bounds {
            x: 1859,
            y: 899,
            w: 61,
            h: 181
        })
    );
    assert!(report.reason.is_none());
    // La geometría viene del compositor: el frontend sabe que admite la
    // tolerancia del redondeo.
    assert!(report.read_back, "la geometría es del read-back");
}

#[test]
fn the_resize_permission_is_open_only_while_the_programmatic_resize_runs() {
    let mut fake = Fake::granting();
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Applied);
    // El permiso se abre y se retira dentro de la misma llamada nativa: entre
    // las dos no cabe ninguna otra llamada (ni una lectura, ni un movimiento).
    let (open, closed) = fake.permission_window();
    assert_eq!(
        closed,
        open + 1,
        "el permiso dura lo que el resize: {:?}",
        fake.calls
    );
    // Y al final del ciclo no queda permiso abierto.
    assert!(!fake.resizable, "el permiso de resize se retira");
    // El permiso se abre una sola vez por ciclo.
    assert_eq!(
        fake.calls
            .iter()
            .filter(|c| *c == "permission open")
            .count(),
        1,
        "un solo resize con permiso: {:?}",
        fake.calls
    );
}

#[test]
fn the_final_read_back_verifies_the_size_after_the_withdrawal() {
    let mut fake = Fake::granting();
    fake.delay = 0;
    // El compositor cambia el tamaño **después** de la lectura intermedia (su
    // respuesta es asíncrona): el informe tiene que decir el tamaño que quedó
    // en pantalla, no el de antes.
    fake.size_after_reads = Some((2, (320, 260)));
    let report = run(&mut fake, &placement(Anchor::Right), false);
    // Si el tamaño ya no es el concedido, la colocación es una limitación, no
    // `applied`.
    assert_eq!(report.status, Status::Limited);
    assert_eq!(report.reason, Some(Reason::SizeRefused));
    assert_eq!(
        report.bounds,
        Some(Bounds {
            x: 1859,
            y: 899,
            w: 320,
            h: 260
        }),
        "el tamaño del informe es el que quedó en pantalla"
    );
}

#[test]
fn a_native_call_that_cannot_be_confirmed_is_not_a_success() {
    let mut fake = Fake::granting();
    // La llamada nativa no responde (ni al reintento): el ciclo no puede
    // seguir como si el tamaño se hubiera aplicado.
    fake.fail_calls = 2;
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_ne!(report.status, Status::Applied);
    assert_eq!(report.status, Status::Unverified);
    assert_eq!(report.reason, Some(Reason::ReadFailed));
    assert_eq!(report.bounds, None);
}

#[test]
fn a_native_call_is_retried_within_a_bounded_budget() {
    let mut fake = Fake::granting();
    // La primera llamada no se confirma: el ciclo la reintenta (una sola vez)
    // y si va bien, la colocación sigue.
    fake.fail_calls = 1;
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Applied);
    let sizes = fake.calls.iter().filter(|c| c.starts_with("size ")).count();
    assert_eq!(sizes, 2, "un reintento y nada más: {:?}", fake.calls);
}

#[test]
fn the_backend_never_shows_the_window() {
    let mut fake = Fake::granting();
    run(&mut fake, &placement(Anchor::Right), false);
    // La visibilidad es del frontend: el backend no mapea ni muestra nada.
    assert!(
        !fake
            .calls
            .iter()
            .any(|c| c.contains("map") || c.contains("show")),
        "el backend no muestra la ventana: {:?}",
        fake.calls
    );
}

#[test]
fn a_window_that_is_not_viewable_yet_is_retried_and_not_a_failure() {
    let mut fake = Fake::granting();
    // Las dos primeras lecturas no ven la ventana: no es un error, es "todavía
    // no" y el ciclo tiene que sobrevivir dentro de su presupuesto.
    fake.hidden = 2;
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Applied);
    assert_eq!(
        report.bounds,
        Some(Bounds {
            x: 1859,
            y: 899,
            w: 61,
            h: 181
        })
    );

    // Si la ventana no llega a verse dentro del presupuesto, tampoco es un
    // fallo de lectura: se informa como tal y no se cachea geometría.
    let mut hidden = Fake::hidden_window();
    hidden.hidden = usize::MAX;
    let report = run(&mut hidden, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Unverified);
    assert_eq!(report.reason, Some(Reason::NotViewable));
    assert_eq!(report.bounds, None);
}

#[test]
fn a_visible_window_whose_size_never_matches_is_a_size_problem_not_a_visibility_one() {
    // La ventana se ve pero el gestor no concede el tamaño: el motivo es el
    // tamaño, no «la ventana todavía no es visible».
    let mut fake = Fake::refusing();
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Limited);
    assert_eq!(report.reason, Some(Reason::SizeRefused));
    assert_eq!(
        report.bounds,
        Some(Bounds {
            x: 800,
            y: 425,
            w: 320,
            h: 260
        })
    );
}

#[test]
fn a_size_the_window_manager_clamps_is_a_limitation_and_not_the_request() {
    let mut fake = Fake::refusing();
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Limited);
    assert_eq!(report.reason, Some(Reason::SizeRefused));
    // La geometría que se informa es la que quedó en pantalla, no la pedida.
    assert_eq!(
        report.bounds,
        Some(Bounds {
            x: 800,
            y: 425,
            w: 320,
            h: 260
        })
    );
}

#[test]
fn the_cycle_stops_reading_after_its_budget() {
    let mut fake = Fake::refusing();
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert!(fake.reads <= 6 * READS, "reads: {}", fake.reads);
    assert!(fake.settles <= 6 * READS, "sin recuperación permanente");
    assert_eq!(report.status, Status::Limited);
}

#[test]
fn an_already_sized_surface_is_not_positioned_after_a_cancellation() {
    let mut fake = Fake::granting();
    // El tamaño ya es el pedido: el ciclo no entra en la espera.
    fake.granted.size = (61, 181);
    fake.pending.size = (61, 181);
    fake.delay = 0;
    // La cancelación llega después de la fase de tamaño: la posición tampoco
    // se pide (el cancelador se comprueba antes de cada fase nativa).
    let mut checks = 0;
    let report = run_with(&mut fake, &placement(Anchor::Right), || {
        checks += 1;
        checks > 1
    });
    assert_eq!(report.status, Status::Superseded);
    assert!(
        !fake.calls.iter().any(|c| c.starts_with("position")),
        "no se mueve la ventana después de cancelar: {:?}",
        fake.calls
    );
    // Una colocación cancelada no informa geometría: quedó a medias.
    assert_eq!(report.bounds, None);
}

#[test]
fn the_limited_path_does_not_move_the_window_after_a_cancellation() {
    let mut fake = Fake::refusing();
    // El cancelador pasa a true tras el primer read_until: en el camino
    // limitado tampoco se piden tamaño ni posición.
    let mut checks = 0;
    let report = run_with(&mut fake, &placement(Anchor::Right), || {
        checks += 1;
        checks > 2
    });
    assert_eq!(report.status, Status::Superseded);
    let after = fake
        .calls
        .iter()
        .position(|c| c.starts_with("position"))
        .expect("la ventana se mueve");
    let native_after: Vec<&String> = fake.calls[after + 1..]
        .iter()
        .filter(|c| c.starts_with("size") || c.starts_with("position"))
        .collect();
    assert!(
        native_after.is_empty(),
        "sin fases nativas tras cancelar: {native_after:?}"
    );
}

#[test]
fn a_cancelled_placement_leaves_no_resize_permission_open() {
    let mut fake = Fake::granting();
    let mut checks = 0;
    let report = run_with(&mut fake, &placement(Anchor::Right), || {
        checks += 1;
        checks > 1
    });
    assert_eq!(report.status, Status::Superseded);
    // Aunque la colocación se cancele, el permiso de resize no queda abierto:
    // se abre y se retira dentro de la misma llamada.
    assert!(!fake.resizable, "el permiso se retira");
}

#[test]
fn a_failed_placement_leaves_the_window_in_its_real_size() {
    // La llamada nativa no se pudo confirmar: la colocación termina, pero la
    // ventana no puede quedar sujeta a un tamaño que ya no tiene: las pistas
    // se dejan en el que tiene de verdad (no se sueltan: medido, soltar la
    // petición de tamaño hace que la ventana vuelva a su tamaño por defecto).
    let mut fake = Fake::granting();
    // La llamada de posición no se puede confirmar (ni al reintento).
    fake.fail_position_calls = 2;
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Unverified);
    assert_eq!(report.reason, Some(Reason::ReadFailed));
    let constraints: Vec<&String> = fake
        .calls
        .iter()
        .filter(|c| c.starts_with("constraints "))
        .collect();
    assert_eq!(
        constraints,
        vec!["constraints 320x260"],
        "las pistas quedan en el tamaño real: {:?}",
        fake.calls
    );
}

#[test]
fn a_superseded_placement_cannot_overwrite_the_successor_constraints() {
    // La carrera real: la colocación sucesora fija sus pistas y cancela a
    // esta. Al soltar el tamaño, la cancelada no puede pisarlas con una
    // lectura vieja: dejarían la ventana sujeta a un tamaño que ya no tiene.
    let mut fake = Fake::refusing();
    // El compositor no concede el tamaño pedido: la ventana conserva el suyo.
    // Las pistas de la sucesora son otras (otra medida de la tira).
    fake.successor_constraints = Some((120, 181));
    let first = next_generation();
    let mut checks = 0;
    let mut started = false;
    let report = run_with(&mut fake, &placement(Anchor::Right), || {
        checks += 1;
        if checks > 2 && !started {
            started = true;
            next_generation(); // la sucesora empieza: cancela a esta
        }
        superseded(first)
    });
    assert_eq!(report.status, Status::Superseded);
    // Las pistas son las de la sucesora: la cancelada no escribe ninguna.
    let constraints: Vec<&String> = fake
        .calls
        .iter()
        .filter(|c| c.starts_with("constraints "))
        .collect();
    assert_eq!(
        constraints,
        vec!["constraints 120x181"],
        "una colocación caducada no pisa las pistas de la sucesora: {:?}",
        fake.calls
    );
}

#[test]
fn a_failed_read_is_not_reported_as_a_zero_sized_geometry() {
    let mut fake = Fake::granting();
    fake.fail_read = true;
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Unverified);
    assert_eq!(report.reason, Some(Reason::ReadFailed));
    // Sin read-back no hay geometría que cachear como origen del arrastre.
    assert_eq!(report.bounds, None);
    assert!(!fake.calls.iter().any(|c| c.starts_with("size 0")));
}

#[test]
fn the_anchored_edge_survives_a_different_granted_size() {
    let mut fake = Fake::granting();
    // El gestor concede otra anchura: el borde derecho no debe despegarse.
    fake.granted = Geometry {
        origin: (1680, 899),
        size: (240, 181),
    };
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Limited);
    // La posición se recalcula con el tamaño efectivo: 1859 + 61 - 240 = 1680.
    assert!(
        fake.calls.iter().any(|c| c == "position 1680,899"),
        "la posición usa el tamaño efectivo: {:?}",
        fake.calls
    );
}

#[test]
fn each_anchor_keeps_its_edge_with_the_effective_size() {
    // El gestor concede un tamaño menor que el pedido: cada borde anclado se
    // conserva con la geometría efectiva. `Top` y `Left` comparten fórmula
    // (conservan el origen), así que se distinguen de `Bottom` y `Right`.
    for (anchor, expected) in [
        (Anchor::Top, "position 1859,899"),
        (Anchor::Bottom, "position 1859,980"),
        (Anchor::Left, "position 1859,899"),
        (Anchor::Right, "position 1880,899"),
    ] {
        let mut fake = Fake::granting();
        fake.granted = Geometry {
            origin: (1859, 899),
            size: (40, 100),
        };
        fake.pending = fake.granted;
        fake.delay = 0;
        let report = run(&mut fake, &placement(anchor), false);
        assert_eq!(report.status, Status::Limited, "{anchor:?}");
        let moves: Vec<&String> = fake
            .calls
            .iter()
            .filter(|c| c.starts_with("position"))
            .collect();
        // El primer movimiento usa el tamaño pedido; el segundo, el efectivo.
        assert_eq!(
            moves.first().map(|m| m.as_str()),
            Some("position 1859,899"),
            "{anchor:?}"
        );
        assert_eq!(
            moves.last().map(|m| m.as_str()),
            Some(expected),
            "el borde {anchor:?} se conserva: {moves:?}"
        );
    }
}

#[test]
fn a_second_generation_cancels_the_first_placement() {
    // Dos generaciones reales: la segunda (un arrastre o una colocación
    // posterior) invalida la primera. La cancelación llega **después** de la
    // lectura: el ciclo ya movió la ventana y se para antes de informarla.
    let first = next_generation();
    let second = next_generation();
    let mut fake = Fake::granting();
    let mut checks = 0;
    let report = run_with(&mut fake, &placement(Anchor::Right), || {
        checks += 1;
        checks > 2
    });
    assert_eq!(report.status, Status::Superseded);
    assert!(superseded(first), "la primera generación está caducada");
    assert!(!superseded(second), "la segunda sigue vigente");
}

#[test]
fn the_limited_path_keeps_the_requested_size_and_never_another_one() {
    let mut fake = Fake::refusing();
    let report = run(&mut fake, &placement(Anchor::Right), false);
    assert_eq!(report.status, Status::Limited);
    // Las pistas y la petición de tamaño son siempre las **pedidas**: nunca
    // se sustituyen por un tamaño que el usuario no pidió (dejarían la
    // ventana sujeta a un tamaño viejo).
    for call in fake.calls.iter().filter(|c| c.starts_with("size ")) {
        assert_eq!(call, "size 61x181", "sólo el tamaño pedido: {call}");
    }
}

#[test]
fn a_non_positive_or_non_finite_scale_is_rejected_before_any_native_call() {
    // El factor de escala convierte píxeles físicos y lógicos: con 0 (o con un
    // valor no finito) la conversión no tiene sentido (a 0 el tamaño lógico
    // sería infinito y su recorte, un tamaño de 2³¹ píxeles).
    let mut p = placement(Anchor::Right);
    for scale in [0.0, -1.0, f64::NAN, f64::INFINITY, f64::NEG_INFINITY] {
        p.scale = scale;
        let error = p
            .validate("widget")
            .expect_err("un factor no utilizable no puede colocarse");
        assert!(error.contains("scale"), "el error dice qué falla: {error}");
    }
    // Un factor utilizable pasa: la colocación sigue su curso.
    p.scale = 1.5;
    assert!(p.validate("widget").is_ok());
    // Y el rectángulo se sigue validando igual.
    p.scale = 1.0;
    p.bounds.w = 0;
    assert!(p.validate("widget").is_err());
    p.bounds.w = 61;
    assert!(p.validate("detail").is_err(), "sólo la ventana del widget");
}

/// #314: la tupla cruda del binding es `(retorno, x, y)` y el retorno no
/// significa nada (GDK3: «not meaningful, ignore»). Los dos lectores la
/// consumían como `(x, y, «hay origen»)`.
#[test]
fn the_origin_is_read_from_the_raw_binding_tuple() {
    // `y == 0`: la tira docked arriba. Es una posición válida, no «no hay
    // origen» (el consumo anterior leía ese 0 como un fallo de lectura).
    assert_eq!(rooted_origin((1, 1220, 0), 1.0), (1220, 0));
    // El origen (0, 0) también es un origen.
    assert_eq!(rooted_origin((1, 0, 0), 1.0), (0, 0));
    // Coordenadas negativas (un monitor a la izquierda de la raíz).
    assert_eq!(rooted_origin((1, -2560, -120), 1.0), (-2560, -120));
    // `y` no nulo: el origen es (x, y), nunca (retorno, x).
    assert_eq!(rooted_origin((1, 3537, 42), 1.0), (3537, 42));
    // El retorno no es significativo: da igual lo que valga.
    assert_eq!(rooted_origin((0, 1220, 0), 1.0), (1220, 0));
    assert_eq!(rooted_origin((7, 3537, 42), 1.0), (3537, 42));
}

/// #314: el informe viaja en **píxeles físicos** y el seam convierte con el
/// factor que informa el lector (el de su ventana: en DPI mixto el factor de
/// la petición puede ser el de otro monitor). El binding de GDK devuelve
/// píxeles de aplicación: con `GDK_SCALE=2` devolvió (2192, 141) para una
/// posición de dispositivo de (4384, 282).
///
/// Lo que fija: la tupla cruda se convierte **una sola vez**, con el factor
/// del lector, y el informe no reescala por segunda vez.
#[test]
fn the_origin_is_converted_to_physical_pixels_with_the_readers_factor() {
    // Factor 2: el origen lógico (1220, 0) se informa como (2440, 0).
    assert_eq!(rooted_origin((1, 1220, 0), 2.0), (2440, 0));
    // Factor 1.5: la conversión redondea (1220 × 1.5 = 1830, 42 × 1.5 = 63).
    assert_eq!(rooted_origin((1, 1220, 42), 1.5), (1830, 63));
}

#[test]
fn the_display_kind_classification_matches_the_transport_one() {
    // Fuente única del backend GDK efectivo (issue #180): X11 (y XWayland),
    // Wayland nativo, y lo demás desconocido (degrada al fallback por env).
    assert_eq!(kind_from_type_name("GdkX11Display"), DisplayKind::X11);
    assert_eq!(
        kind_from_type_name("GdkWaylandDisplay"),
        DisplayKind::Wayland
    );
    assert_eq!(
        kind_from_type_name("GdkBroadwayDisplay"),
        DisplayKind::Unknown
    );
    assert_eq!(kind_from_type_name(""), DisplayKind::Unknown);
}

#[test]
fn the_transport_comes_from_the_real_gdk_display_type() {
    assert_eq!(transport_from_type_name("GdkX11Display"), Transport::X11);
    assert_eq!(
        transport_from_type_name("GdkWaylandDisplay"),
        Transport::Other
    );
    assert_eq!(
        transport_from_type_name("GdkBroadwayDisplay"),
        Transport::Other
    );
    assert_eq!(transport_from_type_name(""), Transport::Other);
}

#[test]
fn the_size_tolerance_absorbs_the_window_manager_rounding() {
    assert!(size_matches((61, 181), (61, 181)));
    assert!(size_matches((61, 181), (62, 181)));
    assert!(size_matches((61, 181), (60, 180)));
    assert!(!size_matches((61, 181), (63, 181)));
    assert!(!size_matches((61, 181), (61, 183)));
    assert!(!size_matches((61, 181), (240, 181)));
}

#[test]
fn only_the_widget_window_may_place_its_own_bounds() {
    let ok = Bounds {
        x: 10,
        y: 20,
        w: 61,
        h: 181,
    };
    assert!(ok.validate_widget("widget").is_ok());
    // Sólo la ventana del widget puede colocarse.
    for label in ["detail", "settings", "overlay", ""] {
        assert!(ok.validate_widget(label).is_err(), "label: {label}");
    }
    // Y el rectángulo tiene que ser utilizable.
    assert!(Bounds { w: 0, ..ok }.validate_widget("widget").is_err());
    assert!(Bounds { h: 0, ..ok }.validate_widget("widget").is_err());
    assert!(Bounds { w: 1_000_001, ..ok }
        .validate_widget("widget")
        .is_err());
    assert!(Bounds { h: 1_000_001, ..ok }
        .validate_widget("widget")
        .is_err());
    assert!(Bounds { x: i32::MAX, ..ok }
        .validate_widget("widget")
        .is_err());
    assert!(Bounds { y: i32::MAX, ..ok }
        .validate_widget("widget")
        .is_err());
    assert!(Bounds {
        x: -1920,
        y: -100,
        ..ok
    }
    .validate_widget("widget")
    .is_ok());
}

#[test]
fn the_scale_conversion_uses_the_factor_the_request_was_computed_with() {
    // A escala 1 el round-trip es exacto; a 1,5 y 2 el gestor redondea al
    // píxel de dispositivo, así que el error físico es de 1 px como mucho.
    for scale in [1.0, 1.5, 2.0] {
        for physical in [61, 91, 181, 362] {
            let logical = to_logical(physical, scale);
            let back = to_physical(logical, scale);
            assert!(
                (back - physical).abs() <= 1,
                "scale {scale}: {physical} -> {logical} -> {back}"
            );
        }
    }
    // A escala 1,5 el tamaño físico pedido puede no existir: 91 px es 60,67
    // lógicos y el gestor concede 92 px físicos.
    assert_eq!(to_logical(91, 1.5), 61);
    assert_eq!(to_physical(61, 1.5), 92);
    // En DPI mixto manda el factor de la petición, no el de la ventana.
    let placement = Placement {
        bounds: Bounds {
            x: 0,
            y: 0,
            w: 100,
            h: 100,
        },
        anchor: Anchor::Top,
        scale: 1.25,
    };
    assert_eq!(to_logical(placement.bounds.w as i32, placement.scale), 80);
    assert_eq!(to_physical(80, placement.scale), 100);
}

#[test]
fn the_placement_payload_deserializes_with_its_bounds_anchor_and_scale() {
    // El payload es el que manda el frontend: rectángulo, borde anclado y el
    // factor con el que se calculó.
    let payload = r#"{"x":1859,"y":899,"w":61,"h":181,"anchor":"right","scale":1.5}"#;
    let placement: Placement = serde_json::from_str(payload).expect("the payload must deserialize");
    assert_eq!(
        placement.bounds,
        Bounds {
            x: 1859,
            y: 899,
            w: 61,
            h: 181
        }
    );
    assert_eq!(placement.anchor, Anchor::Right);
    assert_eq!(placement.scale, 1.5);
    // Y sin factor no hay colocación: la conversión necesita el factor con el
    // que se calculó el rectángulo.
    let without_scale = r#"{"x":1859,"y":899,"w":61,"h":181,"anchor":"right"}"#;
    assert!(serde_json::from_str::<Placement>(without_scale).is_err());
}

#[test]
fn the_report_travels_with_the_effective_geometry_and_its_reason_code() {
    let applied = Report {
        status: Status::Applied,
        bounds: Some(Bounds {
            x: 1859,
            y: 899,
            w: 61,
            h: 181,
        }),
        reason: None,
        read_back: true,
    };
    let json = serde_json::to_value(applied).unwrap();
    assert_eq!(json["status"], "applied");
    assert_eq!(json["bounds"]["x"], 1859);
    assert_eq!(json["bounds"]["w"], 61);
    assert!(json.get("reason").is_none());
    // La marca del read-back: el frontend sólo aplica la tolerancia del
    // redondeo a la geometría que vino del compositor.
    assert_eq!(json["read_back"], true);

    let limited = Report {
        status: Status::Limited,
        bounds: Some(Bounds {
            x: 0,
            y: 0,
            w: 320,
            h: 260,
        }),
        reason: Some(Reason::SizeRefused),
        read_back: true,
    };
    let json = serde_json::to_value(limited).unwrap();
    assert_eq!(json["status"], "limited");
    // El motivo es un código, no prosa de interfaz.
    assert_eq!(json["reason"], "size_refused");

    let superseded = Report {
        status: Status::Superseded,
        bounds: None,
        reason: Some(Reason::Superseded),
        read_back: false,
    };
    let json = serde_json::to_value(superseded).unwrap();
    assert_eq!(json["status"], "superseded");
    assert_eq!(json["reason"], "superseded");
    assert!(json["bounds"].is_null());
    assert_eq!(json["read_back"], false);
}

/// El ajuste de la tira en la ruta sin ciclo (#250): la ventana pide las
/// pistas `min == max` que el ciclo X11 sí manda, y la conversión usa el
/// factor con el que se calculó la petición.
#[test]
fn the_strip_asks_for_the_size_hints_on_native_wayland() {
    let plan = fit_plan(hyprland_profile(), Transport::Other);
    let mut surface = FakeFitSurface::new(1.0);
    let outcome = fit_widget(&mut surface, &plan, (61, 181), 1.0, || false);
    assert_eq!(outcome, FitOutcome::Applied);
    assert_eq!(
        surface.calls(),
        vec!["constraints 61x181"],
        "la tira pide las pistas de su tamaño"
    );
}

/// Fuera de Hyprland la tira no pide ninguna pista: el comportamiento de
/// siempre (S1).
#[test]
fn the_strip_asks_for_no_hints_outside_hyprland() {
    let plan = fit_plan(crate::window_fit::FitProfile::NONE, Transport::Other);
    let mut surface = FakeFitSurface::new(1.0);
    let outcome = fit_widget(&mut surface, &plan, (61, 181), 1.0, || false);
    assert_eq!(outcome, FitOutcome::NotRequested);
    assert!(
        surface.calls().is_empty(),
        "fuera de Hyprland no hay llamadas nuevas: {:?}",
        surface.calls()
    );
}

/// S9: una colocación caducada no deja su tamaño bloqueado (con `min == max`
/// fijadas, la ventana quedaría sujeta al tamaño viejo).
#[test]
fn a_superseded_strip_placement_does_not_apply_the_size_hints() {
    let plan = fit_plan(hyprland_profile(), Transport::Other);
    let mut surface = FakeFitSurface::new(1.0);
    // El cancelador dice que la colocación ya no es vigente.
    let outcome = fit_widget(&mut surface, &plan, (61, 181), 1.0, || true);
    assert_eq!(outcome, FitOutcome::Superseded);
    assert!(
        surface.calls().is_empty(),
        "una colocación caducada no toca la ventana: {:?}",
        surface.calls()
    );
}

/// S10: el cierre que no corrió (fallo del hilo de UI o timeout) se informa
/// con su motivo, no se descarta en silencio.
#[test]
fn a_native_call_that_never_ran_is_reported_with_its_reason() {
    let report = fit_report(None).expect("el cierre que no corrió se informa");
    assert_eq!(report.status, Status::Unverified);
    assert_eq!(report.reason, Some(Reason::ReadFailed));
    assert_eq!(report.bounds, None, "sin geometría que cachear");
}

/// S9: la colocación sustituida se informa como `superseded`.
#[test]
fn a_cancelled_native_placement_is_reported_as_superseded() {
    let report =
        fit_report(Some(FitOutcome::Superseded)).expect("la colocación cancelada se informa");
    assert_eq!(report.status, Status::Superseded);
    assert_eq!(report.reason, Some(Reason::Superseded));
    assert_eq!(report.bounds, None, "quedó a medias: no hay geometría");
}

/// Las pistas aplicadas no cortan la colocación: sigue su curso y se informa
/// como antes (sin motivo: en esta ruta no hay read-back).
#[test]
fn the_native_hints_do_not_stop_the_placement() {
    assert!(
        fit_report(Some(FitOutcome::Applied)).is_none(),
        "la colocación sigue"
    );
    assert!(
        fit_report(Some(FitOutcome::NotRequested)).is_none(),
        "la colocación sigue"
    );
}

/// Prueba en vivo de la secuencia nativa con un webview real (#179). No es
/// determinista: `GDK_BACKEND=x11 cargo test --locked widget_placement -- --ignored`.
#[cfg(target_os = "linux")]
#[test]
#[ignore = "needs an X11 session"]
fn the_native_sequence_grants_the_size_and_leaves_no_resize_permission() {
    use gtk::prelude::*;
    use webkit2gtk::WebViewExt;
    gtk::init().expect("GTK must initialise");
    // El transporte real de esta sesión: sin display X11 no hay transporte X11.
    let display = gtk::gdk::Display::default().expect("a display");
    let name = display.type_().name().to_string();
    assert_eq!(
        crate::widget_placement::transport_from_type_name(&name),
        Transport::X11
    );

    let window = gtk::Window::new(gtk::WindowType::Toplevel);
    window.set_decorated(false);
    window.set_resizable(false);
    window.set_default_size(320, 260);
    let view = webkit2gtk::WebView::new();
    view.load_html(
        "<html><body style='margin:0'><div style='width:61px;height:181px'></div></body></html>",
        None,
    );
    window.add(&view);
    settle(700);
    assert_ne!(
        window.size(),
        (61, 181),
        "la ventana arranca con su tamaño por defecto"
    );

    // La visibilidad es del frontend: la ventana se muestra antes de colocarla.
    window.show_all();
    settle(700);
    assert!(window.is_mapped(), "la ventana está visible");

    // La secuencia de producción: la pista fija el tamaño y el permiso de
    // resize se abre **sólo** alrededor del resize programático (la misma
    // llamada lo retira).
    assert!(
        crate::widget_placement::apply_size(&window, 61, 181),
        "el permiso de resize queda cerrado"
    );
    settle(600);
    assert_eq!(window.size(), (61, 181), "el tamaño se concede exacto");
    assert!(!window.is_resizable(), "el permiso está cerrado");

    // Y la posición se aplica con el tamaño fijo puesto: las pistas iguales no
    // bloquean el movimiento.
    window.move_(1859, 899);
    settle(400);
    assert_eq!(window.position(), (1859, 899), "la posición se aplica");

    // El tamaño sigue en pie después de la retirada: es lo que la pide el
    // widget y lo que el gestor respeta.
    settle(700);
    assert_eq!(
        window.size(),
        (61, 181),
        "el tamaño sobrevive a la retirada del permiso"
    );
    assert_eq!(
        window.position(),
        (1859, 899),
        "la posición sobrevive a la retirada del permiso"
    );

    // El read-back de GDK coincide con el compositor (sonda X11 opcional).
    let gdk_window = window.window().expect("the gdk window");
    let (gx, gy, gw, gh) = gdk_window.geometry();
    assert_eq!(
        (gx, gy, gw, gh),
        (1859, 899, 61, 181),
        "el read-back de GDK"
    );
    assert!(gdk_window.is_viewable(), "la ventana es visible");
    match std::env::var("QUORB_X11_GEOMETRY_PROBE") {
        Ok(probe) => {
            let output = std::process::Command::new(&probe)
                .args(["61", "181"])
                .output()
                .expect("the X11 probe must run");
            let tree = String::from_utf8_lossy(&output.stdout);
            println!("X11 window tree (abs=posición de raíz, size=tamaño):\n{tree}");
            assert!(
                tree.contains("abs=1859,899 size=61x181"),
                "el compositor sitúa la ventana donde se pidió:\n{tree}"
            );
        }
        Err(_) => {
            println!("sin QUORB_X11_GEOMETRY_PROBE: el contraste con el compositor no se ejecuta")
        }
    }
}

/// Deja que GTK procese los eventos (la respuesta del gestor) durante `ms`.
#[cfg(target_os = "linux")]
fn settle(ms: u64) {
    let until = std::time::Instant::now() + std::time::Duration::from_millis(ms);
    while std::time::Instant::now() < until {
        while gtk::events_pending() {
            let _ = gtk::main_iteration_do(false);
        }
        std::thread::sleep(std::time::Duration::from_millis(2));
    }
}

/// La puerta de arrastre (#314): mientras la persona arrastra la tira, la
/// regla **no corrige nada**.
///
/// Sin la puerta, la app pelea con la persona: durante el arrastre la ventana
/// desaparece de la lista del compositor, la regla cree que está en el vacío
/// y la devuelve a la pantalla anterior.
#[cfg(target_os = "linux")]
#[test]
fn while_the_person_drags_the_rule_moves_nothing() {
    let _guard = GateGuard::take();
    // La ventana está fuera de toda pantalla del sistema.
    let system = [crate::visibility::Monitor {
        name: Some("eDP-1".to_string()),
        rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
    }];
    let requested = crate::visibility::Rect::new(5000, 500, 64, 64);

    // Sin arrastre: la ventana que quedó fuera vuelve a su pantalla.
    let free = crate::widget_placement::decide_visible_bounds(
        requested, &system, None, None, None, None, None,
    );
    assert!(
        free.is_some(),
        "sin arrastre, la ventana fuera vuelve a su pantalla"
    );

    // Con arrastre: el intento no puede actuar (quien arrastra manda: la
    // puerta corta antes de corregir).
    record_move("widget");
    let attempt = reserve_attempt("widget");
    notify_drag(true);
    assert!(dragging(), "la puerta está armada");
    assert!(
        !may_act("widget", attempt, dragging()),
        "durante el arrastre la app no corrige nada"
    );
    notify_drag(false);
}

// ───── la regla de visibilidad, por el camino vivo (#314) ─────
//
// Se prueban por la regla viva (`decide_visible_bounds`, la misma
// que usan la colocación y `decide_after_move`).
//
// Números medidos el 2026-11-29: X, eDP-1 0..1920 y HDMI-A-1 1920..4480;
// compositor, eDP-1 0..1920 y HDMI-A-1 −2560..0. El desplazamiento entre los
// dos marcos es global: 4480 px.

/// El marco del sistema (X) de la máquina del owner: dos pantallas en fila.
#[cfg(target_os = "linux")]
fn system_screens() -> [crate::visibility::Monitor; 2] {
    [
        crate::visibility::Monitor {
            name: Some("eDP-1".to_string()),
            rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
        },
        crate::visibility::Monitor {
            name: Some("HDMI-A-1".to_string()),
            rect: crate::visibility::Rect::new(1920, 0, 2560, 1080),
        },
    ]
}

/// El marco del compositor: la pantalla grande está a la izquierda.
#[cfg(target_os = "linux")]
fn compositor_screens() -> [crate::visibility::Monitor; 2] {
    [
        crate::visibility::Monitor {
            name: Some("eDP-1".to_string()),
            rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
        },
        crate::visibility::Monitor {
            name: Some("HDMI-A-1".to_string()),
            rect: crate::visibility::Rect::new(-2560, 0, 2560, 1080),
        },
    ]
}

/// ¿La ventana, en el marco del sistema, cae dentro de alguna pantalla del
/// compositor con el corrimiento medido?
#[cfg(target_os = "linux")]
fn visible_in_the_compositor(x: i32, y: i32, w: u32, h: u32, offset: i32) -> bool {
    let rect = crate::visibility::Rect::new(x - offset, y, w, h);
    compositor_screens().iter().any(|m| m.rect.contains(&rect))
}

#[cfg(target_os = "linux")]
#[test]
fn a_window_the_compositor_sees_in_the_void_is_clipped_into_a_reachable_screen() {
    let system = system_screens();
    let compositor = compositor_screens();
    // Medido el 2026-11-29: la ventana está en X (0, 468) y el compositor la
    // ve en (−4480, 468). El desplazamiento medido es 4480 y el compositor la
    // ve en el vacío (−4480..−2560 no tiene ninguna pantalla).
    let window = crate::visibility::Rect::new(0, 468, 48, 194);
    let corrected = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        Some(window),
        Some((-4480, 468)),
        None,
        None,
    )
    .expect("la ventana en el vacío vuelve a una pantalla alcanzable");
    // El destino es el borde izquierdo de la única pantalla alcanzable (el
    // HDMI-A-1 del compositor, −2560), que en el marco del sistema es 1920.
    // Antes iba a (0, 468): en el compositor, el vacío.
    assert_eq!(
        corrected,
        Bounds {
            x: 1920,
            y: 468,
            w: 48,
            h: 194
        }
    );
    assert!(visible_in_the_compositor(
        corrected.x,
        corrected.y,
        48,
        194,
        4480
    ));
}

/// La ventana está ahora en la región de X que cae en el vacío (0, 468) y la
/// petición es para la región alcanzable (1920, 468): el compositor ve la
/// petición en −2560, dentro del HDMI-A-1, así que la ventana termina en esa
/// pantalla.
#[cfg(target_os = "linux")]
#[test]
fn a_placement_that_targets_the_reachable_screen_is_placed_in_that_screen() {
    let system = system_screens();
    let compositor = compositor_screens();
    let requested = crate::visibility::Rect::new(1920, 468, 48, 194);
    let actual = crate::visibility::Rect::new(0, 468, 48, 194);
    let corrected = crate::widget_placement::decide_visible_bounds(
        requested,
        &system,
        Some(&compositor),
        Some(actual),
        Some((-4480, 468)),
        None,
        None,
    )
    .expect("la colocación cae en la pantalla alcanzable");
    assert_eq!(
        corrected,
        Bounds {
            x: 1920,
            y: 468,
            w: 48,
            h: 194
        }
    );
    assert!(visible_in_the_compositor(
        corrected.x,
        corrected.y,
        48,
        194,
        4480
    ));
}

#[cfg(target_os = "linux")]
#[test]
fn a_window_the_compositor_sees_inside_is_not_touched() {
    let system = system_screens();
    let compositor = compositor_screens();
    // Con el desplazamiento 0 los dos marcos coinciden: la ventana que el
    // compositor ve dentro del eDP-1 no se toca. La persona la movió a
    // propósito y la app no pelea con el compositor.
    let window = crate::visibility::Rect::new(0, 468, 48, 194);
    let decision = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        Some(window),
        Some((0, 468)),
        None,
        None,
    );
    assert!(
        decision.is_none(),
        "dentro de una pantalla, la ventana no se toca: {decision:?}"
    );
}

/// El panel de detalle no lleva anclaje (tiene su propia dueña): por eso la
/// decisión va sin anclaje.
#[cfg(target_os = "linux")]
#[test]
fn the_detail_in_the_void_comes_back_to_a_reachable_screen() {
    let system = system_screens();
    let compositor = compositor_screens();
    // Medido el 2026-11-29: el detalle está en X (1843, 525) y el compositor
    // lo ve en (−2637, 525). El desplazamiento medido es 4480 y el compositor
    // lo ve en el vacío (a la izquierda del HDMI-A-1, que acaba en −2560).
    let window = crate::visibility::Rect::new(1843, 525, 77, 80);
    let corrected = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        Some(window),
        Some((-2637, 525)),
        None,
        None,
    )
    .expect("el detalle en el vacío vuelve a una pantalla alcanzable");
    // Al borde izquierdo del HDMI-A-1 del compositor (−2560), que en el marco
    // del sistema es 1920.
    assert_eq!(
        corrected,
        Bounds {
            x: 1920,
            y: 525,
            w: 77,
            h: 80
        }
    );
    assert!(visible_in_the_compositor(
        corrected.x,
        corrected.y,
        77,
        80,
        4480
    ));
}

#[cfg(target_os = "linux")]
#[test]
fn without_a_compositor_the_rule_decides_in_the_system_frame() {
    let system = system_screens();
    let window = crate::visibility::Rect::new(4403, 192, 48, 194);
    // Sin compositor no hay con qué decidir en su marco: la decisión sigue
    // siendo la del sistema, como siempre.
    let decision = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        None,
        None,
        None,
        Some(Anchor::Right),
        None,
    );
    assert!(
        decision.is_none(),
        "en el marco del sistema la ventana está dentro: no se toca: {decision:?}"
    );
    // Y la regla del sistema, sin cambios: en su marco la ventana está dentro
    // del HDMI-A-1 de X.
    assert_eq!(
        crate::visibility::contain(&window, &system, Some(Anchor::Right)),
        crate::visibility::Verdict::Visible
    );
}

#[cfg(target_os = "linux")]
#[test]
fn without_a_reachable_screen_nothing_is_moved() {
    let system = system_screens();
    let compositor = compositor_screens();
    // El desplazamiento medido (3000) no lleva a ninguna pantalla del
    // compositor a una pantalla del sistema: no hay destino y no se mueve
    // nada.
    let window = crate::visibility::Rect::new(0, 468, 48, 194);
    let decision = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        Some(window),
        Some((-3000, 468)),
        None,
        None,
    );
    assert!(
        decision.is_none(),
        "sin pantalla alcanzable no se mueve nada: {decision:?}"
    );
}

/// Sin la posición de la ventana en el compositor no hay desplazamiento
/// medido; sin read-back no hay posición real; y sin monitores no hay con
/// qué decidir.
#[cfg(target_os = "linux")]
#[test]
fn without_data_nothing_is_moved() {
    let system = system_screens();
    let compositor = compositor_screens();
    let window = crate::visibility::Rect::new(0, 468, 48, 194);
    // Sin la posición de la ventana en el compositor.
    let no_position = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        Some(window),
        None,
        None,
        None,
    );
    assert!(
        no_position.is_none(),
        "sin la posición en el compositor no se mueve nada: {no_position:?}"
    );
    // Y en la colocación, sin read-back, tampoco.
    let no_readback = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        None,
        None,
        None,
        None,
    );
    assert!(
        no_readback.is_none(),
        "sin read-back no se mueve nada: {no_readback:?}"
    );
    // Y sin monitores del sistema tampoco.
    let no_monitors: [crate::visibility::Monitor; 0] = [];
    let no_system = crate::widget_placement::decide_visible_bounds(
        window,
        &no_monitors,
        Some(&compositor),
        Some(window),
        Some((-4480, 468)),
        None,
        None,
    );
    assert!(
        no_system.is_none(),
        "sin monitores no se mueve nada: {no_system:?}"
    );
}

/// Pegada al borde derecho pero colgando por abajo: vuelve al borde derecho,
/// que es el que tenía. El anclaje es el que dice la configuración
/// (`dock_edge`), no una suposición de la regla.
#[cfg(target_os = "linux")]
#[test]
fn a_window_outside_its_monitor_comes_back_to_the_edge_it_was_glued_to() {
    let system = [crate::visibility::Monitor {
        name: Some("eDP-1".to_string()),
        rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
    }];
    let window = crate::visibility::Rect::new(1820, 1000, 100, 200);
    let corrected = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        None,
        None,
        None,
        Some(Anchor::Right),
        None,
    )
    .expect("hay corrección");
    assert_eq!((corrected.x, corrected.y), (1820, 880));
}

/// Una ventana más grande que su monitor, en la esquina: el recorte es el
/// monitor entero, o sea **la misma posición**. Moverla ahí no la mueve y
/// vuelve a disparar el evento de movimiento: el ciclo se repetiría.
///
/// En el camino vivo la regla **no mueve** la ventana (lo que se recorta es el
/// tamaño). Y cuando la ventana ya está donde tiene que estar, la regla no
/// propone nada: `None`.
#[cfg(target_os = "linux")]
#[test]
fn a_correction_that_would_not_move_the_window_is_not_a_correction() {
    let system = [crate::visibility::Monitor {
        name: Some("eDP-1".to_string()),
        rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
    }];
    let window = crate::visibility::Rect::new(0, 0, 3000, 2000);
    let corrected = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        None,
        None,
        None,
        Some(Anchor::Left),
        None,
    )
    .expect("la ventana más grande que su monitor se recorta");
    assert_eq!(
        (corrected.x, corrected.y),
        (0, 0),
        "la corrección no mueve la ventana: {corrected:?}"
    );
    // Y una vez dentro, la regla no propone nada (`None`): moverla donde ya
    // está no la movería y volvería a disparar el evento de movimiento.
    let inside = crate::visibility::Rect::new(0, 0, 1920, 1080);
    let still = crate::widget_placement::decide_visible_bounds(
        inside,
        &system,
        None,
        None,
        None,
        Some(Anchor::Left),
        None,
    );
    assert!(
        still.is_none(),
        "la ventana ya está donde tiene que estar: no hay corrección: {still:?}"
    );
}

/// La ventana que quedó fuera vuelve a una pantalla alcanzable; una segunda
/// pasada —la que dispara el `Moved` de esa vuelta— **no** vuelve a mover:
/// sin eso, la regla entra en bucle (medido: 2.929 eventos de movimiento).
///
/// Se prueba también con la lectura del compositor **tardía** (todavía la
/// posición vieja), **corrida** (la de antes del arrastre) o **ausente**: la
/// idempotencia no puede depender de que la lectura llegue a tiempo.
#[cfg(target_os = "linux")]
#[test]
fn the_correction_after_a_move_is_a_fixed_point() {
    // La puerta es global: este test la consulta, así que comparte el candado
    // con los tests que la arman.
    let _guard = GateGuard::take();
    let system = [
        crate::visibility::Monitor {
            name: Some("eDP-1".to_string()),
            rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
        },
        crate::visibility::Monitor {
            name: Some("HDMI-A-1".to_string()),
            rect: crate::visibility::Rect::new(1920, 0, 2560, 1080),
        },
    ];
    let compositor = [
        crate::visibility::Monitor {
            name: Some("eDP-1".to_string()),
            rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
        },
        crate::visibility::Monitor {
            name: Some("HDMI-A-1".to_string()),
            rect: crate::visibility::Rect::new(-2560, 0, 2560, 1080),
        },
    ];

    // La ventana quedó fuera de toda pantalla del sistema (5000, 500) y el
    // compositor la ve en (520, 500): el desplazamiento medido es 4480.
    let outside = crate::visibility::Rect::new(5000, 500, 64, 64);
    let first = match crate::widget_placement::decide_after_move(
        Some(outside),
        &system,
        Some(&compositor),
        Some((520, 500)),
        None,
        None,
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => panic!("fuera de toda pantalla, la ventana vuelve a una alcanzable: {other:?}"),
    };
    assert_ne!(
        (first.x, first.y),
        (outside.x, outside.y),
        "la corrección mueve la ventana de verdad: {first:?}"
    );

    // La segunda pasada: la ventana ya está donde la dejó la corrección y el
    // compositor ya la ve allí (4416 − 4480 = −64). La regla dice «no se toca
    // nada»: sin esto, el `Moved` de la vuelta volvería a corregir, y otra
    // vez, y otra vez.
    let already_inside = crate::visibility::Rect::new(first.x, first.y, 64, 64);
    let second = crate::widget_placement::decide_after_move(
        Some(already_inside),
        &system,
        Some(&compositor),
        Some((first.x - 4480, first.y)),
        None,
        None,
    );
    assert_eq!(
        second,
        MoveDecision::InPlace,
        "la segunda pasada no vuelve a mover: {second:?}"
    );

    // Con la lectura del compositor tardía (todavía la posición vieja),
    // corrida (la de antes del arrastre) o ausente, tampoco hay segunda
    // vuelta: la idempotencia no depende de que la lectura llegue a tiempo.
    for (name, position) in [
        ("tardía", Some((520, 500))),
        ("corrida", Some((0, 464))),
        ("ausente", None),
    ] {
        let second = crate::widget_placement::decide_after_move(
            Some(already_inside),
            &system,
            Some(&compositor),
            position,
            None,
            None,
        );
        assert!(
            !matches!(second, MoveDecision::Correct(_)),
            "con la lectura {name} no hay segunda vuelta: {second:?}"
        );
    }

    // Y sin compositor (la degradación): la corrección es la del marco del
    // sistema, y tampoco se repite.
    let first_without_compositor = match crate::widget_placement::decide_after_move(
        Some(outside),
        &system,
        None,
        None,
        None,
        None,
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => {
            panic!("sin compositor, la ventana vuelve a una pantalla del sistema: {other:?}")
        }
    };
    let second_without_compositor = crate::widget_placement::decide_after_move(
        Some(crate::visibility::Rect::new(
            first_without_compositor.x,
            first_without_compositor.y,
            64,
            64,
        )),
        &system,
        None,
        None,
        None,
        None,
    );
    assert_eq!(
        second_without_compositor,
        MoveDecision::InPlace,
        "sin compositor tampoco hay segunda vuelta: {second_without_compositor:?}"
    );
}

/// La ventana se queda fuera de toda pantalla y nadie la devuelve. Con la
/// persona arrastrando, la app no toca nada.
#[cfg(target_os = "linux")]
#[test]
fn the_rule_only_corrects_the_move_when_nobody_drags() {
    let _guard = GateGuard::take();
    let system = [
        crate::visibility::Monitor {
            name: Some("eDP-1".to_string()),
            rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
        },
        crate::visibility::Monitor {
            name: Some("HDMI-A-1".to_string()),
            rect: crate::visibility::Rect::new(1920, 0, 2560, 1080),
        },
    ];
    let compositor = [
        crate::visibility::Monitor {
            name: Some("eDP-1".to_string()),
            rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
        },
        crate::visibility::Monitor {
            name: Some("HDMI-A-1".to_string()),
            rect: crate::visibility::Rect::new(-2560, 0, 2560, 1080),
        },
    ];

    // La ventana quedó fuera de toda pantalla del sistema (5000, 500) y el
    // compositor la ve en (520, 500): el desplazamiento medido es 4480.
    let outside = crate::visibility::Rect::new(5000, 500, 64, 64);
    let in_the_compositor = Some((520, 500));

    // La ventana vigilada: el intento es el más reciente de los programados.
    record_move("widget");
    let attempt = reserve_attempt("widget");

    // Arrastrando: el intento no puede actuar (quien arrastra manda, S11).
    notify_drag(true);
    assert!(dragging(), "la puerta está armada");
    assert!(
        !may_act("widget", attempt, dragging()),
        "durante el arrastre la app no corrige nada"
    );
    notify_drag(false);

    // Sin arrastrar y fuera de pantalla: vuelve a una **alcanzable**. Con el
    // desplazamiento 4480 sólo el HDMI-A-1 del compositor es alcanzable (el
    // eDP-1 cae en el vacío), así que la ventana vuelve a (4416, 500) en el
    // marco del sistema: dentro del HDMI-A-1 (1920..4480).
    let corrected = match crate::widget_placement::decide_after_move(
        Some(outside),
        &system,
        Some(&compositor),
        in_the_compositor,
        None,
        None,
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => panic!("fuera de toda pantalla, la ventana vuelve a una alcanzable: {other:?}"),
    };
    assert_eq!(
        corrected,
        crate::detail_geometry::Bounds {
            x: 4416,
            y: 500,
            w: 64,
            h: 64
        }
    );

    // Sin arrastrar y **dentro** de una pantalla: no se mueve nada.
    let inside = crate::visibility::Rect::new(100, 100, 64, 64);
    let still = crate::widget_placement::decide_after_move(
        Some(inside),
        &system,
        Some(&compositor),
        Some((100, 100)),
        None,
        None,
    );
    assert_eq!(
        still,
        MoveDecision::InPlace,
        "dentro de una pantalla, la ventana no se mueve: {still:?}"
    );
}

// ───── los cables de la regla (#314) ─────

/// El bloque que abre a partir de `from`: del texto hasta la llave que lo
/// cierra.
#[cfg(target_os = "linux")]
fn block_that_opens(source: &str, from: usize) -> &str {
    let tail = &source[from..];
    let brace = tail.find('{').expect("el bloque abre");
    let mut depth = 0i32;
    for (i, c) in tail[brace..].char_indices() {
        match c {
            '{' => depth += 1,
            '}' => {
                depth -= 1;
                if depth == 0 {
                    return &tail[..brace + i + 1];
                }
            }
            _ => {}
        }
    }
    tail
}

/// Estructural a propósito: el `Moved` y el `invoke_handler` son **cables**, no
/// valores: no se pueden observar desde una prueba de comportamiento porque
/// haría falta una app de Tauri real.
#[cfg(target_os = "linux")]
#[test]
fn the_rule_wires_are_connected() {
    let source = include_str!("lib.rs");

    // (A) El bloque `Moved` llama a la regla de visibilidad: sin este cable,
    // la ventana que queda fuera de pantalla no vuelve nunca.
    let moved = source
        .find("if let WindowEvent::Moved(position) = event")
        .expect("el evento de movimiento se atiende");
    let block = block_that_opens(source, moved);
    assert!(
        block.contains("widget_placement::on_window_moved"),
        "el `Moved` llama a la regla: sin este cable, la ventana fuera de pantalla no vuelve"
    );

    // (B) El comando de la puerta del arrastre existe…
    let command = source
        .find("async fn set_drag_active(")
        .expect("el comando de la puerta del arrastre existe");
    let body = block_that_opens(source, command);
    assert!(
        body.contains("widget_placement::set_dragging(active, seq)"),
        "el comando arma la puerta del arrastre con la secuencia del aviso: {body}"
    );
    // …y está registrado: un comando que no está en el `invoke_handler` no
    // existe para el frontend (la puerta nunca se armaría y la regla pelearía
    // con la persona). El registro es un cable, no un valor: verlo desde una
    // prueba de comportamiento exigiría una app de Tauri real.
    let handler = source
        .find("invoke_handler(tauri::generate_handler![")
        .expect("el manejador de comandos existe");
    let end = source[handler..]
        .find(']')
        .expect("la lista de comandos cierra");
    let commands = &source[handler..=handler + end];
    assert!(
        commands.contains("set_drag_active"),
        "el comando está registrado en el `invoke_handler`"
    );

    // (B2) El comando de la semilla de la secuencia (#314, S16) existe y está
    // registrado: sin él, el front recargado vuelve a contar desde cero, el
    // backend descarta sus avisos y la puerta nunca se arma.
    let seed_cmd = source
        .find("fn drag_session_seq(")
        .expect("el comando de la semilla de la secuencia existe");
    let body = block_that_opens(source, seed_cmd);
    assert!(
        body.contains("widget_placement::mint_drag_seq()"),
        "el comando devuelve la semilla que mintea el backend: {body}"
    );
    assert!(
        commands.contains("drag_session_seq"),
        "el comando de la semilla está registrado en el `invoke_handler`"
    );

    // (C) La regla se aplica en el funnel de colocación de la tira.
    let placement = include_str!("widget_placement.rs");
    let place = placement
        .find("pub async fn place(")
        .expect("la colocación de la tira existe");
    let block = block_that_opens(placement, place);
    assert!(
        block.contains("visible_bounds_chosen("),
        "la colocación consulta la regla: sin este cable, la tira puede quedar fuera"
    );

    // (D) Y el camino del movimiento llega a la misma regla: el `Moved`
    // difiere el intento, el intento decide y la ventana se devuelve.
    //
    // El cable se queda como prueba estructural: no se puede observar sin
    // una app de Tauri real.
    let moved = placement
        .find("pub(crate) fn on_window_moved(")
        .expect("el camino del movimiento existe");
    let block = block_that_opens(placement, moved);
    assert!(
        block.contains("record_move("),
        "el movimiento pasa su etiqueta al camino que difiere el intento: {block}"
    );
    let records = placement
        .find("pub(crate) fn record_move(")
        .expect("el camino del movimiento con datos planos existe");
    let block = block_that_opens(placement, records);
    assert!(
        block.contains("schedule_attempt("),
        "el movimiento difiere el intento de corrección: {block}"
    );
    let schedules = placement
        .find("pub(crate) fn schedule_attempt(")
        .expect("el intento programado existe");
    let block = block_that_opens(placement, schedules);
    assert!(
        block.contains("attempt_correction(&window, attempt)"),
        "el intento programado lleva su número y corrige: {block}"
    );
    assert!(
        block.contains("next_attempt()"),
        "el intento reserva su número al programarse: {block}"
    );
    let attempt = placement
        .find("async fn attempt_correction(")
        .expect("el intento diferido existe");
    let block = block_that_opens(placement, attempt);
    assert!(
        block.contains("recover_after_move("),
        "el intento recupera la ventana con la regla: {block}"
    );
    assert!(
        block.contains("prepare_attempt("),
        "el intento consulta la vigilancia antes de corregir: {block}"
    );
    // El intento también mira la **caducidad** de la puerta: sin este cable,
    // un desarme perdido dejaría la ventana fuera de pantalla para siempre.
    let expiry = placement
        .find("pub(crate) fn retry_on_gate_expiry(")
        .expect("la caducidad de la puerta existe");
    let block = block_that_opens(placement, expiry);
    assert!(
        block.contains("drag_gate_expired()"),
        "la caducidad se pregunta antes de reintentar: {block}"
    );
    assert!(
        block.contains("retry_watched_windows()"),
        "la caducidad reintenta las ventanas vigiladas: {block}"
    );
    // Y el vigilante (el temporizador que la detecta) llama a esa misma
    // decisión: es un cable, no un valor (hace falta una app de Tauri real
    // para verlo).
    let watcher = placement
        .find("fn watch_gate_expiry(")
        .expect("el vigilante de la caducidad existe");
    let block = block_that_opens(placement, watcher);
    assert!(
        block.contains("guard_gate_expiry("),
        "el vigilante llama a la decisión de la caducidad: {block}"
    );
    let guard = placement
        .find("pub(crate) async fn guard_gate_expiry(")
        .expect("la decisión del vigilante existe");
    let block = block_that_opens(placement, guard);
    assert!(
        block.contains("retry_on_gate_expiry()"),
        "el vigilante programa el reintento al vencer el plazo: {block}"
    );
    // Y el intento mira la caducidad antes de corregir: sin este cable, un
    // desarme perdido deja la ventana fuera hasta el siguiente gesto.
    let attempt = placement
        .find("async fn attempt_correction(")
        .expect("el intento diferido existe");
    let block = block_that_opens(placement, attempt);
    assert!(
        block.contains("retry_on_gate_expiry()"),
        "el intento pregunta por la caducidad de la puerta: {block}"
    );
    // Y armar la puerta arma su vigilante.
    let dragging = placement
        .find("pub(crate) fn set_dragging(")
        .expect("el aviso de la puerta existe");
    let block = block_that_opens(placement, dragging);
    assert!(
        block.contains("watch_gate_expiry("),
        "armar la puerta arma su vigilante de caducidad: {block}"
    );
    // La vigilancia decide: sólo el intento más reciente de los programados
    // actúa, y con la puerta armada nadie actúa (#314).
    let watch = placement
        .find("pub(crate) fn may_act(")
        .expect("la guarda del intento existe");
    let block = block_that_opens(placement, watch);
    assert!(
        block.contains("watch.attempt == attempt"),
        "sólo el intento más reciente de la ventana actúa: {block}"
    );
    let recovers = placement
        .find("pub(crate) async fn recover_after_move(")
        .expect("la recuperación existe");
    let block = block_that_opens(placement, recovers);
    assert!(
        block.contains("decide_after_move("),
        "la recuperación decide con la regla: {block}"
    );
    // Y reconcilia la config con la pantalla observada: sin este cable, el
    // panel se queda en la pantalla anterior y la tira se separa de él.
    assert!(
        block.contains("reconcile_owner_monitor("),
        "la recuperación reconcilia la config: {block}"
    );
    // La escritura va por la transacción atómica y avisa: sin estos
    // cables, la config no se guarda o el front no se entera.
    let write = source
        .find("fn write_dock_monitor(")
        .expect("la escritura de la pantalla de la tira existe");
    let write_block = block_that_opens(source, write);
    assert!(
        write_block.contains("update_config("),
        "la escritura va por la transacción atómica: {write_block}"
    );
    assert!(
        write_block.contains("config-changed"),
        "la escritura avisa por `config-changed`: {write_block}"
    );
    // La puerta se vuelve a mirar **después** de leer: la lectura tarda (el
    // compositor va con límite) y la persona puede agarrar la tira mientras
    // tanto. Sin ventana nativa no se puede observar por efecto, así que el
    // cable queda estructural.
    let read = block.find("rule_inputs(").expect("la recuperación lee");
    let gate = block
        .rfind("dragging()")
        .expect("la recuperación mira la puerta");
    assert!(
        gate > read,
        "la recuperación vuelve a mirar la puerta después de leer: {block}"
    );
    let chosen = placement
        .find("pub(crate) async fn visible_bounds_chosen(")
        .expect("el camino de la colocación existe");
    let block = block_that_opens(placement, chosen);
    let read = block.find("rule_inputs(").expect("la colocación lee");
    let gate = block
        .rfind("dragging()")
        .expect("la colocación mira la puerta");
    assert!(
        gate > read,
        "la colocación vuelve a mirar la puerta después de leer: {block}"
    );

    // (E) Y en el del detalle: la misma regla, sin copia, y con la pantalla
    // de la tira como destino.
    let detail = include_str!("detail_placement.rs");
    let place = detail
        .find("pub async fn place(")
        .expect("la colocación del detalle existe");
    let block = block_that_opens(detail, place);
    assert!(
        block.contains("widget_placement::visible_bounds_chosen("),
        "el detalle consulta la misma regla: sin este cable, el panel puede quedar fuera"
    );
    assert!(
        block.contains("dock_monitor(window)"),
        "el detalle sale en la pantalla de la tira: {block}"
    );
}

/// El intento diferido consulta la puerta **antes** de corregir (#314).
///
/// `attempt_correction` espera 400 ms a que la ventana se quede quieta: si la
/// persona vuelve a agarrar la tira dentro de esa espera, el backend corregiría
/// en mitad del arrastre. La decisión se mira **por su valor**, no leyendo el
/// código del intento.
#[cfg(target_os = "linux")]
#[test]
fn with_the_gate_armed_the_attempt_cannot_act() {
    let _guard = GateGuard::take();
    // La ventana está vigilada y este intento es el más reciente: lo único que
    // lo frena es la puerta.
    record_move("widget");
    let attempt = reserve_attempt("widget");
    assert!(
        may_act("widget", attempt, false),
        "el intento vigente: la vigilancia no lo frena"
    );

    // Con la persona arrastrando, el intento no puede actuar.
    notify_drag(true);
    assert!(dragging(), "la puerta está armada");
    assert!(
        !may_act("widget", attempt, dragging()),
        "con la puerta armada el intento no puede actuar"
    );
    notify_drag(false);
}

/// Con la puerta abierta y la ventana quieta, el intento **sí** puede actuar
/// (#314).
#[cfg(target_os = "linux")]
#[test]
fn with_the_gate_open_and_the_window_still_the_attempt_can_act() {
    let _guard = GateGuard::take();
    // El intento se difiere: la ventana lleva quieta `MOVE_STILL_FOR` antes
    // de que el intento actúe.
    record_move("widget");
    let attempt = reserve_attempt("widget");
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "el intento se difiere hasta que la ventana se queda quieta"
    );

    assert!(!dragging(), "la puerta está abierta");
    assert!(
        may_act("widget", attempt, false),
        "sin puerta y con la ventana quieta, el intento puede actuar"
    );
}

/// El camino del movimiento, con datos planos, **programa** el intento
/// (#314).
///
/// No hace falta una ventana nativa: con la etiqueta basta, y el efecto se ve
/// en el intento que queda programado.
#[cfg(target_os = "linux")]
#[test]
fn the_move_schedules_the_attempt_for_the_label() {
    let _guard = GateGuard::take();
    // La ventana se movió y quedó fuera de toda pantalla.
    record_move("widget");

    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "el movimiento difiere el intento de corrección de esa etiqueta"
    );
}

/// Con **dos** pantallas alcanzables, el detalle va a la pantalla de la tira y
/// no a la de mayor solape (#314): el panel cuelga de la eDP-1, pero la
/// pantalla de la tira es el HDMI-A-1.
#[cfg(target_os = "linux")]
#[test]
fn the_detail_does_not_jump_to_the_other_screen() {
    let system = [
        crate::visibility::Monitor {
            name: Some("eDP-1".to_string()),
            rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
        },
        crate::visibility::Monitor {
            name: Some("HDMI-A-1".to_string()),
            rect: crate::visibility::Rect::new(1920, 0, 2560, 1080),
        },
    ];
    // El compositor coincide con el sistema (desplazamiento 0): las dos
    // pantallas son alcanzables.
    let compositor = system.clone();

    // El panel cuelga del borde derecho de la eDP-1: no cabe en ella.
    let window = crate::visibility::Rect::new(1800, 525, 200, 80);
    let in_the_compositor = Some((1800, 525));

    // Sin preferencia: el respaldo es la pantalla de más solape (la eDP-1).
    let no_preferred = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        Some(window),
        in_the_compositor,
        None,
        None,
    )
    .expect("sin preferencia hay respaldo");
    assert_eq!(
        (no_preferred.x, no_preferred.y),
        (1720, 525),
        "el respaldo es la pantalla de más solape: {no_preferred:?}"
    );

    // Con la pantalla de la tira (el HDMI-A-1): el panel se recorta dentro de
    // ella y no salta a la otra.
    let with_strip = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        Some(window),
        in_the_compositor,
        None,
        Some("HDMI-A-1"),
    )
    .expect("con la pantalla de la tira hay destino");
    assert_eq!(
        (with_strip.x, with_strip.y),
        (1920, 525),
        "el panel entra en la pantalla de la tira: {with_strip:?}"
    );
    assert!(
        with_strip.x + with_strip.w as i32 <= 4480,
        "el panel no se sale de la pantalla elegida: {with_strip:?}"
    );
    assert_ne!(
        with_strip.x, no_preferred.x,
        "la preferencia cambia el destino: {with_strip:?} vs {no_preferred:?}"
    );
}

/// La puerta del arrastre es global: los tests que la tocan se serializan
/// para que no se pisen.
static GATE_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());

/// La secuencia de los avisos de prueba: cada aviso es más nuevo que el
/// anterior, como en el frontend (`setDragActive(active, seq)`).
static TEST_SEQ: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

/// Un aviso del frontend con la secuencia siguiente.
fn notify_drag(active: bool) {
    let seq = TEST_SEQ.fetch_add(1, std::sync::atomic::Ordering::SeqCst) + 1;
    set_dragging(active, seq);
}

/// Serializa los tests que tocan la puerta global y la deja desarmada al
/// terminar, aunque el test falle a medias. También vacía el estado de
/// corrección por ventana y los intentos programados: es global, como la
/// puerta.
struct GateGuard {
    _lock: std::sync::MutexGuard<'static, ()>,
}

impl GateGuard {
    fn take() -> Self {
        let lock = GATE_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        // Cada test arranca con la puerta recién creada y sin ventanas
        // vigiladas: los avisos de uno no pueden descartar los de otro.
        TEST_SEQ.store(0, std::sync::atomic::Ordering::SeqCst);
        reset_drag_gate();
        #[cfg(target_os = "linux")]
        reset_watches();
        Self { _lock: lock }
    }
}

impl Drop for GateGuard {
    fn drop(&mut self) {
        notify_drag(false);
        #[cfg(target_os = "linux")]
        reset_watches();
        reset_drag_gate();
    }
}

/// La puerta del arrastre **caduca sola** (#314).
///
/// Si el IPC de desarme se pierde, la bandera se quedaba armada y la regla
/// dejaba de corregir hasta el siguiente gesto. Con el plazo, la puerta se
/// desarma sola; el front la renueva mientras dura el gesto.
#[test]
fn the_drag_gate_expires_on_its_own() {
    let _guard = GateGuard::take();
    // Recién armada: la puerta está armada.
    notify_drag(true);
    assert!(dragging(), "recién armada, la puerta está armada");

    // Re-armarla renueva el plazo.
    arm_drag_until(std::time::Instant::now() + DRAG_GATE_TTL);
    assert!(dragging(), "la puerta se renueva al re-armarla");

    // Pasado el plazo, la puerta se desarma sola. Sin dormir: el seam permite
    // armar con un plazo vencido.
    arm_drag_until(std::time::Instant::now() - std::time::Duration::from_secs(1));
    assert!(!dragging(), "pasado el plazo, la puerta se desarma sola");

    notify_drag(false);
}

/// Una renovación que llega **después** del desarme no puede rearmar la puerta
/// (#314).
///
/// `set_drag_active` es asíncrono: una renovación ya en vuelo puede procesarse
/// después del `false` que desarma. Con la puerta rearmada, la regla se queda
/// muda hasta el siguiente gesto (o hasta los 10 s del plazo). Por eso cada
/// aviso lleva su secuencia y uno más viejo que el aplicado se descarta.
#[test]
fn a_late_notice_does_not_rearm_the_gate_after_the_disarm() {
    let _guard = GateGuard::take();
    // El gesto: armado (1) y renovación (2).
    set_dragging(true, 1);
    set_dragging(true, 2);
    assert!(dragging(), "el gesto armó la puerta");

    // El desarme sale con la secuencia siguiente.
    set_dragging(false, 3);
    assert!(!dragging(), "el desarme desarmó la puerta");

    // La renovación (2) llega tarde: es más vieja que el desarme aplicado.
    set_dragging(true, 2);
    assert!(
        !dragging(),
        "una renovación vieja no rearma la puerta después del desarme"
    );

    // Y un aviso nuevo sí la arma: los avisos siguientes no quedan mudos.
    set_dragging(true, 4);
    assert!(dragging(), "un aviso nuevo sigue armando la puerta");
    set_dragging(false, 5);
    assert!(!dragging(), "y el desarme nuevo la desarma");
}

/// La secuencia del front se reinicia con cada carga del webview y la del
/// backend no (#314, S16).
///
/// Sin la semilla del backend, el primer aviso tras recargar el webview
/// tendría un número más viejo que el que el backend ya aplicó: se descartaría
/// y la puerta nunca se armaría —la regla pelearía con la persona que
/// arrastra—. La semilla que da el backend es la base del front.
#[test]
fn the_seed_arms_the_gate_after_reloading_the_webview() {
    let _guard = GateGuard::take();
    // Una sesión anterior: el backend ya aplicó avisos y su secuencia quedó
    // alta.
    mint_drag_seq_at(57);
    assert_eq!(
        drag_gate_seq(),
        57,
        "la sesión anterior dejó la secuencia del backend alta"
    );

    // El webview se recarga: el front pide la semilla al backend y la usa
    // como base de sus avisos.
    let seed = mint_drag_seq();
    assert!(
        seed > 57,
        "la semilla supera lo que el backend ya aplicó: {seed}"
    );
    assert!(
        !dragging(),
        "la semilla no arma la puerta por su cuenta: sólo dice por dónde contar"
    );

    // El primer aviso del front, con la semilla, arma la puerta (no se
    // descarta como viejo).
    set_dragging(true, seed);
    assert!(dragging(), "el primer aviso tras la recarga arma la puerta");
    set_dragging(false, seed);
    assert!(
        !dragging(),
        "el desarme con la misma semilla desarma la puerta"
    );
}

/// La semilla no baja aunque el reloj del sistema salte hacia atrás (#314,
/// S16).
///
/// El clampeo (`max(ahora, secuencia + 1)`) es lo que garantiza que la
/// semilla nunca retrocede: sin él, un salto del reloj haría que el front
/// volviera a contar por debajo de lo que el backend ya aplicó.
#[test]
fn the_seed_does_not_drop_when_the_clock_goes_backwards() {
    let _guard = GateGuard::take();
    mint_drag_seq_at(500);
    assert_eq!(drag_gate_seq(), 500, "la secuencia del backend quedó alta");

    // El reloj salta hacia atrás: la semilla no puede bajar.
    let seed = mint_drag_seq_at(100);
    assert!(seed > 500, "la semilla no baja con el reloj atrás: {seed}");
    assert_eq!(seed, 501, "la semilla sigue contando por encima");
}

/// Mintear la semilla no desarma la puerta (#314, S16).
///
/// La semilla es sólo un número: no toca el plazo de la puerta ni la arma ni
/// la desarma. Si la desarmara, el gesto en curso perdería la protección
/// (la regla corregiría la ventana con la persona arrastrándola).
#[test]
fn minting_the_seed_does_not_disarm_the_gate() {
    let _guard = GateGuard::take();
    // El gesto armó la puerta.
    notify_drag(true);
    assert!(dragging(), "el gesto armó la puerta");

    // La semilla no toca el plazo.
    let seed = mint_drag_seq_at(10_000);
    assert!(
        dragging(),
        "mintear la semilla no desarma la puerta: el plazo no se tocó"
    );

    // Y el desarme (con la secuencia vigente) sí la desarma.
    set_dragging(false, seed);
    assert!(!dragging(), "el desarme con la semilla desarma la puerta");
}

/// Dos `Moved` seguidos programan dos intentos: sólo el más reciente actúa
/// (#314).
///
/// Sin esto, los dos corrigen a la vez y se pisan el read-back; el número del
/// intento cubre también las lecturas que llegan desordenadas (gana el
/// programado último, no el que despierta último).
#[cfg(target_os = "linux")]
#[test]
fn only_the_latest_scheduled_attempt_acts() {
    let _guard = GateGuard::take();
    // Dos `Moved`: dos intentos programados para la misma ventana.
    record_move("widget");
    let first = reserve_attempt("widget");
    let second = reserve_attempt("widget");

    // Sólo el más reciente actúa; el viejo llegó tarde (su lectura puede
    // llegar después de la del nuevo).
    assert!(
        !may_act("widget", first, false),
        "el intento viejo no actúa aunque despierte el último"
    );
    assert!(may_act("widget", second, false), "el más reciente actúa");
}

/// Al desarmar la puerta, cada ventana vigilada vuelve a intentarlo (#314):
/// durante el gesto la regla no dijo nada, así que la ventana que se soltó
/// fuera de pantalla no vuelve sola.
#[cfg(target_os = "linux")]
#[test]
fn when_the_gate_is_disarmed_the_watched_window_tries_again() {
    let _guard = GateGuard::take();
    // La ventana ya está vigilada: el `Moved` la anotó y programó su intento.
    schedule_attempt("widget", MOVE_STILL_FOR);
    // Se olvidan los intentos ya anotados (la vigilancia de la ventana queda).
    clear_retries();

    // El gesto: la puerta se arma y se desarma.
    notify_drag(true);
    notify_drag(false);

    // El desarme programa un intento para la ventana vigilada.
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "el desarme vuelve a intentar la corrección de la ventana vigilada"
    );
}

/// Un rechazo no es el final: el intento siguiente queda programado para
/// cuando termine el enfriamiento (#314, S3).
///
/// Un rechazo significa que otro tiene el control de la ventana: reintentar
/// en seguida sólo repite el rechazo. La ventana sigue fuera de pantalla, así
/// que hay que volver a intentarlo.
#[cfg(target_os = "linux")]
#[test]
fn a_refusal_schedules_the_next_attempt_for_the_end_of_the_cooldown() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();

    // El primer fallo del episodio se avisa…
    assert!(
        note_refusal("widget", base),
        "el primer fallo del episodio se avisa"
    );
    // …y el intento queda programado para el **final** del enfriamiento.
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_COOLDOWN)],
        "el intento se programa al terminar el enfriamiento"
    );
    // El mismo episodio no avisa dos veces: el motivo se dice una vez.
    assert!(
        !note_refusal("widget", base),
        "el mismo episodio no avisa dos veces"
    );
}

/// El enfriamiento **crece** con los rechazos del episodio y tiene tope
/// (#314, S3).
///
/// El gestor puede rechazar mucho tiempo: esperar lo mismo entre intento e
/// intento no gana nada, sólo insiste.
#[cfg(target_os = "linux")]
#[test]
fn the_cooldown_grows_with_the_refusals_and_has_a_cap() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();

    for (rechazos, esperado) in [
        (1, MOVE_COOLDOWN),
        (2, MOVE_COOLDOWN * 2),
        (3, MOVE_COOLDOWN * 4),
        (4, MOVE_COOLDOWN * 8),
        (5, MOVE_COOLDOWN_MAX),
    ] {
        clear_retries();
        note_refusal("widget", base);
        assert_eq!(
            scheduled_retries(),
            vec![("widget".to_string(), esperado)],
            "con {rechazos} rechazos el enfriamiento es {esperado:?}"
        );
    }
}

/// Cerrar el episodio reinicia el enfriamiento (#314, S3): un episodio nuevo
/// (la ventana volvió a su sitio y volvió a salir) empieza con la base.
#[cfg(target_os = "linux")]
#[test]
fn closing_the_episode_restarts_the_cooldown() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();

    note_refusal("widget", base);
    note_refusal("widget", base);
    clear_retries();
    note_refusal("widget", base);
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_COOLDOWN * 4)],
        "tres rechazos: el enfriamiento creció"
    );

    // La ventana vuelve a su sitio: el episodio se cierra.
    close_episode("widget");
    clear_retries();
    note_refusal("widget", base);
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_COOLDOWN)],
        "un episodio nuevo empieza con el enfriamiento de base"
    );
}

/// La caducidad de la puerta programa el reintento de las ventanas vigiladas
/// (#314, S2).
///
/// El desarme perdido es justo el caso que la caducidad cubre: la puerta
/// venció sin que nadie la bajara y la ventana que quedó fuera de pantalla
/// durante el gesto ya no tiene ningún `Moved` nuevo que la despierte.
#[cfg(target_os = "linux")]
#[test]
fn the_gate_expiry_schedules_the_retry_of_the_watched_windows() {
    let _guard = GateGuard::take();
    // La ventana vigilada: el `Moved` la anotó y programó su intento.
    schedule_attempt("widget", MOVE_STILL_FOR);
    clear_retries();

    // El plazo vence (el seam permite armar con un plazo vencido).
    arm_drag_until(std::time::Instant::now() - std::time::Duration::from_secs(1));
    retry_on_gate_expiry();
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "la caducidad programa el reintento de la ventana vigilada"
    );

    // Y no se programa de más: el plazo quedó limpio, así que la siguiente
    // consulta ya no descubre ninguna caducidad.
    clear_retries();
    retry_on_gate_expiry();
    assert!(
        scheduled_retries().is_empty(),
        "la caducidad se programa una sola vez: {:?}",
        scheduled_retries()
    );
}

/// Un «no supe» no cierra el episodio: la ventana sigue sin saber dónde está
/// (#314, S4).
#[cfg(target_os = "linux")]
#[test]
fn an_unknown_does_not_close_the_episode_and_schedules_the_next_attempt() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();

    // El episodio está abierto: el primer fallo se avisa.
    assert!(
        note_refusal("widget", base),
        "el primer fallo del episodio se avisa"
    );
    clear_retries();

    // La lectura falla: la ventana sigue sin saber dónde está.
    resolve_unknown("widget", base);
    assert!(episode_open("widget"), "el «no supe» no cierra el episodio");
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_COOLDOWN)],
        "el intento se reprograma"
    );
}

/// El retroceso del «no supe» crece y tiene tope (#314, S6).
#[cfg(target_os = "linux")]
#[test]
fn the_unknown_chain_grows_and_stops_at_its_cap() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();

    let mut esperas = Vec::new();
    for _ in 0..5 {
        clear_retries();
        resolve_unknown("widget", base);
        esperas.push(scheduled_retries()[0].1);
    }
    assert_eq!(
        esperas,
        vec![
            MOVE_COOLDOWN,
            MOVE_COOLDOWN * 2,
            MOVE_COOLDOWN * 4,
            MOVE_COOLDOWN * 8,
            MOVE_COOLDOWN_MAX,
        ],
        "el «no supe» crece como el enfriamiento: {esperas:?}"
    );

    // Agotado el tope, su cadena para: no queda nada corriendo en silencio.
    for _ in 0..=UNKNOWN_MAX {
        clear_retries();
        resolve_unknown("widget", base);
    }
    assert!(
        scheduled_retries().is_empty(),
        "agotado el tope, el «no supe» no programa más: {:?}",
        scheduled_retries()
    );
}

/// Una ventana oculta no está en ninguna pantalla: su ciclo para (#314, S6).
#[cfg(target_os = "linux")]
#[test]
fn a_hidden_window_stops_the_unknown_chain() {
    let _guard = GateGuard::take();
    clear_retries();
    set_visibility("widget", false);

    resolve_unknown("widget", std::time::Instant::now());
    assert!(
        scheduled_retries().is_empty(),
        "una ventana oculta no mantiene el ciclo: {:?}",
        scheduled_retries()
    );
}

/// Una ventana oculta para la cadena de rechazos (#314, S2): no programa más
/// intentos; al volver a verse, un `Moved` nuevo arranca uno normal.
#[cfg(target_os = "linux")]
#[test]
fn a_hidden_window_stops_the_refusal_chain_and_a_visible_one_resumes_it() {
    let _guard = GateGuard::take();
    let now = std::time::Instant::now();
    assert!(!refusal_open("widget"), "sin vigilancia no hay rechazo");
    set_visibility("widget", false);
    note_refusal("widget", now);
    assert!(scheduled_retries().is_empty(), "oculta no programa");
    assert!(refusal_open("widget"), "el rechazo queda anotado");

    let after = now + MOVE_COOLDOWN + std::time::Duration::from_millis(1);
    let attempt = reserve_attempt("widget");
    let step = prepare_attempt("widget", after, attempt, false);
    assert_eq!(step, Step::Hidden, "oculta no actúa ni reprograma");
    assert!(scheduled_retries().is_empty(), "oculta no reprograma");

    set_visibility("widget", true);
    record_move("widget");
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "visible"
    );
    clear_retries();
    let attempt = reserve_attempt("widget");
    let step = prepare_attempt("widget", after, attempt, false);
    assert_eq!(step, Step::Act, "el intento vuelve a actuar");
}

/// El tope del «no supe» no corta la cadena de los rechazos (#314, S6): son
/// dos contadores independientes.
#[cfg(target_os = "linux")]
#[test]
fn the_cap_of_the_unknown_chain_does_not_cut_the_refusal_chain() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();
    // Una cadena de rechazos: el enfriamiento crece con ellos.
    note_refusal("widget", base);
    note_refusal("widget", base);

    // El tope del «no supe» se agota: a partir de ahí su cadena no se
    // reprograma.
    for _ in 0..=UNKNOWN_MAX {
        clear_retries();
        resolve_unknown("widget", base);
    }
    assert!(
        scheduled_retries().is_empty(),
        "el tope del «no supe» para su cadena: {:?}",
        scheduled_retries()
    );

    // La cadena de rechazos sigue viva: el tope de una no corta a la otra.
    let attempt = reserve_attempt("widget");
    assert_eq!(
        prepare_attempt("widget", base, attempt, false),
        Step::Wait(MOVE_COOLDOWN * 2),
        "los dos rechazos siguen creciendo el enfriamiento"
    );
}

/// Un intento que no puede actuar **por enfriamiento** se reprograma para el
/// final del enfriamiento (#314, S5).
///
/// La cadena no depende de que pase un evento externo: un intento que no
/// puede actuar deja el siguiente programado.
#[cfg(target_os = "linux")]
#[test]
fn an_attempt_blocked_by_the_cooldown_reschedules_itself() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();
    // Un rechazo deja el enfriamiento anotado.
    note_refusal("widget", base);
    clear_retries();

    let attempt = reserve_attempt("widget");
    assert_eq!(
        prepare_attempt("widget", base, attempt, false),
        Step::Wait(MOVE_COOLDOWN),
        "el intento espera a que termine el enfriamiento"
    );
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_COOLDOWN)],
        "el intento se reprograma para el final del enfriamiento"
    );
}

/// El desarme durante un enfriamiento deja el reintento para el final del
/// enfriamiento (#314, S3): otro tiene el control de la ventana.
#[cfg(target_os = "linux")]
#[test]
fn the_disarm_waits_for_the_pending_cooldown() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();
    // Un rechazo deja el enfriamiento anotado.
    note_refusal("widget", base);
    clear_retries();

    // El gesto termina durante el enfriamiento.
    notify_drag(true);
    notify_drag(false);

    let pendientes = scheduled_retries();
    assert_eq!(
        pendientes.len(),
        1,
        "el desarme programa un reintento: {pendientes:?}"
    );
    let (etiqueta, espera) = &pendientes[0];
    assert_eq!(etiqueta, "widget");
    assert!(
        *espera > MOVE_COOLDOWN - std::time::Duration::from_millis(100) && *espera <= MOVE_COOLDOWN,
        "el reintento queda para el final del enfriamiento: {espera:?}"
    );
}

/// Pasado el enfriamiento, el intento **actúa** (#314, S3, S5).
///
/// Un plazo vencido no puede seguir esperando: si siguiera esperando, la
/// cadena se quedaría en el mismo sitio y la ventana no volvería nunca.
#[cfg(target_os = "linux")]
#[test]
fn the_attempt_acts_once_the_cooldown_has_expired() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();
    note_refusal("widget", base);
    clear_retries();

    let after = base + MOVE_COOLDOWN + std::time::Duration::from_millis(1);
    let attempt = reserve_attempt("widget");
    let step = prepare_attempt("widget", after, attempt, false);
    assert_eq!(
        step,
        Step::Act,
        "tras el enfriamiento el intento actúa: {step:?} / programados {:?}",
        scheduled_retries()
    );
}

/// Pasado el retroceso del «no supe», el intento **actúa** (#314, S4, S6).
#[cfg(target_os = "linux")]
#[test]
fn the_attempt_acts_once_the_unknown_backoff_has_expired() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();
    resolve_unknown("widget", base);
    clear_retries();

    let after = base + MOVE_COOLDOWN + std::time::Duration::from_millis(1);
    let attempt = reserve_attempt("widget");
    let step = prepare_attempt("widget", after, attempt, false);
    assert_eq!(
        step,
        Step::Act,
        "tras el retroceso el intento actúa: {step:?} / programados {:?}",
        scheduled_retries()
    );
}

/// La cadena de los rechazos llega a un intento que **actúa** (#314, S3, S5).
///
/// La cadena no se queda esperando un plazo ya vencido: cada espera la
/// empuja un poco más allá y el intento acaba encontrando su momento.
#[cfg(target_os = "linux")]
#[test]
fn the_refusal_chain_reaches_an_attempt_that_acts() {
    let _guard = GateGuard::take();
    let mut now = std::time::Instant::now();
    note_refusal("widget", now);
    clear_retries();

    let mut steps: Vec<String> = Vec::new();
    for _ in 0..8 {
        let attempt = reserve_attempt("widget");
        match prepare_attempt("widget", now, attempt, false) {
            Step::Act => {
                steps.push("act".to_string());
                break;
            }
            Step::Wait(wait) => {
                steps.push(format!("wait {wait:?}"));
                now += wait + std::time::Duration::from_millis(1);
            }
            other => {
                steps.push(format!("{other:?}"));
                break;
            }
        }
    }
    assert_eq!(
        steps.last().map(String::as_str),
        Some("act"),
        "la cadena llega a actuar: {steps:?}"
    );
}

/// El segundo rechazo del episodio es alcanzable: el primero deja pasar su
/// enfriamiento (#314, S3).
#[cfg(target_os = "linux")]
#[test]
fn a_second_refusal_is_reachable_after_the_cooldown() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();
    note_refusal("widget", base);

    let after = base + MOVE_COOLDOWN + std::time::Duration::from_millis(1);
    let attempt = reserve_attempt("widget");
    assert_eq!(
        prepare_attempt("widget", after, attempt, false),
        Step::Act,
        "el primer reintento actúa"
    );

    clear_retries();
    note_refusal("widget", after);
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_COOLDOWN * 2)],
        "el segundo rechazo crece: {:?}",
        scheduled_retries()
    );
}

/// El tope de la cadena de «no supe» es de seis reintentos (#314, S6).
#[cfg(target_os = "linux")]
#[test]
fn the_unknown_cap_is_exactly_six_scheduled_retries() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();
    let mut scheduled = 0;
    for _ in 0..12 {
        clear_retries();
        resolve_unknown("widget", base);
        if !scheduled_retries().is_empty() {
            scheduled += 1;
        }
    }
    assert_eq!(
        scheduled, UNKNOWN_MAX,
        "el tope es de {UNKNOWN_MAX} reintentos: {scheduled}"
    );
}

/// Una lectura fallida no cierra el episodio ni reinicia el enfriamiento
/// (#314, S4).
///
/// La ventana sigue sin saber dónde está: el episodio sigue abierto y el
/// enfriamiento del rechazo sigue en pie. Con un enfriamiento más largo que
/// el retroceso del «no supe», los dos plazos se distinguen.
#[cfg(target_os = "linux")]
#[test]
fn the_failed_read_does_not_reset_a_longer_cooldown() {
    let _guard = GateGuard::take();
    let base = std::time::Instant::now();
    // Dos rechazos: el enfriamiento es de 4 s.
    note_refusal("widget", base);
    note_refusal("widget", base);
    clear_retries();

    // La lectura falla: el retroceso del «no supe» es de 2 s.
    resolve_unknown("widget", base);
    assert!(
        episode_open("widget"),
        "una lectura fallida no cierra el episodio"
    );

    // El enfriamiento de 4 s sigue en pie: la lectura fallida no lo reinicia.
    let attempt = reserve_attempt("widget");
    let step = prepare_attempt(
        "widget",
        base + std::time::Duration::from_millis(10),
        attempt,
        false,
    );
    assert!(
        matches!(step, Step::Wait(w) if w > MOVE_COOLDOWN * 2 - std::time::Duration::from_millis(100)),
        "el enfriamiento de 4 s sigue en pie: {step:?}"
    );
}

/// La pregunta de visibilidad no se hace con el lock de la vigilancia
/// tomado (#314).
///
/// `is_visible` es un viaje de ida y vuelta al hilo de UI y el hilo de UI
/// puede pedir el mismo lock: con el lock tomado, los dos se esperan. La
/// guarda mira el lock **antes** de la pregunta, así que una pregunta
/// hecha dentro del lock se ve en la muestra de «antes».
#[cfg(target_os = "linux")]
#[test]
fn the_visibility_is_asked_outside_the_watch_lock() {
    let _guard = GateGuard::take();
    set_visibility("widget", false);

    resolve_unknown("widget", std::time::Instant::now());

    let guards = visibility_guard_samples();
    assert_eq!(
        guards.len(),
        2,
        "la pregunta se guarda por los dos lados: {guards:?}"
    );
    assert!(guards[0].0, "la primera guarda es la de antes: {guards:?}");
    assert!(
        !guards[0].1,
        "antes de la pregunta el lock de la vigilancia estaba libre: {guards:?}"
    );
    assert!(
        !guards[1].1,
        "después de la pregunta el lock de la vigilancia estaba libre: {guards:?}"
    );
}

/// La cadena de rechazos también pregunta la visibilidad fuera del lock (#314).
#[cfg(target_os = "linux")]
#[test]
fn the_refusal_chain_asks_visibility_outside_the_watch_lock() {
    let _guard = GateGuard::take();
    set_visibility("widget", true);
    let now = std::time::Instant::now();
    note_refusal("widget", now);
    let attempt = reserve_attempt("widget");
    let after = now + MOVE_COOLDOWN + std::time::Duration::from_millis(1);
    let _ = prepare_attempt("widget", after, attempt, false);

    let guards = visibility_guard_samples();
    assert_eq!(
        guards.len(),
        4,
        "dos preguntas, guardadas por los dos lados: {guards:?}"
    );
    assert!(
        guards.iter().all(|(_, held)| !held),
        "lock libre en cada muestra: {guards:?}"
    );
}

/// La pregunta al gestor vive **dentro** de su guarda (#314).
///
/// La guarda es lo que hace segura la pregunta: si alguien sacara la
/// pregunta de la guarda, el lock podría estar tomado en el momento de la
/// pregunta y las guardas no lo verían.
#[cfg(target_os = "linux")]
#[test]
fn the_visibility_query_is_bracketed_by_its_guard() {
    let source = include_str!("widget_placement.rs");
    let queries = source.matches(".is_visible()").count();
    assert_eq!(
        queries, 1,
        "la pregunta al gestor es una sola, y vive dentro de la guarda: {queries}"
    );
    let guard = source
        .find("fn ask_visibility(")
        .expect("la guarda de la visibilidad existe");
    let block = block_that_opens(source, guard);
    assert!(
        block.contains(".is_visible()"),
        "la pregunta vive dentro de la guarda: {block}"
    );
}

/// La ventana que muere entre la guarda del intento y su espera no se corrige
/// (#314).
///
/// El hilo de UI destruye la ventana en cualquier momento: si el intento no
/// lo comprueba otra vez, actuaría sobre una ventana que ya no existe.
#[cfg(target_os = "linux")]
#[test]
fn the_attempt_does_not_act_on_a_window_destroyed_in_between() {
    let _guard = GateGuard::take();
    // La ventana vigilada y su intento.
    record_move("widget");
    let attempt = reserve_attempt("widget");
    clear_retries();

    // La ventana muere entre la guarda del intento y su espera.
    destroy_the_watch_before_the_wait();

    let step = prepare_attempt("widget", std::time::Instant::now(), attempt, false);
    assert_ne!(
        step,
        Step::Act,
        "una ventana destruida no se corrige: {step:?}"
    );
    assert!(
        scheduled_retries().is_empty(),
        "una ventana destruida no programa reintentos: {:?}",
        scheduled_retries()
    );
}

/// El vigilante de la caducidad programa el reintento de las ventanas
/// vigiladas (#314, S2).
#[cfg(target_os = "linux")]
#[test]
fn the_gate_watcher_retries_the_watched_windows_when_the_deadline_passes() {
    let _guard = GateGuard::take();
    // La ventana vigilada: el `Moved` la anotó y programó su intento.
    schedule_attempt("widget", MOVE_STILL_FOR);
    clear_retries();

    // El plazo venció (el seam permite armar con un plazo vencido).
    arm_drag_until(std::time::Instant::now() - std::time::Duration::from_secs(1));

    tauri::async_runtime::block_on(guard_gate_expiry(std::time::Duration::ZERO));
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "el vigilante programa el reintento de la ventana vigilada"
    );
}

/// Un solo vigilante de la caducidad a la vez (#314, S4): desarmar y rearmar
/// la puerta mientras el anterior duerme no lanza otro.
#[cfg(target_os = "linux")]
#[test]
fn only_one_gate_watcher_runs_at_a_time() {
    let _guard = GateGuard::take();
    assert!(claim_gate_watcher(), "el primero reclama");
    assert!(!claim_gate_watcher(), "no conviven dos vigilantes");
    arm_drag_until(std::time::Instant::now() + DRAG_GATE_TTL);
    assert!(next_gate_wait().is_some(), "armada tiene espera");
    assert!(!claim_gate_watcher(), "el rearme no lanza otro");
    notify_drag(false);
    assert_eq!(next_gate_wait(), None, "sin plazo no hay espera");
    assert!(claim_gate_watcher(), "al salir suelta la propiedad");
}

/// El seam de la destrucción se limpia entre tests (#314).
///
/// Si un test lo arma y falla antes de gastarlo, el siguiente hereda una
/// ventana destruida que no destruyó: los tests se volverían dependientes
/// del orden.
#[cfg(target_os = "linux")]
#[test]
fn the_destruction_seam_is_cleared_between_tests() {
    let _guard = GateGuard::take();
    // El seam queda armado…
    destroy_the_watch_before_the_wait();

    // …y el estado de las pruebas se limpia.
    reset_watches();

    // La ventana se vuelve a vigilar (el reset la borró).
    record_move("widget");
    let attempt = reserve_attempt("widget");

    // El seam ya no está: el intento ve la ventana viva.
    let step = prepare_attempt("widget", std::time::Instant::now(), attempt, false);
    assert_eq!(
        step,
        Step::Act,
        "el seam limpio deja la ventana viva: {step:?}"
    );
}

/// La config se reconcilia sólo con una observación que difiere (#314, S12/S14).
///
/// Sin observación, con la persona arrastrando (en el drop no se observa nada)
/// o cuando ya dice lo mismo, no hay nada que escribir.
#[cfg(target_os = "linux")]
#[test]
fn the_config_is_reconciled_only_with_an_observation_that_differs() {
    // (etiqueta, observado, config, arrastrando, esperado): sin observación, con
    // la persona arrastrando (en el drop no se observa nada), cuando ya dice lo
    // mismo, cuando difiere (manda la observada) y cuando quien pregunta es el
    // panel (es de la tira y no escribe).
    for (label, observed, configured, dragging, expected) in [
        (crate::WIDGET, None, Some("eDP-1"), false, None),
        (crate::WIDGET, Some("HDMI-A-1"), Some("eDP-1"), true, None),
        (crate::WIDGET, Some("eDP-1"), Some("eDP-1"), false, None),
        (
            crate::WIDGET,
            Some("HDMI-A-1"),
            Some("eDP-1"),
            false,
            Some("HDMI-A-1"),
        ),
        (crate::DETAIL, Some("HDMI-A-1"), Some("eDP-1"), false, None),
    ] {
        assert_eq!(
            decide_config_reconcile(label, observed, configured, dragging, true, false),
            expected.map(str::to_string),
            "la decisión no cambia: {label} {observed:?} {configured:?} {dragging}"
        );
    }
}

/// La reconciliación no pisa la elección de la persona (#314, S1/S3).
#[cfg(target_os = "linux")]
#[test]
fn the_reconcile_does_not_overwrite_a_chosen_screen_that_cannot_be_followed() {
    let (w, d) = (crate::WIDGET, crate::DETAIL);
    let (obs, chosen) = (Some("HDMI-A-1"), Some("eDP-1"));
    for (label, observed, configured, present, refusal, expected) in [
        (w, obs, chosen, false, false, None),
        (w, obs, chosen, true, true, None),
        (w, obs, chosen, false, true, None),
        (w, chosen, chosen, false, false, None),
        (w, None, chosen, true, false, None),
        (w, obs, chosen, true, false, Some("HDMI-A-1")),
        (w, obs, None, false, false, Some("HDMI-A-1")),
        (d, obs, chosen, true, false, None),
    ] {
        let mut written: Vec<String> = Vec::new();
        let target = reconcile_owner_monitor(
            label,
            observed,
            configured,
            false,
            present,
            refusal,
            |monitor: &str| {
                written.push(monitor.to_string());
                Ok(())
            },
        );
        assert_eq!(target.as_deref(), expected, "{label} {present} {refusal}");
        let expected_writes = expected
            .map(|name| vec![name.to_string()])
            .unwrap_or_default();
        assert_eq!(written, expected_writes, "{label} {present} {refusal}");
    }
}

/// La pantalla elegida sigue conectada si su nombre está en los monitores
/// (#314, S1).
#[cfg(target_os = "linux")]
#[test]
fn screen_is_connected_matches_the_monitor_name() {
    let system = system_screens();
    assert!(screen_is_connected("eDP-1", &system), "presente");
    assert!(!screen_is_connected("DP-1", &system), "ausente");
    let unnamed = [crate::visibility::Monitor {
        name: None,
        rect: system[0].rect,
    }];
    assert!(!screen_is_connected("eDP-1", &unnamed), "sin nombre");
}

/// El rechazo abierto del episodio se abre con un rechazo y se cierra con el
/// episodio (#314, S1).
#[cfg(target_os = "linux")]
#[test]
fn the_refusal_episode_opens_and_closes() {
    let mut watch = MoveWatch::default();
    assert!(!watch.refusal_open(), "sin rechazos");
    watch.refuse(std::time::Instant::now());
    assert!(watch.refusal_open(), "un rechazo lo abre");
    watch.close_episode();
    assert!(!watch.refusal_open(), "cerrarlo lo cierra");
}

/// Una observación sin nombre de pantalla no reconcilia nada (#314, S12).
///
/// La pantalla sin nombre no se puede escribir: el config guarda el nombre.
#[cfg(target_os = "linux")]
#[test]
fn an_observation_without_a_screen_name_reconciles_nothing() {
    let system = [crate::visibility::Monitor {
        name: Some("eDP-1".to_string()),
        rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
    }];
    let compositor = [crate::visibility::Monitor {
        name: None,
        rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
    }];
    assert_eq!(
        observed_owner_screen(
            &system,
            Some(&compositor),
            Some(crate::visibility::Rect::new(100, 100, 148, 48)),
            Some((100, 100)),
        ),
        None,
        "una pantalla sin nombre no se puede escribir"
    );
}

/// La escritura de la pantalla de la tira (#314, S12).
///
/// La escritura va por la transacción atómica y sale por `config-changed`;
/// aquí se comprueba quién se llama y con qué nombre.
#[cfg(target_os = "linux")]
#[test]
fn the_config_write_follows_the_observed_screen_and_only_for_the_strip() {
    let mut written: Vec<String> = Vec::new();
    let target = {
        let record = |monitor: &str| {
            written.push(monitor.to_string());
            Ok(())
        };
        reconcile_owner_monitor(
            crate::WIDGET,
            Some("HDMI-A-1"),
            Some("eDP-1"),
            false,
            true,
            false,
            record,
        )
    };
    assert_eq!(
        target,
        Some("HDMI-A-1".to_string()),
        "la tira reconcilia la config con la pantalla observada"
    );
    assert_eq!(
        written,
        vec!["HDMI-A-1".to_string()],
        "la escritura lleva el nombre observado"
    );

    // El panel es de la tira: no escribe la config.
    let mut panel_writes: Vec<String> = Vec::new();
    let target = {
        let record = |monitor: &str| {
            panel_writes.push(monitor.to_string());
            Ok(())
        };
        reconcile_owner_monitor(
            crate::DETAIL,
            Some("HDMI-A-1"),
            Some("eDP-1"),
            false,
            true,
            false,
            record,
        )
    };
    assert_eq!(target, None, "el panel no reconcilia la config");
    assert!(
        panel_writes.is_empty(),
        "el panel no escribe la config: {panel_writes:?}"
    );
}

/// Un fallo al escribir no rompe la colocación (#314, S12).
#[cfg(target_os = "linux")]
#[test]
fn a_failed_config_write_does_not_break_the_placement() {
    let target = reconcile_owner_monitor(
        crate::WIDGET,
        Some("HDMI-A-1"),
        Some("eDP-1"),
        false,
        true,
        false,
        |_| Err("no se pudo escribir".to_string()),
    );
    assert_eq!(
        target,
        Some("HDMI-A-1".to_string()),
        "el fallo al escribir no interrumpe la reconciliación"
    );
}

/// Con el compositor delante pero nuestra ventana **no** en él, no se mueve
/// nada (#314).
///
/// Durante un arrastre del compositor la ventana desaparece de su lista: «no
/// está en el compositor» no es «está en el vacío», y con el vacío tampoco se
/// sabe dónde está.
#[cfg(target_os = "linux")]
#[test]
fn with_a_compositor_but_without_our_window_nothing_moves() {
    let system = system_screens();
    let compositor = compositor_screens();
    // La ventana está fuera de toda pantalla del sistema (5000, 500) y el
    // compositor no la lista (durante un arrastre del compositor desaparece).
    let window = crate::visibility::Rect::new(5000, 500, 64, 64);
    let decision = crate::widget_placement::decide_visible_bounds(
        window,
        &system,
        Some(&compositor),
        Some(window),
        None,
        None,
        None,
    );
    assert!(
        decision.is_none(),
        "sin la ventana en el compositor no se mueve nada: {decision:?}"
    );
    // El marco del sistema sí la corregiría: lo que se evita es decidir sin
    // saber en qué marco está la ventana.
    let in_the_system = crate::widget_placement::decide_visible_bounds(
        window, &system, None, None, None, None, None,
    );
    assert!(
        in_the_system.is_some(),
        "el marco del sistema la corregiría: {in_the_system:?}"
    );
}

/// Sin compositor, la regla sigue decidiendo en el marco del sistema (#314).
#[cfg(target_os = "linux")]
#[test]
fn without_a_compositor_the_rule_still_decides_in_the_system_frame() {
    let system = system_screens();
    // Una ventana fuera de toda pantalla del sistema: sin compositor, la regla
    // la devuelve a una pantalla del sistema.
    let outside = crate::visibility::Rect::new(5000, 500, 64, 64);
    let decision = crate::widget_placement::decide_visible_bounds(
        outside, &system, None, None, None, None, None,
    );
    assert!(
        decision.is_some(),
        "sin compositor, la regla decide en el marco del sistema: {decision:?}"
    );
}

/// El fallo de un episodio se avisa **una vez** (#314): el motivo se dice una
/// vez, no en cada intento.
#[cfg(target_os = "linux")]
#[test]
fn the_failure_notice_is_not_repeated_in_the_same_episode() {
    let _guard = GateGuard::take();
    assert!(
        note_refusal("widget", std::time::Instant::now()),
        "el primer fallo del episodio se avisa"
    );
    assert!(
        !note_refusal("widget", std::time::Instant::now()),
        "el mismo episodio no se avisa dos veces"
    );
    // La ventana vuelve: el episodio se cierra y el próximo fallo se avisa.
    close_episode("widget");
    assert!(
        note_refusal("widget", std::time::Instant::now()),
        "un episodio nuevo vuelve a avisar"
    );
}

/// La ventana destruida se olvida (#314, S18): su vigilancia se borra y no
/// vuelve a programar intentos.
#[cfg(target_os = "linux")]
#[test]
fn when_the_window_is_destroyed_the_watch_is_forgotten() {
    let _guard = GateGuard::take();
    // La ventana vigilada: el `Moved` la anotó y programó su intento.
    schedule_attempt("widget", MOVE_STILL_FOR);
    clear_retries();

    // Mientras está vigilada, el desarme de la puerta vuelve a intentarlo.
    notify_drag(true);
    notify_drag(false);
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "la ventana vigilada vuelve a intentarlo"
    );
    clear_retries();

    // La ventana se destruyó: su entrada se borra.
    forget_window("widget");

    // El desarme ya no encuentra la ventana: no hay a quién devolver.
    notify_drag(true);
    notify_drag(false);
    assert!(
        scheduled_retries().is_empty(),
        "la ventana destruida no se reintenta: {:?}",
        scheduled_retries()
    );
}

// ───── la pantalla dueña (#314) ─────
//
// El destino de la corrección no es el monitor del **config** sino la
// **pantalla dueña**: la que contiene la posición observada (dónde soltó la
// ventana el compositor). El config sólo es el respaldo cuando no hay
// observación del compositor.

/// Una ventana **entera** dentro de otra pantalla (no la del config) no se
/// mueve: la regla no reescribe la elección de la persona.
#[cfg(target_os = "linux")]
#[test]
fn a_window_visible_on_another_screen_does_not_move() {
    let _guard = GateGuard::take();
    let system = system_screens();
    // El compositor coincide con el sistema (desplazamiento 0): las dos
    // pantallas son alcanzables.
    let compositor = system.clone();
    // La ventana está dentro del HDMI-A-1, no del eDP-1 (el monitor del
    // config).
    let window = crate::visibility::Rect::new(2000, 100, 64, 64);
    let decision = crate::widget_placement::decide_after_move(
        Some(window),
        &system,
        Some(&compositor),
        Some((2000, 100)),
        None,
        Some("eDP-1"),
    );
    assert_eq!(
        decision,
        MoveDecision::InPlace,
        "una ventana visible en su pantalla no se mueve: {decision:?}"
    );
}

/// Sin observación del compositor, el destino es el monitor del **config**:
/// es el respaldo de la regla.
#[cfg(target_os = "linux")]
#[test]
fn without_compositor_observation_the_target_is_the_config_one() {
    let _guard = GateGuard::take();
    let system = system_screens();
    // La ventana está dentro del HDMI-A-1, pero el config dice eDP-1.
    let window = crate::visibility::Rect::new(2000, 100, 64, 64);
    let decision = match crate::widget_placement::decide_after_move(
        Some(window),
        &system,
        None,
        None,
        None,
        Some("eDP-1"),
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => panic!("sin compositor, la ventana vuelve a la pantalla del config: {other:?}"),
    };
    assert!(
        decision.x < 1920,
        "la ventana vuelve a la pantalla del config: {decision:?}"
    );
}

/// Con observación, una ventana fuera de todas las pantallas vuelve a una
/// pantalla **alcanzable**, y en el vacío el destino es el monitor que la
/// persona eligió (no el orden de la lista).
#[cfg(target_os = "linux")]
#[test]
fn with_observation_the_window_outside_comes_back_to_a_reachable_screen() {
    let _guard = GateGuard::take();
    let system = system_screens();
    let compositor = system.clone();
    // La ventana está fuera de las dos pantallas y el config dice HDMI-A-1.
    let window = crate::visibility::Rect::new(9000, 100, 64, 64);
    let decision = match crate::widget_placement::decide_after_move(
        Some(window),
        &system,
        Some(&compositor),
        Some((9000, 100)),
        None,
        Some("HDMI-A-1"),
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => panic!("fuera de las pantallas, la ventana vuelve a una alcanzable: {other:?}"),
    };
    // En el vacío no hay dueña: el destino es el monitor elegido (el
    // HDMI-A-1, 1920..4480), no la primera pantalla de la lista.
    assert_eq!(
        decision.x, 4416,
        "la ventana vuelve a la pantalla elegida, no a la primera de la lista: {decision:?}"
    );
}

/// La regla es de la **tira** y de su **panel de detalle**: las demás
/// ventanas no se vigilan, no se leen y no se corrigen.
#[cfg(target_os = "linux")]
#[test]
fn the_rule_does_not_watch_windows_other_than_the_strip_or_the_detail() {
    let _guard = GateGuard::take();

    // Una ventana que no es la tira ni su panel de detalle: no se vigila.
    record_move("settings");
    assert!(
        scheduled_retries().is_empty(),
        "una ventana ajena a la regla no se vigila: {:?}",
        scheduled_retries()
    );

    // La tira, sí.
    record_move("widget");
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "la tira sí se vigila"
    );
}

// ───── los huecos de la recuperación (#314) ─────
//
// «No lo puedo decidir» no es «está donde debe»: son dos estados distintos.

/// Hueco 2: una ventana movida sólo durante el gesto también se vigila.
#[cfg(target_os = "linux")]
#[test]
fn a_window_moved_during_the_gesture_is_also_watched() {
    let _guard = GateGuard::take();
    // La persona está arrastrando: la puerta está armada.
    notify_drag(true);
    // La ventana se movió durante el gesto: se registra en la vigilancia
    // (durante el gesto no se corrige nada).
    record_move("widget");
    clear_retries();

    // El gesto termina: el desarme encuentra la ventana vigilada.
    notify_drag(false);
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "el desarme reintenta la ventana que sólo se movió durante el gesto"
    );
}

/// Hueco 4: en el vacío el destino no depende del orden de la lista.
#[cfg(target_os = "linux")]
#[test]
fn in_the_void_the_target_does_not_depend_on_the_list_order() {
    let _guard = GateGuard::take();
    let system = system_screens();
    let mut inverted = system.clone();
    inverted.reverse();
    let window = crate::visibility::Rect::new(9000, 100, 64, 64);
    let in_order = match decide_after_move(
        Some(window),
        &system,
        Some(&system),
        Some((9000, 100)),
        None,
        Some("HDMI-A-1"),
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => panic!("vuelve: {other:?}"),
    };
    let reversed = match decide_after_move(
        Some(window),
        &system,
        Some(&inverted),
        Some((9000, 100)),
        None,
        Some("HDMI-A-1"),
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => panic!("vuelve: {other:?}"),
    };
    assert_eq!(
        in_order.x, reversed.x,
        "el destino no puede depender del orden: {in_order:?} vs {reversed:?}"
    );
    // Y es la pantalla que la persona eligió, no la primera de la lista.
    assert_eq!(
        in_order.x, 4416,
        "en el vacío el destino es el monitor elegido: {in_order:?}"
    );
}

/// En el vacío, sin monitor elegido, el desempate tampoco puede depender del
/// orden de la lista (#314).
#[cfg(target_os = "linux")]
#[test]
fn in_the_void_without_a_chosen_monitor_the_tie_break_is_stable() {
    let _guard = GateGuard::take();
    let system = system_screens();
    let mut inverted = system.clone();
    inverted.reverse();
    let window = crate::visibility::Rect::new(9000, 100, 64, 64);
    let in_order = match decide_after_move(
        Some(window),
        &system,
        Some(&system),
        Some((9000, 100)),
        None,
        None,
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => panic!("vuelve: {other:?}"),
    };
    let reversed = match decide_after_move(
        Some(window),
        &system,
        Some(&inverted),
        Some((9000, 100)),
        None,
        None,
    ) {
        MoveDecision::Correct(bounds) => bounds,
        other => panic!("vuelve: {other:?}"),
    };
    assert_eq!(
        (in_order.x, in_order.y),
        (reversed.x, reversed.y),
        "el desempate no depende del orden: {in_order:?} vs {reversed:?}"
    );
}

/// La recuperación sólo decide en el transporte en el que la ventana se puede
/// mover (#314): en Wayland nativo `move_` no la mueve.
#[cfg(target_os = "linux")]
#[test]
fn the_recovery_only_decides_on_x11() {
    assert!(
        can_move(Transport::X11),
        "en X11/XWayland la ventana se puede mover"
    );
    assert!(
        !can_move(Transport::Other),
        "en Wayland nativo `move_` no mueve la ventana: decidir ahí sería un rechazo sin fin"
    );
}

/// Una colocación sustituida es una **cancelación**, no un rechazo (#314): no
/// hace crecer el enfriamiento ni avisa del fallo.
#[cfg(target_os = "linux")]
#[test]
fn a_superseded_placement_is_not_a_refusal() {
    assert!(is_refusal(Status::Limited), "un rechazo es un rechazo");
    assert!(
        is_refusal(Status::Unverified),
        "una lectura fallida también lo es"
    );
    assert!(
        !is_refusal(Status::Superseded),
        "otra colocación sustituyó a esta: es una cancelación, no un rechazo"
    );
}

/// El panel de detalle se recupera con su **propio** criterio (#314): sin
/// anclaje, como en su colocación (se lo desplaza lo mínimo).
#[cfg(target_os = "linux")]
#[test]
fn the_detail_panel_is_recovered_without_an_anchor() {
    assert!(has_anchor(crate::WIDGET), "la tira vuelve a su borde");
    assert!(
        !has_anchor(crate::DETAIL),
        "el detalle se recupera con su propio criterio: sin anclaje"
    );
}

/// Un intento en vuelo no recrea la vigilancia de una ventana destruida
/// (#314): una ventana destruida no debe volver a la vigilancia.
#[cfg(target_os = "linux")]
#[test]
fn an_attempt_in_flight_does_not_recreate_the_watch_of_a_destroyed_window() {
    let _guard = GateGuard::take();
    // La ventana está vigilada.
    schedule_attempt("widget", MOVE_STILL_FOR);
    // Se destruye: su vigilancia se olvida.
    forget_window("widget");
    clear_retries();

    // Un intento en vuelo: ni el rechazo ni el reintento pueden recrear la
    // entrada de una ventana que ya no existe.
    assert!(
        !note_refusal("widget", std::time::Instant::now()),
        "una ventana destruida no avisa de un rechazo"
    );
    schedule_attempt("widget", MOVE_STILL_FOR);
    assert!(
        scheduled_retries().is_empty(),
        "la ventana destruida no vuelve a la vigilancia: {:?}",
        scheduled_retries()
    );

    // Y el desarme tampoco la encuentra.
    notify_drag(true);
    notify_drag(false);
    assert!(
        scheduled_retries().is_empty(),
        "la ventana destruida no se reintenta: {:?}",
        scheduled_retries()
    );
}

// ───── las reglas nuevas del recorte (#314) ─────
//
// La corrección por movimiento es **un** intento diferido: cada `Moved` (y el
// desarme de la puerta) programa uno a `MOVE_STILL_FOR` y sólo el más
// reciente actúa.

/// Al desarmar la puerta se programa un intento por ventana vigilada, y
/// ninguno para la que ya no existe (#314).
#[cfg(target_os = "linux")]
#[test]
fn disarming_the_gate_schedules_one_attempt_per_watched_window() {
    let _guard = GateGuard::take();
    // Dos ventanas vigiladas: la tira y su panel de detalle.
    record_move("widget");
    record_move("detail");
    clear_retries();
    // Una de ellas se destruyó: ya no hay a quién devolverla.
    forget_window("detail");

    // El gesto: la puerta se arma y se desarma.
    notify_drag(true);
    notify_drag(false);

    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "el desarme programa un intento por ventana vigilada, y ninguno para la destruida"
    );
}

/// Un rechazo avisa **una vez** por episodio y, si el episodio se cierra,
/// vuelve a avisar (#314, S12).
///
/// El rechazo ya no es el final: cada uno programa su reintento, con el
/// enfriamiento que crece con los rechazos del episodio (S3).
#[cfg(target_os = "linux")]
#[test]
fn a_refusal_warns_once_per_episode_and_keeps_retrying() {
    let _guard = GateGuard::take();
    // La ventana vigilada.
    record_move("widget");
    clear_retries();

    // El primer fallo del episodio se avisa…
    assert!(
        note_refusal("widget", std::time::Instant::now()),
        "el primer fallo del episodio se avisa"
    );
    // …y el mismo episodio no avisa dos veces.
    assert!(
        !note_refusal("widget", std::time::Instant::now()),
        "el mismo episodio no se avisa dos veces"
    );
    // Cada rechazo programa su reintento: el rechazo no es el final.
    assert_eq!(
        scheduled_retries().len(),
        2,
        "cada rechazo programa su reintento: {:?}",
        scheduled_retries()
    );

    // La ventana vuelve: el episodio se cierra y el próximo fallo se avisa.
    close_episode("widget");
    assert!(
        note_refusal("widget", std::time::Instant::now()),
        "un episodio nuevo vuelve a avisar"
    );
}

/// La puerta vencida es una puerta desarmada: **consultarla** no programa
/// nada ni cambia la secuencia (#314).
///
/// La caducidad programa el reintento, pero no la consulta: la puerta sigue
/// siendo una consulta pura (D25).
#[cfg(target_os = "linux")]
#[test]
fn querying_the_expired_gate_schedules_nothing() {
    let _guard = GateGuard::take();
    // Una ventana vigilada: sin ella, la caducidad no tenía a quién reintentar
    // y la prueba no probaría nada.
    record_move("widget");
    clear_retries();
    // El plazo vence (el seam permite armar con un plazo vencido).
    arm_drag_until(std::time::Instant::now() - std::time::Duration::from_secs(1));
    assert!(!dragging(), "la puerta vencida no está armada");

    // Consultarla dos veces no programa nada ni cambia la secuencia.
    let seq = drag_gate_seq();
    assert!(!dragging(), "la puerta sigue desarmada");
    assert_eq!(
        drag_gate_seq(),
        seq,
        "consultar la puerta no cambia la secuencia de los avisos"
    );
    assert!(
        scheduled_retries().is_empty(),
        "consultar la puerta vencida no programa nada: {:?}",
        scheduled_retries()
    );
}

/// Consultar la puerta vencida no se come el desarme tardío (#314): si la
/// consulta limpiara el plazo, el desarme ya no encontraría una puerta armada.
#[cfg(target_os = "linux")]
#[test]
fn a_late_disarm_after_querying_the_expired_gate_still_schedules() {
    let _guard = GateGuard::take();
    record_move("widget");
    clear_retries();
    arm_drag_until(std::time::Instant::now() - std::time::Duration::from_secs(1));
    assert!(!dragging(), "la puerta vencida no está armada");
    set_dragging(false, 1);
    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "consultar la puerta vencida no se come el desarme tardío"
    );
}

/// Un desarme que llega tarde (la puerta ya venció) programa el intento de
/// la ventana vigilada: el desarme es lo que reabre la corrección (#314).
#[cfg(target_os = "linux")]
#[test]
fn a_late_disarm_schedules_the_watched_window() {
    let _guard = GateGuard::take();
    record_move("widget");
    clear_retries();
    // La puerta venció antes del desarme.
    arm_drag_until(std::time::Instant::now() - std::time::Duration::from_secs(1));

    // El desarme llega con una secuencia nueva: aplica.
    set_dragging(false, 1);

    assert_eq!(
        scheduled_retries(),
        vec![("widget".to_string(), MOVE_STILL_FOR)],
        "el desarme programa el intento de la ventana vigilada"
    );
}

/// Una ventana destruida no vuelve a la vigilancia: ni se programa nada ni su
/// intento puede actuar (#314, S18).
#[cfg(target_os = "linux")]
#[test]
fn a_destroyed_window_is_not_watched_again() {
    let _guard = GateGuard::take();
    record_move("widget");
    let attempt = reserve_attempt("widget");
    forget_window("widget");
    clear_retries();

    // La ventana vuelve a moverse: no hay a quién devolverla.
    record_move("widget");

    assert!(
        scheduled_retries().is_empty(),
        "la ventana destruida no programa nada: {:?}",
        scheduled_retries()
    );
    assert!(
        !may_act("widget", attempt, false),
        "el intento de la ventana destruida no puede actuar"
    );
}

/// Un aviso viejo no desarma la puerta: sólo uno más nuevo lo hace, y el
/// desarme programa el intento de la ventana vigilada (#314, D14).
#[cfg(target_os = "linux")]
#[test]
fn a_stale_disarm_does_not_disarm_the_gate() {
    let _guard = GateGuard::take();
    // La puerta se arma.
    set_dragging(true, 5);
    assert!(dragging(), "la puerta está armada");

    // Con la puerta armada, el movimiento no programa nada.
    record_move("detail");
    assert!(
        scheduled_retries().is_empty(),
        "con la puerta armada no se programa nada: {:?}",
        scheduled_retries()
    );

    // Un aviso viejo se descarta: la puerta sigue armada.
    set_dragging(false, 4);
    assert!(dragging(), "un aviso viejo no desarma la puerta");

    // Uno nuevo sí lo hace: y el desarme programa un intento.
    set_dragging(false, 6);
    assert!(!dragging(), "la puerta está desarmada");
    assert_eq!(
        scheduled_retries(),
        vec![("detail".to_string(), MOVE_STILL_FOR)],
        "el desarme programa exactamente un intento"
    );
}

/// La decisión de la regla es **pura**: la puerta no la cambia; lo que la
/// puerta frena es el intento (#314, S26).
#[cfg(target_os = "linux")]
#[test]
fn the_decision_is_pure_the_same_with_the_gate_armed_and_disarmed() {
    let _guard = GateGuard::take();
    let system = [crate::visibility::Monitor {
        name: Some("eDP-1".to_string()),
        rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
    }];
    let requested = crate::visibility::Rect::new(5000, 500, 64, 64);

    let disarmed = crate::widget_placement::decide_visible_bounds(
        requested, &system, None, None, None, None, None,
    );
    notify_drag(true);
    let armed = crate::widget_placement::decide_visible_bounds(
        requested, &system, None, None, None, None, None,
    );
    notify_drag(false);

    assert_eq!(
        armed, disarmed,
        "la decisión es pura: la puerta no la cambia"
    );
    assert!(
        disarmed.is_some(),
        "la ventana fuera de toda pantalla vuelve a su pantalla"
    );

    // La puerta, en cambio, frena al intento.
    record_move("widget");
    let attempt = reserve_attempt("widget");
    assert!(
        may_act("widget", attempt, false),
        "sin puerta, el intento vigente puede actuar"
    );
    assert!(
        !may_act("widget", attempt, true),
        "con la puerta armada, el intento no puede actuar"
    );
}

/// Sin rect de la ventana no hay dueña que escribir (#314, S12).
///
/// Una lectura fallida no puede fabricar un rectángulo: si lo fabricara,
/// podría nombrar una pantalla y escribirla en la config.
#[cfg(target_os = "linux")]
#[test]
fn a_failed_window_read_never_names_a_screen() {
    let system = [crate::visibility::Monitor {
        name: Some("eDP-1".to_string()),
        rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
    }];
    let compositor = [crate::visibility::Monitor {
        name: Some("HDMI-A-1".to_string()),
        rect: crate::visibility::Rect::new(0, 0, 1920, 1080),
    }];
    assert_eq!(
        observed_owner_screen(&system, Some(&compositor), None, Some((0, 0))),
        None,
        "sin rect de la ventana no hay dueña que escribir"
    );
}
