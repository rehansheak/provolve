// A crayon. It draws words, lines and doodles the way a kid would: every letter is a set of
// strokes, each stroke is gone over a few times, and the wax only sticks to the high spots of the paper.
//   <crayon-text lines="Simplify|It">Simplify It</crayon-text>
//   <crayon-line color="blue"></crayon-line>
//   <crayon-doodle name="sun"></crayon-doodle>
// Change the words in the page and the drawing changes with them.
(() => {
const WAX = { red:'#d9291f', orange:'#f0731a', green:'#249a45', blue:'#1c50cf', purple:'#7a3aa8', pink:'#e2478c', gold:'#eba309', brown:'#7a4a26', ink:'#2a2622', white:'#f6f1e6', sky:'#7fb6ff', lime:'#c9ec9f', peach:'#ffb36b' };
const KID = ['red','orange','green','blue','purple','gold','pink','green','red','blue'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// letters: [width, ...strokes]. A stroke that starts with 1 is a curve, 0 is straight corners. y runs 0 (top) to 1.
const ABC = {
 A:[.84,[0,0,1,.42,0,.84,1],[0,.15,.66,.7,.62]],
 B:[.66,[0,.06,0,.05,1],[1,.02,.03,.44,.05,.55,.24,.42,.44,.07,.48],[1,.07,.48,.52,.5,.66,.74,.48,.97,.02,1]],
 C:[.7,[1,.68,.2,.5,.02,.2,.09,.03,.45,.14,.87,.44,1,.7,.83]],
 D:[.72,[0,.08,0,.06,1],[1,.0,.03,.42,.06,.71,.45,.5,.88,.02,1]],
 E:[.6,[0,.06,0,.04,1],[0,.03,.03,.58,0],[0,.05,.5,.48,.46],[0,.03,1,.62,.97]],
 F:[.58,[0,.07,0,.04,1],[0,.03,.03,.6,0],[0,.05,.48,.48,.45]],
 G:[.76,[1,.68,.18,.48,.02,.19,.09,.03,.47,.14,.88,.44,1,.7,.86],[0,.44,.58,.76,.56,.7,.96]],
 H:[.7,[0,.05,0,.04,1],[0,.68,.02,.66,1],[0,.05,.52,.66,.47]],
 I:[.24,[0,.12,0,.11,1]],
 J:[.55,[1,.48,0,.49,.5,.45,.85,.25,1,.02,.82]],
 K:[.68,[0,.06,0,.04,1],[0,.62,.02,.07,.56,.68,1]],
 L:[.58,[0,.07,0,.04,.98,.6,.95]],
 M:[.94,[0,.02,1,.13,.02,.47,.66,.8,0,.92,1]],
 N:[.74,[0,.04,1,.06,.02,.67,.97,.7,0]],
 O:[.8,[1,.44,.01,.12,.13,.02,.52,.17,.93,.47,.99,.75,.7,.74,.28,.4,0]],
 P:[.64,[0,.07,0,.04,1],[1,.02,.04,.46,.04,.62,.27,.44,.53,.05,.57]],
 Q:[.82,[1,.44,.01,.12,.13,.02,.52,.17,.93,.47,.99,.75,.7,.74,.28,.4,0],[0,.5,.7,.84,1.06]],
 R:[.68,[0,.07,0,.04,1],[1,.02,.04,.46,.04,.6,.26,.42,.5,.06,.53],[0,.28,.53,.68,1]],
 S:[.62,[1,.6,.16,.44,.01,.16,.06,.05,.25,.2,.42,.46,.55,.6,.76,.44,.98,.18,1,.0,.84]],
 T:[.76,[0,0,.04,.76,.01],[0,.39,.03,.37,1]],
 U:[.72,[1,.04,0,.03,.5,.12,.9,.4,1,.63,.84,.69,.45,.68,0]],
 V:[.76,[0,0,0,.4,1,.76,0]],
 W:[1.04,[0,0,0,.26,1,.52,.32,.77,1,1.04,0]],
 X:[.7,[0,.02,0,.7,1],[0,.68,.02,0,1]],
 Y:[.72,[0,0,0,.37,.5],[0,.73,0,.3,1]],
 Z:[.68,[0,.04,.04,.66,.01,.02,.98,.68,.96]],
 "'":[.14,[0,.1,-.02,.05,.2]], '.':[.16,[1,.05,.95,.1,.93,.1,1,.05,.98]], ',':[.16,[0,.1,.93,.03,1.12]], '!':[.18,[0,.1,0,.08,.7],[1,.06,.95,.11,.94,.1,1,.06,.98]],
 '?':[.56,[1,.03,.2,.16,.02,.42,.03,.54,.22,.38,.43,.25,.55,.25,.72],[1,.22,.96,.28,.94,.27,1.01,.22,.99]], '-':[.4,[0,.02,.52,.38,.5]], '&':[.76,[1,.74,1,.3,.42,.22,.14,.38,.01,.5,.17,.12,.58,.08,.86,.3,1,.56,.84,.72,.55]],
 '↑':[.56,[0,.28,1,.27,.02],[0,.02,.38,.28,0,.54,.4]], '+':[.5,[0,.25,.28,.25,.76],[0,0,.52,.5,.52]], '%':[.7,[1,.16,.06,.04,.18,.14,.32,.27,.2,.16,.06],[0,.62,.04,.08,.98],[1,.54,.68,.42,.8,.52,.95,.66,.82,.54,.68]], '#':[.66,[0,.24,.06,.16,.96],[0,.52,.04,.44,.94],[0,.04,.34,.64,.32],[0,.02,.68,.62,.66]],
 '↓':[.56,[0,.28,0,.27,.97],[0,.02,.62,.27,1,.54,.6]],
 '0':[.66,[1,.36,.01,.08,.18,.03,.6,.22,.96,.5,.88,.63,.45,.5,.08,.32,0]], '1':[.3,[0,.02,.2,.2,0,.19,1]], '2':[.6,[1,.03,.2,.2,.01,.5,.08,.5,.36,.24,.7,.03,.98],[0,.03,.98,.62,.95]], '3':[.58,[1,.04,.08,.35,0,.52,.2,.36,.43,.2,.47],[1,.2,.47,.5,.54,.55,.8,.3,1,.02,.9]], '4':[.66,[0,.4,0,.02,.64,.66,.61],[0,.48,.32,.45,1]], '5':[.6,[0,.56,.01,.12,.04,.08,.44],[1,.08,.44,.42,.4,.6,.68,.4,.98,.02,.92]], '6':[.6,[1,.5,.02,.2,.25,.04,.65,.2,.97,.5,.9,.54,.62,.28,.5,.07,.68]], '7':[.6,[0,.02,.03,.6,.01,.2,1]], '8':[.6,[1,.5,.14,.28,0,.08,.18,.28,.45,.55,.72,.36,.99,.08,.85,.16,.6,.46,.35,.5,.14]], '9':[.58,[1,.52,.3,.28,.48,.05,.28,.24,.02,.5,.14,.52,.5,.4,1]]
};
const DOODLES = {
 sun:{ w:1, h:1, strokes:[['gold',1,.5,.27,.3,.36,.27,.56,.43,.72,.64,.68,.73,.5,.65,.32,.48,.26],['gold',1,.38,.4,.6,.38,.4,.5,.63,.5,.4,.6,.6,.6],['orange',0,.5,.17,.49,.02],['orange',0,.72,.24,.84,.1],['orange',0,.82,.49,.98,.5],['orange',0,.74,.73,.86,.87],['orange',0,.49,.81,.5,.98],['orange',0,.27,.73,.13,.86],['orange',0,.18,.5,.02,.49],['orange',0,.27,.27,.15,.13]] },
 rocket:{ w:.62, h:1, strokes:[['ink',1,.31,.03,.15,.24,.12,.5,.17,.74],['ink',1,.31,.03,.46,.25,.5,.5,.45,.74],['ink',0,.16,.74,.46,.73],['red',1,.29,.1,.24,.2,.37,.13,.21,.25,.42,.22,.2,.29,.42,.28],['red',0,.13,.55,.02,.82,.17,.72],['red',0,.49,.54,.61,.8,.45,.72],['blue',1,.31,.37,.24,.42,.27,.5,.36,.49,.38,.41,.31,.37],['orange',0,.21,.78,.24,.93,.29,.8,.33,.99,.36,.8,.41,.91,.42,.78]] },
 dot:{ w:1, h:1, strokes:[['ink',1,.5,.14,.2,.3,.16,.62,.44,.86,.78,.72,.84,.4,.56,.14],['ink',1,.3,.34,.68,.3,.3,.5,.74,.5,.32,.66,.66,.7]] },
 grass:{ w:4, h:.34, strokes:[['green',1,.02,.27,.5,.255,1,.28,1.5,.26,2,.28,2.6,.26,3.2,.28,3.98,.265],['green',1,0.05,.27,0.05,0.21,0.04,0.17],['green',1,0.12,.27,0.13,0.20,0.16,0.14],['green',1,0.26,.27,0.27,0.21,0.27,0.16],['green',1,0.35,.27,0.34,0.21,0.32,0.17],['green',1,0.73,.27,0.74,0.19,0.75,0.12],['green',1,0.94,.27,0.94,0.18,0.94,0.11],['green',1,1.01,.27,1.03,0.22,1.06,0.17],['green',1,1.17,.27,1.18,0.20,1.21,0.15],['green',1,1.44,.27,1.44,0.20,1.45,0.14],['green',1,1.54,.27,1.55,0.20,1.57,0.15],['green',1,1.59,.27,1.59,0.19,1.57,0.12],['green',1,1.71,.27,1.72,0.20,1.76,0.15],['green',1,1.78,.27,1.79,0.21,1.80,0.16],['green',1,1.87,.27,1.86,0.18,1.85,0.11],['green',1,2.04,.27,2.05,0.21,2.07,0.16],['green',1,2.17,.27,2.16,0.20,2.14,0.15],['green',1,2.27,.27,2.29,0.18,2.31,0.11],['green',1,2.44,.27,2.42,0.17,2.39,0.08],['green',1,2.67,.27,2.67,0.17,2.68,0.09],['green',1,2.81,.27,2.81,0.21,2.81,0.16],['green',1,2.88,.27,2.88,0.17,2.86,0.08],['green',1,2.93,.27,2.94,0.21,2.96,0.16],['green',1,3.02,.27,3.04,0.22,3.07,0.17],['green',1,3.13,.27,3.11,0.22,3.08,0.17],['green',1,3.20,.27,3.18,0.21,3.15,0.17],['green',1,3.30,.27,3.29,0.17,3.27,0.08],['green',1,3.42,.27,3.43,0.20,3.47,0.14],['green',1,3.53,.27,3.51,0.20,3.48,0.14],['green',1,3.63,.27,3.64,0.17,3.66,0.09],['green',1,3.74,.27,3.73,0.21,3.71,0.15],['green',1,3.81,.27,3.80,0.17,3.78,0.09]] }
};

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wobble = (r, step) => { let a = r() * 2 - 1, b = r() * 2 - 1, t = 0; return d => { t += d / step; while (t >= 1) { t--; a = b; b = r() * 2 - 1; } const k = t * t * (3 - 2 * t); return a + (b - a) * k; }; };

// the paper: one bumpy tile, made once, ranked 0..1 so "press this hard" means "cover this much"
const T = 192; let bumps;
function paper(px) {
 const r = rng(11), a = new Float32Array(T * T).map(() => r() - .5), b = new Float32Array(T * T);
 const blur = (src, dst, R, dx, dy) => { for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { let s = 0; for (let k = -R; k <= R; k++) s += src[((y + dy * k + T * 4) % T) * T + (x + dx * k + T * 4) % T]; dst[y * T + x] = s; } };
 const R = Math.max(1, Math.round(px)); blur(a, b, R, 1, 0); blur(b, a, R, 0, 1);
 const order = Array.from(a.keys()).sort((i, j) => a[i] - a[j]), rank = new Float32Array(T * T); order.forEach((i, n) => rank[i] = n / (T * T)); return rank;
}
const LEVELS = 7, tiles = new Map();
function wax(ctx, color, level) {
 const key = color + level; let c = tiles.get(key);
 if (!c) {
  bumps = bumps || paper(Math.min(2, devicePixelRatio || 1) * .8);
  c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d'), im = g.createImageData(T, T), n = parseInt(color.slice(1), 16), cover = .3 + .68 * level / (LEVELS - 1);
  for (let i = 0; i < T * T; i++) { const k = Math.max(0, Math.min(1, (cover - bumps[i]) / .16 + .5)), s = 1.07 - .16 * bumps[(i * 7 + 31) % (T * T)] - .06 * bumps[i]; im.data[i * 4] = (n >> 16) * s; im.data[i * 4 + 1] = (n >> 8 & 255) * s; im.data[i * 4 + 2] = (n & 255) * s; im.data[i * 4 + 3] = 255 * k * .93; }
  g.putImageData(im, 0, 0); tiles.set(key, c);
 }
 return ctx.createPattern(c, 'repeat');
}

// turn [curve?, x,y, x,y...] into evenly spaced points
function trace(s, X, Y, scale, gap) {
 const P = []; for (let i = 1; i < s.length; i += 2) P.push([X + s[i] * scale, Y + s[i + 1] * scale]);
 const out = [], q = i => P[Math.max(0, Math.min(P.length - 1, i))];
 for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / gap));
  for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map(j => s[0] ? .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t) : b[j] + (c[j] - b[j]) * t)); } }
 out.push(P[P.length - 1]); return out;
}
// one pass of the crayon along those points: a row of thin bristles, pressed hardest in the middle
function pass(pts, tip, color, r, shake, press) {
 const wx = wobble(r, tip * 5), wy = wobble(r, tip * 5), pr = wobble(r, tip * 7), fine = wobble(r, tip * 1.4), n = Math.max(3, Math.round(tip / 1.7)), ox = (r() - .5) * shake, oy = (r() - .5) * shake;
 const mid = pts.map((p, i) => { const d = i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0; return [p[0] + ox + wx(d) * shake, p[1] + oy + wy(d) * shake, press + pr(d) * .16, 1 + fine(d) * .13]; });
 const grit = Array.from({ length: n }, () => (r() - .5) * .22), runs = [];
 for (let i = 1; i < mid.length; i++) { const a = mid[i - 1], b = mid[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; runs.push({ a, b, nx, ny }); }
 return { color, tip, n, grit, runs, w: tip / n * 1.55 };
}
function lay(ctx, p, from, to) {
 const buckets = Array.from({ length: LEVELS }, () => []);
 for (let i = from; i < to; i++) { const { a, b, nx, ny } = p.runs[i], o = p.runs[Math.max(0, i - 1)];
  for (let k = 0; k < p.n; k++) { const u = (k + .5) / p.n * 2 - 1, force = b[2] * (1 - .62 * Math.pow(Math.abs(u), 3)) + p.grit[k], l = Math.max(0, Math.min(LEVELS - 1, Math.round(force * (LEVELS - 1)))), h = u * p.tip / 2;
   buckets[l].push(a[0] + o.nx * h * a[3], a[1] + o.ny * h * a[3], b[0] + nx * h * b[3], b[1] + ny * h * b[3]); } }
 ctx.lineWidth = p.w; ctx.lineCap = 'round';
 buckets.forEach((B, l) => { if (!B.length) return; ctx.strokeStyle = wax(ctx, p.color, l); ctx.beginPath(); for (let i = 0; i < B.length; i += 4) { ctx.moveTo(B[i], B[i + 1]); ctx.lineTo(B[i + 2], B[i + 3]); } ctx.stroke(); });
}

const seen = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); e.target.start(); } }), { rootMargin: '0px 0px -4% 0px' }) : { observe: e => e.start(), unobserve() {} };
const sized = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => e.target.resized())) : { observe() {}, unobserve() {} };

window.Crayons = { pass, lay, rng, wobble, WAX };
class Crayon extends HTMLElement {
 connectedCallback() {
  if (!this.cv) { this.cv = document.createElement('canvas'); this.cv.setAttribute('aria-hidden', 'true'); this.append(this.cv); }
  this.old = 0; sized.observe(this); this.resized();
  if (!this.watch) { this.watch = new MutationObserver(ms => { if (ms.every(m => m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].every(n => n === this.cv))) return; this.old = 0; this.resized(); }); this.watch.observe(this, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['lines', 'color', 'colors'] }); }
 }
 disconnectedCallback() { sized.unobserve(this); seen.unobserve(this); cancelAnimationFrame(this.raf); }
 // offsetWidth ignores transforms, so turning a tile never makes the drawing start over
 resized() { const w = this.offsetWidth; if (!w || Math.abs(w - this.old) < 2) return; this.old = w; cancelAnimationFrame(this.raf); this.plan(w); if (this.begun) this.finish(); else seen.observe(this); }
 size(w, h) { this.d = Math.min(2, devicePixelRatio || 1); this.cv.width = Math.round(w * this.d); this.cv.height = Math.round(h * this.d); this.cv.style.height = h + 'px'; this.g = this.cv.getContext('2d'); }
 finish() { this.g.clearRect(0, 0, this.cv.width, this.cv.height); this.passes.forEach(p => lay(this.g, p, 0, p.runs.length)); }
 start() {
  if (this.begun) return;
  // if the intro film is still covering the page, wait for it to finish
  const film = [...document.querySelectorAll('#portal,#newyear')].find(f => !f.hidden && !f.classList.contains('leave') && !f.contains(this)); if (film) return void setTimeout(() => this.isConnected && this.start(), 150);
  this.begun = true; if (calm.matches || this.hasAttribute('still')) return this.finish();
  const total = this.passes.reduce((s, p) => s + p.runs.length, 0), ms = +this.getAttribute('ms') || 1500; let t0, done = 0;
  const tick = now => { t0 = t0 ?? now; const goal = Math.min(total, total * (now - t0) / ms); let at = 0;
   for (const p of this.passes) { const n = p.runs.length, a = Math.max(0, Math.floor(done) - at), b = Math.min(n, Math.floor(goal) - at); if (b > a) lay(this.g, p, a, b); at += n; if (at > goal) break; }
   done = goal; if (done < total) this.raf = requestAnimationFrame(tick); };
  this.raf = requestAnimationFrame(tick);
 }
}
customElements.define('crayon-text', class extends Crayon {
 plan(W) {
  const small = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches, lines = (small && this.getAttribute('lines-small') || this.getAttribute('lines') || this.textContent).toUpperCase().replace(/[‘’]/g, "'").replace(/…/g, '...').split('|').map(l => l.trim());
  if (!lines.join('').trim()) { this.passes = []; return this.size(W, 1); }
  const palette = (this.getAttribute('colors') || KID.join()).split(',').map(c => WAX[c.trim()] || c.trim()), boost = +this.getAttribute('last') || 1, tall = +this.getAttribute('max') || 1e4, gap = .2, space = .42;
  const width = l => [...l].reduce((s, ch) => s + (ch === ' ' ? space : (ABC[ch] || ABC['-'])[0] + gap), -gap) + .2;
  const H = lines.map((l, i) => Math.min(tall, W / width(l), i ? W / width(lines[0]) * boost : 1e9)), pad = H[0] * .1, lead = 1.3;
  const total = H.reduce((s, h, i) => s + h * (i < H.length - 1 ? lead : 1), 0) + pad * 3; this.size(W, total);
  const r = rng(+this.getAttribute('seed') || 5), d = this.d; let y = pad * 1.5, n = 0; this.passes = [];
  lines.forEach((l, i) => { const h = H[i]; let x = h * .1;
   for (const ch of l) { if (ch === ' ') { x += space * h; continue; } const g = ABC[ch] || ABC['-'], s = h * (.93 + r() * .1), up = (r() - .5) * h * .1, turn = (r() - .5) * .12, color = palette[n++ % palette.length], cx = x + g[0] * h / 2, cy = y + h / 2, tiny = h < 30, tip = Math.max(tiny ? 2.3 : 3, h * .098) * d;
    for (const st of g.slice(1)) { const pts = trace(st, x, y + up + (h - s) / 2, s, 1.6).map(([a, b]) => { const u = a - cx, v = b - cy; return [(cx + u - v * turn) * d, (cy + v + u * turn) * d]; });
     // over it once, then again, then again a little off
     this.passes.push(pass(pts, tip, color, r, tip * .3, tiny ? .95 : .8)); this.passes.push(pass(pts.slice().reverse(), tip, color, r, tip * (tiny ? .35 : .62), tiny ? .9 : .68)); if (h > 40) this.passes.push(pass(pts, tip * .8, color, r, tip * .95, .5)); }
    x += (g[0] + gap) * h; }
   y += h * lead; });
 }
});
customElements.define('crayon-line', class extends Crayon {
 plan(W) {
  const h = 24, d = (this.size(W, h), this.d), r = rng(+this.getAttribute('seed') || 3), color = WAX[this.getAttribute('color')] || this.getAttribute('color') || WAX.ink, slow = wobble(r, 210), mid = wobble(r, 64), quick = wobble(r, 19), pts = [];
  for (let x = 4 + r() * 5, end = W - 4 - r() * 9; x < end; x += 1.6) pts.push([x * d, (h / 2 + slow(1.6) * 4.4 + mid(1.6) * 3.1 + quick(1.6) * 1.1) * d]);
  const n = pts.length, a = n * (.08 + r() * .2) | 0; this.passes = [pass(pts, 4.6 * d, color, r, d * .6, .74), pass(pts.slice(a, a + n * (.3 + r() * .25) | 0).reverse(), 3.8 * d, color, r, d * 2.2, .58)];
 }
});
customElements.define('crayon-doodle', class extends Crayon {
 plan(W) {
  const D = DOODLES[this.getAttribute('name')]; this.passes = []; if (!D) return this.size(1, 1); const k = W / D.w, d = (this.size(W, D.h * k + 4), this.d), r = rng(+this.getAttribute('seed') || 9), tip = (+this.getAttribute('tip') || Math.max(2.6, Math.min(8, k * D.w * .046))) * d;
  for (const [c, ...s] of D.strokes) { const pts = trace(s, 0, 2, k, 1.6).map(p => [p[0] * d, p[1] * d]); const own = WAX[this.getAttribute('color')] || WAX[c]; this.passes.push(pass(pts, tip, own, r, tip * .45, .76), pass(pts.slice().reverse(), tip * .8, own, r, tip * .8, .5)); }
 }
});
// One long line. At t = 0 it's a knot; as t goes to 1 the same line comes undone and turns out to be a rocket.
const SHIP = [
 ['ink',1,.5,.02,.37,.13,.3,.32,.28,.55,.33,.79],['ink',0,.33,.79,.67,.79],['ink',1,.67,.79,.72,.55,.7,.32,.63,.13,.5,.02],
 ['red',0,.5,.05,.43,.13,.57,.11,.4,.17,.61,.155,.375,.21,.635,.2,.355,.255,.65,.245,.35,.29,.66,.285],
 ['blue',1,.5,.35,.42,.38,.4,.45,.44,.52,.53,.53,.59,.47,.58,.39,.5,.35],['blue',0,.44,.42,.54,.38,.43,.47,.57,.42,.46,.5,.57,.47],
 ['gold',0,.31,.6,.35,.69,.4,.6,.45,.69,.5,.6,.55,.69,.6,.6,.65,.69,.69,.6],['pink',0,.32,.74,.68,.735],
 ['green',0,.29,.55,.12,.76,.1,.9,.32,.78],['green',0,.27,.61,.15,.77,.29,.66,.13,.85,.31,.71,.17,.86,.32,.76],
 ['green',0,.71,.55,.88,.76,.9,.9,.68,.78],['green',0,.73,.61,.85,.77,.71,.66,.87,.85,.69,.71,.83,.86,.68,.76],
 ['orange',0,.36,.82,.33,.95,.41,.86,.43,1.02,.49,.87,.52,1.04,.56,.86,.61,.99,.6,.85,.68,.94,.64,.82],['gold',0,.42,.83,.44,.92,.49,.84,.52,.94,.56,.84,.58,.9]
];
customElements.define('crayon-tangle', class extends Crayon {
 get t() { return this.at || 0; }
 set t(v) { this.at = Math.max(0, Math.min(1, v)); if (!this.lines) return; this.pose(); if (this.begun) { cancelAnimationFrame(this.raf); this.finish(); } }
 plan(W) {
  this.size(W, W * 1.06); const d = this.d, R = W * d, gap = 3 * d, L = SHIP.map(([c, ...s]) => ({ c, end: trace(s, 0, 0, R, gap) })), n = L.reduce((k, l) => k + l.end.length, 0); let i = 0;
  // where each bit of the line sits in the knot
  const knot = u => { const w = u * 11.4; return [(.5 + .4 * (.7 * Math.sin(5.1 * w + .4) + .3 * Math.sin(1.73 * w + 2))) * R, (.54 + .43 * (.7 * Math.sin(4.3 * w + 1.9) + .3 * Math.sin(2.31 * w))) * R]; };
  this.lines = L.map(l => ({ c: l.c, pts: l.end.map(p => { const u = i++ / n; return [knot(u), p, u]; }) })); this.pose();
 }
 pose() {
  const r = rng(6), tip = Math.max(5, this.offsetWidth * .019) * this.d, t = this.t; this.passes = [];
  for (const l of this.lines) { const pts = l.pts.map(([a, b, u]) => { let k = Math.max(0, Math.min(1, t * 1.7 - u * .7)); k = k * k * (3 - 2 * k); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; });
   this.passes.push(pass(pts, tip, WAX[l.c], r, tip * .35, .8), pass(pts, tip * .85, WAX[l.c], r, tip * .75, .55)); }
 }
});
const css = document.createElement('style');
css.textContent = `crayon-text,crayon-line,crayon-doodle,crayon-tangle{display:block;position:relative;line-height:0;font-size:0;letter-spacing:0;color:transparent;user-select:none;-webkit-user-select:none}
crayon-text canvas,crayon-line canvas,crayon-doodle canvas,crayon-tangle canvas{display:block;width:100%;pointer-events:none}crayon-text{white-space:nowrap;overflow:clip;overflow-clip-margin:20px}crayon-line{height:24px;width:auto}`;
document.head.append(css);
})();
