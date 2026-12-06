/* Panel de control 21st — Creador de anuncios (Comandancia)
   Comandante en adelante crea, edita y borra los anuncios del Inicio (el último publicado sale primero). La base controla el permiso.
   El banner lleva un fondo de color o una foto subida desde la compu; el texto se escribe con un editor con formato (HTML). */

/* Achica la foto antes de subirla (máx. 1600×1000) para que cargue rápido */
async function achicarFoto(archivo, anchoMax = 1600, altoMax = 1000) {
  const bmp = await createImageBitmap(archivo);
  const k = Math.min(1, anchoMax / bmp.width, altoMax / bmp.height);
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const webp = await new Promise(r => c.toBlob(r, 'image/webp', 0.85));
  return webp?.type === 'image/webp' ? webp : await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
}

/* Editor con formato, sencillo, como el de un foro: barra arriba y el texto se ve tal cual queda.
   El botón </> muestra el código HTML (se puede usar CSS en style="..."). Todo pasa por limpiarHtmlAnuncio. */
const ICONOS_EDITOR = {
  ul: '<circle cx="5" cy="7" r="1.3"/><circle cx="5" cy="12" r="1.3"/><circle cx="5" cy="17" r="1.3"/><path d="M9 7h11M9 12h11M9 17h11"/>',
  ol: '<path d="M4 5h1.5v4M4 9h3M4 14.5c0-1 2.8-1.2 2.8.3 0 1-2.8 2.2-2.8 3.2h3M10 7h10M10 12h10M10 17h10"/>',
  izq: '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>', centro: '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>', der: '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  linea: '<path d="M4 12h16"/>', limpiar: '<path d="M6 5h12M12 5l-3 14M15 15l5 5M20 15l-5 5"/>',
};
const icoEd = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONOS_EDITOR[k]}</svg>`;
function crearEditorRico(raiz) {
  raiz.innerHTML = `
    <div class="er-barra" role="toolbar" aria-label="Formato del texto">
      <select data-bloque title="Estilo del párrafo" aria-label="Estilo del párrafo">
        <option value="p">Normal</option><option value="h2">Título</option><option value="h3">Subtítulo</option><option value="blockquote">Cita</option></select>
      <span class="er-sep"></span>
      <button type="button" data-cmd="bold" title="Negrita (Ctrl+B)"><b>B</b></button>
      <button type="button" data-cmd="italic" title="Cursiva (Ctrl+I)"><i>I</i></button>
      <button type="button" data-cmd="underline" title="Subrayado (Ctrl+U)"><u>U</u></button>
      <button type="button" data-cmd="strikeThrough" title="Tachado"><s>S</s></button>
      <span class="er-sep"></span>
      <label class="er-color" title="Color de la letra"><span>A</span><input type="color" data-color="foreColor" value="#ef4444"></label>
      <label class="er-color resaltar" title="Resaltar"><span>A</span><input type="color" data-color="hiliteColor" value="#facc15"></label>
      <span class="er-sep"></span>
      <button type="button" data-cmd="insertUnorderedList" title="Lista con viñetas">${icoEd('ul')}</button>
      <button type="button" data-cmd="insertOrderedList" title="Lista numerada">${icoEd('ol')}</button>
      <span class="er-sep"></span>
      <button type="button" data-cmd="justifyLeft" title="Alinear a la izquierda">${icoEd('izq')}</button>
      <button type="button" data-cmd="justifyCenter" title="Centrar">${icoEd('centro')}</button>
      <button type="button" data-cmd="justifyRight" title="Alinear a la derecha">${icoEd('der')}</button>
      <span class="er-sep"></span>
      <button type="button" data-link title="Enlace">${icoEd('link')}</button>
      <button type="button" data-cmd="insertHorizontalRule" title="Línea separadora">${icoEd('linea')}</button>
      <button type="button" data-cmd="removeFormat" title="Quitar formato">${icoEd('limpiar')}</button>
      <button type="button" data-html class="er-html" title="Ver y editar el código HTML (con CSS)">&lt;/&gt;</button>
    </div>
    <div class="er-area anuncio-cuerpo" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Texto del anuncio"></div>
    <textarea class="er-codigo mono" hidden spellcheck="false" aria-label="Código HTML del anuncio"></textarea>`;
  const area = raiz.querySelector('.er-area'), codigo = raiz.querySelector('.er-codigo'), barra = raiz.querySelector('.er-barra');
  let rango = null;   // última selección dentro del texto (los colores y el estilo le roban el foco)
  document.addEventListener('selectionchange', () => {
    const s = getSelection(); if (s.rangeCount && area.contains(s.anchorNode)) rango = s.getRangeAt(0).cloneRange();
  });
  const volver = () => { area.focus(); if (rango) { const s = getSelection(); s.removeAllRanges(); s.addRange(rango); } };
  const hacer = (cmd, valor = null) => {
    if (!codigo.hidden) return;
    volver(); document.execCommand('styleWithCSS', false, true); document.execCommand(cmd, false, valor);
    area.dispatchEvent(new Event('input', { bubbles: true }));
  };
  barra.addEventListener('mousedown', ev => { if (ev.target.closest('button')) ev.preventDefault(); });   // no sacar el foco del texto
  barra.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.cmd) return hacer(b.dataset.cmd);
    if (b.hasAttribute('data-link')) {
      const u = prompt('Dirección del enlace (https://...)', 'https://'); if (!u || !/^https?:\/\/\S+$/i.test(u.trim())) return;
      return hacer('createLink', u.trim());
    }
    if (b.hasAttribute('data-html')) {
      const verCodigo = codigo.hidden;
      if (verCodigo) codigo.value = limpiarHtmlAnuncio(area.innerHTML).replace(/(<\/(p|h\d|li|ul|ol|blockquote|div)>|<br>|<hr>)/g, '$1\n');
      else area.innerHTML = limpiarHtmlAnuncio(codigo.value);
      codigo.hidden = !verCodigo; area.hidden = verCodigo; b.classList.toggle('activo', verCodigo);
      barra.querySelectorAll('button:not([data-html]), select, input').forEach(x => x.disabled = verCodigo);
      (verCodigo ? codigo : area).focus();
    }
  });
  barra.querySelector('[data-bloque]').addEventListener('change', ev => { hacer('formatBlock', ev.target.value); ev.target.value = 'p'; });
  barra.querySelectorAll('[data-color]').forEach(i => i.addEventListener('input', () => hacer(i.dataset.color, i.value)));
  // Lo pegado de otro lado entra limpio (sin estilos raros ni scripts)
  area.addEventListener('paste', ev => {
    const h = ev.clipboardData?.getData('text/html'); if (!h) return;
    ev.preventDefault(); document.execCommand('insertHTML', false, limpiarHtmlAnuncio(h));
  });
  return {
    html() {
      const h = limpiarHtmlAnuncio(codigo.hidden ? area.innerHTML : codigo.value);
      const d = new DOMParser().parseFromString(h, 'text/html').body;
      return d.textContent.trim() || d.querySelector('img, hr') ? h : '';
    },
    poner(h) {
      area.innerHTML = h ? limpiarHtmlAnuncio(h) : ''; codigo.value = ''; rango = null;
      if (!codigo.hidden) raiz.querySelector('[data-html]').click();
    },
  };
}

async function vistaAnunciosCmd(cont) {
  let [anuncios, df] = await Promise.all([api.listarAnuncios(), datosFirmas().catch(() => null)]);
  let editando = null;   // id del anuncio que se está editando (null = nuevo)
  let firmaOriginal = null;   // al editar uno firmado por otra persona, se puede mantener su firma
  let fondo = 'carmesi';
  let foto = null;          // foto elegida para el banner (null = fondo de color)
  let fotoGuardada = null;  // la foto que ya tenía el anuncio que se edita
  let fotoNueva = null;     // { blob, url } subida desde la compu, todavía sin guardar
  const miId = estado.perfil.miembro_id, yo = miId ? df?.porId.get(miId) : null;
  const nombreDe = id => { const m = df?.porId.get(id); return m ? `${m.grado} ${m.nombre}` : 'otra persona'; };

  cont.innerHTML = `
    <div class="anuncios-cmd">
      <section class="tarjeta">
        <header class="nom-cabecera"><span class="nom-icono">${iconoMenu('anuncios_cmd')}</span>
          <div><h2 id="anc-titulo-form">Nuevo anuncio</h2><p>Sale en el Inicio. El último publicado va primero.</p></div></header>
        <form id="form-anc">
          <label class="campo"><span>Título</span><input name="titulo" maxlength="120" required autocomplete="off"></label>
          <div class="fila-campos">
            <label class="campo"><span>Etiqueta <small class="tenue">(opcional, ej. EVENTOS)</small></span><input name="etiqueta" maxlength="30" autocomplete="off"></label>
            <label class="campo"><span>Firmar como</span><select name="firma"></select></label>
          </div>
          <label class="campo"><span>Subtítulo <small class="tenue">(opcional; una frase debajo del título)</small></span><input name="bajada" maxlength="200" autocomplete="off"></label>
          <div class="campo"><span>Foto del anuncio</span>
            <div class="anc-fondos" id="anc-fondos">${Object.entries(FONDOS_ANUNCIO).map(([k, f]) =>
              `<button type="button" data-fondo="${k}" title="${f.nombre}" aria-label="${f.nombre}" style="background:${f.fondo}"></button>`).join('')}<span id="anc-foto-propia"></span><button type="button" class="anc-mas" id="anc-mas" title="Subir una foto desde tu computadora" aria-label="Subir una foto desde tu computadora">+</button></div>
            <input type="file" id="anc-archivo" accept="image/jpeg,image/png,image/webp" hidden>
            <span class="ayuda-campo">Tocá <b>+</b> para subir una foto desde tu computadora (JPG, PNG o WebP). Se acomoda sola al banner.</span></div>
          <div class="campo"><span>Texto</span><div class="editor-rico" id="anc-editor"></div></div>
          <div class="deb-acciones">
            <button class="btn primario" id="anc-guardar">Publicar</button>
            <button type="button" class="btn" id="anc-cancelar" hidden>Cancelar edición</button>
          </div>
        </form>
      </section>
      <div class="anuncios-cmd-lado">
        <section class="tarjeta"><h3>Vista previa</h3><div id="anc-previa"></div>
          <p class="ayuda-campo">Así se ve el banner. En el Inicio sale con el principio del texto; tocándolo se abre en grande.</p></section>
        <section class="tarjeta"><h3>Publicados</h3><div id="anc-lista"></div></section>
      </div>
    </div>`;

  const f = $('#form-anc');
  const editor = crearEditorRico($('#anc-editor'));
  const datos = () => ({ titulo: f.titulo.value, etiqueta: f.etiqueta.value.trim().toUpperCase(), bajada: f.bajada.value.trim(),
    autor_miembro: f.firma.value === 'propia' ? miId : f.firma.value === 'original' ? firmaOriginal : null,
    autor_nombre: f.firma.value === 'propia' && yo ? `${yo.grado} ${yo.nombre}` : f.firma.value === 'original' ? nombreDe(firmaOriginal) : 'Comandancia 21st',
    fondo, foto });
  function pintarPrevia() {
    $$('#anc-fondos [data-fondo]').forEach(b => b.classList.toggle('activo', !foto && b.dataset.fondo === fondo));
    $('#anc-foto-propia [data-foto]')?.classList.toggle('activo', !!foto);
    const d = datos();
    $('#anc-previa').innerHTML = bannerAnuncio(d, true) + `<div class="anuncio-ampliado-meta">${firmaAnuncio(d, df)}<span>${fechaAnuncio(d)}</span></div>`;
  }
  // La miniatura de la foto (la nueva o la que ya tenía) queda al lado de los colores para volver a elegirla
  function pintarFotoPropia() {
    const u = fotoNueva?.url || fotoGuardada;
    $('#anc-foto-propia').innerHTML = u ? `<button type="button" data-foto title="Tu foto" aria-label="Tu foto" style="background:url('${u}') center / cover"></button>` : '';
    pintarPrevia();
  }
  f.addEventListener('input', ev => { if (!ev.target.closest('.editor-rico')) pintarPrevia(); });
  $('#anc-fondos').onclick = ev => {
    const b = ev.target.closest('[data-fondo]'), p = ev.target.closest('[data-foto]');
    if (b) { fondo = b.dataset.fondo; foto = null; pintarPrevia(); }
    if (p) { foto = fotoNueva?.url || fotoGuardada; pintarPrevia(); }
  };
  $('#anc-mas').onclick = () => $('#anc-archivo').click();
  $('#anc-archivo').onchange = async () => {
    const arch = $('#anc-archivo').files[0]; $('#anc-archivo').value = '';
    if (!arch) return;
    if (!/^image\//.test(arch.type)) return aviso('Elegí una imagen (JPG, PNG o WebP).', 'error');
    try {
      const blob = await achicarFoto(arch);
      if (fotoNueva) URL.revokeObjectURL(fotoNueva.url);
      fotoNueva = { blob, url: URL.createObjectURL(blob) }; foto = fotoNueva.url;
      pintarFotoPropia();
    } catch { aviso('No pude abrir esa imagen. Probá con otra.', 'error'); }
  };

  function cargar(a) {
    editando = a?.id ?? null;
    f.titulo.value = a?.titulo || ''; f.etiqueta.value = a?.etiqueta || ''; f.bajada.value = a?.bajada || '';
    firmaOriginal = a?.autor_miembro && a.autor_miembro !== miId ? a.autor_miembro : null;
    f.firma.innerHTML = '<option value="comandancia">Comandancia 21st</option>'
      + (yo ? `<option value="propia">${esc(yo.grado)} ${esc(yo.nombre)} (vos)</option>` : '')
      + (firmaOriginal ? `<option value="original">${esc(nombreDe(firmaOriginal))} (firma actual)</option>` : '');
    f.firma.value = firmaOriginal ? 'original' : a?.autor_miembro && yo ? 'propia' : 'comandancia';
    editor.poner(a ? cuerpoAnuncioHtml(a.cuerpo) : '');
    fondo = FONDOS_ANUNCIO[a?.fondo] ? a.fondo : 'carmesi';
    if (fotoNueva) { URL.revokeObjectURL(fotoNueva.url); fotoNueva = null; }
    fotoGuardada = fotoAnuncio(a || {}) || null; foto = fotoGuardada;
    $('#anc-titulo-form').textContent = a ? 'Editar anuncio' : 'Nuevo anuncio';
    $('#anc-guardar').textContent = a ? 'Guardar cambios' : 'Publicar';
    $('#anc-cancelar').hidden = !a;
    pintarFotoPropia(); pintarLista();
  }
  $('#anc-cancelar').onclick = () => cargar(null);

  function pintarLista() {
    anuncios.forEach(a => ANUNCIOS_VISTOS.set(a.id, a));
    $('#anc-lista').innerHTML = anuncios.length ? anuncios.map(a => `
      <div class="anc-item${a.id === editando ? ' activo' : ''}">
        <span class="anc-muestra" style="background:${fondoAnuncio(a)}"></span>
        <div class="anc-item-txt"><strong>${esc(a.titulo)}</strong><span class="tenue">${fechaAnuncio(a)}</span></div>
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
      if (a.foto) api.borrarFotoAnuncio(a.foto).catch(() => {});
      aviso('Anuncio borrado.'); if (editando === a.id) cargar(null); else pintarLista();
    } catch (er) { fallo(er); }
  };

  f.onsubmit = async ev => {
    ev.preventDefault();
    const d = datos(); d.titulo = d.titulo.trim(); d.cuerpo = editor.html();
    if (!d.titulo) return aviso('Poné el título.', 'error');
    if (d.cuerpo.length > 40000) return aviso('El texto es demasiado largo. Acortalo un poco.', 'error');
    const btn = $('#anc-guardar'); btn.disabled = true;
    try {
      if (fotoNueva && foto === fotoNueva.url) { btn.textContent = 'Subiendo foto…'; d.foto = await api.subirFotoAnuncio(fotoNueva.blob); }
      const g = await api.guardarAnuncio(editando ? { id: editando, ...d } : d);
      if (fotoGuardada && fotoGuardada !== g.foto) api.borrarFotoAnuncio(fotoGuardada).catch(() => {});   // la foto vieja ya no se usa
      anuncios = [g, ...anuncios.filter(a => a.id !== g.id)].sort((a, b) => String(b.creado_en).localeCompare(String(a.creado_en)));
      aviso(editando ? 'Anuncio actualizado.' : 'Anuncio publicado. Ya se ve en el Inicio.');
      cargar(null);
    } catch (er) { fallo(er); $('#anc-guardar').textContent = editando ? 'Guardar cambios' : 'Publicar'; }
    finally { btn.disabled = false; }
  };

  cargar(null);
}
