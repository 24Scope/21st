/* Panel de control 21st — Planillas de actividad (registros): utilidades y hoja */

/* ============================================================ REGISTROS: utilidades */
const COL_PLANTEL = '_plantel';   // columna oculta: quién figura en cada hoja histórica y con qué rango

// Período (Soldados / Cabos) que contiene la fecha dada
function periodoDe(config, fecha) {
  const ini = new Date(config.periodo.inicio + 'T00:00:00');
  const f = new Date(fecha); f.setHours(0, 0, 0, 0);
  const k = Math.floor(Math.round((f - ini) / 864e5) / config.periodo.dias);
  const d = new Date(ini); d.setDate(d.getDate() + k * config.periodo.dias);
  return d;
}
// Clave de una hoja: { anio, mes, periodo }
function claveHoja(config, ref) {
  if (config.periodo) {
    const d = ref instanceof Date ? ref : new Date(ref + 'T00:00:00');
    return { anio: d.getFullYear(), mes: d.getMonth() + 1, periodo: fechaISO(d) };
  }
  return { anio: ref.anio, mes: ref.mes, periodo: '' };
}
const fechaCorta = d => d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Valores calculados de una fila. valor(clave) devuelve el texto guardado de una columna.
function calcularFila(config, valor, m) {
  const res = {};
  const v = k => numero(valor(k));
  const t = k => (k in res ? numero(res[k]) : v(k));
  for (const c of config.columnas) if (c.tipo === 'calculada') {
    try { res[c.clave] = c.calc(v, t, m); } catch { res[c.clave] = ''; }
  }
  return res;
}

const ORDEN_ELITE = Object.keys(ELITES);
function ordenarFilasRegistro(config, lista) {
  const ordenSec = config.secciones ? config.secciones.lista.flatMap(s => s.valores) : null;
  return lista.sort((a, b) => {
    if (ordenSec) {
      const d = ordenSec.indexOf(a[config.secciones.campo]) - ordenSec.indexOf(b[config.secciones.campo]);
      if (d) return d;
    } else if (config.ordenarPor === 'elite') {
      const d = ORDEN_ELITE.indexOf(a.elite) - ORDEN_ELITE.indexOf(b.elite);
      if (d) return d;
    }
    return compararRango(a, b);
  });
}

// Registros que abren en modo Vista (resumen y tabla para leer); el resto abre directo en la planilla
const REGISTROS_CON_VISTA = ['oficiales', 'elites', 'suboficiales', 'bu'];

function valorFijo(m, f) {
  const v = m[f.campo];
  if (!v) return '';
  if (f.tipo === 'fecha') return new Date(v + 'T00:00:00').toLocaleDateString('es-AR');
  return String(v);
}

/* ============================================================ REGISTROS (hoja) */
async function vistaRegistro(cat, cont) {
  // Blackout Unit: la planilla y, en otra pestaña, la información de la subdivisión
  if (cat === 'bu' && estado.params?.get('ver') === 'info') return vistaInfoBU(cont);
  const config = CATEGORIAS[cat];
  const cols = config.columnas;
  const fijas = config.fijas || [];
  const editables = cols.filter(c => c.tipo !== 'calculada');
  const hoja = { cat, config, filas: [], celdas: new Map(), calc: [], sel: { f: 0, c: 0 }, editando: null, clave: null };
  // Modo Vista (por defecto, para leer) o Planilla (el Excel para editar). Se recuerda por registro en este navegador.
  const conVista = REGISTROS_CON_VISTA.includes(cat);
  const claveModo = 'bd21_modo_' + cat;
  hoja.modo = 'planilla';
  if (conVista) { hoja.modo = 'ver'; try { if (puedeEditarSeccion(cat) && localStorage.getItem(claveModo) === 'planilla') hoja.modo = 'planilla'; } catch {} }
  estado.periodos = estado.periodos || {};
  if (config.periodo && !estado.periodos[cat]) estado.periodos[cat] = periodoDe(config, new Date());

  const navegacion = config.periodo
    ? `<div class="selector-anio"><button data-per="-1" aria-label="Período anterior">‹</button><span id="txt-periodo" style="min-width:190px"></span><button data-per="1" aria-label="Período siguiente">›</button></div>
       <button class="btn chico" id="btn-per-hoy">Período actual</button>`
    : `<div class="selector-anio"><button data-anio="-1" aria-label="Año anterior">‹</button><span id="txt-anio"></span><button data-anio="1" aria-label="Año siguiente">›</button></div>`;
  const textoMes = config.periodo ? 'período' : 'mes';

  const esBU = cat === 'bu';
  // Oficiales en adelante cargan rápido en la Vista de la BU: Act. check, Inactividad, Advertencias y Expulsión
  const editaRapido = esBU && (miRango() >= 4 || esAdmin());
  cont.innerHTML = esBU ? `${pestanasBU('planilla')}
    <div class="bu-cabecera">
      <label class="bu-buscar"><span aria-hidden="true">⌕</span><input class="entrada" id="vista-buscar" type="search" placeholder="Buscar por nombre…" autocomplete="off"></label>
      <span class="bu-actuales" id="bu-actuales" title="Miembros en la planilla de ${MESES[new Date().getMonth()]} ${new Date().getFullYear()}">👥 <b>…</b> miembros actuales</span>
      <span class="espacio"></span>
      ${puedeEditar() ? `<div class="selector-modo" role="tablist" aria-label="Modo">
        <button data-modo="ver" role="tab">👁 Vista</button>
        <button data-modo="planilla" role="tab">✎ Editar planilla</button></div>` : ''}
      ${estado.perfil.rango >= 6 || esAdmin() ? '<button class="btn chico btn-peticiones" id="btn-peticiones">🔔 Peticiones</button>' : ''}
      <button class="btn chico" id="btn-csv" title="Descargar la planilla del mes en CSV">⬇ Exportar</button>
    </div>
    <div class="bu-meses">${navegacion}<div class="meses" id="meses">${MESES.map((m, i) => `<button class="mes" data-mes="${i + 1}">${m}</button>`).join('')}</div></div>
    <div class="bu-herr-edicion" id="bu-herr-edicion">
      <button class="btn chico" id="btn-nombres" title="Agregar, editar o quitar nombres de la planilla de este mes">👥 Nombres del mes</button>
      <button class="btn chico" id="btn-bloq-celda" title="Bloquear o desbloquear la celda seleccionada (Ctrl+B)">🔒 Bloquear celda</button>
      <button class="btn chico" id="btn-bloq-mes">Bloquear ${textoMes}</button>
      <button class="btn chico" id="btn-desbloq-mes">Desbloquear ${textoMes}</button>
    </div>
    <div class="barra-formula" id="barra-formula"><div class="ref" id="f-ref">—</div><div class="fx">fx</div><div class="val" id="f-val"></div><div class="estado-guardado" id="f-estado"></div></div>
    <div class="hoja-contenedor" id="hoja-cont" tabindex="0"></div>
    ${cols.filter(c => c.opciones).map(c => `<datalist id="op-${c.clave}">${c.opciones.map(o => `<option value="${esc(o)}">`).join('')}</datalist>`).join('')}
    <p class="ayuda" id="ayuda-planilla">Clic para seleccionar · <kbd>Doble clic</kbd> o empezá a escribir para editar · <kbd>Enter</kbd> guarda y baja · <kbd>Tab</kbd> guarda y avanza · <kbd>Supr</kbd> borra · <kbd>Esc</kbd> cancela · <kbd>Ctrl</kbd>+<kbd>B</kbd> bloquea/desbloquea.
    Las columnas en <span class="muestra-calc">gris</span> se calculan solas.</p>` : `
    <div class="herramientas">
      ${navegacion}
      <span class="bu-actuales cat-actuales" id="cat-actuales" title="Miembros actuales de la legión en esta planilla">👥 …</span>
      <span class="espacio"></span>
      ${conVista && puedeEditar() ? `<div class="selector-modo" role="tablist" aria-label="Modo">
        <button data-modo="ver" role="tab">👁 Vista</button>
        <button data-modo="planilla" role="tab">✎ Editar planilla</button></div>` : conVista ? '<span class="chip">👁 Solo lectura</span>' : ''}
      ${config.plantel ? `<button class="btn chico" id="btn-nombres" title="Agregar, editar o quitar nombres de la planilla de este mes">👥 Nombres</button>` : ''}
      <button class="btn chico" id="btn-bloq-celda" title="Bloquear o desbloquear la celda seleccionada (Ctrl+B)">🔒 Bloquear celda</button>
      <button class="btn chico" id="btn-bloq-mes">Bloquear ${textoMes}</button>
      <button class="btn chico" id="btn-desbloq-mes">Desbloquear ${textoMes}</button>
      <button class="btn chico" id="btn-csv">Exportar CSV</button>
      ${cat === 'bu' && (estado.perfil.rango >= 6 || esAdmin()) ? '<button class="btn chico btn-peticiones" id="btn-peticiones">🔔 Peticiones</button>' : ''}
    </div>
    ${config.periodo ? '' : `<div class="meses" id="meses">${MESES.map((m, i) => `<button class="mes" data-mes="${i + 1}">${m}</button>`).join('')}</div>`}
    <div class="barra-formula ${config.periodo ? 'sin-meses' : ''}" id="barra-formula"><div class="ref" id="f-ref">—</div><div class="fx">fx</div><div class="val" id="f-val"></div><div class="estado-guardado" id="f-estado"></div></div>
    <div class="hoja-contenedor" id="hoja-cont" tabindex="0"></div>
    ${cols.filter(c => c.opciones).map(c => `<datalist id="op-${c.clave}">${c.opciones.map(o => `<option value="${esc(o)}">`).join('')}</datalist>`).join('')}
    <p class="ayuda" id="ayuda-planilla">Clic para seleccionar · <kbd>Doble clic</kbd> o empezá a escribir para editar · <kbd>Enter</kbd> guarda y baja · <kbd>Tab</kbd> guarda y avanza · <kbd>Supr</kbd> borra · <kbd>Esc</kbd> cancela · <kbd>Ctrl</kbd>+<kbd>B</kbd> bloquea/desbloquea.
    Las columnas en <span class="muestra-calc">gris</span> se calculan solas. Los miembros salen de <a href="#/miembros">Miembros de la legión</a>, ordenados por rango.</p>`;

  const editable = puedeEditar();
  function aplicarModo() {
    const ver = hoja.modo === 'ver';
    ['#btn-bloq-celda', '#btn-bloq-mes', '#btn-desbloq-mes', '#btn-nombres'].forEach(s => { if ($(s)) $(s).hidden = !editable || ver; });
    $('#barra-formula').hidden = ver; $('#ayuda-planilla').hidden = ver;
    if (esBU) { $('#bu-herr-edicion').hidden = ver || !editable; $('.bu-buscar', cont).hidden = !ver; }
    $('#hoja-cont').classList.toggle('modo-ver', ver);
    $$('[data-modo]', cont).forEach(b => { b.classList.toggle('activo', b.dataset.modo === hoja.modo); b.setAttribute('aria-selected', b.dataset.modo === hoja.modo); });
  }
  aplicarModo();
  $$('[data-modo]', cont).forEach(b => b.onclick = () => {
    if (hoja.modo === b.dataset.modo || hoja.editando) return;
    hoja.modo = b.dataset.modo;
    try { localStorage.setItem(claveModo, hoja.modo); } catch {}
    aplicarModo(); pintar();
    if (hoja.modo === 'planilla') $('#hoja-cont').focus({ preventScroll: true });
  });

  const clave = (mid, col) => `${mid}|${col}`;
  const celdaDe = (f, c) => hoja.celdas.get(clave(hoja.filas[f].id, cols[c].clave));
  const recalcular = f => { hoja.calc[f] = calcularFila(config, col => hoja.celdas.get(clave(hoja.filas[f].id, col))?.valor, hoja.filas[f]); };
  const textoCelda = (f, c) => cols[c].tipo === 'calculada' ? (hoja.calc[f]?.[cols[c].clave] ?? '') : (celdaDe(f, c)?.valor ?? '');
  const refActual = () => config.periodo ? estado.periodos[cat] : { anio: estado.anio, mes: estado.mes };
  const nombreHoja = () => {
    if (!config.periodo) return `${MESES[estado.mes - 1]} ${estado.anio}`;
    const ini = estado.periodos[cat], fin = new Date(ini); fin.setDate(fin.getDate() + config.periodo.dias - 1);
    return `${fechaCorta(ini)} al ${fechaCorta(fin)}`;
  };

  /* ---------- Nombres de la planilla (BU): agregar, editar o quitar a quién figura en el mes */
  const GRADOS_TROPA = [...CATEGORIA_POR_RANGO.soldados, ...CATEGORIA_POR_RANGO.cabos];
  const valorPlantel = m => `${m.grado || ''}/${m.elite || ''}`;
  // Si el mes muestra los nombres heredados de otro, antes de cambiar algo se guardan como propios de este mes
  async function materializarPlantel(excepto) {
    if (!hoja.heredado) return;
    const lista = hoja.filas.filter(m => m.id !== excepto)
      .map(m => ({ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: COL_PLANTEL, valor: valorPlantel(m) }));
    if (lista.length) await api.guardarCeldas(lista);
    hoja.heredado = null;
  }
  async function agregarAlPlantel(m) {
    await materializarPlantel();
    await api.guardarCeldas([{ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: COL_PLANTEL, valor: valorPlantel(m) }]);
  }
  async function quitarDelPlantel(m) {
    await materializarPlantel(m.id);
    const celdas = [{ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: COL_PLANTEL, valor: null },
      ...cols.filter(c => c.tipo !== 'calculada' && hoja.celdas.get(clave(m.id, c.clave))?.valor != null)
        .map(c => ({ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: c.clave, valor: null }))];
    await api.guardarCeldas(celdas);
  }
  function abrirNombres() {
    const etiqueta = m => `${m.grado || '—'} ${m.nombre}`;
    abrirModal(`Nombres · ${config.titulo} · ${nombreHoja()}`, `
      <div id="nombres-aviso"></div>
      <div class="nombres-agregar">
        <label class="campo" style="flex:1"><span>Agregar a la planilla</span>
          <input class="entrada" id="nombres-buscar" list="nombres-opciones" placeholder="Escribí el nombre…" autocomplete="off"></label>
        <button class="btn primario" id="nombres-agregar">Agregar</button>
      </div>
      <datalist id="nombres-opciones"></datalist>
      <details class="nombres-nueva"><summary>¿No está? Crear una tropa nueva</summary>
        <form id="nombres-form-nueva" class="nombres-agregar">
          <label class="campo" style="flex:1"><span>Nombre</span><input class="entrada" name="nombre" required maxlength="60"></label>
          <label class="campo"><span>Rango</span><select class="entrada" name="grado">${GRADOS_TROPA.map(g => `<option>${esc(g)}</option>`).join('')}</select></label>
          <button class="btn">Crear y agregar</button>
        </form>
        <p class="ayuda">Los de Sargento para arriba y los élites se cargan en <a href="#/miembros">Miembros de la legión</a>.</p>
      </details>
      <div class="nombres-lista" id="nombres-lista"></div>`, c => {
      const pintarLista = () => {
        $('#nombres-aviso', c).innerHTML = hoja.heredado
          ? `<p class="ayuda" style="margin-top:0">Este mes todavía no tiene planilla propia: se muestran los nombres de <strong>${MESES[hoja.heredado.mes - 1]} ${hoja.heredado.anio}</strong>. Con el primer cambio se guarda como la planilla de ${esc(nombreHoja())}.</p>` : '';
        const ids = new Set(hoja.filas.map(m => m.id));
        $('#nombres-opciones', c).innerHTML = hoja.personas.filter(m => m.activo && !ids.has(m.id))
          .map(m => `<option value="${esc(etiqueta(m))}">`).join('');
        $('#nombres-lista', c).innerHTML = hoja.filas.length ? hoja.filas.map(m => `<div class="nombres-fila" data-id="${m.id}">
            <span class="nombres-quien"><b>${esc(m.grado || '—')}</b> ${esc(m.nombre)} <small class="tenue">${m.tropa ? 'tropa' : 'Legión'}</small></span>
            ${m.tropa ? `<button class="btn-link" data-editar-tropa="${m.id}">Editar</button>` : `<a class="btn-link" href="#/miembros">Editar en Miembros</a>`}
            <button class="btn-link peligro" data-quitar-nombre="${m.id}">Quitar</button></div>`).join('')
          : '<p class="vacio-chico">Todavía no hay nombres en esta planilla.</p>';
      };
      const refrescar = async () => { await cargar(); pintarLista(); };
      pintarLista();
      $('#nombres-agregar', c).onclick = async () => {
        const txt = $('#nombres-buscar', c).value.trim(); if (!txt) return;
        const ids = new Set(hoja.filas.map(m => m.id));
        const m = hoja.personas.find(x => !ids.has(x.id) && etiqueta(x) === txt)
          || hoja.personas.find(x => !ids.has(x.id) && x.nombre.toLowerCase() === txt.toLowerCase());
        if (!m) return aviso('No encontré a nadie con ese nombre. Si es nuevo, crealo como tropa nueva.', 'error');
        try { await agregarAlPlantel(m); $('#nombres-buscar', c).value = ''; aviso(`${m.nombre} agregado a ${nombreHoja()}.`); await refrescar(); }
        catch (e) { fallo(e); }
      };
      $('#nombres-buscar', c).onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); $('#nombres-agregar', c).click(); } };
      $('#nombres-form-nueva', c).onsubmit = async ev => {
        ev.preventDefault();
        const f = ev.target, nombre = f.nombre.value.trim(), grado = f.grado.value;
        if (hoja.personas.some(x => x.nombre.toLowerCase() === nombre.toLowerCase())
            && !await confirmar('Nombre repetido', `Ya hay alguien llamado ${nombre}. ¿Crear otra tropa igual?`, 'Crear')) return;
        try {
          const t = await api.guardarTropa({ nombre, grado, categoria: categoriaDeRango(grado), activo: true });
          await agregarAlPlantel({ ...t, tropa: true });
          f.reset(); aviso(`${nombre} creado y agregado a ${nombreHoja()}.`); await refrescar();
        } catch (e) { fallo(e); }
      };
      $('#nombres-lista', c).onclick = async ev => {
        const q = ev.target.closest('[data-quitar-nombre]'), ed = ev.target.closest('[data-editar-tropa]');
        if (q) {
          const m = hoja.filas.find(x => x.id === +q.dataset.quitarNombre);
          try { await quitarDelPlantel(m); aviso(`${m.nombre} quitado de ${nombreHoja()}.`); await refrescar(); } catch (e) { fallo(e); }
        }
        if (ed) {
          const m = hoja.personas.find(x => x.id === +ed.dataset.editarTropa);
          const fila = ed.closest('.nombres-fila');
          fila.innerHTML = `<input class="entrada" value="${esc(m.nombre)}" maxlength="60" style="flex:1">
            <select class="entrada" style="width:110px">${GRADOS_TROPA.map(g => `<option ${normRango(g) === normRango(m.grado) ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>
            <button class="btn chico primario" data-guardar-tropa>Guardar</button>`;
          fila.querySelector('[data-guardar-tropa]').onclick = async () => {
            const nombre = fila.querySelector('input').value.trim(), grado = fila.querySelector('select').value;
            if (!nombre) return;
            try {
              await api.guardarTropa({ id: m.id, nombre, grado, categoria: categoriaDeRango(grado) });
              if (!hoja.heredado && hoja.filas.some(x => x.id === m.id)) await api.guardarCeldas([{ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: COL_PLANTEL, valor: `${grado}/${m.elite || ''}` }]);
              aviso('Tropa guardada.'); hoja.personas = await api.listarPersonas(); await refrescar();
            } catch (e) { fallo(e); }
          };
        }
      };
    });
  }
  if ($('#btn-nombres')) $('#btn-nombres').onclick = abrirNombres;
  $('#hoja-cont').addEventListener('click', ev => { if (ev.target.closest('[data-abrir-nombres]')) abrirNombres(); });

  /* ---------- Peticiones (BU): actividades de informes cuyo nombre no coincidió con ningún miembro de la BU.
     Las ven y resuelven los Comandantes en adelante. */
  let peticiones = [];
  const vePeticiones = cat === 'bu' && (estado.perfil.rango >= 6 || esAdmin());
  async function cargarPeticiones() {
    if (!vePeticiones) return;
    try { peticiones = await api.listarPendientesBU(); } catch { peticiones = []; }
    const b = $('#btn-peticiones', cont); if (!b) return;
    const n = agruparPeticiones(peticiones).length;
    b.classList.toggle('con-avisos', n > 0);
    b.innerHTML = `🔔 Peticiones${n ? ` <span class="menu-contador">${n}</span>` : ''}`;
    b.title = n ? 'Se intentaron cargar actividades y no se encontró un miembro de la BU válido' : 'No hay peticiones';
  }
  async function abrirPeticiones() {
    let personas, idsBU;
    try {
      const [ps, plantel] = await Promise.all([api.listarPersonas(), api.listarPlantelBU()]);
      const hoy = new Date();
      personas = ps.filter(p => p.activo); idsBU = idsBUDelMes(plantel, hoy.getFullYear(), hoy.getMonth() + 1);
    } catch (e) { return fallo(e); }
    const porId = new Map(personas.map(p => [p.id, p]));
    const enBU = ordenarMiembros(personas.filter(p => idsBU.has(p.id))), fuera = ordenarMiembros(personas.filter(p => !idsBU.has(p.id)));
    const opcion = (p, sel) => `<option value="${p.id}" ${sel ? 'selected' : ''}>${esc(p.grado || '—')} ${esc(p.nombre)}${p.nombre_iconico && p.nombre_iconico !== 'No' ? ` (${esc(p.nombre_iconico)})` : ''}</option>`;
    const esTropa = g => GRADOS_TROPA.some(x => normRango(x) === normRango(g));
    abrirModal('Peticiones de la BU', '<div id="lista-peticiones"></div>', c => {
      const pintarLista = () => {
        const grupos = agruparPeticiones(peticiones);
        $('#lista-peticiones', c).innerHTML = !grupos.length ? '<p class="vacio-chico">No hay peticiones.</p>'
          : `<p class="ayuda" style="margin-top:0">Se intentaron cargar estas actividades y no se encontró un miembro de la BU válido. Asignalas a alguien de la BU, agregá a la persona, o rechazalas.</p>` + grupos.map(g => {
            const posibles = g.candidatos.map(id => porId.get(id)).filter(p => p && idsBU.has(p.id));
            const conocidos = fuera.filter(p => planoNombre(p.nombre) === g.k || g.candidatos.includes(p.id));
            return `<div class="peticion" data-k="${esc(g.k)}">
              <div class="peticion-cab"><div><strong>${esc(g.grado)} ${esc(g.nombre)}</strong><span class="etiqueta">${esc(textoActBU(g.por))}</span></div>
                <button class="btn chico peligro" data-pet="rechazar">Rechazar</button></div>
              <div class="peticion-inf">${g.items.map(x => `${esc(x.informe || 'Informe')} · ${MESES[x.mes - 1]} ${x.anio}${x.link ? ` · <a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">ver informe ↗</a>` : ''}`).join('<br>')}</div>
              <div class="peticion-fila"><span>Asignar a</span><select class="entrada" data-sel="asignar" aria-label="Miembro de la BU">
                  ${posibles.length ? `<optgroup label="Parecidos">${posibles.map(p => opcion(p)).join('')}</optgroup>` : '<option value="">Elegí un miembro de la BU…</option>'}
                  <optgroup label="Miembros de la BU">${enBU.map(p => opcion(p)).join('')}</optgroup></select>
                <button class="btn chico primario" data-pet="asignar">Asignar</button></div>
              <div class="peticion-fila"><span>Agregar a la BU</span><select class="entrada" data-sel="agregar" aria-label="Persona que entra a la BU">
                  ${conocidos.length ? `<optgroup label="Mismo nombre">${conocidos.map(p => opcion(p)).join('')}</optgroup>` : ''}
                  ${esTropa(g.grado) ? `<option value="nueva">Tropa nueva: ${esc(g.grado)} ${esc(g.nombre)}</option>` : conocidos.length ? '' : '<option value="">Elegí a la persona…</option>'}
                  <optgroup label="Legión y tropas fuera de la BU">${fuera.map(p => opcion(p)).join('')}</optgroup></select>
                <button class="btn chico" data-pet="agregar">Agregar</button></div></div>`;
          }).join('');
      };
      pintarLista();
      $('#lista-peticiones', c).onclick = async ev => {
        const b = ev.target.closest('[data-pet]'); if (!b) return;
        const caja = b.closest('[data-k]'), g = agruparPeticiones(peticiones).find(x => x.k === caja.dataset.k);
        let accion = b.dataset.pet, mid = null;
        if (accion !== 'rechazar') {
          const v = $(`[data-sel=${accion}]`, caja).value;
          if (!v) return aviso('Elegí a quién corresponde.', 'error');
          if (v === 'nueva') accion = 'crear'; else mid = +v;
        }
        $$('button', caja).forEach(x => { x.disabled = true; });
        try {
          const ids = g.items.map(x => x.id);
          const id = await api.resolverPeticionBU(ids, accion, mid, g.nombre, g.grado);
          peticiones = peticiones.filter(x => !ids.includes(x.id));
          const que = textoActBU(g.por), quien = porId.get(mid)?.nombre || g.nombre;
          aviso(accion === 'rechazar' ? `Petición de ${g.nombre} rechazada.` : accion === 'asignar' ? `${quien}: ${que}.` : `${quien} ahora está en la BU: ${que}.`);
          if (accion === 'agregar' || accion === 'crear') {   // ya es de la BU: queda disponible para las otras peticiones
            const p = porId.get(mid) || { id, nombre: g.nombre, grado: g.grado };
            idsBU.add(p.id); porId.set(p.id, p); enBU.push(p); ordenarMiembros(enBU);
            const i = fuera.indexOf(p); if (i >= 0) fuera.splice(i, 1);
          }
          pintarLista(); cargarPeticiones(); cargar();
        } catch (e) { fallo(e); $$('button', caja).forEach(x => { x.disabled = false; }); }
      };
    });
  }
  if ($('#btn-peticiones', cont)) $('#btn-peticiones', cont).onclick = abrirPeticiones;
  cargarPeticiones();
  if (vePeticiones) alSalir(cont, api.suscribir('bu_pendientes', () => cargarPeticiones()));

  async function cargar() {
    hoja.clave = claveHoja(config, refActual());
    if (config.periodo) $('#txt-periodo').textContent = nombreHoja();
    else {
      $('#txt-anio').textContent = estado.anio;
      $$('.mes', cont).forEach(b => b.classList.toggle('activo', +b.dataset.mes === estado.mes));
    }
    $('#hoja-cont').innerHTML = '<div class="vacio">Cargando…</div>';
    const k = hoja.clave;
    const rango = config.periodo ? [k.periodo, sumarDias(k.periodo, config.periodo.dias - 1)]
                                 : [`${k.anio}-${pad(k.mes)}-01`, fechaISO(new Date(k.anio, k.mes, 0))];
    const [personas, regs, avisos, historial] = await Promise.all([api.listarPersonas(), api.listarRegistros(cat, k),
      api.listarInactividadesEntre(...rango).catch(() => []), api.listarHistorialRangos().catch(() => [])]);
    // Cada uno con el rango y la categoría que tenía en ese mes (un ascenso o degradación rige desde el mes siguiente)
    const miembros = personas.map(m => m.tropa ? m : miembroEnFecha(m, historial, rango[0]));
    if (JSON.stringify(k) !== JSON.stringify(hoja.clave)) return;   // se cambió de hoja mientras cargaba
    hoja.inact = new Map();
    for (const x of avisos.filter(inactividadCuenta)) {
      if (!hoja.inact.has(x.miembro_id)) hoja.inact.set(x.miembro_id, []);
      hoja.inact.get(x.miembro_id).push(x);
    }
    hoja.celdas = new Map(regs.map(r => [clave(r.miembro_id, r.columna), r]));
    // "_plantel" guarda quién figuraba en esa hoja (según los Excel) y con qué rango/élite: "RANGO/ELITE".
    // Si la hoja tiene plantel se muestra solo esa gente, con su rango de ese momento; si no, los miembros activos actuales.
    const plantel = new Map(regs.filter(r => r.columna === COL_PLANTEL && r.valor != null).map(r => [r.miembro_id, r.valor || '']));
    const conDatos = new Set(regs.filter(r => r.columna !== COL_PLANTEL && r.valor !== null && r.valor !== '').map(r => r.miembro_id));
    hoja.personas = miembros; hoja.heredado = null;
    // Planillas con lista de nombres por mes (BU): el mes actual y los que vienen, si todavía no tienen la suya,
    // usan los nombres de la última cargada (con todo en cero). Los meses pasados sin datos quedan vacíos.
    if (config.plantel && !plantel.size && !config.periodo) {
      const hoy = new Date();
      if (k.anio * 100 + k.mes >= hoy.getFullYear() * 100 + hoy.getMonth() + 1) {
        const prev = await api.plantelAnterior(cat, k.anio, k.mes).catch(() => []);
        if (JSON.stringify(k) !== JSON.stringify(hoja.clave)) return;
        if (prev.length) hoja.heredado = { anio: prev[0].anio, mes: prev[0].mes, ids: new Set(prev.map(r => r.miembro_id)) };
      }
    }
    // Dados de baja: figuran hasta el mes anterior a su baja_desde (inclusive el mes en que se los dio de baja)
    const vigente = m => m.activo || (!!m.baja_desde && m.baja_desde > rango[0]);
    const base = plantel.size
      ? miembros.filter(m => plantel.has(m.id) || conDatos.has(m.id))
      : hoja.heredado ? miembros.filter(m => (hoja.heredado.ids.has(m.id) && vigente(m)) || conDatos.has(m.id))
      : config.plantel ? miembros.filter(m => conDatos.has(m.id))
      : miembros.filter(m => (vigente(m) && config.incluye.includes(m.categoria) && (!config.filtro || config.filtro(m))) || conDatos.has(m.id));
    const hoyRef = new Date(), esActualOFuturo = !config.periodo && k.anio * 100 + k.mes >= hoyRef.getFullYear() * 100 + hoyRef.getMonth() + 1;
    hoja.filas = ordenarFilasRegistro(config, base.map(m => {
      if (!m.activo && !esActualOFuturo && vigente(m)) m = { ...m, activo: true };   // en los meses en que todavía estaba, sin gris
      if (!plantel.has(m.id) || esActualOFuturo) return m;
      const [grado, elite] = plantel.get(m.id).split('/');
      return { ...m, grado: grado || m.grado, elite: elite || m.elite, activo: true };
    }));
    hoja.filas.forEach((_, f) => recalcular(f));
    if (esBU) actualizarActualesBU(); else pintarActuales();
    hoja.sel = { f: Math.min(hoja.sel.f, Math.max(hoja.filas.length - 1, 0)), c: Math.min(hoja.sel.c, cols.length - 1) };
    pintar();
  }

  const colInact = cols.findIndex(c => COLS_INACTIVIDAD.includes(c.clave));
  function pintar() {
    const hc = $('#hoja-cont');
    if (!hoja.filas.length) {
      hc.innerHTML = config.plantel
        ? `<div class="vacio">No hay datos de <strong>${esc(config.titulo)}</strong> para ${esc(nombreHoja())}.${editable
            ? `<br><br><button class="btn" data-abrir-nombres>👥 Agregar nombres</button>` : ''}</div>`
        : `<div class="vacio">No hay miembros para <strong>${esc(config.titulo)}</strong> en ${esc(nombreHoja())}.<br><br>
        <a class="btn" href="#/miembros">Ir a Miembros</a></div>`;
      actualizarFormula(); return;
    }
    if (hoja.modo === 'ver') return pintarVista(hc);
    hc.classList.remove('modo-ver');
    const numCol = c => c.tipo === 'numero' || c.numerica;
    hc.classList.toggle('con-secciones', !!config.secciones);
    if (config.secciones) return pintarSecciones(hc, numCol);
    let html = `<table class="hoja"><thead><tr>
      <th class="fijo col-n">#</th><th class="fijo col-nombre">Miembro</th><th>Rango</th>
      ${fijas.map(f => `<th>${esc(f.nombre)}</th>`).join('')}
      ${cols.map(c => `<th class="${numCol(c) ? 'num' : ''} ${c.tipo === 'calculada' ? 'th-calc' : ''}">${esc(c.nombre)}</th>`).join('')}
      </tr></thead><tbody>`;
    hoja.filas.forEach((m, f) => {
      html += `<tr class="${m.activo ? '' : 'inactivo'}" data-mid="${m.id}" data-rango="${esc(normRango(m.grado))}"><td class="fijo col-n">${f + 1}</td>
        <td class="fijo col-nombre" title="${esc(m.discord_id || '')}"><a class="link-perfil" href="#/perfil?id=${m.id}">${esc(m.nombre)}</a>${colInact < 0 ? insigniaInactividad(hoja.inact?.get(m.id), m.nombre) : ''}</td><td class="col-grado">${esc(m.grado)}</td>
        ${fijas.map(x => `<td class="col-grado">${esc(valorFijo(m, x))}</td>`).join('')}`;
      cols.forEach((c, ci) => { html += `<td data-f="${f}" data-c="${ci}"></td>`; });
      html += `</tr>`;
    });
    html += `</tbody><tfoot><tr><td class="fijo col-n"></td><td class="fijo col-nombre">Total</td><td></td>${fijas.map(() => '<td></td>').join('')}
      ${cols.map((c, ci) => `<td class="num" data-tcol="${ci}"></td>`).join('')}</tr></tfoot></table>`;
    hc.innerHTML = html;
    hoja.filas.forEach((_, f) => cols.forEach((_, c) => pintarCelda(f, c)));
    pintarTotales();
    ajustarColumnas(hc);
    marcarSeleccion();
  }

  // Varias tablas chicas lado a lado (por ejemplo, una por especialización en Élites)
  function pintarSecciones(hc, numCol) {
    const { campo, lista } = config.secciones;
    hc.innerHTML = `<div class="secciones-hoja">${lista.map((s, si) => {
      const indices = hoja.filas.map((m, f) => s.valores.includes(m[campo]) ? f : -1).filter(f => f >= 0);
      return `<section class="seccion-hoja">
        <h4>${esc(s.titulo)} <span>${indices.length}</span></h4>
        <div class="seccion-tabla"><table class="hoja compacta"><thead><tr>
          <th class="col-nombre">Miembro</th><th>${esc(config.secciones.columna || 'Rango')}</th>
          ${cols.map(c => `<th class="${numCol(c) ? 'num' : ''}">${esc(c.nombre)}</th>`).join('')}
        </tr></thead><tbody>
        ${indices.length ? indices.map(f => { const m = hoja.filas[f];
          return `<tr class="${m.activo ? '' : 'inactivo'}" data-mid="${m.id}" data-rango="${esc(normRango(m.grado))}"><td class="col-nombre" title="${esc(m.discord_id || '')}"><a class="link-perfil" href="#/perfil?id=${m.id}">${esc(m.nombre)}</a>${colInact < 0 ? insigniaInactividad(hoja.inact?.get(m.id), m.nombre) : ''}</td>
            <td class="col-grado" title="${esc(ELITES[m[campo]] || '')}">${esc(config.secciones.columna ? m[campo] : m.grado)}</td>${cols.map((c, ci) => `<td data-f="${f}" data-c="${ci}"></td>`).join('')}</tr>`; }).join('')
          : `<tr><td colspan="${cols.length + 2}" class="vacio-chico">Sin miembros</td></tr>`}
        </tbody><tfoot><tr><td class="col-nombre">Total</td><td></td>
          ${cols.map((c, ci) => `<td class="num" data-tcol="${ci}" data-sec="${si}"></td>`).join('')}</tr></tfoot></table></div>
      </section>`;
    }).join('')}</div>`;
    hoja.filas.forEach((_, f) => cols.forEach((_, c) => pintarCelda(f, c)));
    pintarTotales();
    ajustarColumnas(hc);
    marcarSeleccion();
  }

  /* ---------- modo Vista: resumen + tabla limpia para leer (el modo Planilla es el Excel para editar) */
  function pintarVista(hc) {
    hc.classList.remove('con-secciones'); hc.classList.add('modo-ver');
    const colTotal = cols.find(c => c.tipo === 'calculada' && c.numerica && /total/.test(c.clave) && !/lid/.test(c.clave));
    const colEstado = cols.find(c => c.tipo === 'calculada' && !c.numerica);
    const numeroDe = (f, c) => numero(textoCelda(f, c));
    const totalDe = f => colTotal ? numero(hoja.calc[f]?.[colTotal.clave])
      : cols.reduce((s, c, ci) => s + (c.tipo === 'numero' ? numeroDe(f, ci) : 0), 0);
    const totales = hoja.filas.map((_, f) => totalDe(f));
    const suma = totales.reduce((s, t) => s + t, 0), maxTotal = Math.max(1, ...totales);
    const sinActividad = totales.filter(t => !t).length;
    const conInact = hoja.filas.filter(m => hoja.inact?.get(m.id)?.length).length;
    const estados = {};
    if (colEstado) hoja.filas.forEach((_, f) => { const v = String(hoja.calc[f]?.[colEstado.clave] || ''); if (v) estados[v] = (estados[v] || 0) + 1; });
    const claseEstado = v => /^✅/.test(v) ? 'ok' : /^🟨/.test(v) ? 'medio' : /^❌/.test(v) ? 'mal' : 'neutro';
    const textoEstado = v => String(v).replace(/^[^\p{L}\p{N}]+/u, '');
    const pastilla = v => v ? `<span class="pastilla ${claseEstado(v)}">${esc(textoEstado(v))}</span>` : '';

    const tarjeta = (n, t, extra = '') => `<div class="tarjeta resumen-vista">${extra}<div class="dato-grande">${n}</div><div class="dato-etiqueta">${t}</div></div>`;
    hc.innerHTML = esBU ? `<div id="vista-tabla"></div>` : `
      <div class="herramientas vista-filtros">
        <input class="entrada" id="vista-buscar" placeholder="Buscar miembro o rango…" style="max-width:280px" value="${esc(hoja.busqueda || '')}">
        <span class="tenue" style="font-size:12.5px">Clic en un encabezado para ordenar</span>
      </div>
      <div id="vista-tabla"></div>`;

    const columnas = [
      { id: 'nombre', titulo: 'Miembro', valor: f => hoja.filas[f].nombre },
      ...(esBU ? [] : [{ id: 'grado', titulo: config.secciones?.columna || 'Rango', valor: f => config.secciones?.columna ? hoja.filas[f][config.secciones.campo] : hoja.filas[f].grado,
        orden: f => config.secciones?.columna ? hoja.filas[f][config.secciones.campo] : RANGOS_NORM.indexOf(normRango(hoja.filas[f].grado)) }]),
      ...fijas.map(x => ({ id: 'fija-' + x.campo, titulo: x.nombre, valor: f => valorFijo(hoja.filas[f], x) })),
      ...cols.map((c, ci) => ({ id: c.clave, titulo: c.nombre, col: c, ci, num: c.tipo === 'numero' || c.numerica,
        valor: f => textoCelda(f, ci) })),
    ];
    function tablaHTML() {
      const q = (hoja.busqueda || '').trim().toLowerCase();
      const visible = f => !q || (esBU ? hoja.filas[f].nombre : `${hoja.filas[f].nombre} ${hoja.filas[f].grado} ${hoja.filas[f].elite || ''}`).toLowerCase().includes(q);
      const grupos = config.secciones
        ? config.secciones.lista.map(s => ({ titulo: s.titulo, filas: hoja.filas.map((m, f) => s.valores.includes(m[config.secciones.campo]) ? f : -1).filter(f => f >= 0) }))
        : [{ titulo: '', filas: hoja.filas.map((_, f) => f) }];
      const o = estado.ordenando ? null : hoja.orden;
      if (o) {
        const col = columnas.find(c => c.id === o.id);
        const clave = f => col.orden ? col.orden(f) : col.num ? numero(col.valor(f)) : String(col.valor(f) || '').toLowerCase();
        grupos.forEach(g => g.filas.sort((a, b) => { const x = clave(a), y = clave(b); return (x > y ? 1 : x < y ? -1 : 0) * o.dir; }));
      }
      const celda = (c, f) => {
        if (!c.col) {
          if (c.id === 'nombre') { const m = hoja.filas[f];
            return `<td class="v-nombre"><a class="link-perfil" href="#/perfil?id=${m.id}">${esc(m.nombre)}</a>${colInact < 0 ? insigniaInactividad(hoja.inact?.get(m.id), m.nombre) : ''}</td>`; }
          return `<td class="tenue">${esc(c.valor(f) || '—')}</td>`;
        }
        const v = c.valor(f);
        if (c.col === colTotal) { const n = numero(v);
          return `<td class="num v-total"><span class="barra-total"><span style="width:${Math.round(n / maxTotal * 100)}%"></span></span><b>${formatoNum(n)}</b></td>`; }
        if (esBU && accesoBU(f, c.col.clave) === 'oculto') return `<td class="bu-na" title="No corresponde"></td>`;
        if (esBU && c.col.clave === 'advertencias') return celdaAdvertenciasBU(c, f, v);
        if (c.num) { const n = numero(v); return `<td class="num ${n ? '' : 'cero'}">${n ? formatoNum(n) : '–'}</td>`; }
        if (c.col.tipo === 'calculada') return `<td>${pastilla(v)}</td>`;
        const ins = c.ci === colInact ? insigniaInactividad(hoja.inact?.get(hoja.filas[f].id), hoja.filas[f].nombre) : '';
        if (esBU && CELDAS_RAPIDAS_BU.includes(c.col.clave)) return celdaRapidaBU(c, f, v, ins);
        return `<td class="v-texto">${ins}${v ? `<span>${esc(v)}</span>` : (ins ? '' : '<span class="tenue">—</span>')}</td>`;
      };
      const totalCol = c => {
        if (!c.num) return '<td></td>';
        const n = hoja.filas.reduce((s, _, f) => s + numero(c.valor(f)), 0);
        return `<td class="num"><b>${formatoNum(n)}</b></td>`;
      };
      // BU: el rango no se muestra, pero cada grupo (Comandancia, Oficiales, Suboficiales, Tropa) tiene su tono y su separador
      let grupoPrevio = null;
      const separadorBU = f => {
        if (!esBU) return '';
        const g = grupoRangoBU(hoja.filas[f].grado);
        if (o || g === grupoPrevio) return '';
        grupoPrevio = g;
        const n = hoja.filas.filter((m, i) => visible(i) && grupoRangoBU(m.grado) === g).length;
        return `<tr class="bu-sep bu-g-${g}"><td colspan="${columnas.length}">${GRUPOS_RANGO_BU[g]} <span>${n}</span></td></tr>`;
      };
      const claseFila = f => {
        const m = hoja.filas[f];
        return [m.activo ? '' : 'inactivo', esBU ? 'bu-g-' + grupoRangoBU(m.grado) : '', esBU && accesoBU(f, 'expulsion') !== 'oculto' && valorCol(f, 'expulsion') === 'SI' ? 'bu-expulsar' : ''].filter(Boolean).join(' ');
      };
      const filasHTML = grupos.map(g => {
        const fs = g.filas.filter(visible);
        return (g.titulo ? `<tr class="fila-grupo"><td colspan="${columnas.length}">${esc(g.titulo)} <span>${fs.length}</span></td></tr>` : '')
          + (fs.length ? fs.map(f => `${separadorBU(f)}<tr class="${claseFila(f)}" data-mid="${hoja.filas[f].id}" data-rango="${esc(normRango(hoja.filas[f].grado))}" title="${esBU ? esc(hoja.filas[f].grado || '') : ''}">${columnas.map(c => celda(c, f)).join('')}</tr>`).join('')
            : `<tr><td colspan="${columnas.length}" class="vacio-chico">${q ? 'Nadie coincide con la búsqueda.' : 'Sin miembros'}</td></tr>`);
      }).join('');
      return `<div class="envoltorio-tabla"><table class="datos tabla-vista"><thead><tr>${columnas.map(c =>
          `<th class="${c.num ? 'num' : ''} ${o?.id === c.id ? 'ordenada' : ''}" data-orden="${c.id}" title="Ordenar por ${esc(c.titulo)}"
            ${c.id === 'nombre' ? 'data-ancho-min="140" data-sin-cortar' : c.col?.tipo === 'calculada' && !c.num ? 'data-sin-cortar' : c.col?.tipo === 'texto' ? 'data-ancho-min="160"' : ''}>${esc(c.titulo)}${o?.id === c.id ? (o.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>
        <tbody>${filasHTML}</tbody>
        <tfoot><tr>${columnas.map((c, i) => i === 0 ? '<td><b>Total</b></td>' : totalCol(c)).join('')}</tr></tfoot></table></div>`;
    }
    const pintarTabla = () => { $('#vista-tabla').innerHTML = tablaHTML(); };
    pintarTabla();
    const buscador = $('#vista-buscar');
    if (esBU && buscador.value !== (hoja.busqueda || '')) buscador.value = hoja.busqueda || '';
    buscador.oninput = ev => { hoja.busqueda = ev.target.value; pintarTabla(); };
    // Carga rápida de la BU (Comandancia): se muestra al instante y se guarda; si falla, vuelve atrás
    async function guardarRapido(f, ci, valor) {
      const col = cols[ci], m = hoja.filas[f];
      if (celdaDe(f, ci)?.bloqueado) return aviso('Esta celda está bloqueada.', 'error');
      if (accesoBU(f, col.clave) !== 'editar') return aviso('No podés cargar esta celda.', 'error');
      const k = clave(m.id, col.clave), previo = hoja.celdas.get(k);
      hoja.celdas.set(k, { ...(previo || {}), ...base(f, ci), valor: valor === '' ? null : valor });
      recalcular(f); pintarTabla();
      if (await guardar([{ ...base(f, ci) }])) aviso(`${m.nombre}: ${col.nombre} ${valor === '' ? 'vacío' : valor}.`);
      else { previo ? hoja.celdas.set(k, previo) : hoja.celdas.delete(k); recalcular(f); pintarTabla(); }
    }
    $('#vista-tabla').onchange = ev => {
      const s = ev.target.closest('select[data-qf]'); if (!s) return;
      guardarRapido(+s.dataset.qf, +s.dataset.qc, s.value);
    };
    $('#vista-tabla').onclick = ev => {
      const adv = ev.target.closest('[data-adv]');
      if (adv) {
        const f = +adv.dataset.qf, ci = +adv.dataset.qc, n = Math.max(0, numero(textoCelda(f, ci)) + +adv.dataset.adv);
        return guardarRapido(f, ci, n ? String(n) : '');
      }
      const th = ev.target.closest('th[data-orden]'); if (!th) return;
      const id = th.dataset.orden, col = columnas.find(c => c.id === id);
      // números: primero de mayor a menor; textos: A→Z. Tercer clic vuelve al orden original.
      const inicial = col.num ? -1 : 1;
      hoja.orden = hoja.orden?.id !== id ? { id, dir: inicial } : hoja.orden.dir === inicial ? { id, dir: -inicial } : null;
      pintarTabla();
    };
  }

  // BU: Comandancia no lleva Act. check, Inactividad, Advertencias ni Expulsión; las Advertencias y la Expulsión
  // de Subteniente para arriba solo las ven y las cargan los Comandantes
  function accesoBU(f, claveCol) {
    if (!CELDAS_RAPIDAS_BU.includes(claveCol) && claveCol !== 'advertencias') return editaRapido ? 'editar' : 'ver';
    const g = grupoRangoBU(hoja.filas[f].grado);
    if (g === 'cmd') return 'oculto';
    if (['advertencias', 'expulsion'].includes(claveCol) && g === 'ofi' && !(miRango() >= 6 || esAdmin())) return 'oculto';
    return editaRapido ? 'editar' : 'ver';
  }
  const valorCol = (f, claveCol) => { const ci = cols.findIndex(c => c.clave === claveCol); return ci < 0 ? '' : String(textoCelda(f, ci) || '').toUpperCase(); };
  function celdaRapidaBU(c, f, v, ins) {
    const val = String(v || '').toUpperCase(), bloq = celdaDe(f, c.ci)?.bloqueado;
    const clase = val === 'SI' ? (c.col.clave === 'act_check' ? 'si' : 'alerta') : val === 'NO' ? (c.col.clave === 'act_check' ? 'no' : 'neutro') : '';
    if (accesoBU(f, c.col.clave) !== 'editar' || bloq) return `<td class="v-texto bu-celda">${ins}${val ? `<span class="bu-pill ${clase}">${esc(val === 'SI' ? 'Sí' : val === 'NO' ? 'No' : v)}</span>` : (ins ? '' : '<span class="tenue">—</span>')}${bloq && editaRapido ? ' <span title="Celda bloqueada">🔒</span>' : ''}</td>`;
    const ops = ['', 'SI', 'NO', ...(val && !['SI', 'NO'].includes(val) ? [v] : [])];
    return `<td class="v-texto bu-celda">${ins}<select class="bu-sel ${clase}" data-qf="${f}" data-qc="${c.ci}" aria-label="${esc(c.col.nombre)} de ${esc(hoja.filas[f].nombre)}">
      ${ops.map(o => `<option value="${esc(o)}" ${String(o).toUpperCase() === val ? 'selected' : ''}>${o === '' ? '—' : o === 'SI' ? 'Sí' : o === 'NO' ? 'No' : esc(o)}</option>`).join('')}</select></td>`;
  }
  function celdaAdvertenciasBU(c, f, v) {
    const n = numero(v), bloq = celdaDe(f, c.ci)?.bloqueado;
    const num = `<b class="bu-adv-n ${n ? 'con' : ''}">${n ? '⚠ ' + formatoNum(n) : '0'}</b>`;
    if (accesoBU(f, c.col.clave) !== 'editar' || bloq) return `<td class="num">${n ? num : '<span class="tenue">–</span>'}</td>`;
    return `<td class="num"><span class="bu-stepper"><button type="button" data-adv="-1" data-qf="${f}" data-qc="${c.ci}" ${n ? '' : 'disabled'} title="Quitar una advertencia">−</button>${num}<button type="button" data-adv="1" data-qf="${f}" data-qc="${c.ci}" title="Sumar una advertencia">+</button></span></td>`;
  }
  // Miembros actuales de la categoría (hoy, sin importar el mes que se mire): por rango o, en Élites, por rama
  const NOMBRES_CAT_ACTUALES = { comandantes: 'Comandantes', oficiales: 'Oficiales', suboficiales: 'Suboficiales', cabos: 'Cabos', soldados: 'Soldados' };
  function pintarActuales() {
    const el = $('#cat-actuales', cont); if (!el) return;
    const actuales = (hoja.personas || []).filter(m => m.activo && config.incluye.includes(m.categoria) && (!config.filtro || config.filtro(m)));
    const partes = config.secciones
      ? config.secciones.lista.map(s => [actuales.filter(m => s.valores.includes(m[config.secciones.campo])).length, s.titulo.replace(/ Élites$/, '')])
      : config.incluye.map(k => [actuales.filter(m => m.categoria === k).length, NOMBRES_CAT_ACTUALES[k] || k]);
    el.innerHTML = '👥 ' + partes.map(([n, t]) => `<b>${n}</b> ${esc(n === 1 ? (t === 'Comandantes' ? 'Comandante' : t.replace(/(es|s)$/, '')) : t)}`).join('<i>·</i>');
  }
  // Miembros actuales de la BU (siempre los del mes en curso)
  async function actualizarActualesBU() {
    const el = $('#bu-actuales b', cont); if (!el) return;
    const hoy = new Date(), k = hoja.clave;
    if (k && k.anio === hoy.getFullYear() && k.mes === hoy.getMonth() + 1) { el.textContent = hoja.filas.length; return; }
    try { el.textContent = (await miembrosActualesBU()).length; } catch { el.textContent = '—'; }
  }

  function tdDe(f, c) { return $(`td[data-f="${f}"][data-c="${c}"]`, $('#hoja-cont')); }

  function pintarCelda(f, c) {
    const td = tdDe(f, c); if (!td) return;
    const col = cols[c];
    if (col.tipo === 'calculada') {
      const v = hoja.calc[f]?.[col.clave];
      td.className = 'celda calc ' + (col.numerica ? 'num' : 'texto-corto');
      td.textContent = col.numerica ? formatoNum(numero(v)) : (v ?? '');
      td.title = 'Se calcula solo';
      return;
    }
    const r = celdaDe(f, c);
    td.className = 'celda ' + (col.tipo === 'numero' ? 'num' : 'texto') + (r?.bloqueado ? ' bloqueada' : '') + (editable ? '' : ' solo-lectura');
    td.textContent = r?.valor ?? '';
    td.title = r?.bloqueado ? 'Celda bloqueada' : (col.tipo === 'texto' && r?.valor ? r.valor : '');
    if (c === colInact) {
      const m = hoja.filas[f], ins = insigniaInactividad(hoja.inact?.get(m.id), m.nombre);
      if (ins) { td.insertAdjacentHTML('afterbegin', ins); td.classList.add('con-inact'); }
    }
  }

  function pintarFila(f) { recalcular(f); cols.forEach((c, ci) => { if (c.tipo === 'calculada') pintarCelda(f, ci); }); }

  function pintarTotales() {
    if (config.secciones) {
      const { campo, lista } = config.secciones;
      cols.forEach((c, ci) => lista.forEach((s, si) => {
        const td = $(`[data-tcol="${ci}"][data-sec="${si}"]`); if (!td) return;
        td.textContent = c.tipo === 'numero'
          ? formatoNum(hoja.filas.reduce((t, m, f) => t + (s.valores.includes(m[campo]) ? numero(celdaDe(f, ci)?.valor) : 0), 0)) : '';
      }));
      return;
    }
    cols.forEach((c, ci) => {
      const td = $(`[data-tcol="${ci}"]`); if (!td) return;
      if (c.tipo === 'numero') td.textContent = formatoNum(hoja.filas.reduce((s, _, f) => s + numero(celdaDe(f, ci)?.valor), 0));
      else if (c.numerica) td.textContent = formatoNum(hoja.filas.reduce((s, _, f) => s + numero(hoja.calc[f]?.[c.clave]), 0));
      else if (c.tipo === 'calculada') {
        const cuenta = {};
        hoja.filas.forEach((_, f) => { const v = hoja.calc[f]?.[c.clave]; if (v) cuenta[v] = (cuenta[v] || 0) + 1; });
        td.textContent = Object.entries(cuenta).map(([k, n]) => `${k.split(' ')[0]} ${n}`).join('  ');
        td.className = 'texto-corto';
      } else td.textContent = '';
    });
  }

  function marcarSeleccion() {
    $$('td.celda.sel', $('#hoja-cont')).forEach(td => td.classList.remove('sel'));
    const td = tdDe(hoja.sel.f, hoja.sel.c);
    if (td) { td.classList.add('sel'); mostrarCelda(td); }
    actualizarFormula();
  }

  // Desplaza la hoja para que la celda quede visible sin quedar tapada por las columnas/filas fijas
  function mostrarCelda(td) {
    if (config.secciones) return td.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const hc = $('#hoja-cont'), tabla = $('table', hc);
    const colNombre = $('thead .col-nombre', tabla), anchoFijo = colNombre.offsetLeft + colNombre.offsetWidth;
    const altoCab = $('thead', tabla).offsetHeight, altoPie = $('tfoot', tabla).offsetHeight;
    const izq = td.offsetLeft, der = izq + td.offsetWidth, arr = td.offsetTop, aba = arr + td.offsetHeight;
    if (hoja.sel.c === 0) hc.scrollLeft = 0;
    else if (izq - anchoFijo < hc.scrollLeft) hc.scrollLeft = izq - anchoFijo;
    else if (der > hc.scrollLeft + hc.clientWidth) hc.scrollLeft = der - hc.clientWidth;
    if (arr - altoCab < hc.scrollTop) hc.scrollTop = arr - altoCab;
    else if (aba + altoPie > hc.scrollTop + hc.clientHeight) hc.scrollTop = aba + altoPie - hc.clientHeight;
  }

  function actualizarFormula() {
    const btn = $('#btn-bloq-celda');
    if (!hoja.filas.length) { $('#f-ref').textContent = '—'; $('#f-val').textContent = ''; btn.disabled = true; return; }
    const m = hoja.filas[hoja.sel.f], col = cols[hoja.sel.c], r = celdaDe(hoja.sel.f, hoja.sel.c);
    $('#f-ref').textContent = `${m.grado} ${m.nombre} · ${col.nombre} · ${nombreHoja()}`;
    $('#f-val').textContent = col.tipo === 'calculada' ? `= ${textoCelda(hoja.sel.f, hoja.sel.c)}  (calculado)` : (r?.bloqueado ? '🔒 ' : '') + (r?.valor ?? '');
    btn.disabled = col.tipo === 'calculada';
    btn.textContent = r?.bloqueado ? '🔓 Desbloquear celda' : '🔒 Bloquear celda';
  }

  function estadoGuardado(t) { $('#f-estado').textContent = t; }

  async function guardar(lista) {
    estadoGuardado('Guardando…');
    try {
      const res = await api.guardarCeldas(lista);
      for (const r of res) hoja.celdas.set(clave(r.miembro_id, r.columna), r);
      estadoGuardado('Guardado ✓');
      return true;
    } catch (e) { estadoGuardado('Error'); fallo(e); return false; }
  }

  function base(f, c) {
    const r = celdaDe(f, c);
    return { categoria: cat, ...hoja.clave, miembro_id: hoja.filas[f].id,
      columna: cols[c].clave, valor: r?.valor ?? null, bloqueado: !!r?.bloqueado };
  }

  function empezarEdicion(f, c, textoInicial) {
    if (!editable) return aviso('Tu cuenta es de solo lectura.');
    const col = cols[c];
    if (col.tipo === 'calculada') return aviso(`"${col.nombre}" se calcula solo.`);
    const r = celdaDe(f, c);
    if (r?.bloqueado) return aviso('Esta celda está bloqueada. Desbloqueala para modificarla.');
    const td = tdDe(f, c); if (!td) return;
    hoja.editando = { f, c };
    td.classList.add('editando');
    td.innerHTML = `<input type="text" inputmode="${col.tipo === 'numero' ? 'decimal' : 'text'}" ${col.opciones ? `list="op-${col.clave}"` : ''}>`;
    const inp = $('input', td);
    inp.value = textoInicial ?? (r?.valor ?? '');
    inp.focus();
    if (textoInicial == null) inp.select();
    let terminado = false;
    const terminar = (guardarCambios, mover) => {
      if (terminado) return; terminado = true;
      hoja.editando = null;
      const nuevo = inp.value.trim();
      const anterior = r?.valor ?? '';
      if (guardarCambios && nuevo !== anterior) {
        if (col.tipo === 'numero' && nuevo !== '' && isNaN(Number(nuevo.replace(',', '.')))) {
          aviso(`"${col.nombre}" solo acepta números.`, 'error');
        } else {
          // Se muestra al instante y se guarda en segundo plano; si falla, se revierte
          const valor = nuevo === '' ? null : (col.tipo === 'numero' ? nuevo.replace(',', '.') : nuevo);
          const k = clave(hoja.filas[f].id, col.clave), previo = hoja.celdas.get(k);
          const claveGuardada = JSON.stringify(hoja.clave);
          hoja.celdas.set(k, { ...(previo || {}), ...base(f, c), valor });
          guardar([{ ...base(f, c) }]).then(ok => {
            if (ok || claveGuardada !== JSON.stringify(hoja.clave)) return;
            previo ? hoja.celdas.set(k, previo) : hoja.celdas.delete(k);
            pintarCelda(f, c); pintarFila(f); pintarTotales(); actualizarFormula();
          });
        }
      }
      pintarCelda(f, c); pintarFila(f); pintarTotales();
      if (mover) moverSel(mover[0], mover[1]); else marcarSeleccion();
      $('#hoja-cont').focus({ preventScroll: true });
    };
    inp.onkeydown = ev => {
      if (ev.key === 'Enter') { ev.preventDefault(); terminar(true, [1, 0]); }
      else if (ev.key === 'Tab') { ev.preventDefault(); terminar(true, [0, ev.shiftKey ? -1 : 1]); }
      else if (ev.key === 'Escape') { ev.preventDefault(); terminar(false); }
      ev.stopPropagation();
    };
    inp.onblur = () => terminar(true);
  }

  function moverSel(df, dc) {
    hoja.sel.f = Math.max(0, Math.min(hoja.filas.length - 1, hoja.sel.f + df));
    hoja.sel.c = Math.max(0, Math.min(cols.length - 1, hoja.sel.c + dc));
    marcarSeleccion();
  }

  async function alternarBloqueoCelda() {
    if (!editable || !hoja.filas.length || cols[hoja.sel.c].tipo === 'calculada') return;
    const { f, c } = hoja.sel, r = celdaDe(f, c);
    if (await guardar([{ ...base(f, c), bloqueado: !r?.bloqueado }])) { pintarCelda(f, c); actualizarFormula(); }
  }

  async function bloquearHoja(bloq) {
    if (!hoja.filas.length) return;
    const ok = await confirmar(bloq ? `Bloquear ${textoMes}` : `Desbloquear ${textoMes}`,
      bloq ? `Se van a bloquear todas las celdas de ${nombreHoja()} en ${config.titulo}. Nadie podrá modificarlas hasta desbloquearlas.`
           : `Se van a desbloquear todas las celdas de ${nombreHoja()} en ${config.titulo}.`,
      bloq ? 'Bloquear' : 'Desbloquear');
    if (!ok) return;
    const lista = [];
    hoja.filas.forEach((_, f) => cols.forEach((col, c) => {
      if (col.tipo === 'calculada') return;
      const r = celdaDe(f, c);
      if (bloq || r?.bloqueado) lista.push({ ...base(f, c), bloqueado: bloq });
    }));
    if (lista.length && await guardar(lista)) { pintar(); aviso(bloq ? 'Bloqueado.' : 'Desbloqueado.'); }
  }

  function exportarCSV() {
    const filas = [['Miembro', 'Rango', ...fijas.map(x => x.nombre), ...cols.map(c => c.nombre)]];
    hoja.filas.forEach((m, f) => filas.push([m.nombre, m.grado, ...fijas.map(x => valorFijo(m, x)), ...cols.map((c, ci) => textoCelda(f, ci))]));
    const sufijo = config.periodo ? hoja.clave.periodo : `${estado.anio}_${pad(estado.mes)}_${MESES[estado.mes - 1]}`;
    descargar(`${cat}_${sufijo}.csv`, filas.map(f => f.map(celdaCSV).join(';')).join('\r\n'));
  }

  /* eventos */
  if (config.periodo) {
    $$('[data-per]', cont).forEach(b => b.onclick = () => {
      const d = new Date(estado.periodos[cat]); d.setDate(d.getDate() + (+b.dataset.per) * config.periodo.dias);
      estado.periodos[cat] = d; cargar().catch(fallo);
    });
    $('#btn-per-hoy').onclick = () => { estado.periodos[cat] = periodoDe(config, new Date()); cargar().catch(fallo); };
  } else {
    $$('[data-anio]', cont).forEach(b => b.onclick = () => { estado.anio += +b.dataset.anio; cargar().catch(fallo); });
    $('#meses').onclick = ev => { const b = ev.target.closest('.mes'); if (b) { estado.mes = +b.dataset.mes; cargar().catch(fallo); } };
  }
  $('#btn-bloq-celda').onclick = alternarBloqueoCelda;
  $('#btn-bloq-mes').onclick = () => bloquearHoja(true);
  $('#btn-desbloq-mes').onclick = () => bloquearHoja(false);
  $('#btn-csv').onclick = exportarCSV;

  const hc = $('#hoja-cont');
  hc.onclick = ev => {
    if (hoja.modo === 'ver') return;
    const td = ev.target.closest('td[data-f]'); if (!td || hoja.editando) return;
    hoja.sel = { f: +td.dataset.f, c: +td.dataset.c }; marcarSeleccion(); hc.focus({ preventScroll: true });
  };
  hc.ondblclick = ev => { if (hoja.modo === 'ver') return; const td = ev.target.closest('td[data-f]'); if (td) empezarEdicion(+td.dataset.f, +td.dataset.c); };
  hc.onkeydown = async ev => {
    if (hoja.modo === 'ver' || hoja.editando || !hoja.filas.length || ev.target.closest('input')) return;
    const { f, c } = hoja.sel;
    const mov = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[ev.key];
    if (mov) { ev.preventDefault(); moverSel(...mov); }
    else if (ev.key === 'Tab') { ev.preventDefault(); moverSel(0, ev.shiftKey ? -1 : 1); }
    else if (ev.key === 'Enter' || ev.key === 'F2') { ev.preventDefault(); empezarEdicion(f, c); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'b') { ev.preventDefault(); alternarBloqueoCelda(); }
    else if ((ev.key === 'Delete' || ev.key === 'Backspace') && editable) {
      ev.preventDefault();
      if (cols[c].tipo === 'calculada') return;
      const r = celdaDe(f, c);
      if (r?.bloqueado) return aviso('Esta celda está bloqueada.');
      if (r?.valor != null && await guardar([{ ...base(f, c), valor: null }])) { pintarCelda(f, c); pintarFila(f); pintarTotales(); actualizarFormula(); }
    }
    else if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); empezarEdicion(f, c, ev.key); }
  };

  // Cambios de otras personas en tiempo real
  let espera;
  alSalir(cont, api.suscribir('inactividades', () => {
    clearTimeout(espera);
    espera = setTimeout(() => { if (!hoja.editando) cargar().catch(fallo); }, 400);
  }));
  alSalir(cont, api.suscribir('registros', p => {
    const n = p?.new || p?.old, k = hoja.clave;
    if (esBU && (!n || n.categoria === 'bu')) { promesaBU = null; cacheActualesBU = null; actualizarActualesBU(); }
    if (n && n.categoria && k && (n.categoria !== cat || n.anio !== k.anio || n.mes !== k.mes || (n.periodo || '') !== k.periodo)) return;
    clearTimeout(espera);
    espera = setTimeout(() => { if (!hoja.editando) cargar().catch(fallo); }, 400);
  }));

  await cargar();
  hc.focus({ preventScroll: true });
}
