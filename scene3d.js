/* MIA FIT · disco de pesas de hierro fundido en 3D, ligado al scroll. three 0.170.0 por import map (import dinámico:
   si el CDN falla, la web sigue y entra el respaldo CSS). Un solo disco hecho de 4 piezas del mismo disco
   (buje, relieve, cara con asas, labio) que se reparten en profundidad; el resto de estados reutiliza la geometría.
   0 portada · 1 entrenamientos (cortes del disco en profundidad) · 2 equipamiento (árbol de discos) ·
   3 horarios (esfera de reloj, 12 marcas) · 4 comunidad (dos discos que se cruzan) · 5 contacto (sello). */

const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
const ID = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }, OFF = { ...ID, y: -6, rx: -Math.PI / 2 }, D = o => ({ ...ID, ...o });
const FLAT = [0, 0, 0, 0], H = -Math.PI / 2;

function pose(k, mobile) {
  const P = {
    0: { g: { x: .5, y: 0, s: 1, rx: -.4, ry: 0, rz: .12 }, d: [ID, OFF, OFF, OFF], pz: FLAT, tick: 0, sh: { y: -1.6, sx: 1.15, o: .75 } },
    1: { g: { x: .52, y: 0, s: .95, rx: -.3, ry: .6, rz: 0 }, d: [ID, OFF, OFF, OFF], pz: [.95, .32, -.32, -.95], tick: 0, sh: { y: -1.6, sx: 1.15, o: .5 } },
    2: { g: { x: .52, y: -.1, s: .72, rx: .5, ry: .4, rz: 0 }, d: [D({ y: 1.0, rx: H }), D({ y: .36, rx: H }), D({ y: -.28, rx: H }), D({ y: -.92, rx: H })], pz: FLAT, tick: 0, sh: { y: -1.9, sx: 1.2, o: .55 } },
    3: { g: { x: .52, y: 0, s: 1, rx: -.85, ry: 0, rz: 0 }, d: [ID, OFF, OFF, OFF], pz: FLAT, tick: 1, sh: { y: -1.7, sx: 1.15, o: .3 } },
    4: { g: { x: .52, y: 0, s: .85, rx: .15, ry: .35, rz: 0 }, d: [ID, D({ ry: Math.PI / 2 }), OFF, OFF], pz: FLAT, tick: 0, sh: { y: -1.65, sx: 1.1, o: .5 } },
    5: { g: { x: .8, y: -.55, s: .5, rx: 0, ry: 0, rz: 0 }, d: [ID, OFF, OFF, OFF], pz: FLAT, tick: 0, sh: { y: -1.5, sx: 1.1, o: .6 } },
  }[k];
  if (mobile) { const g = P.g; return { ...P, g: { ...g, x: .3, y: -.56, s: g.s * (k === 5 ? .36 : .5) } }; }   // móvil: detrás y abajo
  return { ...P, g: { ...P.g, s: P.g.s * 1.38 } };   // ordenador: el disco más grande
}
const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)])) : lerp(a, b, t);
function blend(s, mobile) {
  const i = Math.min(4, Math.max(0, Math.floor(s))), t = smooth(Math.min(1, Math.max(0, s - i))), A = pose(i, mobile), B = pose(i + 1, mobile);
  return { ...mix({ g: A.g, d: A.d, pz: A.pz, tick: A.tick, sh: A.sh }, { g: B.g, d: B.d, pz: B.pz, tick: B.tick, sh: B.sh }, t), w0: Math.max(0, 1 - s) };
}
function readProgress(secs) {
  const vc = innerHeight * .5, c = secs.map(e => { const r = e.el.getBoundingClientRect(); return r.top + r.height / 2; });
  let i = -1; for (let n = 0; n < c.length; n++) if (c[n] <= vc) i = n;
  if (i < 0) return secs[0].idx; if (i === c.length - 1) return secs[i].idx;
  const t = Math.min(1, Math.max(0, ((vc - c[i]) / (c[i + 1] - c[i]) - .2) / .6));
  return lerp(secs[i].idx, secs[i + 1].idx, smooth(t));
}

export function startScene({ canvas, fallback, paused, onStep = () => {} }) {
  let resolveReady; const ready = new Promise(r => { resolveReady = r; });
  const secs = [...document.querySelectorAll('[data-scene]')].map(el => ({ el, idx: +el.dataset.scene }));
  const mobile = () => innerWidth < 900 || matchMedia('(pointer: coarse)').matches;
  const ctl = { s: 0, target: 0, paused: !!paused, active: true };
  let mode = 'wait', ptr = { x: 0, y: 0, cx: 0, cy: 0 };
  const readTarget = () => { ctl.target = readProgress(secs); };
  function cssFallback() {                              // respaldo: anillo CSS que sigue el mismo progreso
    if (mode === 'css') return; mode = 'css'; canvas.classList.remove('ready'); canvas.hidden = true; fallback.hidden = false;
    const paint = () => { const g = blend(ctl.target, mobile()).g; fallback.style.setProperty('--tx', g.x * 50 + 'vw'); fallback.style.setProperty('--ty', g.y * -50 + 'vh'); fallback.style.setProperty('--sc', g.s); fallback.style.setProperty('--rx', g.rx * -57 + 'deg'); fallback.style.setProperty('--ry', g.ry * 57 + 'deg'); };
    paint(); addEventListener('scroll', () => requestAnimationFrame(paint), { passive: true }); addEventListener('resize', paint);
    ['three', 'scene', 'compiled'].forEach(onStep); resolveReady('css');          // con el respaldo CSS la entrada abre sin esperar al 3D
  }
  addEventListener('scroll', () => { readTarget(); ctl.need && ctl.need(); }, { passive: true });
  addEventListener('resize', () => { readTarget(); ctl.resize && ctl.resize(); });
  readTarget();

  const canGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (!canGL) cssFallback(); else {
    const timer = setTimeout(() => { if (mode === 'wait') cssFallback(); }, 20000);          // tope de 20 s: se abre con el respaldo CSS
    import('three').then(async THREE => {
      const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
      if (mode === 'css') return;
      onStep('three');
      const mob = mobile();
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
      if (/[?&]debug\b/.test(location.search)) window.__miaGL = renderer;   // solo con ?debug: para comprobar que no hay compilaciones tras abrir
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 50); cam.position.set(0, 0, 7);
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .8;
      const brass = new THREE.DirectionalLight(0xffb866, 4.2); brass.position.set(-.5, 4, -3); scene.add(brass);   // latón: arriba y detrás
      const rim = new THREE.DirectionalLight(0xff2a2a, 3.2); rim.position.set(3, .5, -4); scene.add(rim);          // rim rojo detrás (z negativa)
      const fill = new THREE.DirectionalLight(0xfff0dc, .5); fill.position.set(-2.5, 1.5, 4); scene.add(fill);       // relleno muy suave
      const group = new THREE.Group(); group.rotation.order = 'YXZ'; scene.add(group);

      // --- texturas de canvas: granulado de fundición (rugosidad y relieve) y desgaste de bordes
      const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
      const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
      const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } t.anisotropy = 4; return t; };
      const gr = cv(256, 256), gx = gr.getContext('2d'); gx.fillStyle = '#9a9a9a'; gx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 9000; i++) { const v = 60 + rnd() * 170 | 0; gx.fillStyle = `rgb(${v},${v},${v})`; const z = 1 + rnd() * 3; gx.fillRect(rnd() * 256, rnd() * 256, z, z); }
      for (let i = 0; i < 40; i++) { gx.fillStyle = 'rgba(25,25,25,.55)'; gx.beginPath(); gx.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 2.5, 0, TAU); gx.fill(); }   // poros de fundición
      const grain = tex(gr, 3);
      const metal = (map) => new THREE.MeshPhysicalMaterial({ color: map ? 0xffffff : 0x1a1a1c, map: map || null, metalness: .68, roughness: 1, roughnessMap: grain, bumpMap: grain, bumpScale: 1.1, clearcoat: .22, clearcoatRoughness: .42, envMapIntensity: .95, side: THREE.DoubleSide });
      const wearMap = (n, edges) => {       // v recorre los puntos del perfil: se pintan líneas claras donde hay cantos
        const c = cv(64, 256), x = c.getContext('2d'); x.fillStyle = '#17171a'; x.fillRect(0, 0, 64, 256);
        for (let i = 0; i < 1400; i++) { const v = 14 + rnd() * 22 | 0; x.fillStyle = `rgb(${v},${v},${v + 2})`; x.fillRect(rnd() * 64, rnd() * 256, 2, 2); }
        for (const e of edges) { const y = (1 - e / (n - 1)) * 256, g = x.createLinearGradient(0, y - 7, 0, y + 7); g.addColorStop(0, 'rgba(170,170,176,0)'); g.addColorStop(.5, 'rgba(150,150,156,.5)'); g.addColorStop(1, 'rgba(170,170,176,0)'); x.fillStyle = g; x.fillRect(0, y - 7, 64, 14); }
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
      };

      // --- perfil por revolución: la mitad superior, de dentro a fuera; se espeja y se cierra
      const seg = mob ? 40 : 96, bev = mob ? 2 : 4;
      const lathe = (upper, edges) => {
        const lo = upper.map(([r, y]) => [r, -y]), pts = [...lo, ...upper.slice().reverse(), lo[0]].map(([r, y]) => new THREE.Vector2(r, y));
        const g = new THREE.LatheGeometry(pts, seg); g.rotateX(Math.PI / 2);           // el eje del disco pasa a ser Z
        const n = pts.length;
        return { g, map: wearMap(n, [...edges.map(e => e), ...edges.map(e => n - 1 - e - 1)].filter(x => x >= 0)) };
      };
      const hub = lathe([[.14, .10], [.18, .15], [.40, .15], [.46, .09], [.46, 0]], [1, 2, 3]);                              // buje con chaflán y agujero de barra (~50 mm a escala)
      const relief = lathe([[.70, 0], [.72, .07], [.76, .11], [.84, .11], [.88, .07], [.90, 0]], [2, 3]);                    // anillo intermedio en relieve
      const lip = lathe([[1.06, 0], [1.08, .09], [1.11, .15], [1.22, .15], [1.28, .10], [1.28, 0]], [2, 3, 4]);              // labio exterior grueso y alto
      // cara rehundida con 3 asas recortadas (agujeros), biselada
      const plate = new THREE.Shape(); plate.absarc(0, 0, 1.14, 0, TAU, false);
      const bore = new THREE.Path(); bore.absarc(0, 0, .30, 0, TAU, true); plate.holes.push(bore);
      for (let k = 0; k < 3; k++) {
        const a = k * TAU / 3 + Math.PI / 2, w = .23, h = .055, r = .055, c = .98, p = new THREE.Path();
        p.moveTo(-w + r, -h); p.lineTo(w - r, -h); p.quadraticCurveTo(w, -h, w, -h + r); p.lineTo(w, h - r); p.quadraticCurveTo(w, h, w - r, h); p.lineTo(-w + r, h); p.quadraticCurveTo(-w, h, -w, h - r); p.lineTo(-w, -h + r); p.quadraticCurveTo(-w, -h, -w + r, -h);
        const pts = p.getPoints(mob ? 4 : 8).map(v => { const x = v.x, y = v.y + c; return new THREE.Vector2(x * Math.cos(a - Math.PI / 2) - y * Math.sin(a - Math.PI / 2), x * Math.sin(a - Math.PI / 2) + y * Math.cos(a - Math.PI / 2)); });
        plate.holes.push(new THREE.Path(pts.reverse()));
      }
      const plateGeo = new THREE.ExtrudeGeometry(plate, { depth: .08, bevelEnabled: true, bevelThickness: .025, bevelSize: .018, bevelSegments: bev, curveSegments: mob ? 40 : 96 }); plateGeo.center();
      const plateMat = metal(null);
      const parts = [[hub.g, metal(hub.map)], [relief.g, metal(relief.map)], [plateGeo, plateMat], [lip.g, metal(lip.map)]];

      const discs = [0, 1, 2, 3].map(() => { const d = new THREE.Group(); group.add(d); d.parts = parts.map(([g, m]) => { const me = new THREE.Mesh(g, m); d.add(me); return me; }); return d; });
      const tickMat = new THREE.MeshStandardMaterial({ color: 0xf3efe8, roughness: .6, metalness: .1, transparent: true, opacity: 0 });
      const ticks = new THREE.Group(); group.add(ticks);
      for (let n = 0; n < 12; n++) { const a = n / 12 * TAU, m = new THREE.Mesh(new THREE.BoxGeometry(n % 3 ? .04 : .07, .17, .04), tickMat); m.position.set(Math.sin(a) * 1.5, Math.cos(a) * 1.5, 0); m.rotation.z = -a; ticks.add(m); }
      // sombra de contacto: plano con degradado radial dibujado en canvas, sin shadow maps
      const sc = cv(128, 128), sx = sc.getContext('2d'), rg = sx.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(0,0,0,.9)'); rg.addColorStop(.55, 'rgba(0,0,0,.35)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = rg; sx.fillRect(0, 0, 128, 128);
      const shMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, opacity: .7 });
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), shMat); shadow.position.z = -1; scene.add(shadow);

      function resize() {
        const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile() ? 1.25 : 1.5)); renderer.setSize(w, h, false);
        canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; cam.aspect = w / h; cam.updateProjectionMatrix(); ctl.need();
      }
      function place(p, halfW, halfH, drx, dry) {
        const g = p.g;
        group.position.set(g.x * halfW, g.y * halfH, 0); group.scale.setScalar(g.s);
        group.rotation.set(g.rx + drx, g.ry + dry, g.rz);
        discs.forEach((d, i) => { const q = p.d[i]; d.visible = q.y > -5.5; d.position.set(q.x, q.y, q.z); d.rotation.set(q.rx, q.ry, q.rz); d.scale.setScalar(q.s); });
        discs[0].parts.forEach((me, i) => { me.position.z = p.pz[i]; });
        const tk = p.tick * p.tick * p.tick; tickMat.opacity = tk; ticks.visible = tk > .01;
        shadow.position.set(g.x * halfW, g.y * halfH + p.sh.y * g.s, -1); shadow.scale.set(p.sh.sx * g.s * 1.05, .3 * g.s, 1); shMat.opacity = p.sh.o;
      }
      // calentamiento: compila todos los materiales con todas las mallas visibles y pinta cada estado una vez (fuera de la vista),
      // así el scroll no provoca compilaciones de shaders ni subidas de texturas a mitad de camino
      function warmUp() {
        const m = mobile(), halfH = 7 * Math.tan(16 * Math.PI / 180), halfW = halfH * cam.aspect;
        discs.forEach(d => { d.visible = true; }); ticks.visible = true; tickMat.opacity = 1;
        renderer.compile(scene, cam);
        for (const k of [1, 2, 3, 4, 5, 0]) { place(blend(k, m), halfW, halfH, 0, 0); renderer.render(scene, cam); }
      }
      let raf = 0, last = performance.now(), t = 0;
      function frame(now) {
        raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!(ctl.active && !document.hidden)) return;                                    // pestaña oculta o vista de portal: no se pinta
        if (document.body.classList.contains('in-escena')) return;                       // la escena del saco tapa el disco: no se pinta
        const still = ctl.paused;
        ctl.s = still ? ctl.target : lerp(ctl.s, ctl.target, 1 - Math.exp(-dt * 7)); if (Math.abs(ctl.s - ctl.target) < .0005) ctl.s = ctl.target;
        const m = mobile(), p = blend(ctl.s, m), halfH = 7 * Math.tan(16 * Math.PI / 180), halfW = halfH * cam.aspect, g = p.g;
        if (!still) t += dt;
        ptr.cx = lerp(ptr.cx, still || m ? 0 : ptr.x, 1 - Math.exp(-dt * 5)); ptr.cy = lerp(ptr.cy, still || m ? 0 : ptr.y, 1 - Math.exp(-dt * 5));
        const w0 = p.w0, sway = still ? 0 : Math.sin(t * .35) * .7 * w0;
        place(p, halfW, halfH, ptr.cy * .12 * w0, sway + ptr.cx * .25 * w0);
        renderer.render(scene, cam);
        if (ctl.s !== ctl.target || (!still && w0 > .02) || Math.abs(ptr.cx - (m ? 0 : ptr.x)) > .002 || Math.abs(ptr.cy - (m ? 0 : ptr.y)) > .002) ctl.need();   // solo seguimos si hay cambio o movimiento
      }
      ctl.need = () => { if (!raf && ctl.active && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
      ctl.resize = resize;
      addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !ctl.paused) { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; ctl.need(); } }, { passive: true });
      document.addEventListener('visibilitychange', () => ctl.need());
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cssFallback(); });
      clearTimeout(timer); resize(); onStep('scene');
      warmUp(); ctl.s = ctl.target; onStep('compiled');
      mode = '3d'; ctl.need(); canvas.classList.add('ready'); resolveReady('3d');
    }).catch(() => { clearTimeout(timer); cssFallback(); });
  }
  return {
    setPaused(v) { ctl.paused = !!v; if (v) ptr.x = ptr.y = 0; ctl.need && ctl.need(); },
    setActive(v) { ctl.active = !!v; if (v) { readTarget(); ctl.need && ctl.need(); } },
    ready,
    get mode() { return mode; },
  };
}
