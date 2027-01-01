// Happy New Year: crayon fireworks on dark paper when someone opens the front page.
// It turns itself off after January 7. To take it down sooner, delete the line in index.html that loads it.
// To look at it any time: provolve.net/?newyear
(() => {
const now = new Date(), asked = /[?&]newyear\b/.test(location.search);
const week = now >= new Date(2026, 11, 31) && now < new Date(2027, 0, 8);
if (!asked && (!week || location.hash) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const css = document.createElement('style');
css.textContent = `#newyear{position:fixed;inset:0;z-index:1300;overflow:hidden;background:#1c2857 url(/toybox/paper.jpg) center/520px;background-blend-mode:multiply;color:#fbf5ea;clip-path:circle(150vmax);transition:clip-path .7s cubic-bezier(.65,0,.2,1);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
#newyear.leave{clip-path:circle(0 at 73% 49%);pointer-events:none}
#newyear>canvas{position:absolute;inset:0;width:100%;height:100%}
#newyear .wish{position:absolute;left:50%;top:13%;width:min(66vw,74vh);transform:translateX(-50%)}
#newyear .hill{position:absolute;left:-2%;bottom:7vh;width:104%;height:min(13vw,15vh);overflow:hidden;display:flex;align-items:flex-end}
#newyear .hill crayon-doodle{flex:none;width:max(100%,1000px)}
#newyear img{position:absolute;left:50%;bottom:8.5vh;height:min(27vh,46vw);transform:translateX(-50%);filter:brightness(.86) drop-shadow(0 7px 6px #0008)}
#newyear span{position:absolute;left:5vw;bottom:3vh;font:italic 19px Schola,Georgia,serif;text-shadow:0 1px 4px #0009}
#newyear button{position:absolute;right:4vw;bottom:calc(3vh - 12px);min-height:44px;padding:8px 4px;font:700 19px Schola,Georgia,serif;text-shadow:0 1px 4px #0009;text-decoration:underline;text-underline-offset:5px}
@media(max-width:760px),(max-aspect-ratio:4/5){#newyear .wish{width:86vw;top:17%}#newyear.leave{clip-path:circle(0 at 50% 56%)}#newyear span,#newyear button{font-size:17px}#newyear img{height:min(24vh,46vw)}}`;
document.head.append(css);

const sky = document.createElement('div');
sky.id = 'newyear';
sky.innerHTML = `<canvas aria-hidden="true"></canvas>
<crayon-text class="wish" role="img" aria-label="Happy New Year 2027" lines="Happy New|Year 2027" lines-small="Happy|New Year|2027" colors="gold,peach,white,lime,sky,pink,gold,orange,white" seed="27" ms="1700">Happy New Year 2027</crayon-text>
<div class="hill"><crayon-doodle name="grass" tip="8" still></crayon-doodle></div>
<img src="/images/zoe-and-holly.webp" alt="" draggable="false">
<span>Tap the sky.</span><button type="button">go in →</button>`;
document.body.append(sky);

const canvas = sky.querySelector('canvas'), g = canvas.getContext('2d'), COLORS = ['gold', 'pink', 'sky', 'lime', 'orange', 'white', 'red', 'peach'];
let W, H, d, shots = [], raf = 0, bye = 0, count = 0, left = false;
function fit() { d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; }
fit(); addEventListener('resize', fit);

// One rocket: a wobbly line going up, then streaks that fly out, slow down in the air and start to fall.
function launch(x, y, size) {
 const { pass, rng, wobble, WAX } = Crayons, r = rng(++count * 97 + 5), a = COLORS[count % COLORS.length], b = COLORS[(count + 3) % COLORS.length], tip = Math.max(4, size * .05) * d;
 const from = x + (W / 2 - x) * .35, bottom = H * .9, sway = wobble(r, 60), up = [];
 for (let i = 0; i <= 46; i++) { const k = i / 46; up.push([(from + (x - from) * k + sway(8) * 5) * d, (bottom + (y - bottom) * (1 - (1 - k) ** 2)) * d]); }
 const parts = [{ p: pass(up, tip * .6, WAX.orange, r, tip * .3, .5), at: 0, last: .62 }], n = 13 + Math.floor(r() * 5), turn = r() * 6.3;
 const ring = (count, reach, color, start) => { for (let i = 0; i < count; i++) {
  const angle = turn + i / count * 2 * Math.PI + (r() - .5) * .16, v = reach * (.86 + r() * .28), pts = [];
  for (let j = 3; j <= 36; j++) { const t = j / 36 * 1.25, out = v * (1 - Math.exp(-2.9 * t)); pts.push([(x + Math.cos(angle) * out) * d, (y + Math.sin(angle) * out + reach * .17 * t * t) * d]); }
  parts.push({ p: pass(pts, tip, WAX[color], r, tip * .35, .82), at: start, last: .95 }, { p: pass(pts.slice(8), tip * .8, WAX[color], r, tip * .8, .55), at: start + .08, last: .95 }); } };
 ring(n, size, a, .6); ring(Math.round(n * .6), size * .55, b, .66);
 parts.forEach(q => q.done = 0);
 shots.push({ t0: performance.now(), parts });
 if (!raf) raf = requestAnimationFrame(draw);
}
function draw(t) {
 for (const s of shots) for (const q of s.parts) { const n = q.p.runs.length, k = Math.max(0, Math.min(1, ((t - s.t0) / 1000 - q.at) / q.last)), to = Math.floor(n * (1 - (1 - k) ** 1.9)); if (to > q.done) { Crayons.lay(g, q.p, q.done, to); q.done = to; } }
 shots = shots.filter(s => s.parts.some(q => q.done < q.p.runs.length));
 raf = shots.length ? requestAnimationFrame(draw) : 0;
}

function go() { if (left) return; left = true; clearTimeout(bye); sky.classList.add('leave'); setTimeout(() => { cancelAnimationFrame(raf); removeEventListener('resize', fit); sky.remove(); css.remove(); }, 750); }
const stay = ms => { clearTimeout(bye); bye = setTimeout(go, ms); };
stay(8000); // if the crayons never load, the page still opens
customElements.whenDefined('crayon-text').then(() => {
 if (left) return;
 const tall = W < H * .8, s = Math.min(W, H) * (tall ? .25 : .2);
 const plan = tall ? [[.2, .57, .85], [.8, .6, 1], [.14, .08, .6], [.53, .5, .6], [.84, .09, .62]] : [[.13, .33, .82], [.87, .3, 1], [.27, .62, .82], [.75, .63, 1], [.06, .68, .8], [.95, .62, .9]];
 plan.forEach(([x, y, k], i) => setTimeout(() => { if (!left) launch(x * W, y * H, s * k); }, 250 + i * 520));
 stay(6200);
});
let down = null;
sky.addEventListener('pointerdown', e => { down = e.target.closest('button') ? null : [e.clientX, e.clientY]; });
sky.addEventListener('pointerup', e => { if (!down || left || !window.Crayons) return; const moved = Math.abs(e.clientY - down[1]); down = null; if (moved > 40) return go(); launch(e.clientX, Math.min(e.clientY, H * .78), Math.min(W, H) * (.13 + Math.random() * .09)); stay(3800); });
sky.addEventListener('wheel', go, { passive: true });
sky.querySelector('button').onclick = go;
addEventListener('keydown', go, { once: true });
})();
