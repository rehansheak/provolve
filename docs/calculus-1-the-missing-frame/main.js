import { $, calm, clamp, mix, INK, RED, GOLD, flat, line, wire, bead, hand, choose } from '../toybox/toy.js';

{ const v = $('cut'); if (calm) { v.autoplay = false; v.pause(); } $('again').onclick = () => { v.currentTime = 0; v.play().catch(() => {}); }; }

// ---------- the film ----------
// One big picture holds every frame of the ride: 41 of them, one for each twentieth of a second,
// from 1 second to 3 seconds. Frame 20 is the mailbox. The last picture is the one with the mustache.
const FW = 560, FH = 315, COLS = 8, MUST = 41, GAP = 20;
const sheet = new Image(), burnt = new Image(); sheet.src = 'ride.jpg'; burnt.src = 'burn.png';
const grain = document.createElement('canvas'); grain.width = grain.height = 220;
{ const g = grain.getContext('2d'), d = g.createImageData(220, 220); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); }
const frame = (g, k, x, y, w) => { if (sheet.complete && sheet.naturalWidth) g.drawImage(sheet, k % COLS * FW, Math.floor(k / COLS) * FH, FW, FH, x, y, w, w * FH / FW); };
const burn = (g, x, y, w) => { if (burnt.complete && burnt.naturalWidth) g.drawImage(burnt, x, y, w, w * FH / FW); };
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// the same picture with the light of a projector: it flickers, and there's dirt on it
const screen = (g, x, y, w, now, draw) => {
  const h = w * FH / FW; g.save(); box(g, x, y, w, h, 10); g.clip(); g.fillStyle = '#17110c'; g.fillRect(x, y, w, h); draw();
  g.globalCompositeOperation = 'overlay'; const f = calm ? 0 : Math.floor(now * 12); for (let i = 0; i < w; i += 220) for (let j = 0; j < h; j += 220) g.drawImage(grain, x + i - (f * 37) % 60, y + j - (f * 53) % 60);
  g.globalCompositeOperation = 'source-over'; const v = g.createRadialGradient(x + w / 2, y + h / 2, h * .45, x + w / 2, y + h / 2, w * .62); v.addColorStop(0, '#0000'); v.addColorStop(1, '#0009'); g.fillStyle = v; g.fillRect(x, y, w, h);
  if (!calm) { g.fillStyle = `rgba(0,0,0,${.05 + .05 * Math.sin(f * 2.3)})`; g.fillRect(x, y, w, h); } g.restore();
};
const tape = (g, x, y, w, h, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#e9d9b0cc'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#ffffff30'; for (let i = -w / 2; i < w / 2; i += 5) g.fillRect(i, -h / 2, 1.5, h); g.restore(); };
const REEL = Array.from({ length: 21 }, (_, i) => i * 2);                  // ten frames a second

// ---------- 1. put her back ----------
{
  let touched = false, play = -1, clock = 0;
  const pick = () => Math.round(10 + $('fr').value / 1000 * 20);
  const talk = () => {
    const k = pick(), d = k - GAP;
    $('fs').textContent = !touched ? 'Where was she?' : Math.abs(d) <= 1 ? 'That’s it. Right at the mailbox.' : d < 0 ? (d < -5 ? 'Way too early. She was past that already.' : 'A little early. Check the frame under it.') : d > 5 ? 'Way too late. She hasn’t gotten there yet.' : 'A little late. Check the frame above it.';
  };
  const wide = W => Math.min(W * .8, 400);
  flat('fix', W => { const w = wide(W); return w * FH / FW * 3 + 104; }, (g, W, H, dt, now) => {
    g.clearRect(0, 0, W, H); const w = wide(W), h = w * FH / FW, x = (W - w) / 2, side = Math.max(20, w * .075), mid = H / 2 - h / 2, step = h + 12;
    // film stock with holes down both sides
    g.save(); g.shadowColor = '#0006'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = '#1b130d'; g.fillRect(x - side - 4, 0, w + 2 * side + 8, H); g.restore();
    g.fillStyle = '#f3f1ec'; const p = step / 6; for (let y = mid - step * 2 + p * .2; y < H; y += p) for (const q of [x - side + side * .1, x + w + side * .18]) { box(g, q, y, side * .68, p * .56, 3); g.fill(); }
    for (const [i, k] of [[-2, 12], [-1, 16], [1, 24], [2, 28]]) { g.save(); box(g, x, mid + step * i, w, h, 4); g.clip(); frame(g, k, x, mid + step * i, w); g.restore(); }
    g.save(); box(g, x, mid, w, h, 4); g.clip(); g.fillStyle = '#3a2413'; g.fillRect(x, mid, w, h); frame(g, 4, x, mid, w); burn(g, x, mid, w); g.restore();
    if (touched) { g.save(); g.translate(W / 2, mid + h / 2); g.rotate(-.012); g.shadowColor = '#0008'; g.shadowBlur = 10; frame(g, pick(), -w / 2, -h / 2, w); g.restore(); for (const [a, b, r] of [[-1, -1, -.7], [1, -1, .7], [-1, 1, .7], [1, 1, -.7]]) tape(g, W / 2 + a * (w / 2 - 5), mid + h / 2 + b * (h / 2 - 5), w * .15, 17, r); }
    if (play >= 0) {
      clock += dt; const n = Math.floor(clock * 10); play = n; g.fillStyle = '#f3f1ecf2'; g.fillRect(0, 0, W, H);
      const big = Math.min(W, 720), k = REEL[Math.min(n, 20)]; screen(g, (W - big) / 2, (H - big * FH / FW) / 2, big, now, () => { if (k === GAP && !touched) { frame(g, 4, (W - big) / 2, (H - big * FH / FW) / 2, big); burn(g, (W - big) / 2, (H - big * FH / FW) / 2, big); } else frame(g, k === GAP ? pick() : k, (W - big) / 2, (H - big * FH / FW) / 2, big); });
      if (n > 27) { play = -1; $('fp').disabled = false; const d = Math.abs(pick() - GAP); if (!touched) talk(); else $('fs').textContent = d <= 1 ? 'Smooth. You’d never know that it burned.' : 'Did you see her twitch? She isn’t in the right place yet.'; }
    }
  });
  $('fr').addEventListener('input', () => { touched = true; talk(); });
  $('fp').onclick = () => { play = 0; clock = 0; $('fp').disabled = true; };
}

// ---------- 2. three broken films ----------
{
  let kind = 'hole', clock = 0; const HOLD = 7;
  flat('three', W => { const w = Math.min(W, 760); return w * FH / FW + 26 + Math.min(W, 640) / 5 * FH / FW + 34; }, (g, W, H, dt, now) => {
    clock += dt; g.clearRect(0, 0, W, H); const w = Math.min(W, 760), x = (W - w) / 2, h = w * FH / FW, n = Math.floor(clock * (calm ? 3 : 10)) % (21 + HOLD), k = REEL[Math.min(n, 20)];
    const show = (k, x, y, w) => { if (k === GAP) { if (kind === 'must') frame(g, MUST, x, y, w); else { frame(g, 4, x, y, w); burn(g, x, y, w); } } else frame(g, kind === 'jump' && k > GAP ? Math.min(40, k + 10) : k, x, y, w); };
    screen(g, x, 0, w, now, () => show(k, x, 0, w));
    // the frames on both sides of the gap
    const sw = Math.min(W, 640), sx = (W - sw) / 2, y = h + 26, c = (sw - 24) / 5, t = c - 6, th = t * FH / FW; g.fillStyle = '#1b130d'; box(g, sx, y, sw, th + 32, 4); g.fill();
    g.fillStyle = '#f3f1ec'; for (let i = sx + 9; i < sx + sw - 12; i += 19) for (const q of [y + 5, y + th + 21]) { box(g, i, q, 10, 6, 2); g.fill(); }
    [16, 18, 20, 22, 24].forEach((q, i) => { const a = sx + 15 + i * c; show(q, a, y + 16, t); if (q === k || (n > 20 && 0)) { g.strokeStyle = GOLD; g.lineWidth = 3; g.strokeRect(a, y + 16, t, th); } });
  });
  const SAY = { hole: ['at the mailbox', 'at the mailbox', 'The limit: <b>at the mailbox</b>'], must: ['at the mailbox', 'at the mailbox', 'The limit: <b>at the mailbox</b>, mustache or not'], jump: ['at the mailbox', '11 feet past it', 'The limit: <b>there isn’t one</b>'] };
  choose('.kind', v => { kind = v; clock = 0; const s = SAY[v]; $('tt').innerHTML = `<span>Frames before: <b>${s[0]}</b></span> <span>Frames after: <b>${s[1]}</b></span><br><span>${s[2]}</span>`; })('hole');
}

// ---------- 3. bring the second frame closer ----------
{
  const gap = () => { const u = $('sr').value / 1000; return Math.abs(u) < .022 ? 0 : Math.sign(u) * Math.abs(u) ** 2.6; };
  flat('squeeze', W => Math.min(W, 720) * FH / FW + 6, (g, W, H, dt, now) => {
    g.clearRect(0, 0, W, H); const w = Math.min(W, 720), x = (W - w) / 2, h = gap(), k = clamp(Math.round(GAP + h * 20), 0, 40);
    screen(g, x, 0, w, now, () => { if (!h) { frame(g, 4, x, 0, w); burn(g, x, 0, w); return; } frame(g, GAP, x, 0, w); g.save(); g.globalAlpha = .5; frame(g, k, x, 0, w); g.restore(); });
    const d = 20 * h + 5 * h * h, a = Math.abs(h), dig = a >= .1 ? 2 : a >= .01 ? 3 : a >= .001 ? 4 : 5;
    $('st').innerHTML = h ? `<span>The second frame is <b>${a.toFixed(dig)}</b> seconds ${h > 0 ? 'after' : 'before'} the mailbox</span><br><span><b>${Math.abs(d).toFixed(dig)}</b> feet ÷ <b>${a.toFixed(dig)}</b> seconds</span> <span>= <b>${(d / h).toFixed(a >= .1 ? 1 : a >= .002 ? 2 : 3)}</b> feet per second</span>` : '<span>Both frames are the mailbox</span><br><span><b>0</b> feet ÷ <b>0</b> seconds</span> <span>= burned</span>';
  });
  flat('plot', W => clamp(W * .34, 190, 270), (g, W, H) => {
    g.clearRect(0, 0, W, H); const L = Math.max(52, W * .12), R = W - Math.max(26, W * .1), y0 = 30, y1 = H - 40, X = q => mix(L, R, (q + 1) / 2), Y = v => mix(y1, y0, (v - 14) / 12), h = gap();
    for (const q of [15, 20, 25]) { line(g, [[L, Y(q)], [R, Y(q)]], q === 20 ? '#00000040' : '#0000001c', 1); hand(g, String(q), L - 12, Y(q), 21, 'right'); }
    hand(g, 'feet per second', L - 34, 11, 20, 'left'); hand(g, 'before', L, H - 14, 21, 'left'); hand(g, 'the mailbox', X(0), H - 14, 21); hand(g, 'after', R, H - 14, 21, 'right');
    line(g, [[X(0), y0 - 4], [X(0), y1 + 6]], '#00000030', 1, [3, 5]); const e = 15 / (R - L) * 2; wire(g, [[X(-1), Y(15)], [X(-e), Y(20 - 5 * e)]], 6); wire(g, [[X(e), Y(20 + 5 * e)], [X(1), Y(25)]], 6);
    const c = g.createRadialGradient(X(0), Y(20), 5, X(0), Y(20), 17); c.addColorStop(0, '#fffaf0'); c.addColorStop(.45, '#fffaf0'); c.addColorStop(.62, '#e08a3a'); c.addColorStop(.85, '#5a2a0c'); c.addColorStop(1, '#5a2a0c00'); g.fillStyle = c; g.beginPath(); g.arc(X(0), Y(20), 17, 0, 7); g.fill();
    if (h) bead(g, X(h), Y(20 + 5 * h), Math.abs(h) < .05 ? 9 : 13); if (h && Math.abs(h) < .06) hand(g, 'heading for 20', X(0) + 26, Y(20) + 27, 26, 'left', RED);
  });
}

// ---------- 4. five films in disguise ----------
{
  const Q = [
    { q: 'A machine turns one number into another. Feed it numbers close to 3, and this is what comes out. Feed it exactly 3, and it says 100. What’s the limit as you get close to 3?',
      film: ['5.9', '5.99', '*100', '6.01', '6.1'], a: ['100', '6', 'There isn’t one'], ok: 1, show: true,
      yes: 'The 100 is the mustache. Somebody taped it in. The neighbors on both sides are heading for 6.', no: 'Look at what’s sitting in the gap. The 100 is the mustache. The limit only listens to the neighbors, and on both sides they’re heading for 6.' },
    { q: 'What’s the limit of (x² − 9) ÷ (x − 3) as x gets close to 3?', film: ['5.9', '5.99', '?', '6.01', '6.1'], a: ['6', '0', 'There isn’t one, because it’s 0 ÷ 0'], ok: 0,
      yes: 'Yes. And look at the strip: it’s the first question again, wearing algebra. x² − 9 is (x − 3)(x + 3), so the part that burns the film cancels, and x + 3 is left. At 3, that’s 6.', no: '0 ÷ 0 doesn’t mean that there’s no answer. It means that this frame is burned, so go ask the neighbors. x² − 9 is (x − 3)(x + 3), so the part that burns cancels, and x + 3 is left. That heads for 6. It’s the first question again, wearing algebra.' },
    { q: 'A parking garage charges $5 for anything up to an hour, and $8 for anything over. What’s the limit of the price as your time gets close to one hour?', film: ['$5', '$5', '$5', '$8', '$8'], a: ['$5', '$8', 'There isn’t one'], ok: 2,
      yes: 'It’s the jump. A minute before, it’s $5. A minute after, it’s $8. The two sides don’t agree, so there’s no limit, even though the garage will happily tell you a price.', no: 'The garage does have a price at exactly one hour, but that’s just what’s in the frame. A minute before, it’s $5. A minute after, it’s $8. The two sides don’t agree. It’s the jump, so there’s no limit.' },
    { q: 'Same hill, same bike. After t seconds she’s rolled 5 × t × t feet. How fast is she going at exactly 3 seconds?', film: ['29.5', '29.95', '?', '30.05', '30.5'], a: ['15 feet per second', '45 feet per second', '30 feet per second'], ok: 2,
      yes: 'You found a derivative. A moment h later, she’s gone 30h + 5h² more feet. Divide by h and you get 30 + 5h, and that heads for 30.', no: '45 is how far she’s gone, and 15 is her average since the top. You want the missing frame. A moment h later, she’s gone 30h + 5h² more feet. Divide by h and you get 30 + 5h, and that heads for 30.' },
    { q: 'You eat half of a pizza. Then you eat half of what’s left, then half of what’s left of that, and you never stop. What’s the limit of how much you’ve eaten?', film: ['1/2', '3/4', '7/8', '15/16', '?'], a: ['The whole pizza', 'There isn’t one, because you never finish', '15/16 of the pizza'], ok: 0,
      yes: 'The missing frame is at the end this time, so it only has neighbors on one side. You never take the last bite. But nobody asked where you stop. They asked where you’re heading.', no: 'You’re right that you never finish. But a limit doesn’t ask where you stop. It asks where you’re heading, and that’s the whole pizza. The missing frame is just at the end of the film this time.' },
  ];
  const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; };
  const strip = f => { const s = el('div', 'strip'); f.forEach(v => { const gone = v === '?' || v[0] === '*'; s.append(el('span', gone ? 'gone' : '', v.replace('*', ''))); }); return s; };
  let done = 0, right = 0;
  Q.forEach((q, i) => {
    const box = el('div', 'q'), ask = el('p'), opts = el('div', 'opts'), back = el('div', 'back'); back.setAttribute('aria-live', 'polite');
    ask.append(el('b', '', `${i + 1}. `), q.q); box.append(ask); let film = null; const reveal = () => { if (!film) { film = strip(q.film); opts.before(film); film.style.margin = '0 0 1em'; hint?.remove(); } };
    let hint = null; if (!q.show) { hint = el('button', 'hint', 'Show me the film'); hint.type = 'button'; hint.onclick = reveal; }
    q.a.forEach((t, k) => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => {
      reveal(); [...opts.children].forEach((o, n) => { o.disabled = true; if (n === q.ok) o.className = 'yes'; else if (n === k) o.className = 'no'; });
      back.append(el('p', '', (k === q.ok ? '' : 'Not this time. ') + (k === q.ok ? q.yes : q.no))); done++; if (k === q.ok) right++;
      if (done === Q.length) $('score').textContent = right === 5 ? 'Five out of five. Holly nodded. That’s as good as it gets.' : right >= 3 ? `${right} out of 5. Zoe says that’s basically all of them.` : `${right} out of 5. Go play with the three films again. It’ll click.`;
    }; opts.append(b); });
    box.append(opts); if (hint) box.append(hint); if (q.show) reveal(); box.append(back); $('quiz').append(box);
  });
}
