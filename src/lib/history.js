/* Historial de posiciones para deshacer y rehacer. Funciones puras. */

export function createHistory(limit = 30) {
  const clone = x => JSON.parse(JSON.stringify(x));
  let items = [null], idx = 0;

  return {
    reset(state) {
      items = [clone(state)];
      idx = 0;
    },
    record(state) {
      const v = clone(state);
      if (JSON.stringify(v) === JSON.stringify(items[idx])) return false;
      items = items.slice(0, idx + 1);
      items.push(v);
      if (items.length > limit + 1) items.shift();
      idx = items.length - 1;
      return true;
    },
    undo() {
      if (idx === 0) return null;
      return clone(items[--idx]);
    },
    redo() {
      if (idx === items.length - 1) return null;
      return clone(items[++idx]);
    },
    canUndo() { return idx > 0; },
    canRedo() { return idx < items.length - 1; }
  };
}
