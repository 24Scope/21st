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
  const [principal, ...otros] = anuncios;
  const metaAnuncio = a => `${esc(a.autor_nombre || '')}${a.autor_nombre ? ' · ' : ''}${new Date(a.creado_en).toLocaleDateString('es-AR')}`;
  const htmlAnuncios = principal ? `
    <a class="anuncio-principal" href="#/anuncios">
      <div class="anuncio-principal-cab"><strong>${principal.fijado ? '📌 ' : ''}${esc(principal.titulo)}</strong><span class="dato-etiqueta">${metaAnuncio(principal)}</span></div>
      <p>${esc(principal.cuerpo)}</p>
    </a>
    ${otros.map(a => `<a class="anuncio-otro" href="#/anuncios"><span>${a.fijado ? '📌 ' : ''}${esc(a.titulo)}</span><span class="dato-etiqueta">${metaAnuncio(a)}</span></a>`).join('')}`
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

/* ============================================================ ANUNCIOS (solo se entra desde el Inicio) */
async function vistaAnuncios(cont) {
  const anuncios = await api.listarAnuncios();
  cont.innerHTML = `
    <div class="herramientas"><a class="btn chico" href="#/inicio">← Inicio</a></div>
    <div class="anuncios">${anuncios.length ? anuncios.map(a => `
      <article class="tarjeta anuncio">
        <header><h2>${a.fijado ? '<span title="Fijado">📌</span> ' : ''}${esc(a.titulo)}</h2>
          <span class="dato-etiqueta">${esc(a.autor_nombre || '')}${a.autor_nombre ? ' · ' : ''}${new Date(a.creado_en).toLocaleString('es-AR', { dateStyle: 'long', timeStyle: 'short' })}</span></header>
        <div class="anuncio-cuerpo">${textoForo(a.cuerpo)}</div>
      </article>`).join('') : '<div class="vacio">No hay anuncios.</div>'}</div>`;
}
