// Guardado de la gira en el navegador (localStorage). La partida ya es un objeto JSON serializable.
// Se guarda en cada cambio de pantalla. Si se cierra a mitad de combate, al continuar ese combate empieza de nuevo.

const KEY = 'wms-run-v2';

export function saveRun(run) {
  try {
    if (['won', 'lost'].includes(run.status)) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(run));
  } catch { /* sin almacenamiento: la partida no se guarda */ }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const run = JSON.parse(raw);
    return run?.version === 2 && run.map && !['won', 'lost'].includes(run.status) ? run : null;
  } catch {
    return null;
  }
}

export function clearRun() {
  try { localStorage.removeItem(KEY); } catch { /* ignorar */ }
}
