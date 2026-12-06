/* Panel de control 21st — Reglamento */

/* ============================================================ REGLAMENTO */
// Cada sección es una fila de la tabla "reglamento": datos = { titulo, texto }
async function vistaReglamento(cont) {
  let secciones = await api.listarReglamento();
  const editable = puedeEditar();

  // Índice fijo a la izquierda (salta a cada sección) y las normas a la derecha
  cont.innerHTML = `
    <div class="regl-layout">
      <aside class="regl-indice tarjeta">
        <h3>Secciones</h3>
        <nav id="regl-indice"></nav>
        <a class="link-suave regl-cal" href="#/calendario">Ir al calendario →</a>
        ${editable ? `<button class="btn chico" id="btn-seccion">+ Agregar sección</button>
          <p class="ayuda" style="margin:0">Las secciones con 🔒 no se pueden editar ni borrar hasta desbloquearlas.</p>` : ''}
      </aside>
      <div id="lista-reglamento" class="reglamento"></div>
    </div>`;

  // "Puntualidad: respetar…" → la etiqueta en negrita
  const conEtiqueta = t => { const m = /^([^:]{2,40}):\s+(.*)$/.exec(t); return m ? `<strong>${esc(m[1])}:</strong> ${esc(m[2])}` : esc(t); };
  // Texto con formato simple: líneas con "•" o "-" se muestran como viñetas; ``` como bloque de código
  function formatear(texto) {
    const lineas = String(texto || '').split('\n');
    let html = '', lista = false, codigo = false;
    for (const l of lineas) {
      if (l.trim().startsWith('```')) {
        if (lista) { html += '</ul>'; lista = false; }
        html += codigo ? '</pre>' : '<pre class="bloque-codigo">'; codigo = !codigo; continue;
      }
      if (codigo) { html += esc(l) + '\n'; continue; }
      const vin = /^\s*[•\-–]\s+(.*)/.exec(l);
      if (vin) { if (!lista) { html += '<ul>'; lista = true; } html += `<li>${conEtiqueta(vin[1])}</li>`; continue; }
      if (lista) { html += '</ul>'; lista = false; }
      const nota = /^(Ejemplo|Importante|Metas grupales)\s*:\s*(.*)$/i.exec(l.trim());
      html += !l.trim() ? '' : nota ? `<p class="regl-nota"><strong>${esc(nota[1])}:</strong> ${esc(nota[2])}</p>` : `<p>${esc(l)}</p>`;
    }
    if (lista) html += '</ul>';
    if (codigo) html += '</pre>';
    return html;
  }

  function pintar() {
    $('#regl-indice').innerHTML = secciones.map((s, i) => `<a href="#" data-ir="${s.id}"><span class="regl-n">${i + 1}</span>${esc(s.datos?.titulo || 'Sin título')}</a>`).join('');
    $('#lista-reglamento').innerHTML = secciones.length ? secciones.map((s, i) => `
      <section class="tarjeta seccion-reglamento ${s.bloqueado ? 'bloqueada' : ''}" data-id="${s.id}" id="regl-${s.id}">
        <header>
          <h3><span class="regl-n">${i + 1}</span>${esc(s.datos?.titulo || 'Sin título')}${s.bloqueado ? ' <span class="regl-candado" title="Bloqueada">🔒</span>' : ''}</h3>
          ${editable ? `<div class="regl-acciones">
            <button class="btn chico" data-subir title="Subir" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button class="btn chico" data-bajar title="Bajar" ${i === secciones.length - 1 ? 'disabled' : ''}>↓</button>
            <button class="btn chico" data-bloq title="${s.bloqueado ? 'Desbloquear' : 'Bloquear'}">${s.bloqueado ? '🔓' : '🔒'}</button>
            <button class="btn chico" data-editar ${s.bloqueado ? 'disabled' : ''}>Editar</button>
            <button class="btn chico peligro" data-borrar title="Borrar" ${s.bloqueado ? 'disabled' : ''}>✕</button>
          </div>` : ''}
        </header>
        <div class="texto-reglamento">${formatear(s.datos?.texto)}</div>
      </section>`).join('') : '<div class="vacio">Todavía no hay secciones en el reglamento.</div>';
  }
  $('#regl-indice').onclick = ev => {
    const a = ev.target.closest('[data-ir]'); if (!a) return;
    ev.preventDefault();
    $(`#regl-${a.dataset.ir}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  function editar(s = { datos: { titulo: '', texto: '' } }) {
    abrirModal(s.id ? 'Editar sección' : 'Nueva sección', `
      <form id="form-seccion">
        <label class="campo"><span>Título</span><input name="titulo" required maxlength="120" value="${esc(s.datos?.titulo)}"></label>
        <label class="campo"><span>Texto</span><textarea name="texto" rows="12" style="min-height:240px">${esc(s.datos?.texto)}</textarea></label>
        <p class="ayuda" style="margin:-6px 0 12px">Empezá una línea con "• " para hacer una viñeta. Encerrá un ejemplo entre líneas con \`\`\` para mostrarlo como formato.</p>
        <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button></div>
      </form>`, c => {
      $('[data-cancelar]', c).onclick = cerrarModal;
      $('#form-seccion', c).onsubmit = async ev => {
        ev.preventDefault();
        const f = ev.target, datos = { titulo: f.titulo.value.trim(), texto: f.texto.value.replace(/\s+$/, '') };
        try {
          if (s.id) Object.assign(s, await api.guardarFilaReglamento({ id: s.id, datos }));
          else secciones.push(await api.guardarFilaReglamento({ orden: (secciones.at(-1)?.orden || 0) + 1, datos, bloqueado: false }));
          cerrarModal(); pintar(); aviso('Sección guardada.');
        } catch (e) { fallo(e); }
      };
    });
  }

  async function mover(s, dir) {
    const i = secciones.indexOf(s), j = i + dir;
    if (j < 0 || j >= secciones.length) return;
    const otra = secciones[j];
    try {
      const [a, b] = [s.orden, otra.orden === s.orden ? s.orden + dir : otra.orden];
      Object.assign(s, await api.guardarFilaReglamento({ id: s.id, orden: b }));
      Object.assign(otra, await api.guardarFilaReglamento({ id: otra.id, orden: a }));
      secciones.sort((x, y) => x.orden - y.orden || x.id - y.id); pintar();
    } catch (e) { fallo(e); }
  }

  $('#lista-reglamento').onclick = async ev => {
    const sec = ev.target.closest('[data-id]'); if (!sec) return;
    const s = secciones.find(x => x.id == sec.dataset.id);
    if (ev.target.closest('[data-editar]')) editar(s);
    else if (ev.target.closest('[data-subir]')) mover(s, -1);
    else if (ev.target.closest('[data-bajar]')) mover(s, 1);
    else if (ev.target.closest('[data-bloq]')) {
      try { Object.assign(s, await api.guardarFilaReglamento({ id: s.id, bloqueado: !s.bloqueado })); pintar(); } catch (e) { fallo(e); }
    } else if (ev.target.closest('[data-borrar]')) {
      if (!await confirmar('Borrar sección', `¿Borrar la sección "${s.datos?.titulo}"?`, 'Borrar')) return;
      try { await api.borrarFilaReglamento(s.id); secciones = secciones.filter(x => x !== s); pintar(); } catch (e) { fallo(e); }
    }
  };
  if (editable) $('#btn-seccion').onclick = () => editar();
  alSalir(cont, api.suscribir('reglamento', async () => {
    if (!$('#modal-fondo').hidden) return;
    try { secciones = await api.listarReglamento(); pintar(); } catch {}
  }));
  pintar();
}
