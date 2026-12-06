/* Panel de control 21st — Herramienta de ascensos: lectura de informes */

/* ============================================================ HERRAMIENTA DE ASCENSOS
   1) Se pega el mensaje de cada informe tal cual. El título ("REGISTRO DE … [LUGAR | FECHA]") dice qué actividad es
      (ver ACTIVIDADES_ASC); de ahí salen también la fecha y, de la lista, los participantes. En cada informe se marca
      qué se contabiliza: Soldados, Cabos o ambos (nunca Sargento en adelante).
   2) Quien la cargó la guarda: queda pública "sin verificar" y cualquiera puede corregirla (juntar nombres, borrar, editar).
   3) "Verificar y guardar" la deja fija en el historial, lista para la captura de Discord. */
const GRUPOS_ASCENSO = {
  soldados: { titulo: 'Soldados', rangos: () => CATEGORIA_POR_RANGO.soldados },
  cabos:    { titulo: 'Cabos',    rangos: () => CATEGORIA_POR_RANGO.cabos },
};
/* Glosario de títulos. tipo = cómo cuenta en el recuento de ascensos · bu = en qué columna de Actividad BU suma
   Se prueban en orden: "ENTRENAMIENTO BU" antes que "ENTRENAMIENTO". */
const ACTIVIDADES_ASC = {
  ent_bu:     { titulo: 'Registro de Entrenamiento BU',            nombre: 'Entrenamiento BU',               tipo: 'ent', bu: 'ent_bu_part', re: /^ENTRENAMIENTO\s+(BU\b|B\.U|BLACK\s*-?\s*OUT)/ },
  ent_21:     { titulo: 'Registro de Entrenamiento',               nombre: 'Entrenamiento 21st',             tipo: 'ent', re: /^ENTRENAMIENTO\b/ },
  cap_asalto: { titulo: 'Registro de Capacitación Asalto',         nombre: 'Capacitación élite · Asalto', como: 'ent_21',    tipo: 'ent', re: /^CAPACITACION\s+(DE\s+)?ASALTO\b/ },
  cap_apoyo:  { titulo: 'Registro de Capacitación Apoyo',          nombre: 'Capacitación élite · Apoyo', como: 'ent_21',     tipo: 'ent', re: /^CAPACITACION\s+(DE\s+)?APOYO\b/ },
  cap_recon:  { titulo: 'Registro de Capacitación Reconocimiento', nombre: 'Capacitación élite · Reconocimiento', como: 'ent_21', tipo: 'ent', re: /^CAPACITACION\s+(DE\s+)?RECON/ },
  minirol:    { titulo: 'Registro de Minirol',                     nombre: 'Minirol',                        tipo: 'minirol', re: /^MINI\s*-?\s*ROL/ },
  mision:     { titulo: 'Registro de Misión',                      nombre: 'Misión',                         tipo: 'mision', bu: 'misiones', re: /^MISION\b/ },
  rol_pj:     { titulo: 'Registro de Operativo',                   nombre: 'Rol de PJ',                      tipo: 'rol_pj', re: /^OPERATIVO\b/ },
};
// Las capacitaciones se detectan por detrás, pero se muestran y cuentan como Entrenamiento 21st
const visibleAsc = a => ACTIVIDADES_ASC[a]?.como || a;
const nombreActAsc = a => ACTIVIDADES_ASC[visibleAsc(a)]?.nombre || '';
const COLUMNAS_FIJAS_ASC = ['ent', 'mision', 'minirol', 'rol_pj'];   // siempre se muestran, aunque estén en cero
const NOMBRE_COL_BU = { misiones: 'Misiones', ent_bu_part: 'Ent. BU participante' };
const TIPOS_INFORME_ASC = {
  ent:    { nombre: 'Entrenamiento', plural: 'Entrenamientos' },
  mision: { nombre: 'Misión',        plural: 'Misiones' },
  minirol:{ nombre: 'Minirol',       plural: 'Miniroles' },
  rol_pj: { nombre: 'Rol de PJ',     plural: 'Roles de PJ' },
  cap:    { nombre: 'Capacitación',  plural: 'Capacitaciones', oculto: true },   // ahora cuenta como Entrenamiento; queda por revisiones viejas
  otro:   { nombre: 'Otra actividad', plural: 'Otras' },
};
// Revisiones guardadas antes (un solo tipo para todos los informes)
const REVISIONES_ASCENSO = {
  soldados: { titulo: 'Soldados', grupos: ['soldados'] },
  tropa:    { titulo: 'Soldados y Cabos', grupos: ['soldados', 'cabos'] },
};
const CLAVE_ASCENSOS = 'bd21_ascensos_v2';
const normNombreAsc = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const RE_DISCORD = /^https:\/\/([a-z]+\.)?(discord\.com|discordapp\.com)\/channels\/\S+$/i;
const rangosDeGrupos = grupos => new Set(grupos.flatMap(g => GRUPOS_ASCENSO[g]?.rangos() || []).map(normRango));
const gruposDeInforme = (inf, revision) => inf.cuenta?.length ? inf.cuenta : (REVISIONES_ASCENSO[revision]?.grupos || ['soldados']);
const textoGrupos = g => g.map(x => GRUPOS_ASCENSO[x]?.titulo).filter(Boolean).join(' y ');

// Letras "de fantasía" (🅿🅰🆁…, Ⓟ, 𝐏, ＰＡＲ…) → letras comunes, sin tildes
function letrasPlanasAsc(t) {
  let out = '';
  for (const ch of String(t || '')) {
    const c = ch.codePointAt(0);
    if (c >= 0x1F130 && c <= 0x1F149) out += String.fromCharCode(65 + c - 0x1F130);       // 🄰 cuadradas
    else if (c >= 0x1F150 && c <= 0x1F169) out += String.fromCharCode(65 + c - 0x1F150);  // 🅐 círculo negro
    else if (c >= 0x1F170 && c <= 0x1F189) out += String.fromCharCode(65 + c - 0x1F170);  // 🅰 cuadrado negro
    else if (c >= 0x1F1E6 && c <= 0x1F1FF) out += String.fromCharCode(65 + c - 0x1F1E6);  // 🇦 indicadores regionales
    else out += ch;
  }
  return out.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}
// Segunda parte de un rango escrito separado: "SGT 2", "CBO 1°", "SGT MYR", "CBO Mayor", "CMD B"
function sufijoRangoAsc(t) {
  const x = letrasPlanasAsc(t).toUpperCase().replace(/[°º.\[\]()]/g, '');
  if (/^(M|MY|MYR|MAY|MAYOR)$/.test(x)) return 'M';
  if (/^(1|1RO|1ERO|1ER|1RA|PRIMERO)$/.test(x)) return '1';
  if (/^(2|2DO|2DA|SEGUNDO)$/.test(x)) return '2';
  if (x === 'B') return 'B';
  return null;
}
const tokenRangoAsc = t => letrasPlanasAsc(t).toUpperCase().replace(/[°º.\[\]()<>]/g, '');
// Rango al principio de una lista de palabras → { grado, usadas } (o null)
function rangoInicialAsc(partes, rangos) {
  if (!partes.length) return null;
  const base = tokenRangoAsc(partes[0]);
  if (partes.length > 1) {
    const suf = sufijoRangoAsc(partes[1]);
    const dos = suf && rangos.find(x => x.n === base + suf);
    if (dos) return { grado: dos.r, usadas: 2 };
  }
  const uno = rangos.find(x => x.n === base);
  return uno ? { grado: uno.r, usadas: 1 } : null;
}
// Saca el rol escrito al final de un texto libre ("Taitus - Lider", "Isagi Sub lider")
function separarRolFinalAsc(t) {
  let base = t, rol = '';
  const g = /\s[-–—:|]\s(.*)$/.exec(base); if (g) { rol += ' ' + g[1]; base = base.slice(0, g.index); }
  const fin = RE_ROL_ASC.exec(base); if (fin) { rol += ' ' + fin[0]; base = base.slice(0, fin.index); }
  return { base, rol };
}
const limpiarNombreAsc = t => String(t || '').replace(/[<>\[\]]/g, ' ').replace(/^[\s\-–—:|.,*_~]+|[\s\-–—:|.,*_~]+$/g, '').replace(/\s+/g, ' ').trim();

// Lee un renglón de participante. Acepta, entre otros:
//   <SDO2 Taitus> (Lider)    SGT MYR Mordecai    CBO 1° Elen    [CBO1] <Isagi> Sub lider    [SDO] Clover - 2do al mando
function leerRenglonAscenso(l, rangos) {
  let s = String(l || '').replace(/^[\s•·*>\-–—]+/, '').trim();
  // Entre paréntesis puede venir el rol (Líder) o el otro nombre con el que estuvo: "Scope (Keller)", "Scope (John Mercer)"
  const parens = [...s.matchAll(/\(([^)]*)\)/g)].map(m => m[1].trim());
  let rolTxt = parens.join(' ');
  const alias = parens.filter(x => x && !rolAscenso(x)).join(' ').trim();
  s = s.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  let grado = null, nombre = '', m;
  if ((m = /^\[([^\]]+)\]\s*<([^>]+)>(.*)$/.exec(s))) {            // [SGT2] <Khos Varen> rol
    const r = rangoInicialAsc(m[1].trim().split(/\s+/), rangos); grado = r?.grado; nombre = m[2]; rolTxt += ' ' + m[3];
  } else if ((m = /^\[([^\]]+)\]\s*(.*)$/.exec(s))) {             // [SDO] Clover rol
    const r = rangoInicialAsc(m[1].trim().split(/\s+/), rangos); grado = r?.grado;
    const x = separarRolFinalAsc(m[2]); nombre = x.base; rolTxt += x.rol;
  } else {
    let cuerpo = s;
    const ang = /^<([^>]+)>(.*)$/.exec(s);                           // <SDO2 Taitus> rol
    if (ang) { cuerpo = ang[1]; rolTxt += ' ' + ang[2]; }
    else { const x = separarRolFinalAsc(s); cuerpo = x.base; rolTxt += x.rol; }   // SGT MYR Mordecai rol
    const partes = cuerpo.replace(/[<>]/g, ' ').trim().split(/\s+/);
    const r = rangoInicialAsc(partes, rangos);
    if (r) { grado = r.grado; nombre = partes.slice(r.usadas).join(' '); }
  }
  nombre = limpiarNombreAsc(nombre);
  if (!grado || !nombre) return null;
  return { grado, nombre, rol: rolAscenso(rolTxt), alias: limpiarNombreAsc(alias) };
}
// "Sub-Lider", "Segundo al mando", "2do al mando" → sub · "Lider", "Primero al mando", "1ero al mando" → lider
const sinTildesAsc = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const RE_SUB_ASC = /sub\s*-?\s*lider|co\s*-?\s*lider|segundo\s+al\s+mando|2\s*(do|da|°|º|o)?\s+al\s+mando/;
const RE_LIDER_ASC = /lider|leader|primero\s+al\s+mando|1\s*(ero|ro|er|°|º|o)?\s+al\s+mando/;
const RE_ROL_ASC = /\s(sub\s*-?\s*l[ií]der|l[ií]der|(primero|segundo|1\s*(ero|ro|er|°|º)?|2\s*(do|°|º)?)\s+al\s+mando)\s*$/i;
function rolAscenso(t) {
  const s = sinTildesAsc(t);
  return RE_SUB_ASC.test(s) ? 'sub' : RE_LIDER_ASC.test(s) ? 'lider' : '';
}

// Actividad según el título del informe: "REGISTRO DE <ACTIVIDAD> [LUGAR | FECHA]". Solo valen los títulos del glosario.
function actividadDeTitulo(titulo) {
  const m = /REGISTRO\s+DE\s+([^\[]*)/.exec(letrasPlanasAsc(titulo).toUpperCase());
  const t = m ? m[1].trim() : '';
  return Object.keys(ACTIVIDADES_ASC).find(a => ACTIVIDADES_ASC[a].re.test(t)) || '';
}
// Lo que va entre corchetes: [LUGAR | FECHA]
function lugarFechaDeTitulo(titulo, ref = new Date()) {
  const m = /\[([^\]]*)\]/.exec(titulo || '');
  const partes = (m ? m[1] : '').split('|').map(x => x.trim());
  const f = /(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[\/.\-]\s*(\d{4}|\d{2}))?/.exec(partes.length > 1 ? partes.slice(1).join(' ') : partes[0] || '');
  let fecha = null;
  if (f) {
    const dia = +f[1], mes = +f[2];
    let anio = f[3] ? (+f[3] < 100 ? 2000 + +f[3] : +f[3]) : ref.getFullYear();
    if (!f[3] && new Date(anio, mes - 1, dia) - ref > 60 * 864e5) anio--;   // sin año: en enero, "30/12" es del año anterior
    const d = new Date(anio, mes - 1, dia);
    if (d.getMonth() === mes - 1 && d.getDate() === dia) fecha = d;
  }
  return { lugar: partes.length > 1 ? partes[0] : '', fecha };
}
// Actividad de un informe cargado (los guardados antes solo tienen el tipo)
const actividadInforme = inf => ACTIVIDADES_ASC[inf.actividad] ? inf.actividad
  : inf.tipo === 'ent' || inf.tipo === 'cap' ? (esTituloBU(inf.titulo || '') ? 'ent_bu' : inf.tipo === 'ent' ? 'ent_21' : '')
  : ACTIVIDADES_ASC[inf.tipo] ? inf.tipo : '';
// Fecha de la actividad: la del título; si no se entiende, la del link
const fechaInforme = (inf, porDefecto) => {
  const delLink = fechaDeLinkDiscord(inf.link) || porDefecto || new Date();
  return lugarFechaDeTitulo(inf.titulo, delLink).fecha || delLink;
};

// Lee el mensaje completo de un informe (o solo la lista de participantes).
// Devuelve { titulo, actividad, lineas: [{ grado, nombre, rol }], noLeidas: [texto] }.
function leerInformeAscenso(texto) {
  const rangos = RANGOS_LEGION.map(r => ({ r, n: normRango(r) }));
  const todas = String(texto || '').split(/\r?\n/).map(x => x.trim());
  // Título: el renglón "REGISTRO DE …"; si no está, el primero del primer bloque de código, o el primer renglón con texto
  let titulo = todas.find(x => /REGISTRO\s+DE\s/i.test(letrasPlanasAsc(x))) || '';
  for (let i = 0; i < todas.length && !titulo; i++) {
    if (/^```/.test(todas[i])) {
      const resto = todas[i].replace(/^```\w*\s*/, '').replace(/```$/, '').trim();
      if (resto) { titulo = resto; break; }
      const sig = todas.slice(i + 1).find(x => x && !/^```/.test(x));
      if (sig) { titulo = sig.replace(/```$/, '').trim(); break; }
    }
  }
  if (!titulo) titulo = todas.find(x => x && !/^</.test(x) && !/^(#|\*\*|[-+]|━)/.test(x)) || '';
  titulo = titulo.replace(/^```\w*\s+/, '').replace(/[*_`#]/g, '').trim();

  // Participantes: lo que viene después de "PARTICIPANTES" hasta que cierra el bloque; si no hay ese título,
  // los renglones que empiezan con "<"; si tampoco, todos los renglones (una lista pegada sola).
  // El título "PARTICIPANTES" puede venir decorado (━━ PARTICIPANTES ━━, 🅿🅰🆁🆃🅸🅲🅸🅿🅰🅽🆃🅴🆂, etc.)
  let candidatas;
  const iPart = todas.findIndex(x => /PARTICIPANTES/i.test(letrasPlanasAsc(x)));
  const pareceLista = x => /^(<[^@#:!]|\[)/.test(x);
  if (iPart >= 0) {
    candidatas = [];
    for (const x of todas.slice(iPart + 1)) {
      if (/^```/.test(x)) break;
      // otra sección decorada después de la lista (━━ OBSERVACIONES ━━, ## ..., **...**)
      if (candidatas.some(Boolean) && /^(#{1,3}\s|\*\*|━|═|─{3}|-{3})/.test(x) && !leerRenglonAscenso(x, rangos)) break;
      candidatas.push(x);
    }
  } else candidatas = todas;   // sin título: se prueban todos los renglones; solo avisa de los que parecen de la lista
  const lineas = [], noLeidas = [];
  for (const l of candidatas) {
    if (!l || /^<[@#:!]/.test(l)) continue;           // menciones de Discord (<@...>, <#...>)
    if (!/[\p{L}\p{N}]/u.test(letrasPlanasAsc(l))) continue;  // renglones solo decorativos (━━━, emojis)
    const r = leerRenglonAscenso(l, rangos);
    if (r) lineas.push(r);
    else if (iPart >= 0 || pareceLista(l)) noLeidas.push(l);
  }
  return { titulo, actividad: actividadDeTitulo(titulo), lineas, noLeidas };
}

// Recuento por persona. Cada persona: { k, nombre, grado, por: {tipo: n}, actividades, lider, sub, informes: [índices] }
function recontarAscenso(informes, revision) {
  const personas = new Map();
  informes.forEach((inf, i) => {
    const rangos = rangosDeGrupos(gruposDeInforme(inf, revision));
    const tipo = inf.tipo || 'otro';
    for (const l of leerInformeAscenso(inf.texto).lineas) {
      if (!rangos.has(normRango(l.grado))) continue;
      const k = normNombreAsc(l.nombre);
      if (!personas.has(k)) personas.set(k, { k: Math.random().toString(36).slice(2, 9), nombre: l.nombre, grado: l.grado, por: {}, actividades: 0, lider: 0, sub: 0, informes: [] });
      const p = personas.get(k);
      p.grado = l.grado;
      if (!p.informes.includes(i)) { p.informes.push(i); p.por[tipo] = (p.por[tipo] || 0) + 1; p.actividades++; }
      if (l.rol === 'lider') p.lider++;
      if (l.rol === 'sub') p.sub++;
    }
  });
  return [...personas.values()];
}
// Personas de revisiones viejas (sin desglose por tipo)
function normalizarPersonaAsc(p) {
  p.k = p.k || Math.random().toString(36).slice(2, 9);
  p.informes = p.informes || [];
  if (!p.por) p.por = { otro: +p.actividades || 0 };
  p.actividades = Object.values(p.por).reduce((s, n) => s + (+n || 0), 0);
  return p;
}
const tiposUsadosAsc = personas => Object.keys(TIPOS_INFORME_ASC).filter(t => COLUMNAS_FIJAS_ASC.includes(t) || personas.some(p => +p.por?.[t]));

// Distancia de edición (para sugerir nombres parecidos)
function distanciaNombres(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function posiblesDuplicados(personas, descartados) {
  const res = [];
  for (let i = 0; i < personas.length; i++) for (let j = i + 1; j < personas.length; j++) {
    const a = normNombreAsc(personas[i].nombre), b = normNombreAsc(personas[j].nombre);
    if (!a || !b || descartados.has([personas[i].k, personas[j].k].sort().join('|'))) continue;
    const sa = a.replace(/[^a-z0-9]/g, ''), sb = b.replace(/[^a-z0-9]/g, '');
    const corto = sa.length <= sb.length ? sa : sb, largo = sa.length <= sb.length ? sb : sa;
    const parecido = sa === sb
      || (corto.length >= 3 && (largo.startsWith(corto) || a.split(' ').includes(b) || b.split(' ').includes(a)))
      || (Math.min(sa.length, sb.length) >= 3 && distanciaNombres(sa, sb) <= (Math.min(sa.length, sb.length) >= 7 ? 2 : 1));
    if (parecido) res.push([personas[i], personas[j]]);
  }
  return res;
}
