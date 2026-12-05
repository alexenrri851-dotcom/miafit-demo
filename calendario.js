/* MIA FIT · «Mi calendario» del portal (DEMO): vista tipo calendario del iPhone con las reservas del socio.
   Las reservas de la demo son semanales (día de la semana + franja de la parrilla), así que salen en todas las semanas.
   Móvil: tira de la semana + línea del día (se cambia de día deslizando). Ordenador: la semana entera en columnas. */
import * as C from './config.js';

const H0 = 7, H1 = 22, ROW = 56;                                   // horario de apertura y alto de cada hora (px)
const LET = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const fMes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
const fDia = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const mins = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const span = t => { const [a, b] = t.split('-'); return [mins(a), mins(b)]; };
const sameDay = (a, b) => a.toDateString() === b.toDateString();
const monday = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const EJEMPLO = ['L|20:00-21:00|Boxeo', 'X|19:00-20:00|Funcional', 'J|17:00-18:00|MMA'];   // de la parrilla real

export function viewCalendario({ shell, get, set, esc, toast, still }) {
  const desk = matchMedia('(min-width: 900px)').matches;
  const st = viewCalendario.st = viewCalendario.st || { sel: new Date(), view: desk ? 'semana' : 'dia' };
  if (st.view === 'mes' || st.view === 'año') return vistaLarga({ shell, get, set, esc, toast, still, st, desk });
  const wk = st.view === 'semana';
  const res = Object.keys(get('reservas', {})).map(k => { const [d, t, c] = k.split('|'); const [a, b] = span(t); return { k, d, t, c, a, b, f: C.familyOf(c) }; });
  const evOf = day => res.filter(e => e.d === LET[day.getDay()]).sort((x, y) => x.a - y.a);
  const mon = monday(st.sel), week = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), today = new Date();
  const cols = wk ? week : [st.sel];
  const nWeek = week.reduce((n, d) => n + evOf(d).length, 0);

  const strip = week.map(d => {
    const on = sameDay(d, st.sel), hoy = sameDay(d, today), has = evOf(d).length;
    return `<button type="button" class="cal-d${on ? ' on' : ''}${hoy ? ' hoy' : ''}" data-day="${d.toISOString()}" aria-pressed="${on}" aria-label="${esc(fDia.format(d))}${hoy ? ', hoy' : ''}${has ? `, ${has} ${has > 1 ? 'clases' : 'clase'}` : ''}">
      <span class="l">${LET[d.getDay()]}</span><span class="n">${d.getDate()}</span><i class="dot${has ? '' : ' no'}" aria-hidden="true"></i></button>`;
  }).join('');

  const hours = Array.from({ length: H1 - H0 + 1 }, (_, i) => `<div class="cal-h" style="top:${i * ROW}px"><span>${H0 + i}:00</span></div>`).join('');
  const now = today.getHours() * 60 + today.getMinutes(), nowTop = (now - H0 * 60) / 60 * ROW;
  const col = d => {
    const ev = evOf(d).map(e => `<button type="button" class="cal-ev" data-f="${e.f.id}" data-k="${esc(e.k)}" data-date="${d.toISOString()}" style="top:${(e.a - H0 * 60) / 60 * ROW}px;height:${Math.max(26, (e.b - e.a) / 60 * ROW - 3)}px">
      <strong>${esc(e.c)}</strong><span>${esc(e.t.replace('-', ' – '))}</span></button>`).join('');
    const line = sameDay(d, today) && now >= H0 * 60 && now <= H1 * 60 ? `<div class="cal-now" style="top:${nowTop}px" aria-hidden="true"><i></i></div>` : '';
    return `<div class="cal-col" data-col="${d.toISOString()}">${wk ? `<p class="cal-ch${sameDay(d, today) ? ' hoy' : ''}"><span>${LET[d.getDay()]}</span> ${d.getDate()}</p>` : ''}<div class="cal-body" style="height:${(H1 - H0) * ROW}px">${ev}${line}</div></div>`;
  };

  shell('calendario', `<div class="cal">
    ${seg(st.view)}
    <div class="cal-top">
      <h2 class="cal-mes">${esc(cap(fMes.format(wk ? addDays(mon, 3) : st.sel)))}</h2>
      ${nav(wk ? ['Semana anterior', 'Semana siguiente'] : ['Día anterior', 'Día siguiente'], wk ? 7 : 1)}
    </div>
    ${wk ? '' : `<div class="cal-strip" role="group" aria-label="Días de la semana">${strip}</div>`}
    <p class="cal-sum">${wk ? '' : `<strong>${esc(cap(fDia.format(st.sel)))}</strong> · `}${nWeek ? `${nWeek} ${nWeek > 1 ? 'clases' : 'clase'} esta semana` : 'Ninguna clase reservada esta semana'}</p>
    ${!wk && !evOf(st.sel).length ? `<p class="cal-empty">${st.sel.getDay() === 0 ? 'Domingo: no hay clases en la parrilla.' : 'Nada reservado este día.'} <a href="#portal/horarios">Reservar una clase</a></p>` : ''}
    <div class="cal-grid${wk ? ' week' : ''}" tabindex="0" aria-label="${wk ? 'Agenda de la semana' : 'Agenda del día'} con tus reservas">
      <div class="cal-hours" style="height:${(H1 - H0) * ROW}px">${hours}</div>
      <div class="cal-cols">${cols.map(col).join('')}</div>
    </div>
    ${res.length ? '' : `<div class="cal-demo"><p>Todavía no tienes reservas en esta demo.</p><button type="button" class="btn btn-line btn-sm" data-ejemplo>Ver con 3 reservas de ejemplo</button></div>`}
    <p class="muted cal-note">Reservas de demostración guardadas solo en este navegador; se repiten cada semana. Sacadas de la parrilla publicada en septiembre de 2026.</p>
  </div>
  <dialog class="cal-sheet" id="cal-sheet" aria-labelledby="cs-t"></dialog>`);

  const main = document.querySelector('.cal'), sheet = document.getElementById('cal-sheet');
  const go = d => { st.sel = d; st.dir = d > st.prev ? 1 : -1; viewCalendario({ shell, get, set, esc, toast, still }); };
  st.prev = st.sel;
  // al abrir, la línea del día baja hasta la primera clase (o la hora actual)
  const grid = main.querySelector('.cal-grid'), first = Math.min(...cols.flatMap(evOf).map(e => e.a), sameDay(st.sel, today) ? now : 99 * 60);
  grid.scrollTop = Math.max(0, (Math.min(first, 20 * 60) - H0 * 60) / 60 * ROW - ROW);
  if (!still() && st.dir) { grid.querySelector('.cal-cols').classList.add(st.dir > 0 ? 'in-r' : 'in-l'); st.dir = 0; }

  main.addEventListener('click', e => {
    if (vistaClick(e, st, () => viewCalendario({ shell, get, set, esc, toast, still }))) return;
    const d = e.target.closest('[data-day]'); if (d) { go(new Date(d.dataset.day)); return; }
    const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go === 'hoy' ? new Date() : addDays(st.sel, +g.dataset.go)); return; }
    if (e.target.closest('[data-ejemplo]')) { const r = get('reservas', {}); EJEMPLO.forEach(k => { r[k] = true; }); set('reservas', r); toast('Reservas de ejemplo añadidas (demo)'); go(st.sel); return; }
    const ev = e.target.closest('.cal-ev'); if (!ev) return;
    const it = res.find(x => x.k === ev.dataset.k), day = new Date(ev.dataset.date);
    sheet.innerHTML = `<div class="cs-in"><span class="cs-bar" data-f="${it.f.id}" aria-hidden="true"></span>
      <h3 id="cs-t">${esc(it.c)}</h3><p>${esc(fDia.format(day))}<br>${esc(it.t.replace('-', ' a '))}</p>
      <p class="muted">${esc(it.f.name)} · Reserva semanal de demo. No se ha avisado al gimnasio.</p>
      <div class="cs-act"><button type="button" class="btn btn-line btn-sm" data-cancel>Cancelar reserva</button><button type="button" class="btn btn-red btn-sm" data-close>Cerrar</button></div></div>`;
    sheet.showModal(); sheet.querySelector('[data-close]').focus();
    sheet.onclick = ev2 => {
      if (ev2.target === sheet || ev2.target.closest('[data-close]')) { sheet.close(); return; }
      if (ev2.target.closest('[data-cancel]')) { const r = get('reservas', {}); delete r[it.k]; set('reservas', r); sheet.close(); toast('Reserva cancelada (demo)'); go(st.sel); }
    };
  });
  // deslizar en el móvil cambia de día, como en el iPhone
  if (!wk) {
    let x0 = null, y0 = 0;
    grid.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
    grid.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(addDays(st.sel, dx < 0 ? 1 : -1)); });
  }
}

/* ---- Selector de vista (Día · Semana · Mes · Año), como en el calendario del iPhone ---- */
const VISTAS = [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes'], ['año', 'Año']];
const seg = v => `<div class="cal-seg" role="group" aria-label="Vista del calendario">${VISTAS.map(([id, n]) => `<button type="button" data-view="${id}" aria-pressed="${v === id}">${n}</button>`).join('')}</div>`;
const nav = ([a, b], n) => `<div class="cal-nav"><button type="button" class="cal-today" data-go="hoy">Hoy</button><button type="button" class="cal-arr" data-go="${-n}" aria-label="${a}">‹</button><button type="button" class="cal-arr" data-go="${n}" aria-label="${b}">›</button></div>`;
function vistaClick(e, st, again) {
  const v = e.target.closest('[data-view]'); if (!v) return false;
  st.view = v.dataset.view; st.dir = 0; again(); return true;
}
const addMonths = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth() + n, 1, 12); return x; };
const fMesC = new Intl.DateTimeFormat('es-ES', { month: 'long' });

// Mes y año: las reservas son semanales, así que salen en cada día de la semana que toca
function vistaLarga({ shell, get, set, esc, toast, still, st, desk }) {
  const res = Object.keys(get('reservas', {})).map(k => { const [d, t, c] = k.split('|'); return { k, d, t, c, a: span(t)[0], f: C.familyOf(c) }; });
  const evOf = day => res.filter(e => e.d === LET[day.getDay()]).sort((x, y) => x.a - y.a);
  const today = new Date(), mes = st.view === 'mes';
  const celdas = (y, m) => {                                        // lunes a domingo, con huecos al principio
    const first = new Date(y, m, 1, 12), pad = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    return [...Array(pad).fill(null), ...Array.from({ length: n }, (_, i) => new Date(y, m, i + 1, 12))];
  };
  const head = `<div class="cm-h" aria-hidden="true">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(l => `<span>${l}</span>`).join('')}</div>`;
  let body;
  if (mes) {
    const y = st.sel.getFullYear(), m = st.sel.getMonth();
    body = `${head}<div class="cm-grid">${celdas(y, m).map(d => {
      if (!d) return '<span class="cm-x" aria-hidden="true"></span>';
      const ev = evOf(d), hoy = sameDay(d, today);
      return `<button type="button" class="cm-d${hoy ? ' hoy' : ''}${ev.length ? ' has' : ''}" data-dia="${d.toISOString()}" aria-label="${esc(fDia.format(d))}${hoy ? ', hoy' : ''}${ev.length ? `, ${ev.length} ${ev.length > 1 ? 'clases' : 'clase'}` : ''}">
        <span class="n">${d.getDate()}</span>${desk ? ev.slice(0, 2).map(e => `<span class="cm-ev" data-f="${e.f.id}">${esc(e.t.split('-')[0])} ${esc(e.c)}</span>`).join('') + (ev.length > 2 ? `<span class="cm-more">+${ev.length - 2}</span>` : '') : `<span class="cm-dots" aria-hidden="true">${ev.slice(0, 3).map(e => `<i data-f="${e.f.id}"></i>`).join('')}</span>`}</button>`;
    }).join('')}</div>`;
  } else {
    const y = st.sel.getFullYear();
    body = `<div class="cy-grid">${Array.from({ length: 12 }, (_, m) => `<button type="button" class="cy-m${y === today.getFullYear() && m === today.getMonth() ? ' hoy' : ''}" data-mes="${m}" aria-label="${esc(cap(fMesC.format(new Date(y, m, 1))))} de ${y}">
      <span class="cy-t">${esc(cap(fMesC.format(new Date(y, m, 1))))}</span>
      <span class="cy-d" aria-hidden="true">${celdas(y, m).map(d => d ? `<i class="${sameDay(d, today) ? 'hoy' : evOf(d).length ? 'has' : ''}">${d.getDate()}</i>` : '<i></i>').join('')}</span></button>`).join('')}</div>`;
  }
  const n = mes ? 1 : 12;
  shell('calendario', `<div class="cal">
    ${seg(st.view)}
    <div class="cal-top"><h2 class="cal-mes">${esc(mes ? cap(fMes.format(st.sel)) : String(st.sel.getFullYear()))}</h2>${nav(mes ? ['Mes anterior', 'Mes siguiente'] : ['Año anterior', 'Año siguiente'], n)}</div>
    <div class="${mes ? 'cm' : 'cy'}${!still() && st.dir ? (st.dir > 0 ? ' in-r' : ' in-l') : ''}">${body}</div>
    ${res.length ? `<p class="cal-sum">${mes ? 'Pulsa un día para ver sus clases.' : 'Los días en rojo tienen clases reservadas. Pulsa un mes para verlo.'}</p>` : '<p class="cal-sum">Todavía no tienes reservas en esta demo. <a href="#portal/horarios">Reservar una clase</a></p>'}
    <p class="muted cal-note">Reservas de demostración guardadas solo en este navegador; se repiten cada semana.</p>
  </div>`);
  st.dir = 0;
  const again = () => viewCalendario({ shell, get, set, esc, toast, still });
  document.querySelector('.cal').addEventListener('click', e => {
    if (vistaClick(e, st, again)) return;
    const g = e.target.closest('[data-go]');
    if (g) { const nd = g.dataset.go === 'hoy' ? new Date() : addMonths(st.sel, +g.dataset.go); st.dir = nd > st.sel ? 1 : -1; st.sel = nd; again(); return; }
    const d = e.target.closest('[data-dia]'); if (d) { st.sel = new Date(d.dataset.dia); st.view = 'dia'; again(); return; }
    const m = e.target.closest('[data-mes]'); if (m) { st.sel = new Date(st.sel.getFullYear(), +m.dataset.mes, 1, 12); st.view = 'mes'; again(); }
  });
}
