/* MIA FIT · escena 3D de la portada: saco de boxeo colgante y guante rojo con three.js (0.170.0 por import map, import dinámico:
   si el CDN o WebGL fallan, escena.js usa la foto del ring). Todo se crea y se compila en la pantalla de entrada.
   El scroll (progreso 0 a 1) mueve la cámara y el guante; el golpe (0,30) es un impulso a un péndulo amortiguado con paso fijo.
   Se pinta solo con la escena a la vista y con movimiento (scroll, física sin amortiguar, golpe); sin movimiento el bucle se para.
   Unidades: metros. Saco de 120 x 35 cm con su centro en el origen; el azimut 0 mira al eje +Z. */

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const sm = t => t * t * (3 - 2 * t), damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- texturas de canvas (1024 px como mucho; 512 en móvil) ---------- */
function noiseOct(ctx, w, h, cells, alpha) {                         // ruido suave: un lienzo pequeño de azar escalado con suavizado
  const n = Math.max(8, Math.round(cells)), s = cnv(n, n), sx = s.getContext('2d'), id = sx.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = rnd() * 255; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  sx.putImageData(id, 0, 0); ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(s, 0, 0, w, h); ctx.restore();
}
function seamLines(x, w, h, k, o, paint) {                            // costuras: cresta con ranura central y dos hileras de puntadas
  const wg = 10 * k, dash = [9 * k, 8 * k];
  const ridge = (px, vertical) => {
    const g = vertical ? x.createLinearGradient(px - wg, 0, px + wg, 0) : x.createLinearGradient(0, px - wg, 0, px + wg);
    paint.ridge(g); x.fillStyle = g; vertical ? x.fillRect(px - wg, 0, wg * 2, h) : x.fillRect(0, px - wg, w, wg * 2);
    x.setLineDash(dash); x.lineWidth = 3.2 * k; x.strokeStyle = paint.thread;
    for (const d of [-17 * k, 17 * k]) { x.beginPath(); if (vertical) { x.moveTo(px + d, 0); x.lineTo(px + d, h); } else { x.moveTo(0, px + d); x.lineTo(w, px + d); } x.stroke(); }
    x.setLineDash([]);
  };
  for (const u of o.seamsU || []) { const px = u * w; ridge(px, true); if (px < 30 * k) ridge(px + w, true); if (px > w - 30 * k) ridge(px - w, true); }   // la costura en u=0 tapa el corte de la textura
  for (const v of o.seamsV || []) ridge(v * h, false);
}
function heightCanvas(w, h, o) {
  const c = cnv(w, h), x = c.getContext('2d', { willReadFrequently: true }), k = w / 1024;   // se lee entero para sacar el mapa normal: lienzo en CPU
  x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
  noiseOct(x, w, h, w / 3.2, .30); noiseOct(x, w, h, w / 1.6, .16); noiseOct(x, w, h, w / 30, .22);     // grano de piel, poro fino y ondulación
  x.lineCap = 'round';
  for (let i = 0; i < (o.wrinkles ?? 16); i++) {                                                          // arrugas suaves: ranura oscura con borde claro
    const x0 = rnd() * w, y0 = rnd() * h, len = (120 + rnd() * 320) * k, amp = (6 + rnd() * 18) * k, bend = (rnd() - .5) * 30 * k;
    const path = dy => { x.beginPath(); x.moveTo(x0, y0 + dy); x.bezierCurveTo(x0 + len * .3, y0 + bend + dy, x0 + len * .6, y0 - bend + amp + dy, x0 + len, y0 + amp * .4 + dy); x.stroke(); };
    for (const [lw, a] of [[10 * k, .07], [5 * k, .12], [1.8 * k, .28]]) { x.strokeStyle = `rgba(0,0,0,${a})`; x.lineWidth = lw; path(0); }
    x.strokeStyle = 'rgba(255,255,255,.10)'; x.lineWidth = 2.5 * k; path(4 * k);
  }
  seamLines(x, w, h, k, o, { thread: 'rgba(255,255,255,.85)', ridge: g => { g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.3, 'rgba(255,255,255,.5)'); g.addColorStop(.47, 'rgba(255,255,255,.35)'); g.addColorStop(.5, 'rgba(0,0,0,.95)'); g.addColorStop(.53, 'rgba(255,255,255,.35)'); g.addColorStop(.7, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); } });
  return c;
}
function toNormal(src, w, h, strength) {                              // mapa de alturas a mapa normal (verde hacia arriba, envuelve en horizontal)
  const sd = src.getContext('2d').getImageData(0, 0, w, h).data, out = cnv(w, h), ox = out.getContext('2d'), od = ox.createImageData(w, h), o = od.data, k = strength / 255;
  for (let y = 0; y < h; y++) {
    const r = y * w, ru = (y ? y - 1 : 0) * w, rd = (y < h - 1 ? y + 1 : h - 1) * w;
    for (let x = 0; x < w; x++) {
      const xl = (x ? x - 1 : w - 1), xr = (x < w - 1 ? x + 1 : 0);
      const nx = -(sd[(r + xr) * 4] - sd[(r + xl) * 4]) * k, ny = (sd[(rd + x) * 4] - sd[(ru + x) * 4]) * k, il = .5 / Math.sqrt(nx * nx + ny * ny + 1), i = (r + x) * 4;
      o[i] = (nx * il + .5) * 255; o[i + 1] = (ny * il + .5) * 255; o[i + 2] = (il + .5) * 255; o[i + 3] = 255;
    }
  }
  ox.putImageData(od, 0, 0); return out;
}
function roughCanvas(w, h, base) {                                    // rugosidad: roces más rugosos (claros) sobre una base media
  const c = cnv(w, h), x = c.getContext('2d'), k = w / 1024;
  x.fillStyle = base; x.fillRect(0, 0, w, h); noiseOct(x, w, h, w / 12, .22); noiseOct(x, w, h, w / 4, .10);
  for (let i = 0; i < 26; i++) { const px = rnd() * w, py = rnd() * h, r = (30 + rnd() * 90) * k, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(235,235,235,.30)'); g.addColorStop(1, 'rgba(235,235,235,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  return c;
}
function bagColor(w, h, o) {                                          // negro con desgaste gris, banda roja vertical y oscurecido en los extremos
  const c = cnv(w, h), x = c.getContext('2d'), k = w / 1024;
  x.fillStyle = '#0c0c0e'; x.fillRect(0, 0, w, h); noiseOct(x, w, h, w / 6, .02);
  for (let i = 0; i < 34; i++) { const px = rnd() * w, py = (.15 + rnd() * .7) * h, r = (40 + rnd() * 110) * k, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(130,130,136,.05)'); g.addColorStop(1, 'rgba(130,130,136,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  const bx = (o.band - o.bw / 2) * w, bw = o.bw * w, g = x.createLinearGradient(bx, 0, bx + bw, 0);
  g.addColorStop(0, '#7e0b12'); g.addColorStop(.18, '#b0111a'); g.addColorStop(.5, '#bd1620'); g.addColorStop(.82, '#b0111a'); g.addColorStop(1, '#7e0b12'); x.fillStyle = g; x.fillRect(bx, 0, bw, h);
  noiseOct(x, w, h, w / 8, .0); x.save(); x.beginPath(); x.rect(bx, 0, bw, h); x.clip(); noiseOct(x, w, h, w / 6, .16); x.restore();
  x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 10; i++) { const py = rnd() * h; x.fillRect(bx, py, bw, 2 * k + rnd() * 3 * k); }
  x.setLineDash([9 * k, 8 * k]); x.lineWidth = 3.2 * k; x.strokeStyle = 'rgba(214,205,190,.62)';       // hilo claro de las costuras
  const th = px => { for (const d of [-17 * k, 17 * k]) { x.beginPath(); x.moveTo(px + d, 0); x.lineTo(px + d, h); x.stroke(); } };
  for (const u of o.seamsU) { const px = u * w; th(px); if (px < 30 * k) th(px + w); if (px > w - 30 * k) th(px - w); }
  x.setLineDash([]);
  for (const [y0, y1] of [[0, 0], [1, 1]]) { const gg = x.createLinearGradient(0, y0 * h, 0, (y0 ? .93 : .07) * h); gg.addColorStop(0, 'rgba(0,0,0,.65)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(0, y0 ? .93 * h : 0, w, .07 * h); }
  return c;
}
function floorCanvas(s) {                                             // tatami oscuro de losetas de 1 m con juntas y degradado a negro en los bordes
  const c = cnv(s, s), x = c.getContext('2d'), n = 8, t = s / n;
  x.fillStyle = '#18181b'; x.fillRect(0, 0, s, s); noiseOct(x, s, s, s / 6, .07); noiseOct(x, s, s, s / 2, .05);
  x.fillStyle = 'rgba(255,255,255,.028)'; for (let i = 0; i < s; i += 3) x.fillRect(0, i, s, 1);
  x.fillStyle = 'rgba(0,0,0,.65)'; for (let r = 0; r < n; r++) { for (let q = 0; q <= n; q++) x.fillRect(q * t + (r % 2 ? t / 2 : 0) - 2, r * t, 4, t); x.fillRect(0, r * t - 2, s, 4); }
  const g = x.createRadialGradient(s / 2, s / 2, s * .1, s / 2, s / 2, s * .5); g.addColorStop(0, 'rgba(11,11,11,0)'); g.addColorStop(.62, 'rgba(11,11,11,.55)'); g.addColorStop(1, 'rgba(11,11,11,1)'); x.fillStyle = g; x.fillRect(0, 0, s, s);
  return c;
}

export async function createEscena3D({ canvas, mobile, onStep = () => {}, onImpact = () => {}, onLost = () => {} }) {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const { Vector3: V3, Quaternion: Q, Matrix4: M4 } = THREE;
  onStep(1, 4);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x0b0b0b, 1); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  if (/[?&]debug\b/.test(location.search)) window.__miaGL3 = renderer;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x0b0b0b, .11);
  const cam = new THREE.PerspectiveCamera(mobile ? 40 : 30, 1, .05, 40);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;

  /* luces: foco cenital cálido tipo gimnasio, rim rojo siempre detrás respecto a la cámara y un relleno frío muy suave */
  const key = new THREE.SpotLight(0xffd6a0, 260, 0, .62, .85, 2); key.position.set(.2, 3.4, .5); key.target.position.set(0, -.1, 0); scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xff1f2e, 3.1); scene.add(rim, rim.target);
  const fill = new THREE.DirectionalLight(0x9fb4ff, .35); scene.add(fill, fill.target);

  /* ---------- suelo y sombra de contacto ---------- */
  const BAG_H = .6, BAG_R = .175, FLOOR_Y = -BAG_H - .38;
  const floorTex = new THREE.CanvasTexture(floorCanvas(mobile ? 512 : 1024)); floorTex.colorSpace = THREE.SRGBColorSpace; floorTex.anisotropy = 4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .72, metalness: .06, envMapIntensity: .55 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR_Y; scene.add(floor);
  const sc = cnv(128, 128), sx = sc.getContext('2d'), rg = sx.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(0,0,0,.95)'); rg.addColorStop(.5, 'rgba(0,0,0,.4)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = rg; sx.fillRect(0, 0, 128, 128);
  const shMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, opacity: .78 });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), shMat); shadow.rotation.x = -Math.PI / 2; shadow.position.y = FLOOR_Y + .004; scene.add(shadow);

  /* ---------- el conjunto que cuelga: todo se modela en coordenadas de reposo y gira alrededor del punto de anclaje ---------- */
  const APEX_Y = BAG_H + .46, PIVOT_Y = APEX_Y + 1.5;
  const swing = new THREE.Group(); swing.position.y = PIVOT_Y; scene.add(swing);
  const hang = new THREE.Group(); hang.position.y = -PIVOT_Y; swing.add(hang);
  const tsz = mobile ? 512 : 1024, band = .389, bw = .14, seamsU = [0, band - bw / 2, band + bw / 2];
  onStep(2, 4);

  // saco: perfil por revolución con los extremos redondeados, remuestreado a longitud de arco (v de la textura uniforme)
  const profile = (() => {
    const raw = [], rc = .05, push = (r, y) => raw.push([r, y]);
    for (let i = 0; i <= 6; i++) push(i / 6 * (BAG_R - rc), -BAG_H);
    for (let i = 1; i <= 10; i++) { const a = i / 10 * Math.PI / 2; push(BAG_R - rc + Math.sin(a) * rc, -BAG_H + rc - Math.cos(a) * rc); }
    for (let i = 1; i < 24; i++) { const y = lerp(-BAG_H + rc, BAG_H - rc, i / 24); push(BAG_R * (1 + .014 * (1 - (y / BAG_H) ** 2)), y); }      // ligero abombado
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; push(BAG_R - rc + Math.cos(a) * rc, BAG_H - rc + Math.sin(a) * rc); }
    for (let i = 1; i <= 6; i++) push((1 - i / 6) * (BAG_R - rc), BAG_H);
    const len = [0]; for (let i = 1; i < raw.length; i++) len[i] = len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    const N = mobile ? 54 : 84, out = []; let j = 0;
    for (let n = 0; n < N; n++) { const d = n / (N - 1) * len[len.length - 1]; while (j < len.length - 2 && len[j + 1] < d) j++; const t = (d - len[j]) / (len[j + 1] - len[j] || 1); out.push(new THREE.Vector2(lerp(raw[j][0], raw[j + 1][0], t), lerp(raw[j][1], raw[j + 1][1], t))); }
    return out;
  })();
  const hBag = heightCanvas(tsz, tsz, { seamsU, seamsV: [.06, .94], wrinkles: 22 });
  const nBag = new THREE.CanvasTexture(toNormal(hBag, tsz, tsz, 1.5)), rBag = new THREE.CanvasTexture(roughCanvas(tsz, tsz, '#8a8a8a')), cBag = new THREE.CanvasTexture(bagColor(tsz, tsz, { band, bw, seamsU }));
  cBag.colorSpace = THREE.SRGBColorSpace; for (const t of [nBag, rBag, cBag]) { t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; }
  const leather = new THREE.MeshPhysicalMaterial({ map: cBag, normalMap: nBag, normalScale: new THREE.Vector2(.95, .95), roughnessMap: rBag, roughness: 1, metalness: 0, sheen: .7, sheenRoughness: .45, sheenColor: new THREE.Color(0x4a4a52), clearcoat: .25, clearcoatRoughness: .38, envMapIntensity: 1.3 });
  const bag = new THREE.Mesh(new THREE.LatheGeometry(profile, mobile ? 44 : 72), leather); hang.add(bag);

  // correa superior de cuero con cuatro anillas en D, cuatro cadenas hasta un anillo y una cadena hasta el techo
  const strapTex = new THREE.CanvasTexture(toNormal(heightCanvas(256, 256, { seamsU: [0], seamsV: [.12, .88], wrinkles: 6 }), 256, 256, 2)); strapTex.wrapS = THREE.RepeatWrapping;
  const strapMat = new THREE.MeshPhysicalMaterial({ color: 0x151517, normalMap: strapTex, roughness: .5, sheen: 1, sheenRoughness: .5, sheenColor: new THREE.Color(0x66666c), clearcoat: .1, envMapIntensity: .9 });
  const strap = new THREE.Mesh(new THREE.CylinderGeometry(BAG_R + .015, BAG_R + .018, .1, mobile ? 40 : 64, 1, true), strapMat); strap.material.side = THREE.DoubleSide; strap.position.y = BAG_H - .05; hang.add(strap);
  const steel = new THREE.MeshStandardMaterial({ color: 0xb4b7bd, metalness: 1, roughness: .3, envMapIntensity: 1.7 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.05, .011, 10, mobile ? 20 : 32), steel); ring.position.set(0, APEX_Y + .035, 0); hang.add(ring);
  const chains = [];                                                   // [desde, hasta]
  for (let k = 0; k < 4; k++) {
    const a = k * TAU / 4 + Math.PI / 4, ax = Math.sin(a), az = Math.cos(a);
    const dr = new THREE.Mesh(new THREE.TorusGeometry(.022, .0055, 8, 16), steel); dr.position.set(ax * (BAG_R + .02), BAG_H + .03, az * (BAG_R + .02)); dr.rotation.y = a; hang.add(dr);
    chains.push([new V3(ax * (BAG_R + .02), BAG_H + .05, az * (BAG_R + .02)), new V3(0, APEX_Y - .01, 0)]);
  }
  chains.push([new V3(0, APEX_Y + .085, 0), new V3(0, PIVOT_Y, 0)]);   // la cadena larga sube fuera de cuadro
  const PITCH = .025, counts = chains.map(([a, b]) => Math.max(2, Math.floor(a.distanceTo(b) / PITCH)));
  const linkGeo = new THREE.TorusGeometry(.0105, .0034, mobile ? 6 : 8, mobile ? 12 : 16);
  const links = new THREE.InstancedMesh(linkGeo, steel, counts.reduce((a, b) => a + b, 0)); hang.add(links);
  { const m = new M4(), up = new V3(0, 1, 0), s = new V3(1, 1.6, 1), qa = new Q().setFromAxisAngle(up, Math.PI / 2), q = new Q(), p = new V3(); let idx = 0;
    chains.forEach(([a, b], ci) => { const d = new V3().subVectors(b, a), len = d.length(), n = counts[ci], q0 = new Q().setFromUnitVectors(up, d.normalize());
      for (let i = 0; i < n; i++) { p.copy(a).addScaledVector(d, (i + .5) * len / n); q.copy(q0); if (i % 2) q.multiply(qa); m.compose(p, q, s); links.setMatrixAt(idx++, m); } });
    links.instanceMatrix.needsUpdate = true; }
  onStep(3, 4);

  /* ---------- guante rojo: cuerpo por revolución + puño abombado + pulgar pegado + muñeca con velcro negro ---------- */
  const GLOVE_LEN = .288, glove = new THREE.Group(), gArm = new THREE.Group(); glove.add(gArm); scene.add(glove);
  const gsz = 512, gh = heightCanvas(gsz / 2, gsz / 2, { seamsU: [0, .5], seamsV: [.34, .64], wrinkles: 5 });
  const redTex = new THREE.CanvasTexture(toNormal(gh, gsz / 2, gsz / 2, 1.8)); redTex.wrapS = THREE.RepeatWrapping;
  const red = new THREE.MeshPhysicalMaterial({ color: 0x9a0b15, normalMap: redTex, normalScale: new THREE.Vector2(.55, .55), roughness: .42, metalness: 0, clearcoat: .22, clearcoatRoughness: .4, sheen: .2, sheenColor: new THREE.Color(0xc03030), sheenRoughness: .6, envMapIntensity: .65 });
  const gp = [[.040, 0], [.046, .02], [.055, .06], [.072, .10], [.088, .15], [.096, .19], [.094, .225], [.081, .255], [.056, .275], [.026, .285], [0, GLOVE_LEN]].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(gp, mobile ? 28 : 44), red); body.scale.z = .86; gArm.add(body);
  const knuckle = new THREE.Mesh(new THREE.SphereGeometry(.09, mobile ? 20 : 32, mobile ? 14 : 22), red); knuckle.scale.set(1.02, 1.05, .9); knuckle.position.y = .2; gArm.add(knuckle);
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(.034, .09, 6, mobile ? 12 : 18), red); thumb.position.set(.085, .12, .0); thumb.rotation.z = -.16; thumb.scale.z = .9; gArm.add(thumb);
  const black = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: .85, metalness: 0, envMapIntensity: .6 });
  const velcro = new THREE.Mesh(new THREE.CylinderGeometry(.056, .06, .085, 28), black); velcro.position.y = -.01; velcro.scale.z = .9; gArm.add(velcro);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(.05, .045, .006), new THREE.MeshStandardMaterial({ color: 0x1c1c1f, roughness: 1 })); hook.position.set(0, -.01, .0535); gArm.add(hook);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.06, .062, .16, 24), black); sleeve.position.y = -.1; gArm.add(sleeve);
  glove.rotation.z = Math.PI / 2;                                      // el +y local (golpe) apunta a -X
  const CONTACT = BAG_R + GLOVE_LEN + .004, CHARGE = .95, GY = .2;

  /* ---------- física: dos péndulos (balanceo en X y en Z) y un muelle de torsión (giro), paso fijo de 1/120 s ---------- */
  const S = { ax: 0, vx: 0, az: 0, vz: 0, psi: 0, vpsi: 0 }, G = 14, LC = 3.1, WN = Math.sqrt(G / LC), CD = 2 * .1 * WN, KT = 9, CT = .9, STEP = 1 / 120;
  const phys = h => {
    S.vx += (-(G / LC) * Math.sin(S.ax) - CD * S.vx) * h; S.ax += S.vx * h;
    S.vz += (-(G / LC) * Math.sin(S.az) - CD * S.vz) * h; S.az += S.vz * h;
    S.vpsi += (-KT * S.psi - CT * S.vpsi) * h; S.psi += S.vpsi * h;
  };
  const energy = () => Math.abs(S.ax) + Math.abs(S.az) + .3 * (Math.abs(S.vx) + Math.abs(S.vz)) + .2 * Math.abs(S.psi) + .1 * Math.abs(S.vpsi);
  const impulse = () => { S.vx -= .62; S.vz += .06; S.vpsi += 1.1; };         // el guante llega por +X y empuja hacia -X, algo descentrado

  /* ---------- guante: pose según el scroll (entra, se carga atrás, se retira) y golpe cronometrado ---------- */
  const poseX = p => p < .22 ? lerp(2.3, CHARGE, 1 - (1 - p / .22) ** 3) : p < .30 ? lerp(CHARGE, CHARGE + .10, sm((p - .22) / .08)) : lerp(CONTACT + .22, 2.3, sm(clamp((p - .30) / .12)));
  const GL = { x: 2.3, phase: 'scroll', t: 0, from: 0 };

  /* ---------- cámara: de frente a la izquierda a media distancia, órbita de 180 grados con dolly in hasta el cuero y la banda roja ---------- */
  const A0 = -.66, R0 = mobile ? 3.1 : 3.7, R1 = mobile ? .95 : 1.1, STILL_P = .2;
  const tmp = new V3(), off = new V3();
  function apply(p, still) {
    swing.rotation.set(-S.az, 0, S.ax); bag.rotation.y = S.psi; swing.updateMatrixWorld(true); bag.getWorldPosition(off);
    const gx = GL.x; glove.visible = gx < 2.2; glove.position.set(gx, GY + (still ? 0 : Math.sin(performance.now() * .0012) * .006), 0.02); glove.rotation.y = still ? 0 : Math.sin(performance.now() * .0009) * .03;
    const t = clamp((p - .3) / .7), orb = sm(t), pre = clamp(p / .3), a = A0 + .1 * pre + (Math.PI - .1) * orb, dT = clamp((t - .08) / .92), R = lerp(R0 - .18 * pre, R1, sm(dT)), f = lerp(.3, .92, orb);
    const shift = lerp(mobile ? 0 : .6, 0, orb), rx = Math.cos(a), rz = -Math.sin(a);
    const by = lerp(.2, 0, orb) + off.y * f - lerp(0, 0, orb);
    cam.position.set(off.x * f - rx * shift + Math.sin(a) * R, by + lerp(.38, .02, orb), off.z * f - rz * shift + Math.cos(a) * R);
    cam.lookAt(off.x * f - rx * shift, by, off.z * f - rz * shift);
    rim.position.set(Math.sin(a + Math.PI + .5) * 3, .9, Math.cos(a + Math.PI + .5) * 3); fill.position.set(Math.sin(a - .9) * 3, .3, Math.cos(a - .9) * 3);
    shadow.position.x = off.x; shadow.position.z = off.z; shMat.opacity = .78;
  }

  /* ---------- tamaño, bucle y API ---------- */
  let vis = false, still = false, pT = 0, pS = 0, raf = 0, last = 0, acc = 0, lastHit = -9;
  function resize() {
    const w = canvas.clientWidth || canvas.parentElement.clientWidth, h = canvas.clientHeight || canvas.parentElement.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.5)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); wake();
  }
  function wake() { if (!raf && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; if (!vis || document.hidden) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; let busy = false;
    if (still) { pS = STILL_P; GL.x = poseX(STILL_P); S.ax = S.az = S.vx = S.vz = S.psi = S.vpsi = 0; }
    else {
      const n = damp(pS, pT, 9, dt); if (Math.abs(n - pT) < .0004) pS = pT; else { pS = n; busy = true; }       // suavizado de la cámara: no tiembla con la rueda
      acc += dt; while (acc >= STEP) { phys(STEP); acc -= STEP; }
      if (energy() > .0016) busy = true; else { S.ax = S.az = S.vx = S.vz = S.psi = S.vpsi = 0; }
      if (GL.phase === 'strike') { GL.t += dt; const k = Math.min(1, GL.t / .09); GL.x = lerp(GL.from, CONTACT, k * k); busy = true; if (k >= 1) { impulse(); onImpact(); GL.phase = 'recoil'; GL.t = 0; } }
      else if (GL.phase === 'recoil') { GL.t += dt; const k = Math.min(1, GL.t / .5); GL.x = lerp(CONTACT, poseX(pT), 1 - (1 - k) ** 3); busy = true; if (k >= 1) GL.phase = 'scroll'; }
      else { const tx = poseX(pT); GL.x = damp(GL.x, tx, 12, dt); if (Math.abs(GL.x - tx) > .002) busy = true; else GL.x = tx; }
    }
    apply(pS, still); renderer.render(scene, cam);
    if (busy) raf = requestAnimationFrame(frame);
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost(); });
  document.addEventListener('visibilitychange', wake);

  // calentamiento: compila y pinta varias posiciones de cámara (con el guante a la vista y el saco desplazado) antes de abrir la web
  resize(); renderer.compile(scene, cam);
  for (const [p, gx, ax] of [[0, 2.3, 0], [.2, CHARGE, 0], [.3, CONTACT, .15], [.6, 2.3, .22], [1, 2.3, 0], [0, 2.3, 0]]) { GL.x = gx; S.ax = ax; S.az = ax / 2; apply(p, true); renderer.render(scene, cam); }
  S.ax = S.az = 0; GL.x = 2.3; onStep(4, 4);

  return {
    setProgress(p) { pT = clamp(p); wake(); },
    setVisible(v) { vis = !!v; if (vis) wake(); },
    setStill(v) { if (still === !!v) return; still = !!v; if (!still) { pT = pS = STILL_P; GL.x = poseX(STILL_P); } wake(); },
    strike() {                                                        // true si el golpe se acepta (freno de 1,3 s entre golpes)
      const now = performance.now() / 1000; if (still || now - lastHit < 1.3) return false; lastHit = now;
      if (pT > .42) { impulse(); onImpact(); } else { GL.phase = 'strike'; GL.t = 0; GL.from = Math.max(GL.x, CONTACT + .05); }
      wake(); return true;
    },
    resize, render() { apply(pS, still); renderer.render(scene, cam); },
    dispose() { if (raf) cancelAnimationFrame(raf); raf = 0; vis = false; renderer.dispose(); },
  };
}
