import { MOBILE_CONFIG, rectCenter, rectContains } from '../config.js';

/**
 * RoadNetwork tracks mud-vs-asphalt speed multipliers and O(1) per-segment congestion.
 * Pure ES6 module with zero DOM references.
 */
export class RoadNetwork {
  constructor() {
    this.reset();
  }

  reset() {
    this.segments = MOBILE_CONFIG.ROAD_SEGMENTS.map((cfg) => ({
      id: cfg.id,
      x: cfg.x,
      y: cfg.y,
      w: cfg.w,
      h: cfg.h,
      unlockPad: cfg.unlockPad,
      capacity: cfg.capacity,
      paved: false,
      rawLoad: 0,
      density: 0,
      congestionRatio: 0,
      speedFactor: 1,
      redCongestionTime: 0,
    }));
  }

  getSegment(id) {
    return this.segments.find((s) => s.id === id) || null;
  }

  setPavedByPad(padId, paved = true) {
    for (let i = 0; i < this.segments.length; i += 1) {
      if (this.segments[i].unlockPad === padId) {
        this.segments[i].paved = paved;
      }
    }
  }

  beginStep(dt, congestionMult = 1.0) {
    const cfg = MOBILE_CONFIG.CONGESTION;
    const blend = Math.min(1, dt * cfg.smoothing);
    const mult = Number.isFinite(congestionMult) ? congestionMult : 1.0;
    for (let i = 0; i < this.segments.length; i += 1) {
      const seg = this.segments[i];
      const targetDensity = seg.rawLoad * mult;
      seg.density += (targetDensity - seg.density) * blend;
      seg.rawLoad = 0;
      seg.congestionRatio = seg.capacity > 0 ? seg.density / seg.capacity : 0;
      if (seg.density <= cfg.asphaltFullUntilDensity) {
        seg.speedFactor = 1.0;
      } else {
        const span = Math.max(0.01, cfg.asphaltFloorAtDensity - cfg.asphaltFullUntilDensity);
        const t = Math.min(1, (seg.density - cfg.asphaltFullUntilDensity) / span);
        seg.speedFactor = 1.0 - t * (1.0 - cfg.minCongestionSpeedFactor);
      }
      if (seg.paved && seg.congestionRatio >= cfg.redRatio) {
        seg.redCongestionTime += dt;
      } else {
        seg.redCongestionTime = Math.max(0, seg.redCongestionTime - dt * 1.5);
      }
    }
  }

  getSegmentAt(x, y) {
    for (let i = 0; i < this.segments.length; i += 1) {
      const s = this.segments[i];
      if (s.paved && rectContains(s, x, y)) return s;
    }
    return null;
  }

  getSpeedMultiplier(x, y, unitKind, addLoad = true) {
    if (unitKind === 'FOREMAN') {
      return this.getSegmentAt(x, y) ? MOBILE_CONFIG.FOREMAN.asphaltSpeedMultiplier : 1.0;
    }
    const unitCfg = MOBILE_CONFIG.FLEET[unitKind];
    if (!unitCfg) return 1.0;
    const seg = this.getSegmentAt(x, y);
    if (!seg) return unitCfg.mudFactor;
    if (addLoad) {
      seg.rawLoad += unitCfg.trafficWeight;
    }
    return seg.speedFactor;
  }

  getAverageCongestion() {
    let pavedCount = 0;
    let sum = 0;
    for (let i = 0; i < this.segments.length; i += 1) {
      if (this.segments[i].paved) {
        pavedCount += 1;
        sum += this.segments[i].congestionRatio;
      }
    }
    return pavedCount > 0 ? sum / pavedCount : 0;
  }

  chooseBestNorthSouthLaneX(fromX, toRail = false) {
    const west = this.getSegment('LANE_WEST');
    const east = this.getSegment('LANE_EAST');
    const spur = this.getSegment('RAIL_SPUR');
    if (toRail && spur && spur.paved) return spur.x + spur.w * 0.5;
    const cands = [];
    if (west && west.paved) cands.push(west);
    if (east && east.paved) cands.push(east);
    if (spur && spur.paved && fromX > 500) cands.push(spur);
    if (cands.length === 0) return null;
    if (cands.length === 1) return cands[0].x + cands[0].w * 0.5;
    let best = cands[0];
    let bestScore = Infinity;
    for (let i = 0; i < cands.length; i += 1) {
      const cx = cands[i].x + cands[i].w * 0.5;
      const score = Math.abs(fromX - cx) * 0.0012 + cands[i].congestionRatio * 1.4;
      if (score < bestScore) {
        bestScore = score;
        best = cands[i];
      }
    }
    return best.x + best.w * 0.5;
  }

  toJSON() {
    return this.segments.map((s) => ({ id: s.id, paved: s.paved }));
  }

  loadFromJSON(data) {
    this.reset();
    if (!Array.isArray(data)) return;
    for (let i = 0; i < data.length; i += 1) {
      const seg = this.getSegment(data[i].id);
      if (seg) seg.paved = Boolean(data[i].paved);
    }
  }
}

/**
 * FleetManager coordinates AI Porters, Forklifts, and Yard Trucks.
 * Uses smart reservation tracking and road-aware waypoint routing.
 */
export class FleetManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.nextUnitId = 1;
    this.units = [];
    this.stallCooldown = 0;
  }

  spawnUnit(kind, x = MOBILE_CONFIG.GARAGE_SPAWN.x, y = MOBILE_CONFIG.GARAGE_SPAWN.y) {
    const cfg = MOBILE_CONFIG.FLEET[kind] || MOBILE_CONFIG.FLEET.PORTER;
    const unit = {
      id: this.nextUnitId++,
      kind: cfg.kind,
      x,
      y,
      facingAngle: -Math.PI * 0.5,
      stack: [],
      state: 'IDLE',
      task: null,
      waypoints: [],
      lastSpeedFactor: 1.0,
      onRoad: false,
      idleTimer: 0,
      chosenLaneId: null,
      stalled: false,
      stallAutoTimer: 0,
      nitroTimer: 0,
      rescueTargetId: null,
    };
    this.units.push(unit);
    return unit;
  }

  getUnitCapacity(unit, kind) {
    const cfg = MOBILE_CONFIG.FLEET[unit.kind];
    return kind === 'TEU' ? cfg.teuCap : cfg.crateCap;
  }

  buildWaypoints(unit, tx, ty, roadNetwork, targetIsRail = false) {
    const pts = [];
    if (unit.kind !== 'PORTER' && Math.abs(ty - unit.y) > 110) {
      const laneX = roadNetwork.chooseBestNorthSouthLaneX(unit.x, targetIsRail);
      if (laneX !== null) {
        const northY = 340;
        const southY = 878;
        const goingSouth = ty > unit.y;
        const entryY = unit.y < 460 ? northY : unit.y > 780 ? southY : unit.y;
        const exitY = ty > 780 ? southY : ty < 430 ? northY : ty;
        pts.push({ x: laneX, y: entryY });
        if (Math.abs(exitY - entryY) > 40) {
          pts.push({ x: laneX, y: exitY });
        }
        if (goingSouth && ty > southY + 30) {
          pts.push({ x: tx, y: southY });
        } else if (!goingSouth && ty < northY - 30) {
          pts.push({ x: tx, y: northY });
        }
      }
    }
    pts.push({ x: tx, y: ty });
    return pts;
  }

  getReservedCounts() {
    const res = new Map();
    const add = (key, n = 1) => res.set(key, (res.get(key) || 0) + n);
    for (let i = 0; i < this.units.length; i += 1) {
      const t = this.units[i].task;
      if (!t) continue;
      if (t.destType === 'TRUCK') add(`bay_${t.destId}_${t.letter}`, t.qty);
      if (t.destType === 'RAIL') add(`rail_${t.letter}`, t.qty);
    }
    return res;
  }

  onPortUpgraded(upgradeKind, world, roadNetwork) {
    for (let i = 0; i < this.units.length; i += 1) {
      const unit = this.units[i];
      if (unit.kind === 'TOW_RIG' || unit.stalled) continue;
      if (upgradeKind === 'CONTAINERS' && unit.stack.length > 0) {
        for (let s = 0; s < unit.stack.length; s += 1) {
          if (unit.stack[s].kind === 'CRATE') unit.stack[s].kind = 'TEU';
        }
      }

      if (unit.state === 'TO_PICKUP' || unit.state === 'IDLE') {
        // Immediately drop obsolete pickup intent so bot adopts new Warehouse/Road/Rail/TEU rules
        unit.state = 'IDLE';
        unit.task = null;
        unit.waypoints = [];
        unit.idleTimer = 0;
        continue;
      }

      if (unit.state === 'TO_DELIVER' && unit.task && (upgradeKind === 'ROAD' || upgradeKind === 'RAIL')) {
        let dest = null;
        let isRail = false;
        if (unit.task.destType === 'RAIL' && world.railUnlocked) {
          dest = rectCenter(MOBILE_CONFIG.RAIL_TERMINAL.loadingPad);
          isRail = true;
        } else if (unit.task.destType === 'TRUCK') {
          dest = rectCenter(MOBILE_CONFIG.TRUCK_BAYS[unit.task.destId].loadingPad);
        } else if (unit.task.destType === 'WAREHOUSE' && world.warehouseUnlocked) {
          dest = rectCenter(MOBILE_CONFIG.WAREHOUSE.intakePad);
        }
        if (dest) {
          unit.waypoints = this.buildWaypoints(unit, dest.x, dest.y, roadNetwork, isRail);
        }
      }
    }
  }

  findWarehousePickup(world, letter, preferKind = null) {
    if (!world.warehouseUnlocked) return null;
    const bin = world.bins[letter];
    for (let i = bin.length - 1; i >= 0; i -= 1) {
      if (!preferKind || bin[i].kind === preferKind) {
        return { sourceType: 'WAREHOUSE', letter, kind: bin[i].kind, pos: rectCenter(MOBILE_CONFIG.WAREHOUSE.chutePads[letter]) };
      }
    }
    if (preferKind === 'CRATE') {
      for (let i = bin.length - 1; i >= 0; i -= 1) {
        if (bin[i].kind === 'TEU') {
          return { sourceType: 'WAREHOUSE', letter, kind: 'TEU', pos: rectCenter(MOBILE_CONFIG.WAREHOUSE.chutePads[letter]) };
        }
      }
    }
    return null;
  }

  findBestPickupForLetter(world, letter, preferKind = null, skipBerthId = -1, allowBerth = true) {
    const wh = this.findWarehousePickup(world, letter, preferKind);
    if (wh) return wh;
    if (!allowBerth) return null;

    let best = null;
    let bestScore = -1;
    for (let i = 0; i < world.berths.length; i += 1) {
      const b = world.berths[i];
      if (!b.unlocked || i === skipBerthId || b.staging.length === 0) continue;
      let match = b.staging.find((c) => c.letter === letter && (!preferKind || c.kind === preferKind));
      if (!match && preferKind === 'CRATE') {
        match = b.staging.find((c) => c.letter === letter && c.kind === 'TEU');
      }
      if (!match) continue;
      const score = b.staging.length + (match.vip ? 40 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = { sourceType: 'BERTH', berthId: i, letter, kind: match.kind, pos: rectCenter(MOBILE_CONFIG.BERTHS[i].stagingPad) };
      }
    }
    return best;
  }

  findBerthSweepTask(unit, world, roadNetwork) {
    if (!world.warehouseUnlocked) return false;
    let fullestIdx = -1;
    let fullestScore = -1;
    let chosenLetter = null;
    let chosenKind = null;
    const prio = world.priorityLetter;
    const demand = world.getActiveDemandCounts();
    const hasBinRoom = (c) => {
      const bCap = c.kind === 'TEU' ? MOBILE_CONFIG.WAREHOUSE.maxTeuPerBin : MOBILE_CONFIG.WAREHOUSE.maxCratesPerBin;
      return world.bins[c.letter].length < bCap;
    };
    for (let i = 0; i < world.berths.length; i += 1) {
      const b = world.berths[i];
      if (!b.unlocked || b.staging.length === 0) continue;
      let sample = null;
      let hasPrio = false;
      if (prio) {
        for (let k = b.staging.length - 1; k >= 0; k -= 1) {
          const c = b.staging[k];
          if (c.letter === prio && hasBinRoom(c)) {
            sample = c;
            hasPrio = true;
            break;
          }
        }
      }
      if (!sample) {
        let bestDemand = 0;
        let bestBinLen = Infinity;
        for (let k = b.staging.length - 1; k >= 0; k -= 1) {
          const c = b.staging[k];
          if (!hasBinRoom(c)) continue;
          const d = demand[c.letter] || 0;
          const binLen = world.bins[c.letter].length;
          if (d > bestDemand || (d > 0 && d === bestDemand && binLen < bestBinLen)) {
            bestDemand = d;
            bestBinLen = binLen;
            sample = c;
          }
        }
      }
      if (!sample) {
        for (let k = b.staging.length - 1; k >= 0; k -= 1) {
          const c = b.staging[k];
          if (hasBinRoom(c)) {
            sample = c;
            break;
          }
        }
      }
      if (!sample) continue;
      const cap = sample.kind === 'TEU' ? MOBILE_CONFIG.BERTHS[i].maxTeu : MOBILE_CONFIG.BERTHS[i].maxCrates;
      const score = (b.staging.length / cap) + (hasPrio ? 2.0 : 0);
      if (score > fullestScore) {
        fullestScore = score;
        fullestIdx = i;
        chosenLetter = sample.letter;
        chosenKind = sample.kind;
      }
    }
    if (fullestIdx < 0) return false;

    const p = rectCenter(MOBILE_CONFIG.BERTHS[fullestIdx].stagingPad);
    unit.task = {
      sourceType: 'BERTH_SWEEP',
      berthId: fullestIdx,
      destType: 'WAREHOUSE',
      destId: 0,
      letter: chosenLetter,
      kind: chosenKind,
      qty: this.getUnitCapacity(unit, chosenKind),
    };
    unit.state = 'TO_PICKUP';
    unit.waypoints = this.buildWaypoints(unit, p.x, p.y, roadNetwork, false);
    return true;
  }

  assignTask(unit, world, roadNetwork, reserved, unitIndex = 0) {
    if (unit.kind === 'TOW_RIG') return false;
    // Collect open exit demands (Rail first if unlocked & TEU available, then Truck Bays)
    const demands = [];
    const prioLetter = world.priorityLetter;
    if (world.railUnlocked && world.railTrain) {
      const counts = { S: 0, F: 0, T: 0, Z: 0 };
      for (let i = 0; i < world.railTrain.slots.length; i += 1) {
        const s = world.railTrain.slots[i];
        if (!s.filled) counts[s.letter] += 1;
      }
      for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
        const L = MOBILE_CONFIG.CARGO_KEYS[i];
        const open = counts[L] - (reserved.get(`rail_${L}`) || 0);
        if (open > 0) {
          const prio = 10 + (prioLetter === L ? 12 : 0);
          demands.push({ destType: 'RAIL', destId: 0, letter: L, kind: 'TEU', open, prio });
        }
      }
    }
    for (let i = 0; i < world.truckBays.length; i += 1) {
      const bay = world.truckBays[i];
      if (!bay.unlocked || !bay.order) continue;
      const counts = { S: 0, F: 0, T: 0, Z: 0 };
      for (let s = 0; s < bay.order.slots.length; s += 1) {
        if (!bay.order.slots[s].filled) counts[bay.order.slots[s].letter] += 1;
      }
      for (let k = 0; k < MOBILE_CONFIG.CARGO_KEYS.length; k += 1) {
        const L = MOBILE_CONFIG.CARGO_KEYS[k];
        const open = counts[L] - (reserved.get(`bay_${bay.id}_${L}`) || 0);
        if (open > 0) {
          const prio = 6 + (prioLetter === L ? 12 : 0);
          demands.push({ destType: 'TRUCK', destId: bay.id, letter: L, kind: bay.order.kind, open, prio });
        }
      }
    }
    demands.sort((a, b) => b.prio - a.prio || b.open - a.open);

    const assignFromPickup = (d, pickup) => {
      const qty = Math.min(d.open, this.getUnitCapacity(unit, pickup.kind));
      unit.task = {
        sourceType: pickup.sourceType,
        berthId: pickup.berthId,
        destType: d.destType,
        destId: d.destId,
        letter: d.letter,
        kind: pickup.kind,
        qty,
      };
      unit.state = 'TO_PICKUP';
      unit.waypoints = this.buildWaypoints(unit, pickup.pos.x, pickup.pos.y, roadNetwork, false);
      const key = d.destType === 'RAIL' ? `rail_${d.letter}` : `bay_${d.destId}_${d.letter}`;
      reserved.set(key, (reserved.get(key) || 0) + qty);
      return true;
    };

    if (world.warehouseUnlocked) {
      // Dedicated Sorter role when fleet >= 2 keeps piers feeding the 4-bin Warehouse continuously
      if (this.units.length >= 2 && unitIndex % 3 === 0) {
        if (this.findBerthSweepTask(unit, world, roadNetwork)) return true;
      }

      // Priority 1: Pull strictly from 4-bin Warehouse chutes -> Truck/Rail
      for (let i = 0; i < demands.length; i += 1) {
        const d = demands[i];
        const wh = this.findWarehousePickup(world, d.letter, d.kind);
        if (wh) return assignFromPickup(d, wh);
      }

      // Priority 2: Stock the Warehouse from Berth staging pads (never bypass Warehouse when it has space!)
      if (this.findBerthSweepTask(unit, world, roadNetwork)) return true;

      // Priority 3: Overflow fallback only if matching Warehouse bin is completely full
      for (let i = 0; i < demands.length; i += 1) {
        const d = demands[i];
        const binCap = d.kind === 'TEU' ? MOBILE_CONFIG.WAREHOUSE.maxTeuPerBin : MOBILE_CONFIG.WAREHOUSE.maxCratesPerBin;
        if (world.bins[d.letter].length >= binCap) {
          const direct = this.findBestPickupForLetter(world, d.letter, d.kind, -1, true);
          if (direct) return assignFromPickup(d, direct);
        }
      }
      return false;
    }

    // Act I (before Warehouse is built): haul directly from Berth -> Truck
    for (let i = 0; i < demands.length; i += 1) {
      const d = demands[i];
      const pickup = this.findBestPickupForLetter(world, d.letter, d.kind, -1, true);
      if (pickup) return assignFromPickup(d, pickup);
    }
    return false;
  }

  executePickup(unit, world, roadNetwork) {
    const t = unit.task;
    if (!t) return false;
    const cap = this.getUnitCapacity(unit, t.kind);
    let picked = 0;

    if (t.sourceType === 'WAREHOUSE') {
      const bin = world.bins[t.letter];
      while (unit.stack.length < cap && picked < t.qty && bin.length > 0) {
        const idx = bin.findIndex((c) => c.kind === t.kind);
        if (idx < 0) break;
        unit.stack.push(bin.splice(idx, 1)[0]);
        picked += 1;
      }
    } else {
      const berth = world.berths[t.berthId];
      if (berth && berth.staging.length > 0) {
        while (unit.stack.length < cap && picked < t.qty) {
          // Prefer matching letter first; for sweep take anything of same kind
          let idx = berth.staging.findIndex((c) => c.letter === t.letter && c.kind === t.kind && c.vip);
          if (idx < 0) idx = berth.staging.findIndex((c) => c.letter === t.letter && c.kind === t.kind);
          if (idx < 0 && t.sourceType === 'BERTH_SWEEP') {
            idx = berth.staging.findIndex((c) => {
              if (c.kind !== t.kind) return false;
              const bCap = c.kind === 'TEU' ? MOBILE_CONFIG.WAREHOUSE.maxTeuPerBin : MOBILE_CONFIG.WAREHOUSE.maxCratesPerBin;
              return world.bins[c.letter].length < bCap;
            });
          }
          if (idx < 0) break;
          unit.stack.push(berth.staging.splice(idx, 1)[0]);
          picked += 1;
        }
      }
    }

    if (unit.stack.length === 0) {
      unit.task = null;
      unit.state = 'IDLE';
      unit.waypoints = [];
      return false;
    }

    let dest = null;
    let isRail = false;
    if (t.destType === 'RAIL') {
      dest = rectCenter(MOBILE_CONFIG.RAIL_TERMINAL.loadingPad);
      isRail = true;
    } else if (t.destType === 'TRUCK') {
      dest = rectCenter(MOBILE_CONFIG.TRUCK_BAYS[t.destId].loadingPad);
    } else {
      dest = rectCenter(MOBILE_CONFIG.WAREHOUSE.intakePad);
    }
    unit.state = 'TO_DELIVER';
    unit.waypoints = this.buildWaypoints(unit, dest.x, dest.y, roadNetwork, isRail);
    return true;
  }

  executeDeliver(unit, world, emitEvent, payoutMult = 1) {
    const t = unit.task;
    if (t) {
      for (let i = unit.stack.length - 1; i >= 0; i -= 1) {
        const item = unit.stack[i];
        let delivered = false;
        if (t.destType === 'RAIL') {
          delivered = world.deliverToRail(item, emitEvent, payoutMult) > 0;
        } else if (t.destType === 'TRUCK') {
          delivered = world.deliverToTruckBay(world.truckBays[t.destId], item, emitEvent, payoutMult) > 0;
        } else if (t.destType === 'WAREHOUSE') {
          delivered = world.depositIntoWarehouse(item);
        }
        if (delivered) {
          unit.stack.splice(i, 1);
        }
      }
    }
    // Deposit any leftovers safely into warehouse or berth 0 staging (zero hard-lock)
    while (unit.stack.length > 0) {
      const leftover = unit.stack.pop();
      if (!world.depositIntoWarehouse(leftover)) {
        world.returnCargoToBerthZero(leftover);
      }
    }
    unit.task = null;
    unit.state = 'IDLE';
    unit.waypoints = [];
  }

  triggerStall(unit, emitEvent) {
    if (!unit || unit.stalled || unit.kind === 'TOW_RIG') return false;
    unit.stalled = true;
    unit.stallAutoTimer = MOBILE_CONFIG.ENDGAME.STALL_AUTO_RECOVER_SEC;
    unit.nitroTimer = 0;
    if (emitEvent) {
      emitEvent({ type: 'unit_stalled', unitId: unit.id, kind: unit.kind, x: unit.x, y: unit.y });
    }
    return true;
  }

  rescueUnit(unit, byForeman, emitEvent, payoutMult = 1) {
    if (!unit || !unit.stalled) return 0;
    const eCfg = MOBILE_CONFIG.ENDGAME;
    unit.stalled = false;
    unit.stallAutoTimer = 0;
    unit.nitroTimer = eCfg.NITRO_DURATION;
    const base = byForeman ? eCfg.WRENCH_RESCUE_BONUS : eCfg.TOW_RESCUE_BONUS;
    const bonus = Math.round(base * payoutMult);
    if (emitEvent) {
      emitEvent({
        type: 'wrench_rescue',
        unitId: unit.id,
        byForeman: Boolean(byForeman),
        bonus,
        x: unit.x,
        y: unit.y,
      });
    }
    return bonus;
  }

  update(dt, world, roadNetwork, emitEvent, speedMult = 1, payoutMult = 1) {
    const eCfg = MOBILE_CONFIG.ENDGAME;
    this.stallCooldown = Math.max(0, (this.stallCooldown || 0) - dt);

    let stalledCount = 0;
    for (let i = 0; i < this.units.length; i += 1) {
      if (this.units[i].stalled) stalledCount += 1;
    }

    if (this.stallCooldown <= 0 && stalledCount < eCfg.MAX_CONCURRENT_STALLS) {
      for (let s = 0; s < roadNetwork.segments.length; s += 1) {
        const seg = roadNetwork.segments[s];
        if (!seg.paved || seg.redCongestionTime < eCfg.STALL_CONGESTION_SEC) continue;
        const victim = this.units.find(
          (u) => !u.stalled
            && u.state !== 'IDLE'
            && (u.kind === 'FORKLIFT' || u.kind === 'YARD_TRUCK')
            && u.chosenLaneId === seg.id
            && (u.nitroTimer || 0) <= 0
        );
        if (victim) {
          this.triggerStall(victim, emitEvent);
          seg.redCongestionTime = 0;
          this.stallCooldown = eCfg.STALL_COOLDOWN_SEC;
          break;
        }
      }
    }

    let reserved = null;
    for (let i = 0; i < this.units.length; i += 1) {
      const unit = this.units[i];
      const cfg = MOBILE_CONFIG.FLEET[unit.kind];

      if (unit.nitroTimer > 0) {
        unit.nitroTimer = Math.max(0, unit.nitroTimer - dt);
      }

      if (unit.kind === 'TOW_RIG') {
        let target = unit.rescueTargetId
          ? this.units.find((u) => u.id === unit.rescueTargetId && u.stalled)
          : null;
        if (!target) {
          target = this.units.find((u) => u.stalled) || null;
          unit.rescueTargetId = target ? target.id : null;
        }
        const dest = target || eCfg.TOW_STANDBY_POS;
        const dx = dest.x - unit.x;
        const dy = dest.y - unit.y;
        const dist = Math.hypot(dx, dy);
        const seg = roadNetwork.getSegmentAt(unit.x, unit.y);
        unit.onRoad = Boolean(seg);
        unit.chosenLaneId = seg ? seg.id : null;
        const roadMult = seg ? seg.speedFactor : cfg.mudFactor;
        unit.lastSpeedFactor = roadMult;
        const step = cfg.speed * roadMult * speedMult * dt;

        if (target && dist <= 28) {
          this.rescueUnit(target, false, emitEvent, payoutMult);
          world.stats.stallsRescued = (world.stats.stallsRescued || 0) + 1;
          unit.rescueTargetId = null;
        } else if (dist > 4) {
          const move = Math.min(dist, step);
          unit.x += (dx / dist) * move;
          unit.y += (dy / dist) * move;
          unit.facingAngle = Math.atan2(dy, dx);
        }
        unit.state = target ? 'TO_RESCUE' : 'IDLE';
        continue;
      }

      if (unit.stalled) {
        const seg = roadNetwork.getSegmentAt(unit.x, unit.y);
        unit.onRoad = Boolean(seg);
        unit.chosenLaneId = seg ? seg.id : null;
        if (seg) {
          seg.rawLoad += cfg.trafficWeight * 1.4;
        }
        unit.stallAutoTimer -= dt;
        if (unit.stallAutoTimer <= 0) {
          unit.stalled = false;
          unit.stallAutoTimer = 0;
        }
        continue;
      }

      if (unit.state === 'IDLE') {
        unit.idleTimer -= dt;
        if (unit.idleTimer <= 0) {
          if (!reserved) reserved = this.getReservedCounts();
          const ok = this.assignTask(unit, world, roadNetwork, reserved, i);
          unit.idleTimer = ok ? 0 : 0.25;
        }
        continue;
      }

      if (unit.waypoints.length === 0) {
        if (unit.state === 'TO_PICKUP') this.executePickup(unit, world, roadNetwork);
        else if (unit.state === 'TO_DELIVER') this.executeDeliver(unit, world, emitEvent, payoutMult);
        continue;
      }

      const wp = unit.waypoints[0];
      const dx = wp.x - unit.x;
      const dy = wp.y - unit.y;
      const dist = Math.hypot(dx, dy);

      const seg = roadNetwork.getSegmentAt(unit.x, unit.y);
      unit.onRoad = Boolean(seg);
      unit.chosenLaneId = seg ? seg.id : null;
      const speedFactor = roadNetwork.getSpeedMultiplier(unit.x, unit.y, unit.kind, true);
      unit.lastSpeedFactor = speedFactor;
      const hasTeu = unit.stack.some((c) => c.kind === 'TEU');
      const prioBonus = (world.priorityLetter && unit.stack.some((c) => c.letter === world.priorityLetter))
        ? eCfg.PRIORITY_SPEED_BONUS
        : 1;
      const nitroBonus = unit.nitroTimer > 0 ? eCfg.NITRO_SPEED_MULT : 1;
      const moveSpeed = cfg.speed * speedFactor * (hasTeu ? cfg.teuSpeedFactor : 1) * speedMult * prioBonus * nitroBonus;
      const step = moveSpeed * dt;

      if (dist <= step + 8) {
        unit.x = wp.x;
        unit.y = wp.y;
        unit.waypoints.shift();
        if (unit.waypoints.length === 0) {
          if (unit.state === 'TO_PICKUP') this.executePickup(unit, world, roadNetwork);
          else if (unit.state === 'TO_DELIVER') this.executeDeliver(unit, world, emitEvent, payoutMult);
        }
      } else {
        unit.x += (dx / dist) * step;
        unit.y += (dy / dist) * step;
        unit.facingAngle = Math.atan2(dy, dx);
      }
    }
  }

  toJSON() {
    return {
      nextUnitId: this.nextUnitId,
      stallCooldown: this.stallCooldown,
      units: this.units.map((u) => ({
        ...u,
        stack: u.stack.map((c) => ({ ...c })),
        task: u.task ? { ...u.task } : null,
        waypoints: u.waypoints.map((w) => ({ ...w })),
      })),
    };
  }

  loadFromJSON(data) {
    this.reset();
    if (!data) return;
    this.nextUnitId = data.nextUnitId || 1;
    this.stallCooldown = Number.isFinite(data.stallCooldown) ? data.stallCooldown : 0;
    this.units = (data.units || []).map((u) => ({
      ...u,
      stalled: Boolean(u.stalled),
      stallAutoTimer: Number.isFinite(u.stallAutoTimer) ? u.stallAutoTimer : 0,
      nitroTimer: Number.isFinite(u.nitroTimer) ? u.nitroTimer : 0,
      rescueTargetId: u.rescueTargetId || null,
      stack: (u.stack || []).map((c) => ({ ...c })),
      task: u.task ? { ...u.task } : null,
      waypoints: (u.waypoints || []).map((w) => ({ ...w })),
    }));
  }
}
