(function () {
"use strict";

// === src/config.js ===
/**
 * Hambourg Mobile — Centralized Configuration (v1.1 Compact iPhone 13 Edition)
 * Pure ES6 module: zero DOM or browser API references.
 */

const MOBILE_CONFIG = {
  FIXED_DT: 1 / 30,
  WORLD_WIDTH: 860,
  WORLD_HEIGHT: 1160,
  WATER_LINE_Y: 195,
  STARTING_CASH: 45,
  BANKRUPTCY_THRESHOLD: -100,
  BAILOUT_AMOUNT: 250,
  MAX_CASH_BILLS: 120,
  CRATES_PER_TEU: 6,

  CARGO_KEYS: ['S', 'F', 'T', 'Z'],
  CARGO_TYPES: {
    S: { code: 'S', name: 'Steel', bg: '#E84855', fg: '#FFFFFF', border: '#B8323E' },
    F: { code: 'F', name: 'Flour', bg: '#F4F1DE', fg: '#14213D', border: '#C9C3A8' },
    T: { code: 'T', name: 'Tea', bg: '#2EC4B6', fg: '#14213D', border: '#1F968B' },
    Z: { code: 'Z', name: 'Zinc', bg: '#FF9F1C', fg: '#14213D', border: '#CC7A0A' },
  },

  FOREMAN: {
    spawnX: 184,
    spawnY: 460,
    baseSpeed: 275,
    exoSpeedMultiplier: 1.28,
    asphaltSpeedMultiplier: 1.25,
    vipSprintMultiplier: 1.35,
    vipSprintDuration: 6.0,
    vipFreeOverclockSec: 3.0,
    radius: 20,
    baseCrateCap: 4,
    packLv2CrateCap: 8,
    exoCrateCap: 12,
    baseTeuCap: 1,
    exoTeuCap: 3,
    pickupInterval: 0.09,
    deliverInterval: 0.08,
    cashPickupRadius: 42,
    padDwellDelay: 0.35,
    padStreamMinRate: 80,
    padStreamCostFactor: 1.4,
    gangplankBoostRate: 1.8,
  },

  FLEET: {
    PORTER: {
      kind: 'PORTER',
      speed: 170,
      mudFactor: 0.85,
      trafficWeight: 0.25,
      crateCap: 3,
      teuCap: 1,
      teuSpeedFactor: 0.78,
      radius: 13,
    },
    FORKLIFT: {
      kind: 'FORKLIFT',
      speed: 245,
      mudFactor: 0.30,
      trafficWeight: 0.90,
      crateCap: 5,
      teuCap: 2,
      teuSpeedFactor: 0.92,
      radius: 16,
    },
    YARD_TRUCK: {
      kind: 'YARD_TRUCK',
      speed: 280,
      mudFactor: 0.28,
      trafficWeight: 1.50,
      crateCap: 12,
      teuCap: 3,
      teuSpeedFactor: 0.95,
      radius: 20,
    },
    TOW_RIG: {
      kind: 'TOW_RIG',
      speed: 310,
      mudFactor: 0.72,
      trafficWeight: 0,
      crateCap: 0,
      teuCap: 0,
      teuSpeedFactor: 1.0,
      radius: 17,
    },
  },

  CONGESTION: {
    asphaltFullUntilDensity: 1.6,
    asphaltFloorAtDensity: 3.2,
    minCongestionSpeedFactor: 0.45,
    amberRatio: 0.70,
    redRatio: 1.00,
    smoothing: 5.5,
  },

  SHIPS: {
    MAX_OFFSHORE_QUEUE: 3,
    MAX_QUEUE_ACT1: 1,
    MAX_QUEUE_ACT2: 2,
    MAX_QUEUE_ACT3: 2,
    MAX_QUEUE_ACT4: 3,
    DOCK_RESPAWN_SEC: 4.5,
    DOCK_RESPAWN_ACT4: 2.0,
    SPAWN_INTERVAL_ACT1: 26,
    SPAWN_INTERVAL_ACT2: 18,
    SPAWN_INTERVAL_ACT3: 15,
    SPAWN_INTERVAL_ACT4: 10,
    DEMURRAGE_ESCALATE_SEC: 20,
    CRATE_SHIP: {
      type: 'CRATE_SHIP',
      kind: 'CRATE',
      minUnits: 5,
      maxUnits: 8,
      patience: 135,
      demurragePerSec: 2,
      vipChance: 0.14,
      renderW: 146,
      renderH: 46,
    },
    FEEDER_SHIP: {
      type: 'FEEDER_SHIP',
      kind: 'TEU',
      minUnits: 10,
      maxUnits: 16,
      patience: 150,
      demurragePerSec: 5,
      vipChance: 0.16,
      renderW: 164,
      renderH: 52,
    },
    GIANT_SHIP: {
      type: 'GIANT_SHIP',
      kind: 'TEU',
      minUnits: 140,
      maxUnits: 175,
      patience: 200,
      demurragePerSec: 10,
      vipChance: 0.08,
      renderW: 184,
      renderH: 62,
    },
  },

  // Per-action loading rewards + Full-Load Jackpot on complete departure + Early Launch fraction
  PAYOUTS: {
    PICKUP_TRUCK: { slots: 4, kind: 'CRATE', perUnit: 10, bonus: 55, respawnSec: 1.4 },
    SEMI_TRUCK: { slots: 2, kind: 'TEU', perUnit: 75, bonus: 220, respawnSec: 1.6 },
    FREIGHT_TRAIN: { minSlots: 24, maxSlots: 32, kind: 'TEU', perUnit: 85, bonus: 1800, respawnSec: 4.5 },
    EARLY_LAUNCH_BONUS_FACTOR: 0.25,
    VIP_TIME_LIMIT: 35,
    VIP_BONUS: 150,
    VIP_MISS_PENALTY: 30,
    AUTO_BANK_INTERVAL: 2.0,
  },

  BERTHS: [
    {
      id: 0,
      unlockedByDefault: true,
      unlockPad: null,
      shipPos: { x: 184, y: 128 },
      gangplankZone: { x: 132, y: 196, w: 104, h: 22 },
      stagingPad: { x: 94, y: 222, w: 180, h: 74 },
      maxCrates: 24,
      maxTeu: 36,
      baseUnloadRate: 0.28,
      winchRate: 0.65,
      gantryTeuRate: 1.7,
      deepWater: false,
    },
    {
      id: 1,
      unlockedByDefault: false,
      unlockPad: 'pad_berth2',
      shipPos: { x: 386, y: 128 },
      gangplankZone: { x: 334, y: 196, w: 104, h: 22 },
      stagingPad: { x: 296, y: 222, w: 180, h: 74 },
      maxCrates: 28,
      maxTeu: 42,
      baseUnloadRate: 0,
      winchRate: 0.75,
      gantryTeuRate: 1.9,
      deepWater: false,
    },
    {
      id: 2,
      unlockedByDefault: false,
      unlockPad: 'pad_berth3',
      shipPos: { x: 588, y: 128 },
      gangplankZone: { x: 536, y: 196, w: 104, h: 22 },
      stagingPad: { x: 498, y: 222, w: 180, h: 74 },
      maxCrates: 48,
      maxTeu: 64,
      baseUnloadRate: 0,
      winchRate: 1.2,
      gantryTeuRate: 2.5,
      deepWater: true,
    },
  ],

  RETURN_PAD: { x: 14, y: 226, w: 66, h: 66 },

  WAREHOUSE: {
    unlockPad: 'pad_warehouse',
    intakePad: { x: 84, y: 394, w: 540, h: 52 },
    maxCratesPerBin: 36,
    maxTeuPerBin: 36,
    chutePads: {
      S: { x: 84, y: 476, w: 120, h: 62 },
      F: { x: 224, y: 476, w: 120, h: 62 },
      T: { x: 364, y: 476, w: 120, h: 62 },
      Z: { x: 504, y: 476, w: 120, h: 62 },
    },
    pillars: [
      { x: 132, y: 452, w: 24, h: 18 },
      { x: 272, y: 452, w: 24, h: 18 },
      { x: 412, y: 452, w: 24, h: 18 },
      { x: 552, y: 452, w: 24, h: 18 },
    ],
    prioritySwitches: {
      S: { x: 18, y: 394, w: 56, h: 34 },
      F: { x: 18, y: 434, w: 56, h: 34 },
      T: { x: 18, y: 474, w: 56, h: 34 },
      Z: { x: 18, y: 514, w: 56, h: 34 },
    },
  },

  GARAGE_SPAWN: { x: 230, y: 660 },

  TRUCK_BAYS: [
    {
      id: 0,
      unlockedByDefault: true,
      unlockPad: null,
      loadingPad: { x: 42, y: 906, w: 72, h: 52 },
      cashPad: { x: 118, y: 906, w: 72, h: 52 },
      truckRect: { x: 42, y: 966, w: 148, h: 142 },
    },
    {
      id: 1,
      unlockedByDefault: true,
      unlockPad: null,
      loadingPad: { x: 206, y: 906, w: 72, h: 52 },
      cashPad: { x: 282, y: 906, w: 72, h: 52 },
      truckRect: { x: 206, y: 966, w: 148, h: 142 },
    },
    {
      id: 2,
      unlockedByDefault: false,
      unlockPad: 'pad_bay3',
      loadingPad: { x: 370, y: 906, w: 72, h: 52 },
      cashPad: { x: 446, y: 906, w: 72, h: 52 },
      truckRect: { x: 370, y: 966, w: 148, h: 142 },
    },
    {
      id: 3,
      unlockedByDefault: false,
      unlockPad: 'pad_bay4',
      loadingPad: { x: 534, y: 906, w: 72, h: 52 },
      cashPad: { x: 610, y: 906, w: 72, h: 52 },
      truckRect: { x: 534, y: 966, w: 148, h: 142 },
    },
  ],

  RAIL_TERMINAL: {
    unlockPad: 'pad_rail',
    trackRect: { x: 754, y: 380, w: 98, h: 720 },
    loadingPad: { x: 688, y: 500, w: 60, h: 310 },
    cashPad: { x: 688, y: 822, w: 60, h: 74 },
  },

  ROAD_SEGMENTS: [
    { id: 'CROSS_NORTH', x: 90, y: 312, w: 592, h: 56, unlockPad: 'pad_road_main', capacity: 2.2 },
    { id: 'LANE_WEST', x: 162, y: 312, w: 66, h: 594, unlockPad: 'pad_road_main', capacity: 1.6 },
    { id: 'LANE_EAST', x: 438, y: 312, w: 66, h: 594, unlockPad: 'pad_road_dual', capacity: 1.6 },
    { id: 'CROSS_SOUTH', x: 64, y: 850, w: 618, h: 56, unlockPad: 'pad_road_main', capacity: 2.4 },
    { id: 'RAIL_SPUR', x: 630, y: 332, w: 52, h: 574, unlockPad: 'pad_rail', capacity: 2.0 },
  ],

  UPGRADE_PADS: [
    { id: 'pad_winch1', label: 'Pier Winch 1', x: 130, y: 304, w: 108, h: 62, cost: 60, prereq: null },
    { id: 'pad_berth2', label: 'Berth 2 + Winch', x: 332, y: 304, w: 108, h: 62, cost: 260, prereq: 'pad_warehouse' },
    { id: 'pad_berth3', label: 'Mega-Berth 3', x: 534, y: 304, w: 108, h: 62, cost: 2400, prereq: 'pad_containers' },

    { id: 'pad_warehouse', label: '4-Bin Sort', x: 60, y: 562, w: 102, h: 62, cost: 160, prereq: 'pad_winch1' },
    { id: 'pad_porter1', label: 'AI Porter #1', x: 174, y: 562, w: 102, h: 62, cost: 75, prereq: null },
    { id: 'pad_porter2', label: 'AI Porter #2', x: 288, y: 562, w: 102, h: 62, cost: 140, prereq: 'pad_porter1' },
    { id: 'pad_cap1', label: 'Pack Lv2', x: 402, y: 562, w: 102, h: 62, cost: 90, prereq: null },
    { id: 'pad_conveyor', label: 'Rail Belt', x: 520, y: 562, w: 102, h: 62, cost: 2200, prereq: 'pad_rail' },

    { id: 'pad_road_main', label: 'Asphalt Lane', x: 60, y: 650, w: 102, h: 62, cost: 240, prereq: 'pad_warehouse' },
    { id: 'pad_garage', label: 'Garage', x: 174, y: 650, w: 102, h: 62, cost: 320, prereq: 'pad_road_main' },
    {
      id: 'pad_forklift2',
      label: 'Forklift+',
      x: 288,
      y: 650,
      w: 102,
      h: 62,
      cost: 280,
      costs: [280, 360, 450, 550],
      maxLevel: 4,
      prereq: 'pad_garage',
    },
    { id: 'pad_road_dual', label: 'Dual Highway', x: 402, y: 650, w: 102, h: 62, cost: 500, prereq: 'pad_garage' },
    { id: 'pad_rail', label: 'Freight Rail', x: 520, y: 650, w: 102, h: 62, cost: 1800, prereq: 'pad_containers' },

    { id: 'pad_exo', label: 'Exo-Loader', x: 60, y: 738, w: 102, h: 62, cost: 650, prereq: 'pad_garage' },
    { id: 'pad_containers', label: 'Containers 1=6', x: 174, y: 738, w: 102, h: 62, cost: 1200, prereq: 'pad_berth2' },
    {
      id: 'pad_yard_truck',
      label: 'Yard Truck+',
      x: 288,
      y: 738,
      w: 102,
      h: 62,
      cost: 720,
      costs: [720, 860, 1000, 1180, 1360],
      maxLevel: 5,
      prereq: 'pad_road_dual',
    },
    { id: 'pad_autobank', label: 'Auto-Bank', x: 402, y: 738, w: 102, h: 62, cost: 950, prereq: 'pad_bay3' },

    { id: 'pad_bay3', label: 'Truck Bay 3', x: 374, y: 834, w: 108, h: 62, cost: 220, prereq: 'pad_porter1' },
    { id: 'pad_bay4', label: 'Truck Bay 4', x: 514, y: 834, w: 108, h: 62, cost: 580, prereq: 'pad_bay3' },
    { id: 'pad_tow_rig', label: 'Tow Rig', x: 242, y: 834, w: 108, h: 62, cost: 2800, prereq: 'pad_road_dual' },
  ],

  ENDGAME: {
    STREAK_STEPS: [1.0, 1.2, 1.4, 1.6, 2.0, 2.5, 3.0],
    GOLDEN_EXPRESS_EVERY: 2,
    GOLDEN_EXPRESS_TIME: 45,
    GOLDEN_EXPRESS_MULT: 2.5,
    OVERCLOCK_PAD: { x: 520, y: 738, w: 102, h: 62 },
    OVERCLOCK_COST: 500,
    OVERCLOCK_DURATION: 15,
    OVERCLOCK_FLEET_MULT: 2.0,
    OVERCLOCK_CRANE_MULT: 2.0,
    OVERCLOCK_FOREMAN_MULT: 1.25,
    FLAGSHIP_PER_LETTER: 25,
    FLAGSHIP_TOTAL: 100,
    SKEWED_SHIP_CHANCE: 0.45,
    SKEWED_SHIP_RATIO: 0.70,
    PRIORITY_SWITCH_DWELL: 0.35,
    PRIORITY_SPEED_BONUS: 1.45,
    RUSH_EVERY_TRUCKS: 4,
    RUSH_MIN_TRUCKS: 3,
    RUSH_DURATION: 30,
    RUSH_PAYOUT_MULT: 2.0,
    RUSH_STREAK_GAIN: 2,
    FLAGSHIP_TIDE_SEC: 150,
    FLAGSHIP_DEMURRAGE_PER_SEC: 25,
    FLAGSHIP_DIRECT_CASH: 160,
    FLAGSHIP_QUAY: {
      hullRect: { x: 754, y: 46, w: 94, h: 310 },
      dropPad: { x: 690, y: 230, w: 58, h: 120 },
    },
    CONVEYOR_TEU_PER_SEC: 1.2,
    STALL_CONGESTION_SEC: 7.0,
    STALL_COOLDOWN_SEC: 14.0,
    STALL_AUTO_RECOVER_SEC: 25.0,
    MAX_CONCURRENT_STALLS: 2,
    WRENCH_RESCUE_RADIUS: 58,
    WRENCH_RESCUE_BONUS: 150,
    TOW_RESCUE_BONUS: 75,
    NITRO_DURATION: 5.0,
    NITRO_SPEED_MULT: 1.5,
    TOW_STANDBY_POS: { x: 340, y: 600 },
    BLUEPRINT_MAX_RANK: 3,
    BLUEPRINT_SPEED_STEP: 0.15,
    BLUEPRINT_PACK_CRATE_STEP: 2,
    BLUEPRINT_PACK_TEU_STEP: 1,
    BLUEPRINT_PAYOUT_STEP: 0.20,
    BLUEPRINT_START_CASH_STEP: 120,
    PORT_CHARTERS: [
      {
        portIndex: 1, city: 'Hamburg', flagship: 'MV HAMBURG', perLetter: 25, payoutMult: 1.0,
        modLabel: 'Balanced Harbor', craneMult: 1.0, congestionMult: 1.0, trainRespawnSec: 4.5, allTrainsGolden: false, skewChance: 0.45, vipMult: 1.0,
        waterTop: '#123146', waterMid: '#1B4965', waterLow: '#26617E',
      },
      {
        portIndex: 2, city: 'Rotterdam', flagship: 'MV ROTTERDAM', perLetter: 35, payoutMult: 1.35,
        modLabel: 'High Tide · Cranes +30% · Traffic +25%', craneMult: 1.30, congestionMult: 1.25, trainRespawnSec: 4.5, allTrainsGolden: false, skewChance: 0.45, vipMult: 1.0,
        waterTop: '#0F363B', waterMid: '#15545A', waterLow: '#1E7378',
      },
      {
        portIndex: 3, city: 'Antwerp', flagship: 'MV ANTWERP', perLetter: 45, payoutMult: 1.75,
        modLabel: 'Rail Express · 2.5s 100% Golden Trains', craneMult: 1.0, congestionMult: 1.0, trainRespawnSec: 2.5, allTrainsGolden: true, skewChance: 0.45, vipMult: 1.0,
        waterTop: '#16284F', waterMid: '#1E3A6E', waterLow: '#2A5092',
      },
      {
        portIndex: 4, city: 'Singapore', flagship: 'MV SINGAPORE', perLetter: 55, payoutMult: 2.2,
        modLabel: 'Monsoon Surge · 75% Surge · 1.8× VIP', craneMult: 1.15, congestionMult: 1.10, trainRespawnSec: 3.5, allTrainsGolden: false, skewChance: 0.75, vipMult: 1.8,
        waterTop: '#0F2E44', waterMid: '#164B6E', waterLow: '#1E6B94',
      },
    ],
    UPGRADE_WAYFIND_ORDER: [
      'pad_winch1', 'pad_porter1', 'pad_cap1', 'pad_warehouse', 'pad_bay3',
      'pad_road_main', 'pad_berth2', 'pad_garage', 'pad_forklift2', 'pad_road_dual',
      'pad_containers', 'pad_exo', 'pad_bay4', 'pad_yard_truck', 'pad_autobank',
      'pad_rail', 'pad_berth3', 'pad_conveyor', 'pad_tow_rig', 'pad_porter2',
    ],
    CONTRACTS: [
      { id: 'c_trucks_3', title: 'Dispatch 3 Trucks', metric: 'trucks', target: 3, minAct: 1, reward: 140 },
      { id: 'c_wh_8', title: 'Sort 8 in Warehouse', metric: 'warehouse', target: 8, minAct: 2, reward: 220 },
      { id: 'c_streak_3', title: 'Reach ×1.6 Streak', metric: 'streak', target: 3, minAct: 2, reward: 320 },
      { id: 'c_trucks_5', title: 'Dispatch 5 Trucks', metric: 'trucks', target: 5, minAct: 2, reward: 380 },
      { id: 'c_teu_10', title: 'Ship 10 Containers', metric: 'teu', target: 10, minAct: 3, reward: 750 },
      { id: 'c_turbo_1', title: 'Trigger 2× Turbo', metric: 'overclock', target: 1, minAct: 3, reward: 650 },
      { id: 'c_train_1', title: 'Dispatch 1 Train', metric: 'trains', target: 1, minAct: 4, reward: 1400 },
      { id: 'c_teu_25', title: 'Ship 25 Containers', metric: 'teu', target: 25, minAct: 4, reward: 1600 },
    ],
  },
};

function rectContains(rect, x, y, margin = 0) {
  return (
    x >= rect.x - margin &&
    x <= rect.x + rect.w + margin &&
    y >= rect.y - margin &&
    y <= rect.y + rect.h + margin
  );
}

function rectCenter(rect) {
  return { x: rect.x + rect.w * 0.5, y: rect.y + rect.h * 0.5 };
}

// === src/sim/Foreman.js ===
/**
 * Embodied Port Foreman controlled by one-thumb joystick input.
 * Pure ES6 simulation entity with zero DOM references.
 */
class Foreman {
  constructor() {
    this.reset();
  }

  reset() {
    const cfg = MOBILE_CONFIG.FOREMAN;
    this.x = cfg.spawnX;
    this.y = cfg.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.inputX = 0;
    this.inputY = 0;
    this.facingAngle = -Math.PI * 0.5;
    this.radius = cfg.radius;
    this.stack = [];
    this.wobblePhase = 0;
    this.wobbleAmp = 0;
    this.transferCooldown = 0;
    this.pickupPauseTimer = 0;
    this.carryCrateCap = cfg.baseCrateCap;
    this.carryTeuCap = cfg.baseTeuCap;
    this.hasExo = false;
    this.speedMultiplier = 1;
    this.vipSprintTimer = 0;
    this.stats = {
      unitsPicked: 0,
      unitsDelivered: 0,
      cashCollected: 0,
    };
  }

  setInput(jx, jy) {
    let x = Number.isFinite(jx) ? jx : 0;
    let y = Number.isFinite(jy) ? jy : 0;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    this.inputX = x;
    this.inputY = y;
  }

  getActiveStackKind() {
    return this.stack.length > 0 ? this.stack[0].kind : null;
  }

  getMaxCapForKind(kind) {
    return kind === 'TEU' ? this.carryTeuCap : this.carryCrateCap;
  }

  canAccept(unitKind) {
    const active = this.getActiveStackKind();
    if (active !== null && active !== unitKind) return false;
    return this.stack.length < this.getMaxCapForKind(unitKind);
  }

  pushCargo(item) {
    if (!item || !this.canAccept(item.kind)) return false;
    this.stack.push(item);
    this.stats.unitsPicked += 1;
    this.wobbleAmp = Math.min(1.4, this.wobbleAmp + 0.18);
    return true;
  }

  popMatching(predicate) {
    for (let i = this.stack.length - 1; i >= 0; i -= 1) {
      if (predicate(this.stack[i])) {
        const [item] = this.stack.splice(i, 1);
        this.stats.unitsDelivered += 1;
        this.wobbleAmp = Math.min(1.4, this.wobbleAmp + 0.12);
        return item;
      }
    }
    return null;
  }

  dropAllToReturnPad(world) {
    if (this.stack.length === 0) return 0;
    let dropped = 0;
    while (this.stack.length > 0) {
      const item = this.stack.pop();
      world.returnCargoToBerthZero(item);
      dropped += 1;
    }
    this.wobbleAmp = 0;
    return dropped;
  }

  update(dt, world, roadNetwork) {
    const cfg = MOBILE_CONFIG.FOREMAN;
    if (this.vipSprintTimer > 0) {
      this.vipSprintTimer = Math.max(0, this.vipSprintTimer - dt);
    }
    const roadMult = roadNetwork ? roadNetwork.getSpeedMultiplier(this.x, this.y, 'FOREMAN', false, this.vx, this.vy) : 1;
    const sprintMult = this.vipSprintTimer > 0 ? (cfg.vipSprintMultiplier || 1.35) : 1;
    const maxSpeed = cfg.baseSpeed * this.speedMultiplier * sprintMult * (this.hasExo ? cfg.exoSpeedMultiplier : 1) * roadMult;

    const targetVx = this.inputX * maxSpeed;
    const targetVy = this.inputY * maxSpeed;
    const prevVx = this.vx;
    const prevVy = this.vy;
    const accelBlend = Math.min(1, dt * 16);
    this.vx += (targetVx - this.vx) * accelBlend;
    this.vy += (targetVy - this.vy) * accelBlend;

    if (Math.hypot(this.vx, this.vy) > 6) {
      this.facingAngle = Math.atan2(this.vy, this.vx);
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // World bounds keep Foreman strictly on dock land below waterline
    const minX = this.radius + 6;
    const maxX = MOBILE_CONFIG.WORLD_WIDTH - this.radius - 6;
    const minY = MOBILE_CONFIG.WATER_LINE_Y + this.radius + 2;
    const maxY = MOBILE_CONFIG.WORLD_HEIGHT - this.radius - 6;
    if (this.x < minX) this.x = minX;
    if (this.x > maxX) this.x = maxX;
    if (this.y < minY) this.y = minY;
    if (this.y > maxY) this.y = maxY;

    // Smooth circle-vs-AABB sliding collision against solid obstacles
    const obstacles = world.getSolidObstacles();
    for (let i = 0; i < obstacles.length; i += 1) {
      const r = obstacles[i];
      const closestX = Math.max(r.x, Math.min(this.x, r.x + r.w));
      const closestY = Math.max(r.y, Math.min(this.y, r.y + r.h));
      const dx = this.x - closestX;
      const dy = this.y - closestY;
      const distSq = dx * dx + dy * dy;
      if (distSq < this.radius * this.radius) {
        if (distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const overlap = this.radius - dist;
          this.x += (dx / dist) * overlap;
          this.y += (dy / dist) * overlap;
        } else {
          // Center inside rect: push out along nearest edge
          const left = this.x - r.x;
          const right = r.x + r.w - this.x;
          const top = this.y - r.y;
          const bottom = r.y + r.h - this.y;
          const m = Math.min(left, right, top, bottom);
          if (m === left) this.x = r.x - this.radius;
          else if (m === right) this.x = r.x + r.w + this.radius;
          else if (m === top) this.y = r.y - this.radius;
          else this.y = r.y + r.h + this.radius;
        }
      }
    }

    // Spring-damper wobble state for stacked cargo rendering
    const accelMag = Math.hypot(this.vx - prevVx, this.vy - prevVy) / Math.max(0.001, dt);
    const speedMag = Math.hypot(this.vx, this.vy);
    const stackFactor = Math.min(1, this.stack.length / 6);
    const targetWobble = Math.min(1.5, (accelMag * 0.00045 + speedMag * 0.0018) * stackFactor);
    this.wobbleAmp += (targetWobble - this.wobbleAmp) * Math.min(1, dt * 8);
    this.wobblePhase += dt * (6.5 + speedMag * 0.02);

    if (this.transferCooldown > 0) {
      this.transferCooldown = Math.max(0, this.transferCooldown - dt);
    }
    if (this.pickupPauseTimer > 0) {
      this.pickupPauseTimer = Math.max(0, this.pickupPauseTimer - dt);
    }
  }

  toJSON() {
    return {
      x: this.x,
      y: this.y,
      facingAngle: this.facingAngle,
      stack: this.stack.map((c) => ({ ...c })),
      carryCrateCap: this.carryCrateCap,
      carryTeuCap: this.carryTeuCap,
      hasExo: this.hasExo,
      speedMultiplier: this.speedMultiplier,
      vipSprintTimer: this.vipSprintTimer,
      stats: { ...this.stats },
    };
  }

  static fromJSON(data) {
    const f = new Foreman();
    if (!data) return f;
    f.x = Number.isFinite(data.x) ? data.x : f.x;
    f.y = Number.isFinite(data.y) ? data.y : f.y;
    f.facingAngle = Number.isFinite(data.facingAngle) ? data.facingAngle : f.facingAngle;
    f.stack = Array.isArray(data.stack) ? data.stack.map((c) => ({ ...c })) : [];
    f.carryCrateCap = Number.isFinite(data.carryCrateCap) ? data.carryCrateCap : f.carryCrateCap;
    f.carryTeuCap = Number.isFinite(data.carryTeuCap) ? data.carryTeuCap : f.carryTeuCap;
    f.hasExo = Boolean(data.hasExo);
    f.speedMultiplier = Number.isFinite(data.speedMultiplier) ? data.speedMultiplier : 1;
    f.vipSprintTimer = Number.isFinite(data.vipSprintTimer) ? data.vipSprintTimer : 0;
    if (data.stats) {
      f.stats = {
        unitsPicked: data.stats.unitsPicked || 0,
        unitsDelivered: data.stats.unitsDelivered || 0,
        cashCollected: data.stats.cashCollected || 0,
      };
    }
    return f;
  }
}

// === src/sim/PortWorld.js ===
/**
 * PortWorld manages berths, ships, 4-bin sorting warehouse, truck bays,
 * freight rail terminal, denomination-merged cash bills, and 18 walk-on pads.
 * Strictly DOM-free.
 */
class PortWorld {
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

// === src/sim/Fleet.js ===
/**
 * RoadNetwork tracks mud-vs-asphalt speed multipliers and O(1) per-segment congestion.
 * Pure ES6 module with zero DOM references.
 */
class RoadNetwork {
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

  getSegmentAt(x, y, vx = 0, vy = 0) {
    let first = null;
    const ax = Math.abs(vx);
    const ay = Math.abs(vy);
    const preferHoriz = ax > ay + 0.001;
    const preferVert = ay > ax + 0.001;
    for (let i = 0; i < this.segments.length; i += 1) {
      const s = this.segments[i];
      if (!s.paved || !rectContains(s, x, y)) continue;
      if (!first) first = s;
      if (preferHoriz && s.w >= s.h) return s;
      if (preferVert && s.h > s.w) return s;
      if (!preferHoriz && !preferVert) return s;
    }
    return first;
  }

  getSpeedMultiplier(x, y, unitKind, addLoad = true, vx = 0, vy = 0) {
    if (unitKind === 'FOREMAN') {
      return this.getSegmentAt(x, y, vx, vy) ? MOBILE_CONFIG.FOREMAN.asphaltSpeedMultiplier : 1.0;
    }
    const unitCfg = MOBILE_CONFIG.FLEET[unitKind];
    if (!unitCfg) return 1.0;
    const seg = this.getSegmentAt(x, y, vx, vy);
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
class FleetManager {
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
        const cn = roadNetwork.getSegment('CROSS_NORTH');
        const cs = roadNetwork.getSegment('CROSS_SOUTH');
        const northY = cn ? cn.y + cn.h * 0.5 : 340;
        const southY = cs ? cs.y + cs.h * 0.5 : 878;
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

      const seg = roadNetwork.getSegmentAt(unit.x, unit.y, dx, dy);
      unit.onRoad = Boolean(seg);
      unit.chosenLaneId = seg ? seg.id : null;
      const speedFactor = roadNetwork.getSpeedMultiplier(unit.x, unit.y, unit.kind, true, dx, dy);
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

// === src/sim/MobileSimulation.js ===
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
class MobileSimulation {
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

  handleWorldEvent(e) {
    if (!e) return;
    if (e.type === 'item_loaded') {
      if (e.amount > 0) this.recordCashGain(e.amount);
      if (e.kind === 'TEU') this.recordFlagshipTeu(e.letter);
      this.recordUnitDelivered(1);
    } else if (e.type === 'vip_delivered' && e.byForeman) {
      this.foreman.vipSprintTimer = MOBILE_CONFIG.FOREMAN.vipSprintDuration;
      this.overclockTimer = Math.max(0, this.overclockTimer) + MOBILE_CONFIG.FOREMAN.vipFreeOverclockSec;
    } else if (e.type === 'wrench_rescue' && !e.byForeman && e.bonus > 0) {
      this.recordCashGain(e.bonus);
    } else if ((e.type === 'truck_dispatched' || e.type === 'train_dispatched') && !e.early) {
      const gains = (e.type === 'truck_dispatched' && e.rush) ? MOBILE_CONFIG.ENDGAME.RUSH_STREAK_GAIN : 1;
      for (let g = 0; g < gains; g += 1) this.incrementStreak();
    }
    this.emitEvent(e);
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
    const onWorldEvent = (e) => this.handleWorldEvent(e);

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
            this.world.stats.vipDelivered += 1;
            this.handleWorldEvent({ type: 'vip_delivered', bonus: vipAmt, byForeman: true });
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
            this.world.deliverToTruckBay(bay, item, onWorldEvent, totalMult, true);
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
          this.world.deliverToRail(item, onWorldEvent, totalMult, true);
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

    const onWorldEvent = (e) => this.handleWorldEvent(e);

    let demurrageDrain = this.world.updateShipsAndBerths(dt, this.foreman, onWorldEvent, craneMult, charter);
    this.world.updateConveyor(dt, onWorldEvent, craneMult, totalPayoutMult);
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

    this.fleet.update(dt, this.world, this.roadNetwork, onWorldEvent, fleetMult, totalPayoutMult);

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

// === src/render/MobileCamera.js ===
/**
 * Portrait-first camera tracking the Foreman, with Full Harbor Overview toggle,
 * pinch/wheel zoom, and temporary Alert Chip focus peek.
 */
class MobileCamera {
  constructor() {
    this.viewW = 390;
    this.viewH = 844;
    this.dpr = 1;
    this.x = MOBILE_CONFIG.FOREMAN.spawnX;
    this.y = 780;
    this.zoom = 1;
    this.pinchZoomFactor = 1.0;
    this.overviewMode = false;
    this.peekTarget = null;
    this.shakeTimer = 0;
    this.shakeDur = 0.2;
    this.shakeMag = 0;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  shake(mag = 6, dur = 0.22) {
    if (mag >= this.shakeMag || this.shakeTimer <= 0) {
      this.shakeMag = mag;
      this.shakeDur = Math.max(0.05, dur);
      this.shakeTimer = this.shakeDur;
    }
  }

  resize(cssWidth, cssHeight, devicePixelRatio = 1) {
    this.viewW = Math.max(1, cssWidth);
    this.viewH = Math.max(1, cssHeight);
    this.dpr = Math.min(Math.max(1, devicePixelRatio || 1), 2);
  }

  toggleOverview() {
    this.overviewMode = !this.overviewMode;
    this.peekTarget = null;
    return this.overviewMode;
  }

  setOverview(enabled) {
    this.overviewMode = Boolean(enabled);
    if (this.overviewMode) this.peekTarget = null;
  }

  adjustPinchZoom(ratio) {
    if (!Number.isFinite(ratio) || ratio <= 0) return;
    this.pinchZoomFactor = Math.max(0.65, Math.min(1.35, this.pinchZoomFactor * ratio));
  }

  focusOn(wx, wy, duration = 2.4) {
    this.overviewMode = false;
    this.peekTarget = { x: wx, y: wy, timer: duration };
  }

  snapTo(wx, wy) {
    this.x = wx;
    this.y = wy;
  }

  getTargetZoom(act) {
    if (this.overviewMode) {
      return Math.min(this.viewW / (MOBILE_CONFIG.WORLD_WIDTH + 30), this.viewH / (MOBILE_CONFIG.WORLD_HEIGHT + 40));
    }
    const baseVisibleWidth = act === 1 ? 370 : act === 2 ? 420 : act === 3 ? 470 : 520;
    const baseVisibleHeight = act === 1 ? 760 : act === 2 ? 840 : act === 3 ? 920 : 980;
    const zoomByWidth = this.viewW / (baseVisibleWidth / this.pinchZoomFactor);
    const zoomByHeight = this.viewH / (baseVisibleHeight / this.pinchZoomFactor);
    return Math.max(0.42, Math.min(1.5, Math.min(zoomByWidth, zoomByHeight)));
  }

  update(dt, sim, joystickActive = false) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const ratio = this.shakeTimer / Math.max(0.01, this.shakeDur);
      this.shakeX = Math.sin(this.shakeTimer * 95) * this.shakeMag * ratio;
      this.shakeY = Math.cos(this.shakeTimer * 83) * this.shakeMag * ratio;
      if (this.shakeTimer <= 0) {
        this.shakeX = 0;
        this.shakeY = 0;
        this.shakeMag = 0;
      }
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }

    if (joystickActive && this.peekTarget) {
      this.peekTarget = null;
    }
    if (this.peekTarget) {
      this.peekTarget.timer -= dt;
      if (this.peekTarget.timer <= 0) this.peekTarget = null;
    }

    const targetZoom = this.getTargetZoom(sim.act);
    const zBlend = Math.min(1, dt * 6.5);
    this.zoom += (targetZoom - this.zoom) * zBlend;

    let tx = MOBILE_CONFIG.WORLD_WIDTH * 0.5;
    let ty = MOBILE_CONFIG.WORLD_HEIGHT * 0.5;

    if (!this.overviewMode) {
      if (this.peekTarget) {
        tx = this.peekTarget.x;
        ty = this.peekTarget.y;
      } else {
        tx = sim.foreman.x + sim.foreman.vx * 0.18;
        ty = sim.foreman.y + sim.foreman.vy * 0.18;
      }

      const halfW = (this.viewW * 0.5) / Math.max(0.01, this.zoom);
      const halfH = (this.viewH * 0.5) / Math.max(0.01, this.zoom);
      if (halfW * 2 >= MOBILE_CONFIG.WORLD_WIDTH) {
        tx = MOBILE_CONFIG.WORLD_WIDTH * 0.5;
      } else {
        tx = Math.max(halfW - 24, Math.min(MOBILE_CONFIG.WORLD_WIDTH - halfW + 24, tx));
      }
      if (halfH * 2 >= MOBILE_CONFIG.WORLD_HEIGHT) {
        ty = MOBILE_CONFIG.WORLD_HEIGHT * 0.5;
      } else {
        ty = Math.max(halfH - 60, Math.min(MOBILE_CONFIG.WORLD_HEIGHT - halfH + 80, ty));
      }
    }

    const pBlend = Math.min(1, dt * 7.5);
    this.x += (tx - this.x) * pBlend;
    this.y += (ty - this.y) * pBlend;
  }

  worldToScreen(wx, wy) {
    return {
      x: (wx - this.x) * this.zoom + this.viewW * 0.5,
      y: (wy - this.y) * this.zoom + this.viewH * 0.5,
    };
  }

  screenToWorld(sx, sy) {
    return {
      x: (sx - this.viewW * 0.5) / Math.max(0.01, this.zoom) + this.x,
      y: (sy - this.viewH * 0.5) / Math.max(0.01, this.zoom) + this.y,
    };
  }
}

// === src/render/MobileRenderer.js ===
function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Canvas 2D renderer for Hambourg Mobile.
 * Coastal Daylight / Maritime Slate aesthetic with wobbly 3D-ish cargo stacks,
 * parabolic transfer arcs, road congestion glow, onboarding guide arrow, and virtual joystick.
 */
class MobileRenderer {
  constructor() {
    this.time = 0;
    this.arcs = [];
    this.popups = [];
    this.shockwaves = [];
    this.dust = [];
    this.beltParcels = [];
    this.sparks = [];
    this.cranePhases = [0, 0, 0];
    this.baySlideY = [0, 0, 0, 0];
    this.berthShipId = [null, null, null];
    this.berthShipOffsetX = [0, 0, 0];
    this.bayBounce = [0, 0, 0, 0];
    this.slotFlashes = [];
    this.stackPop = 0;
    this.walkPhase = 0;
    this.groundCache = null;
    this.groundCacheKey = '';
  }

  ingestEvents(events, sim, camera = null) {
    if (!Array.isArray(events) || events.length === 0) return;
    const fx = sim.foreman.x;
    const fy = sim.foreman.y - 16;

    for (let i = 0; i < events.length; i += 1) {
      const e = events[i];
      if (e.type === 'pickup') {
        this.stackPop = 1;
        this.spawnArc(e.x, e.y, fx, fy, e.letter, e.kind, 0.22);
      } else if (e.type === 'deliver' || e.type === 'warehouse_deposit') {
        this.spawnArc(fx, fy, e.x, e.y, e.letter, e.kind, 0.2);
      } else if (e.type === 'stack_dropped') {
        const ret = rectCenter(MOBILE_CONFIG.BERTHS[0].stagingPad);
        this.spawnArc(e.x, e.y - 12, ret.x, ret.y, 'S', 'CRATE', 0.28);
        this.spawnPopup(e.x, e.y - 34, `Returned ×${e.count}`, '#F4F1DE');
      } else if (e.type === 'item_loaded') {
        if (Number.isFinite(e.bayId) && e.bayId >= 0 && e.bayId < 4) {
          this.bayBounce[e.bayId] = 5.5;
          const tr = MOBILE_CONFIG.TRUCK_BAYS[e.bayId].truckRect;
          this.slotFlashes.push({ x: tr.x + 2, y: tr.y, w: tr.w - 4, h: 64, t: 0, dur: 0.11 });
        }
        if (e.kind === 'TEU' && sim.flagship.active && !sim.flagship.completed) {
          const hull = MOBILE_CONFIG.ENDGAME.FLAGSHIP_QUAY.hullRect;
          this.spawnArc(e.x, e.y, hull.x + hull.w * 0.5, hull.y + hull.h * 0.5, e.letter, 'TEU', 0.42);
        }
        this.spawnPopup(e.x, e.y - 26, `+$${Math.round(e.amount)}`, '#6EE7B7', 0.98);
      } else if (e.type === 'cash_pickup') {
        this.spawnPopup(e.x, e.y - 30, `+$${Math.round(e.amount)}`, '#6EE7B7');
      } else if (e.type === 'autobank_sweep') {
        this.spawnPopup(sim.foreman.x, sim.foreman.y - 46, `AUTO +$${Math.round(e.amount)}`, '#6EE7B7');
      } else if (e.type === 'truck_dispatched') {
        const bayCfg = MOBILE_CONFIG.TRUCK_BAYS[e.bayId];
        const pad = bayCfg && bayCfg.cashPad;
        if (bayCfg) {
          const tr = bayCfg.truckRect;
          for (let d = 0; d < 3; d += 1) {
            if (this.dust.length < 44) {
              this.dust.push({ x: tr.x + tr.w * (0.3 + d * 0.2), y: tr.y + tr.h - 6, r: 6, life: 0.55, age: 0 });
            }
          }
        }
        if (pad) {
          this.spawnSparks(pad.x + pad.w * 0.5, pad.y + pad.h * 0.5, e.rush ? '#F4D35E' : '#6EE7B7', e.rush ? 12 : 6);
          const streakSuffix = (!e.early && sim.streakMultiplier > 1) ? ` ×${sim.streakMultiplier.toFixed(1)}` : '';
          const text = e.early
            ? (e.amount > 0 ? `EARLY +$${Math.round(e.amount)}` : 'CYCLED')
            : (e.rush ? `⚡ RUSH +$${Math.round(e.amount)}!${streakSuffix}` : `FULL +$${Math.round(e.amount)}!${streakSuffix}`);
          this.spawnPopup(pad.x + pad.w * 0.5, pad.y - 10, text, e.early ? '#FF9F1C' : '#F4D35E', e.rush ? 1.24 : (e.early ? 1.0 : 1.15));
        }
      } else if (e.type === 'train_dispatched') {
        const pad = MOBILE_CONFIG.RAIL_TERMINAL.cashPad;
        const streakSuffix = (!e.early && sim.streakMultiplier > 1) ? ` ×${sim.streakMultiplier.toFixed(1)}` : '';
        const text = e.early
          ? (e.amount > 0 ? `EARLY +$${Math.round(e.amount)}` : 'TRAIN CYCLED')
          : `FULL TRAIN +$${Math.round(e.amount)}!${streakSuffix}`;
        if (!e.early && camera && camera.shake) camera.shake(5.5, 0.22);
        this.spawnPopup(pad.x + pad.w * 0.5, pad.y - 18, text, e.early ? '#FF9F1C' : '#F4D35E', 1.2);
      } else if (e.type === 'vip_delivered') {
        const label = e.byForeman ? `★ HERO VIP +$${e.bonus}!` : `VIP +$${e.bonus}`;
        if (e.byForeman) this.spawnSparks(sim.foreman.x, sim.foreman.y, '#F4D35E', 12);
        this.spawnPopup(sim.foreman.x, sim.foreman.y - 54, label, '#F4D35E', e.byForeman ? 1.3 : 1.2);
      } else if (e.type === 'vip_missed') {
        this.spawnPopup(sim.foreman.x, sim.foreman.y - 54, `-$${e.penalty} VIP`, '#FF8A95');
      } else if (e.type === 'pad_unlocked') {
        this.shockwaves.push({ x: e.x, y: e.y, r: 16, maxR: 135, alpha: 1 });
        this.spawnSparks(e.x, e.y, '#F4D35E', 12);
        if (camera && camera.shake) camera.shake(4.5, 0.18);
        this.spawnPopup(e.x, e.y - 34, `${e.label}!`, '#F4D35E', 1.18);
      } else if (e.type === 'overclock_started') {
        this.shockwaves.push({ x: e.x, y: e.y, r: 20, maxR: 220, alpha: 1 });
        this.spawnSparks(e.x, e.y, '#2EC4B6', 14);
        if (camera && camera.shake) camera.shake(6.5, 0.26);
        this.spawnPopup(e.x, e.y - 38, '⚡ 2× TURBO!', '#2EC4B6', 1.28);
      } else if (e.type === 'streak_lost') {
        this.spawnPopup(sim.foreman.x, sim.foreman.y - 52, 'STREAK RESET', '#FF8A95', 1.1);
      } else if (e.type === 'express_missed') {
        const rp = MOBILE_CONFIG.RAIL_TERMINAL.loadingPad;
        this.spawnPopup(rp.x + rp.w * 0.5, rp.y + 40, 'EXPRESS LEFT!', '#FF9F1C', 1.15);
      } else if (e.type === 'conveyor_move') {
        if (this.beltParcels.length > 18) this.beltParcels.shift();
        this.beltParcels.push({ startX: e.startX, letter: e.letter, t: 0, dur: 0.55 });
      } else if (e.type === 'priority_changed') {
        const text = e.letter ? `★ PRIO ${e.letter}` : 'PRIO OFF';
        const color = e.letter ? '#F4D35E' : '#CBD5E1';
        this.spawnPopup(e.x, e.y - 18, text, color, 1.15);
      } else if (e.type === 'ship_docked' && e.skewLetter) {
        const sp = MOBILE_CONFIG.BERTHS[e.berthId] && MOBILE_CONFIG.BERTHS[e.berthId].shipPos;
        const ct = MOBILE_CONFIG.CARGO_TYPES[e.skewLetter];
        if (sp && ct) {
          this.spawnPopup(sp.x, sp.y - 46, `🌊 ${e.skewLetter} SURGE!`, ct.bg, 1.2);
        }
      } else if (e.type === 'unit_stalled') {
        this.spawnPopup(e.x, e.y - 26, '🔧 STALL!', '#FF8A95', 1.1);
      } else if (e.type === 'wrench_rescue') {
        this.shockwaves.push({ x: e.x, y: e.y, r: 10, maxR: 84, alpha: 1 });
        this.spawnSparks(e.x, e.y, '#6EE7B7', 10);
        if (camera && camera.shake) camera.shake(4.5, 0.16);
        const label = e.byForeman ? `🔧 NITRO 1.5× +$${e.bonus}` : `🚛 TOW +$${e.bonus}`;
        this.spawnPopup(e.x, e.y - 28, label, '#6EE7B7', 1.2);
      } else if (e.type === 'contract_complete') {
        this.shockwaves.push({ x: sim.foreman.x, y: sim.foreman.y, r: 14, maxR: 130, alpha: 1 });
        this.spawnSparks(sim.foreman.x, sim.foreman.y, '#F4D35E', 12);
        if (camera && camera.shake) camera.shake(4.5, 0.18);
        this.spawnPopup(sim.foreman.x, sim.foreman.y - 46, `📋 +$${e.reward}!`, '#F4D35E', 1.22);
      } else if (e.type === 'port_chartered') {
        this.shockwaves.push({ x: sim.foreman.x, y: sim.foreman.y, r: 20, maxR: 260, alpha: 1 });
        this.spawnSparks(sim.foreman.x, sim.foreman.y, '#F4D35E', 16);
        if (camera && camera.shake) camera.shake(8, 0.34);
        this.spawnPopup(sim.foreman.x, sim.foreman.y - 54, `⚓ PORT ${e.portIndex}: ${e.city.toUpperCase()}`, '#F4D35E', 1.35);
      } else if (e.type === 'flagship_arrived') {
        if (camera && camera.focusOn) camera.focusOn(e.x || 760, e.y || 200, 1.8);
        if (camera && camera.shake) camera.shake(6, 0.28);
        this.shockwaves.push({ x: 780, y: 200, r: 20, maxR: 210, alpha: 1 });
        this.spawnSparks(780, 200, '#F4D35E', 16);
        this.spawnPopup(760, 180, `⚓ ${e.name || 'MV HAMBURG'}!`, '#F4D35E', 1.28);
      } else if (e.type === 'flagship_drop') {
        const hull = MOBILE_CONFIG.ENDGAME.FLAGSHIP_QUAY.hullRect;
        this.spawnArc(e.x, e.y, hull.x + hull.w * 0.5, hull.y + hull.h * 0.5, e.letter, 'TEU', 0.24);
        this.spawnSparks(e.x, e.y, '#F4D35E', 10);
        this.spawnPopup(e.x, e.y - 34, `★ ×2 TEU +$${e.amount}`, '#F4D35E', 1.24);
      } else if (e.type === 'flagship_complete') {
        this.shockwaves.push({ x: sim.foreman.x, y: sim.foreman.y, r: 20, maxR: 260, alpha: 1 });
        this.shockwaves.push({ x: 790, y: 180, r: 10, maxR: 220, alpha: 1 });
        this.spawnSparks(sim.foreman.x, sim.foreman.y, '#F4D35E', 18);
        this.spawnSparks(790, 180, '#6EE7B7', 16);
        if (camera && camera.shake) camera.shake(8, 0.34);
        this.spawnPopup(sim.foreman.x, sim.foreman.y - 60, `★ ${e.flagshipName || 'MV HAMBURG'}! ★`, '#F4D35E', 1.4);
      } else if (e.type === 'bailout') {
        this.spawnPopup(sim.foreman.x, sim.foreman.y - 44, `LOAN +$${e.amount}`, '#6EE7B7', 1.2);
      }
    }
  }

  spawnArc(sx, sy, tx, ty, letter, kind, duration = 0.22) {
    if (this.arcs.length > 48) this.arcs.shift();
    this.arcs.push({ sx, sy, tx, ty, letter, kind, t: 0, dur: duration });
  }

  spawnPopup(x, y, text, color = '#FFFFFF', scale = 1) {
    if (this.popups.length > 36) this.popups.shift();
    this.popups.push({ x, y, text, color, scale, t: 0, dur: 1.05 });
  }

  spawnSparks(x, y, color = '#F4D35E', count = 10) {
    for (let i = 0; i < count; i += 1) {
      if (this.sparks.length >= 40) this.sparks.shift();
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 75 + Math.random() * 115;
      this.sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, color, t: 0, dur: 0.42 });
    }
  }

  updateFX(dt, sim) {
    this.time += dt;
    const fSpd = Math.hypot(sim.foreman.vx, sim.foreman.vy);
    if (fSpd > 8) this.walkPhase += dt * (fSpd * 0.055);
    if (this.stackPop > 0) this.stackPop = Math.max(0, this.stackPop - dt * 5.2);
    for (let i = 0; i < 4; i += 1) {
      if (this.bayBounce[i] > 0) {
        this.bayBounce[i] *= Math.max(0, 1 - dt * 11);
        if (this.bayBounce[i] < 0.15) this.bayBounce[i] = 0;
      }
    }
    for (let i = this.slotFlashes.length - 1; i >= 0; i -= 1) {
      this.slotFlashes[i].t += dt;
      if (this.slotFlashes[i].t >= this.slotFlashes[i].dur) this.slotFlashes.splice(i, 1);
    }

    for (let i = 0; i < 3; i += 1) {
      const b = sim.world.berths[i];
      if (b && b.ship && !b.ship.unloadingStalled) {
        this.cranePhases[i] += dt * (b.hasGantry ? 2.4 : 1.3);
      }
      if (b && b.ship) {
        if (b.ship.id !== this.berthShipId[i]) {
          this.berthShipId[i] = b.ship.id;
          this.berthShipOffsetX[i] = -140;
        } else {
          this.berthShipOffsetX[i] += (0 - this.berthShipOffsetX[i]) * Math.min(1, dt * 4.5);
          if (Math.abs(this.berthShipOffsetX[i]) < 0.4) this.berthShipOffsetX[i] = 0;
        }
      } else {
        this.berthShipId[i] = null;
        this.berthShipOffsetX[i] = 0;
      }
    }
    const truckBlend = Math.min(1, dt * 9.5);
    for (let i = 0; i < sim.world.truckBays.length; i += 1) {
      const targetY = sim.world.truckBays[i].order ? 0 : 108;
      this.baySlideY[i] += (targetY - this.baySlideY[i]) * truckBlend;
    }

    for (let i = this.arcs.length - 1; i >= 0; i -= 1) {
      this.arcs[i].t += dt;
      if (this.arcs[i].t >= this.arcs[i].dur) this.arcs.splice(i, 1);
    }
    for (let i = this.beltParcels.length - 1; i >= 0; i -= 1) {
      this.beltParcels[i].t += dt;
      if (this.beltParcels[i].t >= this.beltParcels[i].dur) this.beltParcels.splice(i, 1);
    }
    for (let i = this.sparks.length - 1; i >= 0; i -= 1) {
      const sp = this.sparks[i];
      sp.t += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= Math.max(0, 1 - dt * 3.5);
      sp.vy *= Math.max(0, 1 - dt * 3.5);
      if (sp.t >= sp.dur) this.sparks.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i -= 1) {
      this.popups[i].t += dt;
      this.popups[i].y -= dt * 36;
      if (this.popups[i].t >= this.popups[i].dur) this.popups.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i -= 1) {
      const sw = this.shockwaves[i];
      sw.r += dt * 230;
      sw.alpha = Math.max(0, 1 - sw.r / sw.maxR);
      if (sw.r >= sw.maxR) this.shockwaves.splice(i, 1);
    }
    // Lightweight mud dust puffs behind off-road wheeled fleet
    if (this.dust.length < 44) {
      for (let i = 0; i < sim.fleet.units.length; i += 1) {
        const u = sim.fleet.units[i];
        if (u.kind !== 'PORTER' && !u.onRoad && u.state !== 'IDLE' && Math.random() < 0.22) {
          this.dust.push({ x: u.x, y: u.y, r: 4, life: 0.45, age: 0 });
        }
      }
    }
    for (let i = this.dust.length - 1; i >= 0; i -= 1) {
      const d = this.dust[i];
      d.age += dt;
      d.r += dt * 16;
      if (d.age >= d.life) this.dust.splice(i, 1);
    }
  }

  render(ctx, sim, camera, joystickState, dt) {
    this.updateFX(dt, sim);

    const w = camera.viewW;
    const h = camera.viewH;
    const dpr = camera.dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#163B52';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.5 + (camera.shakeX || 0), h * 0.5 + (camera.shakeY || 0));
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    this.drawWorldBase(ctx, sim);
    this.drawRoads(ctx, sim);
    this.drawBerthsAndShips(ctx, sim);
    this.drawReturnPad(ctx);
    this.drawWarehouse(ctx, sim);
    this.drawTruckBays(ctx, sim);
    this.drawRailTerminal(ctx, sim);
    this.drawFlagshipQuay(ctx, sim);
    this.drawUpgradePads(ctx, sim);
    this.drawCashBills(ctx, sim);
    this.drawOnboardingArrow(ctx, sim);
    this.drawDust(ctx);
    this.drawFleet(ctx, sim);
    this.drawForeman(ctx, sim);
    this.drawFX(ctx);

    ctx.restore();

    this.drawEdgeIndicators(ctx, sim, camera);
    this.drawFtueThumb(ctx, sim, camera, joystickState);

    if (joystickState && joystickState.active) {
      this.drawVirtualJoystick(ctx, joystickState);
    }
  }

  drawWorldBase(ctx, sim) {
    const W = MOBILE_CONFIG.WORLD_WIDTH;
    const H = MOBILE_CONFIG.WORLD_HEIGHT;
    const waterY = MOBILE_CONFIG.WATER_LINE_Y;

    // River water gradient themed by active Port Charter
    const charter = sim.getPortCharter ? sim.getPortCharter() : null;
    const wg = ctx.createLinearGradient(0, 0, 0, waterY);
    wg.addColorStop(0, charter ? charter.waterTop : '#123146');
    wg.addColorStop(0.75, charter ? charter.waterMid : '#1B4965');
    wg.addColorStop(1, charter ? charter.waterLow : '#26617E');
    ctx.fillStyle = wg;
    ctx.fillRect(-160, -240, W + 320, waterY + 240);

    // Subtle animated wave ripples
    ctx.strokeStyle = 'rgba(202, 240, 248, 0.16)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row += 1) {
      const y = 32 + row * 44;
      const offset = ((this.time * (16 + row * 3)) % 140) - 70;
      ctx.beginPath();
      for (let x = -80 + offset; x < W + 80; x += 140) {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 26, y - 4, x + 52, y);
      }
      ctx.stroke();
    }

    // Offshore waiting queue hulls (kept high above docked ship patience bars & labels)
    const q = sim.world.shipQueue;
    for (let i = 0; i < Math.min(4, q.length); i += 1) {
      const ship = q[i];
      const qx = 96 + i * 204;
      const qy = 24;
      const hw = ship.type === 'GIANT_SHIP' ? 78 : 60;
      ctx.fillStyle = ship.inDemurrage ? '#7F1D1D' : '#253C4D';
      drawRoundedRect(ctx, qx - hw * 0.5, qy - 11, hw, 22, 8);
      ctx.fill();
      ctx.strokeStyle = ship.inDemurrage ? '#F87171' : 'rgba(244,241,222,0.35)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${ship.name} · ${ship.hold.length}`, qx, qy + 0.5);
    }

    // Shoreline foam & quay wall shadow
    ctx.fillStyle = 'rgba(230, 246, 250, 0.38)';
    ctx.fillRect(0, waterY - 6, W, 6);

    // Cached static dockland ground (evolves visually from mud -> concrete -> industrial apron by Act!)
    const cacheKey = `${sim.act}:${charter ? charter.portIndex : 1}`;
    if (typeof document !== 'undefined') {
      if (!this.groundCache || this.groundCacheKey !== cacheKey) {
        this.groundCacheKey = cacheKey;
        const off = document.createElement('canvas');
        off.width = W;
        off.height = H - waterY;
        const gctx = off.getContext('2d');
        const groundColor = sim.act >= 3 ? '#68737D' : sim.act === 2 ? '#7E868C' : '#8C7A68';
        gctx.fillStyle = groundColor;
        gctx.fillRect(0, 0, W, H - waterY);

        // Subtle stone/slab joint lines
        gctx.strokeStyle = sim.act >= 3 ? 'rgba(20, 33, 61, 0.16)' : 'rgba(56, 45, 36, 0.14)';
        gctx.lineWidth = 1;
        gctx.beginPath();
        for (let x = 0; x <= W; x += 80) {
          gctx.moveTo(x, 145);
          gctx.lineTo(x, H - waterY);
        }
        for (let y = 145; y <= H - waterY; y += 80) {
          gctx.moveTo(0, y);
          gctx.lineTo(W, y);
        }
        gctx.stroke();

        // Industrial safety edge stripes in Acts III–IV
        if (sim.act >= 3) {
          gctx.fillStyle = 'rgba(244, 211, 94, 0.45)';
          gctx.fillRect(0, 142, W, 4);
        }

        // Concrete quay coping apron along north edge
        gctx.fillStyle = sim.act >= 3 ? '#CBD5E1' : '#B8BEC4';
        gctx.fillRect(0, 0, W, 146);
        gctx.fillStyle = '#6E7780';
        gctx.fillRect(0, 0, W, 10);

        // Mooring bollards
        for (let x = 36; x < W; x += 96) {
          gctx.fillStyle = '#2B3644';
          gctx.beginPath();
          gctx.arc(x, 16, 5.5, 0, Math.PI * 2);
          gctx.fill();
          gctx.fillStyle = '#CBD5E1';
          gctx.beginPath();
          gctx.arc(x - 1.5, 14.5, 2, 0, Math.PI * 2);
          gctx.fill();
        }
        this.groundCache = off;
      }
      ctx.drawImage(this.groundCache, 0, waterY);
    } else {
      ctx.fillStyle = '#8C7A68';
      ctx.fillRect(0, waterY, W, H - waterY);
    }

    // Mud warning hint strip in middle yard before roads are paved
    const mainRoad = sim.roadNetwork.getSegment('LANE_WEST');
    if (mainRoad && !mainRoad.paved && sim.act <= 2) {
      ctx.fillStyle = 'rgba(72, 58, 46, 0.28)';
      ctx.fillRect(mainRoad.x, mainRoad.y, mainRoad.w, mainRoad.h);
      ctx.save();
      ctx.translate(mainRoad.x + mainRoad.w * 0.5, 720);
      ctx.rotate(-Math.PI * 0.5);
      ctx.fillStyle = 'rgba(244, 241, 222, 0.48)';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MUD · 30% VEHICLE SPEED', 0, 4);
      ctx.restore();
    }

    // Subtle Charter city stencil watermark on the dockyard
    if (charter) {
      ctx.fillStyle = 'rgba(244, 241, 222, 0.13)';
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${charter.city.toUpperCase()} · PORT ${charter.portIndex}`, 430, 790);
    }

    // Perimeter border shadow
    ctx.strokeStyle = 'rgba(15, 29, 43, 0.45)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, waterY + 3, W - 6, H - waterY - 6);
  }

  drawRoads(ctx, sim) {
    const segs = sim.roadNetwork.segments;
    // Pass 1: outer curb rects for all paved segments
    ctx.fillStyle = '#94A3B8';
    for (let i = 0; i < segs.length; i += 1) {
      const s = segs[i];
      if (!s.paved) continue;
      ctx.fillRect(s.x, s.y, s.w, s.h);
    }

    // Pass 2: inset inner asphalt deck (fuses overlapping intersections cleanly)
    ctx.fillStyle = '#2B3644';
    for (let i = 0; i < segs.length; i += 1) {
      const s = segs[i];
      if (!s.paved) continue;
      ctx.fillRect(s.x + 3, s.y + 3, s.w - 6, s.h - 6);
    }

    // Pass 3: dashed centerlines + congestion amber/red overlays
    for (let i = 0; i < segs.length; i += 1) {
      const s = segs[i];
      if (!s.paved) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([16, 14]);
      ctx.beginPath();
      if (s.w > s.h) {
        ctx.moveTo(s.x + 12, s.y + s.h * 0.5);
        ctx.lineTo(s.x + s.w - 12, s.y + s.h * 0.5);
      } else {
        ctx.moveTo(s.x + s.w * 0.5, s.y + 12);
        ctx.lineTo(s.x + s.w * 0.5, s.y + s.h - 12);
      }
      ctx.stroke();
      ctx.restore();

      if (s.congestionRatio >= MOBILE_CONFIG.CONGESTION.amberRatio) {
        const isRed = s.congestionRatio >= MOBILE_CONFIG.CONGESTION.redRatio;
        const pulse = isRed ? (0.28 + Math.sin(this.time * 8) * 0.12) : 0.22;
        ctx.fillStyle = isRed ? `rgba(232, 72, 85, ${pulse})` : `rgba(255, 159, 28, ${pulse})`;
        ctx.fillRect(s.x + 3, s.y + 3, s.w - 6, s.h - 6);
        ctx.strokeStyle = isRed ? '#E84855' : '#FF9F1C';
        ctx.lineWidth = 3;
        ctx.strokeRect(s.x + 1.5, s.y + 1.5, s.w - 3, s.h - 3);
      }
    }
  }

  drawBerthsAndShips(ctx, sim) {
    for (let i = 0; i < sim.world.berths.length; i += 1) {
      const berth = sim.world.berths[i];
      const cfg = MOBILE_CONFIG.BERTHS[i];
      const sp = cfg.stagingPad;

      if (!berth.unlocked) {
        ctx.save();
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = 'rgba(20, 33, 61, 0.35)';
        ctx.lineWidth = 2.5;
        drawRoundedRect(ctx, sp.x, sp.y, sp.w, sp.h, 10);
        ctx.stroke();
        ctx.fillStyle = 'rgba(20, 33, 61, 0.5)';
        ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`BERTH ${i + 1} LOCKED`, sp.x + sp.w * 0.5, sp.y + sp.h * 0.5);
        ctx.restore();
        continue;
      }

      // Pier deck surface (timber -> concrete when gantry unlocked)
      ctx.fillStyle = berth.hasGantry ? '#CBD5E1' : '#B08968';
      drawRoundedRect(ctx, sp.x - 10, MOBILE_CONFIG.WATER_LINE_Y - 12, sp.w + 20, 128, 8);
      ctx.fill();
      if (!berth.hasGantry) {
        ctx.strokeStyle = 'rgba(84, 56, 36, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let px = sp.x; px <= sp.x + sp.w; px += 14) {
          ctx.moveTo(px, MOBILE_CONFIG.WATER_LINE_Y - 12);
          ctx.lineTo(px, MOBILE_CONFIG.WATER_LINE_Y + 114);
        }
        ctx.stroke();
      }

      // Gangplank boost zone
      const gp = cfg.gangplankZone;
      ctx.fillStyle = 'rgba(244, 211, 94, 0.28)';
      ctx.fillRect(gp.x, gp.y, gp.w, gp.h);
      ctx.strokeStyle = '#F4D35E';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(gp.x, gp.y, gp.w, gp.h);

      // Staging pad
      ctx.fillStyle = 'rgba(15, 29, 43, 0.22)';
      drawRoundedRect(ctx, sp.x, sp.y, sp.w, sp.h, 8);
      ctx.fill();
      ctx.strokeStyle = '#F4F1DE';
      ctx.lineWidth = 2;
      ctx.stroke();

      const cap = berth.ship && berth.ship.kind === 'TEU' ? cfg.maxTeu : cfg.maxCrates;
      ctx.fillStyle = '#F4F1DE';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`PIER ${i + 1} · ${berth.staging.length}/${cap}`, sp.x + 6, sp.y + 4);

      // Draw staged cargo grid (grouped visually with count badge if > 14)
      this.drawStagedCargoGrid(ctx, berth.staging, sp.x + 10, sp.y + 20, sp.w - 20, sp.h - 24, 14);

      // Winch / Gantry crane
      if (berth.hasWinch || berth.hasGantry) {
        const trolleyOffset = Math.sin(this.cranePhases[i]) * 26;
        const tx = sp.x + sp.w * 0.5 + trolleyOffset;
        ctx.fillStyle = berth.hasGantry ? '#D97706' : '#475569';
        ctx.fillRect(sp.x - 4, MOBILE_CONFIG.WATER_LINE_Y - 14, sp.w + 8, berth.hasGantry ? 12 : 8);
        ctx.fillStyle = '#F4D35E';
        ctx.fillRect(tx - 10, MOBILE_CONFIG.WATER_LINE_Y - 19, 20, 20);
        if (berth.ship && !berth.ship.unloadingStalled && berth.ship.hold.length > 0) {
          const topItem = berth.ship.hold[berth.ship.hold.length - 1];
          const ct = MOBILE_CONFIG.CARGO_TYPES[topItem.letter] || MOBILE_CONFIG.CARGO_TYPES.S;
          ctx.fillStyle = ct.bg;
          ctx.fillRect(tx - 4, MOBILE_CONFIG.WATER_LINE_Y + 3, 8, 7);
          ctx.strokeStyle = ct.border;
          ctx.lineWidth = 1;
          ctx.strokeRect(tx - 4, MOBILE_CONFIG.WATER_LINE_Y + 3, 8, 7);
        }
      }

      // Docked ship (subtle water bob + arrival wake lines)
      if (berth.ship) {
        const offX = this.berthShipOffsetX[i] || 0;
        const shipX = cfg.shipPos.x + offX;
        const bobY = Math.sin(this.time * 2.1 + i * 1.3) * 1.5;
        if (offX < -2) {
          const wakeAlpha = Math.min(0.45, Math.abs(offX) / 90);
          ctx.save();
          ctx.strokeStyle = `rgba(224, 247, 250, ${wakeAlpha})`;
          ctx.lineWidth = 2.5;
          const sternX = shipX - (berth.ship.type === 'GIANT_SHIP' ? 118 : 82);
          ctx.beginPath();
          ctx.moveTo(sternX, cfg.shipPos.y + bobY - 4);
          ctx.lineTo(sternX - 38, cfg.shipPos.y + bobY - 20);
          ctx.moveTo(sternX, cfg.shipPos.y + bobY + 4);
          ctx.lineTo(sternX - 38, cfg.shipPos.y + bobY + 20);
          ctx.stroke();
          ctx.restore();
        }
        this.drawShip(ctx, berth.ship, shipX, cfg.shipPos.y + bobY);
      }
    }
  }

  drawShip(ctx, ship, cx, cy) {
    const isGiant = ship.type === 'GIANT_SHIP';
    const shipCfg = MOBILE_CONFIG.SHIPS[ship.type] || MOBILE_CONFIG.SHIPS.CRATE_SHIP;
    const w = shipCfg.renderW || 162;
    const h = shipCfg.renderH || 52;
    const bowLen = isGiant ? 20 : 16;
    const leftX = cx - w * 0.5;
    const rightX = cx + w * 0.5;
    const topY = cy - h * 0.5;
    const botY = cy + h * 0.5;

    const traceHull = (ox = 0, oy = 0) => {
      ctx.beginPath();
      ctx.moveTo(leftX + ox, cy + oy);
      ctx.quadraticCurveTo(leftX + bowLen * 0.45 + ox, topY + oy, leftX + bowLen + ox, topY + oy);
      ctx.lineTo(rightX - 10 + ox, topY + oy);
      ctx.quadraticCurveTo(rightX + ox, topY + oy, rightX + ox, topY + 10 + oy);
      ctx.lineTo(rightX + ox, botY - 10 + oy);
      ctx.quadraticCurveTo(rightX + ox, botY + oy, rightX - 10 + ox, botY + oy);
      ctx.lineTo(leftX + bowLen + ox, botY + oy);
      ctx.quadraticCurveTo(leftX + bowLen * 0.45 + ox, botY + oy, leftX + ox, cy + oy);
      ctx.closePath();
    };

    // Water shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    traceHull(4, 6);
    ctx.fill();

    // Hull
    ctx.fillStyle = ship.inDemurrage ? '#8B2635' : isGiant ? '#1E293B' : '#2E4057';
    traceHull(0, 0);
    ctx.fill();
    ctx.strokeStyle = ship.inDemurrage ? '#FF8A95' : '#9FB3C8';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Hold deck
    const deckW = w - bowLen - 34;
    const deckH = h - 18;
    const deckX = leftX + bowLen + 2;
    ctx.fillStyle = '#14213D';
    drawRoundedRect(ctx, deckX, cy - deckH * 0.5, deckW, deckH, 5);
    ctx.fill();

    // Remaining cargo visual bar blocks
    const ratio = ship.initialCount > 0 ? ship.hold.length / ship.initialCount : 0;
    const cols = isGiant ? 8 : 6;
    const filledBlocks = Math.ceil(ratio * cols * 2);
    const bw = (deckW - 8) / cols;
    const bh = (deckH - 8) / 2;
    for (let idx = 0; idx < filledBlocks; idx += 1) {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const sample = ship.hold[Math.min(ship.hold.length - 1, idx)];
      const ct = MOBILE_CONFIG.CARGO_TYPES[sample ? sample.letter : 'S'];
      ctx.fillStyle = ct.bg;
      ctx.fillRect(deckX + 4 + col * bw + 1, cy - deckH * 0.5 + 4 + row * bh + 1, bw - 2, bh - 2);
    }

    // White bridge superstructure on right stern
    ctx.fillStyle = '#F4F1DE';
    drawRoundedRect(ctx, rightX - 24, topY + 8, 17, h - 16, 4);
    ctx.fill();

    // Patience progress bar above ship
    const pRatio = ship.maxPatience > 0 ? Math.max(0, ship.patience / ship.maxPatience) : 0;
    const barW = w - 24;
    const barY = cy - h * 0.5 - 14;
    ctx.fillStyle = 'rgba(15, 29, 43, 0.85)';
    drawRoundedRect(ctx, cx - barW * 0.5, barY, barW, 8, 4);
    ctx.fill();
    ctx.fillStyle = ship.inDemurrage ? '#E84855' : pRatio < 0.35 ? '#FF9F1C' : '#2EC4B6';
    if (pRatio > 0) {
      drawRoundedRect(ctx, cx - barW * 0.5, barY, barW * pRatio, 8, 4);
      ctx.fill();
    }

    // Label badge
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    if (ship.inDemurrage) {
      ctx.fillStyle = '#FF8A95';
      ctx.fillText(`DEMURRAGE -$${ship.demurragePerSec}/s`, cx, barY - 2);
    } else if (ship.unloadingStalled) {
      ctx.fillStyle = '#F4D35E';
      ctx.fillText('STALLED · CLEAR PIER', cx, barY - 2);
    } else {
      ctx.fillStyle = '#F4F1DE';
      ctx.fillText(`${ship.name} · ${ship.hold.length} ${ship.kind}`, cx, barY - 2);
    }

    // Color-Skewed Surge badge & bow stripe
    if (ship.skewLetter) {
      const ct = MOBILE_CONFIG.CARGO_TYPES[ship.skewLetter] || MOBILE_CONFIG.CARGO_TYPES.S;
      ctx.fillStyle = ct.bg;
      drawRoundedRect(ctx, cx - w * 0.5 + 4, cy - h * 0.5 + 10, 10, h - 20, 4);
      ctx.fill();
      const pw = 86;
      const ph = 17;
      const px = cx - pw * 0.5;
      const py = cy + h * 0.5 + 2;
      ctx.fillStyle = 'rgba(15, 29, 43, 0.92)';
      drawRoundedRect(ctx, px, py, pw, ph, 6);
      ctx.fill();
      ctx.strokeStyle = ct.bg;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = ct.bg;
      ctx.font = '800 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🌊 ${ship.skewLetter} SURGE`, cx, py + ph * 0.5 + 0.5);
    }
  }

  drawStagedCargoGrid(ctx, items, x, y, w, h, maxDrawn = 14) {
    if (items.length === 0) return;
    const showCount = Math.min(items.length, maxDrawn);
    const cols = Math.max(4, Math.floor(w / 22));
    for (let i = 0; i < showCount; i += 1) {
      const c = items[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const px = x + col * 22;
      const py = y + row * 22;
      if (py + 18 > y + h + 10) break;
      this.drawCargoUnit(ctx, px, py, c.kind === 'TEU' ? 19 : 17, c.letter, c.kind, c.vip);
    }
    if (items.length > showCount) {
      const bx = x + w - 34;
      const by = y + h - 18;
      ctx.fillStyle = '#0F1D2B';
      drawRoundedRect(ctx, bx, by, 36, 18, 6);
      ctx.fill();
      ctx.fillStyle = '#F4D35E';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${items.length - showCount}`, bx + 18, by + 9);
    }
  }

  drawCargoUnit(ctx, x, y, size, letter, kind, vip = false) {
    const ct = MOBILE_CONFIG.CARGO_TYPES[letter] || MOBILE_CONFIG.CARGO_TYPES.S;
    const isTeu = kind === 'TEU';
    const w = isTeu ? size * 1.16 : size;
    const h = size * 0.92;
    // Drop bevel
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(x + 1.5, y + 2, w, h);
    // Body
    ctx.fillStyle = ct.bg;
    drawRoundedRect(ctx, x, y, w, h, isTeu ? 2 : 3);
    ctx.fill();
    // Corrugation stripe for containers
    if (isTeu) {
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(x + 3, y + 1, 1.5, h - 2);
      ctx.fillRect(x + w - 4.5, y + 1, 1.5, h - 2);
    }
    ctx.strokeStyle = vip ? '#F4D35E' : ct.border;
    ctx.lineWidth = vip ? 2.4 : 1.4;
    ctx.stroke();

    ctx.fillStyle = ct.fg;
    ctx.font = `800 ${Math.round(size * 0.56)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, x + w * 0.5, y + h * 0.54);
  }

  drawReturnPad(ctx) {
    const r = MOBILE_CONFIG.RETURN_PAD;
    ctx.fillStyle = 'rgba(15, 29, 43, 0.6)';
    drawRoundedRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#9FB3C8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#F4F1DE';
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('↩', r.x + r.w * 0.5, r.y + r.h * 0.42);
    ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DUMP', r.x + r.w * 0.5, r.y + r.h * 0.72);
  }

  drawWarehouse(ctx, sim) {
    const wh = MOBILE_CONFIG.WAREHOUSE;
    const ip = wh.intakePad;
    if (!sim.world.warehouseUnlocked) {
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = 'rgba(244, 241, 222, 0.3)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, ip.x, ip.y, ip.w, 160, 14);
      ctx.stroke();
      ctx.fillStyle = 'rgba(244, 241, 222, 0.5)';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('4-BIN S / F / T / Z SORTING WAREHOUSE', ip.x + ip.w * 0.5, ip.y + 80);
      ctx.restore();
      return;
    }

    // Intake conveyor pad (top)
    ctx.fillStyle = '#1E3A52';
    drawRoundedRect(ctx, ip.x, ip.y, ip.w, ip.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#2EC4B6';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#E0F2F1';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⬇  AUTO-SORT INTAKE  (ANY S / F / T / Z)  ⬇', ip.x + ip.w * 0.5, ip.y + ip.h * 0.5);

    // Warehouse -> Rail Conveyor Belt (animated across pillar lane x:132..754, y:454..470)
    if (sim.world.conveyorUnlocked) {
      const bx = 132;
      const by = 454;
      const bw = 622;
      const bh = 16;
      const turbo = sim.overclockTimer > 0;
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = turbo ? '#2EC4B6' : '#F4D35E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + bw, by);
      ctx.moveTo(bx, by + bh);
      ctx.lineTo(bx + bw, by + bh);
      ctx.stroke();

      // Animated chevron arrows
      const offset = (this.time * (turbo ? 120 : 60)) % 24;
      ctx.strokeStyle = turbo ? 'rgba(46, 196, 182, 0.85)' : 'rgba(244, 211, 94, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let cx = bx + offset; cx < bx + bw - 8; cx += 24) {
        ctx.moveTo(cx, by + 4);
        ctx.lineTo(cx + 6, by + bh * 0.5);
        ctx.lineTo(cx, by + bh - 4);
      }
      ctx.stroke();

      // Gliding TEU parcels
      for (let i = 0; i < this.beltParcels.length; i += 1) {
        const bp = this.beltParcels[i];
        const p = Math.min(1, bp.t / bp.dur);
        const px = bp.startX + (754 - bp.startX) * p;
        this.drawCargoUnit(ctx, px - 8, by + 0.5, 14, bp.letter, 'TEU', false);
      }
    }

    // Small structural pillars
    for (let i = 0; i < wh.pillars.length; i += 1) {
      const p = wh.pillars[i];
      ctx.fillStyle = '#334155';
      drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 5);
      ctx.fill();
    }

    // 4 colored chute pads
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
      const L = MOBILE_CONFIG.CARGO_KEYS[i];
      const ct = MOBILE_CONFIG.CARGO_TYPES[L];
      const pad = wh.chutePads[L];
      const bin = sim.world.bins[L];
      const cap = sim.world.containerized ? wh.maxTeuPerBin : wh.maxCratesPerBin;
      const fillRatio = Math.min(1, bin.length / cap);
      const isPrio = sim.world.priorityLetter === L;

      ctx.fillStyle = isPrio ? '#26210E' : '#162636';
      drawRoundedRect(ctx, pad.x, pad.y, pad.w, pad.h, 10);
      ctx.fill();
      ctx.strokeStyle = isPrio ? '#F4D35E' : ct.bg;
      ctx.lineWidth = isPrio ? 3.5 : 2.5;
      ctx.stroke();

      // Capacity bar
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(pad.x + 10, pad.y + pad.h - 14, pad.w - 20, 7);
      ctx.fillStyle = ct.bg;
      ctx.fillRect(pad.x + 10, pad.y + pad.h - 14, (pad.w - 20) * fillRatio, 7);

      ctx.fillStyle = ct.bg;
      ctx.font = '800 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(L, pad.x + 12, pad.y + 24);

      if (isPrio) {
        ctx.fillStyle = '#F4D35E';
        ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★ PRIO', pad.x + pad.w * 0.44, pad.y + 24);
      }

      ctx.fillStyle = '#F4F1DE';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${bin.length}/${cap}`, pad.x + pad.w - 12, pad.y + 24);
    }

    // Walk-On S/F/T/Z Priority Floor Switches (west of Warehouse)
    const switches = wh.prioritySwitches;
    for (let i = 0; i < MOBILE_CONFIG.CARGO_KEYS.length; i += 1) {
      const L = MOBILE_CONFIG.CARGO_KEYS[i];
      const ct = MOBILE_CONFIG.CARGO_TYPES[L];
      const sw = switches[L];
      const active = sim.world.priorityLetter === L;
      const dwelling = sim.prioritySwitchDwell && sim.prioritySwitchDwell.letter === L && !sim.prioritySwitchDwell.locked;

      ctx.save();
      ctx.fillStyle = active ? '#F4D35E' : '#14213D';
      drawRoundedRect(ctx, sw.x, sw.y, sw.w, sw.h, 8);
      ctx.fill();
      ctx.strokeStyle = active ? '#FFFFFF' : ct.bg;
      ctx.lineWidth = active ? 2.6 : 1.8;
      ctx.stroke();

      if (dwelling && sim.prioritySwitchDwell.dwell > 0) {
        const dp = Math.min(1, sim.prioritySwitchDwell.dwell / MOBILE_CONFIG.ENDGAME.PRIORITY_SWITCH_DWELL);
        ctx.fillStyle = active ? '#14213D' : '#F4D35E';
        drawRoundedRect(ctx, sw.x + 5, sw.y + sw.h - 6, (sw.w - 10) * dp, 3.5, 2);
        ctx.fill();
      }

      ctx.fillStyle = active ? '#14213D' : ct.bg;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(active ? `★ ${L}` : L, sw.x + sw.w * 0.5, sw.y + 13);

      ctx.fillStyle = active ? '#14213D' : 'rgba(244, 241, 222, 0.65)';
      ctx.font = '700 7.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(active ? 'ACTIVE' : 'PRIO', sw.x + sw.w * 0.5, sw.y + 25);
      ctx.restore();
    }
  }

  drawTruckBays(ctx, sim) {
    for (let i = 0; i < sim.world.truckBays.length; i += 1) {
      const bay = sim.world.truckBays[i];
      const cfg = MOBILE_CONFIG.TRUCK_BAYS[i];
      const lp = cfg.loadingPad;
      const cp = cfg.cashPad;
      const tr = cfg.truckRect;

      if (!bay.unlocked) {
        ctx.save();
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = 'rgba(15, 29, 43, 0.35)';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, lp.x, lp.y, lp.w, tr.y + tr.h - lp.y, 10);
        ctx.stroke();
        ctx.fillStyle = 'rgba(15, 29, 43, 0.55)';
        ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`BAY ${i + 1} LOCKED`, lp.x + lp.w * 0.5, tr.y + tr.h * 0.5);
        ctx.restore();
        continue;
      }

      // Front split service zone: subtle shared apron frame
      ctx.fillStyle = 'rgba(15, 29, 43, 0.25)';
      drawRoundedRect(ctx, lp.x - 2, lp.y - 2, tr.w + 4, lp.h + 4, 10);
      ctx.fill();

      // Left half: Deliver / Load pad
      const hasOrder = Boolean(bay.order);
      ctx.fillStyle = hasOrder ? 'rgba(15, 29, 43, 0.72)' : 'rgba(15, 29, 43, 0.45)';
      drawRoundedRect(ctx, lp.x, lp.y, lp.w, lp.h, 8);
      ctx.fill();
      ctx.strokeStyle = hasOrder ? '#F4D35E' : '#64748B';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Mini crate icon + DROP ↓ label inside Deliver half
      const lcx = lp.x + lp.w * 0.5;
      ctx.fillStyle = hasOrder ? '#F4D35E' : '#94A3B8';
      drawRoundedRect(ctx, lcx - 8, lp.y + 8, 16, 14, 3);
      ctx.fill();
      ctx.strokeStyle = hasOrder ? '#14213D' : '#475569';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lcx - 8, lp.y + 15);
      ctx.lineTo(lcx + 8, lp.y + 15);
      ctx.moveTo(lcx, lp.y + 8);
      ctx.lineTo(lcx, lp.y + 22);
      ctx.stroke();
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DROP ↓', lcx, lp.y + 38);

      // Right half: Cash pickup pad
      ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
      drawRoundedRect(ctx, cp.x, cp.y, cp.w, cp.h, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#D1FAE5';
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$$$', cp.x + cp.w * 0.5, cp.y + cp.h * 0.5);

      // Recessed dock-well outline for solid truck bay
      ctx.save();
      ctx.fillStyle = 'rgba(15, 29, 43, 0.35)';
      drawRoundedRect(ctx, tr.x, tr.y, tr.w, tr.h, 10);
      ctx.fill();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();

      // Solid truck vehicle body (cargo bed with slots + hood & cab), slides smoothly + bounces on load
      const isRush = Boolean(bay.order && bay.order.isRush);
      const slideY = (this.baySlideY[i] || 0) + (this.bayBounce[i] || 0);
      if (bay.order || slideY > 0.5) {
        const bedX = tr.x + 2;
        const bedY = tr.y + slideY;
        const bedW = tr.w - 4;
        const bedH = 64;

        // Cargo bed (golden glow on Rush Orders!)
        ctx.fillStyle = isRush ? '#2A2110' : '#1E293B';
        drawRoundedRect(ctx, bedX, bedY, bedW, bedH, 8);
        ctx.fill();
        ctx.strokeStyle = isRush ? '#F4D35E' : '#94A3B8';
        ctx.lineWidth = isRush ? 3 : 2;
        ctx.stroke();

        // Required cargo slots mounted visually on the truck bed
        if (bay.order) {
          const slots = bay.order.slots;
          const sw = slots.length <= 2 ? 46 : 31;
          const gap = slots.length <= 2 ? 14 : 4;
          const totalW = slots.length * sw + (slots.length - 1) * gap;
          const startX = bedX + (bedW - totalW) * 0.5;
          const sy = bedY + (bedH - 30) * 0.5;
          for (let s = 0; s < slots.length; s += 1) {
            const sl = slots[s];
            const ct = MOBILE_CONFIG.CARGO_TYPES[sl.letter];
            const sx = startX + s * (sw + gap);
            if (sl.filled) {
              this.drawCargoUnit(ctx, sx, sy, 30, sl.letter, bay.order.kind, false);
            } else {
              ctx.fillStyle = 'rgba(255,255,255,0.08)';
              drawRoundedRect(ctx, sx, sy, sw, 30, 5);
              ctx.fill();
              ctx.save();
              ctx.setLineDash([4, 3]);
              ctx.strokeStyle = ct.bg;
              ctx.lineWidth = 2.2;
              ctx.stroke();
              ctx.restore();
              ctx.fillStyle = ct.bg;
              ctx.font = '800 15px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(sl.letter, sx + sw * 0.5, sy + 15.5);
            }
          }
        }

        // Trailer/chassis connector & hood
        ctx.fillStyle = '#475569';
        ctx.fillRect(tr.x + tr.w * 0.5 - 18, tr.y + 62 + slideY, 36, 8);
        ctx.fillStyle = isRush ? '#F4D35E' : (bay.order && bay.order.isSemi ? '#1E3A5F' : '#E2E8F0');
        drawRoundedRect(ctx, tr.x + 12, tr.y + 66 + slideY, tr.w - 24, 48, 8);
        ctx.fill();
        // Windshield
        ctx.fillStyle = '#0F1D2B';
        ctx.fillRect(tr.x + 20, tr.y + 76 + slideY, tr.w - 40, 12);
        // Cab front bumper
        ctx.fillStyle = bay.order && bay.order.isSemi ? '#FF9F1C' : '#E84855';
        drawRoundedRect(ctx, tr.x + 28, tr.y + 110 + slideY, tr.w - 56, 24, 6);
        ctx.fill();

        if (isRush) {
          ctx.fillStyle = '#14213D';
          drawRoundedRect(ctx, tr.x + 20, tr.y + 92 + slideY, tr.w - 40, 17, 5);
          ctx.fill();
          ctx.fillStyle = '#F4D35E';
          ctx.font = '800 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`⚡ RUSH ${Math.ceil(bay.order.rushTimer)}s · 2×`, tr.x + tr.w * 0.5, tr.y + 100.5 + slideY);
        }
      } else {
        ctx.fillStyle = 'rgba(244,241,222,0.85)';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NEXT TRUCK...', tr.x + tr.w * 0.5, tr.y + tr.h * 0.45);
      }
    }
  }

  drawFlagshipQuay(ctx, sim) {
    const fs = sim.flagship;
    if (!fs || !fs.active) return;
    const fq = MOBILE_CONFIG.ENDGAME.FLAGSHIP_QUAY;
    const hr = fq.hullRect;
    const dp = fq.dropPad;

    // Golden direct-drop pad (×2 Flagship TEU progress!)
    if (!fs.completed) {
      const pulse = 0.72 + Math.sin(this.time * 5) * 0.24;
      ctx.fillStyle = 'rgba(15, 29, 43, 0.84)';
      drawRoundedRect(ctx, dp.x, dp.y, dp.w, dp.h, 8);
      ctx.fill();
      ctx.fillStyle = `rgba(244, 211, 94, ${0.14 + Math.sin(this.time * 5) * 0.06})`;
      drawRoundedRect(ctx, dp.x, dp.y, dp.w, dp.h, 8);
      ctx.fill();
      ctx.strokeStyle = `rgba(244, 211, 94, ${pulse})`;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.fillStyle = '#FFF9EB';
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FLAGSHIP', dp.x + dp.w * 0.5, dp.y + dp.h * 0.32);
      ctx.fillStyle = '#F4D35E';
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.fillText('×2 TEU', dp.x + dp.w * 0.5, dp.y + dp.h * 0.54);
      ctx.fillStyle = '#6EE7B7';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.fillText(`+$${MOBILE_CONFIG.ENDGAME.FLAGSHIP_DIRECT_CASH}`, dp.x + dp.w * 0.5, dp.y + dp.h * 0.74);
    }

    // Animated departure slide when Flagship completes
    let slideUp = 0;
    if (fs.departing && fs.departTimer > 0) {
      const p = 1 - fs.departTimer / 1.4;
      slideUp = -p * p * 380;
    } else if (fs.completed && fs.departTimer <= 0) {
      return;
    }

    ctx.save();
    ctx.translate(0, slideUp);

    // Monumental vertical pointed-bow hull
    const cx = hr.x + hr.w * 0.5;
    const traceV = (ox = 0, oy = 0) => {
      ctx.beginPath();
      ctx.moveTo(cx + ox, hr.y + oy);
      ctx.quadraticCurveTo(hr.x + hr.w + ox, hr.y + 18 + oy, hr.x + hr.w + ox, hr.y + 42 + oy);
      ctx.lineTo(hr.x + hr.w + ox, hr.y + hr.h - 16 + oy);
      ctx.quadraticCurveTo(hr.x + hr.w + ox, hr.y + hr.h + oy, hr.x + hr.w - 16 + ox, hr.y + hr.h + oy);
      ctx.lineTo(hr.x + 16 + ox, hr.y + hr.h + oy);
      ctx.quadraticCurveTo(hr.x + ox, hr.y + hr.h + oy, hr.x + ox, hr.y + hr.h - 16 + oy);
      ctx.lineTo(hr.x + ox, hr.y + 42 + oy);
      ctx.quadraticCurveTo(hr.x + ox, hr.y + 18 + oy, cx + ox, hr.y + oy);
      ctx.closePath();
    };

    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    traceV(4, 6);
    ctx.fill();
    ctx.fillStyle = fs.inDemurrage ? '#7F1D1D' : '#0F2537';
    traceV(0, 0);
    ctx.fill();
    ctx.strokeStyle = fs.inDemurrage ? '#F87171' : '#F4D35E';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Ship name stencil near bow
    ctx.fillStyle = '#F4D35E';
    ctx.font = '800 8px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fs.name || 'MV HAMBURG', cx, hr.y + 46);

    // 4 real-time S/F/T/Z cargo hold bays
    const keys = MOBILE_CONFIG.CARGO_KEYS;
    for (let i = 0; i < keys.length; i += 1) {
      const L = keys[i];
      const ct = MOBILE_CONFIG.CARGO_TYPES[L];
      const by = hr.y + 62 + i * 52;
      const bw = hr.w - 20;
      const bh = 44;
      const ratio = Math.min(1, (fs.delivered[L] || 0) / Math.max(1, fs.targetPerLetter));
      ctx.fillStyle = '#1E293B';
      drawRoundedRect(ctx, hr.x + 10, by, bw, bh, 6);
      ctx.fill();
      if (ratio > 0) {
        ctx.fillStyle = ct.bg;
        drawRoundedRect(ctx, hr.x + 12, by + bh - 4 - (bh - 8) * ratio, bw - 4, (bh - 8) * ratio, 4);
        ctx.fill();
      }
      ctx.strokeStyle = ct.bg;
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, hr.x + 10, by, bw, bh, 6);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${L} ${fs.delivered[L]}/${fs.targetPerLetter}`, cx, by + bh * 0.5);
    }

    // High Tide timer badge at stern
    ctx.fillStyle = fs.inDemurrage ? '#E84855' : '#14213D';
    drawRoundedRect(ctx, hr.x + 8, hr.y + hr.h - 34, hr.w - 16, 22, 6);
    ctx.fill();
    ctx.fillStyle = fs.inDemurrage ? '#FFFFFF' : '#F4D35E';
    ctx.font = '800 8.5px "JetBrains Mono", monospace';
    ctx.fillText(
      fs.inDemurrage ? `-${MOBILE_CONFIG.ENDGAME.FLAGSHIP_DEMURRAGE_PER_SEC}$/s` : `⏱ ${Math.ceil(fs.tideTimer)}s · S`,
      cx,
      hr.y + hr.h - 23
    );
    ctx.restore();
  }

  drawRailTerminal(ctx, sim) {
    const rt = MOBILE_CONFIG.RAIL_TERMINAL;
    const tr = rt.trackRect;
    // Gravel ballast bed
    ctx.fillStyle = sim.world.railUnlocked ? '#52525B' : 'rgba(60, 56, 52, 0.35)';
    ctx.fillRect(tr.x, tr.y, tr.w, tr.h);

    // Sleepers & twin steel rails
    ctx.fillStyle = '#3F2E21';
    for (let y = tr.y + 12; y < tr.y + tr.h; y += 22) {
      ctx.fillRect(tr.x + 14, y, tr.w - 28, 6);
    }
    ctx.fillStyle = sim.world.railUnlocked ? '#CBD5E1' : '#64748B';
    ctx.fillRect(tr.x + 26, tr.y, 5, tr.h);
    ctx.fillRect(tr.x + tr.w - 31, tr.y, 5, tr.h);

    if (!sim.world.railUnlocked) {
      ctx.save();
      ctx.translate(tr.x + tr.w * 0.5, tr.y + tr.h * 0.5);
      ctx.rotate(-Math.PI * 0.5);
      ctx.fillStyle = 'rgba(244,241,222,0.55)';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FREIGHT RAIL (ACT IV)', 0, 5);
      ctx.restore();
      return;
    }

    // Loading & cash pads
    const lp = rt.loadingPad;
    const isGolden = Boolean(sim.world.railTrain && sim.world.railTrain.isGoldenExpress);
    ctx.fillStyle = isGolden ? 'rgba(120, 53, 15, 0.55)' : 'rgba(15, 29, 43, 0.65)';
    drawRoundedRect(ctx, lp.x, lp.y, lp.w, lp.h, 8);
    ctx.fill();
    ctx.strokeStyle = isGolden ? '#F4D35E' : '#FF9F1C';
    ctx.lineWidth = isGolden ? 3.5 : 2;
    ctx.stroke();

    const cp = rt.cashPad;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
    drawRoundedRect(ctx, cp.x, cp.y, cp.w, cp.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#6EE7B7';
    ctx.stroke();
    ctx.fillStyle = '#D1FAE5';
    ctx.font = '800 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TRAIN $$$', cp.x + cp.w * 0.5, cp.y + cp.h * 0.5);

    // Active freight train wagons & demand summary (compact vertical layout)
    if (sim.world.railTrain) {
      const train = sim.world.railTrain;
      const counts = { S: 0, F: 0, T: 0, Z: 0 };
      let filled = 0;
      for (let i = 0; i < train.slots.length; i += 1) {
        if (train.slots[i].filled) filled += 1;
        else counts[train.slots[i].letter] += 1;
      }

      // Locomotive (gold-trimmed when Golden Express!)
      ctx.fillStyle = isGolden ? '#F4D35E' : '#D97706';
      drawRoundedRect(ctx, tr.x + 16, 404, tr.w - 32, 68, 10);
      ctx.fill();
      if (isGolden) {
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.fillStyle = '#14213D';
      ctx.fillRect(tr.x + 26, 420, tr.w - 52, 18);

      // 4 cargo wagons
      for (let wIdx = 0; wIdx < 4; wIdx += 1) {
        const wy = 486 + wIdx * 102;
        ctx.fillStyle = '#1E293B';
        drawRoundedRect(ctx, tr.x + 18, wy, tr.w - 36, 92, 6);
        ctx.fill();
        ctx.strokeStyle = isGolden ? '#F4D35E' : '#94A3B8';
        ctx.lineWidth = isGolden ? 2.5 : 2;
        ctx.stroke();
        const L = MOBILE_CONFIG.CARGO_KEYS[wIdx];
        const ct = MOBILE_CONFIG.CARGO_TYPES[L];
        ctx.fillStyle = ct.bg;
        drawRoundedRect(ctx, tr.x + 26, wy + 14, tr.w - 52, 64, 5);
        ctx.fill();
        ctx.fillStyle = ct.fg;
        ctx.font = '800 17px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${L}:${counts[L]}`, tr.x + tr.w * 0.5, wy + 46);
      }

      // Progress pill & Golden Express countdown
      ctx.fillStyle = '#F4D35E';
      ctx.font = '800 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${filled}/${train.slots.length}`, lp.x + lp.w * 0.5, lp.y + lp.h * 0.5);
      ctx.fillStyle = '#F4F1DE';
      ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('TEU', lp.x + lp.w * 0.5, lp.y + lp.h * 0.5 + 16);

      if (isGolden) {
        ctx.fillStyle = '#0F1D2B';
        drawRoundedRect(ctx, tr.x + 8, 376, tr.w - 16, 22, 6);
        ctx.fill();
        ctx.strokeStyle = '#F4D35E';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#F4D35E';
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.fillText(`⚡ ${Math.ceil(train.expressTimer)}s · 2.5×`, tr.x + tr.w * 0.5, 387);
      }
    }
  }

  drawOverclockBeacon(ctx, sim) {
    if (sim.act < 3) return;
    const oc = MOBILE_CONFIG.ENDGAME.OVERCLOCK_PAD;
    const active = sim.overclockTimer > 0;
    const cost = MOBILE_CONFIG.ENDGAME.OVERCLOCK_COST;
    const canAfford = sim.cash >= cost;
    const pulse = (active || canAfford) ? (0.85 + Math.sin(this.time * 7) * 0.15) : 1;

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    drawRoundedRect(ctx, oc.x + 2, oc.y + 4, oc.w, oc.h, 12);
    ctx.fill();

    ctx.fillStyle = active ? '#0D9488' : canAfford ? '#113A3B' : '#14213D';
    drawRoundedRect(ctx, oc.x, oc.y, oc.w, oc.h, 12);
    ctx.fill();
    ctx.strokeStyle = active ? `rgba(244, 211, 94, ${pulse})` : canAfford ? `rgba(46, 196, 182, ${pulse})` : 'rgba(244, 241, 222, 0.35)';
    ctx.lineWidth = (active || canAfford) ? 3 : 2;
    ctx.stroke();

    if (active) {
      const p = Math.max(0, Math.min(1, sim.overclockTimer / MOBILE_CONFIG.ENDGAME.OVERCLOCK_DURATION));
      ctx.fillStyle = '#F4D35E';
      drawRoundedRect(ctx, oc.x + 6, oc.y + oc.h - 11, (oc.w - 12) * p, 6, 3);
      ctx.fill();
    } else if (sim.overclockDwell > 0) {
      const dp = Math.min(1, sim.overclockDwell / MOBILE_CONFIG.FOREMAN.padDwellDelay);
      ctx.fillStyle = '#F4D35E';
      drawRoundedRect(ctx, oc.x + 6, oc.y + oc.h - 11, (oc.w - 12) * dp, 6, 3);
      ctx.fill();
    }

    ctx.fillStyle = active ? '#0F1D2B' : '#F4F1DE';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚡ 2× TURBO', oc.x + oc.w * 0.5, oc.y + 20);
    ctx.fillStyle = active ? '#FFFFFF' : canAfford ? '#6EE7B7' : '#F4D35E';
    ctx.font = '800 13px "JetBrains Mono", monospace';
    ctx.fillText(active ? `${Math.ceil(sim.overclockTimer)}s` : `$${cost}`, oc.x + oc.w * 0.5, oc.y + 40);
    ctx.restore();
  }

  drawUpgradePads(ctx, sim) {
    for (let i = 0; i < sim.world.pads.length; i += 1) {
      const pad = sim.world.pads[i];
      if (!sim.world.isPadUnlocked(pad)) continue;
      const cost = sim.world.getCurrentPadCost(pad);
      const remaining = Math.max(0, Math.ceil(cost - pad.paid));
      const progress = cost > 0 ? Math.min(1, pad.paid / cost) : 0;
      const canAfford = sim.cash >= remaining;
      const pulse = canAfford ? (0.85 + Math.sin(this.time * 5.2 + i) * 0.15) : 1;

      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      drawRoundedRect(ctx, pad.x + 2, pad.y + 4, pad.w, pad.h, 12);
      ctx.fill();

      ctx.fillStyle = canAfford ? '#0F2E2B' : '#14213D';
      drawRoundedRect(ctx, pad.x, pad.y, pad.w, pad.h, 12);
      ctx.fill();

      ctx.strokeStyle = canAfford ? `rgba(46, 196, 182, ${pulse})` : 'rgba(244, 241, 222, 0.35)';
      ctx.lineWidth = canAfford ? 3 : 2;
      ctx.stroke();

      // Paid progress bar
      if (progress > 0) {
        ctx.fillStyle = '#2EC4B6';
        drawRoundedRect(ctx, pad.x + 6, pad.y + pad.h - 11, (pad.w - 12) * progress, 6, 3);
        ctx.fill();
      } else if (pad.dwell > 0) {
        const dp = Math.min(1, pad.dwell / MOBILE_CONFIG.FOREMAN.padDwellDelay);
        ctx.fillStyle = '#F4D35E';
        drawRoundedRect(ctx, pad.x + 6, pad.y + pad.h - 11, (pad.w - 12) * dp, 6, 3);
        ctx.fill();
      }

      const narrow = pad.w <= 90;
      const title = pad.maxLevel > 1 ? `${pad.label} ${pad.level + 1}` : pad.label;
      ctx.fillStyle = '#F4F1DE';
      ctx.font = `700 ${narrow ? 10.5 : 11.5}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, pad.x + pad.w * 0.5, pad.y + 20);

      ctx.fillStyle = canAfford ? '#6EE7B7' : '#F4D35E';
      ctx.font = `800 ${narrow ? 14 : 15}px "JetBrains Mono", monospace`;
      ctx.fillText(`$${remaining}`, pad.x + pad.w * 0.5, pad.y + 40);
      ctx.restore();
    }
    this.drawOverclockBeacon(ctx, sim);
  }

  drawCashBills(ctx, sim) {
    const bills = sim.world.cashBills;
    for (let i = 0; i < bills.length; i += 1) {
      const b = bills[i];
      const bob = Math.sin(this.time * 4 + b.id * 0.7) * 1.6;
      const isGold = b.value >= 250;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(b.x - 8, b.y - 3, 18, 10);
      ctx.fillStyle = isGold ? '#F4D35E' : '#22C55E';
      drawRoundedRect(ctx, b.x - 9, b.y - 5 + bob, 18, 10, 2);
      ctx.fill();
      ctx.strokeStyle = isGold ? '#A16207' : '#14532D';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  drawOnboardingArrow(ctx, sim) {
    if (sim.act !== 1) return;
    const winch = sim.world.getPad('pad_winch1');
    if (sim.world.stats.trucksDispatched >= 2 && winch && winch.purchased) return;

    const f = sim.foreman;
    let tx = null;
    let ty = null;
    let label = '';

    if (sim.world.cashBills.length > 0) {
      tx = sim.world.cashBills[0].x;
      ty = sim.world.cashBills[0].y;
      label = 'COLLECT $';
    } else if (f.stack.length > 0) {
      // Find a bay accepting at least one carried item
      let matchBay = null;
      for (let i = 0; i < sim.world.truckBays.length; i += 1) {
        const bay = sim.world.truckBays[i];
        if (!bay.unlocked || !bay.order) continue;
        if (f.stack.some((c) => sim.world.canOrderAccept(bay.order, c))) {
          matchBay = MOBILE_CONFIG.TRUCK_BAYS[i].loadingPad;
          break;
        }
      }
      if (matchBay) {
        tx = matchBay.x + matchBay.w * 0.5;
        ty = matchBay.y + matchBay.h * 0.5;
        label = 'LOAD TRUCK';
      } else {
        tx = MOBILE_CONFIG.RETURN_PAD.x + MOBILE_CONFIG.RETURN_PAD.w * 0.5;
        ty = MOBILE_CONFIG.RETURN_PAD.y + MOBILE_CONFIG.RETURN_PAD.h * 0.5;
        label = 'DUMP STACK';
      }
    } else if (winch && !winch.purchased && sim.cash >= winch.cost - winch.paid) {
      tx = winch.x + winch.w * 0.5;
      ty = winch.y + winch.h * 0.5;
      label = 'BUILD WINCH';
    } else {
      const porter = sim.world.getPad('pad_porter1');
      if (porter && !porter.purchased && sim.cash >= porter.cost - porter.paid) {
        tx = porter.x + porter.w * 0.5;
        ty = porter.y + porter.h * 0.5;
        label = 'HIRE PORTER';
      } else {
        const sp = MOBILE_CONFIG.BERTHS[0].stagingPad;
        tx = sp.x + sp.w * 0.5;
        ty = sp.y + sp.h * 0.5;
        label = 'PICK UP';
      }
    }

    const dx = tx - f.x;
    const dy = ty - f.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 42) return;
    const ang = Math.atan2(dy, dx);
    const ux = dx / dist;
    const uy = dy / dist;
    const startR = 32;
    const arrowLen = Math.min(dist - 22, 62);

    ctx.save();
    ctx.strokeStyle = '#F4D35E';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -this.time * 40;
    ctx.beginPath();
    ctx.moveTo(f.x + ux * startR, f.y + uy * startR);
    ctx.lineTo(f.x + ux * (startR + arrowLen), f.y + uy * (startR + arrowLen));
    ctx.stroke();

    // Target pulse ring
    ctx.setLineDash([]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(244, 211, 94, ${0.5 + Math.sin(this.time * 6) * 0.35})`;
    ctx.beginPath();
    ctx.arc(tx, ty, 22 + Math.sin(this.time * 6) * 5, 0, Math.PI * 2);
    ctx.stroke();

    // Chevron head
    const hx = f.x + ux * (startR + arrowLen + 6);
    const hy = f.y + uy * (startR + arrowLen + 6);
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.fillStyle = '#F4D35E';
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -8);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (label) {
      ctx.fillStyle = '#0F1D2B';
      drawRoundedRect(ctx, tx - 44, ty - 68, 88, 18, 6);
      ctx.fill();
      ctx.fillStyle = '#F4D35E';
      ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, tx, ty - 59);
    }
  }

  drawDust(ctx) {
    for (let i = 0; i < this.dust.length; i += 1) {
      const d = this.dust[i];
      const alpha = Math.max(0, 1 - d.age / d.life) * 0.45;
      ctx.fillStyle = `rgba(120, 96, 74, ${alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawFleet(ctx, sim) {
    const turbo = sim.overclockTimer > 0;
    for (let i = 0; i < sim.fleet.units.length; i += 1) {
      const u = sim.fleet.units[i];
      if (u.stalled) {
        const pulse = 0.55 + Math.sin(this.time * 12) * 0.35;
        ctx.save();
        ctx.strokeStyle = `rgba(232, 72, 85, ${pulse})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(u.x, u.y, u.kind === 'YARD_TRUCK' ? 26 : 21, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (u.nitroTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#F4D35E';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(u.x, u.y, u.kind === 'YARD_TRUCK' ? 25 : 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (turbo && u.state !== 'IDLE') {
        ctx.save();
        ctx.strokeStyle = 'rgba(46, 196, 182, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(u.x, u.y, u.kind === 'YARD_TRUCK' ? 24 : u.kind === 'FORKLIFT' ? 19 : 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (sim.world.priorityLetter && u.stack.some((c) => c.letter === sim.world.priorityLetter)) {
        ctx.save();
        ctx.strokeStyle = '#F4D35E';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.arc(u.x, u.y, u.kind === 'YARD_TRUCK' ? 28 : u.kind === 'FORKLIFT' ? 23 : 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(u.x, u.y);
      ctx.rotate(u.facingAngle);

      if (u.kind === 'PORTER') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.arc(1, 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2EC4B6';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F4F1DE';
        ctx.beginPath();
        ctx.arc(3, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (u.kind === 'FORKLIFT') {
        ctx.fillStyle = 'rgba(0,0,0,0.26)';
        drawRoundedRect(ctx, -12, -10, 26, 22, 5);
        ctx.fill();
        // Forks
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(10, -7, 10, 3);
        ctx.fillRect(10, 4, 10, 3);
        // Body
        ctx.fillStyle = '#F59E0B';
        drawRoundedRect(ctx, -14, -10, 24, 20, 5);
        ctx.fill();
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-6, -6, 10, 12);
      } else if (u.kind === 'TOW_RIG') {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        drawRoundedRect(ctx, -18, -11, 38, 24, 6);
        ctx.fill();
        // Safety-yellow / navy wrecker chassis
        ctx.fillStyle = '#F4D35E';
        drawRoundedRect(ctx, -19, -11, 34, 22, 5);
        ctx.fill();
        ctx.fillStyle = '#14213D';
        ctx.fillRect(2, -8, 10, 16);
        // Rear tow boom
        ctx.fillStyle = '#475569';
        ctx.fillRect(-23, -3, 14, 6);
        // Flashing red/blue strobe when actively rescuing
        const flashRed = Math.floor(this.time * 10) % 2 === 0;
        ctx.fillStyle = u.state === 'TO_RESCUE' ? (flashRed ? '#E84855' : '#38BDF8') : '#F59E0B';
        ctx.beginPath();
        ctx.arc(-4, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // YARD_TRUCK
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        drawRoundedRect(ctx, -21, -12, 44, 26, 6);
        ctx.fill();
        ctx.fillStyle = '#CBD5E1';
        drawRoundedRect(ctx, -22, -11, 28, 22, 4);
        ctx.fill();
        ctx.fillStyle = '#E84855';
        drawRoundedRect(ctx, 7, -10, 14, 20, 5);
        ctx.fill();
      }
      ctx.restore();

      // Carried cargo micro-stack
      for (let k = 0; k < Math.min(4, u.stack.length); k += 1) {
        const c = u.stack[k];
        this.drawCargoUnit(ctx, u.x - 8, u.y - 16 - k * 8, 13, c.letter, c.kind, c.vip);
      }
      if (u.stack.length > 4) {
        ctx.fillStyle = '#0F1D2B';
        ctx.fillRect(u.x - 10, u.y - 54, 20, 11);
        ctx.fillStyle = '#F4D35E';
        ctx.font = '800 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`+${u.stack.length - 4}`, u.x, u.y - 48.5);
      }
      if (u.stalled) {
        ctx.fillStyle = '#0F1D2B';
        drawRoundedRect(ctx, u.x - 13, u.y - 38, 26, 17, 6);
        ctx.fill();
        ctx.strokeStyle = '#E84855';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#F4D35E';
        ctx.fillText('🔧', u.x, u.y - 29.5);
      }
    }
  }

  drawForeman(ctx, sim) {
    const f = sim.foreman;
    const fSpd = Math.hypot(f.vx, f.vy);
    const bobY = fSpd > 8 ? Math.sin(this.walkPhase) * 2.2 : 0;

    // Subtle magnet pickup radius ring
    ctx.strokeStyle = 'rgba(244, 211, 94, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 30, 0, Math.PI * 2);
    ctx.stroke();

    // Hero VIP Sprint halo ring
    if (f.vipSprintTimer > 0) {
      const pulse = 0.6 + Math.sin(this.time * 14) * 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(244, 211, 94, ${pulse})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.hasExo ? 31 : 25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(f.x, f.y + 8, f.hasExo ? 24 : 18, f.hasExo ? 15 : 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Exo-Loader frame
    if (f.hasExo) {
      ctx.save();
      ctx.translate(f.x, f.y + bobY * 0.5);
      ctx.rotate(f.facingAngle);
      ctx.fillStyle = '#FF9F1C';
      drawRoundedRect(ctx, -20, -18, 40, 36, 9);
      ctx.fill();
      ctx.strokeStyle = '#14213D';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // Body & hi-vis vest
    ctx.fillStyle = '#1E3A5F';
    ctx.beginPath();
    ctx.arc(f.x, f.y + bobY, f.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = f.vipSprintTimer > 0 ? '#F4D35E' : '#F4F1DE';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Hard hat
    ctx.fillStyle = '#F4D35E';
    ctx.beginPath();
    ctx.arc(f.x + Math.cos(f.facingAngle) * 3, f.y + bobY + Math.sin(f.facingAngle) * 3, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#A16207';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Physical wobbly 3D back-stack with pop scale on newly picked item!
    if (f.stack.length > 0) {
      const swayBase = Math.sin(f.wobblePhase) * f.wobbleAmp * 7.5;
      for (let i = 0; i < f.stack.length; i += 1) {
        const c = f.stack[i];
        const ratio = (i + 1) / Math.max(1, f.stack.length);
        const swayX = swayBase * ratio * ratio;
        const size = c.kind === 'TEU' ? 24 : 20;
        const sy = f.y + bobY * 0.6 - 24 - i * (c.kind === 'TEU' ? 14 : 11);
        const isTop = i === f.stack.length - 1;
        if (isTop && this.stackPop > 0.01) {
          const sc = 1 + this.stackPop * 0.24;
          const cx = f.x + swayX;
          const cy = sy + size * 0.46;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(sc, sc);
          this.drawCargoUnit(ctx, -size * 0.5, -size * 0.46, size, c.letter, c.kind, c.vip);
          ctx.restore();
        } else {
          this.drawCargoUnit(ctx, f.x - size * 0.5 + swayX, sy, size, c.letter, c.kind, c.vip);
        }
      }
    }
  }

  drawFX(ctx) {
    // Brief white bed hit-flashes on item load
    for (let i = 0; i < this.slotFlashes.length; i += 1) {
      const sf = this.slotFlashes[i];
      const alpha = Math.max(0, 1 - sf.t / sf.dur) * 0.55;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, sf.x, sf.y, sf.w, sf.h, 8);
      ctx.fill();
      ctx.restore();
    }

    // Shockwaves
    for (let i = 0; i < this.shockwaves.length; i += 1) {
      const sw = this.shockwaves[i];
      ctx.strokeStyle = `rgba(244, 211, 94, ${sw.alpha})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Pooled spark particles
    for (let i = 0; i < this.sparks.length; i += 1) {
      const sp = this.sparks[i];
      const alpha = Math.max(0, 1 - sp.t / sp.dur);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3.2 * alpha + 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Parabolic cargo transfer arcs
    for (let i = 0; i < this.arcs.length; i += 1) {
      const a = this.arcs[i];
      const p = Math.min(1, a.t / a.dur);
      const x = a.sx + (a.tx - a.sx) * p;
      const y = a.sy + (a.ty - a.sy) * p - Math.sin(p * Math.PI) * 38;
      this.drawCargoUnit(ctx, x - 9, y - 9, 17, a.letter, a.kind, false);
    }

    // Floating text popups
    for (let i = 0; i < this.popups.length; i += 1) {
      const p = this.popups[i];
      const alpha = Math.max(0, 1 - Math.pow(p.t / p.dur, 1.8));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round(14 * p.scale)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15, 29, 43, 0.85)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }

  drawEdgeIndicators(ctx, sim, camera) {
    if (!camera || camera.overviewMode) return;
    const targets = [];
    const stalled = sim.fleet.units.find((u) => u.stalled);
    if (stalled) {
      targets.push({ x: stalled.x, y: stalled.y, label: '🔧 STALL', bg: '#B91C1C', fg: '#FFF9EB', border: '#F4D35E' });
    }
    if (sim.world.railUnlocked && sim.world.railTrain && sim.world.railTrain.isGoldenExpress) {
      const rp = rectCenter(MOBILE_CONFIG.RAIL_TERMINAL.loadingPad);
      targets.push({ x: rp.x, y: rp.y, label: '⚡ EXPRESS', bg: '#D97706', fg: '#14213D', border: '#F4D35E' });
    }
    if (targets.length === 0) return;

    const minX = 52;
    const maxX = Math.max(minX, camera.viewW - 52);
    const minY = Math.min(136, camera.viewH * 0.35);
    const maxY = Math.max(minY, camera.viewH - 104);

    for (let i = 0; i < targets.length; i += 1) {
      const t = targets[i];
      const sp = camera.worldToScreen(t.x, t.y);
      if (sp.x >= 26 && sp.x <= camera.viewW - 26 && sp.y >= 112 && sp.y <= camera.viewH - 92) {
        continue;
      }
      const cx = Math.max(minX, Math.min(maxX, sp.x));
      const cy = Math.max(minY, Math.min(maxY, sp.y));
      const ang = Math.atan2(sp.y - cy, sp.x - cx);

      ctx.save();
      ctx.fillStyle = t.bg;
      drawRoundedRect(ctx, cx - 38, cy - 12, 76, 24, 12);
      ctx.fill();
      ctx.strokeStyle = t.border;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = t.fg;
      ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.label, cx, cy + 0.5);

      // Small directional pointer chevron on the outer edge of the pill
      ctx.translate(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 18);
      ctx.rotate(ang);
      ctx.fillStyle = t.border;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-4, -5);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  drawFtueThumb(ctx, sim, camera, joystickState) {
    if (!camera || sim.act !== 1 || sim.foreman.stats.unitsPicked > 0 || (joystickState && joystickState.active) || sim.time >= 12) {
      return;
    }
    const cx = camera.viewW * 0.5;
    const baseY = camera.viewH * 0.72;
    const dy = Math.sin(this.time * 3.4) * 24;
    const ty = baseY + dy;
    const pulse = 0.55 + Math.sin(this.time * 5.2) * 0.25;

    ctx.save();
    // Vertical glide guide line
    ctx.strokeStyle = 'rgba(244, 241, 222, 0.28)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 26);
    ctx.lineTo(cx, baseY + 26);
    ctx.stroke();

    // Outer dashed ring
    ctx.strokeStyle = `rgba(244, 211, 94, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(cx, ty, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Glowing golden thumb dot
    ctx.fillStyle = 'rgba(244, 211, 94, 0.88)';
    ctx.strokeStyle = '#14213D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, ty, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rounded dark pill label below
    const pillW = 112;
    const pillH = 22;
    const pillY = baseY + 38;
    ctx.fillStyle = 'rgba(15, 29, 43, 0.88)';
    drawRoundedRect(ctx, cx - pillW * 0.5, pillY, pillW, pillH, 11);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 211, 94, 0.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#F4D35E';
    ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DRAG TO MOVE', cx, pillY + pillH * 0.5 + 0.5);
    ctx.restore();
  }

  drawVirtualJoystick(ctx, js) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 29, 43, 0.36)';
    ctx.strokeStyle = 'rgba(244, 241, 222, 0.52)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(js.originX, js.originY, js.maxRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const kx = js.originX + js.dx * js.maxRadius;
    const ky = js.originY + js.dy * js.maxRadius;
    ctx.fillStyle = 'rgba(244, 211, 94, 0.85)';
    ctx.strokeStyle = '#14213D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(kx, ky, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

// === src/ui/SoundFX.js ===
/**
 * Procedural WebAudio micro-SFX synthesizer for Hambourg Mobile.
 * Zero external audio assets; unlocked on first pointer/key gesture.
 */
const MUTE_KEY = 'hambourg_mobile_mute';

const MAX_VOICES = 12;

class SoundFX {
  constructor() {
    this.ctx = null;
    this.masterIn = null;
    this.activeVoices = 0;
    this.muted = false;
    try {
      this.muted = window.localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
    this.lastPickupSound = 0;
    this.lastLoadSound = 0;
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        this.ctx = new AudioCtor();
        if (typeof this.ctx.createDynamicsCompressor === 'function' && typeof this.ctx.createGain === 'function') {
          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 18;
          comp.ratio.value = 8;
          comp.attack.value = 0.005;
          comp.release.value = 0.12;
          const masterGain = this.ctx.createGain();
          masterGain.gain.value = 0.85;
          comp.connect(masterGain);
          masterGain.connect(this.ctx.destination);
          this.masterIn = comp;
        } else {
          this.masterIn = this.ctx.destination;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore in restricted or headless browsers
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      window.localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    if (!this.muted) this.unlock();
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', gainPeak = 0.08, freqEnd = null, delay = 0) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    if (this.activeVoices >= MAX_VOICES) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.masterIn || this.ctx.destination);
      this.activeVoices += 1;
      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        this.activeVoices = Math.max(0, this.activeVoices - 1);
      };
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  vibrate(pattern) {
    if (this.muted) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration errors in unsupported browsers
    }
  }

  playEvents(events) {
    if (this.muted || !Array.isArray(events) || events.length === 0) return;
    for (let i = 0; i < events.length; i += 1) {
      const e = events[i];
      if (e.type === 'pickup') {
        const now = performance.now();
        if (now - this.lastPickupSound > 45) {
          this.lastPickupSound = now;
          const step = Math.min(10, (e.stackLen || 1) - 1);
          const f = 320 * Math.pow(1.075, step);
          this.playTone(f, 0.085, 'triangle', 0.07, f * 1.18);
          this.vibrate(8);
        }
      } else if (e.type === 'item_loaded') {
        const now = performance.now();
        if (now - this.lastLoadSound >= 90) {
          this.lastLoadSound = now;
          this.playTone(620, 0.08, 'triangle', 0.06, 860, 0);
        }
      } else if (e.type === 'deliver' || e.type === 'warehouse_deposit') {
        this.playTone(190, 0.075, 'sine', 0.055, 110);
      } else if (e.type === 'cash_pickup' || e.type === 'autobank_sweep') {
        this.playTone(760, 0.09, 'sine', 0.06, 980, 0);
        this.playTone(1040, 0.14, 'triangle', 0.055, 1320, 0.045);
      } else if (e.type === 'truck_dispatched') {
        this.playTone(185, 0.18, 'sawtooth', 0.032, 185, 0);
        this.playTone(233, 0.22, 'sawtooth', 0.028, 233, 0.02);
        this.vibrate(16);
      } else if (e.type === 'train_dispatched') {
        this.playTone(146, 0.34, 'sawtooth', 0.036, 146, 0);
        this.playTone(220, 0.34, 'sawtooth', 0.03, 220, 0.03);
        this.vibrate(16);
      } else if (e.type === 'pad_unlocked') {
        this.playTone(523, 0.12, 'triangle', 0.08, 523, 0);
        this.playTone(659, 0.14, 'triangle', 0.08, 659, 0.08);
        this.playTone(784, 0.26, 'triangle', 0.09, 1046, 0.16);
        this.vibrate([18, 28, 24]);
      } else if (e.type === 'vip_delivered') {
        this.playTone(880, 0.12, 'triangle', 0.07, 1175, 0);
        this.playTone(1318, 0.22, 'sine', 0.07, 1568, 0.08);
      } else if (e.type === 'vip_missed') {
        this.playTone(220, 0.2, 'square', 0.03, 140);
      } else if (e.type === 'overclock_started') {
        this.playTone(392, 0.14, 'sawtooth', 0.05, 784, 0);
        this.playTone(587, 0.22, 'triangle', 0.07, 1175, 0.07);
        this.vibrate([18, 28, 24]);
      } else if (e.type === 'streak_lost') {
        this.playTone(210, 0.24, 'sawtooth', 0.04, 110, 0);
      } else if (e.type === 'express_train_arrived') {
        this.playTone(523, 0.14, 'triangle', 0.07, 523, 0);
        this.playTone(659, 0.18, 'triangle', 0.07, 659, 0.12);
      } else if (e.type === 'priority_changed') {
        if (e.letter) {
          this.playTone(440, 0.09, 'triangle', 0.065, 520, 0);
          this.playTone(660, 0.14, 'triangle', 0.07, 740, 0.065);
        } else {
          this.playTone(330, 0.1, 'sine', 0.05, 220, 0);
        }
      } else if (e.type === 'unit_stalled') {
        this.playTone(250, 0.11, 'square', 0.03, 210, 0);
        this.playTone(190, 0.14, 'square', 0.03, 150, 0.12);
      } else if (e.type === 'wrench_rescue') {
        this.playTone(540, 0.07, 'triangle', 0.07, 760, 0);
        this.playTone(680, 0.18, 'sawtooth', 0.045, 1180, 0.06);
        this.vibrate(16);
      } else if (e.type === 'blueprint_spent') {
        this.playTone(523, 0.09, 'triangle', 0.07, 523, 0);
        this.playTone(659, 0.1, 'triangle', 0.07, 659, 0.07);
        this.playTone(1046, 0.22, 'sine', 0.08, 1318, 0.14);
      } else if (e.type === 'contract_complete') {
        this.playTone(587, 0.09, 'triangle', 0.07, 587, 0);
        this.playTone(880, 0.11, 'triangle', 0.075, 880, 0.07);
        this.playTone(1175, 0.22, 'sine', 0.08, 1318, 0.14);
        this.vibrate(16);
      } else if (e.type === 'port_chartered') {
        this.playTone(196, 0.3, 'sawtooth', 0.035, 196, 0);
        this.playTone(523, 0.15, 'triangle', 0.08, 659, 0.12);
        this.playTone(784, 0.32, 'triangle', 0.09, 1046, 0.24);
        this.vibrate([18, 28, 24]);
      } else if (e.type === 'flagship_arrived') {
        this.playTone(98, 0.55, 'sawtooth', 0.045, 92, 0);
        this.playTone(146, 0.55, 'sawtooth', 0.032, 138, 0.04);
        this.vibrate([24, 36, 30]);
      } else if (e.type === 'flagship_drop') {
        this.playTone(784, 0.1, 'triangle', 0.075, 1046, 0);
        this.playTone(1046, 0.18, 'sine', 0.08, 1568, 0.07);
        this.vibrate(14);
      } else if (e.type === 'flagship_complete') {
        this.playTone(523, 0.14, 'triangle', 0.08, 523, 0);
        this.playTone(659, 0.14, 'triangle', 0.08, 659, 0.1);
        this.playTone(784, 0.16, 'triangle', 0.09, 784, 0.2);
        this.playTone(1046, 0.42, 'triangle', 0.1, 1046, 0.32);
        this.vibrate([18, 28, 24]);
      }
    }
  }
}

// === src/ui/TouchControls.js ===
/**
 * Floating one-thumb virtual joystick + 2-finger pinch-zoom + desktop WASD/Arrow fallback.
 */
class TouchControls {
  constructor(canvas, camera, { onInteract, onDropStack, onLaunchTruck, onToggleMenu, isOverlayOpen } = {}) {
    this.canvas = canvas;
    this.camera = camera;
    this.onInteract = onInteract || (() => {});
    this.onDropStack = onDropStack || (() => {});
    this.onLaunchTruck = onLaunchTruck || (() => {});
    this.onToggleMenu = onToggleMenu || (() => {});
    this.isOverlayOpen = isOverlayOpen || (() => false);

    this.maxRadius = 54;
    this.deadzone = 6;
    this.pointers = new Map();
    this.joyPointerId = null;
    this.pinchDist = null;
    this.canvasRect = this.canvas.getBoundingClientRect();

    this.joystick = {
      active: false,
      originX: 0,
      originY: 0,
      currentX: 0,
      currentY: 0,
      dx: 0,
      dy: 0,
      maxRadius: this.maxRadius,
    };

    this.keys = new Set();
    this.bind();
  }

  refreshRect() {
    this.canvasRect = this.canvas.getBoundingClientRect();
  }

  toLocal(e) {
    if (!this.canvasRect || this.canvasRect.width === 0) {
      this.refreshRect();
    }
    const r = this.canvasRect;
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  bind() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.onInteract();
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture unsupported
      }
      const p = this.toLocal(e);
      this.pointers.set(e.pointerId, p);

      if (this.pointers.size === 1) {
        this.joyPointerId = e.pointerId;
        this.joystick.active = true;
        this.joystick.originX = p.x;
        this.joystick.originY = p.y;
        this.joystick.currentX = p.x;
        this.joystick.currentY = p.y;
        this.joystick.dx = 0;
        this.joystick.dy = 0;
      } else if (this.pointers.size === 2) {
        this.joyPointerId = null;
        this.joystick.active = false;
        this.joystick.dx = 0;
        this.joystick.dy = 0;
        const pts = Array.from(this.pointers.values());
        this.pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      const p = this.toLocal(e);
      this.pointers.set(e.pointerId, p);

      if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (this.pinchDist && d > 10) {
          this.camera.adjustPinchZoom(d / this.pinchDist);
        }
        this.pinchDist = d;
        return;
      }

      if (e.pointerId === this.joyPointerId && this.joystick.active) {
        this.joystick.currentX = p.x;
        this.joystick.currentY = p.y;
        const rx = p.x - this.joystick.originX;
        const ry = p.y - this.joystick.originY;
        const dist = Math.hypot(rx, ry);
        if (dist <= this.deadzone) {
          this.joystick.dx = 0;
          this.joystick.dy = 0;
        } else {
          const mag = Math.min(1, dist / this.maxRadius);
          this.joystick.dx = (rx / dist) * mag;
          this.joystick.dy = (ry / dist) * mag;
        }
      }
    });

    const releasePointer = (e) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinchDist = null;
      if (this.pointers.size === 1 && this.joyPointerId === null) {
        const [remId, remPos] = this.pointers.entries().next().value;
        this.joyPointerId = remId;
        this.joystick.active = true;
        this.joystick.originX = remPos.x;
        this.joystick.originY = remPos.y;
        this.joystick.currentX = remPos.x;
        this.joystick.currentY = remPos.y;
        this.joystick.dx = 0;
        this.joystick.dy = 0;
      } else if (e.pointerId === this.joyPointerId) {
        this.joyPointerId = null;
        this.joystick.active = false;
        this.joystick.dx = 0;
        this.joystick.dy = 0;
      }
    };
    this.canvas.addEventListener('pointerup', releasePointer);
    this.canvas.addEventListener('pointercancel', releasePointer);

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.camera.setOverview(false);
      this.camera.adjustPinchZoom(e.deltaY > 0 ? 0.92 : 1.08);
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      this.onInteract();
      if (e.code === 'F9') {
        e.preventDefault();
        if (!e.repeat) this.onToggleMenu();
        return;
      }
      if (this.isOverlayOpen()) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (e.code === 'KeyG' || e.code === 'Space') {
          this.onDropStack();
        } else if (e.code === 'KeyL') {
          this.onLaunchTruck();
        }
      }
      this.keys.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.pointers.clear();
      this.joyPointerId = null;
      this.joystick.active = false;
      this.joystick.dx = 0;
      this.joystick.dy = 0;
    });
  }

  getInputVector() {
    if (this.joystick.active && (this.joystick.dx !== 0 || this.joystick.dy !== 0)) {
      return { x: this.joystick.dx, y: this.joystick.dy, active: true };
    }
    let kx = 0;
    let ky = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) ky -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) ky += 1;
    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky);
      return { x: kx / len, y: ky / len, active: true };
    }
    return { x: 0, y: 0, active: false };
  }
}

// === src/ui/MobileHUD.js ===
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
class MobileHUD {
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

  isOverlayOpen() {
    return Boolean(
      (this.sheetMenu && !this.sheetMenu.classList.contains('hidden'))
      || (this.modalVictory && !this.modalVictory.classList.contains('hidden'))
      || (this.modalBankrupt && !this.modalBankrupt.classList.contains('hidden'))
    );
  }

  isSimulationPaused() {
    return this.manualPaused || this.isOverlayOpen();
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
      const shareUrl = 'https://amiideus.github.io/hambourg-mobile/';
      const text = `🚢 Cleared ${charter.flagship} (${charter.city} · Port ${this.sim.portIndex}) in ${this.formatTime(fs.completedAtTime || this.sim.time)} · Peak Streak ×${peakMult.toFixed(1)} · ${Math.round(fs.peakTeuPerMin)} TEU/m!`;
      const fallbackCopy = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(`${text} Play: ${shareUrl}`).catch(() => {});
        }
        this.btnCopyScore.textContent = 'Copied!';
        this.showToast('📋 SCORE COPIED', `${charter.flagship} · Ready to paste`, 'teal', 2200);
        setTimeout(() => { this.btnCopyScore.textContent = 'Copy Share Score'; }, 1800);
      };
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        navigator.share({ title: 'Hambourg Mobile', text, url: shareUrl }).catch((err) => {
          if (err && err.name === 'AbortError') return;
          fallbackCopy();
        });
      } else {
        fallbackCopy();
      }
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

// === src/main.js ===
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

let controls = null;

function resizeCanvas() {
  const r = canvas.getBoundingClientRect();
  const cssW = r.width >= 10 ? r.width : Math.max(1, window.innerWidth || 390);
  const cssH = r.height >= 10 ? r.height : Math.max(1, window.innerHeight || 844);
  const dpr = Math.min(Math.max(1, window.devicePixelRatio || 1), 2);
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  camera.resize(cssW, cssH, dpr);
  if (controls) controls.refreshRect();
}

function clearRendererFX() {
  renderer.arcs.length = 0;
  renderer.popups.length = 0;
  renderer.shockwaves.length = 0;
  renderer.beltParcels.length = 0;
  renderer.sparks.length = 0;
  renderer.dust.length = 0;
  renderer.slotFlashes.length = 0;
  renderer.bayBounce = [0, 0, 0, 0];
  renderer.stackPop = 0;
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

controls = new TouchControls(canvas, camera, {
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
  isOverlayOpen: () => hud.isOverlayOpen(),
});

resizeCanvas();
camera.snapTo(sim.foreman.x, sim.foreman.y);
window.addEventListener('load', resizeCanvas);
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => {
  resizeCanvas();
  setTimeout(resizeCanvas, 150);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeCanvas);
}
if (typeof ResizeObserver === 'function') {
  new ResizeObserver(resizeCanvas).observe(canvas);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveGame();
});
window.addEventListener('pagehide', saveGame);

// QA & debug inspection hook
window.__HAMBOURG_MOBILE__ = {
  sim,
  camera,
  hud,
  controls,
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
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    const curDpr = Math.min(Math.max(1, window.devicePixelRatio || 1), 2);
    if (cw > 0 && ch > 0 && (Math.abs(cw - camera.viewW) > 0.5 || Math.abs(ch - camera.viewH) > 0.5 || curDpr !== camera.dpr)) {
      resizeCanvas();
    }
    const fxDt = paused ? 0 : rawDt * speedMultiplier;
    camera.update(rawDt, sim, !paused && input.active);
    renderer.render(ctx, sim, camera, paused ? null : controls.joystick, fxDt);
    hud.update(nowMs, fpsSmoothed, tickMsSmoothed);
  } catch (err) {
    console.error('[Hambourg Mobile] render error:', err);
  }

  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);

})();