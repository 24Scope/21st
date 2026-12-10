/* Panel de control 21st — Registrar actividad (formulario, informes, revisión de lo cargado) */

/* ============================================================ REGISTRAR ACTIVIDAD */
const CATS_FORMULARIO = ['comandantes', 'oficiales', 'suboficiales'];
// Trys: se registran solo a nombre de quien la hizo
const TIPOS_SIN_ACOMP = ['try_21', 'try_esp'];
// Trys en las que se anota quiénes ingresaron y quiénes no (con informe generado por la web)
const TRYS_CON_RESULTADO = ['try_21', 'try_esp', 'try_bu'];
// Dónde existe la opción "Con HCEU" y dónde viene marcada por defecto
const TIPOS_CON_HCEU = ['ent_21', 'ent_esp', 'ent_bu', 'rol_pj', 'try_bu'];
const TIPOS_HCEU_DEFECTO = ['ent_21', 'ent_esp', 'ent_bu', 'rol_pj'];
// Staff guardado en la actividad: "HCEU y Flex"
const staffDe = r => [r?.hceu ? 'HCEU' : '', r?.staff || ''].filter(Boolean).join(' y ');
const textoResultado = lista => (lista || []).map(x => `${x.grado || x.numero || ''} ${x.nombre}${x.discord ? ` (DS: ${x.discord})` : ''}`.trim()).join(', ');
const SIGLA_ESP = { ASE: 'AS', APE: 'AP', RNE: 'RN' };
const ESPECIALIZACIONES_TRY = { ASE: 'Asalto', APE: 'Apoyo', RNE: 'Reconocimiento' };
const ESP_DE_ELITE = { ASE: 'ASE', APE: 'APE', RNE: 'RNE', ARC: 'RNE' };
// En qué registros cuenta cada miembro (igual que en la función registrar_actividad de la base)
function registroAplica(registro, m) {
  if (registro === 'oficiales') return ['comandantes', 'oficiales'].includes(m.categoria);
  if (registro === 'suboficiales') return m.categoria === 'suboficiales';
  if (registro === 'elites') return !!m.elite;
  if (registro === 'bu') return true;
  return false;
}
const nombreColumna = (registro, clave) => CATEGORIAS[registro]?.columnas.find(c => c.clave === clave)?.nombre || clave;

async function vistaActividad(cont) {
  const miId = estado.perfil.miembro_id;
  let [tipos, miembros, mias, idsBUAct] = await Promise.all([api.listarTiposActividad(), api.listarMiembros(),
    miId ? api.listarActividadesMiembro(miId) : Promise.resolve([]), idsBUActual()]);
  // Solo los tipos que su rango puede registrar
  const tiposUsables = tipos.filter(t => t.activo !== false && puedeTipoActividad(t.id, !!miId && idsBUAct.has(miId)));
  const porId = new Map(miembros.map(m => [m.id, m]));
  const yo = porId.get(estado.perfil.miembro_id);
  // Se puede marcar a miembros activos de Sargento en adelante y a élites de cualquier rango (igual que en la base)
  const candidatos = ordenarMiembros(miembros.filter(m => m.activo && (CATS_FORMULARIO.includes(m.categoria) || !!ELITES[m.elite]) && m.id !== yo?.id));
  const hoyISO = fechaISO(new Date());
  const tipoDe = id => tipos.find(t => t.id === id);
  const etiquetaMiembro = id => { const m = porId.get(id); return m ? `${m.grado} ${m.nombre}` : `#${id}`; };

  cont.innerHTML = `
    <div class="formu-pagina">
      <div class="formu-cols ${yo ? '' : 'sola'}">
        <section class="tarjeta formu-tarjeta" id="panel-form"></section>
        ${yo ? `<aside class="tarjeta formu-lado"><div class="formu-lado-cab"><h3>Tus últimas actividades</h3><a class="btn-link" href="#/perfil">Ver en mi perfil</a></div>
          <div id="mis-act"></div></aside>` : ''}
      </div>
    </div>`;

  /* ---------- formulario */
  function pintarFormulario() {
    const panel = $('#panel-form');
    if (!yo) {
      panel.innerHTML = `<h3>Registrar actividad</h3>
        <p style="color:var(--texto-2);line-height:1.5;margin:0">Tu cuenta todavía no está vinculada a un miembro de la legión, así que no podés cargar actividades.
        Pedile a un administrador que la vincule desde <strong>Usuarios y rangos</strong>.</p>`;
      return;
    }
    panel.innerHTML = `<header class="nom-cabecera"><span class="nom-icono">${iconoMenu('actividad')}</span>
        <div><h2>Registrar actividad</h2><p>Cargás como <strong>${esc(yo.grado)} ${esc(yo.nombre)}</strong></p></div></header>
      <form id="form-act">
        <div class="campo"><span>¿Qué actividad hiciste?</span>
          <div class="tipos-act" id="tipos-act" role="radiogroup" aria-label="Tipo de actividad">${tiposUsables.map(t =>
            `<button type="button" role="radio" aria-checked="false" data-tipo="${esc(t.id)}" style="--c:${COLOR_TIPO_ACT[t.id] || 'var(--acento)'}"><i></i>${esc(t.nombre)}</button>`).join('')}</div>
          <select name="tipo" hidden><option value=""></option>${tiposUsables.map(t => `<option value="${esc(t.id)}">${esc(t.nombre)}</option>`).join('')}</select></div>
        <div class="campo"><span>Fecha</span>
          <div class="fecha-act">
            <input name="fecha" type="date" required max="${fechaISO(new Date())}" value="${fechaISO(new Date())}" aria-label="Fecha">
            <div class="fecha-rapida" id="fecha-rapida">${[['Hoy', 0], ['Ayer', -1], ['Anteayer', -2]].map(([t, d]) =>
              `<button type="button" class="btn chico" data-dias="${d}">${t}</button>`).join('')}</div>
          </div></div>
        <div class="fila-campos" id="fila-try" hidden>
          <label class="campo" id="campo-esp"><span>Especialización <small class="tenue" id="ayuda-esp"></small></span>
            <select name="especializacion"><option value="">— Elegir —</option>${Object.entries(ESPECIALIZACIONES_TRY).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label>
        </div>
        <div class="campo" id="campo-staff" hidden><span>Staff <small class="tenue" id="ayuda-staff">(obligatorio, salvo que marques HCEU)</small></span>
          <div class="staff-fila"><input name="staff" class="entrada" maxlength="120" placeholder="Nombre del staff" autocomplete="off" aria-label="Staff">
            <label class="interruptor chico staff-hceu" id="lbl-hceu"><input type="checkbox" name="hceu"> Con HCEU</label></div></div>
        <div id="campos-informe" hidden>
          <div class="fila-campos">
            <label class="campo"><span>Lugar</span><input name="lugar" maxlength="80" placeholder="Ej: Umbara" autocomplete="off"></label>
            <label class="campo"><span>Duración (minutos)</span><input name="duracion" type="number" min="1" max="720" step="1" placeholder="Ej: 70"></label>
          </div>
          <label class="campo"><span>¿En qué consistió?</span><textarea name="consistio" maxlength="2000" rows="3" placeholder="Ej: Avanzada y abordaje con objetivos secundarios"></textarea></label>
          <label class="campo" id="campo-vip"><span>Ayudante (VIP) <small class="tenue">(opcional, si hubo)</small></span><input name="vip" maxlength="120" autocomplete="off"></label>
        </div>
        <div class="campo" id="campo-acomp"><span><span id="titulo-acomp">¿Con quién la hiciste?</span> <small class="tenue" id="limite-acomp">(opcional)</small></span>
          <div class="selector-acomp" id="selector-acomp">
            <div class="chips-acomp" id="chips-acomp"></div>
            <input id="buscar-acomp" placeholder="Escribí un nombre, rango o Discord…" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="resultados-acomp">
          </div>
          <div class="resultados-acomp" id="resultados-acomp" role="listbox" hidden></div>
        </div>
        <div class="campo" id="campo-ayud" hidden><span>Ayudantes de la try <small class="tenue">(oficiales y suboficiales que ayudaron a organizarla · opcional)</small></span>
          <div class="selector-acomp" id="selector-ayud">
            <div class="chips-acomp" id="chips-ayud"></div>
            <input id="buscar-ayud" list="lista-ayud" placeholder="Escribí un nombre y elegilo de la lista…" autocomplete="off">
          </div>
          <datalist id="lista-ayud"></datalist>
        </div>
        <div class="try-res" id="campo-try" hidden><div class="try-cols" id="try-cols"></div><p class="try-nota" id="nota-try"></p></div>
        <div class="campo"><span id="titulo-link">Link del informe en Discord</span>
          <div class="links-informe" id="links-informe"></div>
          <p class="try-nota" id="nota-informe"></p>
          <textarea id="texto-informe" class="entrada mono" readonly hidden rows="9" aria-label="Informe"></textarea></div>
        <div class="vista-previa" id="vista-previa"></div>
        <div class="aviso-act" id="aviso-act"></div>
        <button class="btn primario btn-ancho" id="btn-enviar-act">Enviar actividad</button>
      </form>`;

    const f = $('#form-act');
    // Fecha: clic en cualquier parte del campo abre el calendario, y botones rápidos para hoy, ayer y anteayer
    const marcarFechaRapida = () => $$('#fecha-rapida [data-dias]').forEach(b => {
      const d = new Date(); d.setDate(d.getDate() + +b.dataset.dias); b.classList.toggle('activo', fechaISO(d) === f.fecha.value); });
    f.fecha.addEventListener('click', () => { try { f.fecha.showPicker(); } catch {} });
    f.fecha.addEventListener('change', marcarFechaRapida);
    $('#fecha-rapida').onclick = ev => {
      const b = ev.target.closest('[data-dias]'); if (!b) return;
      const d = new Date(); d.setDate(d.getDate() + +b.dataset.dias);
      f.fecha.value = fechaISO(d); marcarFechaRapida(); actualizar();
    };
    marcarFechaRapida();
    $('#tipos-act').onclick = ev => {
      const b = ev.target.closest('[data-tipo]'); if (!b || f.tipo.value === b.dataset.tipo) return;
      f.tipo.value = b.dataset.tipo;
      $$('[data-tipo]', f).forEach(x => { x.classList.toggle('activo', x === b); x.setAttribute('aria-checked', x === b); });
      f.tipo.onchange();
    };
    const seleccion = [];               // ids de los acompañantes, en el orden en que se eligieron
    const ayudantes = [];               // Try BU: oficiales y suboficiales que ayudaron
    const esTryBU = () => f.tipo.value === 'try_bu';
    const conResultado = () => TRYS_CON_RESULTADO.includes(f.tipo.value);
    /* Resultado de la try: quiénes ingresaron y quiénes no. Try 21st y especialización: cada persona es una try, con su informe y su link */
    const esTryEsp = () => f.tipo.value === 'try_esp';
    const individual = () => esTry();
    const CAMPO_TRY = {
      grado: `<select class="entrada" data-c="grado" aria-label="Rango"><option value="">Rango</option>${RANGOS_LEGION.map(g => `<option>${esc(g)}</option>`).join('')}</select>`,
      nombre: '<input class="entrada" data-c="nombre" maxlength="60" placeholder="Nombre" autocomplete="off" aria-label="Nombre">',
      discord: '<input class="entrada" data-c="discord" maxlength="60" placeholder="Discord (opcional)" autocomplete="off" aria-label="Discord">',
      discordObl: '<input class="entrada" data-c="discord" maxlength="60" placeholder="Discord" autocomplete="off" aria-label="Discord">',
      sdo: '<span class="try-fijo" title="En la Try 21st el rango es siempre Soldado">SDO</span>',
    };
    // Try 21st: el rango es siempre SDO y el Discord es obligatorio. Especialización: nombre y Discord opcional. BU: rango y nombre
    // Especialización: quien ingresó lleva Discord obligatorio. BU: quienes no ingresaron van sin rango
    const HTML_TRY = { t21: ['sdo', 'nombre', 'discordObl'], esp: ['nombre', 'discord'], bu: ['grado', 'nombre'] };
    const htmlTry = (modo, k) => modo === 'bu' && k === 'no_pasaron' ? ['nombre'] : modo === 'esp' && k === 'pasaron' ? ['nombre', 'discordObl'] : HTML_TRY[modo];
    let modoTry = '', resTry = {}, proximoUid = 1;
    const uidFila = {};                 // la persona que se está escribiendo ya tiene su identidad: al tocar + conserva su informe y su link
    const camposTry = k => modoTry === 'bu' ? (k === 'no_pasaron' ? ['nombre'] : ['grado', 'nombre']) : ['nombre', 'discord'];
    const filaTry = k => $(`[data-lista="${k}"] .try-fila`, f);
    const leerFila = k => { const o = { uid: uidFila[k] }; camposTry(k).forEach(c => { o[c] = $(`[data-c="${c}"]`, filaTry(k)).value.replace(/`/g, '').replace(/\s+/g, ' ').trim(); });
      if (modoTry === 't21') o.grado = 'SDO'; return o; };
    // Lo agregado más lo que quedó escrito sin tocar el +
    const listaTry = k => { if (!resTry[k]) return []; const o = leerFila(k); return camposTry(k).some(c => o[c]) ? [...resTry[k], o] : [...resTry[k]]; };
    const todosTry = () => [...listaTry('pasaron').map(x => ({ ...x, lista: 'pasaron' })), ...listaTry('no_pasaron').map(x => ({ ...x, lista: 'no_pasaron' }))];
    const limpio = x => ({ ...(x.grado ? { grado: x.grado } : {}), nombre: x.nombre, ...(x.discord ? { discord: x.discord } : {}) });
    function pintarTry() {
      const modo = f.tipo.value === 'try_21' ? 't21' : esTryEsp() ? 'esp' : esTryBU() ? 'bu' : '';
      $('#campo-try').hidden = !modo;
      if (modo === modoTry) return;
      modoTry = modo; resTry = {};
      $('#try-cols').innerHTML = !modo ? '' : [['pasaron', 'Ingresaron'], ['no_pasaron', 'No ingresaron']].map(([k, t]) => { resTry[k] = []; uidFila[k] = 'p' + proximoUid++;
        return `<div class="try-lista ${k}" data-lista="${k}"><div class="try-cab"><i></i>${t}</div><div class="try-chips" hidden></div>
          <div class="try-fila ${modo}${htmlTry(modo, k).length === 1 ? ' solo' : ''}">${htmlTry(modo, k).map(x => CAMPO_TRY[x]).join('')}<button type="button" class="btn chico" data-mas aria-label="Agregar" title="Agregar">+</button></div></div>`; }).join('');
    }
    function pintarChipsTry(k) {
      const c = $(`[data-lista="${k}"] .try-chips`, f);
      c.hidden = !resTry[k].length;
      c.innerHTML = resTry[k].map((x, i) => `<span class="chip-acomp">${x.grado ? `<strong>${esc(x.grado)}</strong> ` : ''}${esc(x.nombre)}${x.discord ? ` <small>${esc(x.discord)}</small>` : ''}<button type="button" data-quitar-try="${i}" aria-label="Quitar a ${esc(x.nombre)}">×</button></span>`).join('');
    }
    function agregarTry(k) {
      const o = leerFila(k), error = errorPersona({ ...o, lista: k }) || (repetido(todosTry()) ? `${o.nombre} ya está en la lista.` : '');
      if (error) return aviso(error, 'error');
      resTry[k].push(o); uidFila[k] = 'p' + proximoUid++;
      $$('[data-c]', filaTry(k)).forEach(x => { x.value = ''; });
      pintarChipsTry(k); $('[data-c]', filaTry(k)).focus(); pintarInforme();
    }
    $('#campo-try').onclick = ev => {
      const k = ev.target.closest('[data-lista]')?.dataset.lista, q = ev.target.closest('[data-quitar-try]');
      if (ev.target.closest('[data-mas]')) agregarTry(k);
      else if (q) { resTry[k].splice(+q.dataset.quitarTry, 1); pintarChipsTry(k); pintarInforme(); }
    };
    $('#campo-try').onkeydown = ev => {
      const c = ev.target.closest('[data-c]'); if (ev.key !== 'Enter' || !c) return;
      ev.preventDefault(); agregarTry(c.closest('[data-lista]').dataset.lista);
    };
    function errorPersona(o) {
      if (!planoNombre(o.nombre)) return 'Falta un nombre en el resultado de la try.';
      if (modoTry === 'bu' && o.lista === 'pasaron' && !o.grado) return `Falta el rango de ${o.nombre} en el resultado de la try.`;
      return (modoTry === 't21' || (modoTry === 'esp' && o.lista === 'pasaron')) && !o.discord ? `Falta el Discord de ${o.nombre}.` : '';
    }
    const repetido = todos => todos.find((x, i) => planoNombre(x.nombre) && todos.findIndex(y => planoNombre(y.nombre) === planoNombre(x.nombre)) !== i);
    // Qué está mal en el resultado ('' si está bien). En la Try BU puede no haber nadie en ninguna de las dos listas
    function errorTry() {
      const todos = todosTry();
      if (!todos.length) return individual() ? `Poné quién ingresó o quién no (${modoTry === 't21' ? 'nombre y Discord' : 'nombre'}).` : '';
      const mal = todos.map(errorPersona).find(Boolean), rep = repetido(todos);
      return mal || (rep ? `${rep.nombre} está repetido en el resultado de la try.` : '');
    }

    /* Informes de las trys: la web los arma y los copia; recién ahí se habilita el link de cada uno */
    // Canal de Discord donde va cada informe
    const CANAL_TRYS = 'https://discord.com/channels/656914030073610282/657356592894705695';
    const CANAL_ENTRENAMIENTOS = 'https://discord.com/channels/656914030073610282/742479225289834626';
    const CANAL_ROL_PJ = 'https://discord.com/channels/656914030073610282/1055647922219401256';
    const canalInformes = () => f.tipo.value === 'rol_pj' ? CANAL_ROL_PJ : esEntren() ? CANAL_ENTRENAMIENTOS : CANAL_TRYS;
    const estadoInf = new Map();        // uid → { informe: el último que se copió, link }
    const inf = uid => { if (!estadoInf.has(uid)) estadoInf.set(uid, { informe: '', link: '', obs: '' }); return estadoInf.get(uid); };
    const itemsInforme = () => { const p = individual() ? todosTry() : []; return p.length ? p : [{ uid: 'u' }]; };
    // Todo menos el minirol lleva informe generado por la web
    const conInforme = () => !!f.tipo.value && f.tipo.value !== 'minirol' && !soloLinkHCEU();
    // Con HCEU, entrenamientos y rol de PJ no llevan informe de la web: solo el link de Discord
    const soloLinkHCEU = () => f.hceu.checked && TIPOS_HCEU_DEFECTO.includes(f.tipo.value);
    const esEntren = () => ['ent_21', 'ent_bu', 'ent_esp'].includes(f.tipo.value);
    const limpiaTxt = v => String(v || '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
    const faltaStaff = () => !limpiaTxt(f.staff.value) && !f.hceu.checked ? (TIPOS_CON_HCEU.includes(f.tipo.value) ? 'Poné el staff (o marcá HCEU).' : 'Poné el staff.') : '';
    function faltaDatos() {
      if (conResultado() || f.tipo.value === 'minirol') return '';
      const dur = +f.duracion.value;
      return !limpiaTxt(f.lugar.value) ? 'Poné el lugar.' : !(Number.isInteger(dur) && dur >= 1 && dur <= 720) ? 'Poné cuánto duró (en minutos).'
        : !limpiaTxt(f.consistio.value) ? 'Poné en qué consistió.' : '';
    }
    const faltaInforme = () => (esTryEsp() || eligeRamaCap()) && !f.especializacion.value ? 'Elegí la especialización.' : !f.fecha.value ? 'Poné la fecha.'
      : faltaStaff() || (conResultado() ? errorTry() : faltaDatos());
    // "HCEU y Flex on duty"
    function textoStaff(duty = 'on duty') {
      const n = limpiaTxt(f.staff.value), h = f.hceu.checked;
      return h && n ? `HCEU y ${n} ${duty}` : n ? `${n} ${duty}` : 'HCEU';
    }
    // Mención de Discord: con el ID numérico arroba de verdad; si no, el usuario o el nombre
    const mencion = id => { const x = porId.get(id), d = String(x.discord_id || '').trim().replace(/^@+/, '');
      return /^\d{15,21}$/.test(d) ? `<@${d}>` : d ? '@' + d : `${x.grado} ${x.nombre}`; };
    const textoDuracion = min => { const h = Math.floor(min / 60), m = min % 60, hs = h ? `${h} hora${h > 1 ? 's' : ''}` : '', ms = m ? `${m} minuto${m > 1 ? 's' : ''}` : '';
      return [hs, ms].filter(Boolean).join(' y '); };
    function textoInforme(p) {
      const [a, m, d] = f.fecha.value.split('-'), dia = `\`${d}/${m}/${a.slice(2)}\``, linea = '―――――――';
      const staff = textoStaff();
      if (!conResultado()) {
        const fecha = `${d}/${m}/${a}`, quienes = [yo.id, ...elegidos()].map(mencion).join(' '), dur = textoDuracion(+f.duracion.value);
        if (f.tipo.value === 'rol_pj') {
          const raya = '---------------------------------', emo = '<:21st_unity:1038993433068576861>';
          return [`**${emo}  [Rol de PJ 21st] ${emo} **`, raya, `**Fecha**: ${fecha}`, `**Lugar**: ${limpiaTxt(f.lugar.value)}`, raya,
            `**Realizador**: ${quienes}`, `**Staff**: ${textoStaff('on Duty')}`, raya,
            `**Consistió**: ${limpiaTxt(f.consistio.value)}`, `**Duración**:  ${dur}.`].join('\n');
        }
        // Entrenamiento 21st, Entrenamiento BU y Capacitación élite: mismo formato, cambia el título
        const esp = ESPECIALIZACIONES_TRY[eligeRamaCap() ? f.especializacion.value : ESP_DE_ELITE[yo?.elite]];
        const titulo = f.tipo.value === 'ent_bu' ? '「Legión: 21st」 Entrenamiento BU'
          : f.tipo.value === 'ent_esp' ? `「Legión: 21st」 Capacitación ${esp || 'élite'}` : '「Legión: 21st」';
        const vip = limpiaTxt(f.vip.value);
        return [`**${titulo}**`, linea, `> **Fecha:** ${fecha}`, linea, `> **Entrenador:** ${quienes}`, `> **Ayudante ( Staff ):** ${staff}`,
          ...(vip ? [`> **Ayudante ( VIP ):** ${vip}`] : []), linea,
          `> **Duración:** ${dur}`, `> **Lugar:** ${limpiaTxt(f.lugar.value)}`, `> **Consistió:** ${limpiaTxt(f.consistio.value)}`].join('\n');
      }
      if (esTryBU()) {
        const gente = (k, t) => { const l = listaTry(k); return l.length ? ['', `> **${t}**`, ...l.map(x => `> > ${[x.grado, x.nombre].filter(Boolean).join(' ')}`)] : []; };
        return ['**__「Legión: 21st - Tryout de Blackout Unit (BU)」__**', `- **Dia y Fecha:** ${dia}`,
          `- **Realizadores:** ${[yo.id, ...elegidos()].map(mencion).join(' ')}`,
          `- **Ayudantes:** ${ayudantes.length ? ayudantes.map(id => porId.get(id).nombre).join(', ') : 'Ninguno'}`,
          `- **Staff:** ${staff}`, ...gente('pasaron', 'Ingresaron'), ...gente('no_pasaron', 'No ingresaron')].join('\n');
      }
      const quien = `> ${p.grado ? p.grado + ' ' : ''}${p.nombre}${p.discord ? `  \`(DS: ${p.discord} )\`` : ''}`, entro = p.lista === 'pasaron';
      const quienes = [entro ? '- **Ingresaron**:' : '- **No Ingresaron**:', quien];
      return [esTryEsp() ? `**「Legión: 21st」(${SIGLA_ESP[f.especializacion.value]}) **  ` : '**「Legión: 21st」**', linea, `**__Dia y Fecha:__ ** ${dia}`, linea,
        `**( Staff ):** ${staff}`, linea, ...quienes, linea, `_**Observación o Aclaración:**_ ${inf(p.uid).obs.replace(/\s+/g, ' ').trim() || 'Ninguna'}`].join('\n');
    }
    const informeAlDia = p => { const t = inf(p.uid).informe; return !!t && !faltaInforme() && t === textoInforme(p); };
    let firmaLinks = '', vecesPintadas = 1;
    function pintarInforme() {
      const t = conInforme(), falta = t ? faltaInforme() : '', items = itemsInforme(), c = $('#links-informe');
      const firma = `${t}|${individual()}|${items.map(x => x.uid)}`;
      if (firma !== firmaLinks) {
        firmaLinks = firma;
        c.innerHTML = items.map(x => `<div class="link-informe" data-uid="${x.uid}"><span class="link-quien" hidden></span>
          ${individual() ? `<label class="link-sub"><span>Observación o aclaración <small class="tenue">(opcional · va al final del informe)</small></span>
            <input data-obs maxlength="500" class="entrada" placeholder="Ej: 1 strike / Sin strikes" aria-label="Observación o aclaración" value="${esc(inf(x.uid).obs)}"></label>
            <span class="link-sub"><span>Link del informe en Discord <small class="tenue">(se habilita al generar el informe)</small></span></span>` : ''}
          <input type="url" data-link required class="mono" aria-label="Link del informe en Discord" value="${esc(inf(x.uid).link)}">
          <button type="button" class="btn" data-generar ${t ? '' : 'hidden'}></button>
          <a class="btn primario" data-canal href="${canalInformes()}" target="_blank" rel="noopener" hidden>Ir al canal de Discord</a></div>`).join('');
      }
      const listos = items.map(x => t && informeAlDia(x));
      items.forEach((x, i) => {
        const r = $(`[data-uid="${x.uid}"]`, c), b = $('[data-generar]', r), l = $('[data-link]', r), q = $('.link-quien', r);
        const canal = $('[data-canal]', r); canal.hidden = !listos[i]; canal.href = canalInformes();
        q.hidden = items.length < 2; q.textContent = items.length < 2 ? '' : `${x.grado || ''} ${x.nombre}`.trim();
        b.disabled = !!falta; b.textContent = listos[i] ? 'Copiar de nuevo' : 'Generar informe'; b.classList.toggle('primario', !falta && !listos[i]);
        l.readOnly = t && !listos[i]; l.classList.toggle('bloqueado', l.readOnly);
        l.placeholder = l.readOnly ? 'Primero generá el informe' : 'https://discord.com/channels/…';
      });
      $('#titulo-link').textContent = items.length > 1 ? `Informes de las trys (${items.length} trys, un informe por persona)` : individual() ? 'Informe de la try' : 'Link del informe en Discord';
      $('#nota-informe').textContent = !t ? (soloLinkHCEU() ? 'Con HCEU no hace falta generar el informe: pegá el link del mensaje de Discord.' : '') : falta ? `Para generarlo: ${falta}`
        : items.some((x, i) => inf(x.uid).informe && !listos[i]) ? 'Cambiaste datos: generalo de nuevo y actualizá el mensaje de Discord.'
        : listos.some(Boolean) ? 'Pegá cada informe en Discord, copiá el enlace del mensaje y ponelo acá.' : '';
      if (!listos.some(Boolean)) $('#texto-informe').hidden = true;
      const veces = individual() ? items.length : 1;
      if (veces !== vecesPintadas) { vecesPintadas = veces; actualizar(); }
    }
    $('#links-informe').onclick = async ev => {
      const b = ev.target.closest('[data-generar]'); if (!b) return;
      const x = itemsInforme().find(y => y.uid === b.closest('[data-uid]').dataset.uid), txt = inf(x.uid).informe = textoInforme(x), ta = $('#texto-informe');
      try { await navigator.clipboard.writeText(txt); aviso(`Informe${x.nombre ? ` de ${x.nombre}` : ''} copiado. Tocá "Ir al canal de Discord" y pegalo con Ctrl+V.`); ta.hidden = true; pintarInforme(); }
      catch { pintarInforme(); ta.value = txt; ta.hidden = false; ta.select(); $('#nota-informe').textContent = 'No se pudo copiar solo: copialo de acá, pegalo en Discord y poné arriba el enlace del mensaje.'; }
    };
    $('#links-informe').oninput = ev => {
      const l = ev.target.closest('[data-link]'), o = ev.target.closest('[data-obs]');
      if (l) inf(l.closest('[data-uid]').dataset.uid).link = l.value.trim();
      if (o) { inf(o.closest('[data-uid]').dataset.uid).obs = o.value; pintarInforme(); }
    };
    f.addEventListener('input', () => pintarInforme());
    f.addEventListener('change', () => pintarInforme());
    const etiquetaAyud = m => `${m.grado} ${m.nombre}`;
    const candidatosAyud = () => candidatos.filter(m => CATS_FORMULARIO.includes(m.categoria) && !seleccion.includes(m.id) && !ayudantes.includes(m.id));
    function pintarAyudantes() {
      $('#chips-ayud').innerHTML = ayudantes.map(id => { const m = porId.get(id);
        return `<span class="chip-acomp"><strong>${esc(m.grado)}</strong> ${esc(m.nombre)}<button type="button" data-quitar-ayud="${id}" aria-label="Quitar a ${esc(m.nombre)}">×</button></span>`; }).join('');
      $('#lista-ayud').innerHTML = candidatosAyud().map(m => `<option value="${esc(etiquetaAyud(m))}">`).join('');
    }
    // Al elegir de la lista entra solo; con Enter también acepta el nombre sin el rango
    const agregarAyudante = conEnter => {
      const txt = $('#buscar-ayud').value.trim().toLowerCase(); if (!txt) return;
      const m = candidatosAyud().find(x => etiquetaAyud(x).toLowerCase() === txt) || (conEnter ? candidatosAyud().find(x => x.nombre.toLowerCase() === txt) : null);
      if (!m) return;
      ayudantes.push(m.id); $('#buscar-ayud').value = ''; pintarAyudantes(); actualizar();
    };
    $('#buscar-ayud').oninput = () => agregarAyudante(false);
    $('#buscar-ayud').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); agregarAyudante(true); } };
    $('#selector-ayud').onclick = ev => {
      const q = ev.target.closest('[data-quitar-ayud]');
      if (q) { ayudantes.splice(ayudantes.indexOf(+q.dataset.quitarAyud), 1); pintarAyudantes(); actualizar(); }
    };
    let marcado = 0;                    // resultado resaltado con el teclado
    const elegidos = () => [...seleccion];
    // Máximo de participantes contando a quien carga: 2, o 3 en Capacitación élite (donde todos tienen que ser élites)
    const esCapElite = () => f.tipo.value === 'ent_esp';
    const esTry = () => TIPOS_SIN_ACOMP.includes(f.tipo.value);
    const maxAcomp = () => esTry() ? 0 : (esCapElite() ? 3 : 2) - 1;
    // Especialización de la try: por defecto la élite propia (ARC cuenta como Reconocimiento); los comandantes eligen cualquiera
    const miEsp = ESP_DE_ELITE[yo.elite] || '';
    const eligeLibre = yo.categoria === 'comandantes' || !miEsp;
    const esCmd = m => m?.categoria === 'comandantes';
    const elegible = m => !esCapElite() || !!ELITES[m.elite] || esCmd(m);
    // Capacitación élite de un comandante: elige la rama (sin élite asignada no hay una por defecto)
    const eligeRamaCap = () => esCapElite() && esCmd(yo);
    const buscar = $('#buscar-acomp'), resultados = $('#resultados-acomp');
    const textoBusqueda = m => `${m.grado} ${m.nombre} ${m.discord_id || ''} ${m.nombre_iconico || ''} ${m.elite || ''}`.toLowerCase();

    function pintarChips() {
      $('#chips-acomp').innerHTML = seleccion.map(id => {
        const m = porId.get(id);
        return `<span class="chip-acomp"><strong>${esc(m.grado)}</strong> ${esc(m.nombre)}<button type="button" data-quitar="${id}" aria-label="Quitar a ${esc(m.nombre)}">×</button></span>`;
      }).join('');
    }
    function coincidencias() {
      const q = buscar.value.trim().toLowerCase();
      return candidatos.filter(m => !seleccion.includes(m.id) && elegible(m) && (!q || q.split(/\s+/).every(p => textoBusqueda(m).includes(p))));
    }
    function pintarResultados() {
      const lista = coincidencias();
      marcado = Math.min(marcado, Math.max(lista.length - 1, 0));
      resultados.hidden = false; buscar.setAttribute('aria-expanded', 'true');
      if (seleccion.length >= maxAcomp()) {
        resultados.innerHTML = `<div class="res-vacio">Ya marcaste el máximo para esta actividad (${maxAcomp() + 1} participantes contándote a vos).</div>`;
        return;
      }
      resultados.innerHTML = lista.length ? lista.map((m, i) => `
        <div class="res-acomp ${i === marcado ? 'marcado' : ''}" role="option" data-elegir="${m.id}">
          <span class="res-rango">${esc(m.grado)}</span><span class="res-nombre">${esc(m.nombre)}</span>
          ${ELITES[m.elite] ? `<span class="etiqueta admin">${esc(m.elite)}</span>` : ''}
          <span class="res-cat">${esc(tituloCat(m.categoria))}</span>
        </div>`).join('') : '<div class="res-vacio">Nadie coincide con la búsqueda.</div>';
      $('.res-acomp.marcado', resultados)?.scrollIntoView({ block: 'nearest' });
    }
    function cerrarResultados() { resultados.hidden = true; buscar.setAttribute('aria-expanded', 'false'); }
    function elegir(id) {
      if (seleccion.length >= maxAcomp()) return;
      if (!seleccion.includes(id)) seleccion.push(id);
      buscar.value = ''; marcado = 0;
      pintarChips(); pintarResultados(); actualizar(); buscar.focus();
    }
    buscar.onfocus = pintarResultados;
    buscar.oninput = () => { marcado = 0; pintarResultados(); };
    buscar.onkeydown = ev => {
      const lista = coincidencias();
      if (ev.key === 'ArrowDown') { ev.preventDefault(); marcado = Math.min(marcado + 1, lista.length - 1); pintarResultados(); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcado = Math.max(marcado - 1, 0); pintarResultados(); }
      else if (ev.key === 'Enter') { ev.preventDefault(); if (!resultados.hidden && lista[marcado]) elegir(lista[marcado].id); }
      else if (ev.key === 'Escape') cerrarResultados();
      else if (ev.key === 'Backspace' && !buscar.value && seleccion.length) { seleccion.pop(); pintarChips(); pintarResultados(); actualizar(); }
    };
    resultados.onmousedown = ev => {     // mousedown para que no se cierre antes por el blur
      const r = ev.target.closest('[data-elegir]'); if (!r) return;
      ev.preventDefault(); elegir(+r.dataset.elegir);
    };
    $('#selector-acomp').onclick = ev => {
      const q = ev.target.closest('[data-quitar]');
      if (q) { seleccion.splice(seleccion.indexOf(+q.dataset.quitar), 1); pintarChips(); actualizar(); }
      buscar.focus();
    };
    buscar.onblur = () => setTimeout(cerrarResultados, 120);

    const actualizar = () => {
      const ids = elegidos();
      const max = maxAcomp();
      const tTry = esTry();
      $('#campo-acomp').hidden = tTry;
      $('#titulo-acomp').textContent = esTryBU() ? '¿Con quién la organizaste? (co-organizador)'
        : f.tipo.value === 'ent_bu' ? '¿Con quién lo diste? (co-entrenador)' : '¿Con quién la hiciste?';
      $('#campo-ayud').hidden = !esTryBU();
      pintarTry();
      if (esTryBU()) { const [a, m] = (f.fecha.value || hoyISO).split('-').map(Number); $('#nota-try').textContent = `Al enviar, quienes ingresaron se agregan a la planilla de Actividad BU de ${MESES[m - 1]} ${a}.`; }
      else $('#nota-try').textContent = '';
      for (let i = ayudantes.length - 1; i >= 0; i--) if (seleccion.includes(ayudantes[i])) ayudantes.splice(i, 1);
      pintarAyudantes();
      $('#limite-acomp').textContent = esCapElite()
        ? `(opcional · hasta ${max} élites más)` : `(opcional · hasta ${max} persona${max === 1 ? '' : 's'} más)`;
      const tEsp = f.tipo.value === 'try_esp', rama = tEsp || eligeRamaCap();
      $('#fila-try').hidden = !rama;
      $('#lbl-hceu').hidden = !TIPOS_CON_HCEU.includes(f.tipo.value);
      if (!TIPOS_CON_HCEU.includes(f.tipo.value)) f.hceu.checked = false;
      $('#ayuda-staff').textContent = TIPOS_CON_HCEU.includes(f.tipo.value) ? '(obligatorio, salvo que marques HCEU)' : '(obligatorio)';
      $('#campo-staff').hidden = !f.tipo.value;
      const conDatos = !!f.tipo.value && !conResultado() && f.tipo.value !== 'minirol' && !soloLinkHCEU();
      $('#campos-informe').hidden = !conDatos;
      [f.lugar, f.duracion, f.consistio].forEach(x => { x.required = conDatos; });
      $('#campo-vip').hidden = !esEntren();
      $('#campo-esp').hidden = !rama;
      f.especializacion.required = rama;
      f.especializacion.disabled = tEsp && !eligeLibre;
      if (rama && !f.especializacion.value && miEsp) f.especializacion.value = miEsp;
      $('#ayuda-esp').textContent = !tEsp ? '' : yo.categoria === 'comandantes' ? ''
        : miEsp ? '(solo la de tu élite)' : '';
      pintarInforme();
      const yoNoElite = esCapElite() && !ELITES[yo.elite] && !esCmd(yo);
      $('#btn-enviar-act').disabled = yoNoElite;
      $('#aviso-act').innerHTML = yoNoElite ? 'Para registrar una Capacitación élite tenés que tener una élite asignada en el sistema.' : '';
      const t = tipoDe(f.tipo.value);
      if (!t) { $('#vista-previa').innerHTML = ''; return; }
      const [anio, mes] = (f.fecha.value || hoyISO).split('-').map(Number);
      const ayud = esTryBU() ? ayudantes : [];
      const lineas = [yo.id, ...ids, ...ayud].map(id => {
        const m = porId.get(id), esAyud = ayud.includes(id);
        const suma = t.efectos.filter(e => (esAyud ? e.rol === 'ayudante'
            : e.rol === 'todos' || (e.rol === 'autor' && id === yo.id) || (e.rol === 'acompanante' && id !== yo.id)) && registroAplica(e.registro, m))
          .map(e => `${nombreColumna(e.registro, e.columna)} <span class="tenue">(${esc(CATEGORIAS[e.registro]?.titulo || e.registro)})</span>`);
        return `<li><strong>${esc(m.grado)} ${esc(m.nombre)}</strong>: ${suma.length ? `+${vecesPintadas} en ` + suma.join(', ') : '<span class="tenue">no suma en ninguna tabla</span>'}</li>`;
      });
      $('#vista-previa').innerHTML = `<div class="dato-etiqueta" style="margin-bottom:4px">Se va a sumar en ${MESES[mes - 1]} ${anio}:</div><ul>${lineas.join('')}</ul>`;
    };
    f.tipo.onchange = () => {
      // Con HCEU viene marcado en entrenamientos, capacitación y rol de PJ; en la Try BU arranca sin marcar
      f.hceu.checked = TIPOS_HCEU_DEFECTO.includes(f.tipo.value);
      // Al cambiar de tipo se quitan los que ya no corresponden (no élites o por encima del máximo)
      const antes = seleccion.length;
      const quedan = seleccion.filter(id => elegible(porId.get(id))).slice(0, maxAcomp());
      seleccion.splice(0, seleccion.length, ...quedan);
      if (seleccion.length < antes) aviso(esTry() ? 'En las trys no se marca a nadie más: se quitaron los acompañantes.'
        : esCapElite() ? 'Se quitaron los acompañantes que no son élites o que superan el máximo.' : 'Se quitaron acompañantes que superan el máximo para este tipo.');
      pintarChips(); actualizar();
    };
    f.fecha.onchange = actualizar;
    f.hceu.addEventListener('change', actualizar);
    actualizar();
    f.onsubmit = async ev => {
      ev.preventDefault();
      if (!f.tipo.value) return aviso('Elegí qué actividad hiciste.', 'error');
      const error = conInforme() ? faltaInforme() : faltaStaff();
      if (error) return aviso(error, 'error');
      const items = itemsInforme(), links = items.map(x => inf(x.uid).link);
      const sinInforme = conInforme() && items.find(x => !informeAlDia(x));
      if (sinInforme) return aviso(`Primero generá el informe${items.length > 1 ? ` de ${sinInforme.nombre}` : ''} y pegalo en Discord.`, 'error');
      if (links.some(l => !/^https:\/\/([a-z]+\.)?(discord\.com|discordapp\.com)\//i.test(l))) return aviso('El link tiene que ser un enlace de Discord (https://discord.com/…).', 'error');
      if (new Set(links).size < links.length) return aviso('Cada try lleva su propio link: hay uno repetido.', 'error');
      const btn = $('#btn-enviar-act'); btn.disabled = true;
      try {
        if (f.tipo.value === 'try_esp' && !f.especializacion.value) { aviso('Elegí de qué especialización fue la try.', 'error'); return; }
        const staff = limpiaTxt(f.staff.value), hceu = f.hceu.checked, comun = { tipo: f.tipo.value, fecha: f.fecha.value, hora: `${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`, notas: '' };
        if (individual()) {
          const nuevas = await api.registrarTrys({ ...comun, especializacion: esTryEsp() ? f.especializacion.value : null,
            items: items.map((x, i) => ({ link: links[i], notas: inf(x.uid).obs.trim(), resultados: { staff, hceu, pasaron: [], no_pasaron: [], [x.lista]: [limpio(x)] } })) });
          mias.unshift(...nuevas);
          aviso(nuevas.length === 1 ? `Actividad registrada: ${tipoDe(nuevas[0].tipo)?.nombre}.` : `Se registraron ${nuevas.length} actividades: ${tipoDe(nuevas[0].tipo)?.nombre}.`);
          pintarFormulario(); pintarMias(); return;
        }
        const nueva = await api.registrarActividad({ ...comun, link: links[0], acompanantes: elegidos(), especializacion: null,
          ayudantes: esTryBU() ? [...ayudantes] : [],
          resultados: esTryBU() ? { staff, hceu, pasaron: listaTry('pasaron').map(limpio), no_pasaron: listaTry('no_pasaron').map(limpio) }
            : f.tipo.value === 'minirol' || soloLinkHCEU() ? { staff, hceu }
            : { staff, hceu, lugar: limpiaTxt(f.lugar.value), duracion: +f.duracion.value, consistio: f.consistio.value.trim(),
                ...(esEntren() ? { vip: limpiaTxt(f.vip.value) } : {}) } });
        mias.unshift(nueva);
        const aBU = nueva.tipo === 'try_bu' ? (nueva.resultados?.pasaron || []).filter(x => x.nuevo).length : 0;
        aviso(`Actividad registrada: ${tipoDe(nueva.tipo)?.nombre}. Se sumó a ${nueva.participantes.length} participante${nueva.participantes.length === 1 ? '' : 's'}.${aBU ? ` ${plural(aBU, 'persona agregada', 'personas agregadas')} a Actividad BU.` : ''}`);
        pintarFormulario(); pintarMias();
      } catch (e) { fallo(e); }
      finally { const b = $('#btn-enviar-act'); if (b) b.disabled = false; }
    };
    // Por defecto queda elegido Entrenamiento 21st (si la persona lo puede registrar)
    $('#tipos-act [data-tipo="ent_21"]')?.click();
  }

  /* ---------- mis últimas actividades: quien la cargó la puede anular durante los primeros minutos; los comandantes, siempre */
  const minutosAnular = a => a.anulada || a.autor_perfil !== estado.perfil.id ? 0 : Math.max(0, MINUTOS_ANULAR - (Date.now() - new Date(a.creado_en)) / 60000);
  const anulaSiempre = esAdmin() || yo?.categoria === 'comandantes';
  function pintarMias() {
    if (!$('#mis-act', cont)) return;
    const lista = mias.filter(a => !a.anulada).sort((a, b) => b.creado_en.localeCompare(a.creado_en)).slice(0, 4);
    $('#mis-act', cont).innerHTML = lista.length ? lista.map(a => {
      const min = minutosAnular(a), con = a.participantes.filter(id => id !== yo.id);
      const cuando = new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      return `<div class="mia" style="--c:${COLOR_TIPO_ACT[a.tipo] || 'var(--acento)'}">
        <div class="mia-cab"><strong>${esc(tipoDe(a.tipo)?.nombre || a.tipo)}${a.especializacion ? ` · ${esc(ESPECIALIZACIONES_TRY[a.especializacion] || a.especializacion)}` : ''}</strong>
          <span class="tenue">${cuando}${a.hora ? ` · ${esc(a.hora)}` : ''}</span></div>
        ${con.length ? `<div class="mia-con">Con ${con.map(id => esc(etiquetaMiembro(id))).join(', ')}</div>` : ''}
        ${a.resultados?.pasaron?.length ? `<div class="mia-con">Ingresaron: ${esc(textoResultado(a.resultados.pasaron))}</div>` : ''}
        ${a.resultados?.no_pasaron?.length ? `<div class="mia-con">No ingresaron: ${esc(textoResultado(a.resultados.no_pasaron))}</div>` : ''}
        <div class="mia-pie"><a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Informe ↗</a>
          ${min ? `<span class="mia-tiempo">Podés anularla ${min < 1 ? 'menos de 1 min más' : `${Math.ceil(min)} min más`}</span>` : a.autor_perfil !== estado.perfil.id ? `<span class="tenue">La cargó ${esc(etiquetaMiembro(a.autor_miembro))}</span>` : ''}
          ${min || anulaSiempre ? `<button class="btn chico peligro" data-anular="${a.id}">Anular</button>` : ''}</div>
      </div>`;
    }).join('') : '<div class="vacio-chico">Todavía no tenés actividades cargadas.</div>';
  }

  $('.formu-pagina', cont).onclick = async ev => {
    const b = ev.target.closest('[data-anular]'); if (!b) return;
    const a = mias.find(x => x.id == b.dataset.anular);
    if (!await confirmar('Anular actividad', `Se va a anular "${tipoDe(a.tipo)?.nombre}" del ${new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR')} y se descuenta de las tablas de ${a.participantes.length} participante${a.participantes.length === 1 ? '' : 's'}.`, 'Anular')) return;
    try {
      Object.assign(a, await api.anularActividad(a.id));
      pintarMias(); aviso('Actividad anulada y descontada.');
    } catch (e) { fallo(e); pintarMias(); }
  };
  alSalir(cont, api.suscribir('actividades', async () => {
    try {
      mias = miId ? await api.listarActividadesMiembro(miId) : [];
      if (cont.isConnected) pintarMias();
    } catch {}
  }));
  const reloj = setInterval(() => { if (mias.some(a => minutosAnular(a)) || $('.mia-tiempo', cont)) pintarMias(); }, 20000);
  alSalir(cont, () => clearInterval(reloj));
  pintarFormulario();
  pintarMias();
}
