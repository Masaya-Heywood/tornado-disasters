import { boundary } from './Valley.js';

export const cooldown = 6;
export const shockRadius = 29;
export const shockSpeed = 38;
const breakPoint = .32;
const clampPosition = v => Math.max(-boundary, Math.min(boundary, v));

// Only movement, rupture count and permanent damage cross the network. Wind
// strain, feedback, loose boards and particles never enter a room snapshot.
export class Simulation {
  constructor(plots, onDamage) {
    this.plots = plots;
    this.onDamage = onDamage;
    this.reset();
  }

  spawn(slot) {
    this.player = { x: [0,-24,24,0][slot], z: [0,0,0,-26][slot], vx:0, vz:0, burst:0, power:42 };
  }

  reset(slot = 0) {
    this.spawn(slot);
    this.destroyed = 0;
    this.wait = 0;
    this.wave = null;
    this.suppressed = 0;
    for (const b of this.plots) {
      b.stage = 0;
      b.strain = 0;
    }
  }

  get radius() { return 9 + this.player.power * .088; }
  get atEdge() { return Math.max(Math.abs(this.player.x),Math.abs(this.player.z)) >= boundary - 1; }

  damage(id, stage, from = null, silent = false) {
    const b = this.plots[id];
    if (!b || stage <= b.stage) return;
    b.stage = stage;
    b.strain = stage === 1 ? Math.max(b.strain,breakPoint) : 1;
    if (stage === 2) {
      this.destroyed++;
      if (from === null) this.player.power = Math.min(100,this.player.power+2.6);
    }
    this.onDamage(b, stage, from, silent);
  }

  rupture() {
    if (this.wait > 0 || this.suppressed > 0) return false;
    this.wait = cooldown;
    this.player.burst++;
    this.wave = { x:this.player.x,z:this.player.z,r:0 };
    return true;
  }

  suppress() {
    this.suppressed = 3.5;
    this.player.power = Math.max(12, this.player.power - 15);
  }

  update(dt, input) {
    const p = this.player;
    this.wait = Math.max(0,this.wait-dt);
    this.suppressed = Math.max(0,this.suppressed-dt);
    if (!this.suppressed && p.power < 42) p.power = Math.min(42,p.power+dt*2);
    const speed = (input.boost ? 26 : 14) * (this.suppressed ? .64 : 1);
    const k = 1 - Math.exp(-7*dt);
    p.vx += (input.x*speed - p.vx)*k;
    p.vz += (input.z*speed - p.vz)*k;
    p.x = clampPosition(p.x+p.vx*dt);
    p.z = clampPosition(p.z+p.vz*dt);
    const wave = this.wave;
    const next = wave ? Math.min(shockRadius,wave.r+dt*shockSpeed) : 0;
    for (const b of this.plots) {
      if (b.stage === 2) continue;
      const range = this.radius + b.w*.4;
      const distSq = (p.x-b.x)**2+(p.z-b.z)**2;
      const pressure = 1 - distSq/(range*range);
      if (pressure > 0) {
        const strength = this.suppressed ? .68 : 2.45;
        b.strain += pressure*dt*strength;
      } else {
        b.strain = Math.max(b.stage ? breakPoint : 0,b.strain - dt*.18);
      }
      if (wave) {
        const d = Math.hypot(wave.x-b.x,wave.z-b.z);
        if ((wave.r === 0 || d > wave.r) && d <= next) b.strain += d < 22 ? 1 : .68;
      }
      if (b.strain >= breakPoint && !b.stage) this.damage(b.id,1);
      if (b.strain >= 1) this.damage(b.id,2);
    }
    if (wave) {
      wave.r = next;
      if (next === shockRadius) this.wave = null;
    }
  }
}
