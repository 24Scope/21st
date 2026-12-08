/* Panel de control 21st — Notificaciones (campanita arriba, al lado de la hora)
   Por ahora avisan de los anuncios nuevos. "Nuevo" es lo publicado después de la última vez que la cuenta abrió
   las notificaciones (se guarda en la base, así vale en cualquier compu). Para sumar otro tipo de aviso, agregarlo en cargarNotificaciones(). */

const notif = { lista: [], vistasEn: null, abierta: false, sub: null, cargando: null };

const nuevaNotif = n => notif.vistasEn && n.fecha > notif.vistasEn;
// Aviso fijo (puesta en marcha): siempre arriba; cuenta como nuevo hasta que la cuenta abre la campanita una vez
const hayAvisoFijo = () => SECCIONES_HABILITADAS.length > 0 && !!AVISO_HABILITADAS;
const claveAvisoFijo = () => 'bd21_aviso_fijo_' + (estado.perfil?.id || '');
const avisoFijoNuevo = () => hayAvisoFijo() && localStorage.getItem(claveAvisoFijo()) !== AVISO_HABILITADAS;
// Nombre de cada tipo de actividad en el aviso de "te colocó como realizador"
const NOMBRE_ACT_NOTIF = { ent_21: 'Entrenamiento 21st', ent_esp: 'Capacitación élite', ent_bu: 'Entrenamiento BU', rol_pj: 'Rol de PJ',
  minirol: 'Minirol', try_bu: 'Try BU', try_21: 'Try 21st', try_esp: 'Try de especialización' };
async function cargarNotificaciones() {
  const miId = estado.perfil?.miembro_id;
  const [anuncios, acts] = await Promise.all([api.listarAnuncios(20),
    miId ? api.actividadesCargadasConmigo(miId, estado.perfil.id).catch(() => []) : Promise.resolve([])]);
  anuncios.forEach(a => ANUNCIOS_VISTOS.set(a.id, a));
  const deAnuncios = anuncios
    .filter(a => a.autor_perfil !== estado.perfil?.id)   // los anuncios propios no se notifican
    .map(a => ({ id: 'anuncio-' + a.id, tipo: 'anuncio', fecha: a.creado_en, titulo: a.titulo, texto: a.bajada || '', anuncio: a.id }));
  const deActs = acts.map(a => {
    const quien = a.autor ? `${a.autor.grado || ''} ${a.autor.nombre}`.trim() : 'Alguien', [, m, d] = String(a.fecha).split('-');
    return { id: 'act-' + a.id, tipo: 'actividad', fecha: a.creado_en, titulo: `${quien} te colocó como realizador`,
      texto: `Cargó ${NOMBRE_ACT_NOTIF[a.tipo] || 'una actividad'} del ${d}/${m}${a.hora ? ' a las ' + String(a.hora).slice(0, 5) : ''}. Ya te cuenta a vos también: no la cargues de nuevo.` };
  });
  notif.lista = [...deAnuncios, ...deActs].sort((x, y) => (y.fecha > x.fecha) - (y.fecha < x.fecha));
  pintarContadorNotif();
  if (notif.abierta) pintarPanelNotif();
}
function pintarContadorNotif() {
  const n = notif.lista.filter(nuevaNotif).length + (avisoFijoNuevo() ? 1 : 0), b = $('#notif-n');
  if (!b) return;
  b.hidden = !n; b.textContent = n > 9 ? '9+' : n;
  $('#btn-notif').setAttribute('aria-label', n ? `Notificaciones: ${n} nueva${n === 1 ? '' : 's'}` : 'Notificaciones');
  $('#btn-notif').classList.toggle('con-nuevas', !!n);
}
// Al abrir se muestran resaltadas las nuevas de esta vez, y quedan marcadas como vistas
let nuevasAlAbrir = new Set();
function pintarPanelNotif() {
  const items = notif.lista.map(n => `
    <button type="button" class="notif-item ${nuevasAlAbrir.has(n.id) ? 'nueva' : ''}" ${n.tipo === 'actividad' ? 'data-notif-act' : `data-notif-anuncio="${n.anuncio}"`}>
      <span class="notif-ico" aria-hidden="true">${iconoMenu(n.tipo === 'actividad' ? 'actividad' : 'anuncios_cmd')}</span>
      <span class="notif-txt"><small>${n.tipo === 'actividad' ? 'Actividad cargada con vos' : 'Nuevo anuncio'}${nuevasAlAbrir.has(n.id) ? ' <b>· Nuevo</b>' : ''}</small>
        <strong>${esc(n.titulo || 'Anuncio')}</strong>${n.texto ? `<span>${esc(n.texto)}</span>` : ''}
        <time>${haceCuanto(n.fecha)}</time></span>
    </button>`).join('');
  const fijo = hayAvisoFijo() ? `<div class="notif-item notif-fija">
      <span class="notif-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.8V5h6v5.8l2.5 3.2h-11z"/><path d="M8 5h8"/></svg></span>
      <span class="notif-txt"><small>Aviso fijo</small><strong class="notif-fija-txt">${esc(AVISO_HABILITADAS)}</strong></span></div>` : '';
  $('#notif-panel').innerHTML = `<div class="notif-cab"><strong>Notificaciones</strong></div>
    <div class="notif-lista">${fijo}${items || '<p class="vacio-chico">No tenés notificaciones.</p>'}</div>
    <a class="notif-pie" href="#/anuncios">Ver todos los anuncios</a>`;
}
async function abrirNotif(abrir = !notif.abierta) {
  notif.abierta = abrir;
  $('#notif-panel').hidden = !abrir;
  $('#btn-notif').setAttribute('aria-expanded', abrir);
  if (!abrir) return;
  nuevasAlAbrir = new Set(notif.lista.filter(nuevaNotif).map(n => n.id));
  pintarPanelNotif();
  if (avisoFijoNuevo()) { localStorage.setItem(claveAvisoFijo(), AVISO_HABILITADAS); pintarContadorNotif(); }
  if (nuevasAlAbrir.size) {
    try { notif.vistasEn = await api.marcarNotificacionesVistas() || new Date().toISOString(); estado.perfil.notif_vistas_en = notif.vistasEn; } catch {}
    pintarContadorNotif();
  }
}

function iniciarNotificaciones() {
  if (!$('#notif')) return;
  notif.vistasEn = estado.perfil.notif_vistas_en || new Date().toISOString();
  cargarNotificaciones().catch(() => {});
  if (!notif.sub && !MODO_DEMO) {
    notif.sub = api.suscribir('anuncios', () => cargarNotificaciones().catch(() => {}));
    notif.subAct = api.suscribir('actividades', () => cargarNotificaciones().catch(() => {}));
  }
  if (MODO_DEMO && !notif.intervalo) notif.intervalo = setInterval(() => cargarNotificaciones().catch(() => {}), 15000);
}

document.addEventListener('click', ev => {
  if (ev.target.closest('#btn-notif')) return abrirNotif();
  if (ev.target.closest('[data-notif-act]')) { abrirNotif(false); location.hash = '#/perfil'; return; }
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
