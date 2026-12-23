// Shared context, maths helpers, settings, saved data and input.
import * as THREE from 'three';
export { THREE };

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const randn = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.1547;
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const wrapPi = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Seeded random so the ship is loaded the same way each time.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Everything that more than one module needs lives here.
export const G = {
  time: 0, dt: 0, state: 'boot', renderer: null, scene: null, camera: null,
  ship: null, player: null, env: null, boats: [], pirates: [], onboard: [],
  shake: 0, slowmo: 1,
};

// ---------------------------------------------------------------- storage
const KEY = 'hold-the-bridge/';
export const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* storage may be unavailable */ } },
};

export const DEFAULT_BINDS = {
  forward: ['KeyW', 'ArrowUp'], back: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'], jump: ['Space'], crouch: ['KeyC'], reload: ['KeyR'], use: ['KeyE'],
  zoom: ['KeyZ'], zoomIn: ['Equal', 'NumpadAdd'], zoomOut: ['Minus', 'NumpadSubtract'],
  w1: ['Digit1'], w2: ['Digit2'], w3: ['Digit3'], w4: ['Digit4'], w5: ['Digit5'], w6: ['Digit6'],
  binoculars: ['KeyB'], nightvision: ['KeyN'], thermal: ['KeyT'], flashlight: ['KeyF'], medkit: ['KeyH'], flare: ['KeyG'], support: ['KeyX'],
  radar: ['Tab'], upgrades: ['KeyU'], nextwave: ['Enter'], pause: ['Escape', 'KeyP'],
};
export const BIND_LABELS = {
  forward: 'Move forward', back: 'Move backwards', left: 'Move left', right: 'Move right', sprint: 'Sprint', jump: 'Jump', crouch: 'Crouch',
  reload: 'Reload', use: 'Pick up, mount, interact', zoom: 'Zoom or scope, on and off', zoomIn: 'Sniper scope: closer', zoomOut: 'Sniper scope: wider', w1: 'Gatling gun', w2: 'AK-47', w3: 'Shotgun', w4: 'RPG', w5: 'Sniper rifle', w6: 'Pistol',
  binoculars: 'Binoculars', nightvision: 'Night vision', thermal: 'Thermal imaging', flashlight: 'Flashlight', medkit: 'Use medical kit', flare: 'Fire parachute flare', support: 'Call in the helicopter gunship',
  radar: 'Tactical radar', upgrades: 'Upgrade menu', nextwave: 'Start next wave early', pause: 'Pause',
};

export const settings = Object.assign({
  sens: 1, adsSens: 0.7, invertY: false, fov: 85, fovH: true, quality: 'high', dynres: true, bob: true, markers: true, tracerAll: false,
  master: 0.8, sfx: 1, ambience: 0.8, music: 0.65, voice: 0.8, difficulty: 'mariner', showFps: false,
}, store.get('settings', {}));
settings.binds = Object.assign({}, structuredClone(DEFAULT_BINDS), settings.binds || {});
{ const old = store.get('settings', null); if (old && !old.fovH) { settings.fov = old.fov && old.fov !== 75 ? clamp(old.fov + 10, 70, 110) : 85; settings.fovH = true; } }
// The field-of-view setting is horizontal; the camera wants the vertical angle.
export const vfov = () => clamp(2 * Math.atan(Math.tan(settings.fov * Math.PI / 360) / Math.max(1.2, innerWidth / innerHeight)) * 180 / Math.PI, 34, 75);
export const saveSettings = () => store.set('settings', settings);

export const QUALITY = {
  low:    { dpr: 0.75, msaa: 0, shadow: 1024, pano: [1024, 256], steps: 18, ao: 0, rings: 130, seg: 200, bloom: 3, parts: 900,  foam: 1024 },
  medium: { dpr: 1,    msaa: 2, shadow: 2048, pano: [2048, 512], steps: 30, ao: 9, rings: 170, seg: 260, bloom: 4, parts: 1500, foam: 1024 },
  high:   { dpr: 1.25, msaa: 4, shadow: 3072, pano: [3072, 768], steps: 40, ao: 14, rings: 220, seg: 340, bloom: 5, parts: 2400, foam: 2048 },
  ultra:  { dpr: 2,    msaa: 4, shadow: 4096, pano: [4096, 1024], steps: 52, ao: 20, rings: 280, seg: 440, bloom: 5, parts: 3200, foam: 2048 },
};
export const Q = () => QUALITY[settings.quality] || QUALITY.high;

// afloat: boats attacking at once. ladders: boats boarding at once. party: pirates climbing from each boat.
// spread: how far along the hull ladders go up (1 is the whole ship). oneSide: attacks never come from both sides together.
export const DIFFICULTY = {
  arcade:   { name: 'Arcade',   note: 'The easiest. Few pirates, one side at a time. Relax and shoot.', dmg: 0.35, acc: 0.55, hp: 0.75, count: 0.5, regen: 8, cash: 1.7, score: 0.7, board: .5, afloat: 3, ladders: 1, party: 1, spread: .2, oneSide: true },
  mariner:  { name: 'Mariner',  note: 'A fair fight. They come from one side at a time.', dmg: 0.45, acc: .7, hp: .85, count: .65, regen: 6, cash: 1.45, score: 1, board: .58, afloat: 4, ladders: 1, party: 2, spread: .3, oneSide: true },
  veteran:  { name: 'Veteran',  note: 'Both sides at once, sharper aim, slow recovery.', dmg: 1, acc: 1.15, hp: 1.1, count: 1, regen: 1.5, cash: 1, score: 1.5, board: .9, afloat: 8, ladders: 3, party: 4, spread: .8, oneSide: false },
  survivor: { name: 'Survivor', note: 'Everything they have. One MSO really is not enough.', dmg: 1.6, acc: 1.65, hp: 1.4, count: 1.45, regen: 0, cash: 0.9, score: 2.2, board: 1.1, afloat: 13, ladders: 99, party: 99, spread: 1, oneSide: false },
};
export const D = () => DIFFICULTY[settings.difficulty] || DIFFICULTY.mariner;

// ---------------------------------------------------------------- input
export const input = {
  down: {}, pressed: {}, mouse: [false, false, false], mousePressed: [false, false, false], dx: 0, dy: 0, wheel: 0,
  locked: false, fallback: false, edgeX: 0, edgeY: 0, capture: null, active: () => false,
  is(a) { return !!this.down[a]; },
  hit(a) { return !!this.pressed[a]; },
  endFrame() { this.pressed = {}; this.mousePressed = [false, false, false]; this.dx = this.dy = this.wheel = 0; },
  clear() { this.down = {}; this.mouse = [false, false, false]; this.endFrame(); },
};
const actionsFor = code => Object.keys(settings.binds).filter(a => settings.binds[a].includes(code));

export function initInput(canvas, on) {
  addEventListener('keydown', e => {
    if (input.capture) { e.preventDefault(); const c = input.capture; input.capture = null; c(e.code); return; }
    const acts = actionsFor(e.code);
    if (input.active()) {
      if (acts.length || ['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Slash', 'Quote'].includes(e.code)) e.preventDefault();
      if (!e.repeat) for (const a of acts) { input.down[a] = true; input.pressed[a] = true; }
    }
    if (!e.repeat) on.key?.(e.code, acts, e);
  });
  addEventListener('keyup', e => { for (const a of actionsFor(e.code)) input.down[a] = false; if (input.active()) e.preventDefault(); });
  addEventListener('blur', () => { input.clear(); on.blur?.(); });
  const usable = () => input.locked || input.fallback;
  addEventListener('mousemove', e => {
    if (!usable()) return;
    // Some browsers report one huge jump just after the pointer locks.
    if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) { input.dx += e.movementX; input.dy += e.movementY; }
    if (input.fallback) {
      const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1;
      input.edgeX = Math.abs(x) > 0.82 ? Math.sign(x) * (Math.abs(x) - 0.82) / 0.18 : 0;
      input.edgeY = Math.abs(y) > 0.86 ? Math.sign(y) * (Math.abs(y) - 0.86) / 0.14 : 0;
    }
  });
  addEventListener('mousedown', e => { if (!input.active() || !usable()) return; input.mouse[e.button] = true; input.mousePressed[e.button] = true; });
  addEventListener('mouseup', e => { input.mouse[e.button] = false; });
  addEventListener('contextmenu', e => { if (input.active() || e.target === canvas) e.preventDefault(); });
  addEventListener('wheel', e => { if (input.active()) { e.preventDefault(); input.wheel += Math.sign(e.deltaY); } }, { passive: false });
  document.addEventListener('pointerlockchange', () => {
    const was = input.locked;
    input.locked = document.pointerLockElement === canvas;
    if (input.locked) input.fallback = false;
    if (was && !input.locked) { input.clear(); on.unlock?.(); }
  });
  document.addEventListener('pointerlockerror', () => { input.fallback = true; on.fallback?.(); });
}
export function lockPointer(canvas) {
  if (input.locked) return;
  try {
    const p = canvas.requestPointerLock?.();
    if (p?.catch) p.catch(err => {
      // Chrome refuses for about a second after Esc; anything else means the frame forbids it.
      if (/exited|user/i.test(err?.message || '')) setTimeout(() => { if (input.active() && !input.locked) canvas.requestPointerLock()?.catch?.(() => { input.fallback = true; }); }, 1300);
      else input.fallback = true;
    });
    if (!canvas.requestPointerLock) input.fallback = true;
  } catch { input.fallback = true; }
}
export const unlockPointer = () => { input.fallback = false; if (document.pointerLockElement) document.exitPointerLock(); };
export const keyName = c => ({ ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', Escape: 'Esc', Enter: 'Enter', Tab: 'Tab', Equal: '+', Minus: '−', NumpadAdd: 'Numpad +', NumpadSubtract: 'Numpad −' }[c] || c.replace(/^Key|^Digit/, ''));
export const bindName = a => settings.binds[a].map(keyName).join(' or ');
