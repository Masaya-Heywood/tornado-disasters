import * as THREE from 'three';

/**
 * Updraft Cells — pockets of warm, moist unstable air that feed tornadoes.
 * Theme choice: real supercells are fueled by buoyant warm/moist updrafts, not by
 * destroying buildings. Collecting these keeps power from being a "destruction grind."
 */
export class PickupField {
  constructor(scene, count = 18) {
    this.scene = scene;
    this.pickups = [];
    this.group = new THREE.Group();
    scene.add(this.group);

    const glowMat = new THREE.MeshStandardMaterial({
      color: 0x5ce1ff,
      emissive: 0x2ec8e8,
      emissiveIntensity: 1.4,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.9,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xe8ffff,
      emissive: 0xaef6ff,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });

    for (let i = 0; i < count; i++) {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), glowMat.clone());
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), coreMat);
      const light = new THREE.PointLight(0x5ce1ff, 1.6, 18, 2);
      g.add(shell, core, light);
      this.group.add(g);
      this.pickups.push({
        id: `updraft-${i}`,
        group: g,
        shell,
        light,
        alive: true,
        phase: Math.random() * Math.PI * 2,
        value: 16 + Math.random() * 10,
        respawnIn: 0,
      });
      this._place(this.pickups[i]);
    }
  }

  _place(p, avoid = null) {
    let x;
    let z;
    for (let tries = 0; tries < 20; tries++) {
      x = (Math.random() - 0.5) * 160;
      z = (Math.random() - 0.5) * 160;
      if (avoid && Math.hypot(x - avoid.x, z - avoid.z) < 18) continue;
      break;
    }
    p.group.position.set(x, 2.2, z);
    p.alive = true;
    p.group.visible = true;
    p.respawnIn = 0;
  }

  update(dt, tornado) {
    let collected = 0;
    for (const p of this.pickups) {
      if (!p.alive) {
        p.respawnIn -= dt;
        if (p.respawnIn <= 0) this._place(p, tornado.position);
        continue;
      }

      p.phase += dt * 2.2;
      p.group.position.y = 2.2 + Math.sin(p.phase) * 0.55;
      p.shell.rotation.y += dt * 1.4;
      p.shell.scale.setScalar(1 + Math.sin(p.phase * 1.7) * 0.08);
      p.light.intensity = 1.2 + Math.sin(p.phase * 3) * 0.5;

      if (!tornado.alive) continue;
      const dx = p.group.position.x - tornado.position.x;
      const dz = p.group.position.z - tornado.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < tornado.radius * 0.85 + 1.5) {
        tornado.addPower(p.value);
        p.alive = false;
        p.group.visible = false;
        p.respawnIn = 5 + Math.random() * 5;
        collected += 1;
      }
    }
    return collected;
  }

  reset() {
    for (const p of this.pickups) {
      this._place(p);
    }
  }
}
