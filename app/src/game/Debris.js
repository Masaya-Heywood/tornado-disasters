import * as THREE from 'three';

/** Pooled debris chunks sucked into the funnel after buildings break. */
export class DebrisSystem {
  constructor(scene, capacity = 220) {
    this.scene = scene;
    this.capacity = capacity;
    this.dummy = new THREE.Object3D();

    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xc4a574,
      roughness: 0.85,
      metalness: 0.05,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);

    this.colors = [
      new THREE.Color(0xc4a574),
      new THREE.Color(0x8b4513),
      new THREE.Color(0xa09080),
      new THREE.Color(0x6e7a88),
      new THREE.Color(0xd8c8a8),
      new THREE.Color(0x4a6a8a),
    ];
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);

    this.particles = Array.from({ length: capacity }, () => this._fresh());
    this.active = 0;
    this.scored = 0;
    this._hideAll();
  }

  _fresh() {
    return {
      alive: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      rx: 0,
      ry: 0,
      rz: 0,
      sx: 0.4,
      sy: 0.3,
      sz: 0.5,
      age: 0,
      life: 4,
      orbit: 0,
    };
  }

  _hideAll() {
    this.dummy.scale.set(0, 0, 0);
    this.dummy.updateMatrix();
    for (let i = 0; i < this.capacity; i++) {
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  spawnBurst(origin, count, colorIndex = 0) {
    const color = this.colors[colorIndex % this.colors.length];
    for (let n = 0; n < count; n++) {
      let p = this.particles.find((q) => !q.alive);
      if (!p) {
        // Steal oldest
        p = this.particles[0];
        for (let i = 1; i < this.particles.length; i++) {
          if (this.particles[i].age > p.age) p = this.particles[i];
        }
      }
      p.alive = true;
      p.x = origin.x + (Math.random() - 0.5) * 3;
      p.y = origin.y + Math.random() * 2.5;
      p.z = origin.z + (Math.random() - 0.5) * 3;
      p.vx = (Math.random() - 0.5) * 8;
      p.vy = 4 + Math.random() * 8;
      p.vz = (Math.random() - 0.5) * 8;
      p.rx = Math.random() * Math.PI;
      p.ry = Math.random() * Math.PI;
      p.rz = Math.random() * Math.PI;
      p.sx = 0.25 + Math.random() * 0.7;
      p.sy = 0.15 + Math.random() * 0.45;
      p.sz = 0.25 + Math.random() * 0.7;
      p.age = 0;
      p.life = 3.5 + Math.random() * 2.5;
      p.orbit = Math.random() * Math.PI * 2;

      const idx = this.particles.indexOf(p);
      this.mesh.setColorAt(idx, color);
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  update(dt, tornado) {
    this.active = 0;
    const tx = tornado.position.x;
    const tz = tornado.position.z;
    const radius = tornado.radius;

    for (let i = 0; i < this.capacity; i++) {
      const p = this.particles[i];
      if (!p.alive) {
        this.dummy.scale.set(0, 0, 0);
        this.dummy.position.set(0, -10, 0);
        this.dummy.updateMatrix();
        this.mesh.setMatrixAt(i, this.dummy.matrix);
        continue;
      }

      p.age += dt;
      const dx = tx - p.x;
      const dz = tz - p.z;
      const dist = Math.hypot(dx, dz) + 0.001;

      // Vortex pull: inward + tangential swirl + lift.
      const pull = (18 + radius * 2.2) / dist;
      const swirl = (10 + radius * 1.4) / Math.max(dist, 1);
      p.orbit += swirl * dt;
      const nx = dx / dist;
      const nz = dz / dist;
      p.vx += nx * pull * dt * 6;
      p.vz += nz * pull * dt * 6;
      p.vx += -nz * swirl * dt * 8;
      p.vz += nx * swirl * dt * 8;
      p.vy += (8 + radius * 0.6) * dt;
      p.vy *= 0.99;

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rx += dt * 4;
      p.ry += dt * 5;

      // Consumed when high in the funnel near center.
      if (dist < radius * 0.45 && p.y > tornado.height * 0.35) {
        p.alive = false;
        this.scored += 1;
        continue;
      }
      if (p.age > p.life || p.y > tornado.height * 1.2) {
        p.alive = false;
        this.scored += 1;
        continue;
      }

      this.active += 1;
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(p.rx, p.ry, p.rz);
      this.dummy.scale.set(p.sx, p.sy, p.sz);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  reset() {
    for (const p of this.particles) p.alive = false;
    this.scored = 0;
    this.active = 0;
    this._hideAll();
  }
}
