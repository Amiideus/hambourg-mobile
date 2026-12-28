import { MOBILE_CONFIG, rectCenter } from '../config.js';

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
export class MobileRenderer {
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
    for (let i = 0; i < segs.length; i += 1) {
      const s = segs[i];
      if (!s.paved) continue;
      // Asphalt deck
      ctx.fillStyle = '#2B3644';
      ctx.fillRect(s.x, s.y, s.w, s.h);
      // Curbs
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 3;
      ctx.strokeRect(s.x + 1.5, s.y + 1.5, s.w - 3, s.h - 3);
      // Dashed centerline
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

      // Congestion amber/red overlay
      if (s.congestionRatio >= MOBILE_CONFIG.CONGESTION.amberRatio) {
        const isRed = s.congestionRatio >= MOBILE_CONFIG.CONGESTION.redRatio;
        const pulse = isRed ? (0.28 + Math.sin(this.time * 8) * 0.12) : 0.22;
        ctx.fillStyle = isRed ? `rgba(232, 72, 85, ${pulse})` : `rgba(255, 159, 28, ${pulse})`;
        ctx.fillRect(s.x, s.y, s.w, s.h);
        ctx.strokeStyle = isRed ? '#E84855' : '#FF9F1C';
        ctx.lineWidth = 4;
        ctx.strokeRect(s.x + 2, s.y + 2, s.w - 4, s.h - 4);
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
    if (targets.length < 2 && sim.getRecommendedAffordablePad) {
      const recPad = sim.getRecommendedAffordablePad();
      if (recPad) {
        const rem = Math.max(0, Math.ceil(sim.world.getCurrentPadCost(recPad) - recPad.paid));
        targets.push({
          x: recPad.x + recPad.w * 0.5,
          y: recPad.y + recPad.h * 0.5,
          label: `⬆ $${rem}`,
          bg: '#0F766E',
          fg: '#F4F1DE',
          border: '#6EE7B7',
        });
      }
    }
    if (targets.length === 0) return;

    const minX = 52;
    const maxX = camera.viewW - 52;
    const minY = 136;
    const maxY = camera.viewH - 104;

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
