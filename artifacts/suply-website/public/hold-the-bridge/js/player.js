// First-person movement on the ship, camera, health and optics.
import { THREE, G, settings, input, clamp, lerp, damp, rand, randn, wrapPi, v3, D, smooth, vfov } from './core.js';
import { DECK, MAIN } from './ship.js';

export class Player {
  constructor(camera) {
    this.cam = camera; this.pos = v3(0, DECK, 25.6); this.vel = v3(); this.yaw = 0; this.pitch = 0; this.eye = 1.7; this.hp = 100; this.armour = 0; this.alive = true; this.kits = 1; this.ground = true; this.bob = 0; this.stepD = 0; this.recoil = new THREE.Vector2(); this.suppress = 0; this.hurtT = 9; this.lean = 0; this.fov = vfov(); this.inside = true; this.mount = null; this.binos = false; this.nv = false; this.thermal = false; this.torch = false; this.dips = 0; this.push = v3(); this.landV = 0; this.zoom = 1;
    this.light = new THREE.SpotLight(0xfff4e0, 0, 60, .42, .5, 1.4); G.scene.add(this.light, this.light.target); this.muz = new THREE.PointLight(0xffa24a, 0, 22, 1.6); G.scene.add(this.muz);
    this.w = v3(); this.q = new THREE.Quaternion();
  }
  reset() { this.pos.set(27.2, DECK, 27.5); this.vel.set(0, 0, 0); this.yaw = -1.08; this.pitch = -.05; this.hp = 100; this.alive = true; this.recoil.set(0, 0); this.suppress = 0; this.mount = null; this.binos = this.nv = this.thermal = this.torch = false; this.hurtT = 9; this.deadT = 0; this.push.set(0, 0, 0); }
  look(dt) {
    let dx = input.dx, dy = input.dy; if (input.fallback) { dx += input.edgeX * 620 * dt; dy += input.edgeY * 380 * dt; } const ads = G.weapons.adsK, zf = this.cam.fov / vfov(), s = .0021 * settings.sens * lerp(1, settings.adsSens, Math.max(ads, this.binos ? 1 : 0)) * Math.max(.015, zf) * (this.mount ? .82 : 1);
    this.yaw -= dx * s; this.pitch -= dy * s * (settings.invertY ? -1 : 1); this.dx = dx; this.dy = dy;
    if (this.mount) { const m = this.mount, r = clamp(wrapPi(this.yaw - m.yaw0), -m.arc, m.arc); this.yaw = m.yaw0 + r; this.pitch = clamp(this.pitch, -1.12, .5); } else this.pitch = clamp(this.pitch, -1.5, 1.5);
  }
  move(dt) {
    const s = G.ship, f = (input.is('forward') ? 1 : 0) - (input.is('back') ? 1 : 0), r = (input.is('right') ? 1 : 0) - (input.is('left') ? 1 : 0); this.crouch = input.is('crouch'); this.sprint = input.is('sprint') && f > 0 && !this.crouch && G.weapons.adsK < .3 && !G.weapons.busyHands;
    let sp = this.crouch ? 2.2 : this.sprint ? 10.8 : input.is('sprint') && f > 0 && G.weapons.busyHands ? 7.5 : 5; if (G.weapons.adsK > .5) sp *= .6; const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), l = Math.hypot(f, r) || 1; const wx = (-sy * f + cy * r) / l * sp * Math.min(1, Math.hypot(f, r)), wz = (-cy * f - sy * r) / l * sp * Math.min(1, Math.hypot(f, r)); const k = this.ground ? 13 : 2.5; this.vel.x = damp(this.vel.x, wx, k, dt); this.vel.z = damp(this.vel.z, wz, k, dt);
    if (this.ground && input.hit('jump') && !this.crouch) { this.vel.y = 4.1; this.ground = false; } this.push.multiplyScalar(Math.exp(-dt * 5));
    const steps = Math.ceil(Math.hypot(this.vel.x, this.vel.z) * dt / .12) || 1; for (let i = 0; i < steps; i++) { this.slide((this.vel.x + this.push.x) * dt / steps, 0); this.slide(0, (this.vel.z + this.push.z) * dt / steps); }
    const fl = s.floorAt(this.pos.x, this.pos.z, this.pos.y) ?? this.pos.y; if (this.ground) { if (fl < this.pos.y - .7) this.ground = false; else this.pos.y = damp(this.pos.y, fl, 26, dt); } if (!this.ground) { this.vel.y -= 11.5 * dt; this.pos.y += this.vel.y * dt; if (this.pos.y <= fl && this.vel.y <= 0) { this.pos.y = fl; this.ground = true; this.landV = Math.min(1, -this.vel.y / 7); G.audio?.at('land', this.pos, .5); this.vel.y = 0; } }
    this.inside = Math.abs(this.pos.x) < 12 && this.pos.z > 20 && this.pos.z < 30 && this.pos.y > 39; const v = Math.hypot(this.vel.x, this.vel.z); this.speed = v; if (this.ground && v > .6) { this.stepD += v * dt; this.bob += dt * Math.min(v, 5.5 + v * .35) * 1.75; if (this.stepD > (this.sprint ? 3.3 : 1.9)) { this.stepD = 0; G.audio?.at(this.inside ? 'stepIn' : 'step', this.pos, this.crouch ? .12 : this.sprint ? .5 : .3, rand(.9, 1.1)); } }
  }
  slide(dx, dz) {
    const p = this.pos, s = G.ship, r = .34; const nx = p.x + dx, nz = p.z + dz; let x = nx, z = nz; const y0 = p.y + .5, y1 = p.y + (this.crouch ? 1.1 : 1.75);
    for (const w of s.walls) { if (y1 < w.y0 || y0 > w.y1) continue; const cx = clamp(x, w.x0, w.x1), cz = clamp(z, w.z0, w.z1), ex = x - cx, ez = z - cz, d2 = ex * ex + ez * ez; if (d2 >= r * r) continue; if (d2 > 1e-8) { const d = Math.sqrt(d2); x = cx + ex / d * r; z = cz + ez / d * r; } else return; }
    // every edge of the ship is railed: never step where there is no deck close beneath
    const f = s.floorAt(x, z, p.y + (this.ground ? 0 : .4), .62); if (f === null) return; const base = this.ground ? p.y : (this.lastF ?? p.y); if (f < base - 1.1) return; if (this.ground) this.lastF = f; p.x = x; p.z = z;
  }
  knock(v) { this.push.add(v.setY(0)); }
  damage(n, from, blast) {
    if (!this.alive || G.state !== 'play' || G.game.god) return; n *= D().dmg * (this.mount && !blast ? .75 : 1); if (this.armour > 0) { const a = Math.min(this.armour, n * .62); this.armour -= a; n -= a; } this.hp -= n; this.hurtT = 0; this.suppress = Math.min(1, this.suppress + .3); G.shake = Math.min(1.5, G.shake + (blast ? .5 : .16)); this.recoil.x += rand(.004, .014); this.recoil.y += randn() * .012; G.audio?.play('hurt', { vol: .8, rate: rand(.9, 1.1) }); G.ui?.hurt(from, n); if (this.hp <= 0) { this.hp = 0; this.die(); }
  }
  die() { this.alive = false; this.deadT = 0; if (this.mount) G.weapons.dismount(); G.game.lose('You were killed defending the bridge'); }
  heal() { if (this.kits < 1 || this.hp > 99 || !this.alive) return false; this.kits--; this.healing = 1; G.audio?.play('swap', { vol: .7 }); return true; }
  update(dt) {
    this.hurtT += dt; this.suppress = Math.max(0, this.suppress - dt * .45); if (this.alive) { if (!G.frozen) { this.look(dt); if (!this.mount) this.move(dt); else this.speed = 0; } if (this.hurtT > 6 && D().regen && this.hp < 100) this.hp = Math.min(100, this.hp + D().regen * dt); if (this.healing > 0) { const k = Math.min(this.healing, dt / 1.6); this.healing -= k; this.hp = Math.min(100, this.hp + k * 65); } } else this.deadT += dt;
    this.recoil.x = damp(this.recoil.x, 0, 7, dt); this.recoil.y = damp(this.recoil.y, 0, 7, dt); this.landV = damp(this.landV, 0, 7, dt); this.place(dt);
  }
  place(dt) {
    const c = this.cam, th = this.crouch && !this.mount ? 1.08 : 1.7; this.eye = damp(this.eye, this.alive ? th : .32, this.alive ? 10 : 2.6, dt); const e = this.w, b = settings.bob && this.ground && !this.mount ? Math.min(1, this.speed / 4) : 0, S = G.shake, t = G.time; e.set(this.pos.x, this.pos.y + this.eye - this.landV * .16 + Math.sin(this.bob * 2) * .028 * b, this.pos.z);
    if (this.mount) { const m = this.mount; m.eye(e); }
    else { // lean out over a rail when looking down past it
      const dn = smooth(-.35, -.85, this.pitch) * (this.alive ? 1 : 0), ox = -Math.sin(this.yaw), oz = -Math.cos(this.yaw), sx = Math.sign(this.pos.x), ax = Math.abs(this.pos.x), edge = this.pos.y > 39 ? 30.45 : 30, lx = ax > edge - .9 && ox * sx > -.25 ? 1 - (edge - ax) / .9 : 0, bz = this.pos.y > 39 && this.pos.z > 32.8 && this.pos.z < 33.7 && oz > -.2 ? 1 : 0; this.lx = damp(this.lx || 0, lx * dn * 1.15 * sx, 7, dt); this.lz = damp(this.lz || 0, bz * dn * .8, 7, dt); e.x += this.lx; e.z += this.lz;
    }
    { // through glass, hold the line of sight steady while the ship rolls underneath
      const q = G.ship.group.quaternion, pq = this.pq ??= q.clone(); if (this.alive && (G.weapons.scoped || this.binos)) { const l = (this._l ??= v3()).set(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)).applyQuaternion(pq).applyQuaternion((this._iq ??= q.clone()).copy(q).invert()); this.yaw += wrapPi(Math.atan2(-l.x, -l.z) - this.yaw); this.pitch = clamp(Math.asin(clamp(l.y, -1, 1)), -1.5, 1.5); } pq.copy(q);
    }
    let p = this.pitch + this.recoil.x, y = this.yaw + this.recoil.y, r = Math.sin(this.bob) * .0035 * b; if (S > .001) { p += Math.sin(t * 61) * .011 * S; y += Math.sin(t * 53 + 1) * .010 * S; r += Math.sin(t * 47 + 2) * .017 * S; e.y += Math.sin(t * 71) * .016 * S; } G.shake = Math.max(0, S - dt * (1.1 + S * 1.6)); if (!this.alive) { r += smooth(0, 1.3, this.deadT) * 1.15; p = lerp(p, .12, smooth(0, 1.6, this.deadT)); }
    if (G.weapons.scoped) { const k = G.weapons.scopeSway; p += k.y; y += k.x; } c.position.copy(e); c.rotation.set(p, y, r, 'YXZ');
    let f = vfov() * (this.mount ? .9 : this.sprint ? 1.05 : 1); if (this.binos) f = 9; else f = lerp(f, G.weapons.adsFov(), G.weapons.adsK); this.fov = G.weapons.scoped || this.binos ? f : damp(this.fov, f, 16, dt); if (Math.abs(c.fov - this.fov) > .001) { c.fov = this.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(true); c.getWorldPosition(G.camPos); c.getWorldQuaternion(this.q);
    const d = this._d ??= v3(); d.set(0, 0, -1).applyQuaternion(this.q); this.light.intensity = this.torch ? 260 : 0; this.light.position.copy(G.camPos).addScaledVector(d, -.1); this.light.target.position.copy(G.camPos).addScaledVector(d, 10); this.light.target.updateMatrixWorld(); this.muz.intensity = damp(this.muz.intensity, 0, 34, dt);
  }
}
