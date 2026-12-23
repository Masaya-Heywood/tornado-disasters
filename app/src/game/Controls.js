/**
 * Desktop: WASD / arrows (+ optional Shift boost).
 * Mobile: virtual thumbstick.
 * Exposes a normalized move vector in XZ and a boost flag.
 * Kept input-only so a future netcode layer can inject remote intent.
 */
export class Controls {
  constructor() {
    this.moveX = 0;
    this.moveZ = 0;
    this.boost = false;

    this.keys = new Set();
    this._stick = { active: false, dx: 0, dy: 0, pointerId: null };

    this.base = document.getElementById('joystick-base');
    this.knob = document.getElementById('joystick-knob');
    this.maxRadius = 40;

    this._onKeyDown = (e) => {
      this.keys.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    };
    this._onKeyUp = (e) => this.keys.delete(e.code);

    window.addEventListener('keydown', this._onKeyDown, { passive: false });
    window.addEventListener('keyup', this._onKeyUp);

    if (this.base) {
      this.base.addEventListener('pointerdown', (e) => this._stickStart(e));
      this.base.addEventListener('pointermove', (e) => this._stickMove(e));
      this.base.addEventListener('pointerup', (e) => this._stickEnd(e));
      this.base.addEventListener('pointercancel', (e) => this._stickEnd(e));
    }
  }

  _stickStart(e) {
    this._stick.active = true;
    this._stick.pointerId = e.pointerId;
    this.base.setPointerCapture(e.pointerId);
    this._stickMove(e);
  }

  _stickMove(e) {
    if (!this._stick.active || e.pointerId !== this._stick.pointerId) return;
    const rect = this.base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const len = Math.hypot(dx, dy) || 1;
    const clamped = Math.min(len, this.maxRadius);
    dx = (dx / len) * clamped;
    dy = (dy / len) * clamped;
    this._stick.dx = dx / this.maxRadius;
    this._stick.dy = dy / this.maxRadius;
    this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }

  _stickEnd(e) {
    if (e.pointerId !== this._stick.pointerId) return;
    this._stick.active = false;
    this._stick.pointerId = null;
    this._stick.dx = 0;
    this._stick.dy = 0;
    this.knob.style.transform = 'translate(-50%, -50%)';
  }

  update() {
    let x = 0;
    let z = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;

    if (this._stick.active) {
      x += this._stick.dx;
      z += this._stick.dy;
    }

    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }

    this.moveX = x;
    this.moveZ = z;
    this.boost = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }
}
