/* Panel de control 21st — Notificaciones (campanita arriba, al lado de la hora)
   Por ahora avisan de los anuncios nuevos. "Nuevo" es lo publicado después de la última vez que la cuenta abrió
   las notificaciones (se guarda en la base, así vale en cualquier compu). Para sumar otro tipo de aviso, agregarlo en cargarNotificaciones(). */

const notif = { lista: [], vistasEn: null, abierta: false, sub: null, cargando: null };

const nuevaNotif = n => notif.vistasEn && n.fecha > notif.vistasEn;
async function cargarNotificaciones() {
  const anuncios = await api.listarAnuncios(20);
  anuncios.forEach(a => ANUNCIOS_VISTOS.set(a.id, a));
  notif.lista = anuncios
    .filter(a => a.autor_perfil !== estado.perfil?.id)   // los anuncios propios no se notifican
    .map(a => ({ id: 'anuncio-' + a.id, tipo: 'anuncio', fecha: a.creado_en, titulo: a.titulo, texto: a.bajada || '', anuncio: a.id }));
  pintarContadorNotif();
  if (notif.abierta) pintarPanelNotif();
}
function pintarContadorNotif() {
  const n = notif.lista.filter(nuevaNotif).length, b = $('#notif-n');
  if (!b) return;
  b.hidden = !n; b.textContent = n > 9 ? '9+' : n;
  $('#btn-notif').setAttribute('aria-label', n ? `Notificaciones: ${n} nueva${n === 1 ? '' : 's'}` : 'Notificaciones');
  $('#btn-notif').classList.toggle('con-nuevas', !!n);
}
// Al abrir se muestran resaltadas las nuevas de esta vez, y quedan marcadas como vistas
let nuevasAlAbrir = new Set();
function pintarPanelNotif() {
  const items = notif.lista.map(n => `
    <button type="button" class="notif-item ${nuevasAlAbrir.has(n.id) ? 'nueva' : ''}" data-notif-anuncio="${n.anuncio}">
      <span class="notif-ico" aria-hidden="true">${iconoMenu('anuncios_cmd')}</span>
      <span class="notif-txt"><small>Nuevo anuncio${nuevasAlAbrir.has(n.id) ? ' <b>· Nuevo</b>' : ''}</small>
        <strong>${esc(n.titulo || 'Anuncio')}</strong>${n.texto ? `<span>${esc(n.texto)}</span>` : ''}
        <time>${haceCuanto(n.fecha)}</time></span>
    </button>`).join('');
  $('#notif-panel').innerHTML = `<div class="notif-cab"><strong>Notificaciones</strong></div>
    <div class="notif-lista">${items || '<p class="vacio-chico">No tenés notificaciones.</p>'}</div>
    <a class="notif-pie" href="#/anuncios">Ver todos los anuncios</a>`;
}
async function abrirNotif(abrir = !notif.abierta) {
  notif.abierta = abrir;
  $('#notif-panel').hidden = !abrir;
  $('#btn-notif').setAttribute('aria-expanded', abrir);
  if (!abrir) return;
  nuevasAlAbrir = new Set(notif.lista.filter(nuevaNotif).map(n => n.id));
  pintarPanelNotif();
  if (nuevasAlAbrir.size) {
    try { notif.vistasEn = await api.marcarNotificacionesVistas() || new Date().toISOString(); estado.perfil.notif_vistas_en = notif.vistasEn; } catch {}
    pintarContadorNotif();
  }
}

function iniciarNotificaciones() {
  if (!$('#notif')) return;
  notif.vistasEn = estado.perfil.notif_vistas_en || new Date().toISOString();
  cargarNotificaciones().catch(() => {});
  if (!notif.sub && !MODO_DEMO) notif.sub = api.suscribir('anuncios', () => cargarNotificaciones().catch(() => {}));
  if (MODO_DEMO && !notif.intervalo) notif.intervalo = setInterval(() => cargarNotificaciones().catch(() => {}), 15000);
}

document.addEventListener('click', ev => {
  if (ev.target.closest('#btn-notif')) return abrirNotif();
  const it = ev.target.closest('[data-notif-anuncio]');
  if (it) {
    const a = ANUNCIOS_VISTOS.get(+it.dataset.notifAnuncio);
    abrirNotif(false);
    if (a) abrirAnuncio(a); else location.hash = '#/anuncios';
    return;
  }
  if (notif.abierta && (ev.target.closest('.notif-pie') || !ev.target.closest('#notif'))) abrirNotif(false);
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && notif.abierta) abrirNotif(false); });
