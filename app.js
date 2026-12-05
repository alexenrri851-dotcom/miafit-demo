/* MIA FIT · demo. Enrutado por hash, vistas públicas, revelados, parallax y barra móvil. */
import * as C from './config.js';
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';   // al abrir o recargar, siempre desde la portada
import { startScene } from './scene3d.js';
import { startEscena } from './escena.js';
import { esc, applyWa, hasSession, pricesHtml } from './shared.js';
import { renderActividades } from './actividades.js';
import { renderZonas, renderTour, startProgress, renderMani } from './recorrido.js';
import { prepEntrada, playEntrada } from './entrada.js';
import { renderRibbon, renderKids, renderGallery, renderLocation } from './secciones.js';
import { renderPrimerDia, renderResenas, renderLlegar } from './primerdia.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
export const toast = (() => { let t; window.__miaToastOff = () => { clearTimeout(t); $('#toast').classList.remove('on'); }; return msg => { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(t); t = setTimeout(() => el.classList.remove('on'), 3000); }; })();

/* ---------- datos en el HTML ---------- */
function fillCfg() {
  $$('[data-tel]').forEach(a => { a.href = C.CONTACT.phoneTel; });
  $$('[data-tel-text]').forEach(a => { a.textContent = C.CONTACT.phoneText; if (a.tagName === 'A') a.href = C.CONTACT.phoneTel; });
  $$('[data-phone-text]').forEach(a => { a.textContent = C.CONTACT.phoneText; });
  $$('[data-maps]').forEach(a => { a.href = C.CONTACT.mapsUrl; });
  $$('[data-ig]').forEach(a => { a.href = C.CONTACT.instagramUrl; });
  $$('[data-addr-short]').forEach(a => { a.textContent = C.CONTACT.addressShort; });
  $$('[data-addr-city]').forEach(a => { a.textContent = C.CONTACT.addressCity; });
  $$('[data-schedule-note]').forEach(a => { a.textContent = C.SCHEDULE_NOTE; });
  $$('[data-tarifas-note]').forEach(a => { a.textContent = C.TARIFAS_NOTE; });
  $$('[data-hours-note]').forEach(a => { a.textContent = C.HOURS.note; });
  $$('[data-booking]').forEach(a => { a.textContent = C.BOOKING_TODAY; });
  heroOpen();
  const dl = C.HOURS.rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('');
  $('#open-hours').innerHTML = dl; $('#mini-hours') && ($('#mini-hours').innerHTML = C.HOURS.rows.slice(0, 2).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join(''));
  fillWa();
}

function fillWa() {
  $$('[data-wa]').forEach(applyWa);
  const w = $('#tabbar [data-wa]'), off = w.hasAttribute('data-wa-off');
  w.classList.toggle('is-main', !off); $('[data-tab-call]').classList.toggle('is-main', off);
}

/* ---------- vistas ---------- */
function renderPrices() { $('#prices').innerHTML = pricesHtml(); }
const tagFor = c => (c === 'Boxeo Kids' || c === 'MMA Kids' || c === 'Dance Style Kids') ? C.AGES.kids : c === 'Boxeo Junior' ? C.AGES.junior : '';

/* Horarios: tabla en escritorio, días + lista en móvil, filtro por familia */
const state = { fam: 'todas', day: 'L' };
const clsEl = (c, withLabel, day, t) => { const f = C.familyOf(c); return `<a href="#primer-dia" class="cls${state.fam !== 'todas' && f.id !== state.fam ? ' off' : ''}" data-f="${f.id}" data-pick="${esc(c)}" data-day="${day}" data-time="${esc(t)}" title="Reservar mi primer día: ${esc(c)}">${esc(c)}${withLabel ? `<small>${esc(f.name)}${tagFor(c) ? ' · ' + esc(tagFor(c)) : ''}</small>` : '<span class="sr"> (' + esc(f.name) + ')</span>'}${withLabel ? '<span class="cls-go" aria-hidden="true">Reservar →</span>' : ''}</a>`; };
// portada: la palabra resaltada va rotando
function heroOpen() {
  const w = [...document.querySelectorAll('#hx-w a')]; let i = 0;
  const tick = () => { w.forEach((a, k) => a.classList.toggle('hot', k === i)); i = (i + 1) % w.length; };
  tick(); if (!motionState()) setInterval(tick, 1800);
}
function renderSchedule() {
  $('#filters').innerHTML = [['todas', 'Todas'], ...C.FAMILIES.map(f => [f.id, f.name])].map(([id, n]) => `<button type="button" class="chip" data-fam="${id}" aria-pressed="${state.fam === id}">${esc(n)}</button>`).join('');
  $('#week').innerHTML = `<thead><tr><th class="t" scope="col">Hora</th>${C.DAYS.map(d => `<th scope="col">${d[1]}</th>`).join('')}</tr></thead><tbody>${C.SCHEDULE.map(r => `<tr><th class="t" scope="row">${esc(r.t)}</th>${C.DAYS.map(d => `<td>${(r.d[d[0]] || []).map(c => clsEl(c, false, d[0], r.t)).join('')}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('#week').setAttribute('aria-label', 'Parrilla semanal de clases');
  // móvil: días con su fecha de esta semana, y cada franja en una línea con píldoras que se tocan para reservar
  const now = new Date(), dow = (now.getDay() + 6) % 7, mon = new Date(now); mon.setDate(now.getDate() - dow + (dow > 4 ? 7 : 0));   // sábado y domingo: la semana que viene
  const dateOf = i => { const d = new Date(mon); d.setDate(mon.getDate() + i); return d.getDate(); };
  $('#day-tabs').innerHTML = C.DAYS.map(([k, n], i) => `<button role="tab" type="button" id="dt-${k}" aria-controls="day-panel" aria-selected="${state.day === k}" tabindex="${state.day === k ? 0 : -1}" data-day="${k}" aria-label="${n} ${dateOf(i)}${i === dow ? ', hoy' : ''}"${i === dow ? ' class="hoy"' : ''}><span>${k}</span><b>${dateOf(i)}</b></button>`).join('');
  const vis = c => state.fam === 'todas' || C.familyOf(c).id === state.fam;
  const rows = C.SCHEDULE.filter(r => (r.d[state.day] || []).some(vis));
  const isToday = 'LMXJV'[dow] === state.day, mm = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; }, nowM = now.getHours() * 60 + now.getMinutes();
  const ahora = isToday ? rows.findIndex(r => { const [a, b] = r.t.split('-').map(mm); return nowM >= a && nowM < b; }) : -1;
  const sig = isToday ? rows.findIndex(r => mm(r.t.split('-')[0]) > nowM) : -1;
  $('#day-panel').setAttribute('aria-labelledby', 'dt-' + state.day);
  $('#day-panel').innerHTML = rows.length ? `<p class="hint">Toca una clase para reservar tu primer día. Desliza para cambiar de día.</p>` + rows.map((r, i) => { const [a, b] = r.t.split('-'), flag = i === ahora ? 'Ahora' : i === sig ? 'Siguiente' : '';
    return `<div class="hrow${flag ? ' is-' + (i === ahora ? 'now' : 'next') : ''}"><time datetime="${esc(a)}">${esc(a)}<small>${esc(b)}</small></time><div class="pills">${flag ? `<span class="flag">${flag}</span>` : ''}${r.d[state.day].filter(vis).map(c => { const f = C.familyOf(c);
      return `<a href="#primer-dia" class="pill" data-f="${f.id}" data-pick="${esc(c)}" data-day="${state.day}" data-time="${esc(r.t)}" aria-label="${esc(c)}, ${esc(r.t)}. Reservar mi primer día"><i aria-hidden="true"></i>${esc(c)}${tagFor(c) ? `<small>${esc(tagFor(c).replace('De ', '').replace(' años', ''))}</small>` : ''}</a>`; }).join('')}</div></div>`; }).join('')
    : '<p class="hint">No hay clases de este tipo este día. Prueba otro día o «Todas».</p>';
  $('#legend').innerHTML = C.FAMILIES.map(f => `<li><i data-f="${f.id}"></i>${esc(f.name)}</li>`).join('');
}
function bindSchedule() {
  $('#filters').addEventListener('click', e => { const b = e.target.closest('[data-fam]'); if (!b) return; state.fam = b.dataset.fam; renderSchedule(); $(`[data-fam="${state.fam}"]`).focus(); });
  const tabs = $('#day-tabs');
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (!b) return; state.day = b.dataset.day; renderSchedule(); $(`#dt-${state.day}`).focus(); });
  tabs.addEventListener('keydown', e => {
    const keys = C.DAYS.map(d => d[0]); let i = keys.indexOf(state.day);
    if (e.key === 'ArrowRight') i = (i + 1) % keys.length; else if (e.key === 'ArrowLeft') i = (i + keys.length - 1) % keys.length; else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = keys.length - 1; else return;
    e.preventDefault(); state.day = keys[i]; renderSchedule(); $(`#dt-${state.day}`).focus();
  });
  const dow = new Date().getDay(); if (dow >= 1 && dow <= 5) state.day = 'LMXJV'[dow - 1];
  // deslizar el panel cambia de día
  const panel = $('#day-panel'); let x0 = null, y0 = 0;
  panel.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
  panel.addEventListener('pointerup', e => {
    if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const keys = C.DAYS.map(d => d[0]), i = keys.indexOf(state.day) + (dx < 0 ? 1 : -1); if (i < 0 || i >= keys.length) return;
    state.day = keys[i]; renderSchedule();
    if (!motionState()) { panel.classList.remove('in-r', 'in-l'); void panel.offsetWidth; panel.classList.add(dx < 0 ? 'in-r' : 'in-l'); }
  });
}

/* ---------- movimiento: revelados, máscaras, parallax ---------- */
let motionOff = false, setMotion = () => {}, escenaCtl = null;
function motionState() { return motionOff || mqReduce.matches; }
function setupReveal() {
  $$('.sec-head h2, .loc-text h2').forEach(h => { if (!h.querySelector('.mk')) { h.innerHTML = `<span class="mk"><span>${h.innerHTML}</span></span>`; } });
  $$('.sec-head p, .premium, .board .contact-grid, .community > *, .loc > *, .week-wrap, .filters, .open-hours, .legend, .prices > *').forEach(e => e.classList.add('rv'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.rv, .mk').forEach(e => { if (!e.closest('.escena')) { e.style.transitionDelay = ''; io.observe(e); } });
  $$('.fam-list .rv, .slots .rv').forEach((e, i) => { e.style.transitionDelay = (i % 4) * 70 + 'ms'; });
}
let pxTick = false;
function parallax() {
  if (pxTick) return; pxTick = true;
  requestAnimationFrame(() => {
    pxTick = false; const vh = innerHeight;
    $$('.px').forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return; const k = motionState() ? 0 : ((r.top + r.height / 2) - vh / 2) / vh; p.style.setProperty('--py', Math.max(-1, Math.min(1, k)) * -22 + 'px'); });
  });
}
function updateActiveNav() {
  const ids = ['inicio', 'entrenamientos', 'equipamiento', 'horarios', 'tarifas', 'gimnasio', 'contacto'], y = innerHeight * .4; let cur = ids[0];
  for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < y) cur = id; }
  if (document.getElementById('ubicacion').getBoundingClientRect().top < y) cur = 'contacto';
  $$('#main-nav a[href^="#"]').forEach(a => { if (a.getAttribute('href') === '#' + cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}

/* ---------- formulario de pregunta (solo demo) ---------- */
function bindForm() {
  const f = $('#ask-form');
  f.addEventListener('submit', e => {
    e.preventDefault(); const err = $('#ask-err'), ok = $('#ask-ok'); ok.hidden = true;
    const miss = ['f-name', 'f-contact', 'f-msg'].filter(id => !$('#' + id).value.trim());
    if (miss.length) { err.hidden = false; err.textContent = 'Rellena nombre, un teléfono o correo y tu pregunta.'; $('#' + miss[0]).focus(); return; }
    err.hidden = true; ok.hidden = false; f.reset();
  });
}

/* ---------- vistas: pública / acceso / portal ---------- */
let portalMod = null, lastView = 'publico';
async function route() {
  window.__miaToastOff && window.__miaToastOff();
  const h = location.hash || '#inicio', app = h.startsWith('#acceso') || h.startsWith('#portal');
  document.body.dataset.view = app ? 'app' : 'publico';
  $('#vista-publica').hidden = app; $('#vista-app').hidden = !app;
  $('#main-nav').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false');
  scene && scene.setActive(!app);
  if (app) {
    $('#top').hidden = true;
    portalMod = portalMod || await import('./portal.js');
    portalMod.render($('#vista-app'), h, { toast, motionState, esc, setMotion }); window.__miaSyncMotion && window.__miaSyncMotion();
    window.scrollTo(0, 0);
  } else {
    $('#top').hidden = false; document.title = 'MIA FIT · Gimnasio de boxeo, MMA y musculación en Tavernes Blanques · demo';
    if (lastView === 'app') { const el = document.getElementById(h.slice(1)); requestAnimationFrame(() => el ? el.scrollIntoView() : window.scrollTo(0, 0)); }
  }
  lastView = app ? 'app' : 'publico'; syncUser();
  if (app) document.body.classList.toggle('in-escena', false);
}
function syncUser() { const b = $('#user-btn'); if (b) b.href = hasSession() ? '#portal/resumen' : '#acceso'; }

/* ---------- arranque ---------- */
let scene = null;
function init() {
  fillCfg(); prepEntrada(); renderActividades(); renderRibbon(); renderKids(); renderZonas(); renderMani(); renderTour(); startProgress(); renderGallery(); renderLocation(); renderPrimerDia(); renderResenas(); renderLlegar(); fillWa(); renderPrices(); renderSchedule(); bindSchedule(); bindForm(); setupReveal();
  motionOff = localStorage.getItem('miafit.motion') === 'off';
  const applyMotion = () => { document.body.classList.toggle('motion-off', motionState()); $$('[data-motion]').forEach(b => { b.setAttribute('aria-pressed', String(motionState())); const st = b.querySelector('.mv-state'); if (st) st.textContent = motionState() ? ' · activado' : ''; }); scene && scene.setPaused(motionState()); parallax(); escenaCtl && escenaCtl.refresh(); };
  setMotion = v => { motionOff = !!v; localStorage.setItem('miafit.motion', motionOff ? 'off' : 'on'); applyMotion(); };
  window.__miaSyncMotion = applyMotion;
  const waMsg = () => toast('El número de WhatsApp está pendiente de configurar. De momento, llama o escribe por Instagram.');
  document.addEventListener('click', e => {
    if (e.target.closest('[data-motion]')) { setMotion(!motionOff); return; }
    if (e.target.closest('[data-wa-off]')) { e.preventDefault(); waMsg(); }
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-wa-off]')) { e.preventDefault(); waMsg(); } });
  mqReduce.addEventListener('change', applyMotion);
  window.__miaMotion = () => motionState();
  $('#menu-btn').addEventListener('click', () => { const o = $('#main-nav').classList.toggle('open'); $('#menu-btn').setAttribute('aria-expanded', String(o)); });
  $('#main-nav').addEventListener('click', e => { if (e.target.closest('a')) { $('#main-nav').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#main-nav').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); } });
  addEventListener('scroll', () => { parallax(); updateActiveNav(); }, { passive: true });
  addEventListener('resize', parallax);
  escenaCtl = startEscena({ section: $('#inicio'), onProgress: (n, t) => { const m = $('#in-msg'); if (m) m.textContent = `Cargando la escena ${n}/${t}`; }, isStill: motionState });
  scene = startScene({ canvas: $('#scene'), fallback: $('#ring-css'), paused: motionState(), onStep: n => mark(n) });
  applyMotion();
  intro();
  addEventListener('hashchange', route); addEventListener('storage', syncUser); route(); updateActiveNav(); parallax();
}

/* ---------- pantalla de entrada: la web no se muestra hasta que todo está cargado ---------- */
const T0 = performance.now(), debug = /[?&]debug\b/.test(location.search), MSG = { fonts: 'Cargando tipografías', images: 'Preparando las fotos', three: 'Cargando el 3D', scene: 'Montando el disco', compiled: 'Calentando las escenas', escena: 'Cargando la escena del saco', stable: 'Listo' };
window.__miaMarks = {};
function mark(n) {
  if (window.__miaMarks[n]) return; window.__miaMarks[n] = Math.round(performance.now() - T0);
  if (debug) console.log(`[miafit] ${n} ${window.__miaMarks[n]} ms`);
  const done = Object.keys(window.__miaMarks).filter(k => MSG[k] && k !== 'open').length, bar = document.getElementById('in-bar'), msg = document.getElementById('in-msg');
  if (bar) bar.style.strokeDashoffset = String(389.6 * (1 - done / 7));
  const next = ['fonts', 'images', 'three', 'scene', 'compiled', 'escena', 'stable'].find(k => !window.__miaMarks[k]); if (msg) msg.textContent = MSG[next || 'stable'];
}
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
async function intro() {
  const fonts = (async () => {
    await Promise.all(['900 1em Unbounded', '800 1em Unbounded', '400 1em Inter', '600 1em Inter', '400 1em Yellowtail'].map(f => document.fonts.load(f, 'MIA FIT clase familia')));
    await document.fonts.ready; mark('fonts');
  })();
  const images = (async () => {
    const imgs = $$('img'); imgs.forEach(i => { i.loading = 'eager'; });                      // también las que están fuera de pantalla
    await Promise.all(imgs.map(i => i.decode().catch(() => {}))); mark('images');
  })();
  const esce = escenaCtl.ready.then(() => mark('escena'));
  await within(Promise.all([fonts, images, scene.ready, esce]), 20500);
  const raf = () => new Promise(r => requestAnimationFrame(r)); await raf(); await raf(); mark('stable');
  window.__miaOpened = true; mark('open');
  const el = document.getElementById('intro'), go = () => {
    window.__miaUnlock && window.__miaUnlock(); el && el.remove(); playEntrada();
    document.body.tabIndex = -1; document.body.focus({ preventScroll: true }); document.body.removeAttribute('tabindex');
    const h = location.hash.slice(1); if (h && !h.startsWith('acceso') && !h.startsWith('portal')) history.replaceState(null, '', location.pathname + location.search); window.scrollTo(0, 0);
  };
  if (mqReduce.matches || !el) { go(); return; }
  el.classList.add('out'); setTimeout(go, 420);
}

init();
