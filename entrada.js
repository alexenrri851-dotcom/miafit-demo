/* MIA FIT · entrada de la portada al abrir la web: el logo se dibuja con su trazo y luego se rellena,
   y las palabras del lema caen una a una a golpes, con sacudida y destello rojo. Sin movimiento: todo quieto y visible. */
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('motion-off');
const root = document.documentElement;

// parte el lema en palabras (.w) sin tocar el texto que lee el lector de pantalla
export function prepEntrada() {
  const h = document.getElementById('h-hero'); if (!h) return;
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  h.querySelectorAll('.l1, .l2').forEach(l => {
    l.setAttribute('aria-hidden', 'true');
    let last = null;   // el punto pegado a la palabra anterior cae con ella
    [...l.childNodes].forEach(n => {
      if (n.nodeType === 1) { n.classList.add('w'); last = n; return; }
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) { f.append(p); last = null; }
        else if (/^[.,]+$/.test(p) && last) last.append(p);
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.append(s); last = s; }
      });
      n.replaceWith(f);
    });
  });
  if (!still()) root.classList.add('ent-pre');
  // el logo sube y gira un poco al bajar por la portada
  const lg = document.querySelector('.ent-logo');
  if (lg) addEventListener('scroll', () => { if (!still()) lg.style.setProperty('--p', Math.min(1, scrollY / innerHeight).toFixed(3)); }, { passive: true });
}

export function playEntrada() {
  root.classList.remove('ent-pre');
  if (still()) return;
  const ws = [...document.querySelectorAll('#h-hero .w')], top = document.querySelector('.esc-top'), fl = document.querySelector('.ent-flash');
  root.classList.add('ent-go', 'ent-zoom'); setTimeout(() => root.classList.remove('ent-zoom'), 2700);
  ws.forEach((w, i) => {
    const t = 300 + i * 260; w.style.animationDelay = t + 'ms';
    setTimeout(() => {   // el golpe: la portada se sacude hacia un lado y sale un destello rojo
      top.style.setProperty('--sx', i % 2 ? '8px' : '-8px');
      [top, fl].forEach(e => { if (!e) return; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); });
    }, t + 400);
  });
}
