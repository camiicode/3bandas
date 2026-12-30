/* Historial de jugadas de la sesión. Funciones puras. */

/* Clave de una posición al centímetro y bola jugadora. */
export function positionKey(cue, balls) {
  return [cue === 'y' ? 'y' : 'w', ...['w', 'y', 'r'].flatMap(k => [
    Math.round(balls[k][0] * 100), Math.round(balls[k][1] * 100)
  ])].join('|');
}

/* Agrega una jugada al principio sin repetir posiciones y con límite. */
export function pushShot(log, entry, max = 20) {
  if (!entry) return log;
  if (log.some(e => e.key === entry.key)) return log;
  return [entry, ...log].slice(0, max);
}

/* Texto relativo: ahora, hace 5 min, hace 2 h, hace 3 d. */
export function formatWhen(now, at) {
  const m = Math.max(0, Math.floor((now - at) / 60000));
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h} h`;
  return `hace ${Math.floor(h / 24)} d`;
}
