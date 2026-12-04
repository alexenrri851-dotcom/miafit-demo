/* MIA FIT · acceso y portal de socios de DEMOSTRACIÓN.
   AUTENTICACIÓN SOLO DE DEMOSTRACIÓN: no protege nada. No hay servidor, reservas, pagos ni registro reales.
   La «sesión» es una marca de demo en sessionStorage; la contraseña no se guarda en ningún sitio. */
import * as C from './config.js';

const SKEY = 'miafit.demo.session', NS = 'miafit.demo.';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const get = (k, d) => { try { const v = localStorage.getItem(NS + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch { /* sin almacenamiento: la demo sigue sin recordar */ } };
const session = () => { try { const s = JSON.parse(sessionStorage.getItem(SKEY)); return s && s.demo === true ? s : null; } catch { return null; } };

const SECTIONS = [
  ['resumen', 'Resumen', 'Inicio'], ['horarios', 'Horarios y clases', 'Clases'], ['entrenamiento', 'Mi entrenamiento', 'Rutina'],
  ['membresia', 'Membresía', 'Plan'], ['acceso', 'Acceso al gimnasio', 'Acceso'], ['perfil', 'Perfil y preferencias', 'Perfil'], ['ayuda', 'Ayuda', 'Ayuda'],
];
const ICON = { resumen: 'M4 11l8-6 8 6v8H4z', horarios: 'M4 5h16v14H4zM4 10h16M9 5v14', entrenamiento: 'M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12', membresia: 'M3 7h18v10H3zM3 11h18', acceso: 'M5 4h10l4 4v12H5zM9 14h6', perfil: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c1-4 4-6 8-6s7 2 8 6', ayuda: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.500 9.500a2.500 2.500 0 114 2c-1 .8-1.500 1.200-1.500 2.500M12 17h.01' };
const ico = id => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[id]}"/></svg>`;

let ctx, root, esc;
const tagFor = c => (c === 'Boxeo Kids' || c === 'MMA Kids' || c === 'Dance Style Kids') ? C.AGES.kids : c === 'Boxeo Junior' ? C.AGES.junior : '';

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
function viewLogin() {
  const remembered = get('remember', null);
  document.title = 'Acceso de socios · MIA FIT (demo)';
  root.innerHTML = `<main class="app-login" id="app-main" tabindex="-1"><div class="login-card board">
    <a class="back" href="#inicio">Volver a la web</a>
    <img src="img/logo.webp" width="48" height="48" alt="">
    <h1>Área de socios</h1>
    <p class="demo-flag" role="note">Acceso de demostración. No protege nada y no guarda tu contraseña.</p>
    <form id="login-form" novalidate>
      <label for="l-email">Correo</label><input id="l-email" type="email" autocomplete="username" value="${esc(remembered || C.DEMO_USER.email)}">
      <label for="l-pass">Contraseña</label>
      <div class="pass"><input id="l-pass" type="password" autocomplete="current-password" value="${esc(C.DEMO_USER.password)}"><button type="button" id="l-eye" class="chip" aria-pressed="false" aria-controls="l-pass">Mostrar</button></div>
      <label class="check"><input type="checkbox" id="l-rem" ${remembered ? 'checked' : ''}> Recordarme (solo el correo, en este navegador)</label>
      <p class="err" id="l-err" role="alert" hidden></p>
      <button class="btn btn-red" type="submit">Entrar como socio demo</button>
    </form>
    <button type="button" class="linkbtn" id="l-forgot" aria-expanded="false" aria-controls="forgot">¿Has olvidado tu contraseña?</button>
    <form id="forgot" hidden novalidate><label for="f-mail">Tu correo</label><input id="f-mail" type="email" autocomplete="email"><button class="btn btn-line" type="submit">Enviar enlace</button><p class="ok" id="f-ok" role="status" hidden>Demo: no se envía ningún correo. En la web real, aquí recibirías un enlace para cambiar la contraseña.</p></form>
  </div></main>`;
  const err = $('#l-err');
  $('#l-eye').addEventListener('click', e => { const i = $('#l-pass'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; e.currentTarget.textContent = show ? 'Ocultar' : 'Mostrar'; e.currentTarget.setAttribute('aria-pressed', String(show)); });
  $('#login-form').addEventListener('submit', e => {
    e.preventDefault(); const ok = $('#l-email').value.trim().toLowerCase() === C.DEMO_USER.email && $('#l-pass').value === C.DEMO_USER.password;
    if (!ok) { err.hidden = false; err.textContent = 'Demo: usa el correo y la contraseña que aparecen rellenos.'; return; }
    set('remember', $('#l-rem').checked ? C.DEMO_USER.email : null);
    sessionStorage.setItem(SKEY, JSON.stringify({ demo: true, name: C.DEMO_USER.name, t: Date.now() }));
    location.hash = '#portal/resumen';
  });
  $('#l-forgot').addEventListener('click', e => { const f = $('#forgot'); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) $('#f-mail').focus(); });
  $('#forgot').addEventListener('submit', e => { e.preventDefault(); $('#f-ok').hidden = false; });
}

/* ---- portal ---- */
function shell(id, inner) {
  const sec = SECTIONS.find(s => s[0] === id);
  document.title = sec[1] + ' · Portal de socios · MIA FIT (demo)';
  root.innerHTML = `<div class="portal"><header class="p-head"><a class="brand" href="#portal/resumen" aria-label="MIA FIT, resumen del portal"><img src="img/logo.webp" width="36" height="36" alt=""><span class="brand-word">MIA FIT</span></a><span class="demo-tag">Demo</span><button type="button" class="motion-ico" data-motion aria-pressed="false" aria-label="Pausar movimiento" title="Pausar movimiento"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path class="i-pause" d="M7 5h3.5v14H7zM13.500 5H17v14h-3.500z"/><path class="i-play" d="M8 5l11 7-11 7z"/></svg></button><a class="p-back" href="#inicio">Volver a la web</a></header>
    <nav class="p-nav" aria-label="Portal de socios">${SECTIONS.map(s => `<a href="#portal/${s[0]}"${s[0] === id ? ' aria-current="page"' : ''}>${ico(s[0])}<span class="long">${s[1]}</span><span class="short">${s[2]}</span></a>`).join('')}</nav>
    <main class="p-main" id="app-main" tabindex="-1"><h1>${sec[1]}</h1>${inner}</main></div>`;
}
const DAYKEYS = C.DAYS.map(d => d[0]);

function viewResumen() {
  const nx = nextClass(), done = get('done-' + weekKey(), {}), n = Object.values(done).filter(Boolean).length;
  shell('resumen', `<p class="lead">Hola, ${esc(C.DEMO_USER.name)}. Esta es tu semana de demostración.</p>
    <div class="p-grid">
      <section class="card"><h2>Próxima clase <span class="badge">Ejemplo</span></h2>${nx ? `<p class="big">${esc(nx.classes.join(' · '))}</p><p>${nx.today ? 'Hoy' : esc(nx.day)}, ${esc(nx.t)}</p><p class="muted">Sacada de la parrilla publicada en septiembre de 2026.</p><a class="btn btn-line" href="#portal/horarios">Ver horarios y reservar</a>` : '<p>No hay clases en la parrilla.</p>'}</section>
      <section class="card"><h2>Sesiones de la semana <span class="badge">Ejemplo</span></h2><p class="big">${n} de ${DAYKEYS.length}</p><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${DAYKEYS.length}" aria-valuenow="${n}" aria-label="Sesiones hechas esta semana"><i style="transform:scaleX(${n / DAYKEYS.length})"></i></div><p class="muted">Márcalas en «Mi entrenamiento».</p><a class="btn btn-line" href="#portal/entrenamiento">Ir a mi entrenamiento</a></section>
      <section class="card"><h2>Tu plan</h2><p class="big">${esc(C.PLAN_DEMO.name)}</p><p class="muted">${esc(C.PLAN_DEMO.renewal)}</p><a class="btn btn-line" href="#portal/membresia">Ver membresía</a></section>
    </div>`);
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
    <h2 class="sub">Tus reservas de demo</h2><div id="res-list">${resList(res)}</div>`);
  $$('[data-fam]').forEach(b => b.addEventListener('click', () => { st.fam = b.dataset.fam; viewHorarios(); $(`[data-fam="${st.fam}"]`).focus(); }));
  const tabs = $('.day-tabs2');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (!b) return; st.day = b.dataset.day; viewHorarios(); $('#pd-' + st.day).focus(); });
  tabs.addEventListener('keydown', e => { let i = DAYKEYS.indexOf(st.day); if (e.key === 'ArrowRight') i = (i + 1) % 5; else if (e.key === 'ArrowLeft') i = (i + 4) % 5; else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = 4; else return; e.preventDefault(); st.day = DAYKEYS[i]; viewHorarios(); $('#pd-' + st.day).focus(); });
  $('#pd-panel').addEventListener('click', e => {
    const b = e.target.closest('[data-res]'); if (!b) return; const r = get('reservas', {}), k = b.dataset.res;
    if (r[k]) { delete r[k]; ctx.toast('Reserva cancelada (demo)'); } else { r[k] = true; b.dataset.just = '1'; ctx.toast('Plaza reservada en la demo. No se ha avisado al gimnasio.'); }
    set('reservas', r); const y = scrollY; viewHorarios(); scrollTo(0, y); const nb = $(`[data-res="${CSS.escape(k)}"]`); if (nb) { nb.focus(); if (r[k] && !ctx.motionState()) nb.classList.add('bounce'); }
  });
}
function resList(res) {
  const ks = Object.keys(res);
  if (!ks.length) return '<p class="empty">Aún no has reservado ninguna clase. Elige un día y pulsa «Reservar plaza».</p>';
  return '<ul class="res">' + ks.map(k => { const [d, t, c] = k.split('|'); return `<li><strong>${esc(c)}</strong> · ${esc(C.DAYS.find(x => x[0] === d)[1])}, ${esc(t)}</li>`; }).join('') + '</ul>';
}

function viewEntreno() {
  const routines = get('rutinas', null) || C.ROUTINES.map(r => ({ ...r, items: r.items.map(i => [...i]) })), wk = 'done-' + weekKey(), done = get(wk, {});
  const n = Object.values(done).filter(Boolean).length;
  shell('entrenamiento', `<p class="muted">${esc(C.ROUTINE_NOTE)}</p>
    <section class="card"><h2>Sesiones de esta semana <span class="badge">Ejemplo</span></h2><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${n}" aria-label="Sesiones hechas esta semana"><i style="transform:scaleX(${n / 5})"></i></div><p class="muted">${n} de 5 días marcados como hechos.</p>
      <div class="days">${C.DAYS.map(([k, nm]) => `<button type="button" class="chip" data-done="${k}" aria-pressed="${!!done[k]}">${nm}${done[k] ? ': hecha' : ''}</button>`).join('')}</div></section>
    <div class="routines">${routines.map((r, ri) => `<section class="card" data-r="${ri}"><h2>${esc(r.name)}</h2>
      ${r.items.length ? r.items.map((it, ii) => `<div class="ex"><label class="sr" for="ex-${ri}-${ii}-n">Ejercicio</label><input id="ex-${ri}-${ii}-n" data-k="0" data-i="${ii}" value="${esc(it[0])}"><label class="sr" for="ex-${ri}-${ii}-s">Series y repeticiones</label><input id="ex-${ri}-${ii}-s" data-k="1" data-i="${ii}" value="${esc(it[1])}"><button type="button" class="chip" data-del="${ii}" aria-label="Quitar ${esc(it[0])}">Quitar</button></div>`).join('') : '<p class="empty">Esta rutina está vacía. Añade un ejercicio.</p>'}
      <button type="button" class="btn btn-line btn-sm" data-add="1">Añadir ejercicio</button></section>`).join('')}</div>`);
  const save = () => set('rutinas', routines);
  $$('[data-done]').forEach(b => b.addEventListener('click', () => { done[b.dataset.done] = !done[b.dataset.done]; set(wk, done); const y = scrollY; viewEntreno(); scrollTo(0, y); $(`[data-done="${b.dataset.done}"]`).focus(); }));
  $$('.routines .card').forEach(card => {
    const r = routines[+card.dataset.r];
    card.addEventListener('input', e => { const i = e.target.dataset; if (i.k !== undefined) { r.items[+i.i][+i.k] = e.target.value.slice(0, 60); save(); } });
    card.addEventListener('click', e => {
      const d = e.target.closest('[data-del]'), a = e.target.closest('[data-add]'); if (!d && !a) return;
      if (d) r.items.splice(+d.dataset.del, 1); else r.items.push(['Nuevo ejercicio', '3 × 10']);
      save(); const y = scrollY, ri = card.dataset.r; viewEntreno(); scrollTo(0, y); const nc = $(`[data-r="${ri}"]`); (a ? $$('input', nc).slice(-2)[0] : $('[data-add]', nc)).focus();
    });
  });
}

function viewMembresia() {
  shell('membresia', `<div class="plan board"><p class="badge">Ejemplo</p><h2>${esc(C.PLAN_DEMO.name)}</h2><p class="big">${esc(C.PLAN_DEMO.price)}</p><dl><dt>Alta</dt><dd>${esc(C.PLAN_DEMO.since)}</dd><dt>Renovación</dt><dd>${esc(C.PLAN_DEMO.renewal)}</dd><dt>Incluye</dt><dd>Sala de musculación y clases, excepto Boxeo y MMA.</dd></dl></div>
    <p class="muted">En esta demo no hay pagos, facturas ni cambios de plan. Para cambiar de tarifa, pregunta en recepción o consulta las <a href="#tarifas">tarifas publicadas</a>.</p>`);
}
function viewAcceso() {
  shell('acceso', `<div class="pass-card" role="img" aria-label="Tarjeta digital de ejemplo, no activa"><div class="pc-top"><img src="img/logo.webp" width="40" height="40" alt=""><span>MIA FIT</span></div><p class="pc-name">${esc(C.DEMO_USER.name)}</p><p class="pc-state">Demo · No activa</p></div>
    <p class="access-text">${esc(C.ACCESS_TEXT)}</p>
    <div class="ph slot"><b>Integración</b><span>Aquí irá el acceso con el móvil cuando el gimnasio elija proveedor y lector. ${esc(C.PENDIENTE)}.</span></div>`);
}
function viewPerfil() {
  const p = get('perfil', { name: C.DEMO_USER.name, phone: '600 000 000', avisos: true, resumen: false }), motionOff = localStorage.getItem('miafit.motion') === 'off';
  shell('perfil', `<p class="muted">Datos ficticios. Se quedan en este navegador.</p>
    <form class="card prof" id="prof" novalidate><label for="p-name">Nombre</label><input id="p-name" value="${esc(p.name)}" maxlength="40" autocomplete="off"><label for="p-mail">Correo</label><input id="p-mail" value="${esc(C.DEMO_USER.email)}" disabled><label for="p-tel">Teléfono</label><input id="p-tel" value="${esc(p.phone)}" maxlength="20" autocomplete="off">
      <button class="btn btn-red btn-sm" type="submit">Guardar cambios</button></form>
    <section class="card"><h2>Preferencias</h2>
      <label class="switch"><input type="checkbox" role="switch" id="s-avisos" ${p.avisos ? 'checked' : ''}> Avisos de clases (no envía nada en la demo)</label>
      <label class="switch"><input type="checkbox" role="switch" id="s-res" ${p.resumen ? 'checked' : ''}> Resumen semanal (no envía nada en la demo)</label>
      <label class="switch"><input type="checkbox" role="switch" id="s-mov" ${motionOff ? 'checked' : ''}> Reducir movimiento</label></section>
    <button type="button" class="btn btn-line" id="p-out">Cerrar sesión</button>`);
  $('#prof').addEventListener('submit', e => { e.preventDefault(); const q = get('perfil', p); q.name = $('#p-name').value.trim() || C.DEMO_USER.name; q.phone = $('#p-tel').value; set('perfil', q); ctx.toast('Cambios guardados en este navegador'); });
  $('#s-avisos').addEventListener('change', e => { const q = get('perfil', p); q.avisos = e.target.checked; set('perfil', q); });
  $('#s-res').addEventListener('change', e => { const q = get('perfil', p); q.resumen = e.target.checked; set('perfil', q); });
  $('#s-mov').addEventListener('change', e => { if (e.target.checked !== (localStorage.getItem('miafit.motion') === 'off')) document.querySelector('[data-motion]').click(); });
  $('#p-out').addEventListener('click', () => { sessionStorage.removeItem(SKEY); ctx.toast('Sesión cerrada'); location.hash = '#acceso'; });
}
function viewAyuda() {
  shell('ayuda', `<div class="faq">${C.FAQ.map(f => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('')}</div>
    <div class="help-cta"><a class="btn btn-red" href="${C.CONTACT.phoneTel}">Llamar al&nbsp;${esc(C.CONTACT.phoneText)}</a><a class="btn btn-line" href="${C.CONTACT.instagramUrl}" target="_blank" rel="noopener">Escribir por Instagram</a></div>`);
}

const VIEWS = { resumen: viewResumen, horarios: viewHorarios, entrenamiento: viewEntreno, membresia: viewMembresia, acceso: viewAcceso, perfil: viewPerfil, ayuda: viewAyuda };

export function render(el, hash, c) {
  root = el; ctx = c; esc = c.esc;
  if (hash.startsWith('#portal')) {
    if (!session()) { location.hash = '#acceso'; return; }
    const id = hash.split('/')[1] || 'resumen'; (VIEWS[id] || viewResumen)();
  } else {
    if (session()) { location.hash = '#portal/resumen'; return; }
    viewLogin();
  }
  const h = $('h1', root); const m = $('#app-main'); if (m) m.focus({ preventScroll: true });
}
