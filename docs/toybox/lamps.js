// The street lamps from "What if light only went 30 miles an hour?", for use on other pages.
// lamps({ canvas, box, say, all, slow, from }): the pictures come from the post's own folder.
export function lamps({ canvas: cv, box, say: out, all, slow: slowB, from }) {
const C = 13.4112;                       // 30 miles an hour, in metres a second
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p; gl_Position = vec4(p,0.,1.); }`;
function stage(canvas, frag) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const loc = {}, u = n => loc[n] ??= gl.getUniformLocation(pr, n);
  const tex = (unit, name, repeat) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); gl.uniform1i(u(name), unit);
    return src => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }; };
  const fit = (max = 1500) => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2, max / Math.max(1, r.width)), w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (w && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, canvas.width, canvas.height); };
  return { gl, u, tex, fit, draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3) };
}
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const noGL = c => { c.insertAdjacentHTML('afterend', '<p class="small">This toy needs WebGL, which this browser has turned off.</p>'); };
// run a loop only while the thing is on screen
function live(el, frame) {
  let on = false, last = 0, id = 0;
  const tick = t => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; frame(dt, t / 1000); id = requestAnimationFrame(tick); };
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; last = performance.now(); id = requestAnimationFrame(tick); } else if (!v) { on = false; cancelAnimationFrame(id); el.onhide?.(); } }, { rootMargin: '80px' }).observe(el);
}

const TONE = `
vec3 dec(vec3 y){ y = min(y, .985); y *= y; return y/(1.-y); }
vec3 tone(vec3 c){ c = max(c, 0.); float m = max(c.r, max(c.g, c.b)); c *= (1. + m*.012)/(1. + m*.22); c = c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.), vec3(1./2.2)); }`;
const num = (x, d = 0) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const frag = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D base, far, la, lb; uniform highp sampler2D d0,d1,d2,d3,d4,i0,i1,i2,i3,i4;
uniform float now, asp; uniform vec3 cam, rt, up, fw, L[5]; uniform vec2 lens; uniform vec4 ev[5]; uniform float first[5];
${TONE}
float on(int k, float t, float w){ float s = first[k], g = 1.-2.*first[k];              // flips: up to four remembered switch presses
  vec4 e = ev[k]; s += g*smoothstep(-w,w,t-e.x); s -= g*smoothstep(-w,w,t-e.y); s += g*smoothstep(-w,w,t-e.z); s -= g*smoothstep(-w,w,t-e.w); return s; }
void main(){
  vec2 q = uv; if(asp < 1.7778) q.x = q.x*asp/1.7778 + mix(-.02,.0,asp/1.7778); else q.y *= 1.7778/asp; vec2 t = q*.5+.5;
  vec2 h = texture(far, t).rg; ivec2 sz = textureSize(far,0); vec4 z4 = texelFetch(far, clamp(ivec2(t*vec2(sz)),ivec2(0),sz-1), 0);
  float dist = (floor(z4.r*255.+.5)*256. + floor(z4.g*255.+.5))/65535.*120.;                           // how far away this pixel is, in metres
  vec3 X = cam + normalize(fw + rt*q.x*lens.x + up*q.y*lens.y)*dist;
  vec3 c = dec(texture(base,t).rgb)*BASE; float dl[5]; vec4 A = texture(la,t), B = texture(lb,t); float bo[5]; bo[0]=A.r; bo[1]=A.g; bo[2]=A.b; bo[3]=B.r; bo[4]=B.g;
  for(int k=0;k<5;k++) dl[k] = (distance(X,L[k]) + dist)/${C.toFixed(4)};
  float a; 
  #define ONE(k,dd,ii) a = on(k, now-dl[k], .035); if(a>0.) c += dec(texture(dd,t).rgb)*a; a = .55*on(k, now-max(dl[k],bo[k]*8.-.3), .3) + .45*on(k, now-max(dl[k],bo[k]*8.)-.25, .5); if(a>0.) c += dec(texture(ii,t).rgb)*a*GAINI;
  ONE(0,d0,i0) ONE(1,d1,i1) ONE(2,d2,i2) ONE(3,d3,i3) ONE(4,d4,i4)
  o = vec4(tone(c*EXPO), 1.);
}`;
  fetch(from + 'night.json').then(r => r.json()).then(async N => {
    const s = stage(cv, frag.replace('BASE', N.base.toFixed(4)).replace('EXPO', N.expo.toFixed(4)).replace('#define ONE', '#define GAINI ' + N.gi.toFixed(4) + '\n  #define ONE')); if (!s) return noGL(cv);
    const { gl, u } = s, names = ['base', 'far', 'la', 'lb', 'd0', 'd1', 'd2', 'd3', 'd4', 'i0', 'i1', 'i2', 'i3', 'i4'], put = names.map((n, i) => s.tex(i, n));
    gl.activeTexture(gl.TEXTURE1); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    const files = ['n_base.jpg', 'n_far.png', 'n_b0.png', 'n_b1.png', ...[0, 1, 2, 3, 4].map(i => `n_d${i}.jpg`), ...[0, 1, 2, 3, 4].map(i => `n_i${i}.jpg`)];
    gl.uniform3fv(u('cam'), N.cam); gl.uniform3fv(u('rt'), N.rt); gl.uniform3fv(u('up'), N.up); gl.uniform3fv(u('fw'), N.fw); gl.uniform2fv(u('lens'), N.lens); gl.uniform3fv(u('L'), N.lamps.flat());
    const ev = N.lamps.map(() => [1e6, 1e6, 1e6, 1e6]), first = N.lamps.map(() => 0), state = N.lamps.map(() => 0); let t = 0, last = null, ok = false, began = calm;
    const flip = i => { const e = ev[i], n = e.findIndex(x => x > 1e5); if (n < 0) { e.splice(0, 2); e.push(1e6, 1e6); e[2] = t; } else e[n] = t; state[i] ^= 1; bs[i].setAttribute('aria-pressed', !!state[i]); last = [t, state[i]]; began = true; };
    const place = () => { const asp = cv.clientWidth / cv.clientHeight; bs.forEach((b, i) => { let [x, y] = N.spots[i]; if (asp < 1.7778) x = (x - (-.02 + .02 * asp / 1.7778)) * 1.7778 / asp; else y = y * asp / 1.7778; b.style.left = (x * 50 + 50) + '%'; b.style.top = (50 - y * 50) + '%'; b.hidden = Math.abs(x) > .93; }); };
    const bs = N.lamps.map((_, i) => { const b = document.createElement('button'); b.className = 'lamp'; b.setAttribute('aria-label', 'Street lamp ' + (i + 1)); b.setAttribute('aria-pressed', false); b.onclick = () => flip(i); box.append(b); return b; });
    place(); new ResizeObserver(place).observe(cv);
    all.onclick = () => { const w = state.some(x => !x) ? 1 : 0; state.forEach((x, i) => { if (x !== w) flip(i); }); };
    let slow = 1; slowB.onclick = e => { slow = slow === 1 ? .3 : 1; e.target.textContent = slow === 1 ? 'slow it down' : 'real speed'; };
    await Promise.all(files.map((f, i) => picture(from + f).then(put[i]))); ok = true; box.classList.add('ready'); let wait = 0, said = '';
    live(cv, dt => { if (!ok) return; t += dt * slow; wait += dt; if (!began && wait > 1.4) flip(N.start);
      const asp = cv.clientWidth / cv.clientHeight; s.fit(1600); gl.uniform1f(u('now'), t); gl.uniform1f(u('asp'), asp); gl.uniform4fv(u('ev'), ev.flat()); gl.uniform1fv(u('first'), first); s.draw();
      const x = last ? `${last[1] ? 'The light' : 'The dark'} is ${num(Math.min(999, (t - last[0]) * 44))} feet from the lamp.` : 'Tap a lamp.'; if (x !== said) out.textContent = said = x; });
  });
}
