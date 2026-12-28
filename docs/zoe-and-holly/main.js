import { T, $, V, M, calm, clamp, mix, add, rod, ball, slab, pic, zoe, holly, stage, put } from '../toybox/toy.js';

// ---------- the opening film plays once, and again if you ask ----------
{
  const v = $('cut');
  if (calm) { v.autoplay = false; v.pause(); }
  $('again').onclick = () => { v.currentTime = 0; v.play().catch(() => {}); };
}

// ---------- the mail ----------
// Everything is in years and light-years, seen from home. The ship does 0.8 light-years a year.
{
  const FAST = .8, FAR = 4, END = 10;
  const ship = t => t < 5 ? FAST * t : 2 * FAR - FAST * t;             // how far from home
  const hers = t => t * .6;                                          // years on Zoe's own watch
  const meets = sent => { const out = sent / (1 - FAST); return out <= 5 ? out : (8 + sent) / 1.8; }; // when a letter catches her
  const X = d => -5.6 + d * 2.8, Y = 1.75, LETTERS = [];
  for (let m = 1; m < 120; m++) LETTERS.push({ sent: m / 12, got: meets(m / 12) });
  let t = 0, run = !calm, hold = 0, was = -1, R, Z, flame, env, last = 0, pop = 0;
  const st = stage('mail', w => clamp(w * .4, 220, 370), w => ({ width: w > 560 ? 15.5 : 14.2, look: V(.1, 1.75), dir: V(0, 2.6, 15) }), (dt, now) => {
    if (run) { if (t >= END) { hold += dt; if (hold > 2.5) { run = false; label(); } } else { t = Math.min(END, t + dt * .62); } $('mr').value = t / END * 1000; }
    const x = X(ship(t)), back = t >= 5; R.position.set(x, Y + (calm ? 0 : Math.sin(now * 2) * .03), .2); R.rotation.y += ((back ? Math.PI : 0) - R.rotation.y) * Math.min(1, dt * 7); Z.rotation.y = .7 + R.rotation.y / Math.PI * 1.75;
    flame.scale.y = .8 + .35 * Math.sin(now * 37); flame.visible = t > 0 && t < END;
    let i = 0, got = 0; const m4 = new T.Matrix4(), q = new T.Quaternion(), s1 = V(1, 1, 1);
    for (const [n, l] of LETTERS.entries()) { if (l.got <= t) got++; else if (l.sent <= t && n % 2) { q.setFromEuler(new T.Euler(.25, 0, Math.sin(l.sent * 40) * .16)); m4.compose(V(X(t - l.sent), Y + .06 * Math.sin(l.sent * 23), .2), q, s1); env.setMatrixAt(i, m4); edge.setMatrixAt(i++, m4); } }
    env.count = edge.count = i; env.instanceMatrix.needsUpdate = edge.instanceMatrix.needsUpdate = true;
    if (got !== last) { if (got > last) pop = 1; last = got; } pop = Math.max(0, pop - dt * 5); Z.scale.setScalar(.62 * (1 + pop * .12));
    const newest = got ? LETTERS[got - 1].sent : 0, yr = n => n.toFixed(1);
    $('mt').innerHTML = `<span>Holly has lived <b>${yr(t)}</b> years,</span> <span>Zoe has lived <b>${yr(hers(t))}</b></span><br><span>Her newest letter is <b>${yr(Math.max(0, t - newest))}</b> years old</span>`;
    const w = t >= END ? 'Home.' : t > 6.02 ? 'Coming back: a letter every ten days.' : t >= 5 ? 'She turns around.' : t > .3 ? 'Going out: a letter every three months.' : '';
    if (was !== w) { was = w; $('mw').textContent = w; }
    put($('mh'), V(X(0), 3.75), st); put($('ms'), V(X(4), 3.75), st);
  }, 9);
  // home, with Holly on top of it
  const e = add(st.s, new T.SphereGeometry(.85, 64, 40), new T.MeshStandardMaterial({ map: pic('earth.jpg'), roughness: .45 }), X(0) - .5, 1.3); e.rotation.set(.35, 2.9, 0);
  const H = holly(.62); H.position.set(X(0) - .5, 2.12, 0); H.rotation.y = .5; st.s.add(H); rod(st.s, V(X(0) - .5, 0), V(X(0) - .5, .6), .06, M.brass); add(st.s, slab(1.3, .16, .9, .2), M.wood, X(0) - .5, .08);
  // the star
  const sx = X(4) + .85; ball(st.s, M.yellow, .7, sx, 1.75); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = add(st.s, new T.ConeGeometry(.1, .34, 16), M.yellow, sx + .82 * Math.cos(a), 1.75 + .82 * Math.sin(a)); r.rotation.z = a - Math.PI / 2; } rod(st.s, V(sx, 0), V(sx, 1.1), .06, M.brass); add(st.s, slab(1.3, .16, .9, .2), M.wood, sx, .08);
  rod(st.s, V(X(0) + .3, Y - .02, -.35), V(X(4), Y - .02, -.35), .025, M.wire);
  // the ship, with Zoe riding it
  R = new T.Group(); const hull = add(R, new T.LatheGeometry(new T.SplineCurve([[.001, -.75], [.2, -.72], [.3, -.3], [.27, .25], [.13, .65], [.001, .85]].map(p => new T.Vector2(...p))).getPoints(40), 40), M.white); hull.rotation.z = -Math.PI / 2;
  const band = add(R, new T.CylinderGeometry(.305, .305, .12, 40), M.red, -.25); band.rotation.z = Math.PI / 2; for (const a of [1, -1]) { const f = add(R, new T.BoxGeometry(.4, .06, .34), M.red, -.6, 0, a * .3); f.rotation.y = a * .5; }
  Z = zoe(.62); Z.position.set(-.02, .24, 0); Z.rotation.y = .7; R.add(Z); flame = add(R, new T.ConeGeometry(.13, .55, 16), M.flame, -1.02); flame.rotation.z = Math.PI / 2; st.s.add(R);
  env = new T.InstancedMesh(new T.BoxGeometry(.27, .18, .025), new T.MeshStandardMaterial({ color: '#fbf8f0', roughness: .8 }), 130); const edge = new T.InstancedMesh(new T.BoxGeometry(.292, .202, .02), new T.MeshStandardMaterial({ color: '#8d8372', roughness: .9 }), 130);
  for (const m of [env, edge]) { m.frustumCulled = false; m.castShadow = m === env; st.s.add(m); }
  const label = () => { $('mp').textContent = run ? 'pause' : t >= END ? 'play it again' : 'play'; };
  $('mr').addEventListener('input', () => { run = false; hold = 0; t = $('mr').value / 1000 * END; label(); });
  $('mp').onclick = () => { if (!run && t >= END) t = 0; hold = 0; run = !run; label(); };
  label();
}
