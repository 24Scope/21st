/* Panel de control 21st — Inicio y Anuncios */

/* ============================================================ INICIO */
async function vistaInicio(cont) {
  const hoy = new Date(), hoyISO = fechaISO(hoy);
  const miId = estado.perfil.miembro_id;
  const mesISO = hoyISO.slice(0, 7), finMes = fechaISO(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0));
  const [personas, eventos, anuncios, tipos, ultimas, tryBU, mias, delMes, idsBU, ajustesMes] = await Promise.all([
    api.listarPersonas(),
    api.listarEventos(hoyISO, fechaISO(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 30))),
    api.listarAnuncios(3),
    api.listarTiposActividad(),
    api.ultimasActividades(7),
    api.ultimasActividades(1, 'try_bu'),
    miId ? api.listarActividadesMiembro(miId).catch(() => []) : Promise.resolve([]),
    api.listarActividadesEntre(`${mesISO}-01`, finMes).catch(() => []),
    idsBUActual(),
    api.ajustesPlanilla(hoy.getFullYear(), hoy.getMonth() + 1).catch(() => []),
  ]);
  const porId = new Map(personas.map(m => [m.id, m]));
  const quien = id => { const x = porId.get(id); return x ? `${x.grado} ${x.nombre}` : 'Desconocido'; };
  const nombres = ids => ids?.length ? ids.map(id => esc(quien(id))).join(', ') : '<span class="tenue">—</span>';
  const tipoNombre = id => tipos.find(t => t.id === id)?.nombre || id;
  const nombreAct = a => tipoNombre(a.tipo) + (a.especializacion ? ' · ' + (ESPECIALIZACIONES_TRY[a.especializacion] || a.especializacion) : '');
  const diaCorto = f => { const d = new Date(f + 'T00:00:00'); return `${DIAS[(d.getDay() + 6) % 7]} ${d.getDate()}/${d.getMonth() + 1}`; };

  // ---------- Cabecera: saludo y datos del momento
  const proximas = eventos.filter(e => !terminoEv(e)).sort((a, b) => (a.fecha + (a.hora || '99')).localeCompare(b.fecha + (b.hora || '99')));
  const en7 = fechaISO(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 7));
  const nHoy = proximas.filter(e => e.fecha === hoyISO).length, nSemana = proximas.filter(e => e.fecha < en7).length;
  const misDelMes = mias.filter(a => !a.anulada && a.fecha.startsWith(mesISO)).length;
  const yo = porId.get(miId);
  const fechaLarga = hoy.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  const stat = (n, t, href) => `<a class="inicio-stat" ${href ? `href="${href}"` : ''}><b>${n}</b><span>${t}</span></a>`;

  // ---------- Agenda: próximas actividades agrupadas por día
  const MAX_AGENDA = 8;
  const enAgenda = proximas.slice(0, MAX_AGENDA);
  const manianaISO = fechaISO(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1));
  const tituloDia = f => {
    const d = new Date(f + 'T00:00:00'), largo = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    return f === hoyISO ? `Hoy <small>${esc(largo)}</small>` : f === manianaISO ? `Mañana <small>${esc(largo)}</small>` : esc(largo);
  };
  const dias = [...new Set(enAgenda.map(e => e.fecha))];
  const htmlAgenda = enAgenda.length ? dias.map(f => `
    <div class="agenda-dia">${tituloDia(f)}</div>
    ${enAgenda.filter(e => e.fecha === f).map(e => `
      <a class="agenda-item" href="#/calendario" style="--c:${colorTipo(e.tipo)}">
        <span class="agenda-hora">${esc(e.hora || '—')}${e.hora_fin ? `<small>${esc(e.hora_fin)}</small>` : ''}</span>
        <span class="agenda-info"><strong>${esc(e.titulo)}</strong><small>${esc(nombreTipoEv(e))}</small></span>
      </a>`).join('')}`).join('')
    + (proximas.length > MAX_AGENDA ? `<a class="agenda-mas" href="#/calendario">+${proximas.length - MAX_AGENDA} más en el calendario</a>` : '')
    : '<div class="vacio-chico">No hay actividades programadas en los próximos 30 días.</div>';

  // ---------- Anuncios: el principal completo (recortado) y los demás como títulos
  anuncios.forEach(a => ANUNCIOS_VISTOS.set(a.id, a));
  const [principal, ...otros] = anuncios;
  const metaAnuncio = a => `${esc(a.autor_nombre || '')}${a.autor_nombre ? ' · ' : ''}${new Date(a.creado_en).toLocaleDateString('es-AR')}`;
  const htmlAnuncios = principal ? `
    <a class="anuncio-principal" href="#/anuncios" data-anuncio="${principal.id}">
      <div class="anuncio-principal-cab"><strong>${principal.fijado ? '📌 ' : ''}${esc(principal.titulo)}</strong><span class="dato-etiqueta">${metaAnuncio(principal)}</span></div>
      <p>${esc(principal.cuerpo)}</p>
    </a>
    ${otros.map(a => `<a class="anuncio-otro" href="#/anuncios" data-anuncio="${a.id}"><span>${a.fijado ? '📌 ' : ''}${esc(a.titulo)}</span><span class="dato-etiqueta">${metaAnuncio(a)}</span></a>`).join('')}`
    : '<div class="vacio-chico">No hay anuncios.</div>';

  // ---------- Última Try BU: tarjeta propia, con quiénes la hicieron y cómo salió
  const t = tryBU[0];
  const pasaron = t?.resultados?.pasaron || [];
  const fechaTry = t ? new Date(t.fecha + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  const htmlTry = t ? `
    <section class="tarjeta inicio-bloque inicio-trybu" style="--c:${COLOR_TIPO_ACT.try_bu}">
      <div class="trybu-cab">
        <div><span class="trybu-sobre">Última Try BU</span>
          <h3>${esc(fechaTry.charAt(0).toUpperCase() + fechaTry.slice(1))}${t.hora ? ` <small>· ${esc(t.hora)}</small>` : ''}</h3></div>
        ${t.link ? `<a class="btn chico" href="${esc(t.link)}" target="_blank" rel="noopener noreferrer">Ver informe ↗</a>` : ''}
      </div>
      <div class="trybu-cuerpo">
        <div class="trybu-gente">
          <div class="reciente-quien"><span>Organizadores</span><div>${nombres(t.participantes)}</div></div>
          <div class="reciente-quien"><span>Ayudantes</span><div>${t.ayudantes?.length ? nombres(t.ayudantes) : '<span class="tenue">Ninguno</span>'}</div></div>
          ${staffDe(t.resultados) ? `<div class="reciente-quien"><span>Staff</span><div>${esc(staffDe(t.resultados))}</div></div>` : ''}
        </div>
        <div class="trybu-res">
          <div class="trybu-num ok"><b>${pasaron.length}</b><span>Ingresaron</span></div>
        </div>
      </div>
    </section>` : '';

  // ---------- Top 3 del mes: solo las actividades que cuentan para el total (como en Revisión de actividad)
  const cuentas = new Map();
  for (const a of delMes) {
    if (a.anulada || a.rechazada || !TIPOS_QUE_COMPUTAN.includes(a.tipo)) continue;
    for (const id of a.participantes || []) {
      const c = cuentas.get(id) || { id, n: 0, tipos: {} };
      c.n++; c.tipos[a.tipo] = (c.tipos[a.tipo] || 0) + 1; cuentas.set(id, c);
    }
  }
  // Lo cambiado a mano en las planillas también cuenta
  for (const x of ajustesMes) {
    const c = cuentas.get(x.miembro_id) || { id: x.miembro_id, n: 0, tipos: {} };
    c.n += x.ajuste; cuentas.set(x.miembro_id, c);
  }
  const top = [...cuentas.values()].filter(c => porId.has(c.id) && c.n > 0)
    .sort((a, b) => b.n - a.n || porId.get(a.id).nombre.localeCompare(porId.get(b.id).nombre)).slice(0, 3);
  const maxTop = top[0]?.n || 1;
  const htmlTop = top.length ? `<ol class="top-lista">${top.map((c, i) => { const p = porId.get(c.id); return `
    <li class="top-item" title="${esc(`${p.grado} ${p.nombre}: ${plural(c.n, 'actividad', 'actividades')} en total`)}">
      <span class="top-pos p${i + 1}">${i + 1}</span>
      <span class="top-retrato ${retratoDe(p, idsBU).tipo}">${imgRetrato(p, idsBU)}</span>
      <div class="top-cuerpo">
        <div class="top-nombre"><a class="link-perfil" href="#/perfil?id=${p.id}">${esc(p.grado)} ${esc(p.nombre)}</a></div>
        <div class="top-barra" role="img" aria-label="${c.n} actividades"><span style="width:${Math.max(4, Math.round(c.n / maxTop * 100))}%"></span></div>
        <small>Actividades totales: <b>${c.n}</b></small>
      </div>
    </li>`; }).join('')}</ol>`
    : '<div class="vacio-chico">Todavía nadie registró actividades que cuenten este mes.</div>';

  // ---------- Actividad reciente
  const lista = ultimas.filter(a => a.id !== t?.id).slice(0, 4);
  const htmlRecientes = lista.length ? `<ul class="reciente-lista">${lista.map(a => `
    <li>
      <div class="reciente-cab">${etiquetaTipoAct(a.tipo, nombreAct(a))}<span class="dato-etiqueta">${diaCorto(a.fecha)}${a.hora ? ' · ' + esc(a.hora) : ''}</span></div>
      <div class="reciente-quien"><span>Realizadores</span>${nombres(a.participantes)}</div>
      ${a.ayudantes?.length ? `<div class="reciente-quien"><span>Ayudantes</span>${nombres(a.ayudantes)}</div>` : ''}
    </li>`).join('')}</ul>` : '<div class="vacio-chico">Todavía no hay actividades registradas.</div>';

  cont.innerHTML = `
    <section class="inicio-hero">
      <div class="inicio-hola">
        <h2>Hola, ${esc(yo ? yo.nombre : estado.perfil.nombre)}</h2>
        <span>${esc(fechaLarga.charAt(0).toUpperCase() + fechaLarga.slice(1))}</span>
      </div>
      <div class="inicio-stats">
        ${stat(nHoy, nHoy === 1 ? 'actividad hoy' : 'actividades hoy', '#/calendario')}
        ${stat(nSemana, 'en los próximos 7 días', '#/calendario')}
        ${miId ? stat(misDelMes, `tu actividad en ${MESES[hoy.getMonth()].toLowerCase()}`, '#/perfil') : ''}
      </div>
    </section>
    <div class="inicio-grid ${t ? '' : 'sin-try'}">
      <section class="tarjeta inicio-bloque inicio-anuncios">
        <div class="inicio-cab"><h3>Anuncios</h3><a class="link-suave" href="#/anuncios">Ver todos →</a></div>
        ${htmlAnuncios}
      </section>
      ${htmlTry}
      <section class="tarjeta inicio-bloque inicio-agenda">
        <div class="inicio-cab"><h3>Próximas actividades</h3><a class="link-suave" href="#/calendario">Calendario →</a></div>
        ${htmlAgenda}
      </section>
      <section class="tarjeta inicio-bloque inicio-reciente">
        <div class="inicio-cab"><h3>Actividad reciente</h3><a class="link-suave" href="#/actividad">Registrar actividad →</a></div>
        ${htmlRecientes}
      </section>
      <section class="tarjeta inicio-bloque inicio-top">
        <div class="inicio-cab"><div><h3>Más activos de ${esc(MESES[hoy.getMonth()].toLowerCase())}</h3>
          <p class="inicio-sub">Top 3 en actividades que cuentan para el total</p></div></div>
        ${htmlTop}
      </section>
    </div>`;
}

/* ============================================================ ANUNCIOS (solo se entra desde el Inicio)
   Cada anuncio tiene un banner. Por ahora es un fondo de color (FONDOS_ANUNCIO); más adelante se reemplaza por fotos. */
const FONDOS_ANUNCIO = {
  carmesi:  { nombre: 'Carmesí',  fondo: 'linear-gradient(135deg, #4a0f1f 0%, #8f2a45 55%, #c2577a 100%)' },
  azul:     { nombre: 'Azul',     fondo: 'linear-gradient(135deg, #0b1a45 0%, #1e40af 55%, #3b82f6 100%)' },
  verde:    { nombre: 'Verde',    fondo: 'linear-gradient(135deg, #062b19 0%, #166534 55%, #22c55e 100%)' },
  violeta:  { nombre: 'Violeta',  fondo: 'linear-gradient(135deg, #22053d 0%, #5b21b6 55%, #8b5cf6 100%)' },
  dorado:   { nombre: 'Dorado',   fondo: 'linear-gradient(135deg, #3d2205 0%, #92580e 55%, #e3a92b 100%)' },
  turquesa: { nombre: 'Turquesa', fondo: 'linear-gradient(135deg, #042a2a 0%, #0f766e 55%, #2dd4bf 100%)' },
  naranja:  { nombre: 'Naranja',  fondo: 'linear-gradient(135deg, #3f1405 0%, #b4400f 55%, #f97316 100%)' },
  grafito:  { nombre: 'Grafito',  fondo: 'linear-gradient(135deg, #0f1117 0%, #2b3040 55%, #545b70 100%)' },
};
const ANUNCIOS_VISTOS = new Map();   // id -> anuncio, para abrirlo de cerca desde el Inicio o la lista
const fondoAnuncio = a => (FONDOS_ANUNCIO[a.fondo] || FONDOS_ANUNCIO.carmesi).fondo;
const fechaAnuncio = a => new Date(a.creado_en || Date.now()).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
// Banner: fondo + etiqueta + título + bajada (grande = el de la vista ampliada)
const bannerAnuncio = (a, grande = false) => `
  <div class="anuncio-banner${grande ? ' grande' : ''}" style="background:${fondoAnuncio(a)}">
    <span class="anuncio-banner-marca" aria-hidden="true">21</span>
    ${a.etiqueta ? `<span class="anuncio-banner-etiqueta">${esc(a.etiqueta)}</span>` : ''}
    <strong class="anuncio-banner-titulo">${a.fijado ? '📌 ' : ''}${esc(a.titulo || 'Título del anuncio')}</strong>
    ${a.bajada ? `<span class="anuncio-banner-bajada">${esc(a.bajada)}</span>` : ''}
  </div>`;
/* Firma: Comandancia 21st (con el escudo) o la persona que lo publicó (con su retrato, nombre y rango) */
let promesaFirmas = null;
const datosFirmas = () => promesaFirmas = promesaFirmas || Promise.all([api.listarMiembros(), idsBUActual()])
  .then(([ms, ids]) => ({ porId: new Map(ms.map(m => [m.id, m])), ids })).catch(e => { promesaFirmas = null; throw e; });
function firmaAnuncio(a, df, chica = false) {
  const m = a.autor_miembro ? df?.porId.get(a.autor_miembro) : null;
  const clase = `anc-firma${chica ? ' chica' : ''}`;
  if (!a.autor_miembro) return `<span class="${clase}"><span class="anc-firma-foto escudo"><img src="img/logo-21.png" alt=""></span>
    <span class="anc-firma-txt"><strong>Comandancia 21st</strong><small>Legión 21st</small></span></span>`;
  if (!m) return `<span class="${clase}"><span class="anc-firma-txt"><strong>${esc(a.autor_nombre || '')}</strong></span></span>`;
  const extra = [m.grado, ELITES[m.elite] ? m.elite : ''].filter(Boolean).join(' · ');
  return `<span class="${clase}"><span class="anc-firma-foto">${imgRetrato(m, df.ids)}</span>
    <span class="anc-firma-txt"><strong>${esc(m.nombre)}</strong><small>${esc(extra)}</small></span></span>`;
}
async function abrirAnuncio(a) {
  const df = await datosFirmas().catch(() => null);
  abrirModal(a.titulo, `
    ${bannerAnuncio(a, true)}
    <div class="anuncio-ampliado-meta">${firmaAnuncio(a, df)}<span>${fechaAnuncio(a)}${a.editado_en ? ' · editado' : ''}</span></div>
    <div class="anuncio-cuerpo">${textoForo(a.cuerpo || '')}</div>`);
  $('#modal-fondo .modal').classList.add('modal-anuncio');
}
document.addEventListener('click', ev => {
  const x = ev.target.closest('[data-anuncio]'); if (!x) return;
  const a = ANUNCIOS_VISTOS.get(+x.dataset.anuncio); if (!a) return;
  ev.preventDefault(); abrirAnuncio(a);
});

async function vistaAnuncios(cont) {
  const [anuncios, df] = await Promise.all([api.listarAnuncios(), datosFirmas().catch(() => null)]);
  anuncios.forEach(a => ANUNCIOS_VISTOS.set(a.id, a));
  cont.innerHTML = `
    <div class="herramientas"><a class="btn chico" href="#/inicio">← Inicio</a></div>
    <div class="anuncios-grilla">${anuncios.length ? anuncios.map(a => `
      <a class="tarjeta anuncio-tarjeta" href="#/anuncios" data-anuncio="${a.id}">
        ${bannerAnuncio(a)}
        <div class="anuncio-tarjeta-pie">${firmaAnuncio(a, df, true)}<span>${fechaAnuncio(a)}</span></div>
      </a>`).join('') : '<div class="vacio">No hay anuncios.</div>'}</div>`;
}
