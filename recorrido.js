/* MIA FIT · piezas interactivas: tarjetas de la sala a color, recorrido fijo al bajar (4 capítulos), cierre grande y barra de progreso.
   Fotos reales de la sala salvo la de MMA (ilustrativa, ver img/FUENTES.md). Textos revisados a mano. */
import * as C from './config.js';
import { esc } from './shared.js';

const $ = (s, r = document) => r.querySelector(s);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('motion-off');
const pad = n => String(n).padStart(2, '0');

/* ---- La sala: una tarjeta alta por zona, con miniaturas para cambiar de foto ---- */
export function renderZonas() {
  const g = $('#gear'); if (!g) return;
  g.innerHTML = C.ZONAS.map((z, i) => `<article class="zc" id="zona-${z.id}" data-i="${i}">
    <div class="zc-ph"><img src="${z.photos[0].src}" width="${z.photos[0].w}" height="${z.photos[0].h}" loading="lazy" decoding="async" alt="${esc(z.photos[0].alt)}"></div>
    <span class="zc-n">${pad(i + 1)}</span><span class="zc-tag">${z.photos.length} ${z.photos.length > 1 ? 'fotos' : 'foto'} reales</span>
    <div class="zc-tx"><h3>${esc(z.name)}</h3><p>${esc(z.text)}</p>
      ${z.photos.length > 1 ? `<div class="zc-th" role="group" aria-label="Fotos de ${esc(z.name)}">${z.photos.map((p, k) => `<button type="button" data-ph="${k}" aria-pressed="${k === 0}" aria-label="Foto ${k + 1}"><img src="${p.src}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}</div></article>`).join('');
  g.insertAdjacentHTML('afterend', `<div class="zc-seg" aria-hidden="true">${C.ZONAS.map(() => '<i></i>').join('')}</div>`);
  $('#zone-nav').innerHTML = C.ZONAS.map(z => `<button type="button" class="chip" data-go="zona-${z.id}">${esc(z.name)}</button>`).join('');
  const segs = [...document.querySelectorAll('.zc-seg i')], cards = [...g.children];
  const go = el => g.scrollTo({ left: el.offsetLeft - (g.clientWidth - el.offsetWidth) / 2, behavior: still() ? 'auto' : 'smooth' });
  $('#zone-nav').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(document.getElementById(b.dataset.go)); });
  g.addEventListener('click', e => {
    const b = e.target.closest('[data-ph]'); if (!b) return;
    const card = b.closest('.zc'), z = C.ZONAS[+card.dataset.i], p = z.photos[+b.dataset.ph], im = $('.zc-ph img', card);
    card.querySelectorAll('[data-ph]').forEach(x => x.setAttribute('aria-pressed', x === b));
    im.classList.remove('swap'); void im.offsetWidth; im.src = p.src; im.alt = p.alt; if (!still()) im.classList.add('swap');
  });
  // la tarjeta que queda en el centro se marca (más grande y con la foto que se acerca)
  const io = new IntersectionObserver(es => es.forEach(e => {
    e.target.classList.toggle('on', e.isIntersecting);
    if (e.isIntersecting) { const i = +e.target.dataset.i; segs.forEach((s, k) => s.classList.toggle('on', k <= i)); }
  }), { root: g, threshold: .6 });
  cards.forEach(c => io.observe(c));
}

/* ---- Recorrido: la sección se queda fija y cambia de capítulo al bajar ---- */
const CAP = [
  ['La sala', 'LA SALA', 'sala-maquinas-parquet', ['Fit-Muscle', 'Peso libre', 'Máquinas'], 'Máquinas guiadas y peso libre para trabajar fuerza y resistencia a tu ritmo.', 'Sala de musculación', 'la sala'],
  ['El ring', 'BOXEO', 'reel-2026-10-06', ['Golpeo', 'Saco', 'Ring'], 'Golpes, juego de pies y fondo, en el ring que está dentro de la propia sala.', 'Boxeo', 'boxeo'],
  ['El combate completo', 'MMA', 'act-mma', ['Golpeo', 'Lucha', 'Suelo'], 'Golpeo, lucha y suelo en una misma clase, para mejorar técnica y forma física.', 'MMA', 'MMA'],
  ['En grupo', 'CLASES', 'sala-spinning', ['Spinning', 'Funcional', 'Cubbá'], 'Spinning, funcional y baile: variedad, ritmo y compañía en cada sesión.', 'Spinning', 'una clase'],
];
export function renderTour() {
  const el = $('#tour'); if (!el) return;
  el.innerHTML = `<div class="tr-stage">${CAP.map(([k, w, ph, tags, t, cls, cta], i) => `<article class="tr-cap${i ? '' : ' on'}" data-i="${i}">
      <img src="img/${ph}.webp" alt="" loading="${i ? 'lazy' : 'eager'}" decoding="async">${ph === 'act-mma' ? '<span class="tr-ilu">Foto ilustrativa</span>' : ''}
      <div class="tr-tx"><p class="tr-k"><b>${pad(i + 1)}</b> / ${pad(CAP.length)} — ${esc(k)}</p>
        <h2 class="tr-w">${esc(w)}</h2><ul class="tr-tags">${tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="tr-p">${esc(t)}</p>
        <a href="#primer-dia" class="btn btn-line tr-go" data-pick="${esc(cls)}">Probar ${esc(cta)} <span aria-hidden="true">→</span></a></div></article>`).join('')}
    <div class="tr-seg" aria-hidden="true">${CAP.map(() => '<i></i>').join('')}</div></div>`;
  const caps = [...el.querySelectorAll('.tr-cap')], segs = [...el.querySelectorAll('.tr-seg i')];
  let cur = 0;
  const set = i => { if (i === cur) return; cur = i; caps.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('past', k < i); c.inert = k !== i; }); };
  caps.forEach((c, k) => { c.inert = k !== 0; });
  const upd = () => {
    if (still()) { el.classList.remove('pin'); caps.forEach(c => { c.inert = false; }); return; }
    el.classList.add('pin');
    const r = el.getBoundingClientRect(), len = el.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -r.top / len));
    set(Math.min(CAP.length - 1, Math.floor(p * CAP.length)));
    segs.forEach((s, k) => s.style.setProperty('--f', Math.min(1, Math.max(0, p * CAP.length - k))));
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
}

/* ---- Barra roja de progreso arriba ---- */
export function startProgress() {
  const b = document.createElement('div'); b.className = 'top-bar'; b.setAttribute('aria-hidden', 'true'); document.body.appendChild(b);
  const upd = () => { const max = document.documentElement.scrollHeight - innerHeight; b.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; };
  addEventListener('scroll', upd, { passive: true }); upd();
  const fin = $('#fin'); if (fin) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fin.classList.add('in'); o.disconnect(); } }), { threshold: .3 }).observe(fin);
}

/* ---- Manifiesto: cada palabra se enciende al pasar por la pantalla; las cifras (reales) cuentan al aparecer ---- */
export function renderMani() {
  const el = $('#mani'); if (!el) return;
  const t = $('.mani-t', el);
  // se parte en palabras conservando el <em> de las destacadas
  t.innerHTML = [...t.childNodes].map(n => (n.textContent.match(/\S+\s*/g) || []).map(w => `<span class="w${n.nodeType === 1 ? ' hl' : ''}">${esc(w)}</span>`).join('')).join('');
  const ws = [...t.querySelectorAll('.w')];
  const N = [[C.RESENAS.nota, '★ de media en Google'], [String(C.RESENAS.total), 'reseñas en Google'], ['14', 'actividades'], [String(C.ZONAS.length), 'zonas en la sala']];
  $('#mani-n', el).innerHTML = N.map(([v, l]) => `<li><b data-to="${esc(v)}">${esc(v)}</b><span>${esc(l)}</span></li>`).join('');
  const upd = () => {
    if (still()) { ws.forEach(w => w.classList.add('on')); return; }
    const r = t.getBoundingClientRect(), p = (innerHeight * .8 - r.top) / (r.height + innerHeight * .3);
    ws.forEach((w, i) => w.classList.toggle('on', i / ws.length < p));
  };
  addEventListener('scroll', upd, { passive: true }); upd();
  new IntersectionObserver((es, o) => es.forEach(e => {
    if (!e.isIntersecting) return; o.disconnect(); if (still()) return;
    el.querySelectorAll('[data-to]').forEach(b => {
      const to = b.dataset.to, dec = to.includes(','), end = parseFloat(to.replace(',', '.')), t0 = performance.now();
      const f = now => { const k = Math.min(1, (now - t0) / 1400), v = end * (1 - (1 - k) ** 3); b.textContent = dec ? v.toFixed(1).replace('.', ',') : Math.round(v); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
  }), { threshold: .4 }).observe($('#mani-n', el));
}
