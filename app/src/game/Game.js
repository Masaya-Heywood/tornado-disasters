import * as THREE from 'three';
import { damp, smoothstep, solidMaterial } from './Render.js';
import { Camera } from './Camera.js';
import { Film } from './Film.js';
import { World } from './World.js';
import { Controls } from './Controls.js';
import { Vortex } from './Vortex.js';
import { Lightning } from './Lightning.js';
import { Simulation, shockRadius, shockSpeed } from './Simulation.js';
import { Debris } from './Debris.js';
import { Jets } from './Jets.js';
import { Conclave } from './Conclave.js';

const pixelBudgets=[1750000,1100000,690000,410000,265000];

export class Game {
  constructor(canvas, uniforms, ui) {
    this.ui=ui;
    this.sound=ui.sound;
    this.settings=ui.settings;
    this.uniforms=uniforms;
    this.renderer=new THREE.WebGLRenderer({canvas,powerPreference:'high-performance'});
    this.film=new Film(this.renderer,uniforms);
    this.scene=new THREE.Scene();
    this.camera=new Camera();
    this.controls=new Controls(canvas,{
      back:()=>ui.back(),
      burst:()=>this.rupture(),
      toggleHUD:()=>ui.toggleHUD(),
    });
    const material=solidMaterial(uniforms);
    this.world=new World(this.scene,uniforms,material);
    this.lightning=new Lightning(this.scene);
    this.jets=new Jets(this.scene,material);
    this.debris=new Debris(this.scene,this.world.plots,uniforms);
    this.sim=new Simulation(this.world.plots,(...args)=>this.damage(...args));
    this.storms=[];
    this.peers=new Map();
    this.room=null;
    this.playing=false;
    this.time=0;
    this.sent=0;
    this.slowFrames=0;
    this.tier=0;
    this.reset();
    this.resize();
    window.addEventListener('resize',()=>this.resize());
    document.addEventListener('visibilitychange',()=>{
      this.sound.setPaused(document.hidden || (this.playing && !this.room && !!ui.panel));
      if (document.hidden && this.playing && !this.room && !this.ui.panel) this.ui.back();
      this.controls.release();
      this.last=performance.now();
    });
  }

  resize() {
    const preset=this.settings.quality;
    const tier=this.playing ? this.tier : Math.min(1,this.tier);
    const quality=preset==='auto' ? (tier ? 'medium' : 'high') : preset;
    const pixels=preset==='auto' ? pixelBudgets[tier] : preset==='high' ? 3200000 : 360000;
    const scale=Math.min(devicePixelRatio,1.75,Math.sqrt(pixels/(innerWidth*innerHeight)));
    const w=Math.floor(innerWidth*scale), h=Math.floor(innerHeight*scale);
    this.renderer.setSize(w,h,false);
    this.film.resize(w,h,quality);
    this.height=h;
    this.needsFrame=true;
  }

  adapt(elapsed) {
    // Ignore isolated stalls. Drop detail only after sustained missed frames.
    if (this.settings.quality!=='auto') return;
    const limit=this.playing ? pixelBudgets.length-1 : 1;
    if (this.tier>=limit) return;
    if (elapsed > (this.playing ? .041 : .055)) this.slowFrames++;
    else this.slowFrames=Math.max(0,this.slowFrames-1);
    if (this.slowFrames>=6) {
      this.slowFrames=0;
      this.tier=Math.min(limit,this.tier+(elapsed>.1 ? 2 : 1));
      this.resize();
    }
  }

  reset() {
    this.sim.reset(this.room?.slot ?? 0);
    this.camera.reset();
    this.controls.release();
    this.controls.center();
    this.jets.reset();
    this.debris.reset();
    this.world.scars.reset();
    this.peers.clear();
    this.age=0;
    this.sent=0;
    this.complete=false;
  }

  async play(mode,code) {
    this.reset();
    if (mode!=='solo') {
      const room=new Conclave({
        size:this.sim.plots.length,
        onStage:(...args)=>this.sim.damage(...args),
        onPeer:(slot,pose)=>this.receive(slot,pose),
        onLeave:slot=>this.peers.delete(slot),
        onReset:()=>{this.reset();this.ui.enter();},
        onWarning:text=>this.ui.notify(text),
        onClose:text=>{this.title(); this.ui.notify(text);},
      });
      this.room=room;
      try {
        if (mode==='host') await room.host();
        else await room.join(code);
      } catch (err) {
        if (this.room!==room) return;
        this.room=null;
        room.close();
        throw err;
      }
      if (this.room!==room) return;
      // The welcome snapshot has already replayed permanent damage.
      this.sim.spawn(room.slot);
    }
    this.playing=true;
    this.resize();
    this.ui.enter();
  }

  title() {
    this.room?.close();
    this.room=null;
    this.playing=false;
    this.reset();
    this.resize();
    this.ui.title();
  }

  restart() {
    if (this.room) this.room.reset();
    else {this.reset();this.ui.enter();}
  }

  receive(slot,pose) {
    let remote=this.peers.get(slot);
    if (!remote) {
      remote={...pose};
      this.peers.set(slot,remote);
    } else if (pose.burst>remote.burst) {
      this.debris.eject(remote);
      remote.burst=pose.burst;
      remote.wave={x:pose.x,z:pose.z,r:0};
    }
    remote.goal=pose;
  }

  damage(plot,stage,slot,silent) {
    const source=this.peers.get(slot) ?? this.sim.player;
    this.debris.hit(plot,stage,source,silent);
    if (stage===2) this.world.scars.stamp(plot.x,plot.z,Math.max(plot.w,plot.d)+4,255);
    if (silent) return;
    if (slot===null) this.room?.damage(plot.id,stage);
    const d=Math.hypot(this.sim.player.x-plot.x,this.sim.player.z-plot.z);
    const weight=1-smoothstep(d,17,62);
    this.sound.break(stage,weight);
    this.camera.kick((stage===2 ? .31 : .11)*weight);
  }

  rupture() {
    if (!this.controls.enabled || !this.sim.rupture()) return;
    this.debris.eject(this.sim.player);
    this.sound.burst();
    this.camera.kick(.58);
    this.lightning.strike(this.sim.player.x-12,this.sim.player.z-5);
  }

  update(dt) {
    const player=this.sim.player;
    const input=this.controls.read(this.camera.yaw);
    const arriving=this.age<1.1;
    this.age+=dt;
    if (arriving && this.age>=1.1) {
      this.sound.touchdown();
      this.camera.kick(.69);
      this.lightning.strike(player.x+7,player.z);
    }
    this.jets.update(dt,this.sim,this.sound);
    // Substep the sweep so a slow phone can't jump over a building or skip
    // the two thresholds between successive rendered frames.
    const steps=Math.ceil(dt*45);
    for (let i=0;i<steps;i++) this.sim.update(dt/steps,input);
    this.debris.update(dt,this.time);
    if (this.age>=1.1 || this.settings.reduced) this.world.scars.trail(player);
    for (const remote of this.peers.values()) {
      for (const k of ['x','z','power']) remote[k]=damp(remote[k],remote.goal[k],14,dt);
      // Only animate a peer's wave. Their damage arrives on the room channel.
      if (remote.wave) {
        remote.wave.r+=dt*shockSpeed;
        if (remote.wave.r>=shockRadius) remote.wave=null;
      }
      this.world.scars.trail(remote);
    }
    if (this.room && this.time-this.sent>=.09) {
      this.room.sendPose(player);
      this.sent=this.time;
    }
    this.ui.hud(this);
    if (this.sim.destroyed===this.sim.plots.length && !this.complete) {
      this.complete=true;
      this.ui.victory();
    }
  }

  draw(dt) {
    const { player,wave,suppressed }=this.sim;
    const { reduced }=this.settings;
    const transition=this.playing ? (reduced ? 1 : smoothstep(this.age,0,2.28)) : 0;
    const rise=this.playing && !reduced ?
      1-smoothstep(this.age,0,.26)+smoothstep(this.age,.26,1.15) : 1;
    const f=this.uniforms;
    f.time.value=this.time;
    f.flash.value=this.lightning.update(dt,player,this.sound,reduced);
    f.eye.value.set(player.x,player.z,this.sim.radius);
    f.wave.value.set(wave?.x ?? 0,wave?.z ?? 0,wave?.r ?? -1);
    this.world.update(dt);
    this.world.rite.update(this.time,player.x,player.z,transition<.4);
    this.camera.update(dt,this.controls,player,transition,reduced);
    for (let i=0;i<4;i++) {
      const local=i===(this.room?.slot ?? 0);
      const pose=local ? player : this.peers.get(i);
      if (pose) {
        const view=this.storms[i] ??= new Vortex(this.scene,f,i);
        view.group.visible=true;
        view.update(pose,this.time,this.height,local ? {rise,wave,suppressed} : {wave:pose.wave});
      } else if (this.storms[i]) {
        this.storms[i].group.visible=false;
      }
    }
    this.sound.update(this.playing ? .23+player.power*.004+Math.hypot(player.vx,player.vz)*.013 : 0);
    this.film.render(this.scene,this.camera.view);
  }

  start() {
    this.last=performance.now();
    this.draw(0);
    this.renderer.setAnimationLoop(now=>{
      const elapsed=(now-this.last)/1000;
      if (document.hidden || elapsed<=0) return;
      if (!this.playing && elapsed<1/40) return;
      this.last=now;
      if (this.ui.panel && !(this.playing && this.room)) {
        if (this.needsFrame) this.draw(0);
        this.needsFrame=false;
        return;
      }
      this.adapt(elapsed);
      const dt=Math.min(elapsed,.2);
      this.time+=dt;
      if (this.playing) this.update(dt);
      this.draw(dt);
      this.needsFrame=false;
    });
  }
}
