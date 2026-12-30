/* Atajos de teclado y rueda del ratón para escritorio. Funciones puras. */

/* Devuelve la acción de la app para una tecla, o null si no es un atajo.
   No intercepta combinaciones con Ctrl, Alt o Meta. */
export function shortcut(key, mods = {}) {
  if (mods.altKey) return null;
  if (mods.ctrlKey || mods.metaKey) {
    const k = String(key).toLowerCase();
    if (k === 'z') return mods.shiftKey ? 'redo' : 'undo';
    if (k === 'y') return 'redo';
    return null;
  }
  switch (key) {
    case 'ArrowLeft': return 'prev';
    case 'ArrowRight': return 'next';
    case ' ': case 'Spacebar': return 'play';
    case 'c': case 'C': return 'compare';
    case 'v': case 'V': return 'vary';
    case 'Enter': return 'apply';
    case 'Escape': return 'close';
    default: return null;
  }
}

/* Ajusta el valor de fuerza (escala 12..60) con la rueda del ratón. */
export function wheelForce(value, deltaY, step = 2, min = 12, max = 60) {
  if (!deltaY) return value;
  const next = value + (deltaY < 0 ? step : -step);
  return Math.min(max, Math.max(min, next));
}
