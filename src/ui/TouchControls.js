/**
 * Floating one-thumb virtual joystick + 2-finger pinch-zoom + desktop WASD/Arrow fallback.
 */
export class TouchControls {
  constructor(canvas, camera, { onInteract, onDropStack, onLaunchTruck, onToggleMenu } = {}) {
    this.canvas = canvas;
    this.camera = camera;
    this.onInteract = onInteract || (() => {});
    this.onDropStack = onDropStack || (() => {});
    this.onLaunchTruck = onLaunchTruck || (() => {});
    this.onToggleMenu = onToggleMenu || (() => {});

    this.maxRadius = 54;
    this.deadzone = 6;
    this.pointers = new Map();
    this.joyPointerId = null;
    this.pinchDist = null;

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

  toLocal(e) {
    const r = this.canvas.getBoundingClientRect();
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
      if (e.pointerId === this.joyPointerId) {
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
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'KeyG' || e.code === 'Space') {
        this.onDropStack();
      } else if (e.code === 'KeyL') {
        this.onLaunchTruck();
      } else if (e.code === 'F9') {
        e.preventDefault();
        this.onToggleMenu();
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
