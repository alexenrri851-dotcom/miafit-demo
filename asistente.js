/* MIA FIT · asistente del portal (DEMO). No hay IA conectada: responde con reglas y palabras clave, usando SOLO textos
   que ya están en la web o en config.js. Si no sabe, lo dice y ofrece WhatsApp (o llamar mientras no haya número). */
import * as C from './config.js';
import { esc, waHtml } from './shared.js';

const $ = (s, r = document) => r.querySelector(s);
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' ');
const call = `<a class="btn btn-line btn-sm" href="${C.CONTACT.phoneTel}">Llamar al ${esc(C.CONTACT.phoneText)}</a>`;
const link = (h, t) => `<a href="${h}" data-as-link>${esc(t)}</a>`;
const cta = () => `<span class="as-cta">${waHtml('btn btn-line btn-sm', 'Consultar por WhatsApp')}${call}</span>`;
const T = C.TARIFAS;

export const QUICK = ['¿Cómo consulto mi horario?', '¿Cómo añado un ejercicio a mi rutina?', '¿Dónde veo las tarifas?', 'Quiero contactar con el gimnasio'];

const RULES = [
  { k: ['horario', 'clase', 'parrilla', 'hora ', 'cuando', 'apertura', 'abren', 'abierto'], a: () => `Tienes la parrilla por días en ${link('#portal/horarios', 'Horarios y clases')}: elige el día y filtra por familia. Apertura: ${C.HOURS.rows.slice(0, 2).map(r => `${esc(r[0].toLowerCase())}, ${esc(r[1])}`).join('; ')}. ${esc(C.HOURS.note)}` },
  { k: ['rutina', 'ejercicio', 'entren', 'anadir', 'biblioteca', 'series'], a: () => `En ${link('#portal/entrenamiento', 'Mi entrenamiento')} abre la pestaña «Biblioteca de ejercicios», elige un grupo muscular y pulsa «Añadir a» la rutina que quieras. En «Mis rutinas» puedes renombrarla, ordenar con ↑ ↓ y quitar ejercicios.` },
  { k: ['tarifa', 'precio', 'cuesta', 'cuota', 'euros', 'pagar', 'mensual'], a: () => `Las tarifas publicadas están en ${link('#portal/tarifas', 'Tarifas')}: por ejemplo, Gym ${esc(T.gym[0].rows[0][1])} el mes y Gym + clases ${esc(T.gym[1].rows[0][1])} el mes. ${esc(C.TARIFAS_NOTE)}` },
  { k: ['contact', 'llamar', 'telefono', 'whats', 'escribir', 'instagram', 'hablar', 'mensaje'], a: () => `Puedes llamar al ${esc(C.CONTACT.phoneText)}, escribir por mensaje privado en Instagram (${esc(C.CONTACT.instagramHandle)}) o pasar por recepción. ${cta()}` },
  { k: ['direccion', 'donde', 'llegar', 'ubicacion', 'mapa'], a: () => `Estamos en ${esc(C.CONTACT.address)}. ${link('#portal/contacto', 'Ver contacto y mapa')}.` },
  { k: ['acceso', 'entrar', 'tarjeta', 'puerta'], a: () => `${esc(C.ACCESS_TEXT)} ${link('#portal/acceso', 'Ver acceso')}.` },
  { k: ['reserv', 'apunto', 'plaza'], a: () => `En esta demo «Reservar plaza» solo guarda la reserva en este navegador (${link('#portal/horarios', 'Horarios y clases')}). ${esc(C.BOOKING_TODAY)}` },
  { k: ['nino', 'kids', 'junior', 'edad', 'hijo'], a: () => `Hay clases por edades: kids ${esc(C.AGES.kids.toLowerCase())} y junior ${esc(C.AGES.junior.toLowerCase())}. Los días salen en ${link('#portal/horarios', 'Horarios y clases')}.` },
  { k: ['membresia', 'plan', 'renov', 'baja', 'cuenta'], a: () => `Tu plan de demostración está en ${link('#portal/membresia', 'Membresía')}. Aquí no hay pagos ni cambios de plan; para cambiar de tarifa, pregunta en recepción.` },
];

export function answer(q) {
  const n = ' ' + norm(q) + ' ';
  for (const r of RULES) if (r.k.some(k => n.includes(k))) return r.a();
  const words = norm(q).split(' ').filter(w => w.length > 3);
  let best = null, bs = 0; for (const f of C.FAQ) { const fw = norm(f.p); const s = words.filter(w => fw.includes(w)).length; if (s > bs) { bs = s; best = f; } }
  if (best && bs >= 1) return esc(best.r);
  return `No tengo esa información en la web de la demo, y no quiero inventarla. Pregúntaselo al gimnasio: ${cta()}`;
}

let el = null;
export function mountAssistant() {
  if (el) return el;
  const wrap = document.createElement('div'); wrap.id = 'asistente'; wrap.hidden = true;
  wrap.innerHTML = `<button type="button" class="as-fab" id="as-fab" aria-label="Abrir el asistente de la demo" aria-expanded="false" aria-controls="as-panel"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14v10H10l-5 4z"/><path d="M9 9.500h6"/></svg></button>
  <section class="as-panel" id="as-panel" role="dialog" aria-modal="true" aria-labelledby="as-t" hidden>
    <header class="as-head"><div><h2 id="as-t">Asistente</h2><p>Asistente de la demo · respuestas de la propia web</p></div>
      <button type="button" class="as-ib" id="as-min" aria-label="Minimizar el asistente"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg></button>
      <button type="button" class="as-ib" id="as-x" aria-label="Cerrar el asistente y borrar la conversación"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <div class="as-log" id="as-log" role="log" aria-live="polite" aria-label="Conversación" tabindex="0"></div>
    <div class="as-quick" id="as-quick" role="group" aria-label="Preguntas rápidas">${QUICK.map(q => `<button type="button" class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form class="as-form" id="as-form" autocomplete="off"><label class="sr" for="as-in">Escribe tu pregunta</label><input id="as-in" maxlength="120" placeholder="Escribe tu pregunta"><button type="submit" class="btn btn-red btn-sm">Enviar</button></form>
  </section>`;
  document.body.appendChild(wrap);
  const fab = $('#as-fab', wrap), panel = $('#as-panel', wrap), log = $('#as-log', wrap), input = $('#as-in', wrap);
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('motion-off');
  const add = (who, html) => { const d = document.createElement('div'); d.className = 'as-msg ' + who; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; };
  const welcome = () => { log.innerHTML = ''; add('bot', 'Hola, soy el asistente de la demo. Contesto con lo que ya pone esta web. Elige una pregunta o escribe la tuya.'); $('#as-quick', wrap).classList.remove('compact'); };
  const ask = q => { q = q.trim(); if (!q) return; add('me', esc(q)); $('#as-quick', wrap).classList.add('compact'); setTimeout(() => add('bot', answer(q)), 120); };
  welcome();
  let openState = false, t = 0;
  const open = () => { if (openState) return; openState = true; clearTimeout(t); panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); fab.setAttribute('aria-label', 'Asistente abierto'); requestAnimationFrame(() => { panel.classList.add('open'); input.focus({ preventScroll: true }); }); };
  const close = (clear) => { if (!openState) return; openState = false; panel.classList.remove('open'); fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-label', 'Abrir el asistente de la demo'); if (clear) welcome(); t = setTimeout(() => { panel.hidden = true; }, reduce() ? 0 : 200); fab.focus(); };
  fab.addEventListener('click', () => (openState ? close(false) : open()));
  $('#as-min', wrap).addEventListener('click', () => close(false));
  $('#as-x', wrap).addEventListener('click', () => close(true));
  $('#as-form', wrap).addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); input.focus(); });
  $('#as-quick', wrap).addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { ask(b.dataset.q); input.focus(); } });
  log.addEventListener('click', e => { if (e.target.closest('[data-as-link]')) close(false); });
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(false); return; }
    if (e.key !== 'Tab') return;
    const f = [...panel.querySelectorAll('button:not([disabled]), input, a[href], [tabindex="0"]')].filter(x => x.offsetParent !== null); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  el = { show() { wrap.hidden = false; }, hide() { if (openState) { openState = false; panel.classList.remove('open'); panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); } wrap.hidden = true; }, get isOpen() { return openState; } };
  return el;
}
