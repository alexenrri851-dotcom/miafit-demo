/* MIA FIT · escena del saco de la portada. Un tramo «pegajoso» (sticky) cuyo scroll avanza o retrocede los fotogramas
   en un <canvas>. ESCENA.mode '3d' (por defecto): saco y guante en three.js (escena3d.js); si falla WebGL o el CDN, la foto del ring
   con zoom lento y giro suave. ESCENA.mode 'frames' con ready: true usa los fotogramas del vídeo (un solo juego vertical: en móvil llena la pantalla y en ordenador va entero al centro). */
import { ESCENA } from './config.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const IMPACT = ESCENA.mode === 'frames' && ESCENA.impact ? ESCENA.impact : .30;   // dónde cae el golpe (en el vídeo, el fotograma del gancho)
const pad = i => String(i).padStart(3, '0');
const load = src => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => rej(new Error(src)); i.src = src; });

export function startEscena({ section, onProgress = () => {}, isStill = () => false }) {
  const stick = section.querySelector('.esc-stick'), canvas = section.querySelector('#esc-canvas'), ctx = canvas.getContext('2d'), glCanvas = section.querySelector('#esc-gl');
  const mobile = matchMedia('(max-width: 899.98px), (pointer: coarse)').matches, dir = mobile ? 'mobile' : 'desktop';
  let gl = null, frames = [], placeholder = null, mode = 'wait', last = -1, p = 0, dp = 0, stage = 0, drawn = false, hitTimer = 0, glide = 0;
  const N = () => frames.length;

  async function usePlaceholder() {
    if (gl) { gl.dispose(); gl = null; } glCanvas.hidden = true; canvas.hidden = false;
    try { placeholder = await load(ESCENA.placeholder); mode = 'placeholder'; } catch { mode = 'none'; }
    sizeCanvas(); last = -1; update(true);
  }
  const ready = (async () => {
    if (ESCENA.mode === 'frames' && ESCENA.ready && ESCENA.frames > 0) {
      let n = 0; const urls = Array.from({ length: ESCENA.frames }, (_, i) => `img/escena/f${pad(i + 1)}.webp`);
      try { frames = await Promise.all(urls.map(u => load(u).then(i => { onProgress(++n, urls.length); return i; }))); mode = 'frames'; }
      catch { frames = []; }                                   // si falta un fotograma, se prueba el 3D y después la foto
    }
    if (mode !== 'frames') {
      try {                                                    // 3D: se crea y se compila aquí, dentro de la pantalla de entrada
        const t3 = performance.now(); const { createEscena3D } = await import('./escena3d.js');
        glCanvas.hidden = false; canvas.hidden = true;
        window.__esc3dSteps = [Math.round(performance.now() - t3)]; gl = await createEscena3D({ canvas: glCanvas, mobile, onStep: (n, t) => { window.__esc3dSteps.push(Math.round(performance.now() - t3)); onProgress(n, t); }, onImpact: () => hit(), onLost: () => usePlaceholder() });
        mode = '3d'; window.__esc3dMs = Math.round(performance.now() - t3);
      } catch { gl = null; }
    }
    if (mode === 'wait') { await usePlaceholder(); return mode; }
    if (mode !== '3d') sizeCanvas();
    update(true); if (mode === '3d') drawn = true; return mode;
  })();

  function sizeCanvas() {
    const w = stick.clientWidth, h = stick.clientHeight, d = Math.min(devicePixelRatio || 1, mobile ? 2 : 1.5);
    const W = Math.round(w * d), H = Math.round(h * d); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; last = -1; }
  }
  // ordenador: el vídeo vertical ocupa más ancho (58 % de la pantalla) y se recorta un poco arriba y abajo
  function big(f, W, H) { const k = Math.max(H / f.height, W * .58 / f.width), w = f.width * k, h = f.height * k; ctx.drawImage(f, (W - w) / 2, (H - h) * .4, w, h); }
  function cover(img, W, H) { const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k; ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h); }
  function frameAt(f, W, H) {
    if (mobile) { cover(f, W, H); return; }
    big(f, W, H);
  }
  // fundido entre dos fotogramas vecinos: el vídeo se mueve sin saltos aunque el scroll vaya a tirones
  function paintBlend(fi) {
    const W = canvas.width, H = canvas.height, i = Math.min(N() - 1, Math.floor(fi)), a = fi - i;
    ctx.globalAlpha = 1; ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, 0, W, H);
    if (!mobile) { cover(frames[i], W, H); ctx.fillStyle = 'rgba(11,11,11,.78)'; ctx.fillRect(0, 0, W, H); }
    frameAt(frames[i], W, H);
    if (a > .02 && i + 1 < N()) { ctx.globalAlpha = a; frameAt(frames[i + 1], W, H); ctx.globalAlpha = 1; }
  }
  function paint(idx) {
    const W = canvas.width, H = canvas.height; ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, 0, W, H);
    if (mode === 'frames') {
      const f = frames[idx]; if (mobile) { cover(f, W, H); return; }
      // ordenador: el vídeo es vertical; se ve entero y detrás va el mismo fotograma ampliado y oscurecido (sin filtros: barato)
      cover(f, W, H); ctx.fillStyle = 'rgba(11,11,11,.78)'; ctx.fillRect(0, 0, W, H);
      big(f, W, H); return;
    }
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
    if (mode === '3d') gl.setVisible(r.bottom > 0 && r.top < vh);
    if (!force && (r.bottom < -40 || r.top > vh + 40)) return;
    const span = Math.max(1, r.height - stick.clientHeight), np = still ? .5 : clamp(-r.top / span);
    const prev = p; p = np;
    const st = still ? 3 : np < IMPACT ? 1 : np < .62 ? 2 : 3;
    if (st !== stage) { stage = st; section.classList.remove('st-1', 'st-2', 'st-3'); section.classList.add('st-' + st); }
    if (!still && prev < IMPACT && np >= IMPACT && drawn) { if (mode === '3d') gl.strike(); else hit(); }
    if (mode === '3d') { gl.setStill(still); gl.setProgress(np); return; }
    if (mode === 'frames') { if (still) { dp = np; draw(true); } else { if (force) dp = np; draw(force); } return; }
    const idx = 0;
    if (mode === 'placeholder') {                                                  // zoom lento y giro suave: solo transform en el lienzo
      canvas.style.transform = still ? 'none' : `perspective(1100px) rotateY(${((np - .5) * 5).toFixed(2)}deg) rotateX(${(np * 2.2).toFixed(2)}deg) scale(${(1 + .18 * np).toFixed(3)})`;
    }
    if (force || idx !== last || !drawn) { sizeCanvas(); paint(idx); last = idx; drawn = true; }
  }
  // el fotograma que se ve persigue al scroll con un muelle suave; además el vídeo gana profundidad (escala y giro leves)
  function draw(force) {
    const still = isStill(), d = p - dp;
    if (!still && Math.abs(d) > .0004) { dp += d * .16; if (!glide) glide = requestAnimationFrame(() => { glide = 0; draw(false); }); } else dp = p;
    canvas.style.transform = still ? 'none' : `perspective(1200px) rotateY(${((dp - .5) * -3.2).toFixed(2)}deg) rotateX(${((dp - .3) * 1.6).toFixed(2)}deg) scale(${(1.12 - .07 * dp).toFixed(3)})`;
    const fi = dp * (N() - 1); if (!force && Math.abs(fi - last) < .01 && drawn) return;
    sizeCanvas(); paintBlend(fi); last = fi; drawn = true;
  }
  function hit() {
    section.classList.remove('hit'); void section.offsetWidth; section.classList.add('hit');
    clearTimeout(hitTimer); hitTimer = setTimeout(() => section.classList.remove('hit'), 900);
  }

  addEventListener('scroll', need, { passive: true });
  addEventListener('resize', () => { if (mode === '3d') gl.resize(); else { sizeCanvas(); last = -1; } need(); });
  return { ready, refresh: () => { last = -1; update(true); }, get mode() { return mode; } };
}
