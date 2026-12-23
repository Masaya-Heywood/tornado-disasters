import * as THREE from 'three';
import { clamp, damp, lerp, smoothstep } from './Render.js';

export class Camera {
  constructor() {
    this.view = new THREE.PerspectiveCamera(51,1,.22,1200);
    this.focus = new THREE.Vector3();
    this.reset();
  }

  reset() {
    this.focus.set(0,0,0);
    this.pitch=.49;
    this.distance=55;
    this.yaw=this.shake=0;
  }

  kick(force) {
    this.shake=Math.min(.69,this.shake+force);
  }

  update(dt,controls,player,transition,reduce) {
    const cam=this.view;
    const aspect=innerWidth/innerHeight;
    const portrait=aspect<=1;
    const r=transition;
    this.yaw=damp(this.yaw,controls.yaw,12,dt);
    this.pitch=damp(this.pitch,controls.pitch,12,dt);
    const speed=Math.hypot(player.vx,player.vz);
    this.distance=damp(this.distance,controls.distance+speed*.17,6,dt);
    const focus=this.focus;
    focus.x=damp(focus.x,player.x,6,dt);
    focus.z=damp(focus.z,player.z,6,dt);
    const dist=this.distance * (portrait ? 1.32 : 1);
    const zoom=smoothstep(dist,55,115);
    const pitch=this.pitch+(portrait ? .12 : 0);
    const horizontal=Math.cos(pitch)*dist;
    const height=Math.max(12.8,dist*Math.sin(pitch));
    cam.position.set(
      (focus.x+Math.sin(this.yaw)*horizontal)*r,
      lerp(2.8,height,r),
      lerp(96,focus.z+Math.cos(this.yaw)*horizontal,r),
    );
    if (!reduce && this.shake>0) {
      cam.position.x += (Math.random()-.5)*this.shake;
      cam.position.y += (Math.random()-.5)*this.shake;
    }
    this.shake=Math.max(0,this.shake-dt*1.85);
    const tilt = Math.atan2(height,horizontal) - (portrait ? .18 : .235) - zoom*.095;
    cam.rotation.set(-tilt*r,this.yaw*r,0,'YXZ');
    cam.fov=lerp(portrait ? 71 : 51, portrait ? 70 : 58+speed*.09,r);
    // An off-axis lens leaves space for type without skewing the architecture.
    const x=portrait ? .5 : .5+clamp(.32/aspect,.17,.212);
    const y=portrait ? .54 : .674;
    cam.setViewOffset(innerWidth,innerHeight,(.5-x)*innerWidth*(1-r),(.5-y)*innerHeight*(1-r),innerWidth,innerHeight);
  }
}
