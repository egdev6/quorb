//! La regla pura de visibilidad (#314): ¿el rectángulo pedido cabe dentro de
//! algún monitor conectado? Si no, el rectángulo corregido. Sin SO ni GDK.

use serde::Deserialize;

/// Rectángulo en píxeles físicos, con el origen arriba-izquierda.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Rect {
    pub x: i32,
    pub y: i32,
    pub w: u32,
    pub h: u32,
}

impl Rect {
    pub fn new(x: i32, y: i32, w: u32, h: u32) -> Self {
        Self { x, y, w, h }
    }

    /// Borde derecho, en i64 para no desbordar con coordenadas negativas.
    pub fn right(&self) -> i64 {
        self.x as i64 + self.w as i64
    }

    pub fn bottom(&self) -> i64 {
        self.y as i64 + self.h as i64
    }

    pub fn contains(&self, other: &Rect) -> bool {
        other.x >= self.x
            && other.y >= self.y
            && other.right() <= self.right()
            && other.bottom() <= self.bottom()
    }

    pub fn overlap(&self, other: &Rect) -> i64 {
        let w = (self.right().min(other.right()) - self.x.max(other.x) as i64).max(0);
        let h = (self.bottom().min(other.bottom()) - self.y.max(other.y) as i64).max(0);
        w * h
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Anchor {
    Top,
    Bottom,
    Left,
    Right,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Monitor {
    pub name: Option<String>,
    pub rect: Rect,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Verdict {
    Visible,
    Corrected(Rect),
    /// No hay monitor con el que decidir: **no se mueve nada**.
    NoMonitor,
}

/// A igualdad de solape gana **el primero de la lista** (#113).
fn best_overlap<'a>(rect: &Rect, monitors: &'a [Monitor]) -> Option<(&'a Monitor, i64)> {
    let mut best: Option<(&Monitor, i64)> = None;
    for monitor in monitors {
        let overlap = monitor.rect.overlap(rect);
        if best.map_or(true, |(_, best_overlap)| overlap > best_overlap) {
            best = Some((monitor, overlap));
        }
    }
    best
}

/// En el vacío **no hay dueña**: ese es el caso en el que hay que recolocar.
pub fn owner_of<'a>(rect: &Rect, monitors: &'a [Monitor]) -> Option<&'a Monitor> {
    match best_overlap(rect, monitors) {
        Some((monitor, overlap)) if overlap > 0 => Some(monitor),
        _ => None,
    }
}

/// El anclaje decide hacia qué borde se pega; sin anclaje (el detalle) se la desplaza lo mínimo.
pub fn contain(requested: &Rect, monitors: &[Monitor], anchor: Option<Anchor>) -> Verdict {
    if monitors.is_empty() {
        return Verdict::NoMonitor;
    }
    if monitors.iter().any(|m| m.rect.contains(requested)) {
        return Verdict::Visible;
    }
    let target = best_overlap(requested, monitors)
        .map(|(monitor, _)| monitor)
        .or_else(|| monitors.first());
    match target {
        Some(target) => Verdict::Corrected(clip(requested, &target.rect, anchor)),
        None => Verdict::NoMonitor,
    }
}

/// La lista de candidatos es **la del marco en el que se está comparando**:
/// el nombre se busca **en esa lista**, nunca en la del otro marco.
/// El nombre se casa por nombre de conector: si no, se caería al respaldo.
pub fn chosen_monitor<'a>(name: Option<&str>, monitors: &'a [Monitor]) -> Option<&'a Monitor> {
    let name = name?;
    monitors.iter().find(|m| m.name.as_deref() == Some(name))
}

/// El monitor elegido es **el destino**: si no cabe, se recorta para caber
/// **dentro de él**: no salta a otra pantalla.
pub fn contain_in_chosen_monitor(
    requested: &Rect,
    monitors: &[Monitor],
    anchor: Option<Anchor>,
    chosen: Option<&str>,
) -> Verdict {
    match chosen_monitor(chosen, monitors) {
        Some(monitor) => contain(requested, std::slice::from_ref(monitor), anchor),
        None => contain(requested, monitors, anchor),
    }
}

fn clip(requested: &Rect, bounds: &Rect, anchor: Option<Anchor>) -> Rect {
    // Una ventana más grande que su monitor no cabe: el resultado es el monitor.
    if requested.w > bounds.w || requested.h > bounds.h {
        return *bounds;
    }
    let x = match anchor {
        Some(Anchor::Left) => bounds.x,
        Some(Anchor::Right) => (bounds.right() - requested.w as i64) as i32,
        _ => requested
            .x
            .clamp(bounds.x, (bounds.right() - requested.w as i64) as i32),
    };
    let y = match anchor {
        Some(Anchor::Top) => bounds.y,
        Some(Anchor::Bottom) => (bounds.bottom() - requested.h as i64) as i32,
        _ => requested
            .y
            .clamp(bounds.y, (bounds.bottom() - requested.h as i64) as i32),
    };
    Rect::new(x, y, requested.w, requested.h)
}
