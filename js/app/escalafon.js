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
// Élite: solo si lo es, con su especialidad (Reconocimiento, Asalto, Apoyo o ARC)
const eliteEsc = m => ELITES[m.elite] ? ELITES[m.elite].replace(/ Élite$/, '') : '';
// Rangos del staff de Unity, de mayor a menor (como en el Discord). Los carga solo el Administrador Web.
const RANGOS_STAFF = [
  { nombre: 'Ejecutivo Unity',             area: 'Dirección',  texto: 'Conducción general de Unity. Tienen la última palabra sobre el servidor y el resto del staff.' },
  { nombre: 'Director/a de Event Masters', area: 'Eventos',    texto: 'Dirige el equipo de eventos: aprueba, organiza y supervisa a los Game Leaders, Game Masters y Event Masters.' },
  { nombre: 'Director/a de Moderadores',   area: 'Moderación', texto: 'Dirige el equipo de moderación: supervisa a los moderadores y resuelve los casos más delicados.' },
  { nombre: 'Game Leader',                 area: 'Eventos',    texto: 'Lidera eventos grandes y coordina a los Game Masters y Event Masters que participan.' },
  { nombre: 'Senior Mod',                  area: 'Moderación', texto: 'Moderador con experiencia: revisa sanciones, guía a los demás moderadores y atiende casos complejos.' },
  { nombre: 'Game Master',                 area: 'Eventos',    texto: 'Arma y conduce eventos y misiones en el servidor, con sus propios escenarios.' },
  { nombre: 'Moderador de Élite',          area: 'Moderación', texto: 'Moderador de confianza: atiende reportes y sanciona, con más atribuciones que un moderador.' },
  { nombre: 'Event Master',                area: 'Eventos',    texto: 'Hace y acompaña eventos en el servidor (personajes, situaciones y apoyo a los Game Masters).' },
  { nombre: 'Moderador/a',                 area: 'Moderación', texto: 'Hace cumplir las normas del servidor: atiende reportes, tickets y sanciona cuando hace falta.' },
];
const ordenStaff = r => { const i = RANGOS_STAFF.findIndex(x => x.nombre === r); return i < 0 ? 99 : i; };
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
  const enStaff = activos.filter(m => m.rango_staff).sort((a, b) => ordenStaff(a.rango_staff) - ordenStaff(b.rango_staff) || compararRango(a, b));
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
          ${dato('Élite', eliteEsc(m))}
          ${dato('Rango en el staff', m.rango_staff)}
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
        <h4 class="esc-sub">Miembros de la 21 en el staff de Unity</h4>
        <p class="tenue esc-p">Estos miembros de la legión también forman parte del staff del servidor. Se los puede contactar para coordinar eventos o por temas de moderación.</p>
        ${enStaff.length ? `<ul class="esc-staff">${enStaff.map(m => `<li><a href="#/perfil?id=${m.id}"><strong>${esc(m.grado)} ${esc(m.nombre)}</strong></a><span>${esc(m.rango_staff)}</span></li>`).join('')}</ul>`
          : '<p class="tenue esc-p">Por ahora no hay miembros de la legión en el staff.</p>'}
        <h4 class="esc-sub">Orden jerárquico del staff</h4>
        <p class="tenue esc-p">De mayor a menor. El staff se divide en dos áreas: <b>Eventos</b> y <b>Moderación</b>.</p>
        <ol class="esc-jerarquia">${RANGOS_STAFF.map(r => `<li><div><strong>${esc(r.nombre)}</strong><span class="esc-area ${r.area === 'Eventos' ? 'ev' : r.area === 'Moderación' ? 'mod' : 'dir'}">${esc(r.area)}</span></div><p>${esc(r.texto)}</p></li>`).join('')}</ol>
        <h4 class="esc-sub">Cómo pueden ayudar a la legión</h4>
        <ul class="esc-p esc-ayuda">
          <li><b>Eventos:</b> armar misiones, entrenamientos o escenarios para la legión y coordinar fechas con la comandancia.</li>
          <li><b>Moderación:</b> resolver reportes y problemas de conducta en el servidor que afecten a la legión.</li>
          <li><b>Comunicación:</b> llevar al staff las propuestas o inquietudes de la legión y traer las novedades del servidor.</li>
        </ul>
      </aside>
    </div>`;
}
