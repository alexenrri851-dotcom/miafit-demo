/* MIA FIT · secciones de la web pública que se pintan desde config.js: familias numeradas con WhatsApp, cinta de disciplinas,
   zonas de la sala, bloque para familias, fachada, «Antes de venir» y el asistente «¿Qué quieres probar?». */
import * as C from './config.js';
import { esc, waHtml, waHref, applyWa } from './shared.js';

const $ = (s, r = document) => r.querySelector(s);
const tagFor = c => (c === 'Boxeo Kids' || c === 'MMA Kids' || c === 'Dance Style Kids') ? C.AGES.kids : c === 'Boxeo Junior' ? C.AGES.junior : '';
const ALL = C.FAMILIES.flatMap(f => f.members);
const slotsOf = cls => C.SCHEDULE.flatMap(r => C.DAYS.filter(d => (r.d[d[0]] || []).includes(cls)).map(d => ({ day: d[1], key: d[0], t: r.t })));
const img = (p, extra = '') => `<img src="${p.src}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async" alt="${esc(p.alt)}"${extra}>`;
const wa = (cls, label, msg) => { const h = waHref(msg); return h ? `<a class="${cls}" data-wa href="${esc(h)}" target="_blank" rel="noopener">${esc(label)}</a>` : `<a class="${cls} is-off" data-wa data-wa-off role="link" aria-disabled="true" tabindex="0">WhatsApp (pendiente de configurar)</a>`; };

export function renderFamilies() {
  let n = 0;
  $('#fam-list').innerHTML = C.FAMILIES.map(f => `<article class="fam rv"><div class="fam-name"><h3>${esc(f.name)}</h3><p>${esc(f.line)}</p>${f.id === 'junior' ? `<span class="age">Kids ${esc(C.AGES.kids.toLowerCase())} · Junior ${esc(C.AGES.junior.toLowerCase())}</span>` : ''}</div>
    <ol class="cls-n">${f.members.map(m => `<li><span class="num" aria-hidden="true">${String(++n).padStart(2, '0')}</span><div><strong>${esc(m)}${tagFor(m) ? `<span class="tag">${esc(tagFor(m))}</span>` : ''}</strong><p>${esc(C.DISCIPLINES[m])}</p>${wa('wa-mini', 'Consultar por WhatsApp', `Hola, quería información sobre ${m} en MIA FIT.`)}</div></li>`).join('')}</ol></article>`).join('');
}

export function renderRibbon() {
  const set = ALL.map(c => `<span>${esc(c)}</span>`).join('');
  $('#rb-track').innerHTML = `<div class="rb-set">${set}</div><div class="rb-set">${set}</div>`;
}

export function renderKids() {
  const k = C.TARIFAS.kids, jr = C.TARIFAS.disciplinas.find(d => d.name.startsWith('Boxeo Junior'));
  const days = cls => [...new Set(slotsOf(cls).map(s => s.day.slice(0, 3)))].join(', ');
  const rows = [['Boxeo Kids', 'Boxeo Kids'], ['MMA Kids', 'MMA Kids'], ['Dance Style Kids', 'Dance Style Kids'], ['Boxeo Junior', 'Boxeo Junior']];
  $('#kids').innerHTML = `<h3 id="h-kids">Para familias: kids y junior</h3>
    <p>Clases por edades en la sala de MIA FIT: <strong>kids, ${esc(C.AGES.kids.toLowerCase())}</strong>, y <strong>junior, ${esc(C.AGES.junior.toLowerCase())}</strong>. Si dudáis de qué clase encaja, preguntad antes de venir.</p>
    <dl>${rows.map(([n, c]) => `<div><dt>${esc(n)}</dt><dd>${esc(days(c))} · ${esc(slotsOf(c)[0]?.t || '')}</dd></div>`).join('')}</dl>
    <p class="muted">Tarifas publicadas: ${k.rows.map(r => `${esc(r[0].toLowerCase())}, ${esc(r[1])}`).join(' · ')}${jr ? ` · boxeo junior, ${esc(jr.price)}` : ''}. Confirmar con el gimnasio.</p>
    ${wa('btn btn-line', 'Consultar por WhatsApp', 'Hola, quería información sobre las clases para niños y jóvenes en MIA FIT.')}`;
}

export function renderZones() {
  const slides = C.ZONAS.flatMap(z => z.photos.map((p, i) => ({ z, p, first: i === 0 })));
  $('#gear').innerHTML = slides.map(({ z, p, first }, i) => `<figure class="slide${first ? ' first' : ''}" data-zone="${z.id}" id="${first ? 'zona-' + z.id : 'sl-' + i}"><div class="px">${img(p)}</div><figcaption><strong>${esc(z.name)}</strong>${first ? `<span>${esc(z.text)}</span>` : ''}</figcaption></figure>`).join('');
  $('#zone-nav').innerHTML = C.ZONAS.map(z => `<button type="button" class="chip" data-go="zona-${z.id}">${esc(z.name)}</button>`).join('');
  $('#zone-nav').addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (!b) return; const t = document.getElementById(b.dataset.go), g = $('#gear');
    if (g.scrollWidth > g.clientWidth + 4) g.scrollTo({ left: t.offsetLeft - g.offsetLeft - 12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); else t.scrollIntoView({ block: 'center' });
  });
}

export function renderGallery() { $('#slots').innerHTML = C.GALERIA.map((p, i) => `<figure class="gal g${i} rv"><div class="px">${img(p)}</div></figure>`).join(''); }

export function renderLocation() {
  const f = C.GALERIA[0];
  $('#facade').innerHTML = `${img(f)}<figcaption>${esc(C.CONTACT.addressShort)}</figcaption>`;
  $('#near').textContent = 'Zonas cercanas: ' + C.CERCA.join(', ') + '.';
  $('#before').innerHTML = `<h3>Antes de venir</h3><div class="faq">${C.ANTES.map(f => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('')}</div>`;
}

/* Asistente de 2 pasos: disciplina -> hueco de la parrilla real -> mensaje a WhatsApp. Sin «clase gratis»: no está confirmado. */
export function renderWizard() {
  const root = $('#wiz'); const st = { cls: null, slot: null };
  const draw = () => {
    const slots = st.cls ? slotsOf(st.cls) : [];
    const msg = st.cls ? `Hola, quería información sobre ${st.cls}${st.slot === 'any' ? '' : st.slot ? ` (${st.slot})` : ''} en MIA FIT.` : '';
    root.innerHTML = `<h3 id="h-wiz">¿Qué quieres probar?</h3><p class="muted">Dos pasos y te preparamos el mensaje. No se envía nada hasta que lo mandes tú.</p>
      <fieldset class="wz-step"><legend>1. Elige la clase</legend><div class="wz-opts">${ALL.map(c => `<label class="wz-chip"><input type="radio" name="wz-cls" value="${esc(c)}"${st.cls === c ? ' checked' : ''}><span>${esc(c)}</span></label>`).join('')}</div></fieldset>
      ${st.cls ? `<fieldset class="wz-step"><legend>2. Elige el hueco de la parrilla</legend><div class="wz-opts">${slots.map(s => { const v = `${s.day}, ${s.t}`; return `<label class="wz-chip"><input type="radio" name="wz-slot" value="${esc(v)}"${st.slot === v ? ' checked' : ''}><span>${esc(v)}</span></label>`; }).join('')}<label class="wz-chip"><input type="radio" name="wz-slot" value="any"${st.slot === 'any' ? ' checked' : ''}><span>Me da igual</span></label></div></fieldset>` : ''}
      ${st.cls && st.slot ? `<div class="wz-out" role="status"><p class="muted">Mensaje preparado</p><blockquote>${esc(msg)}</blockquote>${wa('btn btn-red', 'Escribir por WhatsApp', msg)}</div>` : ''}`;
  };
  root.addEventListener('change', e => {
    const i = e.target; if (i.name === 'wz-cls') { st.cls = i.value; st.slot = null; } else if (i.name === 'wz-slot') st.slot = i.value; else return;
    const name = i.name, val = i.value; draw(); const back = root.querySelector(`input[name="${name}"][value="${CSS.escape(val)}"]`); if (back) back.focus({ preventScroll: true });
    if (st.slot && name === 'wz-slot') root.querySelector('.wz-out').scrollIntoView({ block: 'nearest' });
  });
  draw();
}
