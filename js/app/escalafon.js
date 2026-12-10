/* Panel de control 21st — Escalafón militar */

/* ============================================================ ESCALAFÓN MILITAR */
// Retratos pre-renderizados (img/escalafon/*.webp): el GM para todos, el de la BU para quienes están en la BU,
// y uno propio para cada icónico que tenga modelo.
const RETRATOS_ALIAS = { pluto: 'pluto_p2', ridge: 'ridge_p2' };   // icónicos que usan otra versión del modelo
const RETRATOS_ICONICOS = ['niner', 'trigger', 'ki_adi_mundi', 'yarael_poof', 'mace_windu', 'pluto_p2', 'ridge_p2', 'bacara', 'blackout', 'bullseye', 'contrail', 'epsilon', 'etal', 'finn', 'griggs', 'jet', 'keller',
  'levet', 'mark', 'mustang', 'racetrack', 'rancor_hammer', 'shade', 'sixseed', 'spark', 'stance', 'thruster'];
const NIVELES_ESCALAFON = [
  { titulo: 'Mariscales',  rangos: ['MRL'],                         todas: true, color: '#f5b942' },
  { titulo: 'Comandantes', rangos: ['CMD B', 'CMDM', 'CMD1', 'CMD'], todas: true, color: '#e5484d' },
  { titulo: 'Capitanes',   rangos: ['CPTM', 'CPT1', 'CPT'],         color: '#5b9cf5' },
  { titulo: 'Tenientes',   rangos: ['TTE1', 'TTE2', 'TTE', 'STTE'], color: '#3cc9a0' },
  { titulo: 'Sargentos',   rangos: ['SGTM', 'SGT1', 'SGT2', 'SGT'], color: '#a3a8c8' },
  // Élites que no llegan a Sargento (los de Sargento en adelante ya están en su nivel), como en Miembros de la legión
  { titulo: 'Élites',      filtro: m => esEliteSinSGT(m), color: '#b98af7' },
];
// Élite: solo si lo es, con su especialidad (Reconocimiento, Asalto, Apoyo o ARC)
// De Comandante en adelante: "Todas" (+ ARC si lo es)
const eliteEsc = (m, todas) => todas ? 'Todas' + (m.elite === 'ARC' ? ' + ARC' : '') : ELITES[m.elite] ? ELITES[m.elite].replace(/ Élite$/, '') : '';
// Rangos del staff de Unity, de mayor a menor, con el color de su reborde (como en el Discord). Los carga solo el Administrador Web.
// "nombre" es el valor guardado en la base; "etiqueta", cómo se muestra en el orden de rangos.
const RANGOS_STAFF = [
  { nombre: 'Ejecutivo Unity',             etiqueta: 'Ejecutivos Unity',            color: '#ef4444' },
  { nombre: 'Director/a de Moderadores',   etiqueta: 'Director/a de Moderadores',   color: '#16a34a' },
  { nombre: 'Director/a de Event Masters', etiqueta: 'Director/a de Event Master',  color: '#eab308' },
  { nombre: 'Senior Mod',                  etiqueta: 'Senior Mod',                  color: '#4ade80' },
  { nombre: 'Game Leader',                 etiqueta: 'Game Leader',                 color: '#fde047' },
  { nombre: 'Moderador de Élite',          etiqueta: 'Mod Élite',                   color: '#22d3ee' },
  { nombre: 'Game Master',                 etiqueta: 'Game Master',                 color: '#f97316' },
  { nombre: 'Moderador/a',                 etiqueta: 'Moderador',                   color: '#3b82f6' },
  { nombre: 'Event Master',                etiqueta: 'Event Master',                color: '#c2410c' },
];
const colorStaff = r => RANGOS_STAFF.find(x => x.nombre === r)?.color || 'var(--borde-fuerte)';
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

  // Solo se muestran los datos que tiene (sin renglones vacíos)
  const dato = (etiqueta, valor) => valor ? `<div><dt>${etiqueta}</dt><dd title="${esc(valor)}">${esc(valor)}</dd></div>` : '';
  const tarjeta = (m, nivel) => {
    const r = retratoDe(m, idsBU);
    return `<article class="esc-card" data-mid="${m.id}" data-rango="${esc(normRango(m.grado))}">
      <div class="esc-retrato ${r.tipo}"><img src="${r.src}" alt="" loading="lazy" decoding="async" width="256" height="256"></div>
      <div class="esc-info">
        <div class="esc-titulo">
          <span class="esc-grado">${esc(m.grado)}</span>
          <a class="esc-nombre" href="#/perfil?id=${m.id}" title="${esc(m.nombre)}">${esc(m.nombre)}</a>
          ${idsBU.has(m.id) ? '<span class="etiqueta bu esc-bu" title="Miembro de la Blackout Unit">BU</span>' : ''}
        </div>
        <dl class="esc-datos">
          ${dato('Nombre icónico', tieneIconico(m) ? m.nombre_iconico : '')}
          ${dato('Nombre Jedi', (m.nombre_jedi || '').trim())}
          ${dato('Élite', eliteEsc(m, nivel.todas))}
          ${m.rango_staff ? `<div><dt>Rango Staff</dt><dd><span class="staff-tag" style="--c:${colorStaff(m.rango_staff)}">${esc(m.rango_staff)}</span></dd></div>` : ''}
        </dl>
      </div>
    </article>`;
  };

  cont.innerHTML = `
    <div class="esc-layout">
      <div class="esc-principal">
        <div class="esc-niveles">
          ${niveles.map((n, i) => `
            <section class="esc-nivel" id="esc-nivel-${i}" style="--nv:${n.color || 'var(--acento)'}">
              <header class="esc-cab"><span class="esc-cab-marca"></span><h2>${esc(n.titulo)}</h2>
                <span class="esc-cab-n">${n.lista.length} ${n.lista.length === 1 ? 'miembro' : 'miembros'}</span></header>
              <div class="esc-grilla">${n.lista.map(m => tarjeta(m, n)).join('')}</div>
            </section>`).join('')}
        </div>
      </div>
      <aside class="esc-lateral tarjeta esc-panel">
        <header class="esc-info-cab">
          <span class="esc-info-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5h.01"/></svg></span>
          <div><h3>Información</h3><small>21st · Legión y staff</small></div>
        </header>
        <div class="esc-info-bloque">
          <div class="esc-info-tit"><span class="esc-info-mini"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v6l-5 3-5-3z"/><path d="M12 13v3"/><circle cx="12" cy="18.5" r="2.5"/></svg></span>Escalafón militar</div>
          <p>En el escalafón militar encontrarás la estructura jerárquica de la 21st y sus miembros, ordenados de mayor a menor rango.
            También estará información importante de cada miembro, como el nombre de su Jedi, su rango en el staff, el icónico y si es Élite o no.</p>
        </div>
        <div class="esc-info-bloque">
          <div class="esc-info-tit"><span class="esc-info-mini"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.3"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/></svg></span>Staff y legión</div>
          <p>Para mayor coordinación y entendimiento de cuál es la relación del staff y la legión, se deja a disposición el orden de los rangos del staff.
            Ante cualquier consulta relacionada con lo mismo, se podrá contactar a las personas que pertenecen a él.</p>
        </div>
        <h4 class="esc-sub">Orden de rangos del staff</h4>
        <div class="staff-escala">
          <ol>${RANGOS_STAFF.map((r, n) => `<li style="--c:${r.color}"><span class="staff-n">${n + 1}</span><span class="staff-nombre">${esc(r.etiqueta)}</span></li>`).join('')}</ol>
        </div>
      </aside>
    </div>`;
}
