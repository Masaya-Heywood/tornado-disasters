import * as THREE from 'three';
import { Kit } from './Render.js';

// One brief, dodgeable seeding pass at a time. Suppression affects the
// targeted player's wind and recharge, never the shared destruction ledger.
export class Jets {
  constructor(scene,material) {
    const kit=new Kit();
    const pale=0xd6d8d8;
    kit.beam([-3,0,0],[1.9,0,0],.38,pale,.49,10);
    kit.beam([1.9,0,0],[3.9,0,0],.49,pale,.014,10);
    kit.box(1.38,.34,0,1.64,.47,.66,0x29506a,-.15);
    kit.tri([-3,0,0],[-3.4,1.72,0],[-1,0,0],0xdc6a39);
    for (const s of [-1,1]) {
      kit.quad([1,.24,0],[-1.46,.1,s*5],[-2.02,.1,s*5],[-.92,.24,0],pale);
      kit.tri([-2,.23,0],[-3.7,.23,s*2],[-3.6,.23,0],pale);
      kit.beam([-1.2,-.24,1.8*s],[.23,-.24,1.8*s],.26,0x566564);
      kit.box(-1.6,.15,s*4.95,.31,.19,.14,[1.1,.22,.07]);
    }
    this.mesh=kit.mesh(material);
    const pos=[];
    for (let i=0;i<440;i++) {
      const t=Math.random();
      pos.push(-t*30-2,-t*12+Math.random()*t*6,(i%2?1:-1)*2+(Math.random()-.5)*9*t);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    const mist=new THREE.Points(geo,new THREE.PointsMaterial({
      color:0xafffff,size:1.32,opacity:.13,transparent:true,depthWrite:false,
    }));
    this.mesh.add(mist);
    scene.add(this.mesh);
    this.reset();
  }

  reset() {
    this.mesh.visible=false;
    this.timer=21;
    this.hit=false;
  }

  update(dt,sim,sound) {
    const p=sim.player;
    this.timer-=dt;
    const pos=this.mesh.position;
    if (this.timer<=0) {
      pos.set(p.x-121,15,p.z+5);
      this.timer=32;
      this.mesh.visible=true;
      this.hit=false;
    }
    if (!this.mesh.visible) return;
    const x=pos.x;
    pos.x+=dt*41;
    if (x < p.x-39 && pos.x>=p.x-39) sound.jet();
    if (!this.hit && Math.hypot(pos.x-p.x-5,pos.z-p.z)<13) {
      this.hit=true;
      sim.suppress();
    }
    if (this.timer<25) this.mesh.visible=false;
  }
}
