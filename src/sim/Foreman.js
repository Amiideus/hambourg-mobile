import { MOBILE_CONFIG } from '../config.js';

/**
 * Embodied Port Foreman controlled by one-thumb joystick input.
 * Pure ES6 simulation entity with zero DOM references.
 */
export class Foreman {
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
    const roadMult = roadNetwork ? roadNetwork.getSpeedMultiplier(this.x, this.y, 'FOREMAN', false) : 1;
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
