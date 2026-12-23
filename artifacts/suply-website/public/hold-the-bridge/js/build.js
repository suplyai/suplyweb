// Geometry helpers: a merging builder, bevelled boxes, profiles, lofts and tubes.
import { THREE, v3 } from './core.js';

const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = v3(1, 1, 1), _p = v3(), _n = v3(), _nm = new THREE.Matrix3();
export const mtx = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), v3(sx, sy, sz));

export class Builder {
  constructor(uvScale = {}) { this.sets = new Map(); this.uvScale = uvScale; this.shade = null; this.base = null; }
  set(k) { let s = this.sets.get(k); if (!s) this.sets.set(k, s = { p: [], n: [], u: [], c: [], i: [] }); return s; }
  add(key, geo, m = null, color = 0xffffff) {
    const s = this.set(key), P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, C = geo.attributes.color, b = s.p.length / 3, us = this.uvScale[key];
    let M = m; if (this.base) M = M ? _m.multiplyMatrices(this.base, M) : this.base; if (M) _nm.getNormalMatrix(M); _c.set(color);
    const cr = _c.r, cg = _c.g, cb = _c.b, flip = M && M.determinant() < 0;
    for (let i = 0; i < P.count; i++) {
      _p.fromBufferAttribute(P, i); _n.fromBufferAttribute(N, i); if (M) { _p.applyMatrix4(M); _n.applyMatrix3(_nm).normalize(); }
      s.p.push(_p.x, _p.y, _p.z); s.n.push(_n.x, _n.y, _n.z);
      if (us) { const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z); if (ay > ax && ay > az) s.u.push(_p.x / us, _p.z / us); else if (ax > az) s.u.push(_p.z / us, _p.y / us); else s.u.push(_p.x / us, _p.y / us); } else s.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      let k = this.shade ? this.shade(_p.x, _p.y, _p.z, _n) : 1; s.c.push(cr * k * (C ? C.getX(i) : 1), cg * k * (C ? C.getY(i) : 1), cb * k * (C ? C.getZ(i) : 1));
    }
    const I = geo.index; if (I) for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), d = I.getX(i + 1), e = I.getX(i + 2); flip ? s.i.push(b + a, b + e, b + d) : s.i.push(b + a, b + d, b + e); } else for (let i = 0; i < P.count; i += 3) flip ? s.i.push(b + i, b + i + 2, b + i + 1) : s.i.push(b + i, b + i + 1, b + i + 2);
    return this;
  }
  box(key, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0) { return this.add(key, UNIT, mtx(x, y, z, rx, ry, rz, sx, sy, sz), color); }
  // box from min/max corners
  bb(key, x0, y0, z0, x1, y1, z1, color) { return this.box(key, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), color); }
  rbox(key, x, y, z, sx, sy, sz, r, color, rx = 0, ry = 0, rz = 0) { return this.add(key, chamfer(sx, sy, sz, r), mtx(x, y, z, rx, ry, rz), color); }
  // cylinder between two points
  rod(key, a, b, r, color, seg = 8, r2 = r, caps = true) { const d = _p.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()); return this.add(key, new THREE.CylinderGeometry(r2, r, L, seg, 1, !caps), new THREE.Matrix4().compose(v3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, v3(1, 1, 1)), color); }
  cyl(key, x, y, z, r, h, color, seg = 16, axis = 'y', r2 = r) { return this.add(key, new THREE.CylinderGeometry(r2, r, h, seg), mtx(x, y, z, axis === 'z' ? -Math.PI / 2 : 0, 0, axis === 'x' ? -Math.PI / 2 : 0), color); }
  geometry(key) { const s = this.sets.get(key), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(s.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(s.c, 3)); g.setIndex(s.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(s.i, 1) : new THREE.Uint16BufferAttribute(s.i, 1)); g.computeBoundingSphere(); return g; }
  build(mats, { cast = true, receive = true } = {}) { const g = new THREE.Group(); for (const k of this.sets.keys()) { const m = new THREE.Mesh(this.geometry(k), mats[k]); m.name = k; m.castShadow = cast && !mats[k].transparent; m.receiveShadow = receive; g.add(m); } return g; }
}
const UNIT = new THREE.BoxGeometry(1, 1, 1);

const chCache = new Map();
// Box with bevelled edges whose normals blend, so edges catch the light.
export function chamfer(sx, sy, sz, r) {
  const key = [sx, sy, sz, r].map(v => v.toFixed(4)).join(); if (chCache.has(key)) return chCache.get(key);
  r = Math.min(r, sx * .49, sy * .49, sz * .49); const hx = sx / 2, hy = sy / 2, hz = sz / 2, P = [], N = [], U = [], I = [], H = [hx, hy, hz];
  const quad = (v, n) => { const i = P.length / 3; for (let k = 0; k < v.length; k++) { P.push(...v[k]); N.push(...n[k]); U.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0); } I.push(i, i + 1, i + 2); if (v.length > 3) I.push(i, i + 2, i + 3); };
  const vert = (a, s, b, sb, c, sc) => { const p = [0, 0, 0]; p[a] = s * H[a]; p[b] = sb * (H[b] - r); p[c] = sc * (H[c] - r); return p; }, nor = (a, s) => { const n = [0, 0, 0]; n[a] = s; return n; };
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const b = (a + 1) % 3, c = (a + 2) % 3, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => vert(a, s, b, u, c, v)); if (s < 0) q.reverse(); quad(q, Array(4).fill(nor(a, s))); }
  for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, c = (a + 2) % 3; for (const s of [1, -1]) for (const t of [1, -1]) { const v = [vert(b, s, c, t, a, -1), vert(b, s, c, t, a, 1), vert(c, t, b, s, a, 1), vert(c, t, b, s, a, -1)], n = [nor(b, s), nor(b, s), nor(c, t), nor(c, t)]; if (s * t > 0) { v.reverse(); n.reverse(); } quad(v, n); } }
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) { const v = [vert(0, x, 1, y, 2, z), vert(1, y, 2, z, 0, x), vert(2, z, 0, x, 1, y)], n = [nor(0, x), nor(1, y), nor(2, z)]; if (x * y * z < 0) { v.reverse(); n.reverse(); } quad(v, n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); chCache.set(key, g); return g;
}
// Side profile [[forward, up], ...] extruded across x with a soft bevel. Forward maps to -z.
export function profile(pts, width, bevel = .002, seg = 2, holes = []) {
  const mk = (p, S) => { const s = new S(); p.forEach((q, i) => { if (q.length === 2) i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1]); else s.quadraticCurveTo(q[0], q[1], q[2], q[3]); }); s.closePath(); return s; };
  const s = mk(pts, THREE.Shape); s.holes = holes.map(h => mk(h, THREE.Path));
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: 10 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(Math.PI / 2); return smoothBy(g, 40);
}
export const lathe = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
// Rebuild normals, sharing them only across faces flatter than `deg`.
export function smoothBy(g, deg = 35) {
  g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, n = P.count, F = [], map = new Map(), a = v3(), b = v3(), c = v3(), cos = Math.cos(deg * Math.PI / 180), N = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); b.sub(a); c.sub(a); F.push(b.clone().cross(c)); }
  const k = i => `${Math.round(P.getX(i) * 2e4)},${Math.round(P.getY(i) * 2e4)},${Math.round(P.getZ(i) * 2e4)}`; for (let i = 0; i < n; i++) { const q = k(i); (map.get(q) || map.set(q, []).get(q)).push((i / 3) | 0); }
  const un = F.map(f => f.clone().normalize()); for (let i = 0; i < n; i++) { const f = (i / 3) | 0; a.set(0, 0, 0); for (const j of map.get(k(i))) if (un[f].dot(un[j]) > cos) a.add(F[j]); a.normalize(); N[i * 3] = a.x; N[i * 3 + 1] = a.y; N[i * 3 + 2] = a.z; }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
}
// Surface through a grid of points rows[i][j] = [x,y,z]
export function loft(rows, { closed = false, flip = false, uv = null, color = null } = {}) {
  const R = rows.length, C = rows[0].length, P = [], U = [], I = [], K = []; for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { P.push(...rows[i][j]); U.push(j / (C - 1), i / (R - 1)); if (color) K.push(...color(i, j, rows[i][j])); }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) { const a = i * C + j, b = a + 1, c = a + C, d = c + 1; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (color) g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  if (closed) { const N = g.attributes.normal; for (let i = 0; i < R; i++) { const a = i * C, b = a + C - 1; _n.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, _n.x, _n.y, _n.z); N.setXYZ(b, _n.x, _n.y, _n.z); } }
  return g;
}
export const tube = (pts, r, seg = 24, rad = 8, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p)), closed), seg, r, rad, closed);
