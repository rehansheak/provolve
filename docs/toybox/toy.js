// The shared toy box. Every post that uses the wooden toys imports from here,
// so a new part of a series only needs its own index.html and main.js.
import * as T from './three.module.min.js';
export { T };

export const $ = id => document.getElementById(id);
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = x => x * x * (3 - 2 * x);
export const V = (x, y, z = 0) => new T.Vector3(x, y, z);
export const say = n => Math.round(n).toLocaleString('en-US');
const here = f => new URL(f, import.meta.url).href;

// ---------- one clock for everything; a toy only runs while you can see it ----------
const toys = [];
let prev = 0;
export function toy(id, height, resize, step) {
  const c = $(id), t = { c, w: 0, h: 0, seen: false, step };
  const ro = new ResizeObserver(() => {
    const w = c.clientWidth;
    if (!w || w === t.w) return;
    t.w = w; t.h = Math.round(height(w)); c.style.height = t.h + 'px';
    resize(t.w, t.h, Math.min(2, devicePixelRatio || 1));
  });
  ro.observe(c);
  new IntersectionObserver(e => { t.seen = e[0].isIntersecting; }, { rootMargin: '40px' }).observe(c);
  toys.push(t);
  return t;
}
requestAnimationFrame(function tick(n) {
  const dt = Math.min(.05, (n - prev) / 1000);
  prev = n;
  for (const t of toys) if (t.seen && t.w) t.step(dt, n / 1000, t);
  requestAnimationFrame(tick);
});

// ---------- paint, wood and wire ----------
const tl = new T.TextureLoader();
export const pic = (f, x = 1, y = 1) => {
  const t = tl.load(here(f));
  t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8;
  return t;
};
export const paint = (f, o = {}) => new T.MeshStandardMaterial({ map: pic(`paint_${f}.jpg`), bumpMap: pic(`paint_${f}.jpg`), bumpScale: .6, roughness: .5, ...o });
export const M = {
  wood: new T.MeshStandardMaterial({ map: pic('wood.jpg'), bumpMap: pic('wood.jpg'), bumpScale: .8, roughness: .6 }),
  red: paint('red'), blue: paint('blue'), white: paint('white'), yellow: paint('yellow'),
  wire: new T.MeshStandardMaterial({ color: '#8d8a86', roughness: .35, metalness: .9 }),
  brass: new T.MeshStandardMaterial({ color: '#c39a4a', roughness: .3, metalness: .9 }),
  hair: new T.MeshStandardMaterial({ color: '#3f2415', roughness: .6 }),
  skin: new T.MeshStandardMaterial({ color: '#dfae7c', roughness: .5 }),
  ink: new T.MeshStandardMaterial({ color: '#191714', roughness: .5 }),
  dots: new T.MeshBasicMaterial({ color: '#dc9a12' }),
  flame: new T.MeshBasicMaterial({ color: '#f3a81c' }),
};
export const rodG = new T.CylinderGeometry(1, 1, 1, 20);
export const ballG = new T.SphereGeometry(1, 36, 24);
const UP = V(0, 1, 0);

export const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = mat !== M.dots && mat !== M.flame;
  m.receiveShadow = true;
  parent.add(m);
  return m;
};
export const lay = (m, a, b, r) => {
  const d = b.clone().sub(a), l = d.length();
  m.position.copy(a).addScaledVector(d, .5); m.scale.set(r, l || .001, r); m.quaternion.setFromUnitVectors(UP, d.normalize());
};
export const rod = (p, a, b, r, mat) => { const m = add(p, rodG, mat); lay(m, a, b, r); return m; };
export const ball = (p, mat, r, x = 0, y = 0, z = 0) => { const m = add(p, ballG, mat, x, y, z); m.scale.setScalar(r); return m; };

// a board with rounded corners
export const slab = (w, h, d, r = .08) => {
  const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r;
  s.absarc(a, b, r, 0, TAU / 4); s.absarc(-a, b, r, TAU / 4, TAU / 2); s.absarc(-a, -b, r, TAU / 2, TAU * .75); s.absarc(a, -b, r, TAU * .75, TAU);
  const g = new T.ExtrudeGeometry(s, { depth: h - .1, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + .05, 0);
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 13 + .5, u.getY(i) / 5 + .3);
  return g;
};
export const lathe = (pts, seg = 64) => new T.LatheGeometry(new T.SplineCurve(pts.map(q => new T.Vector2(...q))).getPoints(40), seg);

// ---------- the twins. Same shape as in every other post: Zoe is red with a bun, Holly is blue with pigtails ----------
const turned = [[0, 0], [.40, 0], [.43, .03], [.42, .2], [.36, .5], [.25, .76], [.15, .86], [.14, .95]].map(q => new T.Vector2(...q));
const bodyG = new T.LatheGeometry([turned[0], turned[1], ...new T.SplineCurve(turned.slice(2)).getPoints(30)], 48);
const beltG = new T.CylinderGeometry(.372, .392, .07, 48), collarG = new T.CylinderGeometry(.17, .205, .07, 40);
const hairG = new T.SphereGeometry(.378, 48, 32, 0, TAU, 0, 1.62), smileG = new T.TorusGeometry(.085, .011, 8, 20, Math.PI * .8);
export function doll(mat, bun) {
  const g = new T.Group(), h = new T.Group();
  add(g, bodyG, mat);
  if (bun) add(g, beltG, M.white, 0, .455); else add(g, collarG, M.white, 0, .835);
  h.position.y = 1.18; g.add(h);
  ball(h, M.skin, .36);
  add(h, hairG, M.hair).rotation.x = -.72;
  if (bun) ball(h, M.hair, .15, 0, .45, -.05); else for (const s of [-1, 1]) ball(h, M.hair, .135, .4 * s, -.03, -.04);
  for (const s of [-1, 1]) { ball(h, M.ink, .034, .115 * s, -.01, .333); ball(h, M.red, .034, .2 * s, -.1, .278); }
  const smile = add(h, smileG, M.ink, 0, -.085, .328);
  smile.rotation.z = Math.PI * 1.1; smile.rotation.x = .25;
  g.userData.head = h;
  return g;
}
export const zoe = (k = 1) => { const d = doll(M.red, true); d.scale.setScalar(k); return d; };
export const holly = (k = 1) => { const d = doll(M.blue, false); d.scale.setScalar(k); return d; };

// a run of little yellow dots, for drawing where something went
export function trail(parent, n, r = .05, mat = M.dots) {
  const m = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), mat, n), mm = new T.Matrix4();
  m.count = 0; m.frustumCulled = false; parent.add(m);
  return { mesh: m, draw(points, size = 1) { let i = 0; mm.makeScale(size, size, size); for (const p of points) { if (i >= n) break; m.setMatrixAt(i++, mm.setPosition(p.x, p.y, p.z)); } m.count = i; m.instanceMatrix.needsUpdate = true; } };
}
// words or pictures drawn on a toy
export function sign(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const go = () => { draw(c.getContext('2d'), w, h); t.needsUpdate = true; };
  go(); Promise.all([document.fonts.load('700 40px Schola'), document.fonts.load('40px Hand')]).then(go).catch(() => {});
  return t;
}

// ---------- a lit table for a toy to stand on ----------
// view(w, h) says how much to fit in the picture. Set t.aim(cam) to move the camera yourself.
export function stage(id, height, view, step, reach = 11) {
  let R;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 200), look = V(0, 0), base = V(0, 0), ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const sun = new T.DirectionalLight('#fff0da', 2.3);
  sun.position.set(-5, 11, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0006;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach * .85, bottom: -reach * .7, near: 1, far: 40 });
  const floor = new T.Mesh(new T.PlaneGeometry(80, 40), new T.ShadowMaterial({ color: '#2a1c10', opacity: .34 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  s.add(sun, floor);
  const ht = Math.tan(T.MathUtils.degToRad(15));
  const t = toy(id, height, (w, h, d) => {
    if (!R) {
      try { R = new T.WebGLRenderer({ canvas: $(id), antialias: true, alpha: true }); }
      catch { $(id).insertAdjacentHTML('afterend', '<p>This toy needs WebGL, which is switched off in your browser.</p>'); return; }
      R.shadowMap.enabled = true; R.shadowMap.type = T.VSMShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
      const pm = new T.PMREMGenerator(R);
      tl.load(here('room.jpg'), x => { x.mapping = T.EquirectangularReflectionMapping; x.colorSpace = T.SRGBColorSpace; s.environment = pm.fromEquirectangular(x).texture; s.environmentIntensity = 1.15; });
    }
    R.setPixelRatio(d); R.setSize(w, h, false); cam.aspect = w / h; t.fit();
  }, (dt, now) => {
    if (!R) return;
    ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06;
    step(dt, now, t);
    if (!t.aim || !t.aim(cam)) { cam.position.copy(base).add(V(ptr.x * 2.4, ptr.y * 1.1, 0)); cam.lookAt(look); }
    R.render(s, cam);
  });
  t.fit = () => {
    const v = view(t.w, t.h);
    cam.fov = T.MathUtils.radToDeg(2 * Math.atan(ht / cam.aspect));
    look.copy(v.look); base.copy(v.look).add(v.dir.clone().setLength(v.width / 2 / ht)); cam.updateProjectionMatrix();
  };
  if (!calm) $(id).addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = $(id).getBoundingClientRect();
    ptr.tx = (e.clientX - b.left) / b.width * 2 - 1; ptr.ty = -(e.clientY - b.top) / b.height * 2 + 1;
  });
  return Object.assign(t, { s, cam, floor, look, base, sun });
}
// pin a handwritten note to a spot in a 3D toy
export const put = (el, v, t, dy = 0) => {
  const p = v.clone().project(t.cam), on = p.z < 1 && Math.abs(p.x) < 1.05;
  el.style.left = (p.x + 1) * 50 + '%'; el.style.top = `calc(${(1 - p.y) * 50}% + ${dy}px)`; el.style.opacity = on ? 1 : 0;
};

// ---------- flat toys, drawn with a pen ----------
export const flat = (id, height, step) => {
  const g = $(id).getContext('2d');
  return toy(id, height, (w, h, d) => { $(id).width = w * d; $(id).height = h * d; g.setTransform(d, 0, 0, d, 0, 0); }, (dt, n, t) => step(g, t.w, t.h, dt, n, t));
};
export const INK = '#3a3733', RED = '#b3301f', BLUE = '#234a8c', GOLD = '#dc9a12';
export const line = (g, pts, color, w, dash) => {
  g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.stroke(); g.restore();
};
// a metal wire: a dark edge, a grey body, and a thin shine
export const wire = (g, pts, w = 5) => { line(g, pts.map(p => [p[0] + 1, p[1] + 4]), '#00000018', w + 1); line(g, pts, '#57534e', w); line(g, pts, '#a39e97', w * .55); line(g, pts.map(p => [p[0], p[1] - w * .18]), '#e9e6e1', w * .18); };
const beads = { red: new Image(), blue: new Image() };
beads.red.src = here('bead_red.png'); beads.blue.src = here('bead_blue.png');
export const bead = (g, x, y, r, c = 'red') => { g.save(); g.shadowColor = '#0005'; g.shadowBlur = 8; g.shadowOffsetY = 4; if (beads[c].complete) g.drawImage(beads[c], x - r, y - r, 2 * r, 2 * r); g.restore(); };
export const hand = (g, s, x, y, size = 22, align = 'center', color = INK) => { g.font = `${size}px Hand, cursive`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };

// ---------- bits of page behaviour that every post needs ----------
for (const v of document.querySelectorAll('video[data-pause]')) {
  const b = $(v.dataset.pause), u = () => { b.textContent = v.paused ? 'play' : 'pause'; };
  b.onclick = () => v.paused ? v.play().catch(() => {}) : v.pause(); v.onplay = v.onpause = u;
  if (calm) { v.autoplay = false; v.pause(); }
  u();
}
// a row of buttons where one is always pressed
export const choose = (buttons, fn) => {
  const list = [...document.querySelectorAll(buttons)];
  const pick = b => { list.forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.value); };
  list.forEach(b => { b.onclick = () => pick(b); });
  return v => pick(list.find(b => b.value === String(v)));
};
