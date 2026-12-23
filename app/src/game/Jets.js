import * as THREE from 'three';
import { Kit } from './Render.js';

const speed=41;

// Each wisp is born behind an engine and drifts down as the plane passes.
// Move along the trail at flight speed so the plume hangs in world space.
function exhaust(uniforms) {
  const geometry=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry());
  geometry.instanceCount=156;
  const seeds=Float32Array.from({length:geometry.instanceCount*3},Math.random);
  geometry.setAttribute('seed',new THREE.InstancedBufferAttribute(seeds,3));
  const mist=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader: /* glsl */ `
      uniform float time;
      attribute vec3 seed;
      varying vec2 st;
      varying vec3 info;
      void main(){
        float life=fract(seed.x+time*${speed}./34.);
        float side=gl_InstanceID%2==0 ? 1. : -1.;
        vec3 center=vec3(-1.3-34.*life,-.3-life*(4.+7.*life),side*(1.8+life));
        center.yz+=(seed.yz-.5)*(.18+life*5.);
        vec4 p=modelViewMatrix*vec4(center,1.);
        p.xy+=position.xy*vec2(1.45,1.)*(.69+6.8*life);
        gl_Position=projectionMatrix*p;
        st=uv;
        info=vec3(seed.yz,life);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D weather;
      varying vec2 st;
      varying vec3 info;
      void main(){
        vec3 n=texture2D(weather,st*.44+info.xy).rgb;
        float body=1.-smoothstep(.04,.49,length(st-.5)+.24*(n.r-.5));
        float density=body*(1.-smoothstep(.17,.97,info.z))*(.25+n.g*.37);
        gl_FragColor=vec4(mix(vec3(.32,.58,.71),vec3(.89,1.,1.),n.b),density);
      }
    `,
  }));
  mist.frustumCulled=false;
  mist.renderOrder=4;
  return mist;
}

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
      kit.beam([-1.2,-.24,1.8*s],[.23,-.24,1.8*s],.24,0x637488,.34,10);
      kit.beam([.23,-.24,1.8*s],[.32,-.24,1.8*s],.34,pale,.3,10);
      kit.beam([.32,-.24,1.8*s],[.14,-.24,1.8*s],.3,0x161c2a,0,10);
      kit.box(-1.72,.15,s*4.41,.62,.12,.81,0xdc6a39);
      kit.box(-1.6,.15,s*4.95,.31,.19,.14,[1.1,.22,.07]);
    }
    this.mesh=kit.mesh(material);
    this.mesh.rotation.x=.22;
    this.mesh.add(exhaust(material.uniforms));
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
    pos.x+=dt*speed;
    if (x < p.x-39 && pos.x>=p.x-39) sound.jet();
    if (!this.hit && Math.hypot(pos.x-p.x-5,pos.z-p.z)<13) {
      this.hit=true;
      sim.suppress();
    }
    if (this.timer<25) this.mesh.visible=false;
  }
}
