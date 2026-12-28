import { MOBILE_CONFIG } from './config.js';
import { MobileSimulation } from './sim/MobileSimulation.js';
import { MobileCamera } from './render/MobileCamera.js';
import { MobileRenderer } from './render/MobileRenderer.js';
import { SoundFX } from './ui/SoundFX.js';
import { TouchControls } from './ui/TouchControls.js';
import { MobileHUD } from './ui/MobileHUD.js';

const SAVE_KEY = 'hambourg_mobile_save_v2';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const sim = new MobileSimulation(1337);
const camera = new MobileCamera();
const renderer = new MobileRenderer();
const sfx = new SoundFX();

let speedMultiplier = 1;
let accum = 0;
let lastFrameMs = performance.now();
let autosaveTimer = 0;
let fpsSmoothed = 60;
let tickMsSmoothed = 0;

// Restore saved port if present (v2/v3 compact world with automatic migration)
let restoredSave = false;
try {
  const raw = window.localStorage.getItem(SAVE_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.version === 2 || parsed.version === 3)) {
      sim.loadFromJSON(parsed);
      restoredSave = true;
    }
  }
} catch {
  // Ignore invalid local saves
}

function saveGame() {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(sim.toJSON()));
  } catch {
    // Ignore storage quota/privacy errors
  }
}

function resizeCanvas() {
  const r = canvas.getBoundingClientRect();
  const cssW = Math.max(1, r.width);
  const cssH = Math.max(1, r.height);
  const dpr = Math.min(Math.max(1, window.devicePixelRatio || 1), 2);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  camera.resize(cssW, cssH, dpr);
}

function clearRendererFX() {
  renderer.arcs.length = 0;
  renderer.popups.length = 0;
  renderer.shockwaves.length = 0;
  renderer.beltParcels.length = 0;
  renderer.sparks.length = 0;
  renderer.dust.length = 0;
  renderer.baySlideY = [0, 0, 0, 0];
  renderer.berthShipId = [null, null, null];
  renderer.berthShipOffsetX = [0, 0, 0];
}

const hud = new MobileHUD(sim, camera, sfx, {
  onLaunchTruck: () => {
    sim.launchNearestBayEarly();
    hud.forceRefresh();
  },
  onDropStack: () => {
    sim.dropForemanStack();
    hud.forceRefresh();
  },
  onSetSpeed: (s) => {
    speedMultiplier = Math.max(1, Math.min(5, s));
    if (speedMultiplier > 1) sim.markDevTainted();
  },
  onSave: () => saveGame(),
  onCharterNext: () => {
    const chartered = sim.charterNextPort();
    if (!chartered) return;
    clearRendererFX();
    camera.setOverview(false);
    camera.snapTo(sim.foreman.x, sim.foreman.y);
    hud.snapCash();
    saveGame();
    hud.forceRefresh();
  },
  onLoadPreset: (name) => {
    if (name === 'MID') sim.loadMobileMidGame();
    else if (name === 'MEGA') sim.loadMobileMegaPort();
    sim.drainEvents();
    clearRendererFX();
    camera.setOverview(name === 'MEGA');
    camera.snapTo(sim.foreman.x, sim.foreman.y);
    hud.snapCash();
    saveGame();
    hud.forceRefresh();
  },
  onReset: () => {
    sim.reset(1337);
    sim.drainEvents();
    clearRendererFX();
    camera.setOverview(false);
    camera.snapTo(sim.foreman.x, sim.foreman.y);
    hud.snapCash();
    try {
      window.localStorage.removeItem(SAVE_KEY);
    } catch {
      // Ignore storage errors
    }
    hud.forceRefresh();
  },
});

if (restoredSave && sim.time > 5) {
  hud.showToast(
    `⚓ WELCOME BACK · ${sim.getPortCharter().city.toUpperCase()}`,
    `Act ${sim.act} · $${Math.round(sim.cash).toLocaleString('en-US')}`,
    'teal',
    3000
  );
}

const controls = new TouchControls(canvas, camera, {
  onInteract: () => sfx.unlock(),
  onLaunchTruck: () => {
    if (hud.isSimulationPaused()) return;
    sim.launchNearestBayEarly();
    hud.forceRefresh();
  },
  onDropStack: () => {
    if (hud.isSimulationPaused()) return;
    sim.dropForemanStack();
    hud.forceRefresh();
  },
  onToggleMenu: () => hud.toggleMenu(),
});

resizeCanvas();
camera.snapTo(sim.foreman.x, sim.foreman.y);
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveGame();
});
window.addEventListener('pagehide', saveGame);

// QA & debug inspection hook
window.__HAMBOURG_MOBILE__ = {
  sim,
  camera,
  hud,
  save: saveGame,
  reset: () => {
    sim.reset(1337);
    clearRendererFX();
    camera.setOverview(false);
    camera.snapTo(sim.foreman.x, sim.foreman.y);
    hud.snapCash();
    hud.forceRefresh();
  },
};

function frame(nowMs) {
  const rawDt = Math.min(0.08, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
  lastFrameMs = nowMs;
  const instFps = 1 / rawDt;
  fpsSmoothed += (instFps - fpsSmoothed) * 0.08;

  const paused = hud.isSimulationPaused();
  const input = controls.getInputVector();
  sim.foreman.setInput(paused ? 0 : input.x, paused ? 0 : input.y);

  const fixedDt = MOBILE_CONFIG.FIXED_DT;
  if (paused) {
    accum = 0;
  } else {
    accum = Math.min(accum + rawDt * speedMultiplier, fixedDt * 8);

    const t0 = performance.now();
    let steps = 0;
    try {
      while (accum >= fixedDt && steps < 8) {
        sim.step(fixedDt);
        accum -= fixedDt;
        steps += 1;
      }
    } catch (err) {
      console.error('[Hambourg Mobile] sim step error:', err);
    }
    if (steps > 0) {
      const stepMs = (performance.now() - t0) / steps;
      tickMsSmoothed += (stepMs - tickMsSmoothed) * 0.15;
    }

    const events = sim.drainEvents();
    if (events.length > 0) {
      renderer.ingestEvents(events, sim, camera);
      hud.ingestEvents(events);
      sfx.playEvents(events);
    }

    autosaveTimer += rawDt;
    if (autosaveTimer >= 12.0) {
      autosaveTimer = 0;
      saveGame();
    }
  }

  try {
    camera.update(rawDt, sim, !paused && input.active);
    renderer.render(ctx, sim, camera, paused ? null : controls.joystick, rawDt);
    hud.update(nowMs, fpsSmoothed, tickMsSmoothed);
  } catch (err) {
    console.error('[Hambourg Mobile] render error:', err);
  }

  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
