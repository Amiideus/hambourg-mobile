/**
 * Hambourg Mobile — Centralized Configuration (v1.1 Compact iPhone 13 Edition)
 * Pure ES6 module: zero DOM or browser API references.
 */

export const MOBILE_CONFIG = {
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
    spawnX: 225,
    spawnY: 620,
    baseSpeed: 230,
    exoSpeedMultiplier: 1.28,
    radius: 20,
    baseCrateCap: 4,
    packLv2CrateCap: 8,
    exoCrateCap: 12,
    baseTeuCap: 1,
    exoTeuCap: 3,
    pickupInterval: 0.09,
    deliverInterval: 0.08,
    cashPickupRadius: 74,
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
    CRATE_SHIP: {
      type: 'CRATE_SHIP',
      kind: 'CRATE',
      minUnits: 5,
      maxUnits: 8,
      patience: 180,
      demurragePerSec: 2,
      vipChance: 0.14,
    },
    FEEDER_SHIP: {
      type: 'FEEDER_SHIP',
      kind: 'TEU',
      minUnits: 10,
      maxUnits: 16,
      patience: 200,
      demurragePerSec: 5,
      vipChance: 0.16,
    },
    GIANT_SHIP: {
      type: 'GIANT_SHIP',
      kind: 'TEU',
      minUnits: 140,
      maxUnits: 175,
      patience: 260,
      demurragePerSec: 10,
      vipChance: 0.08,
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
    intakePad: { x: 84, y: 394, w: 580, h: 52 },
    maxCratesPerBin: 36,
    maxTeuPerBin: 36,
    chutePads: {
      S: { x: 84, y: 476, w: 130, h: 62 },
      F: { x: 234, y: 476, w: 130, h: 62 },
      T: { x: 384, y: 476, w: 130, h: 62 },
      Z: { x: 534, y: 476, w: 130, h: 62 },
    },
    pillars: [
      { x: 137, y: 452, w: 24, h: 18 },
      { x: 287, y: 452, w: 24, h: 18 },
      { x: 437, y: 452, w: 24, h: 18 },
      { x: 587, y: 452, w: 24, h: 18 },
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
      loadingPad: { x: 42, y: 954, w: 148, h: 64 },
      cashPad: { x: 64, y: 906, w: 104, h: 42 },
      truckRect: { x: 42, y: 1022, w: 148, h: 82 },
    },
    {
      id: 1,
      unlockedByDefault: true,
      unlockPad: null,
      loadingPad: { x: 206, y: 954, w: 148, h: 64 },
      cashPad: { x: 228, y: 906, w: 104, h: 42 },
      truckRect: { x: 206, y: 1022, w: 148, h: 82 },
    },
    {
      id: 2,
      unlockedByDefault: false,
      unlockPad: 'pad_bay3',
      loadingPad: { x: 370, y: 954, w: 148, h: 64 },
      cashPad: { x: 392, y: 906, w: 104, h: 42 },
      truckRect: { x: 370, y: 1022, w: 148, h: 82 },
    },
    {
      id: 3,
      unlockedByDefault: false,
      unlockPad: 'pad_bay4',
      loadingPad: { x: 534, y: 954, w: 148, h: 64 },
      cashPad: { x: 556, y: 906, w: 104, h: 42 },
      truckRect: { x: 534, y: 1022, w: 148, h: 82 },
    },
  ],

  RAIL_TERMINAL: {
    unlockPad: 'pad_rail',
    trackRect: { x: 742, y: 380, w: 108, h: 720 },
    loadingPad: { x: 672, y: 500, w: 66, h: 310 },
    cashPad: { x: 664, y: 830, w: 76, h: 66 },
  },

  ROAD_SEGMENTS: [
    { id: 'CROSS_NORTH', x: 90, y: 312, w: 630, h: 56, unlockPad: 'pad_road_main', capacity: 2.2 },
    { id: 'LANE_WEST', x: 162, y: 312, w: 66, h: 594, unlockPad: 'pad_road_main', capacity: 1.6 },
    { id: 'LANE_EAST', x: 438, y: 312, w: 66, h: 594, unlockPad: 'pad_road_dual', capacity: 1.6 },
    { id: 'CROSS_SOUTH', x: 64, y: 850, w: 646, h: 56, unlockPad: 'pad_road_main', capacity: 2.4 },
    { id: 'RAIL_SPUR', x: 642, y: 332, w: 62, h: 574, unlockPad: 'pad_rail', capacity: 2.0 },
  ],

  UPGRADE_PADS: [
    { id: 'pad_winch1', label: 'Pier Winch 1', x: 130, y: 304, w: 108, h: 62, cost: 60, prereq: null },
    { id: 'pad_berth2', label: 'Berth 2 + Winch', x: 332, y: 304, w: 108, h: 62, cost: 260, prereq: 'pad_warehouse' },
    { id: 'pad_berth3', label: 'Mega-Berth 3', x: 534, y: 304, w: 108, h: 62, cost: 2400, prereq: 'pad_containers' },

    { id: 'pad_warehouse', label: '4-Bin Sort', x: 60, y: 562, w: 108, h: 62, cost: 160, prereq: 'pad_winch1' },
    { id: 'pad_porter1', label: 'AI Porter #1', x: 196, y: 562, w: 108, h: 62, cost: 75, prereq: null },
    { id: 'pad_porter2', label: 'AI Porter #2', x: 332, y: 562, w: 108, h: 62, cost: 140, prereq: 'pad_porter1' },
    { id: 'pad_cap1', label: 'Pack Lv2', x: 468, y: 562, w: 108, h: 62, cost: 90, prereq: null },
    { id: 'pad_conveyor', label: 'Rail Belt', x: 582, y: 562, w: 84, h: 62, cost: 2200, prereq: 'pad_rail' },

    { id: 'pad_road_main', label: 'Asphalt Lane', x: 60, y: 650, w: 108, h: 62, cost: 240, prereq: 'pad_warehouse' },
    { id: 'pad_garage', label: 'Garage', x: 196, y: 650, w: 108, h: 62, cost: 320, prereq: 'pad_road_main' },
    {
      id: 'pad_forklift2',
      label: 'Forklift+',
      x: 332,
      y: 650,
      w: 108,
      h: 62,
      cost: 280,
      costs: [280, 360, 450, 550],
      maxLevel: 4,
      prereq: 'pad_garage',
    },
    { id: 'pad_road_dual', label: 'Dual Highway', x: 468, y: 650, w: 108, h: 62, cost: 500, prereq: 'pad_garage' },
    { id: 'pad_rail', label: 'Freight Rail', x: 604, y: 650, w: 108, h: 62, cost: 1800, prereq: 'pad_containers' },

    { id: 'pad_exo', label: 'Exo-Loader', x: 60, y: 738, w: 108, h: 62, cost: 650, prereq: 'pad_garage' },
    { id: 'pad_containers', label: 'Containers 1=6', x: 196, y: 738, w: 108, h: 62, cost: 1200, prereq: 'pad_berth2' },
    {
      id: 'pad_yard_truck',
      label: 'Yard Truck+',
      x: 332,
      y: 738,
      w: 108,
      h: 62,
      cost: 720,
      costs: [720, 860, 1000, 1180, 1360],
      maxLevel: 5,
      prereq: 'pad_road_dual',
    },
    { id: 'pad_autobank', label: 'Auto-Bank', x: 468, y: 738, w: 108, h: 62, cost: 950, prereq: 'pad_bay3' },

    { id: 'pad_bay3', label: 'Truck Bay 3', x: 374, y: 834, w: 108, h: 62, cost: 220, prereq: 'pad_porter1' },
    { id: 'pad_bay4', label: 'Truck Bay 4', x: 536, y: 834, w: 108, h: 62, cost: 580, prereq: 'pad_bay3' },
  ],

  ENDGAME: {
    STREAK_STEPS: [1.0, 1.2, 1.4, 1.6, 2.0, 2.5, 3.0],
    GOLDEN_EXPRESS_EVERY: 2,
    GOLDEN_EXPRESS_TIME: 45,
    GOLDEN_EXPRESS_MULT: 2.5,
    OVERCLOCK_PAD: { x: 582, y: 738, w: 84, h: 62 },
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
    PRIORITY_SPEED_BONUS: 1.15,
    CONVEYOR_TEU_PER_SEC: 1.2,
  },
};

export function rectContains(rect, x, y, margin = 0) {
  return (
    x >= rect.x - margin &&
    x <= rect.x + rect.w + margin &&
    y >= rect.y - margin &&
    y <= rect.y + rect.h + margin
  );
}

export function rectCenter(rect) {
  return { x: rect.x + rect.w * 0.5, y: rect.y + rect.h * 0.5 };
}
