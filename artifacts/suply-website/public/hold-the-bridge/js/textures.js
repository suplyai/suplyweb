// Painted steel, deck, container, wood and marking textures. All drawn in code.
import { THREE, rng, clamp } from './core.js';
import { fbm2, valueNoise2 } from './noise.js';

export const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: false })]; };
export function tex(c, o = {}) { const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = o.aniso ?? 8; return t; }
export function normalMap(h, w, hgt, str, wrap = true) {
  const [c, x] = canvas(w, hgt), im = x.createImageData(w, hgt), d = im.data, at = (i, j) => h[(wrap ? (j + hgt) % hgt : clamp(j, 0, hgt - 1)) * w + (wrap ? (i + w) % w : clamp(i, 0, w - 1))];
  for (let j = 0; j < hgt; j++) for (let i = 0; i < w; i++) { const dx = (at(i - 1, j) - at(i + 1, j)) * str, dy = (at(i, j + 1) - at(i, j - 1)) * str, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), k = (j * w + i) * 4; d[k] = (dx * l * .5 + .5) * 255; d[k + 1] = (dy * l * .5 + .5) * 255; d[k + 2] = (l * .5 + .5) * 255; d[k + 3] = 255; }
  x.putImageData(im, 0, 0); return tex(c, { data: true });
}
const speckle = (x, w, h, n, R, f) => { for (let i = 0; i < n; i++) f(x, R() * w, R() * h, R); };

// Off-white paint with chips, grime and weeping rust. Tinted by vertex colour.
export function steel(n = 512, rust = 1, seed = 5) {
  const R = rng(seed), a = fbm2(n, 4, 6, seed), b = fbm2(n, 12, 4, seed + 9), [c, x] = canvas(n), im = x.createImageData(n, n), h = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) { const v = 232 + (a[i] - .5) * 46 + (b[i] - .5) * 22; im.data[i * 4] = v; im.data[i * 4 + 1] = v * .992; im.data[i * 4 + 2] = v * .975; im.data[i * 4 + 3] = 255; h[i] = a[i] * .4 + b[i] * .3; }
  x.putImageData(im, 0, 0);
  if (rust) speckle(x, n, n, 26 * rust, R, (x, u, v, R) => { const l = 14 + R() * 90, w = 1 + R() * 4, g = x.createLinearGradient(0, v, 0, v + l); g.addColorStop(0, `rgba(120,58,24,${.30 + R() * .3})`); g.addColorStop(1, 'rgba(130,70,30,0)'); x.fillStyle = g; x.fillRect(u, v, w, l); x.fillStyle = `rgba(88,40,18,${.5 + R() * .3})`; x.beginPath(); x.ellipse(u + w / 2, v, w * .8 + 1, 1.5 + R() * 2, 0, 0, 7); x.fill(); });
  return { map: tex(c), normalMap: normalMap(h, n, n, 1.6) };
}
export function deck(n = 1024) {
  const R = rng(19), a = fbm2(n, 5, 7, 21), m = fbm2(n, 9, 5, 29), f = fbm2(n, 70, 3, 33), [c, x] = canvas(n), im = x.createImageData(n, n), h = new Float32Array(n * n), grit = new Float32Array(n * n).map(() => R());
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, g = (grit[k] + grit[j * n + (i + 1) % n] + grit[((j + 1) % n) * n + i]) / 3, mask = clamp((m[k] - .56) * 7, 0, 1), e = f[k] * .8 + a[k] * .2, chip = clamp((e - .665 + mask * .045) * 40, 0, 1) * mask, rim = clamp((e - .630 + mask * .045) * 24, 0, 1) * mask * (1 - chip), v = 214 + (a[k] - .5) * 26 + (g - .5) * 62;
    im.data[k * 4] = v * (1 - chip * .52) * (1 - rim * .12); im.data[k * 4 + 1] = v * (1 - chip * .64) * (1 - rim * .34); im.data[k * 4 + 2] = v * (1 - chip * .70) * (1 - rim * .46); im.data[k * 4 + 3] = 255; h[k] = g * .55 + (1 - chip) * .55 + a[k] * .2; }
  x.putImageData(im, 0, 0); speckle(x, n, n, 90, R, (x, u, v, R) => { const L = 30 + R() * 170, t = R() * 7; x.strokeStyle = R() < .6 ? `rgba(24,24,22,${.05 + R() * .13})` : `rgba(235,240,232,${.05 + R() * .10})`; x.lineWidth = .7 + R() * 2.2; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(t) * L * .5 + (R() - .5) * 20, v + Math.sin(t) * L * .5 + (R() - .5) * 20, u + Math.cos(t) * L, v + Math.sin(t) * L); x.stroke(); }); // boot scuffs and drag marks
  return { map: tex(c), normalMap: normalMap(h, n, n, 1.15) };
}
export function lino(n = 512) {
  const a = fbm2(n, 128, 2, 91), b = fbm2(n, 5, 5, 92), [c, x] = canvas(n), im = x.createImageData(n, n), h = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) { const v = 214 + (a[i] - .5) * 30 + (b[i] - .5) * 24; im.data[i * 4] = v; im.data[i * 4 + 1] = v; im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; h[i] = a[i]; }
  x.putImageData(im, 0, 0); x.fillStyle = 'rgba(20,26,30,.35)'; x.fillRect(0, 0, n, 2); x.fillRect(0, 0, 2, n); return { map: tex(c), normalMap: normalMap(h, n, n, .6) };
}
export function wood(n = 512, dark = 0) {
  const g = fbm2(n, 4, 5, 51), f = valueNoise2(n, 128, 52), [c, x] = canvas(n), im = x.createImageData(n, n), h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, r = Math.sin((j / n * 26 + g[(j * n + (i >> 2)) % (n * n)] * 7) * 6.283 / 2), fine = f[((j * 3) % n) * n + (i >> 3)], v = .62 + r * .13 + (fine - .5) * .34; im.data[k * 4] = (188 - dark * 70) * v + 26; im.data[k * 4 + 1] = (112 - dark * 48) * v + 14; im.data[k * 4 + 2] = (58 - dark * 26) * v + 8; im.data[k * 4 + 3] = 255; h[k] = v; }
  x.putImageData(im, 0, 0); return { map: tex(c), normalMap: normalMap(h, n, n, .7) };
}
export function hullPaint(n = 1024) {
  const R = rng(77), a = fbm2(n, 4, 6, 61), [c, x] = canvas(n), im = x.createImageData(n, n), h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, seam = (j % 256 < 2 || (i + (((j / 256) | 0) % 2) * 170) % 512 < 2) ? 1 : 0, v = 226 + (a[k] - .5) * 56 - seam * 26; im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = v; im.data[k * 4 + 3] = 255; h[k] = a[k] * .5 - seam * .5; }
  x.putImageData(im, 0, 0);
  speckle(x, n, n, 60, R, (x, u, v, R) => { const l = 40 + R() * 300, w = 2 + R() * 7, g = x.createLinearGradient(0, v, 0, v + l); g.addColorStop(0, `rgba(150,72,30,${.25 + R() * .35})`); g.addColorStop(1, 'rgba(150,80,40,0)'); x.fillStyle = g; x.fillRect(u, v, w, l); });
  return { map: tex(c), normalMap: normalMap(h, n, n, 1.4) };
}

export const NAMEF = '"Saira Semi Condensed",Arial,sans-serif'; // wide enough that the U and P stay open at a distance
export const LINES = ['SUPLY.AI', 'SUPLY.AI', 'SUPLY.AI', 'SUPLY.AI', 'SUPLY.AI']; // the name on each container design
// Container atlas. Alpha marks lettering that keeps its own colour instead of the box colour.
export function containerAtlas() {
  const W = 2048, H = 2048, [c, x] = canvas(W, H), hm = new Float32Array(W * H).fill(.5), R = rng(12), rowH = 320, ends = 1600;
  const [m, mx] = canvas(W, H); mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H);
  const txt = (s, X, Y, f, col, al = 'left', gap = 0) => { for (const q of [x, mx]) { q.font = f; q.textAlign = al; q.textBaseline = 'middle'; q.letterSpacing = gap + 'px'; q.fillStyle = q === x ? col : '#fff'; q.fillText(s, X, Y); q.letterSpacing = '0px'; } };
  const id = () => pick4() + ' ' + String(Math.floor(R() * 900000 + 100000)) + ' ' + Math.floor(R() * 10), pick4 = () => ['SUPU'][Math.floor(R())];
  const grime = (X, Y, w, h) => { const g = x.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, 'rgba(20,16,12,.16)'); g.addColorStop(.2, 'rgba(20,16,12,0)'); g.addColorStop(.8, 'rgba(20,16,12,.04)'); g.addColorStop(1, 'rgba(20,16,12,.34)'); x.fillStyle = g; x.fillRect(X, Y, w, h); for (let i = 0; i < w / 26; i++) { const u = X + R() * w, v = Y + R() * h * .7, l = 20 + R() * 120, q = x.createLinearGradient(0, v, 0, v + l); q.addColorStop(0, `rgba(96,46,20,${R() * .5})`); q.addColorStop(1, 'rgba(96,46,20,0)'); x.fillStyle = q; x.fillRect(u, v, 1 + R() * 3, Math.min(l, Y + h - v)); } for (let i = 0; i < w / 60; i++) { x.fillStyle = `rgba(80,40,20,${.2 + R() * .4})`; x.beginPath(); x.ellipse(X + R() * w, Y + R() * h, 2 + R() * 9, 1 + R() * 5, R() * 3, 0, 7); x.fill(); } };
  const corr = (X, Y, w, h, per, vert) => { for (let j = Y; j < Y + h; j++) for (let i = X; i < X + w; i++) { const t = ((vert ? j - Y : i - X) % per) / per, v = t < .3 ? 1 : t < .5 ? 1 - (t - .3) / .2 : t < .8 ? 0 : (t - .8) / .2; hm[j * W + i] = v; } for (let t = 0; t * per < (vert ? h : w); t++) { x.fillStyle = 'rgba(0,0,0,.20)'; vert ? x.fillRect(X, Y + t * per + per * .5, w, per * .32) : x.fillRect(X + t * per + per * .5, Y, per * .32, h); x.fillStyle = 'rgba(255,255,255,.12)'; vert ? x.fillRect(X, Y + t * per, w, per * .3) : x.fillRect(X + t * per, Y, per * .3, h); } };
  x.fillStyle = '#e6e6e4'; x.fillRect(0, 0, W, H);
  for (let r = 0; r < 5; r++) {
    const Y = r * rowH; corr(0, Y, W, rowH, 46, false);
    if (r < 4) { const s = LINES[r]; txt(s, r % 2 ? 1930 : 110, Y + 180, `800 236px ${NAMEF}`, '#fbfaf6', r % 2 ? 'right' : 'left', 12); }
    txt(id(), W - 40, Y + 36, '600 30px monospace', '#f4f3ee', 'right'); grime(0, Y, W, rowH);
  }
  // ends: three doors, one plain front, one reefer unit ; then a roof strip
  const ew = 330, eh = 448;
  for (let e = 0; e < 5; e++) {
    const X = e * ew, Y = ends;
    if (e < 3) {
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X + ew / 2 - 2, Y, 4, eh); for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(X + 14, Y + 26 + k * 104, ew - 28, 6); for (let j = 0; j < 90; j++) for (let i = 16; i < ew - 16; i++) hm[(Y + 34 + k * 104 + j) * W + X + i] = .2; }
      for (const u of [.17, .36, .64, .83]) { const px = X + u * ew; x.fillStyle = 'rgba(30,30,30,.55)'; x.fillRect(px + 5, Y + 8, 6, eh - 16); x.fillStyle = '#b9b9b4'; x.fillRect(px - 4, Y + 6, 9, eh - 12); mx.fillStyle = '#fff'; mx.fillRect(px - 4, Y + 6, 9, eh - 12); for (let j = 6; j < eh - 6; j++) for (let i = -5; i < 6; i++) hm[(Y + j) * W + Math.round(px) + i] = 1; x.fillStyle = '#8d8d88'; x.fillRect(px - 9, Y + 250, 40, 8); for (const b of [40, 200, 330, 410]) { x.fillStyle = 'rgba(40,40,40,.8)'; x.fillRect(px - 9, Y + b, 19, 12); } }
      const i1 = id(); txt(i1, X + ew * .76, Y + 44, '600 17px monospace', '#fafaf5', 'center'); txt('45G1', X + ew * .76, Y + 66, '600 17px monospace', '#fafaf5', 'center'); for (let k = 0; k < 4; k++) txt(['MAX GROSS 32500 KG', 'TARE 3880 KG', 'NET 28620 KG', 'CU CAP 76.4 CUM'][k], X + ew * .75, Y + 100 + k * 15, '500 10px monospace', '#f4f4ee', 'center'); txt(LINES[e], X + ew * .255, Y + 62, `800 34px ${NAMEF}`, '#fbfaf6', 'center', 1.5);
    } else if (e === 3) corr(X, Y, ew, eh, 30, false);
    else { x.fillStyle = 'rgba(210,212,210,1)'; x.fillRect(X, Y, ew, eh); x.fillStyle = '#2a2d2f'; x.beginPath(); x.arc(X + 165, Y + 120, 78, 0, 7); x.fill(); x.strokeStyle = '#6d7174'; x.lineWidth = 3; for (let k = 1; k < 7; k++) { x.beginPath(); x.arc(X + 165, Y + 120, k * 12, 0, 7); x.stroke(); } x.fillStyle = '#3a3d40'; x.fillRect(X + 40, Y + 230, 120, 90); x.fillStyle = '#7b8085'; x.fillRect(X + 180, Y + 230, 110, 150); x.fillStyle = '#17c070'; x.fillRect(X + 60, Y + 250, 22, 10); }
    grime(X, Y, ew, eh);
  }
  const rx = 5 * ew; corr(rx, ends, W - rx, eh, 22, true); x.globalAlpha = .5; grime(rx, ends, W - rx, eh); x.globalAlpha = 1; // roof
  // fold the lettering mask into alpha
  const im = x.getImageData(0, 0, W, H), mk = mx.getImageData(0, 0, W, H).data; for (let i = 0; i < W * H; i++) im.data[i * 4 + 3] = 255 - mk[i * 4] * .8;
  const d = new Uint8Array(im.data.buffer), t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return { map: t, normalMap: normalMap(hm, W, H, 1.5, false), rowH, ends, ew, W, H, rx };
}

export function crackTexture() {
  const [c, x] = canvas(512), R = rng(3); x.clearRect(0, 0, 512, 512); x.strokeStyle = 'rgba(235,245,250,.85)';
  for (const [cx, cy, n, s] of [[190, 210, 17, 1], [360, 330, 12, .7]]) {
    const rays = []; for (let i = 0; i < n; i++) { let a = i / n * 6.283 + R() * .3, u = cx, v = cy; const pts = [[u, v]]; for (let k = 0; k < 9; k++) { const l = (10 + R() * 44) * s; a += (R() - .5) * .5; u += Math.cos(a) * l; v += Math.sin(a) * l; pts.push([u, v]); } rays.push(pts); x.lineWidth = .8 + R() * 1.4; x.beginPath(); pts.forEach((p, j) => j ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); }
    x.lineWidth = .8; for (let k = 1; k < 6; k++) { x.beginPath(); rays.forEach((p, i) => { if (R() > .3) { const q = rays[(i + 1) % n]; x.moveTo(...p[k]); x.lineTo(...q[k]); } }); x.stroke(); }
    const g = x.createRadialGradient(cx, cy, 2, cx, cy, 46 * s); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.3, 'rgba(240,248,250,.5)'); g.addColorStop(1, 'rgba(240,248,250,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 46 * s, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(cx, cy, 7 * s, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over';
  }
  return tex(c, { clamp: true });
}
export function dropsNormal(n = 512) {
  const h = new Float32Array(n * n), R = rng(8); for (let i = 0; i < 520; i++) { const u = R() * n, v = R() * n, r = 2 + R() * R() * 10; for (let j = -r - 1; j < r + 1; j++) for (let k = -r - 1; k < r + 1; k++) { const d = Math.hypot(j, k) / r; if (d < 1) { const q = ((v + j + n) % n | 0) * n + ((u + k + n) % n | 0); h[q] = Math.max(h[q], Math.sqrt(1 - d * d) * r * .5); } } }
  return normalMap(h, n, n, .9);
}
export function label(lines, w, h, { bg = 'transparent', fg = '#fff', font = '800 100px "Saira Extra Condensed","Arial Narrow",sans-serif', align = 'center', lh = 1, gap = 0 } = {}) {
  const [c, x] = canvas(w, h); if (bg !== 'transparent') { x.fillStyle = bg; x.fillRect(0, 0, w, h); } x.fillStyle = fg; x.font = font; x.textAlign = align; x.textBaseline = 'middle'; const px = parseFloat(font.match(/(\d+)px/)[1]) * lh; x.letterSpacing = gap + 'px'; lines.forEach((s, i) => x.fillText(s, align === 'center' ? w / 2 : 12, h / 2 + (i - (lines.length - 1) / 2) * px)); return tex(c, { clamp: true });
}
export const hazard = () => { const [c, x] = canvas(128); x.fillStyle = '#e2b01c'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#1b1b1b'; for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * 64, 128); x.lineTo(i * 64 + 32, 128); x.lineTo(i * 64 + 160, 0); x.lineTo(i * 64 + 128, 0); x.fill(); } return tex(c); };

// ---- Wear. One noise sheet drives sun fade, grime, rain streaks and rust on everything painted, laid out in ship space so nothing repeats at arm's length.
let GR; export function grunge() {
  if (GR) return GR; const n = 512, k = (a, c) => a.map(v => clamp((v - .5) * c + .5, 0, 1)), a = k(fbm2(n, 3, 6, 301), 2.3), b = k(fbm2(n, 14, 5, 302), 2.4), d = k(fbm2(n, 40, 4, 303), 2.5), s = new Float32Array(n * n), R = rng(304);
  { const col = valueNoise2(n, 128, 305), col2 = valueNoise2(n, 48, 306), br = valueNoise2(n, 5, 307), br2 = valueNoise2(n, 9, 308); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) s[j * n + i] = clamp((col[i] * .55 + col2[i + n * 7] * .45) * 1.5 - .25 + (br[j * n + i] - .5) * .9 + (br2[j * n + i] - .5) * .5, 0, 1); } // columns that start and stop
  const px = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { px[i * 4] = a[i] * 255; px[i * 4 + 1] = b[i] * 255; px[i * 4 + 2] = s[i] * 255; px[i * 4 + 3] = d[i] * 255; }
  const t = new THREE.DataTexture(px, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return GR = t;
}
export const WEAR_GLSL = `uniform sampler2D tGr; uniform vec4 uWear;
  // k: x grime, y rain streaks, z rust, w sun fade
  vec4 wearAt(vec3 p, vec3 n, inout float rough){ vec3 a=abs(n); vec2 u=a.y>.62?p.xz:(a.x>a.z?p.zy:p.xy); float up=smoothstep(.55,.75,a.y); vec4 g1=texture2D(tGr,u*.043),g2=texture2D(tGr,u*.31+.37),g3=texture2D(tGr,u*1.35+.11); float st=texture2D(tGr,vec2(u.x*.23,u.y*.031)).b*.6+texture2D(tGr,vec2(u.x*.71+.3,u.y*.055)).b*.4;
    float grime=clamp(g1.r*.75+g2.g*.5-.38,0.,1.)*uWear.x, streak=(1.-up)*smoothstep(.50,.86,st)*(.45+.55*g2.r)*uWear.y, rust=smoothstep(.80,.93,g2.a*.46+g1.g*.40+g3.a*.26)*uWear.z, fade=g1.g*uWear.w; rough=clamp(rough*(.80+.42*g2.g)+rust*.4,.05,1.); return vec4(grime,streak,rust,fade); }
  vec3 wearCol(vec3 c, vec4 w){ float l=dot(c,vec3(.3,.6,.1)); c=mix(c,vec3(l)*1.12+.012,w.w*.42); c*=1.-w.x*vec3(.40,.43,.48); c=mix(c,c*vec3(.50,.42,.33),w.y*.75); return mix(c,vec3(.115,.045,.018)*(.55+.9*l),w.z*.86); }`;
export function wear(m, grime, streak, rust, fade) {
  const u = { value: new THREE.Vector4(grime, streak, rust, fade) }; m.onBeforeCompile = s => {
    s.uniforms.tGr = { value: grunge() }; s.uniforms.uWear = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position; vWn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vWn; float gWr=1.;\n' + WEAR_GLSL).replace('#include <color_fragment>', '#include <color_fragment>\n{ vec4 w=wearAt(vWp,normalize(vWn),gWr); diffuseColor.rgb=wearCol(diffuseColor.rgb,w); }').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*gWr,.04,1.);'); }; m.customProgramCacheKey = () => 'wear'; return m;
}

export function burlap(n = 256) { // sandbag cloth
  const a = fbm2(n, 6, 4, 611), R = rng(612), jx = Float32Array.from({ length: 64 }, () => .7 + R() * .5), jy = Float32Array.from({ length: 64 }, () => .7 + R() * .5), [c, x] = canvas(n), im = x.createImageData(n, n), h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, u = i >> 2, w = j >> 2, over = (u + w) & 1, th = over ? Math.sin((i % 4 + .5) / 4 * Math.PI) * jx[u % 64] : Math.sin((j % 4 + .5) / 4 * Math.PI) * jy[w % 64], v = 150 + th * 74 + (a[k] - .5) * 60; h[k] = th; im.data[k * 4] = v; im.data[k * 4 + 1] = v * .985; im.data[k * 4 + 2] = v * .95; im.data[k * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return { map: tex(c), normalMap: normalMap(h, n, n, 1.3) };
}
