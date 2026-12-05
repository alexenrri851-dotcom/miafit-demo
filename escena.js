/* MIA FIT · escena del saco de la portada. Un tramo «pegajoso» (sticky) cuyo scroll avanza o retrocede los fotogramas
   en un <canvas>. Mientras ESCENA.ready sea false se usa una imagen provisional con zoom lento y giro suave ligados al scroll.
   Solo se descarga el juego del tamaño del dispositivo (móvil u ordenador), nunca los dos. */
import { ESCENA } from './config.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const IMPACT = .30;                                   // el golpe cae al 30 % del recorrido
const pad = i => String(i).padStart(3, '0');
const load = src => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => rej(new Error(src)); i.src = src; });

export function startEscena({ section, onProgress = () => {}, isStill = () => false }) {
  const stick = section.querySelector('.esc-stick'), canvas = section.querySelector('#esc-canvas'), ctx = canvas.getContext('2d'), tag = section.querySelector('.esc-tag');
  const mobile = matchMedia('(max-width: 899.98px), (pointer: coarse)').matches, dir = mobile ? 'mobile' : 'desktop';
  let frames = [], placeholder = null, mode = 'wait', last = -1, p = 0, stage = 0, drawn = false, hitTimer = 0;
  const N = () => frames.length;

  const ready = (async () => {
    if (ESCENA.ready && ESCENA.frames > 0) {
      let n = 0; const urls = Array.from({ length: ESCENA.frames }, (_, i) => `img/escena/${dir}/f${pad(i + 1)}.webp`);
      try { frames = await Promise.all(urls.map(u => load(u).then(i => { onProgress(++n, urls.length); return i; }))); mode = 'frames'; }
      catch { frames = []; }                                   // si falta un fotograma, la escena provisional lo cubre
    }
    if (mode !== 'frames') { try { placeholder = await load(ESCENA.placeholder); mode = 'placeholder'; } catch { mode = 'none'; } }
    if (tag) tag.hidden = mode === 'frames';
    sizeCanvas(); update(true); return mode;
  })();

  function sizeCanvas() {
    const w = stick.clientWidth, h = stick.clientHeight, d = Math.min(devicePixelRatio || 1, mobile ? 2 : 1.5);
    const W = Math.round(w * d), H = Math.round(h * d); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; last = -1; }
  }
  function cover(img, W, H) { const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k; ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); }
  function paint(idx) {
    const W = canvas.width, H = canvas.height; ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, 0, W, H);
    if (mode === 'frames') { cover(frames[idx], W, H); return; }
    if (mode !== 'placeholder') return;
    if (mobile) { cover(placeholder, W, H); return; }
    // ordenador: la foto es vertical; se centra entera y se pone detrás una copia desenfocada y oscura
    if ('filter' in ctx) { ctx.filter = 'blur(28px) brightness(.45)'; cover(placeholder, W, H); ctx.filter = 'none'; }
    const k = H * .94 / placeholder.height, w = placeholder.width * k, h = placeholder.height * k; ctx.drawImage(placeholder, (W - w) / 2, (H - h) / 2, w, h);
  }

  let raf = 0; const need = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(false); }); };
  function update(force) {
    if (mode === 'wait') return;
    const r = section.getBoundingClientRect(), vh = innerHeight, still = isStill();
    const on = r.bottom > vh * .9 && r.top < vh;                                   // la escena se ve: el disco 3D se esconde
    document.body.classList.toggle('in-escena', on && !still);
    if (!force && (r.bottom < -40 || r.top > vh + 40)) return;
    const span = Math.max(1, r.height - stick.clientHeight), np = still ? .5 : clamp(-r.top / span);
    const prev = p; p = np;
    const st = still ? 3 : np < IMPACT ? 1 : np < .62 ? 2 : 3;
    if (st !== stage) { stage = st; section.classList.remove('st-1', 'st-2', 'st-3'); section.classList.add('st-' + st); }
    if (!still && prev < IMPACT && np >= IMPACT && drawn) hit();
    const idx = mode === 'frames' ? Math.round(np * (N() - 1)) : 0;
    if (mode === 'placeholder') {                                                  // zoom lento y giro suave: solo transform en el lienzo
      canvas.style.transform = still ? 'none' : `perspective(1100px) rotateY(${((np - .5) * 5).toFixed(2)}deg) rotateX(${(np * 2.2).toFixed(2)}deg) scale(${(1 + .18 * np).toFixed(3)})`;
    }
    if (force || idx !== last || !drawn) { sizeCanvas(); paint(idx); last = idx; drawn = true; }
  }
  function hit() {
    section.classList.remove('hit'); void section.offsetWidth; section.classList.add('hit');
    clearTimeout(hitTimer); hitTimer = setTimeout(() => section.classList.remove('hit'), 900);
  }

  addEventListener('scroll', need, { passive: true });
  addEventListener('resize', () => { sizeCanvas(); last = -1; need(); });
  return { ready, refresh: () => { last = -1; update(true); }, get mode() { return mode; } };
}
