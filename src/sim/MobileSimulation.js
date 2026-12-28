import { MOBILE_CONFIG, rectContains } from '../config.js';
import { Foreman } from './Foreman.js';
import { PortWorld } from './PortWorld.js';
import { FleetManager, RoadNetwork } from './Fleet.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * MobileSimulation — fixed-timestep headless simulation core for Hambourg Mobile.
 * Zero DOM or host API references.
 */
export class MobileSimulation {
  constructor(seed = 1337) {
    this.reset(seed);
  }

  reset(seed = 1337, preservePrestige = false) {
    this.seed = seed >>> 0;
    this.rng = mulberry32(this.seed);
    this.time = 0;
    if (!preservePrestige || !this.blueprints) {
      this.portIndex = 1;
      this.devTainted = false;
      this.blueprints = {
        points: 0,
        totalEarned: 0,
        speedLv: 0,
        packLv: 0,
        payoutLv: 0,
      };
    }
    const charter = this.getPortCharter();
    this.cash = MOBILE_CONFIG.STARTING_CASH + this.blueprints.payoutLv * MOBILE_CONFIG.ENDGAME.BLUEPRINT_START_CASH_STEP;
    this.act = 1;
    this.bankrupt = false;
    this.bailoutUsed = false;
    this.events = [];
    this.cashWindow = [];
    this.unitWindow = [];
    this.streak = 0;
    this.peakStreak = 0;
    this.streakMultiplier = 1.0;
    this.overclockTimer = 0;
    this.overclockDwell = 0;
    this.overclockActivations = 0;
    this.prioritySwitchDwell = { letter: null, dwell: 0, locked: false };
    const fTarget = charter.perLetter;
    const tideSec = MOBILE_CONFIG.ENDGAME.FLAGSHIP_TIDE_SEC;
    this.flagship = {
      active: false,
      completed: false,
      dismissed: false,
      name: charter.flagship,
      targetPerLetter: fTarget,
      delivered: { S: 0, F: 0, T: 0, Z: 0 },
      totalDelivered: 0,
      totalTarget: fTarget * 4,
      completedAtTime: null,
      peakTeuPerMin: 0,
      tideTimer: tideSec,
      tideMaxTimer: tideSec,
      inDemurrage: false,
      demurrageSec: 0,
      sRank: false,
      departing: false,
      departTimer: 0,
    };
    this.metrics = {
      unitsPerMin: 0,
      netCashPerMin: 0,
      avgCongestion: 0,
    };

    this.roadNetwork = new RoadNetwork();
    this.foreman = new Foreman();
    this.world = new PortWorld(this.rng);
    this.fleet = new FleetManager();
    this.contractsCompleted = 0;
    this.completedContractIds = [];
    this.contract = null;
    this.applyBlueprintBonuses();
    this.assignNextContract();
  }

  getContractMetricValue(metric) {
    const s = this.world.stats;
    if (metric === 'trucks') return s.trucksDispatched || 0;
    if (metric === 'warehouse') return s.warehouseSorted || 0;
    if (metric === 'streak') return this.streak || 0;
    if (metric === 'teu') return s.teuDelivered || 0;
    if (metric === 'overclock') return this.overclockActivations || 0;
    if (metric === 'trains') return s.trainsDispatched || 0;
    return 0;
  }

  assignNextContract() {
    const all = MOBILE_CONFIG.ENDGAME.CONTRACTS;
    let pick = all.find((c) => c.minAct <= this.act && !this.completedContractIds.includes(c.id)) || null;
    if (!pick) {
      const pool = this.act >= 4
        ? all.filter((c) => c.id === 'c_train_1' || c.id === 'c_teu_25')
        : this.act === 3
          ? all.filter((c) => c.id === 'c_teu_10' || c.id === 'c_turbo_1')
          : all.filter((c) => c.id === 'c_trucks_5' || c.id === 'c_wh_8');
      pick = pool[this.contractsCompleted % pool.length] || all[0];
    }
    const baseline = pick.metric === 'streak' ? 0 : this.getContractMetricValue(pick.metric);
    this.contract = {
      id: pick.id,
      title: pick.title,
      metric: pick.metric,
      target: pick.target,
      baseline,
      progress: pick.metric === 'streak' ? Math.min(pick.target, this.streak || 0) : 0,
      reward: Math.round(pick.reward * this.getPortCharter().payoutMult),
    };
  }

  updateContract() {
    if (!this.contract) {
      this.assignNextContract();
      if (!this.contract) return;
    }
    const val = this.getContractMetricValue(this.contract.metric);
    this.contract.progress = this.contract.metric === 'streak'
      ? Math.min(this.contract.target, val)
      : Math.min(this.contract.target, Math.max(0, val - this.contract.baseline));
    if (this.contract.progress >= this.contract.target) {
      const done = this.contract;
      this.recordCashGain(done.reward);
      this.contractsCompleted += 1;
      if (!this.completedContractIds.includes(done.id)) {
        this.completedContractIds.push(done.id);
      }
      this.emitEvent({
        type: 'contract_complete',
        id: done.id,
        title: done.title,
        reward: done.reward,
      });
      this.assignNextContract();
    }
  }

  getRecommendedAffordablePad() {
    const order = MOBILE_CONFIG.ENDGAME.UPGRADE_WAYFIND_ORDER;
    for (let i = 0; i < order.length; i += 1) {
      const pad = this.world.getPad(order[i]);
      if (!pad || !this.world.isPadUnlocked(pad)) continue;
      const rem = this.world.getCurrentPadCost(pad) - pad.paid;
      if (this.cash >= rem) return pad;
    }
    return null;
  }

  getPortCharter(portIndex = this.portIndex || 1) {
    const list = MOBILE_CONFIG.ENDGAME.PORT_CHARTERS;
    const found = list.find((c) => c.portIndex === portIndex);
    if (found) return found;
    const last = list[list.length - 1];
    const extra = Math.max(0, portIndex - last.portIndex);
    return {
      portIndex,
      city: `Port ${portIndex}`,
      flagship: `TITAN-${portIndex}`,
      perLetter: last.perLetter + extra * 10,
      payoutMult: Number((last.payoutMult + extra * 0.45).toFixed(2)),
      modLabel: last.modLabel,
      craneMult: last.craneMult,
      congestionMult: last.congestionMult,
      trainRespawnSec: last.trainRespawnSec,
      allTrainsGolden: last.allTrainsGolden,
      skewChance: last.skewChance,
      vipMult: last.vipMult,
      waterTop: last.waterTop,
      waterMid: last.waterMid,
      waterLow: last.waterLow,
    };
  }

  getSpeedBlueprintMult() {
    const lv = this.blueprints ? this.blueprints.speedLv : 0;
    return 1 + lv * MOBILE_CONFIG.ENDGAME.BLUEPRINT_SPEED_STEP;
  }

  getTotalPayoutMultiplier() {
    const charterMult = this.getPortCharter().payoutMult;
    const bpLv = this.blueprints ? this.blueprints.payoutLv : 0;
    const bpMult = 1 + bpLv * MOBILE_CONFIG.ENDGAME.BLUEPRINT_PAYOUT_STEP;
    return this.streakMultiplier * charterMult * bpMult;
  }

  applyBlueprintBonuses() {
    if (!this.foreman || !this.world || !this.blueprints) return;
    const cfg = MOBILE_CONFIG.FOREMAN;
    const eCfg = MOBILE_CONFIG.ENDGAME;
    const capPad = this.world.getPad('pad_cap1');
    const hasPackLv2 = Boolean(capPad && capPad.level > 0);
    const baseCrate = this.foreman.hasExo
      ? cfg.exoCrateCap
      : hasPackLv2
        ? cfg.packLv2CrateCap
        : cfg.baseCrateCap;
    const baseTeu = this.foreman.hasExo ? cfg.exoTeuCap : cfg.baseTeuCap;
    this.foreman.carryCrateCap = baseCrate + this.blueprints.packLv * eCfg.BLUEPRINT_PACK_CRATE_STEP;
    this.foreman.carryTeuCap = baseTeu + this.blueprints.packLv * eCfg.BLUEPRINT_PACK_TEU_STEP;
  }

  spendBlueprint(kind) {
    const maxRank = MOBILE_CONFIG.ENDGAME.BLUEPRINT_MAX_RANK;
    if (!this.blueprints || this.blueprints.points < 1) return false;
    const key = kind === 'speed' ? 'speedLv' : kind === 'pack' ? 'packLv' : kind === 'payout' ? 'payoutLv' : null;
    if (!key || this.blueprints[key] >= maxRank) return false;
    this.blueprints[key] += 1;
    this.blueprints.points -= 1;
    this.applyBlueprintBonuses();
    this.emitEvent({ type: 'blueprint_spent', kind, level: this.blueprints[key] });
    return true;
  }

  charterNextPort(force = false) {
    if (!force && !this.flagship.completed) return null;
    this.portIndex = (this.portIndex || 1) + 1;
    this.reset((this.seed + this.portIndex * 97) >>> 0, true);
    const charter = this.getPortCharter();
    this.emitEvent({
      type: 'port_chartered',
      portIndex: this.portIndex,
      city: charter.city,
      flagship: charter.flagship,
    });
    return charter;
  }

  completeFlagshipNow() {
    this.flagship.active = true;
    this.flagship.dismissed = false;
    const target = this.flagship.targetPerLetter;
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
      const L = MOBILE_CONFIG.CARGO_KEYS[i];
      while (!this.flagship.completed && this.flagship.delivered[L] < target) {
        this.recordFlagshipTeu(L);
      }
    }
    return this.flagship.completed;
  }

  getStreakMultiplier() {
    const steps = MOBILE_CONFIG.ENDGAME.STREAK_STEPS;
    return steps[Math.min(Math.max(0, this.streak), steps.length - 1)];
  }

  incrementStreak() {
    this.streak += 1;
    if (this.streak > this.peakStreak) this.peakStreak = this.streak;
    this.streakMultiplier = this.getStreakMultiplier();
    this.emitEvent({ type: 'streak_up', streak: this.streak, mult: this.streakMultiplier });
  }

  resetStreak() {
    if (this.streak > 0) {
      this.streak = 0;
      this.streakMultiplier = 1.0;
      this.emitEvent({ type: 'streak_lost' });
    }
  }

  recordFlagshipTeu(letter) {
    const fs = this.flagship;
    if (!fs.active || fs.completed) return;
    if (!Object.prototype.hasOwnProperty.call(fs.delivered, letter)) return;
    if (fs.delivered[letter] >= fs.targetPerLetter) return;
    fs.delivered[letter] += 1;
    fs.totalDelivered += 1;
    if (fs.totalDelivered >= fs.totalTarget) {
      fs.completed = true;
      fs.completedAtTime = this.time;
      fs.sRank = fs.tideTimer > 0;
      const bpAwarded = fs.sRank ? 2 : 1;
      this.blueprints.points += bpAwarded;
      this.blueprints.totalEarned += bpAwarded;
      fs.departing = true;
      fs.departTimer = 1.4;
      const charter = this.getPortCharter();
      this.emitEvent({
        type: 'flagship_complete',
        time: this.time,
        peakStreak: this.peakStreak,
        peakTeuPerMin: Math.round(fs.peakTeuPerMin),
        portIndex: this.portIndex,
        city: charter.city,
        flagshipName: charter.flagship,
        sRank: fs.sRank,
        bpAwarded,
      });
    }
  }

  emitEvent(evt) {
    this.events.push({ ...evt, t: this.time });
    if (this.events.length > 64) {
      this.events.shift();
    }
  }

  drainEvents() {
    const out = this.events;
    this.events = [];
    return out;
  }

  recordCashGain(amount) {
    if (amount <= 0) return;
    this.cash += amount;
    this.cashWindow.push({ t: this.time, v: amount });
  }

  recordUnitDelivered(count = 1) {
    this.unitWindow.push({ t: this.time, v: count });
  }

  applyPadUnlock(pad) {
    pad.level += 1;
    const isMax = pad.level >= pad.maxLevel;
    pad.purchased = isMax;
    pad.paid = 0;
    pad.dwell = 0;

    switch (pad.id) {
      case 'pad_winch1':
        this.world.berths[0].hasWinch = true;
        break;
      case 'pad_porter1':
        this.fleet.spawnUnit('PORTER', 250, 690);
        break;
      case 'pad_porter2':
        this.fleet.spawnUnit('PORTER', 380, 690);
        break;
      case 'pad_cap1':
        this.applyBlueprintBonuses();
        break;
      case 'pad_warehouse':
        this.world.warehouseUnlocked = true;
        this.fleet.onPortUpgraded('WAREHOUSE', this.world, this.roadNetwork);
        break;
      case 'pad_bay3':
        this.world.truckBays[2].unlocked = true;
        if (!this.world.truckBays[2].order) this.world.spawnTruckOrder(this.world.truckBays[2]);
        break;
      case 'pad_bay4':
        this.world.truckBays[3].unlocked = true;
        if (!this.world.truckBays[3].order) this.world.spawnTruckOrder(this.world.truckBays[3]);
        break;
      case 'pad_road_main':
        this.roadNetwork.setPavedByPad('pad_road_main', true);
        this.fleet.onPortUpgraded('ROAD', this.world, this.roadNetwork);
        break;
      case 'pad_road_dual':
        this.roadNetwork.setPavedByPad('pad_road_dual', true);
        this.fleet.onPortUpgraded('ROAD', this.world, this.roadNetwork);
        break;
      case 'pad_berth2':
        this.world.berths[1].unlocked = true;
        this.world.berths[1].hasWinch = true;
        this.fleet.onPortUpgraded('BERTH', this.world, this.roadNetwork);
        break;
      case 'pad_garage':
        this.fleet.spawnUnit('FORKLIFT', MOBILE_CONFIG.GARAGE_SPAWN.x, MOBILE_CONFIG.GARAGE_SPAWN.y);
        break;
      case 'pad_forklift2':
        this.fleet.spawnUnit('FORKLIFT', MOBILE_CONFIG.GARAGE_SPAWN.x + 40, MOBILE_CONFIG.GARAGE_SPAWN.y);
        break;
      case 'pad_exo':
        this.foreman.hasExo = true;
        this.applyBlueprintBonuses();
        break;
      case 'pad_yard_truck':
        this.fleet.spawnUnit('YARD_TRUCK', MOBILE_CONFIG.GARAGE_SPAWN.x + 60, MOBILE_CONFIG.GARAGE_SPAWN.y + 30);
        break;
      case 'pad_tow_rig':
        this.world.towRigUnlocked = true;
        this.fleet.spawnUnit('TOW_RIG', MOBILE_CONFIG.ENDGAME.TOW_STANDBY_POS.x, MOBILE_CONFIG.ENDGAME.TOW_STANDBY_POS.y);
        break;
      case 'pad_autobank':
        this.world.autoBankUnlocked = true;
        break;
      case 'pad_containers': {
        this.world.containerized = true;
        this.world.berths[0].hasGantry = true;
        this.world.berths[1].hasGantry = true;
        const packListToTeu = (items) => {
          const buckets = { S: [], F: [], T: [], Z: [] };
          const kept = [];
          for (let i = 0; i < items.length; i += 1) {
            const c = items[i];
            if (c.kind === 'TEU') kept.push(c);
            else buckets[c.letter].push(c);
          }
          for (let k = 0; k < MOBILE_CONFIG.CARGO_KEYS.length; k += 1) {
            const L = MOBILE_CONFIG.CARGO_KEYS[k];
            const arr = buckets[L];
            for (let i = 0; i < arr.length; i += MOBILE_CONFIG.CRATES_PER_TEU) {
              const slice = arr.slice(i, i + MOBILE_CONFIG.CRATES_PER_TEU);
              kept.push(this.world.createCargo(L, 'TEU', slice.some((x) => x.vip)));
            }
          }
          return kept;
        };
        // Convert waiting offshore queue to Feeder ships
        for (let i = 0; i < this.world.shipQueue.length; i += 1) {
          if (this.world.shipQueue[i].type === 'CRATE_SHIP') {
            this.world.shipQueue[i] = this.world.createShip('FEEDER_SHIP');
          }
        }
        // Convert docked ships & staged crates to TEU (1 TEU per 6 remaining crates, min 1)
        for (let i = 0; i < this.world.berths.length; i += 1) {
          const b = this.world.berths[i];
          if (b.ship && b.ship.kind === 'CRATE') {
            b.ship.kind = 'TEU';
            b.ship.type = 'FEEDER_SHIP';
            b.ship.hold = packListToTeu(b.ship.hold);
            b.ship.initialCount = Math.max(1, b.ship.hold.length);
          }
          b.staging = packListToTeu(b.staging);
        }
        // Convert warehouse bins to TEU
        for (let k = 0; k < MOBILE_CONFIG.CARGO_KEYS.length; k += 1) {
          const L = MOBILE_CONFIG.CARGO_KEYS[k];
          this.world.bins[L] = packListToTeu(this.world.bins[L]);
        }
        // Upgrade completely unfilled PICKUP_TRUCK orders to SEMI_TRUCK
        for (let i = 0; i < this.world.truckBays.length; i += 1) {
          const bay = this.world.truckBays[i];
          if (bay.unlocked && bay.order && bay.order.kind === 'CRATE' && bay.order.slots.every((s) => !s.filled)) {
            this.world.spawnTruckOrder(bay);
          }
        }
        this.fleet.onPortUpgraded('CONTAINERS', this.world, this.roadNetwork);
        break;
      }
      case 'pad_rail':
        this.world.railUnlocked = true;
        this.roadNetwork.setPavedByPad('pad_rail', true);
        if (!this.world.railTrain) this.world.spawnRailTrain();
        this.fleet.onPortUpgraded('RAIL', this.world, this.roadNetwork);
        break;
      case 'pad_conveyor':
        this.world.conveyorUnlocked = true;
        break;
      case 'pad_berth3':
        this.world.berths[2].unlocked = true;
        this.world.berths[2].hasWinch = true;
        this.world.berths[2].hasGantry = true;
        // Bonus Mega-Port Yard Trucks so Act IV handles 3 Giant Ships immediately
        this.fleet.spawnUnit('YARD_TRUCK', 470, 340);
        this.fleet.spawnUnit('YARD_TRUCK', 580, 340);
        this.spawnGiantShipNow();
        this.fleet.onPortUpgraded('BERTH', this.world, this.roadNetwork);
        break;
      default:
        break;
    }

    this.updateAct();
    this.emitEvent({
      type: 'pad_unlocked',
      padId: pad.id,
      label: pad.label,
      level: pad.level,
      x: pad.x + pad.w * 0.5,
      y: pad.y + pad.h * 0.5,
    });
  }

  updateAct() {
    const prevAct = this.act;
    const wasFlagActive = this.flagship.active;
    if (this.world.railUnlocked || this.world.berths[2].unlocked) {
      this.act = 4;
      if (this.world.railUnlocked && this.world.berths[2].unlocked) {
        this.flagship.active = true;
      }
    } else if (this.world.containerized) {
      this.act = 3;
    } else if (this.world.warehouseUnlocked || this.world.berths[1].unlocked) {
      this.act = 2;
    } else {
      this.act = 1;
    }
    this.world.flagshipActive = Boolean(this.flagship.active);
    if (this.flagship.active && !wasFlagActive) {
      const tideSec = MOBILE_CONFIG.ENDGAME.FLAGSHIP_TIDE_SEC;
      this.flagship.tideTimer = tideSec;
      this.flagship.tideMaxTimer = tideSec;
      this.flagship.inDemurrage = false;
      this.flagship.demurrageSec = 0;
      const dropC = MOBILE_CONFIG.ENDGAME.FLAGSHIP_QUAY.dropPad;
      this.emitEvent({
        type: 'flagship_arrived',
        name: this.flagship.name,
        x: dropC.x + dropC.w * 0.5,
        y: 200,
      });
    }
    if (this.act > prevAct) {
      this.emitEvent({ type: 'act_up', act: this.act, prevAct });
    }
  }

  chooseForemanBerthPickupIndex(staging) {
    const f = this.foreman;
    if (!Array.isArray(staging) || staging.length === 0) return -1;

    const keys = MOBILE_CONFIG.CARGO_KEYS;
    const carriedCrate = { S: 0, F: 0, T: 0, Z: 0 };
    const carriedTeu = { S: 0, F: 0, T: 0, Z: 0 };
    for (let i = 0; i < f.stack.length; i += 1) {
      const item = f.stack[i];
      if (!Object.prototype.hasOwnProperty.call(carriedCrate, item.letter)) continue;
      if (item.kind === 'TEU') carriedTeu[item.letter] += 1;
      else carriedCrate[item.letter] += 1;
    }

    const truckCrateNeed = { S: 0, F: 0, T: 0, Z: 0 };
    const truckTeuNeed = { S: 0, F: 0, T: 0, Z: 0 };
    const minTruckRemCrate = { S: Infinity, F: Infinity, T: Infinity, Z: Infinity };
    const minTruckRemTeu = { S: Infinity, F: Infinity, T: Infinity, Z: Infinity };
    const rushCrateLetters = { S: false, F: false, T: false, Z: false };
    const rushTeuLetters = { S: false, F: false, T: false, Z: false };

    for (let i = 0; i < this.world.truckBays.length; i += 1) {
      const bay = this.world.truckBays[i];
      if (!bay.unlocked || !bay.order) continue;
      const slots = bay.order.slots;
      let rem = 0;
      for (let s = 0; s < slots.length; s += 1) {
        if (!slots[s].filled) rem += 1;
      }
      if (rem === 0) continue;
      const isTeu = bay.order.kind === 'TEU';
      const needMap = isTeu ? truckTeuNeed : truckCrateNeed;
      const minRemMap = isTeu ? minTruckRemTeu : minTruckRemCrate;
      const rushMap = isTeu ? rushTeuLetters : rushCrateLetters;
      for (let s = 0; s < slots.length; s += 1) {
        const slot = slots[s];
        if (slot.filled) continue;
        const L = slot.letter;
        needMap[L] += 1;
        if (rem < minRemMap[L]) minRemMap[L] = rem;
        if (bay.order.isRush) rushMap[L] = true;
      }
    }

    const railTeuNeed = { S: 0, F: 0, T: 0, Z: 0 };
    if (this.world.railUnlocked && this.world.railTrain) {
      const slots = this.world.railTrain.slots;
      for (let s = 0; s < slots.length; s += 1) {
        if (!slots[s].filled) railTeuNeed[slots[s].letter] += 1;
      }
    }

    // Subtract what the Foreman is already carrying so multiple missing letters are picked
    for (let i = 0; i < keys.length; i += 1) {
      const L = keys[i];
      truckCrateNeed[L] = Math.max(0, truckCrateNeed[L] - carriedCrate[L]);
      let remTeu = carriedTeu[L];
      if (remTeu > 0) {
        const useTruckTeu = Math.min(remTeu, truckTeuNeed[L]);
        truckTeuNeed[L] -= useTruckTeu;
        remTeu -= useTruckTeu;
      }
      if (remTeu > 0) {
        const useTruckCrate = Math.min(remTeu, truckCrateNeed[L]);
        truckCrateNeed[L] -= useTruckCrate;
        remTeu -= useTruckCrate;
      }
      if (remTeu > 0) {
        railTeuNeed[L] = Math.max(0, railTeuNeed[L] - remTeu);
      }
    }

    const prioLetter = this.world.priorityLetter;
    let bestIdx = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < staging.length; i += 1) {
      const c = staging[i];
      if (!f.canAccept(c.kind)) continue;
      const L = c.letter;
      const isTeu = c.kind === 'TEU';
      const tNeed = isTeu
        ? (truckTeuNeed[L] > 0 ? truckTeuNeed[L] : truckCrateNeed[L])
        : truckCrateNeed[L];
      const rNeed = isTeu ? railTeuNeed[L] : 0;

      let score;
      if (tNeed > 0) {
        const minRem = isTeu
          ? Math.min(minTruckRemTeu[L], minTruckRemCrate[L])
          : minTruckRemCrate[L];
        const isRushNeed = isTeu ? (rushTeuLetters[L] || rushCrateLetters[L]) : rushCrateLetters[L];
        score = 10000
          + (c.vip ? 2000 : 0)
          + (isRushNeed ? 180 : 0)
          + (Number.isFinite(minRem) ? Math.max(0, 10 - minRem) * 100 : 0)
          + (prioLetter === L ? 50 : 0)
          + Math.min(20, tNeed) * 10;
      } else if (rNeed > 0) {
        score = 5000
          + (c.vip ? 1000 : 0)
          + (prioLetter === L ? 50 : 0)
          + Math.min(32, rNeed) * 10;
      } else {
        score = (c.vip ? 500 : 0) + (prioLetter === L ? 50 : 0);
      }

      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    return bestIdx;
  }

  processForemanInteractions(dt) {
    const f = this.foreman;

    // 1) Vacuum physical cash bills
    const pickedCash = this.world.collectNearbyCash(f.x, f.y, MOBILE_CONFIG.FOREMAN.cashPickupRadius);
    if (pickedCash > 0) {
      this.recordCashGain(pickedCash);
      f.stats.cashCollected += pickedCash;
      this.emitEvent({ type: 'cash_pickup', amount: pickedCash, x: f.x, y: f.y });
    }

    // 2) Walk-On Upgrade Pads (0.35s stand grace delay, persistent partial payment)
    for (let i = 0; i < this.world.pads.length; i += 1) {
      const pad = this.world.pads[i];
      if (!this.world.isPadUnlocked(pad)) continue;
      if (rectContains(pad, f.x, f.y, f.radius * 0.45)) {
        pad.dwell += dt;
        if (pad.dwell >= MOBILE_CONFIG.FOREMAN.padDwellDelay) {
          const cost = this.world.getCurrentPadCost(pad);
          const needed = Math.max(0, cost - pad.paid);
          if (needed > 0 && this.cash > 0) {
            const rate = Math.max(MOBILE_CONFIG.FOREMAN.padStreamMinRate, cost * MOBILE_CONFIG.FOREMAN.padStreamCostFactor);
            const spend = Math.min(needed, this.cash, rate * dt);
            this.cash -= spend;
            pad.paid += spend;
            if (pad.paid >= cost - 0.01) {
              pad.paid = cost;
              this.applyPadUnlock(pad);
            }
          }
        }
      } else {
        pad.dwell = 0;
      }
    }

    // 2b) Repeatable Walk-On Overclock Beacon ($500 -> 15s 2x Fleet & Crane Turbo)
    if (this.act >= 3 && this.overclockTimer <= 0) {
      const oc = MOBILE_CONFIG.ENDGAME.OVERCLOCK_PAD;
      if (rectContains(oc, f.x, f.y, f.radius * 0.45) && this.cash >= MOBILE_CONFIG.ENDGAME.OVERCLOCK_COST) {
        this.overclockDwell += dt;
        if (this.overclockDwell >= MOBILE_CONFIG.FOREMAN.padDwellDelay) {
          this.cash -= MOBILE_CONFIG.ENDGAME.OVERCLOCK_COST;
          this.overclockTimer = MOBILE_CONFIG.ENDGAME.OVERCLOCK_DURATION;
          this.overclockDwell = 0;
          this.overclockActivations += 1;
          this.emitEvent({
            type: 'overclock_started',
            duration: this.overclockTimer,
            x: oc.x + oc.w * 0.5,
            y: oc.y + oc.h * 0.5,
          });
        }
      } else {
        this.overclockDwell = 0;
      }
    } else {
      this.overclockDwell = 0;
    }

    // 2c) Walk-On S/F/T/Z Priority Floor Switches (west of Warehouse)
    if (this.world.warehouseUnlocked) {
      let hitLetter = null;
      const switches = MOBILE_CONFIG.WAREHOUSE.prioritySwitches;
      for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
        const L = MOBILE_CONFIG.CARGO_KEYS[i];
        if (rectContains(switches[L], f.x, f.y, f.radius * 0.35)) {
          hitLetter = L;
          break;
        }
      }
      if (!hitLetter) {
        this.prioritySwitchDwell.letter = null;
        this.prioritySwitchDwell.dwell = 0;
        this.prioritySwitchDwell.locked = false;
      } else {
        if (this.prioritySwitchDwell.letter !== hitLetter) {
          this.prioritySwitchDwell.letter = hitLetter;
          this.prioritySwitchDwell.dwell = 0;
          this.prioritySwitchDwell.locked = false;
        }
        if (!this.prioritySwitchDwell.locked) {
          this.prioritySwitchDwell.dwell += dt;
          if (this.prioritySwitchDwell.dwell >= MOBILE_CONFIG.ENDGAME.PRIORITY_SWITCH_DWELL) {
            this.world.priorityLetter = this.world.priorityLetter === hitLetter ? null : hitLetter;
            this.prioritySwitchDwell.locked = true;
            this.fleet.onPortUpgraded('PRIORITY', this.world, this.roadNetwork);
            const sw = switches[hitLetter];
            this.emitEvent({
              type: 'priority_changed',
              letter: this.world.priorityLetter,
              x: sw.x + sw.w * 0.5,
              y: sw.y + sw.h * 0.5,
            });
          }
        }
      }
    } else {
      this.prioritySwitchDwell.letter = null;
      this.prioritySwitchDwell.dwell = 0;
      this.prioritySwitchDwell.locked = false;
    }

    // 2d) Wrench Rescue — walk near stalled vehicle to clear it with 1.5x Nitro Boost + bonus
    const rescueR = MOBILE_CONFIG.ENDGAME.WRENCH_RESCUE_RADIUS;
    const rescueRSq = rescueR * rescueR;
    for (let i = 0; i < this.fleet.units.length; i += 1) {
      const u = this.fleet.units[i];
      if (!u.stalled) continue;
      const dx = u.x - f.x;
      const dy = u.y - f.y;
      if (dx * dx + dy * dy <= rescueRSq) {
        const bonus = this.fleet.rescueUnit(u, true, (e) => this.emitEvent(e), this.getTotalPayoutMultiplier());
        if (bonus > 0) this.recordCashGain(bonus);
        this.world.stats.stallsRescued = (this.world.stats.stallsRescued || 0) + 1;
      }
    }

    // 3) Proximity cargo pickup / filtered delivery on cadence
    if (f.transferCooldown > 0) return;

    // Return / Dump Pad (clears entire stack safely onto Berth 0)
    if (f.stack.length > 0 && rectContains(MOBILE_CONFIG.RETURN_PAD, f.x, f.y, f.radius * 0.5)) {
      const dropped = f.dropAllToReturnPad(this.world);
      if (dropped > 0) {
        f.transferCooldown = MOBILE_CONFIG.FOREMAN.deliverInterval;
        this.emitEvent({ type: 'stack_dropped', count: dropped, x: f.x, y: f.y });
      }
      return;
    }

    const totalMult = this.getTotalPayoutMultiplier();

    const onForemanDeliveryEvent = (e) => {
      if (e.type === 'truck_dispatched' && !e.early) {
        const gains = e.rush ? MOBILE_CONFIG.ENDGAME.RUSH_STREAK_GAIN : 1;
        for (let g = 0; g < gains; g += 1) this.incrementStreak();
      } else if (e.type === 'train_dispatched' && !e.early) {
        this.incrementStreak();
      } else if (e.type === 'vip_delivered' && e.byForeman) {
        this.foreman.vipSprintTimer = MOBILE_CONFIG.FOREMAN.vipSprintDuration;
        this.overclockTimer = Math.max(0, this.overclockTimer) + MOBILE_CONFIG.FOREMAN.vipFreeOverclockSec;
      }
      this.emitEvent(e);
    };

    // Direct Flagship Export Quay Drop (×2 Flagship TEU progress + instant cash!)
    if (this.flagship.active && !this.flagship.completed && f.stack.length > 0) {
      const fPad = MOBILE_CONFIG.ENDGAME.FLAGSHIP_QUAY.dropPad;
      if (rectContains(fPad, f.x, f.y, f.radius * 0.5)) {
        const item = f.popMatching((c) => (
          c.kind === 'TEU'
          && this.flagship.delivered[c.letter] < this.flagship.targetPerLetter
        ));
        if (item) {
          this.recordFlagshipTeu(item.letter);
          this.recordFlagshipTeu(item.letter);
          const amt = Math.round(MOBILE_CONFIG.ENDGAME.FLAGSHIP_DIRECT_CASH * totalMult);
          this.recordCashGain(amt);
          if (item.vip) {
            const vipAmt = Math.round(MOBILE_CONFIG.PAYOUTS.VIP_BONUS * 2 * totalMult);
            this.recordCashGain(vipAmt);
            this.foreman.vipSprintTimer = MOBILE_CONFIG.FOREMAN.vipSprintDuration;
            this.overclockTimer = Math.max(0, this.overclockTimer) + MOBILE_CONFIG.FOREMAN.vipFreeOverclockSec;
            this.world.stats.vipDelivered += 1;
            this.emitEvent({ type: 'vip_delivered', bonus: vipAmt, byForeman: true });
          }
          this.recordUnitDelivered(1);
          f.transferCooldown = MOBILE_CONFIG.FOREMAN.deliverInterval;
          this.emitEvent({
            type: 'flagship_drop',
            letter: item.letter,
            amount: amt,
            x: fPad.x + fPad.w * 0.5,
            y: fPad.y + fPad.h * 0.5,
          });
          return;
        }
      }
    }

    // Truck Bays (filtered: only matching letter slots leave Foreman's back!)
    if (f.stack.length > 0) {
      for (let i = 0; i < this.world.truckBays.length; i += 1) {
        const bay = this.world.truckBays[i];
        if (!bay.unlocked || !bay.order) continue;
        const pad = MOBILE_CONFIG.TRUCK_BAYS[i].loadingPad;
        if (rectContains(pad, f.x, f.y, f.radius * 0.5)) {
          const item = f.popMatching((c) => this.world.canOrderAccept(bay.order, c));
          if (item) {
            const reward = this.world.deliverToTruckBay(bay, item, onForemanDeliveryEvent, totalMult, true);
            if (reward > 0) {
              this.recordCashGain(reward);
              if (item.kind === 'TEU') this.recordFlagshipTeu(item.letter);
            }
            this.recordUnitDelivered(1);
            f.transferCooldown = MOBILE_CONFIG.FOREMAN.deliverInterval;
            this.emitEvent({ type: 'deliver', letter: item.letter, kind: item.kind, x: pad.x + pad.w * 0.5, y: pad.y + pad.h * 0.5 });
            return;
          }
        }
      }
    }

    // Freight Rail Terminal
    if (f.stack.length > 0 && this.world.railUnlocked && this.world.railTrain) {
      const pad = MOBILE_CONFIG.RAIL_TERMINAL.loadingPad;
      if (rectContains(pad, f.x, f.y, f.radius * 0.5)) {
        const item = f.popMatching((c) => c.kind === 'TEU' && this.world.canOrderAccept(this.world.railTrain, c));
        if (item) {
          const reward = this.world.deliverToRail(item, onForemanDeliveryEvent, totalMult, true);
          if (reward > 0) {
            this.recordCashGain(reward);
            this.recordFlagshipTeu(item.letter);
          }
          this.recordUnitDelivered(1);
          f.transferCooldown = MOBILE_CONFIG.FOREMAN.deliverInterval;
          this.emitEvent({ type: 'deliver', letter: item.letter, kind: item.kind, x: pad.x + pad.w * 0.5, y: pad.y + pad.h * 0.5 });
          return;
        }
      }
    }

    // 4-Bin Warehouse Intake Pad (accepts any S/F/T/Z cargo)
    if (f.stack.length > 0 && this.world.warehouseUnlocked) {
      const pad = MOBILE_CONFIG.WAREHOUSE.intakePad;
      if (rectContains(pad, f.x, f.y, f.radius * 0.45)) {
        const item = f.popMatching((c) => {
          const cap = c.kind === 'TEU' ? MOBILE_CONFIG.WAREHOUSE.maxTeuPerBin : MOBILE_CONFIG.WAREHOUSE.maxCratesPerBin;
          return this.world.bins[c.letter].length < cap;
        });
        if (item) {
          this.world.depositIntoWarehouse(item);
          f.transferCooldown = MOBILE_CONFIG.FOREMAN.deliverInterval;
          this.emitEvent({ type: 'warehouse_deposit', letter: item.letter, kind: item.kind, x: f.x, y: f.y });
          return;
        }
      }
    }

    // Pickup from Pier Staging Pads (VIP first)
    if (f.pickupPauseTimer > 0) return;
    for (let i = 0; i < this.world.berths.length; i += 1) {
      const berth = this.world.berths[i];
      if (!berth.unlocked || berth.staging.length === 0) continue;
      const pad = MOBILE_CONFIG.BERTHS[i].stagingPad;
      if (rectContains(pad, f.x, f.y, f.radius * 0.5)) {
        const idx = this.chooseForemanBerthPickupIndex(berth.staging);
        if (idx >= 0) {
          const item = berth.staging.splice(idx, 1)[0];
          f.pushCargo(item);
          f.transferCooldown = MOBILE_CONFIG.FOREMAN.pickupInterval;
          this.emitEvent({ type: 'pickup', letter: item.letter, kind: item.kind, stackLen: f.stack.length, x: pad.x + pad.w * 0.5, y: pad.y + pad.h * 0.5 });
          return;
        }
      }
    }

    // Pickup from 4-Bin Warehouse Chute Pads
    if (this.world.warehouseUnlocked) {
      for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
        const L = MOBILE_CONFIG.CARGO_KEYS[i];
        const bin = this.world.bins[L];
        if (bin.length === 0) continue;
        const pad = MOBILE_CONFIG.WAREHOUSE.chutePads[L];
        if (rectContains(pad, f.x, f.y, f.radius * 0.5)) {
          let idx = bin.findIndex((c) => c.vip && f.canAccept(c.kind));
          if (idx < 0) idx = bin.findIndex((c) => f.canAccept(c.kind));
          if (idx >= 0) {
            const item = bin.splice(idx, 1)[0];
            f.pushCargo(item);
            f.transferCooldown = MOBILE_CONFIG.FOREMAN.pickupInterval;
            this.emitEvent({ type: 'pickup', letter: item.letter, kind: item.kind, stackLen: f.stack.length, x: pad.x + pad.w * 0.5, y: pad.y + pad.h * 0.5 });
            return;
          }
        }
      }
    }
  }

  getNearestLaunchableBay() {
    const f = this.foreman;
    let best = null;
    let bestDist = Infinity;

    const totalMult = this.getTotalPayoutMultiplier();
    for (let i = 0; i < this.world.truckBays.length; i += 1) {
      const bay = this.world.truckBays[i];
      if (!bay.unlocked || !bay.order) continue;
      const lp = MOBILE_CONFIG.TRUCK_BAYS[i].loadingPad;
      const cp = MOBILE_CONFIG.TRUCK_BAYS[i].cashPad;
      const tr = MOBILE_CONFIG.TRUCK_BAYS[i].truckRect;
      if (rectContains(lp, f.x, f.y, 44) || rectContains(cp, f.x, f.y, 24)) {
        const d = Math.hypot(tr.x + tr.w * 0.5 - f.x, lp.y + lp.h * 0.5 - f.y);
        if (d < bestDist) {
          bestDist = d;
          const prev = this.world.getEarlyLaunchPreview(bay.order);
          best = {
            type: 'TRUCK',
            id: bay.id,
            label: `Bay ${bay.id + 1}`,
            filled: prev.filled,
            total: prev.total,
            earlyBonus: Math.round(prev.earlyBonus * totalMult),
            fullBonus: Math.round(prev.fullBonus * totalMult),
          };
        }
      }
    }

    if (this.world.railUnlocked && this.world.railTrain) {
      const rp = MOBILE_CONFIG.RAIL_TERMINAL.loadingPad;
      if (rectContains(rp, f.x, f.y, 60)) {
        const prev = this.world.getEarlyLaunchPreview(this.world.railTrain);
        best = {
          type: 'RAIL',
          id: 0,
          label: 'Train',
          filled: prev.filled,
          total: prev.total,
          earlyBonus: Math.round(prev.earlyBonus * totalMult),
          fullBonus: Math.round(prev.fullBonus * totalMult),
        };
      }
    }
    return best;
  }

  launchNearestBayEarly() {
    const target = this.getNearestLaunchableBay();
    if (!target) return null;
    const emit = (e) => this.emitEvent(e);
    const totalMult = this.getTotalPayoutMultiplier();
    const res = target.type === 'RAIL'
      ? this.world.launchRailTrainEarly(emit, totalMult)
      : this.world.launchTruckBayEarly(target.id, emit, totalMult);
    if (res.ok && res.payout > 0) {
      this.recordCashGain(res.payout);
    }
    return res;
  }

  dropForemanStack() {
    const dropped = this.foreman.dropAllToReturnPad(this.world);
    if (dropped > 0) {
      this.foreman.pickupPauseTimer = 1.4;
      this.emitEvent({ type: 'stack_dropped', count: dropped, x: this.foreman.x, y: this.foreman.y });
    }
    return dropped;
  }

  useEmergencyBailout() {
    if (this.bailoutUsed || !this.bankrupt) return false;
    this.bailoutUsed = true;
    this.cash = Math.max(this.cash, 0) + MOBILE_CONFIG.BAILOUT_AMOUNT;
    this.bankrupt = false;
    this.emitEvent({ type: 'bailout', amount: MOBILE_CONFIG.BAILOUT_AMOUNT });
    return true;
  }

  spawnGiantShipNow() {
    const ship = this.world.createShip('GIANT_SHIP');
    // Dock immediately in any open unlocked berth, otherwise push to front of queue
    let docked = false;
    for (let i = this.world.berths.length - 1; i >= 0; i -= 1) {
      if (this.world.berths[i].unlocked && !this.world.berths[i].ship) {
        this.world.berths[i].ship = ship;
        docked = true;
        break;
      }
    }
    if (!docked) {
      this.world.shipQueue.unshift(ship);
    }
    this.emitEvent({ type: 'giant_ship_spawned', shipName: ship.name });
    return ship;
  }

  unlockAllPads() {
    for (let i = 0; i < this.world.pads.length; i += 1) {
      const pad = this.world.pads[i];
      while (pad.level < pad.maxLevel) {
        this.applyPadUnlock(pad);
      }
    }
  }

  markDevTainted() {
    this.devTainted = true;
  }

  loadMobileMidGame() {
    this.reset(2026);
    this.devTainted = true;
    const ids = ['pad_winch1', 'pad_porter1', 'pad_cap1', 'pad_warehouse', 'pad_bay3', 'pad_road_main', 'pad_berth2', 'pad_garage', 'pad_forklift2'];
    for (let i = 0; i < ids.length; i += 1) {
      const pad = this.world.getPad(ids[i]);
      if (pad && pad.level === 0) this.applyPadUnlock(pad);
    }
    this.cash = 380;
    this.foreman.x = 240;
    this.foreman.y = 580;
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
      const L = MOBILE_CONFIG.CARGO_KEYS[i];
      for (let k = 0; k < 5; k += 1) this.world.bins[L].push(this.world.createCargo(L, 'CRATE', k === 0 && L === 'S'));
    }
    this.world.berths[1].ship = this.world.createShip('CRATE_SHIP');
    this.updateAct();
    this.completedContractIds = MOBILE_CONFIG.ENDGAME.CONTRACTS
      .filter((c) => c.minAct < 2)
      .map((c) => c.id);
    this.assignNextContract();
    this.drainEvents();
  }

  loadMobileMegaPort() {
    this.reset(4040);
    this.devTainted = true;
    this.unlockAllPads();
    this.cash = 2500;
    this.foreman.x = 380;
    this.foreman.y = 560;
    // Fill 3 berths with Giant Ships + healthy starting TEU buffer
    this.world.berths.forEach((b, i) => {
      b.unlocked = true;
      b.hasWinch = true;
      b.hasGantry = true;
      b.ship = this.world.createShip('GIANT_SHIP', null, i === 2 ? 'S' : null);
      b.staging = [];
      for (let k = 0; k < 10; k += 1) {
        const L = MOBILE_CONFIG.CARGO_KEYS[(k + i) % 4];
        b.staging.push(this.world.createCargo(L, 'TEU', false));
      }
    });
    this.world.shipQueue = [this.world.createShip('GIANT_SHIP'), this.world.createShip('GIANT_SHIP')];
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
      const L = MOBILE_CONFIG.CARGO_KEYS[i];
      this.world.bins[L] = [];
      for (let k = 0; k < 12; k += 1) this.world.bins[L].push(this.world.createCargo(L, 'TEU', false));
    }
    // Keep all trucks as fresh Semi-Trucks and launch a live Golden Express Train
    for (let i = 0; i < this.world.truckBays.length; i += 1) {
      this.world.truckBays[i].unlocked = true;
      this.world.spawnTruckOrder(this.world.truckBays[i]);
    }
    this.world.stats.trainsSpawned = 1;
    this.world.spawnRailTrain(28, true, null, this.getPortCharter());
    this.updateAct();
    this.world.flagshipActive = true;
    const tideSec = MOBILE_CONFIG.ENDGAME.FLAGSHIP_TIDE_SEC;
    this.flagship.tideTimer = tideSec;
    this.flagship.tideMaxTimer = tideSec;
    this.flagship.inDemurrage = false;
    this.flagship.demurrageSec = 0;
    this.flagship.sRank = false;
    this.flagship.departing = false;
    this.flagship.departTimer = 0;
    this.completedContractIds = MOBILE_CONFIG.ENDGAME.CONTRACTS
      .filter((c) => c.minAct < 4)
      .map((c) => c.id);
    this.assignNextContract();
    this.drainEvents();
  }

  step(dt = MOBILE_CONFIG.FIXED_DT) {
    if (this.bankrupt) return;
    this.time += dt;
    if (this.overclockTimer > 0) {
      this.overclockTimer = Math.max(0, this.overclockTimer - dt);
    }
    if (this.flagship.departing && this.flagship.departTimer > 0) {
      this.flagship.departTimer = Math.max(0, this.flagship.departTimer - dt);
    }
    const charter = this.getPortCharter();
    this.world.flagshipActive = Boolean(this.flagship.active);
    const ocActive = this.overclockTimer > 0;
    const bpSpeedMult = this.getSpeedBlueprintMult();
    const totalPayoutMult = this.getTotalPayoutMultiplier();
    this.foreman.speedMultiplier = (ocActive ? MOBILE_CONFIG.ENDGAME.OVERCLOCK_FOREMAN_MULT : 1) * bpSpeedMult;
    const craneMult = (ocActive ? MOBILE_CONFIG.ENDGAME.OVERCLOCK_CRANE_MULT : 1) * (charter.craneMult || 1);
    const fleetMult = (ocActive ? MOBILE_CONFIG.ENDGAME.OVERCLOCK_FLEET_MULT : 1) * bpSpeedMult;

    this.roadNetwork.beginStep(dt, charter.congestionMult || 1);
    this.foreman.update(dt, this.world, this.roadNetwork);
    this.processForemanInteractions(dt);

    const handleDeliveryEvent = (e) => {
      if (e.type === 'item_loaded') {
        if (e.amount > 0) this.recordCashGain(e.amount);
        if (e.kind === 'TEU') this.recordFlagshipTeu(e.letter);
      } else if (e.type === 'wrench_rescue' && !e.byForeman && e.bonus > 0) {
        this.recordCashGain(e.bonus);
      } else if (e.type === 'truck_dispatched' || e.type === 'train_dispatched') {
        this.recordUnitDelivered(e.type === 'train_dispatched' ? 28 : (this.world.containerized ? 2 : 4));
        if (!e.early) {
          const gains = (e.type === 'truck_dispatched' && e.rush) ? MOBILE_CONFIG.ENDGAME.RUSH_STREAK_GAIN : 1;
          for (let g = 0; g < gains; g += 1) this.incrementStreak();
        }
      }
      this.emitEvent(e);
    };

    let demurrageDrain = this.world.updateShipsAndBerths(dt, this.foreman, (e) => {
      if (e.type === 'truck_dispatched' || e.type === 'train_dispatched') {
        this.recordUnitDelivered(e.type === 'train_dispatched' ? 28 : (this.world.containerized ? 2 : 4));
      }
      this.emitEvent(e);
    }, craneMult, charter);
    this.world.updateConveyor(dt, handleDeliveryEvent, craneMult, totalPayoutMult);
    const vipPenalty = this.world.updateVipTimers(dt, (e) => this.emitEvent(e));

    // Active MV HAMBURG High Tide countdown & progressive demurrage (no sudden death!)
    if (this.flagship.active && !this.flagship.completed) {
      this.flagship.tideTimer = Math.max(0, this.flagship.tideTimer - dt);
      if (this.flagship.tideTimer <= 0) {
        this.flagship.inDemurrage = true;
        this.flagship.demurrageSec = (this.flagship.demurrageSec || 0) + dt;
        const esc = this.flagship.demurrageSec > 20 ? 2.0 : 1.0;
        const fDrain = MOBILE_CONFIG.ENDGAME.FLAGSHIP_DEMURRAGE_PER_SEC * esc * dt;
        demurrageDrain += fDrain;
        this.world.stats.demurragePaid += fDrain;
      }
    }

    if (this.world.autoBankUnlocked) {
      this.world.autoBankTimer -= dt;
      if (this.world.autoBankTimer <= 0) {
        this.world.autoBankTimer = MOBILE_CONFIG.PAYOUTS.AUTO_BANK_INTERVAL;
        const swept = this.world.sweepAllCash();
        if (swept > 0) {
          this.recordCashGain(swept);
          this.emitEvent({ type: 'autobank_sweep', amount: swept });
        }
      }
    }

    this.fleet.update(dt, this.world, this.roadNetwork, handleDeliveryEvent, fleetMult, totalPayoutMult);

    const drain = demurrageDrain + vipPenalty;
    if (drain > 0) {
      this.cash -= drain;
    }
    if (demurrageDrain > 0) {
      this.resetStreak();
    }

    this.updateContract();

    if (this.cash < MOBILE_CONFIG.BANKRUPTCY_THRESHOLD) {
      this.bankrupt = true;
      this.emitEvent({ type: 'bankrupt', cash: this.cash });
    }

    // Update rolling 60s throughput metrics
    const cutoff = this.time - 60;
    while (this.cashWindow.length > 0 && this.cashWindow[0].t < cutoff) this.cashWindow.shift();
    while (this.unitWindow.length > 0 && this.unitWindow[0].t < cutoff) this.unitWindow.shift();
    const span = Math.max(5, Math.min(60, this.time));
    let sumCash = 0;
    for (let i = 0; i < this.cashWindow.length; i += 1) sumCash += this.cashWindow[i].v;
    let sumUnits = 0;
    for (let i = 0; i < this.unitWindow.length; i += 1) sumUnits += this.unitWindow[i].v;
    this.metrics.netCashPerMin = (sumCash / span) * 60;
    this.metrics.unitsPerMin = (sumUnits / span) * 60;
    this.metrics.avgCongestion = this.roadNetwork.getAverageCongestion();
    if (this.act >= 3 && this.metrics.unitsPerMin > this.flagship.peakTeuPerMin) {
      this.flagship.peakTeuPerMin = this.metrics.unitsPerMin;
    }
  }

  toJSON() {
    return {
      version: 3,
      seed: this.seed,
      time: this.time,
      cash: this.cash,
      act: this.act,
      devTainted: Boolean(this.devTainted),
      portIndex: this.portIndex,
      blueprints: { ...this.blueprints },
      contractsCompleted: this.contractsCompleted,
      completedContractIds: this.completedContractIds.slice(),
      contract: this.contract ? { ...this.contract } : null,
      bankrupt: this.bankrupt,
      bailoutUsed: this.bailoutUsed,
      streak: this.streak,
      peakStreak: this.peakStreak,
      streakMultiplier: this.streakMultiplier,
      overclockTimer: this.overclockTimer,
      overclockActivations: this.overclockActivations,
      flagship: {
        ...this.flagship,
        delivered: { ...this.flagship.delivered },
      },
      foreman: this.foreman.toJSON(),
      roadNetwork: this.roadNetwork.toJSON(),
      world: this.world.toJSON(),
      fleet: this.fleet.toJSON(),
    };
  }

  loadFromJSON(data) {
    if (!data) return false;
    this.seed = (data.seed || 1337) >>> 0;
    this.rng = mulberry32(this.seed);
    this.time = Number.isFinite(data.time) ? data.time : 0;
    this.devTainted = Boolean(data.devTainted);
    this.portIndex = Number.isFinite(data.portIndex) && data.portIndex >= 1 ? data.portIndex : 1;
    const bp = data.blueprints || {};
    this.blueprints = {
      points: Number.isFinite(bp.points) ? bp.points : 0,
      totalEarned: Number.isFinite(bp.totalEarned) ? bp.totalEarned : 0,
      speedLv: Number.isFinite(bp.speedLv) ? bp.speedLv : 0,
      packLv: Number.isFinite(bp.packLv) ? bp.packLv : 0,
      payoutLv: Number.isFinite(bp.payoutLv) ? bp.payoutLv : 0,
    };
    const charter = this.getPortCharter();
    this.cash = Number.isFinite(data.cash) ? data.cash : MOBILE_CONFIG.STARTING_CASH;
    this.act = data.act || 1;
    this.contractsCompleted = Number.isFinite(data.contractsCompleted) ? data.contractsCompleted : 0;
    this.completedContractIds = Array.isArray(data.completedContractIds) ? data.completedContractIds.slice() : [];
    this.contract = data.contract ? { ...data.contract } : null;
    this.bankrupt = Boolean(data.bankrupt);
    this.bailoutUsed = Boolean(data.bailoutUsed);
    this.streak = Number.isFinite(data.streak) ? data.streak : 0;
    this.peakStreak = Number.isFinite(data.peakStreak) ? data.peakStreak : this.streak;
    this.streakMultiplier = this.getStreakMultiplier();
    this.overclockTimer = Number.isFinite(data.overclockTimer) ? data.overclockTimer : 0;
    this.overclockDwell = 0;
    this.prioritySwitchDwell = { letter: null, dwell: 0, locked: false };
    this.overclockActivations = Number.isFinite(data.overclockActivations) ? data.overclockActivations : 0;
    const fTarget = (data.flagship && Number.isFinite(data.flagship.targetPerLetter))
      ? data.flagship.targetPerLetter
      : charter.perLetter;
    if (data.flagship) {
      const savedFlagName = data.flagship.name;
      const cleanFlagName = (savedFlagName && !/^SS\b/i.test(savedFlagName)) ? savedFlagName : charter.flagship;
      const tideSec = MOBILE_CONFIG.ENDGAME.FLAGSHIP_TIDE_SEC;
      this.flagship = {
        active: Boolean(data.flagship.active),
        completed: Boolean(data.flagship.completed),
        dismissed: Boolean(data.flagship.dismissed),
        name: cleanFlagName,
        targetPerLetter: fTarget,
        delivered: {
          S: (data.flagship.delivered && data.flagship.delivered.S) || 0,
          F: (data.flagship.delivered && data.flagship.delivered.F) || 0,
          T: (data.flagship.delivered && data.flagship.delivered.T) || 0,
          Z: (data.flagship.delivered && data.flagship.delivered.Z) || 0,
        },
        totalDelivered: data.flagship.totalDelivered || 0,
        totalTarget: Number.isFinite(data.flagship.totalTarget) ? data.flagship.totalTarget : fTarget * 4,
        completedAtTime: data.flagship.completedAtTime || null,
        peakTeuPerMin: data.flagship.peakTeuPerMin || 0,
        tideTimer: Number.isFinite(data.flagship.tideTimer) ? data.flagship.tideTimer : tideSec,
        tideMaxTimer: Number.isFinite(data.flagship.tideMaxTimer) ? data.flagship.tideMaxTimer : tideSec,
        inDemurrage: Boolean(data.flagship.inDemurrage),
        demurrageSec: Number.isFinite(data.flagship.demurrageSec) ? data.flagship.demurrageSec : 0,
        sRank: Boolean(data.flagship.sRank),
        departing: Boolean(data.flagship.departing),
        departTimer: Number.isFinite(data.flagship.departTimer) ? data.flagship.departTimer : 0,
      };
    }
    this.foreman = Foreman.fromJSON(data.foreman);
    this.roadNetwork.loadFromJSON(data.roadNetwork);
    this.world.loadFromJSON(data.world);
    this.world.flagshipActive = Boolean(this.flagship.active);
    this.world.rng = this.rng;
    this.fleet.loadFromJSON(data.fleet);
    this.applyBlueprintBonuses();
    if (!this.contract) this.assignNextContract();
    this.events = [];
    this.cashWindow = [];
    this.unitWindow = [];
    return true;
  }
}
