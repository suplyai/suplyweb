// Projectiles for everyone: travel time, drop, penetration through glass, impacts and blasts.
import { THREE, G, clamp, lerp, rand, randn, v3, settings } from './core.js';
import { rocketModel } from './models.js';

const o = v3(), d = v3(), n = v3(), a = v3(), b = v3(), inv = new THREE.Matrix4(), hp = v3();
export class Combat {
  constructor() { this.list = []; this.pool = []; this.rockets = []; this.stats = {}; this.whizz = 0; }
  // from: 'player' | 'pirate' | 'sentry'. p, v in world space.
  bullet(from, p, v, dmg, opt = {}) {
    if (this.list.length > 700) return; const q = this.pool.pop() || { p: v3(), v: v3(), s: v3(), off: v3() }; q.p.copy(p); q.s.copy(p); q.v.copy(v); q.from = from; q.dmg = dmg; q.life = opt.life || 2.6; q.g = opt.g ?? 4; q.tr = opt.tracer ?? 1; q.w = opt.weapon || ''; q.col = opt.col || (from === 'pirate' ? [2.2, 9, 3] : [12, 5.2, 1.4]); q.off.copy(opt.off || q.off.set(0, 0, 0)); q.t = 0; q.skip = opt.skip || 0; q.hitLand = false; q.owner = opt.owner; this.list.push(q); return q;
  }
  rocket(from, p, v, opt = {}) { const m = rocketModel(); G.scene.add(m); const r = { p: p.clone(), v: v.clone(), from, t: 0, m, dmg: opt.dmg || 420, rad: opt.rad || 10, max: opt.max || 150, hum: null }; m.position.copy(p); this.rockets.push(r); if (G.audio?.ok) { const pn = G.audio.panner(p, 20, 1); r.hum = G.audio.play('rocket', { vol: 1.1, loop: true, pan: pn }); r.pn = pn; } return r; }
  trace(p, dir, len, from, skip = 0, self = null) {
    // nearest thing hit along a world-space segment
    let t = len, hit = null; const S = G.ship.group;
    if (Math.abs(p.x) < 40 + len && p.y < 62 + len && p.z > -230 - len && p.z < 220 + len) {
      inv.copy(S.matrixWorld).invert(); a.copy(p).applyMatrix4(inv); b.copy(dir).transformDirection(inv); const h = G.ship.ray(a, b, t, { skipWing: skip }); if (h) { t = h.t; hit = { kind: h.pane ? 'glass' : 'ship', pane: h.pane, t, n: h.n.clone().transformDirection(S.matrixWorld), sp: a.clone().addScaledVector(b, h.t), sn: h.n, mat: h.w?.mat }; }
      if (from !== 'pirate') for (const q of G.onboard) { if (q.dead) continue; const h2 = q.hitTest(a, b, t); if (h2) { t = h2.t; hit = { kind: 'pirate', pirate: q, zone: h2.zone, t, sp: a.clone().addScaledVector(b, t), sd: b.clone() }; } }
      else if (G.player.alive) { const pl = G.player, top = pl.pos.y + pl.eye + .12, rr = .3; const dx = b.x, dz = b.z, ox = a.x - pl.pos.x, oz = a.z - pl.pos.z, A = dx * dx + dz * dz, B = ox * dx + oz * dz, C = ox * ox + oz * oz - rr * rr, D = B * B - A * C; if (A > 1e-9 && D > 0) { const k = (-B - Math.sqrt(D)) / A, y = a.y + b.y * k; if (k > 0 && k < t && y > pl.pos.y && y < top) { t = k; hit = { kind: 'player', t, dir: b.clone() }; } } }
    }
    if (from !== 'pirate') for (const bt of G.boats) { if (bt.gone) continue; const L = bt.R; o.copy(bt.pos).sub(p); const k = clamp(o.dot(dir), 0, t); if (o.addScaledVector(dir, -k).lengthSq() > L * L) continue; const h = bt.hitTest(p, dir, t); if (h) { t = h.t; hit = { kind: 'boat', boat: bt, ...h }; } }
    for (const tg of G.targets || []) { if (tg.dead || from === 'pirate') continue; o.copy(tg.pos).sub(p); const k = o.dot(dir); if (k > 0 && k < t && o.addScaledVector(dir, -k).lengthSq() < tg.r * tg.r) { t = k; hit = { kind: 'target', target: tg, t }; } }
    const y1 = p.y + dir.y * t; if (y1 < 6) { const wx = p.x + dir.x * t, wz = p.z + dir.z * t, h = G.ocean.height(wx, wz); if (y1 < h) { const f = clamp((p.y - h) / Math.max(.001, p.y - y1), 0, 1); hit = { kind: 'water', t: t * f, x: p.x + dir.x * t * f, z: p.z + dir.z * t * f }; } }
    return hit;
  }
  score(q, dist, kill) { if (q.from !== 'player') return; const s = G.stats; if (!q.hitLand) { q.hitLand = true; s.hits += q.pelletShare ?? 1; } if (dist > s.longest) s.longest = dist; G.ui?.hit(kill); }
  update(dt) {
    this.whizz -= dt; const L = this.list; for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i]; q.t += dt; q.life -= dt; q.v.y -= q.g * dt; const sp = q.v.length(); d.copy(q.v).multiplyScalar(1 / sp); let len = sp * dt, dead = q.life < 0, guard = 0; const p0 = this._p0 ??= v3(); p0.copy(q.p);
      while (len > .001 && !dead && guard++ < 4) { const h = this.trace(q.p, d, len, q.from, Math.max(0, q.skip - q.p.distanceTo(q.s))); if (!h) { q.p.addScaledVector(d, len); break; } q.p.addScaledVector(d, h.t); if (this.impact(q, h, d)) { dead = true; break; } len -= h.t + .02; q.p.addScaledVector(d, .02); }
      if (q.from === 'pirate' && this.whizz < 0 && !dead) { o.copy(G.camPos).sub(p0); const k = clamp(o.dot(d), 0, sp * dt); if (k > 0 && k < sp * dt && o.addScaledVector(d, -k).lengthSq() < 9) { this.whizz = .07; hp.copy(p0).addScaledVector(d, k); G.audio?.at('whizz', hp, .9, rand(.85, 1.2), { ref: 2, world: true }); G.player.suppress = Math.min(1, G.player.suppress + .12); } }
      if (q.tr) { const f = Math.exp(-q.t * 7); a.copy(q.p).addScaledVector(q.off, f); const tl = Math.min(sp * .022, q.p.distanceTo(q.s)); b.copy(q.p).addScaledVector(d, -tl).addScaledVector(q.off, Math.min(1, Math.exp(-(q.t - tl / sp) * 7))); G.fx.streak(b, a, q.col[0], q.col[1], q.col[2], q.w === 'gatling' ? .055 : .035); }
      if (dead) { this.pool.push(q); L[i] = L[L.length - 1]; L.pop(); }
    }
    for (let i = this.rockets.length - 1; i >= 0; i--) { const r = this.rockets[i]; r.t += dt; const s = r.v.length(), ns = Math.min(r.max, s + 150 * dt); r.v.multiplyScalar(ns / s); r.v.y -= 3.2 * dt; d.copy(r.v).normalize(); const step = r.v.length() * dt, h = this.trace(r.p, d, step, r.from, r.t < .15 ? 6 : 0); for (let k = 0; k < step; k += 1.1) { const u = k / step; hp.copy(r.p).addScaledVector(d, k); G.fx.p({ x: hp.x, y: hp.y, z: hp.z, vx: randn() * .5, vy: randn() * .4, vz: 5 + randn() * .5, drag: .8, life: rand(1.3, 2.8), s0: .16, s1: rand(.9, 1.7), a: .55, r: .8, gr: .79, b: .77, lit: 1, f: (Math.random() * 4) | 0, in: .02 }); } G.fx.p({ x: r.p.x, y: r.p.y, z: r.p.z, life: .05, s0: .9, r: 14, gr: 7, b: 2.4, add: 1, f: 11, in: .001 }); r.p.addScaledVector(d, h ? h.t : step); r.m.position.copy(r.p); r.m.lookAt(o.copy(r.p).sub(d)); r.m.rotateZ(r.t * 9); if (r.pn) { r.pn.positionX.value = r.p.x; r.pn.positionY.value = r.p.y; r.pn.positionZ.value = r.p.z; } if (h || r.t > 7) { this.blast(r.p.clone().addScaledVector(d, -.3), r.rad, r.dmg, r.from, h); r.hum?.s.stop(); r.pn?.disconnect(); r.m.removeFromParent(); this.rockets.splice(i, 1); } }
  }
  impact(q, h, dir) { // returns true when the round is spent
    const at = q.p, dist = at.distanceTo(q.s), fx = G.fx, au = G.audio;
    switch (h.kind) {
      case 'glass': G.ship.hitPane(h.pane, q.from === 'pirate' ? q.dmg * 1.4 : 60, dir); fx.sparks(at, h.n, 1, null, .3); return false;
      case 'ship': { if (h.mat === 'soft' || h.mat === 'wood') fx.puff(at, h.n, .3, h.mat === 'wood' ? [.45, .33, .22] : [.35, .33, .32], .5); else if (Math.random() < .8) fx.metalHit(at, h.n); if (h.mat !== 'soft' && h.mat !== 'wood') fx.mark(h.sp, h.sn, rand(.05, .09)); if (h.mat === 'wood' || h.mat === 'soft') { if (Math.random() < .7) au?.at('woodHit', h.sp, h.mat === 'wood' ? .8 : .4, rand(.85, 1.2), { ref: 4 }); } else au?.steel(h.sp, h.sn); if (q.from === 'pirate') G.game?.shipHit(h.sp, q.dmg); return true; }
      case 'player': G.player.damage(q.dmg, q.s); return true;
      case 'pirate': { const k = h.pirate.damage(q.dmg, h.zone, h.sd, q.w); fx.mist(at, dir); au?.at('flesh', h.sp, .8, rand(.9, 1.1)); if (q.from === 'player') this.score(q, dist, k ? (h.zone === 'head' ? 'head' : 'kill') : 'hit'); return true; }
      case 'boat': { const k = h.boat.damage(h, q.dmg, q.w, at, dir, q.from); if (q.from === 'player') this.score(q, dist, k); return true; }
      case 'target': { h.target.hit?.(q.dmg, dist); this.score(q, dist, 'hit'); return true; }
      case 'water': { at.set(h.x, 0, h.z); fx.splash(h.x, h.z, q.w === 'gatling' ? rand(.75, 1.15) : q.w === 'sniper' ? 1.2 : rand(.45, .7)); if (Math.random() < .3) au?.at('plop', at, .8, rand(.8, 1.2), { ref: 14, world: true }); for (const b of G.boats) if (!b.gone && b.pos.distanceToSquared(at) < 260) b.scare(.05); return true; }
    } return true;
  }
  blast(p, rad, dmg, from, h) { // rockets, fuel tanks
    const near = p.y < 6; G.fx.explosion(p, rad / 7.5, { water: near }); const kills = [];
    if (from !== 'pirate') { for (const b of [...G.boats]) if (!b.gone) { const x = Math.max(0, b.pos.distanceTo(p) - b.R * .55); if (x < rad) b.blast(p, dmg * (1 - x / rad), from); } for (const tg of G.targets || []) if (!tg.dead && tg.pos.distanceTo(p) < rad) tg.hit?.(dmg, p.distanceTo(G.camPos)); if (h && (h.kind === 'boat' || h.kind === 'pirate') && from === 'player') { G.stats.hits++; G.stats.longest = Math.max(G.stats.longest, p.distanceTo(G.camPos)); } }
    const sp = G.ship.group.worldToLocal(p.clone()); for (const q of [...G.onboard]) if (!q.dead && from !== 'pirate') { const x = q.pos.distanceTo(sp); if (x < rad * .8) q.damage(dmg * .6 * (1 - x / rad), 'body', q.pos.clone().sub(sp).normalize(), 'blast'); }
    const pl = G.player, x = pl.pos.clone().setY(pl.pos.y + 1).distanceTo(sp); if (pl.alive && x < rad) { const seen = G.ship.clearLine(sp, pl.pos.clone().setY(pl.pos.y + 1.2)); pl.damage((from === 'pirate' ? 62 : 80) * (1 - x / rad) * (seen ? 1 : .3), p, true); pl.knock(pl.pos.clone().sub(sp).normalize().multiplyScalar(4 * (1 - x / rad))); }
    if (from === 'pirate' && h?.kind === 'ship' || h?.kind === 'glass') G.game?.shipHit(sp, 260); for (const pn of G.ship.panes) if (pn.state < 2 && pn.c.distanceTo(sp) < rad * .8) G.ship.hitPane(pn, 90 * (1 - pn.c.distanceTo(sp) / (rad * .8)) + 12, pn.c.clone().sub(sp).normalize());
  }
  clear() { this.list.length = 0; for (const r of this.rockets) { r.hum?.s.stop(); r.pn?.disconnect(); r.m.removeFromParent(); } this.rockets.length = 0; }
}
