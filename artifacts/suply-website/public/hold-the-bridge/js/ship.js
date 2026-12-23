// The container ship: hull, cargo, accommodation, bridge, collision and breakable glass.
// Ship space: bow towards -z, starboard +x, waterline y = 0, main deck y = 16, bridge deck y = 40.
import { THREE, G, Q, rng, clamp, lerp, damp, smooth, rand, pick, TAU, v3 } from './core.js';
import { Builder, mtx, chamfer, profile, lathe, loft, tube } from './build.js';
import * as T from './textures.js';

export const DECK = 40, MAIN = 16;
const WHITE = 0xe8eae6, CREAM = 0xd9d8ce, NAVY = 0x14304f, RED = 0x7e2a22, DECKC = 0x486255, GREY = 0x8d9499, YEL = 0xe0ac1e, ORANGE = 0xe2551f;
export const SHIP_NAME = 'SUPLY.AI';

export const deckHalf = (z, y = 16) => { const k = clamp(y / 16, 0, 1), zb = -200 - 8 * Math.pow(k, 1.2), t = clamp((z - zb) / (78 - 32 * k), 0, 1); let w = 30.5 * Math.pow(1 - Math.pow(1 - t, 2.1 + .5 * k), .92 - .15 * k); if (z > 150) { const s = (z - 150) / 50; w *= 1 - .2 * s * s * (1 - k); } return w; };

export class Ship {
  constructor(scene) {
    this.group = new THREE.Group(); this.group.name = 'ship'; this.group.rotation.order = 'YXZ'; scene.add(this.group);
    this.walls = []; this.floors = []; this.solids = []; this.panes = []; this.t = 0; this.heel = 0; this.heelT = 0; this.spin = []; this.lamps = []; this.nightK = 0;
    this.radarOK = true; this.kick = v3();
    this.materials(); this.hull(); this.cargo(); this.block(); this.bridge(); this.bridgeRoof(); this.wings(); this.stairs(); this.decks(); this.lifeboats(); this.foredeck(); this.funnel(); this.glass(); this.screens(); this.interiorLights(); this.makeFloors(); this.razor();
    this.group.updateMatrixWorld(true);
  }
  materials() {
    const st = T.steel(512, 1), st0 = T.steel(512, .12, 9), dk = T.deck(), hp = T.hullPaint(), wd = T.wood(512, 0); this.woodTex = wd;
    const S = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), ns = v => new THREE.Vector2(v, v);
    this.M = {
      hull: S({ ...hp, roughness: .5, metalness: .05, normalScale: ns(.6) }), paint: S({ ...st, roughness: .52, metalness: .05, normalScale: ns(.4) }), clean: S({ ...st0, roughness: .45, normalScale: ns(.25) }),
      deck: S({ ...dk, roughness: .86, normalScale: ns(.5) }), rail: S({ roughness: .4, metalness: .1 }),
      inn: S({ ...st0, roughness: .72, envMapIntensity: .95, normalScale: ns(.12) }), ceil: S({ ...st0, roughness: .9, envMapIntensity: .6, normalScale: ns(.1), emissive: 0xfff2dd, emissiveIntensity: .2 }), floor: S({ ...T.lino(), roughness: .36, envMapIntensity: .75, normalScale: ns(.10) }), con: S({ ...st0, roughness: .42, metalness: .1, envMapIntensity: .9, normalScale: ns(.2) }),
      dark: S({ roughness: .48, envMapIntensity: .6 }), leather: S({ ...st0, roughness: .5, envMapIntensity: .5, normalScale: ns(.8) }), metal: S({ roughness: .32, metalness: .95 }), wood: S({ ...wd, roughness: .5, envMapIntensity: .5 }),
      win: S({ roughness: .06, metalness: .0, envMapIntensity: 1.5 }), winlit: S({ roughness: .1, emissive: 0xffc27a, emissiveIntensity: 0 }), lamp: new THREE.MeshBasicMaterial({ color: 0xffffff }), hazard: S({ map: T.hazard(), roughness: .6 }), sack: S({ ...T.burlap(), roughness: .96, normalScale: ns(1.1) }), brass: S({ roughness: .28, metalness: .95 }), led: new THREE.MeshBasicMaterial({ vertexColors: true }),
    };
    const M = this.M; T.wear(M.hull, .85, .9, .55, .5); T.wear(M.paint, .8, .75, .75, .35); T.wear(M.clean, .55, .5, .35, .25); T.wear(M.deck, .9, 0, .5, .30); T.wear(M.rail, .55, .3, .85, .2); T.wear(M.inn, .35, .22, 0, .1); T.wear(M.con, .4, .15, 0, .15); T.wear(M.floor, .6, 0, 0, .3); T.wear(M.ceil, .25, 0, 0, .1); T.wear(M.hazard, .9, .2, .3, .5);
    this.UV = { hull: 26, paint: 3.4, clean: 3, deck: 3.6, inn: 2.4, ceil: 2.4, floor: 2, con: 1.6, leather: .9, wood: .8, hazard: .5, sack: .16 };
  }
  B() { return new Builder(this.UV); }
  put(b, o) { const g = b.build(this.M, o); this.group.add(g); return g; }
  wall(x0, y0, z0, x1, y1, z1, o = {}) { const w = { x0: Math.min(x0, x1), y0, z0: Math.min(z0, z1), x1: Math.max(x0, x1), y1, z1: Math.max(z0, z1), ...o }; if (!o.shotOnly) this.walls.push(w); if (!o.walkOnly) this.solids.push(w); return w; }

  hull() {
    const zs = []; for (let i = 0; i <= 90; i++) zs.push(i / 90); const ys = [-4, -1.5, 0, 1.6, 1.61, 4, 7, 10, 13, 14.2, 14.21, 15.2, 15.21, 16.6];
    const side = s => loft(ys.map(y => zs.map(u => { const k = clamp(y / 16, 0, 1.04), zb = -200 - 8 * Math.pow(Math.max(0, k), 1.2), z = zb + (200 - zb) * Math.pow(u, 1.55); return [s * deckHalf(z, y), y, z]; })), { flip: s > 0, color: (i, j) => { const y = ys[i], c = new THREE.Color(y < 1.605 ? RED : y > 14.205 && y < 15.205 ? 0xdfe3e2 : NAVY); return [c.r, c.g, c.b]; } });
    const b = this.B(); for (const s of [1, -1]) b.add('hull', side(s));
    // transom
    b.add('hull', loft([-4, 1.6, 16.6].map(y => [-1, -.5, 0, .5, 1].map(u => [u * deckHalf(200, y), y, 200])), {}), null, NAVY);
    // bulwark round the bow
    const bw = s => loft([[16.5, 0], [18.1, .25]].map(([y, o]) => zs.filter(u => u < .34).map(u => { const z = -208 + 408 * Math.pow(u, 1.55); return [s * (deckHalf(z, 16) + o), y, z]; })), { flip: s > 0 });
    for (const s of [1, -1]) { b.add('hull', bw(s), null, NAVY); b.add('hull', loft([[18.1, .25], [18.1, -.12], [16, -.12]].map(([y, o]) => zs.filter(u => u < .34).map(u => { const z = -208 + 408 * Math.pow(u, 1.55); return [s * Math.max(0, deckHalf(z, 16) + o), y, z]; })), { flip: s > 0 }), null, 0xcfd3d2); }
    // deck plate
    b.add('deck', loft(zs.map(u => { const z = -207.8 + 407.8 * Math.pow(u, 1.55), w = Math.max(.02, deckHalf(z, 16)); return [-w, -w * .5, 0, w * .5, w].map(x => [x, 16, z]); }), { flip: true }), null, DECKC);
    b.bb('hull', -30.5, 15.7, -160, -30.2, 16.35, 199, 0xcfd3d2); b.bb('hull', 30.2, 15.7, -160, 30.5, 16.35, 199, 0xcfd3d2);
    this.put(b);
    // company lettering along the parallel midbody
    const tx = T.label([T.LINES[0]], 2048, 256, { fg: '#fbfaf6', gap: 16, font: '800 262px ' + T.NAMEF }), m = new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(88, 11), m); p.position.set(s * 30.56, 7.9, 40); p.rotation.y = s * Math.PI / 2; this.group.add(p); }
    const nm = T.label([SHIP_NAME], 1024, 96, { fg: '#fbfaf6', gap: 5, font: '800 96px ' + T.NAMEF }), nmat = new THREE.MeshStandardMaterial({ map: nm, transparent: true, roughness: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); this.nameMat = nmat;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(26, 2.4), nmat); p.position.set(0, 11, 200.06); this.group.add(p);
    this.solids.push({ x0: -30.5, x1: 30.5, y0: -5, y1: 16, z0: -178, z1: 200 });
  }
  cargo() {
    const R = rng(2024), at = T.containerAtlas(), cols = [0x9c2f27, 0x1f4f86, 0x2c6e49, 0xc46a1f, 0x8a8f92, 0x6a2a3a, 0x20615f, 0xd3d5d0, 0x3b3f58, 0xb98a1d, 0x7c3b22, 0x2f7da6], L = 12.19, W = 2.44, H = 2.59;
    // body with corner posts and rails that stand proud
    const P = [], N = [], U = [], RG = [], I = []; const face = (o, u, v, n, region) => { const i = P.length / 3; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b); N.push(...n); U.push(a, b); RG.push(region); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    const w = W / 2 - .035, l = L / 2 - .04, h = H; // regions 0 side, 1 aft end, 2 forward end, 3 roof, 4 plain
    face([w, .1, l], [0, 0, -2 * l], [0, h - .16, 0], [1, 0, 0], 0); face([-w, .1, -l], [0, 0, 2 * l], [0, h - .16, 0], [-1, 0, 0], 0); face([-w, .1, l], [2 * w, 0, 0], [0, h - .16, 0], [0, 0, 1], 1); face([w, .1, -l], [-2 * w, 0, 0], [0, h - .16, 0], [0, 0, -1], 2); face([-w, h - .05, l], [2 * w, 0, 0], [0, 0, -2 * l], [0, 1, 0], 3);
    const bar = (x0, y0, z0, x1, y1, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); const b = P.length / 3; for (let i = 0; i < 24; i++) { P.push(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); U.push(.5, .5); RG.push(4); } for (let i = 0; i < 36; i++) I.push(b + g.index.getX(i)); };
    const X = W / 2, Z = L / 2; for (const sx of [-1, 1]) { for (const sz of [-1, 1]) bar(sx > 0 ? X - .15 : -X, 0, sz > 0 ? Z - .16 : -Z, sx > 0 ? X : -X + .15, H, sz > 0 ? Z : -Z + .16); bar(sx > 0 ? X - .09 : -X, 0, -Z, sx > 0 ? X : -X + .09, .15, Z); bar(sx > 0 ? X - .09 : -X, H - .1, -Z, sx > 0 ? X : -X + .09, H, Z); } for (const sz of [-1, 1]) { bar(-X, 0, sz > 0 ? Z - .09 : -Z, X, .15, sz > 0 ? Z : -Z + .09); bar(-X, H - .12, sz > 0 ? Z - .09 : -Z, X, H, sz > 0 ? Z : -Z + .09); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('rg', new THREE.Float32BufferAttribute(RG, 1)); g.setIndex(I);
    const list = [], bays = []; const fwd = k => 17 - 13.9 * k - L / 2, aft = k => 43 + 13.9 * k + L / 2;
    for (let k = 0; k < 13; k++) bays.push([fwd(k), k < 1 ? 5 : k > 10 ? 3 : k > 7 ? 4 : 5, k]); for (let k = 0; k < 11; k++) if (k !== 6) bays.push([aft(k), k < 1 ? 7 : 8, 50 + k]);
    for (const [z, tiers, id] of bays) {
      const half = Math.min(26.3, deckHalf(z - 6, 16) - 4), nc = Math.floor(half * 2 / 2.5), x0 = -(nc - 1) * 1.25; let top = 0; const hs = []; let cur = tiers; for (let c = 0; c < nc; c++) { if (R() < .3) cur = clamp(tiers - Math.floor(R() * 2.4), 2, tiers); hs.push(cur); top = Math.max(top, cur); }
      for (let c = 0; c < nc; c++) for (let t = 0; t < hs[c]; t++) {
        const exposed = t >= hs[c] - 1 || c < 1 || c > nc - 2 || t >= Math.min(hs[c - 1] ?? 0, hs[c + 1] ?? 0) || id === 0 || id === 50 || id === 12; if (!exposed && !(t >= hs[c] - 2)) continue;
        const y = 17.7 + t * 2.62, ao = clamp(.45 + .55 * (t + 1) / hs[c], .4, 1), run = R() < .5 ? cols[(id * 7 + c) % cols.length] : pick2(R, cols); list.push({ x: x0 + c * 2.5, y, z: z + (R() - .5) * .05, c: run, ao: c < 1 || c > nc - 2 ? 1 : ao, v: Math.floor(R() * 5), e: run === 0xd3d5d0 && R() < .7 ? 4 : Math.floor(R() * 3), r: R() < .5 });
      }
      this.wall(x0 - 1.3, 16, z - L / 2, -x0 + 1.3, 17.7 + top * 2.62, z + L / 2, { mat: 'container' });
    }
    const n = list.length, im = new THREE.InstancedMesh(g, null, n), A = new Float32Array(n * 3), m = new THREE.Matrix4(), col = new THREE.Color();
    list.forEach((o, i) => { m.makeRotationY(o.r ? Math.PI : 0); if (o.z > 20 && o.z < 50) m.makeRotationY(Math.PI); m.setPosition(o.x, o.y, o.z); im.setMatrixAt(i, m); im.setColorAt(i, col.set(o.c).multiplyScalar(.9 + R() * .22)); A.set([o.v, o.e, o.ao], i * 3); }); g.setAttribute('va', new THREE.InstancedBufferAttribute(A, 3));
    const mt = new THREE.MeshStandardMaterial({ map: at.map, normalMap: at.normalMap, roughness: .55, metalness: .08, normalScale: new THREE.Vector2(.9, .9) });
    mt.onBeforeCompile = s => {
      s.uniforms.tGr = { value: T.grunge() }; s.uniforms.uWear = { value: new THREE.Vector4(1, 1, 1, 1) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float rg; attribute vec3 va; varying float vAo; varying vec3 vWp,vWn; varying float vAge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 cO=instanceMatrix[3].xyz; vWp=position+cO*vec3(1.37,2.11,1.73); vWn=normal; vAge=fract(sin(dot(cO,vec3(12.99,78.23,37.72)))*4375.85);').replace('#include <uv_vertex>', `#include <uv_vertex>
        { vec2 q=uv; float hh=${at.H}.; if(rg<.5){ float r=va.x; q=vec2(uv.x,1.-(r+1.-uv.y)*${at.rowH}./hh); } else if(rg<2.5){ float e=rg<1.5?va.y:3.; q=vec2((e+uv.x)*${at.ew}./${at.W}.,1.-(${at.ends}.+(1.-uv.y)*448.)/hh); } else if(rg<3.5){ q=vec2((${at.rx}.+(${at.W - at.rx}.)*(.03+.94*uv.x))/${at.W}.,1.-(${at.ends}.+(1.-uv.y)*448.)/hh); } else q=vec2(.0117,1.-24./hh); vMapUv=q; vNormalMapUv=q; vAo=va.z; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo,vAge; varying vec3 vWp,vWn; float gWr=1.;\n' + T.WEAR_GLSL).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*gWr,.2,1.);').replace('#include <map_fragment>', 'vec4 mt=texture2D(map,vMapUv);').replace('#include <color_fragment>', '{ float up=step(.6,vWn.y); vec4 w=wearAt(vWp,normalize(vWn),gWr); w*=vec4(.75+.5*vAge+up*.35,.5+vAge*.9,.35+vAge*vAge*1.3,.35+vAge*.85+up*.5); vec3 base=mt.rgb*mix(vColor,vec3(dot(vColor,vec3(.3,.6,.1))),.14+.22*vAge); diffuseColor.rgb=wearCol(mix(mt.rgb,base,smoothstep(.25,.95,mt.a)),w)*vAo; diffuseColor.a=1.; }');
    };
    im.material = mt; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; this.group.add(im); this.containers = im;
    // hatch coamings, lashing bridges
    const b = this.B(); for (const [z] of bays) { const half = Math.min(26.6, deckHalf(z - 6, 16) - 3.8); b.bb('paint', -half, 16, z - 6.2, half, 17.65, z + 6.2, 0x7d8a86); }
    for (const [z, t] of bays) { const zz = z + 6.95, half = Math.min(26.4, deckHalf(z, 16) - 4), hh = 16 + Math.min(4, t) * 2.62; if (zz > 14 && zz < 44) continue; for (let x = -half; x <= half + .1; x += half / 5) b.bb('paint', x - .16, 16, zz - .5, x + .16, hh, zz + .5, 0xb9b06a); for (const y of [20.2, 22.9, hh]) if (y <= hh) b.bb('paint', -half, y, zz - .55, half, y + .18, zz + .55, 0xb9b06a); }
    this.put(b);
  }
  // ---- helpers for ship furniture
  railing(b, pts, y, { h = 1.1, key = 'rail', color = 0xe9ebe8, step = 1.6, toe = true } = {}) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az, ay = y] = pts[i], [bx, bz, by = y] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / step));
      for (let k = 0; k <= n; k++) { const t = k / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), yy = lerp(ay, by, t); b.box(key, x, yy + h / 2, z, .045, h, .045, color); }
      for (const f of [1, .66, .34]) b.rod(key, [ax, ay + h * f, az], [bx, by + h * f, bz], f === 1 ? .032 : .02, color, 6, f === 1 ? .032 : .02, false);
      if (toe && ay === by) { const dx = (bx - ax) / L, dz = (bz - az) / L; b.box(key, (ax + bx) / 2, ay + .07, (az + bz) / 2, Math.abs(dx) * L + .02, .14, Math.abs(dz) * L + .02, color); }
    }
  }
  cable(b, pts, y) { // sagging wire rail that hardly blocks the view
    for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2.5)); for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); b.rod('rail', [x, y, z], [x, y + 1.02, z], .026, 0x565c60, 8); if (k === n) break; const X = lerp(ax, bx, (k + 1) / n), Z = lerp(az, bz, (k + 1) / n); for (const h of [.98, .64, .32]) { const m = [(x + X) / 2, y + h - .055, (z + Z) / 2]; b.rod('rail', [x, y + h, z], m, .0085, 0x2a2e31, 5, .0085, false); b.rod('rail', m, [X, y + h, Z], .0085, 0x2a2e31, 5, .0085, false); } } }
  }
  block() {
    const b = this.B(), x = 22, z0 = 22, z1 = 34; b.bb('clean', -x, 16, z0, x, 39.7, z1, WHITE); this.wall(-x, 16, z0, x, 39.72, z1, { mat: 'steel' });
    const R = rng(5);
    for (let l = 0; l < 8; l++) {
      const y = 16 + l * 3; b.bb('clean', -x - .12, y - .07, z0 - .12, x + .12, y + .07, z1 + .12, 0xc9cdc9);
      for (const [z, s] of [[z0, -1], [z1, 1]]) for (let i = 0; i < 17; i++) { const wx = -20 + i * 2.5; if (s > 0 && Math.abs(wx) > 3.6 && Math.abs(wx) < 15.4) continue; if (s < 0 && l > 1 && l < 5 && Math.abs(wx) < 13) continue; b.box('clean', wx, y + 1.75, z + s * .03, 1.0, .95, .08, 0xb9bdbb); b.box(R() < .35 ? 'winlit' : 'win', wx, y + 1.75, z + s * .06, .82, .77, .06, 0x18222a); }
      for (const s of [1, -1]) for (let i = 0; i < 4; i++) { b.box('clean', s * (x + .03), y + 1.75, z0 + 1.6 + i * 2.9, .08, .95, 1.0, 0xb9bdbb); b.box(R() < .35 ? 'winlit' : 'win', s * (x + .06), y + 1.75, z0 + 1.6 + i * 2.9, .06, .77, .82, 0x18222a); }
    }
    // painted slogans, pipes, vents, main deck doors
    const lab = T.label(['SAFETY FIRST'], 1024, 128, { fg: '#15395c', font: '800 120px "Saira Extra Condensed","Arial Narrow",sans-serif' }), lab2 = T.label(['NO SMOKING'], 1024, 128, { fg: '#b3261e', font: '800 120px "Saira Extra Condensed","Arial Narrow",sans-serif' }), pm = t => new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: .5 });
    for (const [t, y] of [[lab, 28.6], [lab2, 25.4]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(19, 2.4), pm(t)); p.position.set(0, y, z0 - .1); p.rotation.y = Math.PI; this.group.add(p); }
    for (const s of [1, -1]) { b.rod('rail', [s * 21.3, 16, z1 + .18], [s * 21.3, 39.6, z1 + .18], .09, 0xd2d5d2); b.rod('rail', [s * 20.9, 16, z1 + .18], [s * 20.9, 39.6, z1 + .18], .06, 0xc0392b); b.rod('rail', [s * (x + .2), 16, z0 + .5], [s * (x + .2), 39.6, z0 + .5], .08, 0xd2d5d2);
      for (const dz of [z1 + .05]) { b.rbox('clean', s * 18.5, 17.15, dz, 1.0, 2.1, .1, .03, 0x7d8f9a); b.box('rail', s * 18.15, 17.15, dz + .08, .05, .22, .06, 0x222222); b.box('clean', s * 18.5, 18.45, dz + .3, 1.4, .07, .7, 0xc9cdc9); this.lampAt(s * 18.5, 18.9, dz + .12, .5, .12, .1); }
      b.rbox('paint', s * 12, 17.0, z1 + .3, .8, 1.3, .35, .04, 0xb3261e); }
    for (let i = 0; i < 6; i++) b.rbox('paint', -8 + i * 3.2, 37.9, z0 - .35, 1.1, 1.0, .6, .05, 0xc4c8c5);
    this.put(b);
  }
  lampAt(x, y, z, sx, sy, sz) { this.lamps.push([x, y, z, sx, sy, sz]); }
  bridge() {
    const b = this.B(), Y = DECK, C = 43; // wheelhouse x ±12, z 20..30
    b.bb('floor', -12, Y - .25, 20, 12, Y + .005, 30, 0x5d6f7a); b.bb('paint', -12, Y - .4, 20, 12, Y - .2, 30, 0xcfd3d0);
    // ceiling with panels
    b.bb('ceil', -12, C, 20, 12, C + .06, 30, 0xd9dbd5); for (let x = -11; x < 12; x += 2) b.bb('inn', x - .015, C - .012, 20.2, x + .015, C + .01, 29.9, 0x8f938f); for (let z = 21; z < 30; z += 1.5) b.bb('inn', -11.9, C - .012, z - .015, 11.9, C + .01, z + .015, 0x8f938f);
    for (const x of [-9, -3, 3, 9]) for (const z of [24.2, 28]) { b.rbox('inn', x, C - .04, z, 1.3, .09, .32, .02, 0xf2f2ec); this.lampAt(x, C - .092, z, 1.15, .02, .2); }
    // walls: outside white, inside pale grey. Openings are left for glass and doors.
    const W = (x0, y0, z0, x1, y1, z1, solid = true) => { const t = .06, dx = x1 - x0, dz = z1 - z0; if (dx > dz) { const out = z0 < 25 ? z0 : z1; b.bb('clean', x0, y0, out < 25 ? z0 : z1 - t, x1, y1, out < 25 ? z0 + t : z1, WHITE); b.bb('inn', x0, y0, out < 25 ? z0 + t : z0, x1, y1, out < 25 ? z1 : z1 - t, 0xc9cbc3); } else { const p = x0 > 0; b.bb('clean', p ? x1 - t : x0, y0, z0, p ? x1 : x0 + t, y1, z1, WHITE); b.bb('inn', p ? x0 : x0 + t, y0, z0, p ? x1 - t : x1, y1, z1, 0xc9cbc3); } if (solid) this.wall(x0, y0, z0, x1, y1, z1, { mat: 'steel' }); };
    const sill = Y + .92, head = Y + 2.5; this.sill = sill; this.head = head;
    W(-12, Y, 19.9, 12, sill, 20.06); W(-12, head, 19.9, 12, C, 20.06);
    const mull = (x, z, dx, dz) => { b.bb('clean', x - dx, sill, z - dz, x + dx, head, z + dz, 0xdfe2de); this.wall(x - dx, sill, z - dz, x + dx, head, z + dz, { mat: 'steel' }); };
    const pw = 24 / 9; for (let i = 0; i <= 9; i++) mull(-12 + i * pw, 19.98, .07, .09); for (let i = 0; i < 9; i++) this.pane(-12 + i * pw + .07, -12 + (i + 1) * pw - .07, 19.98, 'z', -1);
    for (const s of [1, -1]) {
      const X0 = s > 0 ? 11.9 : -12.06, X1 = s > 0 ? 12.06 : -11.9, sx = s * 11.98; W(X0, Y, 20, X1, sill, 26.2); W(X0, head, 20, X1, C, 27.8); W(X0, Y, 27.8, X1, C, 30);
      for (const z of [20.05, 23.1, 26.12]) mull(sx, z, .09, .07); this.pane(20.12, 23.03, sx, 'x', s); this.pane(23.17, 26.05, sx, 'x', s);
      b.rbox('clean', s * 12.5, Y + 1.1, 28.45, 1.0 * .08, 2.15, 1.45, .02, 0xd5d9d5); b.rbox('win', s * 12.5, Y + 1.6, 28.45, .1, .6, .5, .02, 0x18222a); b.box('rail', s * 12.56, Y + 1.05, 27.95, .06, .05, .2, 0x222222); // door hooked open
      b.bb('hazard', s * 11.7 - .3, Y + .006, 26.2, s * 11.7 + .3, Y + .012, 27.8, 0xffffff);
    }
    // aft wall with door in the middle
    W(-12, Y, 29.94, -5.8, C, 30.1); W(-5.8, Y, 29.94, -.9, sill, 30.1); W(-5.8, head, 29.94, 4.3, C, 30.1); W(.9, Y, 29.94, 4.3, sill, 30.1); W(4.3, Y, 29.94, 12, C, 30.1); W(-1.05, sill, 29.94, -.9, head, 30.1); W(.9, sill, 29.94, 1.05, head, 30.1); mull(-3.4, 30.02, .06, .08); mull(-5.8, 30.02, .06, .08); mull(4.3, 30.02, .06, .08);
    this.pane(-5.74, -3.46, 30.02, 'z', 1); this.pane(-3.34, -1.05, 30.02, 'z', 1); this.pane(1.05, 4.24, 30.02, 'z', 1);
    b.rbox('clean', 1.55, Y + 1.1, 30.55, 1.1, 2.1, .07, .02, 0xd5d9d5, 0, .35, 0); b.bb('hazard', -.9, Y + .006, 29.5, .9, Y + .012, 29.95, 0xffffff);
    this.console(b); this.furniture(b); this.put(b);
    b.sets.clear();
  }
  console(b) {
    const Y = DECK, z = 22.5, K = 0x56636e, K2 = 0x59646d; const prof = [[0, 0], [0, .72], [-.07, .75], [-.07, .8], [.30, .83], [.74, 1.2], [.98, 1.2], [.98, 0]];
    for (const [cx, w] of [[-5.05, 4.4], [0, 5.5], [5.05, 4.4]]) { b.add('con', profile(prof, w - .02, .012), mtx(cx, Y, z), cx ? K : 0x5e6b76); }
    this.wall(-7.26, Y, 21.5, 7.26, Y + 1.15, z + .08, { mat: 'steel' });
    const ang = Math.atan2(.37, .44), on = (x, f, up = .012) => { const t = f; return mtx(x, Y + .83 + .37 * t + Math.cos(ang) * up, z - .30 - .44 * t + Math.sin(ang) * up, 0, 0, 0).multiply(new THREE.Matrix4().makeRotationX(-(Math.PI / 2 - ang) + 0)); }; // local: x across, y up the slope, z out
    this.screenAt = []; const names = ['engine', 'ecdis', 'radar', 'conn', 'radar', 'cctv', 'engine2']; const xs = [-6.35, -4.35, -2.0, 0, 2.0, 4.35, 6.35];
    xs.forEach((x, i) => { const m = on(x, .5, 0); b.add('dark', chamfer(.80, .56, .05, .012), m, 0x15181b); this.screenAt.push({ name: names[i], m: on(x, .5, .028), w: .72, h: .48 }); });
    // switch gear between the screens and along the desk
    const R = rng(33), knob = [0xd8dad6, 0x2b2f33, 0xb3261e, 0xd9a21b, 0x2f8f57]; for (let i = 0; i < 170; i++) { const x = -7 + R() * 14; if (xs.some(q => Math.abs(q - x) < .45)) continue; const f = .1 + Math.floor(R() * 7) * .13, m = on(x, f, .012); if (R() < .55) b.add('dark', chamfer(.028, .028, .026, .005), m, pick2(R, knob)); else b.add('dark', new THREE.CylinderGeometry(.011, .015, .035, 10), m.multiply(mtx(0, 0, 0, Math.PI / 2)), 0x1c1f22); }
    this.ledM = []; for (let i = 0; i < 80; i++) { const x = -7 + R() * 14; if (xs.some(q => Math.abs(q - x) < .45)) continue; b.add('led', chamfer(.012, .012, .01, .002), on(x, .05 + R() * .9, .012), pick2(R, [0x2dff7a, 0x2dff7a, 0xffb020, 0xff3a28, 0x5ab8ff])); }
    for (const x of [-4.35, 2.0, -2.0]) { b.rbox('dark', x, Y + .835, z - .14, .44, .022, .15, .006, 0x1b1e21); for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) b.rbox('dark', x - .2 + c * .033, Y + .85, z - .195 + r * .033, .026, .012, .026, .004, 0x3a3f44); b.add('dark', new THREE.SphereGeometry(.026, 14, 10), mtx(x + .3, Y + .845, z - .13), 0xa32018); }
    // engine telegraph and thruster sticks
    b.rbox('dark', .62, Y + .87, z - .14, .16, .1, .24, .015, 0x23272b); b.rod('metal', [.62, Y + .9, z - .14], [.62, Y + 1.03, z - .2], .008, 0xcfd2d4); b.add('dark', new THREE.SphereGeometry(.024, 14, 10), mtx(.62, Y + 1.04, z - .205), 0x101214);
    b.rbox('dark', -.62, Y + .87, z - .14, .2, .07, .2, .015, 0x23272b); b.rod('metal', [-.62, Y + .9, z - .14], [-.62, Y + .97, z - .14], .007, 0xcfd2d4); b.add('dark', new THREE.SphereGeometry(.018, 12, 8), mtx(-.62, Y + .98, z - .14), 0xb3261e);
    // VHF handsets with coiled leads
    for (const x of [-3.15, 3.2, 5.6]) { b.rbox('dark', x, Y + .87, z - .16, .19, .08, .15, .012, 0x15181b); b.rbox('dark', x, Y + .93, z - .16, .055, .045, .2, .016, 0x0f1113); const p = []; for (let i = 0; i < 60; i++) { const t = i / 59; p.push([x + .1 + Math.cos(i * 1.1) * .011 + t * .12, Y + .86 - Math.sin(t * Math.PI) * .012, z - .1 + Math.sin(i * 1.1) * .011 + t * .02]); } b.add('dark', tube(p, .0035, 160, 5), null, 0x0c0d0e); }
    // coffee, because it is going to be that kind of afternoon
    b.add('dark', lathe([[0, 0], [.037, 0], [.04, .01], [.04, .095], [.036, .095], [.034, .012], [0, .012]], 20), mtx(1.25, Y + .822, z - .1), 0xe8e6df); b.add('dark', new THREE.TorusGeometry(.024, .006, 8, 14), mtx(1.297, Y + .872, z - .1), 0xe8e6df); b.add('dark', new THREE.CircleGeometry(.034, 18), mtx(1.25, Y + .9, z - .1, -Math.PI / 2), 0x2a160a);
    // helm
    b.rbox('con', 0, Y + .5, 23.55, .5, 1.0, .42, .03, 0x3c4650); b.rbox('con', 0, Y + 1.05, 23.52, .56, .1, .46, .02, 0x59646d, .3); this.wall(-.28, Y, 23.32, .28, Y + 1.05, 23.78, { mat: 'steel' });
    const w = new Builder(this.UV); w.add('dark', new THREE.TorusGeometry(.17, .016, 10, 36), null, 0x15181b); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .52; w.rod('metal', [0, 0, 0], [Math.cos(a) * .165, Math.sin(a) * .165, 0], .009, 0xbfc3c6); } w.cyl('metal', 0, 0, 0, .035, .05, 0xbfc3c6, 16, 'z'); this.wheel = w.build(this.M); this.wheel.position.set(0, Y + 1.12, 23.82); this.wheel.rotation.x = -.35; this.group.add(this.wheel);
    // overhead instruments
    b.rbox('con', 0, Y + 2.72, 20.62, 9.6, .4, .3, .02, 0x3c4650, .32); const dials = T.canvas(2048, 128); this.dialTex = this.paintDials(dials); const dm = new THREE.Mesh(new THREE.PlaneGeometry(9.3, .33), new THREE.MeshBasicMaterial({ map: this.dialTex, color: 0x9a9a9a })); dm.position.set(0, Y + 2.69, 20.785); dm.rotation.x = .32; this.group.add(dm); this.dialMesh = dm;
  }
  paintDials([c, x]) {
    x.fillStyle = '#20262b'; x.fillRect(0, 0, 2048, 128); const D = (cx, t, v, a0 = 2.4, a1 = 7) => { x.fillStyle = '#0b0d0f'; x.beginPath(); x.arc(cx, 62, 54, 0, 7); x.fill(); x.strokeStyle = '#e8eae6'; x.lineWidth = 2; for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; x.beginPath(); x.moveTo(cx + Math.cos(a) * 48, 62 + Math.sin(a) * 48); x.lineTo(cx + Math.cos(a) * (i % 3 ? 42 : 36), 62 + Math.sin(a) * (i % 3 ? 42 : 36)); x.stroke(); } x.strokeStyle = '#ff6a2a'; x.lineWidth = 3; const a = a0 + (a1 - a0) * v; x.beginPath(); x.moveTo(cx, 62); x.lineTo(cx + Math.cos(a) * 42, 62 + Math.sin(a) * 42); x.stroke(); x.fillStyle = '#e8eae6'; x.font = '600 13px sans-serif'; x.textAlign = 'center'; x.fillText(t, cx, 96); };
    D(120, 'RPM', .7); D(290, 'RUDDER', .5, 3.6, 5.8); D(460, 'WIND', .4); D(1590, 'SPEED', .74); D(1760, 'ROT', .5, 3.6, 5.8); D(1930, 'DEPTH', .9);
    for (const [cx, a, bb] of [[720, '18.4 kn', 'SPEED LOG'], [1024, '247°', 'GYRO HEADING'], [1330, '13:42', 'SHIP TIME']]) { x.fillStyle = '#07110c'; x.fillRect(cx - 120, 14, 240, 100); x.fillStyle = '#ffb347'; x.font = '700 62px "Saira Extra Condensed",sans-serif'; x.textAlign = 'center'; x.fillText(a, cx, 76); x.fillStyle = '#9aa39c'; x.font = '600 16px sans-serif'; x.fillText(bb, cx, 104); }
    return T.tex(c, { clamp: true });
  }
  furniture(b) {
    const Y = DECK, R = rng(71);
    for (const x of [-2.7, 2.7]) { // pilot chairs
      const z = 24.6; b.cyl('metal', x, Y + .03, z, .34, .06, 0x8b9094, 24); b.cyl('metal', x, Y + .3, z, .055, .5, 0xb9bdc0, 16); b.rbox('dark', x, Y + .52, z, .5, .06, .5, .02, 0x23272b); b.rbox('leather', x, Y + .62, z - .02, .56, .15, .54, .055, 0x2a2523); b.rbox('leather', x, Y + 1.0, z + .27, .54, .72, .13, .055, 0x2a2523, .14); b.rbox('leather', x, Y + 1.47, z + .345, .32, .2, .1, .04, 0x2a2523, .14); for (const s of [1, -1]) { b.rbox('leather', x + s * .33, Y + .86, z, .08, .06, .4, .025, 0x2a2523); b.rod('dark', [x + s * .33, Y + .56, z + .1], [x + s * .33, Y + .84, z + .06], .018, 0x23272b); }
      this.wall(x - .3, Y, z - .3, x + .3, Y + 1.5, z + .38, { mat: 'soft' });
    }
    // chart table, port aft
    b.rbox('wood', -8.4, Y + .93, 28.6, 4.4, .06, 1.6, .015, 0xffffff); b.bb('inn', -10.5, Y, 27.95, -6.3, Y + .9, 29.3, 0x8b9aa2); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) { b.rbox('inn', -10.12 + i * .69, Y + .2 + k * .26, 27.94, .64, .22, .03, .008, 0x9babb3); b.rbox('metal', -10.12 + i * .69, Y + .22 + k * .26, 27.91, .14, .02, .03, .005, 0xc9cdd0); } this.wall(-10.6, Y, 27.8, -6.2, Y + .96, 29.9, { mat: 'wood' });
    const ch = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.25), new THREE.MeshStandardMaterial({ map: this.chart(), roughness: .9, envMapIntensity: .4 })); ch.position.set(-8.8, Y + .964, 28.55); ch.rotation.set(-Math.PI / 2, 0, .06); ch.receiveShadow = true; this.group.add(ch);
    b.rod('metal', [-7.3, Y + .97, 28.4], [-7.12, Y + .97, 28.62], .004, 0xd9b45a); b.rod('metal', [-7.3, Y + .97, 28.4], [-7.06, Y + .97, 28.5], .004, 0xd9b45a); b.rod('dark', [-6.5, Y + .96, 29.2], [-6.5, Y + 1.35, 29.15], .012, 0x23272b); b.rod('dark', [-6.5, Y + 1.35, 29.15], [-6.95, Y + 1.42, 28.95], .01, 0x23272b); b.cyl('dark', -6.98, Y + 1.38, 28.93, .05, .08, 0x23272b, 14, 'y', .03); this.lampAt(-6.98, Y + 1.335, 28.93, .06, .01, .06);
    for (let i = 0; i < 9; i++) b.rbox('leather', -10.3 + i * .075, Y + 1.12, 29.55, .06, .3, .22, .006, pick2(R, [0x1f4f86, 0x7e2a22, 0x2c5c46, 0xd8d2c0, 0x30343a]));
    // weapons table, starboard aft
    b.rbox('paint', 6.9, Y + .87, 26.9, 4.6, .05, 1.35, .012, 0x4b5648); b.rbox('leather', 6.9, Y + .9, 26.9, 4.35, .012, 1.15, .004, 0x20261f); for (const x of [4.75, 9.05]) for (const z of [26.35, 27.45]) b.box('paint', x, Y + .43, z, .06, .86, .06, 0x4b5648); b.box('paint', 6.9, Y + .2, 26.9, 4.3, .03, 1.1, 0x4b5648); this.wall(4.6, Y, 26.2, 9.2, Y + .9, 27.6, { mat: 'steel' });
    for (let i = 0; i < 5; i++) this.ammoCan(b, 5.2 + i * .42, Y + .215, 26.75 + R() * .3, R() * .3); b.rbox('paint', 8.2, Y + .37, 26.9, 1.2, .3, .5, .02, 0x4a5236);
    // rack on the aft bulkhead
    b.rbox('wood', 7.0, Y + 1.25, 29.88, 4.6, 1.5, .05, .01, 0xffffff); b.rbox('wood', 7.0, Y + .62, 29.76, 4.6, .06, .26, .01, 0xffffff); b.rbox('wood', 7.0, Y + 1.62, 29.8, 4.6, .07, .12, .01, 0xffffff); this.wall(4.6, Y, 29.6, 9.4, Y + 2, 30, { mat: 'wood', walkOnly: true });
    // ammunition crates
    const crate = (x, y, z, r, s = 1) => { const m = mtx(x, y, z, 0, r), k = new THREE.Matrix4(); b.base = m; b.rbox('wood', 0, .19, 0, 1.0 * s, .38, .56, .012, 0x8f9a72); for (const u of [-.36, .36]) b.box('wood', u * s, .19, 0, .07, .4, .585, 0x77815c); for (const u of [-1, 1]) b.add('dark', new THREE.TorusGeometry(.06, .01, 6, 12, Math.PI), mtx(u * .505 * s, .2, 0, 0, u * Math.PI / 2, 0), 0x6b5a3a); b.base = null; };
    crate(10.75, Y, 28.9, 0); crate(10.72, Y + .385, 28.95, .08); crate(10.8, Y, 29.55, 0); crate(10.72, Y + .77, 28.92, -.12, .8); this.wall(10.1, Y, 28.55, 11.4, Y + 1.2, 29.9, { mat: 'wood' });
    for (const s of [1, -1]) { crate(s * 25.2, Y, 21.7, 0); crate(s * 25.15, Y + .385, 21.72, .05); this.ammoCan(b, s * 26.1, Y, 21.7, .2); this.ammoCan(b, s * 26.35, Y, 21.65, -.1); this.wall(s * 25.2 - .55, Y, 21.4, s * 25.2 + .55, Y + .8, 22.0, { mat: 'wood' }); }
    // medical cabinet on the port bulkhead
    b.rbox('inn', -11.78, Y + 1.45, 28.7, .22, .8, .7, .02, 0xf3f4f0); b.rbox('inn', -11.66, Y + 1.45, 28.7, .02, .7, .6, .005, 0x128a4c); b.box('inn', -11.645, Y + 1.47, 28.7, .01, .34, .1, 0xffffff); b.box('inn', -11.645, Y + 1.47, 28.7, .01, .1, .34, 0xffffff);
    // extinguishers, lockers, lifejackets, kettle corner, clock
    for (const [x, z] of [[-11.7, 26.9 - .95], [11.7, 28.2]]) { b.add('clean', lathe([[0, 0], [.07, 0], [.075, .02], [.075, .42], [.05, .5], [.02, .52], [.02, .56], [0, .56]], 18), mtx(x, Y + .5, z), 0xc22a1c); b.rbox('dark', x, Y + 1.08, z, .09, .04, .03, .01, 0x161616); }
    for (let i = 0; i < 3; i++) { b.rbox('inn', -11.55, Y + 1.0, 21.3 + i * 0 + 0, .01, .01, .01, .001, 0xffffff); }
    b.rbox('inn', -5.2, Y + .45, 29.55, .9, .9, .6, .015, 0x8b9aa2); b.rbox('metal', -5.35, Y + 1.02, 29.6, .2, .24, .2, .05, 0xc9cdd0); for (let i = 0; i < 3; i++) b.add('dark', lathe([[0, 0], [.035, 0], [.038, .09], [.033, .09], [0, .02]], 16), mtx(-5.05 + i * .1, Y + .905, 29.5 + (i % 2) * .08), [0x1f4f86, 0xe8e6df, 0xc4562a][i]); this.wall(-5.7, Y, 29.2, -4.7, Y + 1, 30, { mat: 'steel' });
    for (let i = 0; i < 4; i++) { b.rbox('leather', 11.72, Y + 1.5, 28.7 + i * 0 + .32 * i - .0, .14, .55, .26, .05, ORANGE); b.rbox('rail', 11.64, Y + 1.55, 28.7 + .32 * i, .01, .05, .27, .002, 0xe8ecec); }
    const wb = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .9), new THREE.MeshStandardMaterial({ map: this.whiteboard(), roughness: .35, envMapIntensity: .5 })); wb.position.set(11.88, Y + 1.7, 24.6); wb.rotation.y = -Math.PI / 2; wb.visible = false; this.group.add(wb);
    const wb2 = wb.clone(); wb2.visible = true; wb2.position.set(-8.4, Y + 2.0, 29.92); wb2.rotation.y = Math.PI; this.group.add(wb2);
  }
  ammoCan(b, x, y, z, r) { b.base = mtx(x, y, z, 0, r); b.rbox('paint', 0, .09, 0, .15, .18, .29, .008, 0x4a5236); b.rbox('paint', 0, .19, 0, .158, .03, .3, .008, 0x424a30); b.box('metal', 0, .215, 0, .02, .012, .12, 0x7a7f78); b.base = null; }
  chart() {
    const [c, x] = T.canvas(1024, 680), R = rng(9); x.fillStyle = '#e9f0ee'; x.fillRect(0, 0, 1024, 680); x.fillStyle = '#e8d9a6'; x.strokeStyle = '#8d7a45'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); let u = 420, v = 0; x.lineTo(u, v); while (v < 680) { v += 16; u -= 9 + (R() - .5) * 26; x.lineTo(u, v); } x.lineTo(0, 680); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(70,110,140,.35)'; x.lineWidth = 1; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * 68, 0); x.lineTo(i * 68, 680); x.moveTo(0, i * 46); x.lineTo(1024, i * 46); x.stroke(); } x.fillStyle = '#48606c'; x.font = '12px sans-serif'; for (let i = 0; i < 190; i++) { const X = 300 + R() * 720, Y = R() * 680; x.fillText(Math.floor(900 + R() * 3400), X, Y); }
    x.fillStyle = '#5a4a20'; x.font = '700 26px sans-serif'; x.fillText('SOMALIA', 70, 260); x.font = '600 18px sans-serif'; x.fillText('Mogadishu', 190, 330); x.beginPath(); x.arc(282, 324, 4, 0, 7); x.fill(); x.fillStyle = '#35607a'; x.font = 'italic 700 30px serif'; x.fillText('INDIAN OCEAN', 640, 470);
    x.strokeStyle = '#b3261e'; x.lineWidth = 2.5; x.setLineDash([12, 7]); x.beginPath(); x.moveTo(1010, 90); x.lineTo(690, 300); x.lineTo(560, 660); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(690, 300, 13, 0, 7); x.stroke(); x.fillStyle = '#b3261e'; x.font = '600 17px sans-serif'; x.fillText('13:30  180 nm off', 712, 296); x.fillText('HIGH RISK AREA', 712, 318); return T.tex(c, { clamp: true });
  }
  whiteboard() { const [c, x] = T.canvas(768, 460); x.fillStyle = '#f4f5f2'; x.fillRect(0, 0, 768, 460); x.strokeStyle = '#9aa0a0'; x.lineWidth = 14; x.strokeRect(0, 0, 768, 460); x.fillStyle = '#1c3f94'; x.font = '600 38px "Comic Sans MS","Segoe Print",cursive'; ['Crew in citadel: 24 of 24', 'Citadel talk: Ch 72', 'Warship ETA: "soon"', 'Wing guns: BOTH loaded'].forEach((s, i) => x.fillText(s, 40, 80 + i * 72)); x.fillStyle = '#b3261e'; x.fillText('MSO on watch: you. Good luck!', 40, 400); return T.tex(c, { clamp: true }); }
  bridgeRoof() {
    const b = this.B(), y = 43.06; b.bb('clean', -12.7, y, 19.1, 12.7, y + .28, 30.6, WHITE); b.bb('clean', -12.7, y - .02, 19.1, 12.7, y + .02, 30.6, 0xb8bcb8); b.bb('deck', -12.5, y + .28, 19.3, 12.5, y + .3, 30.4, 0x5f7a6c); this.wall(-12.7, y, 19.1, 12.7, y + .3, 30.6, { mat: 'steel' });
    this.railing(b, [[-12.4, 19.5], [12.4, 19.5], [12.4, 30.3], [-12.4, 30.3], [-12.4, 19.5]], y + .3, { h: 1, step: 2.2 });
    const nb = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.2), this.nameMat); const bd = [0, y + .92, 19.36]; b.rbox('clean', 0, y + .92, 19.45, 13.4, 1.05, .08, .02, NAVY); nb.position.set(0, y + .92, 19.4); nb.rotation.y = Math.PI; this.group.add(nb);
    // mast
    for (const s of [1, -1]) { b.rod('clean', [s * 1.5, y, 26], [s * .7, y + 9, 26.4], .16, WHITE, 12, .1); b.rod('clean', [s * 1.3, y, 28.4], [s * .5, y + 9, 27], .12, WHITE, 12, .08); }
    for (const h of [3, 5.8, 8.7]) { b.rbox('clean', 0, y + h, 26.6, 3.8 - h * .22, .1, 1.7, .02, 0xd6dad6); this.railing(b, [[-1.6 + h * .1, 25.9], [1.6 - h * .1, 25.9], [1.6 - h * .1, 27.3], [-1.6 + h * .1, 27.3], [-1.6 + h * .1, 25.9]], y + h + .05, { h: .7, step: 1.2, toe: false }); }
    b.rod('clean', [0, y + 8.7, 26.6], [0, y + 13.5, 26.6], .08, WHITE, 10, .035); b.rod('clean', [-2.6, y + 10.2, 26.6], [2.6, y + 10.2, 26.6], .045, WHITE, 8); for (let i = 0; i < 4; i++) b.rod('rail', [-2.4 + i * 1.6, y + 10.2, 26.6], [-2.4 + i * 1.6, y + 11.6 + (i % 2) * .8, 26.6], .015, 0xeeeeee, 6);
    this.lampAt(0, y + 13.55, 26.6, .16, .2, .16);
    const scanner = (w, px, py, pz, sp) => { const q = new Builder(this.UV); q.rbox('clean', 0, 0, 0, w, .2, .16, .05, 0xf2f3ef); q.rbox('dark', 0, 0, -.085, w * .96, .12, .02, .01, 0x33383c); q.cyl('clean', 0, -.2, 0, .1, .25, 0xd6dad6); const g = q.build(this.M); g.position.set(px, py, pz); this.group.add(g); this.spin.push([g, sp]); };
    b.rbox('clean', 0, y + 5.98, 26.2, .5, .28, .5, .04, 0xd6dad6); scanner(3.6, 0, y + 6.45, 26.2, 2.6); b.rbox('clean', 0, y + 3.18, 26.0, .4, .24, .4, .04, 0xd6dad6); scanner(2.4, 0, y + 3.6, 26.0, -3.7);
    for (const [x, z, r] of [[-6.5, 27.5, .95], [6.8, 27.8, .75], [8.8, 24.5, .42]]) { b.cyl('clean', x, y + .7, z, r * .35, .9, WHITE, 14); b.add('clean', new THREE.SphereGeometry(r, 28, 20), mtx(x, y + 1.0 + r, z), 0xf4f5f2); }
    for (const s of [1, -1]) { b.cyl('clean', s * 11, y + .9, 20.3, .08, 1.2, WHITE, 10); }
    this.put(b);
    // searchlights that swivel
    this.search = [1, -1].map(s => { const q = new Builder(this.UV); q.add('dark', lathe([[0, .36], [.16, .34], [.27, .22], [.3, 0], [.3, -.12], [.27, -.12]], 24), mtx(0, 0, 0, Math.PI / 2, 0, 0), 0x2b3036); q.rbox('dark', 0, -.36, .06, .5, .06, .12, .01, 0x2b3036); const g = q.build(this.M); const lens = new THREE.Mesh(new THREE.CircleGeometry(.27, 24), this.lensMat ??= new THREE.MeshBasicMaterial({ color: 0x222222 })); lens.position.z = -.115; lens.rotation.y = Math.PI; g.add(lens); g.position.set(s * 11, y + 1.75, 20.3); g.rotation.order = 'YXZ'; this.group.add(g); return g; });
  }
  wings() {
    const b = this.B(), Y = DECK;
    for (const s of [1, -1]) {
      const X = (a, c) => s > 0 ? [a, c] : [-c, -a], [x0, x1] = X(12, 30.9); b.bb('deck', x0, Y - .06, 20.6, x1, Y, 34, DECKC); b.bb('clean', x0, Y - .55, 20.6, x1, Y - .06, 34, 0xcfd3d0); this.solids.push({ x0, x1, y0: Y - .55, y1: Y, z0: 20.6, z1: 34, mat: 'steel', wing: true });
      const S = x => s * x;
      this.railing(b, [[S(12.1), 20.7], [S(22), 20.7]], Y); this.cable(b, [[S(22), 20.7], [S(30.8), 20.7], [S(30.8), 24]], Y); this.cable(b, [[S(30.8), 26.2], [S(30.8), 33.9]], Y); this.railing(b, [[S(30.8), 33.9], [S(14.9), 33.9]], Y); this.railing(b, [[S(4.2), 33.9], [0 + S(1.6), 33.9]], Y);
      // gun sponson
      b.add('deck', new THREE.CylinderGeometry(.95, .95, .12, 28, 1, false, s > 0 ? 0 : Math.PI, Math.PI), mtx(S(30.85), Y - .06, 25.1), DECKC); b.add('clean', new THREE.CylinderGeometry(.92, .35, .7, 28, 1, false, s > 0 ? 0 : Math.PI, Math.PI), mtx(S(30.85), Y - .52, 25.1), 0xcfd3d0);
      // brackets down to the house
      for (const z of [21.4, 27.3, 33.2]) { b.rod('clean', [S(22), Y - 7.5, z], [S(29.6), Y - .5, z], .2, WHITE, 10); b.rod('clean', [S(22), Y - 4, z], [S(26.8), Y - .5, z], .13, WHITE, 10); }
      // wing control stand, life ring, floodlights
      b.rbox('con', S(27.9), Y + .55, 21.2, .9, 1.1, .5, .03, 0x3c4650); b.rbox('con', S(27.9), Y + 1.15, 21.18, .95, .08, .55, .02, 0x59646d, .35); this.wall(S(27.9) - .45, Y, 20.9, S(27.9) + .45, Y + 1.2, 21.45, { mat: 'steel' });
      for (const z of [32.6]) { b.add('clean', new THREE.TorusGeometry(.33, .085, 10, 28), mtx(S(30.72), Y + .62, z, 0, Math.PI / 2, 0), ORANGE); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; b.rbox('rail', S(30.72), Y + .62 + Math.sin(a) * .33, z + Math.cos(a) * .33, .18, .12, .12, .02, 0xeff0ec, a); } }
      for (const [fx, z] of [[21.6, 21.2], [30.2, 33.6]]) { b.rod('rail', [S(fx), Y, z], [S(fx), Y + 2.7, z], .05, WHITE); b.rbox('dark', S(fx), Y + 2.7, z, .34, .22, .18, .02, 0x2b3036); this.lampAt(S(fx), Y + 2.7, z + (z < 25 ? -.1 : .1), .28, .15, .02); }
      b.bb('hazard', S(29.35) - .06, Y + .004, 23.4, S(29.35) + .06, Y + .01, 26.8, 0xffffff);
      for (let i = 0; i < 4; i++) b.rod('rail', [S(13.2 + i * 6.2), Y + .001, 20.9], [S(13.2 + i * 6.2), Y + .001, 33.8], .012, 0x3f574c, 4);
      b.rbox('paint', S(16.5), Y + .5, 33.2, 1.6, 1.0, .7, .03, 0xc4c8c5); b.rbox('paint', S(16.5), Y + 1.02, 33.2, 1.66, .06, .76, .02, 0xb2b7b3); this.wall(S(16.5) - .8, Y, 32.85, S(16.5) + .8, Y + 1.05, 33.6, { mat: 'steel' }); // deck locker, handy cover
      b.rbox('paint', S(21.5), Y + .55, 26.6, .7, 1.1, 1.5, .04, 0xb3261e); this.wall(S(21.5) - .35, Y, 25.85, S(21.5) + .35, Y + 1.1, 27.35, { mat: 'steel' }); // hose reel box
      if (s > 0) { b.rbox('paint', 25.2, Y + .87, 33.05, 5.4, .05, .86, .012, 0x4b5648); b.rbox('leather', 25.2, Y + .9, 33.05, 5.2, .012, .72, .004, 0x20261f); for (const x of [22.65, 25.2, 27.75]) for (const z of [32.72, 33.38]) b.box('paint', x, Y + .43, z, .06, .86, .06, 0x4b5648); b.box('paint', 25.2, Y + .22, 33.05, 5.2, .03, .7, 0x4b5648); for (let i = 0; i < 9; i++) this.ammoCan(b, 23 + i * .52, Y + .235, 33.02, (i % 3) * .12 - .1); this.wall(22.5, Y, 32.62, 27.9, Y + .92, 33.6, { mat: 'steel' }); } // weapons bench, out where you need it
    }
    this.dressing(b, Y); b.bb('deck', -12, Y - .06, 30, 12, Y, 34, DECKC); b.bb('clean', -12, Y - .4, 30, 12, Y - .06, 34, 0xcfd3d0); this.solids.push({ x0: -12, x1: 12, y0: Y - .4, y1: Y, z0: 20, z1: 34, mat: 'steel' });
    this.railing(b, [[-1.6, 33.9], [1.6, 33.9]], Y); this.put(b);
  }
  // What a security team leaves around its firing positions, and the plumbing every real deck has.
  dressing(b, Y) {
    const R = rng(515), sack = (x, y, z, ry, k = 1) => { const g = new THREE.SphereGeometry(1, 18, 12), p = g.attributes.position, L = .27 * k, H = .088, D = .155, q = R() * 9; for (let i = 0; i < p.count; i++) { let a = p.getX(i), c = p.getY(i), d = p.getZ(i); const f = v => Math.sign(v) * Math.pow(Math.abs(v), .55), w = 1 + .05 * Math.sin(a * 7 + q) + .04 * Math.sin(d * 9 + q * 2); a = f(a); c = f(c); d = f(d); const ear = Math.max(0, Math.abs(a) - .82) / .18; p.setXYZ(i, a * L * (1 + ear * .07), c * H * w * (1 - ear * .5) - (1 - a * a) * .012, d * D * w * (1 - ear * .18)); } g.computeVertexNormals(); const v = .80 + R() * .32, c = new THREE.Color(0x9a8a66).multiplyScalar(v); b.add('sack', g, mtx(x, y, z, (R() - .5) * .10, ry + (R() - .5) * .12, (R() - .5) * .09), c.getHex()); };
    const bags = (x, z0, z1, rows) => { const n = Math.round((z1 - z0) / .52); for (let r = 0; r < rows; r++) for (let i = 0; i < n - (r % 2); i++) sack(x + (R() - .5) * .03, Y + .085 + r * .152, z0 + .26 + (i + (r % 2) * .5) * .52, Math.PI / 2); this.wall(x - .16, Y, z0, x + .16, Y + rows * .15, z1, { mat: 'soft' }); };
    const rope = (x, z, c) => { for (let k = 0; k < 4; k++) for (let j = 0; j < 4 - k; j++) b.add('sack', new THREE.TorusGeometry(.13 + j * .045 + k * .022, .021, 7, 26), mtx(x + (R() - .5) * .008, Y + .022 + k * .036, z + (R() - .5) * .008, Math.PI / 2), c); b.add('sack', tube([[x + .27, Y + .02, z], [x + .42, Y + .02, z + .12], [x + .5, Y + .02, z + .36], [x + .42, Y + .02, z + .5]], .02, 14, 6), null, c); };
    const sign = (t, x, y, z, ry, w, h, bg, fg) => { const m = new THREE.MeshStandardMaterial({ map: T.label(t, 512, Math.round(512 * h / w), { bg, fg, font: `700 ${Math.round(Math.min(512 * h / w / (t.length * 1.35), 900 / Math.max(...t.map(q => q.length))))}px "Saira Semi Condensed",Arial,sans-serif`, lh: 1.12 }), roughness: .55 }), p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; this.group.add(p); };
    for (const s of [1, -1]) { const S = x => s * x;
      bags(S(30.42), 26.75, 29.35, 3); bags(S(30.42), 21.55, 23.65, 3); sack(S(29.95), Y + .085, 26.95, .5); sack(S(29.9), Y + .085, 23.35, 1.1);
      for (let i = 0; i < 90; i++) { const a = R() * TAU, r = .5 + Math.pow(R(), .7) * 1.9, x = S(29.55) - s * Math.abs(Math.cos(a)) * r, z = 25.1 + Math.sin(a) * r * 1.2; b.add('brass', new THREE.CylinderGeometry(.0062, .0066, .051, 7), mtx(x, Y + .0068, z, 0, R() * TAU, Math.PI / 2), R() < .85 ? 0xd2a24c : 0xa8823f); } // spent cases that rolled where they liked
      rope(S(29.6), 31.6, 0xb79d6d); rope(S(14.2), 21.4, 0x3d5f8a);
      // hose box becomes a hose box: door seam, hinges, latch, window, nozzle and a flaked hose
      const hx = S(21.5) + s * .352; b.rbox('paint', hx, Y + .56, 26.6, .012, .94, 1.34, .004, 0xa8231b); for (const z of [26.05, 27.15]) b.rbox('metal', hx + s * .012, Y + .85, z, .02, .05, .09, .004, 0x8f9498); b.rbox('metal', hx + s * .018, Y + .34, 26.6, .035, .05, .16, .008, 0x9aa0a4); b.rbox('win', hx + s * .008, Y + .72, 26.6, .008, .26, .5, .003, 0x161c20); sign(['FIRE HOSE'], hx + s * .0145, Y + .46, 26.6, s * Math.PI / 2, .62, .13, '#a8231b', '#f4f2ea'); b.add('sack', tube([[S(21.85), Y + .05, 27.6], [S(22.6), Y + .05, 27.9], [S(23.3), Y + .05, 27.3], [S(22.7), Y + .05, 26.9], [S(22.3), Y + .05, 27.5], [S(23.0), Y + .05, 28.3], [S(23.9), Y + .05, 28.5]], .042, 70, 8), null, 0xb9b2a0); b.rod('metal', [S(23.9), Y + .05, 28.5], [S(24.25), Y + .06, 28.56], .036, 0xb08a48, 12, .02);
      // wheelhouse side: pipe runs, cable tray, junction boxes, extinguisher, signs
      const wx = S(12.62); for (const [z, r, c] of [[20.6, .055, 0xd8dcd8], [20.82, .035, 0xb3261e], [20.98, .035, 0xd8dcd8]]) { b.rod('paint', [wx, Y, z], [wx, Y + 3.3, z], r, c, 10); for (const y of [.5, 1.7, 2.9]) b.rbox('metal', wx - s * .02, Y + y, z, .05, .04, r * 2 + .05, .008, 0x84898c); } b.rbox('metal', wx, Y + 2.92, 24.6, .10, .03, 7.0, .005, 0x7d8386); for (let i = 0; i < 4; i++) b.rod('dark', [wx + s * (-.03 + i * .02), Y + 2.95, 21.1], [wx + s * (-.03 + i * .02), Y + 2.95, 28.1], .009, [0x1a1c1e, 0x22262a, 0x6a2a22, 0x1a1c1e][i], 6);
      for (const [z, y, w] of [[21.45, 1.05, .30], [21.85, 1.05, .22]]) { b.rbox('paint', S(12.60), Y + y, z, .16, .38, w, .015, 0xaeb4b2); b.rod('dark', [S(12.6), Y + y + .19, z], [S(12.6), Y + 2.9, z], .011, 0x1c1e20, 6); b.rbox('metal', S(12.685), Y + y, z + w * .38, .012, .06, .02, .003, 0x70767a); }
      b.cyl('paint', S(12.66), Y + .62, 29.55, .085, .46, 0xb3261e, 18); b.add('paint', new THREE.SphereGeometry(.085, 16, 8, 0, TAU, 0, Math.PI / 2), mtx(S(12.66), Y + .85, 29.55), 0xb3261e); b.cyl('dark', S(12.66), Y + .95, 29.55, .022, .08, 0x1a1a1a, 10); b.add('dark', tube([[S(12.66), Y + .97, 29.55], [S(12.78), Y + .92, 29.6], [S(12.77), Y + .6, 29.63]], .011, 14, 6), null, 0x151515); sign(['FIRE', 'EXTINGUISHER'], S(12.575), Y + 1.42, 29.55, s * Math.PI / 2, .30, .16, '#b3261e', '#f7f5ee');
      sign(['RESTRICTED AREA', 'Armed security on watch'], S(12.605), Y + .58, 24.3, s * Math.PI / 2, 1.1, .36, '#f1c40f', '#15181a');
      // deck fittings: tie-down points, drains and welded seams
      for (let i = 0; i < 5; i++) for (const z of [22.4, 27.8, 31.2]) { const x = S(14.6 + i * 3.4); b.cyl('metal', x, Y + .004, z, .075, .012, 0x6f6a62, 18); b.add('metal', new THREE.TorusGeometry(.032, .008, 6, 14), mtx(x, Y + .014, z, Math.PI / 2 - .25), 0x8d8a84); } for (const z of [24.2, 30.6]) { b.rbox('dark', S(30.62), Y + .006, z, .16, .012, .36, .003, 0x0c0d0e); for (let k = 0; k < 6; k++) b.rbox('metal', S(30.62), Y + .012, z - .15 + k * .06, .16, .01, .014, .002, 0x74736e); }
      // cool box and a water pack, because it is thirty-four degrees out here
      b.rbox('paint', S(28.7), Y + .20, 30.4, .42, .36, .62, .04, 0x2c6fa8); b.rbox('clean', S(28.7), Y + .41, 30.4, .44, .07, .64, .02, 0xe9ece9); for (let i = 0; i < 6; i++) { const x = S(28.05 + (i % 3) * .095), z = 30.2 + (i > 2 ? .095 : 0); b.cyl('win', x, Y + .10, z, .038, .20, 0x9fc4d6, 12); b.cyl('paint', x, Y + .215, z, .016, .03, 0x2b6cb0, 10); }
    }
  }
  stairs() {
    const b = this.B(), Z = [34.95, 36.55], lx = 6, hx = 13, G1 = 0x6d7f77, y0 = MAIN;
    for (const s of [1, -1]) {
      for (let f = 0; f < 6; f++) {
        const up = f % 2 === 1, lane = up ? 0 : 1, xa = up ? lx : hx, xb = up ? hx : lx, ya = y0 + f * 4, yb = ya + 4, z = Z[lane]; const n = 18;
        for (let i = 0; i < n; i++) { const t = (i + .5) / n; b.rbox('deck', s * lerp(xa, xb, t), ya + 4 * (i + 1) / n - .03, z, .34, .04, 1.24, .008, G1); }
        for (const e of [-1, 1]) { const a = [s * xa, ya - .02, z + e * .66], c = [s * xb, yb - .02, z + e * .66]; const L = Math.hypot(xb - xa, 4), an = Math.atan2(4, s * (xb - xa)); b.box('clean', (a[0] + c[0]) / 2, (a[1] + c[1]) / 2, z + e * .66, L, .26, .05, WHITE, 0, 0, an); this.railing(b, [[s * xa, z + e * .68, ya], [s * xb, z + e * .68, yb]], 0, { h: 1.05, step: 1.8, toe: false }); }
        this.floors.push({ x0: s > 0 ? lx : -hx, x1: s > 0 ? hx : -lx, z0: z - .66, z1: z + .66, ramp: true, ya: (s > 0) === up ? ya : yb, yb: (s > 0) === up ? yb : ya });
        if (f < 5) { const L0 = up ? 13 : 4.5, L1 = up ? 14.5 : 6, y = yb; b.bb('deck', s * L0, y - .06, 34.2, s * L1, y, 37.3, G1); this.floors.push({ x0: Math.min(s * L0, s * L1), x1: Math.max(s * L0, s * L1), z0: 34.2, z1: 37.3, y }); const o = up ? 14.45 : 4.55; this.railing(b, [[s * L0, 37.25], [s * L1, 37.25]], y, { step: 1 }); this.railing(b, [[s * o, 34.25], [s * o, 37.25]], y, { step: 1 }); }
      }
      const y = DECK; b.bb('deck', s * 13, y - .06, 34, s * 14.7, y, 37.3, G1); this.floors.push({ x0: Math.min(s * 13, s * 14.7), x1: Math.max(s * 13, s * 14.7), z0: 33.8, z1: 37.3, y }); this.railing(b, [[s * 14.65, 34], [s * 14.65, 37.25], [s * 13, 37.25], [s * 13, 35.75]], y, { step: 1 });
      for (const x of [4.5, 14.5]) for (const z of [34.25, 37.25]) b.box('clean', s * x, 28.6, z, .16, 25.2, .16, WHITE);
      for (const y of [20, 28, 36]) this.lampAt(s * 4.7, y + 2.6, 34.1, .3, .12, .1);
    }
    this.put(b);
  }
  decks() {
    const b = this.B(), Y = MAIN; for (const s of [1, -1]) {
      this.railing(b, [[s * 30.3, -158], [s * 30.3, 198]], Y + .3, { h: 1.1, step: 2.4, toe: false });
      b.bb('deck', s * 27.6, Y + .004, -160, s * 27.75, Y + .012, 196, YEL); b.bb('deck', s * 29.8, Y + .004, -160, s * 29.95, Y + .012, 196, YEL);
      for (const [o, r, c] of [[26.95, .09, 0xb3261e], [26.95, .06, 0xd2d5d2], [26.95, .05, 0x3d7a56]]) b.rod('rail', [s * o, Y + (r > .08 ? .35 : r > .055 ? .62 : .82), -150], [s * o, Y + (r > .08 ? .35 : r > .055 ? .62 : .82), 17], r, c, 8);
      for (let z = -150; z < 195; z += 21) { if (z > 12 && z < 46) continue; b.rbox('paint', s * 27.0, Y + 1.5, z, .5, .9, .7, .03, 0xb3261e); b.cyl('paint', s * 29.7, Y + .35, z + 8, .2, .7, 0x23272b, 14); b.cyl('paint', s * 29.7, Y + .72, z + 8, .28, .08, 0x23272b, 14); b.rod('rail', [s * 27.2, Y, z + 4], [s * 27.2, Y + 3.4, z + 4], .05, WHITE); b.rbox('dark', s * 27.4, Y + 3.4, z + 4, .5, .16, .24, .02, 0x2b3036); this.lampAt(s * 27.45, Y + 3.31, z + 4, .4, .02, .18); }
      for (let i = 0; i < 4; i++) { b.rod('rail', [s * 24.6, Y, 19 + i * 5.5], [s * 24.6, Y + 1, 19 + i * 5.5], .07, 0xd2d5d2); b.cyl('clean', s * 24.6, Y + 1.15, 19 + i * 5.5, .2, .32, WHITE, 14); }
    }
    this.put(b);
  }
  lifeboats() {
    const b = this.B(); for (const s of [1, -1]) {
      const rows = []; for (let i = 0; i <= 18; i++) { const u = i / 18, zz = (u - .5) * 8.4, w = 1.5 * Math.pow(Math.sin(Math.PI * clamp(u * .94 + .03, 0, 1)), .5), r = []; for (let j = 0; j <= 20; j++) { const a = j / 20 * TAU, c = Math.cos(a), q = Math.sin(a); r.push([Math.sign(c) * Math.pow(Math.abs(c), .8) * w, q > 0 ? Math.pow(q, .8) * w * .95 : -Math.pow(-q, .7) * w * .85, zz]); } rows.push(r); }
      const g = loft(rows, { closed: true }); b.base = mtx(s * 25.2, 26.4, 28); b.add('clean', g, null, ORANGE); b.add('rail', new THREE.TorusGeometry(1.5, .07, 8, 40), mtx(0, .02, 0, Math.PI / 2, 0, 0, 1, 2.72, 1), 0xf0f1ed); for (let i = -2; i < 3; i++) for (const e of [1, -1]) b.rbox('win', e * 1.27, .62, i * 1.1, .06, .22, .5, .02, 0x18222a); b.rbox('clean', 0, 1.55, 2.3, 1.0, .7, 1.2, .15, ORANGE); b.base = null;
      for (const z of [25, 31]) { b.rod('clean', [s * 22, 30.5, z], [s * 25.6, 30.3, z], .17, WHITE); b.rod('clean', [s * 25.6, 30.3, z], [s * 26.6, 27, z], .14, WHITE); b.rod('clean', [s * 22, 24, z], [s * 26.4, 24.4, z], .15, WHITE); b.rod('metal', [s * 25.2, 30.2, z], [s * 25.2, 27.6, z], .03, 0x777777); }
      b.bb('deck', s * 22, 22, 22.5, s * 24.6, 22.12, 33.5, DECKC); this.railing(b, [[s * 22.1, 22.6], [s * 24.5, 22.6], [s * 24.5, 33.4], [s * 22.1, 33.4]], 22.1, { step: 2 });
    } this.put(b);
  }
  foredeck() {
    const b = this.B(), Y = MAIN; b.add('paint', profile([[0, 0], [0, 3.2], [.2, 3.2], [1.4, 0]], 40, .02), mtx(0, Y, -166), 0x7d8a86);
    for (const s of [1, -1]) { b.rbox('paint', s * 6, Y + .5, -180, 3.4, 1, 2.6, .06, 0x6b7f74); b.cyl('metal', s * 6, Y + 1.5, -180, .95, 1.4, 0x55595c, 24, 'x'); b.cyl('paint', s * 6 - 1.1, Y + 1.5, -180, 1.25, .16, 0x3d4a45, 24, 'x'); b.cyl('paint', s * 6 + 1.1, Y + 1.5, -180, 1.25, .16, 0x3d4a45, 24, 'x'); b.rod('dark', [s * 6, Y + 1.2, -181], [s * 4.6, Y + .1, -192], .16, 0x2a2723, 8); for (const z of [-172, -188]) for (const d of [0, 1]) { b.cyl('paint', s * (13 - (z < -180 ? 3 : 0)) + d * .9, Y + .5, z, .3, 1, 0x23272b, 16); b.cyl('paint', s * (13 - (z < -180 ? 3 : 0)) + d * .9, Y + 1.02, z, .4, .1, 0x23272b, 16); } }
    b.rod('clean', [0, Y, -196], [0, Y + 15, -196], .35, WHITE, 14, .16); b.rbox('clean', 0, Y + 9, -196, 2.4, .1, 1.6, .02, 0xd6dad6); this.lampAt(0, Y + 15.1, -196, .3, .3, .3); b.rod('clean', [-1.5, Y + 12, -196], [1.5, Y + 12, -196], .06, WHITE); this.put(b);
  }
  funnel() {
    const b = this.B(), z = 132.5; b.bb('clean', -11, 16, 127, 11, 41, 138, WHITE); this.wall(-11, 16, 127, 11, 41, 138, { mat: 'steel' });
    const ring = (w, d, y) => { const r = []; for (let j = 0; j <= 32; j++) { const a = j / 32 * TAU, c = Math.cos(a), s = Math.sin(a); r.push([Math.sign(c) * Math.pow(Math.abs(c), .6) * w, y, Math.sign(s) * Math.pow(Math.abs(s), .6) * d + z]); } return r; };
    b.add('clean', loft([ring(7, 4.6, 41), ring(6.7, 4.4, 45), ring(6.45, 4.2, 48.6), ring(6.3, 4.1, 50.4)], { closed: true, flip: true }), null, NAVY); b.add('clean', loft([ring(6.95, 4.55, 45), ring(6.72, 4.42, 48.4)], { closed: true, flip: true }), null, 0xe8eae6); b.add('dark', loft([ring(6.3, 4.1, 50.4), ring(.01, .01, 50.2)], { flip: true }), null, 0x151515);
    for (const [x, q, r] of [[-3, 0, .8], [0, 1, 1.05], [3, 0, .8], [1.6, -2, .4], [-1.6, -2, .4]]) b.cyl('dark', x, 51.6, z + q, r, 3.4, 0x2a2a2b, 18);
    for (let i = 0; i < 6; i++) for (const s of [1, -1]) b.rbox('paint', s * 11.05, 20 + i * 3.3, z, .1, 1.8, 6, .02, 0xa9afac); this.put(b);
    const t = T.label(['S'], 256, 256, { fg: '#14304f', font: '800 250px "Saira Extra Condensed","Arial Narrow",sans-serif' }), m = new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.2), m); p.position.set(s * 6.98, 46.7, z); p.rotation.y = s * Math.PI / 2; this.group.add(p); }
    this.stack = v3(0, 53.6, z);
  }
  // ---- glass
  pane(a, b, at, axis, out) { this.panes.push({ a, b, at, axis, out, y0: DECK + .92, y1: DECK + 2.5, hp: 55, max: 55, state: 0 }); }
  glass() {
    this.glassM = new THREE.MeshStandardMaterial({ color: 0x9fc0c4, transparent: true, opacity: .12, roughness: .03, metalness: 0, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false, normalMap: T.dropsNormal(), normalScale: new THREE.Vector2(0, 0) });
    this.glassM.normalMap.repeat.set(1.6, 1); this.crackM = new THREE.MeshStandardMaterial({ map: T.crackTexture(), transparent: true, roughness: .3, side: THREE.DoubleSide, depthWrite: false });
    const g = new THREE.PlaneGeometry(1, 1), R = rng(6), P = [], N = 34; // jagged remains round the frame
    for (let i = 0; i < N; i++) { const t = i / N * 4, e = Math.floor(t), f = t - e, w = 1 / N * 4, q = (e, f) => e === 0 ? [f, 0] : e === 1 ? [1, f] : e === 2 ? [1 - f, 1] : [0, 1 - f], p = q(e, f), r = q(e, Math.min(1, f + w * 1.05)), c = q(e, clamp(f + w * R(), 0, 1)), d = .05 + R() * R() * .2, inn = [lerp(c[0], .5, d * 1.6), lerp(c[1], .5, d * 1.9)]; for (const k of [p, r, inn]) P.push(k[0] - .5, k[1] - .5, 0); }
    const jag = new THREE.BufferGeometry(); jag.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); jag.computeVertexNormals(); jag.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(N * 6), 2)); this.jagM = new THREE.MeshStandardMaterial({ color: 0xb9d3d4, transparent: true, opacity: .4, roughness: .08, side: THREE.DoubleSide, depthWrite: false });
    for (const p of this.panes) { const w = p.b - p.a, h = p.y1 - p.y0, m = p.mesh = new THREE.Mesh(g, this.glassM); m.scale.set(w, h, 1); p.c = p.axis === 'z' ? v3((p.a + p.b) / 2, (p.y0 + p.y1) / 2, p.at) : v3(p.at, (p.y0 + p.y1) / 2, (p.a + p.b) / 2); m.position.copy(p.c); if (p.axis === 'x') m.rotation.y = Math.PI / 2; m.renderOrder = 12; this.group.add(m); p.crack = new THREE.Mesh(g, this.crackM); p.crack.scale.copy(m.scale); p.crack.position.copy(p.c); p.crack.rotation.copy(m.rotation); p.crack.renderOrder = 13; p.crack.visible = false; this.group.add(p.crack); p.jag = new THREE.Mesh(jag, this.jagM); p.jag.scale.copy(m.scale); p.jag.position.copy(p.c); p.jag.rotation.copy(m.rotation); p.jag.visible = false; p.jag.renderOrder = 12; this.group.add(p.jag); }
  }
  hitPane(p, dmg, dir) { if (p.state === 2) return; p.hp -= dmg; if (p.hp <= 0) { p.state = 2; p.mesh.visible = p.crack.visible = false; p.jag.visible = true; G.fx?.glass(p, dir); G.audio?.at('glass', p.c, 1); } else { if (p.state === 0) { p.state = 1; p.crack.visible = true; p.crack.scale.x = Math.abs(p.crack.scale.x) * (Math.random() < .5 ? -1 : 1); } G.audio?.at('glassTick', p.c, .7); } }
  repairGlass(all = true) { for (const p of this.panes) { if (!all && p.state === 0) continue; p.hp = p.max; p.state = 0; p.mesh.visible = true; p.crack.visible = p.jag.visible = false; if (!all) break; } }
  // ---- live displays
  screens() {
    this.sc = {}; const mk = (n, w, h) => { const [c, x] = T.canvas(w, h), t = T.tex(c, { clamp: true, aniso: 4 }); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.sc[n] = { c, x, t, w, h }; }; mk('radar', 480, 320); mk('ecdis', 480, 320); mk('conn', 480, 320); mk('engine', 480, 320); mk('cctv', 480, 320);
    const g = new THREE.PlaneGeometry(1, 1); this.screenM = {}; for (const s of this.screenAt) { const k = s.name === 'engine2' ? 'engine' : s.name, m = this.screenM[k] ??= new THREE.MeshBasicMaterial({ map: this.sc[k].t, color: 0xd8d8d8 }); const p = new THREE.Mesh(g, m); p.matrixAutoUpdate = false; p.matrix.copy(s.m).multiply(mtx(0, 0, 0, 0, 0, 0, s.w, s.h, 1)); this.group.add(p); }
    for (const s of [1, -1]) { const p = new THREE.Mesh(g, this.screenM.radar); p.position.set(s * 27.9, DECK + 1.205, 21.195); p.rotation.x = -Math.PI / 2 + .35; p.scale.set(.6, .4, 1); this.group.add(p); }
    this.scT = 0; this.drawScreens(true);
  }
  drawScreens(all) {
    const t = this.t, F = '"Saira Semi Condensed","Arial Narrow",sans-serif'; { // radar
      const { x, t: tx, w, h } = this.sc.radar, cx = 170, cy = 160, r = 146; x.fillStyle = '#04100d'; x.fillRect(0, 0, w, h);
      if (!this.radarOK) { for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(120,200,170,${Math.random() * .5})`; x.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 20, 2); } x.fillStyle = '#ff5a3c'; x.font = `700 34px ${F}`; x.textAlign = 'center'; x.fillText('ANTENNA FAULT', w / 2, h / 2); }
      else {
        x.strokeStyle = 'rgba(110,220,180,.35)'; x.lineWidth = 1.2; for (let i = 1; i < 5; i++) { x.beginPath(); x.arc(cx, cy, r * i / 4, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.stroke();
        const a = t * 2.6 % TAU; for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(90,240,180,${.018 * (26 - i) * .5})`; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, a - i * .035 - .035 - Math.PI / 2, a - i * .035 - Math.PI / 2); x.fill(); }
        x.strokeStyle = '#8affd0'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r); x.stroke(); const R = G.radarRange || 1600; let n = 0;
        for (const b of G.boats) { if (b.dead || b.sunk) continue; const u = b.pos.x / R * r, v = b.pos.z / R * r; if (u * u + v * v > r * r) continue; const an = Math.atan2(u, -v), age = ((a - an) % TAU + TAU) % TAU; x.fillStyle = `rgba(255,${b.big ? 90 : 150},70,${.35 + .65 * Math.exp(-age * .5)})`; x.beginPath(); x.arc(cx + u, cy + v, b.big ? 7 : 4, 0, 7); x.fill(); if (n < 5) { x.fillStyle = '#9fe8c8'; x.font = `500 15px ${F}`; x.textAlign = 'left'; x.fillText(`T${n + 1}  ${String(Math.round((an * 57.3 + 360) % 360)).padStart(3, '0')}°  ${(Math.hypot(b.pos.x, b.pos.z) / 1852).toFixed(2)} nm`, 330, 92 + n * 24); } n++; }
        x.fillStyle = '#9fe8c8'; x.font = `600 17px ${F}`; x.textAlign = 'left'; x.fillText('X-BAND  ' + (R / 1852).toFixed(1) + ' nm', 330, 30); x.fillText('TARGETS  ' + n, 330, 56); x.fillText('HDG 247°  18.4 kn', 330, 300); x.fillStyle = '#d6fff0'; x.fillRect(cx - 2, cy - 6, 4, 12);
      } tx.needsUpdate = true;
    }
    if (!all && Math.random() > .12) return;
    { const { x, t: tx, w, h } = this.sc.ecdis; x.fillStyle = '#7fb4cc'; x.fillRect(0, 0, w, h); x.fillStyle = '#cfe3ea'; x.beginPath(); x.moveTo(170, 0); x.bezierCurveTo(230, 120, 90, 210, 130, 320); x.lineTo(480, 320); x.lineTo(480, 0); x.fill(); x.fillStyle = '#d7c27a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(96, 0); x.bezierCurveTo(120, 120, 30, 220, 40, 320); x.lineTo(0, 320); x.fill(); x.strokeStyle = '#8c2f2a'; x.setLineDash([9, 6]); x.lineWidth = 2; x.beginPath(); x.moveTo(450, 20); x.lineTo(290, 170); x.lineTo(210, 320); x.stroke(); x.setLineDash([]); x.save(); x.translate(290, 170); x.rotate(-2.4); x.fillStyle = '#111'; x.beginPath(); x.moveTo(0, -16); x.lineTo(7, 10); x.lineTo(-7, 10); x.fill(); x.restore(); x.strokeStyle = 'rgba(200,40,30,.7)'; x.beginPath(); x.arc(290, 170, 66, 0, 7); x.stroke(); x.fillStyle = '#1c2a30'; x.fillRect(340, 214, 140, 106); x.fillStyle = '#dbe7ea'; x.font = `600 15px ${F}`; x.textAlign = 'left'; ['00°58.2′ N', '047°41.6′ E', 'COG 247°', 'SOG 18.4 kn'].forEach((s, i) => x.fillText(s, 350, 238 + i * 23)); tx.needsUpdate = true; }
    { const { x, t: tx, w, h } = this.sc.conn; x.fillStyle = '#0c1318'; x.fillRect(0, 0, w, h); x.strokeStyle = '#39505c'; x.lineWidth = 2; x.beginPath(); x.arc(240, 170, 112, 0, 7); x.stroke(); x.fillStyle = '#dbe7ea'; x.textAlign = 'center'; x.font = `600 16px ${F}`; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - 247 / 57.3 - this.heel; x.fillText(['N', '30', '60', 'E', '120', '150', 'S', '210', '240', 'W', '300', '330'][i], 240 + Math.sin(a) * 94, 176 - Math.cos(a) * 94); } x.font = `700 52px ${F}`; x.fillText('247°', 240, 180); x.font = `500 15px ${F}`; x.fillStyle = '#8ba3ae'; x.fillText('HEADING', 240, 206); const S = Math.round(G.integrity ?? 100); x.textAlign = 'left'; x.fillText('HULL', 18, 34); x.fillStyle = S > 50 ? '#6fdc9f' : '#ff6a3c'; x.font = `700 34px ${F}`; x.fillText(S + '%', 18, 66); x.fillStyle = '#8ba3ae'; x.font = `500 15px ${F}`; x.fillText('ROLL', 400, 34); x.fillStyle = '#dbe7ea'; x.font = `700 34px ${F}`; x.fillText((this.group.rotation.z * 57.3).toFixed(1) + '°', 392, 66); tx.needsUpdate = true; }
    { const { x, t: tx, w, h } = this.sc.engine; x.fillStyle = '#10151a'; x.fillRect(0, 0, w, h); x.textAlign = 'left'; x.fillStyle = '#8ba3ae'; x.font = `600 17px ${F}`; x.fillText('MAIN ENGINE  11-CYL', 16, 28); for (let i = 0; i < 11; i++) { const v = .62 + Math.sin(t * .7 + i * 1.7) * .07; x.fillStyle = '#22303a'; x.fillRect(20 + i * 40, 50, 26, 170); x.fillStyle = '#e6a13a'; x.fillRect(20 + i * 40, 50 + 170 * (1 - v), 26, 170 * v); x.fillStyle = '#8ba3ae'; x.font = `500 13px ${F}`; x.fillText(String(Math.round(300 + v * 110)), 20 + i * 40, 238); } x.fillStyle = '#dbe7ea'; x.font = `700 34px ${F}`; x.fillText('78 rpm', 20, 296); x.fillText('52.4 MW', 180, 296); x.fillStyle = '#6fdc9f'; x.fillText('RUNNING', 340, 296); tx.needsUpdate = true; }
    { const { x, t: tx, w, h } = this.sc.cctv; const on = G.onboard.length, zones = [['PORT DECK', -1], ['STBD DECK', 1], ['PORT STAIR', -1], ['STBD STAIR', 1]]; zones.forEach(([n, s], i) => { const X = (i % 2) * 240, Y = Math.floor(i / 2) * 160; const g = x.createLinearGradient(0, Y, 0, Y + 160); g.addColorStop(0, '#46555a'); g.addColorStop(1, '#1b2326'); x.fillStyle = g; x.fillRect(X + 1, Y + 1, 238, 158); x.strokeStyle = 'rgba(180,200,200,.35)'; x.beginPath(); for (let k = 0; k < 6; k++) { x.moveTo(X + 120 + (k - 3) * 6, Y + 60); x.lineTo(X + 120 + (k - 3) * 60, Y + 158); } x.stroke(); const hot = G.onboard.filter(p => Math.sign(p.pos.x) === s && (i < 2) === (p.pos.y < 17)); hot.slice(0, 5).forEach((p, k) => { x.fillStyle = '#0c0f10'; const u = X + 60 + k * 30 + Math.sin(t * 6 + k) * 3, v = Y + 92 + (k % 2) * 16; x.fillRect(u - 4, v, 8, 26); x.beginPath(); x.arc(u, v - 5, 5, 0, 7); x.fill(); }); x.fillStyle = hot.length ? '#ff6a3c' : '#bcd0d0'; x.font = `600 15px ${F}`; x.textAlign = 'left'; x.fillText(`${n}  ${hot.length ? 'INTRUDER' : 'CLEAR'}`, X + 10, Y + 20); }); tx.needsUpdate = true; }
  }
  interiorLights() {
    this.inL = [-5.5, 5.5].map(x => { const l = new THREE.PointLight(0xfff0dc, 14, 16, 1.6); l.position.set(x, DECK + 2.6, 25.4); this.group.add(l); return l; }); this.stairL = new THREE.PointLight(0xffd9a8, 0, 34, 1.5); this.stairL.position.set(17, 24, 39); this.group.add(this.stairL);
    const n = this.lamps.length, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.M.lamp, n), m = new THREE.Matrix4(); this.lamps.forEach((l, i) => { m.makeScale(l[3], l[4], l[5]); m.setPosition(l[0], l[1], l[2]); im.setMatrixAt(i, m); }); im.frustumCulled = false; this.group.add(im);
  }
  razor() { // upgrade: coiled wire on the rails and hoses playing down the side
    const p = []; for (let i = 0; i <= 900; i++) { const t = i / 900, a = t * TAU * 90; p.push([Math.cos(a) * .32, Math.sin(a) * .32, -60 + t * 180]); } const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => v3(...q))), 1800, .016, 4), m = new THREE.MeshStandardMaterial({ color: 0xaab0b4, metalness: .9, roughness: .3 }); this.wire = [1, -1].map(s => { const w = new THREE.Mesh(g, m); w.position.set(s * 30.5, MAIN + 1.6, 0); w.visible = false; this.group.add(w); return w; });
  }
  makeFloors() {
    const F = (x0, x1, z0, z1, y) => this.floors.push({ x0, x1, z0, z1, y }); F(-11.55, 11.55, 20.4, 34, DECK); F(-30.45, 30.45, 21, 33.55, DECK); F(-1.25, 1.25, 33.5, 33.6, DECK);
    for (const s of [1, -1]) { F(Math.min(s * 26.6, s * 30), Math.max(s * 26.6, s * 30), -164, 196, MAIN); F(Math.min(s * 22.35, s * 30), Math.max(s * 22.35, s * 30), 17, 42.6, MAIN); } F(-30, 30, 34.4, 42.6, MAIN); F(-30, 30, 17.4, 21.6, MAIN); F(-26, 26, -182, -164.6, MAIN); F(-17, 17, -192, -182, MAIN); F(-9, 9, -200, -192, MAIN);
  }
  floorAt(x, z, y, step = .6) { let b = null, best = -1e9; for (const f of this.floors) { if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue; const h = f.ramp ? lerp(f.ya, f.yb, (x - f.x0) / (f.x1 - f.x0)) : f.y; if (h <= y + step && h > best) { best = h; b = f; } } return b ? best : null; }
  // Ray against everything solid on the ship. o, d are ship space.
  ray(o, d, max, { glass = true, skipWing = 0 } = {}) {
    let t = max, hit = null; const ix = 1 / (d.x || 1e-9), iy = 1 / (d.y || 1e-9), iz = 1 / (d.z || 1e-9);
    if (o.x + Math.max(0, d.x * max) < -34.6 || o.x + Math.min(0, d.x * max) > 34.6 || o.y + Math.min(0, d.y * max) > 56 || o.z + Math.max(0, d.z * max) < -209 || o.z + Math.min(0, d.z * max) > 201) return null;
    for (const w of this.solids) { let a = (w.x0 - o.x) * ix, b = (w.x1 - o.x) * ix, c; if (a > b) { c = a; a = b; b = c; } let n = a, f = b, ax = 0; a = (w.y0 - o.y) * iy; b = (w.y1 - o.y) * iy; if (a > b) { c = a; a = b; b = c; } if (a > n) { n = a; ax = 1; } if (b < f) f = b; if (n > f) continue; a = (w.z0 - o.z) * iz; b = (w.z1 - o.z) * iz; if (a > b) { c = a; a = b; b = c; } if (a > n) { n = a; ax = 2; } if (b < f) f = b; if (n > f || f < 0 || n >= t || n < 0) continue; if (skipWing && n < skipWing) continue; t = n; hit = { t: n, w, n: v3(ax === 0 ? -Math.sign(d.x) : 0, ax === 1 ? -Math.sign(d.y) : 0, ax === 2 ? -Math.sign(d.z) : 0) }; }
    if (glass) for (const p of this.panes) { if (p.state === 2) continue; const k = p.axis === 'z' ? (p.at - o.z) * iz : (p.at - o.x) * ix; if (k < 0 || k >= t) continue; const u = p.axis === 'z' ? o.x + d.x * k : o.z + d.z * k, y = o.y + d.y * k; if (u < p.a || u > p.b || y < p.y0 || y > p.y1) continue; t = k; hit = { t: k, pane: p, n: p.axis === 'z' ? v3(0, 0, -Math.sign(d.z)) : v3(-Math.sign(d.x), 0, 0) }; }
    return hit;
  }
  clearLine(a, b, glass = false) { const d = this._d ??= v3(); d.subVectors(b, a); const L = d.length(); d.multiplyScalar(1 / L); return !this.ray(a, d, L, { glass }); }
  update(dt, w, ocean) {
    this.t += dt; const g = this.group, T0 = this.t, s = .35 + w.sea * .72;
    this.heel = damp(this.heel, this.heelT, .5, dt); this.kick.multiplyScalar(Math.exp(-dt * 2.2));
    g.rotation.z = (Math.sin(T0 * .41) * .0085 + Math.sin(T0 * .273 + 1.3) * .0065) * s + this.heel + this.kick.z; g.rotation.x = (Math.sin(T0 * .33 + .6) * .0028 + Math.sin(T0 * .51) * .0016) * s + this.kick.x; g.position.y = (Math.sin(T0 * .37 + 2) * .28 + Math.sin(T0 * .59) * .12) * s; g.updateMatrixWorld();
    for (const [m, v] of this.spin) m.rotation.y += v * dt; this.wheel.rotation.z = Math.sin(T0 * .3) * .12 + this.heel * 14;
    const n = this.nightK = w.night, pw = G.power ?? 1; this.M.ceil.emissiveIntensity = lerp(.26, .002, n); this.M.lamp.color.setRGB(lerp(1.05, 1.7, n), lerp(1, 1.35, n), lerp(.92, .8, n)); this.M.winlit.emissiveIntensity = lerp(.02, .5, smooth(.2, .8, n)); this.lensMat.color.setRGB(n > .6 ? 9 : .12, n > .6 ? 9 : .13, n > .6 ? 8 : .14);
    for (const l of this.inL) { l.intensity = lerp(16, 1.5, n) * lerp(n > .5 ? .25 : .6, 1, pw); l.color.setRGB(1, lerp(.93, .26, smooth(.5, .95, n)), lerp(.84, .16, smooth(.5, .95, n))); } this.stairL.intensity = n * 42 * pw; if (G.player) this.stairL.position.x = damp(this.stairL.position.x, G.player.pos.x < 0 ? -17 : 17, 4, dt);
    this.M.lamp.color.multiplyScalar(lerp(.04, 1, pw)); this.M.winlit.emissiveIntensity *= pw; const sb = lerp(.95, .22, n) * pw; for (const k in this.screenM) this.screenM[k].color.setScalar(sb); this.dialMesh.material.color.setScalar(lerp(.6, .12, n)); this.glassM.normalScale.setScalar(w.rain * .9); this.glassM.opacity = .1 + w.rain * .14;
    this.scT -= dt; if (this.scT < 0) { this.scT = .11; this.drawScreens(false); }
  }
}
const pick2 = (R, a) => a[Math.floor(R() * a.length)];
