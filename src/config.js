/**
 * Hambourg Mobile — Centralized Configuration
 * Pure ES6 module: zero DOM or browser API references.
 */

export const MOBILE_CONFIG = {
  FIXED_DT: 1 / 30,
  WORLD_WIDTH: 1000,
  WORLD_HEIGHT: 1680,
  WATER_LINE_Y: 245,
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
    spawnX: 280,
    spawnY: 755,
    baseSpeed: 235,
    exoSpeedMultiplier: 1.28,
    radius: 18,
    baseCrateCap: 4,
    packLv2CrateCap: 8,
    exoCrateCap: 12,
    baseTeuCap: 1,
    exoTeuCap: 3,
    pickupInterval: 0.09,
    deliverInterval: 0.08,
    cashPickupRadius: 72,
    padDwellDelay: 0.35,
    padStreamMinRate: 80,
    padStreamCostFactor: 1.4,
    gangplankBoostRate: 1.8,
  },

  FLEET: {
    PORTER: {
      kind: 'PORTER',
      speed: 175,
      mudFactor: 0.85,
      trafficWeight: 0.25,
      crateCap: 3,
      teuCap: 1,
      teuSpeedFactor: 0.78,
      radius: 13,
    },
    FORKLIFT: {
      kind: 'FORKLIFT',
      speed: 255,
      mudFactor: 0.30,
      trafficWeight: 0.90,
      crateCap: 5,
      teuCap: 2,
      teuSpeedFactor: 0.92,
      radius: 16,
    },
    YARD_TRUCK: {
      kind: 'YARD_TRUCK',
      speed: 295,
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
    MAX_OFFSHORE_QUEUE: 4,
    DOCK_RESPAWN_SEC: 1.8,
    INITIAL_SPAWN_INTERVAL: 5.5,
    MIN_SPAWN_INTERVAL: 1.2,
    CRATE_SHIP: {
      type: 'CRATE_SHIP',
      kind: 'CRATE',
      minUnits: 8,
      maxUnits: 15,
      patience: 120,
      demurragePerSec: 2,
      vipChance: 0.14,
    },
    FEEDER_SHIP: {
      type: 'FEEDER_SHIP',
      kind: 'TEU',
      minUnits: 14,
      maxUnits: 24,
      patience: 160,
      demurragePerSec: 5,
      vipChance: 0.16,
    },
    GIANT_SHIP: {
      type: 'GIANT_SHIP',
      kind: 'TEU',
      minUnits: 150,
      maxUnits: 190,
      patience: 240,
      demurragePerSec: 10,
      vipChance: 0.08,
    },
  },

  PAYOUTS: {
    PICKUP_TRUCK: { slots: 4, kind: 'CRATE', perUnit: 16, bonus: 20, respawnSec: 2.2 },
    SEMI_TRUCK: { slots: 2, kind: 'TEU', perUnit: 130, bonus: 100, respawnSec: 2.5 },
    FREIGHT_TRAIN: { minSlots: 24, maxSlots: 32, kind: 'TEU', perUnit: 150, bonus: 400, respawnSec: 4.5 },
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
      shipPos: { x: 210, y: 170 },
      gangplankZone: { x: 150, y: 246, w: 120, h: 24 },
      stagingPad: { x: 115, y: 274, w: 190, h: 86 },
      maxCrates: 24,
      maxTeu: 36,
      baseUnloadRate: 0.45,
      winchRate: 1.25,
      gantryTeuRate: 1.8,
      deepWater: false,
    },
    {
      id: 1,
      unlockedByDefault: false,
      unlockPad: 'pad_berth2',
      shipPos: { x: 500, y: 170 },
      gangplankZone: { x: 440, y: 246, w: 120, h: 24 },
      stagingPad: { x: 405, y: 274, w: 190, h: 86 },
      maxCrates: 28,
      maxTeu: 42,
      baseUnloadRate: 0,
      winchRate: 1.35,
      gantryTeuRate: 2.0,
      deepWater: false,
    },
    {
      id: 2,
      unlockedByDefault: false,
      unlockPad: 'pad_berth3',
      shipPos: { x: 790, y: 170 },
      gangplankZone: { x: 730, y: 246, w: 120, h: 24 },
      stagingPad: { x: 695, y: 274, w: 190, h: 86 },
      maxCrates: 48,
      maxTeu: 64,
      baseUnloadRate: 0,
      winchRate: 1.6,
      gantryTeuRate: 2.6,
      deepWater: true,
    },
  ],

  RETURN_PAD: { x: 22, y: 280, w: 76, h: 76 },

  WAREHOUSE: {
    unlockPad: 'pad_warehouse',
    intakePad: { x: 105, y: 485, w: 590, h: 56 },
    maxCratesPerBin: 36,
    maxTeuPerBin: 36,
    chutePads: {
      S: { x: 105, y: 580, w: 130, h: 64 },
      F: { x: 258, y: 580, w: 130, h: 64 },
      T: { x: 412, y: 580, w: 130, h: 64 },
      Z: { x: 565, y: 580, w: 130, h: 64 },
    },
    pillars: [
      { x: 156, y: 550, w: 28, h: 22 },
      { x: 309, y: 550, w: 28, h: 22 },
      { x: 463, y: 550, w: 28, h: 22 },
      { x: 616, y: 550, w: 28, h: 22 },
    ],
  },

  GARAGE_SPAWN: { x: 262, y: 830 },

  TRUCK_BAYS: [
    {
      id: 0,
      unlockedByDefault: true,
      unlockPad: null,
      loadingPad: { x: 76, y: 1175, w: 136, h: 64 },
      cashPad: { x: 94, y: 1118, w: 100, h: 48 },
      truckRect: { x: 76, y: 1244, w: 136, h: 84 },
    },
    {
      id: 1,
      unlockedByDefault: true,
      unlockPad: null,
      loadingPad: { x: 246, y: 1175, w: 136, h: 64 },
      cashPad: { x: 264, y: 1118, w: 100, h: 48 },
      truckRect: { x: 246, y: 1244, w: 136, h: 84 },
    },
    {
      id: 2,
      unlockedByDefault: false,
      unlockPad: 'pad_bay3',
      loadingPad: { x: 416, y: 1175, w: 136, h: 64 },
      cashPad: { x: 434, y: 1118, w: 100, h: 48 },
      truckRect: { x: 416, y: 1244, w: 136, h: 84 },
    },
    {
      id: 3,
      unlockedByDefault: false,
      unlockPad: 'pad_bay4',
      loadingPad: { x: 586, y: 1175, w: 136, h: 64 },
      cashPad: { x: 604, y: 1118, w: 100, h: 48 },
      truckRect: { x: 586, y: 1244, w: 136, h: 84 },
    },
  ],

  RAIL_TERMINAL: {
    unlockPad: 'pad_rail',
    trackRect: { x: 845, y: 560, w: 130, h: 1000 },
    loadingPad: { x: 768, y: 740, w: 74, h: 340 },
    cashPad: { x: 756, y: 1110, w: 88, h: 76 },
  },

  ROAD_SEGMENTS: [
    { id: 'CROSS_NORTH', x: 110, y: 398, w: 760, h: 64, unlockPad: 'pad_road_main', capacity: 2.2 },
    { id: 'LANE_WEST', x: 190, y: 398, w: 74, h: 760, unlockPad: 'pad_road_main', capacity: 1.6 },
    { id: 'LANE_EAST', x: 506, y: 398, w: 74, h: 760, unlockPad: 'pad_road_dual', capacity: 1.6 },
    { id: 'CROSS_SOUTH', x: 90, y: 1094, w: 760, h: 64, unlockPad: 'pad_road_main', capacity: 2.4 },
    { id: 'RAIL_SPUR', x: 720, y: 420, w: 68, h: 730, unlockPad: 'pad_rail', capacity: 2.0 },
  ],

  UPGRADE_PADS: [
    { id: 'pad_winch1', label: 'Pier Winch 1', x: 164, y: 372, w: 92, h: 60, cost: 60, prereq: null },
    { id: 'pad_porter1', label: 'AI Porter #1', x: 216, y: 668, w: 92, h: 60, cost: 75, prereq: null },
    { id: 'pad_cap1', label: 'Back Pack Lv2', x: 476, y: 668, w: 92, h: 60, cost: 90, prereq: null },
    { id: 'pad_porter2', label: 'AI Porter #2', x: 346, y: 668, w: 92, h: 60, cost: 140, prereq: 'pad_porter1' },
    { id: 'pad_warehouse', label: '4-Bin Warehouse', x: 86, y: 668, w: 92, h: 60, cost: 160, prereq: 'pad_winch1' },
    { id: 'pad_bay3', label: 'Truck Bay 3', x: 438, y: 1022, w: 92, h: 60, cost: 220, prereq: 'pad_porter1' },
    { id: 'pad_road_main', label: 'Asphalt Lane 1', x: 86, y: 800, w: 92, h: 60, cost: 240, prereq: 'pad_warehouse' },
    { id: 'pad_berth2', label: 'Berth 2 + Winch', x: 454, y: 372, w: 92, h: 60, cost: 260, prereq: 'pad_warehouse' },
    { id: 'pad_garage', label: 'Vehicle Garage', x: 216, y: 800, w: 92, h: 60, cost: 320, prereq: 'pad_road_main' },
    {
      id: 'pad_forklift2',
      label: 'Forklift+',
      x: 346,
      y: 800,
      w: 92,
      h: 60,
      cost: 280,
      costs: [280, 360, 450, 550],
      maxLevel: 4,
      prereq: 'pad_garage',
    },
    { id: 'pad_road_dual', label: 'Dual Highway', x: 476, y: 800, w: 92, h: 60, cost: 500, prereq: 'pad_garage' },
    { id: 'pad_bay4', label: 'Truck Bay 4', x: 608, y: 1022, w: 92, h: 60, cost: 580, prereq: 'pad_bay3' },
    { id: 'pad_exo', label: 'Exo-Loader', x: 86, y: 912, w: 92, h: 60, cost: 650, prereq: 'pad_garage' },
    {
      id: 'pad_yard_truck',
      label: 'Yard Truck+',
      x: 346,
      y: 912,
      w: 92,
      h: 60,
      cost: 720,
      costs: [720, 860, 1000, 1180, 1360],
      maxLevel: 5,
      prereq: 'pad_road_dual',
    },
    { id: 'pad_autobank', label: 'Auto-Bank Sweep', x: 476, y: 912, w: 92, h: 60, cost: 950, prereq: 'pad_bay3' },
    { id: 'pad_containers', label: 'Containerize 1=6', x: 216, y: 912, w: 92, h: 60, cost: 1200, prereq: 'pad_berth2' },
    { id: 'pad_rail', label: 'Freight Rail', x: 632, y: 800, w: 92, h: 60, cost: 1800, prereq: 'pad_containers' },
    { id: 'pad_berth3', label: 'Mega-Berth 3', x: 744, y: 372, w: 92, h: 60, cost: 2400, prereq: 'pad_containers' },
  ],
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
