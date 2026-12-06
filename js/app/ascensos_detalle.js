/* Panel de control 21st — Herramienta de ascensos: piezas compartidas y detalle de una revisión */

/* ---------- piezas compartidas */
function ordenarPersonasAsc(lista, orden) {
  const val = (p, id) => id === 'nombre' ? normNombreAsc(p.nombre) : id === 'grado' ? RANGOS_NORM.indexOf(normRango(p.grado))
    : id.startsWith('t_') ? +p.por?.[id.slice(2)] || 0 : +p[id] || 0;
  return lista.sort((a, b) => { const x = val(a, orden.id), y = val(b, orden.id); return ((x > y) - (x < y)) * orden.dir || normNombreAsc(a.nombre).localeCompare(normNombreAsc(b.nombre)); });
}
const siguienteOrdenAsc = (orden, id) => orden.id !== id ? { id, dir: ['nombre', 'grado'].includes(id) ? 1 : -1 } : { id, dir: -orden.dir };
function resumenAscenso(lista, nInformes) {
  const tot = k => lista.reduce((s, p) => s + (+p[k] || 0), 0);
  const t = (n, txt) => `<div class="tarjeta resumen-vista"><div class="dato-grande">${n}</div><div class="dato-etiqueta">${txt}</div></div>`;
  return `<div class="rejilla resumen-hoja">${t(nInformes, 'Informes')}${t(lista.length, 'Personas')}
    ${t(tot('actividades'), 'Actividades')}${t(tot('lider'), 'Liderazgos')}${t(tot('sub'), 'Subliderazgos')}</div>`;
}
// En qué informes figura una persona: el botón de su fila y la fila que se despliega (actividad, fecha y link de cada uno)
const celdaInformes = (p, abierto) => p.informes?.length
  ? `<button type="button" class="asc-ver-en" data-ver-en aria-expanded="${!!abierto}">${plural(p.informes.length, 'informe', 'informes')} <i>▾</i></button>` : '<span class="tenue">—</span>';
function filaInformes(p, informes, columnas, abierto) {
  if (!p.informes?.length) return '';
  const item = i => {
    const inf = informes[i]; if (!inf) return '';
    const f = inf.titulo || inf.link ? fechaInforme(inf, null) : null, sinFecha = !lugarFechaDeTitulo(inf.titulo).fecha && !fechaDeLinkDiscord(inf.link);
    const { lugar } = lugarFechaDeTitulo(inf.titulo);
    return `<li><strong>${esc(nombreActAsc(actividadInforme(inf)) || inf.titulo || `Informe ${i + 1}`)}</strong>
      ${inf.link ? `<a href="${esc(inf.link)}" target="_blank" rel="noopener noreferrer">${esc(inf.link)}</a>` : '<span class="tenue">Sin link</span>'}
      <span class="tenue">${f && !sinFecha ? esc(f.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })) : 'Sin fecha'}${lugar ? ` · ${esc(lugar)}` : ''}</span></li>`;
  };
  return `<tr class="asc-en" ${abierto ? '' : 'hidden'}><td colspan="${columnas}"><ul>${[...p.informes].sort((a, b) => a - b).map(item).join('')}</ul></td></tr>`;
}
// Abre o cierra los informes de la fila del botón tocado; devuelve el estado (null si no se tocó ese botón)
function alternarInformes(ev) {
  const b = ev.target.closest('[data-ver-en]'); if (!b) return null;
  const fila = b.closest('tr').nextElementSibling, abierto = fila.hidden;
  fila.hidden = !abierto; b.setAttribute('aria-expanded', abierto);
  return abierto;
}
function tablaAscenso(lista, informes, orden, porNombre) {
  const tipos = tiposUsadosAsc(lista);
  const th = (id, t, num) => `<th class="${num ? 'num' : ''} ${orden?.id === id ? 'ordenada' : ''}" data-orden="${id}" ${id === 'nombre' ? 'data-ancho-min="150" data-sin-cortar' : ''}>${t}${orden?.id === id ? (orden.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`;
  const n = v => `<td class="num ${+v ? '' : 'cero'}">${+v || '–'}</td>`;
  return `<table class="datos tabla-vista"><thead><tr>${th('grado', 'Rango')}${th('nombre', 'Nombre')}
      ${tipos.map(t => th('t_' + t, TIPOS_INFORME_ASC[t].plural, 1)).join('')}
      ${th('actividades', 'Total actividades', 1)}${th('lider', 'Liderazgos', 1)}${th('sub', 'Subliderazgos', 1)}<th>En los informes</th></tr></thead>
    <tbody>${lista.length ? lista.map(p => {
      const m = porNombre.get(normNombreAsc(p.nombre));
      return `<tr><td class="tenue">${esc(p.grado)}</td>
        <td class="v-nombre">${m ? `<a class="link-perfil" href="#/perfil?id=${m.id}">${esc(p.nombre)}</a>` : esc(p.nombre)}</td>
        ${tipos.map(t => n(p.por?.[t])).join('')}
        <td class="num"><b>${+p.actividades || 0}</b></td>${n(p.lider)}${n(p.sub)}
        <td>${celdaInformes(p)}</td></tr>${filaInformes(p, informes, 6 + tipos.length)}`;
    }).join('') : `<tr><td colspan="${6 + tipos.length}" class="vacio-chico">Ninguna tropa entra en esta revisión.</td></tr>`}</tbody></table>`;
}
function verInformesAscenso(informes) {
  abrirModal(informes.length === 1 ? (informes[0].titulo || 'Informe') : `Informes (${informes.length})`,
    informes.map(inf => `${informes.length > 1 ? `<h4 style="margin:12px 0 6px">${esc(inf.titulo || 'Informe')}</h4>` : ''}
      ${inf.tipo || inf.cuenta || inf.link ? `<p class="tenue" style="margin:0 0 6px;font-size:13px">${esc(nombreActAsc(actividadInforme(inf)) || TIPOS_INFORME_ASC[inf.tipo]?.nombre || '')}${inf.cuenta ? ` · cuenta ${esc(textoGrupos(inf.cuenta))}` : ''}${inf.link ? ` · <a href="${esc(inf.link)}" target="_blank" rel="noopener noreferrer">Abrir en Discord ↗</a>` : ''}</p>` : ''}
      <pre class="asc-pre">${esc(inf.texto)}</pre>`).join('')
    + '<div class="modal-pie"><button class="btn primario" data-cerrar>Cerrar</button></div>', c => { $('[data-cerrar]', c).onclick = cerrarModal; });
}

/* ---------- Detalle de una revisión guardada: verificar (corregir) o ver la verificada */
async function detalleRevisionAscenso(cont, id, { porNombre, autor, fechaHora }) {
  let rev = await api.obtenerRevisionAscenso(id);
  if (!rev) { cont.innerHTML = '<div class="vacio">Esa revisión no existe o fue borrada. <br><br><a class="btn" href="#/ascensos?ver=pendientes">Volver</a></div>'; return; }
  let personas = JSON.parse(JSON.stringify(rev.resultado || [])).map(normalizarPersonaAsc);
  let cambios = false, orden = { id: 'actividades', dir: -1 }, otroGuardo = false;
  // Lo que suma en la BU (sin verificar: lo que va a sumar; verificada: lo que ya sumó)
  const dBU = await datosBU().catch(() => ({ personas: [], plantel: [] }));
  if (!cont.isConnected) return;
  const planActual = () => rev.efectos_bu != null ? { efectos: rev.efectos_bu, pendientes: [], informesBU: 1 } : planBU(rev.informes, dBU, new Date(rev.creado_en || Date.now()), personas);
  let planDeBU = planActual();
  const seccionBU = () => (planDeBU = planActual()).informesBU ? textoBU(planDeBU.efectos, planDeBU.pendientes, dBU.personas, rev.efectos_bu != null) : '';
  const descartados = new Set(), seleccion = new Set(), abiertos = new Set();   // abiertos: filas con sus informes a la vista
  const borrador = rev.estado === 'borrador';
  const puedeBorrar = esAdmin() || (borrador && rev.creado_por === estado.perfil.id);
  const rangosRev = [...CATEGORIA_POR_RANGO.soldados, ...CATEGORIA_POR_RANGO.cabos];
  // Tipo de cada informe (para saber de qué tipo es cada participación al juntar)
  const tipoInf = i => rev.informes?.[i]?.tipo || 'otro';
  const tiposVisibles = () => [...new Set([...tiposUsadosAsc(personas), ...(rev.informes || []).map(x => x.tipo).filter(Boolean)])]
    .filter(t => TIPOS_INFORME_ASC[t]).sort((a, b) => Object.keys(TIPOS_INFORME_ASC).indexOf(a) - Object.keys(TIPOS_INFORME_ASC).indexOf(b));
  // Filas cuyo nombre coincide con un nombre anterior de alguien: [{ p, m, actual }] (actual: la fila con el nombre nuevo, si está)
  const noViejos = new Set();
  function nombresViejos() {
    return personas.flatMap(p => dBU.personas.filter(m => m.activo && planoNombre(m.nombre) !== planoNombre(p.nombre)
        && antesDe(m).some(x => planoNombre(x) === planoNombre(p.nombre)) && !noViejos.has(`${p.k},${m.id}`))
      .map(m => ({ p, m, actual: personas.find(x => x !== p && planoNombre(x.nombre) === planoNombre(m.nombre)) })));
  }
  const recalcularTotal = p => { p.actividades = Object.values(p.por).reduce((s, n) => s + (+n || 0), 0); };

  function marcarCambios() { cambios = true; $('#asc-estado-cambios').textContent = 'Cambios sin guardar'; $('#asc-guardar-cambios').disabled = false; }

  function pintar() {
    ordenarPersonasAsc(personas, orden);
    const grupos = [...new Set((rev.informes || []).flatMap(x => gruposDeInforme(x, rev.revision)))];
    const cab = `
      <a class="btn-link" href="#/ascensos?ver=${borrador ? 'pendientes' : 'historial'}">← ${borrador ? 'Sin verificar' : 'Historial de ascensos'}</a>
      <section class="tarjeta asc-cabecera ${borrador ? '' : 'captura'}" id="asc-captura">
        <div class="asc-cab-titulo">
          <div><h2>${esc(rev.titulo || `Revisión #${rev.id}`)}</h2>
            <div class="tenue">Cuenta ${esc(textoGrupos(Object.keys(GRUPOS_ASCENSO).filter(g => grupos.includes(g))))} · ${(rev.informes || []).length} informes · cargada por ${esc(autor(rev.creado_por))} el ${fechaHora(rev.creado_en)}
            ${borrador ? '' : `<br>Verificada por <strong>${esc(autor(rev.verificado_por))}</strong> el ${fechaHora(rev.verificado_en)}`}</div></div>
          <span class="pastilla ${borrador ? 'medio' : 'ok'}">${borrador ? 'Sin verificar' : '✓ Verificada'}</span>
        </div>
        ${resumenAscenso(personas, (rev.informes || []).length)}
        ${borrador ? '' : `<div class="envoltorio-tabla">${tablaAscenso(personas, rev.informes || [], orden, porNombre)}</div>`}
      </section>`;
    if (!borrador) {
      cont.innerHTML = cab + `<div class="asc-acciones">
          <button class="btn" id="asc-ver-informes">Ver informes originales</button>
          <button class="btn" id="asc-copiar">Copiar como texto</button>
          ${rev.efectos_bu == null ? '<button class="btn" id="asc-sumar-bu" title="Suma las misiones y entrenamientos BU de esta revisión en Actividad BU">Sumar a Actividad BU</button>' : ''}
          ${esAdmin() ? '<button class="btn" id="asc-desverificar">Volver a sin verificar</button>' : ''}
          ${puedeBorrar ? '<button class="btn peligro" id="asc-borrar">Borrar revisión</button>' : ''}
        </div><p class="ayuda">Lista para sacarle una captura y mandarla por Discord.</p>${seccionBU()}`;
      eventosComunes();
      const sb = $('#asc-sumar-bu');
      if (sb) sb.onclick = async () => {
        sb.disabled = true;
        try { const r = await aplicarBUAscenso(rev); aviso(r.texto || 'Listo.'); navegar(); } catch (e) { fallo(e); sb.disabled = false; }
      };
      $('#asc-captura tbody').onclick = alternarInformes;
      $('#asc-captura thead').onclick = ev => { const t = ev.target.closest('[data-orden]'); if (t) { orden = siguienteOrdenAsc(orden, t.dataset.orden); pintar(); } };
      const des = $('#asc-desverificar');
      if (des) des.onclick = async () => {
        if (!await confirmar('Volver a sin verificar', 'La revisión vuelve a "sin verificar" y se puede corregir de nuevo.', 'Continuar')) return;
        try { rev = await api.guardarRevisionAscenso(rev.id, { estado: 'borrador' }, rev.actualizado_en); navegar(); } catch (e) { fallo(e); }
      };
      return;
    }

    const tipos = tiposVisibles();
    const interrogantes = nombresViejos();
    const yaPreguntado = new Set(interrogantes.filter(x => x.actual).map(x => [x.p.k, x.actual.k].sort().join('|')));
    const dups = posiblesDuplicados(personas, new Set([...descartados, ...yaPreguntado]));
    const nombresRepetidos = new Set(), vistos = new Set();
    personas.forEach(p => { const n = normNombreAsc(p.nombre); if (vistos.has(n)) nombresRepetidos.add(n); vistos.add(n); });
    const thO = (id, t, extra = '') => `<th ${extra} data-orden="${id}">${t}${orden.id === id ? (orden.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`;
    cont.innerHTML = cab + `
      ${otroGuardo ? '<div class="aviso-cambio">Otra persona guardó cambios en esta revisión. <button class="btn chico" id="asc-recargar">Recargar</button></div>' : ''}
      <section class="tarjeta asc-verificar">
        <header class="asc-ver-cab">
          <div><h3>Verificación</h3>
            <p class="tenue">Revisá los nombres, corregí lo que haga falta y tocá <strong>Verificar y guardar</strong>.</p></div>
          <div class="asc-ver-botones"><span class="tenue" id="asc-estado-cambios">${cambios ? 'Cambios sin guardar' : ''}</span>
            <button class="btn" id="asc-guardar-cambios" ${cambios ? '' : 'disabled'}>Guardar cambios</button>
            <button class="btn primario" id="asc-verificar">✓ Verificar y guardar</button></div>
        </header>
        ${interrogantes.length ? `<div class="asc-dups asc-viejos"><strong>❓ Pueden ser nombres anteriores (${interrogantes.length})</strong>
          ${interrogantes.map(({ p, m, actual }) => `<div class="asc-dup">
            <span>¿<b>${esc(p.grado)} ${esc(p.nombre)}</b> <span class="tenue">(${p.actividades})</span> es <b>${esc(m.grado)} ${esc(m.nombre)}</b>? <span class="tenue">Antes se llamaba ${esc(antesDe(m).find(x => planoNombre(x) === planoNombre(p.nombre)))}.${actual ? ' Se juntan sus actividades.' : ''}</span></span>
            <button class="btn chico" data-es-viejo="${p.k},${m.id}">Sí, es</button><button class="btn-link" data-no-viejo="${p.k},${m.id}">No</button></div>`).join('')}</div>` : ''}
        ${dups.length ? `<div class="asc-dups"><strong>Posibles duplicados (${dups.length})</strong>
          ${dups.slice(0, 12).map(([a, b]) => `<div class="asc-dup">
            <span>¿<b>${esc(a.grado)} ${esc(a.nombre)}</b> <span class="tenue">(${a.actividades})</span> y <b>${esc(b.grado)} ${esc(b.nombre)}</b> <span class="tenue">(${b.actividades})</span> son la misma persona?</span>
            <button class="btn chico" data-juntar="${a.k},${b.k}">Juntar</button><button class="btn-link" data-descartar="${a.k},${b.k}">No</button></div>`).join('')}</div>` : ''}
        <div class="herramientas asc-herr">
          <button class="btn chico" id="asc-agregar-p">+ Agregar persona</button>
          <button class="btn chico" id="asc-ver-informes">Ver informes originales</button>
          <span class="espacio"></span>
          <button class="btn chico" id="asc-juntar-sel" disabled>Juntar seleccionados</button>
          <button class="btn chico peligro" id="asc-borrar-sel" disabled>Borrar seleccionados</button>
        </div>
        <div class="envoltorio-tabla asc-tabla"><table class="datos tabla-vista asc-editable"><thead><tr>
          <th style="width:34px"><input type="checkbox" id="asc-sel-todo" aria-label="Seleccionar todos"></th>
          ${thO('grado', 'Rango')}${thO('nombre', 'Nombre', 'data-ancho-min="170"')}
          ${tipos.map(t => thO('t_' + t, TIPOS_INFORME_ASC[t].plural, 'class="num"')).join('')}
          ${thO('actividades', 'Total', 'class="num"')}${thO('lider', 'Liderazgos', 'class="num"')}${thO('sub', 'Subliderazgos', 'class="num"')}
          <th>En los informes</th><th></th>
        </tr></thead><tbody>${personas.length ? personas.map(p => {
          const rep = nombresRepetidos.has(normNombreAsc(p.nombre));
          const num = (campo, v) => `<td class="num"><input class="entrada mini num ${+v ? '' : 'cero'}" type="number" min="0" data-campo="${campo}" value="${+v || 0}"></td>`;
          return `<tr data-k="${p.k}" class="${seleccion.has(p.k) ? 'seleccionada' : ''}">
            <td><input type="checkbox" data-sel ${seleccion.has(p.k) ? 'checked' : ''} aria-label="Seleccionar"></td>
            <td><select class="entrada mini" data-campo="grado">${[...rangosRev].reverse().map(g => `<option ${g === p.grado ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></td>
            <td><input class="entrada mini asc-nombre ${rep ? 'error' : ''}" data-campo="nombre" value="${esc(p.nombre)}" maxlength="60"></td>
            ${tipos.map(t => num('t_' + t, p.por[t])).join('')}
            <td class="num asc-total"><b data-total>${p.actividades}</b></td>
            ${num('lider', p.lider)}${num('sub', p.sub)}
            <td>${celdaInformes(p, abiertos.has(p.k))}</td>
            <td><button class="btn-link peligro" data-borrar-p="${p.k}" title="Borrar a ${esc(p.nombre)}">Borrar</button></td></tr>${filaInformes(p, rev.informes || [], 8 + tipos.length, abiertos.has(p.k))}`;
        }).join('') : `<tr><td colspan="${8 + tipos.length}" class="vacio-chico">No hay tropas para ascender en esta revisión. La podés verificar igual.</td></tr>`}</tbody></table></div>
        <p class="ayuda">Tocá los informes de una persona para ver en cuáles aparece. Un nombre marcado en rojo está repetido: juntalo o corregilo antes de verificar.</p>
        ${seccionBU()}
      </section>
      <div class="asc-acciones">${puedeBorrar ? '<button class="btn peligro" id="asc-borrar">Borrar revisión</button>' : ''}</div>`;
    eventosComunes();
    eventosEdicion();
  }

  function eventosComunes() {
    $('#asc-ver-informes').onclick = () => verInformesAscenso(rev.informes || []);
    const c = $('#asc-copiar');
    if (c) c.onclick = async () => {
      const txt = `${rev.titulo} (verificada)\n` + ordenarPersonasAsc([...personas], { id: 'actividades', dir: -1 }).map(p => {
        const det = Object.keys(TIPOS_INFORME_ASC).filter(t => +p.por?.[t]).map(t => `${p.por[t]} ${TIPOS_INFORME_ASC[t].plural.toLowerCase()}`).join(', ');
        return `${p.grado} ${p.nombre}: ${p.actividades} actividad${+p.actividades === 1 ? '' : 'es'}${det ? ` (${det})` : ''}${+p.lider ? ` · ${p.lider} liderazgo${+p.lider === 1 ? '' : 's'}` : ''}${+p.sub ? ` · ${p.sub} subliderazgo${+p.sub === 1 ? '' : 's'}` : ''}`;
      }).join('\n');
      try { await navigator.clipboard.writeText(txt); aviso('Copiado.'); } catch { aviso('No se pudo copiar.', 'error'); }
    };
    const b = $('#asc-borrar');
    if (b) b.onclick = async () => {
      if (!await confirmar('Borrar revisión', `¿Borrar "${rev.titulo}"? No se puede deshacer.`, 'Borrar')) return;
      try { await api.borrarRevisionAscenso(rev.id); aviso('Revisión borrada.'); location.hash = '#/ascensos?ver=' + (borrador ? 'pendientes' : 'historial'); } catch (e) { fallo(e); }
    };
  }

  // Juntar varias personas en una: por cada tipo de actividad se cuentan los informes sin repetir (si los dos nombres
  // figuraban en el mismo informe cuenta una vez) más lo agregado a mano; liderazgos y subliderazgos se suman.
  function juntar(ks) {
    const grupo = personas.filter(p => ks.includes(p.k));
    if (grupo.length < 2) return;
    abrirModal('Juntar personas', `
      <p style="margin:0 0 12px">Se van a juntar ${grupo.length} nombres en uno solo. ¿Con qué nombre y rango queda?</p>
      <form id="form-juntar">
        ${grupo.map((p, i) => `<label class="opcion-tarjeta" style="margin-bottom:6px"><input type="radio" name="queda" value="${p.k}" ${i === 0 ? 'checked' : ''}>
          <span><strong>${esc(p.grado)} ${esc(p.nombre)}</strong><small>${p.actividades} actividades · ${p.lider} liderazgos · ${p.sub} subliderazgos</small></span></label>`).join('')}
        <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Juntar</button></div>
      </form>`, c => {
      $('[data-cancelar]', c).onclick = cerrarModal;
      $('#form-juntar', c).onsubmit = ev => {
        ev.preventDefault();
        const queda = grupo.find(p => p.k === ev.target.queda.value);
        unir(grupo, queda);
        cerrarModal(); marcarCambios(); pintar();
        aviso(`Juntados en ${queda.grado} ${queda.nombre}: ${queda.actividades} actividades.`);
      };
    });
  }
  function unir(grupo, queda) {
    const ks = grupo.map(p => p.k);
    const informes = [...new Set(grupo.flatMap(p => p.informes))].sort((a, b) => a - b);
    const por = {};
    for (const t of Object.keys(TIPOS_INFORME_ASC)) {
      const deInformes = informes.filter(i => tipoInf(i) === t).length;
      const aMano = grupo.reduce((s, p) => s + Math.max(0, (+p.por[t] || 0) - p.informes.filter(i => tipoInf(i) === t).length), 0);
      if (deInformes + aMano) por[t] = deInformes + aMano;
    }
    Object.assign(queda, { por, lider: grupo.reduce((s, p) => s + (+p.lider || 0), 0), sub: grupo.reduce((s, p) => s + (+p.sub || 0), 0), informes });
    const era = grupo.flatMap(p => p.era || []);
    if (era.length) queda.era = era;
    recalcularTotal(queda);
    personas = personas.filter(p => p === queda || !ks.includes(p.k));
    ks.forEach(k => seleccion.delete(k));
  }
  // Confirmado: la fila figuraba con un nombre viejo de m. Queda con el actual (y se junta si ya estaba); en la BU suma a m.
  function esNombreViejo(k, mid) {
    const x = nombresViejos().find(y => y.p.k === k && y.m.id === mid); if (!x) return;
    const { p, m, actual } = x;
    p.era = [...(p.era || []), { n: planoNombre(p.nombre), id: m.id }];
    if (actual) unir([actual, p], actual); else p.nombre = m.nombre;
    marcarCambios(); pintar();
    aviso(`Queda como ${(actual || p).grado} ${m.nombre}: ${plural((actual || p).actividades, 'actividad', 'actividades')}.`);
  }

  function eventosEdicion() {
    const tabla = $('.asc-editable');
    const actualizarSel = () => {
      $('#asc-juntar-sel').disabled = seleccion.size < 2; $('#asc-borrar-sel').disabled = !seleccion.size;
      $('#asc-juntar-sel').textContent = `Juntar seleccionados${seleccion.size > 1 ? ` (${seleccion.size})` : ''}`;
      $('#asc-borrar-sel').textContent = `Borrar seleccionados${seleccion.size ? ` (${seleccion.size})` : ''}`;
    };
    actualizarSel();
    tabla.oninput = ev => {
      const campo = ev.target.dataset.campo; if (!campo) return;
      const tr = ev.target.closest('tr'), p = personas.find(x => x.k === tr.dataset.k);
      const n = Math.max(0, parseInt(ev.target.value, 10) || 0);
      if (ev.target.type === 'number') ev.target.classList.toggle('cero', !n);
      if (campo.startsWith('t_')) { p.por[campo.slice(2)] = n; recalcularTotal(p); $('[data-total]', tr).textContent = p.actividades; }
      else if (['lider', 'sub'].includes(campo)) p[campo] = n;
      else p[campo] = ev.target.value;
      marcarCambios();
    };
    tabla.onchange = ev => {
      if (ev.target.dataset.sel !== undefined) {
        const k = ev.target.closest('tr').dataset.k;
        ev.target.checked ? seleccion.add(k) : seleccion.delete(k);
        ev.target.closest('tr').classList.toggle('seleccionada', ev.target.checked); actualizarSel(); return;
      }
      if (ev.target.dataset.campo === 'nombre') pintar();   // para volver a buscar duplicados
    };
    $('#asc-sel-todo').onchange = ev => { personas.forEach(p => ev.target.checked ? seleccion.add(p.k) : seleccion.delete(p.k)); pintar(); };
    tabla.querySelector('thead').onclick = ev => { const t = ev.target.closest('[data-orden]'); if (t) { orden = siguienteOrdenAsc(orden, t.dataset.orden); pintar(); } };
    tabla.onclick = async ev => {
      const abierto = alternarInformes(ev), k = ev.target.closest('tr')?.dataset.k;
      if (abierto !== null) { abierto ? abiertos.add(k) : abiertos.delete(k); return; }
      const b = ev.target.closest('[data-borrar-p]'); if (!b) return;
      const p = personas.find(x => x.k === b.dataset.borrarP);
      if (!await confirmar('Borrar persona', `¿Sacar a ${p.grado} ${p.nombre} de esta revisión?`, 'Borrar')) return;
      personas = personas.filter(x => x !== p); seleccion.delete(p.k); marcarCambios(); pintar();
    };
    $('.asc-verificar').addEventListener('click', ev => {
      const j = ev.target.closest('[data-juntar]'), d = ev.target.closest('[data-descartar]');
      const si = ev.target.closest('[data-es-viejo]'), no = ev.target.closest('[data-no-viejo]');
      if (si) { const [k, mid] = si.dataset.esViejo.split(','); esNombreViejo(k, +mid); }
      if (no) { noViejos.add(no.dataset.noViejo); pintar(); }
      if (j) juntar(j.dataset.juntar.split(','));
      if (d) { descartados.add(d.dataset.descartar.split(',').sort().join('|')); pintar(); }
    });
    $('#asc-juntar-sel').onclick = () => juntar([...seleccion]);
    $('#asc-borrar-sel').onclick = async () => {
      if (!await confirmar('Borrar personas', `¿Sacar a ${seleccion.size} persona${seleccion.size === 1 ? '' : 's'} de esta revisión?`, 'Borrar')) return;
      personas = personas.filter(p => !seleccion.has(p.k)); seleccion.clear(); marcarCambios(); pintar();
    };
    $('#asc-agregar-p').onclick = () => {
      const t = tiposVisibles()[0] || 'otro';
      personas.push({ k: Math.random().toString(36).slice(2, 9), nombre: '', grado: rangosRev[0], por: { [t]: 1 }, actividades: 1, lider: 0, sub: 0, informes: [] });
      orden = { id: 'nombre', dir: 1 }; marcarCambios(); pintar();
      $('.asc-editable input[data-campo=nombre][value=""]')?.focus();
    };
    $('#asc-guardar-cambios').onclick = () => guardar(false);
    $('#asc-verificar').onclick = () => guardar(true);
    const rc = $('#asc-recargar'); if (rc) rc.onclick = () => navegar();
  }

  async function guardar(verificar) {
    personas.forEach(p => { p.nombre = String(p.nombre || '').replace(/\s+/g, ' ').trim(); recalcularTotal(p); });
    if (personas.some(p => !p.nombre)) return aviso('Hay personas sin nombre: completalas o borralas.', 'error');
    const vistos = new Set(), rep = [];
    personas.forEach(p => { const n = normNombreAsc(p.nombre); if (vistos.has(n)) rep.push(p.nombre); vistos.add(n); });
    if (rep.length) return aviso(`Hay nombres repetidos (${rep.join(', ')}): juntalos antes de guardar.`, 'error');
    if (verificar) {
      const dups = posiblesDuplicados(personas, descartados).length;
      if (!await confirmar('Verificar y guardar', `Se guarda la revisión ${personas.length ? `con ${plural(personas.length, 'persona', 'personas')}` : 'sin tropas para ascender'} y queda verificada en el historial. Después ya no se puede modificar.`
        + (dups ? ` Todavía hay ${dups} posible${dups === 1 ? '' : 's'} duplicado${dups === 1 ? '' : 's'} sin revisar.` : '')
        + (planDeBU.efectos.length || planDeBU.pendientes.length ? ` En Actividad BU se suman ${plural(planDeBU.efectos.length, 'actividad', 'actividades')}${planDeBU.pendientes.length ? ` y ${plural(agruparPeticiones(planDeBU.pendientes).length, 'nombre queda', 'nombres quedan')} como petición` : ''}.` : ''), 'Verificar')) return;
    }
    try {
      rev = await api.guardarRevisionAscenso(rev.id, { resultado: personas, ...(verificar ? { estado: 'verificada' } : {}) }, rev.actualizado_en);
      cambios = false; otroGuardo = false;
      aviso(verificar ? 'Revisión verificada. Ya está en el historial de ascensos.' : 'Cambios guardados.');
      if (verificar) {
        try { const r = await aplicarBUAscenso(rev); if (r.texto) aviso(r.texto); } catch (e) { fallo(e); }
        navegar();
      } else pintar();
    } catch (e) { fallo(e); }
  }

  alSalir(cont, api.suscribir('ascensos_revisiones', async p => {
    if ((p?.new?.id ?? p?.old?.id) !== rev.id) return;
    if (p?.new?.actualizado_en && p.new.actualizado_en === rev.actualizado_en) return;   // fue un guardado propio
    if (!cambios && $('#modal-fondo').hidden) { navegar(); return; }
    otroGuardo = true; pintar();
  }));
  pintar();
}
