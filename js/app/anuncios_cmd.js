/* Panel de control 21st — Creador de anuncios (Comandancia)
   Comandante en adelante crea, edita, fija y borra los anuncios del Inicio. La base controla el permiso. */

async function vistaAnunciosCmd(cont) {
  let anuncios = await api.listarAnuncios();
  let editando = null;   // id del anuncio que se está editando (null = nuevo)

  cont.innerHTML = `
    <div class="anuncios-cmd">
      <section class="tarjeta">
        <header class="nom-cabecera"><span class="nom-icono">${iconoMenu('anuncios_cmd')}</span>
          <div><h2 id="anc-titulo-form">Nuevo anuncio</h2><p>Sale en el Inicio. Los fijados van primero.</p></div></header>
        <form id="form-anc">
          <label class="campo"><span>Título</span><input name="titulo" maxlength="120" required autocomplete="off"></label>
          <div class="fila-campos">
            <label class="campo"><span>Etiqueta <small class="tenue">(opcional, ej. EVENTOS)</small></span><input name="etiqueta" maxlength="30" autocomplete="off"></label>
            <label class="campo"><span>Firma</span><input name="autor_nombre" maxlength="60" placeholder="Comandancia 21st" autocomplete="off"></label>
          </div>
          <label class="campo"><span>Bajada <small class="tenue">(opcional; una frase debajo del título)</small></span><input name="bajada" maxlength="200" autocomplete="off"></label>
          <div class="campo"><span>Fondo del banner <small class="tenue">(más adelante, fotos)</small></span>
            <div class="anc-fondos" id="anc-fondos">${Object.entries(FONDOS_ANUNCIO).map(([k, f]) =>
              `<button type="button" data-fondo="${k}" title="${f.nombre}" aria-label="${f.nombre}" style="background:${f.fondo}"></button>`).join('')}</div></div>
          <label class="campo"><span>Texto</span><textarea name="cuerpo" rows="9" maxlength="5000"></textarea></label>
          <label class="interruptor chico"><input type="checkbox" name="fijado"> Fijar arriba</label>
          <div class="deb-acciones">
            <button class="btn primario" id="anc-guardar">Publicar</button>
            <button type="button" class="btn" id="anc-cancelar" hidden>Cancelar edición</button>
          </div>
        </form>
      </section>
      <div class="anuncios-cmd-lado">
        <section class="tarjeta"><h3>Vista previa</h3><div id="anc-previa"></div>
          <p class="ayuda-campo">En el Inicio el anuncio se ve igual que ahora; tocándolo se abre así, en grande.</p></section>
        <section class="tarjeta"><h3>Publicados</h3><div id="anc-lista"></div></section>
      </div>
    </div>`;

  const f = $('#form-anc');
  let fondo = 'carmesi';
  const datos = () => ({ titulo: f.titulo.value, etiqueta: f.etiqueta.value.trim().toUpperCase(), bajada: f.bajada.value.trim(),
    autor_nombre: f.autor_nombre.value.trim(), cuerpo: f.cuerpo.value, fijado: f.fijado.checked, fondo });
  function pintarPrevia() {
    $$('#anc-fondos [data-fondo]').forEach(b => b.classList.toggle('activo', b.dataset.fondo === fondo));
    $('#anc-previa').innerHTML = bannerAnuncio(datos(), true);
  }
  f.addEventListener('input', pintarPrevia);
  $('#anc-fondos').onclick = ev => { const b = ev.target.closest('[data-fondo]'); if (b) { fondo = b.dataset.fondo; pintarPrevia(); } };

  function cargar(a) {
    editando = a?.id ?? null;
    f.titulo.value = a?.titulo || ''; f.etiqueta.value = a?.etiqueta || ''; f.bajada.value = a?.bajada || '';
    f.autor_nombre.value = a?.autor_nombre || ''; f.cuerpo.value = a?.cuerpo || ''; f.fijado.checked = !!a?.fijado;
    fondo = FONDOS_ANUNCIO[a?.fondo] ? a.fondo : 'carmesi';
    $('#anc-titulo-form').textContent = a ? 'Editar anuncio' : 'Nuevo anuncio';
    $('#anc-guardar').textContent = a ? 'Guardar cambios' : 'Publicar';
    $('#anc-cancelar').hidden = !a;
    pintarPrevia(); pintarLista();
  }
  $('#anc-cancelar').onclick = () => cargar(null);

  function pintarLista() {
    anuncios.forEach(a => ANUNCIOS_VISTOS.set(a.id, a));
    $('#anc-lista').innerHTML = anuncios.length ? anuncios.map(a => `
      <div class="anc-item${a.id === editando ? ' activo' : ''}">
        <span class="anc-muestra" style="background:${fondoAnuncio(a)}"></span>
        <div class="anc-item-txt"><strong>${a.fijado ? '📌 ' : ''}${esc(a.titulo)}</strong><span class="tenue">${fechaAnuncio(a)}</span></div>
        <button type="button" class="btn-link" data-anuncio="${a.id}">Ver</button>
        <button type="button" class="btn-link" data-editar="${a.id}">Editar</button>
        <button type="button" class="btn-link peligro" data-borrar="${a.id}">Borrar</button>
      </div>`).join('') : '<div class="vacio-chico">Todavía no hay anuncios.</div>';
  }
  $('#anc-lista').onclick = async ev => {
    const e = ev.target.closest('[data-editar]'), b = ev.target.closest('[data-borrar]');
    if (e) { cargar(anuncios.find(a => a.id === +e.dataset.editar)); f.titulo.focus(); return; }
    if (!b) return;
    const a = anuncios.find(x => x.id === +b.dataset.borrar);
    if (!await confirmar('Borrar anuncio', `¿Borrar "${a.titulo}"? Deja de verse en el Inicio. No se puede deshacer.`, 'Borrar')) return;
    try {
      await api.borrarAnuncio(a.id); anuncios = anuncios.filter(x => x.id !== a.id);
      aviso('Anuncio borrado.'); if (editando === a.id) cargar(null); else pintarLista();
    } catch (er) { fallo(er); }
  };

  f.onsubmit = async ev => {
    ev.preventDefault();
    const d = datos(); d.titulo = d.titulo.trim();
    if (!d.titulo) return aviso('Poné el título.', 'error');
    const btn = $('#anc-guardar'); btn.disabled = true;
    try {
      const g = await api.guardarAnuncio(editando ? { id: editando, ...d } : d);
      anuncios = [g, ...anuncios.filter(a => a.id !== g.id)].sort((a, b) => b.fijado - a.fijado || String(b.creado_en).localeCompare(String(a.creado_en)));
      aviso(editando ? 'Anuncio actualizado.' : 'Anuncio publicado. Ya se ve en el Inicio.');
      cargar(null);
    } catch (er) { fallo(er); }
    finally { btn.disabled = false; }
  };

  cargar(null);
}
