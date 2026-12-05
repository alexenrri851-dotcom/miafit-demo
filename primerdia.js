/* MIA FIT · «Mi primer día» (atajo en la portada + asistente en 2 pasos con fechas reales de la parrilla),
   horario que se puede pulsar, reseñas (solo la nota pública de Google), carrusel de fotos y «Cómo llegar». */
import * as C from './config.js';
import { esc, waHref } from './shared.js';

const $ = (s, r = document) => r.querySelector(s);
const ALL = C.FAMILIES.flatMap(f => f.members);
const SALA = 'Sala de musculación', ASESOR = 'No lo sé, asesoradme';
const KEY = ['', 'L', 'M', 'X', 'J', 'V', 'S'];                    // getDay() → letra de la parrilla (domingo cerrado: sin dato)
const fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtL = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const franja = t => /^\d/.test(t) ? 'de ' + t.replace('-', ' a ') : t.toLowerCase();
const timesOf = (cls, k) => C.SCHEDULE.filter(r => (r.d[k] || []).includes(cls)).map(r => r.t);
const libre = cls => cls === SALA || cls === ASESOR;                // sin clase concreta: vale cualquier día abierto
const FRANJAS = { L: ['Mañana (7:00-14:00)', 'Tarde (14:00-22:00)'], S: ['Mañana (8:00-14:00)'] };

function nextDays(cls, n = 10) {
  const out = [], d = new Date(); d.setHours(12, 0, 0, 0);
  for (let i = 0; out.length < 6 && i < n + 7; i++, d.setDate(d.getDate() + 1)) {
    const k = KEY[d.getDay()]; if (!k) continue;
    const times = libre(cls) ? (FRANJAS[k] || FRANJAS.L) : timesOf(cls, k);
    if (times.length) out.push({ id: d.toISOString().slice(0, 10), label: fmt.format(d), times });
  }
  return out;
}

const st = { step: 1, cls: null, day: null, time: null, name: '' };
function summary() {
  if (!st.cls || !st.day || !st.time) return '';
  return `Hola, soy ${st.name.trim() || '…'}. Quiero venir mi primer día a MIA FIT: ${st.cls === ASESOR ? 'necesito que me asesoréis' : st.cls}, el ${fmtL.format(new Date(st.day + 'T12:00'))}, ${franja(st.time)}.`;
}
function chip(name, val, label, on) { return `<label class="pd-chip"><input type="radio" name="${name}" value="${esc(val)}"${on ? ' checked' : ''}><span>${esc(label)}</span></label>`; }

function draw(focus) {
  const root = $('#pd-card'); if (!root) return;
  root.classList.toggle('pd-swap', root.dataset.step !== String(st.step)); root.dataset.step = st.step;   // solo se anima al cambiar de paso
  if (st.step === 1) {
    root.innerHTML = `<p class="pd-step">Paso 1 de 2</p><h3 class="pd-q" id="pd-q">¿Qué te apetece probar?</h3>
      <fieldset class="pd-opts" aria-labelledby="pd-q">${[...ALL, SALA, ASESOR].map(c => chip('pd-cls', c, c, st.cls === c)).join('')}</fieldset>
      <div class="pd-actions"><button type="button" class="btn btn-red pd-next" data-pd="next"${st.cls ? '' : ' disabled'}>Elegir día y hora <span aria-hidden="true">→</span></button></div>`;
  } else {
    const days = nextDays(st.cls), day = days.find(d => d.id === st.day), msg = summary(), href = msg && st.name.trim() ? waHref(msg) : null;
    root.innerHTML = `<p class="pd-step">Paso 2 de 2 · <strong>${esc(st.cls)}</strong></p><h3 class="pd-q" id="pd-q">¿Qué día te viene bien?</h3>
      <fieldset class="pd-opts" aria-label="Día">${days.length ? days.map(d => chip('pd-day', d.id, d.label, st.day === d.id)).join('') : '<p class="muted">No hay huecos de esta clase en la parrilla de los próximos días. Llámanos y te buscamos uno.</p>'}</fieldset>
      <p class="pd-lbl">Hora</p>
      <fieldset class="pd-opts" aria-label="Hora">${day ? day.times.map(t => chip('pd-time', t, t, st.time === t)).join('') : '<p class="muted">Elige primero el día.</p>'}</fieldset>
      <label class="pd-lbl" for="pd-name">Tu nombre</label>
      <input id="pd-name" class="pd-in" autocomplete="given-name" placeholder="Nombre (y edad si es para kids)" value="${esc(st.name)}">
      <div class="pd-sum" role="status">${msg ? `<p class="muted">Mensaje preparado</p><p>${esc(msg)}</p>` : '<p class="muted">Elige día y hora para ver el resumen.</p>'}</div>
      <div class="pd-actions"><button type="button" class="linkbtn" data-pd="back">Volver</button>
        ${href ? `<a class="btn btn-red" href="${esc(href)}" target="_blank" rel="noopener">Pedir por WhatsApp</a>`
               : `<a class="btn btn-red${msg ? '' : ' is-off'}" href="${C.CONTACT.phoneTel}"${msg ? '' : ' aria-disabled="true" tabindex="-1"'}>Llamar para reservar</a>`}</div>
      ${waHref() ? '' : '<p class="pd-note">WhatsApp pendiente de configurar: de momento se reserva llamando. El mensaje de arriba te sirve de guion.</p>'}`;
  }
  if (focus) { const el = root.querySelector(focus); el && el.focus({ preventScroll: true }); }
}

export function pick(cls, day, time) {                              // desde la portada o el horario
  if (cls) { st.cls = cls; st.step = 2; st.day = null; st.time = null; }
  if (day) { const d = nextDays(st.cls).find(x => KEY[new Date(x.id + 'T12:00').getDay()] === day); if (d) { st.day = d.id; if (time && d.times.includes(time)) st.time = time; } }
  draw(); const sec = $('#primer-dia'); sec && sec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

export function renderPrimerDia() {
  const root = $('#pd-card'); if (!root) return;
  root.addEventListener('change', e => {
    const i = e.target, f = '[name="' + i.name + '"][value="' + CSS.escape(i.value) + '"]';
    if (i.name === 'pd-cls') { st.cls = i.value; st.day = null; st.time = null; }
    else if (i.name === 'pd-day') { st.day = i.value; st.time = null; }
    else if (i.name === 'pd-time') st.time = i.value; else return;
    draw(f);
  });
  root.addEventListener('input', e => { if (e.target.id !== 'pd-name') return; st.name = e.target.value.slice(0, 60); const s = root.querySelector('.pd-sum'), m = summary(); if (s && m) s.innerHTML = `<p class="muted">Mensaje preparado</p><p>${esc(m)}</p>`; });
  root.addEventListener('change', e => { if (e.target.id === 'pd-name') draw('#pd-name'); });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-pd]'); if (!b) return;
    if (b.dataset.pd === 'next' && st.cls) { st.step = 2; draw('#pd-q'); } else if (b.dataset.pd === 'back') { st.step = 1; draw('#pd-q'); }
  });
  root.addEventListener('click', e => { const a = e.target.closest('.is-off'); if (a) e.preventDefault(); });
  // atajos: chips de la portada y clases del horario llevan aquí con la clase (y el día y la hora) ya elegidos
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-pick]'); if (!a) return; e.preventDefault();
    pick(a.dataset.pick, a.dataset.day, a.dataset.time);
  });
  draw();
}

export function renderResenas() {
  const R = C.RESENAS, el = $('#resenas'); if (!el) return;
  el.querySelector('[data-rating]').textContent = R.nota;
  el.querySelector('[data-rating-n]').textContent = `${R.total} reseñas en Google`;
  el.querySelector('[data-rating-src]').textContent = `Dato público de Google Maps, consultado el ${R.fecha}.`;
  const st = n => '★'.repeat(n) + '☆'.repeat(5 - n), cit = $('#citas');
  cit.innerHTML = C.CITAS.map(([n, e, f, t]) => `<li class="cita"><span class="cit-st" aria-label="${e} de 5 estrellas">${st(e)}</span><blockquote>«${esc(t)}»</blockquote><p class="cit-who">${esc(n)} · ${esc(f)} · Google</p></li>`).join('');
  el.querySelector('[data-cit-note]').textContent = `Selección de ${C.CITAS.length} reseñas de 4 y 5 estrellas, copiadas tal cual. La nota ${R.nota} es la media de las ${R.total}, incluidas las negativas.`;
  const imgs = [...C.ZONAS.flatMap(z => z.photos.map(p => ({ ...p, cap: z.name }))), { ...C.GALERIA[1], cap: 'La sala' }];
  $('#carrusel').innerHTML = imgs.map(p => `<figure class="car-i"><img src="${p.src}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async" alt="${esc(p.alt)}"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('');
  const track = $('#carrusel');
  el.addEventListener('click', e => { const c = e.target.closest('[data-cit]'); if (!c) return; cit.scrollBy({ left: (c.dataset.cit === 'next' ? 1 : -1) * (cit.firstElementChild.offsetWidth + 14), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  el.addEventListener('click', e => { const b = e.target.closest('[data-car]'); if (!b) return; const w = track.querySelector('.car-i').offsetWidth + 12; track.scrollBy({ left: (b.dataset.car === 'next' ? 1 : -1) * w, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
}

export function renderLlegar() {
  const el = $('#llegar-dl'); if (!el) return;
  el.innerHTML = `<div><dt>Dirección</dt><dd>${esc(C.CONTACT.addressShort)}<br>${esc(C.CONTACT.addressCity)}</dd></div>
    <div><dt>Horario</dt><dd>${C.HOURS.rows.map(r => `${esc(r[0])}: ${esc(r[1])}`).join('<br>')}</dd></div>
    <div><dt>Teléfono</dt><dd><a href="${C.CONTACT.phoneTel}">${esc(C.CONTACT.phoneText)}</a></dd></div>
    <div><dt>Desde</dt><dd>A un paso de ${esc(C.CERCA.slice(0, -1).join(', '))} y ${esc(C.CERCA.at(-1))}.</dd></div>`;
  document.querySelectorAll('[data-dir]').forEach(a => { a.href = C.CONTACT.directionsUrl; });
}
