/* =====================================================================
   Panel de control 21st — interfaz
   ===================================================================== */

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

/* Íconos de línea del menú (SVG). Si una sección no tiene, usa el símbolo de config.js */
const ICONOS_MENU = {
  inicio:       '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h5v-6h4v6h5V9"/>',
  perfil:       '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-4 4.4-6 8-6s6.6 2 8 6"/>',
  escalafon:    '<path d="M12 3 4 7l8 4 8-4z"/><path d="m4 12 8 4 8-4M4 17l8 4 8-4"/>',
  calendario:   '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  reglamento:   '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7h6M9 11h6"/>',
  actividad:    '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  inactividad:  '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
  inactividades: '<path d="M15.5 14A7 7 0 1 1 8 5.5a5.2 5.2 0 0 0 7.5 8.5z"/><path d="M17 5h4M18 9h3M14 19h7"/>',
  foro:         '<rect x="8" y="7" width="8" height="13" rx="4"/><path d="M12 7V5M9.5 4.5 10.5 6M14.5 4.5 13.5 6M4 13h4M16 13h4M5 19l3-1.5M19 19l-3-1.5M5 8l3 2M19 8l-3 2"/>',
  suboficiales: '<path d="m5 9 7-4 7 4M5 14l7-4 7 4M5 19l7-4 7 4"/>',
  elites:       '<path d="M12 3l8 3v6c0 4.6-3.4 8-8 9-4.6-1-8-4.4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  bu:           '<path d="M9 2.5C4.3 4.6 4 11.2 9.6 14.2"/><path d="M15 2.5c4.7 2.1 5 8.7-.6 11.7"/><path d="M12 4.5c-1.9 3.2-1.9 8.3 0 12.8 1.9-4.5 1.9-9.6 0-12.8z"/><path d="M10.2 18.6c-3.6.1-6.4-1.5-7.9-4.4M13.8 18.6c3.6.1 6.4-1.5 7.9-4.4"/><path d="M10.8 21.3c-3 .1-5.4-.8-7-2.5M13.2 21.3c3 .1 5.4-.8 7-2.5"/>',
  ascensos:     '<path d="M12 20V5M5.5 11.5 12 5l6.5 6.5"/><path d="M5 20h14"/>',
  nombres:      '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4M13 20h7"/>',
  soldados:     '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>',
  cabos:        '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>',
  miembros:     '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 15.2c2 .6 3.2 2.2 3.7 4.8"/>',
  oficiales:    '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8z"/>',
  revision:     '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>',
  usuarios:     '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
};
const iconoMenu = (id, simbolo) => ICONOS_MENU[id]
  ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS_MENU[id]}</svg>`
  : esc(simbolo || '•');

const DIAS = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];

const estado = {
  perfil: null,
  ajustes: {},
  seccion: 'inicio',
  anio: new Date().getFullYear(),
  mes: new Date().getMonth() + 1,
  cal: { anio: new Date().getFullYear(), mes: new Date().getMonth() + 1 },
  limpiezas: [],
};

/* ------------------------------------------------------------ utilidades */
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const fechaISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const esAdmin = () => (estado.perfil?.rango ?? 0) >= RANGO_ADMIN;
const miRango = () => estado.perfil?.rango ?? 0;
const soyElite = () => !!ELITES[estado.miembro?.elite];
// Planillas de actividad: solo el Administrador Web las edita a mano (se llenan con lo que se registra). El resto de las secciones, comandante en adelante
const puedeEditarSeccion = id => esAdmin() || (!CATEGORIAS[id] && miRango() >= 6);
const puedeEditar = () => puedeEditarSeccion(estado.seccion);
// Qué actividades puede registrar cada rango (la base controla lo mismo en registrar_actividad)
function puedeTipoActividad(tipo, enBU) {
  const r = miRango();
  if (r < 2) return false;
  if (r >= 6) return true;
  switch (tipo) {
    case 'ent_esp': case 'try_esp': return soyElite();
    case 'ent_21': case 'rol_pj': case 'minirol': case 'try_21': return r >= 3;
    case 'ent_bu': return r >= 3 && enBU;
    case 'try_bu': return r >= 4;
    default: return false;
  }
}
// Qué actividades puede reclamar cada rango en el calendario
function puedeTipoEvento(nombre, enBU) {
  const r = miRango();
  if (r < 2) return false;
  if (r >= 6) return true;
  switch (nombre) {
    case 'Capacitación élite': return soyElite();
    case 'Entrenamiento 21': case 'Rol de PJ': case 'Mini rol': return r >= 3;
    case 'Entrenamiento BU': return r >= 4 || (r >= 3 && enBU);
    case 'Try Blackout Unit': case 'Misión': return r >= 4;
    default: return false;   // Reunión: comandante en adelante
  }
}
// Perfiles ajenos: oficial en adelante ve a élites, suboficiales y de ahí para abajo; comandante en adelante, a todos
const puedeVerPerfil = m => !!m && (m.id === estado.perfil.miembro_id || esAdmin() || miRango() >= 6
  || (miRango() >= 4 && !['oficiales', 'comandantes'].includes(m.categoria)));
const nombreRango = r => RANGOS[r] || `Rango ${r}`;
const colorTipo = t => (TIPOS_EVENTO.find(x => x.nombre === t) || { color: '#64748b' }).color;
// Cuándo termina una actividad del calendario: a su hora de fin (si es menor que la de inicio, al día siguiente);
// si no tiene hora de fin, al final del día. Las que ya terminaron no se muestran en el calendario.
function finEv(e) {
  const fin = /^\d{1,2}:\d{2}$/.test(e.hora_fin || '') ? e.hora_fin.padStart(5, '0') : '23:59';
  const d = new Date(`${e.fecha}T${fin}`);
  if (e.hora_fin && e.hora && fin <= String(e.hora).padStart(5, '0')) d.setDate(d.getDate() + 1);
  return d;
}
const terminoEv = e => finEv(e) < new Date();
// Rango [inicio, fin) de una actividad; si no tiene hora de fin se toma como de 2 horas (igual que la base)
function rangoEv(fecha, hora, horaFin) {
  if (!/^\d{1,2}:\d{2}/.test(hora || '')) return null;
  const ini = new Date(`${fecha}T${hora.slice(0, 5).padStart(5, '0')}`);
  let fin;
  if (/^\d{1,2}:\d{2}$/.test(horaFin || '')) { fin = new Date(`${fecha}T${horaFin.padStart(5, '0')}`); if (fin <= ini) fin.setDate(fin.getDate() + 1); }
  else fin = new Date(ini.getTime() + 2 * 3600e3);
  return [ini, fin];
}
const MAX_HORAS_EVENTO = 2;
const horarioEv = e => e.hora ? e.hora + (e.hora_fin ? ' a ' + e.hora_fin : '') : '';
const textoTipo = t => TIPOS_EVENTO.find(x => x.nombre === t)?.texto || '#fff';
// Nombre del tipo con la especialidad entre paréntesis, ej.: "Capacitación élite (Asalto)"
const nombreTipoEv = e => (e.tipo || 'Actividad') + (e.especialidad && ESPECIALIDADES_CAP[e.especialidad] ? ` (${ESPECIALIDADES_CAP[e.especialidad]})` : '');
const numero = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const formatoNum = n => Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');

function aviso(texto, tipo = '') {
  const el = document.createElement('div');
  el.className = 'aviso ' + tipo;
  el.textContent = texto;
  $('#avisos').appendChild(el);
  setTimeout(() => el.remove(), tipo === 'error' ? 5000 : 2600);
}
const fallo = e => { console.error(e); aviso(e.message || String(e), 'error'); };

function abrirModal(titulo, html, alMontar) {
  $('#modal-titulo').textContent = titulo;
  $('#modal-cuerpo').innerHTML = html;
  $('#modal-fondo').hidden = false;
  alMontar && alMontar($('#modal-cuerpo'));
  const primero = $('#modal-cuerpo input, #modal-cuerpo select, #modal-cuerpo textarea');
  primero && primero.focus();
}
function cerrarModal() { $('#modal-fondo').hidden = true; $('#modal-cuerpo').innerHTML = ''; $('#modal-fondo .modal').classList.remove('modal-config'); }

function confirmar(titulo, mensaje, textoBoton = 'Confirmar') {
  return new Promise(resolver => {
    abrirModal(titulo, `<p style="margin:0 0 18px;line-height:1.5">${esc(mensaje)}</p>
      <div class="modal-pie"><button class="btn" data-no>Cancelar</button><button class="btn primario" data-si>${esc(textoBoton)}</button></div>`,
      c => {
        $('[data-no]', c).onclick = () => { cerrarModal(); resolver(false); };
        $('[data-si]', c).onclick = () => { cerrarModal(); resolver(true); };
      });
  });
}

function descargar(nombre, contenido, tipo = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob(['﻿' + contenido], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const celdaCSV = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

/* ------------------------------------------------------------ acceso */
let modoAcceso = 'entrar';

function mostrarAcceso() {
  $('#app').hidden = true;
  $('#pantalla-espera').hidden = true;
  $('#pantalla-acceso').hidden = false;
}

/* ------------------------------------------------------------ cuenta pendiente de aprobación */
let limpiarEspera = null;
function mostrarEspera(perfil) {
  estado.perfil = null;
  $('#app').hidden = true;
  $('#pantalla-acceso').hidden = true;
  $('#pantalla-espera').hidden = false;
  const baja = perfil.estado === 'baja';
  const rechazada = perfil.estado === 'rechazada', datos = !baja && (perfil.estado === 'datos' || corrigiendoDatos);
  $('#espera-icono').textContent = rechazada || baja ? '✕' : datos ? '✎' : '⏳';
  $('#espera-titulo').textContent = baja ? 'Cuenta dada de baja' : rechazada ? 'Cuenta no aprobada' : datos ? 'Completá tus datos de la legión' : 'Cuenta pendiente de aprobación';
  $('#espera-texto').textContent = baja
    ? 'Tu miembro figura como inactivo en la legión, así que la cuenta no puede entrar al panel. Si volviste, pedile a un comandante que te reactive.'
    : rechazada
    ? 'Un administrador no aprobó esta cuenta. Si creés que es un error, hablá con un administrador de la legión.'
    : datos ? 'Antes de pedir acceso al panel, declará tus datos in-game. Con esto un administrador te identifica y aprueba tu cuenta.'
    : 'Tus datos se enviaron. Un administrador tiene que aprobar tu cuenta y vincularla con tu nombre en la legión antes de que puedas entrar al panel. Esta pantalla se actualiza sola cuando te aprueben.';
  $('#espera-cuenta').textContent = `${perfil.nombre || ''} · ${perfil.email || ''}`;
  const f = $('#form-datos');
  f.hidden = !datos;
  $('#btn-espera-comprobar').hidden = datos;
  $('#btn-espera-corregir').hidden = datos || perfil.estado !== 'pendiente';
  $('#decl-resumen').hidden = datos || rechazada || !perfil.decl_clon;
  if (!$('#decl-resumen').hidden) $('#decl-resumen').innerHTML = `
    <div><span class="dato-etiqueta">Rango</span><div>${esc(perfil.decl_grado)}</div></div>
    <div><span class="dato-etiqueta">Clon</span><div>${esc(perfil.decl_clon)}</div></div>
    <div><span class="dato-etiqueta">Jedi</span><div>${esc(perfil.decl_jedi || '—')}</div></div>
    <div><span class="dato-etiqueta">Discord ID</span><div class="mono">${esc(perfil.decl_discord)}</div></div>`;
  if (datos) {
    f.grado.innerHTML = '<option value="">— Elegí tu rango —</option>' + [...RANGOS_LEGION].reverse().map(g => `<option>${esc(g)}</option>`).join('');
    f.grado.value = perfil.decl_grado || ''; f.clon.value = perfil.decl_clon || perfil.nombre || '';
    f.jedi.value = perfil.decl_jedi || ''; f.discord.value = perfil.decl_discord || '';
    $('#datos-error').hidden = true;
    f.onsubmit = async ev => {
      ev.preventDefault();
      const d = { grado: f.grado.value, clon: f.clon.value.trim(), jedi: f.jedi.value.trim(), discord: f.discord.value.trim() };
      d.discord = d.discord.replace(/^@+/, '').trim();
      if (d.discord.length < 2) { $('#datos-error').textContent = 'Escribí tu usuario de Discord.'; $('#datos-error').hidden = false; return; }
      $('#btn-datos').disabled = true;
      try { await api.completarDatosCuenta(d); corrigiendoDatos = false; aviso('Datos enviados. Ahora falta que un administrador apruebe tu cuenta.'); await comprobarEspera(false); }
      catch (e) { $('#datos-error').textContent = e.message; $('#datos-error').hidden = false; }
      finally { $('#btn-datos').disabled = false; }
    };
  }
  if (limpiarEspera) { try { limpiarEspera(); } catch {} limpiarEspera = null; }
  if (perfil.estado === 'pendiente' && !MODO_DEMO) limpiarEspera = api.suscribir('perfiles', () => comprobarEspera(false));
}
let corrigiendoDatos = false;
async function comprobarEspera(conAviso = true) {
  try {
    const p = await api.sesionActual();
    if (!p) return mostrarAcceso();
    if (p.estado && p.estado !== 'aprobada') { mostrarEspera(p); if (conAviso && p.estado === 'pendiente') aviso('Tu cuenta todavía no fue aprobada.'); return; }
    if (limpiarEspera) { try { limpiarEspera(); } catch {} limpiarEspera = null; }
    $('#pantalla-espera').hidden = true;
    await entrarApp(p);
  } catch (e) { fallo(e); }
}

function iniciarAcceso() {
  $$('.pestana').forEach(b => b.onclick = () => {
    modoAcceso = b.dataset.modo;
    $$('.pestana').forEach(x => x.classList.toggle('activa', x === b));
    $$('[data-solo="registrar"]').forEach(x => x.hidden = modoAcceso !== 'registrar');
    $('#btn-acceso').textContent = modoAcceso === 'registrar' ? 'Crear cuenta' : 'Entrar';
    $('[name=pass]').autocomplete = modoAcceso === 'registrar' ? 'new-password' : 'current-password';
    $('#acceso-error').hidden = true; $('#acceso-info').hidden = true;
  });

  $('#form-acceso').onsubmit = async ev => {
    ev.preventDefault();
    const f = ev.target, btn = $('#btn-acceso');
    const email = f.email.value.trim(), pass = f.pass.value, nombre = f.nombre.value.trim();
    $('#acceso-error').hidden = true; $('#acceso-info').hidden = true;
    if (modoAcceso === 'registrar' && !nombre) return mostrarErrorAcceso('Poné tu nombre.');
    btn.disabled = true;
    try {
      const perfil = modoAcceso === 'registrar' ? await api.registrar(email, pass, nombre) : await api.entrar(email, pass);
      if (!perfil) {
        $('#acceso-info').textContent = 'Cuenta creada. Revisá tu email para confirmarla y después iniciá sesión.';
        $('#acceso-info').hidden = false;
      } else {
        f.reset();
        await entrarApp(perfil);
      }
    } catch (e) { mostrarErrorAcceso(e.message); }
    finally { btn.disabled = false; }
  };
}
function mostrarErrorAcceso(m) { $('#acceso-error').textContent = m; $('#acceso-error').hidden = false; }

/* ------------------------------------------------------------ app */
async function entrarApp(perfil) {
  if (perfil.estado && perfil.estado !== 'aprobada') return mostrarEspera(perfil);
  estado.perfil = perfil;
  try { estado.ajustes = await api.obtenerAjustes(); } catch (e) { fallo(e); }
  $('#pantalla-acceso').hidden = true;
  $('#app').hidden = false;
  $('#usuario-nombre').textContent = perfil.nombre;
  $('#usuario-rango').textContent = nombreRango(perfil.rango);
  $('#usuario-avatar').textContent = (perfil.nombre || '?').trim().charAt(0).toUpperCase();
  estado.miembro = null;
  if (perfil.miembro_id) {
    try {
      const m = (await api.listarMiembros()).find(x => x.id === perfil.miembro_id);
      if (m) { estado.miembro = m; $('#usuario-rango').textContent = `${nombreRango(perfil.rango)} · ${m.grado} ${m.nombre}`; pintarAvatarUsuario(m); }
    } catch {}
  }
  iniciarReloj();
  pintarMenu();
  navegar();
  actualizarPendientes();
  if (esAdmin() && !estado.subPendientes && !MODO_DEMO) estado.subPendientes = api.suscribir('perfiles', () => actualizarPendientes());
}

async function actualizarPendientes() {
  if (!esAdmin()) return;
  try {
    const n = (await api.listarPerfiles()).filter(p => p.estado === 'pendiente').length;
    const a = $('.menu-item[data-id="usuarios"]');
    if (!a) return;
    a.querySelector('.menu-contador')?.remove();
    if (n) a.insertAdjacentHTML('beforeend', `<span class="menu-contador" title="${n} cuenta${n === 1 ? '' : 's'} pendiente${n === 1 ? '' : 's'} de aprobación">${n}</span>`);
  } catch {}
}

// Hora de Argentina (la del servidor de referencia) en la barra de arriba
let relojArg = null;
function iniciarReloj() {
  const el = $('#reloj-arg'); if (!el || relojArg) return;
  const fmt = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const pintar = () => { el.innerHTML = `<span class="reloj-hora">${fmt.format(new Date())}</span><span class="reloj-zona">ARG</span>`; };
  pintar(); relojArg = setInterval(pintar, 1000);
}

function seccionesVisibles() {
  return SECCIONES.filter(s => !s.oculta && estado.perfil.rango >= s.rangoMinimo);
}

function pintarMenu() {
  let html = '', grupo = null;
  for (const s of seccionesVisibles().filter(s => s.enMenu !== false)) {
    if (s.grupo !== grupo) { grupo = s.grupo; if (grupo) html += `<div class="menu-grupo">${esc(grupo)}</div>`; }
    html += `<a class="menu-item" href="#/${s.id}" data-id="${s.id}"><span class="menu-icono">${iconoMenu(s.id, s.icono)}</span>${esc(s.titulo)}</a>`;
  }
  $('#menu').innerHTML = html;
}

function navegar() {
  if (!estado.perfil) return;
  const [id, consulta] = (location.hash.replace(/^#\/?/, '') || 'inicio').split('?');
  estado.params = new URLSearchParams(consulta || '');
  const sec = seccionesVisibles().find(s => s.id === id) || seccionesVisibles()[0];
  if (!sec) {
    $('#titulo-seccion').textContent = 'Sin acceso';
    $('#contenido').innerHTML = `<div class="sin-acceso tarjeta"><h2>Sin acceso al panel</h2>
      <p>El panel de control es para élites y para sargentos en adelante. Tu cuenta (${esc(nombreRango(miRango()))}) todavía no tiene acceso.</p>
      <p class="tenue">Si ascendiste o te asignaron una élite, pedile a un administrador que actualice tu cuenta. Para salir, usá el botón de abajo a la izquierda.</p></div>`;
    return;
  }
  estado.seccion = sec.id;
  estado.limpiezas.forEach(f => { try { f(); } catch {} });
  estado.limpiezas = [];
  $$('.menu-item').forEach(a => a.classList.toggle('activo', a.dataset.id === sec.id));
  $('#titulo-seccion').textContent = sec.titulo;
  document.title = `${sec.titulo} · ${NOMBRE_SITIO}`;
  $('#app').classList.remove('menu-abierto');
  const ordenable = esAdmin() && SECCIONES_ORDENABLES.includes(sec.id);
  $('#btn-ordenar').hidden = !ordenable;
  document.body.classList.toggle('ordenando', ordenable && estado.ordenando);
  $('#btn-ordenar').classList.toggle('activo', !!estado.ordenando);
  // Cada página se dibuja en su propio contenedor. Si se cambia de página antes de que termine de cargar,
  // la anterior queda dibujando en un contenedor que ya no está en pantalla y no pisa a la nueva.
  const zona = $('#contenido');
  const cont = document.createElement('div');
  cont.className = 'vista';
  cont.innerHTML = '<div class="vacio">Cargando…</div>';
  zona.replaceChildren(cont);
  zona.scrollTop = 0;

  const vistas = { inicio: vistaInicio, actividad: vistaActividad, perfil: vistaPerfil, reglamento: vistaReglamento, calendario: vistaCalendario, miembros: vistaMiembros, usuarios: vistaUsuarios, foro: vistaForo, inactividad: vistaInactividad, inactividades: vistaInactividadesCmd, ascensos: vistaAscensos, revision: vistaRevision, nombres: vistaNombres, escalafon: vistaEscalafon, anuncios: vistaAnuncios };
  const vista = CATEGORIAS[sec.id] ? () => vistaRegistro(sec.id, cont) : vistas[sec.id];
  Promise.resolve(vista(cont)).catch(e => {
    if (!cont.isConnected) return;   // era una página que ya se dejó: su error no importa
    cont.innerHTML = `<div class="vacio">No se pudo cargar: ${esc(e.message)}</div>`; fallo(e);
  });
}
// Registra algo para deshacer al salir de la página (suscripciones, relojes). Si la página ya se dejó, se deshace en el momento.
function alSalir(cont, fn) {
  if (cont.isConnected) estado.limpiezas.push(fn);
  else { try { fn(); } catch {} }
}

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

/* ============================================================ REGISTROS: utilidades */
const COL_PLANTEL = '_plantel';   // columna oculta: quién figura en cada hoja histórica y con qué rango

// Período (Soldados / Cabos) que contiene la fecha dada
function periodoDe(config, fecha) {
  const ini = new Date(config.periodo.inicio + 'T00:00:00');
  const f = new Date(fecha); f.setHours(0, 0, 0, 0);
  const k = Math.floor(Math.round((f - ini) / 864e5) / config.periodo.dias);
  const d = new Date(ini); d.setDate(d.getDate() + k * config.periodo.dias);
  return d;
}
// Clave de una hoja: { anio, mes, periodo }
function claveHoja(config, ref) {
  if (config.periodo) {
    const d = ref instanceof Date ? ref : new Date(ref + 'T00:00:00');
    return { anio: d.getFullYear(), mes: d.getMonth() + 1, periodo: fechaISO(d) };
  }
  return { anio: ref.anio, mes: ref.mes, periodo: '' };
}
const fechaCorta = d => d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Valores calculados de una fila. valor(clave) devuelve el texto guardado de una columna.
function calcularFila(config, valor, m) {
  const res = {};
  const v = k => numero(valor(k));
  const t = k => (k in res ? numero(res[k]) : v(k));
  for (const c of config.columnas) if (c.tipo === 'calculada') {
    try { res[c.clave] = c.calc(v, t, m); } catch { res[c.clave] = ''; }
  }
  return res;
}

const ORDEN_ELITE = Object.keys(ELITES);
function ordenarFilasRegistro(config, lista) {
  const ordenSec = config.secciones ? config.secciones.lista.flatMap(s => s.valores) : null;
  return lista.sort((a, b) => {
    if (ordenSec) {
      const d = ordenSec.indexOf(a[config.secciones.campo]) - ordenSec.indexOf(b[config.secciones.campo]);
      if (d) return d;
    } else if (config.ordenarPor === 'elite') {
      const d = ORDEN_ELITE.indexOf(a.elite) - ORDEN_ELITE.indexOf(b.elite);
      if (d) return d;
    }
    return compararRango(a, b);
  });
}

// Registros que abren en modo Vista (resumen y tabla para leer); el resto abre directo en la planilla
const REGISTROS_CON_VISTA = ['oficiales', 'elites', 'suboficiales', 'bu'];

function valorFijo(m, f) {
  const v = m[f.campo];
  if (!v) return '';
  if (f.tipo === 'fecha') return new Date(v + 'T00:00:00').toLocaleDateString('es-AR');
  return String(v);
}

/* ============================================================ REGISTROS (hoja) */
async function vistaRegistro(cat, cont) {
  const config = CATEGORIAS[cat];
  const cols = config.columnas;
  const fijas = config.fijas || [];
  const editables = cols.filter(c => c.tipo !== 'calculada');
  const hoja = { cat, config, filas: [], celdas: new Map(), calc: [], sel: { f: 0, c: 0 }, editando: null, clave: null };
  // Modo Vista (por defecto, para leer) o Planilla (el Excel para editar). Se recuerda por registro en este navegador.
  const conVista = REGISTROS_CON_VISTA.includes(cat);
  const claveModo = 'bd21_modo_' + cat;
  hoja.modo = 'planilla';
  if (conVista) { hoja.modo = 'ver'; try { if (puedeEditarSeccion(cat) && localStorage.getItem(claveModo) === 'planilla') hoja.modo = 'planilla'; } catch {} }
  estado.periodos = estado.periodos || {};
  if (config.periodo && !estado.periodos[cat]) estado.periodos[cat] = periodoDe(config, new Date());

  const navegacion = config.periodo
    ? `<div class="selector-anio"><button data-per="-1" aria-label="Período anterior">‹</button><span id="txt-periodo" style="min-width:190px"></span><button data-per="1" aria-label="Período siguiente">›</button></div>
       <button class="btn chico" id="btn-per-hoy">Período actual</button>`
    : `<div class="selector-anio"><button data-anio="-1" aria-label="Año anterior">‹</button><span id="txt-anio"></span><button data-anio="1" aria-label="Año siguiente">›</button></div>`;
  const textoMes = config.periodo ? 'período' : 'mes';

  cont.innerHTML = `
    <div class="herramientas">
      ${navegacion}
      <span class="espacio"></span>
      ${conVista && puedeEditar() ? `<div class="selector-modo" role="tablist" aria-label="Modo">
        <button data-modo="ver" role="tab">👁 Vista</button>
        <button data-modo="planilla" role="tab">✎ Editar planilla</button></div>` : conVista ? '<span class="chip">👁 Solo lectura</span>' : ''}
      ${config.plantel ? `<button class="btn chico" id="btn-nombres" title="Agregar, editar o quitar nombres de la planilla de este mes">👥 Nombres</button>` : ''}
      <button class="btn chico" id="btn-bloq-celda" title="Bloquear o desbloquear la celda seleccionada (Ctrl+B)">🔒 Bloquear celda</button>
      <button class="btn chico" id="btn-bloq-mes">Bloquear ${textoMes}</button>
      <button class="btn chico" id="btn-desbloq-mes">Desbloquear ${textoMes}</button>
      <button class="btn chico" id="btn-csv">Exportar CSV</button>
      ${cat === 'bu' && (estado.perfil.rango >= 6 || esAdmin()) ? '<button class="btn chico btn-peticiones" id="btn-peticiones">🔔 Peticiones</button>' : ''}
    </div>
    ${config.periodo ? '' : `<div class="meses" id="meses">${MESES.map((m, i) => `<button class="mes" data-mes="${i + 1}">${m}</button>`).join('')}</div>`}
    <div class="barra-formula ${config.periodo ? 'sin-meses' : ''}" id="barra-formula"><div class="ref" id="f-ref">—</div><div class="fx">fx</div><div class="val" id="f-val"></div><div class="estado-guardado" id="f-estado"></div></div>
    <div class="hoja-contenedor" id="hoja-cont" tabindex="0"></div>
    ${cols.filter(c => c.opciones).map(c => `<datalist id="op-${c.clave}">${c.opciones.map(o => `<option value="${esc(o)}">`).join('')}</datalist>`).join('')}
    <p class="ayuda" id="ayuda-planilla">Clic para seleccionar · <kbd>Doble clic</kbd> o empezá a escribir para editar · <kbd>Enter</kbd> guarda y baja · <kbd>Tab</kbd> guarda y avanza · <kbd>Supr</kbd> borra · <kbd>Esc</kbd> cancela · <kbd>Ctrl</kbd>+<kbd>B</kbd> bloquea/desbloquea.
    Las columnas en <span class="muestra-calc">gris</span> se calculan solas. Los miembros salen de <a href="#/miembros">Miembros de la legión</a>, ordenados por rango.</p>`;

  const editable = puedeEditar();
  function aplicarModo() {
    const ver = hoja.modo === 'ver';
    ['#btn-bloq-celda', '#btn-bloq-mes', '#btn-desbloq-mes', '#btn-nombres'].forEach(s => { if ($(s)) $(s).hidden = !editable || ver; });
    $('#barra-formula').hidden = ver; $('#ayuda-planilla').hidden = ver;
    $('#hoja-cont').classList.toggle('modo-ver', ver);
    $$('[data-modo]', cont).forEach(b => { b.classList.toggle('activo', b.dataset.modo === hoja.modo); b.setAttribute('aria-selected', b.dataset.modo === hoja.modo); });
  }
  aplicarModo();
  $$('[data-modo]', cont).forEach(b => b.onclick = () => {
    if (hoja.modo === b.dataset.modo || hoja.editando) return;
    hoja.modo = b.dataset.modo;
    try { localStorage.setItem(claveModo, hoja.modo); } catch {}
    aplicarModo(); pintar();
    if (hoja.modo === 'planilla') $('#hoja-cont').focus({ preventScroll: true });
  });

  const clave = (mid, col) => `${mid}|${col}`;
  const celdaDe = (f, c) => hoja.celdas.get(clave(hoja.filas[f].id, cols[c].clave));
  const recalcular = f => { hoja.calc[f] = calcularFila(config, col => hoja.celdas.get(clave(hoja.filas[f].id, col))?.valor, hoja.filas[f]); };
  const textoCelda = (f, c) => cols[c].tipo === 'calculada' ? (hoja.calc[f]?.[cols[c].clave] ?? '') : (celdaDe(f, c)?.valor ?? '');
  const refActual = () => config.periodo ? estado.periodos[cat] : { anio: estado.anio, mes: estado.mes };
  const nombreHoja = () => {
    if (!config.periodo) return `${MESES[estado.mes - 1]} ${estado.anio}`;
    const ini = estado.periodos[cat], fin = new Date(ini); fin.setDate(fin.getDate() + config.periodo.dias - 1);
    return `${fechaCorta(ini)} al ${fechaCorta(fin)}`;
  };

  /* ---------- Nombres de la planilla (BU): agregar, editar o quitar a quién figura en el mes */
  const GRADOS_TROPA = [...CATEGORIA_POR_RANGO.soldados, ...CATEGORIA_POR_RANGO.cabos];
  const valorPlantel = m => `${m.grado || ''}/${m.elite || ''}`;
  // Si el mes muestra los nombres heredados de otro, antes de cambiar algo se guardan como propios de este mes
  async function materializarPlantel(excepto) {
    if (!hoja.heredado) return;
    const lista = hoja.filas.filter(m => m.id !== excepto)
      .map(m => ({ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: COL_PLANTEL, valor: valorPlantel(m) }));
    if (lista.length) await api.guardarCeldas(lista);
    hoja.heredado = null;
  }
  async function agregarAlPlantel(m) {
    await materializarPlantel();
    await api.guardarCeldas([{ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: COL_PLANTEL, valor: valorPlantel(m) }]);
  }
  async function quitarDelPlantel(m) {
    await materializarPlantel(m.id);
    const celdas = [{ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: COL_PLANTEL, valor: null },
      ...cols.filter(c => c.tipo !== 'calculada' && hoja.celdas.get(clave(m.id, c.clave))?.valor != null)
        .map(c => ({ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: c.clave, valor: null }))];
    await api.guardarCeldas(celdas);
  }
  function abrirNombres() {
    const etiqueta = m => `${m.grado || '—'} ${m.nombre}`;
    abrirModal(`Nombres · ${config.titulo} · ${nombreHoja()}`, `
      <div id="nombres-aviso"></div>
      <div class="nombres-agregar">
        <label class="campo" style="flex:1"><span>Agregar a la planilla</span>
          <input class="entrada" id="nombres-buscar" list="nombres-opciones" placeholder="Escribí el nombre…" autocomplete="off"></label>
        <button class="btn primario" id="nombres-agregar">Agregar</button>
      </div>
      <datalist id="nombres-opciones"></datalist>
      <details class="nombres-nueva"><summary>¿No está? Crear una tropa nueva</summary>
        <form id="nombres-form-nueva" class="nombres-agregar">
          <label class="campo" style="flex:1"><span>Nombre</span><input class="entrada" name="nombre" required maxlength="60"></label>
          <label class="campo"><span>Rango</span><select class="entrada" name="grado">${GRADOS_TROPA.map(g => `<option>${esc(g)}</option>`).join('')}</select></label>
          <button class="btn">Crear y agregar</button>
        </form>
        <p class="ayuda">Los de Sargento para arriba y los élites se cargan en <a href="#/miembros">Miembros de la legión</a>.</p>
      </details>
      <div class="nombres-lista" id="nombres-lista"></div>`, c => {
      const pintarLista = () => {
        $('#nombres-aviso', c).innerHTML = hoja.heredado
          ? `<p class="ayuda" style="margin-top:0">Este mes todavía no tiene planilla propia: se muestran los nombres de <strong>${MESES[hoja.heredado.mes - 1]} ${hoja.heredado.anio}</strong>. Con el primer cambio se guarda como la planilla de ${esc(nombreHoja())}.</p>` : '';
        const ids = new Set(hoja.filas.map(m => m.id));
        $('#nombres-opciones', c).innerHTML = hoja.personas.filter(m => m.activo && !ids.has(m.id))
          .map(m => `<option value="${esc(etiqueta(m))}">`).join('');
        $('#nombres-lista', c).innerHTML = hoja.filas.length ? hoja.filas.map(m => `<div class="nombres-fila" data-id="${m.id}">
            <span class="nombres-quien"><b>${esc(m.grado || '—')}</b> ${esc(m.nombre)} <small class="tenue">${m.tropa ? 'tropa' : 'Legión'}</small></span>
            ${m.tropa ? `<button class="btn-link" data-editar-tropa="${m.id}">Editar</button>` : `<a class="btn-link" href="#/miembros">Editar en Miembros</a>`}
            <button class="btn-link peligro" data-quitar-nombre="${m.id}">Quitar</button></div>`).join('')
          : '<p class="vacio-chico">Todavía no hay nombres en esta planilla.</p>';
      };
      const refrescar = async () => { await cargar(); pintarLista(); };
      pintarLista();
      $('#nombres-agregar', c).onclick = async () => {
        const txt = $('#nombres-buscar', c).value.trim(); if (!txt) return;
        const ids = new Set(hoja.filas.map(m => m.id));
        const m = hoja.personas.find(x => !ids.has(x.id) && etiqueta(x) === txt)
          || hoja.personas.find(x => !ids.has(x.id) && x.nombre.toLowerCase() === txt.toLowerCase());
        if (!m) return aviso('No encontré a nadie con ese nombre. Si es nuevo, crealo como tropa nueva.', 'error');
        try { await agregarAlPlantel(m); $('#nombres-buscar', c).value = ''; aviso(`${m.nombre} agregado a ${nombreHoja()}.`); await refrescar(); }
        catch (e) { fallo(e); }
      };
      $('#nombres-buscar', c).onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); $('#nombres-agregar', c).click(); } };
      $('#nombres-form-nueva', c).onsubmit = async ev => {
        ev.preventDefault();
        const f = ev.target, nombre = f.nombre.value.trim(), grado = f.grado.value;
        if (hoja.personas.some(x => x.nombre.toLowerCase() === nombre.toLowerCase())
            && !await confirmar('Nombre repetido', `Ya hay alguien llamado ${nombre}. ¿Crear otra tropa igual?`, 'Crear')) return;
        try {
          const t = await api.guardarTropa({ nombre, grado, categoria: categoriaDeRango(grado), activo: true });
          await agregarAlPlantel({ ...t, tropa: true });
          f.reset(); aviso(`${nombre} creado y agregado a ${nombreHoja()}.`); await refrescar();
        } catch (e) { fallo(e); }
      };
      $('#nombres-lista', c).onclick = async ev => {
        const q = ev.target.closest('[data-quitar-nombre]'), ed = ev.target.closest('[data-editar-tropa]');
        if (q) {
          const m = hoja.filas.find(x => x.id === +q.dataset.quitarNombre);
          try { await quitarDelPlantel(m); aviso(`${m.nombre} quitado de ${nombreHoja()}.`); await refrescar(); } catch (e) { fallo(e); }
        }
        if (ed) {
          const m = hoja.personas.find(x => x.id === +ed.dataset.editarTropa);
          const fila = ed.closest('.nombres-fila');
          fila.innerHTML = `<input class="entrada" value="${esc(m.nombre)}" maxlength="60" style="flex:1">
            <select class="entrada" style="width:110px">${GRADOS_TROPA.map(g => `<option ${normRango(g) === normRango(m.grado) ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>
            <button class="btn chico primario" data-guardar-tropa>Guardar</button>`;
          fila.querySelector('[data-guardar-tropa]').onclick = async () => {
            const nombre = fila.querySelector('input').value.trim(), grado = fila.querySelector('select').value;
            if (!nombre) return;
            try {
              await api.guardarTropa({ id: m.id, nombre, grado, categoria: categoriaDeRango(grado) });
              if (!hoja.heredado && hoja.filas.some(x => x.id === m.id)) await api.guardarCeldas([{ categoria: cat, ...hoja.clave, miembro_id: m.id, columna: COL_PLANTEL, valor: `${grado}/${m.elite || ''}` }]);
              aviso('Tropa guardada.'); hoja.personas = await api.listarPersonas(); await refrescar();
            } catch (e) { fallo(e); }
          };
        }
      };
    });
  }
  if ($('#btn-nombres')) $('#btn-nombres').onclick = abrirNombres;
  $('#hoja-cont').addEventListener('click', ev => { if (ev.target.closest('[data-abrir-nombres]')) abrirNombres(); });

  /* ---------- Peticiones (BU): actividades de informes cuyo nombre no coincidió con ningún miembro de la BU.
     Las ven y resuelven los Comandantes en adelante. */
  let peticiones = [];
  const vePeticiones = cat === 'bu' && (estado.perfil.rango >= 6 || esAdmin());
  async function cargarPeticiones() {
    if (!vePeticiones) return;
    try { peticiones = await api.listarPendientesBU(); } catch { peticiones = []; }
    const b = $('#btn-peticiones', cont); if (!b) return;
    const n = agruparPeticiones(peticiones).length;
    b.classList.toggle('con-avisos', n > 0);
    b.innerHTML = `🔔 Peticiones${n ? ` <span class="menu-contador">${n}</span>` : ''}`;
    b.title = n ? 'Se intentaron cargar actividades y no se encontró un miembro de la BU válido' : 'No hay peticiones';
  }
  async function abrirPeticiones() {
    let personas, idsBU;
    try {
      const [ps, plantel] = await Promise.all([api.listarPersonas(), api.listarPlantelBU()]);
      const hoy = new Date();
      personas = ps.filter(p => p.activo); idsBU = idsBUDelMes(plantel, hoy.getFullYear(), hoy.getMonth() + 1);
    } catch (e) { return fallo(e); }
    const porId = new Map(personas.map(p => [p.id, p]));
    const enBU = ordenarMiembros(personas.filter(p => idsBU.has(p.id))), fuera = ordenarMiembros(personas.filter(p => !idsBU.has(p.id)));
    const opcion = (p, sel) => `<option value="${p.id}" ${sel ? 'selected' : ''}>${esc(p.grado || '—')} ${esc(p.nombre)}${p.nombre_iconico && p.nombre_iconico !== 'No' ? ` (${esc(p.nombre_iconico)})` : ''}</option>`;
    const esTropa = g => GRADOS_TROPA.some(x => normRango(x) === normRango(g));
    abrirModal('Peticiones de la BU', '<div id="lista-peticiones"></div>', c => {
      const pintarLista = () => {
        const grupos = agruparPeticiones(peticiones);
        $('#lista-peticiones', c).innerHTML = !grupos.length ? '<p class="vacio-chico">No hay peticiones.</p>'
          : `<p class="ayuda" style="margin-top:0">Se intentaron cargar estas actividades y no se encontró un miembro de la BU válido. Asignalas a alguien de la BU, agregá a la persona, o rechazalas.</p>` + grupos.map(g => {
            const posibles = g.candidatos.map(id => porId.get(id)).filter(p => p && idsBU.has(p.id));
            const conocidos = fuera.filter(p => planoNombre(p.nombre) === g.k || g.candidatos.includes(p.id));
            return `<div class="peticion" data-k="${esc(g.k)}">
              <div class="peticion-cab"><div><strong>${esc(g.grado)} ${esc(g.nombre)}</strong><span class="etiqueta">${esc(textoActBU(g.por))}</span></div>
                <button class="btn chico peligro" data-pet="rechazar">Rechazar</button></div>
              <div class="peticion-inf">${g.items.map(x => `${esc(x.informe || 'Informe')} · ${MESES[x.mes - 1]} ${x.anio}${x.link ? ` · <a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">ver informe ↗</a>` : ''}`).join('<br>')}</div>
              <div class="peticion-fila"><span>Asignar a</span><select class="entrada" data-sel="asignar" aria-label="Miembro de la BU">
                  ${posibles.length ? `<optgroup label="Parecidos">${posibles.map(p => opcion(p)).join('')}</optgroup>` : '<option value="">Elegí un miembro de la BU…</option>'}
                  <optgroup label="Miembros de la BU">${enBU.map(p => opcion(p)).join('')}</optgroup></select>
                <button class="btn chico primario" data-pet="asignar">Asignar</button></div>
              <div class="peticion-fila"><span>Agregar a la BU</span><select class="entrada" data-sel="agregar" aria-label="Persona que entra a la BU">
                  ${conocidos.length ? `<optgroup label="Mismo nombre">${conocidos.map(p => opcion(p)).join('')}</optgroup>` : ''}
                  ${esTropa(g.grado) ? `<option value="nueva">Tropa nueva: ${esc(g.grado)} ${esc(g.nombre)}</option>` : conocidos.length ? '' : '<option value="">Elegí a la persona…</option>'}
                  <optgroup label="Legión y tropas fuera de la BU">${fuera.map(p => opcion(p)).join('')}</optgroup></select>
                <button class="btn chico" data-pet="agregar">Agregar</button></div></div>`;
          }).join('');
      };
      pintarLista();
      $('#lista-peticiones', c).onclick = async ev => {
        const b = ev.target.closest('[data-pet]'); if (!b) return;
        const caja = b.closest('[data-k]'), g = agruparPeticiones(peticiones).find(x => x.k === caja.dataset.k);
        let accion = b.dataset.pet, mid = null;
        if (accion !== 'rechazar') {
          const v = $(`[data-sel=${accion}]`, caja).value;
          if (!v) return aviso('Elegí a quién corresponde.', 'error');
          if (v === 'nueva') accion = 'crear'; else mid = +v;
        }
        $$('button', caja).forEach(x => { x.disabled = true; });
        try {
          const ids = g.items.map(x => x.id);
          const id = await api.resolverPeticionBU(ids, accion, mid, g.nombre, g.grado);
          peticiones = peticiones.filter(x => !ids.includes(x.id));
          const que = textoActBU(g.por), quien = porId.get(mid)?.nombre || g.nombre;
          aviso(accion === 'rechazar' ? `Petición de ${g.nombre} rechazada.` : accion === 'asignar' ? `${quien}: ${que}.` : `${quien} ahora está en la BU: ${que}.`);
          if (accion === 'agregar' || accion === 'crear') {   // ya es de la BU: queda disponible para las otras peticiones
            const p = porId.get(mid) || { id, nombre: g.nombre, grado: g.grado };
            idsBU.add(p.id); porId.set(p.id, p); enBU.push(p); ordenarMiembros(enBU);
            const i = fuera.indexOf(p); if (i >= 0) fuera.splice(i, 1);
          }
          pintarLista(); cargarPeticiones(); cargar();
        } catch (e) { fallo(e); $$('button', caja).forEach(x => { x.disabled = false; }); }
      };
    });
  }
  if ($('#btn-peticiones', cont)) $('#btn-peticiones', cont).onclick = abrirPeticiones;
  cargarPeticiones();
  if (vePeticiones) alSalir(cont, api.suscribir('bu_pendientes', () => cargarPeticiones()));

  async function cargar() {
    hoja.clave = claveHoja(config, refActual());
    if (config.periodo) $('#txt-periodo').textContent = nombreHoja();
    else {
      $('#txt-anio').textContent = estado.anio;
      $$('.mes', cont).forEach(b => b.classList.toggle('activo', +b.dataset.mes === estado.mes));
    }
    $('#hoja-cont').innerHTML = '<div class="vacio">Cargando…</div>';
    const k = hoja.clave;
    const rango = config.periodo ? [k.periodo, sumarDias(k.periodo, config.periodo.dias - 1)]
                                 : [`${k.anio}-${pad(k.mes)}-01`, fechaISO(new Date(k.anio, k.mes, 0))];
    const [miembros, regs, avisos] = await Promise.all([api.listarPersonas(), api.listarRegistros(cat, k),
      api.listarInactividadesEntre(...rango).catch(() => [])]);
    if (JSON.stringify(k) !== JSON.stringify(hoja.clave)) return;   // se cambió de hoja mientras cargaba
    hoja.inact = new Map();
    for (const x of avisos.filter(inactividadCuenta)) {
      if (!hoja.inact.has(x.miembro_id)) hoja.inact.set(x.miembro_id, []);
      hoja.inact.get(x.miembro_id).push(x);
    }
    hoja.celdas = new Map(regs.map(r => [clave(r.miembro_id, r.columna), r]));
    // "_plantel" guarda quién figuraba en esa hoja (según los Excel) y con qué rango/élite: "RANGO/ELITE".
    // Si la hoja tiene plantel se muestra solo esa gente, con su rango de ese momento; si no, los miembros activos actuales.
    const plantel = new Map(regs.filter(r => r.columna === COL_PLANTEL && r.valor != null).map(r => [r.miembro_id, r.valor || '']));
    const conDatos = new Set(regs.filter(r => r.columna !== COL_PLANTEL && r.valor !== null && r.valor !== '').map(r => r.miembro_id));
    hoja.personas = miembros; hoja.heredado = null;
    // Planillas con lista de nombres por mes (BU): el mes actual y los que vienen, si todavía no tienen la suya,
    // usan los nombres de la última cargada (con todo en cero). Los meses pasados sin datos quedan vacíos.
    if (config.plantel && !plantel.size && !config.periodo) {
      const hoy = new Date();
      if (k.anio * 100 + k.mes >= hoy.getFullYear() * 100 + hoy.getMonth() + 1) {
        const prev = await api.plantelAnterior(cat, k.anio, k.mes).catch(() => []);
        if (JSON.stringify(k) !== JSON.stringify(hoja.clave)) return;
        if (prev.length) hoja.heredado = { anio: prev[0].anio, mes: prev[0].mes, ids: new Set(prev.map(r => r.miembro_id)) };
      }
    }
    const base = plantel.size
      ? miembros.filter(m => plantel.has(m.id) || conDatos.has(m.id))
      : hoja.heredado ? miembros.filter(m => (hoja.heredado.ids.has(m.id) && m.activo) || conDatos.has(m.id))
      : config.plantel ? miembros.filter(m => conDatos.has(m.id))
      : miembros.filter(m => (m.activo && config.incluye.includes(m.categoria) && (!config.filtro || config.filtro(m))) || conDatos.has(m.id));
    hoja.filas = ordenarFilasRegistro(config, base.map(m => {
      if (!plantel.has(m.id)) return m;
      const [grado, elite] = plantel.get(m.id).split('/');
      return { ...m, grado: grado || m.grado, elite: elite || m.elite, activo: true };
    }));
    hoja.filas.forEach((_, f) => recalcular(f));
    hoja.sel = { f: Math.min(hoja.sel.f, Math.max(hoja.filas.length - 1, 0)), c: Math.min(hoja.sel.c, cols.length - 1) };
    pintar();
  }

  const colInact = cols.findIndex(c => COLS_INACTIVIDAD.includes(c.clave));
  function pintar() {
    const hc = $('#hoja-cont');
    if (!hoja.filas.length) {
      hc.innerHTML = config.plantel
        ? `<div class="vacio">No hay datos de <strong>${esc(config.titulo)}</strong> para ${esc(nombreHoja())}.${editable
            ? `<br><br><button class="btn" data-abrir-nombres>👥 Agregar nombres</button>` : ''}</div>`
        : `<div class="vacio">No hay miembros para <strong>${esc(config.titulo)}</strong> en ${esc(nombreHoja())}.<br><br>
        <a class="btn" href="#/miembros">Ir a Miembros</a></div>`;
      actualizarFormula(); return;
    }
    if (hoja.modo === 'ver') return pintarVista(hc);
    hc.classList.remove('modo-ver');
    const numCol = c => c.tipo === 'numero' || c.numerica;
    hc.classList.toggle('con-secciones', !!config.secciones);
    if (config.secciones) return pintarSecciones(hc, numCol);
    let html = `<table class="hoja"><thead><tr>
      <th class="fijo col-n">#</th><th class="fijo col-nombre">Miembro</th><th>Rango</th>
      ${fijas.map(f => `<th>${esc(f.nombre)}</th>`).join('')}
      ${cols.map(c => `<th class="${numCol(c) ? 'num' : ''} ${c.tipo === 'calculada' ? 'th-calc' : ''}">${esc(c.nombre)}</th>`).join('')}
      </tr></thead><tbody>`;
    hoja.filas.forEach((m, f) => {
      html += `<tr class="${m.activo ? '' : 'inactivo'}" data-mid="${m.id}" data-rango="${esc(normRango(m.grado))}"><td class="fijo col-n">${f + 1}</td>
        <td class="fijo col-nombre" title="${esc(m.discord_id || '')}"><a class="link-perfil" href="#/perfil?id=${m.id}">${esc(m.nombre)}</a>${colInact < 0 ? insigniaInactividad(hoja.inact?.get(m.id), m.nombre) : ''}</td><td class="col-grado">${esc(m.grado)}</td>
        ${fijas.map(x => `<td class="col-grado">${esc(valorFijo(m, x))}</td>`).join('')}`;
      cols.forEach((c, ci) => { html += `<td data-f="${f}" data-c="${ci}"></td>`; });
      html += `</tr>`;
    });
    html += `</tbody><tfoot><tr><td class="fijo col-n"></td><td class="fijo col-nombre">Total</td><td></td>${fijas.map(() => '<td></td>').join('')}
      ${cols.map((c, ci) => `<td class="num" data-tcol="${ci}"></td>`).join('')}</tr></tfoot></table>`;
    hc.innerHTML = html;
    hoja.filas.forEach((_, f) => cols.forEach((_, c) => pintarCelda(f, c)));
    pintarTotales();
    ajustarColumnas(hc);
    marcarSeleccion();
  }

  // Varias tablas chicas lado a lado (por ejemplo, una por especialización en Élites)
  function pintarSecciones(hc, numCol) {
    const { campo, lista } = config.secciones;
    hc.innerHTML = `<div class="secciones-hoja">${lista.map((s, si) => {
      const indices = hoja.filas.map((m, f) => s.valores.includes(m[campo]) ? f : -1).filter(f => f >= 0);
      return `<section class="seccion-hoja">
        <h4>${esc(s.titulo)} <span>${indices.length}</span></h4>
        <div class="seccion-tabla"><table class="hoja compacta"><thead><tr>
          <th class="col-nombre">Miembro</th><th>${esc(config.secciones.columna || 'Rango')}</th>
          ${cols.map(c => `<th class="${numCol(c) ? 'num' : ''}">${esc(c.nombre)}</th>`).join('')}
        </tr></thead><tbody>
        ${indices.length ? indices.map(f => { const m = hoja.filas[f];
          return `<tr class="${m.activo ? '' : 'inactivo'}" data-mid="${m.id}" data-rango="${esc(normRango(m.grado))}"><td class="col-nombre" title="${esc(m.discord_id || '')}"><a class="link-perfil" href="#/perfil?id=${m.id}">${esc(m.nombre)}</a>${colInact < 0 ? insigniaInactividad(hoja.inact?.get(m.id), m.nombre) : ''}</td>
            <td class="col-grado" title="${esc(ELITES[m[campo]] || '')}">${esc(config.secciones.columna ? m[campo] : m.grado)}</td>${cols.map((c, ci) => `<td data-f="${f}" data-c="${ci}"></td>`).join('')}</tr>`; }).join('')
          : `<tr><td colspan="${cols.length + 2}" class="vacio-chico">Sin miembros</td></tr>`}
        </tbody><tfoot><tr><td class="col-nombre">Total</td><td></td>
          ${cols.map((c, ci) => `<td class="num" data-tcol="${ci}" data-sec="${si}"></td>`).join('')}</tr></tfoot></table></div>
      </section>`;
    }).join('')}</div>`;
    hoja.filas.forEach((_, f) => cols.forEach((_, c) => pintarCelda(f, c)));
    pintarTotales();
    ajustarColumnas(hc);
    marcarSeleccion();
  }

  /* ---------- modo Vista: resumen + tabla limpia para leer (el modo Planilla es el Excel para editar) */
  function pintarVista(hc) {
    hc.classList.remove('con-secciones'); hc.classList.add('modo-ver');
    const colTotal = cols.find(c => c.tipo === 'calculada' && c.numerica && /total/.test(c.clave) && !/lid/.test(c.clave));
    const colEstado = cols.find(c => c.tipo === 'calculada' && !c.numerica);
    const numeroDe = (f, c) => numero(textoCelda(f, c));
    const totalDe = f => colTotal ? numero(hoja.calc[f]?.[colTotal.clave])
      : cols.reduce((s, c, ci) => s + (c.tipo === 'numero' ? numeroDe(f, ci) : 0), 0);
    const totales = hoja.filas.map((_, f) => totalDe(f));
    const suma = totales.reduce((s, t) => s + t, 0), maxTotal = Math.max(1, ...totales);
    const sinActividad = totales.filter(t => !t).length;
    const conInact = hoja.filas.filter(m => hoja.inact?.get(m.id)?.length).length;
    const estados = {};
    if (colEstado) hoja.filas.forEach((_, f) => { const v = String(hoja.calc[f]?.[colEstado.clave] || ''); if (v) estados[v] = (estados[v] || 0) + 1; });
    const claseEstado = v => /^✅/.test(v) ? 'ok' : /^🟨/.test(v) ? 'medio' : /^❌/.test(v) ? 'mal' : 'neutro';
    const textoEstado = v => String(v).replace(/^[^\p{L}\p{N}]+/u, '');
    const pastilla = v => v ? `<span class="pastilla ${claseEstado(v)}">${esc(textoEstado(v))}</span>` : '';

    const tarjeta = (n, t, extra = '') => `<div class="tarjeta resumen-vista">${extra}<div class="dato-grande">${n}</div><div class="dato-etiqueta">${t}</div></div>`;
    hc.innerHTML = `
      <div class="rejilla resumen-hoja">
        ${tarjeta(hoja.filas.length, 'Miembros en la planilla')}
        ${tarjeta(formatoNum(suma), colTotal ? esc(colTotal.nombre) + ' (suma)' : 'Actividades (suma)')}
        ${tarjeta(formatoNum(Math.round(suma / Math.max(1, hoja.filas.length) * 10) / 10), 'Promedio por miembro')}
        ${Object.entries(estados).sort((a, b) => ['ok', 'medio', 'neutro', 'mal'].indexOf(claseEstado(a[0])) - ['ok', 'medio', 'neutro', 'mal'].indexOf(claseEstado(b[0])))
            .map(([v, n]) => tarjeta(n, pastilla(v))).join('')}
        ${tarjeta(sinActividad, 'Sin actividad')}
        ${conInact ? tarjeta(conInact, 'Con inactividad declarada') : ''}
      </div>
      <div class="herramientas vista-filtros">
        <input class="entrada" id="vista-buscar" placeholder="Buscar miembro o rango…" style="max-width:280px" value="${esc(hoja.busqueda || '')}">
        <span class="tenue" style="font-size:12.5px">Clic en un encabezado para ordenar</span>
      </div>
      <div id="vista-tabla"></div>`;

    const columnas = [
      { id: 'nombre', titulo: 'Miembro', valor: f => hoja.filas[f].nombre },
      { id: 'grado', titulo: config.secciones?.columna || 'Rango', valor: f => config.secciones?.columna ? hoja.filas[f][config.secciones.campo] : hoja.filas[f].grado,
        orden: f => config.secciones?.columna ? hoja.filas[f][config.secciones.campo] : RANGOS_NORM.indexOf(normRango(hoja.filas[f].grado)) },
      ...fijas.map(x => ({ id: 'fija-' + x.campo, titulo: x.nombre, valor: f => valorFijo(hoja.filas[f], x) })),
      ...cols.map((c, ci) => ({ id: c.clave, titulo: c.nombre, col: c, ci, num: c.tipo === 'numero' || c.numerica,
        valor: f => textoCelda(f, ci) })),
    ];
    function tablaHTML() {
      const q = (hoja.busqueda || '').trim().toLowerCase();
      const visible = f => !q || `${hoja.filas[f].nombre} ${hoja.filas[f].grado} ${hoja.filas[f].elite || ''}`.toLowerCase().includes(q);
      const grupos = config.secciones
        ? config.secciones.lista.map(s => ({ titulo: s.titulo, filas: hoja.filas.map((m, f) => s.valores.includes(m[config.secciones.campo]) ? f : -1).filter(f => f >= 0) }))
        : [{ titulo: '', filas: hoja.filas.map((_, f) => f) }];
      const o = estado.ordenando ? null : hoja.orden;
      if (o) {
        const col = columnas.find(c => c.id === o.id);
        const clave = f => col.orden ? col.orden(f) : col.num ? numero(col.valor(f)) : String(col.valor(f) || '').toLowerCase();
        grupos.forEach(g => g.filas.sort((a, b) => { const x = clave(a), y = clave(b); return (x > y ? 1 : x < y ? -1 : 0) * o.dir; }));
      }
      const celda = (c, f) => {
        if (!c.col) {
          if (c.id === 'nombre') { const m = hoja.filas[f];
            return `<td class="v-nombre"><a class="link-perfil" href="#/perfil?id=${m.id}">${esc(m.nombre)}</a>${colInact < 0 ? insigniaInactividad(hoja.inact?.get(m.id), m.nombre) : ''}</td>`; }
          return `<td class="tenue">${esc(c.valor(f) || '—')}</td>`;
        }
        const v = c.valor(f);
        if (c.col === colTotal) { const n = numero(v);
          return `<td class="num v-total"><span class="barra-total"><span style="width:${Math.round(n / maxTotal * 100)}%"></span></span><b>${formatoNum(n)}</b></td>`; }
        if (c.num) { const n = numero(v); return `<td class="num ${n ? '' : 'cero'}">${n ? formatoNum(n) : '–'}</td>`; }
        if (c.col.tipo === 'calculada') return `<td>${pastilla(v)}</td>`;
        const ins = c.ci === colInact ? insigniaInactividad(hoja.inact?.get(hoja.filas[f].id), hoja.filas[f].nombre) : '';
        return `<td class="v-texto">${ins}${v ? `<span>${esc(v)}</span>` : (ins ? '' : '<span class="tenue">—</span>')}</td>`;
      };
      const totalCol = c => {
        if (!c.num) return '<td></td>';
        const n = hoja.filas.reduce((s, _, f) => s + numero(c.valor(f)), 0);
        return `<td class="num"><b>${formatoNum(n)}</b></td>`;
      };
      const filasHTML = grupos.map(g => {
        const fs = g.filas.filter(visible);
        return (g.titulo ? `<tr class="fila-grupo"><td colspan="${columnas.length}">${esc(g.titulo)} <span>${fs.length}</span></td></tr>` : '')
          + (fs.length ? fs.map(f => `<tr class="${hoja.filas[f].activo ? '' : 'inactivo'}" data-mid="${hoja.filas[f].id}" data-rango="${esc(normRango(hoja.filas[f].grado))}">${columnas.map(c => celda(c, f)).join('')}</tr>`).join('')
            : `<tr><td colspan="${columnas.length}" class="vacio-chico">${q ? 'Nadie coincide con la búsqueda.' : 'Sin miembros'}</td></tr>`);
      }).join('');
      return `<div class="envoltorio-tabla"><table class="datos tabla-vista"><thead><tr>${columnas.map(c =>
          `<th class="${c.num ? 'num' : ''} ${o?.id === c.id ? 'ordenada' : ''}" data-orden="${c.id}" title="Ordenar por ${esc(c.titulo)}"
            ${c.id === 'nombre' ? 'data-ancho-min="140" data-sin-cortar' : c.col?.tipo === 'calculada' && !c.num ? 'data-sin-cortar' : c.col?.tipo === 'texto' ? 'data-ancho-min="160"' : ''}>${esc(c.titulo)}${o?.id === c.id ? (o.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>
        <tbody>${filasHTML}</tbody>
        <tfoot><tr>${columnas.map((c, i) => i === 0 ? '<td><b>Total</b></td>' : totalCol(c)).join('')}</tr></tfoot></table></div>`;
    }
    const pintarTabla = () => { $('#vista-tabla').innerHTML = tablaHTML(); };
    pintarTabla();
    $('#vista-buscar').oninput = ev => { hoja.busqueda = ev.target.value; pintarTabla(); };
    $('#vista-tabla').onclick = ev => {
      const th = ev.target.closest('th[data-orden]'); if (!th) return;
      const id = th.dataset.orden, col = columnas.find(c => c.id === id);
      // números: primero de mayor a menor; textos: A→Z. Tercer clic vuelve al orden original.
      const inicial = col.num ? -1 : 1;
      hoja.orden = hoja.orden?.id !== id ? { id, dir: inicial } : hoja.orden.dir === inicial ? { id, dir: -inicial } : null;
      pintarTabla();
    };
  }

  function tdDe(f, c) { return $(`td[data-f="${f}"][data-c="${c}"]`, $('#hoja-cont')); }

  function pintarCelda(f, c) {
    const td = tdDe(f, c); if (!td) return;
    const col = cols[c];
    if (col.tipo === 'calculada') {
      const v = hoja.calc[f]?.[col.clave];
      td.className = 'celda calc ' + (col.numerica ? 'num' : 'texto-corto');
      td.textContent = col.numerica ? formatoNum(numero(v)) : (v ?? '');
      td.title = 'Se calcula solo';
      return;
    }
    const r = celdaDe(f, c);
    td.className = 'celda ' + (col.tipo === 'numero' ? 'num' : 'texto') + (r?.bloqueado ? ' bloqueada' : '') + (editable ? '' : ' solo-lectura');
    td.textContent = r?.valor ?? '';
    td.title = r?.bloqueado ? 'Celda bloqueada' : (col.tipo === 'texto' && r?.valor ? r.valor : '');
    if (c === colInact) {
      const m = hoja.filas[f], ins = insigniaInactividad(hoja.inact?.get(m.id), m.nombre);
      if (ins) { td.insertAdjacentHTML('afterbegin', ins); td.classList.add('con-inact'); }
    }
  }

  function pintarFila(f) { recalcular(f); cols.forEach((c, ci) => { if (c.tipo === 'calculada') pintarCelda(f, ci); }); }

  function pintarTotales() {
    if (config.secciones) {
      const { campo, lista } = config.secciones;
      cols.forEach((c, ci) => lista.forEach((s, si) => {
        const td = $(`[data-tcol="${ci}"][data-sec="${si}"]`); if (!td) return;
        td.textContent = c.tipo === 'numero'
          ? formatoNum(hoja.filas.reduce((t, m, f) => t + (s.valores.includes(m[campo]) ? numero(celdaDe(f, ci)?.valor) : 0), 0)) : '';
      }));
      return;
    }
    cols.forEach((c, ci) => {
      const td = $(`[data-tcol="${ci}"]`); if (!td) return;
      if (c.tipo === 'numero') td.textContent = formatoNum(hoja.filas.reduce((s, _, f) => s + numero(celdaDe(f, ci)?.valor), 0));
      else if (c.numerica) td.textContent = formatoNum(hoja.filas.reduce((s, _, f) => s + numero(hoja.calc[f]?.[c.clave]), 0));
      else if (c.tipo === 'calculada') {
        const cuenta = {};
        hoja.filas.forEach((_, f) => { const v = hoja.calc[f]?.[c.clave]; if (v) cuenta[v] = (cuenta[v] || 0) + 1; });
        td.textContent = Object.entries(cuenta).map(([k, n]) => `${k.split(' ')[0]} ${n}`).join('  ');
        td.className = 'texto-corto';
      } else td.textContent = '';
    });
  }

  function marcarSeleccion() {
    $$('td.celda.sel', $('#hoja-cont')).forEach(td => td.classList.remove('sel'));
    const td = tdDe(hoja.sel.f, hoja.sel.c);
    if (td) { td.classList.add('sel'); mostrarCelda(td); }
    actualizarFormula();
  }

  // Desplaza la hoja para que la celda quede visible sin quedar tapada por las columnas/filas fijas
  function mostrarCelda(td) {
    if (config.secciones) return td.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const hc = $('#hoja-cont'), tabla = $('table', hc);
    const colNombre = $('thead .col-nombre', tabla), anchoFijo = colNombre.offsetLeft + colNombre.offsetWidth;
    const altoCab = $('thead', tabla).offsetHeight, altoPie = $('tfoot', tabla).offsetHeight;
    const izq = td.offsetLeft, der = izq + td.offsetWidth, arr = td.offsetTop, aba = arr + td.offsetHeight;
    if (hoja.sel.c === 0) hc.scrollLeft = 0;
    else if (izq - anchoFijo < hc.scrollLeft) hc.scrollLeft = izq - anchoFijo;
    else if (der > hc.scrollLeft + hc.clientWidth) hc.scrollLeft = der - hc.clientWidth;
    if (arr - altoCab < hc.scrollTop) hc.scrollTop = arr - altoCab;
    else if (aba + altoPie > hc.scrollTop + hc.clientHeight) hc.scrollTop = aba + altoPie - hc.clientHeight;
  }

  function actualizarFormula() {
    const btn = $('#btn-bloq-celda');
    if (!hoja.filas.length) { $('#f-ref').textContent = '—'; $('#f-val').textContent = ''; btn.disabled = true; return; }
    const m = hoja.filas[hoja.sel.f], col = cols[hoja.sel.c], r = celdaDe(hoja.sel.f, hoja.sel.c);
    $('#f-ref').textContent = `${m.grado} ${m.nombre} · ${col.nombre} · ${nombreHoja()}`;
    $('#f-val').textContent = col.tipo === 'calculada' ? `= ${textoCelda(hoja.sel.f, hoja.sel.c)}  (calculado)` : (r?.bloqueado ? '🔒 ' : '') + (r?.valor ?? '');
    btn.disabled = col.tipo === 'calculada';
    btn.textContent = r?.bloqueado ? '🔓 Desbloquear celda' : '🔒 Bloquear celda';
  }

  function estadoGuardado(t) { $('#f-estado').textContent = t; }

  async function guardar(lista) {
    estadoGuardado('Guardando…');
    try {
      const res = await api.guardarCeldas(lista);
      for (const r of res) hoja.celdas.set(clave(r.miembro_id, r.columna), r);
      estadoGuardado('Guardado ✓');
      return true;
    } catch (e) { estadoGuardado('Error'); fallo(e); return false; }
  }

  function base(f, c) {
    const r = celdaDe(f, c);
    return { categoria: cat, ...hoja.clave, miembro_id: hoja.filas[f].id,
      columna: cols[c].clave, valor: r?.valor ?? null, bloqueado: !!r?.bloqueado };
  }

  function empezarEdicion(f, c, textoInicial) {
    if (!editable) return aviso('Tu cuenta es de solo lectura.');
    const col = cols[c];
    if (col.tipo === 'calculada') return aviso(`"${col.nombre}" se calcula solo.`);
    const r = celdaDe(f, c);
    if (r?.bloqueado) return aviso('Esta celda está bloqueada. Desbloqueala para modificarla.');
    const td = tdDe(f, c); if (!td) return;
    hoja.editando = { f, c };
    td.classList.add('editando');
    td.innerHTML = `<input type="text" inputmode="${col.tipo === 'numero' ? 'decimal' : 'text'}" ${col.opciones ? `list="op-${col.clave}"` : ''}>`;
    const inp = $('input', td);
    inp.value = textoInicial ?? (r?.valor ?? '');
    inp.focus();
    if (textoInicial == null) inp.select();
    let terminado = false;
    const terminar = (guardarCambios, mover) => {
      if (terminado) return; terminado = true;
      hoja.editando = null;
      const nuevo = inp.value.trim();
      const anterior = r?.valor ?? '';
      if (guardarCambios && nuevo !== anterior) {
        if (col.tipo === 'numero' && nuevo !== '' && isNaN(Number(nuevo.replace(',', '.')))) {
          aviso(`"${col.nombre}" solo acepta números.`, 'error');
        } else {
          // Se muestra al instante y se guarda en segundo plano; si falla, se revierte
          const valor = nuevo === '' ? null : (col.tipo === 'numero' ? nuevo.replace(',', '.') : nuevo);
          const k = clave(hoja.filas[f].id, col.clave), previo = hoja.celdas.get(k);
          const claveGuardada = JSON.stringify(hoja.clave);
          hoja.celdas.set(k, { ...(previo || {}), ...base(f, c), valor });
          guardar([{ ...base(f, c) }]).then(ok => {
            if (ok || claveGuardada !== JSON.stringify(hoja.clave)) return;
            previo ? hoja.celdas.set(k, previo) : hoja.celdas.delete(k);
            pintarCelda(f, c); pintarFila(f); pintarTotales(); actualizarFormula();
          });
        }
      }
      pintarCelda(f, c); pintarFila(f); pintarTotales();
      if (mover) moverSel(mover[0], mover[1]); else marcarSeleccion();
      $('#hoja-cont').focus({ preventScroll: true });
    };
    inp.onkeydown = ev => {
      if (ev.key === 'Enter') { ev.preventDefault(); terminar(true, [1, 0]); }
      else if (ev.key === 'Tab') { ev.preventDefault(); terminar(true, [0, ev.shiftKey ? -1 : 1]); }
      else if (ev.key === 'Escape') { ev.preventDefault(); terminar(false); }
      ev.stopPropagation();
    };
    inp.onblur = () => terminar(true);
  }

  function moverSel(df, dc) {
    hoja.sel.f = Math.max(0, Math.min(hoja.filas.length - 1, hoja.sel.f + df));
    hoja.sel.c = Math.max(0, Math.min(cols.length - 1, hoja.sel.c + dc));
    marcarSeleccion();
  }

  async function alternarBloqueoCelda() {
    if (!editable || !hoja.filas.length || cols[hoja.sel.c].tipo === 'calculada') return;
    const { f, c } = hoja.sel, r = celdaDe(f, c);
    if (await guardar([{ ...base(f, c), bloqueado: !r?.bloqueado }])) { pintarCelda(f, c); actualizarFormula(); }
  }

  async function bloquearHoja(bloq) {
    if (!hoja.filas.length) return;
    const ok = await confirmar(bloq ? `Bloquear ${textoMes}` : `Desbloquear ${textoMes}`,
      bloq ? `Se van a bloquear todas las celdas de ${nombreHoja()} en ${config.titulo}. Nadie podrá modificarlas hasta desbloquearlas.`
           : `Se van a desbloquear todas las celdas de ${nombreHoja()} en ${config.titulo}.`,
      bloq ? 'Bloquear' : 'Desbloquear');
    if (!ok) return;
    const lista = [];
    hoja.filas.forEach((_, f) => cols.forEach((col, c) => {
      if (col.tipo === 'calculada') return;
      const r = celdaDe(f, c);
      if (bloq || r?.bloqueado) lista.push({ ...base(f, c), bloqueado: bloq });
    }));
    if (lista.length && await guardar(lista)) { pintar(); aviso(bloq ? 'Bloqueado.' : 'Desbloqueado.'); }
  }

  function exportarCSV() {
    const filas = [['Miembro', 'Rango', ...fijas.map(x => x.nombre), ...cols.map(c => c.nombre)]];
    hoja.filas.forEach((m, f) => filas.push([m.nombre, m.grado, ...fijas.map(x => valorFijo(m, x)), ...cols.map((c, ci) => textoCelda(f, ci))]));
    const sufijo = config.periodo ? hoja.clave.periodo : `${estado.anio}_${pad(estado.mes)}_${MESES[estado.mes - 1]}`;
    descargar(`${cat}_${sufijo}.csv`, filas.map(f => f.map(celdaCSV).join(';')).join('\r\n'));
  }

  /* eventos */
  if (config.periodo) {
    $$('[data-per]', cont).forEach(b => b.onclick = () => {
      const d = new Date(estado.periodos[cat]); d.setDate(d.getDate() + (+b.dataset.per) * config.periodo.dias);
      estado.periodos[cat] = d; cargar().catch(fallo);
    });
    $('#btn-per-hoy').onclick = () => { estado.periodos[cat] = periodoDe(config, new Date()); cargar().catch(fallo); };
  } else {
    $$('[data-anio]', cont).forEach(b => b.onclick = () => { estado.anio += +b.dataset.anio; cargar().catch(fallo); });
    $('#meses').onclick = ev => { const b = ev.target.closest('.mes'); if (b) { estado.mes = +b.dataset.mes; cargar().catch(fallo); } };
  }
  $('#btn-bloq-celda').onclick = alternarBloqueoCelda;
  $('#btn-bloq-mes').onclick = () => bloquearHoja(true);
  $('#btn-desbloq-mes').onclick = () => bloquearHoja(false);
  $('#btn-csv').onclick = exportarCSV;

  const hc = $('#hoja-cont');
  hc.onclick = ev => {
    if (hoja.modo === 'ver') return;
    const td = ev.target.closest('td[data-f]'); if (!td || hoja.editando) return;
    hoja.sel = { f: +td.dataset.f, c: +td.dataset.c }; marcarSeleccion(); hc.focus({ preventScroll: true });
  };
  hc.ondblclick = ev => { if (hoja.modo === 'ver') return; const td = ev.target.closest('td[data-f]'); if (td) empezarEdicion(+td.dataset.f, +td.dataset.c); };
  hc.onkeydown = async ev => {
    if (hoja.modo === 'ver' || hoja.editando || !hoja.filas.length || ev.target.closest('input')) return;
    const { f, c } = hoja.sel;
    const mov = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[ev.key];
    if (mov) { ev.preventDefault(); moverSel(...mov); }
    else if (ev.key === 'Tab') { ev.preventDefault(); moverSel(0, ev.shiftKey ? -1 : 1); }
    else if (ev.key === 'Enter' || ev.key === 'F2') { ev.preventDefault(); empezarEdicion(f, c); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'b') { ev.preventDefault(); alternarBloqueoCelda(); }
    else if ((ev.key === 'Delete' || ev.key === 'Backspace') && editable) {
      ev.preventDefault();
      if (cols[c].tipo === 'calculada') return;
      const r = celdaDe(f, c);
      if (r?.bloqueado) return aviso('Esta celda está bloqueada.');
      if (r?.valor != null && await guardar([{ ...base(f, c), valor: null }])) { pintarCelda(f, c); pintarFila(f); pintarTotales(); actualizarFormula(); }
    }
    else if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); empezarEdicion(f, c, ev.key); }
  };

  // Cambios de otras personas en tiempo real
  let espera;
  alSalir(cont, api.suscribir('inactividades', () => {
    clearTimeout(espera);
    espera = setTimeout(() => { if (!hoja.editando) cargar().catch(fallo); }, 400);
  }));
  alSalir(cont, api.suscribir('registros', p => {
    const n = p?.new || p?.old, k = hoja.clave;
    if (n && n.categoria && k && (n.categoria !== cat || n.anio !== k.anio || n.mes !== k.mes || (n.periodo || '') !== k.periodo)) return;
    clearTimeout(espera);
    espera = setTimeout(() => { if (!hoja.editando) cargar().catch(fallo); }, 400);
  }));

  await cargar();
  hc.focus({ preventScroll: true });
}

/* ============================================================ MIEMBROS */
const ORDEN_CAT = Object.keys(CATEGORIAS_MIEMBRO);
const tituloCat = c => CATEGORIAS_MIEMBRO[c]?.titulo || c;
const catOculta = c => !!CATEGORIAS_MIEMBRO[c]?.oculta;
const BASE_STEAM = 76561197960265728n;

// STEAM_0:X:Y  ->  SteamID64
function steamA64(id) {
  const m = /^STEAM_[0-5]:([01]):(\d+)$/i.exec(String(id || '').trim());
  return m ? String(BASE_STEAM + BigInt(m[2]) * 2n + BigInt(m[1])) : '';
}
// SteamID64  ->  STEAM_0:X:Y
function steamDesde64(s) {
  const t = String(s || '').trim();
  if (!/^7656119\d{10}$/.test(t)) return '';
  const v = BigInt(t) - BASE_STEAM;
  return `STEAM_0:${v % 2n}:${v / 2n}`;
}

// Tiempo transcurrido desde una fecha (AAAA-MM-DD), en lenguaje natural
function antiguedad(fecha) {
  if (!fecha) return '';
  const d = new Date(fecha + 'T00:00:00'), h = new Date();
  h.setHours(0, 0, 0, 0);
  if (d > h) return 'desde el ' + d.toLocaleDateString('es-AR');
  let meses = (h.getFullYear() - d.getFullYear()) * 12 + h.getMonth() - d.getMonth();
  if (h.getDate() < d.getDate()) meses--;
  const ref = new Date(d); ref.setMonth(ref.getMonth() + meses);
  const dias = Math.round((h - ref) / 864e5);
  const anios = Math.floor(meses / 12); meses %= 12;
  const u = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  if (anios) return u(anios, 'año', 'años') + (meses ? ', ' + u(meses, 'mes', 'meses') : '');
  if (meses) return u(meses, 'mes', 'meses') + (dias ? ', ' + u(dias, 'día', 'días') : '');
  return dias ? u(dias, 'día', 'días') : 'hoy';
}

const tieneIconico = m => !!m.nombre_iconico && m.nombre_iconico.trim().toLowerCase() !== 'no';
const normRango = g => String(g || '').toUpperCase().replace(/[°º\s]/g, '');
const RANGOS_NORM = RANGOS_LEGION.map(normRango);
const indiceRango = g => RANGOS_NORM.indexOf(normRango(g));
// Ordena por rango (según RANGO_MAYOR_PRIMERO) y después por nombre; rangos desconocidos al final
function compararRango(a, b) {
  const ia = indiceRango(a.grado), ib = indiceRango(b.grado);
  if (ia !== ib) {
    if (ia < 0) return 1;
    if (ib < 0) return -1;
    return RANGO_MAYOR_PRIMERO ? ib - ia : ia - ib;
  }
  const oa = a.orden ?? Infinity, ob = b.orden ?? Infinity;
  if (oa !== ob) return oa < ob ? -1 : 1;
  return a.nombre.localeCompare(b.nombre);
}
const categoriaDeRango = g => Object.keys(CATEGORIA_POR_RANGO).find(c => CATEGORIA_POR_RANGO[c].map(normRango).includes(normRango(g)));
const ordenarMiembros = lista => lista.sort((a, b) =>
  ORDEN_CAT.indexOf(a.categoria) - ORDEN_CAT.indexOf(b.categoria) || compararRango(a, b));

// En Miembros de la legión solo figuran de Sargento en adelante, más los élites de cualquier rango
const RANGO_MIN_MIEMBROS = 'SGT';
const esDeLegion = m => indiceRango(m.grado) >= indiceRango(RANGO_MIN_MIEMBROS) || !!ELITES[m.elite];
// Rango de la web que corresponde según el rango in-game y la élite (la base de datos lo aplica sola; Administrador Web es aparte)
const rangoWebDe = (grado, elite) => {
  const g = normRango(grado), cat = categoriaDeRango(grado);
  if (g === 'MRL') return 7;
  if (cat === 'comandantes') return 6;
  if (/^CPT/.test(g)) return 5;
  if (cat === 'oficiales') return 4;
  if (cat === 'suboficiales') return 3;
  if (ELITES[elite]) return 2;
  return 1;
};
// Los élites que no llegan a Sargento se agrupan en "Élites" y no se muestra su rango
const esEliteSinSGT = m => indiceRango(m.grado) < indiceRango(RANGO_MIN_MIEMBROS) && !!ELITES[m.elite];
const catVista = m => esEliteSinSGT(m) ? 'elites' : m.categoria;
const CATS_VISTA = { ...Object.fromEntries(Object.entries(CATEGORIAS_MIEMBRO).filter(([k, c]) => !c.oculta).map(([k, c]) => [k, c.titulo])), elites: 'Élites' };

async function vistaMiembros(cont) {
  let todos = await api.listarMiembros();
  let miembros = ordenarMiembros(todos.filter(esDeLegion));
  const filtro = { texto: '', cat: '' };
  const editable = puedeEditar();
  const opcionesCat = Object.entries(CATS_VISTA).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('');
  const opcionesCatForm = Object.entries(CATEGORIAS_MIEMBRO).map(([k, c]) => `<option value="${k}">${esc(c.titulo)}</option>`).join('');
  // Cambiar rango: Comandantes en adelante. Un Comandante solo a quienes están por debajo de Comandante;
  // de Comandante en adelante, solo un Mariscal (la base lo vuelve a controlar).
  const miRango = estado.perfil.rango;
  const veRango = miRango >= 6;
  const esCMD = g => categoriaDeRango(g) === 'comandantes';
  const puedoCambiarRango = m => veRango && (m.id !== estado.perfil.miembro_id || miRango >= 8) && (miRango >= 7 || !esCMD(m.grado));
  const nCols = 8 + (editable ? 1 : 0) + (veRango ? 1 : 0);

  cont.innerHTML = `
    <div class="rejilla" id="resumen-miembros" style="margin-bottom:18px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))"></div>
    <div class="herramientas">
      <input class="entrada" id="buscar" placeholder="Buscar nombre, rango, SteamID, Discord, élite…" style="max-width:320px">
      <select class="entrada" id="filtro-cat" style="max-width:220px"><option value="">Todas las categorías</option>${opcionesCat}</select>
      <span class="espacio"></span>
      <button class="btn chico" id="btn-csv-miembros">Exportar CSV</button>
      ${editable ? '<button class="btn primario" id="btn-nuevo">+ Agregar miembro</button>' : ''}
    </div>
    <div class="envoltorio-tabla"><table class="datos tabla-miembros"><thead><tr>
      <th>Rango</th><th data-ancho-min="150" data-sin-cortar>Nombre clon</th><th data-ancho-min="170" data-sin-cortar>Nombre Jedi</th><th>Icónico</th>
      <th>Categoría</th><th>Élite</th><th>SteamID</th><th>Discord</th>${veRango ? '<th>Rango</th>' : ''}${editable ? '<th></th>' : ''}
    </tr></thead><tbody id="cuerpo-miembros"></tbody></table></div>
    <p class="ayuda">Clic en un SteamID o Discord para copiarlo · el SteamID64 abre el perfil de Steam · dentro de cada categoría se ordena por rango.</p>`;

  function filaHTML(m) {
    return `<tr class="${m.activo ? '' : 'fila-inactiva'}" data-mid="${m.id}" data-rango="${esc(normRango(m.grado))}">
      <td>${esEliteSinSGT(m) ? '<span class="tenue">—</span>' : `<strong>${esc(m.grado) || '—'}</strong>`}</td>
      <td><a class="link-perfil" href="#/perfil?id=${m.id}"><strong>${esc(m.nombre)}</strong></a>${m.notas ? ` <span class="nota" title="${esc(m.notas)}">ⓘ</span>` : ''}</td>
      <td>${esc(m.nombre_jedi) || '<span class="tenue">—</span>'}</td>
      <td>${tieneIconico(m) ? `<span class="etiqueta admin">${esc(m.nombre_iconico)}</span>` : '<span class="tenue">No</span>'}</td>
      <td>${esc(CATS_VISTA[catVista(m)] || tituloCat(m.categoria))}</td>
      <td>${ELITES[m.elite] ? `<span class="etiqueta admin" title="${esc(ELITES[m.elite])}">${esc(m.elite)}</span>` : '<span class="tenue">No</span>'}</td>
      <td class="steam">${m.steam_id ? `<button class="copiar mono" data-copiar="${esc(m.steam_id)}" data-tipo="SteamID" title="Copiar SteamID">${esc(m.steam_id)}</button>` : '<span class="tenue">—</span>'}
        ${m.steam_id64 ? `<a class="sub mono" href="https://steamcommunity.com/profiles/${esc(m.steam_id64)}" target="_blank" rel="noopener noreferrer">${esc(m.steam_id64)}</a>` : ''}</td>
      <td>${m.discord_id ? `<button class="copiar mono" data-copiar="${esc(m.discord_id)}" data-tipo="Discord ID" title="Copiar Discord ID">${esc(m.discord_id)}</button>` : '<span class="tenue">—</span>'}</td>
      ${veRango ? `<td>${puedoCambiarRango(m) ? `<button class="btn chico" data-rango-de="${m.id}" title="Ascender o cambiar el rango">⇅ Cambiar rango</button>` : ''}</td>` : ''}
      ${editable ? `<td class="acciones"><button class="btn chico" data-editar="${m.id}">Editar</button>
        <button class="btn chico peligro" data-borrar="${m.id}">Borrar</button></td>` : ''}
    </tr>`;
  }

  function filtrados() {
    const t = filtro.texto.trim().toLowerCase();
    return miembros.filter(m => (!filtro.cat || catVista(m) === filtro.cat) && (!t ||
      [m.nombre, m.grado, m.nombre_jedi, m.nombre_iconico, m.elite, ELITES[m.elite], m.discord_id, m.steam_id, m.steam_id64]
        .some(v => String(v || '').toLowerCase().includes(t))));
  }

  function pintar() {
    $('#resumen-miembros').innerHTML = Object.entries(CATS_VISTA).map(([k, t]) =>
      `<div class="tarjeta tarjeta-link" data-cat="${k}"><div class="dato-grande">${miembros.filter(m => catVista(m) === k && m.activo).length}</div>
       <div class="dato-etiqueta">${esc(t)} activos</div></div>`).join('');
    const lista = filtrados();
    if (!lista.length) {
      $('#cuerpo-miembros').innerHTML = `<tr><td colspan="${nCols}" class="vacio">${miembros.length ? 'Ningún miembro coincide con el filtro.' : 'Todavía no hay miembros cargados.'}</td></tr>`;
      return;
    }
    let html = '';
    for (const cat of Object.keys(CATS_VISTA)) {
      const grupo = lista.filter(m => catVista(m) === cat);
      if (!grupo.length) continue;
      html += `<tr class="fila-grupo"><td colspan="${nCols}">${esc(CATS_VISTA[cat])} <span>${grupo.length}</span></td></tr>`;
      html += grupo.map(filaHTML).join('');
    }
    const otros = lista.filter(m => !CATS_VISTA[catVista(m)]);
    if (otros.length) html += `<tr class="fila-grupo"><td colspan="${nCols}">Sin categoría <span>${otros.length}</span></td></tr>` + otros.map(filaHTML).join('');
    $('#cuerpo-miembros').innerHTML = html;
  }

  // Icónicos: los ocupados por otro miembro aparecen deshabilitados con el nombre del portador
  function opcionesIconico(m) {
    const actual = tieneIconico(m) ? m.nombre_iconico : '';
    const portador = ic => miembros.find(x => x.id !== m.id && tieneIconico(x) && x.nombre_iconico.toLowerCase() === ic.toLowerCase());
    const enLista = ICONICOS.some(ic => ic.toLowerCase() === actual.toLowerCase());
    const extra = actual && !enLista ? `<option value="${esc(actual)}" selected>${esc(actual)} (fuera de la lista)</option>` : '';
    return `<option value="No">No</option>${extra}` + ICONICOS.map(ic => {
      const p = portador(ic), sel = actual.toLowerCase() === ic.toLowerCase();
      return `<option value="${esc(ic)}" ${sel ? 'selected' : ''} ${p ? 'disabled' : ''}>${esc(ic)}${p ? ` — ${esc(p.grado)} ${esc(p.nombre)}` : ''}</option>`;
    }).join('');
  }

  function opcionesRango(actual) {
    const lista = RANGO_MAYOR_PRIMERO ? [...RANGOS_LEGION].reverse() : [...RANGOS_LEGION];
    const i = indiceRango(actual);
    const extra = actual && i < 0 ? `<option value="${esc(actual)}" selected>${esc(actual)} (fuera de la lista)</option>` : '';
    return `<option value="">— Elegir —</option>${extra}` +
      lista.map(r => `<option value="${esc(r)}" ${i >= 0 && RANGOS_LEGION[i] === r ? 'selected' : ''}>${esc(r)}</option>`).join('');
  }

  function formulario(m = { nombre: '', categoria: CATEGORIAS_MIEMBRO[filtro.cat] ? filtro.cat : 'suboficiales', grado: '', nombre_jedi: '',
    nombre_iconico: 'No', steam_id: '', steam_id64: '', discord_id: '', elite: '', fecha_rango: '', notas: '', activo: true }) {
    abrirModal(m.id ? `Editar · ${m.grado || ''} ${m.nombre}` : 'Agregar miembro', `
      <form id="form-miembro">
        <div class="fila-campos">
          <label class="campo"><span>Rango</span><select name="grado">${opcionesRango(m.grado)}</select></label>
          <label class="campo"><span>Nombre clon *</span><input name="nombre" required maxlength="60" value="${esc(m.nombre)}"></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Categoría</span><select name="categoria">${opcionesCatForm}</select></label>
          <label class="campo"><span>Nombre Jedi</span><input name="nombre_jedi" maxlength="60" value="${esc(m.nombre_jedi)}" placeholder="Vacío si no tiene"></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Icónico</span><select name="nombre_iconico">${opcionesIconico(m)}</select></label>
          <label class="campo"><span>Fecha de ingreso</span><input name="fecha_ingreso" type="date" value="${esc(m.fecha_ingreso || '')}"></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Élite</span><select name="elite"><option value="">No</option>${Object.entries(ELITES).map(([k, t]) => `<option value="${k}">${k} · ${esc(t)}</option>`).join('')}</select></label>
          <label class="campo"><span>Discord</span><input name="discord_id" maxlength="40" class="mono" value="${esc(m.discord_id)}" placeholder="Usuario o ID, ej: agustinto"></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>SteamID</span><input name="steam_id" maxlength="40" class="mono" value="${esc(m.steam_id)}" placeholder="STEAM_0:0:123456"></label>
          <label class="campo"><span>SteamID64</span><input name="steam_id64" maxlength="20" class="mono" value="${esc(m.steam_id64)}" placeholder="7656119…"></label>
        </div>
        <p class="ayuda" id="aviso-steam" style="margin:-6px 0 12px">Completá uno de los dos y el otro se calcula solo.</p>
        <label class="campo"><span>Notas</span><textarea name="notas" maxlength="500">${esc(m.notas)}</textarea></label>
        <label class="interruptor" style="margin-bottom:16px"><input type="checkbox" name="activo" ${m.activo ? 'checked' : ''}>
          <span>Activo<br><small style="color:var(--texto-3)">Los inactivos no aparecen en las tablas, salvo en los meses donde tengan datos.</small></span></label>
        <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button></div>
      </form>`, c => {
      const f = $('#form-miembro', c);
      f.categoria.value = m.categoria;
      f.elite.value = ELITES[m.elite] ? m.elite : '';
      f.grado.onchange = () => { const c = categoriaDeRango(f.grado.value); if (c) f.categoria.value = c; };
      $('[data-cancelar]', c).onclick = cerrarModal;
      f.steam_id.oninput = () => { const v = steamA64(f.steam_id.value); if (v) f.steam_id64.value = v; };
      f.steam_id64.oninput = () => { const v = steamDesde64(f.steam_id64.value); if (v) f.steam_id.value = v; };
      f.onsubmit = async ev => {
        ev.preventDefault();
        const sid = f.steam_id.value.trim(), s64 = f.steam_id64.value.trim();
        if (sid && s64 && steamA64(sid) && steamA64(sid) !== s64) {
          $('#aviso-steam', c).innerHTML = `<span style="color:var(--peligro)">El SteamID y el SteamID64 no coinciden. Para ${esc(sid)} el correcto es ${steamA64(sid)}.</span>`;
          return;
        }
        if (!esDeLegion({ grado: f.grado.value, elite: f.elite.value })) {
          aviso('Solo se cargan miembros de Sargento (SGT) en adelante, o élites.', 'error'); return;
        }
        const did = f.discord_id.value.trim();
        if (did && /\s/.test(did)) { aviso('El Discord no puede tener espacios.', 'error'); return; }
        const repetido = sid && todos.find(x => x.id !== m.id && x.steam_id === sid);
        if (repetido && !await confirmar('SteamID repetido', `${repetido.grado} ${repetido.nombre} ya tiene ese SteamID. ¿Guardar igual?`, 'Guardar igual')) return formulario(m);
        try {
          const g = await api.guardarMiembro({ ...(m.id ? { id: m.id } : {}),
            nombre: f.nombre.value.trim(), grado: f.grado.value.trim(), categoria: f.categoria.value,
            nombre_jedi: f.nombre_jedi.value.trim(),
            nombre_iconico: f.nombre_iconico.value || 'No', elite: f.elite.value, discord_id: did,
            steam_id: sid, steam_id64: s64, fecha_ingreso: f.fecha_ingreso.value || null,
            notas: f.notas.value.trim(), activo: f.activo.checked });
          todos = m.id ? todos.map(x => x.id === g.id ? g : x) : [...todos, g];
          miembros = ordenarMiembros(todos.filter(esDeLegion));
          cerrarModal(); pintar(); aviso('Miembro guardado.');
        } catch (e) { fallo(e); }
      };
    });
  }

  function exportarCSV() {
    const enc = ['Rango', 'Nombre clon', 'Nombre Jedi', 'Icónico', 'Categoría', 'Élite',
      'SteamID', 'SteamID64', 'Discord', 'Estado', 'Notas'];
    const filas = filtrados().map(m => [esEliteSinSGT(m) ? '' : m.grado, m.nombre, m.nombre_jedi, tieneIconico(m) ? m.nombre_iconico : 'No',
      CATS_VISTA[catVista(m)] || tituloCat(m.categoria), ELITES[m.elite] ? m.elite : 'No', m.steam_id, m.steam_id64, m.discord_id,
      m.activo ? 'Activo' : 'Inactivo', m.notas]);
    // El ="..." evita que Excel convierta SteamID64 y Discord ID en notación científica
    descargar('miembros_legion.csv', [enc, ...filas].map((r, n) => r.map((v, i) => n && (i === 7 || i === 8) && v ? `="${v}"` : celdaCSV(v)).join(';')).join('\r\n'));
  }

  $('#buscar').oninput = e => { filtro.texto = e.target.value; pintar(); };
  $('#filtro-cat').onchange = e => { filtro.cat = e.target.value; pintar(); };
  $('#resumen-miembros').onclick = ev => {
    const t = ev.target.closest('[data-cat]'); if (!t) return;
    filtro.cat = filtro.cat === t.dataset.cat ? '' : t.dataset.cat; $('#filtro-cat').value = filtro.cat; pintar();
  };
  $('#btn-csv-miembros').onclick = exportarCSV;
  if (editable) $('#btn-nuevo').onclick = () => formulario();
  function cambiarRango(m) {
    const lista = (RANGO_MAYOR_PRIMERO ? [...RANGOS_LEGION].reverse() : [...RANGOS_LEGION])
      .filter(r => esDeLegion({ grado: r, elite: m.elite }) && (miRango >= 7 || !esCMD(r)));
    const actual = normRango(m.grado);
    abrirModal(`Cambiar rango · ${m.grado} ${m.nombre}`, `
      <form id="form-rango">
        <label class="campo"><span>Nuevo rango</span><select name="grado">${lista.map(r =>
          `<option value="${esc(r)}" ${normRango(r) === actual ? 'selected' : ''}>${esc(r)}${normRango(r) === actual ? ' (actual)' : ''}</option>`).join('')}</select></label>
        <p class="ayuda" id="rango-cambio" style="margin:-4px 0 14px"></p>
        ${miRango < 7 ? '<p class="ayuda" style="margin:0 0 14px">El rango de Comandante en adelante solo lo puede cambiar un Mariscal.</p>' : ''}
        <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button></div>
      </form>`, c => {
      const f = $('#form-rango', c);
      const explicar = () => {
        const d = indiceRango(f.grado.value) - indiceRango(m.grado);
        $('#rango-cambio', c).textContent = !d ? 'Es el rango que ya tiene.' : `${d > 0 ? 'Ascenso' : 'Descenso'}: ${m.grado} → ${f.grado.value}`;
      };
      f.grado.onchange = explicar; explicar();
      $('[data-cancelar]', c).onclick = cerrarModal;
      f.onsubmit = async ev => {
        ev.preventDefault();
        if (normRango(f.grado.value) === actual) { cerrarModal(); return; }
        try {
          const g = await api.cambiarGrado(m.id, f.grado.value);
          todos = todos.map(x => x.id === g.id ? g : x);
          miembros = ordenarMiembros(todos.filter(esDeLegion));
          cerrarModal(); pintar(); aviso(`${m.nombre}: ${m.grado} → ${g.grado}`);
        } catch (e) { fallo(e); }
      };
    });
  }

  $('#cuerpo-miembros').onclick = async ev => {
    const cr = ev.target.closest('[data-rango-de]');
    if (cr) { cambiarRango(miembros.find(m => m.id == cr.dataset.rangoDe)); return; }
    const cp = ev.target.closest('[data-copiar]');
    if (cp) {
      try { await navigator.clipboard.writeText(cp.dataset.copiar); aviso(`${cp.dataset.tipo || 'Dato'} copiado.`); } catch { aviso('No se pudo copiar.', 'error'); }
      return;
    }
    const ed = ev.target.closest('[data-editar]'), bo = ev.target.closest('[data-borrar]');
    if (ed) formulario(miembros.find(m => m.id == ed.dataset.editar));
    if (bo) {
      const m = miembros.find(x => x.id == bo.dataset.borrar);
      if (!await confirmar('Borrar miembro', `¿Borrar a ${m.grado} ${m.nombre}? También se borran TODOS sus registros de actividad. Si solo dejó la legión, mejor marcalo como inactivo.`, 'Borrar')) return;
      try { await api.borrarMiembro(m.id); miembros = miembros.filter(x => x.id !== m.id); pintar(); aviso('Miembro borrado.'); } catch (e) { fallo(e); }
    }
  };
  alSalir(cont, api.suscribir('miembros', async () => {
    if (!$('#modal-fondo').hidden) return;
    try { todos = await api.listarMiembros(); miembros = ordenarMiembros(todos.filter(esDeLegion)); pintar(); } catch {}
  }));
  pintar();
}

/* ============================================================ CALENDARIO */
async function vistaCalendario(cont) {
  const enBU = estado.perfil.miembro_id ? (await idsBUActual()).has(estado.perfil.miembro_id) : false;
  const tiposPropios = TIPOS_EVENTO.filter(t => puedeTipoEvento(t.nombre, enBU));
  const editable = tiposPropios.length > 0;
  // El calendario ocupa todo el alto; el mes, el día elegido y la leyenda de colores van en la columna de la derecha
  cont.innerHTML = `
    <div class="cal-layout">
      <div class="cal" id="cal"></div>
      <aside class="cal-lado">
        <div class="tarjeta cal-nav">
          <button class="btn chico" data-mov="-1" aria-label="Mes anterior">‹</button>
          <h2 id="cal-titulo"></h2>
          <button class="btn chico" data-mov="1" aria-label="Mes siguiente">›</button>
          <button class="btn chico" id="cal-hoy" title="Volver a hoy">Hoy</button>
        </div>
        <div class="tarjeta cal-panel" id="cal-panel"></div>
        <div class="tarjeta cal-leyenda">
          <h3>Tipos de actividad</h3>
          <div>${TIPOS_EVENTO.map(t => `<span><i style="background:${t.color}"></i>${esc(t.nombre)}</span>`).join('')}</div>
        </div>
      </aside>
    </div>`;

  let eventos = [];
  const miembrosCal = await api.listarMiembros().catch(() => []);
  const porIdCal = new Map(miembrosCal.map(m => [m.id, m]));
  const candidatosCal = ordenarMiembros(miembrosCal.filter(m => m.activo));
  const nombreOrg = id => { const m = porIdCal.get(id); return m ? `${m.grado} ${m.nombre}` : '¿?'; };
  // Editar o borrar: quien la cargó, quien la programa o un Comandante en adelante (la base lo vuelve a controlar)
  const puedoEditarEv = e => editable && (estado.perfil.rango >= 6 || e.creado_por === estado.perfil.id
    || (!!estado.perfil.miembro_id && (e.organizadores || []).includes(estado.perfil.miembro_id)));
  let diaSel = fechaISO(new Date()), abierto = null;
  const resumirDesc = (t, n = 90) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

  const mesActual = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
  async function cargar() {
    // Solo del mes actual en adelante
    if (estado.cal.anio * 12 + estado.cal.mes - 1 < mesActual()) { const d = new Date(); estado.cal = { anio: d.getFullYear(), mes: d.getMonth() + 1 }; }
    const { anio, mes } = estado.cal;
    $('[data-mov="-1"]', cont).disabled = anio * 12 + mes - 1 <= mesActual();
    $('#cal-titulo').textContent = `${MESES[mes - 1]} ${anio}`;
    const primero = new Date(anio, mes - 1, 1);
    const inicio = new Date(anio, mes - 1, 1 - ((primero.getDay() + 6) % 7));
    const dias = Array.from({ length: 42 }, (_, i) => new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i));
    eventos = (await api.listarEventos(fechaISO(dias[0]), fechaISO(dias[41]))).filter(e => !terminoEv(e));
    const hoy = fechaISO(new Date());
    $('#cal').innerHTML = DIAS.map(d => `<div class="cal-dia-nombre">${d}</div>`).join('') + dias.map(d => {
      const iso = fechaISO(d);
      const evs = eventos.filter(e => e.fecha === iso).sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
      // Todos los días miden lo mismo: entran 2 actividades y, si hay más, "+N más" (se ven todas en el panel de la derecha)
      const visibles = evs.length > 2 ? evs.slice(0, 1) : evs;
      const pasado = iso < hoy;
      return `<div class="cal-dia ${pasado ? 'pasado' : 'puede'} ${d.getMonth() !== mes - 1 ? 'fuera' : ''} ${iso === hoy ? 'hoy' : ''} ${iso === diaSel ? 'elegido' : ''}" data-fecha="${iso}">
        <span class="cal-num">${d.getDate()}</span>
        ${visibles.map(e => `<button class="cal-evento" style="background:${colorTipo(e.tipo)};color:${textoTipo(e.tipo)}" data-evento="${e.id}"
            title="${esc(nombreTipoEv(e) + (e.hora ? ' · ' + horarioEv(e) : '') + '\n' + e.titulo + (e.descripcion ? `\n“${e.descripcion}”` : '') + ((e.organizadores || []).length ? '\nProgramado por: ' + e.organizadores.map(nombreOrg).join(', ') : ''))}">
            <span class="cal-ev-linea"><span class="cal-ev-tipo">${esc(TIPOS_EVENTO.find(t => t.nombre === e.tipo)?.corto || e.tipo || 'Actividad')}</span>${e.hora ? `<span class="cal-ev-hora">${esc(e.hora)}${e.hora_fin ? '–' + esc(e.hora_fin) : ''}</span>` : ''}</span>
            <span class="cal-ev-titulo">${esc(e.titulo)}</span>
            ${(e.organizadores || []).length ? `<span class="cal-ev-org">${esc(e.organizadores.map(id => porIdCal.get(id)?.nombre || '¿?').join(', '))}</span>` : ''}</button>`).join('')}
        ${evs.length > visibles.length ? `<span class="cal-mas">+${evs.length - visibles.length} actividades más</span>` : ''}
      </div>`;
    }).join('');
    pintarPanel();
  }

  // Panel derecho: las actividades del día elegido; cada una se expande para ver los detalles
  function pintarPanel() {
    const d = new Date(diaSel + 'T00:00:00'), hoy = fechaISO(new Date());
    const delDia = eventos.filter(e => e.fecha === diaSel).sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
    const cargado = delDia.length || eventos.some(e => e.fecha === diaSel) || $(`[data-fecha="${diaSel}"]`, cont);
    $('#cal-panel').innerHTML = `
      <div class="cal-panel-cab">
        <h3>${esc(d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }))}</h3>
        <span class="dato-etiqueta">${delDia.length ? `${delDia.length} actividad${delDia.length === 1 ? '' : 'es'}` : ''}</span>
      </div>
      ${!cargado ? '<div class="vacio">Elegí un día del calendario.</div>' : delDia.length ? delDia.map(e => {
        const ab = abierto === e.id;
        return `<div class="cal-item ${ab ? 'abierto' : ''}" style="--c:${colorTipo(e.tipo)}">
          <button class="cal-item-cab" data-abrir="${e.id}" aria-expanded="${ab}">
            <span class="cal-item-hora">${e.hora ? esc(e.hora) + (e.hora_fin ? `<small>a ${esc(e.hora_fin)}</small>` : '') : '—'}</span>
            <span class="cal-item-tit"><strong>${esc(e.titulo)}</strong><small>${esc(nombreTipoEv(e))}</small></span>
            <span class="cal-item-flecha">${ab ? '▴' : '▾'}</span>
          </button>
          ${ab ? `<div class="cal-item-det">
            <p class="cal-item-desc">${esc(e.descripcion) || '<span class="tenue">Sin descripción.</span>'}</p>
            <div><span class="dato-etiqueta">Programada por</span><div>${(e.organizadores || []).length ? e.organizadores.map(id => `<span class="chip-acomp">${esc(nombreOrg(id))}</span>`).join(' ') : '<span class="tenue">—</span>'}</div></div>
            ${puedoEditarEv(e) ? `<div class="cal-item-acc"><button class="btn chico" data-editar-ev="${e.id}">Editar</button>
              <button class="btn chico peligro" data-borrar-ev="${e.id}">Borrar</button></div>` : ''}
          </div>` : ''}
        </div>`;
      }).join('') : '<div class="vacio">No hay actividades planeadas este día.</div>'}
      ${editable && diaSel >= hoy ? '<button class="btn primario cal-panel-nuevo" id="cal-nuevo-dia">+ Nueva actividad este día</button>' : ''}`;
  }

  function formulario(e) {
    const soloVer = e.id ? !puedoEditarEv(e) : !editable;
    const opciones = TIPOS_EVENTO.filter(t => t.nombre === e.tipo || puedeTipoEvento(t.nombre, enBU))
      .map(t => `<option ${t.nombre === e.tipo ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('');
    abrirModal(soloVer ? e.titulo : (e.id ? 'Editar actividad' : 'Nueva actividad'), soloVer ? `
      <p class="dato-etiqueta" style="margin:0 0 6px"><i class="punto" style="display:inline-block;background:${colorTipo(e.tipo)}"></i> ${esc(nombreTipoEv(e))}</p>
      <p style="margin:0 0 12px"><strong>${esc(new Date(e.fecha + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</strong>${e.hora ? ' · ' + esc(horarioEv(e)) : ''}</p>
      <p style="white-space:pre-wrap;line-height:1.5;margin:0 0 12px">${esc(e.descripcion) || '<span style="color:var(--texto-3)">Sin descripción.</span>'}</p>
      ${(e.organizadores || []).length ? `<p style="margin:0 0 16px"><span class="dato-etiqueta">Programado por</span><br>${e.organizadores.map(id => `<span class="chip-acomp">${esc(nombreOrg(id))}</span>`).join(' ')}</p>` : ''}
      <div class="modal-pie"><button class="btn" data-cancelar>Cerrar</button></div>` : `
      <form id="form-evento">
        <label class="campo"><span>Título</span><input name="titulo" required maxlength="100" value="${esc(e.titulo)}"></label>
        <div class="fila-campos">
          <label class="campo"><span>Fecha</span><input name="fecha" type="date" required value="${esc(e.fecha)}" ${e.id ? '' : `min="${fechaISO(new Date())}"`}></label>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Hora de inicio</span><input name="hora" type="time" ${e.id ? "" : "required"} value="${esc(e.hora)}"></label>
          <label class="campo"><span>Hora de finalización</span><input name="hora_fin" type="time" ${e.id ? "" : "required"} value="${esc(e.hora_fin || '')}"></label>
        </div>
        <p class="ayuda" id="horarios-ocupados" style="margin:-6px 0 12px"></p>
        <div class="fila-campos">
          <label class="campo"><span>Tipo</span><select name="tipo">${opciones}</select></label>
          <label class="campo" id="campo-especialidad"><span>Especialidad <small class="tenue">(opcional)</small></span><select name="especialidad">
            <option value="">— Sin especificar —</option>${Object.entries(ESPECIALIDADES_CAP).map(([k, t]) => `<option value="${k}" ${e.especialidad === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select></label>
        </div>
        <div class="campo"><span>¿Quiénes la programan? <small class="tenue">(podés sumar a quienes la hacen con vos)</small></span>
          <div class="selector-acomp" id="selector-org">
            <div class="chips-acomp" id="chips-org"></div>
            <input id="buscar-org" placeholder="Agregar a alguien: nombre, rango o Discord…" autocomplete="off">
          </div>
          <div class="resultados-acomp" id="resultados-org" hidden></div>
        </div>
        <label class="campo"><span>Descripción</span><textarea name="descripcion" maxlength="1000" placeholder="¿De qué se trata? Se muestra en el calendario.">${esc(e.descripcion)}</textarea></label>
        <div class="modal-pie">
          ${e.id ? '<button type="button" class="btn peligro izq" data-borrar>Borrar</button>' : ''}
          <button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button>
        </div>
      </form>`, c => {
      $('[data-cancelar]', c).onclick = cerrarModal;
      if (soloVer) return;
      // Organizadores: arranca con quien carga el evento; se pueden sumar más
      const orgs = [...(e.organizadores || [])];
      const buscar = $('#buscar-org', c), res = $('#resultados-org', c);
      let marcado = 0;
      const texto = m => `${m.grado} ${m.nombre} ${m.nombre_jedi || ''} ${m.discord_id || ''} ${m.elite || ''}`.toLowerCase();
      const pintarOrgs = () => {
        $('#chips-org', c).innerHTML = orgs.map(id => id === estado.perfil.miembro_id
          ? `<span class="chip-acomp chip-fijo" title="Sos quien carga el evento: no te podés quitar">${esc(nombreOrg(id))} <small>(vos)</small></span>`
          : `<span class="chip-acomp">${esc(nombreOrg(id))}<button type="button" data-quitar="${id}" aria-label="Quitar">×</button></span>`).join('');
      };
      const coincid = () => { const q = buscar.value.trim().toLowerCase();
        return candidatosCal.filter(m => !orgs.includes(m.id) && (!q || q.split(/\s+/).every(p => texto(m).includes(p)))).slice(0, 40); };
      const pintarRes = () => {
        const l = coincid(); marcado = Math.min(marcado, Math.max(l.length - 1, 0)); res.hidden = false;
        res.innerHTML = l.length ? l.map((m, i) => `<div class="res-acomp ${i === marcado ? 'marcado' : ''}" data-elegir="${m.id}">
          <span class="res-rango">${esc(m.grado)}</span><span class="res-nombre">${esc(m.nombre)}</span>${ELITES[m.elite] ? `<span class="etiqueta admin">${esc(m.elite)}</span>` : ''}</div>`).join('')
          : '<div class="res-vacio">Nadie coincide con la búsqueda.</div>';
        $('.res-acomp.marcado', res)?.scrollIntoView({ block: 'nearest' });
      };
      const elegir = id => { if (!orgs.includes(id)) orgs.push(id); buscar.value = ''; marcado = 0; pintarOrgs(); pintarRes(); buscar.focus(); };
      buscar.onfocus = pintarRes;
      buscar.oninput = () => { marcado = 0; pintarRes(); };
      buscar.onblur = () => setTimeout(() => { res.hidden = true; }, 120);
      buscar.onkeydown = ev => {
        const l = coincid();
        if (ev.key === 'ArrowDown') { ev.preventDefault(); marcado = Math.min(marcado + 1, l.length - 1); pintarRes(); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcado = Math.max(marcado - 1, 0); pintarRes(); }
        else if (ev.key === 'Enter') { ev.preventDefault(); if (!res.hidden && l[marcado]) elegir(l[marcado].id); }
        else if (ev.key === 'Escape') { ev.stopPropagation(); res.hidden = true; }
        else if (ev.key === 'Backspace' && !buscar.value && orgs.length && orgs.at(-1) !== estado.perfil.miembro_id) { orgs.pop(); pintarOrgs(); }
      };
      res.onmousedown = ev => { const r = ev.target.closest('[data-elegir]'); if (!r) return; ev.preventDefault(); elegir(+r.dataset.elegir); };
      $('#selector-org', c).onclick = ev => {
        const q = ev.target.closest('[data-quitar]');
        if (q && +q.dataset.quitar !== estado.perfil.miembro_id) { orgs.splice(orgs.indexOf(+q.dataset.quitar), 1); pintarOrgs(); }
        buscar.focus();
      };
      pintarOrgs();
      // La especialidad solo aparece en la Capacitación élite
      const fe = $('#form-evento', c);
      const verEsp = () => { $('#campo-especialidad', c).hidden = !TIPOS_EVENTO.find(t => t.nombre === fe.tipo.value)?.especialidad; };
      fe.tipo.onchange = verEsp; verEsp();
      // Máximo 2 horas y los horarios que ya reclamaron otras actividades ese día
      const verOcupados = () => {
        const otros = eventos.filter(o => o.id !== e.id && o.fecha === fe.fecha.value && o.hora).sort((x, y) => x.hora.localeCompare(y.hora));
        $('#horarios-ocupados', c).innerHTML = `Máximo ${MAX_HORAS_EVENTO} horas.` + (otros.length
          ? ` Ya reclamados ese día: ${otros.map(o => `<b>${esc(o.hora)}${o.hora_fin ? '–' + esc(o.hora_fin) : ''}</b>`).join(', ')}.` : ' Ese día no hay otros horarios reclamados.');
      };
      fe.fecha.oninput = verOcupados; verOcupados();
      $('#form-evento', c).onsubmit = async ev => {
        ev.preventDefault(); const f = ev.target;
        if (f.hora.value && f.hora_fin.value && f.hora.value === f.hora_fin.value)
          return aviso('La hora de finalización tiene que ser distinta de la de inicio.', 'error');
        if (f.hora_fin.value && !f.hora.value) return aviso('Poné también la hora de inicio.', 'error');
        const cambiaCuando = !e.id || f.fecha.value !== e.fecha || f.hora.value !== e.hora || (f.hora_fin.value || '') !== (e.hora_fin || '');
        const r = cambiaCuando ? rangoEv(f.fecha.value, f.hora.value, f.hora_fin.value) : null;
        if (r && r[1] - r[0] > MAX_HORAS_EVENTO * 3600e3) return aviso(`Una actividad puede durar como máximo ${MAX_HORAS_EVENTO} horas.`, 'error');
        const choca = r && eventos.find(o => o.id !== e.id && (() => { const x = rangoEv(o.fecha, o.hora, o.hora_fin); return x && x[0] < r[1] && r[0] < x[1]; })());
        if (choca) return aviso(`Ese horario ya está reclamado por "${choca.titulo}" (${choca.hora}${choca.hora_fin ? ' a ' + choca.hora_fin : ''}).`, 'error');
        if (cambiaCuando && new Date(`${f.fecha.value}T${f.hora.value || '23:59'}`) < new Date(Date.now() - 60000))
          return aviso('No se pueden programar eventos en una fecha u hora que ya pasó.', 'error');
        try {
          await api.guardarEvento({ ...(e.id ? { id: e.id } : {}), titulo: f.titulo.value.trim(), fecha: f.fecha.value,
            hora: f.hora.value, hora_fin: f.hora_fin.value || null, tipo: f.tipo.value, descripcion: f.descripcion.value.trim(), organizadores: orgs,
            especialidad: TIPOS_EVENTO.find(t => t.nombre === f.tipo.value)?.especialidad ? (f.especialidad.value || null) : null });
          cerrarModal(); aviso('Actividad guardada.');
          if (!e.id || f.fecha.value !== e.fecha) diaSel = f.fecha.value;
          await cargar();
        } catch (er) { fallo(er); }
      };
      const b = $('[data-borrar]', c);
      if (b) b.onclick = async () => {
        if (!await confirmar('Borrar actividad', `¿Borrar "${e.titulo}"?`, 'Borrar')) return;
        try { await api.borrarEvento(e.id); cerrarModal(); aviso('Actividad borrada.'); await cargar(); } catch (er) { fallo(er); }
      };
    });
  }

  const horaActual = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const unaHoraDespues = h => { const [a, b] = h.split(':').map(Number); return `${pad((a + 1) % 24)}:${pad(b)}`; };
  const nuevo = fecha => ({ titulo: '', fecha, hora: horaActual(), hora_fin: unaHoraDespues(horaActual()), tipo: tiposPropios[0]?.nombre || '', descripcion: '',
    organizadores: estado.perfil.miembro_id ? [estado.perfil.miembro_id] : [] });
  $$('[data-mov]', cont).forEach(b => b.onclick = () => {
    const d = new Date(estado.cal.anio, estado.cal.mes - 1 + +b.dataset.mov, 1);
    if (d.getFullYear() * 12 + d.getMonth() < mesActual()) return;
    estado.cal = { anio: d.getFullYear(), mes: d.getMonth() + 1 }; cargar().catch(fallo);
  });
  $('#cal-hoy').onclick = () => { const d = new Date(); diaSel = fechaISO(d); abierto = null; estado.cal = { anio: d.getFullYear(), mes: d.getMonth() + 1 }; cargar().catch(fallo); };
  // Clic en un día: lo elige y muestra sus actividades a la derecha. Clic en una actividad: además la abre.
  $('#cal').onclick = ev => {
    const dia = ev.target.closest('[data-fecha]'); if (!dia || dia.dataset.fecha < fechaISO(new Date())) return;
    const be = ev.target.closest('[data-evento]');
    diaSel = dia.dataset.fecha;
    abierto = be ? +be.dataset.evento : null;
    $$('.cal-dia.elegido', cont).forEach(x => x.classList.remove('elegido'));
    dia.classList.add('elegido');
    pintarPanel();
    if (window.innerWidth <= 1100) $('#cal-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#cal-panel').onclick = async ev => {
    const ab = ev.target.closest('[data-abrir]');
    if (ab) { abierto = abierto === +ab.dataset.abrir ? null : +ab.dataset.abrir; return pintarPanel(); }
    const ed = ev.target.closest('[data-editar-ev]');
    if (ed) return formulario(eventos.find(e => e.id == ed.dataset.editarEv));
    const bo = ev.target.closest('[data-borrar-ev]');
    if (bo) {
      const e = eventos.find(x => x.id == bo.dataset.borrarEv);
      if (!await confirmar('Borrar actividad', `¿Borrar "${e.titulo}"?`, 'Borrar')) return;
      try { await api.borrarEvento(e.id); abierto = null; aviso('Actividad borrada.'); await cargar(); } catch (er) { fallo(er); }
      return;
    }
    if (ev.target.closest('#cal-nuevo-dia')) formulario(nuevo(diaSel));
  };
  alSalir(cont, api.suscribir('eventos', () => { if ($('#modal-fondo').hidden) cargar().catch(() => {}); }));
  await cargar();
}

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

/* ============================================================ REGISTRAR ACTIVIDAD */
const CATS_FORMULARIO = ['comandantes', 'oficiales', 'suboficiales'];
// Trys: se registran solo a nombre de quien la hizo
const TIPOS_SIN_ACOMP = ['try_21', 'try_esp'];
// Trys en las que se anota quiénes ingresaron y quiénes no (con informe generado por la web)
const TRYS_CON_RESULTADO = ['try_21', 'try_esp', 'try_bu'];
// Staff guardado en la actividad: "HCEU y Flex"
const staffDe = r => [r?.hceu ? 'HCEU' : '', r?.staff || ''].filter(Boolean).join(' y ');
const textoResultado = lista => (lista || []).map(x => `${x.grado || x.numero || ''} ${x.nombre}${x.discord ? ` (DS: ${x.discord})` : ''}`.trim()).join(', ');
const SIGLA_ESP = { ASE: 'AS', APE: 'AP', RNE: 'RN' };
const ESPECIALIZACIONES_TRY = { ASE: 'Asalto', APE: 'Apoyo', RNE: 'Reconocimiento' };
const ESP_DE_ELITE = { ASE: 'ASE', APE: 'APE', RNE: 'RNE', ARC: 'RNE' };
// En qué registros cuenta cada miembro (igual que en la función registrar_actividad de la base)
function registroAplica(registro, m) {
  if (registro === 'oficiales') return ['comandantes', 'oficiales'].includes(m.categoria);
  if (registro === 'suboficiales') return m.categoria === 'suboficiales';
  if (registro === 'elites') return !!m.elite;
  if (registro === 'bu') return true;
  return false;
}
const nombreColumna = (registro, clave) => CATEGORIAS[registro]?.columnas.find(c => c.clave === clave)?.nombre || clave;

async function vistaActividad(cont) {
  const miId = estado.perfil.miembro_id;
  let [tipos, miembros, mias, idsBUAct] = await Promise.all([api.listarTiposActividad(), api.listarMiembros(),
    miId ? api.listarActividadesMiembro(miId) : Promise.resolve([]), idsBUActual()]);
  // Solo los tipos que su rango puede registrar
  const tiposUsables = tipos.filter(t => t.activo !== false && puedeTipoActividad(t.id, !!miId && idsBUAct.has(miId)));
  const porId = new Map(miembros.map(m => [m.id, m]));
  const yo = porId.get(estado.perfil.miembro_id);
  // Se puede marcar a miembros activos de Sargento en adelante y a élites de cualquier rango (igual que en la base)
  const candidatos = ordenarMiembros(miembros.filter(m => m.activo && (CATS_FORMULARIO.includes(m.categoria) || !!ELITES[m.elite]) && m.id !== yo?.id));
  const hoyISO = fechaISO(new Date());
  const tipoDe = id => tipos.find(t => t.id === id);
  const etiquetaMiembro = id => { const m = porId.get(id); return m ? `${m.grado} ${m.nombre}` : `#${id}`; };

  cont.innerHTML = `
    <div class="formu-pagina">
      <div class="formu-cols ${yo ? '' : 'sola'}">
        <section class="tarjeta formu-tarjeta" id="panel-form"></section>
        ${yo ? `<aside class="tarjeta formu-lado"><div class="formu-lado-cab"><h3>Tus últimas actividades</h3><a class="btn-link" href="#/perfil">Ver en mi perfil</a></div>
          <div id="mis-act"></div></aside>` : ''}
      </div>
    </div>`;

  /* ---------- formulario */
  function pintarFormulario() {
    const panel = $('#panel-form');
    if (!yo) {
      panel.innerHTML = `<h3>Registrar actividad</h3>
        <p style="color:var(--texto-2);line-height:1.5;margin:0">Tu cuenta todavía no está vinculada a un miembro de la legión, así que no podés cargar actividades.
        Pedile a un administrador que la vincule desde <strong>Usuarios y rangos</strong>.</p>`;
      return;
    }
    panel.innerHTML = `<header class="nom-cabecera"><span class="nom-icono">${iconoMenu('actividad')}</span>
        <div><h2>Registrar actividad</h2><p>Cargás como <strong>${esc(yo.grado)} ${esc(yo.nombre)}</strong></p></div></header>
      <form id="form-act">
        <div class="campo"><span>¿Qué actividad hiciste?</span>
          <div class="tipos-act" id="tipos-act" role="radiogroup" aria-label="Tipo de actividad">${tiposUsables.map(t =>
            `<button type="button" role="radio" aria-checked="false" data-tipo="${esc(t.id)}" style="--c:${COLOR_TIPO_ACT[t.id] || 'var(--acento)'}"><i></i>${esc(t.nombre)}</button>`).join('')}</div>
          <select name="tipo" hidden><option value=""></option>${tiposUsables.map(t => `<option value="${esc(t.id)}">${esc(t.nombre)}</option>`).join('')}</select></div>
        <div class="fila-campos">
          <label class="campo"><span>Fecha</span><input name="fecha" type="date" required max="${fechaISO(new Date())}" value="${fechaISO(new Date())}"></label>
          <label class="campo"><span>Hora</span><input name="hora" type="time" value="${pad(new Date().getHours())}:${pad(new Date().getMinutes())}"></label>
        </div>
        <div class="fila-campos" id="fila-try" hidden>
          <label class="campo" id="campo-esp"><span>Especialización <small class="tenue" id="ayuda-esp"></small></span>
            <select name="especializacion"><option value="">— Elegir —</option>${Object.entries(ESPECIALIZACIONES_TRY).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label>
        </div>
        <div class="campo" id="campo-staff" hidden><span>Staff <small class="tenue">(obligatorio, salvo que marques HCEU)</small></span>
          <div class="staff-fila"><input name="staff" class="entrada" maxlength="120" placeholder="Nombre del staff, ej: Flex" autocomplete="off" aria-label="Staff">
            <label class="interruptor chico staff-hceu"><input type="checkbox" name="hceu"> Con HCEU</label></div></div>
        <div id="campos-informe" hidden>
          <div class="fila-campos tres">
            <label class="campo"><span>Lugar</span><input name="lugar" maxlength="80" placeholder="Ej: Umbara" autocomplete="off"></label>
            <label class="campo"><span>Duración (minutos)</span><input name="duracion" type="number" min="1" max="720" step="1" placeholder="Ej: 70"></label>
            <label class="campo" id="campo-desemp"><span>Desempeño (0 a 10)</span><input name="desempeno" type="number" min="0" max="10" step="0.5" placeholder="Ej: 8.5"></label>
          </div>
          <label class="campo"><span>¿En qué consistió?</span><textarea name="consistio" maxlength="2000" rows="3" placeholder="Ej: Avanzada y abordaje con objetivos secundarios"></textarea></label>
          <label class="campo" id="campo-obs-ent"><span>Observaciones <small class="tenue">(opcional; si lo dejás vacío va N/A)</small></span><input name="observaciones" maxlength="1000" placeholder="N/A" autocomplete="off"></label>
        </div>
        <div class="campo" id="campo-acomp"><span><span id="titulo-acomp">¿Con quién la hiciste?</span> <small class="tenue" id="limite-acomp">(opcional)</small></span>
          <div class="selector-acomp" id="selector-acomp">
            <div class="chips-acomp" id="chips-acomp"></div>
            <input id="buscar-acomp" placeholder="Escribí un nombre, rango o Discord…" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="resultados-acomp">
          </div>
          <div class="resultados-acomp" id="resultados-acomp" role="listbox" hidden></div>
        </div>
        <div class="campo" id="campo-ayud" hidden><span>Ayudantes de la try <small class="tenue">(oficiales y suboficiales que ayudaron a organizarla · opcional)</small></span>
          <div class="selector-acomp" id="selector-ayud">
            <div class="chips-acomp" id="chips-ayud"></div>
            <input id="buscar-ayud" list="lista-ayud" placeholder="Escribí un nombre y elegilo de la lista…" autocomplete="off">
          </div>
          <datalist id="lista-ayud"></datalist>
        </div>
        <div class="try-res" id="campo-try" hidden><div class="try-cols" id="try-cols"></div><p class="try-nota" id="nota-try"></p></div>
        <div class="campo"><span id="titulo-link">Link del informe en Discord</span>
          <div class="links-informe" id="links-informe"></div>
          <p class="try-nota" id="nota-informe"></p>
          <textarea id="texto-informe" class="entrada mono" readonly hidden rows="9" aria-label="Informe"></textarea></div>
        <div class="vista-previa" id="vista-previa"></div>
        <div class="aviso-act" id="aviso-act"></div>
        <button class="btn primario btn-ancho" id="btn-enviar-act">Enviar actividad</button>
      </form>`;

    const f = $('#form-act');
    $('#tipos-act').onclick = ev => {
      const b = ev.target.closest('[data-tipo]'); if (!b || f.tipo.value === b.dataset.tipo) return;
      f.tipo.value = b.dataset.tipo;
      $$('[data-tipo]', f).forEach(x => { x.classList.toggle('activo', x === b); x.setAttribute('aria-checked', x === b); });
      f.tipo.onchange();
    };
    const seleccion = [];               // ids de los acompañantes, en el orden en que se eligieron
    const ayudantes = [];               // Try BU: oficiales y suboficiales que ayudaron
    const esTryBU = () => f.tipo.value === 'try_bu';
    const conResultado = () => TRYS_CON_RESULTADO.includes(f.tipo.value);
    /* Resultado de la try: quiénes ingresaron y quiénes no. Try 21st y especialización: cada persona es una try, con su informe y su link */
    const esTryEsp = () => f.tipo.value === 'try_esp';
    const individual = () => esTry();
    const CAMPO_TRY = {
      grado: `<select class="entrada" data-c="grado" aria-label="Rango"><option value="">Rango</option>${RANGOS_LEGION.map(g => `<option>${esc(g)}</option>`).join('')}</select>`,
      nombre: '<input class="entrada" data-c="nombre" maxlength="60" placeholder="Nombre" autocomplete="off" aria-label="Nombre">',
      discord: '<input class="entrada" data-c="discord" maxlength="60" placeholder="Discord (opcional)" autocomplete="off" aria-label="Discord">',
      discordObl: '<input class="entrada" data-c="discord" maxlength="60" placeholder="Discord" autocomplete="off" aria-label="Discord">',
      sdo: '<span class="try-fijo" title="En la Try 21st el rango es siempre Soldado">SDO</span>',
    };
    // Try 21st: el rango es siempre SDO y el Discord es obligatorio. Especialización: nombre y Discord opcional. BU: rango y nombre
    // Especialización: quien ingresó lleva Discord obligatorio. BU: quienes no ingresaron van sin rango
    const HTML_TRY = { t21: ['sdo', 'nombre', 'discordObl'], esp: ['nombre', 'discord'], bu: ['grado', 'nombre'] };
    const htmlTry = (modo, k) => modo === 'bu' && k === 'no_pasaron' ? ['nombre'] : modo === 'esp' && k === 'pasaron' ? ['nombre', 'discordObl'] : HTML_TRY[modo];
    let modoTry = '', resTry = {}, proximoUid = 1;
    const uidFila = {};                 // la persona que se está escribiendo ya tiene su identidad: al tocar + conserva su informe y su link
    const camposTry = k => modoTry === 'bu' ? (k === 'no_pasaron' ? ['nombre'] : ['grado', 'nombre']) : ['nombre', 'discord'];
    const filaTry = k => $(`[data-lista="${k}"] .try-fila`, f);
    const leerFila = k => { const o = { uid: uidFila[k] }; camposTry(k).forEach(c => { o[c] = $(`[data-c="${c}"]`, filaTry(k)).value.replace(/`/g, '').replace(/\s+/g, ' ').trim(); });
      if (modoTry === 't21') o.grado = 'SDO'; return o; };
    // Lo agregado más lo que quedó escrito sin tocar el +
    const listaTry = k => { if (!resTry[k]) return []; const o = leerFila(k); return camposTry(k).some(c => o[c]) ? [...resTry[k], o] : [...resTry[k]]; };
    const todosTry = () => [...listaTry('pasaron').map(x => ({ ...x, lista: 'pasaron' })), ...listaTry('no_pasaron').map(x => ({ ...x, lista: 'no_pasaron' }))];
    const limpio = x => ({ ...(x.grado ? { grado: x.grado } : {}), nombre: x.nombre, ...(x.discord ? { discord: x.discord } : {}) });
    function pintarTry() {
      const modo = f.tipo.value === 'try_21' ? 't21' : esTryEsp() ? 'esp' : esTryBU() ? 'bu' : '';
      $('#campo-try').hidden = !modo;
      if (modo === modoTry) return;
      modoTry = modo; resTry = {};
      $('#try-cols').innerHTML = !modo ? '' : [['pasaron', 'Ingresaron'], ['no_pasaron', 'No ingresaron']].map(([k, t]) => { resTry[k] = []; uidFila[k] = 'p' + proximoUid++;
        return `<div class="try-lista ${k}" data-lista="${k}"><div class="try-cab"><i></i>${t}</div><div class="try-chips" hidden></div>
          <div class="try-fila ${modo}${htmlTry(modo, k).length === 1 ? ' solo' : ''}">${htmlTry(modo, k).map(x => CAMPO_TRY[x]).join('')}<button type="button" class="btn chico" data-mas aria-label="Agregar" title="Agregar">+</button></div></div>`; }).join('');
    }
    function pintarChipsTry(k) {
      const c = $(`[data-lista="${k}"] .try-chips`, f);
      c.hidden = !resTry[k].length;
      c.innerHTML = resTry[k].map((x, i) => `<span class="chip-acomp">${x.grado ? `<strong>${esc(x.grado)}</strong> ` : ''}${esc(x.nombre)}${x.discord ? ` <small>${esc(x.discord)}</small>` : ''}<button type="button" data-quitar-try="${i}" aria-label="Quitar a ${esc(x.nombre)}">×</button></span>`).join('');
    }
    function agregarTry(k) {
      const o = leerFila(k), error = errorPersona({ ...o, lista: k }) || (repetido(todosTry()) ? `${o.nombre} ya está en la lista.` : '');
      if (error) return aviso(error, 'error');
      resTry[k].push(o); uidFila[k] = 'p' + proximoUid++;
      $$('[data-c]', filaTry(k)).forEach(x => { x.value = ''; });
      pintarChipsTry(k); $('[data-c]', filaTry(k)).focus(); pintarInforme();
    }
    $('#campo-try').onclick = ev => {
      const k = ev.target.closest('[data-lista]')?.dataset.lista, q = ev.target.closest('[data-quitar-try]');
      if (ev.target.closest('[data-mas]')) agregarTry(k);
      else if (q) { resTry[k].splice(+q.dataset.quitarTry, 1); pintarChipsTry(k); pintarInforme(); }
    };
    $('#campo-try').onkeydown = ev => {
      const c = ev.target.closest('[data-c]'); if (ev.key !== 'Enter' || !c) return;
      ev.preventDefault(); agregarTry(c.closest('[data-lista]').dataset.lista);
    };
    function errorPersona(o) {
      if (!planoNombre(o.nombre)) return 'Falta un nombre en el resultado de la try.';
      if (modoTry === 'bu' && o.lista === 'pasaron' && !o.grado) return `Falta el rango de ${o.nombre} en el resultado de la try.`;
      return (modoTry === 't21' || (modoTry === 'esp' && o.lista === 'pasaron')) && !o.discord ? `Falta el Discord de ${o.nombre}.` : '';
    }
    const repetido = todos => todos.find((x, i) => planoNombre(x.nombre) && todos.findIndex(y => planoNombre(y.nombre) === planoNombre(x.nombre)) !== i);
    // Qué está mal en el resultado ('' si está bien). En la Try BU puede no haber nadie en ninguna de las dos listas
    function errorTry() {
      const todos = todosTry();
      if (!todos.length) return individual() ? `Poné quién ingresó o quién no (${modoTry === 't21' ? 'nombre y Discord' : 'nombre'}).` : '';
      const mal = todos.map(errorPersona).find(Boolean), rep = repetido(todos);
      return mal || (rep ? `${rep.nombre} está repetido en el resultado de la try.` : '');
    }

    /* Informes de las trys: la web los arma y los copia; recién ahí se habilita el link de cada uno */
    const CANAL_INFORMES = 'https://discord.com/channels/656914030073610282/657356592894705695';
    const estadoInf = new Map();        // uid → { informe: el último que se copió, link }
    const inf = uid => { if (!estadoInf.has(uid)) estadoInf.set(uid, { informe: '', link: '', obs: '' }); return estadoInf.get(uid); };
    const itemsInforme = () => { const p = individual() ? todosTry() : []; return p.length ? p : [{ uid: 'u' }]; };
    // Todo menos el minirol lleva informe generado por la web
    const conInforme = () => !!f.tipo.value && f.tipo.value !== 'minirol';
    const esEntren = () => ['ent_21', 'ent_bu', 'ent_esp'].includes(f.tipo.value);
    const limpiaTxt = v => String(v || '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
    const faltaStaff = () => !limpiaTxt(f.staff.value) && !f.hceu.checked ? 'Poné el staff (o marcá HCEU).' : '';
    const desemp = () => { const v = f.desempeno.value.trim(); return v === '' || isNaN(+v) || +v < 0 || +v > 10 ? null : +v; };
    function faltaDatos() {
      if (conResultado() || f.tipo.value === 'minirol') return '';
      const dur = +f.duracion.value;
      return !limpiaTxt(f.lugar.value) ? 'Poné el lugar.' : !(Number.isInteger(dur) && dur >= 1 && dur <= 720) ? 'Poné cuánto duró (en minutos).'
        : !limpiaTxt(f.consistio.value) ? 'Poné en qué consistió.' : esEntren() && desemp() === null ? 'Poné el desempeño (de 0 a 10).' : '';
    }
    const faltaInforme = () => esTryEsp() && !f.especializacion.value ? 'Elegí la especialización.' : !f.fecha.value ? 'Poné la fecha.'
      : faltaStaff() || (conResultado() ? errorTry() : faltaDatos());
    // "HCEU y Flex on duty"
    function textoStaff(duty = 'on duty') {
      const n = limpiaTxt(f.staff.value), h = f.hceu.checked;
      return h && n ? `HCEU y ${n} ${duty}` : n ? `${n} ${duty}` : 'HCEU';
    }
    // Mención de Discord: con el ID numérico arroba de verdad; si no, el usuario o el nombre
    const mencion = id => { const x = porId.get(id), d = String(x.discord_id || '').trim().replace(/^@+/, '');
      return /^\d{15,21}$/.test(d) ? `<@${d}>` : d ? '@' + d : `${x.grado} ${x.nombre}`; };
    const textoDuracion = min => { const h = Math.floor(min / 60), m = min % 60, hs = h ? `${h} hora${h > 1 ? 's' : ''}` : '', ms = m ? `${m} minuto${m > 1 ? 's' : ''}` : '';
      return [hs, ms].filter(Boolean).join(' y '); };
    const conPunto = t => /[.!?…]$/.test(t) ? t : t + '.';
    function textoInforme(p) {
      const [a, m, d] = f.fecha.value.split('-'), dia = `\`${d}/${m}/${a.slice(2)}\``, linea = '―――――――';
      const staff = textoStaff();
      if (!conResultado()) {
        const fecha = `${d}/${m}/${a}`, quienes = [yo.id, ...elegidos()].map(mencion).join(' '), dur = textoDuracion(+f.duracion.value);
        if (f.tipo.value === 'rol_pj') {
          const raya = '---------------------------------', emo = '<:21st_unity:1038993433068576861>';
          return [`**${emo}  [Rol de PJ 21st] ${emo} **`, raya, `**Fecha**: ${fecha}`, `**Lugar**: ${limpiaTxt(f.lugar.value)}`, raya,
            `**Realizador**: ${quienes}`, `**Staff**: ${textoStaff('on Duty')}`, raya,
            `**Consistió**: ${limpiaTxt(f.consistio.value)}`, `**Duración**:  ${dur}.`].join('\n');
        }
        return ['**「Legiones: 21st」**', linea, `> **Fecha:** ${fecha}.`, linea, `> **Entrenadores:** ${quienes}`, `> **Staff:** ${staff}`, linea,
          `> **Duración:** ${dur}`, `> **Lugar:**  ${limpiaTxt(f.lugar.value)}`, `> **Consistió:** ${limpiaTxt(f.consistio.value)}`,
          `> **Desempeño:** ${desemp()}/10.`, `> **Observaciones:** ${conPunto(limpiaTxt(f.observaciones.value) || 'N/A')}`].join('\n');
      }
      if (esTryBU()) {
        const gente = (k, t) => { const l = listaTry(k); return l.length ? ['', `> **${t}**`, ...l.map(x => `> > ${[x.grado, x.nombre].filter(Boolean).join(' ')}`)] : []; };
        return ['**__「Legión: 21st - Tryout de Blackout Unit (BU)」__**', `- **Dia y Fecha:** ${dia}`,
          `- **Realizadores:** ${[yo.id, ...elegidos()].map(mencion).join(' ')}`,
          `- **Ayudantes:** ${ayudantes.length ? ayudantes.map(id => porId.get(id).nombre).join(', ') : 'Ninguno'}`,
          `- **Staff:** ${staff}`, ...gente('pasaron', 'Ingresaron'), ...gente('no_pasaron', 'No ingresaron')].join('\n');
      }
      const quien = `> ${p.grado ? p.grado + ' ' : ''}${p.nombre}${p.discord ? `  \`(DS: ${p.discord} )\`` : ''}`, entro = p.lista === 'pasaron';
      const quienes = [entro ? '- **Ingresaron**:' : '- **No Ingresaron**:', quien];
      return [esTryEsp() ? `**「Legión: 21st」(${SIGLA_ESP[f.especializacion.value]}) **  ` : '**「Legión: 21st」**', linea, `**__Dia y Fecha:__ ** ${dia}`, linea,
        `**( Staff ):** ${staff}`, linea, ...quienes, linea, `_**Observación o Aclaración:**_ ${inf(p.uid).obs.replace(/\s+/g, ' ').trim() || 'Ninguna'}`].join('\n');
    }
    const informeAlDia = p => { const t = inf(p.uid).informe; return !!t && !faltaInforme() && t === textoInforme(p); };
    let firmaLinks = '', vecesPintadas = 1;
    function pintarInforme() {
      const t = conInforme(), falta = t ? faltaInforme() : '', items = itemsInforme(), c = $('#links-informe');
      const firma = `${t}|${items.map(x => x.uid)}`;
      if (firma !== firmaLinks) {
        firmaLinks = firma;
        c.innerHTML = items.map(x => `<div class="link-informe" data-uid="${x.uid}"><span class="link-quien" hidden></span>
          ${individual() ? `<input data-obs maxlength="500" class="entrada" placeholder="Observación o aclaración (opcional)" aria-label="Observación o aclaración" value="${esc(inf(x.uid).obs)}">` : ''}
          <input type="url" data-link required class="mono" aria-label="Link del informe en Discord" value="${esc(inf(x.uid).link)}">
          <button type="button" class="btn" data-generar ${t ? '' : 'hidden'}></button>
          <a class="btn primario" data-canal href="${CANAL_INFORMES}" target="_blank" rel="noopener" hidden>Ir al canal de Discord</a></div>`).join('');
      }
      const listos = items.map(x => t && informeAlDia(x));
      items.forEach((x, i) => {
        const r = $(`[data-uid="${x.uid}"]`, c), b = $('[data-generar]', r), l = $('[data-link]', r), q = $('.link-quien', r);
        $('[data-canal]', r).hidden = !listos[i];
        q.hidden = items.length < 2; q.textContent = items.length < 2 ? '' : `${x.grado || ''} ${x.nombre}`.trim();
        b.disabled = !!falta; b.textContent = listos[i] ? 'Copiar de nuevo' : 'Generar informe'; b.classList.toggle('primario', !falta && !listos[i]);
        l.readOnly = t && !listos[i]; l.classList.toggle('bloqueado', l.readOnly);
        l.placeholder = l.readOnly ? 'Primero generá el informe' : 'https://discord.com/channels/…';
      });
      $('#titulo-link').textContent = items.length > 1 ? `Links de los informes en Discord (${items.length} trys, un informe por persona)` : 'Link del informe en Discord';
      $('#nota-informe').textContent = !t ? '' : falta ? `Para generarlo: ${falta}`
        : items.some((x, i) => inf(x.uid).informe && !listos[i]) ? 'Cambiaste datos: generalo de nuevo y actualizá el mensaje de Discord.'
        : listos.some(Boolean) ? 'Pegá cada informe en Discord, copiá el enlace del mensaje y ponelo acá.' : '';
      if (!listos.some(Boolean)) $('#texto-informe').hidden = true;
      const veces = individual() ? items.length : 1;
      if (veces !== vecesPintadas) { vecesPintadas = veces; actualizar(); }
    }
    $('#links-informe').onclick = async ev => {
      const b = ev.target.closest('[data-generar]'); if (!b) return;
      const x = itemsInforme().find(y => y.uid === b.closest('[data-uid]').dataset.uid), txt = inf(x.uid).informe = textoInforme(x), ta = $('#texto-informe');
      try { await navigator.clipboard.writeText(txt); aviso(`Informe${x.nombre ? ` de ${x.nombre}` : ''} copiado. Tocá "Ir al canal de Discord" y pegalo con Ctrl+V.`); ta.hidden = true; pintarInforme(); }
      catch { pintarInforme(); ta.value = txt; ta.hidden = false; ta.select(); $('#nota-informe').textContent = 'No se pudo copiar solo: copialo de acá, pegalo en Discord y poné arriba el enlace del mensaje.'; }
    };
    $('#links-informe').oninput = ev => {
      const l = ev.target.closest('[data-link]'), o = ev.target.closest('[data-obs]');
      if (l) inf(l.closest('[data-uid]').dataset.uid).link = l.value.trim();
      if (o) { inf(o.closest('[data-uid]').dataset.uid).obs = o.value; pintarInforme(); }
    };
    f.addEventListener('input', () => pintarInforme());
    f.addEventListener('change', () => pintarInforme());
    const etiquetaAyud = m => `${m.grado} ${m.nombre}`;
    const candidatosAyud = () => candidatos.filter(m => CATS_FORMULARIO.includes(m.categoria) && !seleccion.includes(m.id) && !ayudantes.includes(m.id));
    function pintarAyudantes() {
      $('#chips-ayud').innerHTML = ayudantes.map(id => { const m = porId.get(id);
        return `<span class="chip-acomp"><strong>${esc(m.grado)}</strong> ${esc(m.nombre)}<button type="button" data-quitar-ayud="${id}" aria-label="Quitar a ${esc(m.nombre)}">×</button></span>`; }).join('');
      $('#lista-ayud').innerHTML = candidatosAyud().map(m => `<option value="${esc(etiquetaAyud(m))}">`).join('');
    }
    // Al elegir de la lista entra solo; con Enter también acepta el nombre sin el rango
    const agregarAyudante = conEnter => {
      const txt = $('#buscar-ayud').value.trim().toLowerCase(); if (!txt) return;
      const m = candidatosAyud().find(x => etiquetaAyud(x).toLowerCase() === txt) || (conEnter ? candidatosAyud().find(x => x.nombre.toLowerCase() === txt) : null);
      if (!m) return;
      ayudantes.push(m.id); $('#buscar-ayud').value = ''; pintarAyudantes(); actualizar();
    };
    $('#buscar-ayud').oninput = () => agregarAyudante(false);
    $('#buscar-ayud').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); agregarAyudante(true); } };
    $('#selector-ayud').onclick = ev => {
      const q = ev.target.closest('[data-quitar-ayud]');
      if (q) { ayudantes.splice(ayudantes.indexOf(+q.dataset.quitarAyud), 1); pintarAyudantes(); actualizar(); }
    };
    let marcado = 0;                    // resultado resaltado con el teclado
    const elegidos = () => [...seleccion];
    // Máximo de participantes contando a quien carga: 2, o 3 en Capacitación élite (donde todos tienen que ser élites)
    const esCapElite = () => f.tipo.value === 'ent_esp';
    const esTry = () => TIPOS_SIN_ACOMP.includes(f.tipo.value);
    const maxAcomp = () => esTry() ? 0 : (esCapElite() ? 3 : 2) - 1;
    // Especialización de la try: por defecto la élite propia (ARC cuenta como Reconocimiento); los comandantes eligen cualquiera
    const miEsp = ESP_DE_ELITE[yo.elite] || '';
    const eligeLibre = yo.categoria === 'comandantes' || !miEsp;
    const elegible = m => !esCapElite() || !!ELITES[m.elite];
    const buscar = $('#buscar-acomp'), resultados = $('#resultados-acomp');
    const textoBusqueda = m => `${m.grado} ${m.nombre} ${m.discord_id || ''} ${m.nombre_iconico || ''} ${m.elite || ''}`.toLowerCase();

    function pintarChips() {
      $('#chips-acomp').innerHTML = seleccion.map(id => {
        const m = porId.get(id);
        return `<span class="chip-acomp"><strong>${esc(m.grado)}</strong> ${esc(m.nombre)}<button type="button" data-quitar="${id}" aria-label="Quitar a ${esc(m.nombre)}">×</button></span>`;
      }).join('');
    }
    function coincidencias() {
      const q = buscar.value.trim().toLowerCase();
      return candidatos.filter(m => !seleccion.includes(m.id) && elegible(m) && (!q || q.split(/\s+/).every(p => textoBusqueda(m).includes(p))));
    }
    function pintarResultados() {
      const lista = coincidencias();
      marcado = Math.min(marcado, Math.max(lista.length - 1, 0));
      resultados.hidden = false; buscar.setAttribute('aria-expanded', 'true');
      if (seleccion.length >= maxAcomp()) {
        resultados.innerHTML = `<div class="res-vacio">Ya marcaste el máximo para esta actividad (${maxAcomp() + 1} participantes contándote a vos).</div>`;
        return;
      }
      resultados.innerHTML = lista.length ? lista.map((m, i) => `
        <div class="res-acomp ${i === marcado ? 'marcado' : ''}" role="option" data-elegir="${m.id}">
          <span class="res-rango">${esc(m.grado)}</span><span class="res-nombre">${esc(m.nombre)}</span>
          ${ELITES[m.elite] ? `<span class="etiqueta admin">${esc(m.elite)}</span>` : ''}
          <span class="res-cat">${esc(tituloCat(m.categoria))}</span>
        </div>`).join('') : '<div class="res-vacio">Nadie coincide con la búsqueda.</div>';
      $('.res-acomp.marcado', resultados)?.scrollIntoView({ block: 'nearest' });
    }
    function cerrarResultados() { resultados.hidden = true; buscar.setAttribute('aria-expanded', 'false'); }
    function elegir(id) {
      if (seleccion.length >= maxAcomp()) return;
      if (!seleccion.includes(id)) seleccion.push(id);
      buscar.value = ''; marcado = 0;
      pintarChips(); pintarResultados(); actualizar(); buscar.focus();
    }
    buscar.onfocus = pintarResultados;
    buscar.oninput = () => { marcado = 0; pintarResultados(); };
    buscar.onkeydown = ev => {
      const lista = coincidencias();
      if (ev.key === 'ArrowDown') { ev.preventDefault(); marcado = Math.min(marcado + 1, lista.length - 1); pintarResultados(); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcado = Math.max(marcado - 1, 0); pintarResultados(); }
      else if (ev.key === 'Enter') { ev.preventDefault(); if (!resultados.hidden && lista[marcado]) elegir(lista[marcado].id); }
      else if (ev.key === 'Escape') cerrarResultados();
      else if (ev.key === 'Backspace' && !buscar.value && seleccion.length) { seleccion.pop(); pintarChips(); pintarResultados(); actualizar(); }
    };
    resultados.onmousedown = ev => {     // mousedown para que no se cierre antes por el blur
      const r = ev.target.closest('[data-elegir]'); if (!r) return;
      ev.preventDefault(); elegir(+r.dataset.elegir);
    };
    $('#selector-acomp').onclick = ev => {
      const q = ev.target.closest('[data-quitar]');
      if (q) { seleccion.splice(seleccion.indexOf(+q.dataset.quitar), 1); pintarChips(); actualizar(); }
      buscar.focus();
    };
    buscar.onblur = () => setTimeout(cerrarResultados, 120);

    const actualizar = () => {
      const ids = elegidos();
      const max = maxAcomp();
      const tTry = esTry();
      $('#campo-acomp').hidden = tTry;
      $('#titulo-acomp').textContent = esTryBU() ? '¿Con quién la organizaste? (co-organizador)'
        : f.tipo.value === 'ent_bu' ? '¿Con quién lo diste? (co-entrenador)' : '¿Con quién la hiciste?';
      $('#campo-ayud').hidden = !esTryBU();
      pintarTry();
      if (esTryBU()) { const [a, m] = (f.fecha.value || hoyISO).split('-').map(Number); $('#nota-try').textContent = `Al enviar, quienes ingresaron se agregan a la planilla de Actividad BU de ${MESES[m - 1]} ${a}.`; }
      else $('#nota-try').textContent = '';
      for (let i = ayudantes.length - 1; i >= 0; i--) if (seleccion.includes(ayudantes[i])) ayudantes.splice(i, 1);
      pintarAyudantes();
      $('#limite-acomp').textContent = esCapElite()
        ? `(opcional · hasta ${max} élites más)` : `(opcional · hasta ${max} persona${max === 1 ? '' : 's'} más)`;
      const tEsp = f.tipo.value === 'try_esp';
      $('#fila-try').hidden = !tEsp;
      $('#campo-staff').hidden = !f.tipo.value;
      const conDatos = !!f.tipo.value && !conResultado() && f.tipo.value !== 'minirol';
      $('#campos-informe').hidden = !conDatos;
      [f.lugar, f.duracion, f.consistio].forEach(x => { x.required = conDatos; });
      $('#campo-desemp').hidden = $('#campo-obs-ent').hidden = !esEntren();
      f.desempeno.required = conDatos && esEntren();
      $('#campo-esp').hidden = !tEsp;
      f.especializacion.required = tEsp;
      f.especializacion.disabled = tEsp && !eligeLibre;
      if (tEsp && !f.especializacion.value && miEsp) f.especializacion.value = miEsp;
      $('#ayuda-esp').textContent = !tEsp ? '' : yo.categoria === 'comandantes' ? ''
        : miEsp ? '(solo la de tu élite)' : '';
      pintarInforme();
      const yoNoElite = esCapElite() && !ELITES[yo.elite];
      $('#btn-enviar-act').disabled = yoNoElite;
      $('#aviso-act').innerHTML = yoNoElite ? 'Para registrar una Capacitación élite tenés que tener una élite asignada en el sistema.' : '';
      const t = tipoDe(f.tipo.value);
      if (!t) { $('#vista-previa').innerHTML = ''; return; }
      const [anio, mes] = (f.fecha.value || hoyISO).split('-').map(Number);
      const ayud = esTryBU() ? ayudantes : [];
      const lineas = [yo.id, ...ids, ...ayud].map(id => {
        const m = porId.get(id), esAyud = ayud.includes(id);
        const suma = t.efectos.filter(e => (esAyud ? e.rol === 'ayudante'
            : e.rol === 'todos' || (e.rol === 'autor' && id === yo.id) || (e.rol === 'acompanante' && id !== yo.id)) && registroAplica(e.registro, m))
          .map(e => `${nombreColumna(e.registro, e.columna)} <span class="tenue">(${esc(CATEGORIAS[e.registro]?.titulo || e.registro)})</span>`);
        return `<li><strong>${esc(m.grado)} ${esc(m.nombre)}</strong>: ${suma.length ? `+${vecesPintadas} en ` + suma.join(', ') : '<span class="tenue">no suma en ninguna tabla</span>'}</li>`;
      });
      $('#vista-previa').innerHTML = `<div class="dato-etiqueta" style="margin-bottom:4px">Se va a sumar en ${MESES[mes - 1]} ${anio}:</div><ul>${lineas.join('')}</ul>`;
    };
    f.tipo.onchange = () => {
      // Al cambiar de tipo se quitan los que ya no corresponden (no élites o por encima del máximo)
      const antes = seleccion.length;
      const quedan = seleccion.filter(id => elegible(porId.get(id))).slice(0, maxAcomp());
      seleccion.splice(0, seleccion.length, ...quedan);
      if (seleccion.length < antes) aviso(esTry() ? 'En las trys no se marca a nadie más: se quitaron los acompañantes.'
        : esCapElite() ? 'Se quitaron los acompañantes que no son élites o que superan el máximo.' : 'Se quitaron acompañantes que superan el máximo para este tipo.');
      pintarChips(); actualizar();
    };
    f.fecha.onchange = actualizar;
    actualizar();
    f.onsubmit = async ev => {
      ev.preventDefault();
      if (!f.tipo.value) return aviso('Elegí qué actividad hiciste.', 'error');
      const error = conInforme() ? faltaInforme() : faltaStaff();
      if (error) return aviso(error, 'error');
      const items = itemsInforme(), links = items.map(x => inf(x.uid).link);
      const sinInforme = conInforme() && items.find(x => !informeAlDia(x));
      if (sinInforme) return aviso(`Primero generá el informe${items.length > 1 ? ` de ${sinInforme.nombre}` : ''} y pegalo en Discord.`, 'error');
      if (links.some(l => !/^https:\/\/([a-z]+\.)?(discord\.com|discordapp\.com)\//i.test(l))) return aviso('El link tiene que ser un enlace de Discord (https://discord.com/…).', 'error');
      if (new Set(links).size < links.length) return aviso('Cada try lleva su propio link: hay uno repetido.', 'error');
      const btn = $('#btn-enviar-act'); btn.disabled = true;
      try {
        if (f.tipo.value === 'try_esp' && !f.especializacion.value) { aviso('Elegí de qué especialización fue la try.', 'error'); return; }
        const staff = limpiaTxt(f.staff.value), hceu = f.hceu.checked, comun = { tipo: f.tipo.value, fecha: f.fecha.value, hora: f.hora.value, notas: '' };
        if (individual()) {
          const nuevas = await api.registrarTrys({ ...comun, especializacion: esTryEsp() ? f.especializacion.value : null,
            items: items.map((x, i) => ({ link: links[i], notas: inf(x.uid).obs.trim(), resultados: { staff, hceu, pasaron: [], no_pasaron: [], [x.lista]: [limpio(x)] } })) });
          mias.unshift(...nuevas);
          aviso(nuevas.length === 1 ? `Actividad registrada: ${tipoDe(nuevas[0].tipo)?.nombre}.` : `Se registraron ${nuevas.length} actividades: ${tipoDe(nuevas[0].tipo)?.nombre}.`);
          pintarFormulario(); pintarMias(); return;
        }
        const nueva = await api.registrarActividad({ ...comun, link: links[0], acompanantes: elegidos(), especializacion: null,
          ayudantes: esTryBU() ? [...ayudantes] : [],
          resultados: esTryBU() ? { staff, hceu, pasaron: listaTry('pasaron').map(limpio), no_pasaron: listaTry('no_pasaron').map(limpio) }
            : f.tipo.value === 'minirol' ? { staff, hceu }
            : { staff, hceu, lugar: limpiaTxt(f.lugar.value), duracion: +f.duracion.value, consistio: f.consistio.value.trim(),
                ...(esEntren() ? { desempeno: desemp(), observaciones: limpiaTxt(f.observaciones.value) } : {}) } });
        mias.unshift(nueva);
        const aBU = nueva.tipo === 'try_bu' ? (nueva.resultados?.pasaron || []).filter(x => x.nuevo).length : 0;
        aviso(`Actividad registrada: ${tipoDe(nueva.tipo)?.nombre}. Se sumó a ${nueva.participantes.length} participante${nueva.participantes.length === 1 ? '' : 's'}.${aBU ? ` ${plural(aBU, 'persona agregada', 'personas agregadas')} a Actividad BU.` : ''}`);
        pintarFormulario(); pintarMias();
      } catch (e) { fallo(e); }
      finally { const b = $('#btn-enviar-act'); if (b) b.disabled = false; }
    };
  }

  /* ---------- mis últimas actividades: quien la cargó la puede anular durante los primeros minutos; los comandantes, siempre */
  const minutosAnular = a => a.anulada || a.autor_perfil !== estado.perfil.id ? 0 : Math.max(0, MINUTOS_ANULAR - (Date.now() - new Date(a.creado_en)) / 60000);
  const anulaSiempre = esAdmin() || yo?.categoria === 'comandantes';
  function pintarMias() {
    if (!$('#mis-act', cont)) return;
    const lista = mias.filter(a => !a.anulada).sort((a, b) => b.creado_en.localeCompare(a.creado_en)).slice(0, 4);
    $('#mis-act', cont).innerHTML = lista.length ? lista.map(a => {
      const min = minutosAnular(a), con = a.participantes.filter(id => id !== yo.id);
      const cuando = new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      return `<div class="mia" style="--c:${COLOR_TIPO_ACT[a.tipo] || 'var(--acento)'}">
        <div class="mia-cab"><strong>${esc(tipoDe(a.tipo)?.nombre || a.tipo)}${a.especializacion ? ` · ${esc(ESPECIALIZACIONES_TRY[a.especializacion] || a.especializacion)}` : ''}</strong>
          <span class="tenue">${cuando}${a.hora ? ` · ${esc(a.hora)}` : ''}</span></div>
        ${con.length ? `<div class="mia-con">Con ${con.map(id => esc(etiquetaMiembro(id))).join(', ')}</div>` : ''}
        ${a.resultados?.pasaron?.length ? `<div class="mia-con">Ingresaron: ${esc(textoResultado(a.resultados.pasaron))}</div>` : ''}
        ${a.resultados?.no_pasaron?.length ? `<div class="mia-con">No ingresaron: ${esc(textoResultado(a.resultados.no_pasaron))}</div>` : ''}
        <div class="mia-pie"><a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Informe ↗</a>
          ${min ? `<span class="mia-tiempo">Podés anularla ${min < 1 ? 'menos de 1 min más' : `${Math.ceil(min)} min más`}</span>` : a.autor_perfil !== estado.perfil.id ? `<span class="tenue">La cargó ${esc(etiquetaMiembro(a.autor_miembro))}</span>` : ''}
          ${min || anulaSiempre ? `<button class="btn chico peligro" data-anular="${a.id}">Anular</button>` : ''}</div>
      </div>`;
    }).join('') : '<div class="vacio-chico">Todavía no tenés actividades cargadas.</div>';
  }

  $('.formu-pagina', cont).onclick = async ev => {
    const b = ev.target.closest('[data-anular]'); if (!b) return;
    const a = mias.find(x => x.id == b.dataset.anular);
    if (!await confirmar('Anular actividad', `Se va a anular "${tipoDe(a.tipo)?.nombre}" del ${new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR')} y se descuenta de las tablas de ${a.participantes.length} participante${a.participantes.length === 1 ? '' : 's'}.`, 'Anular')) return;
    try {
      Object.assign(a, await api.anularActividad(a.id));
      pintarMias(); aviso('Actividad anulada y descontada.');
    } catch (e) { fallo(e); pintarMias(); }
  };
  alSalir(cont, api.suscribir('actividades', async () => {
    try {
      mias = miId ? await api.listarActividadesMiembro(miId) : [];
      if (cont.isConnected) pintarMias();
    } catch {}
  }));
  const reloj = setInterval(() => { if (mias.some(a => minutosAnular(a)) || $('.mia-tiempo', cont)) pintarMias(); }, 20000);
  alSalir(cont, () => clearInterval(reloj));
  pintarFormulario();
  pintarMias();
}

/* ============================================================ PERFIL DE UN MIEMBRO */
const MINUTOS_ANULAR = 10;
// Lo único que cuenta como actividad en el total de Revisión de actividad (las trys de 21st y de especialización no)
const TIPOS_QUE_COMPUTAN = ['try_bu', 'ent_bu', 'ent_21', 'ent_esp', 'rol_pj', 'minirol'];   // igual que en la función anular_actividad de la base
// Totales del resumen mensual: cada uno suma estas columnas en estos registros
const TOTALES_PERFIL = [
  { titulo: 'Actividad total', destacado: true, color: 'var(--acento)', ayuda: 'Act. total de Oficiales y Comandantes / Suboficiales', calc: { oficiales: 'act_total', suboficiales: 'act_total' } },
  { titulo: 'Entrenamientos', color: '#c026d3', cols: { oficiales: ['ents_21', 'ents_esp', 'ents_bu'], suboficiales: ['ents_21', 'ents_esp', 'ents_bu'], cabos: ['ents'], soldados: ['ents'] } },
  { titulo: 'Roles de PJ', color: '#e879f9', cols: { oficiales: ['roles_pj'], suboficiales: ['roles_pj'], cabos: ['roles_pj'], soldados: ['roles_pj'] } },
  { titulo: 'Miniroles', color: '#facc15', cols: { oficiales: ['minirol'], suboficiales: ['minirol'] } },
  { titulo: 'Trys', color: '#94a3b8', cols: { oficiales: ['try_bu', 'try_esp', 'try_21'], suboficiales: ['try_esp', 'try_21'] } },
  { titulo: 'Capacitaciones', color: '#38bdf8', cols: { elites: ['n_cap'], bu: ['cap_ent', 'cap_part'], cabos: ['caps'], soldados: ['caps'] } },
  { titulo: 'Actividad BU', color: '#7c3aed', calc: { bu: 'total' } },
];
// "2 años y 3 meses" desde el ingreso
function antiguedad(desde) {
  const h = new Date();
  let meses = (h.getFullYear() - desde.getFullYear()) * 12 + h.getMonth() - desde.getMonth() - (h.getDate() < desde.getDate() ? 1 : 0);
  if (meses < 1) return 'menos de un mes';
  const a = Math.floor(meses / 12); meses %= 12;
  return [a ? plural(a, 'año', 'años') : '', meses ? plural(meses, 'mes', 'meses') : ''].filter(Boolean).join(' y ');
}

/* Configuración de la propia cuenta: modelo del escalafón, datos de la cuenta y seguridad */
function abrirConfigPerfil(m) {
  const p = estado.perfil, mail = p.email || '';
  const fila = (t, v) => `<div class="config-fila"><span>${t}</span><strong>${v}</strong></div>`;
  abrirModal('Configuración', `
    <div class="config-pestanas" role="tablist">
      <button type="button" role="tab" class="activa" data-pest="modelo">Modelo</button>
      <button type="button" role="tab" data-pest="cuenta">Cuenta</button>
      <button type="button" role="tab" data-pest="seguridad">Seguridad</button>
    </div>
    <section class="config-panel" data-panel="modelo">
      <p class="config-ayuda">Elegí el retrato que se ve en el Escalafón militar, en tu perfil y en el menú.</p>
      <div class="modelo-opciones" id="modelo-opciones" data-listo="1"></div>
    </section>
    <section class="config-panel" data-panel="cuenta" hidden>
      ${fila('Mail', `${esc(mail)} <span class="etiqueta ok">Verificado</span>`)}
      ${fila('Usuario', esc(p.nombre || ''))}
      ${fila('Rango en la web', esc(nombreRango(p.rango)))}
      ${fila('Miembro vinculado', `${esc(m.grado)} ${esc(m.nombre)}`)}
      ${p.creado_en ? fila('Cuenta creada', new Date(p.creado_en).toLocaleDateString('es-AR')) : ''}
      <p class="config-ayuda">Para cambiar el mail o el miembro vinculado, pedíselo a un administrador.</p>
    </section>
    <section class="config-panel" data-panel="seguridad" hidden>
      <div class="config-bloque">
        <h4>Cambiar contraseña</h4>
        <p class="config-ayuda">Para confirmar que sos vos, te mandamos un código a <strong>${esc(mail)}</strong>.</p>
        <button type="button" class="btn primario" id="btn-enviar-codigo">Enviar código al mail</button>
        <form id="form-pass" hidden>
          <label class="campo"><span>Código que te llegó al mail</span><input name="codigo" class="mono" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required></label>
          <label class="campo"><span>Contraseña nueva <small class="tenue">(mínimo 8 caracteres)</small></span><input name="pass" type="password" minlength="8" autocomplete="new-password" required></label>
          <label class="campo"><span>Repetí la contraseña nueva</span><input name="pass2" type="password" minlength="8" autocomplete="new-password" required></label>
          <div class="modal-pie"><button type="button" class="btn izq" id="btn-reenviar">Reenviar código</button><button class="btn primario">Guardar contraseña</button></div>
        </form>
      </div>
      <div class="config-bloque">
        <h4>Sesiones abiertas</h4>
        <p class="config-ayuda">Cierra tu sesión en todas las computadoras y celulares donde entraste, incluida esta. Útil si entraste desde una PC que no es tuya.</p>
        <button type="button" class="btn peligro" id="btn-salir-todos">Cerrar sesión en todos lados</button>
      </div>
    </section>`, c => {
    c.closest('.modal').classList.add('modal-config');
    pintarOpcionesModelo(m);
    c.querySelector('.config-pestanas').onclick = ev => {
      const b = ev.target.closest('[data-pest]'); if (!b) return;
      $$('[data-pest]', c).forEach(x => x.classList.toggle('activa', x === b));
      $$('[data-panel]', c).forEach(x => { x.hidden = x.dataset.panel !== b.dataset.pest; });
    };
    const f = $('#form-pass', c);
    async function enviar(b) {
      b.disabled = true;
      try { await api.enviarCodigoSeguridad(); f.hidden = false; $('#btn-enviar-codigo', c).hidden = true; f.codigo.focus(); aviso(`Te mandamos un código a ${mail}. Revisá también spam.`); }
      catch (e) { fallo(e); }
      finally { b.disabled = false; }
    }
    $('#btn-enviar-codigo', c).onclick = ev => enviar(ev.currentTarget);
    $('#btn-reenviar', c).onclick = ev => enviar(ev.currentTarget);
    f.onsubmit = async ev => {
      ev.preventDefault();
      if (f.pass.value !== f.pass2.value) return aviso('Las dos contraseñas no coinciden.', 'error');
      const b = $('button.primario', f); b.disabled = true;
      try { await api.cambiarContrasena(f.pass.value, f.codigo.value.trim()); cerrarModal(); aviso('Contraseña cambiada.'); }
      catch (e) { fallo(e); }
      finally { b.disabled = false; }
    };
    $('#btn-salir-todos', c).onclick = async () => {
      if (!await confirmar('Cerrar sesión en todos lados', 'Se va a cerrar tu sesión en todos los dispositivos, incluido este. Después tenés que volver a entrar con tu mail y contraseña.', 'Cerrar sesión')) return;
      try { await api.salirDeTodos(); } catch {}
      estado.perfil = null; location.hash = ''; mostrarAcceso();
    };
  });
}

async function vistaPerfil(cont) {
  const idParam = estado.params?.get('id');
  const miembroId = idParam ? +idParam : estado.perfil.miembro_id;
  if (!miembroId) {
    cont.innerHTML = `<div class="vacio">Tu cuenta todavía no está vinculada a un miembro de la legión.<br>Pedile a un administrador que la vincule en <strong>Usuarios y rangos</strong>,
      o entrá a <a href="#/miembros">Miembros de la legión</a> y tocá el nombre de alguien para ver su perfil.</div>`;
    return;
  }
  const [miembros, registros, actividades, tipos, perfiles, idsBU] = await Promise.all([
    api.listarPersonas(), api.listarRegistrosMiembro(miembroId), api.listarActividadesMiembro(miembroId),
    api.listarTiposActividad(), esAdmin() ? api.listarPerfiles() : Promise.resolve([]), idsBUActual(),
  ]);
  const porId = new Map(miembros.map(m => [m.id, m]));
  const m = porId.get(miembroId);
  if (!m) { cont.innerHTML = '<div class="vacio">Ese miembro no existe o fue borrado.</div>'; return; }
  if (!puedeVerPerfil(m)) {
    cont.innerHTML = `<div class="sin-acceso tarjeta"><h2>Perfil privado</h2>
      <p>No podés ver el perfil de ${esc(m.grado)} ${esc(m.nombre)}. Los oficiales ven los perfiles de élites y suboficiales, y los comandantes los de todos.</p>
      <a class="btn" href="#/perfil">Ir a mi perfil</a></div>`;
    return;
  }
  const etiqueta = id => { const x = porId.get(id); return x ? `${x.grado} ${x.nombre}` : `#${id}`; };
  const tipoNombre = id => tipos.find(t => t.id === id)?.nombre || id;
  const cuenta = perfiles.find(p => p.miembro_id === m.id);
  if (!cont.isConnected) return;   // se cambió de página mientras cargaba
  $('#titulo-seccion').textContent = `Perfil · ${m.grado} ${m.nombre}`;
  document.title = `${m.grado} ${m.nombre} · ${NOMBRE_SITIO}`;

  // Agrupar celdas por hoja (registro + mes/período). Los períodos de Soldados/Cabos cuentan en el mes en que empiezan.
  const hojas = new Map();
  for (const r of registros) {
    if (r.valor === null || r.valor === '') continue;   // celdas vacías (por ejemplo, tras anular una actividad)
    const k = `${r.categoria}|${r.anio}|${r.mes}|${r.periodo || ''}`;
    if (!hojas.has(k)) hojas.set(k, { categoria: r.categoria, anio: r.anio, mes: r.mes, periodo: r.periodo || '', vals: {} });
    hojas.get(k).vals[r.columna] = r.valor;
  }
  for (const h of hojas.values()) {
    const cfg = CATEGORIAS[h.categoria];
    h.calc = cfg ? calcularFila(cfg, c => h.vals[c], m) : {};
  }

  const hoy = new Date();
  const sel = { anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 };

  const propio = m.id === estado.perfil.miembro_id;
  const dato = (titulo, valor, extra = '') => valor ? `<div class="perfil-meta-item"><span class="dato-etiqueta">${titulo}</span><strong>${valor}</strong>${extra}</div>` : '';
  const ingreso = m.fecha_ingreso ? new Date(m.fecha_ingreso + 'T00:00:00') : null;
  cont.innerHTML = `
    <section class="perfil-hero tarjeta">
      <div class="perfil-avatar con-retrato ${retratoDe(m, idsBU).tipo}" id="perfil-retrato">${imgRetrato(m, idsBU)}</div>
      <div class="perfil-principal">
        <div class="perfil-sobre">${esc(tituloCat(m.categoria))}${ELITES[m.elite] ? ` · ${esc(ELITES[m.elite])}` : ''}</div>
        <h2 class="perfil-nombre">${esc(m.grado)} ${esc(m.nombre)}
          ${tieneIconico(m) ? `<span class="etiqueta admin" title="Nombre icónico">${esc(m.nombre_iconico)}</span>` : ''}
          ${ELITES[m.elite] ? `<span class="etiqueta admin" title="${esc(ELITES[m.elite])}">${esc(m.elite)}</span>` : ''}
          ${m.activo === false ? '<span class="etiqueta">De baja</span>' : ''}</h2>
        <div class="perfil-meta">
          ${dato('Discord', m.discord_id ? `<span class="mono">${esc(m.discord_id)}</span>` : '')}
          ${dato('Ingreso', ingreso ? ingreso.toLocaleDateString('es-AR') : '', ingreso ? `<small>${esc(antiguedad(ingreso))}</small>` : '')}
          ${dato(antesDe(m).length === 1 ? 'Nombre anterior' : 'Nombres anteriores', esc(antesDe(m).join(', ')))}
          ${dato('Cuenta vinculada', cuenta && !propio ? esc(cuenta.nombre) : '')}
        </div>
      </div>
      <div class="perfil-acciones">
        ${propio ? `<button class="btn" id="btn-config-perfil"><span aria-hidden="true">⚙</span> Configuración</button>` : ''}
        <a class="btn chico" href="#/miembros">← Miembros</a>
      </div>
    </section>

    <section class="tarjeta perfil-bloque">
      <header class="perfil-bloque-cab">
        <div><h3>Resumen del mes</h3><p class="tenue" id="perfil-requisito"></p></div>
        <div class="perfil-mes">
          <div class="selector-anio">
            <button data-mov="-1" aria-label="Mes anterior">‹</button>
            <span id="txt-mes-perfil" style="min-width:140px"></span>
            <button data-mov="1" aria-label="Mes siguiente">›</button>
          </div>
          <button class="btn chico" id="btn-mes-actual">Mes actual</button>
        </div>
      </header>
      <div class="perfil-totales" id="perfil-totales"></div>
    </section>

    <section class="tarjeta perfil-bloque">
      <header class="perfil-bloque-cab"><h3 id="titulo-actividades">Actividades registradas</h3><span class="perfil-cuenta" id="cuenta-actividades"></span></header>
      <div class="envoltorio-tabla"><table class="datos tabla-actividades"><thead><tr>
        <th>Fecha</th><th>Actividad</th><th>Rol</th><th data-ancho-min="150" data-sin-cortar>Con</th><th data-ancho-min="150" data-sin-cortar>Cargada por</th><th>Registrada el</th><th>Informe</th>
      </tr></thead><tbody id="perfil-actividades"></tbody></table></div>
    </section>

    <section class="tarjeta perfil-bloque" id="bloque-anuladas" hidden>
      <header class="perfil-bloque-cab"><div><h3 id="titulo-anuladas">Actividades anuladas</h3>
        <p class="tenue">No suman en las tablas. Se muestran solo para control.</p></div></header>
      <div class="envoltorio-tabla"><table class="datos tabla-actividades"><thead><tr>
        <th>Fecha</th><th>Actividad</th><th>Rol</th><th data-ancho-min="150" data-sin-cortar>Con</th><th data-ancho-min="150" data-sin-cortar>Cargada por</th><th>Anulada el</th><th>Informe</th>
      </tr></thead><tbody id="perfil-anuladas"></tbody></table></div>
    </section>`;
  if (propio) $('#btn-config-perfil').onclick = () => abrirConfigPerfil(m);

  // Una fila de actividad. En las anuladas, la penúltima columna muestra cuándo se anuló.
  function filaActividad(a) {
    const otros = a.participantes.filter(id => id !== m.id);
    const cuando = a.anulada ? a.anulada_en : a.creado_en;
    return `<tr>
      <td>${new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR')}${a.hora ? `<span class="sub">${esc(a.hora)}</span>` : ''}</td>
      <td><strong>${esc(tipoNombre(a.tipo))}${a.especializacion ? ` · ${esc(ESPECIALIZACIONES_TRY[a.especializacion] || a.especializacion)}` : ''}</strong>${a.notas ? `<span class="sub" title="${esc(a.notas)}">${esc(a.notas.slice(0, 60))}</span>` : ''}</td>
      <td>${a.autor_miembro === m.id ? 'Organizó' : 'Participó'}</td>
      <td style="white-space:normal;min-width:140px">${otros.length ? otros.map(id => `<a class="link-perfil" href="#/perfil?id=${id}">${esc(etiqueta(id))}</a>`).join(', ') : '<span class="tenue">—</span>'}</td>
      <td>${a.autor_miembro ? `<a class="link-perfil" href="#/perfil?id=${a.autor_miembro}">${esc(etiqueta(a.autor_miembro))}</a>` : '—'}</td>
      <td>${cuando ? new Date(cuando).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</td>
      <td class="acciones"><a class="btn chico" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Abrir en Discord ↗</a>${botonAnular(a)}</td>
    </tr>`;
  }

  // Quien cargó la actividad puede anularla desde su perfil durante los primeros minutos (la base lo vuelve a controlar)
  function minutosParaAnular(a) {
    if (a.anulada || a.autor_perfil !== estado.perfil.id) return 0;
    return Math.max(0, MINUTOS_ANULAR - (Date.now() - new Date(a.creado_en)) / 60000);
  }
  function botonAnular(a) {
    const min = minutosParaAnular(a);
    if (!min) return '';
    const txt = min < 1 ? 'menos de 1 min' : `${Math.ceil(min)} min`;
    return ` <button class="btn chico peligro" data-anular="${a.id}" title="Podés anularla durante ${MINUTOS_ANULAR} minutos desde que la cargaste">Anular (queda${min < 1 || Math.ceil(min) === 1 ? '' : 'n'} ${txt})</button>`;
  }

  function pintar() {
    const nombreMes = `${MESES[sel.mes - 1]} ${sel.anio}`;
    $('#txt-mes-perfil').textContent = nombreMes;
    $('#titulo-actividades').textContent = `Actividades de ${nombreMes}`;
    const delMes = [...hojas.values()].filter(h => h.anio === sel.anio && h.mes === sel.mes);

    // Totales
    $('#perfil-totales').innerHTML = TOTALES_PERFIL.map(t => {
      let total = 0;
      for (const h of delMes) {
        if (t.calc?.[h.categoria]) total += numero(h.calc[t.calc[h.categoria]]);
        for (const c of t.cols?.[h.categoria] || []) total += numero(h.vals[c]);
      }
      return `<div class="perfil-stat ${t.destacado ? 'destacado' : ''} ${total ? '' : 'cero'}" style="--c:${t.color}" ${t.ayuda ? `title="${esc(t.ayuda)}"` : ''}>
        <span class="perfil-stat-n">${formatoNum(total)}</span><span class="perfil-stat-t">${esc(t.titulo)}</span></div>`;
    }).join('');

    // Requisito del mes (Oficiales / Suboficiales)
    const principal = delMes.find(h => h.calc?.requisitos);
    $('#perfil-requisito').innerHTML = principal ? `Requisito del mes en ${esc(CATEGORIAS[principal.categoria].titulo)}: <strong>${esc(principal.calc.requisitos)}</strong>` : 'Totales de las tablas del mes.';

    // Actividades del mes con su link
    const delMesActs = actividades.filter(a => +a.fecha.slice(0, 4) === sel.anio && +a.fecha.slice(5, 7) === sel.mes);
    const acts = delMesActs.filter(a => !a.anulada), anuladas = delMesActs.filter(a => a.anulada);
    const hayHistorial = delMes.length > 0;
    $('#bloque-anuladas').hidden = !anuladas.length;
    $('#cuenta-actividades').textContent = acts.length ? plural(acts.length, 'actividad', 'actividades') : '';
    $('#titulo-anuladas').textContent = `Actividades anuladas en ${nombreMes} (${anuladas.length})`;
    $('#perfil-anuladas').innerHTML = anuladas.map(filaActividad).join('');
    $('#perfil-actividades').innerHTML = acts.length ? acts.map(filaActividad).join('') : `<tr><td colspan="7" class="vacio">${hayHistorial
      ? 'Este mes no tiene actividades cargadas desde la página. Los números de arriba vienen del historial de los Excel, que no tiene informes.'
      : 'Sin actividades registradas en este mes.'}</td></tr>`;
  }

  $$('[data-mov]', cont).forEach(b => b.onclick = () => {
    const d = new Date(sel.anio, sel.mes - 1 + +b.dataset.mov, 1);
    sel.anio = d.getFullYear(); sel.mes = d.getMonth() + 1; pintar();
  });
  $('#btn-mes-actual').onclick = () => { sel.anio = hoy.getFullYear(); sel.mes = hoy.getMonth() + 1; pintar(); };
  $('#perfil-actividades').onclick = async ev => {
    const b = ev.target.closest('[data-anular]'); if (!b) return;
    const a = actividades.find(x => x.id == b.dataset.anular);
    if (!await confirmar('Anular actividad', `Se va a anular "${tipoNombre(a.tipo)}" del ${new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR')} y se descuenta de las tablas de ${a.participantes.length} participante${a.participantes.length === 1 ? '' : 's'}.`, 'Anular')) return;
    try { await api.anularActividad(a.id); aviso('Actividad anulada y descontada.'); navegar(); } catch (e) { fallo(e); }
  };
  // Mientras haya actividades que todavía se pueden anular, se actualiza el contador; al vencer, el botón desaparece
  if (actividades.some(a => minutosParaAnular(a) > 0)) {
    const reloj = setInterval(() => { if ($('#perfil-actividades')) pintar(); else clearInterval(reloj); }, 20000);
    alSalir(cont, () => clearInterval(reloj));
  }
  pintar();
}

/* ============================================================ FORO DE ADMINISTRACIÓN */
// Texto con saltos de línea y links clickeables
function textoForo(t) {
  return esc(t || '').replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
}
function haceCuanto(fecha) {
  const s = Math.round((Date.now() - new Date(fecha)) / 1000);
  if (s < 60) return 'recién';
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  if (s < 7 * 86400) { const d = Math.floor(s / 86400); return `hace ${d} día${d === 1 ? '' : 's'}`; }
  return new Date(fecha).toLocaleDateString('es-AR');
}

async function vistaForo(cont) {
  let [temas, perfiles, miembros] = await Promise.all([api.listarTemasForo(), api.listarPerfiles(), api.listarMiembros()]);
  const porMiembro = new Map(miembros.map(m => [m.id, m]));
  const autor = uid => {
    const p = perfiles.find(x => x.id === uid);
    if (!p) return 'Cuenta borrada';
    const m = porMiembro.get(p.miembro_id);
    return m ? `${m.grado} ${m.nombre}` : p.nombre;
  };
  const inicial = uid => autor(uid).replace(/^[A-Z0-9]+\s/, '').charAt(0).toUpperCase() || '?';
  const fechaLarga = f => new Date(f).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
  let actual = +(estado.params?.get('tema') || 0) || null;
  let comentarios = [];
  let busqueda = '';

  cont.innerHTML = `
    <div class="foro">
      <aside class="foro-lista">
        <div class="foro-lista-cab">
          <input class="entrada" id="foro-buscar" placeholder="Buscar reporte…">
          <button class="btn primario" id="foro-nuevo">+ Nuevo reporte</button>
        </div>
        <div id="foro-temas"></div>
      </aside>
      <section class="foro-tema tarjeta" id="foro-tema"></section>
    </div>
    <p class="ayuda">Contá acá cualquier error o cosa rara que encuentres en el panel: qué hiciste, qué esperabas y qué pasó. Lo leen todas las cuentas. <kbd>Ctrl</kbd>+<kbd>Enter</kbd> publica el comentario.</p>`;

  const ordenar = () => temas.sort((a, b) => (b.fijado - a.fijado) || (new Date(b.ultima_actividad) - new Date(a.ultima_actividad)));

  function pintarLista() {
    ordenar();
    const q = busqueda.trim().toLowerCase();
    const lista = temas.filter(t => !q || (t.titulo + ' ' + t.texto + ' ' + autor(t.autor)).toLowerCase().includes(q));
    $('#foro-temas').innerHTML = lista.length ? lista.map(t => `
      <a class="foro-item ${t.id === actual ? 'activo' : ''}" href="#/foro?tema=${t.id}" data-tema="${t.id}">
        <div class="foro-item-titulo">${t.fijado ? '<span class="foro-pin" title="Fijado">📌</span>' : ''}${esc(t.titulo)}</div>
        <div class="foro-item-meta">${esc(autor(t.autor))} · ${haceCuanto(t.ultima_actividad)}
          <span class="foro-cuenta" title="Comentarios">💬 ${t.n_comentarios ?? 0}</span></div>
      </a>`).join('')
      : `<div class="vacio" style="padding:24px 12px">${temas.length ? 'Ningún tema coincide.' : 'Todavía no hay temas.<br>Creá el primero con <strong>+ Nuevo tema</strong>.'}</div>`;
  }

  async function abrirTema(id) {
    actual = id;
    pintarLista();
    const panel = $('#foro-tema');
    const t = temas.find(x => x.id === id);
    if (!t) {
      panel.innerHTML = `<div class="vacio">${temas.length ? 'Elegí un tema de la lista para leerlo y comentar.' : 'Acá vas a ver los temas y sus comentarios.'}</div>`;
      return;
    }
    panel.innerHTML = '<div class="vacio">Cargando…</div>';
    comentarios = await api.listarComentariosForo(id);
    if (actual !== id) return;
    pintarTema();
  }

  function pintarTema() {
    const t = temas.find(x => x.id === actual); if (!t) return abrirTema(null);
    const mio = t.autor === estado.perfil.id;
    $('#foro-tema').innerHTML = `
      <header class="foro-tema-cab">
        <div style="min-width:0">
          <h2>${t.fijado ? '📌 ' : ''}${esc(t.titulo)}</h2>
          <div class="foro-item-meta">Por <strong>${esc(autor(t.autor))}</strong> · ${fechaLarga(t.creado_en)}${t.editado_en ? ' · editado' : ''}</div>
        </div>
        <div class="foro-acciones">
          ${esAdmin() ? `<button class="btn chico" data-accion="fijar">${t.fijado ? 'Desfijar' : 'Fijar'}</button>` : ''}
          ${mio ? '<button class="btn chico" data-accion="editar">Editar</button>' : ''}
          ${mio || esAdmin() ? '<button class="btn chico peligro" data-accion="borrar">Borrar</button>' : ''}
        </div>
      </header>
      ${t.texto ? `<div class="foro-texto">${textoForo(t.texto)}</div>` : ''}
      <h3 class="foro-sub">Comentarios <span>${comentarios.length}</span></h3>
      <div class="foro-comentarios">${comentarios.length ? comentarios.map(c => `
        <article class="foro-com">
          <div class="foro-avatar">${esc(inicial(c.autor))}</div>
          <div class="foro-com-cuerpo">
            <div class="foro-com-cab"><strong>${esc(autor(c.autor))}</strong>
              <span class="tenue" title="${fechaLarga(c.creado_en)}">${haceCuanto(c.creado_en)}${c.editado_en ? ' · editado' : ''}</span>
              <span class="espacio"></span>
              ${c.autor === estado.perfil.id ? `<button class="btn-link" data-editar-com="${c.id}">Editar</button>` : ''}
              ${c.autor === estado.perfil.id || esAdmin() ? `<button class="btn-link peligro" data-borrar-com="${c.id}">Borrar</button>` : ''}
            </div>
            <div class="foro-texto" id="com-${c.id}">${textoForo(c.texto)}</div>
          </div>
        </article>`).join('') : '<div class="tenue" style="padding:6px 0 4px">Sin comentarios todavía.</div>'}</div>
      <form class="foro-responder" id="foro-responder">
        <textarea name="texto" maxlength="5000" placeholder="Escribí un comentario…" required></textarea>
        <div class="foro-responder-pie"><span class="tenue">Comentás como ${esc(autor(estado.perfil.id))}</span><button class="btn primario">Comentar</button></div>
      </form>`;

    const f = $('#foro-responder');
    f.texto.onkeydown = ev => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); f.requestSubmit(); } };
    f.onsubmit = async ev => {
      ev.preventDefault();
      const texto = f.texto.value.trim(); if (!texto) return;
      const btn = $('button', f); btn.disabled = true;
      try {
        comentarios.push(await api.guardarComentarioForo({ tema_id: t.id, texto }));
        t.n_comentarios = comentarios.length; t.ultima_actividad = new Date().toISOString();
        pintarTema(); pintarLista();
        $('.foro-comentarios .foro-com:last-child')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } catch (e) { fallo(e); btn.disabled = false; }
    };
  }

  function formularioTema(t) {
    abrirModal(t ? 'Editar reporte' : 'Nuevo reporte de bug', `
      <form id="form-tema">
        <label class="campo"><span>Título</span><input name="titulo" required maxlength="120" value="${esc(t?.titulo || '')}" placeholder="Ej: No se guarda la hora en el calendario"></label>
        <label class="campo"><span>Detalle <small class="tenue">(qué hiciste, qué esperabas y qué pasó)</small></span><textarea name="texto" maxlength="5000" style="min-height:140px">${esc(t?.texto || '')}</textarea></label>
        <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">${t ? 'Guardar' : 'Publicar reporte'}</button></div>
      </form>`, c => {
      const f = $('#form-tema', c);
      $('[data-cancelar]', c).onclick = cerrarModal;
      f.titulo.focus();
      f.onsubmit = async ev => {
        ev.preventDefault();
        try {
          const g = await api.guardarTemaForo({ ...(t ? { id: t.id } : {}), titulo: f.titulo.value.trim(), texto: f.texto.value.trim() });
          if (t) Object.assign(t, g); else temas.push({ ...g, n_comentarios: 0 });
          cerrarModal(); aviso(t ? 'Tema guardado.' : 'Tema publicado.');
          location.hash = `#/foro?tema=${g.id}`;
          abrirTema(g.id);
        } catch (e) { fallo(e); }
      };
    });
  }

  $('#foro-nuevo').onclick = () => formularioTema();
  $('#foro-buscar').oninput = e => { busqueda = e.target.value; pintarLista(); };
  $('#foro-temas').onclick = ev => {
    const a = ev.target.closest('[data-tema]'); if (!a) return;
    ev.preventDefault();
    history.replaceState(null, '', `#/foro?tema=${a.dataset.tema}`);
    abrirTema(+a.dataset.tema);
  };
  $('#foro-tema').onclick = async ev => {
    const t = temas.find(x => x.id === actual); if (!t) return;
    const acc = ev.target.closest('[data-accion]')?.dataset.accion;
    try {
      if (acc === 'fijar') { Object.assign(t, await api.guardarTemaForo({ id: t.id, fijado: !t.fijado })); pintarTema(); pintarLista(); }
      else if (acc === 'editar') formularioTema(t);
      else if (acc === 'borrar') {
        if (!await confirmar('Borrar tema', `¿Borrar "${t.titulo}" con sus ${comentarios.length} comentario${comentarios.length === 1 ? '' : 's'}? No se puede deshacer.`, 'Borrar')) return;
        await api.borrarTemaForo(t.id); temas = temas.filter(x => x !== t);
        history.replaceState(null, '', '#/foro'); abrirTema(null); aviso('Tema borrado.');
      }
      const bc = ev.target.closest('[data-borrar-com]');
      if (bc) {
        if (!await confirmar('Borrar comentario', '¿Borrar este comentario? No se puede deshacer.', 'Borrar')) return;
        await api.borrarComentarioForo(+bc.dataset.borrarCom);
        comentarios = comentarios.filter(c => c.id !== +bc.dataset.borrarCom); t.n_comentarios = comentarios.length;
        pintarTema(); pintarLista();
      }
      const ec = ev.target.closest('[data-editar-com]');
      if (ec) {
        const c = comentarios.find(x => x.id === +ec.dataset.editarCom), caja = $(`#com-${c.id}`);
        caja.innerHTML = `<textarea class="entrada" style="min-height:80px;width:100%">${esc(c.texto)}</textarea>
          <div style="display:flex;gap:6px;justify-content:flex-end;margin-top:6px"><button class="btn chico" data-cancelar-com>Cancelar</button><button class="btn chico primario" data-guardar-com>Guardar</button></div>`;
        const ta = $('textarea', caja); ta.focus();
        $('[data-cancelar-com]', caja).onclick = e => { e.stopPropagation(); pintarTema(); };
        $('[data-guardar-com]', caja).onclick = async e => {
          e.stopPropagation();
          const texto = ta.value.trim(); if (!texto) return;
          try { Object.assign(c, await api.guardarComentarioForo({ id: c.id, texto })); pintarTema(); } catch (er) { fallo(er); }
        };
      }
    } catch (e) { fallo(e); }
  };

  // Cambios de otros administradores en tiempo real
  let espera;
  const refrescar = () => {
    clearTimeout(espera);
    espera = setTimeout(async () => {
      if (!$('#modal-fondo').hidden || document.activeElement?.closest?.('.foro-com textarea, .foro-responder textarea:not(:placeholder-shown)')) return;
      try {
        temas = await api.listarTemasForo(); pintarLista();
        if (actual && temas.some(t => t.id === actual)) { comentarios = await api.listarComentariosForo(actual); pintarTema(); }
        else if (actual) abrirTema(null);
      } catch {}
    }, 500);
  };
  alSalir(cont, api.suscribir('foro_temas', refrescar)); alSalir(cont, api.suscribir('foro_comentarios', refrescar));

  pintarLista();
  abrirTema(actual && temas.some(t => t.id === actual) ? actual : (temas.length ? ordenar()[0].id : null));
}

/* ============================================================ INFORMAR INACTIVIDAD */
const TIPOS_INACTIVIDAD = {
  total:   { nombre: 'Inactividad',         ayuda: 'No vas a poder participar de nada.' },
  parcial: { nombre: 'Reducción de actividad', ayuda: 'Vas a estar con menos actividad (semi-activo).' },
};
const DURACIONES_INACTIVIDAD = [
  { dias: 3, txt: '3 días' }, { dias: 7, txt: '1 semana' }, { dias: 14, txt: '2 semanas' },
  { dias: 30, txt: '1 mes' }, { dias: 60, txt: '2 meses' }, { dias: 0, txt: 'Otra' },
];
const MAX_DIAS_INACTIVIDAD = 121;   // igual que en la base (hasta - desde <= 120)
const sumarDias = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return fechaISO(d); };
const diasEntre = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5) + 1;
const fechaAR = iso => new Date(iso + 'T00:00:00').toLocaleDateString('es-AR');
function estadoInactividad(x) {
  const hoy = fechaISO(new Date());
  if (x.anulada) return { txt: 'Anulada', clase: '' };
  if (x.cancelada) return { txt: 'Cancelada', clase: '' };
  if (hoy < x.desde) return { txt: 'Programada', clase: 'programada' };
  if (hoy > x.hasta) return { txt: 'Finalizada', clase: '' };
  return { txt: 'En curso', clase: 'en-curso' };
}

async function vistaInactividad(cont) {
  let [lista, miembros] = await Promise.all([api.listarInactividades(), api.listarMiembros()]);
  const porId = new Map(miembros.map(m => [m.id, m]));
  const yo = porId.get(estado.perfil.miembro_id);

  cont.innerHTML = `
    <div class="formu-pagina">
      <div class="formu-cols">
        <section class="tarjeta formu-tarjeta" id="panel-inact"></section>
        <aside class="tarjeta formu-lado"><div class="formu-lado-cab"><h3>Tus avisos</h3></div><div id="mis-inact"></div></aside>
      </div>
    </div>`;

  /* ---------- formulario */
  function pintarFormulario() {
    const panel = $('#panel-inact');
    if (!yo) {
      panel.innerHTML = `<h3>Informar inactividad</h3>
        <p style="color:var(--texto-2);line-height:1.5;margin:0">Tu cuenta todavía no está vinculada a un miembro de la legión, así que no podés informar inactividad.
        Pedile a un administrador que la vincule desde <strong>Usuarios y rangos</strong>.</p>`;
      return;
    }
    const hoy = fechaISO(new Date());
    panel.innerHTML = `<header class="nom-cabecera"><span class="nom-icono">${iconoMenu('inactividad')}</span>
        <div><h2>Informar inactividad</h2><p>Informás como <strong>${esc(yo.grado)} ${esc(yo.nombre)}</strong></p></div></header>
      <form id="form-inact">
        <div class="campo"><span>Tipo de inactividad</span>
          <div class="opciones-tarjeta">${Object.entries(TIPOS_INACTIVIDAD).map(([k, t], i) => `
            <label class="opcion-tarjeta"><input type="radio" name="tipo" value="${k}" ${i === 0 ? 'checked' : ''}>
              <span><strong>${esc(t.nombre)}</strong><small>${esc(t.ayuda)}</small></span></label>`).join('')}</div>
        </div>
        <div class="campo"><span>Duración</span>
          <div class="chips-duracion" id="chips-duracion">${DURACIONES_INACTIVIDAD.map((d, i) =>
            `<button type="button" class="chip-duracion ${i === 1 ? 'activo' : ''}" data-dias="${d.dias}">${d.txt}</button>`).join('')}</div>
        </div>
        <div class="fila-campos">
          <label class="campo"><span>Desde</span><input name="desde" type="date" required min="${sumarDias(hoy, -7)}" value="${hoy}"></label>
          <label class="campo"><span>Hasta</span><input name="hasta" type="date" required value="${sumarDias(hoy, 6)}"></label>
        </div>
        <label class="campo"><span>Motivo</span>
          <textarea name="motivo" required minlength="5" maxlength="1000" style="min-height:80px" placeholder="Contá brevemente por qué vas a estar inactivo…"></textarea></label>
        <label class="campo"><span>Link del aviso en Discord</span>
          <input name="link" type="url" required class="mono" placeholder="https://discord.com/channels/…">
          <small class="tenue" style="margin-top:4px">Primero publicá el aviso de inactividad en Discord y pegá acá el link del mensaje.</small></label>
        <div class="vista-previa" id="resumen-inact"></div>
        <button class="btn primario btn-ancho" id="btn-enviar-inact">Enviar aviso de inactividad</button>
      </form>`;

    const f = $('#form-inact');
    let dias = 7;
    const resumen = () => {
      const d = f.desde.value, h = f.hasta.value;
      if (!d || !h) { $('#resumen-inact').innerHTML = ''; return; }
      if (h < d) { $('#resumen-inact').innerHTML = '<span style="color:var(--peligro)">La fecha "Hasta" no puede ser anterior a "Desde".</span>'; return; }
      const n = diasEntre(d, h);
      $('#resumen-inact').innerHTML = n > MAX_DIAS_INACTIVIDAD
        ? `<span style="color:var(--peligro)">El máximo es de ${MAX_DIAS_INACTIVIDAD} días. Si necesitás más, avisá a un comandante.</span>`
        : `<strong>${esc(TIPOS_INACTIVIDAD[f.tipo.value].nombre)}</strong> del ${fechaAR(d)} al ${fechaAR(h)} · ${n} día${n === 1 ? '' : 's'}`;
    };
    const marcarChip = d => $$('.chip-duracion', f).forEach(b => b.classList.toggle('activo', +b.dataset.dias === d));
    const aplicarDuracion = () => { if (dias && f.desde.value) f.hasta.value = sumarDias(f.desde.value, dias - 1); f.hasta.min = f.desde.value; resumen(); };
    $('#chips-duracion').onclick = ev => {
      const b = ev.target.closest('[data-dias]'); if (!b) return;
      dias = +b.dataset.dias; marcarChip(dias);
      if (dias) aplicarDuracion(); else { f.hasta.focus(); f.hasta.showPicker?.(); }
    };
    f.desde.onchange = aplicarDuracion;
    f.hasta.onchange = () => {   // elegir la fecha a mano pasa a "Otra", salvo que coincida con una duración
      const n = diasEntre(f.desde.value, f.hasta.value);
      dias = DURACIONES_INACTIVIDAD.some(x => x.dias === n) ? n : 0; marcarChip(dias); resumen();
    };
    $$('input[name="tipo"]', f).forEach(r => r.onchange = resumen);
    aplicarDuracion();

    f.onsubmit = async ev => {
      ev.preventDefault();
      const link = f.link.value.trim();
      if (!/^https:\/\/([a-z]+\.)?(discord\.com|discordapp\.com)\//i.test(link)) return aviso('El link tiene que ser un enlace de Discord (https://discord.com/…).', 'error');
      if (f.hasta.value < f.desde.value) return aviso('La fecha "Hasta" no puede ser anterior a "Desde".', 'error');
      if (diasEntre(f.desde.value, f.hasta.value) > MAX_DIAS_INACTIVIDAD) return aviso(`El máximo es de ${MAX_DIAS_INACTIVIDAD} días.`, 'error');
      const btn = $('#btn-enviar-inact'); btn.disabled = true;
      try {
        const n = await api.crearInactividad({ miembro_id: yo.id, tipo: f.tipo.value, motivo: f.motivo.value.trim(), link,
          desde: f.desde.value, hasta: f.hasta.value });
        lista.unshift(n);
        aviso('Aviso de inactividad enviado.');
        pintarFormulario(); pintarListas();
      } catch (e) { fallo(e); btn.disabled = false; }
    };
  }

  /* ---------- listados */
  const ordenar = l => l.sort((a, b) => (a.desde < b.desde ? 1 : a.desde > b.desde ? -1 : b.id - a.id));
  const enVigor = x => !x.cancelada && estadoInactividad(x).txt !== 'Finalizada';   // primero las que están en curso o programadas
  function tarjetaMia(x) {
    const e = estadoInactividad(x), vigente = enVigor(x);
    return `<div class="mia ${vigente ? '' : 'pasada'}" style="--c:${!vigente ? 'var(--borde-fuerte)' : x.tipo === 'total' ? 'var(--peligro)' : '#facc15'}">
      <div class="mia-cab"><strong>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)}</strong><span class="etiqueta estado-inact ${e.clase}">${e.txt}</span></div>
      <div class="mia-con">${fechaAR(x.desde)} al ${fechaAR(x.hasta)} · ${plural(diasEntre(x.desde, x.hasta), 'día', 'días')}</div>
      <div class="mia-con">${esc(x.motivo)}</div>
      <div class="mia-pie"><a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Aviso ↗</a>
        ${vigente ? `<button class="btn chico" data-cancelar-inact="${x.id}">${e.txt === 'En curso' ? 'Terminar hoy' : 'Cancelar'}</button>` : ''}</div></div>`;
  }
  function pintarListas() {
    ordenar(lista);
    const mias = lista.filter(x => x.autor_perfil === estado.perfil.id);
    $('#mis-inact', cont).innerHTML = mias.length ? mias.sort((a, b) => enVigor(b) - enVigor(a)).slice(0, 4).map(tarjetaMia).join('')
      : '<div class="vacio-chico">Todavía no informaste ninguna inactividad.</div>';
  }

  cont.onclick = async ev => {
    const c = ev.target.closest('[data-cancelar-inact]'); if (!c) return;
    const x = lista.find(y => y.id == c.dataset.cancelarInact);
    try {
      const enCurso = estadoInactividad(x).txt === 'En curso';
      if (!await confirmar(enCurso ? 'Terminar inactividad' : 'Cancelar inactividad',
        enCurso ? 'Tu inactividad va a terminar hoy.' : `Se cancela la inactividad del ${fechaAR(x.desde)} al ${fechaAR(x.hasta)}.`,
        enCurso ? 'Terminar hoy' : 'Cancelar inactividad')) return;
      Object.assign(x, await api.cancelarInactividad(x.id)); aviso(enCurso ? 'Inactividad terminada.' : 'Inactividad cancelada.');
      pintarListas();
    } catch (e) { fallo(e); }
  };
  alSalir(cont, api.suscribir('inactividades', async () => {
    try { lista = await api.listarInactividades(); if (cont.isConnected) pintarListas(); } catch {}
  }));
  pintarFormulario();
  pintarListas();
}

/* ============================================================ INACTIVIDADES (COMANDANCIA)
   Todos los avisos en curso y programados, con su detalle. Comandancia los puede anular: un aviso anulado
   no cuenta en ningún lado (ni planillas ni Revisión de actividad). */
async function vistaInactividadesCmd(cont) {
  let [lista, miembros] = await Promise.all([api.listarInactividades(), api.listarPersonas()]);
  const porId = new Map(miembros.map(m => [m.id, m]));
  const nombre = id => { const m = porId.get(id); return m ? `${m.grado} ${m.nombre}` : `#${id}`; };
  let filtro = '';
  cont.innerHTML = `
    <div class="inact-cmd-cab">
      <div class="inact-cmd-resumen" id="inact-resumen"></div>
      <input class="entrada" id="inact-buscar" type="search" placeholder="Buscar por nombre o rango…" autocomplete="off" style="max-width:280px">
    </div>
    <div class="inact-cmd-grid" id="inact-activas"></div>
    <section class="tarjeta perfil-bloque" id="inact-bloque-anuladas" hidden>
      <header class="perfil-bloque-cab"><div><h3>Anuladas</h3><p class="tenue">No cuentan en ninguna tabla. Se muestran solo para control.</p></div></header>
      <div id="inact-anuladas"></div>
    </section>`;
  const hoy = () => fechaISO(new Date());
  const coincide = x => !filtro || normNombreAsc(nombre(x.miembro_id)).includes(normNombreAsc(filtro));
  function tarjeta(x) {
    const e = estadoInactividad(x), total = x.tipo === 'total', m = porId.get(x.miembro_id);
    const quedan = e.txt === 'En curso' ? diasEntre(hoy(), x.hasta) : diasEntre(hoy(), x.desde) - 1;
    return `<article class="tarjeta inact-card" style="--c:${total ? 'var(--peligro)' : '#facc15'}">
      <header class="inact-card-cab">
        <div><a class="link-perfil inact-card-nombre" href="#/perfil?id=${x.miembro_id}">${esc(nombre(x.miembro_id))}</a>
          <small class="tenue">${esc(m ? tituloCat(m.categoria) : '')}${ELITES[m?.elite] ? ` · ${esc(m.elite)}` : ''}</small></div>
        <span class="etiqueta estado-inact ${e.clase}">${e.txt}</span>
      </header>
      <div class="inact-card-tipo"><strong>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)}</strong>
        <span class="tenue">${e.txt === 'En curso' ? `queda${quedan === 1 ? '' : 'n'} ${plural(quedan, 'día', 'días')}` : `empieza en ${plural(quedan, 'día', 'días')}`}</span></div>
      <div class="detalle-inact-datos">
        <div><span class="dato-etiqueta">Desde</span><div>${fechaAR(x.desde)}</div></div>
        <div><span class="dato-etiqueta">Hasta</span><div>${fechaAR(x.hasta)}</div></div>
        <div><span class="dato-etiqueta">Duración</span><div>${plural(diasEntre(x.desde, x.hasta), 'día', 'días')}</div></div>
        <div><span class="dato-etiqueta">Informada el</span><div>${new Date(x.creado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}</div></div>
      </div>
      <span class="dato-etiqueta">Motivo</span>
      <p class="detalle-inact-motivo">${esc(x.motivo)}</p>
      <footer class="inact-card-pie">
        <a class="btn chico" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Ver aviso en Discord ↗</a>
        <button class="btn chico peligro" data-anular-inact="${x.id}">Anular</button>
      </footer>
    </article>`;
  }
  function pintar() {
    const activas = lista.filter(x => !x.cancelada && !x.anulada && x.hasta >= hoy())
      .sort((a, b) => (a.desde > hoy()) - (b.desde > hoy()) || a.hasta.localeCompare(b.hasta));
    const enCurso = activas.filter(x => x.desde <= hoy()).length;
    $('#inact-resumen', cont).innerHTML = `<span class="chip"><b>${enCurso}</b> en curso</span><span class="chip"><b>${activas.length - enCurso}</b> programada${activas.length - enCurso === 1 ? '' : 's'}</span>`;
    const vis = activas.filter(coincide);
    $('#inact-activas', cont).innerHTML = vis.length ? vis.map(tarjeta).join('')
      : `<div class="vacio">${activas.length ? 'Nadie coincide con la búsqueda.' : 'No hay inactividades en curso ni programadas.'}</div>`;
    const anuladas = lista.filter(x => x.anulada).sort((a, b) => (b.anulada_en || '').localeCompare(a.anulada_en || '')).slice(0, 15);
    $('#inact-bloque-anuladas', cont).hidden = !anuladas.length;
    $('#inact-anuladas', cont).innerHTML = anuladas.map(x => `<div class="inact-anulada">
      <a class="link-perfil" href="#/perfil?id=${x.miembro_id}">${esc(nombre(x.miembro_id))}</a>
      <span>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)} · ${fechaAR(x.desde)} al ${fechaAR(x.hasta)}</span>
      <span class="tenue">Anulada el ${x.anulada_en ? new Date(x.anulada_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</span>
      <a class="btn-link" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Aviso ↗</a></div>`).join('');
  }
  $('#inact-buscar', cont).oninput = ev => { filtro = ev.target.value.trim(); pintar(); };
  cont.onclick = async ev => {
    const b = ev.target.closest('[data-anular-inact]'); if (!b) return;
    const x = lista.find(y => y.id == b.dataset.anularInact); if (!x) return;
    if (!await confirmar('Anular inactividad',
      `Se anula ${(TIPOS_INACTIVIDAD[x.tipo]?.nombre || 'la inactividad').toLowerCase()} de ${nombre(x.miembro_id)} (del ${fechaAR(x.desde)} al ${fechaAR(x.hasta)}). Deja de aparecer en todas las tablas, como si no se hubiera declarado.`,
      'Anular')) return;
    b.disabled = true;
    try { Object.assign(x, await api.anularInactividad(x.id)); aviso('Inactividad anulada.'); pintar(); }
    catch (e) { fallo(e); b.disabled = false; }
  };
  alSalir(cont, api.suscribir('inactividades', async () => {
    try { lista = await api.listarInactividades(); if (cont.isConnected) pintar(); } catch {}
  }));
  pintar();
}

/* ---------- marca de inactividad en las tablas de actividad */
const INACT_VISTAS = new Map();   // id -> aviso, para abrir el detalle desde cualquier tabla
// Un aviso cancelado antes de empezar no cuenta; si se terminó antes, cuenta hasta el día en que terminó
const inactividadCuenta = x => !x.anulada && (!x.cancelada || (!!x.cancelada_en && x.hasta >= x.desde && fechaISO(new Date(x.cancelada_en)) >= x.desde));
function insigniaInactividad(avisos, nombre) {
  if (!avisos?.length) return '';
  avisos.forEach(x => INACT_VISTAS.set(x.id, x));
  const total = avisos.some(x => x.tipo === 'total');
  const rangos = avisos.map(x => `${fechaAR(x.desde)} al ${fechaAR(x.hasta)}`).join(' y ');
  return ` <button type="button" class="insignia-inact ${total ? 'total' : ''}" data-ver-inact="${avisos.map(x => x.id).join(',')}"
    data-nombre="${esc(nombre)}" title="Declaró ${total ? 'inactividad' : 'reducción de actividad'} del ${rangos}. Clic para ver el aviso.">☾ ${total ? 'Inactivo' : 'Reducción'}</button>`;
}
function verInactividad(avisos, nombre) {
  abrirModal(`Inactividad · ${nombre}`, `${avisos.map(x => {
    const e = estadoInactividad(x);
    return `<div class="detalle-inact">
      <div class="detalle-inact-cab"><strong>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)}</strong>
        <span class="etiqueta estado-inact ${e.clase}">${e.txt}</span></div>
      <div class="detalle-inact-datos">
        <div><span class="dato-etiqueta">Desde</span><div>${fechaAR(x.desde)}</div></div>
        <div><span class="dato-etiqueta">Hasta</span><div>${fechaAR(x.hasta)}</div></div>
        <div><span class="dato-etiqueta">Duración</span><div>${diasEntre(x.desde, x.hasta)} días</div></div>
        <div><span class="dato-etiqueta">Informada el</span><div>${new Date(x.creado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}</div></div>
      </div>
      <span class="dato-etiqueta">Motivo</span>
      <p class="detalle-inact-motivo">${esc(x.motivo)}</p>
      <a class="btn chico" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Ver aviso en Discord ↗</a>
    </div>`;
  }).join('')}
    <div class="modal-pie"><a class="btn" href="#/inactividad">Ir a Informar inactividad</a><button type="button" class="btn primario" data-cerrar-inact>Cerrar</button></div>`,
  c => { $('[data-cerrar-inact]', c).onclick = cerrarModal; $('a[href="#/inactividad"]', c).onclick = () => cerrarModal(); });
}
const COLS_INACTIVIDAD = ['aclaraciones', 'inactividad'];
function cerrarMenuInact() { $$('.menu-inact').forEach(x => x.remove()); }
function menuInactividad(b, avisos, nombre) {
  cerrarMenuInact();
  const menu = document.createElement('div');
  menu.className = 'menu-inact'; menu.setAttribute('role', 'menu');
  menu.innerHTML = avisos.map(x => `
    <div class="menu-inact-cab">${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || x.tipo)} · ${fechaAR(x.desde)} al ${fechaAR(x.hasta)}</div>
    <button type="button" role="menuitem" data-inact-panel="${x.id}"><span>▤</span> Ver informe en la base de datos</button>
    <a role="menuitem" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer"><span>↗</span> Ver aviso en Discord</a>`).join('');
  document.body.appendChild(menu);
  const r = b.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  menu.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4) + 'px';
  menu.onclick = ev => {
    const p = ev.target.closest('[data-inact-panel]');
    if (p) { cerrarMenuInact(); verInactividad([INACT_VISTAS.get(+p.dataset.inactPanel)], nombre); }
    else if (ev.target.closest('a')) cerrarMenuInact();
  };
  $('button', menu)?.focus();
}
document.addEventListener('click', ev => {
  if (ev.target.closest?.('.menu-inact')) return;
  const b = ev.target.closest?.('[data-ver-inact]');
  cerrarMenuInact();
  if (!b) return;
  ev.preventDefault(); ev.stopPropagation();
  const avisos = b.dataset.verInact.split(',').map(id => INACT_VISTAS.get(+id)).filter(Boolean);
  if (avisos.length) menuInactividad(b, avisos, b.dataset.nombre);
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') cerrarMenuInact(); });
window.addEventListener('hashchange', cerrarMenuInact);
document.addEventListener('scroll', cerrarMenuInact, true);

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

/* ============================================================ REVISIÓN DE ACTIVIDAD (Suboficiales, Oficiales y Comandantes) */
// Color de la etiqueta de cada tipo de actividad (los tipos nuevos que no estén acá usan gris)
// Mismos colores que el Calendario: 21st y Rol de PJ púrpura, Entrenamiento y Try BU violeta, élite celeste, miniroles y misiones amarillo
const COLOR_TIPO_ACT = {
  ent_21: '#c026d3', try_21: '#c026d3', rol_pj: '#c026d3',
  cap_sombra: '#64748b',
  ent_bu: '#7c3aed', try_bu: '#7c3aed',
  ent_esp: '#38bdf8', try_esp: '#38bdf8',
  minirol: '#facc15', mision: '#facc15', mis_21: '#facc15', mis_bu: '#facc15', mis_elite: '#facc15',
};
const CATS_REVISION = [
  { cat: 'comandantes', titulo: 'Comandantes' },
  { cat: 'oficiales', titulo: 'Oficiales' },
  { cat: 'suboficiales', titulo: 'Suboficiales' },
  // Élites que no llegan a Sargento: también se les controla la actividad
  { cat: 'elites', titulo: 'Élites', filtro: m => esEliteSinSGT(m) },
];
const entraEnGrupoRev = (g, m) => g.filtro ? g.filtro(m) : m.categoria === g.cat;
const etiquetaTipoAct = (id, nombre) => {
  const c = COLOR_TIPO_ACT[id] || '#8a92a1';
  return `<span class="tag-act" style="--c:${c}">${esc(nombre)}</span>`;
};

async function vistaRevision(cont) {
  const hoy = new Date();
  let periodo = { anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 };
  let seleccion = +(estado.params?.get('id') || 0) || null;
  let actSel = null;   // actividad abierta en el panel de la derecha
  let filtro = '';
  let miembros = [], tipos = [], actividades = [], inactividades = [], revisados = new Set(), ajustes = [];
  const puedeRevisar = estado.perfil.rango >= 6 || esAdmin();

  cont.innerHTML = `
    <div class="rev-periodo">
      <div class="selector-anio" title="Año">
        <button data-anio="-1" aria-label="Año anterior">‹</button>
        <span id="rev-anio"></span>
        <button data-anio="1" aria-label="Año siguiente">›</button>
      </div>
      <div class="meses rev-meses" id="rev-meses">${MESES.map((m, i) => `<button class="mes" data-mes="${i + 1}">${m}</button>`).join('')}</div>
    </div>
    <p class="tenue rev-resumen" id="rev-resumen"></p>
    <div class="rev-layout">
      <aside class="rev-lista tarjeta">
        <input class="entrada" id="rev-buscar" type="search" placeholder="Buscar por nombre o rango…" autocomplete="off">
        <div id="rev-miembros" class="rev-miembros" tabindex="0" aria-label="Lista de miembros (usá ↑ y ↓)"></div>
      </aside>
      <section class="rev-detalle tarjeta" id="rev-detalle"></section>
      <aside class="rev-panel tarjeta" id="rev-panel"></aside>
    </div>`;

  const vigentes = () => actividades.filter(a => !a.anulada);
  const actsDe = id => vigentes().filter(a => (a.participantes || []).includes(id));
  const computan = acts => acts.filter(a => TIPOS_QUE_COMPUTAN.includes(a.tipo));
  // Cambios hechos a mano en las planillas (por tipo) y total que cuenta: actividades + esos cambios
  const ajustesDe = id => Object.fromEntries(ajustes.filter(x => x.miembro_id === id).map(x => [x.tipo, x.ajuste]));
  const totalDe = id => Math.max(0, computan(actsDe(id)).length + Object.values(ajustesDe(id)).reduce((s, v) => s + v, 0));
  const rechazadasDe = id => actividades.filter(a => a.rechazada && (a.participantes || []).includes(id));
  const inactDe = id => inactividades.filter(x => x.miembro_id === id && !x.cancelada);
  const tipoNombre = id => tipos.find(t => t.id === id)?.nombre || id;
  const nombreAct = a => tipoNombre(a.tipo) + (a.especializacion ? ` · ${ESPECIALIZACIONES_TRY[a.especializacion] || a.especializacion}` : '');
  const etiqueta = id => { const x = miembros.find(m => m.id === id); return x ? `${x.grado} ${x.nombre}` : `#${id}`; };
  const txtPeriodo = () => `${MESES[periodo.mes - 1]} ${periodo.anio}`;

  function visibles() {
    const f = normNombreAsc(filtro);
    return CATS_REVISION.map(g => ({
      ...g,
      lista: miembros.filter(m => entraEnGrupoRev(g, m) && (!f || normNombreAsc(`${m.grado} ${m.nombre} ${m.nombre_iconico || ''}`).includes(f)))
        .sort(compararRango),
    })).filter(g => g.lista.length);
  }

  function pintarLista() {
    const grupos = visibles();
    const plano = grupos.flatMap(g => g.lista);
    if (!plano.some(m => m.id === seleccion)) seleccion = plano[0]?.id || null;
    $('#rev-miembros').innerHTML = grupos.length ? grupos.map(g => `
      <div class="rev-grupo">${esc(g.titulo)} <span>${g.lista.filter(m => revisados.has(m.id)).length}/${g.lista.length} revisados</span></div>
      ${g.lista.map(m => {
        const n = totalDe(m.id), inac = inactDe(m.id).length, rev = revisados.has(m.id);
        return `<div class="rev-item ${m.id === seleccion ? 'activo' : ''} ${n ? '' : 'cero'} ${rev ? 'revisado' : ''}" data-id="${m.id}" role="button">
          ${puedeRevisar ? `<button class="rev-check" data-revisar="${m.id}" title="${rev ? 'Desmarcar como revisado' : 'Marcar como revisado'}" aria-pressed="${rev}">${rev ? '✓' : ''}</button>`
            : `<span class="rev-check solo" title="${rev ? 'Revisado' : 'Sin revisar'}">${rev ? '✓' : ''}</span>`}
          <span class="rev-grado">${esEliteSinSGT(m) ? esc(m.elite) : esc(m.grado)}</span>
          <span class="rev-nombre" title="${esc(m.nombre)}">${esc(m.nombre)}</span>
          ${inac ? '<span class="rev-inac" title="Tiene un aviso de inactividad en este mes">☾</span>' : ''}
          <span class="rev-n" title="Actividades en ${esc(txtPeriodo())}">${n}</span>
        </div>`;
      }).join('')}`).join('') : '<div class="vacio-chico">Nadie coincide con la búsqueda.</div>';
    $('#rev-miembros .rev-item.activo')?.scrollIntoView({ block: 'nearest' });
  }

  function filaAct(a, m) {
    const otros = (a.participantes || []).filter(id => id !== m.id);
    const rol = a.autor_miembro === m.id ? 'Organizó' : (a.ayudantes || []).includes(m.id) ? 'Ayudó' : 'Participó';
    const d = new Date(a.fecha + 'T00:00:00');
    return `<li class="${actSel === a.id ? 'activa' : ''} ${a.rechazada ? 'rechazada' : ''}" data-act="${a.id}" tabindex="0">
      <span class="rev-fecha">${pad(d.getDate())}/${pad(d.getMonth() + 1)}${a.hora ? `<small>${esc(a.hora)}</small>` : ''}</span>
      <span class="rev-act-info">${etiquetaTipoAct(a.tipo, nombreAct(a))}
        <small>${rol}${otros.length ? ` · con ${otros.length} más` : ''}${a.rechazada ? ' · <b class="txt-peligro">Rechazada</b>' : ''}</small></span>
      ${a.link ? `<a class="btn chico" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer" data-sin-abrir>Ver informe en Discord ↗</a>` : ''}
    </li>`;
  }

  function pintarDetalle() {
    const m = miembros.find(x => x.id === seleccion);
    const det = $('#rev-detalle');
    if (!m) { det.innerHTML = '<div class="vacio-chico">Elegí a alguien de la lista.</div>'; return; }
    const acts = actsDe(m.id).sort((a, b) => (b.fecha + (b.hora || '')).localeCompare(a.fecha + (a.hora || '')));
    const rech = rechazadasDe(m.id);
    const porTipo = {}, aMano = ajustesDe(m.id);
    for (const a of acts) porTipo[a.tipo] = (porTipo[a.tipo] || 0) + 1;
    for (const [t, v] of Object.entries(aMano)) porTipo[t] = (porTipo[t] || 0) + v;
    const ordenTipos = Object.keys(porTipo).sort((a, b) => (tipos.find(t => t.id === a)?.orden ?? 99) - (tipos.find(t => t.id === b)?.orden ?? 99));
    const inacs = inactDe(m.id), rev = revisados.has(m.id), nReal = totalDe(m.id);
    const txtMano = t => aMano[t] ? ` <small class="tenue" title="Diferencia por cambios hechos a mano en la planilla">(${aMano[t] > 0 ? '+' : ''}${aMano[t]} a mano)</small>` : '';
    det.innerHTML = `
      <div class="rev-cab">
        <div class="perfil-avatar rev-avatar">${esc((m.nombre || '?').charAt(0).toUpperCase())}</div>
        <div style="flex:1;min-width:0">
          <div class="rev-titulo ${rev ? 'revisado' : ''}">${esEliteSinSGT(m) ? '' : esc(m.grado) + ' '}${esc(m.nombre)}
            ${ELITES[m.elite] ? `<span class="etiqueta admin" title="${esc(ELITES[m.elite])}">${esc(m.elite)}</span>` : ''}</div>
          <div class="tenue" style="font-size:12.5px">${esc(CATS_REVISION.find(g => entraEnGrupoRev(g, m))?.titulo || tituloCat(m.categoria))}${m.discord_id ? ` · <span class="mono">${esc(m.discord_id)}</span>` : ''}</div>
        </div>
        <a class="btn chico" href="#/perfil?id=${m.id}">Perfil →</a>
      </div>
      <div class="rev-total">
        <div class="rev-total-izq"><span class="rev-total-n">${nReal}</span>
          <span class="dato-etiqueta">actividad${nReal === 1 ? '' : 'es'}<br>en ${esc(txtPeriodo())}</span></div>
        <div class="rev-total-tipos">${ordenTipos.length ? ordenTipos.map(t => TIPOS_QUE_COMPUTAN.includes(t) ? `<span>${esc(tipoNombre(t))} <b>${porTipo[t]}</b>${txtMano(t)}</span>`
          : `<span class="tenue" title="No suma en la actividad total">${esc(tipoNombre(t))} <b>${porTipo[t]}</b> · no cuenta</span>`).join('') : '<span class="tenue">Sin actividades</span>'}</div>
      </div>
      ${puedeRevisar ? `<button class="btn ${rev ? '' : 'primario'} rev-marcar" data-revisar="${m.id}">${rev ? '✓ Revisado · desmarcar' : 'Marcar como revisado'}</button>`
        : rev ? '<p class="txt-ok" style="margin:0 0 10px">✓ Revisado</p>' : ''}
      ${inacs.length ? `<div class="rev-avisos">${inacs.map(x => `<div>☾ <strong>${esc(TIPOS_INACTIVIDAD[x.tipo]?.nombre || 'Inactividad')}</strong>
        del ${new Date(x.desde + 'T00:00:00').toLocaleDateString('es-AR')} al ${new Date(x.hasta + 'T00:00:00').toLocaleDateString('es-AR')}
        · <a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">Ver aviso ↗</a></div>`).join('')}</div>` : ''}
      <h3 class="rev-sub">Desglose</h3>
      ${acts.length ? `<ul class="rev-acts">${acts.map(a => filaAct(a, m)).join('')}</ul>` : `<div class="vacio-chico">Sin actividades registradas en ${esc(txtPeriodo())}.</div>`}
      ${rech.length ? `<h3 class="rev-sub">Rechazadas <span class="tenue">(no suman)</span></h3><ul class="rev-acts">${rech.map(a => filaAct(a, m)).join('')}</ul>` : ''}`;
  }

  // Panel derecho: la actividad elegida en el desglose, con su información y lo que se puede hacer
  function pintarPanel() {
    const a = actividades.find(x => x.id === actSel);
    const p = $('#rev-panel');
    if (!a) { p.innerHTML = '<h3>Actividad</h3><div class="vacio-chico">Tocá una actividad del desglose para ver su información.</div>'; return; }
    const lista = ids => ids?.length ? ids.map(id => `<span class="chip-acomp">${esc(etiqueta(id))}</span>`).join(' ') : '<span class="tenue">—</span>';
    const acomp = (a.participantes || []).filter(id => id !== a.autor_miembro);
    const dato = (t, v) => `<div class="rev-dato"><span class="dato-etiqueta">${t}</span><div>${v}</div></div>`;
    p.innerHTML = `
      <div class="rev-panel-cab">${etiquetaTipoAct(a.tipo, nombreAct(a))}${a.rechazada ? '<span class="pastilla mal">Rechazada</span>' : ''}</div>
      ${dato('Fecha', `${esc(new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }))}${a.hora ? ' · ' + esc(a.hora) : ''}`)}
      ${dato('Cargada por', a.autor_miembro ? esc(etiqueta(a.autor_miembro)) : '—')}
      ${dato('Con', lista(acomp))}
      ${(a.ayudantes || []).length ? dato('Ayudantes', lista(a.ayudantes)) : ''}
      ${a.resultados?.pasaron?.length ? dato('Ingresaron', esc(textoResultado(a.resultados.pasaron))) : ''}
      ${a.resultados?.no_pasaron?.length ? dato('No ingresaron', esc(textoResultado(a.resultados.no_pasaron))) : ''}
      ${staffDe(a.resultados) ? dato('Staff', esc(staffDe(a.resultados))) : ''}
      ${a.resultados?.lugar ? dato('Lugar', esc(a.resultados.lugar)) : ''}
      ${a.resultados?.duracion ? dato('Duración', `${a.resultados.duracion} min`) : ''}
      ${a.resultados?.consistio ? dato('Consistió', `<span style="white-space:pre-wrap">${esc(a.resultados.consistio)}</span>`) : ''}
      ${a.resultados?.desempeno != null ? dato('Desempeño', `${esc(String(a.resultados.desempeno))}/10`) : ''}
      ${a.resultados?.observaciones ? dato('Observaciones', esc(a.resultados.observaciones)) : ''}
      ${a.notas ? dato(a.tipo.startsWith('try_') ? 'Observación' : 'Notas', `<span style="white-space:pre-wrap">${esc(a.notas)}</span>`) : ''}
      ${dato('Registrada el', a.creado_en ? esc(new Date(a.creado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })) : '—')}
      ${a.rechazada ? dato('Motivo del rechazo', a.rechazo_motivo ? esc(a.rechazo_motivo) : '<span class="tenue">Sin motivo</span>') : ''}
      <div class="rev-panel-acc">
        ${a.link ? `<a class="btn" href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Ver informe en Discord ↗</a>` : ''}
        ${puedeRevisar ? (a.rechazada ? `<button class="btn" data-restaurar="${a.id}">Restaurar actividad</button>`
          : `<button class="btn peligro" data-rechazar="${a.id}">Rechazar actividad</button>`) : ''}
      </div>
      ${puedeRevisar && !a.rechazada ? '<p class="ayuda" style="margin:0">Rechazar sirve para una actividad mal cargada o que no debe contar: deja de sumar en las planillas de todos los que figuran en ella.</p>' : ''}`;
  }

  function seleccionar(id) {
    seleccion = id; actSel = null;
    $$('#rev-miembros .rev-item').forEach(b => b.classList.toggle('activo', +b.dataset.id === id));
    $('#rev-miembros .rev-item.activo')?.scrollIntoView({ block: 'nearest' });
    history.replaceState(null, '', `#/revision?id=${id}`);
    pintarDetalle(); pintarPanel();
  }

  function pintarPeriodo() {
    $('#rev-anio').textContent = periodo.anio;
    $$('#rev-meses .mes').forEach(b => {
      const n = +b.dataset.mes;
      b.classList.toggle('activo', n === periodo.mes);
      b.classList.toggle('actual', periodo.anio === hoy.getFullYear() && n === hoy.getMonth() + 1);
    });
  }

  async function cargar() {
    pintarPeriodo();
    const desde = fechaISO(new Date(periodo.anio, periodo.mes - 1, 1)), hasta = fechaISO(new Date(periodo.anio, periodo.mes, 0));
    $('#rev-detalle').innerHTML = '<div class="vacio-chico">Cargando…</div>';
    const [acts, inacs, revs, ajs] = await Promise.all([api.listarActividadesEntre(desde, hasta, true), api.listarInactividadesEntre(desde, hasta),
      api.listarRevisados(periodo.anio, periodo.mes).catch(() => []), api.ajustesPlanilla(periodo.anio, periodo.mes).catch(() => [])]);
    actividades = acts; inactividades = inacs; revisados = new Set(revs.map(r => r.miembro_id)); ajustes = ajs;
    const ids = miembros.filter(m => CATS_REVISION.some(g => entraEnGrupoRev(g, m))).map(m => m.id);
    const total = vigentes().length, conAlguno = ids.filter(id => totalDe(id) > 0).length, rev = ids.filter(id => revisados.has(id)).length;
    $('#rev-resumen').textContent = `${total} actividad${total === 1 ? '' : 'es'} cargadas en ${txtPeriodo()} · ${conAlguno} de ${ids.length} con al menos una · ${rev} revisado${rev === 1 ? '' : 's'}`;
    if (actSel && !actividades.some(a => a.id === actSel)) actSel = null;
    pintarLista(); pintarDetalle(); pintarPanel();
  }

  async function marcar(id) {
    const nuevo = !revisados.has(id);
    try {
      await api.marcarRevisado(id, periodo.anio, periodo.mes, nuevo);
      nuevo ? revisados.add(id) : revisados.delete(id);
      pintarLista(); if (id === seleccion) pintarDetalle();
    } catch (e) { fallo(e); }
  }

  [miembros, tipos] = await Promise.all([api.listarMiembros(), api.listarTiposActividad()]);
  miembros = miembros.filter(m => m.activo);

  $$('[data-anio]', cont).forEach(b => b.onclick = () => { periodo = { anio: periodo.anio + +b.dataset.anio, mes: periodo.mes }; actSel = null; cargar().catch(fallo); });
  $('#rev-meses').onclick = ev => { const b = ev.target.closest('.mes'); if (!b) return; periodo = { anio: periodo.anio, mes: +b.dataset.mes }; actSel = null; cargar().catch(fallo); };
  $('#rev-buscar').oninput = ev => { filtro = ev.target.value; pintarLista(); pintarDetalle(); };
  $('#rev-buscar').onkeydown = ev => { if (ev.key === 'ArrowDown') { ev.preventDefault(); $('#rev-miembros').focus(); mover(1); } };
  $('#rev-miembros').onclick = ev => {
    const r = ev.target.closest('[data-revisar]'); if (r) { ev.stopPropagation(); return marcar(+r.dataset.revisar); }
    const b = ev.target.closest('.rev-item'); if (b) seleccionar(+b.dataset.id);
  };
  $('#rev-detalle').onclick = ev => {
    const r = ev.target.closest('[data-revisar]'); if (r) return marcar(+r.dataset.revisar);
    if (ev.target.closest('[data-sin-abrir]')) return;   // el link a Discord se abre sin tocar el panel
    const li = ev.target.closest('[data-act]'); if (!li) return;
    actSel = +li.dataset.act;
    $$('#rev-detalle [data-act]').forEach(x => x.classList.toggle('activa', x === li));
    pintarPanel();
    if (window.innerWidth <= 1300) $('#rev-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#rev-detalle').onkeydown = ev => { if (ev.key === 'Enter' && ev.target.matches('[data-act]')) ev.target.click(); };
  $('#rev-panel').onclick = async ev => {
    const rc = ev.target.closest('[data-rechazar]'), rs = ev.target.closest('[data-restaurar]');
    if (rc) {
      const a = actividades.find(x => x.id === +rc.dataset.rechazar);
      abrirModal('Rechazar actividad', `
        <form id="form-rechazo">
          <p style="margin:0 0 12px">${etiquetaTipoAct(a.tipo, nombreAct(a))} del ${esc(new Date(a.fecha + 'T00:00:00').toLocaleDateString('es-AR'))}.
            Deja de sumar en las planillas de ${(a.participantes || []).length + (a.ayudantes || []).length} persona${(a.participantes || []).length + (a.ayudantes || []).length === 1 ? '' : 's'}.</p>
          <label class="campo"><span>Motivo <small class="tenue">(opcional)</small></span><textarea name="motivo" maxlength="300" placeholder="Ej.: informe duplicado, no corresponde a este tipo, faltan pruebas…"></textarea></label>
          <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn peligro">Rechazar</button></div>
        </form>`, c => {
        $('[data-cancelar]', c).onclick = cerrarModal;
        $('#form-rechazo', c).onsubmit = async e2 => {
          e2.preventDefault();
          try { await api.rechazarActividad(a.id, e2.target.motivo.value.trim()); cerrarModal(); aviso('Actividad rechazada: ya no suma.'); await cargar(); } catch (er) { fallo(er); }
        };
      });
    }
    if (rs) {
      const a = actividades.find(x => x.id === +rs.dataset.restaurar);
      if (!await confirmar('Restaurar actividad', `"${nombreAct(a)}" vuelve a sumar en las planillas.`, 'Restaurar')) return;
      try { await api.restaurarActividad(a.id); aviso('Actividad restaurada.'); await cargar(); } catch (er) { fallo(er); }
    }
  };
  function mover(d) {
    const ids = $$('#rev-miembros .rev-item').map(b => +b.dataset.id);
    if (!ids.length) return;
    const i = ids.indexOf(seleccion);
    seleccionar(ids[Math.min(ids.length - 1, Math.max(0, (i < 0 ? 0 : i + d)))]);
  }
  $('#rev-miembros').onkeydown = ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); mover(ev.key === 'ArrowDown' ? 1 : -1); }
    if (ev.key === ' ' && puedeRevisar && seleccion) { ev.preventDefault(); marcar(seleccion); }
  };
  await cargar();
}

/* ============================================================ CAMBIOS DE NOMBRE
   Un buscador con desplegable. Solo se puede elegir a quien está en vigor: élites y de SGT en adelante activos en la
   Legión, o quien figura en la BU en el último mes registrado. Las planillas apuntan a la persona, así que muestran el
   nombre nuevo solas. La base anota cada cambio (cambios_nombre). */
async function vistaNombres(cont) {
  const [personas, plantel, cambios0, perfiles] = await Promise.all([api.listarPersonas(),
    api.listarPlantelBU(), api.listarCambiosNombre(), api.listarPerfiles().catch(() => [])]);
  if (!cont.isConnected) return;
  const hoy = new Date(), idsBU = idsBUDelMes(plantel, hoy.getFullYear(), hoy.getMonth() + 1);
  let cambios = cambios0, elegido = null, visibles = [], marcado = -1;
  const deLegion = m => !m.tropa && m.activo && esDeLegion(m);
  const lista = () => ordenarMiembros(personas.filter(m => deLegion(m) || idsBU.has(m.id)));
  const grupos = [['Legión', deLegion], ['Tropas de la BU', m => !deLegion(m)]];
  // Los élites que no llegan a Sargento se muestran por su especialización
  const rango = m => ELITES[m.elite] && indiceRango(m.grado) < indiceRango(RANGO_MIN_MIEMBROS) ? m.elite : m.grado || '—';
  const quien = uid => {
    const p = perfiles.find(x => x.id === uid), m = p && personas.find(x => x.id === p.miembro_id);
    return m ? `${m.grado} ${m.nombre}` : p?.nombre || '—';
  };
  // Según tu rango: hasta SGTM, de Subteniente en adelante · de Subteniente para arriba, de Capitán en adelante (la base lo vuelve a controlar)
  const esOficial = m => ['oficiales', 'comandantes'].includes(categoriaDeRango(m.grado));
  const puedoCambiar = m => estado.perfil.rango >= (esOficial(m) ? 5 : 4);
  cont.innerHTML = `<div class="nom-pagina">
    <section class="tarjeta nom-tarjeta">
      <header class="nom-cabecera"><span class="nom-icono">${iconoMenu('nombres')}</span>
        <div><h2>Cambiar un nombre</h2><p>El nombre nuevo se actualiza en toda la web, también en Actividad BU.</p></div></header>
      ${estado.perfil.rango >= 4 ? `<div class="campo"><span>Persona</span>
        <div class="nom-combo">
          <input class="entrada" id="nom-buscar" placeholder="Buscá por nombre o rango, o abrí la lista" autocomplete="off"
            role="combobox" aria-expanded="false" aria-controls="nom-opciones" aria-label="Persona">
          <button type="button" id="nom-abrir" tabindex="-1" aria-label="Ver todos">▾</button>
          <div class="nom-opciones" id="nom-opciones" role="listbox" hidden></div>
        </div></div>
      <form id="nom-form" hidden></form>` : '<p class="nom-bloqueado">Los nombres los pueden cambiar los oficiales, de Subteniente en adelante.</p>'}
    </section>
    <section class="tarjeta nom-tarjeta"><div class="nom-hist-cab"><h3>Últimos cambios</h3></div><div id="nom-cambios"></div></section></div>`;
  const buscar = $('#nom-buscar', cont), ops = $('#nom-opciones', cont), form = $('#nom-form', cont);
  const etiqueta = m => `${rango(m)} ${m.nombre}`;

  function pintarOpciones(texto) {
    const t = normNombreAsc(texto);
    const coinciden = lista().filter(m => puedoCambiar(m) && normNombreAsc(`${rango(m)} ${m.grado} ${m.nombre} ${antesDe(m).join(' ')} ${tieneNombreIconico(m) ? m.nombre_iconico : ''}`).includes(t));
    visibles = grupos.flatMap(([, es]) => coinciden.filter(es));
    marcado = t && visibles.length ? 0 : -1;
    ops.innerHTML = visibles.length ? grupos.map(([titulo, es]) => {
      const g = coinciden.filter(es);
      return g.length ? `<div class="nom-grupo">${titulo}</div>` + g.map(m => `<div class="nom-op" role="option" data-id="${m.id}">
        <span class="nom-rango">${esc(rango(m))}</span><span class="nom-nombre">${esc(m.nombre)}${tieneNombreIconico(m) ? ` <small class="tenue">(${esc(m.nombre_iconico)})</small>` : ''}${antesDe(m).length ? ` <small class="tenue">antes ${esc(antesDe(m).join(', '))}</small>` : ''}</span>
        ${idsBU.has(m.id) ? '<span class="etiqueta">BU</span>' : ''}</div>`).join('') : '';
    }).join('') : '<div class="vacio-chico">No hay nadie con ese nombre.</div>';
    marcar();
  }
  function marcar() {
    $$('.nom-op', ops).forEach(o => o.classList.toggle('marcada', +o.dataset.id === visibles[marcado]?.id));
    $('.nom-op.marcada', ops)?.scrollIntoView({ block: 'nearest' });
  }
  function abrir(texto) { pintarOpciones(texto); ops.hidden = false; buscar.setAttribute('aria-expanded', 'true'); }
  function cerrar() { ops.hidden = true; buscar.setAttribute('aria-expanded', 'false'); buscar.value = elegido ? etiqueta(elegido) : buscar.value; }
  function elegir(m) {
    elegido = m; cerrar();
    form.hidden = false;
    form.innerHTML = `<label class="campo"><span>Nombre nuevo</span>
        <input class="entrada" name="nombre" value="${esc(m.nombre)}" maxlength="60" required autocomplete="off"></label>
      <div class="nom-vista"><span>${esc(etiqueta(m))}</span> → <strong id="nom-vista"></strong></div>
      ${antesDe(m).length ? `<p class="nom-antes">Nombres anteriores: ${esc(antesDe(m).join(', '))}</p>` : ''}
      <div class="nom-pie">
        <button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Guardar</button></div>`;
    const ver = () => { $('#nom-vista', form).textContent = `${rango(m)} ${form.elements.nombre.value.replace(/\s+/g, ' ').trim()}`; };
    form.elements.nombre.oninput = ver; ver();
    form.elements.nombre.select();
  }
  function limpiar() { elegido = null; buscar.value = ''; form.hidden = true; form.innerHTML = ''; }

  pintarCambios();
  if (!buscar) return;   // sin permiso: solo el historial
  buscar.onfocus = () => { buscar.select(); abrir(elegido ? '' : buscar.value); };
  buscar.onclick = () => { if (ops.hidden) abrir(elegido ? '' : buscar.value); };
  buscar.oninput = () => { elegido = null; form.hidden = true; abrir(buscar.value); };
  buscar.onblur = () => cerrar();
  buscar.onkeydown = ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (ops.hidden) return abrir(elegido ? '' : buscar.value);
      marcado = Math.max(0, Math.min(visibles.length - 1, marcado + (ev.key === 'ArrowDown' ? 1 : -1))); marcar();
    } else if (ev.key === 'Enter') { ev.preventDefault(); if (!ops.hidden && visibles[marcado]) elegir(visibles[marcado]); }
    else if (ev.key === 'Escape') cerrar();
  };
  // mousedown: antes de que el buscador pierda el foco y se cierre la lista
  ops.onmousedown = ev => ev.preventDefault();
  ops.onclick = ev => { const o = ev.target.closest('.nom-op'); if (o) elegir(personas.find(m => m.id === +o.dataset.id)); };
  $('#nom-abrir', cont).onmousedown = ev => { ev.preventDefault(); if (!ops.hidden) return cerrar(); buscar.focus(); if (ops.hidden) abrir(''); };

  form.onclick = ev => { if (ev.target.closest('[data-cancelar]')) limpiar(); };
  form.onsubmit = async ev => {
    ev.preventDefault();
    const m = elegido; if (!m) return;
    const nombre = form.elements.nombre.value.replace(/\s+/g, ' ').trim();
    if (!nombre) return aviso('Escribí el nombre nuevo.', 'error');
    if (nombre === m.nombre) return aviso('Es el nombre que ya tiene.', 'error');
    const otro = personas.find(x => x.id !== m.id && x.activo && normNombreAsc(x.nombre) === normNombreAsc(nombre));
    if (otro && !await confirmar('Nombre repetido', `Ya está ${otro.grado} ${otro.nombre}. Con dos personas con el mismo nombre, los informes pueden quedar dudosos. ¿Cambiarlo igual?`, 'Cambiar')) return;
    const boton = $('.btn.primario', form); boton.disabled = true;
    try {
      const antes = m.nombre;
      await api.cambiarNombre(m, nombre);
      m.nombres_anteriores = [antes, ...antesDe(m).filter(x => x !== antes && x !== nombre)].slice(0, 2);   // igual que la base
      m.nombre = nombre;
      aviso(`${antes} ahora es ${nombre}.${idsBU.has(m.id) ? ' También en Actividad BU.' : ''}`);
      limpiar();
      cambios = await api.listarCambiosNombre();
      if (cont.isConnected) pintarCambios();
    } catch (e) { boton.disabled = false; fallo(e); }
  };
  function pintarCambios() {
    $('#nom-cambios', cont).innerHTML = cambios.length ? cambios.slice(0, 30).map(x => `<div class="nom-cambio">
        <div><span class="tenue">${esc(x.grado)}</span> <s>${esc(x.anterior)}</s> → <strong>${esc(x.nuevo)}</strong></div>
        <small class="tenue">${esc(quien(x.cambiado_por))} · ${new Date(x.cambiado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })}</small></div>`).join('')
      : '<div class="vacio-chico">Todavía no hay cambios.</div>';
  }
}
// Los últimos 2 nombres que tuvo una persona (el más nuevo primero)
const antesDe = m => m.nombres_anteriores || [];
const tieneNombreIconico = m => !!m.nombre_iconico && m.nombre_iconico !== 'No';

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

/* ---------- Herramienta de ascensos → Actividad BU
   Al verificar una revisión, cada Registro de Misión suma +1 en "Misiones" y cada Registro de Entrenamiento BU
   suma +1 en "Ent. BU participante" a los participantes que están en la BU (de soldado a mariscal).
   Los nombres se anotan "NombreClon (icónico o Jedi)": se busca por el nombre clon y el paréntesis desempata.
   En un Entrenamiento BU, el nombre que no coincide queda como petición en Actividad BU (ver planBU). */
const esTituloBU = t => /\bBU\b|BLACK\s*-?\s*OUT/i.test(letrasPlanasAsc(t));
// Fecha de un mensaje de Discord a partir de su link (el id del mensaje lleva la fecha adentro)
function fechaDeLinkDiscord(link) {
  const m = /\/(\d{15,22})\/?$/.exec(String(link || '').trim());
  if (!m) return null;
  try { const d = new Date(Number(BigInt(m[1]) >> 22n) + 1420070400000); return isNaN(d) ? null : d; } catch { return null; }
}
const planoNombre = s => normNombreAsc(s).replace(/[^a-z0-9]/g, '');
// Quién figura en la BU en un mes: su planilla o, si no tiene, la última anterior
function idsBUDelMes(plantel, anio, mes) {
  const k = anio * 100 + mes;
  const ult = plantel.reduce((u, r) => { const x = r.anio * 100 + r.mes; return x <= k && x > u ? x : u; }, 0);
  return new Set(plantel.filter(r => r.anio * 100 + r.mes === ult).map(r => r.miembro_id));
}
// { id } si coincide con un miembro de la BU · si no, { candidatos } con los posibles ({} si no hay). repetido: coincide con varios de la BU.
// Un nombre anterior no suma solo: queda como petición, con esa persona como posible (anterior: true).
function identificarPersonaBU(l, personas, idsBU) {
  const n = planoNombre(l.nombre), alias = planoNombre(l.alias);
  if (!n) return {};
  let exactos = personas.filter(p => planoNombre(p.nombre) === n);
  if (!exactos.length) exactos = personas.filter(p => planoNombre(p.nombre_iconico) === n || planoNombre(p.nombre_jedi) === n);
  if (exactos.length > 1 && alias) {
    const conAlias = exactos.filter(p => planoNombre(p.nombre_iconico) === alias || planoNombre(p.nombre_jedi) === alias);
    if (conAlias.length) exactos = conAlias;
  }
  if (exactos.length > 1) {
    const mismoRango = exactos.filter(p => normRango(p.grado) === normRango(l.grado));
    if (mismoRango.length) exactos = mismoRango;
  }
  if (exactos.length === 1) return idsBU.has(exactos[0].id) ? { id: exactos[0].id } : { candidatos: [exactos[0].id] };
  if (exactos.length > 1) {
    const enBU = exactos.filter(p => idsBU.has(p.id));
    return enBU.length === 1 ? { id: enBU[0].id } : { candidatos: (enBU.length ? enBU : exactos).map(p => p.id), repetido: enBU.length > 1 };
  }
  const viejos = personas.filter(p => idsBU.has(p.id) && antesDe(p).some(x => planoNombre(x) === n)).map(p => p.id);
  if (viejos.length) return { candidatos: viejos, anterior: true };
  // Sin coincidencia exacta: ¿se parece a alguien de la BU? (mal escrito, abreviado)
  const parecidos = personas.filter(p => idsBU.has(p.id)).filter(p => {
    const b = planoNombre(p.nombre); if (!b) return false;
    const corto = n.length <= b.length ? n : b, largo = n.length <= b.length ? b : n;
    return (corto.length >= 4 && largo.startsWith(corto)) || (Math.min(n.length, b.length) >= 3 && distanciaNombres(n, b) <= (Math.min(n.length, b.length) >= 7 ? 2 : 1));
  });
  return parecidos.length ? { candidatos: parecidos.map(p => p.id) } : {};
}
// Qué suma y qué queda como petición en la BU según los informes de una revisión (Misión y Entrenamiento BU).
//  * Misión: solo suma a quien coincide con un miembro de la BU; si coincide con un nombre anterior queda como petición y el resto se ignora.
//  * Entrenamiento BU: participa solo gente de la BU, así que el que no coincide queda como petición.
// resultado: la lista de la revisión; si ahí se confirmó que un nombre viejo es de alguien (era), suma directo a esa persona.
function planBU(informes, { personas, plantel }, porDefecto, resultado = []) {
  const efectos = [], pendientes = [], era = new Map(resultado.flatMap(p => p.era || []).map(x => [x.n, x.id]));
  let informesBU = 0;
  for (const inf of informes || []) {
    const leido = leerInformeAscenso(inf.texto);
    const columna = ACTIVIDADES_ASC[actividadInforme(inf)]?.bu;
    if (!columna) continue;
    informesBU++;
    const fecha = fechaInforme(inf, porDefecto);
    const anio = fecha.getFullYear(), mes = fecha.getMonth() + 1;
    const idsBU = idsBUDelMes(plantel, anio, mes), usados = new Set(), pedidos = new Set();
    for (const l of leido.lineas) {
      let r = identificarPersonaBU(l, personas, idsBU);
      const confirmado = era.get(planoNombre(l.nombre));
      if (!r.id && idsBU.has(confirmado)) r = { id: confirmado };
      if (r.id) { if (!usados.has(r.id)) { usados.add(r.id); efectos.push({ miembro_id: r.id, anio, mes, columna }); } continue; }
      if (columna === 'misiones' && !r.repetido && !r.anterior) continue;
      const k = planoNombre(l.nombre);
      if (pedidos.has(k)) continue;
      pedidos.add(k);
      pendientes.push({ informe: inf.titulo || leido.titulo || '', link: inf.link || '', columna, anio, mes,
        linea: `${l.grado} ${l.nombre}${l.alias ? ` (${l.alias})` : ''}`, nombre: l.nombre, grado: l.grado, alias: l.alias || '', candidatos: r.candidatos || [] });
    }
  }
  return { efectos, pendientes, informesBU };
}
const datosBU = async () => {
  const [personas, plantel] = await Promise.all([api.listarPersonas(), api.listarPlantelBU()]);
  return { personas, plantel };
};
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
// "2 misiones · 1 entrenamiento BU" a partir de { misiones, ent_bu_part }
const textoActBU = por => [por.misiones && plural(por.misiones, 'misión', 'misiones'), por.ent_bu_part && plural(por.ent_bu_part, 'entrenamiento BU', 'entrenamientos BU')].filter(Boolean).join(' · ');
// Agrupa por nombre las peticiones: [{ nombre, grado, items, por: { misiones, ent_bu_part }, candidatos }]
function agruparPeticiones(lista) {
  const g = new Map();
  for (const x of lista) {
    const k = planoNombre(x.nombre);
    if (!g.has(k)) g.set(k, { k, nombre: x.nombre, grado: x.grado, items: [], por: {}, candidatos: [] });
    const p = g.get(k);
    p.grado = x.grado || p.grado; p.items.push(x); p.por[x.columna] = (p.por[x.columna] || 0) + 1;
    for (const id of x.candidatos || []) if (!p.candidatos.includes(id)) p.candidatos.push(id);
  }
  return [...g.values()];
}
// Actividad BU de una revisión, en palabras: a quiénes se suma (o se sumó) y qué nombres quedan para revisar
function textoBU(efectos, pendientes, personas, verificada) {
  if (!efectos.length && !pendientes.length) return '';
  const porId = new Map(personas.map(p => [p.id, p])), g = new Map();
  for (const e of efectos) { if (!g.has(e.miembro_id)) g.set(e.miembro_id, {}); const x = g.get(e.miembro_id); x[e.columna] = (x[e.columna] || 0) + 1; }
  const filas = [...g].map(([id, por]) => ({ p: porId.get(id) || { grado: '', nombre: 'Desconocido' }, por })).sort((a, b) => compararRango(a.p, b.p));
  const lista = xs => xs.map(({ p, por }) => `<b>${esc(p.grado)} ${esc(p.nombre)}</b> <span class="tenue">(${esc(textoActBU(por))})</span>`).join(', ');
  return `<div class="asc-bu">
    ${filas.length ? `<p>${verificada ? 'Se cargaron' : 'Se están cargando'} actividades para la subdivisión <strong>Blackout Unit</strong> a: ${lista(filas)}.</p>` : ''}
    ${pendientes.length ? `<p class="asc-bu-pet">Los siguientes nombres no coincidieron con un miembro de la BU y están para revisar: ${lista(agruparPeticiones(pendientes).map(p => ({ p, por: p.por })))}.</p>` : ''}
  </div>`;
}
// Calcula y guarda lo que una revisión verificada suma en la BU. Devuelve { sumados, texto }.
async function aplicarBUAscenso(rev) {
  const { efectos, pendientes } = planBU(rev.informes, await datosBU(), new Date(rev.creado_en || Date.now()), rev.resultado);
  const sumados = await api.aplicarBURevision(rev.id, efectos, pendientes);
  const nPet = agruparPeticiones(pendientes).length;
  const texto = (sumados || nPet)
    ? `Actividad BU: ${plural(sumados, 'actividad sumada', 'actividades sumadas')}` + (nPet ? ` y ${plural(nPet, 'nombre quedó', 'nombres quedaron')} como petición.` : '.')
    : '';
  return { sumados, texto };
}

async function vistaAscensos(cont) {
  const idRev = +(estado.params?.get('id') || 0);
  const [miembros, perfiles] = await Promise.all([api.listarPersonas().catch(() => []), api.listarPerfiles().catch(() => [])]);
  const porNombre = new Map(miembros.map(m => [normNombreAsc(m.nombre), m]));
  const autor = uid => {
    const p = perfiles.find(x => x.id === uid); if (!p) return '—';
    const m = miembros.find(x => x.id === p.miembro_id);
    return m ? `${m.grado} ${m.nombre}` : p.nombre;
  };
  const fechaHora = f => f ? new Date(f).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '';
  if (idRev) return detalleRevisionAscenso(cont, idRev, { porNombre, autor, fechaHora });

  const pestana = estado.params?.get('ver') || 'nueva';
  const revisiones = await api.listarRevisionesAscenso();
  const sinVerificar = revisiones.filter(r => r.estado === 'borrador'), verificadas = revisiones.filter(r => r.estado === 'verificada');
  cont.innerHTML = `
    <div class="pestanas-vista">
      <a href="#/ascensos" class="${pestana === 'nueva' ? 'activa' : ''}">Nueva revisión</a>
      <a href="#/ascensos?ver=pendientes" class="${pestana === 'pendientes' ? 'activa' : ''}">Sin verificar <span class="etiqueta">${sinVerificar.length}</span></a>
      <a href="#/ascensos?ver=historial" class="${pestana === 'historial' ? 'activa' : ''}">Historial de ascensos <span class="etiqueta">${verificadas.length}</span></a>
    </div>
    <div id="asc-cuerpo"></div>`;
  alSalir(cont, api.suscribir('ascensos_revisiones', () => { if (pestana !== 'nueva' && $('#modal-fondo').hidden) navegar(); }));

  if (pestana !== 'nueva') {
    const lista = pestana === 'pendientes' ? sinVerificar : verificadas;
    $('#asc-cuerpo').innerHTML = lista.length ? `<div class="envoltorio-tabla"><table class="datos tabla-vista asc-revisiones"><thead><tr>
        <th data-ancho-min="180" data-sin-cortar>Revisión</th><th>Cuenta a</th><th class="num">Personas</th><th class="num">Informes</th>
        <th data-ancho-min="140">Cargada por</th><th>Guardada</th>${pestana === 'historial' ? '<th data-ancho-min="140">Verificada por</th><th>Verificada</th>' : '<th>Última edición</th>'}
      </tr></thead><tbody>${lista.map(r => `<tr class="fila-link" data-ir="${r.id}">
        <td class="v-nombre"><a href="#/ascensos?id=${r.id}">${esc(r.titulo || `Revisión #${r.id}`)}</a></td>
        <td>${esc(REVISIONES_ASCENSO[r.revision]?.titulo || r.revision)}</td>
        <td class="num">${(r.resultado || []).length}</td><td class="num">${(r.informes || []).length}</td>
        <td>${esc(autor(r.creado_por))}</td><td class="tenue">${fechaHora(r.creado_en)}</td>
        ${pestana === 'historial' ? `<td>${esc(autor(r.verificado_por))}</td><td class="tenue">${fechaHora(r.verificado_en)}</td>` : `<td class="tenue">${haceCuanto(r.actualizado_en)}</td>`}
      </tr>`).join('')}</tbody></table></div>`
      : `<div class="vacio">${pestana === 'pendientes' ? 'No hay revisiones esperando verificación.' : 'Todavía no hay revisiones verificadas.'}</div>`;
    $('#asc-cuerpo').onclick = ev => { const tr = ev.target.closest('[data-ir]'); if (tr && !ev.target.closest('a')) location.hash = `#/ascensos?id=${tr.dataset.ir}`; };
    return;
  }

  /* ---------- Nueva revisión: cargar informes */
  const plantelBU = await api.listarPlantelBU().catch(() => []);
  if (!cont.isConnected) return;
  // cuenta = qué se contabiliza en el próximo informe (queda marcado hasta que se cambie)
  let datos = { cuenta: ['soldados'], informes: [] };
  try { const g = JSON.parse(localStorage.getItem(CLAVE_ASCENSOS)); if (g && Array.isArray(g.informes)) datos = { ...datos, ...g }; } catch {}
  const guardarLocal = () => { try { localStorage.setItem(CLAVE_ASCENSOS, JSON.stringify(datos)); } catch {} };
  let orden = { id: 'actividades', dir: -1 };

  $('#asc-cuerpo').innerHTML = `
    <div class="ascensos">
      <section class="tarjeta asc-carga">
        <h3>Cargar informe</h3>
        <p class="tenue" style="margin:2px 0 14px">Copiá y pegá el mensaje del informe tal cual está en Discord: del título salen la actividad y la fecha, y de la lista los participantes. Repetí con cada informe y al final guardá la revisión.</p>
        <details class="asc-glosario"><summary>Títulos que reconoce la web</summary>
          <div class="envoltorio-tabla"><table class="datos tabla-vista"><thead><tr><th>Título del informe</th><th>Actividad</th><th>En ascensos cuenta como</th><th>En Actividad BU</th></tr></thead>
            <tbody>${Object.values(ACTIVIDADES_ASC).map(a => `<tr><td class="v-nombre">${esc(a.titulo)}</td><td>${esc(ACTIVIDADES_ASC[a.como]?.nombre || a.nombre)}</td><td>${esc(TIPOS_INFORME_ASC[a.tipo].nombre)}</td><td>${a.bu ? esc(NOMBRE_COL_BU[a.bu]) : '–'}</td></tr>`).join('')}</tbody></table></div></details>
        <div class="campo"><span>Contabilizar de este informe</span>
          <div class="asc-cuenta">${Object.entries(GRUPOS_ASCENSO).map(([k, g]) => `
            <label class="asc-check"><input type="checkbox" name="cuenta" value="${k}" ${datos.cuenta.includes(k) ? 'checked' : ''}>
              <span><strong>${esc(g.titulo)}</strong><small>${esc(g.rangos().join(', '))}</small></span></label>`).join('')}
            <small class="tenue">Queda marcado para los próximos informes hasta que lo cambies. Sargento en adelante nunca cuenta.</small></div>
        </div>
        <label class="campo"><span>Link del informe en Discord</span>
          <input id="asc-link" type="url" class="mono" placeholder="https://discord.com/channels/…">
          <small class="ayuda-campo">El link de este mismo informe: clic derecho en el mensaje → Copiar enlace del mensaje.</small></label>
        <label class="campo"><span>Mensaje del informe</span>
          <textarea id="asc-texto" class="mono" spellcheck="false" placeholder="Pegá acá el mensaje completo del informe, con su título: REGISTRO DE … [LUGAR | FECHA]"></textarea></label>
        <div class="asc-previa" id="asc-previa"></div>
        <div class="asc-botones">
          <button class="btn primario" id="asc-agregar">+ Agregar informe</button>
          <span class="tenue" style="font-size:12.5px">Participantes: un rango y un nombre por renglón. "Líder / 1ero al mando" o "Sub-Líder / 2do al mando" marcan el rol (no suman actividades, suman liderazgos).</span>
        </div>
      </section>
      <section class="tarjeta">
        <div class="asc-cab"><h3>Informes cargados <span class="etiqueta" id="asc-n">0</span></h3>
          <button class="btn chico peligro" id="asc-vaciar">Vaciar todo</button></div>
        <div id="asc-informes"></div>
      </section>
      <section id="asc-resultado"></section>
    </div>`;

  const marcados = () => $$('input[name=cuenta]:checked', cont).map(x => x.value);
  const opcionesTipo = sel => (sel ? '' : '<option value="">— Elegí la actividad —</option>')
    + Object.entries(ACTIVIDADES_ASC).filter(([, t]) => !t.como).map(([k, t]) => `<option value="${k}" ${k === visibleAsc(sel) ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('');
  let tipoManual = '';   // actividad elegida a mano en la vista previa (si el título no está en el glosario)
  // Quiénes del informe suman en Actividad BU (solo Misión y Entrenamiento BU)
  function previaBU(act, inf, link) {
    const col = ACTIVIDADES_ASC[act]?.bu;
    if (!col) return '';
    const f = fechaInforme({ titulo: inf.titulo, link }), ids = idsBUDelMes(plantelBU, f.getFullYear(), f.getMonth() + 1);
    const suman = new Map(), dudosos = [];
    for (const l of inf.lineas) {
      const r = identificarPersonaBU(l, miembros, ids);
      if (r.id) suman.set(r.id, miembros.find(m => m.id === r.id)?.nombre || l.nombre);
      else if (col !== 'misiones' || r.repetido || r.anterior) dudosos.push(l.nombre);
    }
    return `<div><span class="dato-etiqueta">Actividad BU</span> ${esc(NOMBRE_COL_BU[col])}, ${MESES[f.getMonth()]} ${f.getFullYear()}: <strong>${suman.size}</strong> suman al verificar${suman.size ? ` <span class="tenue">(${esc([...suman.values()].join(', '))})</span>` : ''}${
      dudosos.length ? ` · <span class="asc-error">${dudosos.length} como petición: ${esc(dudosos.join(', '))}</span>` : ''}</div>`;
  }
  function previa() {
    const t = $('#asc-texto').value;
    if (!t.trim()) { $('#asc-previa').innerHTML = ''; return; }
    const inf = leerInformeAscenso(t), rangos = rangosDeGrupos(marcados());
    const si = inf.lineas.filter(l => rangos.has(normRango(l.grado))), no = inf.lineas.filter(l => !rangos.has(normRango(l.grado)));
    const lid = si.filter(l => l.rol === 'lider'), sub = si.filter(l => l.rol === 'sub');
    const act = tipoManual || inf.actividad, lf = lugarFechaDeTitulo(inf.titulo);
    $('#asc-previa').innerHTML = `
      <div class="asc-previa-cab"><span class="dato-etiqueta">Título</span> <strong>${esc(inf.titulo || '—')}</strong></div>
      <div class="asc-previa-cab"><span class="dato-etiqueta">Actividad</span>
        <select class="entrada mini" id="asc-tipo" style="width:auto">${opcionesTipo(act)}</select>
        ${act ? `<span class="tenue">cuenta como ${esc(TIPOS_INFORME_ASC[ACTIVIDADES_ASC[act].tipo].nombre)}</span>` : ''}
        ${inf.actividad ? '' : '<span class="asc-error">El título no está en el glosario: corregilo o elegí la actividad</span>'}</div>
      <div class="asc-previa-cab"><span class="dato-etiqueta">Lugar</span> ${esc(lf.lugar || '—')} <span class="dato-etiqueta">Fecha</span>
        ${lf.fecha ? esc(fechaCorta(lf.fecha)) : '<span class="asc-error">no se entiende en el título: se usa la del link</span>'}</div>
      <div><strong>${si.length}</strong> cuentan${lid.length ? ` · líder: ${esc(lid.map(l => l.nombre).join(', '))}` : ''}${sub.length ? ` · sublíder: ${esc(sub.map(l => l.nombre).join(', '))}` : ''}
        ${si.length ? `<span class="tenue">(${esc(si.map(l => `${l.grado} ${l.nombre}`).join(', '))})</span>` : ''}</div>
      ${no.length ? `<div class="tenue">${no.length} no cuentan por rango: ${esc(no.map(l => `${l.grado} ${l.nombre}`).join(', '))}</div>` : ''}
      ${inf.noLeidas.length ? `<div class="asc-error">${inf.noLeidas.length} renglón${inf.noLeidas.length === 1 ? '' : 'es'} de participantes sin rango reconocible: ${esc(inf.noLeidas.join(' · '))}</div>` : ''}
      ${previaBU(act, inf, $('#asc-link').value)}`;
    $('#asc-tipo').onchange = ev => { tipoManual = ev.target.value; previa(); };
  }
  function pintarInformes() {
    $('#asc-n').textContent = datos.informes.length;
    $('#asc-vaciar').hidden = !datos.informes.length;
    $('#asc-informes').innerHTML = datos.informes.length ? `<ol class="asc-lista">${datos.informes.map((inf, i) => {
      const { lineas, noLeidas } = leerInformeAscenso(inf.texto), rangos = rangosDeGrupos(inf.cuenta);
      const si = lineas.filter(l => rangos.has(normRango(l.grado))), lid = si.find(l => l.rol === 'lider'), sub = si.filter(l => l.rol === 'sub');
      return `<li data-i="${i}"><div class="asc-inf">
          <strong>${esc(inf.titulo || `Informe ${i + 1}`)}</strong>
          <span class="tenue">${si.length} cuentan de ${lineas.length}${lid ? ` · líder ${esc(lid.nombre)}` : ''}${sub.length ? ` · sublíder ${esc(sub.map(l => l.nombre).join(', '))}` : ''}${noLeidas.length ? ` · <span class="asc-error">${noLeidas.length} sin leer</span>` : ''}
            · <a href="${esc(inf.link)}" target="_blank" rel="noopener noreferrer">Informe ↗</a></span>
          <span class="asc-inf-opciones">
            <select class="entrada mini" data-tipo-inf style="width:auto">${opcionesTipo(actividadInforme(inf))}</select>
            ${Object.entries(GRUPOS_ASCENSO).map(([k, g]) => `<label class="asc-check-mini"><input type="checkbox" data-cuenta-inf="${k}" ${inf.cuenta.includes(k) ? 'checked' : ''}> ${esc(g.titulo)}</label>`).join('')}
          </span></div>
        <button class="btn-link" data-ver="${i}">Ver</button><button class="btn-link peligro" data-quitar="${i}">Quitar</button></li>`;
    }).join('')}</ol>` : '<div class="vacio-chico">Todavía no agregaste informes.</div>';
  }
  function pintarResultado() {
    if (!datos.informes.length) { $('#asc-resultado').innerHTML = ''; return; }
    const lista = recontarAscenso(datos.informes);
    ordenarPersonasAsc(lista, orden);
    const grupos = [...new Set(datos.informes.flatMap(x => x.cuenta))];
    const tituloDef = `Revisión ${textoGrupos(Object.keys(GRUPOS_ASCENSO).filter(g => grupos.includes(g)))} · ${new Date().toLocaleDateString('es-AR')}`;
    $('#asc-resultado').innerHTML = resumenAscenso(lista, datos.informes.length) + `
      <div class="envoltorio-tabla">${tablaAscenso(lista, datos.informes, orden, porNombre)}</div>
      <section class="tarjeta asc-guardar">
        <div><h3>Guardar revisión</h3>
          <p class="tenue">Queda pública como <strong>sin verificar</strong>. Ahí cualquiera puede corregir nombres repetidos o mal escritos antes de verificarla.</p></div>
        <div class="asc-guardar-form">
          <input class="entrada" id="asc-nombre-rev" maxlength="120" value="${esc(datos.tituloRev || tituloDef)}">
          <button class="btn primario" id="asc-guardar">Guardar revisión</button>
        </div>
      </section>`;
    $('#asc-resultado tbody').onclick = alternarInformes;
    $('#asc-resultado thead').onclick = ev => {
      const t = ev.target.closest('[data-orden]'); if (!t) return;
      orden = siguienteOrdenAsc(orden, t.dataset.orden); pintarResultado();
    };
    $('#asc-nombre-rev').oninput = ev => { datos.tituloRev = ev.target.value; guardarLocal(); };
    $('#asc-guardar').onclick = async ev => {
      ev.target.disabled = true;
      try {
        const r = await api.crearRevisionAscenso({ titulo: $('#asc-nombre-rev').value.trim() || tituloDef,
          revision: grupos.includes('cabos') ? 'tropa' : 'soldados', informes: datos.informes, resultado: lista });
        datos = { cuenta: datos.cuenta, informes: [] }; guardarLocal();
        aviso('Revisión guardada. Ahora falta verificarla.');
        location.hash = `#/ascensos?id=${r.id}`;
      } catch (e) { fallo(e); ev.target.disabled = false; }
    };
  }
  const todo = () => { pintarInformes(); pintarResultado(); previa(); };
  $('#asc-texto').oninput = () => { tipoManual = ''; previa(); };
  $('#asc-link').oninput = () => previa();
  $$('input[name=cuenta]', cont).forEach(c => c.onchange = () => {
    if (!marcados().length) { c.checked = true; return aviso('Marcá al menos Soldados o Cabos.', 'error'); }
    datos.cuenta = marcados(); guardarLocal(); previa();
  });
  $('#asc-agregar').onclick = () => {
    const texto = $('#asc-texto').value.trim(), link = $('#asc-link').value.trim();
    if (!texto) return aviso('Pegá el mensaje del informe.', 'error');
    if (!RE_DISCORD.test(link)) return aviso('Poné el link del mensaje del informe en Discord (https://discord.com/channels/…).', 'error');
    if (datos.informes.some(x => x.link === link)) return aviso('Ese informe ya está cargado (mismo link).', 'error');
    const inf = leerInformeAscenso(texto);
    if (!inf.lineas.length) return aviso('No se encontraron participantes. Tienen que estar como <SDO2 Taitus>, uno por renglón.', 'error');
    const elegida = $('#asc-tipo')?.value;
    const actividad = !elegida || elegida === visibleAsc(inf.actividad) ? inf.actividad : elegida;
    if (!actividad) return aviso('El título del informe no está en el glosario: corregilo o elegí la actividad.', 'error');
    const tipo = ACTIVIDADES_ASC[actividad].tipo;
    const cuenta = marcados();
    datos.informes.push({ titulo: inf.titulo || `Informe ${datos.informes.length + 1}`, link, actividad, tipo, cuenta, texto });
    guardarLocal();
    $('#asc-texto').value = ''; $('#asc-link').value = ''; tipoManual = '';
    const rangos = rangosDeGrupos(cuenta), n = inf.lineas.filter(l => rangos.has(normRango(l.grado))).length;
    aviso(`${nombreActAsc(actividad)} agregado: ${n} participante${n === 1 ? '' : 's'} cuentan.`);
    todo(); $('#asc-texto').focus();
  };
  $('#asc-informes').onclick = ev => {
    const q = ev.target.closest('[data-quitar]'), v = ev.target.closest('[data-ver]');
    if (q) { datos.informes.splice(+q.dataset.quitar, 1); guardarLocal(); todo(); }
    if (v) verInformesAscenso([datos.informes[+v.dataset.ver]]);
  };
  $('#asc-informes').onchange = ev => {
    const li = ev.target.closest('[data-i]'); if (!li) return;
    const inf = datos.informes[+li.dataset.i];
    if (ev.target.dataset.tipoInf !== undefined && ev.target.value) { inf.actividad = ev.target.value; inf.tipo = ACTIVIDADES_ASC[inf.actividad].tipo; }
    if (ev.target.dataset.cuentaInf) {
      const k = ev.target.dataset.cuentaInf;
      const nueva = ev.target.checked ? [...new Set([...inf.cuenta, k])] : inf.cuenta.filter(x => x !== k);
      if (!nueva.length) { ev.target.checked = true; return aviso('Cada informe tiene que contar al menos Soldados o Cabos.', 'error'); }
      inf.cuenta = Object.keys(GRUPOS_ASCENSO).filter(g => nueva.includes(g));
    }
    guardarLocal(); pintarInformes(); pintarResultado();
  };
  $('#asc-vaciar').onclick = async () => {
    if (!await confirmar('Vaciar informes', `¿Quitar los ${datos.informes.length} informes cargados? El recuento se borra.`, 'Vaciar')) return;
    datos = { cuenta: datos.cuenta, informes: [] }; guardarLocal(); todo();
  };
  todo();
}

/* ---------- piezas compartidas */
function ordenarPersonasAsc(lista, orden) {
  const val = (p, id) => id === 'nombre' ? normNombreAsc(p.nombre) : id === 'grado' ? RANGOS_NORM.indexOf(normRango(p.grado))
    : id.startsWith('t_') ? +p.por?.[id.slice(2)] || 0 : +p[id] || 0;
  return lista.sort((a, b) => { const x = val(a, orden.id), y = val(b, orden.id); return ((x > y) - (x < y)) * orden.dir || normNombreAsc(a.nombre).localeCompare(normNombreAsc(b.nombre)); });
}
const siguienteOrdenAsc = (orden, id) => orden.id !== id ? { id, dir: ['nombre', 'grado'].includes(id) ? 1 : -1 } : { id, dir: -orden.dir };
function resumenAscenso(lista, nInformes) {
  const tot = k => lista.reduce((s, p) => s + (+p[k] || 0), 0);
  const t = (n, txt) => `<div class="tarjeta resumen-vista"><div class="dato-grande">${n}</div><div class="dato-etiqueta">${txt}</div></div>`;
  return `<div class="rejilla resumen-hoja">${t(nInformes, 'Informes')}${t(lista.length, 'Personas')}
    ${t(tot('actividades'), 'Actividades')}${t(tot('lider'), 'Liderazgos')}${t(tot('sub'), 'Subliderazgos')}</div>`;
}
// En qué informes figura una persona: el botón de su fila y la fila que se despliega (actividad, fecha y link de cada uno)
const celdaInformes = (p, abierto) => p.informes?.length
  ? `<button type="button" class="asc-ver-en" data-ver-en aria-expanded="${!!abierto}">${plural(p.informes.length, 'informe', 'informes')} <i>▾</i></button>` : '<span class="tenue">—</span>';
function filaInformes(p, informes, columnas, abierto) {
  if (!p.informes?.length) return '';
  const item = i => {
    const inf = informes[i]; if (!inf) return '';
    const f = inf.titulo || inf.link ? fechaInforme(inf, null) : null, sinFecha = !lugarFechaDeTitulo(inf.titulo).fecha && !fechaDeLinkDiscord(inf.link);
    const { lugar } = lugarFechaDeTitulo(inf.titulo);
    return `<li><strong>${esc(nombreActAsc(actividadInforme(inf)) || inf.titulo || `Informe ${i + 1}`)}</strong>
      ${inf.link ? `<a href="${esc(inf.link)}" target="_blank" rel="noopener noreferrer">${esc(inf.link)}</a>` : '<span class="tenue">Sin link</span>'}
      <span class="tenue">${f && !sinFecha ? esc(f.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })) : 'Sin fecha'}${lugar ? ` · ${esc(lugar)}` : ''}</span></li>`;
  };
  return `<tr class="asc-en" ${abierto ? '' : 'hidden'}><td colspan="${columnas}"><ul>${[...p.informes].sort((a, b) => a - b).map(item).join('')}</ul></td></tr>`;
}
// Abre o cierra los informes de la fila del botón tocado; devuelve el estado (null si no se tocó ese botón)
function alternarInformes(ev) {
  const b = ev.target.closest('[data-ver-en]'); if (!b) return null;
  const fila = b.closest('tr').nextElementSibling, abierto = fila.hidden;
  fila.hidden = !abierto; b.setAttribute('aria-expanded', abierto);
  return abierto;
}
function tablaAscenso(lista, informes, orden, porNombre) {
  const tipos = tiposUsadosAsc(lista);
  const th = (id, t, num) => `<th class="${num ? 'num' : ''} ${orden?.id === id ? 'ordenada' : ''}" data-orden="${id}" ${id === 'nombre' ? 'data-ancho-min="150" data-sin-cortar' : ''}>${t}${orden?.id === id ? (orden.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`;
  const n = v => `<td class="num ${+v ? '' : 'cero'}">${+v || '–'}</td>`;
  return `<table class="datos tabla-vista"><thead><tr>${th('grado', 'Rango')}${th('nombre', 'Nombre')}
      ${tipos.map(t => th('t_' + t, TIPOS_INFORME_ASC[t].plural, 1)).join('')}
      ${th('actividades', 'Total actividades', 1)}${th('lider', 'Liderazgos', 1)}${th('sub', 'Subliderazgos', 1)}<th>En los informes</th></tr></thead>
    <tbody>${lista.length ? lista.map(p => {
      const m = porNombre.get(normNombreAsc(p.nombre));
      return `<tr><td class="tenue">${esc(p.grado)}</td>
        <td class="v-nombre">${m ? `<a class="link-perfil" href="#/perfil?id=${m.id}">${esc(p.nombre)}</a>` : esc(p.nombre)}</td>
        ${tipos.map(t => n(p.por?.[t])).join('')}
        <td class="num"><b>${+p.actividades || 0}</b></td>${n(p.lider)}${n(p.sub)}
        <td>${celdaInformes(p)}</td></tr>${filaInformes(p, informes, 6 + tipos.length)}`;
    }).join('') : `<tr><td colspan="${6 + tipos.length}" class="vacio-chico">Ninguna tropa entra en esta revisión.</td></tr>`}</tbody></table>`;
}
function verInformesAscenso(informes) {
  abrirModal(informes.length === 1 ? (informes[0].titulo || 'Informe') : `Informes (${informes.length})`,
    informes.map(inf => `${informes.length > 1 ? `<h4 style="margin:12px 0 6px">${esc(inf.titulo || 'Informe')}</h4>` : ''}
      ${inf.tipo || inf.cuenta || inf.link ? `<p class="tenue" style="margin:0 0 6px;font-size:13px">${esc(nombreActAsc(actividadInforme(inf)) || TIPOS_INFORME_ASC[inf.tipo]?.nombre || '')}${inf.cuenta ? ` · cuenta ${esc(textoGrupos(inf.cuenta))}` : ''}${inf.link ? ` · <a href="${esc(inf.link)}" target="_blank" rel="noopener noreferrer">Abrir en Discord ↗</a>` : ''}</p>` : ''}
      <pre class="asc-pre">${esc(inf.texto)}</pre>`).join('')
    + '<div class="modal-pie"><button class="btn primario" data-cerrar>Cerrar</button></div>', c => { $('[data-cerrar]', c).onclick = cerrarModal; });
}

/* ---------- Detalle de una revisión guardada: verificar (corregir) o ver la verificada */
async function detalleRevisionAscenso(cont, id, { porNombre, autor, fechaHora }) {
  let rev = await api.obtenerRevisionAscenso(id);
  if (!rev) { cont.innerHTML = '<div class="vacio">Esa revisión no existe o fue borrada. <br><br><a class="btn" href="#/ascensos?ver=pendientes">Volver</a></div>'; return; }
  let personas = JSON.parse(JSON.stringify(rev.resultado || [])).map(normalizarPersonaAsc);
  let cambios = false, orden = { id: 'actividades', dir: -1 }, otroGuardo = false;
  // Lo que suma en la BU (sin verificar: lo que va a sumar; verificada: lo que ya sumó)
  const dBU = await datosBU().catch(() => ({ personas: [], plantel: [] }));
  if (!cont.isConnected) return;
  const planActual = () => rev.efectos_bu != null ? { efectos: rev.efectos_bu, pendientes: [], informesBU: 1 } : planBU(rev.informes, dBU, new Date(rev.creado_en || Date.now()), personas);
  let planDeBU = planActual();
  const seccionBU = () => (planDeBU = planActual()).informesBU ? textoBU(planDeBU.efectos, planDeBU.pendientes, dBU.personas, rev.efectos_bu != null) : '';
  const descartados = new Set(), seleccion = new Set(), abiertos = new Set();   // abiertos: filas con sus informes a la vista
  const borrador = rev.estado === 'borrador';
  const puedeBorrar = esAdmin() || (borrador && rev.creado_por === estado.perfil.id);
  const rangosRev = [...CATEGORIA_POR_RANGO.soldados, ...CATEGORIA_POR_RANGO.cabos];
  // Tipo de cada informe (para saber de qué tipo es cada participación al juntar)
  const tipoInf = i => rev.informes?.[i]?.tipo || 'otro';
  const tiposVisibles = () => [...new Set([...tiposUsadosAsc(personas), ...(rev.informes || []).map(x => x.tipo).filter(Boolean)])]
    .filter(t => TIPOS_INFORME_ASC[t]).sort((a, b) => Object.keys(TIPOS_INFORME_ASC).indexOf(a) - Object.keys(TIPOS_INFORME_ASC).indexOf(b));
  // Filas cuyo nombre coincide con un nombre anterior de alguien: [{ p, m, actual }] (actual: la fila con el nombre nuevo, si está)
  const noViejos = new Set();
  function nombresViejos() {
    return personas.flatMap(p => dBU.personas.filter(m => m.activo && planoNombre(m.nombre) !== planoNombre(p.nombre)
        && antesDe(m).some(x => planoNombre(x) === planoNombre(p.nombre)) && !noViejos.has(`${p.k},${m.id}`))
      .map(m => ({ p, m, actual: personas.find(x => x !== p && planoNombre(x.nombre) === planoNombre(m.nombre)) })));
  }
  const recalcularTotal = p => { p.actividades = Object.values(p.por).reduce((s, n) => s + (+n || 0), 0); };

  function marcarCambios() { cambios = true; $('#asc-estado-cambios').textContent = 'Cambios sin guardar'; $('#asc-guardar-cambios').disabled = false; }

  function pintar() {
    ordenarPersonasAsc(personas, orden);
    const grupos = [...new Set((rev.informes || []).flatMap(x => gruposDeInforme(x, rev.revision)))];
    const cab = `
      <a class="btn-link" href="#/ascensos?ver=${borrador ? 'pendientes' : 'historial'}">← ${borrador ? 'Sin verificar' : 'Historial de ascensos'}</a>
      <section class="tarjeta asc-cabecera ${borrador ? '' : 'captura'}" id="asc-captura">
        <div class="asc-cab-titulo">
          <div><h2>${esc(rev.titulo || `Revisión #${rev.id}`)}</h2>
            <div class="tenue">Cuenta ${esc(textoGrupos(Object.keys(GRUPOS_ASCENSO).filter(g => grupos.includes(g))))} · ${(rev.informes || []).length} informes · cargada por ${esc(autor(rev.creado_por))} el ${fechaHora(rev.creado_en)}
            ${borrador ? '' : `<br>Verificada por <strong>${esc(autor(rev.verificado_por))}</strong> el ${fechaHora(rev.verificado_en)}`}</div></div>
          <span class="pastilla ${borrador ? 'medio' : 'ok'}">${borrador ? 'Sin verificar' : '✓ Verificada'}</span>
        </div>
        ${resumenAscenso(personas, (rev.informes || []).length)}
        ${borrador ? '' : `<div class="envoltorio-tabla">${tablaAscenso(personas, rev.informes || [], orden, porNombre)}</div>`}
      </section>`;
    if (!borrador) {
      cont.innerHTML = cab + `<div class="asc-acciones">
          <button class="btn" id="asc-ver-informes">Ver informes originales</button>
          <button class="btn" id="asc-copiar">Copiar como texto</button>
          ${rev.efectos_bu == null ? '<button class="btn" id="asc-sumar-bu" title="Suma las misiones y entrenamientos BU de esta revisión en Actividad BU">Sumar a Actividad BU</button>' : ''}
          ${esAdmin() ? '<button class="btn" id="asc-desverificar">Volver a sin verificar</button>' : ''}
          ${puedeBorrar ? '<button class="btn peligro" id="asc-borrar">Borrar revisión</button>' : ''}
        </div><p class="ayuda">Lista para sacarle una captura y mandarla por Discord.</p>${seccionBU()}`;
      eventosComunes();
      const sb = $('#asc-sumar-bu');
      if (sb) sb.onclick = async () => {
        sb.disabled = true;
        try { const r = await aplicarBUAscenso(rev); aviso(r.texto || 'Listo.'); navegar(); } catch (e) { fallo(e); sb.disabled = false; }
      };
      $('#asc-captura tbody').onclick = alternarInformes;
      $('#asc-captura thead').onclick = ev => { const t = ev.target.closest('[data-orden]'); if (t) { orden = siguienteOrdenAsc(orden, t.dataset.orden); pintar(); } };
      const des = $('#asc-desverificar');
      if (des) des.onclick = async () => {
        if (!await confirmar('Volver a sin verificar', 'La revisión vuelve a "sin verificar" y se puede corregir de nuevo.', 'Continuar')) return;
        try { rev = await api.guardarRevisionAscenso(rev.id, { estado: 'borrador' }, rev.actualizado_en); navegar(); } catch (e) { fallo(e); }
      };
      return;
    }

    const tipos = tiposVisibles();
    const interrogantes = nombresViejos();
    const yaPreguntado = new Set(interrogantes.filter(x => x.actual).map(x => [x.p.k, x.actual.k].sort().join('|')));
    const dups = posiblesDuplicados(personas, new Set([...descartados, ...yaPreguntado]));
    const nombresRepetidos = new Set(), vistos = new Set();
    personas.forEach(p => { const n = normNombreAsc(p.nombre); if (vistos.has(n)) nombresRepetidos.add(n); vistos.add(n); });
    const thO = (id, t, extra = '') => `<th ${extra} data-orden="${id}">${t}${orden.id === id ? (orden.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`;
    cont.innerHTML = cab + `
      ${otroGuardo ? '<div class="aviso-cambio">Otra persona guardó cambios en esta revisión. <button class="btn chico" id="asc-recargar">Recargar</button></div>' : ''}
      <section class="tarjeta asc-verificar">
        <header class="asc-ver-cab">
          <div><h3>Verificación</h3>
            <p class="tenue">Revisá los nombres, corregí lo que haga falta y tocá <strong>Verificar y guardar</strong>.</p></div>
          <div class="asc-ver-botones"><span class="tenue" id="asc-estado-cambios">${cambios ? 'Cambios sin guardar' : ''}</span>
            <button class="btn" id="asc-guardar-cambios" ${cambios ? '' : 'disabled'}>Guardar cambios</button>
            <button class="btn primario" id="asc-verificar">✓ Verificar y guardar</button></div>
        </header>
        ${interrogantes.length ? `<div class="asc-dups asc-viejos"><strong>❓ Pueden ser nombres anteriores (${interrogantes.length})</strong>
          ${interrogantes.map(({ p, m, actual }) => `<div class="asc-dup">
            <span>¿<b>${esc(p.grado)} ${esc(p.nombre)}</b> <span class="tenue">(${p.actividades})</span> es <b>${esc(m.grado)} ${esc(m.nombre)}</b>? <span class="tenue">Antes se llamaba ${esc(antesDe(m).find(x => planoNombre(x) === planoNombre(p.nombre)))}.${actual ? ' Se juntan sus actividades.' : ''}</span></span>
            <button class="btn chico" data-es-viejo="${p.k},${m.id}">Sí, es</button><button class="btn-link" data-no-viejo="${p.k},${m.id}">No</button></div>`).join('')}</div>` : ''}
        ${dups.length ? `<div class="asc-dups"><strong>Posibles duplicados (${dups.length})</strong>
          ${dups.slice(0, 12).map(([a, b]) => `<div class="asc-dup">
            <span>¿<b>${esc(a.grado)} ${esc(a.nombre)}</b> <span class="tenue">(${a.actividades})</span> y <b>${esc(b.grado)} ${esc(b.nombre)}</b> <span class="tenue">(${b.actividades})</span> son la misma persona?</span>
            <button class="btn chico" data-juntar="${a.k},${b.k}">Juntar</button><button class="btn-link" data-descartar="${a.k},${b.k}">No</button></div>`).join('')}</div>` : ''}
        <div class="herramientas asc-herr">
          <button class="btn chico" id="asc-agregar-p">+ Agregar persona</button>
          <button class="btn chico" id="asc-ver-informes">Ver informes originales</button>
          <span class="espacio"></span>
          <button class="btn chico" id="asc-juntar-sel" disabled>Juntar seleccionados</button>
          <button class="btn chico peligro" id="asc-borrar-sel" disabled>Borrar seleccionados</button>
        </div>
        <div class="envoltorio-tabla asc-tabla"><table class="datos tabla-vista asc-editable"><thead><tr>
          <th style="width:34px"><input type="checkbox" id="asc-sel-todo" aria-label="Seleccionar todos"></th>
          ${thO('grado', 'Rango')}${thO('nombre', 'Nombre', 'data-ancho-min="170"')}
          ${tipos.map(t => thO('t_' + t, TIPOS_INFORME_ASC[t].plural, 'class="num"')).join('')}
          ${thO('actividades', 'Total', 'class="num"')}${thO('lider', 'Liderazgos', 'class="num"')}${thO('sub', 'Subliderazgos', 'class="num"')}
          <th>En los informes</th><th></th>
        </tr></thead><tbody>${personas.length ? personas.map(p => {
          const rep = nombresRepetidos.has(normNombreAsc(p.nombre));
          const num = (campo, v) => `<td class="num"><input class="entrada mini num ${+v ? '' : 'cero'}" type="number" min="0" data-campo="${campo}" value="${+v || 0}"></td>`;
          return `<tr data-k="${p.k}" class="${seleccion.has(p.k) ? 'seleccionada' : ''}">
            <td><input type="checkbox" data-sel ${seleccion.has(p.k) ? 'checked' : ''} aria-label="Seleccionar"></td>
            <td><select class="entrada mini" data-campo="grado">${[...rangosRev].reverse().map(g => `<option ${g === p.grado ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></td>
            <td><input class="entrada mini asc-nombre ${rep ? 'error' : ''}" data-campo="nombre" value="${esc(p.nombre)}" maxlength="60"></td>
            ${tipos.map(t => num('t_' + t, p.por[t])).join('')}
            <td class="num asc-total"><b data-total>${p.actividades}</b></td>
            ${num('lider', p.lider)}${num('sub', p.sub)}
            <td>${celdaInformes(p, abiertos.has(p.k))}</td>
            <td><button class="btn-link peligro" data-borrar-p="${p.k}" title="Borrar a ${esc(p.nombre)}">Borrar</button></td></tr>${filaInformes(p, rev.informes || [], 8 + tipos.length, abiertos.has(p.k))}`;
        }).join('') : `<tr><td colspan="${8 + tipos.length}" class="vacio-chico">No hay tropas para ascender en esta revisión. La podés verificar igual.</td></tr>`}</tbody></table></div>
        <p class="ayuda">Tocá los informes de una persona para ver en cuáles aparece. Un nombre marcado en rojo está repetido: juntalo o corregilo antes de verificar.</p>
        ${seccionBU()}
      </section>
      <div class="asc-acciones">${puedeBorrar ? '<button class="btn peligro" id="asc-borrar">Borrar revisión</button>' : ''}</div>`;
    eventosComunes();
    eventosEdicion();
  }

  function eventosComunes() {
    $('#asc-ver-informes').onclick = () => verInformesAscenso(rev.informes || []);
    const c = $('#asc-copiar');
    if (c) c.onclick = async () => {
      const txt = `${rev.titulo} (verificada)\n` + ordenarPersonasAsc([...personas], { id: 'actividades', dir: -1 }).map(p => {
        const det = Object.keys(TIPOS_INFORME_ASC).filter(t => +p.por?.[t]).map(t => `${p.por[t]} ${TIPOS_INFORME_ASC[t].plural.toLowerCase()}`).join(', ');
        return `${p.grado} ${p.nombre}: ${p.actividades} actividad${+p.actividades === 1 ? '' : 'es'}${det ? ` (${det})` : ''}${+p.lider ? ` · ${p.lider} liderazgo${+p.lider === 1 ? '' : 's'}` : ''}${+p.sub ? ` · ${p.sub} subliderazgo${+p.sub === 1 ? '' : 's'}` : ''}`;
      }).join('\n');
      try { await navigator.clipboard.writeText(txt); aviso('Copiado.'); } catch { aviso('No se pudo copiar.', 'error'); }
    };
    const b = $('#asc-borrar');
    if (b) b.onclick = async () => {
      if (!await confirmar('Borrar revisión', `¿Borrar "${rev.titulo}"? No se puede deshacer.`, 'Borrar')) return;
      try { await api.borrarRevisionAscenso(rev.id); aviso('Revisión borrada.'); location.hash = '#/ascensos?ver=' + (borrador ? 'pendientes' : 'historial'); } catch (e) { fallo(e); }
    };
  }

  // Juntar varias personas en una: por cada tipo de actividad se cuentan los informes sin repetir (si los dos nombres
  // figuraban en el mismo informe cuenta una vez) más lo agregado a mano; liderazgos y subliderazgos se suman.
  function juntar(ks) {
    const grupo = personas.filter(p => ks.includes(p.k));
    if (grupo.length < 2) return;
    abrirModal('Juntar personas', `
      <p style="margin:0 0 12px">Se van a juntar ${grupo.length} nombres en uno solo. ¿Con qué nombre y rango queda?</p>
      <form id="form-juntar">
        ${grupo.map((p, i) => `<label class="opcion-tarjeta" style="margin-bottom:6px"><input type="radio" name="queda" value="${p.k}" ${i === 0 ? 'checked' : ''}>
          <span><strong>${esc(p.grado)} ${esc(p.nombre)}</strong><small>${p.actividades} actividades · ${p.lider} liderazgos · ${p.sub} subliderazgos</small></span></label>`).join('')}
        <div class="modal-pie"><button type="button" class="btn" data-cancelar>Cancelar</button><button class="btn primario">Juntar</button></div>
      </form>`, c => {
      $('[data-cancelar]', c).onclick = cerrarModal;
      $('#form-juntar', c).onsubmit = ev => {
        ev.preventDefault();
        const queda = grupo.find(p => p.k === ev.target.queda.value);
        unir(grupo, queda);
        cerrarModal(); marcarCambios(); pintar();
        aviso(`Juntados en ${queda.grado} ${queda.nombre}: ${queda.actividades} actividades.`);
      };
    });
  }
  function unir(grupo, queda) {
    const ks = grupo.map(p => p.k);
    const informes = [...new Set(grupo.flatMap(p => p.informes))].sort((a, b) => a - b);
    const por = {};
    for (const t of Object.keys(TIPOS_INFORME_ASC)) {
      const deInformes = informes.filter(i => tipoInf(i) === t).length;
      const aMano = grupo.reduce((s, p) => s + Math.max(0, (+p.por[t] || 0) - p.informes.filter(i => tipoInf(i) === t).length), 0);
      if (deInformes + aMano) por[t] = deInformes + aMano;
    }
    Object.assign(queda, { por, lider: grupo.reduce((s, p) => s + (+p.lider || 0), 0), sub: grupo.reduce((s, p) => s + (+p.sub || 0), 0), informes });
    const era = grupo.flatMap(p => p.era || []);
    if (era.length) queda.era = era;
    recalcularTotal(queda);
    personas = personas.filter(p => p === queda || !ks.includes(p.k));
    ks.forEach(k => seleccion.delete(k));
  }
  // Confirmado: la fila figuraba con un nombre viejo de m. Queda con el actual (y se junta si ya estaba); en la BU suma a m.
  function esNombreViejo(k, mid) {
    const x = nombresViejos().find(y => y.p.k === k && y.m.id === mid); if (!x) return;
    const { p, m, actual } = x;
    p.era = [...(p.era || []), { n: planoNombre(p.nombre), id: m.id }];
    if (actual) unir([actual, p], actual); else p.nombre = m.nombre;
    marcarCambios(); pintar();
    aviso(`Queda como ${(actual || p).grado} ${m.nombre}: ${plural((actual || p).actividades, 'actividad', 'actividades')}.`);
  }

  function eventosEdicion() {
    const tabla = $('.asc-editable');
    const actualizarSel = () => {
      $('#asc-juntar-sel').disabled = seleccion.size < 2; $('#asc-borrar-sel').disabled = !seleccion.size;
      $('#asc-juntar-sel').textContent = `Juntar seleccionados${seleccion.size > 1 ? ` (${seleccion.size})` : ''}`;
      $('#asc-borrar-sel').textContent = `Borrar seleccionados${seleccion.size ? ` (${seleccion.size})` : ''}`;
    };
    actualizarSel();
    tabla.oninput = ev => {
      const campo = ev.target.dataset.campo; if (!campo) return;
      const tr = ev.target.closest('tr'), p = personas.find(x => x.k === tr.dataset.k);
      const n = Math.max(0, parseInt(ev.target.value, 10) || 0);
      if (ev.target.type === 'number') ev.target.classList.toggle('cero', !n);
      if (campo.startsWith('t_')) { p.por[campo.slice(2)] = n; recalcularTotal(p); $('[data-total]', tr).textContent = p.actividades; }
      else if (['lider', 'sub'].includes(campo)) p[campo] = n;
      else p[campo] = ev.target.value;
      marcarCambios();
    };
    tabla.onchange = ev => {
      if (ev.target.dataset.sel !== undefined) {
        const k = ev.target.closest('tr').dataset.k;
        ev.target.checked ? seleccion.add(k) : seleccion.delete(k);
        ev.target.closest('tr').classList.toggle('seleccionada', ev.target.checked); actualizarSel(); return;
      }
      if (ev.target.dataset.campo === 'nombre') pintar();   // para volver a buscar duplicados
    };
    $('#asc-sel-todo').onchange = ev => { personas.forEach(p => ev.target.checked ? seleccion.add(p.k) : seleccion.delete(p.k)); pintar(); };
    tabla.querySelector('thead').onclick = ev => { const t = ev.target.closest('[data-orden]'); if (t) { orden = siguienteOrdenAsc(orden, t.dataset.orden); pintar(); } };
    tabla.onclick = async ev => {
      const abierto = alternarInformes(ev), k = ev.target.closest('tr')?.dataset.k;
      if (abierto !== null) { abierto ? abiertos.add(k) : abiertos.delete(k); return; }
      const b = ev.target.closest('[data-borrar-p]'); if (!b) return;
      const p = personas.find(x => x.k === b.dataset.borrarP);
      if (!await confirmar('Borrar persona', `¿Sacar a ${p.grado} ${p.nombre} de esta revisión?`, 'Borrar')) return;
      personas = personas.filter(x => x !== p); seleccion.delete(p.k); marcarCambios(); pintar();
    };
    $('.asc-verificar').addEventListener('click', ev => {
      const j = ev.target.closest('[data-juntar]'), d = ev.target.closest('[data-descartar]');
      const si = ev.target.closest('[data-es-viejo]'), no = ev.target.closest('[data-no-viejo]');
      if (si) { const [k, mid] = si.dataset.esViejo.split(','); esNombreViejo(k, +mid); }
      if (no) { noViejos.add(no.dataset.noViejo); pintar(); }
      if (j) juntar(j.dataset.juntar.split(','));
      if (d) { descartados.add(d.dataset.descartar.split(',').sort().join('|')); pintar(); }
    });
    $('#asc-juntar-sel').onclick = () => juntar([...seleccion]);
    $('#asc-borrar-sel').onclick = async () => {
      if (!await confirmar('Borrar personas', `¿Sacar a ${seleccion.size} persona${seleccion.size === 1 ? '' : 's'} de esta revisión?`, 'Borrar')) return;
      personas = personas.filter(p => !seleccion.has(p.k)); seleccion.clear(); marcarCambios(); pintar();
    };
    $('#asc-agregar-p').onclick = () => {
      const t = tiposVisibles()[0] || 'otro';
      personas.push({ k: Math.random().toString(36).slice(2, 9), nombre: '', grado: rangosRev[0], por: { [t]: 1 }, actividades: 1, lider: 0, sub: 0, informes: [] });
      orden = { id: 'nombre', dir: 1 }; marcarCambios(); pintar();
      $('.asc-editable input[data-campo=nombre][value=""]')?.focus();
    };
    $('#asc-guardar-cambios').onclick = () => guardar(false);
    $('#asc-verificar').onclick = () => guardar(true);
    const rc = $('#asc-recargar'); if (rc) rc.onclick = () => navegar();
  }

  async function guardar(verificar) {
    personas.forEach(p => { p.nombre = String(p.nombre || '').replace(/\s+/g, ' ').trim(); recalcularTotal(p); });
    if (personas.some(p => !p.nombre)) return aviso('Hay personas sin nombre: completalas o borralas.', 'error');
    const vistos = new Set(), rep = [];
    personas.forEach(p => { const n = normNombreAsc(p.nombre); if (vistos.has(n)) rep.push(p.nombre); vistos.add(n); });
    if (rep.length) return aviso(`Hay nombres repetidos (${rep.join(', ')}): juntalos antes de guardar.`, 'error');
    if (verificar) {
      const dups = posiblesDuplicados(personas, descartados).length;
      if (!await confirmar('Verificar y guardar', `Se guarda la revisión ${personas.length ? `con ${plural(personas.length, 'persona', 'personas')}` : 'sin tropas para ascender'} y queda verificada en el historial. Después ya no se puede modificar.`
        + (dups ? ` Todavía hay ${dups} posible${dups === 1 ? '' : 's'} duplicado${dups === 1 ? '' : 's'} sin revisar.` : '')
        + (planDeBU.efectos.length || planDeBU.pendientes.length ? ` En Actividad BU se suman ${plural(planDeBU.efectos.length, 'actividad', 'actividades')}${planDeBU.pendientes.length ? ` y ${plural(agruparPeticiones(planDeBU.pendientes).length, 'nombre queda', 'nombres quedan')} como petición` : ''}.` : ''), 'Verificar')) return;
    }
    try {
      rev = await api.guardarRevisionAscenso(rev.id, { resultado: personas, ...(verificar ? { estado: 'verificada' } : {}) }, rev.actualizado_en);
      cambios = false; otroGuardo = false;
      aviso(verificar ? 'Revisión verificada. Ya está en el historial de ascensos.' : 'Cambios guardados.');
      if (verificar) {
        try { const r = await aplicarBUAscenso(rev); if (r.texto) aviso(r.texto); } catch (e) { fallo(e); }
        navegar();
      } else pintar();
    } catch (e) { fallo(e); }
  }

  alSalir(cont, api.suscribir('ascensos_revisiones', async p => {
    if ((p?.new?.id ?? p?.old?.id) !== rev.id) return;
    if (p?.new?.actualizado_en && p.new.actualizado_en === rev.actualizado_en) return;   // fue un guardado propio
    if (!cambios && $('#modal-fondo').hidden) { navegar(); return; }
    otroGuardo = true; pintar();
  }));
  pintar();
}

/* ============================================================ USUARIOS */
async function vistaUsuarios(cont) {
  if (!esAdmin()) { cont.innerHTML = '<div class="vacio">Solo los administradores pueden ver esta sección.</div>'; return; }
  let [perfiles, miembros, tropas] = await Promise.all([api.listarPerfiles(), api.listarMiembros(), api.listarTropas().catch(() => [])]);
  estado.ajustes = await api.obtenerAjustes();
  const vinculables = ordenarMiembros(miembros.filter(m => m.activo));
  const activos = ordenarMiembros(miembros.filter(m => m.activo));
  // Para aprobar: la Legión y también las tropas (si una tropa llegó a élite o a Sargento, pasa a la Legión al aprobarla)
  const tropasActivas = ordenarMiembros(tropas.filter(t => t.activo)).map(t => ({ ...t, tropa: true }));
  const candidatos = [...activos, ...tropasActivas];
  const aprobada = p => !p.estado || p.estado === 'aprobada';

  cont.innerHTML = `
    <section class="tarjeta pendientes" id="pendientes"></section>
    <div class="envoltorio-tabla"><table class="datos"><thead><tr><th data-ancho-min="150" data-sin-cortar>Cuenta</th><th>Email</th><th>Rango web</th><th>Rango militar</th><th>Miembro vinculado</th><th>Registrado</th><th></th></tr></thead>
    <tbody id="cuerpo-usuarios"></tbody></table></div>
    <p class="ayuda">Cada cuenta va vinculada a su miembro de la legión (élites y de Sargento para arriba); un miembro solo puede tener una cuenta.
    El <strong>rango web</strong> de una cuenta vinculada es automático (sale de su rango militar y cambia solo cuando asciende), salvo que le fijes uno a mano; para volver a lo automático elegí "Automático".
    El <strong>rango militar</strong> que cambies acá es el de su ficha en la legión. Si un miembro pasa a inactivo, su cuenta deja de poder entrar.
    Borrar una cuenta no borra al miembro de la legión: queda sin cuenta.</p>`;

  const manual = p => p.rango_manual || p.rango >= RANGO_ADMIN;
  const opciones = p => {
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    const fijos = Object.entries(RANGOS).filter(([n]) => +n > 0)
      .map(([n, t]) => `<option value="${n}" ${(!m || manual(p)) && +n === p.rango ? 'selected' : ''}>${n} · ${esc(t)}${m ? ' (a mano)' : ''}</option>`).join('');
    if (!m) return fijos;
    const auto = rangoWebDe(m.grado, m.elite);
    return `<option value="auto" ${manual(p) ? '' : 'selected'}>Automático · ${esc(nombreRango(auto))}</option>` + fijos;
  };
  const opcionesGrado = p => {
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    if (!m) return '';
    return [...RANGOS_LEGION].reverse().map(g => `<option ${normRango(g) === normRango(m.grado) ? 'selected' : ''}>${esc(g)}</option>`).join('');
  };
  const opcionesMiembro = p => `<option value="">— Sin vincular —</option>` + vinculables.map(m => {
    const otro = perfiles.find(x => x.id !== p.id && x.miembro_id === m.id);
    return `<option value="${m.id}" ${p.miembro_id === m.id ? 'selected' : ''} ${otro ? 'disabled' : ''}>${esc(m.grado)} ${esc(m.nombre)}${otro ? ` — cuenta ${esc(otro.nombre)}` : ''}</option>`;
  }).join('');
  function pintar() {
    pintarPendientes();
    $('#cuerpo-usuarios').innerHTML = perfiles.filter(aprobada).map(p => `<tr>
      <td><strong>${esc(p.nombre)}</strong>${p.id === estado.perfil.id ? ' <span class="etiqueta">vos</span>' : ''}</td>
      <td style="color:var(--texto-2)">${esc(p.email)}</td>
      <td><select class="entrada" style="height:32px;max-width:220px" data-rango="${p.id}">${opciones(p)}</select></td>
      <td>${p.miembro_id ? `<select class="entrada" style="height:32px;max-width:110px" data-grado="${p.id}">${opcionesGrado(p)}</select>` : '<span class="tenue">—</span>'}</td>
      <td><select class="entrada" style="height:32px;max-width:240px" data-miembro="${p.id}">${opcionesMiembro(p)}</select></td>
      <td style="color:var(--texto-2)">${p.creado_en ? new Date(p.creado_en).toLocaleDateString('es-AR') : ''}</td>
      <td>${p.id === estado.perfil.id ? '' : `<button class="btn chico peligro" data-borrar-cuenta="${p.id}" title="Borrar la cuenta">Borrar</button>`}</td></tr>`).join('');
  }

  $('#cuerpo-usuarios').onchange = async ev => {
    const sel = ev.target;
    if (sel.dataset.miembro) {
      const p = perfiles.find(x => String(x.id) === sel.dataset.miembro);
      const nuevo = sel.value ? +sel.value : null;
      try {
        await api.vincularMiembro(p.id, nuevo); p.miembro_id = nuevo;
        const mv = miembros.find(m => m.id === nuevo);
        if (mv && p.rango < RANGO_ADMIN) p.rango = rangoWebDe(mv.grado, mv.elite);   // la base lo pone sola
        if (p.id === estado.perfil.id) estado.perfil.miembro_id = nuevo;
        aviso(nuevo ? `${p.nombre} quedó vinculada a ${miembros.find(m => m.id === nuevo)?.nombre}.` : `${p.nombre} quedó sin vincular.`);
        pintar();
      } catch (e) { fallo(e); pintar(); }
      return;
    }
    if (sel.dataset.grado) {
      const p = perfiles.find(x => String(x.id) === sel.dataset.grado), m = miembros.find(x => x.id === p.miembro_id);
      const grado = sel.value;
      if (!esDeLegion({ grado, elite: m.elite })) { aviso('En la Legión solo hay élites o de Sargento (SGT) para arriba. Para un rango más bajo, primero marcale la élite en Miembros de la legión.', 'error'); pintar(); return; }
      try {
        const g = await api.guardarMiembro({ id: m.id, grado, categoria: categoriaDeRango(grado) || m.categoria });
        Object.assign(m, g || { grado });
        perfiles = await api.listarPerfiles();   // el rango web automático cambia solo
        aviso(`${m.nombre}: rango militar ${grado}.`);
        if (p.id === estado.perfil.id) entrarApp({ ...estado.perfil, ...perfiles.find(x => x.id === p.id) });
        pintar();
      } catch (e) { fallo(e); pintar(); }
      return;
    }
    const p = perfiles.find(x => String(x.id) === sel.dataset.rango);
    const auto = sel.value === 'auto', nuevo = auto ? null : +sel.value;
    const m = p.miembro_id && miembros.find(x => x.id === p.miembro_id);
    const final = auto ? rangoWebDe(m.grado, m.elite) : nuevo;
    const admins = perfiles.filter(x => aprobada(x) && x.rango >= RANGO_ADMIN).length;
    if (p.rango >= RANGO_ADMIN && final < RANGO_ADMIN && admins <= 1) { aviso(`Tiene que quedar al menos una cuenta con ${nombreRango(RANGO_ADMIN)}.`, 'error'); pintar(); return; }
    if (p.id === estado.perfil.id && final < RANGO_ADMIN && !await confirmar('Quitarte el rango', `Vas a dejar de tener ${nombreRango(RANGO_ADMIN)} y perderás acceso a esta sección.`, 'Continuar')) { pintar(); return; }
    try {
      const r = await api.cambiarRango(p.id, nuevo);
      Object.assign(p, r || { rango: final, rango_manual: !auto });
      aviso(`${p.nombre}: ${nombreRango(p.rango)}${auto ? ' (automático)' : ' (fijado a mano)'}.`);
      if (p.id === estado.perfil.id) { estado.perfil.rango = p.rango; entrarApp(estado.perfil); }
      pintar();
    } catch (e) { fallo(e); pintar(); }
  };
  // Borrar cuentas (aprobadas, rechazadas o que no completaron sus datos)
  const borrarCuenta = async p => {
    if (!await confirmar('Borrar cuenta', `¿Borrar la cuenta de ${p.nombre} (${p.email})? No se puede deshacer. `
      + `El miembro de la legión no se borra (queda sin cuenta), pero sí se borran los temas y comentarios del foro y los avisos de inactividad que cargó esa cuenta.`, 'Borrar')) return;
    try {
      await api.borrarCuenta(p.id);
      perfiles = perfiles.filter(x => x.id !== p.id);
      aviso(`Cuenta de ${p.nombre} borrada.`); pintar(); actualizarPendientes();
    } catch (e) { fallo(e); }
  };
  $('#cuerpo-usuarios').onclick = ev => {
    const b = ev.target.closest('[data-borrar-cuenta]'); if (!b) return;
    borrarCuenta(perfiles.find(x => String(x.id) === b.dataset.borrarCuenta));
  };
  // ---- Cuentas pendientes de aprobación
  const normNombre = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const sugerido = p => {
    const libres = candidatos.filter(m => !perfiles.some(x => x.id !== p.id && x.miembro_id === m.id && aprobada(x)));
    if (p.decl_discord) { const dn = s => String(s || '').trim().replace(/^@+/, '').toLowerCase(); const m = libres.find(m => dn(m.discord_id) && dn(m.discord_id) === dn(p.decl_discord)); if (m) return m; }
    for (const nombre of [p.decl_clon, p.nombre]) {
      const n = normNombre(nombre); if (!n) continue;
      const m = libres.find(m => normNombre(m.nombre) === n || normNombre(m.nombre_iconico) === n)
        || (n.length >= 4 ? libres.find(m => normNombre(m.nombre).startsWith(n) || n.startsWith(normNombre(m.nombre))) : null);
      if (m) return m;
    }
    return null;
  };
  // Rango de la web que corresponde según el rango y la élite en la legión (se puede cambiar antes de aprobar)
  const elegidos = new Map();   // perfilId -> { miembro ('' | id | 'nuevo'), grado, elite }
  // Rango en la legión que se propone: el del miembro; si es una tropa o nuevo, el que declaró (porque ascendió)
  const gradoPropuesto = (p, m) => (m && !m.tropa) ? m.grado : (RANGOS_LEGION.includes(p.decl_grado) ? p.decl_grado : (m?.grado || ''));
  function datosDe(p) {
    if (!elegidos.has(p.id)) {
      const m = sugerido(p);
      elegidos.set(p.id, { miembro: m ? m.id : (p.decl_clon ? 'nuevo' : ''), grado: gradoPropuesto(p, m), elite: m?.elite || '' });
    }
    return elegidos.get(p.id);
  }
  function pintarPendientes() {
    const pend = perfiles.filter(p => p.estado === 'pendiente');
    const rech = perfiles.filter(p => p.estado === 'rechazada');
    const sinDatos = perfiles.filter(p => p.estado === 'datos');
    const fecha = p => p.creado_en ? new Date(p.creado_en).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : '';
    const tarjeta = p => {
      const d = datosDe(p);
      const optsM = `<option value="">— Elegí su nombre en la legión —</option>`
        + (p.decl_clon ? `<option value="nuevo" ${d.miembro === 'nuevo' ? 'selected' : ''}>➕ Agregar como miembro nuevo: ${esc(p.decl_clon)}</option>` : '');
      const opcion = m => {
        const otro = perfiles.find(x => x.id !== p.id && x.miembro_id === m.id && aprobada(x));
        return `<option value="${m.id}" ${+d.miembro === m.id ? 'selected' : ''} ${otro ? 'disabled' : ''}>${esc(m.grado)} ${esc(m.nombre)}${m.elite ? ` (${esc(m.elite)})` : ''}${otro ? ` — ya es de ${esc(otro.nombre)}` : ''}</option>`;
      };
      const optsTodos = optsM + `<optgroup label="Legión">${activos.map(opcion).join('')}</optgroup>`
        + (tropasActivas.length ? `<optgroup label="Tropas (pasa a la Legión al aprobar)">${tropasActivas.map(opcion).join('')}</optgroup>` : '');
      const optsE = `<option value="">No</option>` + Object.entries(ELITES).map(([k, t]) => `<option value="${k}" ${d.elite === k ? 'selected' : ''}>${esc(t)}</option>`).join('');
      const permiso = d.grado ? nombreRango(rangoWebDe(d.grado, d.elite)) : '—';
      const valido = !d.grado || esDeLegion({ grado: d.grado, elite: d.elite });
      const optsG = `<option value="">—</option>` + [...RANGOS_LEGION].reverse().map(g => `<option ${g === d.grado ? 'selected' : ''}>${esc(g)}</option>`).join('');
      return `<div class="pendiente" data-pend="${p.id}">
        <div class="pend-quien"><span class="avatar chico">${esc((p.nombre || '?').trim().charAt(0).toUpperCase())}</span>
          <div><strong>${esc(p.nombre)}</strong><small>${esc(p.email)} · se registró el ${fecha(p)}</small>
          ${p.decl_clon ? `<small class="decl">Declaró: <b>${esc(p.decl_grado)}</b> · clon <b>${esc(p.decl_clon)}</b>${p.decl_jedi ? ` · Jedi <b>${esc(p.decl_jedi)}</b>` : ''} · Discord <b class="mono">${esc(p.decl_discord)}</b></small>` : ''}</div></div>
        <label class="campo"><span>Nombre en la legión</span><select class="entrada" data-campo="miembro">${optsTodos}</select></label>
        <label class="campo"><span>Rango en la legión</span><select class="entrada" data-campo="grado" ${d.miembro ? '' : 'disabled'}>${optsG}</select></label>
        <label class="campo"><span>Élite</span><select class="entrada" data-campo="elite" ${d.miembro ? '' : 'disabled'}>${optsE}</select></label>
        <div class="campo"><span>Permiso en el panel</span><div class="pend-permiso ${valido ? '' : 'invalido'}">${valido ? `${esc(permiso)} <small>(automático)</small>` : 'Solo élites o de SGT para arriba'}</div></div>
        <div class="pend-acciones">
          <button class="btn primario" data-accion="aprobar">Aprobar</button>
          <button class="btn" data-accion="rechazar">Rechazar</button>
        </div></div>`;
    };
    $('#pendientes').innerHTML = `
      <div class="pend-cab"><h3>Cuentas pendientes de aprobación</h3>${pend.length ? `<span class="menu-contador">${pend.length}</span>` : ''}</div>
      ${pend.length
        ? `<p class="ayuda" style="margin-top:0">Estas cuentas se registraron pero no pueden entrar al panel hasta que las apruebes. Revisá lo que declararon, elegí a qué miembro de la legión corresponde cada una (o agregalo como miembro nuevo) y su rango; si el rango no coincide con el que figura, se actualiza en Miembros de la legión.</p>
           ${pend.map(tarjeta).join('')}`
        : '<p class="vacio-chico">No hay cuentas esperando aprobación.</p>'}
      ${sinDatos.length ? `<details class="pend-rechazadas"><summary>Todavía completando sus datos in-game (${sinDatos.length})</summary>
        ${sinDatos.map(p => `<div class="pend-rech"><span><strong>${esc(p.nombre)}</strong> <small>${esc(p.email)} · ${fecha(p)}</small></span>
          <span><button class="btn chico" data-accion-sd="rechazar" data-id="${p.id}">Rechazar</button>
          <button class="btn chico peligro" data-borrar-pend="${p.id}">Borrar</button></span></div>`).join('')}</details>` : ''}
      ${rech.length ? `<details class="pend-rechazadas"><summary>Cuentas rechazadas (${rech.length})</summary>
        ${rech.map(p => `<div class="pend-rech"><span><strong>${esc(p.nombre)}</strong> <small>${esc(p.email)} · ${fecha(p)}</small></span>
          <span><button class="btn chico" data-reabrir="${p.id}">Volver a pendientes</button>
          <button class="btn chico peligro" data-borrar-pend="${p.id}">Borrar</button></span></div>`).join('')}</details>` : ''}`;
  }

  $('#pendientes').onchange = ev => {
    const caja = ev.target.closest('[data-pend]'); if (!caja) return;
    const p = perfiles.find(x => String(x.id) === caja.dataset.pend), d = datosDe(p), campo = ev.target.dataset.campo;
    if (campo === 'miembro') {
      const v = ev.target.value;
      d.miembro = v === 'nuevo' ? 'nuevo' : v ? +v : '';
      const m = candidatos.find(m => m.id === d.miembro);
      d.grado = gradoPropuesto(p, m); d.elite = m?.elite || '';
      pintarPendientes();
    } else if (campo === 'grado') { d.grado = ev.target.value; pintarPendientes(); }
    else if (campo === 'elite') { d.elite = ev.target.value; pintarPendientes(); }
  };
  $('#pendientes').onclick = async ev => {
    const bp = ev.target.closest('[data-borrar-pend]');
    if (bp) return borrarCuenta(perfiles.find(x => String(x.id) === bp.dataset.borrarPend));
    const sd = ev.target.closest('[data-accion-sd]');
    if (sd) {
      const p = perfiles.find(x => String(x.id) === sd.dataset.id);
      if (!await confirmar('Rechazar cuenta', `¿Rechazar la cuenta de ${p.nombre} (${p.email})? No va a poder entrar al panel.`, 'Rechazar')) return;
      try { await api.cambiarEstadoCuenta(p.id, 'rechazada'); p.estado = 'rechazada'; aviso(`Cuenta de ${p.nombre} rechazada.`); pintar(); } catch (e) { fallo(e); }
      return;
    }
    const reabrir = ev.target.closest('[data-reabrir]');
    if (reabrir) {
      const p = perfiles.find(x => String(x.id) === reabrir.dataset.reabrir);
      try { await api.cambiarEstadoCuenta(p.id, 'pendiente'); p.estado = 'pendiente'; aviso(`${p.nombre} volvió a pendientes.`); pintar(); actualizarPendientes(); }
      catch (e) { fallo(e); }
      return;
    }
    const b = ev.target.closest('[data-accion]'); if (!b) return;
    const p = perfiles.find(x => String(x.id) === b.closest('[data-pend]').dataset.pend), d = datosDe(p);
    if (b.dataset.accion === 'rechazar') {
      if (!await confirmar('Rechazar cuenta', `¿Rechazar la cuenta de ${p.nombre} (${p.email})? No va a poder entrar al panel. Después la podés volver a pendientes.`, 'Rechazar')) return;
      try { await api.cambiarEstadoCuenta(p.id, 'rechazada'); p.estado = 'rechazada'; aviso(`Cuenta de ${p.nombre} rechazada.`); pintar(); actualizarPendientes(); }
      catch (e) { fallo(e); }
      return;
    }
    const esNuevo = d.miembro === 'nuevo';
    const m = esNuevo ? null : candidatos.find(x => x.id === d.miembro);
    if (!esNuevo && !m) return aviso('Elegí a qué miembro de la legión corresponde la cuenta.', 'error');
    if (!d.grado) return aviso('Elegí el rango en la legión.', 'error');
    if (!esDeLegion({ grado: d.grado, elite: d.elite || m?.elite })) return aviso('Solo se aprueban cuentas de élites o de Sargento (SGT) para arriba.', 'error');
    const permiso = nombreRango(rangoWebDe(d.grado, d.elite || m?.elite));
    const cambiaGrado = m && normRango(d.grado) !== normRango(m.grado);
    const texto = esNuevo
      ? `Se agrega a ${d.grado} ${p.decl_clon} como miembro nuevo de la legión y ${p.nombre} va a poder entrar al panel como ${permiso}.`
      : `${p.nombre} va a poder entrar al panel como ${permiso}, vinculada a ${d.grado} ${m.nombre}.`
        + (m.tropa ? ` ${m.nombre} pasa de tropas a la Legión, con todo su historial.` : '')
        + (cambiaGrado ? ` Su rango en la legión cambia de ${m.grado || '—'} a ${d.grado}.` : '');
    if (!await confirmar('Aprobar cuenta', texto, 'Aprobar')) return;
    b.disabled = true;
    try {
      const r = await api.aprobarCuenta(p.id, { miembro_id: esNuevo ? null : m.id, grado: d.grado, elite: d.elite });
      elegidos.delete(p.id);
      aviso(`Cuenta de ${p.nombre} aprobada y vinculada a ${d.grado} ${esNuevo ? p.decl_clon : m.nombre}.`);
      if (r) Object.assign(p, r);
      actualizarPendientes(); navegar();
    } catch (e) { fallo(e); b.disabled = false; }
  };
  // Si alguien se registra mientras está abierta la sección, aparece sola
  if (!MODO_DEMO) alSalir(cont, api.suscribir('perfiles', async () => {
    try { perfiles = await api.listarPerfiles(); pintar(); } catch {}
  }));

  pintar();
}

/* ------------------------------------------------------------ arranque */
async function arrancar() {
  $$('[data-nombre-sitio]').forEach(e => e.textContent = NOMBRE_SITIO);
  $$('[data-demo]').forEach(e => e.hidden = !MODO_DEMO);
  iniciarAcceso();
  $('#btn-salir').onclick = async () => {
    if (estado.subPendientes) { try { estado.subPendientes(); } catch {} estado.subPendientes = null; }
    await api.salir(); estado.perfil = null; location.hash = ''; mostrarAcceso();
  };
  $('#btn-espera-salir').onclick = async () => {
    if (limpiarEspera) { try { limpiarEspera(); } catch {} limpiarEspera = null; }
    await api.salir(); location.hash = ''; mostrarAcceso();
  };
  $('#btn-espera-comprobar').onclick = () => comprobarEspera(true);
  $('#btn-espera-corregir').onclick = () => { corrigiendoDatos = true; comprobarEspera(false); };
  $('#btn-menu').onclick = () => $('#app').classList.toggle('menu-abierto');
  $('#cortina').onclick = () => $('#app').classList.remove('menu-abierto');
  $('#modal-cerrar').onclick = cerrarModal;
  $('#modal-fondo').onclick = ev => { if (ev.target.id === 'modal-fondo') cerrarModal(); };
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#modal-fondo').hidden) cerrarModal(); });
  window.addEventListener('hashchange', navegar);

  try {
    const perfil = await api.sesionActual();
    perfil ? await entrarApp(perfil) : mostrarAcceso();
  } catch (e) { fallo(e); mostrarAcceso(); }
}

arrancar();


/* ============================================================ MODO ORDEN (Administrador Web) */
// Con el modo activo se pueden arrastrar nombres (filas o tarjetas con data-mid) para cambiar el orden
// dentro del mismo rango. El orden se guarda en miembros.orden y lo usan todas las listas.
const SECCIONES_ORDENABLES = ['escalafon', 'suboficiales', 'elites', 'bu', 'miembros', 'oficiales'];
try { estado.ordenando = localStorage.getItem('bd21_ordenando') === '1'; } catch { estado.ordenando = false; }
$('#btn-ordenar').onclick = () => {
  estado.ordenando = !estado.ordenando;
  try { localStorage.setItem('bd21_ordenando', estado.ordenando ? '1' : '0'); } catch {}
  aviso(estado.ordenando ? 'Modo orden activado: arrastrá los nombres (solo dentro del mismo rango).' : 'Modo orden desactivado.');
  navegar();
};

// Marca como arrastrables las filas/tarjetas mientras el modo está activo
new MutationObserver(() => {
  if (!document.body.classList.contains('ordenando')) return;
  $$('#contenido [data-mid]:not([draggable])').forEach(el => el.setAttribute('draggable', 'true'));
}).observe($('#contenido'), { childList: true, subtree: true });

let arrastreOrden = null;
document.addEventListener('dragstart', ev => {
  if (!document.body.classList.contains('ordenando')) return;
  const el = ev.target.closest?.('#contenido [data-mid]'); if (!el) return;
  arrastreOrden = { el, antes: hermanosOrden(el).map(x => x.dataset.mid).join(',') };
  el.classList.add('arrastrando');
  ev.dataTransfer.effectAllowed = 'move';
  ev.dataTransfer.setData('text/plain', el.dataset.mid);
  try { ev.dataTransfer.setDragImage(el, 20, 20); } catch {}
});
// Los del mismo rango dentro del mismo contenedor, en el orden en que se ven
const hermanosOrden = el => [...el.parentElement.children].filter(x => x.dataset?.mid && x.dataset.rango === el.dataset.rango);
document.addEventListener('dragover', ev => {
  if (!arrastreOrden) return;
  const dest = ev.target.closest?.('[data-mid]');
  const el = arrastreOrden.el;
  if (!dest || dest === el || dest.parentElement !== el.parentElement || dest.dataset.rango !== el.dataset.rango) {
    if (dest && dest !== el) ev.dataTransfer.dropEffect = 'none';
    return;
  }
  ev.preventDefault(); ev.dataTransfer.dropEffect = 'move';
  const r = dest.getBoundingClientRect();
  const horizontal = dest.tagName !== 'TR' && r.width < r.height * 3.5;   // tarjetas en grilla: según X; filas: según Y
  const despues = horizontal ? ev.clientX > r.left + r.width / 2 : ev.clientY > r.top + r.height / 2;
  if (despues ? dest.nextElementSibling !== el : dest.previousElementSibling !== el) dest.parentElement.insertBefore(el, despues ? dest.nextElementSibling : dest);
});
document.addEventListener('drop', ev => { if (arrastreOrden) ev.preventDefault(); });
document.addEventListener('dragend', async () => {
  if (!arrastreOrden) return;
  const { el, antes } = arrastreOrden; arrastreOrden = null;
  el.classList.remove('arrastrando');
  const ids = hermanosOrden(el).map(x => +x.dataset.mid);
  if (ids.join(',') === antes) return;
  try { await guardarOrden(ids); aviso('Orden guardado.'); }
  catch (e) { fallo(e); }
  navegar();
});

// Reparte los lugares que ya ocupan esos miembros (dentro de su rango) en el nuevo orden.
async function guardarOrden(ids) {
  const todos = await api.listarMiembros();
  const elegidos = ids.map(id => todos.find(m => m.id === id)).filter(Boolean);
  const rangos = new Set(elegidos.map(m => normRango(m.grado)));
  const cambios = [];
  for (const rg of rangos) {
    // todo el rango en su orden actual, numerado de 10 en 10
    const lista = todos.filter(m => normRango(m.grado) === rg).sort(compararRango);
    const nuevos = elegidos.filter(m => normRango(m.grado) === rg);
    const set = new Set(nuevos.map(m => m.id));
    let k = 0;
    const final = lista.map(m => set.has(m.id) ? nuevos[k++] : m);
    final.forEach((m, i) => { const o = (i + 1) * 10; if (m.orden !== o) cambios.push({ id: m.id, orden: o }); });
  }
  if (cambios.length) await api.ordenarMiembros(cambios);
}


/* ============================================================ RETRATO PROPIO (menú y perfil) */
async function pintarAvatarUsuario(m) {
  const ids = await idsBUActual();
  const r = retratoDe(m, ids);
  const av = $('#usuario-avatar');
  av.classList.add('con-retrato'); av.classList.toggle('iconico', r.tipo === 'iconico');
  av.innerHTML = `<img src="${r.src}" alt="">`;
}
// Selector de modelo en el propio perfil
document.addEventListener('click', async ev => {
  const b = ev.target.closest('#modelo-opciones [data-modelo]'); if (!b || b.classList.contains('activo')) return;
  const clave = b.dataset.modelo;
  $$('#modelo-opciones [data-modelo]').forEach(x => x.disabled = true);
  try {
    await api.elegirModelo(clave);
    aviso('Modelo guardado.');
    const m = (await api.listarMiembros()).find(x => x.id === estado.perfil.miembro_id);
    if (m) { pintarAvatarUsuario(m); pintarOpcionesModelo(m); }
  } catch (e) { fallo(e); $$('#modelo-opciones [data-modelo]').forEach(x => x.disabled = false); }
});
async function pintarOpcionesModelo(m) {
  const cont = $('#modelo-opciones'); if (!cont) return;
  const ids = await idsBUActual();
  const lista = modelosDe(m, ids), actual = retratoDe(m, ids).tipo;
  cont.innerHTML = lista.map(o => `<button class="modelo-op ${o.clave === actual ? 'activo' : ''}" data-modelo="${o.clave}" ${lista.length === 1 ? 'disabled' : ''}>
    <span class="modelo-img ${o.clave}"><img src="${o.src}" alt=""></span><span>${esc(o.nombre)}</span></button>`).join('');
  const r = retratoDe(m, ids), pr = $('#perfil-retrato');
  if (pr) { pr.className = `perfil-avatar con-retrato ${r.tipo}`; pr.innerHTML = `<img src="${r.src}" alt="">`; }
}
// Al abrir el propio perfil, dibuja las opciones
new MutationObserver(() => {
  const cont = $('#modelo-opciones');
  if (cont && !cont.dataset.listo) {
    cont.dataset.listo = '1';
    api.listarMiembros().then(ms => { const m = ms.find(x => x.id === estado.perfil?.miembro_id); if (m) pintarOpcionesModelo(m); }).catch(() => {});
  }
}).observe($('#contenido'), { childList: true, subtree: true });
