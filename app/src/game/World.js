import * as THREE from 'three';

/** Storm lighting, ground, fog, sky, and simple farm props. */
export class World {
  constructor(scene) {
    this.scene = scene;
    this.mapHalf = 90;

    scene.background = new THREE.Color(0x1a2436);
    scene.fog = new THREE.FogExp2(0x1c283c, 0.012);

    // Cool storm fill + a warmer break in the clouds.
    const hemi = new THREE.HemisphereLight(0x8aa4c8, 0x2a1e14, 0.55);
    scene.add(hemi);

    this.sun = new THREE.DirectionalLight(0xffd2a8, 1.15);
    this.sun.position.set(-40, 55, 25);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.near = 5;
    this.sun.shadow.camera.far = 180;
    this.sun.shadow.camera.left = -70;
    this.sun.shadow.camera.right = 70;
    this.sun.shadow.camera.top = 70;
    this.sun.shadow.camera.bottom = -70;
    this.sun.shadow.bias = -0.0008;
    scene.add(this.sun);

    const rim = new THREE.DirectionalLight(0x6ea8ff, 0.35);
    rim.position.set(30, 20, -40);
    scene.add(rim);

    this._buildSky();
    this._buildGround();
    this._buildFields();
    this._buildTrees();
    this._buildLightningFlash();
  }

  _buildSky() {
    // Gradient dome — cheap storm sky without HDR files.
    const geo = new THREE.SphereGeometry(220, 32, 16);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x0d1524) },
        midColor: { value: new THREE.Color(0x2a3a55) },
        bottomColor: { value: new THREE.Color(0x6a5a48) },
        offset: { value: 12 },
        exponent: { value: 0.55 },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + vec3(0.0, offset, 0.0)).y;
          float t = max(h, 0.0);
          vec3 col = mix(bottomColor, midColor, smoothstep(0.0, 0.35, t));
          col = mix(col, topColor, pow(smoothstep(0.2, 1.0, t), exponent));
          // Soft cloud banding
          float bands = sin(vWorldPosition.x * 0.02 + vWorldPosition.z * 0.015) * 0.04;
          col += bands;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.sky = new THREE.Mesh(geo, mat);
    this.scene.add(this.sky);
  }

  _buildGround() {
    const geo = new THREE.PlaneGeometry(this.mapHalf * 2.4, this.mapHalf * 2.4, 32, 32);
    // Mild height noise for farmland feel.
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const n = Math.sin(x * 0.08) * Math.cos(y * 0.07) * 0.35;
      pos.setZ(i, n);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: 0x3d5a32,
      roughness: 0.95,
      metalness: 0.0,
    });
    this.ground = new THREE.Mesh(geo, mat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    // Dirt roads cross.
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1, metalness: 0 });
    const roadX = new THREE.Mesh(new THREE.PlaneGeometry(this.mapHalf * 2.2, 6), roadMat);
    roadX.rotation.x = -Math.PI / 2;
    roadX.position.y = 0.04;
    roadX.receiveShadow = true;
    this.scene.add(roadX);
    const roadZ = new THREE.Mesh(new THREE.PlaneGeometry(6, this.mapHalf * 2.2), roadMat);
    roadZ.rotation.x = -Math.PI / 2;
    roadZ.position.y = 0.045;
    roadZ.receiveShadow = true;
    this.scene.add(roadZ);
  }

  _buildFields() {
    const colors = [0x4a6b2f, 0x6b5a2a, 0x3f5830, 0x5c4828];
    for (let i = 0; i < 18; i++) {
      const w = 12 + Math.random() * 18;
      const d = 10 + Math.random() * 16;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshStandardMaterial({
          color: colors[i % colors.length],
          roughness: 1,
          metalness: 0,
        }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(
        (Math.random() - 0.5) * this.mapHalf * 1.7,
        0.03,
        (Math.random() - 0.5) * this.mapHalf * 1.7,
      );
      mesh.rotation.z = Math.random() * 0.2;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    }
  }

  _buildTrees() {
    const trunkGeo = new THREE.CylinderGeometry(0.25, 0.35, 2.2, 6);
    const leafGeo = new THREE.ConeGeometry(1.4, 3.2, 7);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3424, roughness: 1 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f4a28, roughness: 0.9 });
    this.trees = [];
    for (let i = 0; i < 40; i++) {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.1;
      trunk.castShadow = true;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.y = 3.2;
      leaf.castShadow = true;
      g.add(trunk, leaf);
      const x = (Math.random() - 0.5) * this.mapHalf * 1.8;
      const z = (Math.random() - 0.5) * this.mapHalf * 1.8;
      // Keep center town a bit clearer.
      if (Math.hypot(x, z) < 18) continue;
      g.position.set(x, 0, z);
      g.scale.setScalar(0.7 + Math.random() * 0.8);
      this.scene.add(g);
      this.trees.push(g);
    }
  }

  _buildLightningFlash() {
    this.flash = new THREE.PointLight(0xcfe8ff, 0, 120, 2);
    this.flash.position.set(0, 40, 0);
    this.scene.add(this.flash);
    this._nextFlash = 2 + Math.random() * 4;
    this._flashTimer = 0;
  }

  update(dt, tornadoPos) {
    this.sky.position.copy(tornadoPos);
    this.sky.position.y = 0;

    this._nextFlash -= dt;
    if (this._nextFlash <= 0) {
      this._flashTimer = 0.12 + Math.random() * 0.08;
      this.flash.intensity = 18 + Math.random() * 22;
      this.flash.position.set(
        tornadoPos.x + (Math.random() - 0.5) * 60,
        35 + Math.random() * 25,
        tornadoPos.z + (Math.random() - 0.5) * 60,
      );
      this._nextFlash = 3 + Math.random() * 7;
    }
    if (this._flashTimer > 0) {
      this._flashTimer -= dt;
      this.flash.intensity *= 0.86;
      if (this._flashTimer <= 0) this.flash.intensity = 0;
    }
  }
}
