/* Panel de control 21st — Escalafón militar */

/* ============================================================ ESCALAFÓN MILITAR */
// Retratos pre-renderizados (img/escalafon/*.webp): el GM para todos, el de la BU para quienes están en la BU,
// y uno propio para cada icónico que tenga modelo.
const RETRATOS_ALIAS = { pluto: 'pluto_p2', ridge: 'ridge_p2' };   // icónicos que usan otra versión del modelo
const RETRATOS_ICONICOS = ['ki_adi_mundi', 'yarael_poof', 'mace_windu', 'pluto_p2', 'ridge_p2', 'bacara', 'blackout', 'bullseye', 'contrail', 'epsilon', 'etal', 'finn', 'griggs', 'jet', 'keller',
  'levet', 'mark', 'mustang', 'racetrack', 'rancor_hammer', 'shade', 'sixseed', 'spark', 'stance', 'thruster'];
const NIVELES_ESCALAFON = [
  { titulo: 'Mariscales',  rangos: ['MRL'],                         todas: true },
  { titulo: 'Comandantes', rangos: ['CMD B', 'CMDM', 'CMD1', 'CMD'], todas: true },
  { titulo: 'Capitanes',   rangos: ['CPTM', 'CPT1', 'CPT'] },
  { titulo: 'Tenientes',   rangos: ['TTE1', 'TTE2', 'TTE', 'STTE'] },
  { titulo: 'Sargentos',   rangos: ['SGTM', 'SGT1', 'SGT2', 'SGT'] },
  // Élites que no llegan a Sargento (los de Sargento en adelante ya están en su nivel), como en Miembros de la legión
  { titulo: 'Élites',      filtro: m => esEliteSinSGT(m) },
];
// Especialización: de Comandante en adelante, todas (y ARC si lo tiene); el resto, su élite (asalto, apoyo o reconocimiento)
const especializacionEsc = (m, todas) => todas ? 'Todas' + (m.elite === 'ARC' ? ' · ARC' : '') : (ELITES[m.elite] || '');
// Modelos que puede usar un miembro: su icónico (si tiene modelo), el de la BU (si está en la BU) y siempre el GM
function modelosDe(m, idsBU) {
  const lista = [];
  if (tieneIconico(m)) {
    let k = m.nombre_iconico.trim().toLowerCase().replace(/\s+/g, '_');
    k = RETRATOS_ALIAS[k] || k;
    if (RETRATOS_ICONICOS.includes(k)) lista.push({ clave: 'iconico', nombre: m.nombre_iconico, src: `img/escalafon/${k}.webp` });
  }
  if (idsBU.has(m.id)) lista.push({ clave: 'bu', nombre: 'Blackout Unit', src: 'img/escalafon/bu.webp' });
  lista.push({ clave: 'gm', nombre: 'Galactic Marine', src: 'img/escalafon/gm.webp' });
  return lista;
}
// El elegido por el miembro si lo tiene disponible; si no, el primero (icónico > BU > GM)
function retratoDe(m, idsBU) {
  const lista = modelosDe(m, idsBU);
  const x = lista.find(o => o.clave === m.modelo) || lista[0];
  return { src: x.src, tipo: x.clave };
}
// BU actual: quienes figuran en la última planilla de BU cargada (se consulta una vez por sesión)
let promesaBU = null;
function idsBUActual() {
  promesaBU = promesaBU || api.listarPlantelBU().then(rs => {
    const ultima = rs.reduce((u, r) => Math.max(u, r.anio * 100 + r.mes), 0);
    return new Set(rs.filter(r => r.anio * 100 + r.mes === ultima).map(r => r.miembro_id));
  }).catch(() => new Set());
  return promesaBU;
}
const imgRetrato = (m, idsBU, extra = '') => `<img src="${retratoDe(m, idsBU).src}" alt="" decoding="async" ${extra}>`;

async function vistaEscalafon(cont) {
  const [miembros, idsBU] = await Promise.all([api.listarMiembros(), idsBUActual()]);

  const activos = miembros.filter(m => m.activo);
  const niveles = NIVELES_ESCALAFON.map(n => {
    const set = new Set((n.rangos || []).map(normRango));
    const entra = n.filtro || (m => set.has(normRango(m.grado)));
    return { ...n, lista: activos.filter(entra).sort(compararRango) };
  }).filter(n => n.lista.length);

  const dato = (etiqueta, valor) => `<div><dt>${etiqueta}</dt><dd>${valor ? esc(valor) : '<span class="tenue">—</span>'}</dd></div>`;
  const tarjeta = (m, nivel) => {
    const r = retratoDe(m, idsBU);
    return `<article class="esc-card" data-mid="${m.id}" data-rango="${esc(normRango(m.grado))}">
      <div class="esc-retrato ${r.tipo}"><img src="${r.src}" alt="" loading="lazy" decoding="async" width="256" height="256"></div>
      <div class="esc-info">
        <div class="esc-titulo">
          <span class="esc-grado">${esc(m.grado)}</span>
          <a class="esc-nombre" href="#/perfil?id=${m.id}" title="${esc(m.nombre)}">${esc(m.nombre)}</a>
          ${idsBU.has(m.id) ? '<span class="esc-tag bu">BU</span>' : ''}
        </div>
        <dl class="esc-datos">
          ${dato('Nombre de clon', m.nombre)}
          ${dato('Nombre icónico', tieneIconico(m) ? m.nombre_iconico : '')}
          ${dato('Nombre Jedi', m.nombre_jedi)}
          ${dato('Especialización', especializacionEsc(m, nivel.todas))}
          ${dato('Ingreso a la legión', m.fecha_ingreso ? new Date(m.fecha_ingreso + 'T00:00:00').toLocaleDateString('es-AR') : '')}
        </dl>
      </div>
    </article>`;
  };

  cont.innerHTML = `
    <div class="esc-layout">
      <div class="esc-principal">
        <div class="esc-niveles">
          ${niveles.map((n, i) => `
            <section class="esc-nivel" id="esc-nivel-${i}">
              <header class="esc-cab"><h2>${esc(n.titulo)}</h2><span>${n.lista.length}</span></header>
              <div class="esc-grilla">${n.lista.map(m => tarjeta(m, n)).join('')}</div>
            </section>`).join('')}
        </div>
      </div>
      <aside class="esc-lateral tarjeta">
        <h3>Información</h3>
        <p class="tenue">Próximamente.</p>
      </aside>
    </div>`;
}
