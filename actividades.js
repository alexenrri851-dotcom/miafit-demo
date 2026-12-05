/* MIA FIT · carrusel «Qué puedes entrenar»: una tarjeta por actividad, con foto, horario de la parrilla y dos botones.
   «Mi primer día» abre el asistente con la clase elegida; «Inscribirme» enseña los planes y, al elegir uno, lleva al área de usuario.
   Con movimiento: la sección se queda fija y el carrusel avanza al bajar (o al deslizar de lado, que mueve la página igual). */
import * as C from './config.js';
import { esc } from './shared.js';
import { pick } from './primerdia.js';

const $ = (s, r = document) => r.querySelector(s);
const img = n => `img/${n}.webp`;
const T = C.TARIFAS, GYM = T.gym[0], CLASES = T.gym[1];
const rows = g => g.rows.map(([p, v]) => ({ name: `${g.name} · ${p}`, price: v }));
const disc = n => { const d = T.disciplinas.find(x => x.name.startsWith(n)); return [{ name: d.name, price: d.price }]; };
const PL = { sala: [...rows(GYM), ...rows(CLASES)], clases: rows(CLASES), boxeo: disc('Boxeo'), mma: disc('MMA'), junior: disc('Boxeo Junior'), kids: T.kids.rows.map(([p, v]) => ({ name: `Kids · ${p}`, price: v })) };

// [título, clases de la parrilla, foto, ¿ilustrativa?, planes, texto]
const ACTS = [
  ['Sala de musculación', [], 'sala-mancuernas', 0, 'sala', 'Peso libre, máquinas y zona de funcional. Vienes a tu hora, dentro del horario del gimnasio.'],
  ['Fit-Muscle', ['Fit-Muscle'], 'sala-maquina-placas', 0, 'clases'],
  ['Boxeo', ['Boxeo'], 'reel-2026-10-06', 0, 'boxeo'],
  ['MMA', ['MMA'], 'act-mma', 1, 'mma'],
  ['Close Combat', ['Close Combat'], 'act-close', 1, 'clases'],
  ['Spinning', ['Spinning'], 'sala-spinning', 0, 'clases'],
  ['Cubbá', ['Cubbá'], 'act-cubba', 1, 'clases'],
  ['Pilates y Pilates Fit', ['Pilates', 'Pilates Fit'], 'act-pilates', 1, 'clases'],
  ['Funcional', ['Funcional'], 'zona-funcional', 0, 'clases'],
  ['Cross Training', ['Cross Training'], 'sala-funcional', 0, 'clases'],
  ['Team Running', ['Team Running'], 'act-running', 1, 'clases'],
  ['Mantenimiento', ['Mantenimiento'], 'act-mantenimiento', 1, 'clases'],
  ['Kids · de 4 a 12 años', ['Boxeo Kids', 'MMA Kids', 'Dance Style Kids'], 'act-kids', 1, 'kids', 'Boxeo, MMA y baile adaptados a niños, con juego y respeto.'],
  ['Boxeo Junior · de 12 a 18', ['Boxeo Junior'], 'act-junior', 1, 'junior'],
];
const SALA = 'Sala de musculación';

// «L y X · 20:00-21:00» por franja, sacado de la parrilla publicada
function horario(cls) {
  if (!cls.length) return C.HOURS.rows.map(r => `${r[0]}: ${r[1]}`);
  const by = new Map();
  C.SCHEDULE.forEach(r => C.DAYS.forEach(([k]) => { if (cls.some(c => (r.d[k] || []).includes(c))) by.set(r.t, [...(by.get(r.t) || []), k]); }));
  const y = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a.at(-1) : a[0];
  return [...by].map(([t, d]) => `${y(d)} · ${t}`);
}

const card = ([name, cls, ph, ilu, , txt], i) => `<li class="act-c" data-i="${i}">
  <figure class="act-ph"><img src="${img(ph)}" width="600" height="750" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" alt="">${ilu ? '<figcaption>Foto ilustrativa</figcaption>' : ''}</figure>
  <div class="act-tx"><p class="act-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</p><h3>${esc(name)}</h3>
    <p>${esc(txt || cls.map(c => C.DISCIPLINES[c]).join(' '))}</p>
    <ul class="act-h" aria-label="Horario">${horario(cls).slice(0, 3).map(h => `<li>${esc(h)}</li>`).join('')}</ul>
    <div class="act-b"><button type="button" class="btn btn-red" data-act-pd="${i}">Mi primer día</button><button type="button" class="btn btn-line" data-act-ins="${i}">Inscribirme</button></div></div></li>`;

export function renderActividades() {
  const el = $('#act'); if (!el) return;
  el.innerHTML = `<div class="act-sticky"><div class="act-top"><p class="kicker"><span id="act-k">01</span> / ${String(ACTS.length).padStart(2, '0')} — Baja o desliza</p>
      <div class="car-btns"><button type="button" class="car-b" data-act-go="-1" aria-label="Actividad anterior">←</button><button type="button" class="car-b" data-act-go="1" aria-label="Actividad siguiente">→</button></div></div>
    <ol class="act-track" id="act-track" tabindex="0" aria-label="Actividades de MIA FIT">${ACTS.map(card).join('')}</ol>
    <div class="act-bar" aria-hidden="true"><i id="act-bar"></i></div></div>
    <dialog class="ins" id="ins" aria-labelledby="ins-t"></dialog>`;

  const track = $('#act-track'), bar = $('#act-bar'), k = $('#act-k'), dlg = $('#ins');
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('motion-off');
  const step = () => track.firstElementChild.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 12);
  const sticky = $('.act-sticky', el);
  let pinned = false, want = 0, range = 0, top0 = 0;

  const paint = () => {
    const max = track.scrollWidth - track.clientWidth, r = max > 0 ? track.scrollLeft / max : 0;
    bar.style.transform = `scaleX(${Math.max(.04, r)})`;
    k.textContent = String(Math.min(ACTS.length, Math.round(track.scrollLeft / step()) + 1)).padStart(2, '0');
  };
  // la altura del bloque fijo = lo que hay que recorrer de lado, así bajar 1 px mueve el carrusel 1 px
  const layout = () => {
    pinned = !still(); el.classList.toggle('pin', pinned);
    range = track.scrollWidth - track.clientWidth;
    const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 64;
    top0 = pinned ? Math.max(hh, (innerHeight - sticky.offsetHeight) / 2) : 0;   // centrado en la pantalla, bajo la cabecera
    sticky.style.top = pinned ? top0 + 'px' : '';
    el.style.height = pinned ? sticky.offsetHeight + range + 'px' : '';
    paint();
  };
  const fromPage = () => {
    if (!pinned) return;
    const r = Math.min(1, Math.max(0, (top0 - el.getBoundingClientRect().top) / range));
    track.scrollLeft = r * range; want = track.scrollLeft; paint();   // el navegador puede recortar el valor: se guarda el real
  };
  const pageTop = () => el.getBoundingClientRect().top + scrollY - top0;
  // deslizar de lado (dedo, trackpad o teclado) mueve la página al mismo punto, para no perder el hilo
  track.addEventListener('scroll', () => {
    paint(); if (!pinned || Math.abs(track.scrollLeft - want) < 2) return;   // eco de nuestro propio ajuste: no se toca la página
    want = track.scrollLeft; window.scrollTo({ top: pageTop() + want, behavior: 'instant' });
  }, { passive: true });
  addEventListener('scroll', fromPage, { passive: true });
  addEventListener('resize', () => { layout(); fromPage(); });
  layout(); fromPage();
  new ResizeObserver(() => { layout(); fromPage(); }).observe(track);   // fotos que terminan de cargar o cambio de tamaño

  el.addEventListener('click', e => {
    const g = e.target.closest('[data-act-go]');
    if (g) {
      const d = +g.dataset.actGo * step();
      if (pinned) window.scrollTo({ top: pageTop() + Math.min(range, Math.max(0, track.scrollLeft + d)), behavior: still() ? 'instant' : 'smooth' });
      else track.scrollBy({ left: d, behavior: still() ? 'auto' : 'smooth' });
      return;
    }
    const p = e.target.closest('[data-act-pd]');
    if (p) { const a = ACTS[+p.dataset.actPd]; pick(a[1][0] || SALA); return; }
    const s = e.target.closest('[data-act-ins]');
    if (s) openPlans(ACTS[+s.dataset.actIns], s);
  });

  function openPlans([name, , , , plan], from) {
    const opts = PL[plan];
    dlg.innerHTML = `<div class="ins-in"><p class="kicker"><span>Inscribirme</span> — ${esc(name)}</p><h3 id="ins-t">Elige tu plan</h3>
      <ul class="ins-l">${opts.map((o, i) => `<li><button type="button" class="ins-o" data-plan="${i}"><span>${esc(o.name)}</span><b>${esc(o.price)}</b></button></li>`).join('')}</ul>
      <p class="muted ins-n">${esc(T.notes.join(' '))}</p>
      <p class="muted ins-n">Al elegir, entras en el área de usuario de demostración. No se cobra ni se reserva nada.</p>
      <div class="ins-act"><a class="linkbtn" href="#tarifas" data-close>Ver todas las tarifas</a><button type="button" class="btn btn-line btn-sm" data-close>Cerrar</button></div></div>`;
    dlg.showModal(); dlg.querySelector('.ins-o').focus();
    dlg.onclick = ev => {
      if (ev.target === dlg || ev.target.closest('[data-close]')) { dlg.close(); from.focus({ preventScroll: true }); return; }
      const b = ev.target.closest('[data-plan]'); if (!b) return;
      const o = opts[+b.dataset.plan];
      try { sessionStorage.setItem('miafit.demo.plan', JSON.stringify({ act: name, name: o.name, price: o.price })); } catch { /* sin almacenamiento: se sigue igual */ }
      dlg.close(); location.hash = '#acceso';
    };
  }
}
