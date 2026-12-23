import * as THREE from 'three';
import { Controls } from './Controls.js';
import { Tornado } from './Tornado.js';
import { World } from './World.js';
import { DebrisSystem } from './Debris.js';
import { BuildingField } from './Buildings.js';
import { PickupField } from './Pickups.js';
import { JetSquadron } from './Jets.js';
import { UI } from './UI.js';

/**
 * Top-level loop. Tornado state is localized so a future host can sync
 * `{x,z,radius,power,score}` + building destruction events without debris sync.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.running = false;
    this.ended = false;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.5, 400);
    this.camera.position.set(0, 28, 42);

    this.controls = new Controls();
    this.world = new World(this.scene);
    this.tornado = new Tornado(this.scene);
    this.debris = new DebrisSystem(this.scene);
    this.buildings = new BuildingField(this.scene, this.debris);
    this.pickups = new PickupField(this.scene);
    this.jets = new JetSquadron(this.scene);
    this.ui = new UI();

    this._camTarget = new THREE.Vector3();
    this._camPos = new THREE.Vector3();
    this._shake = 0;

    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);
    this._resize();
  }

  _resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    // Mobile thermal safety
    const isMobile = w < 820 || (window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.4 : 1.75));
    this.renderer.shadowMap.enabled = !isMobile || w > 500;
  }

  start() {
    this.running = true;
    this.tornado.syncFromPower();
    this.clock.start();
    this._frame = this._frame.bind(this);
    requestAnimationFrame(this._frame);
  }

  restart() {
    this.ended = false;
    this.ui.hideGameOver();
    this.tornado.reset();
    this.debris.reset();
    this.buildings.reset();
    this.pickups.reset();
    this.jets.reset();
    this._shake = 0;
  }

  _updateCamera(dt) {
    const t = this.tornado;
    const behind = 22 + t.radius * 1.1;
    const height = 14 + t.radius * 0.85;
    const look = this._camTarget.set(t.position.x, t.height * 0.22, t.position.z);
    const desired = this._camPos.set(t.position.x, height, t.position.z + behind);

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, desired.x, 3.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, desired.y, 3.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, desired.z, 3.5, dt);

    if (this._shake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this._shake;
      this.camera.position.y += (Math.random() - 0.5) * this._shake * 0.5;
      this._shake = Math.max(0, this._shake - dt * 4);
    }

    this.camera.lookAt(look);
  }

  _frame() {
    if (!this.running) return;
    requestAnimationFrame(this._frame);

    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.controls.update();

    if (!this.ended) {
      this.tornado.update(dt, this.controls, this.world.mapHalf);
      this.world.update(dt, this.tornado.position);
      const beforeScore = this.debris.scored;
      this.buildings.update(dt, this.tornado);
      this.debris.update(dt, this.tornado);
      this.pickups.update(dt, this.tornado);
      this.jets.update(dt, this.tornado);

      if (this.debris.scored > beforeScore) {
        this._shake = Math.min(1.2, this._shake + 0.15);
      }

      this.ui.update(this.tornado, this.debris.scored);

      if (!this.tornado.alive) {
        this.ended = true;
        this.ui.showGameOver(this.debris.scored);
      }
    } else {
      // Keep the scene simmering on the game-over screen.
      this.world.update(dt, this.tornado.position);
      this.debris.update(dt, this.tornado);
    }

    this._updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  }
}
