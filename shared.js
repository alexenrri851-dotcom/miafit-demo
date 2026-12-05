/* MIA FIT · piezas compartidas por la web y el portal: escape de HTML, WhatsApp y precios. */
import * as C from './config.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* WhatsApp: el enlace solo existe si el número tiene 9 a 15 dígitos. Sin número, no hay enlace falso. */
export const waHref = (msg = C.WHATSAPP.message) => /^\d{9,15}$/.test(String(C.WHATSAPP.number)) ? `https://wa.me/${C.WHATSAPP.number}?text=${encodeURIComponent(msg)}` : null;
export const WA_PENDING = 'WhatsApp (pendiente de configurar)';
/* Botón de WhatsApp como texto HTML (portal y asistente). Desactivado = aria-disabled y sin href. */
export function waHtml(cls = 'btn btn-line', label = 'Consultar por WhatsApp') {
  const h = waHref();
  return h ? `<a class="${cls}" data-wa href="${esc(h)}" target="_blank" rel="noopener">${esc(label)}</a>`
    : `<a class="${cls} is-off" data-wa data-wa-off role="link" aria-disabled="true" tabindex="0">${WA_PENDING}</a>`;
}
/* Los botones que ya están en el HTML: se rellenan o se desactivan. data-wa-label es el texto cuando está activo. */
export function applyWa(el) {
  const h = waHref(el.dataset.waMsg || undefined), label = el.dataset.waLabel || 'Escribir por WhatsApp';
  el.removeAttribute('hidden');
  if (h) { el.href = h; el.target = '_blank'; el.rel = 'noopener'; el.textContent = label; el.removeAttribute('aria-disabled'); el.removeAttribute('data-wa-off'); el.removeAttribute('role'); el.classList.remove('is-off'); el.removeAttribute('aria-label'); }
  else { el.removeAttribute('href'); el.setAttribute('role', 'link'); el.setAttribute('aria-disabled', 'true'); el.setAttribute('data-wa-off', ''); el.tabIndex = 0; el.classList.add('is-off'); el.textContent = el.dataset.waShort || WA_PENDING; if (el.dataset.waShort) el.setAttribute('aria-label', WA_PENDING); }
}

/* Tarifas (se leen de config.js; las usan la web y el portal) */
export function pricesHtml() {
  const T = C.TARIFAS, row = (a, b, f) => `<div class="pr"><span>${esc(a)}</span><b>${esc(b)}${f ? `<sup>${esc(f)}</sup>` : ''}</b></div>`;
  const grp = (name, rows, foot) => `<div class="pg"><h3>${esc(name)}${foot ? `<sup> ${esc(foot)}</sup>` : ''}</h3>${rows.map(r => row(r[0], r[1])).join('')}</div>`;
  return `<div class="price-col">${T.gym.map(g => grp(g.name, g.rows, g.foot)).join('')}</div>
    <div class="price-col"><div class="pg"><h3>Boxeo y MMA</h3>${T.disciplinas.map(d => row(d.name, d.price, d.foot)).join('')}</div>${grp(T.kids.name, T.kids.rows)}${grp('Servicios premium', T.premium)}</div>
    <div class="pnotes">${T.notes.map(n => `<p>${esc(n)}</p>`).join('')}</div>`;
}

/* Sesión de demo (solo una marca en sessionStorage) */
export const hasSession = () => { try { const s = JSON.parse(sessionStorage.getItem('miafit.demo.session')); return !!(s && s.demo === true); } catch { return false; } };
