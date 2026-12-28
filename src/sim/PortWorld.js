import { MOBILE_CONFIG, rectCenter, rectContains } from '../config.js';

/**
 * PortWorld manages berths, ships, 4-bin sorting warehouse, truck bays,
 * freight rail terminal, denomination-merged cash bills, and 18 walk-on pads.
 * Strictly DOM-free.
 */
export class PortWorld {
  constructor(rng) {
    this.rng = rng;
    this.reset(rng);
  }

  reset(rng = this.rng) {
    this.rng = rng;
    this.nextCargoId = 1;
    this.nextShipId = 1;
    this.nextBillId = 1;
    this.warehouseUnlocked = false;
    this.railUnlocked = false;
    this.containerized = false;
    this.autoBankUnlocked = false;
    this.autoBankTimer = MOBILE_CONFIG.PAYOUTS.AUTO_BANK_INTERVAL;
    this.priorityLetter = null;
    this.conveyorUnlocked = false;
    this.conveyorAccum = 0;
    this.towRigUnlocked = false;
    this.flagshipActive = false;
    this.shipSpawnTimer = 1.0;
    this.leftoverPackTimer = 0;

    this.berths = MOBILE_CONFIG.BERTHS.map((cfg) => ({
      id: cfg.id,
      unlocked: cfg.unlockedByDefault,
      hasWinch: false,
      hasGantry: false,
      ship: null,
      staging: [],
      unloadAccum: 0,
      dockDelay: 0,
    }));

    this.shipQueue = [];
    this.bins = { S: [], F: [], T: [], Z: [] };

    this.truckBays = MOBILE_CONFIG.TRUCK_BAYS.map((cfg) => ({
      id: cfg.id,
      unlocked: cfg.unlockedByDefault,
      order: null,
      respawnTimer: 0,
    }));

    this.railTrain = null;
    this.railRespawnTimer = 0;
    this.cashBills = [];
    this.pads = MOBILE_CONFIG.UPGRADE_PADS.map((cfg) => ({
      id: cfg.id,
      label: cfg.label,
      x: cfg.x,
      y: cfg.y,
      w: cfg.w,
      h: cfg.h,
      cost: cfg.cost,
      costs: cfg.costs ? cfg.costs.slice() : null,
      maxLevel: cfg.maxLevel || 1,
      level: 0,
      prereq: cfg.prereq,
      paid: 0,
      dwell: 0,
      purchased: false,
    }));

    this.stats = {
      shipsServed: 0,
      giantShipsServed: 0,
      trucksDispatched: 0,
      trucksSpawned: 0,
      rushCompleted: 0,
      trainsDispatched: 0,
      trainsSpawned: 0,
      expressTrainsCompleted: 0,
      vipDelivered: 0,
      vipMissed: 0,
      demurragePaid: 0,
      cratesPacked: 0,
      conveyorMoved: 0,
      stallsRescued: 0,
      warehouseSorted: 0,
      teuDelivered: 0,
    };

    // Starter orders + docked ship + starter crates for instant first-5s action
    for (let i = 0; i < this.truckBays.length; i += 1) {
      if (this.truckBays[i].unlocked) {
        this.spawnTruckOrder(this.truckBays[i], i === 0 ? ['S', 'S', 'F', 'T'] : null);
      }
    }

    this.shipSpawnTimer = 18.0;
    const starterShip = this.createShip('CRATE_SHIP', ['S', 'F', 'T', 'Z', 'S', 'T']);
    this.berths[0].ship = starterShip;
    const starterLetters = ['S', 'S', 'F', 'T'];
    for (let i = 0; i < starterLetters.length; i += 1) {
      this.berths[0].staging.push(this.createCargo(starterLetters[i], 'CRATE', false));
    }
  }

  getPad(id) {
    return this.pads.find((p) => p.id === id) || null;
  }

  isPadUnlocked(pad) {
    if (!pad || pad.purchased) return false;
    if (!pad.prereq) return true;
    const pre = this.getPad(pad.prereq);
    return Boolean(pre && (pre.purchased || pre.level > 0));
  }

  getCurrentPadCost(pad) {
    if (pad.costs && pad.level < pad.costs.length) return pad.costs[pad.level];
    return pad.cost;
  }

  getSolidObstacles() {
    const out = [];
    if (this.warehouseUnlocked) {
      for (let i = 0; i < MOBILE_CONFIG.WAREHOUSE.pillars.length; i += 1) {
        out.push(MOBILE_CONFIG.WAREHOUSE.pillars[i]);
      }
    }
    for (let i = 0; i < this.truckBays.length; i += 1) {
      if (this.truckBays[i].unlocked) {
        out.push(MOBILE_CONFIG.TRUCK_BAYS[i].truckRect);
      }
    }
    if (this.railUnlocked) {
      out.push(MOBILE_CONFIG.RAIL_TERMINAL.trackRect);
    }
    if (this.flagshipActive) {
      out.push(MOBILE_CONFIG.ENDGAME.FLAGSHIP_QUAY.hullRect);
    }
    return out;
  }

  createCargo(letter, kind = 'CRATE', vip = false) {
    return {
      id: this.nextCargoId++,
      letter,
      kind,
      vip: Boolean(vip),
      vipTimer: vip ? MOBILE_CONFIG.PAYOUTS.VIP_TIME_LIMIT : 0,
    };
  }

  getActiveDemandCounts() {
    const counts = { S: 0, F: 0, T: 0, Z: 0 };
    for (let i = 0; i < this.truckBays.length; i += 1) {
      const order = this.truckBays[i].order;
      if (!order) continue;
      for (let s = 0; s < order.slots.length; s += 1) {
        if (!order.slots[s].filled) {
          counts[order.slots[s].letter] += 1;
        }
      }
    }
    if (this.railTrain) {
      for (let s = 0; s < this.railTrain.slots.length; s += 1) {
        if (!this.railTrain.slots[s].filled) {
          counts[this.railTrain.slots[s].letter] += 1;
        }
      }
    }
    return counts;
  }

  pickWeightedLetter(demandBias = 0.55) {
    const keys = MOBILE_CONFIG.CARGO_KEYS;
    const demand = this.getActiveDemandCounts();
    const totalDemand = demand.S + demand.F + demand.T + demand.Z;
    if (totalDemand > 0 && this.rng() < demandBias) {
      let r = this.rng() * totalDemand;
      for (let i = 0; i < keys.length; i += 1) {
        r -= demand[keys[i]];
        if (r <= 0) return keys[i];
      }
    }
    return keys[Math.floor(this.rng() * keys.length)];
  }

  createShip(type, forcedLetters = null, forcedSkewLetter = null, charterMods = null) {
    const cfg = MOBILE_CONFIG.SHIPS[type] || MOBILE_CONFIG.SHIPS.CRATE_SHIP;
    const count = forcedLetters
      ? forcedLetters.length
      : cfg.minUnits + Math.floor(this.rng() * (cfg.maxUnits - cfg.minUnits + 1));
    const skewChance = (charterMods && Number.isFinite(charterMods.skewChance))
      ? charterMods.skewChance
      : MOBILE_CONFIG.ENDGAME.SKEWED_SHIP_CHANCE;
    let skewLetter = forcedSkewLetter || null;
    if (!skewLetter && !forcedLetters && type === 'GIANT_SHIP' && this.rng() < skewChance) {
      const keys = MOBILE_CONFIG.CARGO_KEYS;
      skewLetter = keys[Math.floor(this.rng() * keys.length)];
    }
    const vipMult = (charterMods && Number.isFinite(charterMods.vipMult)) ? charterMods.vipMult : 1.0;
    const vipChance = Math.min(0.45, cfg.vipChance * vipMult);
    const otherKeys = skewLetter ? MOBILE_CONFIG.CARGO_KEYS.filter((k) => k !== skewLetter) : null;
    const hold = [];
    for (let i = 0; i < count; i += 1) {
      let letter;
      if (forcedLetters) {
        letter = forcedLetters[i];
      } else if (skewLetter) {
        letter = this.rng() < MOBILE_CONFIG.ENDGAME.SKEWED_SHIP_RATIO
          ? skewLetter
          : otherKeys[Math.floor(this.rng() * otherKeys.length)];
      } else {
        letter = this.pickWeightedLetter(0.5);
      }
      const vip = !forcedLetters && this.warehouseUnlocked && this.rng() < vipChance;
      hold.push(this.createCargo(letter, cfg.kind, vip));
    }
    const id = this.nextShipId++;
    const prefix = type === 'GIANT_SHIP' ? 'MEGA-' : type === 'FEEDER_SHIP' ? 'FDR-' : 'MS-';
    return {
      id,
      name: `${prefix}${String(id).padStart(2, '0')}`,
      type,
      kind: cfg.kind,
      hold,
      initialCount: count,
      patience: cfg.patience,
      maxPatience: cfg.patience,
      demurragePerSec: cfg.demurragePerSec,
      demurrageSec: 0,
      inDemurrage: false,
      unloadingStalled: false,
      skewLetter,
    };
  }

  spawnTruckOrder(bay, forcedLetters = null, forceRush = false) {
    const isSemi = this.containerized;
    const pCfg = isSemi ? MOBILE_CONFIG.PAYOUTS.SEMI_TRUCK : MOBILE_CONFIG.PAYOUTS.PICKUP_TRUCK;
    const eCfg = MOBILE_CONFIG.ENDGAME;
    if (!forcedLetters) {
      this.stats.trucksSpawned = (this.stats.trucksSpawned || 0) + 1;
    }
    const isRush = Boolean(forceRush) || (
      !forcedLetters
      && this.stats.trucksSpawned >= eCfg.RUSH_MIN_TRUCKS
      && (this.stats.trucksSpawned % eCfg.RUSH_EVERY_TRUCKS === 0)
    );
    const slotCount = forcedLetters ? forcedLetters.length : pCfg.slots;
    const rushLetter = isRush ? MOBILE_CONFIG.CARGO_KEYS[Math.floor(this.rng() * 4)] : null;
    const slots = [];
    for (let i = 0; i < slotCount; i += 1) {
      const letter = forcedLetters
        ? forcedLetters[i]
        : (isRush ? rushLetter : MOBILE_CONFIG.CARGO_KEYS[Math.floor(this.rng() * 4)]);
      slots.push({ letter, filled: false });
    }
    bay.order = {
      id: this.nextCargoId++,
      kind: pCfg.kind,
      perUnit: pCfg.perUnit,
      bonus: pCfg.bonus,
      slots,
      isSemi,
      isRush,
      rushTimer: isRush ? eCfg.RUSH_DURATION : 0,
      rushMaxTimer: isRush ? eCfg.RUSH_DURATION : 0,
      rushMultiplier: isRush ? eCfg.RUSH_PAYOUT_MULT : 1.0,
    };
    bay.respawnTimer = 0;
  }

  spawnRailTrain(forcedSlotCount = null, forceGolden = false, emitEvent = null, charterMods = null) {
    const pCfg = MOBILE_CONFIG.PAYOUTS.FREIGHT_TRAIN;
    const eCfg = MOBILE_CONFIG.ENDGAME;
    const count = forcedSlotCount
      || pCfg.minSlots + Math.floor(this.rng() * (pCfg.maxSlots - pCfg.minSlots + 1));
    const slots = [];
    for (let i = 0; i < count; i += 1) {
      slots.push({ letter: MOBILE_CONFIG.CARGO_KEYS[Math.floor(this.rng() * 4)], filled: false });
    }
    this.stats.trainsSpawned = (this.stats.trainsSpawned || 0) + 1;
    const isGolden = Boolean(forceGolden)
      || Boolean(charterMods && charterMods.allTrainsGolden)
      || (this.stats.trainsSpawned % eCfg.GOLDEN_EXPRESS_EVERY === 0);
    this.railTrain = {
      id: this.nextCargoId++,
      kind: 'TEU',
      perUnit: pCfg.perUnit,
      bonus: pCfg.bonus,
      slots,
      isGoldenExpress: isGolden,
      expressTimer: isGolden ? eCfg.GOLDEN_EXPRESS_TIME : 0,
      expressMaxTimer: isGolden ? eCfg.GOLDEN_EXPRESS_TIME : 0,
      expressMultiplier: isGolden ? eCfg.GOLDEN_EXPRESS_MULT : 1.0,
    };
    this.railRespawnTimer = 0;
    if (isGolden && emitEvent) {
      emitEvent({ type: 'express_train_arrived', slots: count });
    }
  }

  returnCargoToBerthZero(item) {
    this.berths[0].staging.push(item);
  }

  depositIntoWarehouse(item) {
    if (!this.warehouseUnlocked) return false;
    const bin = this.bins[item.letter];
    const cap = item.kind === 'TEU'
      ? MOBILE_CONFIG.WAREHOUSE.maxTeuPerBin
      : MOBILE_CONFIG.WAREHOUSE.maxCratesPerBin;
    if (!bin || bin.length >= cap) return false;
    bin.push(item);
    this.stats.warehouseSorted = (this.stats.warehouseSorted || 0) + 1;
    return true;
  }

  canOrderAccept(order, item) {
    if (!order || !item) return false;
    if (order.kind === 'TEU' && item.kind !== 'TEU') return false;
    for (let i = 0; i < order.slots.length; i += 1) {
      const s = order.slots[i];
      if (!s.filled && s.letter === item.letter) return true;
    }
    return false;
  }

  getEarlyLaunchPreview(order) {
    if (!order) return { filled: 0, total: 0, earlyBonus: 0, fullBonus: 0 };
    const mult = order.expressMultiplier || 1;
    const total = order.slots.length;
    let filled = 0;
    for (let i = 0; i < total; i += 1) {
      if (order.slots[i].filled) filled += 1;
    }
    const scaledFull = Math.round(order.bonus * mult);
    if (filled >= total && total > 0) {
      return { filled, total, earlyBonus: scaledFull, fullBonus: scaledFull };
    }
    const earlyBonus = total > 0
      ? Math.round(scaledFull * MOBILE_CONFIG.PAYOUTS.EARLY_LAUNCH_BONUS_FACTOR * (filled / total))
      : 0;
    return { filled, total, earlyBonus, fullBonus: scaledFull };
  }

  deliverToTruckBay(bay, item, emitEvent, payoutMult = 1, byForeman = false) {
    const order = bay.order;
    if (!order || !this.canOrderAccept(order, item)) return 0;
    if (order.kind === 'TEU' && item.kind !== 'TEU') return 0;
    let filledCount = 0;
    if (order.kind === 'CRATE' && item.kind === 'TEU') {
      for (let i = 0; i < order.slots.length; i += 1) {
        if (!order.slots[i].filled && order.slots[i].letter === item.letter) {
          order.slots[i].filled = true;
          filledCount += 1;
        }
      }
    } else {
      for (let i = 0; i < order.slots.length; i += 1) {
        if (!order.slots[i].filled && order.slots[i].letter === item.letter) {
          order.slots[i].filled = true;
          filledCount = 1;
          break;
        }
      }
    }
    if (filledCount === 0) return 0;

    const loadCenter = rectCenter(MOBILE_CONFIG.TRUCK_BAYS[bay.id].loadingPad);
    if (item.kind === 'TEU') this.stats.teuDelivered = (this.stats.teuDelivered || 0) + 1;
    const instantReward = Math.round(filledCount * order.perUnit * payoutMult);
    emitEvent({
      type: 'item_loaded',
      amount: instantReward,
      bayId: bay.id,
      letter: item.letter,
      kind: item.kind,
      x: loadCenter.x,
      y: loadCenter.y,
    });

    if (item.vip) {
      this.stats.vipDelivered += 1;
      const padCfg = MOBILE_CONFIG.TRUCK_BAYS[bay.id].cashPad;
      const c = rectCenter(padCfg);
      const vipAmt = Math.round(MOBILE_CONFIG.PAYOUTS.VIP_BONUS * (byForeman ? 2 : 1) * payoutMult);
      this.spawnCash(c.x, c.y, vipAmt, `bay_${bay.id}`);
      emitEvent({ type: 'vip_delivered', bonus: vipAmt, byForeman: Boolean(byForeman) });
    }

    const done = order.slots.every((s) => s.filled);
    if (done) {
      const rushMult = order.isRush ? (order.rushMultiplier || 1) : 1;
      const bonus = Math.round(order.bonus * rushMult * payoutMult);
      const padCfg = MOBILE_CONFIG.TRUCK_BAYS[bay.id].cashPad;
      const c = rectCenter(padCfg);
      this.spawnCash(c.x, c.y, bonus, `bay_${bay.id}`);
      this.stats.trucksDispatched += 1;
      if (order.isRush) this.stats.rushCompleted = (this.stats.rushCompleted || 0) + 1;
      const wasRush = Boolean(order.isRush);
      bay.order = null;
      bay.respawnTimer = order.isSemi
        ? MOBILE_CONFIG.PAYOUTS.SEMI_TRUCK.respawnSec
        : MOBILE_CONFIG.PAYOUTS.PICKUP_TRUCK.respawnSec;
      emitEvent({ type: 'truck_dispatched', bayId: bay.id, amount: bonus, early: false, rush: wasRush });
    }
    return instantReward;
  }

  deliverToRail(item, emitEvent, payoutMult = 1, byForeman = false) {
    const train = this.railTrain;
    if (!train || !this.canOrderAccept(train, item)) return 0;
    if (item.kind !== 'TEU') return 0;
    let filled = false;
    for (let i = 0; i < train.slots.length; i += 1) {
      if (!train.slots[i].filled && train.slots[i].letter === item.letter) {
        train.slots[i].filled = true;
        filled = true;
        break;
      }
    }
    if (!filled) return 0;

    const totalMult = payoutMult * (train.expressMultiplier || 1);
    const loadCenter = rectCenter(MOBILE_CONFIG.RAIL_TERMINAL.loadingPad);
    this.stats.teuDelivered = (this.stats.teuDelivered || 0) + 1;
    const instantReward = Math.round(train.perUnit * totalMult);
    emitEvent({
      type: 'item_loaded',
      amount: instantReward,
      letter: item.letter,
      kind: 'TEU',
      x: loadCenter.x,
      y: loadCenter.y,
    });

    if (item.vip) {
      this.stats.vipDelivered += 1;
      const c = rectCenter(MOBILE_CONFIG.RAIL_TERMINAL.cashPad);
      const vipAmt = Math.round(MOBILE_CONFIG.PAYOUTS.VIP_BONUS * (byForeman ? 2 : 1) * payoutMult);
      this.spawnCash(c.x, c.y, vipAmt, 'rail');
      emitEvent({ type: 'vip_delivered', bonus: vipAmt, byForeman: Boolean(byForeman) });
    }

    if (train.slots.every((s) => s.filled)) {
      const bonus = Math.round(train.bonus * totalMult);
      const c = rectCenter(MOBILE_CONFIG.RAIL_TERMINAL.cashPad);
      this.spawnCash(c.x, c.y, bonus, 'rail');
      this.stats.trainsDispatched += 1;
      if (train.isGoldenExpress) this.stats.expressTrainsCompleted = (this.stats.expressTrainsCompleted || 0) + 1;
      this.railTrain = null;
      this.railRespawnTimer = MOBILE_CONFIG.PAYOUTS.FREIGHT_TRAIN.respawnSec;
      emitEvent({ type: 'train_dispatched', amount: bonus, early: false, golden: Boolean(train.isGoldenExpress) });
    }
    return instantReward;
  }

  launchTruckBayEarly(bayId, emitEvent, payoutMult = 1) {
    const bay = this.truckBays[bayId];
    if (!bay || !bay.unlocked || !bay.order) return { ok: false, payout: 0, filled: 0, total: 0 };
    const preview = this.getEarlyLaunchPreview(bay.order);
    const payout = Math.round(preview.earlyBonus * payoutMult);
    const isSemi = bay.order.isSemi;
    if (preview.filled > 0) this.stats.trucksDispatched += 1;
    bay.order = null;
    bay.respawnTimer = isSemi
      ? MOBILE_CONFIG.PAYOUTS.SEMI_TRUCK.respawnSec
      : MOBILE_CONFIG.PAYOUTS.PICKUP_TRUCK.respawnSec;
    emitEvent({ type: 'truck_dispatched', bayId: bay.id, amount: payout, early: true });
    return { ok: true, payout, filled: preview.filled, total: preview.total };
  }

  launchRailTrainEarly(emitEvent, payoutMult = 1) {
    if (!this.railUnlocked || !this.railTrain) return { ok: false, payout: 0, filled: 0, total: 0 };
    const preview = this.getEarlyLaunchPreview(this.railTrain);
    const payout = Math.round(preview.earlyBonus * payoutMult);
    if (preview.filled > 0) this.stats.trainsDispatched += 1;
    this.railTrain = null;
    this.railRespawnTimer = MOBILE_CONFIG.PAYOUTS.FREIGHT_TRAIN.respawnSec;
    emitEvent({ type: 'train_dispatched', amount: payout, early: true });
    return { ok: true, payout, filled: preview.filled, total: preview.total };
  }

  spawnCash(x, y, amount, padId) {
    let remaining = Math.round(amount);
    if (remaining <= 0) return;
    const denoms = [1000, 250, 50, 20];
    while (remaining > 0) {
      let piece = remaining;
      for (let i = 0; i < denoms.length; i += 1) {
        if (remaining >= denoms[i]) {
          piece = denoms[i];
          break;
        }
      }
      remaining -= piece;
      const ox = (this.rng() - 0.5) * 26;
      const oy = (this.rng() - 0.5) * 18;
      this.cashBills.push({
        id: this.nextBillId++,
        x: x + ox,
        y: y + oy,
        value: piece,
        padId,
      });
    }
    this.enforceCashBillCap();
  }

  enforceCashBillCap() {
    const maxBills = MOBILE_CONFIG.MAX_CASH_BILLS;
    while (this.cashBills.length > maxBills) {
      // Merge two bills on the same pad first; fallback to last two
      let merged = false;
      for (let i = this.cashBills.length - 1; i > 0; i -= 1) {
        const a = this.cashBills[i];
        for (let j = i - 1; j >= 0; j -= 1) {
          if (this.cashBills[j].padId === a.padId) {
            this.cashBills[j].value += a.value;
            this.cashBills[j].x = (this.cashBills[j].x + a.x) * 0.5;
            this.cashBills[j].y = (this.cashBills[j].y + a.y) * 0.5;
            this.cashBills.splice(i, 1);
            merged = true;
            break;
          }
        }
        if (merged) break;
      }
      if (!merged) {
        const tail = this.cashBills.pop();
        this.cashBills[this.cashBills.length - 1].value += tail.value;
      }
    }
  }

  collectNearbyCash(x, y, radius) {
    const rSq = radius * radius;
    let total = 0;
    for (let i = this.cashBills.length - 1; i >= 0; i -= 1) {
      const b = this.cashBills[i];
      const dx = b.x - x;
      const dy = b.y - y;
      if (dx * dx + dy * dy <= rSq) {
        total += b.value;
        this.cashBills.splice(i, 1);
      }
    }
    return total;
  }

  sweepAllCash() {
    let total = 0;
    for (let i = 0; i < this.cashBills.length; i += 1) {
      total += this.cashBills[i].value;
    }
    this.cashBills.length = 0;
    return total;
  }

  packWarehouseCrates() {
    if (!this.containerized) return;
    const needed = MOBILE_CONFIG.CRATES_PER_TEU;
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
      const L = MOBILE_CONFIG.CARGO_KEYS[i];
      const bin = this.bins[L];
      let crateCount = 0;
      for (let j = 0; j < bin.length; j += 1) {
        if (bin[j].kind === 'CRATE') crateCount += 1;
      }
      while (crateCount >= needed) {
        let removed = 0;
        let hasVip = false;
        for (let j = bin.length - 1; j >= 0 && removed < needed; j -= 1) {
          if (bin[j].kind === 'CRATE') {
            if (bin[j].vip) hasVip = true;
            bin.splice(j, 1);
            removed += 1;
          }
        }
        bin.push(this.createCargo(L, 'TEU', hasVip));
        this.stats.cratesPacked += needed;
        crateCount -= needed;
      }
    }
  }

  convertLeftoverCrates() {
    if (!this.containerized) return;
    const hasCrateTruck = this.truckBays.some((b) => b.unlocked && b.order && b.order.kind === 'CRATE');
    if (hasCrateTruck) return;
    for (let i = 0; i < this.berths.length; i += 1) {
      const st = this.berths[i].staging;
      for (let j = 0; j < st.length; j += 1) {
        if (st[j].kind === 'CRATE') st[j].kind = 'TEU';
      }
    }
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
      const bin = this.bins[MOBILE_CONFIG.CARGO_KEYS[i]];
      for (let j = 0; j < bin.length; j += 1) {
        if (bin[j].kind === 'CRATE') bin[j].kind = 'TEU';
      }
    }
  }

  updateVipTimers(dt, emitEvent) {
    let penalty = 0;
    const tickList = (arr) => {
      for (let i = 0; i < arr.length; i += 1) {
        const c = arr[i];
        if (!c.vip) continue;
        c.vipTimer -= dt;
        if (c.vipTimer <= 0) {
          c.vip = false;
          c.vipTimer = 0;
          penalty += MOBILE_CONFIG.PAYOUTS.VIP_MISS_PENALTY;
          this.stats.vipMissed += 1;
          emitEvent({ type: 'vip_missed', penalty: MOBILE_CONFIG.PAYOUTS.VIP_MISS_PENALTY });
        }
      }
    };
    for (let i = 0; i < this.berths.length; i += 1) tickList(this.berths[i].staging);
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) tickList(this.bins[MOBILE_CONFIG.CARGO_KEYS[i]]);
    return penalty;
  }

  getPortCargoCount() {
    let total = 0;
    for (let i = 0; i < this.berths.length; i += 1) {
      const b = this.berths[i];
      if (!b.unlocked) continue;
      total += b.staging.length + (b.ship ? b.ship.hold.length : 0);
    }
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
      total += this.bins[MOBILE_CONFIG.CARGO_KEYS[i]].length;
    }
    return total;
  }

  updateShipsAndBerths(dt, foreman, emitEvent, craneSpeedMult = 1, charterMods = null) {
    const sCfg = MOBILE_CONFIG.SHIPS;
    const giantUnlocked = this.berths[2].unlocked && this.containerized;
    const isAct2 = !this.containerized && (this.berths[1].unlocked || this.warehouseUnlocked);
    const maxQueue = giantUnlocked
      ? sCfg.MAX_QUEUE_ACT4
      : this.containerized
        ? sCfg.MAX_QUEUE_ACT3
        : isAct2
          ? sCfg.MAX_QUEUE_ACT2
          : sCfg.MAX_QUEUE_ACT1;
    const spawnInterval = giantUnlocked
      ? sCfg.SPAWN_INTERVAL_ACT4
      : this.containerized
        ? sCfg.SPAWN_INTERVAL_ACT3
        : isAct2
          ? sCfg.SPAWN_INTERVAL_ACT2
          : sCfg.SPAWN_INTERVAL_ACT1;
    const dockRespawnDelay = giantUnlocked
      ? sCfg.DOCK_RESPAWN_ACT4
      : sCfg.DOCK_RESPAWN_SEC;
    const trainRespawnSec = (charterMods && Number.isFinite(charterMods.trainRespawnSec))
      ? charterMods.trainRespawnSec
      : MOBILE_CONFIG.PAYOUTS.FREIGHT_TRAIN.respawnSec;

    let unlockedBerths = 0;
    let anyEmptyBerth = false;
    for (let i = 0; i < this.berths.length; i += 1) {
      if (this.berths[i].unlocked) {
        unlockedBerths += 1;
        if (!this.berths[i].ship) anyEmptyBerth = true;
      }
    }
    const cargoCapForThrottle = (this.containerized ? 26 : 16) * Math.max(1, unlockedBerths);
    const throttled = !giantUnlocked && !anyEmptyBerth && this.getPortCargoCount() >= cargoCapForThrottle;

    // Keep offshore ship queue calmly paced to match truck throughput
    this.shipSpawnTimer -= dt;
    if (!throttled && this.shipSpawnTimer <= 0 && this.shipQueue.length < maxQueue) {
      let shipType = 'CRATE_SHIP';
      if (giantUnlocked) {
        shipType = 'GIANT_SHIP';
      } else if (this.containerized) {
        shipType = 'FEEDER_SHIP';
      }
      this.shipQueue.push(this.createShip(shipType, null, null, charterMods));
      this.shipSpawnTimer = spawnInterval;
    }

    let demurrageDrain = 0;
    for (let i = 0; i < this.berths.length; i += 1) {
      const berth = this.berths[i];
      if (!berth.unlocked) continue;
      const bCfg = MOBILE_CONFIG.BERTHS[i];

      if (!berth.ship) {
        berth.dockDelay -= dt;
        if (berth.dockDelay <= 0 && this.shipQueue.length > 0) {
          // Deep-water berth prefers Giant Ships when available
          let idx = 0;
          if (bCfg.deepWater) {
            const gIdx = this.shipQueue.findIndex((s) => s.type === 'GIANT_SHIP');
            if (gIdx >= 0) idx = gIdx;
          }
          berth.ship = this.shipQueue.splice(idx, 1)[0];
          berth.unloadAccum = 0;
          emitEvent({
            type: 'ship_docked',
            berthId: i,
            shipName: berth.ship.name,
            shipType: berth.ship.type,
            skewLetter: berth.ship.skewLetter || null,
          });
        }
        continue;
      }

      const ship = berth.ship;
      if (ship.hold.length === 0) {
        this.stats.shipsServed += 1;
        if (ship.type === 'GIANT_SHIP') this.stats.giantShipsServed += 1;
        emitEvent({ type: 'ship_departed', berthId: i, shipName: ship.name, shipType: ship.type });
        berth.ship = null;
        berth.dockDelay = dockRespawnDelay;
        continue;
      }

      const cap = ship.kind === 'TEU' ? bCfg.maxTeu : bCfg.maxCrates;
      const stalled = berth.staging.length >= cap;
      ship.unloadingStalled = stalled;

      // Patience drains 1.5x faster if staging pad is full; demurrage doubles after 20s overdue
      ship.patience -= dt * (stalled ? 1.5 : 1.0);
      if (ship.patience <= 0) {
        ship.patience = 0;
        ship.inDemurrage = true;
        ship.demurrageSec = (ship.demurrageSec || 0) + dt;
        const escMult = ship.demurrageSec >= sCfg.DEMURRAGE_ESCALATE_SEC ? 2.0 : 1.0;
        const drain = ship.demurragePerSec * escMult * dt;
        demurrageDrain += drain;
        this.stats.demurragePaid += drain;
      }

      if (!stalled) {
        const foremanHelping = foreman && rectContains(bCfg.gangplankZone, foreman.x, foreman.y, foreman.radius * 0.6);
        let rate = 0;
        if (ship.kind === 'TEU') {
          rate = berth.hasGantry ? bCfg.gantryTeuRate : bCfg.winchRate * 0.7;
        } else {
          rate = bCfg.baseUnloadRate + (berth.hasWinch ? bCfg.winchRate : 0);
        }
        if (foremanHelping) rate += MOBILE_CONFIG.FOREMAN.gangplankBoostRate;
        rate *= craneSpeedMult;

        berth.unloadAccum += rate * dt;
        while (berth.unloadAccum >= 1 && ship.hold.length > 0 && berth.staging.length < cap) {
          berth.unloadAccum -= 1;
          berth.staging.push(ship.hold.pop());
        }
      }
    }

    // Also tick offshore queue patience mildly so ships cannot wait forever unnoticed
    for (let i = 0; i < this.shipQueue.length; i += 1) {
      const s = this.shipQueue[i];
      s.patience -= dt * 0.35;
      if (s.patience <= 0) {
        s.patience = 0;
        s.inDemurrage = true;
        s.demurrageSec = (s.demurrageSec || 0) + dt;
        const drain = s.demurragePerSec * 0.5 * dt;
        demurrageDrain += drain;
        this.stats.demurragePaid += drain;
      }
    }

    // Truck bay Rush timers & respawns
    for (let i = 0; i < this.truckBays.length; i += 1) {
      const bay = this.truckBays[i];
      if (!bay.unlocked) continue;
      if (bay.order) {
        if (bay.order.isRush) {
          bay.order.rushTimer -= dt;
          if (bay.order.rushTimer <= 0) {
            bay.order.isRush = false;
            bay.order.rushTimer = 0;
            bay.order.rushMultiplier = 1.0;
          }
        }
        continue;
      }
      bay.respawnTimer -= dt;
      if (bay.respawnTimer <= 0) this.spawnTruckOrder(bay);
    }

    // Rail terminal timer & respawns (Golden Express departure whistle!)
    if (this.railUnlocked && this.railTrain && this.railTrain.isGoldenExpress) {
      this.railTrain.expressTimer -= dt;
      if (this.railTrain.expressTimer <= 0) {
        this.railTrain = null;
        this.railRespawnTimer = trainRespawnSec;
        emitEvent({ type: 'express_missed' });
      }
    } else if (this.railUnlocked && !this.railTrain) {
      this.railRespawnTimer -= dt;
      if (this.railRespawnTimer <= 0) this.spawnRailTrain(null, false, emitEvent, charterMods);
    }

    // Warehouse container packing & leftover crate conversion
    if (this.containerized) {
      this.packWarehouseCrates();
      this.leftoverPackTimer += dt;
      if (this.leftoverPackTimer >= 6.0) {
        this.leftoverPackTimer = 0;
        this.convertLeftoverCrates();
      }
    }

    return demurrageDrain;
  }

  updateConveyor(dt, emitEvent, speedMult = 1, payoutMult = 1) {
    if (!this.conveyorUnlocked || !this.warehouseUnlocked || !this.railUnlocked || !this.railTrain) return;
    this.conveyorAccum = Math.min(3, this.conveyorAccum + MOBILE_CONFIG.ENDGAME.CONVEYOR_TEU_PER_SEC * speedMult * dt);
    const keys = MOBILE_CONFIG.CARGO_KEYS;

    while (this.conveyorAccum >= 1 && this.railTrain) {
      const demand = { S: 0, F: 0, T: 0, Z: 0 };
      const slots = this.railTrain.slots;
      for (let i = 0; i < slots.length; i += 1) {
        if (!slots[i].filled) demand[slots[i].letter] += 1;
      }

      let chosen = null;
      const hasTeu = (L) => this.bins[L].some((c) => c.kind === 'TEU');
      if (this.priorityLetter && demand[this.priorityLetter] > 0 && hasTeu(this.priorityLetter)) {
        chosen = this.priorityLetter;
      } else {
        let bestDemand = 0;
        for (let i = 0; i < keys.length; i += 1) {
          const L = keys[i];
          if (demand[L] > bestDemand && hasTeu(L)) {
            bestDemand = demand[L];
            chosen = L;
          }
        }
      }

      if (!chosen) {
        this.conveyorAccum = Math.min(this.conveyorAccum, 1);
        break;
      }

      const bin = this.bins[chosen];
      let idx = bin.findIndex((c) => c.kind === 'TEU' && c.vip);
      if (idx < 0) idx = bin.findIndex((c) => c.kind === 'TEU');
      if (idx < 0) {
        this.conveyorAccum = Math.min(this.conveyorAccum, 1);
        break;
      }

      const item = bin.splice(idx, 1)[0];
      this.conveyorAccum -= 1;
      this.deliverToRail(item, emitEvent, payoutMult);
      this.stats.conveyorMoved = (this.stats.conveyorMoved || 0) + 1;
      if (emitEvent) {
        emitEvent({
          type: 'conveyor_move',
          letter: chosen,
          startX: rectCenter(MOBILE_CONFIG.WAREHOUSE.chutePads[chosen]).x,
        });
      }
    }
  }

  packShipForJSON(ship) {
    if (!ship) return null;
    const hold = Array.isArray(ship.hold) ? ship.hold : [];
    const holdLetters = hold.map((c) => c.letter).join('');
    const holdVips = [];
    for (let i = 0; i < hold.length; i += 1) {
      if (hold[i].vip) {
        holdVips.push({ idx: i, t: Math.round((hold[i].vipTimer || 0) * 10) / 10 });
      }
    }
    return {
      id: ship.id,
      name: ship.name,
      type: ship.type,
      kind: ship.kind,
      holdLetters,
      holdVips,
      initialCount: ship.initialCount,
      patience: Math.round((ship.patience || 0) * 10) / 10,
      maxPatience: ship.maxPatience,
      demurragePerSec: ship.demurragePerSec,
      inDemurrage: Boolean(ship.inDemurrage),
      unloadingStalled: Boolean(ship.unloadingStalled),
      skewLetter: ship.skewLetter || null,
    };
  }

  unpackShipFromJSON(raw) {
    if (!raw) return null;
    const kind = raw.kind || 'CRATE';
    let hold = [];
    if (typeof raw.holdLetters === 'string') {
      const vipMap = new Map();
      if (Array.isArray(raw.holdVips)) {
        for (let i = 0; i < raw.holdVips.length; i += 1) {
          const v = raw.holdVips[i];
          if (v && Number.isFinite(v.idx)) vipMap.set(v.idx, Number.isFinite(v.t) ? v.t : MOBILE_CONFIG.PAYOUTS.VIP_TIME_LIMIT);
        }
      }
      hold = new Array(raw.holdLetters.length);
      for (let i = 0; i < raw.holdLetters.length; i += 1) {
        const letter = raw.holdLetters[i];
        const isVip = vipMap.has(i);
        hold[i] = {
          id: this.nextCargoId++,
          letter: MOBILE_CONFIG.CARGO_KEYS.includes(letter) ? letter : 'S',
          kind,
          vip: isVip,
          vipTimer: isVip ? vipMap.get(i) : 0,
        };
      }
    } else if (Array.isArray(raw.hold)) {
      hold = raw.hold.map((c) => ({ ...c }));
    }
    return {
      id: raw.id || this.nextShipId++,
      name: raw.name || `MS-${String(raw.id || 1).padStart(2, '0')}`,
      type: raw.type || 'CRATE_SHIP',
      kind,
      hold,
      initialCount: Number.isFinite(raw.initialCount) ? raw.initialCount : Math.max(1, hold.length),
      patience: Number.isFinite(raw.patience) ? raw.patience : MOBILE_CONFIG.SHIPS.CRATE_SHIP.patience,
      maxPatience: Number.isFinite(raw.maxPatience) ? raw.maxPatience : MOBILE_CONFIG.SHIPS.CRATE_SHIP.patience,
      demurragePerSec: Number.isFinite(raw.demurragePerSec) ? raw.demurragePerSec : 2,
      inDemurrage: Boolean(raw.inDemurrage),
      unloadingStalled: Boolean(raw.unloadingStalled),
      skewLetter: MOBILE_CONFIG.CARGO_KEYS.includes(raw.skewLetter) ? raw.skewLetter : null,
    };
  }

  packCargoList(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return '';
    // Compact token per item: letter ('S'|'F'|'T'|'Z') + kind ('c'|'t') + optional '!<vipTimer>'
    return arr.map((c) => {
      const k = c.kind === 'TEU' ? 't' : 'c';
      return c.vip ? `${c.letter}${k}!${Math.round((c.vipTimer || 0) * 10) / 10}` : `${c.letter}${k}`;
    }).join(',');
  }

  unpackCargoList(raw) {
    if (Array.isArray(raw)) return raw.map((c) => ({ ...c }));
    if (typeof raw !== 'string' || raw.length === 0) return [];
    const tokens = raw.split(',');
    const out = new Array(tokens.length);
    for (let i = 0; i < tokens.length; i += 1) {
      const tok = tokens[i];
      const letter = MOBILE_CONFIG.CARGO_KEYS.includes(tok[0]) ? tok[0] : 'S';
      const kind = tok[1] === 't' ? 'TEU' : 'CRATE';
      const bang = tok.indexOf('!');
      const vip = bang >= 0;
      const vipTimer = vip ? Math.max(0, Number(tok.slice(bang + 1)) || 0) : 0;
      out[i] = { id: this.nextCargoId++, letter, kind, vip, vipTimer };
    }
    return out;
  }

  toJSON() {
    return {
      nextCargoId: this.nextCargoId,
      nextShipId: this.nextShipId,
      nextBillId: this.nextBillId,
      warehouseUnlocked: this.warehouseUnlocked,
      railUnlocked: this.railUnlocked,
      containerized: this.containerized,
      autoBankUnlocked: this.autoBankUnlocked,
      autoBankTimer: this.autoBankTimer,
      priorityLetter: this.priorityLetter,
      conveyorUnlocked: this.conveyorUnlocked,
      conveyorAccum: this.conveyorAccum,
      towRigUnlocked: this.towRigUnlocked,
      shipSpawnTimer: this.shipSpawnTimer,
      berths: this.berths.map((b) => ({
        id: b.id,
        unlocked: b.unlocked,
        hasWinch: b.hasWinch,
        hasGantry: b.hasGantry,
        ship: this.packShipForJSON(b.ship),
        staging: this.packCargoList(b.staging),
        unloadAccum: b.unloadAccum,
        dockDelay: b.dockDelay,
      })),
      shipQueue: this.shipQueue.map((s) => this.packShipForJSON(s)),
      bins: {
        S: this.packCargoList(this.bins.S),
        F: this.packCargoList(this.bins.F),
        T: this.packCargoList(this.bins.T),
        Z: this.packCargoList(this.bins.Z),
      },
      truckBays: this.truckBays.map((b) => ({
        id: b.id,
        unlocked: b.unlocked,
        order: b.order
          ? {
            id: b.order.id,
            kind: b.order.kind,
            perUnit: b.order.perUnit,
            bonus: b.order.bonus,
            isSemi: Boolean(b.order.isSemi),
            slotsPacked: b.order.slots.map((s) => (s.filled ? s.letter.toLowerCase() : s.letter)).join(''),
            ...(b.order.isRush
              ? {
                isRush: true,
                rushTimer: b.order.rushTimer,
                rushMaxTimer: b.order.rushMaxTimer,
                rushMultiplier: b.order.rushMultiplier,
              }
              : {}),
          }
          : null,
        respawnTimer: b.respawnTimer,
      })),
      railTrain: this.railTrain
        ? {
          ...this.railTrain,
          slots: undefined,
          slotsPacked: this.railTrain.slots.map((s) => (s.filled ? s.letter.toLowerCase() : s.letter)).join(''),
        }
        : null,
      railRespawnTimer: this.railRespawnTimer,
      cashBills: this.cashBills.map((b) => ({ ...b })),
      pads: this.pads.map((p) => ({
        id: p.id,
        level: p.level,
        paid: p.paid,
        purchased: p.purchased,
      })),
      stats: { ...this.stats },
    };
  }

  loadFromJSON(data) {
    if (!data) return;
    this.nextCargoId = data.nextCargoId || 1;
    this.nextShipId = data.nextShipId || 1;
    this.nextBillId = data.nextBillId || 1;
    this.warehouseUnlocked = Boolean(data.warehouseUnlocked);
    this.railUnlocked = Boolean(data.railUnlocked);
    this.containerized = Boolean(data.containerized);
    this.autoBankUnlocked = Boolean(data.autoBankUnlocked);
    this.autoBankTimer = Number.isFinite(data.autoBankTimer) ? data.autoBankTimer : MOBILE_CONFIG.PAYOUTS.AUTO_BANK_INTERVAL;
    this.priorityLetter = MOBILE_CONFIG.CARGO_KEYS.includes(data.priorityLetter) ? data.priorityLetter : null;
    this.conveyorUnlocked = Boolean(data.conveyorUnlocked);
    this.conveyorAccum = Number.isFinite(data.conveyorAccum) ? data.conveyorAccum : 0;
    this.towRigUnlocked = Boolean(data.towRigUnlocked);
    this.shipSpawnTimer = Number.isFinite(data.shipSpawnTimer) ? data.shipSpawnTimer : 1.0;

    // Hydrate berths from MOBILE_CONFIG, merging saved mutable state by id
    const savedBerths = new Map((data.berths || []).map((b) => [b.id, b]));
    this.berths = MOBILE_CONFIG.BERTHS.map((cfg) => {
      const sb = savedBerths.get(cfg.id);
      return {
        id: cfg.id,
        unlocked: sb ? Boolean(sb.unlocked) : cfg.unlockedByDefault,
        hasWinch: sb ? Boolean(sb.hasWinch) : false,
        hasGantry: sb ? Boolean(sb.hasGantry) : false,
        ship: sb && sb.ship ? this.unpackShipFromJSON(sb.ship) : null,
        staging: sb ? this.unpackCargoList(sb.staging) : [],
        unloadAccum: sb && Number.isFinite(sb.unloadAccum) ? sb.unloadAccum : 0,
        dockDelay: sb && Number.isFinite(sb.dockDelay) ? sb.dockDelay : 0,
      };
    });

    this.shipQueue = (data.shipQueue || []).map((s) => this.unpackShipFromJSON(s)).filter(Boolean);
    this.bins = {
      S: this.unpackCargoList(data.bins && data.bins.S),
      F: this.unpackCargoList(data.bins && data.bins.F),
      T: this.unpackCargoList(data.bins && data.bins.T),
      Z: this.unpackCargoList(data.bins && data.bins.Z),
    };

    // Hydrate truck bays from MOBILE_CONFIG, merging saved mutable state by id
    const savedBays = new Map((data.truckBays || []).map((b) => [b.id, b]));
    this.truckBays = MOBILE_CONFIG.TRUCK_BAYS.map((cfg) => {
      const sb = savedBays.get(cfg.id);
      let order = null;
      if (sb && sb.order) {
        let slots = [];
        if (typeof sb.order.slotsPacked === 'string') {
          slots = sb.order.slotsPacked.split('').map((ch) => {
            const upper = ch.toUpperCase();
            return {
              letter: MOBILE_CONFIG.CARGO_KEYS.includes(upper) ? upper : 'S',
              filled: ch !== upper,
            };
          });
        } else if (Array.isArray(sb.order.slots)) {
          slots = sb.order.slots.map((s) => ({ ...s }));
        }
        const { slotsPacked: _ignored, ...rest } = sb.order;
        order = {
          ...rest,
          isRush: Boolean(rest.isRush),
          rushTimer: Number.isFinite(rest.rushTimer) ? rest.rushTimer : 0,
          rushMaxTimer: Number.isFinite(rest.rushMaxTimer) ? rest.rushMaxTimer : 0,
          rushMultiplier: Number.isFinite(rest.rushMultiplier) ? rest.rushMultiplier : 1,
          slots,
        };
      }
      return {
        id: cfg.id,
        unlocked: sb ? Boolean(sb.unlocked) : cfg.unlockedByDefault,
        order,
        respawnTimer: sb && Number.isFinite(sb.respawnTimer) ? sb.respawnTimer : 0,
      };
    });

    if (data.railTrain) {
      let slots = [];
      if (typeof data.railTrain.slotsPacked === 'string') {
        slots = data.railTrain.slotsPacked.split('').map((ch) => {
          const upper = ch.toUpperCase();
          return {
            letter: MOBILE_CONFIG.CARGO_KEYS.includes(upper) ? upper : 'S',
            filled: ch !== upper,
          };
        });
      } else if (Array.isArray(data.railTrain.slots)) {
        slots = data.railTrain.slots.map((s) => ({ ...s }));
      }
      const { slotsPacked: _ignored, ...rest } = data.railTrain;
      this.railTrain = { ...rest, slots };
    } else {
      this.railTrain = null;
    }
    this.railRespawnTimer = data.railRespawnTimer || 0;
    this.cashBills = (data.cashBills || []).map((b) => ({ ...b }));
    this.enforceCashBillCap();

    // Always hydrate pads from fresh MOBILE_CONFIG geometry/costs, merging mutable state by id
    const savedPads = new Map((data.pads || []).map((p) => [p.id, p]));
    this.pads = MOBILE_CONFIG.UPGRADE_PADS.map((cfg) => {
      const sp = savedPads.get(cfg.id);
      const maxLevel = cfg.maxLevel || 1;
      const level = sp && Number.isFinite(sp.level) ? Math.min(maxLevel, Math.max(0, sp.level)) : 0;
      const purchased = sp ? (Boolean(sp.purchased) || level >= maxLevel) : false;
      const paid = !purchased && sp && Number.isFinite(sp.paid) ? Math.max(0, sp.paid) : 0;
      return {
        id: cfg.id,
        label: cfg.label,
        x: cfg.x,
        y: cfg.y,
        w: cfg.w,
        h: cfg.h,
        cost: cfg.cost,
        costs: cfg.costs ? cfg.costs.slice() : null,
        maxLevel,
        level,
        prereq: cfg.prereq,
        paid,
        dwell: 0,
        purchased,
      };
    });

    if (data.stats) this.stats = { ...this.stats, ...data.stats };
  }
}
