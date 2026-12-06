/* Panel de control 21st — Modo orden (Administrador Web) */

/* ============================================================ MODO ORDEN (Administrador Web) */
// Con el modo activo se pueden arrastrar nombres (filas o tarjetas con data-mid) para cambiar el orden
// dentro del mismo rango. El orden se guarda en miembros.orden y lo usan todas las listas.
const SECCIONES_ORDENABLES = ['escalafon', 'suboficiales', 'elites', 'bu', 'miembros', 'oficiales'];
try { estado.ordenando = localStorage.getItem('bd21_ordenando') === '1'; } catch { estado.ordenando = false; }
$('#btn-ordenar').onclick = () => {
  estado.ordenando = !estado.ordenando;
  try { localStorage.setItem('bd21_ordenando', estado.ordenando ? '1' : '0'); } catch {}
  aviso(estado.ordenando ? 'Modo orden activado: arrastrá los nombres (solo dentro del mismo rango).' : 'Modo orden desactivado.');
  navegar();
};

// Marca como arrastrables las filas/tarjetas mientras el modo está activo
new MutationObserver(() => {
  if (!document.body.classList.contains('ordenando')) return;
  $$('#contenido [data-mid]:not([draggable])').forEach(el => el.setAttribute('draggable', 'true'));
}).observe($('#contenido'), { childList: true, subtree: true });

let arrastreOrden = null;
document.addEventListener('dragstart', ev => {
  if (!document.body.classList.contains('ordenando')) return;
  const el = ev.target.closest?.('#contenido [data-mid]'); if (!el) return;
  arrastreOrden = { el, antes: hermanosOrden(el).map(x => x.dataset.mid).join(',') };
  el.classList.add('arrastrando');
  ev.dataTransfer.effectAllowed = 'move';
  ev.dataTransfer.setData('text/plain', el.dataset.mid);
  try { ev.dataTransfer.setDragImage(el, 20, 20); } catch {}
});
// Los del mismo rango dentro del mismo contenedor, en el orden en que se ven
const hermanosOrden = el => [...el.parentElement.children].filter(x => x.dataset?.mid && x.dataset.rango === el.dataset.rango);
document.addEventListener('dragover', ev => {
  if (!arrastreOrden) return;
  const dest = ev.target.closest?.('[data-mid]');
  const el = arrastreOrden.el;
  if (!dest || dest === el || dest.parentElement !== el.parentElement || dest.dataset.rango !== el.dataset.rango) {
    if (dest && dest !== el) ev.dataTransfer.dropEffect = 'none';
    return;
  }
  ev.preventDefault(); ev.dataTransfer.dropEffect = 'move';
  const r = dest.getBoundingClientRect();
  const horizontal = dest.tagName !== 'TR' && r.width < r.height * 3.5;   // tarjetas en grilla: según X; filas: según Y
  const despues = horizontal ? ev.clientX > r.left + r.width / 2 : ev.clientY > r.top + r.height / 2;
  if (despues ? dest.nextElementSibling !== el : dest.previousElementSibling !== el) dest.parentElement.insertBefore(el, despues ? dest.nextElementSibling : dest);
});
document.addEventListener('drop', ev => { if (arrastreOrden) ev.preventDefault(); });
document.addEventListener('dragend', async () => {
  if (!arrastreOrden) return;
  const { el, antes } = arrastreOrden; arrastreOrden = null;
  el.classList.remove('arrastrando');
  const ids = hermanosOrden(el).map(x => +x.dataset.mid);
  if (ids.join(',') === antes) return;
  try { await guardarOrden(ids); aviso('Orden guardado.'); }
  catch (e) { fallo(e); }
  navegar();
});

// Reparte los lugares que ya ocupan esos miembros (dentro de su rango) en el nuevo orden.
async function guardarOrden(ids) {
  const todos = await api.listarMiembros();
  const elegidos = ids.map(id => todos.find(m => m.id === id)).filter(Boolean);
  const rangos = new Set(elegidos.map(m => normRango(m.grado)));
  const cambios = [];
  for (const rg of rangos) {
    // todo el rango en su orden actual, numerado de 10 en 10
    const lista = todos.filter(m => normRango(m.grado) === rg).sort(compararRango);
    const nuevos = elegidos.filter(m => normRango(m.grado) === rg);
    const set = new Set(nuevos.map(m => m.id));
    let k = 0;
    const final = lista.map(m => set.has(m.id) ? nuevos[k++] : m);
    final.forEach((m, i) => { const o = (i + 1) * 10; if (m.orden !== o) cambios.push({ id: m.id, orden: o }); });
  }
  if (cambios.length) await api.ordenarMiembros(cambios);
}
