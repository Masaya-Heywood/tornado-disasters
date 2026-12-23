import * as THREE from 'three';

/**
 * Procedural multi-shell funnel + dust skirt.
 * State (position, power, radius) is plain data — ready to sync for multiplayer later.
 */
export class Tornado {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.position = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3();
    this.power = 78;
    this.maxPower = 100;
    this.radius = 6;
    this.height = 48;
    this.spin = 0;
    this.alive = true;

    this.shells = [];
    this._buildFunnel();
    this._buildDust();
    this._buildDebrisOrbit();
  }

  _buildFunnel() {
    const shellCount = 4;
    for (let i = 0; i < shellCount; i++) {
      const t = i / (shellCount - 1);
      const geo = new THREE.CylinderGeometry(0.35 + t * 0.2, 1.15 + t * 0.55, 1, 28, 24, true);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color().setHSL(0.58, 0.12, 0.18 + t * 0.08),
        transparent: true,
        opacity: 0.22 + (1 - t) * 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
        roughness: 0.95,
        metalness: 0.05,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 2;
      this.group.add(mesh);
      this.shells.push({ mesh, phase: Math.random() * Math.PI * 2, speed: 2.2 + i * 0.55 });
    }

    // Darker core column for silhouette.
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.55, 1, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x101820,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
        roughness: 1,
      }),
    );
    core.renderOrder = 1;
    this.group.add(core);
    this.core = core;
  }

  _buildDust() {
    const count = 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() ** 0.6;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = Math.random() * 0.35;
      positions[i * 3 + 2] = Math.sin(a) * r;
      c.setHSL(0.08 + Math.random() * 0.06, 0.25, 0.25 + Math.random() * 0.25);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.55,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.dust = new THREE.Points(geo, mat);
    this.dust.renderOrder = 3;
    this.group.add(this.dust);
    this.dustCount = count;
  }

  _buildDebrisOrbit() {
    // Visual swirl bits that always orbit the funnel (not gameplay debris).
    const count = 80;
    const geo = new THREE.BoxGeometry(0.35, 0.12, 0.22);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x6a5540,
      roughness: 0.9,
      metalness: 0.05,
    });
    this.orbitDebris = new THREE.InstancedMesh(geo, mat, count);
    this.orbitDebris.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.group.add(this.orbitDebris);
    this.orbitData = Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 0.4 + Math.random() * 0.7,
      y: 0.05 + Math.random() * 0.9,
      spin: (Math.random() - 0.5) * 4,
      scale: 0.5 + Math.random() * 1.2,
    }));
    this._orbitDummy = new THREE.Object3D();
  }

  /** Map power → visual / gameplay radius. */
  syncFromPower() {
    const t = THREE.MathUtils.clamp(this.power / this.maxPower, 0.08, 1);
    this.radius = THREE.MathUtils.lerp(2.2, 14, t);
    this.height = THREE.MathUtils.lerp(22, 62, t);
  }

  efRating() {
    const r = this.radius;
    if (r < 4) return 'EF0';
    if (r < 6) return 'EF1';
    if (r < 8.5) return 'EF2';
    if (r < 11) return 'EF3';
    if (r < 13) return 'EF4';
    return 'EF5';
  }

  update(dt, input, bounds) {
    if (!this.alive) return;

    this.syncFromPower();

    const baseSpeed = 18 + this.radius * 0.55;
    const boostMul = input.boost ? 1.55 : 1;
    const targetVx = input.moveX * baseSpeed * boostMul;
    const targetVz = input.moveZ * baseSpeed * boostMul;
    this.velocity.x = THREE.MathUtils.damp(this.velocity.x, targetVx, 8, dt);
    this.velocity.z = THREE.MathUtils.damp(this.velocity.z, targetVz, 8, dt);

    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;
    this.position.x = THREE.MathUtils.clamp(this.position.x, -bounds, bounds);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -bounds, bounds);

    const moving = Math.hypot(input.moveX, input.moveZ);
    // Constant pressure to collect updrafts: idle drain + movement drain + boost tax.
    let drain = 2.1 * dt;
    drain += moving * 3.4 * dt;
    if (input.boost) drain += 5.5 * dt;
    this.power = Math.max(0, this.power - drain);
    if (this.power <= 0) {
      this.alive = false;
      this.power = 0;
    }

    this.spin += dt * (3.5 + this.radius * 0.35);
    this.group.position.set(this.position.x, 0, this.position.z);

    const h = this.height;
    const baseR = this.radius;
    for (let i = 0; i < this.shells.length; i++) {
      const shell = this.shells[i];
      const wobble = 1 + Math.sin(this.spin * shell.speed + shell.phase) * 0.04;
      shell.mesh.scale.set(baseR * wobble, h, baseR * wobble);
      shell.mesh.position.y = h * 0.5;
      shell.mesh.rotation.y = this.spin * (0.6 + i * 0.25) + shell.phase;
      // Slight lean while moving.
      shell.mesh.rotation.x = -this.velocity.z * 0.002;
      shell.mesh.rotation.z = this.velocity.x * 0.002;
    }
    this.core.scale.set(baseR * 0.55, h, baseR * 0.55);
    this.core.position.y = h * 0.5;
    this.core.rotation.y = -this.spin * 0.8;

    // Dust skirt
    this.dust.scale.set(baseR * 1.8, baseR * 0.35, baseR * 1.8);
    this.dust.rotation.y = this.spin * 1.4;
    const dustPos = this.dust.geometry.attributes.position;
    for (let i = 0; i < this.dustCount; i++) {
      const ix = i * 3;
      let x = dustPos.array[ix];
      let z = dustPos.array[ix + 2];
      const ang = 0.9 * dt;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const nx = x * cos - z * sin;
      const nz = x * sin + z * cos;
      dustPos.array[ix] = nx;
      dustPos.array[ix + 2] = nz;
      dustPos.array[ix + 1] = (0.05 + ((i % 7) * 0.03)) + Math.sin(this.spin * 2 + i) * 0.04;
    }
    dustPos.needsUpdate = true;

    // Orbiting visual debris
    for (let i = 0; i < this.orbitData.length; i++) {
      const d = this.orbitData[i];
      d.angle += dt * (2.5 + d.spin + this.radius * 0.15);
      const rr = d.radius * baseR;
      const y = d.y * h;
      this._orbitDummy.position.set(Math.cos(d.angle) * rr, y, Math.sin(d.angle) * rr);
      this._orbitDummy.rotation.set(d.angle, d.angle * 2, d.spin);
      this._orbitDummy.scale.setScalar(d.scale * (0.35 + this.radius * 0.04));
      this._orbitDummy.updateMatrix();
      this.orbitDebris.setMatrixAt(i, this._orbitDummy.matrix);
    }
    this.orbitDebris.instanceMatrix.needsUpdate = true;
  }

  spendPower(amount) {
    this.power = Math.max(0, this.power - amount);
    if (this.power <= 0) {
      this.alive = false;
      this.power = 0;
    }
  }

  addPower(amount) {
    this.power = Math.min(this.maxPower, this.power + amount);
    this.alive = this.power > 0;
  }

  reset() {
    this.position.set(0, 0, 0);
    this.velocity.set(0, 0, 0);
    this.power = 78;
    this.alive = true;
    this.spin = 0;
    this.syncFromPower();
    this.group.position.set(0, 0, 0);
  }
}
