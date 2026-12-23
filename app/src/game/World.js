import { Kit, lerp, randomStream, solidMaterial, TAU } from './Render.js';
import { lane, parcels } from './Valley.js';
import { addLandscape } from './Landscape.js';
import { addFields } from './Fields.js';
import { build } from './Buildings.js';
import { Rite } from './Rite.js';
import { Scars } from './Scars.js';

function roadFurniture(kit) {
  const wood = 0x71513a, wire = 0x201c1e;
  const rand = randomStream(111);
  for (const side of [-1,1]) {
    for (let z=-144;z<143;z+=3) {
      if (Math.abs(z%52)<5 || Math.abs(z%52)>46) continue;
      const x=lane(z)+side*4.23, end=lane(z+3)+side*4.23;
      kit.box(x,.65,z,.145,1.32,.155,wood,rand()*.11-.06);
      for (const y of [.47,1.08]) {
        kit.box((x+end)/2,y,z+1.5,.075,.159,3.11,wood,0,Math.atan((end-x)/3));
      }
    }
  }

  let previous;
  for (let z=-138;z<140;z+=24) {
    const x = 6.15;
    kit.beam([x,0,z],[x,8.36,z],.155,wood,.095,8);
    kit.box(x,7.58,z,2.46,.14,.16,wood);
    kit.box(x,6.8,z,1.86,.13,.14,wood);
    for (const mirror of [-1,1]) {
      kit.box(x+mirror*.47,7.2,z,.052,1.13,.072,wire,mirror*-.94);
    }
    for (const off of [-1.04,0,1.04]) {
      const y = off ? 7.77 : 8.42;
      kit.box(x+off,y,z,.14,.28,.14,wire);
      if (!previous) continue;
      let last = [x+off,y,previous];
      for (let i=1;i<=12;i++) {
        const p = [x+off,y-.99*Math.sin(Math.PI*i/12),lerp(previous,z,i/12)];
        kit.beam(last,p,.024,wire,.024,3);
        last=p;
      }
    }
    previous=z;
  }
}

function windpump(scene, material, kit, x, z) {
  const metal = 0x625e55;
  for (const s of [-1,1]) for (const f of [-1,1]) {
    kit.beam([x+s*1.16,0,z+f*1.16],[x+s*.18,10.4,z+f*.18],.073,metal);
    for (let i=0;i<3;i++) {
      const r=1.16-i*.31;
      kit.beam([x+s*r,i*3.3,z+f*r],[x-s*(r-.31),(i+1)*3.3,z+f*(r-.31)],.033,metal);
    }
  }
  const blades = new Kit();
  for (let i=0;i<16;i++) {
    const a=TAU*i/16;
    blades.box(.93*Math.cos(a),.93*Math.sin(a),0,1.85,.047,.054,metal,a);
    blades.box(1.62*Math.cos(a),1.62*Math.sin(a),0,.93,.32,.035,0xb0ada0,a,0,.18);
  }
  const fan=blades.mesh(material);
  fan.position.set(x,10.4,z+.46);
  fan.rotation.y=.48;
  scene.add(fan);
  return fan;
}

export class World {
  constructor(scene, uniforms, material) {
    this.plots = parcels();
    this.scars = new Scars();
    uniforms.scars = { value: this.scars.texture };
    const trees = addFields(scene, uniforms, this.plots);
    addLandscape(scene, uniforms, this.plots, trees);
    for (const plot of this.plots) build(scene,material,plot);
    this.rite = new Rite(scene,uniforms,material);
    const kit = new Kit();
    roadFurniture(kit);
    scene.add(kit.mesh(solidMaterial(uniforms,true)));
    const masts = new Kit();
    this.pumps = [[-10.7,54],[35,-17],[-119,-45],[18,-83]].map(([x,z]) =>
      windpump(scene, material, masts, x,z));
    scene.add(masts.mesh(material));
  }

  update(dt) {
    for (const pump of this.pumps) pump.rotation.z -= dt*1.75;
  }
}
