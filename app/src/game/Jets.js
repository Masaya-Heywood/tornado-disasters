import * as THREE from 'three';

/**
 * Cloud-seeder jets — enemies that fly in and diminish tornado power.
 * Spray a seeding cloud; proximity drains the funnel.
 */
export class JetSquadron {
  constructor(scene) {
    this.scene = scene;
    this.jets = [];
    this.group = new THREE.Group();
    scene.add(this.group);
    this._spawnTimer = 4;
    this.maxJets = 3;

    this.bodyGeo = new THREE.BoxGeometry(4.5, 0.7, 1.1);
    this.wingGeo = new THREE.BoxGeometry(1.2, 0.12, 3.4);
    this.tailGeo = new THREE.BoxGeometry(0.15, 0.9, 0.7);
    this.bodyMat = new THREE.MeshStandardMaterial({
      color: 0xd8dee8,
      metalness: 0.55,
      roughness: 0.35,
    });
    this.accentMat = new THREE.MeshStandardMaterial({
      color: 0xff6b4a,
      metalness: 0.2,
      roughness: 0.5,
      emissive: 0x401408,
      emissiveIntensity: 0.4,
    });
  }

  _createJet() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(this.bodyGeo, this.bodyMat);
    body.castShadow = true;
    const wing = new THREE.Mesh(this.wingGeo, this.accentMat);
    wing.position.set(0, 0, 0);
    const tail = new THREE.Mesh(this.tailGeo, this.accentMat);
    tail.position.set(-2.1, 0.5, 0);
    g.add(body, wing, tail);

    // Seeding spray trail (points).
    const sprayCount = 60;
    const positions = new Float32Array(sprayCount * 3);
    const sprayGeo = new THREE.BufferGeometry();
    sprayGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const spray = new THREE.Points(
      sprayGeo,
      new THREE.PointsMaterial({
        color: 0xb8f0ff,
        size: 0.55,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    );
    g.add(spray);

    const side = Math.random() > 0.5 ? 1 : -1;
    const y = 16 + Math.random() * 14;
    const startX = side * 110;
    const startZ = (Math.random() - 0.5) * 120;
    g.position.set(startX, y, startZ);

    const jet = {
      group: g,
      spray,
      sprayCount,
      vx: -side * (28 + Math.random() * 14),
      vz: (Math.random() - 0.5) * 10,
      life: 14 + Math.random() * 6,
      age: 0,
      drainRadius: 22,
      drainRate: 11,
    };
    this.group.add(g);
    this.jets.push(jet);
    return jet;
  }

  update(dt, tornado) {
    this._spawnTimer -= dt;
    if (this._spawnTimer <= 0 && this.jets.length < this.maxJets) {
      this._createJet();
      this._spawnTimer = 6 + Math.random() * 5;
    }

    for (let i = this.jets.length - 1; i >= 0; i--) {
      const jet = this.jets[i];
      jet.age += dt;
      jet.group.position.x += jet.vx * dt;
      jet.group.position.z += jet.vz * dt;

      // Bank toward the tornado a little so they feel threatening.
      if (tornado.alive) {
        const dx = tornado.position.x - jet.group.position.x;
        const dz = tornado.position.z - jet.group.position.z;
        jet.vz += Math.sign(dz) * 2.5 * dt;
        jet.group.lookAt(
          jet.group.position.x + jet.vx,
          jet.group.position.y,
          jet.group.position.z + jet.vz,
        );
        // Subtle pursuit
        jet.vx += Math.sign(dx) * 1.5 * dt;

        const dist = Math.hypot(dx, dz);
        if (dist < jet.drainRadius) {
          const falloff = 1 - dist / jet.drainRadius;
          tornado.spendPower(jet.drainRate * falloff * dt);
        }
      }

      // Animate seeding particles behind the jet.
      const pos = jet.spray.geometry.attributes.position;
      for (let s = 0; s < jet.sprayCount; s++) {
        const t = s / jet.sprayCount;
        pos.array[s * 3] = -2.5 - t * 10 + Math.sin(jet.age * 8 + s) * 0.3;
        pos.array[s * 3 + 1] = -0.2 - t * 1.5 + Math.random() * 0.2;
        pos.array[s * 3 + 2] = (Math.random() - 0.5) * (1 + t * 3);
      }
      pos.needsUpdate = true;

      const out =
        jet.age > jet.life ||
        Math.abs(jet.group.position.x) > 140 ||
        Math.abs(jet.group.position.z) > 140;
      if (out) {
        this.group.remove(jet.group);
        jet.spray.geometry.dispose();
        this.jets.splice(i, 1);
      }
    }
  }

  reset() {
    for (const jet of this.jets) {
      this.group.remove(jet.group);
      jet.spray.geometry.dispose();
    }
    this.jets.length = 0;
    this._spawnTimer = 3.5;
  }
}
