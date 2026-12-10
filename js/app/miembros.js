/* Panel de control 21st — Miembros */

/* ============================================================ MIEMBROS */
const ORDEN_CAT = Object.keys(CATEGORIAS_MIEMBRO);
const tituloCat = c => CATEGORIAS_MIEMBRO[c]?.titulo || c;
const catOculta = c => !!CATEGORIAS_MIEMBRO[c]?.oculta;
const BASE_STEAM = 76561197960265728n;

// STEAM_0:X:Y  ->  SteamID64
function steamA64(id) {
  const m = /^STEAM_[0-5]:([01]):(\d+)$/i.exec(String(id || '').trim());
  return m ? String(BASE_STEAM + BigInt(m[2]) * 2n + BigInt(m[1])) : '';
}
// SteamID64  ->  STEAM_0:X:Y
function steamDesde64(s) {
  const t = String(s || '').trim();
  if (!/^7656119\d{10}$/.test(t)) return '';
  const v = BigInt(t) - BASE_STEAM;
  return `STEAM_0:${v % 2n}:${v / 2n}`;
}

// Tiempo transcurrido desde una fecha (AAAA-MM-DD), en lenguaje natural
function antiguedad(fecha) {
  if (!fecha) return '';
  const d = new Date(fecha + 'T00:00:00'), h = new Date();
  h.setHours(0, 0, 0, 0);
  if (d > h) return 'desde el ' + d.toLocaleDateString('es-AR');
  let meses = (h.getFullYear() - d.getFullYear()) * 12 + h.getMonth() - d.getMonth();
  if (h.getDate() < d.getDate()) meses--;
  const ref = new Date(d); ref.setMonth(ref.getMonth() + meses);
  const dias = Math.round((h - ref) / 864e5);
  const anios = Math.floor(meses / 12); meses %= 12;
  const u = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  if (anios) return u(anios, 'año', 'años') + (meses ? ', ' + u(meses, 'mes', 'meses') : '');
  if (meses) return u(meses, 'mes', 'meses') + (dias ? ', ' + u(dias, 'día', 'días') : '');
  return dias ? u(dias, 'día', 'días') : 'hoy';
}

const tieneIconico = m => !!m.nombre_iconico && m.nombre_iconico.trim().toLowerCase() !== 'no';
const normRango = g => String(g || '').toUpperCase().replace(/[°º\s]/g, '');
const RANGOS_NORM = RANGOS_LEGION.map(normRango);
const indiceRango = g => RANGOS_NORM.indexOf(normRango(g));
// Ordena por rango (según RANGO_MAYOR_PRIMERO) y después por nombre; rangos desconocidos al final
function compararRango(a, b) {
  const ia = indiceRango(a.grado), ib = indiceRango(b.grado);
  if (ia !== ib) {
    if (ia < 0) return 1;
    if (ib < 0) return -1;
    return RANGO_MAYOR_PRIMERO ? ib - ia : ia - ib;
  }
  const oa = a.orden ?? Infinity, ob = b.orden ?? Infinity;
  if (oa !== ob) return oa < ob ? -1 : 1;
  return a.nombre.localeCompare(b.nombre);
}
const categoriaDeRango = g => Object.keys(CATEGORIA_POR_RANGO).find(c => CATEGORIA_POR_RANGO[c].map(normRango).includes(normRango(g)));
const ordenarMiembros = lista => lista.sort((a, b) =>
  ORDEN_CAT.indexOf(a.categoria) - ORDEN_CAT.indexOf(b.categoria) || compararRango(a, b));

// En Miembros de la legión solo figuran de Sargento en adelante, más los élites de cualquier rango
const RANGO_MIN_MIEMBROS = 'SGT';
const esDeLegion = m => indiceRango(m.grado) >= indiceRango(RANGO_MIN_MIEMBROS) || !!ELITES[m.elite];
// Rango de la web que corresponde según el rango in-game y la élite (la base de datos lo aplica sola; Administrador Web es aparte)
const rangoWebDe = (grado, elite) => {
  const g = normRango(grado), cat = categoriaDeRango(grado);
  if (g === 'MRL') return 7;
  if (cat === 'comandantes') return 6;
  if (/^CPT/.test(g)) return 5;
  if (cat === 'oficiales') return 4;
  if (cat === 'suboficiales') return 3;
  if (ELITES[elite]) return 2;
  return 1;
};
// Los élites que no llegan a Sargento se agrupan en "Élites" y no se muestra su rango
const esEliteSinSGT = m => indiceRango(m.grado) < indiceRango(RANGO_MIN_MIEMBROS) && !!ELITES[m.elite];
const catVista = m => esEliteSinSGT(m) ? 'elites' : m.categoria;
const CATS_VISTA = { ...Object.fromEntries(Object.entries(CATEGORIAS_MIEMBRO).filter(([k, c]) => !c.oculta).map(([k, c]) => [k, c.titulo])), elites: 'Élites' };

async function vistaMiembros(cont) {
  let [todos, idsBU, conCuenta] = await Promise.all([api.listarMiembros(), idsBUActual(), api.miembrosConCuenta().then(l => new Set(l)).catch(() => null)]);
  // Tilde de verificado: el miembro ya tiene cuenta aprobada en el panel
  const insigniaCuenta = m => !conCuenta ? '' : conCuenta.has(m.id)
    ? '<span class="verificado" title="Verificado: ya tiene cuenta en el panel" aria-label="Verificado"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'
    : '<span class="sin-cuenta" title="Todavía no se registró en el panel">sin cuenta</span>';
  // Los dados de baja no figuran acá (siguen en las planillas del mes de la baja y anteriores)
  const deLaLista = lista => ordenarMiembros(lista.filter(m => m.activo && esDeLegion(m)));
  let miembros = deLaLista(todos);
  const filtro = { texto: '', cat: '' };
  const editable = puedeEditar();
  const opcionesCat = Object.entries(CATS_VISTA).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('');
  const opcionesCatForm = Object.entries(CATEGORIAS_MIEMBRO).map(([k, c]) => `<option value="${k}">${esc(c.titulo)}</option>`).join('');
  // Cambiar rango: Comandantes en adelante. Un Comandante solo a quienes están por debajo de Comandante;
  // de Comandante en adelante, solo un Mariscal (la base lo vuelve a controlar).
  const miRango = estado.perfil.rango;
  const veRango = miRango >= 6;
  const esCMD = g => categoriaDeRango(g) === 'comandantes';
  const puedoCambiarRango = m => veRango && (m.id !== estado.perfil.miembro_id || miRango >= 8) && (miRango >= 7 || !esCMD(m.grado));
  const nCols = 9 + (editable ? 1 : 0) + (veRango ? 1 : 0);

  cont.innerHTML = `
    <div class="rejilla" id="resumen-miembros" style="margin-bottom:18px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))"></div>
    <div class="herramientas">
      <input class="entrada" id="buscar" placeholder="Buscar nombre, rango, SteamID, Discord, élite…" style="max-width:320px">
      <select class="entrada" id="filtro-cat" style="max-width:220px"><option value="">Todas las categorías</option>${opcionesCat}</select>
      <span class="espacio"></span>
      <button class="btn chico" id="btn-csv-miembros">Exportar CSV</button>
      ${editable && esAdmin() ? '<button class="btn chico" id="btn-bajas" hidden></button>' : ''}${editable ? '<button class="btn primario" id="btn-nuevo">+ Agregar miembro</button>' : ''}
    </div>
    <div class="envoltorio-tabla"><table class="datos tabla-miembros"><thead><tr>
      <th>Rango</th><th data-ancho-min="150" data-sin-cortar>Nombre clon</th><th data-ancho-min="170" data-sin-cortar>Nombre Jedi</th><th>Icónico</th>
      <th>Categoría</th><th>Élite</th><th>BU</th><th>SteamID</th><th>Discord</th>${veRango ? '<th>Rango</th>' : ''}${editable ? '<th></th>' : ''}
    </tr></thead><tbody id="cuerpo-miembros"></tbody></table></div>
    <p class="ayuda">Clic en un SteamID o Discord para copiarlo · el SteamID64 abre el perfil de Steam · dentro de cada categoría se ordena por rango.</p>`;

  function filaHTML(m) {
    return `<tr data-mid="${m.id}" data-rango="${esc(normRango(m.grado))}">
      <td>${esEliteSinSGT(m) ? '<span class="tenue">—</span>' : `<strong>${esc(m.grado) || '—'}</strong>`}</td>
      <td><a class="link-perfil" href="#/perfil?id=${m.id}"><strong>${esc(m.nombre)}</strong></a>${insigniaCuenta(m)}${m.notas ? ` <span class="nota" title="${esc(m.notas)}">ⓘ</span>` : ''}</td>
      <td>${esc(m.nombre_jedi) || '<span class="tenue">—</span>'}</td>
      <td>${tieneIconico(m) ? `<span class="etiqueta admin">${esc(m.nombre_iconico)}</span>` : '<span class="tenue">No</span>'}</td>
      <td>${esc(CATS_VISTA[catVista(m)] || tituloCat(m.categoria))}</td>
      <td>${ELITES[m.elite] ? `<span class="etiqueta admin" title="${esc(ELITES[m.elite])}">${esc(m.elite)}</span>` : '<span class="tenue">No</span>'}</td>
      <td>${idsBU.has(m.id) ? '<span class="etiqueta bu" title="Miembro de la Blackout Unit">BU</span>' : '<span class="tenue">No</span>'}</td>
      <td class="steam">${m.steam_id ? `<button class="copiar mono" data-copiar="${esc(m.steam_id)}" data-tipo="SteamID" title="Copiar SteamID">${esc(m.steam_id)}</button>` : '<span class="tenue">—</span>'}
        ${m.steam_id64 ? `<a class="sub mono" href="https://steamcommunity.com/profiles/${esc(m.steam_id64)}" target="_blank" rel="noopener noreferrer">${esc(m.steam_id64)}</a>` : ''}</td>
      <td>${m.discord_id ? `<button class="copiar mono" data-copiar="${esc(m.discord_id)}" data-tipo="Discord ID" title="Copiar Discord ID">${esc(m.discord_id)}</button>` : '<span class="tenue">—</span>'}</td>
      ${veRango ? `<td>${puedoCambiarRango(m) ? `<button class="btn chico" data-rango-de="${m.id}" title="Ascender o cambiar el rango">⇅ Cambiar rango</button>` : ''}</td>` : ''}
      ${editable ? `<td class="acciones"><button class="btn chico" data-editar="${m.id}">Editar</button>
        <button class="btn chico peligro" data-borrar="${m.id}">Dar de baja</button></td>` : ''}
    </tr>`;
  }

  function filtrados() {
    const t = filtro.texto.trim().toLowerCase();
    return miembros.filter(m => (!filtro.cat || catVista(m) === filtro.cat) && (!t ||
      [m.nombre, m.grado, m.nombre_jedi, m.nombre_iconico, m.elite, ELITES[m.elite], m.discord_id, m.steam_id, m.steam_id64, idsBU.has(m.id) ? 'BU' : '']
        .some(v => String(v || '').toLowerCase().includes(t))));
  }

  function pintar() {
    $('#resumen-miembros').innerHTML = Object.entries(CATS_VISTA).map(([k, t]) =>
      `<div class="tarjeta tarjeta-link" data-cat="${k}"><div class="dato-grande">${miembros.filter(m => catVista(m) === k).length}</div>
       <div class="dato-etiqueta">${esc(t)}</div></div>`).join('');
    const nBajas = todos.filter(m => !m.activo).length, bb = $('#btn-bajas');
    if (bb) { bb.hidden = !nBajas; bb.textContent = `Dados de baja (${nBajas})`; }
    const lista = filtrados();
    if (!lista.length) {
      $('#cuerpo-miembros').innerHTML = `<tr><td colspan="${nCols}" class="vacio">${miembros.length ? 'Ningún miembro coincide con el filtro.' : 'Todavía no hay miembros cargados.'}</td></tr>`;
      return;
    }
    let html = '';
    for (const cat of Object.keys(CATS_VISTA)) {
      const grupo = lista.filter(m => catVista(m) === cat);
      if (!grupo.length) continue;
      html += `<tr class="fila-grupo"><td colspan="${nCols}">${esc(CATS_VISTA[cat])} <span>${grupo.length}</span></td></tr>`;
      html += grupo.map(filaHTML).join('');
    }
    const otros = lista.filter(m => !CATS_VISTA[catVista(m)]);
    if (otros.length) html += `<tr class="fila-grupo"><td colspan="${nCols}">Sin categoría <span>${otros.length}</span></td></tr>` + otros.map(filaHTML).join('');
    $('#cuerpo-miembros').innerHTML = html;
  }

  // Icónicos: los ocupados por otro miembro aparecen deshabilitados con el nombre del portador
  function opcionesIconico(m) {
    const actual = tieneIconico(m) ? m.nombre_iconico : '';
    const portador = ic => miembros.find(x => x.id !== m.id && tieneIconico(x) && x.nombre_iconico.toLowerCase() === ic.toLowerCase());
    const enLista = ICONICOS.some(ic => ic.toLowerCase() === actual.toLowerCase());
    const extra = actual && !enLista ? `<option value="${esc(actual)}" selected>${esc(actual)} (fuera de la lista)</option>` : '';
    return `<option value="No">No</option>${extra}` + ICONICOS.map(ic => {
      const p = portador(ic), sel = actual.toLowerCase() === ic.toLowerCase();
      return `<option value="${esc(ic)}" ${sel ? 'selected' : ''} ${p ? 'disabled' : ''}>${esc(ic)}${p ? ` — ${esc(p.grado)} ${esc(p.nombre)}` : ''}</option>`;
    }).join('');
  }

  function opcionesRango(actual) {
    const lista = RANGO_MAYOR_PRIMERO ? [...RANGOS_LEGION].reverse() : [...RANGOS_LEGION];
    const i = indiceRango(actual);
    const extra = actual && i < 0 ? `<option value="${esc(actual)}" selected>${esc(actual)} (fuera de la lista)</option>` : '';
    return `<option value="">— Elegir —</option>${extra}` +
      lista.map(r => `<option value="${esc(r)}" ${i >= 0 && RANGOS_LEGION[i] === r ? 'selected' : ''}>${esc(r)}</option>`).join('');
  }

  function formulario(m = { nombre: '', categoria: CATEGORIAS_MIEMBRO[filtro.cat] ? filtro.cat : 'suboficiales', grado: '', nombre_jedi: '',
    nombre_iconico: 'No', steam_id: '', steam_id64: '', discord_id: '', elite: '', fecha_rango: '', notas: '', activo: true }) {
    abrirModal(m.id ? `Editar · ${m.grado || ''} ${m.nombre}` : 'Agregar miembro', `
      <form id="form-miembro">
        <div class="fila-campos">
          <label class="campo"><span>Rango</span><select name="grado">${opcionesRango(m.grado)}</select></label>
          <label class="campo"><span>Nombre clon *</span><input name="nombre" required maxlength="60" value="${esc(m.nombre)}"></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Categoría</span><select name="categoria">${opcionesCatForm}</select></label>
          <label class="campo"><span>Nombre Jedi</span><input name="nombre_jedi" maxlength="60" value="${esc(m.nombre_jedi)}" placeholder="Vacío si no tiene"></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Icónico</span><select name="nombre_iconico">${opcionesIconico(m)}</select></label>
          <label class="campo"><span>Fecha de ingreso</span><input name="fecha_ingreso" type="date" value="${esc(m.fecha_ingreso || '')}"></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Élite</span><select name="elite"><option value="">No</option>${Object.entries(ELITES).map(([k, t]) => `<option value="${k}">${k} · ${esc(t)}</option>`).join('')}</select></label>
          <label class="campo"><span>Discord</span><input name="discord_id" maxlength="40" class="mono" value="${esc(m.discord_id)}" placeholder="Usuario o ID"></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>SteamID</span><input name="steam_id" maxlength="40" class="mono" value="${esc(m.steam_id)}" placeholder="STEAM_0:0:123456"></label>
          <label class="campo"><span>SteamID64</span><input name="steam_id64" maxlength="20" class="mono" value="${esc(m.steam_id64)}" placeholder="7656119…"></label>
        </div>
        <p class="ayuda" id="aviso-steam" style="margin:-6px 0 12px">Completá uno de los dos y el otro se calcula solo.</p>
        ${esAdmin() ? `<label class="campo"><span>Rango Staff <small class="tenue">(solo Administrador Web)</small></span><select name="rango_staff">
          <option value="">No está en el staff</option>${RANGOS_STAFF.map(r => `<option ${m.rango_staff === r.nombre ? 'selected' : ''}>${esc(r.nombre)}</option>`).join('')}</select></label>` : ''}
        <label class="campo"><span>Notas</span><textarea name="notas" maxlength="500">${esc(m.notas)}</textarea></label>
        <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button></div>
      </form>`, c => {
      const f = $('#form-miembro', c);
      f.categoria.value = m.categoria;
      f.elite.value = ELITES[m.elite] ? m.elite : '';
      f.grado.onchange = () => { const c = categoriaDeRango(f.grado.value); if (c) f.categoria.value = c; };
      $('[data-cancelar]', c).onclick = cerrarModal;
      f.steam_id.oninput = () => { const v = steamA64(f.steam_id.value); if (v) f.steam_id64.value = v; };
      f.steam_id64.oninput = () => { const v = steamDesde64(f.steam_id64.value); if (v) f.steam_id.value = v; };
      f.onsubmit = async ev => {
        ev.preventDefault();
        const sid = f.steam_id.value.trim(), s64 = f.steam_id64.value.trim();
        if (sid && s64 && steamA64(sid) && steamA64(sid) !== s64) {
          $('#aviso-steam', c).innerHTML = `<span style="color:var(--peligro)">El SteamID y el SteamID64 no coinciden. Para ${esc(sid)} el correcto es ${steamA64(sid)}.</span>`;
          return;
        }
        if (!esDeLegion({ grado: f.grado.value, elite: f.elite.value })) {
          aviso('Solo se cargan miembros de Sargento (SGT) en adelante, o élites.', 'error'); return;
        }
        const did = f.discord_id.value.trim();
        if (did && /\s/.test(did)) { aviso('El Discord no puede tener espacios.', 'error'); return; }
        const repetido = sid && todos.find(x => x.id !== m.id && x.steam_id === sid);
        if (repetido && !await confirmar('SteamID repetido', `${repetido.grado} ${repetido.nombre} ya tiene ese SteamID. ¿Guardar igual?`, 'Guardar igual')) return formulario(m);
        try {
          const g = await api.guardarMiembro({ ...(m.id ? { id: m.id } : {}),
            nombre: f.nombre.value.trim(), grado: f.grado.value.trim(), categoria: f.categoria.value,
            nombre_jedi: f.nombre_jedi.value.trim(),
            nombre_iconico: f.nombre_iconico.value || 'No', elite: f.elite.value, discord_id: did,
            steam_id: sid, steam_id64: s64, fecha_ingreso: f.fecha_ingreso.value || null,
            notas: f.notas.value.trim(), activo: true, ...(f.rango_staff ? { rango_staff: f.rango_staff.value || null } : {}) });
          todos = m.id ? todos.map(x => x.id === g.id ? g : x) : [...todos, g];
          miembros = ordenarMiembros(todos.filter(esDeLegion));
          cerrarModal(); pintar(); aviso('Miembro guardado.');
        } catch (e) { fallo(e); }
      };
    });
  }

  function exportarCSV() {
    const enc = ['Rango', 'Nombre clon', 'Nombre Jedi', 'Icónico', 'Categoría', 'Élite', 'BU',
      'SteamID', 'SteamID64', 'Discord', 'Notas'];
    const filas = filtrados().map(m => [esEliteSinSGT(m) ? '' : m.grado, m.nombre, m.nombre_jedi, tieneIconico(m) ? m.nombre_iconico : 'No',
      CATS_VISTA[catVista(m)] || tituloCat(m.categoria), ELITES[m.elite] ? m.elite : 'No', idsBU.has(m.id) ? 'BU' : 'No', m.steam_id, m.steam_id64, m.discord_id, m.notas]);
    // El ="..." evita que Excel convierta SteamID64 y Discord ID en notación científica
    descargar('miembros_legion.csv', [enc, ...filas].map((r, n) => r.map((v, i) => n && (i === 7 || i === 8) && v ? `="${v}"` : celdaCSV(v)).join(';')).join('\r\n'));
  }

  $('#buscar').oninput = e => { filtro.texto = e.target.value; pintar(); };
  $('#filtro-cat').onchange = e => { filtro.cat = e.target.value; pintar(); };
  $('#resumen-miembros').onclick = ev => {
    const t = ev.target.closest('[data-cat]'); if (!t) return;
    filtro.cat = filtro.cat === t.dataset.cat ? '' : t.dataset.cat; $('#filtro-cat').value = filtro.cat; pintar();
  };
  $('#btn-csv-miembros').onclick = exportarCSV;
  if (editable) $('#btn-nuevo').onclick = () => formulario();
  function cambiarRango(m) {
    const lista = (RANGO_MAYOR_PRIMERO ? [...RANGOS_LEGION].reverse() : [...RANGOS_LEGION])
      .filter(r => esDeLegion({ grado: r, elite: m.elite }) && (miRango >= 7 || !esCMD(r)));
    const actual = normRango(m.grado);
    abrirModal(`Cambiar rango · ${m.grado} ${m.nombre}`, `
      <form id="form-rango">
        <label class="campo"><span>Nuevo rango</span><select name="grado">${lista.map(r =>
          `<option value="${esc(r)}" ${normRango(r) === actual ? 'selected' : ''}>${esc(r)}${normRango(r) === actual ? ' (actual)' : ''}</option>`).join('')}</select></label>
        <p class="ayuda" id="rango-cambio" style="margin:-4px 0 14px"></p>
        ${miRango < 7 ? '<p class="ayuda" style="margin:0 0 14px">El rango de Comandante en adelante solo lo puede cambiar un Mariscal.</p>' : ''}
        <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button></div>
      </form>`, c => {
      const f = $('#form-rango', c);
      const explicar = () => {
        const d = indiceRango(f.grado.value) - indiceRango(m.grado);
        const cat = categoriaDeRango(f.grado.value), sigMes = MESES[(new Date().getMonth() + 1) % 12];
        $('#rango-cambio', c).textContent = !d ? 'Es el rango que ya tiene.' : `${d > 0 ? 'Ascenso' : 'Descenso'}: ${m.grado} → ${f.grado.value}.`
          + (cat && cat !== m.categoria ? ` En las planillas sigue como ${m.grado} (${tituloCat(m.categoria)}) hasta fin de mes; desde ${sigMes} figura en ${tituloCat(cat)}.`
             : ` En las planillas el nuevo rango rige desde ${sigMes}.`);
      };
      f.grado.onchange = explicar; explicar();
      $('[data-cancelar]', c).onclick = cerrarModal;
      f.onsubmit = async ev => {
        ev.preventDefault();
        if (normRango(f.grado.value) === actual) { cerrarModal(); return; }
        try {
          const g = await api.cambiarGrado(m.id, f.grado.value);
          todos = todos.map(x => x.id === g.id ? g : x);
          miembros = ordenarMiembros(todos.filter(esDeLegion));
          cerrarModal(); pintar(); aviso(`${m.nombre}: ${m.grado} → ${g.grado}`);
        } catch (e) { fallo(e); }
      };
    });
  }

  $('#cuerpo-miembros').onclick = async ev => {
    const cr = ev.target.closest('[data-rango-de]');
    if (cr) { cambiarRango(miembros.find(m => m.id == cr.dataset.rangoDe)); return; }
    const cp = ev.target.closest('[data-copiar]');
    if (cp) {
      try { await navigator.clipboard.writeText(cp.dataset.copiar); aviso(`${cp.dataset.tipo || 'Dato'} copiado.`); } catch { aviso('No se pudo copiar.', 'error'); }
      return;
    }
    const ed = ev.target.closest('[data-editar]'), bo = ev.target.closest('[data-borrar]');
    if (ed) formulario(miembros.find(m => m.id == ed.dataset.editar));
    if (bo) {
      const m = miembros.find(x => x.id == bo.dataset.borrar);
      if (!await confirmar('Dar de baja', `¿Dar de baja a ${m.grado} ${m.nombre}? Sale de la lista de miembros y de las planillas desde el mes que viene. `
        + `En las planillas de este mes y de los anteriores sigue figurando con todos sus registros. ${esAdmin() ? 'Se puede reincorporar desde "Dados de baja".' : 'Solo el Administrador Web puede reincorporarlo.'}`, 'Dar de baja')) return;
      try {
        await api.darBajaMiembro(m.id, true);
        todos = await api.listarMiembros(); miembros = deLaLista(todos); pintar(); aviso(`${m.nombre} quedó dado de baja.`);
      } catch (e) { fallo(e); }
    }
  };

  // Dados de baja: reincorporar, o (solo Administrador Web) borrar del todo
  const mesBaja = f => { if (!f) return ''; const [a, me] = f.split('-').map(Number); const d = new Date(a, me - 2, 1); return `${MESES[d.getMonth()]} ${d.getFullYear()}`; };
  function verBajas() {
    const lista = ordenarMiembros(todos.filter(m => !m.activo));
    if (!lista.length) return cerrarModal();
    abrirModal('Dados de baja', `<p class="ayuda" style="margin-top:0">Siguen figurando en las planillas hasta el mes de su baja, con todos sus registros.</p>
      <div class="envoltorio-tabla"><table class="datos"><thead><tr><th>Rango</th><th>Nombre</th><th>Última planilla</th><th></th></tr></thead><tbody>
      ${lista.map(m => `<tr><td>${esc(m.grado) || '—'}</td><td><a class="link-perfil" href="#/perfil?id=${m.id}" data-cerrar-modal>${esc(m.nombre)}</a></td>
        <td>${esc(mesBaja(m.baja_desde)) || '<span class="tenue">—</span>'}</td>
        <td class="acciones"><button class="btn chico" data-reincorporar="${m.id}">Reincorporar</button>
          ${esAdmin() ? `<button class="btn chico peligro" data-eliminar="${m.id}" title="Borra al miembro y TODOS sus registros">Eliminar</button>` : ''}</td></tr>`).join('')}
      </tbody></table></div>`, c => {
      c.onclick = async ev => {
        if (ev.target.closest('[data-cerrar-modal]')) return cerrarModal();
        const re = ev.target.closest('[data-reincorporar]'), el = ev.target.closest('[data-eliminar]');
        const m = todos.find(x => x.id == (re || el)?.dataset[re ? 'reincorporar' : 'eliminar']);
        if (!m) return;
        try {
          if (re) {
            await api.darBajaMiembro(m.id, false); aviso(`${m.nombre} vuelve a figurar como miembro.`);
          } else {
            if (!await confirmar('Eliminar definitivamente', `¿Eliminar a ${m.grado} ${m.nombre} y TODOS sus registros de actividad e inactividad, de todos los meses? `
              + 'Desaparece también de las planillas anteriores. No se puede deshacer.', 'Eliminar todo')) return verBajas();
            await api.borrarMiembro(m.id); aviso('Miembro eliminado definitivamente.');
          }
          todos = await api.listarMiembros(); miembros = deLaLista(todos); pintar(); verBajas();
        } catch (e) { fallo(e); }
      };
    });
  }
  $('#btn-bajas') && ($('#btn-bajas').onclick = verBajas);
  alSalir(cont, api.suscribir('miembros', async () => {
    if (!$('#modal-fondo').hidden) return;
    try { todos = await api.listarMiembros(); miembros = deLaLista(todos); pintar(); } catch {}
  }));
  pintar();
}
