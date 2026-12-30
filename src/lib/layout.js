/* Reglas de composición adaptable (móvil y escritorio).
   Funciones puras, sin dependencias del DOM. */

export const DESKTOP_MIN_W = 1024, DESKTOP_MIN_H = 560;
export const PANEL_MAX_W = 380, PANEL_RATIO = 0.34;
export const HEADER_H = 44, BAR_H = 54, DESKTOP_PAD = 18;

/* Devuelve cómo se reparte la ventana: en escritorio hay un panel lateral
   fijo a la derecha; en móvil el panel no existe y la mesa usa todo. */
export function layout(width, height) {
  const w = Math.max(0, Math.floor(width)), h = Math.max(0, Math.floor(height));
  const desktop = w >= DESKTOP_MIN_W && h >= DESKTOP_MIN_H;
  const panelW = desktop ? Math.min(PANEL_MAX_W, Math.round(w * PANEL_RATIO)) : 0;
  return {
    desktop, width: w, height: h,
    panelW, stageW: w - panelW, stageH: h,
    pad: desktop ? DESKTOP_PAD : 0, top: HEADER_H, bottom: BAR_H
  };
}

/* Ajusta la mesa (tableW × tableH, mismas unidades) dentro del área de juego,
   entre la cabecera y la barra inferior. Devuelve escala y origen. */
export function fitTable(stageW, stageH, tableW, tableH, pad, top, bottom, rotate = false) {
  const mw = rotate ? tableH : tableW, mh = rotate ? tableW : tableH;
  const k = Math.max(0, Math.min((stageW - 2 * pad) / mw, (stageH - top - bottom - 2 * pad) / mh));
  return {
    k,
    ox: (stageW - mw * k) / 2,
    oy: top + (stageH - top - bottom - mh * k) / 2,
    rotate: !!rotate
  };
}

/* true si girar la mesa 90° la hace claramente más grande. */
export function chooseRotation(stageW, stageH, tableW, tableH, pad, top, bottom) {
  const a = fitTable(stageW, stageH, tableW, tableH, pad, top, bottom, false);
  const b = fitTable(stageW, stageH, tableW, tableH, pad, top, bottom, true);
  return b.k > a.k * 1.02;
}

/* Visibilidad de la hoja inferior (#low) y su fondo oscuro (#shade).
   En escritorio el panel lateral es fijo: el fondo nunca se muestra. */
export function sheetVisibility(open, desktop) {
  return desktop
    ? { lowHidden: false, shadeHidden: true }
    : { lowHidden: !open, shadeHidden: !open };
}
