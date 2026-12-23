import * as THREE from 'three';

/**
 * Destructible houses / barns / silos.
 * Each building has a stable `id` so multiplayer can later sync destruction events
 * without syncing debris pieces.
 */
export class BuildingField {
  constructor(scene, debris) {
    this.scene = scene;
    this.debris = debris;
    this.buildings = [];
    this.group = new THREE.Group();
    scene.add(this.group);
    this._populate();
  }

  _makeHouse(id, x, z, palette) {
    const g = new THREE.Group();
    const w = 4 + Math.random() * 2.5;
    const d = 3.5 + Math.random() * 2;
    const h = 2.4 + Math.random() * 1.4;

    const bodyMat = new THREE.MeshStandardMaterial({
      color: palette.body,
      roughness: 0.85,
      metalness: 0.05,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      color: palette.roof,
      roughness: 0.75,
      metalness: 0.1,
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 1.6, 4), roofMat);
    roof.position.y = h + 0.7;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    g.add(roof);

    // Simple door marker
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 1.2, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 1 }),
    );
    door.position.set(0, 0.6, d / 2 + 0.05);
    g.add(door);

    g.position.set(x, 0, z);
    g.rotation.y = Math.random() * Math.PI * 2;

    return {
      id,
      group: g,
      body,
      roof,
      door,
      width: w,
      depth: d,
      height: h,
      hp: 1,
      stage: 0, // 0 intact, 1 roof gone, 2 rubble
      destroyed: false,
      powerCost: 4.5 + Math.random() * 2.5,
      colorIndex: palette.colorIndex,
    };
  }

  _makeBarn(id, x, z) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(7, 3.2, 5),
      new THREE.MeshStandardMaterial({ color: 0x8b2e2e, roughness: 0.9 }),
    );
    body.position.y = 1.6;
    body.castShadow = true;
    g.add(body);
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 0.35, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.85 }),
    );
    roof.position.y = 3.4;
    roof.castShadow = true;
    g.add(roof);
    g.position.set(x, 0, z);

    return {
      id,
      group: g,
      body,
      roof,
      door: null,
      width: 7,
      depth: 5,
      height: 3.2,
      hp: 1.4,
      stage: 0,
      destroyed: false,
      powerCost: 7,
      colorIndex: 1,
    };
  }

  _makeSilo(id, x, z) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.4, 6, 10),
      new THREE.MeshStandardMaterial({ color: 0xb0b8c0, roughness: 0.45, metalness: 0.35 }),
    );
    body.position.y = 3;
    body.castShadow = true;
    g.add(body);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(1.55, 1.2, 10),
      new THREE.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.4, roughness: 0.4 }),
    );
    cap.position.y = 6.5;
    g.add(cap);
    g.position.set(x, 0, z);

    return {
      id,
      group: g,
      body,
      roof: cap,
      door: null,
      width: 2.8,
      depth: 2.8,
      height: 6,
      hp: 1.2,
      stage: 0,
      destroyed: false,
      powerCost: 5.5,
      colorIndex: 3,
    };
  }

  _populate() {
    const palettes = [
      { body: 0xe8dcc8, roof: 0x6a3030, colorIndex: 0 },
      { body: 0xd2c2a8, roof: 0x3a4a5a, colorIndex: 4 },
      { body: 0xc8b090, roof: 0x4a5a3a, colorIndex: 2 },
      { body: 0xf0e6d8, roof: 0x8a4a2a, colorIndex: 0 },
      { body: 0xb8c4c8, roof: 0x2a3040, colorIndex: 3 },
    ];

    let id = 0;
    // Town cluster near center.
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const r = 16 + (i % 3) * 7 + Math.random() * 4;
      const b = this._makeHouse(
        `house-${id++}`,
        Math.cos(ang) * r + (Math.random() - 0.5) * 3,
        Math.sin(ang) * r + (Math.random() - 0.5) * 3,
        palettes[i % palettes.length],
      );
      this.buildings.push(b);
      this.group.add(b.group);
    }

    // Outer farmsteads
    for (let i = 0; i < 16; i++) {
      const x = (Math.random() - 0.5) * 150;
      const z = (Math.random() - 0.5) * 150;
      if (Math.hypot(x, z) < 28) continue;
      const b = this._makeHouse(`house-${id++}`, x, z, palettes[i % palettes.length]);
      this.buildings.push(b);
      this.group.add(b.group);
    }

    // Barns & silos
    const landmarks = [
      [35, -20],
      [-40, 28],
      [55, 40],
      [-55, -45],
      [20, 60],
      [-25, -55],
    ];
    landmarks.forEach(([x, z], i) => {
      const barn = this._makeBarn(`barn-${id++}`, x, z);
      this.buildings.push(barn);
      this.group.add(barn.group);
      const silo = this._makeSilo(`silo-${id++}`, x + 6, z + (i % 2 ? 4 : -4));
      this.buildings.push(silo);
      this.group.add(silo.group);
    });
  }

  update(dt, tornado) {
    if (!tornado.alive) return;
    const tx = tornado.position.x;
    const tz = tornado.position.z;
    const reach = tornado.radius * 1.05;

    for (const b of this.buildings) {
      if (b.destroyed) continue;
      const dx = b.group.position.x - tx;
      const dz = b.group.position.z - tz;
      const dist = Math.hypot(dx, dz);
      const hitRadius = reach + Math.max(b.width, b.depth) * 0.35;
      if (dist > hitRadius) continue;

      // Need enough power to rip structures — destruction is not free.
      if (tornado.power < 8) continue;

      const force = (1 - dist / hitRadius) * (0.9 + tornado.radius * 0.08);
      b.hp -= force * dt;

      // Visual shake while being stressed.
      b.group.rotation.z = Math.sin(performance.now() * 0.04) * 0.04 * force;
      b.group.position.y = Math.random() * 0.08 * force;

      if (b.hp <= 0.55 && b.stage === 0) {
        b.stage = 1;
        if (b.roof) {
          b.roof.visible = false;
          this.debris.spawnBurst(
            {
              x: b.group.position.x,
              y: b.height + 1,
              z: b.group.position.z,
            },
            10,
            b.colorIndex,
          );
        }
        tornado.spendPower(b.powerCost * 0.35);
      }

      if (b.hp <= 0) {
        b.destroyed = true;
        b.stage = 2;
        b.group.visible = false;
        this.debris.spawnBurst(
          {
            x: b.group.position.x,
            y: b.height * 0.5,
            z: b.group.position.z,
          },
          18,
          b.colorIndex,
        );
        tornado.spendPower(b.powerCost * 0.65);
      }
    }
  }

  reset() {
    for (const b of this.buildings) {
      b.destroyed = false;
      b.stage = 0;
      b.hp = b.id.startsWith('barn') ? 1.4 : b.id.startsWith('silo') ? 1.2 : 1;
      b.group.visible = true;
      b.group.position.y = 0;
      b.group.rotation.z = 0;
      if (b.roof) b.roof.visible = true;
    }
  }
}
