import * as THREE from 'three';
import { atmosphere, randomStream, TAU } from './Render.js';
import { lane, roadDistance } from './Valley.js';
import { scarMap } from './Scars.js';

function grove(plots) {
  const rand = randomStream(831);
  const trees = [];
  for (let i=0;i<1920;i++) {
    const x = (rand()-.5)*460, z = (rand()-.5)*460;
    if (z > -20 && z < 110 && x > -(96-z)*.53 && x < (96-z)*.48) continue;
    if (Math.abs(z-96)<5 && Math.abs(x)<9) continue;
    if (roadDistance(x,z)<5 || plots.some(p => (x-p.x)**2+(z-p.z)**2 < 72)) continue;
    const edge = Math.max(Math.abs(x),Math.abs(z))>134;
    if (!edge && rand() < .74) continue;
    trees.push({x,z,h:edge ? 6+rand()*15 : 4+rand()*8});
  }
  for (const [x,z,h] of [[-29,42,12],[-25,39,8],[-11,78,8],[18,65,11],[11,80,9],[15,69,7],[29,33,10],[-25,31,7]]) {
    trees.push({x,z,h});
  }
  return trees;
}

function treeMesh(trees,uniforms) {
  const rand = randomStream(280);
  const geometry = new THREE.BufferGeometry();
  const points = [], uv = [], indices = [], roots = [];
  for (const { x,z,h } of trees) {
    const oak = rand()<.68;
    const a = rand()*TAU;
    for (const angle of [a,a+Math.PI/2]) {
      const width = (oak ? .53 : .37)*h;
      const dx = Math.cos(angle)*width, dz = Math.sin(angle)*width;
      const i = points.length/3;
      points.push(x-dx,0,z-dz, x+dx,0,z+dz, x+dx,h,z+dz, x-dx,h,z-dz);
      roots.push(x,z, x,z, x,z, x,z);
      const s = oak ? 0 : .5;
      uv.push(s,0,s+.5,0,s+.5,1,s,1);
      indices.push(i,i+1,i+2,i+2,i+3,i);
    }
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geometry.setAttribute('root',new THREE.Float32BufferAttribute(roots,2));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  return new THREE.Mesh(geometry, new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      ${scarMap}
      attribute vec2 root;
      uniform float time;
      uniform vec3 eye;
      varying vec2 st;
      varying vec3 p;
      void main(){
        p=position;
        st=uv;
        vec2 wind = eye.xy-root;
        float stress = 1. - smoothstep(0.,24.,length(wind));
        float fallen = smoothstep(.12,.55,scarAt(root));
        vec2 bend = wind * stress * .48;
        bend.x += .32*sin(time*2.+p.z*.73) - .5;
        p.xz += mix(bend,vec2(-.73,.48)*p.y,fallen) * uv.y;
        p.y *= (1.-stress*.45)*(1.-fallen*.92);
        gl_Position=projectionMatrix * viewMatrix * vec4(p,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      ${atmosphere}
      uniform sampler2D trees;
      varying vec2 st;
      varying vec3 p;
      void main(){
        vec4 leaves=texture2D(trees,st);
        if(leaves.a < .36) discard;
        vec3 dir = normalize(p-cameraPosition);
        float warmth = pow(max(0.,dot(dir,sun)),18.);
        vec3 c = vec3(.023,.04,.044)+leaves.r*vec3(.25,.241,.133)*(.45+.65*st.y+flash);
        c += warmth * (1.-leaves.a*.92) * vec3(.73,.37,.11);
        gl_FragColor=vec4(haze(c,p),1.);
      }
    `,
  }));
}

// Each stalk is a tapered triangle. Spend the densest seed heads along the
// approach road, where the cinematic camera gets close enough to see them.
function wheat(uniforms) {
  const rand = randomStream(418);
  const vertices = [], tint = [];
  function blade(x,y,z,width,height,lean,shade) {
    vertices.push(x-width,y,z, x+lean,y+height,z+.06, x+width,y,z+.014);
    tint.push(shade*.29,shade,shade*.29);
  }
  for (let i=0;i<69000;i++) {
    const near = i<33500;
    const z = near ? 38+rand()*57 : rand()*320-160;
    const x = near ? lane(z)+(rand()-.5)*(6+(96-z)*1.54) : (rand()-.5)*320;
    const dist = roadDistance(x,z);
    if (dist<2.9) continue;
    const row = Math.sin(x*2 + Math.sin(z*.33));
    const h = (.3+.57*rand()+.18*row)*Math.min(1,(dist-2.9)*1.15);
    const l = rand()*.52-.36;
    const s = (.54+rand()*.55)*(.95+row*.12);
    blade(x,0,z,near ? .016+rand()*.04 : .09,h,l,s);
    if (near && rand()>.44) blade(x+l*.78,h*.78,z+.04,.02,h*.31,l*.27,s*1.56);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('shade',new THREE.Float32BufferAttribute(tint,1));
  return new THREE.Mesh(geometry,new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      ${atmosphere}
      ${scarMap}
      attribute float shade;
      varying vec3 tint;
      void main(){
        vec3 p=position;
        vec2 pull = eye.xy-p.xz;
        float stress = 1. - smoothstep(0.,eye.z+6.,length(pull));
        float flatten = smoothstep(.08,.47,scarAt(p.xz));
        float gust = sin(p.z*.45+p.x*.71+time*1.55) + sin(.68*p.z+time*2.);
        p.xz+=p.y*mix(pull*stress*.21 + vec2(-.15+.16*gust,.06),vec2(-.84,.23),flatten);
        p.y*=(1.-stress*.85)*(1.-.96*flatten);
        vec3 hue=mix(vec3(.30,.28,.166),vec3(.66,.48,.21),.5+.5*sin(p.z*.49+p.x*.16));
        float sunlit = pow(max(0.,dot(normalize(p-cameraPosition),sun)),10.);
        vec3 c = hue*shade*(.78+sunlit*.72+flash)*(1.-.81*flatten);
        tint=haze(c + ripple(p.xz)*vec3(1.,.48,.14),p);
        gl_Position=projectionMatrix * viewMatrix * vec4(p,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 tint;
      void main(){ gl_FragColor=vec4(tint,1.); }
    `,
  }));
}

export function addFields(scene, uniforms, plots) {
  const trees = grove(plots);
  scene.add(treeMesh(trees,uniforms),wheat(uniforms));
  return trees;
}
