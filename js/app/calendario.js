/* Panel de control 21st — Calendario */

/* ============================================================ CALENDARIO */
async function vistaCalendario(cont) {
  const enBU = estado.perfil.miembro_id ? (await idsBUActual()).has(estado.perfil.miembro_id) : false;
  const tiposPropios = TIPOS_EVENTO.filter(t => puedeTipoEvento(t.nombre, enBU));
  const editable = tiposPropios.length > 0;
  // El calendario ocupa todo el alto; el mes, el día elegido y la leyenda de colores van en la columna de la derecha
  cont.innerHTML = `
    <div class="cal-layout">
      <div class="cal" id="cal"></div>
      <aside class="cal-lado">
        <div class="tarjeta cal-nav">
          <button class="btn chico" data-mov="-1" aria-label="Mes anterior">‹</button>
          <h2 id="cal-titulo"></h2>
          <button class="btn chico" data-mov="1" aria-label="Mes siguiente">›</button>
          <button class="btn chico" id="cal-hoy" title="Volver a hoy">Hoy</button>
          <a class="btn chico cal-reglas" href="#/reglamento" title="Reglas del calendario (Reglamento)">${iconoMenu('reglamento')} Reglas</a>
        </div>
        <div class="tarjeta cal-panel" id="cal-panel"></div>
        <div class="tarjeta cal-leyenda">
          <h3>Tipos de actividad</h3>
          <div>${TIPOS_EVENTO.map(t => `<span><i style="background:${t.color}"></i>${esc(t.nombre)}</span>`).join('')}</div>
        </div>
      </aside>
    </div>`;

  let eventos = [];
  const miembrosCal = await api.listarMiembros().catch(() => []);
  const porIdCal = new Map(miembrosCal.map(m => [m.id, m]));
  const candidatosCal = ordenarMiembros(miembrosCal.filter(m => m.activo));
  const nombreOrg = id => { const m = porIdCal.get(id); return m ? `${m.grado} ${m.nombre}` : '¿?'; };
  // Editar o borrar: Capitán en adelante, cualquier evento; quien lo cargó, solo durante los primeros 5 minutos (la base lo vuelve a controlar)
  const MINUTOS_EDITAR_EV = 5;
  const minutosParaEditar = e => e.creado_por !== estado.perfil.id || !e.creado_en ? 0
    : Math.max(0, MINUTOS_EDITAR_EV - (ahoraReal() - new Date(e.creado_en)) / 60000);
  const puedoEditarEv = e => estado.perfil.rango >= 5 || esAdmin() || (editable && minutosParaEditar(e) > 0);
  let diaSel = fechaISO(new Date()), abierto = null;
  const resumirDesc = (t, n = 90) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

  const mesActual = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
  async function cargar() {
    // Solo del mes actual en adelante
    if (estado.cal.anio * 12 + estado.cal.mes - 1 < mesActual()) { const d = new Date(); estado.cal = { anio: d.getFullYear(), mes: d.getMonth() + 1 }; }
    const { anio, mes } = estado.cal;
    $('[data-mov="-1"]', cont).disabled = anio * 12 + mes - 1 <= mesActual();
    $('#cal-titulo').textContent = `${MESES[mes - 1]} ${anio}`;
    const primero = new Date(anio, mes - 1, 1);
    const inicio = new Date(anio, mes - 1, 1 - ((primero.getDay() + 6) % 7));
    const dias = Array.from({ length: 42 }, (_, i) => new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i));
    eventos = (await api.listarEventos(fechaISO(dias[0]), fechaISO(dias[41]))).filter(e => !terminoEv(e));
    const hoy = fechaISO(new Date());
    $('#cal').innerHTML = DIAS.map(d => `<div class="cal-dia-nombre">${d}</div>`).join('') + dias.map(d => {
      const iso = fechaISO(d);
      const evs = eventos.filter(e => e.fecha === iso).sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
      // Todos los días miden lo mismo: entran 2 actividades y, si hay más, "+N más" (se ven todas en el panel de la derecha)
      const visibles = evs.length > 2 ? evs.slice(0, 1) : evs;
      const pasado = iso < hoy;
      return `<div class="cal-dia ${pasado ? 'pasado' : 'puede'} ${d.getMonth() !== mes - 1 ? 'fuera' : ''} ${iso === hoy ? 'hoy' : ''} ${iso === diaSel ? 'elegido' : ''}" data-fecha="${iso}">
        <span class="cal-num">${d.getDate()}</span>
        ${visibles.map(e => `<button class="cal-evento" style="background:${colorTipo(e.tipo)};color:${textoTipo(e.tipo)}" data-evento="${e.id}"
            title="${esc(nombreTipoEv(e) + (e.hora ? ' · ' + horarioEv(e) : '') + '\n' + e.titulo + (e.descripcion ? `\n“${e.descripcion}”` : '') + ((e.organizadores || []).length ? '\nProgramado por: ' + e.organizadores.map(nombreOrg).join(', ') : ''))}">
            <span class="cal-ev-linea"><span class="cal-ev-tipo">${esc(TIPOS_EVENTO.find(t => t.nombre === e.tipo)?.corto || e.tipo || 'Actividad')}</span>${e.hora ? `<span class="cal-ev-hora">${esc(e.hora)}${e.hora_fin ? '–' + esc(e.hora_fin) : ''}</span>` : ''}</span>
            <span class="cal-ev-titulo">${esc(e.titulo)}</span>
            ${(e.organizadores || []).length ? `<span class="cal-ev-org">${esc(e.organizadores.map(id => porIdCal.get(id)?.nombre || '¿?').join(', '))}</span>` : ''}</button>`).join('')}
        ${evs.length > visibles.length ? `<span class="cal-mas">+${evs.length - visibles.length} actividades más</span>` : ''}
      </div>`;
    }).join('');
    pintarPanel();
  }

  // Panel derecho: las actividades del día elegido; cada una se expande para ver los detalles
  function pintarPanel() {
    const d = new Date(diaSel + 'T00:00:00'), hoy = fechaISO(new Date());
    const delDia = eventos.filter(e => e.fecha === diaSel).sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
    const cargado = delDia.length || eventos.some(e => e.fecha === diaSel) || $(`[data-fecha="${diaSel}"]`, cont);
    $('#cal-panel').innerHTML = `
      <div class="cal-panel-cab">
        <h3>${esc(d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }))}</h3>
        <span class="dato-etiqueta">${delDia.length ? `${delDia.length} actividad${delDia.length === 1 ? '' : 'es'}` : ''}</span>
      </div>
      ${!cargado ? '<div class="vacio">Elegí un día del calendario.</div>' : delDia.length ? delDia.map(e => {
        const ab = abierto === e.id;
        return `<div class="cal-item ${ab ? 'abierto' : ''}" style="--c:${colorTipo(e.tipo)}">
          <button class="cal-item-cab" data-abrir="${e.id}" aria-expanded="${ab}">
            <span class="cal-item-hora">${e.hora ? esc(e.hora) + (e.hora_fin ? `<small>a ${esc(e.hora_fin)}</small>` : '') : '—'}</span>
            <span class="cal-item-tit"><strong>${esc(e.titulo)}</strong><small>${esc(nombreTipoEv(e))}</small></span>
            <span class="cal-item-flecha">${ab ? '▴' : '▾'}</span>
          </button>
          ${ab ? `<div class="cal-item-det">
            <p class="cal-item-desc">${esc(e.descripcion) || '<span class="tenue">Sin descripción.</span>'}</p>
            <div><span class="dato-etiqueta">Programada por</span><div>${(e.organizadores || []).length ? e.organizadores.map(id => `<span class="chip-acomp">${esc(nombreOrg(id))}</span>`).join(' ') : '<span class="tenue">—</span>'}</div></div>
            ${puedoEditarEv(e) ? `<div class="cal-item-acc"><button class="btn chico" data-editar-ev="${e.id}">Editar</button>
              <button class="btn chico peligro" data-borrar-ev="${e.id}">Borrar</button></div>` : ''}
          </div>` : ''}
        </div>`;
      }).join('') : '<div class="vacio">No hay actividades planeadas este día.</div>'}
      ${editable && diaSel >= hoy ? '<button class="btn primario cal-panel-nuevo" id="cal-nuevo-dia">+ Nueva actividad este día</button>' : ''}`;
  }

  function formulario(e) {
    const soloVer = e.id ? !puedoEditarEv(e) : !editable;
    const opciones = TIPOS_EVENTO.filter(t => t.nombre === e.tipo || puedeTipoEvento(t.nombre, enBU))
      .map(t => `<option ${t.nombre === e.tipo ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('');
    abrirModal(soloVer ? e.titulo : (e.id ? 'Editar actividad' : 'Nueva actividad'), soloVer ? `
      <p class="dato-etiqueta" style="margin:0 0 6px"><i class="punto" style="display:inline-block;background:${colorTipo(e.tipo)}"></i> ${esc(nombreTipoEv(e))}</p>
      <p style="margin:0 0 12px"><strong>${esc(new Date(e.fecha + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</strong>${e.hora ? ' · ' + esc(horarioEv(e)) : ''}</p>
      <p style="white-space:pre-wrap;line-height:1.5;margin:0 0 12px">${esc(e.descripcion) || '<span style="color:var(--texto-3)">Sin descripción.</span>'}</p>
      ${(e.organizadores || []).length ? `<p style="margin:0 0 16px"><span class="dato-etiqueta">Programado por</span><br>${e.organizadores.map(id => `<span class="chip-acomp">${esc(nombreOrg(id))}</span>`).join(' ')}</p>` : ''}
      <div class="modal-pie"><button class="btn" data-cancelar>Cerrar</button></div>` : `
      <form id="form-evento">
        <label class="campo"><span>Título</span><input name="titulo" required maxlength="100" value="${esc(e.titulo)}"></label>
        <div class="fila-campos">
          <label class="campo"><span>Fecha</span><input name="fecha" type="date" required value="${esc(e.fecha)}" ${e.id ? '' : `min="${fechaISO(new Date())}"`}></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Hora de inicio</span><input name="hora" type="time" ${e.id ? "" : "required"} value="${esc(e.hora)}"></label>
          <label class="campo"><span>Hora de finalización</span><input name="hora_fin" type="time" ${e.id ? "" : "required"} value="${esc(e.hora_fin || '')}"></label>
        </div>
        <p class="ayuda" id="horarios-ocupados" style="margin:-6px 0 12px"></p>
        <div class="fila-campos">
          <label class="campo"><span>Tipo</span><select name="tipo">${opciones}</select></label>
          <label class="campo" id="campo-especialidad"><span>Especialidad <small class="tenue">(opcional)</small></span><select name="especialidad">
            <option value="">— Sin especificar —</option>${Object.entries(ESPECIALIDADES_CAP).map(([k, t]) => `<option value="${k}" ${e.especialidad === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select></label>
        </div>
        <div class="campo"><span>¿Quiénes la programan? <small class="tenue">(podés sumar a quienes la hacen con vos)</small></span>
          <div class="selector-acomp" id="selector-org">
            <div class="chips-acomp" id="chips-org"></div>
            <input id="buscar-org" placeholder="Agregar a alguien: nombre, rango o Discord…" autocomplete="off">
          </div>
          <div class="resultados-acomp" id="resultados-org" hidden></div>
        </div>
        <label class="campo"><span>Descripción</span><textarea name="descripcion" maxlength="1000" placeholder="¿De qué se trata? Se muestra en el calendario.">${esc(e.descripcion)}</textarea></label>
        <div class="modal-pie">
          ${e.id ? '<button type="button" class="btn peligro izq" data-borrar>Borrar</button>' : ''}
          <button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button>
        </div>
      </form>`, c => {
      $('[data-cancelar]', c).onclick = cerrarModal;
      if (soloVer) return;
      // Organizadores: arranca con quien carga el evento; se pueden sumar más
      const orgs = [...(e.organizadores || [])];
      const buscar = $('#buscar-org', c), res = $('#resultados-org', c);
      let marcado = 0;
      const texto = m => `${m.grado} ${m.nombre} ${m.nombre_jedi || ''} ${m.discord_id || ''} ${m.elite || ''}`.toLowerCase();
      const pintarOrgs = () => {
        $('#chips-org', c).innerHTML = orgs.map(id => id === estado.perfil.miembro_id
          ? `<span class="chip-acomp chip-fijo" title="Sos quien carga el evento: no te podés quitar">${esc(nombreOrg(id))} <small>(vos)</small></span>`
          : `<span class="chip-acomp">${esc(nombreOrg(id))}<button type="button" data-quitar="${id}" aria-label="Quitar">×</button></span>`).join('');
      };
      const coincid = () => { const q = buscar.value.trim().toLowerCase();
        return candidatosCal.filter(m => !orgs.includes(m.id) && (!q || q.split(/\s+/).every(p => texto(m).includes(p)))).slice(0, 40); };
      const pintarRes = () => {
        const l = coincid(); marcado = Math.min(marcado, Math.max(l.length - 1, 0)); res.hidden = false;
        res.innerHTML = l.length ? l.map((m, i) => `<div class="res-acomp ${i === marcado ? 'marcado' : ''}" data-elegir="${m.id}">
          <span class="res-rango">${esc(m.grado)}</span><span class="res-nombre">${esc(m.nombre)}</span>${ELITES[m.elite] ? `<span class="etiqueta admin">${esc(m.elite)}</span>` : ''}</div>`).join('')
          : '<div class="res-vacio">Nadie coincide con la búsqueda.</div>';
        $('.res-acomp.marcado', res)?.scrollIntoView({ block: 'nearest' });
      };
      const elegir = id => { if (!orgs.includes(id)) orgs.push(id); buscar.value = ''; marcado = 0; pintarOrgs(); pintarRes(); buscar.focus(); };
      buscar.onfocus = pintarRes;
      buscar.oninput = () => { marcado = 0; pintarRes(); };
      buscar.onblur = () => setTimeout(() => { res.hidden = true; }, 120);
      buscar.onkeydown = ev => {
        const l = coincid();
        if (ev.key === 'ArrowDown') { ev.preventDefault(); marcado = Math.min(marcado + 1, l.length - 1); pintarRes(); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcado = Math.max(marcado - 1, 0); pintarRes(); }
        else if (ev.key === 'Enter') { ev.preventDefault(); if (!res.hidden && l[marcado]) elegir(l[marcado].id); }
        else if (ev.key === 'Escape') { ev.stopPropagation(); res.hidden = true; }
        else if (ev.key === 'Backspace' && !buscar.value && orgs.length && orgs.at(-1) !== estado.perfil.miembro_id) { orgs.pop(); pintarOrgs(); }
      };
      res.onmousedown = ev => { const r = ev.target.closest('[data-elegir]'); if (!r) return; ev.preventDefault(); elegir(+r.dataset.elegir); };
      $('#selector-org', c).onclick = ev => {
        const q = ev.target.closest('[data-quitar]');
        if (q && +q.dataset.quitar !== estado.perfil.miembro_id) { orgs.splice(orgs.indexOf(+q.dataset.quitar), 1); pintarOrgs(); }
        buscar.focus();
      };
      pintarOrgs();
      // La especialidad solo aparece en la Capacitación élite
      const fe = $('#form-evento', c);
      const verEsp = () => { $('#campo-especialidad', c).hidden = !TIPOS_EVENTO.find(t => t.nombre === fe.tipo.value)?.especialidad; };
      fe.tipo.onchange = verEsp; verEsp();
      // Máximo 2 horas y los horarios que ya reclamaron otras actividades ese día
      const verOcupados = () => {
        const otros = eventos.filter(o => o.id !== e.id && o.fecha === fe.fecha.value && o.hora).sort((x, y) => x.hora.localeCompare(y.hora));
        $('#horarios-ocupados', c).innerHTML = `Máximo ${MAX_HORAS_EVENTO} horas.` + (otros.length
          ? ` Ya reclamados ese día: ${otros.map(o => `<b>${esc(o.hora)}${o.hora_fin ? '–' + esc(o.hora_fin) : ''}</b>`).join(', ')}.` : ' Ese día no hay otros horarios reclamados.');
      };
      fe.fecha.oninput = verOcupados; verOcupados();
      $('#form-evento', c).onsubmit = async ev => {
        ev.preventDefault(); const f = ev.target;
        if (f.hora.value && f.hora_fin.value && f.hora.value === f.hora_fin.value)
          return aviso('La hora de finalización tiene que ser distinta de la de inicio.', 'error');
        if (f.hora_fin.value && !f.hora.value) return aviso('Poné también la hora de inicio.', 'error');
        const cambiaCuando = !e.id || f.fecha.value !== e.fecha || f.hora.value !== e.hora || (f.hora_fin.value || '') !== (e.hora_fin || '');
        const r = cambiaCuando ? rangoEv(f.fecha.value, f.hora.value, f.hora_fin.value) : null;
        if (r && r[1] - r[0] > MAX_HORAS_EVENTO * 3600e3) return aviso(`Una actividad puede durar como máximo ${MAX_HORAS_EVENTO} horas.`, 'error');
        const choca = r && eventos.find(o => o.id !== e.id && (() => { const x = rangoEv(o.fecha, o.hora, o.hora_fin); return x && x[0] < r[1] && r[0] < x[1]; })());
        if (choca) return aviso(`Ese horario ya está reclamado por "${choca.titulo}" (${choca.hora}${choca.hora_fin ? ' a ' + choca.hora_fin : ''}).`, 'error');
        if (cambiaCuando && new Date(`${f.fecha.value}T${f.hora.value || '23:59'}`) < new Date(Date.now() - 60000))
          return aviso('No se pueden programar eventos en una fecha u hora que ya pasó.', 'error');
        try {
          await api.guardarEvento({ ...(e.id ? { id: e.id } : {}), titulo: f.titulo.value.trim(), fecha: f.fecha.value,
            hora: f.hora.value, hora_fin: f.hora_fin.value || null, tipo: f.tipo.value, descripcion: f.descripcion.value.trim(), organizadores: orgs,
            especialidad: TIPOS_EVENTO.find(t => t.nombre === f.tipo.value)?.especialidad ? (f.especialidad.value || null) : null });
          cerrarModal(); aviso('Actividad guardada.');
          if (!e.id || f.fecha.value !== e.fecha) diaSel = f.fecha.value;
          await cargar();
        } catch (er) { fallo(er); }
      };
      const b = $('[data-borrar]', c);
      if (b) b.onclick = async () => {
        if (!await confirmar('Borrar actividad', `¿Borrar "${e.titulo}"?`, 'Borrar')) return;
        try { await api.borrarEvento(e.id); cerrarModal(); aviso('Actividad borrada.'); await cargar(); } catch (er) { fallo(er); }
      };
    });
  }

  const horaActual = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const unaHoraDespues = h => { const [a, b] = h.split(':').map(Number); return `${pad((a + 1) % 24)}:${pad(b)}`; };
  const nuevo = fecha => ({ titulo: '', fecha, hora: horaActual(), hora_fin: unaHoraDespues(horaActual()), tipo: tiposPropios[0]?.nombre || '', descripcion: '',
    organizadores: estado.perfil.miembro_id ? [estado.perfil.miembro_id] : [] });
  $$('[data-mov]', cont).forEach(b => b.onclick = () => {
    const d = new Date(estado.cal.anio, estado.cal.mes - 1 + +b.dataset.mov, 1);
    if (d.getFullYear() * 12 + d.getMonth() < mesActual()) return;
    estado.cal = { anio: d.getFullYear(), mes: d.getMonth() + 1 }; cargar().catch(fallo);
  });
  $('#cal-hoy').onclick = () => { const d = new Date(); diaSel = fechaISO(d); abierto = null; estado.cal = { anio: d.getFullYear(), mes: d.getMonth() + 1 }; cargar().catch(fallo); };
  // Clic en un día: lo elige y muestra sus actividades a la derecha. Clic en una actividad: además la abre.
  $('#cal').onclick = ev => {
    const dia = ev.target.closest('[data-fecha]'); if (!dia || dia.dataset.fecha < fechaISO(new Date())) return;
    const be = ev.target.closest('[data-evento]');
    diaSel = dia.dataset.fecha;
    abierto = be ? +be.dataset.evento : null;
    $$('.cal-dia.elegido', cont).forEach(x => x.classList.remove('elegido'));
    dia.classList.add('elegido');
    pintarPanel();
    if (window.innerWidth <= 1100) $('#cal-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#cal-panel').onclick = async ev => {
    const ab = ev.target.closest('[data-abrir]');
    if (ab) { abierto = abierto === +ab.dataset.abrir ? null : +ab.dataset.abrir; return pintarPanel(); }
    const ed = ev.target.closest('[data-editar-ev]');
    if (ed) return formulario(eventos.find(e => e.id == ed.dataset.editarEv));
    const bo = ev.target.closest('[data-borrar-ev]');
    if (bo) {
      const e = eventos.find(x => x.id == bo.dataset.borrarEv);
      if (!await confirmar('Borrar actividad', `¿Borrar "${e.titulo}"?`, 'Borrar')) return;
      try { await api.borrarEvento(e.id); abierto = null; aviso('Actividad borrada.'); await cargar(); } catch (er) { fallo(er); }
      return;
    }
    if (ev.target.closest('#cal-nuevo-dia')) formulario(nuevo(diaSel));
  };
  alSalir(cont, api.suscribir('eventos', () => { if ($('#modal-fondo').hidden) cargar().catch(() => {}); }));
  await cargar();
}
