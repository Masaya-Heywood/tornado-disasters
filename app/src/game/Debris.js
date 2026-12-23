import * as THREE from 'three';
import { atmosphere, clamp, lerp, smoothstep, TAU } from './Render.js';
import { restore } from './Buildings.js';

const capacity = 620;
const swatches = [0xbdb29a,0x6e4230,0xb67141,0x3e3431,0x736053,0x887977,0xcb9b62,0xa23c21];
const unit = new THREE.Object3D();
const tint = new THREE.Color();

function splinters(frame) {
  const mat = new THREE.ShaderMaterial({
    uniforms:frame,
    vertexShader: /* glsl */ `
      ${atmosphere}
      varying vec3 shade;
      void main(){
        vec4 p = instanceMatrix * vec4(position, 1.);
        vec3 n = normalize(mat3(instanceMatrix)*normal);
        float rim = max(0.,dot(n,sun));
        vec3 c = instanceColor * (.4+.24*n.y + flash + rim*vec3(.91,.59,.35));
        if(instanceColor.r>1.) c=instanceColor;
        shade=haze(c,p.xyz);
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 shade;
      void main(){ gl_FragColor=vec4(shade,1.); }
    `,
  });
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(),mat,capacity);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.setColorAt(0,tint);
  mesh.frustumCulled = false;
  mesh.count = 0;
  return mesh;
}

function release(piece) {
  const {position,source} = piece;
  const a = Math.atan2(position.z-source.z,position.x-source.x);
  const speed = 22+Math.random()*28;
  piece.velocity = new THREE.Vector3(Math.cos(a)*speed,5+Math.random()*11,Math.sin(a)*speed);
}

// A short pull, a rising spiral, then a ballistic throw. Whole roof meshes
// take the same route as loose pieces so silhouettes survive the tear-off.
function fly(piece, dt) {
  const {position,source,angle,speed,velocity,roof} = piece;
  piece.age += dt;
  const t = piece.age;
  if (velocity) {
    velocity.y -= 32*dt;
    position.addScaledVector(velocity,dt);
    return position.y > .06 && t < 7;
  }
  const pull = smoothstep(t,0,roof ? .95 : .7);
  const a = angle + t*speed*pull;
  const r = lerp(piece.dist,6 + 2.1*t,pull);
  position.x = lerp(piece.x,source.x + Math.cos(a)*r,pull);
  position.z = lerp(piece.z,source.z + Math.sin(a)*r,pull);
  position.y += dt*piece.lift*(roof ? .26+.9*pull : 1);
  if (t >= piece.life) release(piece);
  return true;
}

export class Debris {
  constructor(scene,plots,frame) {
    this.plots=plots;
    this.mesh=splinters(frame);
    scene.add(this.mesh);
    this.parts=[];
    this.reset();
  }

  reset() {
    this.mesh.count = this.parts.length = 0;
    for (const plot of this.plots) {
      plot.flying=null;
      plot.fall=0;
      restore(plot);
    }
  }

  eject(source) {
    for (const part of this.parts) if (part.source === source && !part.velocity) release(part);
    for (const b of this.plots) if (b.flying?.source === source && !b.flying.velocity) release(b.flying);
  }

  hit(plot, stage, source, silent) {
    const {x,z,w,h,d,roof} = plot;
    if (silent) {
      roof.visible=false;
      plot.body.visible=stage!==2;
      plot.ruins.visible=stage===2;
      plot.fall=1;
      return;
    }
    const common = {
      x,z,source,age:0,dist:Math.hypot(x-source.x,z-source.z),
      angle:Math.atan2(z-source.z,x-source.x),
    };
    if (stage===1) {
      plot.flying={...common,roof:true,position:roof.position,speed:1.96,lift:7.9,life:2.82};
    } else {
      plot.fall=0;
      plot.ruins.visible=true;
    }
    const count = stage===1 ? 16 : 46;
    this.parts.splice(0, Math.max(0,this.parts.length+count-capacity));
    for (let i=0;i<count;i++) {
      const spark=i%4===0;
      const size = spark ? .067 : .16+Math.random()*.36;
      this.parts.push({
        ...common,
        position:new THREE.Vector3(x+(Math.random()-.5)*w,stage===1?h:Math.random()*h,z+(Math.random()-.5)*d),
        speed:1.2+Math.random()*2.6, lift:4+Math.random()*9, life:1.42+Math.random()*2.4,
        color:spark ? null : swatches[i%swatches.length],
        scale:new THREE.Vector3(size*(2+Math.random()*4),size,size*(.5+Math.random()*2)),
      });
    }
  }

  update(dt,t) {
    for (const b of this.plots) {
      if (b.flying) {
        if (fly(b.flying,dt)) {
          b.roof.rotation.x += dt*1.57;
          b.roof.rotation.z -= dt*1.36;
          b.roof.rotation.y += dt*1.9;
        } else {
          b.flying=null;
          b.roof.visible=false;
        }
      }
      if (b.stage===2 && b.fall<1) {
        b.fall=clamp(b.fall+dt*2.7,0,1);
        b.body.scale.y=1-b.fall*b.fall;
        b.body.rotation.z=.17*b.fall;
        b.body.visible=b.fall<1;
        b.ruins.scale.y=b.fall*(1+.48*Math.sin(b.fall*Math.PI));
      } else if (!b.stage) {
        b.roof.rotation.z=b.strain*(.39+Math.sin(t*36)*.083);
        b.roof.position.y=b.h+b.strain*1.54;
        b.body.rotation.z=b.strain*Math.sin(t*54)*.08;
      }
    }
    let n=0;
    for (const p of this.parts) {
      if (!fly(p,dt)) continue;
      this.parts[n]=p;
      unit.position.copy(p.position);
      unit.rotation.set(p.age*5,p.speed*t,p.lift*t);
      unit.scale.copy(p.scale);
      unit.updateMatrix();
      this.mesh.setMatrixAt(n,unit.matrix);
      if (p.color) tint.setHex(p.color,THREE.LinearSRGBColorSpace);
      else tint.setRGB(1.6,.52,.094);
      this.mesh.setColorAt(n,tint);
      n++;
    }
    this.parts.length=this.mesh.count=n;
    if (n) this.mesh.instanceMatrix.needsUpdate=this.mesh.instanceColor.needsUpdate=true;
  }
}
