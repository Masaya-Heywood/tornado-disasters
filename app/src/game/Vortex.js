import * as THREE from 'three';
import { TAU, lerp, randomStream, smoothstep } from './Render.js';
import { shockRadius } from './Simulation.js';
import vortexShader from './vortex.frag?raw';

const colors = [[1, .46, .12], [.34, .88, 1], [1, .36, .39], [.82, .56, 1]];
const ash = new THREE.Vector3(.29, .46, .56);
const arms = 5;

// Each ribbon holds a sampled centerline. Expand along the camera-facing
// perpendicular on the GPU so even the thinnest branches have a soft profile.
function branches(uniforms, slot) {
  const rand = randomStream(272 + slot);
  const forks = [];
  const uv = [], params = [], indices = [];
  function fork(parent, angle, attachment, reach, width, level) {
    const count = [80, 48, 26, 12][level];
    const start = uv.length / 2;
    const path = { parent, angle, attachment, reach, width, level, count, start, phase: rand()*TAU };
    forks.push(path);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const j = start + i * 2;
      uv.push(-1, t, 1, t);
      params.push(level, path.phase, level, path.phase);
      if (i) indices.push(j - 2, j - 1, j, j - 1, j + 1, j);
    }
    if (level === 3) return;
    const children = [arms, 3, 2][level];
    for (let i = 0; i < children; i++) {
      const a = level ? angle + (i % 2 ? -1 : 1) * (.65 + rand() * 1.4) : i * TAU / children + .21;
      const h = level ? .28 + rand() * .54 : .46 + rand() * .42;
      const r = level ? reach * (.24 + rand() * .24) : 13 + rand() * 13;
      fork(path, a, h, r, level ? width * .29 : 1 + rand() * .9, level + 1);
    }
  }
  fork(null, 0, 1, 0, 3, 0);

  const geometry = new THREE.BufferGeometry();
  const centers = new THREE.BufferAttribute(new Float32Array(uv.length * 1.5), 3);
  centers.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', centers);
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('fork', new THREE.Float32BufferAttribute(params, 2));
  const radii = new THREE.BufferAttribute(new Float32Array(uv.length / 2), 1);
  geometry.setAttribute('radius', radii);
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    vertexShader: /* glsl */ `
      attribute float radius;
      attribute vec2 fork;
      varying vec2 vUv, detail;
      varying float depth;
      void main() {
        vUv = uv;
        detail = fork;
        vec4 p = modelViewMatrix * vec4(position, 1.);
        depth = -p.z;
        p.x += uv.x * radius;
        gl_Position = projectionMatrix * p;
      }
    `,
    fragmentShader: vortexShader,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;

  // Generate parents first: each daughter funnel starts on its moving parent.
  function animate(time, scale, rise, vx, vz) {
    const height = 63;
    let tip = 0;
    for (const f of forks) {
      const { parent, angle, attachment, reach, width, level, start, count, phase } = f;
      const root = parent ? parent.start + 2 * Math.round(attachment * parent.count) : 0;
      // The tilt is inherited at the joint. Applying it again to every fork
      // would detach the fine branches when the player surges.
      const topX = parent ? centers.getX(root) : -vx * .23;
      const topZ = parent ? centers.getZ(root) : -vz * .23;
      const topY = parent ? centers.getY(root) : height;
      const turn = angle + .62 * Math.sin(time*.29 + phase) + time*.16;
      const endX = (parent?.endX || 0) + Math.cos(turn) * reach * scale;
      const endZ = (parent?.endZ || 0) + Math.sin(turn) * reach * scale;
      f.endX = endX;
      f.endZ = endZ;
      const lift = Math.max(0, 1-rise) * 36 + (level ? Math.max(0, Math.sin(time + phase) - .72) * 9 : 0);
      if (level === 1) uniforms.tips.value[tip++].set(endX, lift, endZ);
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const s = 1 - t;
        const sway = Math.sin(t * Math.PI);
        const bend = turn + t * (3.2 + level) - time*.36;
        const curl = sway * (level ? reach * .46 : 3.7) * scale;
        const wiggle = Math.sin(t*18 + phase - time*1.6) * sway * width * .18;
        const x = lerp(endX, topX, t) + curl * Math.cos(bend) + wiggle;
        const z = lerp(endZ, topZ, t) + curl * Math.sin(bend) + wiggle;
        const y = lerp(Math.min(lift, topY), topY, t);
        const j = start + i * 2;
        centers.setXYZ(j, x, y, z);
        centers.setXYZ(j + 1, x, y, z);
        const r = level ? width * (.36 + t*.68 + 1.74*t*t*t) : 3.98 + t*4.3 + t*t*8.1 + Math.pow(t,5)*29 + Math.pow(s,14)*1.62;
        const size = 1.78 * scale * r * (1 + .066 * Math.cos(time*1.8 - t*28 + phase));
        radii.setX(j, size);
        radii.setX(j+1, size);
      }
    }
    centers.needsUpdate = radii.needsUpdate = true;
  }
  return { mesh, animate };
}

function particles(uniforms) {
  const geometry = new THREE.BufferGeometry();
  const rand = randomStream(581);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1800 * 3 }, rand), 3));
  const motes = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float time, scale, rise, pixelScale;
      varying float seed, opacity;
      void main() {
        seed = position.y;
        float h = fract(position.z + time * (.086 + seed*.035));
        float a = position.x*6.283 + time * (.93 + seed*.76) + 4.*h;
        float y = h*h*50.;
        float r = (3. + 9.*h*h + 11.*pow(seed, 3.)) * scale;
        vec3 p = vec3(cos(a)*r, y+seed, sin(a)*r);
        vec4 v = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * v;
        gl_PointSize = clamp(pixelScale * (.058 + .27 * pow(position.x,4.)) / -v.z, 1., 13.);
        opacity = smoothstep(.85,1.,rise) * smoothstep(.0,.08,h) * (1.-smoothstep(.64,1.,h));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 ember;
      varying float seed, opacity;
      void main() {
        vec2 p = gl_PointCoord - .5;
        float fade = 1.-smoothstep(.18,.5,length(p));
        vec3 c = seed < .74 ? vec3(.081,.073,.061) : ember * 1.75;
        gl_FragColor = vec4(c, opacity * fade);
      }
    `,
  }));
  motes.frustumCulled = false;
  motes.renderOrder = 6;
  return motes;
}

function dust(uniforms) {
  const geometry = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry());
  const coreCount = 52, perTip = 8;
  geometry.instanceCount = coreCount + arms * perTip;
  const rand = randomStream(411);
  geometry.setAttribute('seed',new THREE.InstancedBufferAttribute(
    new Float32Array(Array.from({length:geometry.instanceCount*3},rand)),3));
  const mesh = new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader: /* glsl */ `
      uniform float time, scale, rise;
      uniform vec3 tips[${arms}];
      attribute vec3 seed;
      varying vec2 st;
      varying vec3 info;
      void main(){
        vec2 origin=vec2(0.);
        float size=scale;
        float grounded=smoothstep(.81,1.,rise);
        if(gl_InstanceID>=${coreCount}){
          vec3 tip=tips[(gl_InstanceID-${coreCount})/${perTip}];
          origin=tip.xz;
          size*=.32;
          grounded*=1.-smoothstep(.1,1.9,tip.y);
        }
        float life=fract(seed.y+time*(.23+.10*seed.z));
        float a=seed.x*6.283+time*.68+life*1.36;
        float r=(4.+11.*seed.z)*(1.-.63*life)*size;
        vec3 center=vec3(cos(a)*r, .16+life*life*7.*size, sin(a)*r);
        center.xz+=origin;
        vec4 p=modelViewMatrix*vec4(center,1.);
        p.xy+=position.xy*vec2(1.6,.91)*(7.+life*9.)*size;
        gl_Position=projectionMatrix*p;
        st=uv;
        info=vec3(seed.x,cos(a)*.5+.5,sin(life*3.14159)*grounded);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D weather;
      uniform float time, flash;
      uniform vec3 ember;
      varying vec2 st;
      varying vec3 info;
      void main(){
        vec2 u=st*.54+info.x;
        vec3 n=texture2D(weather,u + vec2(.021,-.064)*time).rgb;
        float density=1.-smoothstep(.01,.5,length(st-.5)+.28*(n.g-.46));
        vec3 c=mix(vec3(.14,.107,.092),ember*vec3(.99,1.21,1.93),info.y*.69+n.b*.32);
        gl_FragColor=vec4(c*(.65+n.g+flash),clamp(density*n.b*info.z*.69,0.,1.));
      }
    `,
  }));
  mesh.renderOrder=5;
  mesh.frustumCulled=false;
  return mesh;
}

// Lift the summoning seal into a wind front. It travels with the actual damage
// radius but remains centered on the cast point, even as the storm moves away.
function pressureFront(uniforms) {
  const mesh = new THREE.Mesh(new THREE.RingGeometry(.24,1.21,128,24),new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true,
    blending:THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform sampler2D weather;
      uniform float time, progress;
      varying vec2 st;
      void main(){
        st=position.xy;
        float h=texture2D(weather,st*.94+time*.03).g;
        float crest=exp(-abs(length(st)-.955)*19.);
        float y=.15+crest*(.32+h*h*4.6)*smoothstep(.0,.4,progress);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(st.x,y,st.y,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D weather, sigil;
      uniform float time, progress;
      uniform vec3 ember;
      varying vec2 st;
      void main(){
        float d=length(st);
        vec3 n=texture2D(weather,st*1.6-time*.09).rgb;
        float line=abs(d-1.+.022*(n.r-.5));
        float foam=exp(-line*19.)*(.35+n.g)*n.b;
        float seal=texture2D(sigil,.5+st*.39).a;
        float a=foam + 1.3*exp(-line*168.) + seal*(.52+n.g);
        a*=smoothstep(.25,.57,d)*(1.-smoothstep(.56,1.,progress));
        gl_FragColor=vec4(ember+vec3(.48,.26,.1)*foam,a);
      }
    `,
  }));
  mesh.frustumCulled=false;
  mesh.renderOrder=3;
  return mesh;
}

export class Vortex {
  constructor(scene, frame, slot) {
    this.group = new THREE.Group();
    this.fire = new THREE.Vector3(...colors[slot]);
    this.uniforms = {
      ...frame, scale: { value: 1 }, rise: { value: 1 },
      tips: { value: Array.from({length:arms},()=>new THREE.Vector3()) },
      progress: { value: 0 },
      pixelScale: { value: 900 }, ember: { value: this.fire.clone() },
    };
    this.tree = branches(this.uniforms, slot);
    this.front = pressureFront(this.uniforms);
    this.group.add(this.tree.mesh, dust(this.uniforms), particles(this.uniforms), this.front);
    scene.add(this.group);
  }

  update(player, t, height, { rise = 1, wave, suppressed = 0 }) {
    const cold = smoothstep(suppressed, 0, .94);
    const size = (.76 + player.power * .005) * (1 - .12*cold);
    this.uniforms.ember.value.copy(this.fire).lerp(ash,cold);
    this.uniforms.scale.value = size;
    this.uniforms.rise.value = rise;
    this.uniforms.pixelScale.value = height;
    this.group.position.set(player.x, 0, player.z);
    this.tree.animate(t, size, rise, player.vx || 0, player.vz || 0);
    this.front.visible = !!wave;
    if (wave) {
      this.uniforms.progress.value = wave.r / shockRadius;
      this.front.scale.set(wave.r,1,wave.r);
      this.front.position.set(wave.x-player.x,0,wave.z-player.z);
    }
  }
}
