import { MOBILE_CONFIG } from '../config.js';

/**
 * Portrait-first camera tracking the Foreman, with Full Harbor Overview toggle,
 * pinch/wheel zoom, and temporary Alert Chip focus peek.
 */
export class MobileCamera {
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
