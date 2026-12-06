/* Panel de control 21st — Blackout Unit: información de la subdivisión (al lado de la planilla) */
const NOMBRE_CAT_BU = { comandantes: 'Comandantes', oficiales: 'Oficiales', suboficiales: 'Suboficiales', cabos: 'Cabos', soldados: 'Soldados' };

// Pestañas de la sección: la planilla o la información
const pestanasBU = activa => `<div class="pestanas-vista bu-pestanas">
  <a href="#/bu" class="${activa === 'planilla' ? 'activa' : ''}">📋 Planilla de actividad</a>
  <a href="#/bu?ver=info" class="${activa === 'info' ? 'activa' : ''}">📊 Información de la subdivisión</a></div>`;

// Planilla de la BU: grupos de rango (el rango no se muestra, pero cada grupo tiene su tono) y celdas que Comandancia carga rápido
const GRUPOS_RANGO_BU = { cmd: 'Comandancia', ofi: 'Oficiales', sub: 'Suboficiales', tropa: 'Tropa' };
const grupoRangoBU = g => ({ comandantes: 'cmd', oficiales: 'ofi', suboficiales: 'sub' })[categoriaDeRango(g)] || 'tropa';
const CELDAS_RAPIDAS_BU = ['act_check', 'inactividad', 'expulsion'];

// Miembros actuales de la BU: los de la planilla del mes en curso (si todavía no tiene nombres propios, los de la última, activos)
let cacheActualesBU = null;
function miembrosActualesBU() {
  cacheActualesBU = cacheActualesBU || (async () => {
    const hoy = new Date(), anio = hoy.getFullYear(), mes = hoy.getMonth() + 1;
    const [personas, regsMes, prev] = await Promise.all([api.listarPersonas(), api.listarRegistros('bu', { anio, mes, periodo: '' }),
      api.plantelAnterior('bu', anio, mes).catch(() => [])]);
    const porId = new Map(personas.map(p => [p.id, p]));
    const plantel = new Set(regsMes.filter(r => r.columna === COL_PLANTEL && r.valor != null).map(r => r.miembro_id));
    const conDatos = regsMes.filter(r => r.columna !== COL_PLANTEL && r.valor !== null && r.valor !== '').map(r => r.miembro_id);
    const ids = plantel.size ? new Set([...plantel, ...conDatos]) : new Set([...prev.map(r => r.miembro_id).filter(id => porId.get(id)?.activo), ...conDatos]);
    return [...ids].map(id => porId.get(id)).filter(Boolean);
  })().catch(e => { cacheActualesBU = null; throw e; });
  return cacheActualesBU;
}

async function vistaInfoBU(cont) {
  cont.innerHTML = pestanasBU('info') + '<div id="bu-info"><div class="vacio">Cargando…</div></div>';
  let periodoTop = 'mes';
  const hoy = new Date(), anio = hoy.getFullYear(), mes = hoy.getMonth() + 1;
  let datos = null;

  async function cargar() {
    cacheActualesBU = null;
    const [personas, actuales, regsAnio, tries] = await Promise.all([
      api.listarPersonas(), miembrosActualesBU(), api.listarRegistrosCategoria('bu', anio), api.listarActividadesTipo('try_bu').catch(() => []),
    ]);
    datos = { personas, porId: new Map(personas.map(p => [p.id, p])), actuales, regsAnio,
      tries: tries.filter(a => !a.anulada && !a.rechazada).sort((a, b) => String(b.fecha + (b.hora || '')).localeCompare(String(a.fecha + (a.hora || '')))) };
    pintar();
  }

  const fechaTxt = (f, largo) => new Date(f + 'T00:00:00').toLocaleDateString('es-AR', largo ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { day: '2-digit', month: '2-digit', year: '2-digit' });
  const nombreDe = id => { const p = datos.porId.get(id); return p ? `${p.grado ? p.grado + ' ' : ''}${p.nombre}` : 'Alguien que ya no está'; };
  const listaNombres = ids => ids?.length ? ids.map(id => esc(nombreDe(id))).join(', ') : '<span class="tenue">—</span>';
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const prom = (s, n) => n ? formatoNum(Math.round(s / n * 10) / 10) : '0';

  function htmlMiembros() {
    const lista = datos.actuales;
    const porCat = {};
    lista.forEach(p => { const c = categoriaDeRango(p.grado) || 'otros'; porCat[c] = (porCat[c] || 0) + 1; });
    const orden = ['comandantes', 'oficiales', 'suboficiales', 'cabos', 'soldados', 'otros'];
    return `<section class="tarjeta bu-bloque bu-miembros">
      <div class="bu-sobre">Miembros actuales</div>
      <div class="bu-num-grande">${lista.length}</div>
      <div class="bu-sub">en la planilla de ${MESES[mes - 1]} ${anio}</div>
      <div class="bu-cats">${orden.filter(c => porCat[c]).map(c => `<span><b>${porCat[c]}</b> ${esc(NOMBRE_CAT_BU[c] || 'Otros')}</span>`).join('')}</div>
    </section>`;
  }

  function htmlTries() {
    const t = datos.tries;
    const n = t.length;
    const pas = x => x.resultados?.pasaron?.length || 0, nop = x => x.resultados?.no_pasaron?.length || 0;
    const sPas = t.reduce((s, x) => s + pas(x), 0), sNo = t.reduce((s, x) => s + nop(x), 0);
    const u = t[0];
    const stats = `<div class="bu-stats">
      <div><b>${n}</b><span>Trys registradas</span></div>
      <div class="ok"><b>${prom(sPas, n)}</b><span>Ingresan por try (promedio)</span></div>
      <div class="mal"><b>${prom(sNo, n)}</b><span>No ingresan por try (promedio)</span></div>
      <div><b>${pct(sPas, sPas + sNo)}%</b><span>Aprobación general</span></div>
    </div>`;
    if (!n) return `<section class="tarjeta bu-bloque bu-tries"><div class="bu-sobre">Trys BU</div>${stats}
      <div class="vacio-chico">Todavía no hay ninguna Try BU registrada. Se cargan desde <a href="#/actividad">Registrar actividad</a> → Organización Try BU.</div></section>`;
    const ultima = `<div class="bu-ultima">
      <div class="bu-ultima-cab"><div><span class="bu-sobre">Última Try BU</span>
        <h3>${esc(fechaTxt(u.fecha, true).replace(/^./, c => c.toUpperCase()))}${u.hora ? ` <small>· ${esc(u.hora)}</small>` : ''}</h3></div>
        ${u.link ? `<a class="btn chico" href="${esc(u.link)}" target="_blank" rel="noopener noreferrer">Ver informe ↗</a>` : ''}</div>
      <div class="bu-ultima-cuerpo">
        <div class="bu-ultima-gente">
          <div><span>Organizó</span><div>${listaNombres(u.participantes)}</div></div>
          <div><span>Ayudantes</span><div>${u.ayudantes?.length ? listaNombres(u.ayudantes) : '<span class="tenue">Ninguno</span>'}</div></div>
          ${staffDe(u.resultados) ? `<div><span>Staff</span><div>${esc(staffDe(u.resultados))}</div></div>` : ''}
          ${pas(u) ? `<div><span>Ingresaron</span><div>${u.resultados.pasaron.map(x => esc(`${x.grado ? x.grado + ' ' : ''}${x.nombre}`)).join(', ')}</div></div>` : ''}
        </div>
        <div class="bu-ultima-res"><div class="ok"><b>${pas(u)}</b><span>Ingresaron</span></div><div class="mal"><b>${nop(u)}</b><span>No ingresaron</span></div></div>
      </div></div>`;
    const MAX = 12;
    const filas = t.map((x, i) => {
      const p = pas(x), q = nop(x), tot = p + q, porc = pct(p, tot);
      return `<tr ${i >= MAX ? 'data-extra hidden' : ''}>
        <td>${esc(fechaTxt(x.fecha))}${x.hora ? ` <small class="tenue">${esc(x.hora)}</small>` : ''}</td>
        <td>${listaNombres(x.participantes)}</td>
        <td class="num" title="${esc((x.resultados?.pasaron || []).map(y => `${y.grado ? y.grado + ' ' : ''}${y.nombre}`).join('\n'))}"><b class="bu-ok">${p}</b></td>
        <td class="num"><b class="bu-mal">${q}</b></td>
        <td><div class="bu-barra" title="${porc}% ingresó"><i style="width:${porc}%"></i></div><small>${tot ? porc + '%' : '—'}</small></td>
        <td>${x.link ? `<a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Informe ↗</a>` : ''}</td></tr>`;
    }).join('');
    return `<section class="tarjeta bu-bloque bu-tries"><div class="bu-sobre">Trys BU</div>
      ${stats}${ultima}
      <h4 class="bu-h4">Historial de trys</h4>
      <div class="envoltorio-tabla bu-historial"><table class="datos"><thead><tr><th>Fecha</th><th data-ancho-min="160">Organizó</th><th class="num">Ingresaron</th><th class="num">No ingresaron</th><th data-ancho-min="140">% que ingresó</th><th></th></tr></thead>
      <tbody>${filas}</tbody></table></div>
      ${n > MAX ? `<button class="btn chico" id="bu-ver-todas">Ver las ${n} trys</button>` : ''}
    </section>`;
  }

  function htmlTops() {
    const regs = periodoTop === 'mes' ? datos.regsAnio.filter(r => r.mes === mes) : datos.regsAnio;
    const suma = cols => {
      const m = new Map();
      for (const r of regs) {
        if (!cols.includes(r.columna)) continue;
        const v = numero(r.valor); if (!v) continue;
        const x = m.get(r.miembro_id) || { id: r.miembro_id, total: 0 };
        x.total += v; x[r.columna] = (x[r.columna] || 0) + v; m.set(r.miembro_id, x);
      }
      return [...m.values()].filter(x => datos.porId.has(x.id))
        .sort((a, b) => b.total - a.total || datos.porId.get(a.id).nombre.localeCompare(datos.porId.get(b.id).nombre)).slice(0, 5);
    };
    const top = (titulo, icono, lista, detalle) => {
      const max = lista[0]?.total || 1;
      return `<div class="bu-top"><h4>${icono} ${titulo}</h4>${lista.length ? `<ol class="top-lista">${lista.map((x, i) => { const p = datos.porId.get(x.id); return `
        <li class="top-item"><span class="top-pos p${i + 1}">${i + 1}</span>
          <div class="bu-top-quien"><a class="link-perfil" href="#/perfil?id=${p.id}"><strong>${esc(p.grado || '')}</strong> ${esc(p.nombre)}</a>
            <small>${detalle(x)}</small><div class="bu-barra"><i style="width:${Math.round(x.total / max * 100)}%"></i></div></div>
          <b class="bu-top-n">${formatoNum(x.total)}</b></li>`; }).join('')}</ol>`
        : `<div class="vacio-chico">Nadie todavía ${periodoTop === 'mes' ? 'este mes' : 'este año'}.</div>`}</div>`;
    };
    const det = (x, a, ta, b, tb) => [x[a] ? `${formatoNum(x[a])} ${ta}` : '', x[b] ? `${formatoNum(x[b])} ${tb}` : ''].filter(Boolean).join(' · ');
    return `<section class="tarjeta bu-bloque bu-tops">
      <div class="bu-tops-cab"><div class="bu-sobre">Los más activos de la BU</div>
        <div class="selector-modo"><button data-top="mes" class="${periodoTop === 'mes' ? 'activo' : ''}">${MESES[mes - 1]}</button><button data-top="anio" class="${periodoTop === 'anio' ? 'activo' : ''}">Todo ${anio}</button></div></div>
      <div class="bu-tops-grid">
        ${top('Entrenamientos BU', '🎯', suma(['ent_bu_ent', 'ent_bu_part']), x => det(x, 'ent_bu_ent', 'como entrenador', 'ent_bu_part', 'como participante'))}
        ${top('Trys BU', '🛡', suma(['try_org', 'try_ayuda']), x => det(x, 'try_org', 'organizadas', 'try_ayuda', 'como ayudante'))}
      </div>
      <p class="ayuda" style="margin-bottom:0">Sale de la planilla de Actividad BU (lo registrado con "Registrar actividad" y lo cargado a mano).</p>
    </section>`;
  }

  function pintar() {
    const c = $('#bu-info', cont); if (!c) return;
    c.innerHTML = `<div class="bu-info-grid">${htmlMiembros()}${htmlTops()}</div>${htmlTries()}`;
    $$('[data-top]', c).forEach(b => b.onclick = () => { periodoTop = b.dataset.top; pintar(); });
    const ver = $('#bu-ver-todas', c);
    if (ver) ver.onclick = () => { $$('[data-extra]', c).forEach(tr => { tr.hidden = false; }); ver.remove(); };
  }

  try { await cargar(); } catch (e) { $('#bu-info', cont).innerHTML = `<div class="vacio">${esc(e.message)}</div>`; return; }
  if (!MODO_DEMO) {
    let t = null;
    const refrescar = () => { clearTimeout(t); t = setTimeout(() => cargar().catch(() => {}), 600); };
    alSalir(cont, api.suscribir('registros', refrescar));
    alSalir(cont, api.suscribir('actividades', refrescar));
  }
}
