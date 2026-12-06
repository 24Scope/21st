/* Panel de control 21st — Retrato propio (menú y perfil) */

/* ============================================================ RETRATO PROPIO (menú y perfil) */
async function pintarAvatarUsuario(m) {
  const ids = await idsBUActual();
  const r = retratoDe(m, ids);
  const av = $('#usuario-avatar');
  av.classList.add('con-retrato'); av.classList.toggle('iconico', r.tipo === 'iconico');
  av.innerHTML = `<img src="${r.src}" alt="">`;
}
// Selector de modelo en el propio perfil
document.addEventListener('click', async ev => {
  const b = ev.target.closest('#modelo-opciones [data-modelo]'); if (!b || b.classList.contains('activo')) return;
  const clave = b.dataset.modelo;
  $$('#modelo-opciones [data-modelo]').forEach(x => x.disabled = true);
  try {
    await api.elegirModelo(clave);
    aviso('Modelo guardado.');
    const m = (await api.listarMiembros()).find(x => x.id === estado.perfil.miembro_id);
    if (m) { pintarAvatarUsuario(m); pintarOpcionesModelo(m); }
  } catch (e) { fallo(e); $$('#modelo-opciones [data-modelo]').forEach(x => x.disabled = false); }
});
async function pintarOpcionesModelo(m) {
  const cont = $('#modelo-opciones'); if (!cont) return;
  const ids = await idsBUActual();
  const lista = modelosDe(m, ids), actual = retratoDe(m, ids).tipo;
  cont.innerHTML = lista.map(o => `<button class="modelo-op ${o.clave === actual ? 'activo' : ''}" data-modelo="${o.clave}" ${lista.length === 1 ? 'disabled' : ''}>
    <span class="modelo-img ${o.clave}"><img src="${o.src}" alt=""></span><span>${esc(o.nombre)}</span></button>`).join('');
  const r = retratoDe(m, ids), pr = $('#perfil-retrato');
  if (pr) { pr.className = `perfil-avatar con-retrato ${r.tipo}`; pr.innerHTML = `<img src="${r.src}" alt="">`; }
}
// Al abrir el propio perfil, dibuja las opciones
new MutationObserver(() => {
  const cont = $('#modelo-opciones');
  if (cont && !cont.dataset.listo) {
    cont.dataset.listo = '1';
    api.listarMiembros().then(ms => { const m = ms.find(x => x.id === estado.perfil?.miembro_id); if (m) pintarOpcionesModelo(m); }).catch(() => {});
  }
}).observe($('#contenido'), { childList: true, subtree: true });
