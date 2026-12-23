// Procedural source textures for the sea and sky, computed once at load.
import { THREE, rng, TAU, clamp } from './core.js';

function fft(re, im, n, inv) { // in-place radix-2
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = TAU / len * (inv ? 1 : -1), wr = Math.cos(a), wi = Math.sin(a), h = len >> 1;
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
  }
}
function fft2(re, im, n) {
  const r = new Float64Array(n), m = new Float64Array(n);
  for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { r[x] = re[y * n + x]; m[x] = im[y * n + x]; } fft(r, m, n, true); for (let x = 0; x < n; x++) { re[y * n + x] = r[x]; im[y * n + x] = m[x]; } }
  for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) { r[y] = re[y * n + x]; m[y] = im[y * n + x]; } fft(r, m, n, true); for (let y = 0; y < n; y++) { re[y * n + x] = r[y]; im[y * n + x] = m[y]; } }
}

// Tileable wind-sea slope field: RG = slope, B = slope² so mip levels keep the lost roughness.
export function slopeTexture(n = 256) {
  const R = rng(41), re = new Float64Array(n * n), im = new Float64Array(n * n);
  const gauss = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(TAU * R());
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const kx = x < n / 2 ? x : x - n, ky = y < n / 2 ? y : y - n, k = Math.hypot(kx, ky);
    if (k < 2 || k > n * 0.42) continue;
    const c = kx / k, dir = 0.25 + 0.75 * c * c, a = Math.pow(k, -1.95) * dir * Math.exp(-(k * k) / (n * n * 0.09));
    const hr = gauss() * a, hi = gauss() * a;
    // slope = i·k·h ; pack sx + i·sy into one complex transform
    const sxr = -kx * hi, sxi = kx * hr, syr = -ky * hi, syi = ky * hr, i = y * n + x;
    re[i] = sxr - syi; im[i] = sxi + syr;
  }
  fft2(re, im, n);
  let s = 0; for (let i = 0; i < n * n; i++) s += re[i] * re[i] + im[i] * im[i];
  const k = 1 / Math.sqrt(s / (n * n)); // unit rms
  const H = THREE.DataUtils.toHalfFloat, d = new Uint16Array(n * n * 4);
  for (let i = 0; i < n * n; i++) { const a = clamp(re[i] * k, -4, 4), b = clamp(im[i] * k, -4, 4); d[i * 4] = H(a); d[i * 4 + 1] = H(b); d[i * 4 + 2] = H(a * a + b * b); d[i * 4 + 3] = H(1); }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

const worley2 = (n, cells, seed) => {
  const R = rng(seed), px = [], py = []; for (let i = 0; i < cells * cells; i++) { px.push(R()); py.push(R()); }
  const f1 = new Float32Array(n * n), f2 = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * cells, v = y / n * cells, cx = Math.floor(u), cy = Math.floor(v); let a = 9, b = 9;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const gx = (cx + i + cells) % cells, gy = (cy + j + cells) % cells, id = gy * cells + gx, dx = cx + i + px[id] - u, dy = cy + j + py[id] - v, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    f1[y * n + x] = Math.sqrt(a); f2[y * n + x] = Math.sqrt(b);
  }
  return [f1, f2];
};
export function valueNoise2(n, cells, seed) {
  const R = rng(seed), g = Array.from({ length: cells * cells }, R), o = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * cells, v = y / n * cells, x0 = Math.floor(u), y0 = Math.floor(v); let fx = u - x0, fy = v - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
    o[y * n + x] = (g[y0 * cells + x0] * (1 - fx) + g[y0 * cells + x1] * fx) * (1 - fy) + (g[y1 * cells + x0] * (1 - fx) + g[y1 * cells + x1] * fx) * fy;
  }
  return o;
}
export function fbm2(n, c0, oct, seed) { const o = new Float32Array(n * n); let a = 0.5, s = 0; for (let i = 0; i < oct; i++) { const v = valueNoise2(n, c0 << i, seed + i); for (let j = 0; j < o.length; j++) o[j] += v[j] * a; s += a; a *= 0.5; } for (let j = 0; j < o.length; j++) o[j] /= s; return o; }

// R = foam lace, G = soft fbm, B = fine bubbles
export function foamTexture(n = 512) {
  const [a1, a2] = worley2(n, 9, 7), [b1, b2] = worley2(n, 21, 8), [c1, c2] = worley2(n, 48, 9), f = fbm2(n, 5, 6, 3), w = fbm2(n, 8, 5, 77);
  const d = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const x = i % n, y = (i / n) | 0, j = ((y + Math.floor((w[i] - 0.5) * 60) + n) % n) * n + (x + Math.floor((f[i] - 0.5) * 60) + n) % n;
    const la = 1 - clamp((a2[j] - a1[j]) * 2.4, 0, 1), lb = 1 - clamp((b2[j] - b1[j]) * 2.1, 0, 1), lc = 1 - clamp((c2[i] - c1[i]) * 1.8, 0, 1);
    const lace = clamp(Math.pow(la, 2.2) * 0.55 + Math.pow(lb, 1.8) * 0.4 + lc * 0.16 + (f[i] - 0.5) * 0.9, 0, 1);
    d[i * 4] = lace * 255; d[i * 4 + 1] = f[i] * 255; d[i * 4 + 2] = clamp(lc * 0.7 + lb * 0.3, 0, 1) * 255; d[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

// 3D noise for the clouds: R = perlin-worley body, G = fine worley for the wispy edges.
export function cloudNoise(n = 48) {
  const w3 = (cells, seed) => {
    const R = rng(seed), P = new Float32Array(cells ** 3 * 3).map(() => R()), o = new Float32Array(n ** 3);
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * cells, v = y / n * cells, w = z / n * cells, cx = u | 0, cy = v | 0, cz = w | 0; let m = 9;
      for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const id = (((cz + k + cells) % cells) * cells + (cy + j + cells) % cells) * cells + (cx + i + cells) % cells, dx = cx + i + P[id * 3] - u, dy = cy + j + P[id * 3 + 1] - v, dz = cz + k + P[id * 3 + 2] - w, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; }
      o[(z * n + y) * n + x] = 1 - Math.min(1, Math.sqrt(m));
    }
    return o;
  };
  const v3n = (cells, seed) => {
    const R = rng(seed), g = new Float32Array(cells ** 3).map(() => R()), o = new Float32Array(n ** 3), s = t => t * t * (3 - 2 * t);
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * cells, v = y / n * cells, w = z / n * cells, a = u | 0, b = v | 0, c = w | 0, fx = s(u - a), fy = s(v - b), fz = s(w - c), A = (a + 1) % cells, B = (b + 1) % cells, C = (c + 1) % cells, at = (i, j, k) => g[(k * cells + j) * cells + i];
      const l = (p, q, t) => p + (q - p) * t;
      o[(z * n + y) * n + x] = l(l(l(at(a, b, c), at(A, b, c), fx), l(at(a, B, c), at(A, B, c), fx), fy), l(l(at(a, b, C), at(A, b, C), fx), l(at(a, B, C), at(A, B, C), fx), fy), fz);
    }
    return o;
  };
  const p1 = v3n(4, 1), p2 = v3n(8, 2), p3 = v3n(16, 3), w1 = w3(4, 4), w2 = w3(8, 5), w3a = w3(14, 6), d = new Uint8Array(n ** 3 * 2);
  for (let i = 0; i < n ** 3; i++) {
    const per = p1[i] * 0.55 + p2[i] * 0.3 + p3[i] * 0.15, wor = w1[i] * 0.6 + w2[i] * 0.28 + w3a[i] * 0.12;
    d[i * 2] = clamp((per - (1 - wor) * 0.45 + 0.12) * 1.5, 0, 1) * 255; d[i * 2 + 1] = clamp(w2[i] * 0.6 + w3a[i] * 0.4, 0, 1) * 255;
  }
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
