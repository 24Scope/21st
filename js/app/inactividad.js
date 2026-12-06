/* Panel de control 21st — Informar inactividad, Inactividades (Comandancia) y marca en las tablas */

/* ============================================================ INFORMAR INACTIVIDAD */
const TIPOS_INACTIVIDAD = {
  total:   { nombre: 'Inactividad',         ayuda: 'No vas a poder participar de nada.' },
  parcial: { nombre: 'Reducción de actividad', ayuda: 'Vas a estar con menos actividad (semi-activo).' },
};
const DURACIONES_INACTIVIDAD = [
  { dias: 3, txt: '3 días' }, { dias: 7, txt: '1 semana' }, { dias: 14, txt: '2 semanas' },
  { dias: 30, txt: '1 mes' }, { dias: 60, txt: '2 meses' }, { dias: 0, txt: 'Otra' },
];
const MAX_DIAS_INACTIVIDAD = 121;   // igual que en la base (hasta - desde <= 120)
const sumarDias = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return fechaISO(d); };
const diasEntre = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5) + 1;
const fechaAR = iso => new Date(iso + 'T00:00:00').toLocaleDateString('es-AR');
function estadoInactividad(x) {
  const hoy = fechaISO(new Date());
  if (x.anulada) return { txt: 'Anulada', clase: '' };
  if (x.cancelada) return { txt: 'Cancelada', clase: '' };
  if (hoy < x.desde) return { txt: 'Programada', clase: 'programada' };
  if (hoy > x.hasta) return { txt: 'Finalizada', clase: '' };
  return { txt: 'En curso', clase: 'en-curso' };
}

async function vistaInactividad(cont) {
  let [lista, miembros] = await Promise.all([api.listarInactividades(), api.listarMiembros()]);
  const porId = new Map(miembros.map(m => [m.id, m]));
  const yo = porId.get(estado.perfil.miembro_id);

  cont.innerHTML = `
    <div class="formu-pagina">
      <div class="formu-cols">
        <section class="tarjeta formu-tarjeta" id="panel-inact"></section>
        <aside class="tarjeta formu-lado"><div class="formu-lado-cab"><h3>Tus avisos</h3></div><div id="mis-inact"></div></aside>
      </div>
    </div>`;

  /* ---------- formulario */
  function pintarFormulario() {
    const panel = $('#panel-inact');
    if (!yo) {
      panel.innerHTML = `<h3>Informar inactividad</h3>
        <p style="color:var(--texto-2);line-height:1.5;margin:0">Tu cuenta todavía no está vinculada a un miembro de la legión, así que no podés informar inactividad.
        Pedile a un administrador que la vincule desde <strong>Usuarios y rangos</strong>.</p>`;
      return;
    }
    const hoy = fechaISO(new Date());
    panel.innerHTML = `<header class="nom-cabecera"><span class="nom-icono">${iconoMenu('inactividad')}</span>
        <div><h2>Informar inactividad</h2><p>Informás como <strong>${esc(yo.grado)} ${esc(yo.nombre)}</strong></p></div></header>
      <form id="form-inact">
        <div class="campo"><span>Tipo de inactividad</span>
          <div class="opciones-tarjeta">${Object.entries(TIPOS_INACTIVIDAD).map(([k, t], i) => `
            <label class="opcion-tarjeta"><input type="radio" name="tipo" value="${k}" ${i === 0 ? 'checked' : ''}>
              <span><strong>${esc(t.nombre)}</strong><small>${esc(t.ayuda)}</small></span></label>`).join('')}</div>
        </div>
        <div class="campo"><span>Duración</span>
          <div class="chips-duracion" id="chips-duracion">${DURACIONES_INACTIVIDAD.map((d, i) =>
            `<button type="button" class="chip-duracion ${i === 1 ? 'activo' : ''}" data-dias="${d.dias}">${d.txt}</button>`).join('')}</div>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Desde</span><input name="desde" type="date" required min="${sumarDias(hoy, -7)}" value="${hoy}"></label>
          <label class="campo"><span>Hasta</span><input name="hasta" type="date" required value="${sumarDias(hoy, 6)}"></label>
        </div>
        <label class="campo"><span>Motivo</span>
          <textarea name="motivo" required minlength="5" maxlength="1000" style="min-height:80px" placeholder="Contá brevemente por qué vas a estar inactivo…"></textarea></label>
        <label class="campo"><span>Link del aviso en Discord</span>
          <input name="link" type="url" required class="mono" placeholder="https://discord.com/channels/…">
          <small class="tenue" style="margin-top:4px">Primero publicá el aviso de inactividad en Discord y pegá acá el link del mensaje.</small></label>
        <div class="vista-previa" id="resumen-inact"></div>
        <button class="btn primario btn-ancho" id="btn-enviar-inact">Enviar aviso de inactividad</button>
      </form>`;

    const f = $('#form-inact');
    let dias = 7;
    const resumen = () => {
      const d = f.desde.value, h = f.hasta.value;
      if (!d || !h) { $('#resumen-inact').innerHTML = ''; return; }
      if (h < d) { $('#resumen-inact').innerHTML = '<span style="color:var(--peligro)">La fecha "Hasta" no puede ser anterior a "Desde".</span>'; return; }
      const n = diasEntre(d, h);
      $('#resumen-inact').innerHTML = n > MAX_DIAS_INACTIVIDAD
        ? `<span style="color:var(--peligro)">El máximo es de ${MAX_DIAS_INACTIVIDAD} días. Si necesitás más, avisá a un comandante.</span>`
        : `<strong>${esc(TIPOS_INACTIVIDAD[f.tipo.value].nombre)}</strong> del ${fechaAR(d)} al ${fechaAR(h)} · ${n} día${n === 1 ? '' : 's'}`;
    };
    const marcarChip = d => $$('.chip-duracion', f).forEach(b => b.classList.toggle('activo', +b.dataset.dias === d));
    const aplicarDuracion = () => { if (dias && f.desde.value) f.hasta.value = sumarDias(f.desde.value, dias - 1); f.hasta.min = f.desde.value; resumen(); };
    $('#chips-duracion').onclick = ev => {
      const b = ev.target.closest('[data-dias]'); if (!b) return;
      dias = +b.dataset.dias; marcarChip(dias);
      if (dias) aplicarDuracion(); else { f.hasta.focus(); f.hasta.showPicker?.(); }
    };
    f.desde.onchange = aplicarDuracion;
    f.hasta.onchange = () => {   // elegir la fecha a mano pasa a "Otra", salvo que coincida con una duración
      const n = diasEntre(f.desde.value, f.hasta.value);
      dias = DURACIONES_INACTIVIDAD.some(x => x.dias === n) ? n : 0; marcarChip(dias); resumen();
    };
    $$('input[name="tipo"]', f).forEach(r => r.onchange = resumen);
    aplicarDuracion();

    f.onsubmit = async ev => {
      ev.preventDefault();
      const link = f.link.value.trim();
      if (!/^https:\/\/([a-z]+\.)?(discord\.com|discordapp\.com)\//i.test(link)) return aviso('El link tiene que ser un enlace de Discord (https://discord.com/…).', 'error');
      if (f.hasta.value < f.desde.value) return aviso('La fecha "Hasta" no puede ser anterior a "Desde".', 'error');
      if (diasEntre(f.desde.value, f.hasta.value) > MAX_DIAS_INACTIVIDAD) return aviso(`El máximo es de ${MAX_DIAS_INACTIVIDAD} días.`, 'error');
      const btn = $('#btn-enviar-inact'); btn.disabled = true;
      try {
        const n = await api.crearInactividad({ miembro_id: yo.id, tipo: f.tipo.value, motivo: f.motivo.value.trim(), link,
          desde: f.desde.value, hasta: f.hasta.value });
        lista.unshift(n);
        aviso('Aviso de inactividad enviado.');
        pintarFormulario(); pintarListas();
      } catch (e) { fallo(e); btn.disabled = false; }
    };
  }

  /* ---------- listados */
  const ordenar = l => l.sort((a, b) => (a.desde < b.desde ? 1 : a.desde > b.desde ? -1 : b.id - a.id));
  const enVigor = x => !x.cancelada && estadoInactividad(x).txt !== 'Finalizada';   // primero las que están en curso o programadas
  function tarjetaMia(x) {
    const e = estadoInactividad(x), vigente = enVigor(x);
    return `<div class="mia ${vigente ? '' : 'pasada'}" style="--c:${!vigente ? 'var(--borde-fuerte)' : x.tipo === 'total' ? 'var(--peligro)' : '#facc15'}">
      <div class="mia-cab"><strong>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)}</strong><span class="etiqueta estado-inact ${e.clase}">${e.txt}</span></div>
      <div class="mia-con">${fechaAR(x.desde)} al ${fechaAR(x.hasta)} · ${plural(diasEntre(x.desde, x.hasta), 'día', 'días')}</div>
      <div class="mia-con">${esc(x.motivo)}</div>
      <div class="mia-pie"><a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Aviso ↗</a>
        ${vigente ? `<button class="btn chico" data-cancelar-inact="${x.id}">Cancelar</button>` : ''}</div></div>`;
  }
  function pintarListas() {
    ordenar(lista);
    const mias = lista.filter(x => x.autor_perfil === estado.perfil.id);
    $('#mis-inact', cont).innerHTML = mias.length ? mias.sort((a, b) => enVigor(b) - enVigor(a)).slice(0, 4).map(tarjetaMia).join('')
      : '<div class="vacio-chico">Todavía no informaste ninguna inactividad.</div>';
  }

  cont.onclick = async ev => {
    const c = ev.target.closest('[data-cancelar-inact]'); if (!c) return;
    const x = lista.find(y => y.id == c.dataset.cancelarInact);
    try {
      if (!await confirmar('Cancelar inactividad',
        `Se cancela tu aviso del ${fechaAR(x.desde)} al ${fechaAR(x.hasta)}. Deja de aparecer en las tablas (también los días que ya pasaron).`,
        'Cancelar inactividad')) return;
      Object.assign(x, await api.cancelarInactividad(x.id)); aviso('Inactividad cancelada.');
      pintarListas();
    } catch (e) { fallo(e); }
  };
  alSalir(cont, api.suscribir('inactividades', async () => {
    try { lista = await api.listarInactividades(); if (cont.isConnected) pintarListas(); } catch {}
  }));
  pintarFormulario();
  pintarListas();
}

/* ============================================================ INACTIVIDADES (COMANDANCIA)
   Todos los avisos en curso y programados, con su detalle. Comandancia los puede anular: un aviso anulado
   no cuenta en ningún lado (ni planillas ni Revisión de actividad). */
async function vistaInactividadesCmd(cont) {
  let [lista, miembros] = await Promise.all([api.listarInactividades(), api.listarPersonas()]);
  const porId = new Map(miembros.map(m => [m.id, m]));
  const nombre = id => { const m = porId.get(id); return m ? `${m.grado} ${m.nombre}` : `#${id}`; };
  let filtro = '';
  cont.innerHTML = `
    <div class="inact-cmd-cab">
      <div class="inact-cmd-resumen" id="inact-resumen"></div>
      <input class="entrada" id="inact-buscar" type="search" placeholder="Buscar por nombre o rango…" autocomplete="off" style="max-width:280px">
    </div>
    <div class="inact-cmd-grid" id="inact-activas"></div>
    <section class="tarjeta perfil-bloque" id="inact-bloque-anuladas" hidden>
      <header class="perfil-bloque-cab"><div><h3>Anuladas</h3><p class="tenue">No cuentan en ninguna tabla. Se muestran solo para control.</p></div></header>
      <div id="inact-anuladas"></div>
    </section>`;
  const hoy = () => fechaISO(new Date());
  const coincide = x => !filtro || normNombreAsc(nombre(x.miembro_id)).includes(normNombreAsc(filtro));
  function tarjeta(x) {
    const e = estadoInactividad(x), total = x.tipo === 'total', m = porId.get(x.miembro_id);
    const quedan = e.txt === 'En curso' ? diasEntre(hoy(), x.hasta) : diasEntre(hoy(), x.desde) - 1;
    return `<article class="tarjeta inact-card" style="--c:${total ? 'var(--peligro)' : '#facc15'}">
      <header class="inact-card-cab">
        <div><a class="link-perfil inact-card-nombre" href="#/perfil?id=${x.miembro_id}">${esc(nombre(x.miembro_id))}</a>
          <small class="tenue">${esc(m ? tituloCat(m.categoria) : '')}${ELITES[m?.elite] ? ` · ${esc(m.elite)}` : ''}</small></div>
        <span class="etiqueta estado-inact ${e.clase}">${e.txt}</span>
      </header>
      <div class="inact-card-tipo"><strong>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)}</strong>
        <span class="tenue">${e.txt === 'En curso' ? `queda${quedan === 1 ? '' : 'n'} ${plural(quedan, 'día', 'días')}` : `empieza en ${plural(quedan, 'día', 'días')}`}</span></div>
      <div class="detalle-inact-datos">
        <div><span class="dato-etiqueta">Desde</span><div>${fechaAR(x.desde)}</div></div>
        <div><span class="dato-etiqueta">Hasta</span><div>${fechaAR(x.hasta)}</div></div>
        <div><span class="dato-etiqueta">Duración</span><div>${plural(diasEntre(x.desde, x.hasta), 'día', 'días')}</div></div>
        <div><span class="dato-etiqueta">Informada el</span><div>${new Date(x.creado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}</div></div>
      </div>
      <span class="dato-etiqueta">Motivo</span>
      <p class="detalle-inact-motivo">${esc(x.motivo)}</p>
      <footer class="inact-card-pie">
        <a class="btn chico" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Ver aviso en Discord ↗</a>
        <button class="btn chico peligro" data-anular-inact="${x.id}">Anular</button>
      </footer>
    </article>`;
  }
  function pintar() {
    const activas = lista.filter(x => !x.cancelada && !x.anulada && x.hasta >= hoy())
      .sort((a, b) => (a.desde > hoy()) - (b.desde > hoy()) || a.hasta.localeCompare(b.hasta));
    const enCurso = activas.filter(x => x.desde <= hoy()).length;
    $('#inact-resumen', cont).innerHTML = `<span class="chip"><b>${enCurso}</b> en curso</span><span class="chip"><b>${activas.length - enCurso}</b> programada${activas.length - enCurso === 1 ? '' : 's'}</span>`;
    const vis = activas.filter(coincide);
    $('#inact-activas', cont).innerHTML = vis.length ? vis.map(tarjeta).join('')
      : `<div class="vacio">${activas.length ? 'Nadie coincide con la búsqueda.' : 'No hay inactividades en curso ni programadas.'}</div>`;
    const anuladas = lista.filter(x => x.anulada).sort((a, b) => (b.anulada_en || '').localeCompare(a.anulada_en || '')).slice(0, 15);
    $('#inact-bloque-anuladas', cont).hidden = !anuladas.length;
    $('#inact-anuladas', cont).innerHTML = anuladas.map(x => `<div class="inact-anulada">
      <a class="link-perfil" href="#/perfil?id=${x.miembro_id}">${esc(nombre(x.miembro_id))}</a>
      <span>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)} · ${fechaAR(x.desde)} al ${fechaAR(x.hasta)}</span>
      <span class="tenue">Anulada el ${x.anulada_en ? new Date(x.anulada_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</span>
      <a class="btn-link" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Aviso ↗</a></div>`).join('');
  }
  $('#inact-buscar', cont).oninput = ev => { filtro = ev.target.value.trim(); pintar(); };
  cont.onclick = async ev => {
    const b = ev.target.closest('[data-anular-inact]'); if (!b) return;
    const x = lista.find(y => y.id == b.dataset.anularInact); if (!x) return;
    if (!await confirmar('Anular inactividad',
      `Se anula ${(TIPOS_INACTIVIDAD[x.tipo]?.nombre || 'la inactividad').toLowerCase()} de ${nombre(x.miembro_id)} (del ${fechaAR(x.desde)} al ${fechaAR(x.hasta)}). Deja de aparecer en todas las tablas, como si no se hubiera declarado.`,
      'Anular')) return;
    b.disabled = true;
    try { Object.assign(x, await api.anularInactividad(x.id)); aviso('Inactividad anulada.'); pintar(); }
    catch (e) { fallo(e); b.disabled = false; }
  };
  alSalir(cont, api.suscribir('inactividades', async () => {
    try { lista = await api.listarInactividades(); if (cont.isConnected) pintar(); } catch {}
  }));
  pintar();
}

/* ---------- marca de inactividad en las tablas de actividad */
const INACT_VISTAS = new Map();   // id -> aviso, para abrir el detalle desde cualquier tabla
// Un aviso cancelado (por quien lo informó) o anulado (por Comandancia) no cuenta en ninguna tabla
const inactividadCuenta = x => !x.anulada && !x.cancelada;
function insigniaInactividad(avisos, nombre) {
  if (!avisos?.length) return '';
  avisos.forEach(x => INACT_VISTAS.set(x.id, x));
  const total = avisos.some(x => x.tipo === 'total');
  const rangos = avisos.map(x => `${fechaAR(x.desde)} al ${fechaAR(x.hasta)}`).join(' y ');
  return ` <button type="button" class="insignia-inact ${total ? 'total' : ''}" data-ver-inact="${avisos.map(x => x.id).join(',')}"
    data-nombre="${esc(nombre)}" title="Declaró ${total ? 'inactividad' : 'reducción de actividad'} del ${rangos}. Clic para ver el aviso.">☾ ${total ? 'Inactivo' : 'Reducción'}</button>`;
}
function verInactividad(avisos, nombre) {
  abrirModal(`Inactividad · ${nombre}`, `${avisos.map(x => {
    const e = estadoInactividad(x);
    return `<div class="detalle-inact">
      <div class="detalle-inact-cab"><strong>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)}</strong>
        <span class="etiqueta estado-inact ${e.clase}">${e.txt}</span></div>
      <div class="detalle-inact-datos">
        <div><span class="dato-etiqueta">Desde</span><div>${fechaAR(x.desde)}</div></div>
        <div><span class="dato-etiqueta">Hasta</span><div>${fechaAR(x.hasta)}</div></div>
        <div><span class="dato-etiqueta">Duración</span><div>${diasEntre(x.desde, x.hasta)} días</div></div>
        <div><span class="dato-etiqueta">Informada el</span><div>${new Date(x.creado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}</div></div>
      </div>
      <span class="dato-etiqueta">Motivo</span>
      <p class="detalle-inact-motivo">${esc(x.motivo)}</p>
      <a class="btn chico" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Ver aviso en Discord ↗</a>
    </div>`;
  }).join('')}
    <div class="modal-pie"><a class="btn" href="#/inactividad">Ir a Informar inactividad</a><button type="button" class="btn primario" data-cerrar-inact>Cerrar</button></div>`,
  c => { $('[data-cerrar-inact]', c).onclick = cerrarModal; $('a[href="#/inactividad"]', c).onclick = () => cerrarModal(); });
}
const COLS_INACTIVIDAD = ['aclaraciones', 'inactividad'];
function cerrarMenuInact() { $$('.menu-inact').forEach(x => x.remove()); }
function menuInactividad(b, avisos, nombre) {
  cerrarMenuInact();
  const menu = document.createElement('div');
  menu.className = 'menu-inact'; menu.setAttribute('role', 'menu');
  menu.innerHTML = avisos.map(x => `
    <div class="menu-inact-cab">${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)} · ${fechaAR(x.desde)} al ${fechaAR(x.hasta)}</div>
    <button type="button" role="menuitem" data-inact-panel="${x.id}"><span>▤</span> Ver informe en la base de datos</button>
    <a role="menuitem" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer"><span>↗</span> Ver aviso en Discord</a>`).join('');
  document.body.appendChild(menu);
  const r = b.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  menu.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4) + 'px';
  menu.onclick = ev => {
    const p = ev.target.closest('[data-inact-panel]');
    if (p) { cerrarMenuInact(); verInactividad([INACT_VISTAS.get(+p.dataset.inactPanel)], nombre); }
    else if (ev.target.closest('a')) cerrarMenuInact();
  };
  $('button', menu)?.focus();
}
document.addEventListener('click', ev => {
  if (ev.target.closest?.('.menu-inact')) return;
  const b = ev.target.closest?.('[data-ver-inact]');
  cerrarMenuInact();
  if (!b) return;
  ev.preventDefault(); ev.stopPropagation();
  const avisos = b.dataset.verInact.split(',').map(id => INACT_VISTAS.get(+id)).filter(Boolean);
  if (avisos.length) menuInactividad(b, avisos, b.dataset.nombre);
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') cerrarMenuInact(); });
window.addEventListener('hashchange', cerrarMenuInact);
document.addEventListener('scroll', cerrarMenuInact, true);
