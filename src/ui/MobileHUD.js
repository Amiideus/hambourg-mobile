import { MOBILE_CONFIG, rectCenter } from '../config.js';

const RECORDS_KEY = 'hambourg_mobile_records_v1';
const DEV_SESSION_KEY = 'hambourg_mobile_dev';

const ACT_LABELS = {
  1: 'ACT I · DOCKWORKER',
  2: 'ACT II · YARD BOSS',
  3: 'ACT III · CONTAINER PORT',
  4: 'ACT IV · PORT MOGUL',
};

const ACT_TOASTS = {
  2: { title: 'ACT II · YARD BOSS', sub: '4-Bin Sorting Warehouse active — hire Forklifts & pave lanes!', tone: 'teal' },
  3: { title: 'ACT III · CONTAINER PORT', sub: '1 TEU = 6 crates! Unlock Freight Rail & Overclock Turbo.', tone: 'gold' },
  4: { title: 'ACT IV · PORT MOGUL', sub: 'Giant Ships & Freight Rail unlocked — fill the Flagship!', tone: 'gold' },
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
    this.lastAlertIdsSig = '';
    this.alertButtons = new Map();
    this.lastStackSig = '';
    this.lastMenuStatsSig = '';
    this.toastTimer = null;
    this.lastIsNewRecord = false;
    this.displayedCash = sim.cash;
    this.records = this.loadRecords();
    this.manualPaused = false;
    this.versionTapCount = 0;
    this.versionTapTimer = null;
    this.devUnlocked = this.detectInitialDevMode();

    this.elCash = document.getElementById('hud-cash-value');
    this.elStreak = document.getElementById('hud-streak-badge');
    this.elAct = document.getElementById('hud-act-badge');
    this.elFlagship = document.getElementById('hud-flagship');
    this.elFlagTitle = document.getElementById('flagship-title');
    this.elFlagTotal = document.getElementById('flagship-total');
    this.elFlagFill = document.getElementById('flagship-fill');
    this.elFlagLetters = {
      S: document.getElementById('flagship-S'),
      F: document.getElementById('flagship-F'),
      T: document.getElementById('flagship-T'),
      Z: document.getElementById('flagship-Z'),
    };
    this.elAlerts = document.getElementById('hud-alerts');
    this.elToast = document.getElementById('hud-toast');
    this.elToastTitle = document.getElementById('toast-title');
    this.elToastSub = document.getElementById('toast-sub');
    this.elContract = document.getElementById('hud-contract');
    this.elContractTitle = document.getElementById('contract-title');
    this.elContractProg = document.getElementById('contract-prog');
    this.elContractFill = document.getElementById('contract-fill');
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
    this.elVersionTag = document.getElementById('menu-version-tag');
    this.btnPauseToggle = document.getElementById('btn-pause-toggle');
    this.elDevPanel = document.getElementById('dev-panel-wrap');
    this.modalBankrupt = document.getElementById('modal-bankrupt');
    this.btnBailout = document.getElementById('btn-bailout');
    this.btnRestartBankrupt = document.getElementById('btn-restart-bankrupt');
    this.modalVictory = document.getElementById('modal-victory');
    this.elVictoryTitle = document.getElementById('victory-title');
    this.elVictoryRecord = document.getElementById('victory-record');
    this.elVictorySub = document.getElementById('victory-sub');
    this.elVictoryStats = document.getElementById('victory-stats');
    this.elVictoryBlueprints = document.getElementById('victory-blueprints');
    this.btnCharterNext = document.getElementById('btn-charter-next');
    this.btnCopyScore = document.getElementById('btn-copy-score');
    this.btnContinueEndless = document.getElementById('btn-continue-endless');
    this.btnVictoryRestart = document.getElementById('btn-victory-restart');
    this.elSheetBpGroup = document.getElementById('sheet-blueprints-group');
    this.elSheetBlueprints = document.getElementById('sheet-blueprints');
    this.elRunStats = document.getElementById('sheet-run-stats');
    this.elCareer = document.getElementById('sheet-career');
    this.elTelemetry = document.getElementById('hud-telemetry');
    this.speedButtons = Array.from(document.querySelectorAll('.btn-speed'));
    this.lastVictoryRendered = false;
    this.lastBpSig = '';

    this.syncDevPanel();
    this.syncPauseButton();
    this.bind();
    this.syncSoundIcon();
  }

  detectInitialDevMode() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('dev') === '1') {
        window.sessionStorage.setItem(DEV_SESSION_KEY, '1');
        return true;
      }
      return window.sessionStorage.getItem(DEV_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  }

  syncDevPanel() {
    if (this.elDevPanel) {
      this.elDevPanel.classList.toggle('hidden', !this.devUnlocked);
    }
  }

  syncPauseButton() {
    if (this.btnPauseToggle) {
      this.btnPauseToggle.textContent = this.manualPaused ? '▶ Resume Simulation' : '⏸ Pause Simulation';
      this.btnPauseToggle.classList.toggle('active', this.manualPaused);
    }
  }

  isSimulationPaused() {
    return this.manualPaused
      || (this.sheetMenu && !this.sheetMenu.classList.contains('hidden'))
      || (this.modalVictory && !this.modalVictory.classList.contains('hidden'))
      || (this.modalBankrupt && !this.modalBankrupt.classList.contains('hidden'));
  }

  snapCash() {
    this.displayedCash = this.sim.cash;
  }

  loadRecords() {
    try {
      const raw = window.localStorage.getItem(RECORDS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          return {
            bestClearSec: Number.isFinite(p.bestClearSec) ? p.bestClearSec : null,
            highestPort: Number.isFinite(p.highestPort) ? p.highestPort : 1,
            bestStreakMult: Number.isFinite(p.bestStreakMult) ? p.bestStreakMult : 1.0,
            bestTeuPerMin: Number.isFinite(p.bestTeuPerMin) ? p.bestTeuPerMin : 0,
            flagshipsCleared: Number.isFinite(p.flagshipsCleared) ? p.flagshipsCleared : 0,
          };
        }
      }
    } catch {
      // Ignore storage errors
    }
    return { bestClearSec: null, highestPort: 1, bestStreakMult: 1.0, bestTeuPerMin: 0, flagshipsCleared: 0 };
  }

  saveRecords() {
    try {
      window.localStorage.setItem(RECORDS_KEY, JSON.stringify(this.records));
    } catch {
      // Ignore storage errors
    }
  }

  recordFlagshipClear(sim) {
    const r = this.records;
    const clearSec = Math.max(1, Math.round(sim.flagship.completedAtTime || sim.time));
    const steps = MOBILE_CONFIG.ENDGAME.STREAK_STEPS;
    const peakMult = steps[Math.min(sim.peakStreak, steps.length - 1)];
    const peakTeu = Math.round(sim.flagship.peakTeuPerMin || 0);
    let isBest = false;
    if (r.bestClearSec === null || clearSec < r.bestClearSec) {
      r.bestClearSec = clearSec;
      isBest = true;
    }
    if (sim.portIndex > r.highestPort) {
      r.highestPort = sim.portIndex;
      isBest = true;
    }
    if (peakMult > r.bestStreakMult) r.bestStreakMult = peakMult;
    if (peakTeu > r.bestTeuPerMin) r.bestTeuPerMin = peakTeu;
    r.flagshipsCleared += 1;
    this.saveRecords();
    return isBest;
  }

  showToast(title, sub = '', tone = 'gold', durationMs = 3400) {
    if (!this.elToast) return;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.elToastTitle.textContent = title;
    this.elToastSub.textContent = sub;
    const withFlag = this.elFlagship && !this.elFlagship.classList.contains('hidden');
    this.elToast.className = `hud-toast toast-${tone}${withFlag ? ' with-flagship' : ''}`;
    this.toastTimer = setTimeout(() => {
      if (this.elToast) this.elToast.classList.add('hidden');
      this.toastTimer = null;
    }, durationMs);
  }

  ingestEvents(events) {
    if (!Array.isArray(events) || events.length === 0) return;
    for (let i = 0; i < events.length; i += 1) {
      const e = events[i];
      if (e.type === 'act_up') {
        const meta = ACT_TOASTS[e.act];
        if (meta) this.showToast(meta.title, meta.sub, meta.tone, 3800);
      } else if (e.type === 'contract_complete') {
        this.showToast('📋 CONTRACT COMPLETE!', `${e.title} · +$${e.reward}`, 'teal', 3000);
      } else if (e.type === 'express_train_arrived') {
        this.showToast('⚡ GOLDEN EXPRESS!', '45s countdown · 2.5× Rail payouts', 'gold', 3400);
      } else if (e.type === 'ship_docked' && e.skewLetter) {
        this.showToast(`🌊 ${e.skewLetter}-SURGE GIANT SHIP`, `Step on ★ ${e.skewLetter} Switch west of Warehouse!`, 'surge', 3600);
      } else if (e.type === 'streak_up' && (e.mult === 2.0 || e.mult === 3.0)) {
        this.showToast(`🔥 PORT STREAK ×${e.mult.toFixed(1)}!`, 'On-time departures multiply all cash!', 'teal', 3000);
      } else if (e.type === 'port_chartered') {
        const mod = this.sim.getPortCharter(e.portIndex).modLabel || '';
        this.showToast(`⚓ PORT ${e.portIndex}: ${e.city.toUpperCase()}`, `${e.flagship} · ${mod}`, 'gold', 4000);
      } else if (e.type === 'flagship_arrived') {
        this.showToast(`⚓ ${e.name || 'MV HAMBURG'} DOCKED!`, '150s High Tide for ★ S-Rank · Drop TEUs NE for ×2!', 'gold', 4200);
      } else if (e.type === 'flagship_complete') {
        this.lastIsNewRecord = this.sim.devTainted ? false : this.recordFlagshipClear(this.sim);
        this.lastVictoryRendered = false;
      }
    }
  }

  formatTime(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, '0')}`;
  }

  bind() {
    if (this.elVersionTag) {
      this.elVersionTag.addEventListener('click', () => {
        this.sfx.unlock();
        if (this.versionTapTimer) clearTimeout(this.versionTapTimer);
        this.versionTapCount += 1;
        if (this.versionTapCount >= 5) {
          this.versionTapCount = 0;
          this.devUnlocked = !this.devUnlocked;
          try {
            window.sessionStorage.setItem(DEV_SESSION_KEY, this.devUnlocked ? '1' : '0');
          } catch {
            // Ignore storage errors
          }
          this.syncDevPanel();
          this.showToast(
            this.devUnlocked ? '🛠 DEV MODE UNLOCKED' : 'DEV MODE HIDDEN',
            this.devUnlocked ? 'Playtest actions visible in menu' : 'Standard player menu restored',
            this.devUnlocked ? 'gold' : 'teal',
            2600
          );
          return;
        }
        this.versionTapTimer = setTimeout(() => {
          this.versionTapCount = 0;
          this.versionTapTimer = null;
        }, 2500);
      });
    }

    if (this.btnPauseToggle) {
      this.btnPauseToggle.addEventListener('click', () => {
        this.sfx.unlock();
        this.manualPaused = !this.manualPaused;
        this.syncPauseButton();
      });
    }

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

    this.btnCharterNext.addEventListener('click', () => {
      this.sfx.unlock();
      this.modalVictory.classList.add('hidden');
      this.lastVictoryRendered = false;
      this.lastBpSig = '';
      if (this.cb.onCharterNext) this.cb.onCharterNext();
    });

    this.btnCopyScore.addEventListener('click', () => {
      const fs = this.sim.flagship;
      const charter = this.sim.getPortCharter();
      const steps = MOBILE_CONFIG.ENDGAME.STREAK_STEPS;
      const peakMult = steps[Math.min(this.sim.peakStreak, steps.length - 1)];
      const text = `🚢 Cleared ${charter.flagship} (${charter.city} · Port ${this.sim.portIndex}) in ${this.formatTime(fs.completedAtTime || this.sim.time)} · Peak Streak ×${peakMult.toFixed(1)} · ${Math.round(fs.peakTeuPerMin)} TEU/m! Play: https://amiideus.github.io/hambourg-mobile/`;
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
      this.lastBpSig = '';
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
      this.lastBpSig = '';
      this.cb.onLoadPreset('MID');
      this.toggleMenu(false);
    });
    document.getElementById('btn-preset-mega').addEventListener('click', () => {
      this.lastVictoryRendered = false;
      this.lastBpSig = '';
      this.cb.onLoadPreset('MEGA');
      this.toggleMenu(false);
    });
    document.getElementById('btn-dev-cash1k').addEventListener('click', () => {
      this.sim.markDevTainted();
      this.sim.recordCashGain(1000);
      this.forceRefresh();
    });
    document.getElementById('btn-dev-cash10k').addEventListener('click', () => {
      this.sim.markDevTainted();
      this.sim.recordCashGain(10000);
      this.forceRefresh();
    });
    document.getElementById('btn-dev-giant').addEventListener('click', () => {
      this.sim.markDevTainted();
      this.sim.spawnGiantShipNow();
      this.camera.focusOn(386, 170, 2.2);
      this.toggleMenu(false);
    });
    document.getElementById('btn-dev-flagship').addEventListener('click', () => {
      this.sfx.unlock();
      this.sim.markDevTainted();
      this.sim.completeFlagshipNow();
      this.lastVictoryRendered = false;
      this.lastBpSig = '';
      this.toggleMenu(false);
      this.forceRefresh();
    });
    document.getElementById('btn-new-game').addEventListener('click', () => {
      this.lastVictoryRendered = false;
      this.lastBpSig = '';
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
    // Stalled vehicles (top priority rescue callout)
    for (let i = 0; i < this.sim.fleet.units.length; i += 1) {
      const u = this.sim.fleet.units[i];
      if (u.stalled) {
        alerts.push({ id: `stall_${u.id}`, cls: 'alert-stall', text: '🔧 STALL · RESCUE', x: u.x, y: u.y });
      }
    }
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
    // Smart next affordable upgrade shortcut (lowest priority)
    const recPad = this.sim.getRecommendedAffordablePad();
    if (recPad) {
      const rem = Math.max(0, Math.ceil(this.sim.world.getCurrentPadCost(recPad) - recPad.paid));
      alerts.push({
        id: `build_${recPad.id}`,
        cls: 'alert-build',
        text: `⬆ ${recPad.label} ($${rem})`,
        x: recPad.x + recPad.w * 0.5,
        y: recPad.y + recPad.h * 0.5,
      });
    }
    return alerts.slice(0, 2);
  }

  renderBlueprintPanel(container) {
    if (!container) return;
    const bp = this.sim.blueprints;
    const maxLv = MOBILE_CONFIG.ENDGAME.BLUEPRINT_MAX_RANK;
    const perks = [
      { kind: 'speed', name: 'Turbo Boots', stat: '+15% Spd', lv: bp.speedLv },
      { kind: 'pack', name: 'Heavy Rigging', stat: '+2C/+1T', lv: bp.packLv },
      { kind: 'payout', name: 'Port Syndicate', stat: '+20% $/+$120', lv: bp.payoutLv },
    ];
    container.innerHTML = '';
    const hdr = document.createElement('div');
    hdr.className = 'bp-header';
    hdr.innerHTML = `<span>FOREMAN BLUEPRINTS</span><span>${bp.points} BP</span>`;
    container.appendChild(hdr);

    const grid = document.createElement('div');
    grid.className = 'bp-grid';
    for (let i = 0; i < perks.length; i += 1) {
      const p = perks[i];
      const canBuy = bp.points > 0 && p.lv < maxLv;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bp-btn${canBuy ? ' available' : ''}`;
      btn.disabled = !canBuy;
      btn.dataset.bpKind = p.kind;
      btn.innerHTML = `<span class="bp-btn-name">${p.name}</span><span class="bp-btn-stat">${p.stat}</span><span class="bp-btn-lv">Lv ${p.lv}/${maxLv}</span>`;
      btn.addEventListener('click', () => {
        this.sfx.unlock();
        if (this.sim.spendBlueprint(p.kind)) {
          this.lastBpSig = '';
          if (this.cb.onSave) this.cb.onSave();
          this.forceRefresh();
        }
      });
      grid.appendChild(btn);
    }
    container.appendChild(grid);
  }

  update(nowMs, fps, meanTickMs) {
    if (nowMs - this.lastUpdate < 110) return;
    this.lastUpdate = nowMs;

    const charter = this.sim.getPortCharter();
    const diffCash = this.sim.cash - this.displayedCash;
    if (Math.abs(diffCash) < 2) {
      this.displayedCash = this.sim.cash;
    } else {
      this.displayedCash += diffCash * 0.42;
    }
    const cashInt = Math.round(this.displayedCash);
    this.elCash.textContent = cashInt < 0 ? `-$${Math.abs(cashInt)}` : `$${cashInt.toLocaleString('en-US')}`;
    this.elCash.classList.toggle('negative', this.sim.cash < 0);
    const actText = ACT_LABELS[this.sim.act] || ACT_LABELS[1];
    this.elAct.textContent = this.sim.portIndex > 1
      ? `${charter.city.toUpperCase()} · ACT ${['I', 'II', 'III', 'IV'][this.sim.act - 1] || this.sim.act}`
      : actText;

    // Passive Rotating Harbor Contract pill
    const ct = this.sim.contract;
    if (this.elContract) {
      this.elContract.classList.toggle('hidden', !ct);
      if (ct) {
        this.elContractTitle.textContent = `📋 ${ct.title}`;
        this.elContractProg.textContent = `${ct.progress}/${ct.target} · +$${ct.reward}`;
        this.elContractFill.style.width = `${Math.min(100, (ct.progress / Math.max(1, ct.target)) * 100)}%`;
      }
    }

    // Port Streak multiplier badge
    const showStreak = this.sim.streak > 0;
    this.elStreak.classList.toggle('hidden', !showStreak);
    if (showStreak) {
      this.elStreak.textContent = `×${this.sim.streakMultiplier.toFixed(1)}`;
    }

    // Slim Flagship bar (Act IV)
    const fs = this.sim.flagship;
    const showFlag = fs.active && !fs.dismissed;
    this.elFlagship.classList.toggle('hidden', !showFlag);
    this.elAlerts.classList.toggle('with-flagship', showFlag);
    if (this.elContract) {
      this.elContract.classList.toggle('with-flagship', showFlag);
    }
    if (showFlag) {
      this.elFlagTitle.textContent = `★ ${fs.name || charter.flagship}`;
      const tideTag = fs.completed
        ? '✓ CLEARED'
        : fs.inDemurrage
          ? '⚠ TIDE OVER'
          : `⏱ ${this.formatTime(fs.tideTimer)}`;
      this.elFlagTotal.textContent = `${fs.totalDelivered}/${fs.totalTarget} TEU · ${tideTag}`;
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

    // Dynamic clickable alert chips (diff by id, mutate text/target in-place so taps never get swallowed)
    const alerts = this.collectAlerts();
    const alertIdsSig = alerts.map((a) => a.id).join('|');
    if (alertIdsSig !== this.lastAlertIdsSig) {
      this.lastAlertIdsSig = alertIdsSig;
      this.alertButtons.clear();
      this.elAlerts.innerHTML = '';
      for (let i = 0; i < alerts.length; i += 1) {
        const a = alerts[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `alert-chip ${a.cls}`;
        btn.textContent = a.text;
        btn.dataset.fx = String(a.x);
        btn.dataset.fy = String(a.y);
        btn.addEventListener('click', () => {
          this.sfx.unlock();
          const fx = Number(btn.dataset.fx) || 0;
          const fy = Number(btn.dataset.fy) || 0;
          this.camera.focusOn(fx, fy, 2.5);
        });
        this.alertButtons.set(a.id, btn);
        this.elAlerts.appendChild(btn);
      }
    } else {
      for (let i = 0; i < alerts.length; i += 1) {
        const a = alerts[i];
        const btn = this.alertButtons.get(a.id);
        if (!btn) continue;
        if (btn.textContent !== a.text) btn.textContent = a.text;
        const nextCls = `alert-chip ${a.cls}`;
        if (btn.className !== nextCls) btn.className = nextCls;
        btn.dataset.fx = String(a.x);
        btn.dataset.fy = String(a.y);
      }
    }

    // Bankruptcy modal
    this.modalBankrupt.classList.toggle('hidden', !this.sim.bankrupt);
    if (this.sim.bankrupt) {
      this.btnBailout.classList.toggle('hidden', this.sim.bailoutUsed);
    }

    // Blueprints visibility & rendering (Victory + Menu)
    const bp = this.sim.blueprints;
    const showSheetBp = bp.totalEarned > 0 || this.sim.portIndex > 1;
    this.elSheetBpGroup.classList.toggle('hidden', !showSheetBp);
    const bpSig = `${bp.points}:${bp.speedLv}:${bp.packLv}:${bp.payoutLv}:${this.sim.portIndex}`;
    if (bpSig !== this.lastBpSig) {
      this.lastBpSig = bpSig;
      this.renderBlueprintPanel(this.elVictoryBlueprints);
      if (showSheetBp) this.renderBlueprintPanel(this.elSheetBlueprints);
    }

    // Flagship Victory Run Card & Charter Prestige CTA
    const showVictory = fs.completed && !fs.dismissed;
    this.modalVictory.classList.toggle('hidden', !showVictory);
    if (showVictory && !this.lastVictoryRendered) {
      this.lastVictoryRendered = true;
      const nextCharter = this.sim.getPortCharter(this.sim.portIndex + 1);
      this.elVictoryTitle.textContent = `${fs.name || charter.flagship} Dispatched!`;
      if (this.elVictoryRecord) {
        if (this.sim.devTainted) {
          this.elVictoryRecord.textContent = '🛠 PLAYTEST RUN';
          this.elVictoryRecord.className = 'record-badge record-playtest';
        } else if (this.lastIsNewRecord) {
          this.elVictoryRecord.textContent = '🏆 NEW PERSONAL BEST!';
          this.elVictoryRecord.className = 'record-badge';
        } else {
          this.elVictoryRecord.className = 'record-badge hidden';
        }
      }
      const rankStr = fs.sRank ? '★ GOLD MANIFEST (S-RANK · +2 BP)' : '+1 Foreman Blueprint earned';
      const nextMod = nextCharter.modLabel ? ` · Next: ${nextCharter.modLabel}` : '';
      this.elVictorySub.textContent = `${fs.totalTarget} TEU loaded · ${rankStr}${nextMod}`;
      this.btnCharterNext.textContent = `Charter Port ${nextCharter.portIndex}: ${nextCharter.city} →`;
      const steps = MOBILE_CONFIG.ENDGAME.STREAK_STEPS;
      const peakMult = steps[Math.min(this.sim.peakStreak, steps.length - 1)];
      this.elVictoryStats.innerHTML = [
        ['Clear Time', this.formatTime(fs.completedAtTime || this.sim.time)],
        ['Peak Streak', `×${peakMult.toFixed(1)}`],
        ['Peak TEU/m', `${Math.round(fs.peakTeuPerMin)}`],
        ['Rescues / Ships', `${this.sim.world.stats.stallsRescued || 0} / ${this.sim.world.stats.shipsServed}`],
      ].map(([label, val]) => `<div class="v-stat"><div class="v-stat-label">${label}</div><div class="v-stat-val">${val}</div></div>`).join('');
    }

    // Telemetry & live run stats inside menu (skip DOM writes while menu is closed!)
    const menuOpen = this.sheetMenu && !this.sheetMenu.classList.contains('hidden');
    if (menuOpen) {
      const congPct = Math.round(this.sim.metrics.avgCongestion * 100);
      const statsSig = `${this.sim.portIndex}:${this.sim.world.stats.shipsServed}:${this.sim.world.stats.trainsDispatched}:${this.sim.world.stats.stallsRescued || 0}:${this.records.flagshipsCleared}:${this.records.highestPort}`;
      if (this.elRunStats && statsSig !== this.lastMenuStatsSig) {
        this.lastMenuStatsSig = statsSig;
        this.elRunStats.innerHTML = [
          ['Port', `P${this.sim.portIndex} ${charter.city}`],
          ['Ships', `${this.sim.world.stats.shipsServed}`],
          ['Trains', `${this.sim.world.stats.trainsDispatched}`],
          ['Rescues', `${this.sim.world.stats.stallsRescued || 0}`],
        ].map(([k, v]) => `<div class="m-stat"><div class="m-stat-k">${k}</div><div class="m-stat-v">${v}</div></div>`).join('');
        if (this.elCareer) {
          const rec = this.records;
          const showCareer = rec.flagshipsCleared > 0 || rec.highestPort > 1;
          this.elCareer.classList.toggle('hidden', !showCareer);
          if (showCareer) {
            const bestStr = rec.bestClearSec !== null ? this.formatTime(rec.bestClearSec) : '--:--';
            this.elCareer.textContent = `🏆 Best ${bestStr} · Top Port ${rec.highestPort} · Peak ×${rec.bestStreakMult.toFixed(1)} · ${rec.flagshipsCleared} Cleared`;
          }
        }
      }
      this.elTelemetry.textContent = `${Math.round(fps)} FPS · ${meanTickMs.toFixed(2)} ms/tick · ${this.sim.fleet.units.length} Units · Cong ${congPct}%`;
    }
  }
}
