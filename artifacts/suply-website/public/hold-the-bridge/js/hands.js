// The operator's gloved hands and shirt sleeves.
// A hand is sculpted as one distance field (palm, finger bones, joints, creases) and then meshed, so the glove is a single continuous skin.
import { THREE, v3, TAU, lerp, clamp, rng } from './core.js';
import { mtx } from './build.js';

const COL = { knit: 0x34362f, suede: 0x594b36, rubber: 0x17181a, strap: 0x1f2022, tab: 0x3a3b38, shirt: 0x564d38, shirtDark: 0x433c2b };
const lin = Object.fromEntries(Object.entries(COL).map(([k, v]) => [k, new THREE.Color(v)]));
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);

// ---------------------------------------------------------------- cloth, suede and rubber
const BUMP = `
  float hN(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec4 a=vec4(0,57,113,170)+dot(i,vec3(1,57,113)); 
    #define H(n) fract(sin(n)*43758.5453)
    return mix(mix(mix(H(a.x),H(a.x+1.),f.x),mix(H(a.y),H(a.y+1.),f.x),f.y),mix(mix(H(a.z),H(a.z+1.),f.x),mix(H(a.w),H(a.w+1.),f.x),f.y),f.z); }
  float hH(vec3 p,float k){ // height in metres: 0 knitted back, 1 suede palm, 2 moulded rubber
    if(k<.5){ vec3 q=p*3900.; return .00010*(sin(q.x+sin(q.z*.5)*.9)*sin(q.z)+.5*sin(q.y)*sin(q.z)); }
    if(k<1.5) return .00013*hN(p*1700.)+.00016*hN(p*420.);
    return .00007*hN(p*2600.); }`;
export function handMats() {
  const mk = (o) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...o }); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fab; varying float vFab; varying vec3 vHp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFab=fab; vHp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vFab; varying vec3 vHp;\n${BUMP}`).replace('#include <normal_fragment_maps>', `
      { float h=hH(vHp,vFab); vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); normal=normalize(abs(det)*normal-g); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vFab<.5?.86:vFab<1.5?.93:.5;'); }; return m; };
  return { glove: mk({}), rubber: mk({ side: THREE.FrontSide }) };
}

// ---------------------------------------------------------------- distance field to mesh
let VAL, IDX; const CELL = .0021, BL = 4;
function mesh(f, lo, hi, cell = CELL) { // surface nets, visiting only the blocks the surface passes through
  const nx = Math.ceil((hi[0] - lo[0]) / cell / BL) * BL + 1, ny = Math.ceil((hi[1] - lo[1]) / cell / BL) * BL + 1, nz = Math.ceil((hi[2] - lo[2]) / cell / BL) * BL + 1, N = nx * ny * nz, at = (i, j, k) => i + nx * (j + ny * k);
  if (!VAL || VAL.length < N) { VAL = new Float32Array(N); IDX = new Int32Array(N); } VAL.fill(9, 0, N); IDX.fill(-1, 0, N);
  const blocks = [], R = BL * cell * .5 * 1.74 * 1.08 + .0006; for (let k = 0; k < nz - 1; k += BL) for (let j = 0; j < ny - 1; j += BL) for (let i = 0; i < nx - 1; i += BL) { const h = BL / 2; if (Math.abs(f(lo[0] + (i + h) * cell, lo[1] + (j + h) * cell, lo[2] + (k + h) * cell)) < R) blocks.push([i, j, k]); }
  for (const [a, b, c] of blocks) for (let k = c; k <= c + BL; k++) for (let j = b; j <= b + BL; j++) for (let i = a; i <= a + BL; i++) { const q = at(i, j, k); if (VAL[q] === 9) VAL[q] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell); }
  const P = [], I = [], E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7], v = new Float32Array(8);
  for (const [a, b, c] of blocks) for (let k = c; k < c + BL; k++) for (let j = b; j < b + BL; j++) for (let i = a; i < a + BL; i++) {
    let s = 0; for (let n = 0; n < 8; n++) { v[n] = VAL[at(i + (n & 1), j + (n >> 1 & 1), k + (n >> 2))]; if (v[n] < 0) s |= 1 << n; } if (s === 0 || s === 255) continue;
    let x = 0, y = 0, z = 0, m = 0; for (let e = 0; e < 24; e += 2) { const p = E[e], q = E[e + 1]; if ((s >> p & 1) === (s >> q & 1)) continue; const t = v[p] / (v[p] - v[q]); x += lerp(p & 1, q & 1, t); y += lerp(p >> 1 & 1, q >> 1 & 1, t); z += lerp(p >> 2, q >> 2, t); m++; }
    IDX[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / m) * cell, lo[1] + (j + y / m) * cell, lo[2] + (k + z / m) * cell);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (const [a, b, c] of blocks) for (let k = c; k < c + BL; k++) for (let j = b; j < b + BL; j++) for (let i = a; i < a + BL; i++) { const q = at(i, j, k), s = VAL[q] < 0;
    if (j && k && (VAL[q + 1] < 0) !== s) quad(IDX[at(i, j - 1, k - 1)], IDX[at(i, j, k - 1)], IDX[q], IDX[at(i, j - 1, k)], !s);
    if (i && k && (VAL[q + nx] < 0) !== s) quad(IDX[at(i - 1, j, k - 1)], IDX[at(i - 1, j, k)], IDX[q], IDX[at(i, j, k - 1)], !s);
    if (i && j && (VAL[q + nx * ny] < 0) !== s) quad(IDX[at(i - 1, j - 1, k)], IDX[at(i, j - 1, k)], IDX[q], IDX[at(i - 1, j, k)], !s); }
  return { P, I };
}
function finish(m, f, paint) { // smooth normals and contact shade straight from the field
  const n = m.P.length / 3, N = new Float32Array(n * 3), C = new Float32Array(n * 3), F = new Float32Array(n), e = .0005, c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = m.P[i * 3], y = m.P[i * 3 + 1], z = m.P[i * 3 + 2], a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), d = f(x - e, y + e, z - e), g = f(x + e, y + e, z + e); let nx = a - b - d + g, ny = -a - b + d + g, nz = -a + b - d + g; const L = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= L; ny *= L; nz *= L; N[i * 3] = nx; N[i * 3 + 1] = ny; N[i * 3 + 2] = nz;
    const o1 = clamp(f(x + nx * .004, y + ny * .004, z + nz * .004) / .004, 0, 1), o2 = clamp(f(x + nx * .012, y + ny * .012, z + nz * .012) / .012, 0, 1); F[i] = paint(c, x, y, z, nx, ny, nz); c.multiplyScalar(.22 + .78 * (o1 * .55 + o2 * .45)); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('fab', new THREE.BufferAttribute(F, 1)); g.setIndex(m.I); return g;
}

// ---------------------------------------------------------------- the hand
let MATS; const cache = new Map();
export function hand(side, { curl = [1, 1.2, .8], spread = .05, index = null, thumb = [.5, .3] } = {}) { // wrist at +z, fingers along -z, palm down, side 1 = right
  const key = JSON.stringify([side, curl, spread, index, thumb]); let geo = cache.get(key); if (!geo) cache.set(key, geo = sculpt(side, curl, spread, index, thumb));
  MATS ??= handMats(); const g = new THREE.Group(); g.add(new THREE.Mesh(geo[0], MATS.glove), new THREE.Mesh(geo[1], MATS.rubber)); return g;
}
function sculpt(s, curl, spread, index, thumb) {
  const bone = (m, L, r1, r2) => { const e = m.elements, A = v3(e[12], e[13], e[14]), D = v3(-e[8], -e[9], -e[10]); return { A, D, L, r1, r2, U: v3(e[4], e[5], e[6]), X: v3(e[0], e[1], e[2]) }; }, fingers = [];
  for (let f = 0; f < 4; f++) { const x = (f - 1.5) * .0208, first = f === (s > 0 ? 0 : 3), c = first && index || curl, len = [.94, 1.06, 1, .8][s > 0 ? f : 3 - f], m = mtx(x, .002, -.056 - (f === 1 || f === 2 ? .004 : 0), 0, (f - 1.5) * -spread, 0), L = [.043 * len, .029 * len, .020 * len], r = [[.0118, .0106], [.0107, .0098], [.0098, .0086]], b = []; for (let j = 0; j < 3; j++) { m.multiply(mtx(0, 0, 0, -c[j])); b.push(bone(m, L[j], ...r[j])); m.multiply(mtx(0, 0, -L[j])); } const e = v3().copy(b[2].A).addScaledVector(b[2].D, b[2].L), o = v3().addVectors(b[0].A, e).multiplyScalar(.5); b.o = o; b.R = Math.max(o.distanceTo(b[0].A), o.distanceTo(e), o.distanceTo(b[1].A), o.distanceTo(b[2].A)) + .013; fingers.push(b); }
  const th = [], t = mtx(-s * .036, -.006, .004, -thumb[0] * .5, s * .75, s * thumb[0]); [[.039, .0142, .0122], [.029, .0124, .0100]].forEach(([L, a, b]) => { th.push(bone(t, L, a, b)); t.multiply(mtx(0, 0, -L, -thumb[1], s * -.25, 0)); });
  const cap = (b, x, y, z) => { const dx = x - b.A.x, dy = y - b.A.y, dz = z - b.A.z, a = dx * b.D.x + dy * b.D.y + dz * b.D.z, h = clamp(a / b.L, 0, 1), k = h * b.L; b.a = a; return Math.hypot(dx - b.D.x * k, dy - b.D.y * k, dz - b.D.z * k) - lerp(b.r1, b.r2, h); };
  const seg = (ax, ay, az, bx, by, bz, r1, r2, sy) => (x, y, z) => { const ux = bx - ax, uy = (by - ay) * sy, uz = bz - az, px = x - ax, py = (y - ay) * sy, pz = z - az, h = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); return (Math.hypot(px - ux * h, py - uy * h, pz - uz * h) - lerp(r1, r2, h)) / Math.max(1, sy); };
  const box = (x, y, z, cx, cy, cz, hx, hy, hz, r) => { const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
  const wrist = seg(0, 0, .010, 0, .001, .062, .0312, .0235, 1.34), heel = seg(s * .024, -.007, -.022, s * .021, -.006, .026, .0135, .0145, 1.05), ball = seg(-s * .019, -.009, .030, -s * .034, -.009, .004, .0165, .0150, 1.1), web = seg(-s * .026, -.004, -.008, -s * .033, -.001, -.040, .0095, .0100, 1);
  // creases bunch either side of a bent joint
  const crease = (a, bend) => .00075 * bend * Math.cos(a * 1250) * Math.exp(-a * a * 16000);
  const finger = (b, x, y, z) => { let d = cap(b[0], x, y, z); if (d > .05) return d; const a1 = b[0].a - b[0].L; const d1 = cap(b[1], x, y, z), a2 = b[1].a - b[1].L, d2 = cap(b[2], x, y, z); d = smin(smin(d, d1, .006), d2, .005); if (d < .006 && d > -.004) d += crease(a1, 1) + crease(a2, .8); return d; };
  const palm = (x, y, z) => { let d = box(x, y, z, 0, .0015, -.016, .0415, .0150, .044, .0135); d = smin(d, wrist(x, y, z), .022); d = smin(d, heel(x, y, z), .012); return smin(d, web(x, y, z), .012); };
  const thumbD = (x, y, z) => { const d = smin(cap(th[0], x, y, z), cap(th[1], x, y, z), .006), a = th[0].a - th[0].L; return smin(d + (d < .006 && d > -.004 ? crease(a, .9) : 0), ball(x, y, z), .010); };
  const field = (x, y, z) => {
    let d = smin(palm(x, y, z), thumbD(x, y, z), .011), q = 9; if (z < .0) for (const b of fingers) { if (Math.hypot(x - b.o.x, y - b.o.y, z - b.o.z) - b.R > Math.min(d, q) + .009) continue; const k = b[0], kn = Math.hypot(x - k.A.x, y - k.A.y - .0035, z - k.A.z - .001) - .0118; q = Math.min(q, smin(finger(b, x, y, z), kn, .005)); } d = smin(d, q, q < .02 && z > -.062 ? .008 : .0025);
    if (y > 0 && z > -.05 && z < .02 && d < .006 && d > -.004) d -= .0007 * Math.exp(-Math.pow((((x / .0208 + 2) % 1 + 1) % 1 - .5) / .2, 2)) * clamp((.02 - z) / .03, 0, 1); // tendons under the cloth
    return d; };
  // moulded guards over the knuckles and the backs of the fingers, and the wrist strap
  const guard = (x, y, z) => {
    let g = 9; const base = field(x, y, z); if (base > .012) return base;
    { const u = x / .0208 + 2, w = ((u % 1) + 1) % 1 - .5, zz = z + .0525 - (Math.abs(x) < .021 ? -.003 : 0); const reg = box(x, y, zz, 0, .016, 0, .0425, .0125, .0135, .005); g = smax(base - .0024 - .0016 * Math.exp(-w * w * 26) + (Math.abs(w) > .43 ? .0011 : 0) + (Math.abs(zz - .004) < .0011 ? .0008 : 0), reg, .003); }
    for (const b of fingers) for (let j = 0; j < 2; j++) { const k = b[j], dx = x - k.A.x, dy = y - k.A.y, dz = z - k.A.z, a = dx * k.D.x + dy * k.D.y + dz * k.D.z - k.L * (j ? .52 : .60), u = dx * k.U.x + dy * k.U.y + dz * k.U.z, w = dx * k.X.x + dy * k.X.y + dz * k.X.z, reg = box(w, u, a, 0, .0115, 0, j ? .0070 : .0078, .0062, j ? .0070 : .0098, .0032); if (reg < .01) g = Math.min(g, smax(cap(k, x, y, z) - .0021 + (Math.abs(((a / .0052) % 1 + 1) % 1 - .5) < .13 ? .0009 : 0), reg, .0022)); }
    { const zz = z - .0235, reg = Math.abs(zz) - .0098; g = Math.min(g, smax(base - .0020, reg, .0015)); const tab = box(x, y, zz, s * .012, .030, 0, .017, .013, .0088, .003); g = Math.min(g, smax(base - .0040, tab, .0015)); } // strap and its pull tab
    return g; };
  const lo = [-.075, -.115, -.175], hi = [.075, .045, .072], up = v3();
  const paint = (c, x, y, z, nx, ny, nz) => { // which panel of the glove is this?
    const pd = palm(x, y, z), w0 = Math.exp(-Math.max(pd, -.002) / .0035); up.set(0, w0, 0); let ws = w0, tip = 0, wt = 0; for (const b of [...fingers, th]) b.forEach((k, j) => { const d = cap(k, x, y, z); if (d > .02) return; const w = Math.exp(-Math.max(d, -.002) / .0035); up.addScaledVector(k.U, w); ws += w; if (b === th ? j === 1 : j === 2) { tip += w * k.a / k.L; } }); up.normalize(); tip /= ws;
    const f = nx * up.x + ny * up.y + nz * up.z, edge = -.18, pad = tip > .30, suede = f < edge || pad;
    c.copy(suede ? lin.suede : lin.knit); const seam = Math.min(pad ? 9 : Math.abs(f - edge) / .16, f < edge ? 9 : Math.abs(tip - .30) / .09); if (seam < 1) c.multiplyScalar(.5 + .5 * seam * seam); if (suede) c.multiplyScalar(.86 + .14 * Math.sin(x * 210 + z * 90)); return suede ? 1 : 0; };
  const paintG = (c, x, y, z) => { const strap = z > .010; c.copy(strap ? (Math.abs(x - s * .012) < .0165 && y > .012 && Math.abs(z - .0235) < .0085 ? lin.tab : lin.strap) : lin.rubber); return strap ? 0 : 2; };
  return [finish(mesh(field, lo, hi), field, paint), finish(mesh(guard, lo, hi), guard, paintG)];
}

// ---------------------------------------------------------------- the sleeve: origin at the wrist, runs along +z to the elbow
let shirt;
function shirtMat() {
  if (shirt) return shirt; const n = 256, h = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const g = i % 32 < 3 || j % 32 < 3 ? .55 : 0; h[j * n + i] = g + (((i >> 1) + (j >> 1)) & 1 ? .32 : 0) + Math.sin(i * 1.57) * .08; } // ripstop: a heavier thread every few millimetres
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), at = (i, j) => h[((j + n) % n) * n + (i + n) % n]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = (at(i - 1, j) - at(i + 1, j)) * .8, dy = (at(i, j - 1) - at(i, j + 1)) * .8, l = 1 / Math.hypot(dx, dy, 1), q = (j * n + i) * 4; im.data.set([(dx * l * .5 + .5) * 255, (dy * l * .5 + .5) * 255, (l * .5 + .5) * 255, 255], q); } x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return shirt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0, normalMap: t, normalScale: new THREE.Vector2(1.1, 1.1), side: THREE.DoubleSide });
}
export function sleeve(seed = 12) {
  const R = rng(seed), NU = 170, NV = 96, LEN = .42, folds = []; for (let i = 0; i < 26; i++) { const lowr = i < 8, u = lowr ? .088 + R() * .10 : .15 + R() * .85, t = R() - .5; folds.push({ u, tilt: (Math.sign(t) * .12 + t) * (lowr ? .10 : .34), at: R() * TAU, wd: .34 + R() * .5, w: (lowr ? .010 : .015) + R() * .016, a: (lowr ? .0011 : .0017) * (.45 + R()) }); }
  const rad = (u, a) => { const cuff = u < .075; let r = cuff ? .0428 : lerp(.0432, .0585, Math.pow((u - .075) / .925, .85)) + .0016 * Math.exp(-Math.pow((u - .096) / .020, 2)); if (cuff) return r - (Math.abs(u - .012) < .004 || Math.abs(u - .062) < .004 ? .0006 : 0);
    r += .0021 * Math.sin(a * 2 + u * 5 + seed) + .0012 * Math.sin(a * 3 - u * 9 + seed * 2) + .0008 * Math.sin(a * 5 + u * 17); // the cloth is never a perfect tube
    for (const f of folds) { let da = a - f.at; da -= TAU * Math.round(da / TAU); const k = Math.exp(-(da * da) / (f.wd * f.wd)); if (k < .02) continue; const d = (u - f.u - f.tilt * da) / f.w; r += f.a * k * (d < 0 ? Math.exp(-d * d * 2.2) : Math.exp(-d * d * .55)) - f.a * .6 * k * Math.exp(-(d + 1.6) * (d + 1.6) * 1.4); } return r; }; // short diagonal creases, steep on one side and soft on the other
  const P = [], C = [], U = [], I = [], c = new THREE.Color(), TAB = 2.0;
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const u = i / NU, a = j / NV * TAU, r = rad(u, a), avg = (rad(u - .016, a) + rad(u + .016, a) + rad(u, a + .2) + rad(u, a - .2)) / 4, da = Math.abs(a - TAB), tab = u < .058 && u > .016 && da < .42; P.push(Math.cos(a) * (r + (tab ? .0017 : 0)), Math.sin(a) * (r + (tab ? .0017 : 0)) * .95, u * LEN); U.push(j / NV * 8, u * LEN / .036);
    c.copy(u < .075 ? lin.shirtDark : lin.shirt).multiplyScalar(clamp(.95 + (r - avg) * 420, .40, 1.14)); if (Math.abs(u - .012) < .003 || Math.abs(u - .062) < .003 || Math.abs(u - .077) < .004 || (u < .062 && u > .012 && Math.abs(da - .42) < .05)) c.multiplyScalar(.6); if (Math.abs(a - 4.4) < .035) c.multiplyScalar(.62); C.push(c.r, c.g, c.b); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  { const o = P.length / 3; for (let j = 0; j <= NV; j++) { const a = j / NV * TAU; for (const [r, z] of [[.0428, 0], [.0405, -.0008], [.0395, .002], [.037, .03]]) { P.push(Math.cos(a) * r, Math.sin(a) * r * .95, z); U.push(j / NV * 8, z / .036); c.copy(lin.shirtDark).multiplyScalar(r < .0398 ? .12 : .75); C.push(c.r, c.g, c.b); } } for (let j = 0; j < NV; j++) for (const k of [0, 1, 2]) { const a = o + j * 4 + k, b = a + 4; I.push(a, a + 1, b, a + 1, b + 1, b); } } // hem and the dark inside
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); { const n = g.attributes.normal; for (let i = 0; i <= NU; i++) { const a = i * (NV + 1), b = a + NV, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = 1 / Math.hypot(x, y, z); n.setXYZ(a, x * l, y * l, z * l); n.setXYZ(b, x * l, y * l, z * l); } }
  const o = new THREE.Group(); o.add(new THREE.Mesh(g, shirtMat())); return o;
}
