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
  const days = cls => [...new Set(slotsOf(cls).map(s => s.day.slice(0, 3)))].join(' y ');
  const G = [
    ['kids', 'Kids', C.AGES.kids, 'act-kids', ['Boxeo Kids', 'MMA Kids', 'Dance Style Kids'], k.rows],
    ['junior', 'Junior', C.AGES.junior, 'act-junior', ['Boxeo Junior'], jr ? [['Boxeo Junior', jr.price]] : []],
  ];
  const tile = c => `<a href="#primer-dia" class="kd-c" data-pick="${esc(c)}"><b>${esc(c)}</b><span>${esc(days(c))} · ${esc(slotsOf(c)[0]?.t || '')}</span><em aria-hidden="true">Probar →</em></a>`;
  $('#kids').innerHTML = `<div class="kd-top"><p class="kd-k">Para familias</p><h3 id="h-kids">Kids y Junior</h3>
      <div class="kd-tabs" role="tablist" aria-label="Edad">${G.map(([id, n, age], i) => `<button type="button" role="tab" id="kdt-${id}" aria-controls="kdp-${id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><b>${n}</b><small>${esc(age.replace('De ', '').replace(' a ', '–'))}</small></button>`).join('')}</div></div>
    ${G.map(([id, n, age, ph, cls, pr], i) => `<div class="kd-p" role="tabpanel" id="kdp-${id}" aria-labelledby="kdt-${id}"${i ? ' hidden' : ''}>
      <figure class="kd-ph"><img src="img/${ph}.webp" alt="" loading="lazy" decoding="async"><figcaption>Foto ilustrativa</figcaption><span class="kd-age">${esc(age)}</span></figure>
      <div class="kd-cls">${cls.map(tile).join('')}</div>
      <ul class="kd-pr" aria-label="Tarifas ${n}">${pr.map(([t, v]) => `<li><b>${esc(v.replace('/mes', ''))}</b><span>${esc(t.toLowerCase())} · al mes</span></li>`).join('')}</ul></div>`).join('')}
    <p class="kd-n">Toca una clase para reservar el primer día. Tarifas publicadas, a confirmar con el gimnasio.</p>
    ${wa('btn btn-line', 'Consultar por WhatsApp', 'Hola, quería información sobre las clases para niños y jóvenes en MIA FIT.')}`;
  const tabs = [...document.querySelectorAll('#kids [role=tab]')];
  const sel = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t, i) => { t.onclick = () => sel(t); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; sel(n); n.focus(); } }; });
  // servicios premium: tarjetas con su precio, desde la misma tabla de tarifas
  const pm = $('#prem-l'); if (pm) pm.innerHTML = C.TARIFAS.premium.map(([n, v], i) => `<li><a href="#tarifas"><span class="pm-n">${String(i + 1).padStart(2, '0')}</span><b>${esc(n)}</b><strong>${esc(v)}</strong></a></li>`).join('');
}

export function renderGallery() { $('#slots').innerHTML = C.GALERIA.map((p, i) => `<figure class="gal g${i} rv"><div class="px">${img(p)}</div></figure>`).join(''); }

export function renderLocation() {
  const f = C.GALERIA[0];
  $('#facade').innerHTML = `${img(f)}<figcaption>${esc(C.CONTACT.addressShort)}</figcaption>`;
  $('#before').innerHTML = `<h3>Antes de venir</h3><div class="faq">${C.ANTES.map(f => `<details><summary>${esc(f.p)}</summary><p>${esc(f.r)}</p></details>`).join('')}</div>`;
}
