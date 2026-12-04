//! La regla pura de visibilidad de la ventana (#314).
//!
//! Una sola pregunta: ¿el rectángulo pedido cabe dentro de algún monitor
//! conectado? Si no, el rectángulo corregido. Sin sistema operativo, sin GDK
//! y sin frames: los números los trae el funnel de colocación, la regla sólo
//! decide.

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

    /// Borde inferior (i64, como `right`).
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

/// El borde al que la ventana está anclada: decide hacia qué lado se recorta
/// cuando no cabe. Es el mismo tipo que la colocación ya usaba.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Anchor {
    Top,
    Bottom,
    Left,
    Right,
}

/// Un monitor conectado: su nombre (opcional) y su rectángulo.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Monitor {
    pub name: Option<String>,
    pub rect: Rect,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Verdict {
    Visible,
    /// Quedó por fuera: aquí está el rectángulo corregido.
    Corrected(Rect),
    /// No hay monitor con el que decidir: **no se mueve nada**. Inventar un
    /// destino es peor que dejar la ventana donde está.
    NoMonitor,
}

/// El monitor con más solape. A igualdad gana **el primero de la lista**: el
/// proveedor la ordena por preferencia (el primario primero), así que el
/// desempate es estable (#113).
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

/// La pantalla que tiene el rectángulo encima.
///
/// Si el rectángulo está en el vacío **no hay dueña**: no hay a qué pantalla
/// volver, y ese es justamente el caso en el que hay que recolocar.
pub fn owner_of<'a>(rect: &Rect, monitors: &'a [Monitor]) -> Option<&'a Monitor> {
    match best_overlap(rect, monitors) {
        Some((monitor, overlap)) if overlap > 0 => Some(monitor),
        _ => None,
    }
}

/// La regla pura: el rectángulo pedido tiene que caber dentro de **algún**
/// monitor conectado; si no cabe (el monitor se desconectó, cambió de
/// resolución, o la petición quedó en un sitio que ya no existe), se recorta
/// dentro del monitor de destino: el de más solape con la petición.
///
/// El anclaje decide hacia qué borde se pega la ventana al corregirla; sin
/// anclaje (el panel de detalle no lo lleva) se la desplaza lo mínimo.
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

/// El monitor que la persona eligió, dentro de la lista de candidatos.
///
/// La lista de candidatos es **la del marco en el que se está comparando**
/// (el del compositor cuando hay compositor, el del sistema cuando no): el
/// nombre se busca **en esa lista**, nunca en la del otro marco, para que el
/// destino sea siempre un rectángulo de ese marco.
///
/// El nombre se casa **por nombre de conector**: hace falta que el compositor y
/// el sistema lo llamen igual (medido: sí). Si no coincidieran, el elegido se
/// trataría como no disponible y se caería al respaldo: seguro por diseño, pero
/// con la intención perdida.
pub fn monitor_elegido<'a>(nombre: Option<&str>, monitores: &'a [Monitor]) -> Option<&'a Monitor> {
    let nombre = nombre?;
    monitores.iter().find(|m| m.name.as_deref() == Some(nombre))
}

/// La regla, contra el monitor que la persona eligió (#314, S3).
///
/// El monitor elegido es **el destino**: si la ventana no cabe en él, se
/// recorta para caber **dentro de él**: no salta a otra pantalla. Sólo si no
/// está disponible la decisión es la de siempre.
pub fn contain_elegido(
    requested: &Rect,
    monitors: &[Monitor],
    anchor: Option<Anchor>,
    elegido: Option<&str>,
) -> Verdict {
    match monitor_elegido(elegido, monitors) {
        Some(monitor) => contain(requested, std::slice::from_ref(monitor), anchor),
        None => contain(requested, monitors, anchor),
    }
}

fn clip(requested: &Rect, bounds: &Rect, anchor: Option<Anchor>) -> Rect {
    // Una ventana más grande que su monitor no cabe: el resultado es el
    // monitor entero.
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
