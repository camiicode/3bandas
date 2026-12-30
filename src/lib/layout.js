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
export function fitTable(stageW, stageH, tableW, tableH, pad, top, bottom) {
  const k = Math.max(0, Math.min((stageW - 2 * pad) / tableW, (stageH - top - bottom - 2 * pad) / tableH));
  return {
    k,
    ox: (stageW - tableW * k) / 2,
    oy: top + (stageH - top - bottom - tableH * k) / 2
  };
}
