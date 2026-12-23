// Boot, resize, and the frame loop.
import { THREE, G, Q, settings, input, initInput, lockPointer, unlockPointer, clamp, v3, store, vfov } from './core.js';
import { Sky, skyU } from './sky.js';
import { Ocean } from './ocean.js';
import { Ship } from './ship.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { Combat } from './combat.js';
import { Player } from './player.js';
import { Weapons } from './weapons.js';
import { Enemies } from './enemies.js';
import { Life } from './life.js';
import { Heli } from './heli.js';
import { Post } from './post.js';
import { Game } from './game.js';
import { UI } from './ui.js';

const $ = id => document.getElementById(id), T = new URLSearchParams(location.search), test = T.has('test');
if (T.get('q')) settings.quality = T.get('q');
const firstRun = !store.get('settings', null) && !T.get('q');
const step = async (p, m) => { $('loadbar').style.width = p + '%'; $('loadmsg').textContent = m; if (!test) await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); };

async function boot() {
  const canvas = G.canvas = $('view'); let r;
  try { r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: test }); if (!r.capabilities.isWebGL2) throw 0; } catch { $('loadmsg').textContent = 'This browser could not start WebGL 2. Turn on hardware acceleration, or try a current version of Chrome, Edge, Firefox or Safari.'; return; }
  if (firstRun) { const gl = r.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), n = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|software/i.test(n)) settings.quality = 'low'; else if (/intel|mali|adreno|radeon\(tm\) graphics|vega \d/i.test(n) && !/arc/i.test(n)) settings.quality = 'medium'; }
  G.renderer = r; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false;
  await step(6, 'Reading the forecast'); await Promise.race([Promise.all(['800 100px "Saira Semi Condensed"', '800 100px "Saira Extra Condensed"', '700 100px "Saira Extra Condensed"', '600 20px "Saira Semi Condensed"'].map(f => document.fonts.load(f))).catch(() => { }), new Promise(r => setTimeout(r, 2500))]);
  const scene = G.scene = new THREE.Scene(), cam = G.camera = new THREE.PerspectiveCamera(vfov(), 1, .16, 40000); G.camPos = v3(); G.renderH = 900; G.exposure = 1; G.integrity = 100; G.power = 1; G.stats = {};
  G.sky = new Sky(r, scene); await step(22, 'Filling the Indian Ocean'); G.ocean = new Ocean(r, scene); await step(36, 'Loading containers'); G.ship = new Ship(scene); G.ship.group.add(cam); await step(58, 'Priming the guns'); G.fx = new FX(scene); G.combat = new Combat(); G.sky.set('golden'); G.player = new Player(cam); G.weapons = new Weapons(); G.vmScene.environment = scene.environment; await step(70, 'Tuning the radio');
  G.audio = new Audio(); if (!G.audio.ok) G.audio = null; const snd = G.audio?.load(); await Promise.race([snd, new Promise(r => setTimeout(r, 7000))]); await step(86, 'Posting lookouts'); G.enemies = new Enemies(); G.life = new Life(scene); G.heli = new Heli(); G.post = new Post(r); G.ui = new UI(); G.game = new Game();
  G.applyQuality = () => { G.sky.scope = null; G.sky.setShadow(G.state === 'menu' || G.state === 'over' ? 'ship' : 'bridge'); G.sky.buildPano(); G.sky.warm(); G.ocean.buildFoam(); G.ocean.build(scene); G.fx.max = Math.min(G.fx.iA.length / 4, Q().parts); G.post.scale = 1; G.post.lv = -1; G.post.alloc(); };
  const size = () => { const w = innerWidth, h = innerHeight; G.post.size(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); G.weapons.cam.aspect = w / h; G.weapons.cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  input.active = () => G.state === 'play' && !G.frozen; const ui = G.ui;
  initInput(canvas, {
    unlock: () => { if (G.state === 'play' && !G.frozen && !G.game.over) ui.pause(true); }, blur: () => { if (G.state === 'play' && !test) ui.pause(true); }, fallback: () => { if (G.state === 'play') ui.toast('This window will not capture the mouse. Move to an edge to keep turning, or open the game in its own tab.', 8); },
    key: (code, acts) => { if (acts.includes('pause')) { if (G.state === 'play') { if (!$('shop').hidden) ui.shop(false); else if (!G.game.over) ui.pause(true); } else if (!$('panel').hidden) ui.closePanel(); else if (!$('armoury').hidden) $('armclose').click(); else if (G.state === 'paused') ui.pause(false); } else if (acts.includes('upgrades') && !$('shop').hidden) ui.shop(false); },
  });
  canvas.addEventListener('click', () => { if (G.state === 'play' && !G.frozen && !input.locked && !input.fallback) lockPointer(canvas); }); document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play' && !test) ui.pause(true); if (document.hidden && G.state !== 'play') G.audio?.suspend(); else if (!document.hidden && G.state !== 'paused') G.audio?.resume(); }); const wake = () => { G.audio?.resume(); }; addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  await step(94, 'Casting off'); G.game.menu(); r.setRenderTarget(G.post.rt); r.compile(scene, cam); r.compile(G.vmScene, G.weapons.cam); r.setRenderTarget(null); let last = performance.now(); G.clock = { skip() { last = performance.now(); } };

  // One simulation step. Also driven directly by the test harness.
  G.tick = (raw) => {
    const dt = raw * G.slowmo; G.dt = dt; G.time += dt; const play = G.state === 'play'; G.game.update(dt, raw); G.ship.update(dt, G.sky.w, G.ocean); if (play) { G.player.update(dt); G.weapons.update(dt); } else if (G.state !== 'boot') { G.game.camera(raw); }
    if (G.state !== 'play') { const w = G.weapons; for (const m of w.mounts) w.updMount(m, dt); w.pose(dt); if (ui.armG) { w.root.visible = false; w.cam.quaternion.identity(); w.sun.intensity = 0; } }
    G.enemies.update(dt); G.combat.update(dt); G.life.update(dt); G.heli.update(dt); G.fx.update(dt, G.camPos); G.sky.update(dt, G.camera); G.ocean.update(dt, G.camera, G.sky.w); G.fx.flushStreaks(); const th = play && G.player.thermal && G.player.alive; if (th !== G.thOn) { G.thOn = th; G.enemies.thermal(th); G.ocean.u.uThermal.value = th ? 1 : 0; } ui.update(dt, raw); G.audio?.update(raw, G.camera); input.endFrame();
  };
  G.draw = dt => { r.info.reset(); const vm = (G.state === 'play' && G.weapons.root.visible) || ui.armG; G.post.render(scene, G.camera, vm ? G.vmScene : null, G.weapons.cam, dt); };
  if (test) { G.draw(.016); window.G = G; window.THREE = THREE; window.input = input; window.settings = settings; $('load').remove(); window.ready = true; return; }
  G.tick(.016); G.draw(.016); await step(100, 'All hands clear'); $('load').style.opacity = 0; setTimeout(() => $('load').remove(), 1200); if (matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches) { $('small').hidden = false; $('smallgo').onclick = () => { $('small').hidden = true; }; }
  const loop = t => { requestAnimationFrame(loop); const raw = Math.min(.05, Math.max(.0001, (t - last) / 1000)); const real = (t - last) / 1000; last = t; if (G.state === 'paused') { if (!document.hidden) G.draw(0); return; } G.tick(raw); G.draw(raw); G.post.adapt(Math.min(real, .2)); }; requestAnimationFrame(t => { last = t; loop(t); });
}
boot().catch(e => { console.error(e); $('loadmsg') && ($('loadmsg').textContent = 'Something went wrong while loading: ' + e.message); });
