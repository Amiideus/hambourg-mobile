import { MOBILE_CONFIG, rectCenter } from '../config.js';

const ACT_LABELS = {
  1: 'ACT I · DOCKWORKER',
  2: 'ACT II · YARD BOSS',
  3: 'ACT III · CONTAINER PORT',
  4: 'ACT IV · PORT MOGUL',
};

/**
 * Throttled safe-area HUD & playtest drawer controller.
 */
export class MobileHUD {
  constructor(sim, camera, sfx, callbacks) {
    this.sim = sim;
    this.camera = camera;
    this.sfx = sfx;
    this.cb = callbacks;
    this.lastUpdate = 0;
    this.lastAlertSig = '';
    this.lastStackSig = '';

    this.elCash = document.getElementById('hud-cash-value');
    this.elStreak = document.getElementById('hud-streak-badge');
    this.elAct = document.getElementById('hud-act-badge');
    this.elFlagship = document.getElementById('hud-flagship');
    this.elFlagTotal = document.getElementById('flagship-total');
    this.elFlagFill = document.getElementById('flagship-fill');
    this.elFlagLetters = {
      S: document.getElementById('flagship-S'),
      F: document.getElementById('flagship-F'),
      T: document.getElementById('flagship-T'),
      Z: document.getElementById('flagship-Z'),
    };
    this.elAlerts = document.getElementById('hud-alerts');
    this.elStackPill = document.getElementById('hud-stack-pill');
    this.elStackPips = document.getElementById('hud-stack-pips');
    this.elStackCount = document.getElementById('hud-stack-count');
    this.btnLaunch = document.getElementById('btn-launch-truck');
    this.elLaunchLabel = document.getElementById('btn-launch-label');
    this.btnDrop = document.getElementById('btn-drop-stack');
    this.btnOverview = document.getElementById('btn-overview');
    this.btnSound = document.getElementById('btn-sound');
    this.iconSoundOn = document.getElementById('icon-sound-on');
    this.iconSoundOff = document.getElementById('icon-sound-off');
    this.btnMenu = document.getElementById('btn-menu');
    this.sheetMenu = document.getElementById('sheet-menu');
    this.sheetBackdrop = document.getElementById('sheet-backdrop');
    this.btnCloseMenu = document.getElementById('btn-close-menu');
    this.modalBankrupt = document.getElementById('modal-bankrupt');
    this.btnBailout = document.getElementById('btn-bailout');
    this.btnRestartBankrupt = document.getElementById('btn-restart-bankrupt');
    this.modalVictory = document.getElementById('modal-victory');
    this.elVictoryStats = document.getElementById('victory-stats');
    this.btnCopyScore = document.getElementById('btn-copy-score');
    this.btnContinueEndless = document.getElementById('btn-continue-endless');
    this.btnVictoryRestart = document.getElementById('btn-victory-restart');
    this.elTelemetry = document.getElementById('hud-telemetry');
    this.speedButtons = Array.from(document.querySelectorAll('.btn-speed'));
    this.lastVictoryRendered = false;

    this.bind();
    this.syncSoundIcon();
  }

  formatTime(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, '0')}`;
  }

  bind() {
    this.btnOverview.addEventListener('click', () => {
      this.sfx.unlock();
      const on = this.camera.toggleOverview();
      this.btnOverview.classList.toggle('active', on);
      this.btnOverview.setAttribute('aria-pressed', String(on));
    });

    this.btnSound.addEventListener('click', () => {
      this.sfx.toggleMute();
      this.syncSoundIcon();
    });

    this.btnMenu.addEventListener('click', () => {
      this.sfx.unlock();
      this.toggleMenu(true);
    });

    this.btnCloseMenu.addEventListener('click', () => this.toggleMenu(false));
    this.sheetBackdrop.addEventListener('click', () => this.toggleMenu(false));

    this.btnLaunch.addEventListener('click', () => {
      this.sfx.unlock();
      this.cb.onLaunchTruck();
    });

    this.btnDrop.addEventListener('click', () => {
      this.sfx.unlock();
      this.cb.onDropStack();
    });

    this.btnBailout.addEventListener('click', () => {
      this.sfx.unlock();
      if (this.sim.useEmergencyBailout()) {
        this.modalBankrupt.classList.add('hidden');
      }
    });

    this.btnRestartBankrupt.addEventListener('click', () => {
      this.sfx.unlock();
      this.cb.onReset();
      this.modalBankrupt.classList.add('hidden');
    });

    this.btnCopyScore.addEventListener('click', () => {
      const fs = this.sim.flagship;
      const steps = MOBILE_CONFIG.ENDGAME.STREAK_STEPS;
      const peakMult = steps[Math.min(this.sim.peakStreak, steps.length - 1)];
      const text = `🚢 Cleared Hambourg Mobile (SS HAMBURG 100 TEU) in ${this.formatTime(fs.completedAtTime || this.sim.time)} · Peak Streak ×${peakMult.toFixed(1)} · ${Math.round(fs.peakTeuPerMin)} TEU/m! Play: https://amiideus.github.io/hambourg-mobile/`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      this.btnCopyScore.textContent = 'Copied!';
      setTimeout(() => { this.btnCopyScore.textContent = 'Copy Share Score'; }, 1800);
    });

    this.btnContinueEndless.addEventListener('click', () => {
      this.sim.flagship.dismissed = true;
      this.modalVictory.classList.add('hidden');
    });

    this.btnVictoryRestart.addEventListener('click', () => {
      this.modalVictory.classList.add('hidden');
      this.lastVictoryRendered = false;
      this.cb.onReset();
    });

    this.speedButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const speed = Number(btn.dataset.speed) || 1;
        this.cb.onSetSpeed(speed);
        this.speedButtons.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    document.getElementById('btn-preset-mid').addEventListener('click', () => {
      this.lastVictoryRendered = false;
      this.cb.onLoadPreset('MID');
      this.toggleMenu(false);
    });
    document.getElementById('btn-preset-mega').addEventListener('click', () => {
      this.lastVictoryRendered = false;
      this.cb.onLoadPreset('MEGA');
      this.toggleMenu(false);
    });
    document.getElementById('btn-dev-cash1k').addEventListener('click', () => {
      this.sim.recordCashGain(1000);
      this.forceRefresh();
    });
    document.getElementById('btn-dev-cash10k').addEventListener('click', () => {
      this.sim.recordCashGain(10000);
      this.forceRefresh();
    });
    document.getElementById('btn-dev-giant').addEventListener('click', () => {
      this.sim.spawnGiantShipNow();
      this.camera.focusOn(386, 170, 2.2);
      this.toggleMenu(false);
    });
    document.getElementById('btn-new-game').addEventListener('click', () => {
      this.lastVictoryRendered = false;
      this.cb.onReset();
      this.toggleMenu(false);
    });
  }

  toggleMenu(forceState) {
    const show = typeof forceState === 'boolean' ? forceState : this.sheetMenu.classList.contains('hidden');
    this.sheetMenu.classList.toggle('hidden', !show);
  }

  syncSoundIcon() {
    const muted = this.sfx.muted;
    this.iconSoundOn.classList.toggle('hidden', muted);
    this.iconSoundOff.classList.toggle('hidden', !muted);
    this.btnSound.setAttribute('aria-pressed', String(!muted));
  }

  forceRefresh() {
    this.lastUpdate = 0;
  }

  collectAlerts() {
    const alerts = [];
    // Active Overclock Turbo timer
    if (this.sim.overclockTimer > 0) {
      const oc = MOBILE_CONFIG.ENDGAME.OVERCLOCK_PAD;
      alerts.push({ id: 'turbo', cls: 'alert-turbo', text: `⚡ 2× TURBO ${Math.ceil(this.sim.overclockTimer)}s`, x: oc.x + oc.w * 0.5, y: oc.y + oc.h * 0.5 });
    }
    // Golden Express Train countdown
    if (this.sim.world.railUnlocked && this.sim.world.railTrain && this.sim.world.railTrain.isGoldenExpress) {
      const rp = MOBILE_CONFIG.RAIL_TERMINAL.loadingPad;
      alerts.push({ id: 'express', cls: 'alert-express', text: `⚡ EXPRESS ${Math.ceil(this.sim.world.railTrain.expressTimer)}s · 2.5×`, x: rp.x + rp.w * 0.5, y: rp.y + rp.h * 0.5 });
    }
    // Demurrage ships
    for (let i = 0; i < this.sim.world.berths.length; i += 1) {
      const b = this.sim.world.berths[i];
      if (b.ship && b.ship.inDemurrage) {
        const sp = MOBILE_CONFIG.BERTHS[i].shipPos;
        alerts.push({ id: `dem_${i}`, cls: 'alert-demurrage', text: `⚠ ${b.ship.name} -$${b.ship.demurragePerSec}/s`, x: sp.x, y: sp.y + 80 });
      }
    }
    // Color-Skewed Surge Giant Ships
    for (let i = 0; i < this.sim.world.berths.length; i += 1) {
      const b = this.sim.world.berths[i];
      if (b.ship && b.ship.skewLetter) {
        const sp = MOBILE_CONFIG.BERTHS[i].shipPos;
        alerts.push({ id: `surge_${i}`, cls: 'alert-surge', text: `🌊 ${b.ship.skewLetter} SURGE · P${i + 1}`, x: sp.x, y: sp.y + 70 });
      }
    }
    // Active Warehouse Priority Switch
    if (this.sim.world.priorityLetter) {
      const sw = MOBILE_CONFIG.WAREHOUSE.prioritySwitches[this.sim.world.priorityLetter];
      if (sw) {
        alerts.push({ id: 'prio', cls: 'alert-prio', text: `★ PRIO ${this.sim.world.priorityLetter}`, x: sw.x + sw.w * 0.5, y: sw.y + sw.h * 0.5 });
      }
    }
    // Urgent VIP crates < 25s
    for (let i = 0; i < this.sim.world.berths.length; i += 1) {
      const b = this.sim.world.berths[i];
      const vip = b.staging.find((c) => c.vip && c.vipTimer < 25);
      if (vip) {
        const c = rectCenter(MOBILE_CONFIG.BERTHS[i].stagingPad);
        alerts.push({ id: `vip_${i}`, cls: 'alert-vip', text: `⏱ VIP ${vip.letter} ${Math.ceil(vip.vipTimer)}s`, x: c.x, y: c.y });
      }
    }
    // Heavy road congestion
    const congSeg = this.sim.roadNetwork.segments.find((s) => s.paved && s.congestionRatio >= MOBILE_CONFIG.CONGESTION.redRatio);
    if (congSeg) {
      const c = rectCenter(congSeg);
      alerts.push({ id: `cong_${congSeg.id}`, cls: 'alert-congestion', text: 'Traffic Jam', x: c.x, y: c.y });
    }
    return alerts.slice(0, 3);
  }

  update(nowMs, fps, meanTickMs) {
    if (nowMs - this.lastUpdate < 110) return;
    this.lastUpdate = nowMs;

    const cashInt = Math.round(this.sim.cash);
    this.elCash.textContent = cashInt < 0 ? `-$${Math.abs(cashInt)}` : `$${cashInt.toLocaleString('en-US')}`;
    this.elCash.classList.toggle('negative', cashInt < 0);
    this.elAct.textContent = ACT_LABELS[this.sim.act] || ACT_LABELS[1];

    // Port Streak multiplier badge
    const showStreak = this.sim.streak > 0;
    this.elStreak.classList.toggle('hidden', !showStreak);
    if (showStreak) {
      this.elStreak.textContent = `×${this.sim.streakMultiplier.toFixed(1)}`;
    }

    // Slim SS HAMBURG flagship bar (Act IV)
    const fs = this.sim.flagship;
    const showFlag = fs.active && !fs.dismissed;
    this.elFlagship.classList.toggle('hidden', !showFlag);
    this.elAlerts.classList.toggle('with-flagship', showFlag);
    if (showFlag) {
      this.elFlagTotal.textContent = `${fs.totalDelivered}/${fs.totalTarget} TEU`;
      this.elFlagFill.style.width = `${Math.min(100, (fs.totalDelivered / fs.totalTarget) * 100)}%`;
      for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
        const L = MOBILE_CONFIG.CARGO_KEYS[i];
        this.elFlagLetters[L].textContent = `${L} ${fs.delivered[L]}/${fs.targetPerLetter}`;
      }
    }

    // Overview button sync
    this.btnOverview.classList.toggle('active', this.camera.overviewMode);
    this.btnOverview.setAttribute('aria-pressed', String(this.camera.overviewMode));

    // Contextual Early Launch Truck / Train button
    const launchTarget = this.sim.getNearestLaunchableBay();
    this.btnLaunch.classList.toggle('hidden', !launchTarget);
    if (launchTarget) {
      if (launchTarget.filled > 0) {
        this.elLaunchLabel.textContent = `Launch ${launchTarget.label} (+$${launchTarget.earlyBonus})`;
      } else {
        this.elLaunchLabel.textContent = `Cycle ${launchTarget.label} ($0)`;
      }
    }

    // Foreman carried stack + Drop Stack contextual thumb pill
    const f = this.sim.foreman;
    const hasCargo = f.stack.length > 0;
    this.elStackPill.classList.toggle('hidden', !hasCargo);
    this.btnDrop.classList.toggle('hidden', !hasCargo);
    if (hasCargo) {
      const kind = f.getActiveStackKind();
      const cap = f.getMaxCapForKind(kind);
      const sig = `${kind}:${cap}:${f.stack.map((c) => `${c.letter}${c.vip ? '!' : ''}`).join(',')}`;
      if (sig !== this.lastStackSig) {
        this.lastStackSig = sig;
        this.elStackPips.innerHTML = '';
        for (let i = Math.max(0, f.stack.length - 6); i < f.stack.length; i += 1) {
          const item = f.stack[i];
          const ct = MOBILE_CONFIG.CARGO_TYPES[item.letter];
          const span = document.createElement('span');
          span.className = `stack-pip${item.vip ? ' pip-vip' : ''}`;
          span.style.backgroundColor = ct.bg;
          span.style.color = ct.fg;
          span.textContent = item.letter;
          this.elStackPips.appendChild(span);
        }
        this.elStackCount.textContent = `${f.stack.length}/${cap}`;
      }
    } else {
      this.lastStackSig = '';
    }

    // Dynamic clickable alert chips
    const alerts = this.collectAlerts();
    const alertSig = alerts.map((a) => `${a.id}:${a.text}`).join('|');
    if (alertSig !== this.lastAlertSig) {
      this.lastAlertSig = alertSig;
      this.elAlerts.innerHTML = '';
      for (let i = 0; i < alerts.length; i += 1) {
        const a = alerts[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `alert-chip ${a.cls}`;
        btn.textContent = a.text;
        btn.addEventListener('click', () => {
          this.sfx.unlock();
          this.camera.focusOn(a.x, a.y, 2.5);
        });
        this.elAlerts.appendChild(btn);
      }
    }

    // Bankruptcy modal
    this.modalBankrupt.classList.toggle('hidden', !this.sim.bankrupt);
    if (this.sim.bankrupt) {
      this.btnBailout.classList.toggle('hidden', this.sim.bailoutUsed);
    }

    // SS HAMBURG Victory Run Card
    const showVictory = fs.completed && !fs.dismissed;
    this.modalVictory.classList.toggle('hidden', !showVictory);
    if (showVictory && !this.lastVictoryRendered) {
      this.lastVictoryRendered = true;
      const steps = MOBILE_CONFIG.ENDGAME.STREAK_STEPS;
      const peakMult = steps[Math.min(this.sim.peakStreak, steps.length - 1)];
      this.elVictoryStats.innerHTML = [
        ['Clear Time', this.formatTime(fs.completedAtTime || this.sim.time)],
        ['Peak Streak', `×${peakMult.toFixed(1)}`],
        ['Peak TEU/m', `${Math.round(fs.peakTeuPerMin)}`],
        ['Ships / Trains', `${this.sim.world.stats.shipsServed} / ${this.sim.world.stats.trainsDispatched}`],
      ].map(([label, val]) => `<div class="v-stat"><div class="v-stat-label">${label}</div><div class="v-stat-val">${val}</div></div>`).join('');
    }

    // Telemetry line inside menu
    const congPct = Math.round(this.sim.metrics.avgCongestion * 100);
    this.elTelemetry.textContent = `${Math.round(fps)} FPS · ${meanTickMs.toFixed(2)} ms/tick · ${this.sim.fleet.units.length} Units · Cong ${congPct}%`;
  }
}
