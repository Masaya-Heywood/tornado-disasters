import * as THREE from 'three';
import { randomStream } from './Render.js';

function bolt(seed) {
  const vertices=[];
  const rand=randomStream(seed);
  function split(x,y,z,length,slope,level) {
    const stride=length/52;
    for (let i=0;i<52;i++) {
      const dx=(slope+rand()*2.8-1.4)*stride;
      const dy=(rand()*.94+.53)*stride;
      const dz=(rand()-.5)*stride;
      vertices.push(x,y,z,x+dx,y-dy,z+dz);
      x+=dx; y-=dy; z+=dz;
      if (level<2 && rand()<.066) split(x,y,z,length*(.13+rand()*.22),rand()*3-1.5,level+1);
    }
  }
  split(0,61,0,60,rand()-.5,0);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  return geometry;
}

export class Lightning {
  constructor(scene) {
    this.variants=[842,901,1218,7].map(bolt);
    this.fork=new THREE.LineSegments(this.variants[0],new THREE.LineBasicMaterial({
      color:0xd7eeff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    }));
    this.fork.visible=false;
    this.fork.renderOrder=2;
    scene.add(this.fork);
    this.next=3.7;
    this.life=0;
  }

  strike(x,z) {
    this.life=.54;
    this.fork.geometry=this.variants[Math.floor(Math.random()*this.variants.length)];
    this.fork.position.set(x,0,z);
  }

  update(dt,target,sound,reduced) {
    this.next-=dt;
    if (this.next<0) {
      this.next=7+Math.random()*12;
      this.strike(target.x-(29+Math.random()*42),target.z-56);
      sound.thunder();
    }
    this.life=Math.max(0,this.life-dt);
    this.fork.visible=this.life>0 && !reduced;
    if (!this.fork.visible) return 0;
    const intensity=Math.min(1,this.life*3);
    this.fork.material.opacity=intensity;
    return intensity**4 * .52;
  }
}
