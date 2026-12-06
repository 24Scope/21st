/* Panel de control 21st — Usuarios y rangos */
const cuentaTxt = p => p.discord_usuario ? '@' + p.discord_usuario : p.email || 'sin Discord';

/* ============================================================ USUARIOS */
async function vistaUsuarios(cont) {
  if (!esAdmin()) { cont.innerHTML = '<div class="vacio">Solo los administradores pueden ver esta sección.</div>'; return; }
  let [perfiles, miembros, tropas] = await Promise.all([api.listarPerfiles(), api.listarMiembros(), api.listarTropas().catch(() => [])]);
  estado.ajustes = await api.obtenerAjustes();
  const vinculables = ordenarMiembros(miembros.filter(m => m.activo));
  const activos = ordenarMiembros(miembros.filter(m => m.activo));
  // Para aprobar: la Legión y también las tropas (si una tropa llegó a élite o a Sargento, pasa a la Legión al aprobarla)
  const tropasActivas = ordenarMiembros(tropas.filter(t => t.activo)).map(t => ({ ...t, tropa: true }));
  const candidatos = [...activos, ...tropasActivas];
  const aprobada = p => !p.estado || p.estado === 'aprobada';

  cont.innerHTML = `
    <section class="tarjeta pendientes" id="pendientes"></section>
    <div class="envoltorio-tabla"><table class="datos"><thead><tr><th data-ancho-min="150" data-sin-cortar>Cuenta</th><th>Discord</th><th>Rango web</th><th>Rango militar</th><th>Miembro vinculado</th><th>Registrado</th><th></th></tr></thead>
    <tbody id="cuerpo-usuarios"></tbody></table></div>
    <p class="ayuda">Cada cuenta va vinculada a su miembro de la legión (élites y de Sargento para arriba); un miembro solo puede tener una cuenta.
    El <strong>rango web</strong> de una cuenta vinculada es automático (sale de su rango militar y cambia solo cuando asciende), salvo que le fijes uno a mano; para volver a lo automático elegí "Automático".
    El <strong>rango militar</strong> que cambies acá es el de su ficha en la legión. Si un miembro pasa a inactivo, su cuenta deja de poder entrar.
    Borrar una cuenta no borra al miembro de la legión: queda sin cuenta.</p>`;

  const manual = p => p.rango_manual || p.rango >= RANGO_ADMIN;
  const opciones = p => {
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    const fijos = Object.entries(RANGOS).filter(([n]) => +n > 0)
      .map(([n, t]) => `<option value="${n}" ${(!m || manual(p)) && +n === p.rango ? 'selected' : ''}>${n} · ${esc(t)}${m ? ' (a mano)' : ''}</option>`).join('');
    if (!m) return fijos;
    const auto = rangoWebDe(m.grado, m.elite);
    return `<option value="auto" ${manual(p) ? '' : 'selected'}>Automático · ${esc(nombreRango(auto))}</option>` + fijos;
  };
  const opcionesGrado = p => {
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    if (!m) return '';
    return [...RANGOS_LEGION].reverse().map(g => `<option ${normRango(g) === normRango(m.grado) ? 'selected' : ''}>${esc(g)}</option>`).join('');
  };
  const opcionesMiembro = p => `<option value="">— Sin vincular —</option>` + vinculables.map(m => {
    const otro = perfiles.find(x => x.id !== p.id && x.miembro_id === m.id);
    return `<option value="${m.id}" ${p.miembro_id === m.id ? 'selected' : ''} ${otro ? 'disabled' : ''}>${esc(m.grado)} ${esc(m.nombre)}${otro ? ` — cuenta ${esc(otro.nombre)}` : ''}</option>`;
  }).join('');
  function pintar() {
    pintarPendientes();
    $('#cuerpo-usuarios').innerHTML = perfiles.filter(aprobada).map(p => `<tr>
      <td><strong>${esc(p.nombre)}</strong>${p.id === estado.perfil.id ? ' <span class="etiqueta">vos</span>' : ''}</td>
      <td>${p.discord_id ? chipDiscord(p) : `<span class="tenue" title="${esc(p.email || '')}">Todavía sin Discord</span>`}</td>
      <td><select class="entrada" style="height:32px;max-width:220px" data-rango="${p.id}">${opciones(p)}</select></td>
      <td>${p.miembro_id ? `<select class="entrada" style="height:32px;max-width:110px" data-grado="${p.id}">${opcionesGrado(p)}</select>` : '<span class="tenue">—</span>'}</td>
      <td><select class="entrada" style="height:32px;max-width:240px" data-miembro="${p.id}">${opcionesMiembro(p)}</select></td>
      <td style="color:var(--texto-2)">${p.creado_en ? new Date(p.creado_en).toLocaleDateString('es-AR') : ''}</td>
      <td>${p.id === estado.perfil.id ? '' : `<button class="btn chico peligro" data-borrar-cuenta="${p.id}" title="Borrar la cuenta">Borrar</button>`}</td></tr>`).join('');
  }

  $('#cuerpo-usuarios').onchange = async ev => {
    const sel = ev.target;
    if (sel.dataset.miembro) {
      const p = perfiles.find(x => String(x.id) === sel.dataset.miembro);
      const nuevo = sel.value ? +sel.value : null;
      try {
        await api.vincularMiembro(p.id, nuevo); p.miembro_id = nuevo;
        const mv = miembros.find(m => m.id === nuevo);
        if (mv && p.rango < RANGO_ADMIN) p.rango = rangoWebDe(mv.grado, mv.elite);   // la base lo pone sola
        if (p.id === estado.perfil.id) estado.perfil.miembro_id = nuevo;
        aviso(nuevo ? `${p.nombre} quedó vinculada a ${miembros.find(m => m.id === nuevo)?.nombre}.` : `${p.nombre} quedó sin vincular.`);
        pintar();
      } catch (e) { fallo(e); pintar(); }
      return;
    }
    if (sel.dataset.grado) {
      const p = perfiles.find(x => String(x.id) === sel.dataset.grado), m = miembros.find(x => x.id === p.miembro_id);
      const grado = sel.value;
      if (!esDeLegion({ grado, elite: m.elite })) { aviso('En la Legión solo hay élites o de Sargento (SGT) para arriba. Para un rango más bajo, primero marcale la élite en Miembros de la legión.', 'error'); pintar(); return; }
      try {
        const g = await api.guardarMiembro({ id: m.id, grado, categoria: categoriaDeRango(grado) || m.categoria });
        Object.assign(m, g || { grado });
        perfiles = await api.listarPerfiles();   // el rango web automático cambia solo
        aviso(`${m.nombre}: rango militar ${grado}.`);
        if (p.id === estado.perfil.id) entrarApp({ ...estado.perfil, ...perfiles.find(x => x.id === p.id) });
        pintar();
      } catch (e) { fallo(e); pintar(); }
      return;
    }
    const p = perfiles.find(x => String(x.id) === sel.dataset.rango);
    const auto = sel.value === 'auto', nuevo = auto ? null : +sel.value;
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    const final = auto ? rangoWebDe(m.grado, m.elite) : nuevo;
    const admins = perfiles.filter(x => aprobada(x) && x.rango >= RANGO_ADMIN).length;
    if (p.rango >= RANGO_ADMIN && final < RANGO_ADMIN && admins <= 1) { aviso(`Tiene que quedar al menos una cuenta con ${nombreRango(RANGO_ADMIN)}.`, 'error'); pintar(); return; }
    if (p.id === estado.perfil.id && final < RANGO_ADMIN && !await confirmar('Quitarte el rango', `Vas a dejar de tener ${nombreRango(RANGO_ADMIN)} y perderás acceso a esta sección.`, 'Continuar')) { pintar(); return; }
    try {
      const r = await api.cambiarRango(p.id, nuevo);
      Object.assign(p, r || { rango: final, rango_manual: !auto });
      aviso(`${p.nombre}: ${nombreRango(p.rango)}${auto ? ' (automático)' : ' (fijado a mano)'}.`);
      if (p.id === estado.perfil.id) { estado.perfil.rango = p.rango; entrarApp(estado.perfil); }
      pintar();
    } catch (e) { fallo(e); pintar(); }
  };
  // Borrar cuentas (aprobadas, rechazadas o que no completaron sus datos)
  const borrarCuenta = async p => {
    if (!await confirmar('Borrar cuenta', `¿Borrar la cuenta de ${p.nombre} (${cuentaTxt(p)})? No se puede deshacer. `
      + `El miembro de la legión no se borra (queda sin cuenta), pero sí se borran los temas y comentarios del foro y los avisos de inactividad que cargó esa cuenta.`, 'Borrar')) return;
    try {
      await api.borrarCuenta(p.id);
      perfiles = perfiles.filter(x => x.id !== p.id);
      aviso(`Cuenta de ${p.nombre} borrada.`); pintar(); actualizarPendientes();
    } catch (e) { fallo(e); }
  };
  $('#cuerpo-usuarios').onclick = ev => {
    const b = ev.target.closest('[data-borrar-cuenta]'); if (!b) return;
    borrarCuenta(perfiles.find(x => String(x.id) === b.dataset.borrarCuenta));
  };
  // ---- Cuentas pendientes de aprobación
  const normNombre = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const sugerido = p => {
    const libres = candidatos.filter(m => !perfiles.some(x => x.id !== p.id && x.miembro_id === m.id && aprobada(x)));
    { const dn = s => String(s || '').trim().replace(/^@+/, '').toLowerCase();
      const claves = [p.discord_id, p.discord_usuario, p.decl_discord].map(dn).filter(Boolean);
      const m = libres.find(m => dn(m.discord_id) && claves.includes(dn(m.discord_id))); if (m) return m; }
    for (const nombre of [p.decl_clon, p.nombre]) {
      const n = normNombre(nombre); if (!n) continue;
      const m = libres.find(m => normNombre(m.nombre) === n || normNombre(m.nombre_iconico) === n)
        || (n.length >= 4 ? libres.find(m => normNombre(m.nombre).startsWith(n) || n.startsWith(normNombre(m.nombre))) : null);
      if (m) return m;
    }
    return null;
  };
  // Rango de la web que corresponde según el rango y la élite en la legión (se puede cambiar antes de aprobar)
  const elegidos = new Map();   // perfilId -> { miembro ('' | id | 'nuevo'), grado, elite }
  // Rango en la legión que se propone: el del miembro; si es una tropa o nuevo, el que declaró (porque ascendió)
  const gradoPropuesto = (p, m) => (m && !m.tropa) ? m.grado : (RANGOS_LEGION.includes(p.decl_grado) ? p.decl_grado : (m?.grado || ''));
  function datosDe(p) {
    if (!elegidos.has(p.id)) {
      const m = sugerido(p);
      elegidos.set(p.id, { miembro: m ? m.id : (p.decl_clon ? 'nuevo' : ''), grado: gradoPropuesto(p, m), elite: m?.elite || '' });
    }
    return elegidos.get(p.id);
  }
  function pintarPendientes() {
    const pend = perfiles.filter(p => p.estado === 'pendiente');
    const rech = perfiles.filter(p => p.estado === 'rechazada');
    const sinDatos = perfiles.filter(p => p.estado === 'datos');
    const fecha = p => p.creado_en ? new Date(p.creado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '';
    const tarjeta = p => {
      const d = datosDe(p);
      const optsM = `<option value="">— Elegí su nombre en la legión —</option>`
        + (p.decl_clon ? `<option value="nuevo" ${d.miembro === 'nuevo' ? 'selected' : ''}>➕ Agregar como miembro nuevo: ${esc(p.decl_clon)}</option>` : '');
      const opcion = m => {
        const otro = perfiles.find(x => x.id !== p.id && x.miembro_id === m.id && aprobada(x));
        return `<option value="${m.id}" ${+d.miembro === m.id ? 'selected' : ''} ${otro ? 'disabled' : ''}>${esc(m.grado)} ${esc(m.nombre)}${m.elite ? ` (${esc(m.elite)})` : ''}${otro ? ` — ya es de ${esc(otro.nombre)}` : ''}</option>`;
      };
      const optsTodos = optsM + `<optgroup label="Legión">${activos.map(opcion).join('')}</optgroup>`
        + (tropasActivas.length ? `<optgroup label="Tropas (pasa a la Legión al aprobar)">${tropasActivas.map(opcion).join('')}</optgroup>` : '');
      const optsE = `<option value="">No</option>` + Object.entries(ELITES).map(([k, t]) => `<option value="${k}" ${d.elite === k ? 'selected' : ''}>${esc(t)}</option>`).join('');
      const permiso = d.grado ? nombreRango(rangoWebDe(d.grado, d.elite)) : '—';
      const valido = !d.grado || esDeLegion({ grado: d.grado, elite: d.elite });
      const optsG = `<option value="">—</option>` + [...RANGOS_LEGION].reverse().map(g => `<option ${g === d.grado ? 'selected' : ''}>${esc(g)}</option>`).join('');
      return `<div class="pendiente" data-pend="${p.id}">
        <div class="pend-quien"><span class="avatar chico">${esc((p.nombre || '?').trim().charAt(0).toUpperCase())}</span>
          <div><strong>${esc(p.nombre)}</strong><small>se registró el ${fecha(p)}</small>
          ${p.decl_clon ? `<small class="decl">Declaró: <b>${esc(p.decl_grado)}</b> · clon <b>${esc(p.decl_clon)}</b>${p.decl_jedi ? ` · Jedi <b>${esc(p.decl_jedi)}</b>` : ''}${p.decl_steam ? ` · Steam <b class="mono">${esc(p.decl_steam)}</b>` : ''}</small>` : ''}
          <div class="pend-discord">${chipDiscord(p, true)}</div></div></div>
        <label class="campo"><span>Nombre en la legión</span><select class="entrada" data-campo="miembro">${optsTodos}</select></label>
        <label class="campo"><span>Rango en la legión</span><select class="entrada" data-campo="grado" ${d.miembro ? '' : 'disabled'}>${optsG}</select></label>
        <label class="campo"><span>Élite</span><select class="entrada" data-campo="elite" ${d.miembro ? '' : 'disabled'}>${optsE}</select></label>
        <div class="campo"><span>Permiso en el panel</span><div class="pend-permiso ${valido ? '' : 'invalido'}">${valido ? `${esc(permiso)} <small>(automático)</small>` : 'Solo élites o de SGT para arriba'}</div></div>
        <div class="pend-acciones">
          <button class="btn primario" data-accion="aprobar">Aprobar</button>
          <button class="btn" data-accion="rechazar">Rechazar</button>
        </div></div>`;
    };
    $('#pendientes').innerHTML = `
      <div class="pend-cab"><h3>Cuentas pendientes de aprobación</h3>${pend.length ? `<span class="menu-contador">${pend.length}</span>` : ''}</div>
      ${pend.length
        ? `<p class="ayuda" style="margin-top:0">Estas cuentas se registraron pero no pueden entrar al panel hasta que las apruebes. Revisá lo que declararon, elegí a qué miembro de la legión corresponde cada una (o agregalo como miembro nuevo) y su rango; si el rango no coincide con el que figura, se actualiza en Miembros de la legión.</p>
           ${pend.map(tarjeta).join('')}`
        : '<p class="vacio-chico">No hay cuentas esperando aprobación.</p>'}
      ${sinDatos.length ? `<details class="pend-rechazadas"><summary>Todavía completando sus datos in-game (${sinDatos.length})</summary>
        ${sinDatos.map(p => `<div class="pend-rech"><span><strong>${esc(p.nombre)}</strong> <small>${esc(cuentaTxt(p))} · ${fecha(p)}</small></span>
          <span><button class="btn chico" data-accion-sd="rechazar" data-id="${p.id}">Rechazar</button>
          <button class="btn chico peligro" data-borrar-pend="${p.id}">Borrar</button></span></div>`).join('')}</details>` : ''}
      ${rech.length ? `<details class="pend-rechazadas"><summary>Cuentas rechazadas (${rech.length})</summary>
        ${rech.map(p => `<div class="pend-rech"><span><strong>${esc(p.nombre)}</strong> <small>${esc(cuentaTxt(p))} · ${fecha(p)}</small></span>
          <span><button class="btn chico" data-reabrir="${p.id}">Volver a pendientes</button>
          <button class="btn chico peligro" data-borrar-pend="${p.id}">Borrar</button></span></div>`).join('')}</details>` : ''}`;
  }

  $('#pendientes').onchange = ev => {
    const caja = ev.target.closest('[data-pend]'); if (!caja) return;
    const p = perfiles.find(x => String(x.id) === caja.dataset.pend), d = datosDe(p), campo = ev.target.dataset.campo;
    if (campo === 'miembro') {
      const v = ev.target.value;
      d.miembro = v === 'nuevo' ? 'nuevo' : v ? +v : '';
      const m = candidatos.find(m => m.id === d.miembro);
      d.grado = gradoPropuesto(p, m); d.elite = m?.elite || '';
      pintarPendientes();
    } else if (campo === 'grado') { d.grado = ev.target.value; pintarPendientes(); }
    else if (campo === 'elite') { d.elite = ev.target.value; pintarPendientes(); }
  };
  $('#pendientes').onclick = async ev => {
    const bp = ev.target.closest('[data-borrar-pend]');
    if (bp) return borrarCuenta(perfiles.find(x => String(x.id) === bp.dataset.borrarPend));
    const sd = ev.target.closest('[data-accion-sd]');
    if (sd) {
      const p = perfiles.find(x => String(x.id) === sd.dataset.id);
      if (!await confirmar('Rechazar cuenta', `¿Rechazar la cuenta de ${p.nombre} (${cuentaTxt(p)})? No va a poder entrar al panel.`, 'Rechazar')) return;
      try { await api.cambiarEstadoCuenta(p.id, 'rechazada'); p.estado = 'rechazada'; aviso(`Cuenta de ${p.nombre} rechazada.`); pintar(); } catch (e) { fallo(e); }
      return;
    }
    const reabrir = ev.target.closest('[data-reabrir]');
    if (reabrir) {
      const p = perfiles.find(x => String(x.id) === reabrir.dataset.reabrir);
      try { await api.cambiarEstadoCuenta(p.id, 'pendiente'); p.estado = 'pendiente'; aviso(`${p.nombre} volvió a pendientes.`); pintar(); actualizarPendientes(); }
      catch (e) { fallo(e); }
      return;
    }
    const b = ev.target.closest('[data-accion]'); if (!b) return;
    const p = perfiles.find(x => String(x.id) === b.closest('[data-pend]').dataset.pend), d = datosDe(p);
    if (b.dataset.accion === 'rechazar') {
      if (!await confirmar('Rechazar cuenta', `¿Rechazar la cuenta de ${p.nombre} (${cuentaTxt(p)})? No va a poder entrar al panel. Después la podés volver a pendientes.`, 'Rechazar')) return;
      try { await api.cambiarEstadoCuenta(p.id, 'rechazada'); p.estado = 'rechazada'; aviso(`Cuenta de ${p.nombre} rechazada.`); pintar(); actualizarPendientes(); }
      catch (e) { fallo(e); }
      return;
    }
    const esNuevo = d.miembro === 'nuevo';
    const m = esNuevo ? null : candidatos.find(x => x.id === d.miembro);
    if (!esNuevo && !m) return aviso('Elegí a qué miembro de la legión corresponde la cuenta.', 'error');
    if (!d.grado) return aviso('Elegí el rango en la legión.', 'error');
    if (!esDeLegion({ grado: d.grado, elite: d.elite || m?.elite })) return aviso('Solo se aprueban cuentas de élites o de Sargento (SGT) para arriba.', 'error');
    const permiso = nombreRango(rangoWebDe(d.grado, d.elite || m?.elite));
    const cambiaGrado = m && normRango(d.grado) !== normRango(m.grado);
    const texto = esNuevo
      ? `Se agrega a ${d.grado} ${p.decl_clon} como miembro nuevo de la legión y ${p.nombre} va a poder entrar al panel como ${permiso}.`
      : `${p.nombre} va a poder entrar al panel como ${permiso}, vinculada a ${d.grado} ${m.nombre}.`
        + (m.tropa ? ` ${m.nombre} pasa de tropas a la Legión, con todo su historial.` : '')
        + (cambiaGrado ? ` Su rango en la legión cambia de ${m.grado || '—'} a ${d.grado}.` : '');
    if (!await confirmar('Aprobar cuenta', texto, 'Aprobar')) return;
    b.disabled = true;
    try {
      const r = await api.aprobarCuenta(p.id, { miembro_id: esNuevo ? null : m.id, grado: d.grado, elite: d.elite });
      elegidos.delete(p.id);
      aviso(`Cuenta de ${p.nombre} aprobada y vinculada a ${d.grado} ${esNuevo ? p.decl_clon : m.nombre}.`);
      if (r) Object.assign(p, r);
      actualizarPendientes(); navegar();
    } catch (e) { fallo(e); b.disabled = false; }
  };
  // Si alguien se registra mientras está abierta la sección, aparece sola
  if (!MODO_DEMO) alSalir(cont, api.suscribir('perfiles', async () => {
    try { perfiles = await api.listarPerfiles(); pintar(); } catch {}
  }));

  pintar();
}
