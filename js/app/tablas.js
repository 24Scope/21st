/* Panel de control 21st — Ancho de columnas de planillas y tablas */

/* ------------------------------------------------------------ ancho de columnas de las planillas
   Cada columna toma el ancho que necesita la mayoría de sus textos (percentil 85), no el del más largo.
   Lo que no entra se corta con "…" y al pasar el mouse se ve completo (title). El ancho no cambia al pasar el mouse
   ni al editar: se recalcula solo cuando se vuelve a dibujar la planilla (cambio de mes, datos nuevos, etc.). */
const ANCHO_COL = { min: 52, max: 280, percentil: 0.85 };
let lienzoMedidas = null;
function medirTexto(texto, fuente) {
  lienzoMedidas = lienzoMedidas || document.createElement('canvas').getContext('2d');
  lienzoMedidas.font = fuente;
  return lienzoMedidas.measureText(texto).width;
}
// Ancho "típico" de una lista de medidas ordenadas: el del texto más largo, salvo que sea mucho más largo
// que la mayoría (más de 40% sobre el percentil 85); en ese caso se usa el percentil y el largo se corta con "…".
function anchoTipico(medidas) {
  const p = medidas[Math.min(medidas.length - 1, Math.floor((medidas.length - 1) * ANCHO_COL.percentil))];
  const max = medidas[medidas.length - 1];
  return max <= p * 1.4 ? max : p;
}
// Aplica los anchos: la tabla mide lo que suman sus columnas (no se estira a todo el ancho de la página)
function colgroupAjustado(tabla, anchos) {
  const total = anchos.reduce((s, a) => s + a, 0);
  tabla.insertAdjacentHTML('afterbegin', `<colgroup>${anchos.map(a => `<col style="width:${a}px">`).join('')}</colgroup>`);
  tabla.style.width = total + 'px';
}
function ajustarColumnas(cont) {
  for (const tabla of $$('table.hoja', cont)) {
    const filaCab = tabla.tHead?.rows[0]; if (!filaCab) continue;
    const n = filaCab.cells.length;
    const filas = [...tabla.tBodies[0]?.rows || [], ...(tabla.tFoot?.rows || [])].filter(r => r.cells.length === n);
    const compacta = tabla.classList.contains('compacta');
    const anchos = [];
    for (let c = 0; c < n; c++) {
      const th = filaCab.cells[c];
      if (th.classList.contains('col-n')) { anchos.push(44); continue; }
      const estTh = getComputedStyle(th), padTh = parseFloat(estTh.paddingLeft) + parseFloat(estTh.paddingRight);
      // Encabezado: puede ocupar hasta 2 renglones, pero ninguna palabra se corta
      const tituloCab = th.textContent.trim();
      const palabras = tituloCab.split(/\s+/).map(p => medirTexto(p, estTh.font));
      const minCab = Math.max(Math.max(0, ...palabras), medirTexto(tituloCab, estTh.font) / 2) + padTh + 2;
      const medidas = [];
      let pad = compacta ? 16 : 24;
      for (const fila of filas) {
        const td = fila.cells[c], txt = td.textContent.replace(/\s+/g, ' ').trim();
        if (!txt) continue;
        const est = getComputedStyle(td);
        pad = parseFloat(est.paddingLeft) + parseFloat(est.paddingRight);
        medidas.push(medirTexto(txt, est.font));
      }
      medidas.sort((a, b) => a - b);
      const tipico = medidas.length ? anchoTipico(medidas) + pad + 4 : 0;
      const esNombre = th.classList.contains('col-nombre');
      const minimo = esNombre ? 140 : ANCHO_COL.min;
      // Los nombres entran completos (hasta 210px); el resto usa el ancho típico
      const largo = esNombre && medidas.length ? Math.min(210, medidas[medidas.length - 1] + pad + 4) : 0;
      anchos.push(Math.round(Math.min(ANCHO_COL.max, Math.max(minimo, minCab, tipico, largo))));
    }
    tabla.querySelector('colgroup')?.remove();
    colgroupAjustado(tabla, anchos);
    tabla.classList.add('ajustada');
    // La columna fija del nombre arranca después de la del número
    const colN = anchos[0] === 44 && filaCab.cells[0].classList.contains('col-n') ? 44 : 0;
    if (colN) $$('.col-nombre', tabla).forEach(x => { x.style.left = colN + 'px'; });
  }
}
/* Lo mismo para las tablas comunes (Miembros, Mi perfil, Registrar actividad, Usuarios y rangos, etc.).
   Se mide el ancho real de cada celda; las columnas con botones o desplegables toman el ancho completo para no cortarlos. */
const ANCHO_DATOS = { min: 48, max: 360 };
function ajustarTablaDatos(tabla) {
  if (!tabla.isConnected || !tabla.offsetParent || tabla.querySelector('textarea')) return;
  const filaCab = tabla.tHead?.rows[0]; if (!filaCab) return;
  const n = filaCab.cells.length;
  const filas = [...tabla.tBodies].flatMap(b => [...b.rows]).filter(r => r.cells.length === n);
  if (!filas.length) return;
  // Volver al ancho natural (sin cortes) para medir
  tabla.querySelector('colgroup')?.remove();
  tabla.style.width = '';
  tabla.classList.remove('ajustada');
  tabla.classList.add('midiendo');
  const rango = document.createRange();
  const anchoDe = el => { rango.selectNodeContents(el); return rango.getBoundingClientRect().width; };
  const anchos = [];
  for (let c = 0; c < n; c++) {
    const th = filaCab.cells[c], estTh = getComputedStyle(th);
    const padTh = parseFloat(estTh.paddingLeft) + parseFloat(estTh.paddingRight);
    const titulo = th.textContent.trim(), anchoTitulo = anchoDe(th);
    const largos = titulo.split(/\s+/).map(p => p.length), totalLetras = titulo.replace(/\s+/g, '').length || 1;
    // Encabezado: hasta 2 renglones, sin cortar palabras
    const minCab = (titulo ? Math.max(anchoTitulo * Math.max(...largos) / totalLetras, anchoTitulo / 2) : 0) + padTh + 4;
    const medidas = [];
    let interactivo = false;
    for (const fila of filas) {
      const td = fila.cells[c];
      if (td.querySelector('select, input, .btn, button:not(.copiar)')) interactivo = true;
      if (!td.textContent.trim() && !td.querySelector('select, input, button, img')) continue;
      const est = getComputedStyle(td);
      // Los desplegables se miden por su opción más larga (si no, quedan tan angostos como la columna)
      const sel = td.querySelector('select');
      const topeSel = sel ? parseFloat(getComputedStyle(sel).maxWidth) || Infinity : 0;
      const anchoSel = sel ? Math.min(topeSel, Math.max(...[...sel.options].map(o => medirTexto(o.text, getComputedStyle(sel).font))) + 44) : 0;
      medidas.push(Math.max(anchoDe(td), anchoSel) + parseFloat(est.paddingLeft) + parseFloat(est.paddingRight) + 2);
    }
    medidas.sort((a, b) => a - b);
    const tipico = !medidas.length ? 0
      : interactivo ? medidas[medidas.length - 1]
      : anchoTipico(medidas);
    // Columnas marcadas en el encabezado: data-sin-cortar (entra el texto más largo) y data-ancho-min (ancho mínimo en px)
    const sinCortar = th.hasAttribute("data-sin-cortar") && medidas.length ? Math.min(220, medidas[medidas.length - 1]) : 0;
    anchos.push(Math.round(Math.max(ANCHO_DATOS.min, +th.dataset.anchoMin || 0, minCab, sinCortar, interactivo ? tipico : Math.min(ANCHO_DATOS.max, tipico))));
  }
  tabla.classList.remove('midiendo');
  colgroupAjustado(tabla, anchos);
  tabla.classList.add('ajustada');
}
// Cada vez que una vista dibuja o actualiza una tabla, se reajusta (una vez por cuadro)
const tablasPendientes = new Set();
new MutationObserver(cambios => {
  for (const m of cambios) {
    const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
    const t = el?.closest?.('table.datos');
    if (t) { if (el.closest('tbody, thead')) tablasPendientes.add(t); continue; }
    m.addedNodes.forEach(nd => {
      if (nd.nodeType !== 1) return;
      if (nd.matches('table.datos')) tablasPendientes.add(nd);
      nd.querySelectorAll?.('table.datos').forEach(x => tablasPendientes.add(x));
    });
  }
  if (tablasPendientes.size) setTimeout(() => {
    const lista = [...tablasPendientes]; tablasPendientes.clear();
    lista.forEach(ajustarTablaDatos);
  });
}).observe(document.getElementById('contenido'), { childList: true, subtree: true });
// Al pasar el mouse por una celda cortada se ve el texto completo
document.addEventListener('mouseover', ev => {
  const td = ev.target.closest?.('table.hoja.ajustada td, table.hoja.ajustada th, table.datos.ajustada td, table.datos.ajustada th');
  if (!td || td.classList.contains('editando')) return;
  if (td.dataset.tituloPropio === undefined) td.dataset.tituloPropio = td.getAttribute('title') || '';
  const txt = td.textContent.replace(/\s+/g, ' ').trim();
  const cortado = td.scrollWidth > td.clientWidth + 1;
  const propio = td.dataset.tituloPropio;
  td.title = cortado ? (propio && propio !== txt ? `${txt}\n${propio}` : txt) : propio;
});
