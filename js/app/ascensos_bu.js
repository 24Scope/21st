/* Panel de control 21st — Herramienta de ascensos → Actividad BU */

/* ---------- Herramienta de ascensos → Actividad BU
   Al verificar una revisión, cada Registro de Misión suma +1 en "Misiones" y cada Registro de Entrenamiento BU
   suma +1 en "Ent. BU participante" a los participantes que están en la BU (de soldado a mariscal).
   Los nombres se anotan "NombreClon (icónico o Jedi)": se busca por el nombre clon y el paréntesis desempata.
   En un Entrenamiento BU, el nombre que no coincide queda como petición en Actividad BU (ver planBU). */
const esTituloBU = t => /\bBU\b|BLACK\s*-?\s*OUT/i.test(letrasPlanasAsc(t));
// Fecha de un mensaje de Discord a partir de su link (el id del mensaje lleva la fecha adentro)
function fechaDeLinkDiscord(link) {
  const m = /\/(\d{15,22})\/?$/.exec(String(link || '').trim());
  if (!m) return null;
  try { const d = new Date(Number(BigInt(m[1]) >> 22n) + 1420070400000); return isNaN(d) ? null : d; } catch { return null; }
}
const planoNombre = s => normNombreAsc(s).replace(/[^a-z0-9]/g, '');
// Quién figura en la BU en un mes: su planilla o, si no tiene, la última anterior
function idsBUDelMes(plantel, anio, mes) {
  const k = anio * 100 + mes;
  const ult = plantel.reduce((u, r) => { const x = r.anio * 100 + r.mes; return x <= k && x > u ? x : u; }, 0);
  return new Set(plantel.filter(r => r.anio * 100 + r.mes === ult).map(r => r.miembro_id));
}
// { id } si coincide con un miembro de la BU · si no, { candidatos } con los posibles ({} si no hay). repetido: coincide con varios de la BU.
// Un nombre anterior no suma solo: queda como petición, con esa persona como posible (anterior: true).
function identificarPersonaBU(l, personas, idsBU) {
  const n = planoNombre(l.nombre), alias = planoNombre(l.alias);
  if (!n) return {};
  let exactos = personas.filter(p => planoNombre(p.nombre) === n);
  if (!exactos.length) exactos = personas.filter(p => planoNombre(p.nombre_iconico) === n || planoNombre(p.nombre_jedi) === n);
  if (exactos.length > 1 && alias) {
    const conAlias = exactos.filter(p => planoNombre(p.nombre_iconico) === alias || planoNombre(p.nombre_jedi) === alias);
    if (conAlias.length) exactos = conAlias;
  }
  if (exactos.length > 1) {
    const mismoRango = exactos.filter(p => normRango(p.grado) === normRango(l.grado));
    if (mismoRango.length) exactos = mismoRango;
  }
  if (exactos.length === 1) return idsBU.has(exactos[0].id) ? { id: exactos[0].id } : { candidatos: [exactos[0].id] };
  if (exactos.length > 1) {
    const enBU = exactos.filter(p => idsBU.has(p.id));
    return enBU.length === 1 ? { id: enBU[0].id } : { candidatos: (enBU.length ? enBU : exactos).map(p => p.id), repetido: enBU.length > 1 };
  }
  const viejos = personas.filter(p => idsBU.has(p.id) && antesDe(p).some(x => planoNombre(x) === n)).map(p => p.id);
  if (viejos.length) return { candidatos: viejos, anterior: true };
  // Sin coincidencia exacta: ¿se parece a alguien de la BU? (mal escrito, abreviado)
  const parecidos = personas.filter(p => idsBU.has(p.id)).filter(p => {
    const b = planoNombre(p.nombre); if (!b) return false;
    const corto = n.length <= b.length ? n : b, largo = n.length <= b.length ? b : n;
    return (corto.length >= 4 && largo.startsWith(corto)) || (Math.min(n.length, b.length) >= 3 && distanciaNombres(n, b) <= (Math.min(n.length, b.length) >= 7 ? 2 : 1));
  });
  return parecidos.length ? { candidatos: parecidos.map(p => p.id) } : {};
}
// Qué suma y qué queda como petición en la BU según los informes de una revisión (Misión y Entrenamiento BU).
//  * Misión: solo suma a quien coincide con un miembro de la BU; si coincide con un nombre anterior queda como petición y el resto se ignora.
//  * Entrenamiento BU: participa solo gente de la BU, así que el que no coincide queda como petición.
// resultado: la lista de la revisión; si ahí se confirmó que un nombre viejo es de alguien (era), suma directo a esa persona.
function planBU(informes, { personas, plantel }, porDefecto, resultado = []) {
  const efectos = [], pendientes = [], era = new Map(resultado.flatMap(p => p.era || []).map(x => [x.n, x.id]));
  let informesBU = 0;
  for (const inf of informes || []) {
    const leido = leerInformeAscenso(inf.texto);
    const columna = ACTIVIDADES_ASC[actividadInforme(inf)]?.bu;
    if (!columna) continue;
    informesBU++;
    const fecha = fechaInforme(inf, porDefecto);
    const anio = fecha.getFullYear(), mes = fecha.getMonth() + 1;
    const idsBU = idsBUDelMes(plantel, anio, mes), usados = new Set(), pedidos = new Set();
    for (const l of leido.lineas) {
      let r = identificarPersonaBU(l, personas, idsBU);
      const confirmado = era.get(planoNombre(l.nombre));
      if (!r.id && idsBU.has(confirmado)) r = { id: confirmado };
      if (r.id) { if (!usados.has(r.id)) { usados.add(r.id); efectos.push({ miembro_id: r.id, anio, mes, columna }); } continue; }
      if (columna === 'misiones' && !r.repetido && !r.anterior) continue;
      const k = planoNombre(l.nombre);
      if (pedidos.has(k)) continue;
      pedidos.add(k);
      pendientes.push({ informe: inf.titulo || leido.titulo || '', link: inf.link || '', columna, anio, mes,
        linea: `${l.grado} ${l.nombre}${l.alias ? ` (${l.alias})` : ''}`, nombre: l.nombre, grado: l.grado, alias: l.alias || '', candidatos: r.candidatos || [] });
    }
  }
  return { efectos, pendientes, informesBU };
}
const datosBU = async () => {
  const [personas, plantel] = await Promise.all([api.listarPersonas(), api.listarPlantelBU()]);
  return { personas, plantel };
};
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
// "2 misiones · 1 entrenamiento BU" a partir de { misiones, ent_bu_part }
const textoActBU = por => [por.misiones && plural(por.misiones, 'misión', 'misiones'), por.ent_bu_part && plural(por.ent_bu_part, 'entrenamiento BU', 'entrenamientos BU')].filter(Boolean).join(' · ');
// Agrupa por nombre las peticiones: [{ nombre, grado, items, por: { misiones, ent_bu_part }, candidatos }]
function agruparPeticiones(lista) {
  const g = new Map();
  for (const x of lista) {
    const k = planoNombre(x.nombre);
    if (!g.has(k)) g.set(k, { k, nombre: x.nombre, grado: x.grado, items: [], por: {}, candidatos: [] });
    const p = g.get(k);
    p.grado = x.grado || p.grado; p.items.push(x); p.por[x.columna] = (p.por[x.columna] || 0) + 1;
    for (const id of x.candidatos || []) if (!p.candidatos.includes(id)) p.candidatos.push(id);
  }
  return [...g.values()];
}
// Actividad BU de una revisión, en palabras: a quiénes se suma (o se sumó) y qué nombres quedan para revisar
function textoBU(efectos, pendientes, personas, verificada) {
  if (!efectos.length && !pendientes.length) return '';
  const porId = new Map(personas.map(p => [p.id, p])), g = new Map();
  for (const e of efectos) { if (!g.has(e.miembro_id)) g.set(e.miembro_id, {}); const x = g.get(e.miembro_id); x[e.columna] = (x[e.columna] || 0) + 1; }
  const filas = [...g].map(([id, por]) => ({ p: porId.get(id) || { grado: '', nombre: 'Desconocido' }, por })).sort((a, b) => compararRango(a.p, b.p));
  const lista = xs => xs.map(({ p, por }) => `<b>${esc(p.grado)} ${esc(p.nombre)}</b> <span class="tenue">(${esc(textoActBU(por))})</span>`).join(', ');
  return `<div class="asc-bu">
    ${filas.length ? `<p>${verificada ? 'Se cargaron' : 'Se están cargando'} actividades para la subdivisión <strong>Blackout Unit</strong> a: ${lista(filas)}.</p>` : ''}
    ${pendientes.length ? `<p class="asc-bu-pet">Los siguientes nombres no coincidieron con un miembro de la BU y están para revisar: ${lista(agruparPeticiones(pendientes).map(p => ({ p, por: p.por })))}.</p>` : ''}
  </div>`;
}
// Calcula y guarda lo que una revisión verificada suma en la BU. Devuelve { sumados, texto }.
async function aplicarBUAscenso(rev) {
  const { efectos, pendientes } = planBU(rev.informes, await datosBU(), new Date(rev.creado_en || Date.now()), rev.resultado);
  const sumados = await api.aplicarBURevision(rev.id, efectos, pendientes);
  const nPet = agruparPeticiones(pendientes).length;
  const texto = (sumados || nPet)
    ? `Actividad BU: ${plural(sumados, 'actividad sumada', 'actividades sumadas')}` + (nPet ? ` y ${plural(nPet, 'nombre quedó', 'nombres quedaron')} como petición.` : '.')
    : '';
  return { sumados, texto };
}

async function vistaAscensos(cont) {
  const idRev = +(estado.params?.get('id') || 0);
  const [miembros, perfiles] = await Promise.all([api.listarPersonas().catch(() => []), api.listarPerfiles().catch(() => [])]);
  const porNombre = new Map(miembros.map(m => [normNombreAsc(m.nombre), m]));
  const autor = uid => {
    const p = perfiles.find(x => x.id === uid); if (!p) return '—';
    const m = miembros.find(x => x.id === p.miembro_id);
    return m ? `${m.grado} ${m.nombre}` : p.nombre;
  };
  const fechaHora = f => f ? new Date(f).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '';
  if (idRev) return detalleRevisionAscenso(cont, idRev, { porNombre, autor, fechaHora });

  const pestana = estado.params?.get('ver') || 'nueva';
  const revisiones = await api.listarRevisionesAscenso();
  const sinVerificar = revisiones.filter(r => r.estado === 'borrador'), verificadas = revisiones.filter(r => r.estado === 'verificada');
  cont.innerHTML = `
    <div class="pestanas-vista">
      <a href="#/ascensos" class="${pestana === 'nueva' ? 'activa' : ''}">Nueva revisión</a>
      <a href="#/ascensos?ver=pendientes" class="${pestana === 'pendientes' ? 'activa' : ''}">Sin verificar <span class="etiqueta">${sinVerificar.length}</span></a>
      <a href="#/ascensos?ver=historial" class="${pestana === 'historial' ? 'activa' : ''}">Historial de ascensos <span class="etiqueta">${verificadas.length}</span></a>
    </div>
    <div id="asc-cuerpo"></div>`;
  alSalir(cont, api.suscribir('ascensos_revisiones', () => { if (pestana !== 'nueva' && $('#modal-fondo').hidden) navegar(); }));

  if (pestana !== 'nueva') {
    const lista = pestana === 'pendientes' ? sinVerificar : verificadas;
    $('#asc-cuerpo').innerHTML = lista.length ? `<div class="envoltorio-tabla"><table class="datos tabla-vista asc-revisiones"><thead><tr>
        <th data-ancho-min="180" data-sin-cortar>Revisión</th><th>Cuenta a</th><th class="num">Personas</th><th class="num">Informes</th>
        <th data-ancho-min="140">Cargada por</th><th>Guardada</th>${pestana === 'historial' ? '<th data-ancho-min="140">Verificada por</th><th>Verificada</th>' : '<th>Última edición</th>'}
      </tr></thead><tbody>${lista.map(r => `<tr class="fila-link" data-ir="${r.id}">
        <td class="v-nombre"><a href="#/ascensos?id=${r.id}">${esc(r.titulo || `Revisión #${r.id}`)}</a></td>
        <td>${esc(REVISIONES_ASCENSO[r.revision]?.titulo || r.revision)}</td>
        <td class="num">${(r.resultado || []).length}</td><td class="num">${(r.informes || []).length}</td>
        <td>${esc(autor(r.creado_por))}</td><td class="tenue">${fechaHora(r.creado_en)}</td>
        ${pestana === 'historial' ? `<td>${esc(autor(r.verificado_por))}</td><td class="tenue">${fechaHora(r.verificado_en)}</td>` : `<td class="tenue">${haceCuanto(r.actualizado_en)}</td>`}
      </tr>`).join('')}</tbody></table></div>`
      : `<div class="vacio">${pestana === 'pendientes' ? 'No hay revisiones esperando verificación.' : 'Todavía no hay revisiones verificadas.'}</div>`;
    $('#asc-cuerpo').onclick = ev => { const tr = ev.target.closest('[data-ir]'); if (tr && !ev.target.closest('a')) location.hash = `#/ascensos?id=${tr.dataset.ir}`; };
    return;
  }

  /* ---------- Nueva revisión: cargar informes */
  const plantelBU = await api.listarPlantelBU().catch(() => []);
  if (!cont.isConnected) return;
  // cuenta = qué se contabiliza en el próximo informe (queda marcado hasta que se cambie)
  let datos = { cuenta: ['soldados'], informes: [] };
  try { const g = JSON.parse(localStorage.getItem(CLAVE_ASCENSOS)); if (g && Array.isArray(g.informes)) datos = { ...datos, ...g }; } catch {}
  const guardarLocal = () => { try { localStorage.setItem(CLAVE_ASCENSOS, JSON.stringify(datos)); } catch {} };
  let orden = { id: 'actividades', dir: -1 };

  $('#asc-cuerpo').innerHTML = `
    <div class="ascensos">
      <section class="tarjeta asc-carga">
        <h3>Cargar informe</h3>
        <p class="tenue" style="margin:2px 0 14px">Copiá y pegá el mensaje del informe tal cual está en Discord: del título salen la actividad y la fecha, y de la lista los participantes. Repetí con cada informe y al final guardá la revisión.</p>
        <details class="asc-glosario"><summary>Títulos que reconoce la web</summary>
          <div class="envoltorio-tabla"><table class="datos tabla-vista"><thead><tr><th>Título del informe</th><th>Actividad</th><th>En ascensos cuenta como</th><th>En Actividad BU</th></tr></thead>
            <tbody>${Object.values(ACTIVIDADES_ASC).map(a => `<tr><td class="v-nombre">${esc(a.titulo)}</td><td>${esc(ACTIVIDADES_ASC[a.como]?.nombre || a.nombre)}</td><td>${esc(TIPOS_INFORME_ASC[a.tipo].nombre)}</td><td>${a.bu ? esc(NOMBRE_COL_BU[a.bu]) : '–'}</td></tr>`).join('')}</tbody></table></div></details>
        <div class="campo"><span>Contabilizar de este informe</span>
          <div class="asc-cuenta">${Object.entries(GRUPOS_ASCENSO).map(([k, g]) => `
            <label class="asc-check"><input type="checkbox" name="cuenta" value="${k}" ${datos.cuenta.includes(k) ? 'checked' : ''}>
              <span><strong>${esc(g.titulo)}</strong><small>${esc(g.rangos().join(', '))}</small></span></label>`).join('')}
            <small class="tenue">Queda marcado para los próximos informes hasta que lo cambies. Sargento en adelante nunca cuenta.</small></div>
        </div>
        <label class="campo"><span>Link del informe en Discord</span>
          <input id="asc-link" type="url" class="mono" placeholder="https://discord.com/channels/…">
          <small class="ayuda-campo">El link de este mismo informe: clic derecho en el mensaje → Copiar enlace del mensaje.</small></label>
        <label class="campo"><span>Mensaje del informe</span>
          <textarea id="asc-texto" class="mono" spellcheck="false" placeholder="Pegá acá el mensaje completo del informe, con su título: REGISTRO DE … [LUGAR | FECHA]"></textarea></label>
        <div class="asc-previa" id="asc-previa"></div>
        <div class="asc-botones">
          <button class="btn primario" id="asc-agregar">+ Agregar informe</button>
          <span class="tenue" style="font-size:12.5px">Participantes: un rango y un nombre por renglón. "Líder / 1ero al mando" o "Sub-Líder / 2do al mando" marcan el rol (no suman actividades, suman liderazgos).</span>
        </div>
      </section>
      <section class="tarjeta">
        <div class="asc-cab"><h3>Informes cargados <span class="etiqueta" id="asc-n">0</span></h3>
          <button class="btn chico peligro" id="asc-vaciar">Vaciar todo</button></div>
        <div id="asc-informes"></div>
      </section>
      <section id="asc-resultado"></section>
    </div>`;

  const marcados = () => $$('input[name=cuenta]:checked', cont).map(x => x.value);
  const opcionesTipo = sel => (sel ? '' : '<option value="">— Elegí la actividad —</option>')
    + Object.entries(ACTIVIDADES_ASC).filter(([, t]) => !t.como).map(([k, t]) => `<option value="${k}" ${k === visibleAsc(sel) ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('');
  let tipoManual = '';   // actividad elegida a mano en la vista previa (si el título no está en el glosario)
  // Quiénes del informe suman en Actividad BU (solo Misión y Entrenamiento BU)
  function previaBU(act, inf, link) {
    const col = ACTIVIDADES_ASC[act]?.bu;
    if (!col) return '';
    const f = fechaInforme({ titulo: inf.titulo, link }), ids = idsBUDelMes(plantelBU, f.getFullYear(), f.getMonth() + 1);
    const suman = new Map(), dudosos = [];
    for (const l of inf.lineas) {
      const r = identificarPersonaBU(l, miembros, ids);
      if (r.id) suman.set(r.id, miembros.find(m => m.id === r.id)?.nombre || l.nombre);
      else if (col !== 'misiones' || r.repetido || r.anterior) dudosos.push(l.nombre);
    }
    return `<div><span class="dato-etiqueta">Actividad BU</span> ${esc(NOMBRE_COL_BU[col])}, ${MESES[f.getMonth()]} ${f.getFullYear()}: <strong>${suman.size}</strong> suman al verificar${suman.size ? ` <span class="tenue">(${esc([...suman.values()].join(', '))})</span>` : ''}${
      dudosos.length ? ` · <span class="asc-error">${dudosos.length} como petición: ${esc(dudosos.join(', '))}</span>` : ''}</div>`;
  }
  function previa() {
    const t = $('#asc-texto').value;
    if (!t.trim()) { $('#asc-previa').innerHTML = ''; return; }
    const inf = leerInformeAscenso(t), rangos = rangosDeGrupos(marcados());
    const si = inf.lineas.filter(l => rangos.has(normRango(l.grado))), no = inf.lineas.filter(l => !rangos.has(normRango(l.grado)));
    const lid = si.filter(l => l.rol === 'lider'), sub = si.filter(l => l.rol === 'sub');
    const act = tipoManual || inf.actividad, lf = lugarFechaDeTitulo(inf.titulo);
    $('#asc-previa').innerHTML = `
      <div class="asc-previa-cab"><span class="dato-etiqueta">Título</span> <strong>${esc(inf.titulo || '—')}</strong></div>
      <div class="asc-previa-cab"><span class="dato-etiqueta">Actividad</span>
        <select class="entrada mini" id="asc-tipo" style="width:auto">${opcionesTipo(act)}</select>
        ${act ? `<span class="tenue">cuenta como ${esc(TIPOS_INFORME_ASC[ACTIVIDADES_ASC[act].tipo].nombre)}</span>` : ''}
        ${inf.actividad ? '' : '<span class="asc-error">El título no está en el glosario: corregilo o elegí la actividad</span>'}</div>
      <div class="asc-previa-cab"><span class="dato-etiqueta">Lugar</span> ${esc(lf.lugar || '—')} <span class="dato-etiqueta">Fecha</span>
        ${lf.fecha ? esc(fechaCorta(lf.fecha)) : '<span class="asc-error">no se entiende en el título: se usa la del link</span>'}</div>
      <div><strong>${si.length}</strong> cuentan${lid.length ? ` · líder: ${esc(lid.map(l => l.nombre).join(', '))}` : ''}${sub.length ? ` · sublíder: ${esc(sub.map(l => l.nombre).join(', '))}` : ''}
        ${si.length ? `<span class="tenue">(${esc(si.map(l => `${l.grado} ${l.nombre}`).join(', '))})</span>` : ''}</div>
      ${no.length ? `<div class="tenue">${no.length} no cuentan por rango: ${esc(no.map(l => `${l.grado} ${l.nombre}`).join(', '))}</div>` : ''}
      ${inf.noLeidas.length ? `<div class="asc-error">${inf.noLeidas.length} renglón${inf.noLeidas.length === 1 ? '' : 'es'} de participantes sin rango reconocible: ${esc(inf.noLeidas.join(' · '))}</div>` : ''}
      ${previaBU(act, inf, $('#asc-link').value)}`;
    $('#asc-tipo').onchange = ev => { tipoManual = ev.target.value; previa(); };
  }
  function pintarInformes() {
    $('#asc-n').textContent = datos.informes.length;
    $('#asc-vaciar').hidden = !datos.informes.length;
    $('#asc-informes').innerHTML = datos.informes.length ? `<ol class="asc-lista">${datos.informes.map((inf, i) => {
      const { lineas, noLeidas } = leerInformeAscenso(inf.texto), rangos = rangosDeGrupos(inf.cuenta);
      const si = lineas.filter(l => rangos.has(normRango(l.grado))), lid = si.find(l => l.rol === 'lider'), sub = si.filter(l => l.rol === 'sub');
      return `<li data-i="${i}"><div class="asc-inf">
          <strong>${esc(inf.titulo || `Informe ${i + 1}`)}</strong>
          <span class="tenue">${si.length} cuentan de ${lineas.length}${lid ? ` · líder ${esc(lid.nombre)}` : ''}${sub.length ? ` · sublíder ${esc(sub.map(l => l.nombre).join(', '))}` : ''}${noLeidas.length ? ` · <span class="asc-error">${noLeidas.length} sin leer</span>` : ''}
            · <a href="${esc(inf.link)}" target="_blank" rel="noopener noreferrer">Informe ↗</a></span>
          <span class="asc-inf-opciones">
            <select class="entrada mini" data-tipo-inf style="width:auto">${opcionesTipo(actividadInforme(inf))}</select>
            ${Object.entries(GRUPOS_ASCENSO).map(([k, g]) => `<label class="asc-check-mini"><input type="checkbox" data-cuenta-inf="${k}" ${inf.cuenta.includes(k) ? 'checked' : ''}> ${esc(g.titulo)}</label>`).join('')}
          </span></div>
        <button class="btn-link" data-ver="${i}">Ver</button><button class="btn-link peligro" data-quitar="${i}">Quitar</button></li>`;
    }).join('')}</ol>` : '<div class="vacio-chico">Todavía no agregaste informes.</div>';
  }
  function pintarResultado() {
    if (!datos.informes.length) { $('#asc-resultado').innerHTML = ''; return; }
    const lista = recontarAscenso(datos.informes);
    ordenarPersonasAsc(lista, orden);
    const grupos = [...new Set(datos.informes.flatMap(x => x.cuenta))];
    const tituloDef = `Revisión ${textoGrupos(Object.keys(GRUPOS_ASCENSO).filter(g => grupos.includes(g)))} · ${new Date().toLocaleDateString('es-AR')}`;
    $('#asc-resultado').innerHTML = resumenAscenso(lista, datos.informes.length) + `
      <div class="envoltorio-tabla">${tablaAscenso(lista, datos.informes, orden, porNombre)}</div>
      <section class="tarjeta asc-guardar">
        <div><h3>Guardar revisión</h3>
          <p class="tenue">Queda pública como <strong>sin verificar</strong>. Ahí cualquiera puede corregir nombres repetidos o mal escritos antes de verificarla.</p></div>
        <div class="asc-guardar-form">
          <input class="entrada" id="asc-nombre-rev" maxlength="120" value="${esc(datos.tituloRev || tituloDef)}">
          <button class="btn primario" id="asc-guardar">Guardar revisión</button>
        </div>
      </section>`;
    $('#asc-resultado tbody').onclick = alternarInformes;
    $('#asc-resultado thead').onclick = ev => {
      const t = ev.target.closest('[data-orden]'); if (!t) return;
      orden = siguienteOrdenAsc(orden, t.dataset.orden); pintarResultado();
    };
    $('#asc-nombre-rev').oninput = ev => { datos.tituloRev = ev.target.value; guardarLocal(); };
    $('#asc-guardar').onclick = async ev => {
      ev.target.disabled = true;
      try {
        const r = await api.crearRevisionAscenso({ titulo: $('#asc-nombre-rev').value.trim() || tituloDef,
          revision: grupos.includes('cabos') ? 'tropa' : 'soldados', informes: datos.informes, resultado: lista });
        datos = { cuenta: datos.cuenta, informes: [] }; guardarLocal();
        aviso('Revisión guardada. Ahora falta verificarla.');
        location.hash = `#/ascensos?id=${r.id}`;
      } catch (e) { fallo(e); ev.target.disabled = false; }
    };
  }
  const todo = () => { pintarInformes(); pintarResultado(); previa(); };
  $('#asc-texto').oninput = () => { tipoManual = ''; previa(); };
  $('#asc-link').oninput = () => previa();
  $$('input[name=cuenta]', cont).forEach(c => c.onchange = () => {
    if (!marcados().length) { c.checked = true; return aviso('Marcá al menos Soldados o Cabos.', 'error'); }
    datos.cuenta = marcados(); guardarLocal(); previa();
  });
  $('#asc-agregar').onclick = () => {
    const texto = $('#asc-texto').value.trim(), link = $('#asc-link').value.trim();
    if (!texto) return aviso('Pegá el mensaje del informe.', 'error');
    if (!RE_DISCORD.test(link)) return aviso('Poné el link del mensaje del informe en Discord (https://discord.com/channels/…).', 'error');
    if (datos.informes.some(x => x.link === link)) return aviso('Ese informe ya está cargado (mismo link).', 'error');
    const inf = leerInformeAscenso(texto);
    if (!inf.lineas.length) return aviso('No se encontraron participantes. Tienen que estar como <SDO2 Taitus>, uno por renglón.', 'error');
    const elegida = $('#asc-tipo')?.value;
    const actividad = !elegida || elegida === visibleAsc(inf.actividad) ? inf.actividad : elegida;
    if (!actividad) return aviso('El título del informe no está en el glosario: corregilo o elegí la actividad.', 'error');
    const tipo = ACTIVIDADES_ASC[actividad].tipo;
    const cuenta = marcados();
    datos.informes.push({ titulo: inf.titulo || `Informe ${datos.informes.length + 1}`, link, actividad, tipo, cuenta, texto });
    guardarLocal();
    $('#asc-texto').value = ''; $('#asc-link').value = ''; tipoManual = '';
    const rangos = rangosDeGrupos(cuenta), n = inf.lineas.filter(l => rangos.has(normRango(l.grado))).length;
    aviso(`${nombreActAsc(actividad)} agregado: ${n} participante${n === 1 ? '' : 's'} cuentan.`);
    todo(); $('#asc-texto').focus();
  };
  $('#asc-informes').onclick = ev => {
    const q = ev.target.closest('[data-quitar]'), v = ev.target.closest('[data-ver]');
    if (q) { datos.informes.splice(+q.dataset.quitar, 1); guardarLocal(); todo(); }
    if (v) verInformesAscenso([datos.informes[+v.dataset.ver]]);
  };
  $('#asc-informes').onchange = ev => {
    const li = ev.target.closest('[data-i]'); if (!li) return;
    const inf = datos.informes[+li.dataset.i];
    if (ev.target.dataset.tipoInf !== undefined && ev.target.value) { inf.actividad = ev.target.value; inf.tipo = ACTIVIDADES_ASC[inf.actividad].tipo; }
    if (ev.target.dataset.cuentaInf) {
      const k = ev.target.dataset.cuentaInf;
      const nueva = ev.target.checked ? [...new Set([...inf.cuenta, k])] : inf.cuenta.filter(x => x !== k);
      if (!nueva.length) { ev.target.checked = true; return aviso('Cada informe tiene que contar al menos Soldados o Cabos.', 'error'); }
      inf.cuenta = Object.keys(GRUPOS_ASCENSO).filter(g => nueva.includes(g));
    }
    guardarLocal(); pintarInformes(); pintarResultado();
  };
  $('#asc-vaciar').onclick = async () => {
    if (!await confirmar('Vaciar informes', `¿Quitar los ${datos.informes.length} informes cargados? El recuento se borra.`, 'Vaciar')) return;
    datos = { cuenta: datos.cuenta, informes: [] }; guardarLocal(); todo();
  };
  todo();
}
