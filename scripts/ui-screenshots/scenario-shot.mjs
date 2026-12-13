export const right = (box) => box.x + box.width;
export const bottom = (box) => box.y + box.height;
export const full = (viewport) => ({ x: 0, y: 0, ...viewport });
export const contains = (outer, inner) => inner.x >= outer.x && inner.y >= outer.y && right(inner) <= right(outer) && bottom(inner) <= bottom(outer);

export function rect(left, top, endX, endY) {
  const x = Math.floor(left);
  const y = Math.floor(top);
  return { x, y, width: Math.ceil(endX) - x, height: Math.ceil(endY) - y };
}

export async function box(locator) {
  const bounds = await locator.boundingBox();
  if (!bounds) throw new Error(`No visible bounds for ${locator}`);
  return bounds;
}

export const still = (pantalla, clip, accion, resultado, elementos = {}, recortes = []) => ({ pantalla, clip, accion, resultado, elementos, recortes });
