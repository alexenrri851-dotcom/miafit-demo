/* MIA FIT · demo. Enrutado por hash, vistas públicas, revelados, parallax y barra móvil. */
import * as C from './config.js';
import { startScene } from './scene3d.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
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
  $$('[data-hours-line]').forEach(a => { a.textContent = 'L-V 7:00 a 22:00 · Sábados 8:00 a 14:00 (pendiente de confirmar)'; });
  const dl = C.HOURS.rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('');
  $('#open-hours').innerHTML = dl; $('#mini-hours').innerHTML = C.HOURS.rows.slice(0, 2).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('');
  const wa = C.WHATSAPP.enabled ? 'https://wa.me/' + String(C.WHATSAPP.number).replace(/\D/g, '') + '?text=' + encodeURIComponent(C.WHATSAPP.text) : null;
  ['#wa-hero', '#wa-contact'].forEach(id => { const a = $(id); if (wa) { a.href = wa; a.hidden = false; } else a.hidden = true; });
}

/* ---------- vistas ---------- */
const tagFor = c => (c === 'Boxeo Kids' || c === 'MMA Kids' || c === 'Dance Style Kids') ? C.AGES.kids : c === 'Boxeo Junior' ? C.AGES.junior : '';
function renderFamilies() {
  $('#fam-list').innerHTML = C.FAMILIES.map(f => `<article class="fam rv"><div class="fam-name"><h3>${esc(f.name)}</h3><p>${esc(f.line)}</p>${f.id === 'junior' ? `<span class="age">Kids ${esc(C.AGES.kids.toLowerCase())} · Junior ${esc(C.AGES.junior.toLowerCase())}</span>` : ''}</div>
    <dl>${f.members.map(m => `<div><dt>${esc(m)}${tagFor(m) ? `<span class="tag">${esc(tagFor(m))}</span>` : ''}</dt><dd>${esc(C.DISCIPLINES[m])}</dd></div>`).join('')}</dl></article>`).join('');
}
function renderGear() {
  let n = 0;
  $('#gear').innerHTML = C.GEAR.map(g => g.photo
    ? `<figure class="gear-item rv"><div class="frame"><div class="px"><img src="${g.photo}" width="360" height="640" loading="lazy" alt="${esc(g.alt)}"></div></div><figcaption><strong>${esc(g.name)}</strong><span>${esc(g.text)}</span></figcaption></figure>`
    : `<figure class="gear-item rv"><div class="ph" role="img" aria-label="${esc(g.name)}: foto pendiente de MIA FIT"><b>${String(++n).padStart(2, '0')}</b><em>${esc(g.name)}</em><span>Foto pendiente · MIA FIT</span></div></figure>`).join('');
  $('#slots').innerHTML = Array.from({ length: C.GALLERY_SLOTS }, (_, i) => `<div class="ph rv" role="img" aria-label="Foto de la galería pendiente de MIA FIT"><b>${String(C.GEAR.filter(g => !g.photo).length + i + 1).padStart(2, '0')}</b><em>Galería</em><span>Foto pendiente · MIA FIT</span></div>`).join('');
}
function renderPrices() {
  const T = C.TARIFAS, row = (a, b, f, cls = '') => `<div class="pr ${cls}"><span>${esc(a)}</span><b>${esc(b)}${f ? `<sup>${esc(f)}</sup>` : ''}</b></div>`;
  const grp = (name, rows, foot) => `<div class="pg"><h3>${esc(name)}${foot ? `<sup> ${esc(foot)}</sup>` : ''}</h3>${rows.map(r => row(r[0], r[1])).join('')}</div>`;
  $('#prices').innerHTML = `<div class="price-col rv">${T.gym.map(g => grp(g.name, g.rows, g.foot)).join('')}</div>
    <div class="price-col rv"><div class="pg"><h3>Boxeo y MMA</h3>${T.disciplinas.map(d => row(d.name, d.price, d.foot)).join('')}</div>${grp(T.kids.name, T.kids.rows)}${grp('Servicios premium', T.premium)}</div>
    <div class="pnotes">${T.notes.map(n => `<p>${esc(n)}</p>`).join('')}</div>`;
}

/* Horarios: tabla en escritorio, días + lista en móvil, filtro por familia */
const state = { fam: 'todas', day: 'L' };
const clsEl = (c, withLabel) => { const f = C.familyOf(c); return `<span class="cls${state.fam !== 'todas' && f.id !== state.fam ? ' off' : ''}" data-f="${f.id}">${esc(c)}${withLabel ? `<small>${esc(f.name)}${tagFor(c) ? ' · ' + esc(tagFor(c)) : ''}</small>` : '<span class="sr"> (' + esc(f.name) + ')</span>'}</span>`; };
function renderSchedule() {
  $('#filters').innerHTML = [['todas', 'Todas'], ...C.FAMILIES.map(f => [f.id, f.name])].map(([id, n]) => `<button type="button" class="chip" data-fam="${id}" aria-pressed="${state.fam === id}">${esc(n)}</button>`).join('');
  $('#week').innerHTML = `<thead><tr><th class="t" scope="col">Hora</th>${C.DAYS.map(d => `<th scope="col">${d[1]}</th>`).join('')}</tr></thead><tbody>${C.SCHEDULE.map(r => `<tr><th class="t" scope="row">${esc(r.t)}</th>${C.DAYS.map(d => `<td>${(r.d[d[0]] || []).map(c => clsEl(c)).join('')}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('#week').setAttribute('aria-label', 'Parrilla semanal de clases');
  $('#day-tabs').innerHTML = C.DAYS.map(([k, n]) => `<button role="tab" type="button" id="dt-${k}" aria-controls="day-panel" aria-selected="${state.day === k}" tabindex="${state.day === k ? 0 : -1}" data-day="${k}" aria-label="${n}">${k}</button>`).join('');
  const rows = C.SCHEDULE.filter(r => (r.d[state.day] || []).length);
  $('#day-panel').setAttribute('aria-labelledby', 'dt-' + state.day);
  $('#day-panel').innerHTML = rows.map(r => `<div class="row"><time>${esc(r.t)}</time><div>${r.d[state.day].map(c => clsEl(c, true)).join('')}</div></div>`).join('');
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
}

/* ---------- movimiento: revelados, máscaras, parallax ---------- */
let motionOff = false;
function motionState() { return motionOff || mqReduce.matches; }
function setupReveal() {
  $$('.sec-head h2, .loc-text h2').forEach(h => { if (!h.querySelector('.mk')) { h.innerHTML = `<span class="mk"><span>${h.innerHTML}</span></span>`; } });
  $$('.sec-head p, .premium, .board .contact-grid, .community > *, .loc > *, .week-wrap, .filters, .open-hours, .legend, .prices > *').forEach(e => e.classList.add('rv'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.rv, .mk').forEach(e => { if (!e.closest('.hero')) { e.style.transitionDelay = ''; io.observe(e); } });
  $$('.fam-list .rv, .gear .rv, .slots .rv').forEach((e, i) => { e.style.transitionDelay = (i % 4) * 70 + 'ms'; });
  $$('.hero-in > *').forEach((e, i) => { e.classList.add('rv'); e.style.transitionDelay = (i * 90) + 'ms'; });   // la portada entra al abrir la entrada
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
  const ids = ['inicio', 'entrenamientos', 'equipamiento', 'horarios', 'gimnasio', 'contacto'], y = innerHeight * .4; let cur = ids[0];
  for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < y) cur = id; }
  if (document.getElementById('tarifas').getBoundingClientRect().top < y && document.getElementById('gimnasio').getBoundingClientRect().top > y) cur = 'horarios';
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
    portalMod.render($('#vista-app'), h, { toast, motionState, esc }); window.__miaSyncMotion && window.__miaSyncMotion();
    window.scrollTo(0, 0);
  } else {
    $('#top').hidden = false; document.title = 'MIA FIT · Gimnasio de boxeo, MMA y musculación en Tavernes Blanques · demo';
    if (lastView === 'app') { const el = document.getElementById(h.slice(1)); requestAnimationFrame(() => el ? el.scrollIntoView() : window.scrollTo(0, 0)); }
  }
  lastView = app ? 'app' : 'publico';
}

/* ---------- arranque ---------- */
let scene = null;
function init() {
  fillCfg(); renderFamilies(); renderGear(); renderPrices(); renderSchedule(); bindSchedule(); bindForm(); setupReveal();
  motionOff = localStorage.getItem('miafit.motion') === 'off';
  const applyMotion = () => { document.body.classList.toggle('motion-off', motionOff); $$('[data-motion]').forEach(b => { const l = motionOff ? 'Reanudar movimiento' : 'Pausar movimiento'; b.setAttribute('aria-pressed', String(motionOff)); b.setAttribute('aria-label', l); b.title = l; }); scene && scene.setPaused(motionState()); parallax(); };
  window.__miaSyncMotion = applyMotion;
  document.addEventListener('click', e => { if (!e.target.closest('[data-motion]')) return; motionOff = !motionOff; localStorage.setItem('miafit.motion', motionOff ? 'off' : 'on'); applyMotion(); });
  mqReduce.addEventListener('change', applyMotion);
  window.__miaMotion = () => motionState();
  $('#menu-btn').addEventListener('click', () => { const o = $('#main-nav').classList.toggle('open'); $('#menu-btn').setAttribute('aria-expanded', String(o)); });
  $('#main-nav').addEventListener('click', e => { if (e.target.closest('a')) { $('#main-nav').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#main-nav').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); } });
  addEventListener('scroll', () => { parallax(); updateActiveNav(); }, { passive: true });
  addEventListener('resize', parallax);
  scene = startScene({ canvas: $('#scene'), fallback: $('#ring-css'), paused: motionState(), onStep: n => mark(n) });
  applyMotion();
  intro();
  addEventListener('hashchange', route); route(); updateActiveNav(); parallax();
}

/* ---------- pantalla de entrada: la web no se muestra hasta que todo está cargado ---------- */
const T0 = performance.now(), debug = /[?&]debug\b/.test(location.search), MSG = { fonts: 'Cargando tipografías', images: 'Preparando las fotos', three: 'Cargando el 3D', scene: 'Montando el disco', compiled: 'Calentando las escenas', stable: 'Listo' };
window.__miaMarks = {};
function mark(n) {
  if (window.__miaMarks[n]) return; window.__miaMarks[n] = Math.round(performance.now() - T0);
  if (debug) console.log(`[miafit] ${n} ${window.__miaMarks[n]} ms`);
  const done = Object.keys(window.__miaMarks).filter(k => MSG[k] && k !== 'open').length, bar = document.getElementById('in-bar'), msg = document.getElementById('in-msg');
  if (bar) bar.style.strokeDashoffset = String(389.6 * (1 - done / 6));
  const next = ['fonts', 'images', 'three', 'scene', 'compiled', 'stable'].find(k => !window.__miaMarks[k]); if (msg) msg.textContent = MSG[next || 'stable'];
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
  await within(Promise.all([fonts, images, scene.ready]), 20500);
  const raf = () => new Promise(r => requestAnimationFrame(r)); await raf(); await raf(); mark('stable');
  window.__miaOpened = true; mark('open');
  const el = document.getElementById('intro'), go = () => {
    window.__miaUnlock && window.__miaUnlock(); el && el.remove();
    document.body.tabIndex = -1; document.body.focus({ preventScroll: true }); document.body.removeAttribute('tabindex');
    $$('.hero-in > *').forEach(e => e.classList.add('in'));
    const h = location.hash.slice(1), t = h && document.getElementById(h); if (t && !h.startsWith('acceso') && !h.startsWith('portal')) t.scrollIntoView(); else window.scrollTo(0, 0);
  };
  if (mqReduce.matches || !el) { go(); return; }
  el.classList.add('out'); setTimeout(go, 420);
}

init();
