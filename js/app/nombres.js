/* Panel de control 21st — Cambios de nombre */

/* ============================================================ CAMBIOS DE NOMBRE
   Un buscador con desplegable. Solo se puede elegir a quien está en vigor: élites y de SGT en adelante activos en la
   Legión, o quien figura en la BU en el último mes registrado. Las planillas apuntan a la persona, así que muestran el
   nombre nuevo solas. La base anota cada cambio (cambios_nombre). */
async function vistaNombres(cont) {
  const [personas, plantel, cambios0, perfiles] = await Promise.all([api.listarPersonas(),
    api.listarPlantelBU(), api.listarCambiosNombre(), api.listarPerfiles().catch(() => [])]);
  if (!cont.isConnected) return;
  const hoy = new Date(), idsBU = idsBUDelMes(plantel, hoy.getFullYear(), hoy.getMonth() + 1);
  let cambios = cambios0, elegido = null, visibles = [], marcado = -1;
  const deLegion = m => !m.tropa && m.activo && esDeLegion(m);
  const lista = () => ordenarMiembros(personas.filter(m => deLegion(m) || idsBU.has(m.id)));
  const grupos = [['Legión', deLegion], ['Tropas de la BU', m => !deLegion(m)]];
  // Los élites que no llegan a Sargento se muestran por su especialización
  const rango = m => ELITES[m.elite] && indiceRango(m.grado) < indiceRango(RANGO_MIN_MIEMBROS) ? m.elite : m.grado || '—';
  const quien = uid => {
    const p = perfiles.find(x => x.id === uid), m = p && personas.find(x => x.id === p.miembro_id);
    return m ? `${m.grado} ${m.nombre}` : p?.nombre || '—';
  };
  // Según tu rango: hasta SGTM, de Subteniente en adelante · de Subteniente para arriba, de Capitán en adelante (la base lo vuelve a controlar)
  const esOficial = m => ['oficiales', 'comandantes'].includes(categoriaDeRango(m.grado));
  const puedoCambiar = m => estado.perfil.rango >= (esOficial(m) ? 5 : 4);
  cont.innerHTML = `<div class="nom-pagina">
    <section class="tarjeta nom-tarjeta">
      <header class="nom-cabecera"><span class="nom-icono">${iconoMenu('nombres')}</span>
        <div><h2>Cambiar un nombre</h2><p>El nombre nuevo se actualiza en toda la web, también en Actividad BU.</p></div></header>
      ${estado.perfil.rango >= 4 ? `<div class="campo"><span>Persona</span>
        <div class="nom-combo">
          <input class="entrada" id="nom-buscar" placeholder="Buscá por nombre o rango, o abrí la lista" autocomplete="off"
            role="combobox" aria-expanded="false" aria-controls="nom-opciones" aria-label="Persona">
          <button type="button" id="nom-abrir" tabindex="-1" aria-label="Ver todos">▾</button>
          <div class="nom-opciones" id="nom-opciones" role="listbox" hidden></div>
        </div></div>
      <form id="nom-form" hidden></form>` : '<p class="nom-bloqueado">Los nombres los pueden cambiar los oficiales, de Subteniente en adelante.</p>'}
    </section>
    <section class="tarjeta nom-tarjeta"><div class="nom-hist-cab"><h3>Últimos cambios</h3></div><div id="nom-cambios"></div></section></div>`;
  const buscar = $('#nom-buscar', cont), ops = $('#nom-opciones', cont), form = $('#nom-form', cont);
  const etiqueta = m => `${rango(m)} ${m.nombre}`;

  function pintarOpciones(texto) {
    const t = normNombreAsc(texto);
    const coinciden = lista().filter(m => puedoCambiar(m) && normNombreAsc(`${rango(m)} ${m.grado} ${m.nombre} ${antesDe(m).join(' ')} ${tieneNombreIconico(m) ? m.nombre_iconico : ''}`).includes(t));
    visibles = grupos.flatMap(([, es]) => coinciden.filter(es));
    marcado = t && visibles.length ? 0 : -1;
    ops.innerHTML = visibles.length ? grupos.map(([titulo, es]) => {
      const g = coinciden.filter(es);
      return g.length ? `<div class="nom-grupo">${titulo}</div>` + g.map(m => `<div class="nom-op" role="option" data-id="${m.id}">
        <span class="nom-rango">${esc(rango(m))}</span><span class="nom-nombre">${esc(m.nombre)}${tieneNombreIconico(m) ? ` <small class="tenue">(${esc(m.nombre_iconico)})</small>` : ''}${antesDe(m).length ? ` <small class="tenue">antes ${esc(antesDe(m).join(', '))}</small>` : ''}</span>
        ${idsBU.has(m.id) ? '<span class="etiqueta">BU</span>' : ''}</div>`).join('') : '';
    }).join('') : '<div class="vacio-chico">No hay nadie con ese nombre.</div>';
    marcar();
  }
  function marcar() {
    $$('.nom-op', ops).forEach(o => o.classList.toggle('marcada', +o.dataset.id === visibles[marcado]?.id));
    $('.nom-op.marcada', ops)?.scrollIntoView({ block: 'nearest' });
  }
  function abrir(texto) { pintarOpciones(texto); ops.hidden = false; buscar.setAttribute('aria-expanded', 'true'); }
  function cerrar() { ops.hidden = true; buscar.setAttribute('aria-expanded', 'false'); buscar.value = elegido ? etiqueta(elegido) : buscar.value; }
  function elegir(m) {
    elegido = m; cerrar();
    form.hidden = false;
    form.innerHTML = `<label class="campo"><span>Nombre nuevo</span>
        <input class="entrada" name="nombre" value="${esc(m.nombre)}" maxlength="60" required autocomplete="off"></label>
      <div class="nom-vista"><span>${esc(etiqueta(m))}</span> → <strong id="nom-vista"></strong></div>
      ${antesDe(m).length ? `<p class="nom-antes">Nombres anteriores: ${esc(antesDe(m).join(', '))}</p>` : ''}
      <div class="nom-pie">
        <button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button></div>`;
    const ver = () => { $('#nom-vista', form).textContent = `${rango(m)} ${form.elements.nombre.value.replace(/\s+/g, ' ').trim()}`; };
    form.elements.nombre.oninput = ver; ver();
    form.elements.nombre.select();
  }
  function limpiar() { elegido = null; buscar.value = ''; form.hidden = true; form.innerHTML = ''; }

  pintarCambios();
  if (!buscar) return;   // sin permiso: solo el historial
  buscar.onfocus = () => { buscar.select(); abrir(elegido ? '' : buscar.value); };
  buscar.onclick = () => { if (ops.hidden) abrir(elegido ? '' : buscar.value); };
  buscar.oninput = () => { elegido = null; form.hidden = true; abrir(buscar.value); };
  buscar.onblur = () => cerrar();
  buscar.onkeydown = ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (ops.hidden) return abrir(elegido ? '' : buscar.value);
      marcado = Math.max(0, Math.min(visibles.length - 1, marcado + (ev.key === 'ArrowDown' ? 1 : -1))); marcar();
    } else if (ev.key === 'Enter') { ev.preventDefault(); if (!ops.hidden && visibles[marcado]) elegir(visibles[marcado]); }
    else if (ev.key === 'Escape') cerrar();
  };
  // mousedown: antes de que el buscador pierda el foco y se cierre la lista
  ops.onmousedown = ev => ev.preventDefault();
  ops.onclick = ev => { const o = ev.target.closest('.nom-op'); if (o) elegir(personas.find(m => m.id === +o.dataset.id)); };
  $('#nom-abrir', cont).onmousedown = ev => { ev.preventDefault(); if (!ops.hidden) return cerrar(); buscar.focus(); if (ops.hidden) abrir(''); };

  form.onclick = ev => { if (ev.target.closest('[data-cancelar]')) limpiar(); };
  form.onsubmit = async ev => {
    ev.preventDefault();
    const m = elegido; if (!m) return;
    const nombre = form.elements.nombre.value.replace(/\s+/g, ' ').trim();
    if (!nombre) return aviso('Escribí el nombre nuevo.', 'error');
    if (nombre === m.nombre) return aviso('Es el nombre que ya tiene.', 'error');
    const otro = personas.find(x => x.id !== m.id && x.activo && normNombreAsc(x.nombre) === normNombreAsc(nombre));
    if (otro && !await confirmar('Nombre repetido', `Ya está ${otro.grado} ${otro.nombre}. Con dos personas con el mismo nombre, los informes pueden quedar dudosos. ¿Cambiarlo igual?`, 'Cambiar')) return;
    const boton = $('.btn.primario', form); boton.disabled = true;
    try {
      const antes = m.nombre;
      await api.cambiarNombre(m, nombre);
      m.nombres_anteriores = [antes, ...antesDe(m).filter(x => x !== antes && x !== nombre)].slice(0, 2);   // igual que la base
      m.nombre = nombre;
      aviso(`${antes} ahora es ${nombre}.${idsBU.has(m.id) ? ' También en Actividad BU.' : ''}`);
      limpiar();
      cambios = await api.listarCambiosNombre();
      if (cont.isConnected) pintarCambios();
    } catch (e) { boton.disabled = false; fallo(e); }
  };
  function pintarCambios() {
    $('#nom-cambios', cont).innerHTML = cambios.length ? cambios.slice(0, 30).map(x => `<div class="nom-cambio">
        <div><span class="tenue">${esc(x.grado)}</span> <s>${esc(x.anterior)}</s> → <strong>${esc(x.nuevo)}</strong></div>
        <small class="tenue">${esc(quien(x.cambiado_por))} · ${new Date(x.cambiado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}</small></div>`).join('')
      : '<div class="vacio-chico">Todavía no hay cambios.</div>';
  }
}
// Los últimos 2 nombres que tuvo una persona (el más nuevo primero)
const antesDe = m => m.nombres_anteriores || [];
const tieneNombreIconico = m => !!m.nombre_iconico && m.nombre_iconico !== 'No';
