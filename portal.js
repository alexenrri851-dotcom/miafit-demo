/* MIA FIT · acceso y portal de socios de DEMOSTRACIÓN.
   AUTENTICACIÓN SOLO DE DEMOSTRACIÓN: no protege nada. No hay servidor, reservas, pagos ni registro reales.
   La «sesión» es una marca de demo en sessionStorage; la contraseña no se guarda en ningún sitio. */
import * as C from './config.js';
import { EJERCICIOS, GRUPOS, porId, figura } from './ejercicios.js';
import { waHtml, pricesHtml } from './shared.js';
import { mountAssistant } from './asistente.js';
import { viewCalendario } from './calendario.js';

const SKEY = 'miafit.demo.session', NS = 'miafit.demo.';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const get = (k, d) => { try { const v = localStorage.getItem(NS + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch { /* sin almacenamiento: la demo sigue sin recordar */ } };
const session = () => { try { const s = JSON.parse(sessionStorage.getItem(SKEY)); return s && s.demo === true ? s : null; } catch { return null; } };

/* Primero lo que se busca a primera vista: entrenamiento, horario, tarifas y contacto. Lo demás, aparte (en el móvil, bajo «Más»). */
const MAIN = [['resumen', 'Resumen', 'Inicio'], ['entrenamiento', 'Mi entrenamiento', 'Entreno'], ['horarios', 'Horarios y clases', 'Horario'], ['calendario', 'Mi calendario', 'Agenda'], ['contacto', 'Contacto', 'Contacto']];
const MORE = [['tarifas', 'Tarifas', 'Tarifas'], ['membresia', 'Membresía', 'Plan'], ['acceso', 'Acceso al gimnasio', 'Acceso'], ['perfil', 'Perfil y preferencias', 'Perfil'], ['ayuda', 'Ayuda', 'Ayuda']];
const SECTIONS = [...MAIN, ...MORE, ['mas', 'Más opciones', 'Más']];
const ICON = { resumen: 'M4 11l8-6 8 6v8H4z', calendario: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3', horarios: 'M4 5h16v14H4zM4 10h16M9 5v14', entrenamiento: 'M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12', tarifas: 'M12 3v18M16 7.500c-1-1.200-2.500-1.800-4-1.800-2.200 0-4 1.200-4 3s1.800 2.500 4 3 4 1.200 4 3-1.800 3-4 3c-1.600 0-3.200-.7-4.200-2', contacto: 'M5 5h14v10H10l-5 4z', membresia: 'M3 7h18v10H3zM3 11h18', acceso: 'M5 4h10l4 4v12H5zM9 14h6', perfil: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c1-4 4-6 8-6s7 2 8 6', ayuda: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.500 9.500a2.500 2.500 0 114 2c-1 .8-1.500 1.200-1.500 2.500M12 17h.01', mas: 'M5 12h.01M12 12h.01M19 12h.01' };
const ico = id => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;

let ctx, root, esc, pendingSay = '';
const tagFor = c => (c === 'Boxeo Kids' || c === 'MMA Kids' || c === 'Dance Style Kids') ? C.AGES.kids : c === 'Boxeo Junior' ? C.AGES.junior : '';
const still = () => ctx.motionState();

/* ---- hora de Madrid y próxima clase de la parrilla real ---- */
function madrid() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Madrid', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: (+p.hour % 24) * 60 + +p.minute };
}
const startMin = t => { const [h, m] = t.split('-')[0].split(':').map(Number); return h * 60 + m; };
function nextClass() {
  const n = madrid();
  for (let add = 0; add < 8; add++) {
    const dow = (n.dow + add) % 7; if (dow < 1 || dow > 5) continue;
    const key = C.DAYS[dow - 1][0];
    for (const r of C.SCHEDULE) { if ((r.d[key] || []).length && (add > 0 || startMin(r.t) > n.min)) return { day: C.DAYS[dow - 1][1], key, t: r.t, classes: r.d[key], today: add === 0 }; }
  }
  return null;
}
const weekKey = () => { const d = new Date(); const j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + '-' + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); };

/* ---- acceso ---- */
const EYE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4l16 16"/></svg>';
const TICK = '<svg class="tick" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const MAILRE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function planPick(dentro) {
  let p = null; try { p = JSON.parse(sessionStorage.getItem('miafit.demo.plan')); } catch { /* nada */ }
  return p && p.name ? `<p class="plan-pick" role="status">Has elegido <strong>${esc(p.name)}</strong> (${esc(p.price)}) para ${esc(p.act)}. ${dentro ? 'Inscripción de demo: no se ha cobrado ni avisado al gimnasio.' : 'Entra para seguir con la inscripción de demo.'}</p>` : '';
}
function viewLogin() {
  const remembered = get('remember', null);
  document.title = 'Acceso de socios · MIA FIT (demo)';
  root.dataset.sec = ''; asistente && asistente.hide();
  root.innerHTML = `<main class="app-login" id="app-main" tabindex="-1"><div class="login-card board in">
    <a class="back" href="#inicio">Volver a la web</a>
    <img src="img/logo-marca.webp" width="296" height="462" alt="" class="lg-logo">
    <h1>Área de usuario</h1>${planPick()}
    <p class="demo-flag" role="note">Acceso de demostración. No protege nada y no guarda tu contraseña.</p>
    <form id="login-form" novalidate>
      <label for="l-email">Correo</label>
      <div class="fld" id="fld-email"><input id="l-email" type="email" autocomplete="username" aria-describedby="e-email" value="${esc(remembered || C.DEMO_USER.email)}">${TICK}</div>
      <p class="ferr" id="e-email" role="alert" hidden></p>
      <label for="l-pass">Contraseña</label>
      <div class="fld pass" id="fld-pass"><input id="l-pass" type="password" autocomplete="current-password" aria-describedby="e-pass" value="${esc(C.DEMO_USER.password)}">${TICK}<button type="button" id="l-eye" class="eye" aria-pressed="false" aria-controls="l-pass" aria-label="Mostrar contraseña">${EYE}</button></div>
      <p class="ferr" id="e-pass" role="alert" hidden></p>
      <label class="check"><input type="checkbox" id="l-rem" ${remembered ? 'checked' : ''}> Recordarme (solo el correo, en este navegador)</label>
      <p class="err" id="l-err" role="alert" hidden></p>
      <button class="btn btn-red" type="submit">Entrar como socio demo</button>
    </form>
    <button type="button" class="linkbtn" id="l-forgot" aria-expanded="false" aria-controls="forgot">¿Has olvidado tu contraseña?</button>
    <form id="forgot" hidden novalidate><label for="f-mail">Tu correo</label><input id="f-mail" type="email" autocomplete="email"><button class="btn btn-line" type="submit">Enviar enlace</button><p class="ok" id="f-ok" role="status" hidden>Demo: no se envía ningún correo. En la web real, aquí recibirías un enlace para cambiar la contraseña.</p></form>
  </div></main>`;
  const err = $('#l-err'), em = $('#l-email'), pw = $('#l-pass');
  const state = (inp, fld, errEl, bad, msg, touched) => {
    const ok = !bad && inp.value.length > 0;
    fld.classList.toggle('is-valid', ok); fld.classList.toggle('is-bad', !!bad && touched);
    inp.setAttribute('aria-invalid', String(!!bad && touched)); errEl.hidden = !(bad && touched); errEl.textContent = bad && touched ? msg : '';
  };
  const chkE = t => state(em, $('#fld-email'), $('#e-email'), !MAILRE.test(em.value.trim()), em.value.trim() ? 'Escribe un correo con @ y dominio, por ejemplo nombre@correo.es.' : 'Escribe tu correo.', t);
  const chkP = t => state(pw, $('#fld-pass'), $('#e-pass'), pw.value.length < 1, 'Escribe tu contraseña.', t);
  em.addEventListener('input', () => chkE(em.dataset.t === '1')); em.addEventListener('blur', () => { em.dataset.t = '1'; chkE(true); });
  pw.addEventListener('input', () => chkP(pw.dataset.t === '1')); pw.addEventListener('blur', () => { pw.dataset.t = '1'; chkP(true); });
  chkE(false); chkP(false);
  $('#l-eye').addEventListener('click', e => {
    const b = e.currentTarget, show = pw.type === 'password'; const s = pw.selectionStart, f = pw.selectionEnd;
    pw.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', String(show)); b.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña'); pw.focus(); try { pw.setSelectionRange(s, f); } catch { /* nada */ }
  });
  $('#login-form').addEventListener('submit', e => {
    e.preventDefault(); em.dataset.t = pw.dataset.t = '1'; chkE(true); chkP(true);
    if (!MAILRE.test(em.value.trim()) || !pw.value) { (!MAILRE.test(em.value.trim()) ? em : pw).focus(); err.hidden = true; return; }
    const ok = em.value.trim().toLowerCase() === C.DEMO_USER.email && pw.value === C.DEMO_USER.password;
    if (!ok) { err.hidden = false; err.textContent = 'Demo: usa el correo y la contraseña que aparecen rellenos.'; return; }
    err.hidden = true; set('remember', $('#l-rem').checked ? C.DEMO_USER.email : null);
    sessionStorage.setItem(SKEY, JSON.stringify({ demo: true, name: C.DEMO_USER.name, t: Date.now() }));
    const go = () => { location.hash = '#portal/resumen'; };
    if (still()) go(); else { $('.login-card').classList.add('leaving'); setTimeout(go, 240); }
  });
  $('#l-forgot').addEventListener('click', e => { const f = $('#forgot'); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) $('#f-mail').focus(); });
  $('#forgot').addEventListener('submit', e => { e.preventDefault(); $('#f-ok').hidden = false; });
}

/* ---- portal: la cabecera y la navegación se quedan; solo cambia el contenido ---- */
let asistente = null;
// foto de cabecera por apartado (fotos reales de la sala)
const BAN = { resumen: 'sala-sala-amplia', entrenamiento: 'sala-mancuernas', horarios: 'sala-spinning', calendario: 'zona-funcional', contacto: 'fachada', tarifas: 'sala-racks', membresia: 'sala-bancos', acceso: 'fachada', perfil: 'sala-maquinas', ayuda: 'sala-discos', mas: 'sala-fila-maquinas' };
function shell(id, inner) {
  const sec = SECTIONS.find(s => s[0] === id);
  document.title = sec[1] + ' · Portal de socios · MIA FIT (demo)';
  let p = $('.portal', root);
  if (!p) {
    const link = s => `<a href="#portal/${s[0]}" data-sec="${s[0]}">${ico(s[0])}<span class="long">${s[1]}</span><span class="short">${s[2]}</span></a>`;
    root.innerHTML = `<div class="portal fresh"><header class="p-head"><a class="brand" href="#portal/resumen" aria-label="MIA FIT, resumen del portal"><img src="img/logo-marca.webp" width="296" height="462" alt=""><span class="brand-word">MIA FIT</span></a><span class="demo-tag">Demo</span><a class="p-back" href="#inicio">Volver a la web</a></header>
      <nav class="p-nav" aria-label="Portal de socios">${MAIN.map(link).join('')}<span class="nav-sep" aria-hidden="true"></span>${MORE.map(s => link(s).replace('<a ', '<a class="more" ')).join('')}<a href="#portal/mas" data-sec="mas" class="only-m">${ico('mas')}<span class="short">Más</span><span class="sr">Más opciones</span></a></nav>
      <main class="p-main" id="app-main" tabindex="-1"></main></div>`;
    p = $('.portal', root); setTimeout(() => p.classList.remove('fresh'), 900);
  }
  const changed = root.dataset.sec !== id; root.dataset.sec = id;
  $$('.p-nav a', p).forEach(a => { const s = a.dataset.sec, cur = s === id || (s === 'mas' && MORE.some(m => m[0] === id) ); if (cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const main = $('.p-main', p);
  main.innerHTML = `<header class="p-hero"><img src="img/${BAN[id] || 'sala-sala-amplia'}.webp" alt="" width="720" height="1280" decoding="async"><h1>${sec[1]}</h1></header>${inner}<p class="sr" id="p-live" role="status" aria-live="polite"></p>`;
  main.classList.toggle('enter', false);
  if (changed && !still()) { void main.offsetWidth; main.classList.add('enter'); }
  if (pendingSay) { const t = pendingSay; pendingSay = ''; setTimeout(() => { const l = $('#p-live'); if (l) l.textContent = t; }, 50); }
  return changed;
}
const DAYKEYS = C.DAYS.map(d => d[0]);

function viewResumen() {
  const nx = nextClass(), done = get('done-' + weekKey(), {}), n = Object.values(done).filter(Boolean).length;
  shell('resumen', `<p class="lead">Hola, ${esc(C.DEMO_USER.name)}. Esta es tu semana de demostración.</p>${planPick(true)}
    <div class="p-grid">
      <section class="card"><h2>Próxima clase <span class="badge">Ejemplo</span></h2>${nx ? `<p class="big">${esc(nx.classes.join(' · '))}</p><p>${nx.today ? 'Hoy' : esc(nx.day)}, ${esc(nx.t)}</p><p class="muted">Sacada de la parrilla publicada en septiembre de 2026.</p><a class="btn btn-line" href="#portal/horarios">Ver horarios y reservar</a>` : '<p>No hay clases en la parrilla.</p>'}</section>
      <section class="card"><h2>Sesiones de la semana <span class="badge">Ejemplo</span></h2><p class="big">${n} de ${DAYKEYS.length}</p><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${DAYKEYS.length}" aria-valuenow="${n}" aria-label="Sesiones hechas esta semana"><i style="transform:scaleX(${n / DAYKEYS.length})"></i></div><p class="muted">Márcalas en «Mi entrenamiento».</p><a class="btn btn-line" href="#portal/entrenamiento">Ir a mi entrenamiento</a></section>
      <section class="card"><h2>Tu plan</h2><p class="big">${esc(C.PLAN_DEMO.name)}</p><p class="muted">${esc(C.PLAN_DEMO.renewal)}</p><a class="btn btn-line" href="#portal/membresia">Ver membresía</a></section>
    </div>
    <div class="quick-links" aria-label="Accesos rápidos"><a class="chip" href="#portal/calendario">Mi calendario</a><a class="chip" href="#portal/tarifas">Tarifas</a><a class="chip" href="#portal/contacto">Contacto</a><a class="chip" href="#portal/entrenamiento">Biblioteca de ejercicios</a></div>`);
}

function viewHorarios() {
  const st = viewHorarios.st = viewHorarios.st || { day: null, fam: 'todas' }; const dow = madrid().dow;
  if (!st.day) st.day = dow >= 1 && dow <= 5 ? DAYKEYS[dow - 1] : 'L';
  const res = get('reservas', {});
  const rows = C.SCHEDULE.filter(r => (r.d[st.day] || []).length);
  const items = rows.map(r => r.d[st.day].map(c => ({ t: r.t, c, f: C.familyOf(c) }))).flat().filter(x => st.fam === 'todas' || x.f.id === st.fam);
  shell('horarios', `<p class="muted">${esc(C.SCHEDULE_NOTE)} «Reservar plaza» solo guarda la reserva en este navegador.</p>
    <div class="filters" role="group" aria-label="Filtrar por familia">${[['todas', 'Todas'], ...C.FAMILIES.map(f => [f.id, f.name])].map(([id, n]) => `<button type="button" class="chip" data-fam="${id}" aria-pressed="${st.fam === id}">${esc(n)}</button>`).join('')}</div>
    <div class="day-tabs2" role="tablist" aria-label="Día de la semana">${C.DAYS.map(([k, n]) => `<button role="tab" type="button" id="pd-${k}" aria-controls="pd-panel" aria-selected="${st.day === k}" tabindex="${st.day === k ? 0 : -1}" data-day="${k}">${n}</button>`).join('')}</div>
    <div id="pd-panel" role="tabpanel" aria-labelledby="pd-${st.day}" tabindex="0" class="cls-list">${items.length ? items.map(x => { const key = st.day + '|' + x.t + '|' + x.c, on = !!res[key]; return `<div class="cls-row"><time>${esc(x.t)}</time><div><strong>${esc(x.c)}</strong><span class="muted">${esc(x.f.name)}${tagFor(x.c) ? ' · ' + esc(tagFor(x.c)) : ''}</span></div><button type="button" class="btn ${on ? 'btn-line' : 'btn-red'} btn-sm" data-res="${esc(key)}" aria-pressed="${on}">${on ? 'Cancelar reserva' : 'Reservar plaza'}</button></div>`; }).join('') : '<p class="empty">No hay clases de esta familia ese día. Prueba con «Todas» u otro día.</p>'}</div>
    <h2 class="sub">Tus reservas de demo</h2><div id="res-list">${resList(res)}</div><p><a class="btn btn-line btn-sm" href="#portal/calendario">Verlas en mi calendario</a></p>`);
  $$('[data-fam]').forEach(b => b.addEventListener('click', () => { st.fam = b.dataset.fam; viewHorarios(); $(`[data-fam="${st.fam}"]`).focus(); }));
  const tabs = $('.day-tabs2');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (!b) return; st.day = b.dataset.day; viewHorarios(); $('#pd-' + st.day).focus(); });
  tabs.addEventListener('keydown', e => { let i = DAYKEYS.indexOf(st.day); if (e.key === 'ArrowRight') i = (i + 1) % 5; else if (e.key === 'ArrowLeft') i = (i + 4) % 5; else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = 4; else return; e.preventDefault(); st.day = DAYKEYS[i]; viewHorarios(); $('#pd-' + st.day).focus(); });
  $('#pd-panel').addEventListener('click', e => {
    const b = e.target.closest('[data-res]'); if (!b) return; const r = get('reservas', {}), k = b.dataset.res;
    if (r[k]) { delete r[k]; ctx.toast('Reserva cancelada (demo)'); } else { r[k] = true; ctx.toast('Plaza reservada en la demo. No se ha avisado al gimnasio.'); }
    set('reservas', r); const y = scrollY; viewHorarios(); scrollTo(0, y); const nb = $(`[data-res="${CSS.escape(k)}"]`); if (nb) { nb.focus(); if (r[k] && !still()) nb.classList.add('bounce'); }
  });
}
function resList(res) {
  const ks = Object.keys(res);
  if (!ks.length) return '<p class="empty">Aún no has reservado ninguna clase. Elige un día y pulsa «Reservar plaza».</p>';
  return '<ul class="res">' + ks.map(k => { const [d, t, c] = k.split('|'); return `<li><strong>${esc(c)}</strong> · ${esc(C.DAYS.find(x => x[0] === d)[1])}, ${esc(t)}</li>`; }).join('') + '</ul>';
}

/* ---- tarifas y contacto ---- */
function viewTarifas() {
  shell('tarifas', `<p class="muted">${esc(C.TARIFAS_NOTE)} Tu plan de demostración: <strong>${esc(C.PLAN_DEMO.name)}</strong>.</p><div class="prices p-prices">${pricesHtml()}</div>
    <div class="help-cta">${waHtml('btn btn-line', 'Consultar por WhatsApp')}<a class="btn btn-line" href="${C.CONTACT.phoneTel}">Llamar al&nbsp;${esc(C.CONTACT.phoneText)}</a></div>`);
}
function viewContacto() {
  shell('contacto', `<p class="muted">${esc(C.BOOKING_TODAY)}</p>
    <div class="help-cta">${waHtml('btn btn-red', 'Escribir por WhatsApp')}<a class="btn btn-line" href="${C.CONTACT.phoneTel}">Llamar al&nbsp;${esc(C.CONTACT.phoneText)}</a><a class="btn btn-line" href="${C.CONTACT.instagramUrl}" target="_blank" rel="noopener">Escribir por Instagram</a><a class="btn btn-line" href="${C.CONTACT.mapsUrl}" target="_blank" rel="noopener">Cómo llegar</a></div>
    <div class="p-grid"><section class="card"><h2>Dónde estamos</h2><p>${esc(C.CONTACT.addressShort)}<br>${esc(C.CONTACT.addressCity)}</p><p class="muted">Zonas cercanas: ${esc(C.CERCA.join(', '))}.</p></section>
    <section class="card"><h2>Horario de apertura</h2><dl class="mini-hours">${C.HOURS.rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p class="muted">${esc(C.HOURS.note)}</p></section></div>`);
}
function viewMas() {
  shell('mas', `<p class="muted">El resto del portal.</p><div class="more-list">${MORE.map(s => `<a class="card more-card" href="#portal/${s[0]}">${ico(s[0])}<span>${esc(s[1])}</span></a>`).join('')}</div>`);
}

/* ---- entrenamiento: rutinas propias + biblioteca de ejercicios ---- */
const clone = r => ({ id: r.id, name: r.name, items: r.items.map(([k, s]) => ({ k, n: porId(k).n, s })) });
const loadRoutines = () => { const r = get('rutinas2', null); return Array.isArray(r) ? r : [clone(C.ROUTINE_EXAMPLE)]; };
const saveRoutines = r => set('rutinas2', r);
const uid = () => 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e3);
const ES = () => viewEntreno.st = viewEntreno.st || { tab: 'rutinas', grupo: 'pecho', dest: null, confirm: null };
const say = t => { pendingSay = t; };

function viewEntreno() {
  const st = ES(), routines = loadRoutines(), wk = 'done-' + weekKey(), done = get(wk, {}), n = Object.values(done).filter(Boolean).length;
  if (!routines.find(r => r.id === st.dest)) st.dest = routines[0] ? routines[0].id : null;
  const tab = (id, nm) => `<button role="tab" type="button" id="tb-${id}" aria-controls="tp-${id}" aria-selected="${st.tab === id}" tabindex="${st.tab === id ? 0 : -1}" data-tab="${id}">${nm}</button>`;
  const notice = `<p class="aviso" role="note">${esc(C.EJERCICIOS_AVISO)}</p>`;
  let panel;
  if (st.tab === 'rutinas') {
    panel = `${notice}<div class="r-tools"><button type="button" class="btn btn-red btn-sm" data-new="1">Nueva rutina</button><button type="button" class="btn btn-line btn-sm" data-restore="1">Restaurar ejemplo</button></div>
      <div class="routines">${routines.length ? routines.map(r => routineCard(r, st)).join('') : '<p class="empty">No tienes rutinas. Crea una con «Nueva rutina» o vuelve al ejemplo con «Restaurar ejemplo».</p>'}</div>`;
  } else {
    const list = EJERCICIOS.filter(e => e.g === st.grupo), dest = routines.find(r => r.id === st.dest);
    panel = `${notice}<div class="lib-bar"><label for="lib-dest">Añadir a la rutina</label><select id="lib-dest"${routines.length ? '' : ' disabled'}>${routines.map(r => `<option value="${esc(r.id)}"${r.id === st.dest ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>
      <div class="filters grp" role="group" aria-label="Grupo muscular">${GRUPOS.map(([id, nm]) => `<button type="button" class="chip" data-grupo="${id}" aria-pressed="${st.grupo === id}">${nm}</button>`).join('')}</div>
      ${routines.length ? '' : '<p class="empty">Crea una rutina en «Mis rutinas» para poder añadir ejercicios.</p>'}
      <div class="ex-grid">${list.map(e => `<article class="ex-card">${figura(e)}<h3>${esc(e.n)}</h3><p class="eq">${esc(e.eq)}</p><ol>${e.p.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="sets">Ejemplo: ${esc(e.s)}</p><button type="button" class="btn btn-line btn-sm" data-add="${e.id}"${dest ? '' : ' disabled'}>Añadir a ${dest ? '«' + esc(dest.name) + '»' : 'una rutina'}</button></article>`).join('')}</div>`;
  }
  shell('entrenamiento', `<p class="muted">${esc(C.ROUTINE_NOTE)}</p>
    <section class="card"><h2>Sesiones de esta semana <span class="badge">Ejemplo</span></h2><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${n}" aria-label="Sesiones hechas esta semana"><i style="transform:scaleX(${n / 5})"></i></div><p class="muted">${n} de 5 días marcados como hechos.</p>
      <div class="days">${C.DAYS.map(([k, nm]) => `<button type="button" class="chip" data-done="${k}" aria-pressed="${!!done[k]}">${nm}${done[k] ? ': hecha' : ''}</button>`).join('')}</div></section>
    <div class="tabs2" role="tablist" aria-label="Entrenamiento">${tab('rutinas', 'Mis rutinas')}${tab('biblioteca', 'Biblioteca de ejercicios')}</div>
    <div role="tabpanel" id="tp-${st.tab}" aria-labelledby="tb-${st.tab}" tabindex="0" class="tpanel">${panel}</div>`);
  bindEntreno(st, routines, wk, done);
}
function routineCard(r, st) {
  const confirm = st.confirm === r.id;
  return `<section class="card routine" data-r="${esc(r.id)}"><div class="r-head"><label class="sr" for="rn-${esc(r.id)}">Nombre de la rutina</label><input id="rn-${esc(r.id)}" class="r-name" data-rename value="${esc(r.name)}" maxlength="40"><button type="button" class="chip" data-del-r="1" aria-label="Borrar la rutina ${esc(r.name)}">Borrar rutina</button></div>
    ${confirm ? `<div class="confirm" role="alertdialog" aria-labelledby="cf-${esc(r.id)}"><p id="cf-${esc(r.id)}">¿Borrar «${esc(r.name)}»? No se puede deshacer.</p><div><button type="button" class="btn btn-red btn-sm" data-del-yes="1">Sí, borrar</button><button type="button" class="btn btn-line btn-sm" data-del-no="1">Cancelar</button></div></div>` : ''}
    ${r.items.length ? `<ol class="r-items">${r.items.map((it, i) => `<li class="ex"><div class="ex-n">${it.k ? esc(it.n) : `<label class="sr" for="n-${esc(r.id)}-${i}">Ejercicio</label><input id="n-${esc(r.id)}-${i}" data-field="n" data-i="${i}" value="${esc(it.n)}" maxlength="40">`}</div><div class="ex-row"><label class="sr" for="s-${esc(r.id)}-${i}">Series y repeticiones de ${esc(it.n)}</label><input id="s-${esc(r.id)}-${i}" data-field="s" data-i="${i}" value="${esc(it.s)}" maxlength="24" class="ex-s"><button type="button" class="sq" data-up="${i}" aria-label="Subir ${esc(it.n)}"${i === 0 ? ' disabled' : ''}>↑</button><button type="button" class="sq" data-down="${i}" aria-label="Bajar ${esc(it.n)}"${i === r.items.length - 1 ? ' disabled' : ''}>↓</button><button type="button" class="chip" data-rm="${i}" aria-label="Quitar ${esc(it.n)}">Quitar</button></div></li>`).join('')}</ol>` : '<p class="empty">Esta rutina está vacía. Añade ejercicios desde la biblioteca.</p>'}
    <div class="r-add"><button type="button" class="btn btn-line btn-sm" data-lib="1">Añadir desde la biblioteca</button><button type="button" class="btn btn-line btn-sm" data-own="1">Añadir ejercicio propio</button></div></section>`;
}
function bindEntreno(st, routines, wk, done) {
  const redraw = (focusSel) => { const y = scrollY; viewEntreno(); scrollTo(0, y); if (focusSel) { const f = $(focusSel); if (f) f.focus({ preventScroll: false }); } };
  $$('[data-done]').forEach(b => b.addEventListener('click', () => { done[b.dataset.done] = !done[b.dataset.done]; set(wk, done); redraw(`[data-done="${b.dataset.done}"]`); }));
  const tabs = $('.tabs2'), order = ['rutinas', 'biblioteca'];
  const setTab = id => { st.tab = id; redraw('#tb-' + id); };
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
  tabs.addEventListener('keydown', e => { let i = order.indexOf(st.tab); if (e.key === 'ArrowRight') i = (i + 1) % 2; else if (e.key === 'ArrowLeft') i = (i + 1) % 2; else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = 1; else return; e.preventDefault(); setTab(order[i]); });
  const panel = $('.tpanel');
  if (st.tab === 'rutinas') {
    panel.addEventListener('click', e => {
      const t = e.target; const card = t.closest('[data-r]'), r = card && routines.find(x => x.id === card.dataset.r);
      if (t.closest('[data-new]')) { const nr = { id: uid(), name: 'Rutina ' + (routines.length + 1), items: [] }; routines.push(nr); saveRoutines(routines); st.dest = nr.id; say('Rutina creada'); redraw(`#rn-${CSS.escape(nr.id)}`); return; }
      if (t.closest('[data-restore]')) { const ex = clone(C.ROUTINE_EXAMPLE), i = routines.findIndex(x => x.id === ex.id); if (i >= 0) routines[i] = ex; else routines.unshift(ex); saveRoutines(routines); say('Ejemplo restaurado'); ctx.toast('Rutina de ejemplo restaurada'); redraw('[data-restore]'); return; }
      if (!r) return;
      const i = x => +t.closest(x).getAttribute(x.slice(1, -1));
      if (t.closest('[data-del-r]')) { st.confirm = r.id; redraw(`[data-r="${CSS.escape(r.id)}"] [data-del-no]`); return; }
      if (t.closest('[data-del-no]')) { st.confirm = null; redraw(`[data-r="${CSS.escape(r.id)}"] [data-del-r]`); return; }
      if (t.closest('[data-del-yes]')) { routines.splice(routines.indexOf(r), 1); saveRoutines(routines); st.confirm = null; say('Rutina borrada'); ctx.toast('Rutina borrada'); redraw('[data-new]'); return; }
      if (t.closest('[data-up]') || t.closest('[data-down]')) {
        const up = !!t.closest('[data-up]'), a = i(up ? '[data-up]' : '[data-down]'), b = up ? a - 1 : a + 1;
        if (b < 0 || b >= r.items.length) return; [r.items[a], r.items[b]] = [r.items[b], r.items[a]]; saveRoutines(routines); say(`${r.items[b].n}: posición ${b + 1} de ${r.items.length}`);
        const edge = up ? b === 0 : b === r.items.length - 1; redraw(`[data-r="${CSS.escape(r.id)}"] [data-${up ? (edge ? 'down' : 'up') : (edge ? 'up' : 'down')}="${b}"]`); return;
      }
      if (t.closest('[data-rm]')) { const k = i('[data-rm]'), nm = r.items[k].n; r.items.splice(k, 1); saveRoutines(routines); say(`${nm} quitado`); redraw(`[data-r="${CSS.escape(r.id)}"] [data-lib]`); return; }
      if (t.closest('[data-lib]')) { st.dest = r.id; st.tab = 'biblioteca'; redraw('#tb-biblioteca'); return; }
      if (t.closest('[data-own]')) { r.items.push({ k: null, n: 'Nuevo ejercicio', s: '3 × 10' }); saveRoutines(routines); say('Ejercicio añadido'); redraw(`#n-${CSS.escape(r.id)}-${r.items.length - 1}`); }
    });
    panel.addEventListener('input', e => {
      const f = e.target, card = f.closest('[data-r]'), r = card && routines.find(x => x.id === card.dataset.r); if (!r) return;
      if (f.hasAttribute('data-rename')) r.name = f.value.slice(0, 40); else if (f.dataset.field) r.items[+f.dataset.i][f.dataset.field] = f.value.slice(0, 40); else return;
      saveRoutines(routines);
    });
  } else {
    $('#lib-dest').addEventListener('change', e => { st.dest = e.target.value; redraw('#lib-dest'); });
    panel.addEventListener('click', e => {
      const g = e.target.closest('[data-grupo]'); if (g) { st.grupo = g.dataset.grupo; redraw(`[data-grupo="${g.dataset.grupo}"]`); return; }
      const a = e.target.closest('[data-add]'); if (!a) return; const r = routines.find(x => x.id === st.dest), ex = porId(a.dataset.add); if (!r || !ex) return;
      r.items.push({ k: ex.id, n: ex.n, s: ex.s }); saveRoutines(routines); ctx.toast(`${ex.n} añadido a «${r.name}»`); $('#p-live').textContent = `${ex.n} añadido a ${r.name}, ${r.items.length} ejercicios`;
    });
  }
}

function viewMembresia() {
  shell('membresia', `<div class="plan board"><p class="badge">Ejemplo</p><h2>${esc(C.PLAN_DEMO.name)}</h2><p class="big">${esc(C.PLAN_DEMO.price)}</p><dl><dt>Alta</dt><dd>${esc(C.PLAN_DEMO.since)}</dd><dt>Renovación</dt><dd>${esc(C.PLAN_DEMO.renewal)}</dd><dt>Incluye</dt><dd>Sala de musculación y clases, excepto Boxeo y MMA.</dd></dl></div>
    <p class="muted">En esta demo no hay pagos, facturas ni cambios de plan. Para cambiar de tarifa, mira las <a href="#portal/tarifas">tarifas publicadas</a> o pregunta en recepción.</p>`);
}
function viewAcceso() {
  shell('acceso', `<div class="pass-card" role="img" aria-label="Tarjeta digital de ejemplo, no activa"><div class="pc-top"><img src="img/logo-marca.webp" width="296" height="462" alt=""><span>MIA FIT</span></div><p class="pc-name">${esc(C.DEMO_USER.name)}</p><p class="pc-state">Demo · No activa</p></div>
    <p class="access-text">${esc(C.ACCESS_TEXT)}</p>
    <div class="ph slot"><b>Integración</b><span>Aquí irá el acceso con el móvil cuando el gimnasio elija proveedor y lector. ${esc(C.PENDIENTE)}.</span></div>`);
}
function viewPerfil() {
  const p = get('perfil', { name: C.DEMO_USER.name, phone: '600 000 000', avisos: true, resumen: false });
  shell('perfil', `<p class="muted">Datos ficticios. Se quedan en este navegador.</p>
    <form class="card prof" id="prof" novalidate><label for="p-name">Nombre</label><input id="p-name" value="${esc(p.name)}" maxlength="40" autocomplete="off"><label for="p-mail">Correo</label><input id="p-mail" value="${esc(C.DEMO_USER.email)}" disabled><label for="p-tel">Teléfono</label><input id="p-tel" value="${esc(p.phone)}" maxlength="20" autocomplete="off">
      <button class="btn btn-red btn-sm" type="submit">Guardar cambios</button></form>
    <section class="card"><h2>Preferencias</h2>
      <label class="switch"><input type="checkbox" role="switch" id="s-avisos" ${p.avisos ? 'checked' : ''}> Avisos de clases (no envía nada en la demo)</label>
      <label class="switch"><input type="checkbox" role="switch" id="s-res" ${p.resumen ? 'checked' : ''}> Resumen semanal (no envía nada en la demo)</label>
      <p><button type="button" class="linkbtn" data-motion aria-pressed="false">Reducir movimiento<span class="mv-state" aria-hidden="true"></span></button></p></section>
    <button type="button" class="btn btn-line" id="p-out">Cerrar sesión</button>`);
  window.__miaSyncMotion && window.__miaSyncMotion();
  $('#prof').addEventListener('submit', e => { e.preventDefault(); const q = get('perfil', p); q.name = $('#p-name').value.trim() || C.DEMO_USER.name; q.phone = $('#p-tel').value; set('perfil', q); ctx.toast('Cambios guardados en este navegador'); });
  $('#s-avisos').addEventListener('change', e => { const q = get('perfil', p); q.avisos = e.target.checked; set('perfil', q); });
  $('#s-res').addEventListener('change', e => { const q = get('perfil', p); q.resumen = e.target.checked; set('perfil', q); });
  $('#p-out').addEventListener('click', () => { sessionStorage.removeItem(SKEY); ctx.toast('Sesión cerrada'); location.hash = '#acceso'; });
}
function viewAyuda() {
  shell('ayuda', `<div class="faq">${C.FAQ.map(f => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('')}</div>
    <div class="help-cta">${waHtml('btn btn-red', 'Consultar por WhatsApp')}<a class="btn btn-line" href="${C.CONTACT.phoneTel}">Llamar al&nbsp;${esc(C.CONTACT.phoneText)}</a><a class="btn btn-line" href="${C.CONTACT.instagramUrl}" target="_blank" rel="noopener">Escribir por Instagram</a></div>`);
}

const VIEWS = { resumen: viewResumen, calendario: () => viewCalendario({ shell, get, set, esc, toast: m => ctx.toast(m), still }), horarios: viewHorarios, entrenamiento: viewEntreno, tarifas: viewTarifas, contacto: viewContacto, mas: viewMas, membresia: viewMembresia, acceso: viewAcceso, perfil: viewPerfil, ayuda: viewAyuda };

export function render(el, hash, c) {
  root = el; ctx = c; esc = c.esc; asistente = asistente || mountAssistant();
  if (hash.startsWith('#portal')) {
    if (!session()) { location.hash = '#acceso'; return; }
    const id = hash.split('/')[1] || 'resumen', prev = root.dataset.sec; (VIEWS[id] || viewResumen)();
    asistente.show();
    if (prev !== root.dataset.sec) { const m = $('#app-main'); if (m) m.focus({ preventScroll: true }); }
  } else {
    if (session()) { location.hash = '#portal/resumen'; return; }
    viewLogin(); const m = $('#app-main'); if (m) m.focus({ preventScroll: true });
  }
}
