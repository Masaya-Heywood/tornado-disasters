import * as THREE from 'three';
import skyURL from '../art/firmament.webp';
import noiseURL from '../art/weather.png';
import forestURL from '../art/trees.webp';
import { scarMap } from './Scars.js';
export { randomStream } from './Valley.js';

export const TAU = Math.PI * 2;
export const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;

// Shaders share one set of frame uniforms and work in display-referred color.
// The three weather channels are independent, tileable octaves of turbulence.
export async function loadSky() {
  const loader = new THREE.TextureLoader();
  const [sky, noise, trees] = await Promise.all([skyURL, noiseURL, forestURL].map(url => loader.loadAsync(url)));
  sky.wrapS = noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  return {
    sky: { value: sky },
    trees: { value: trees },
    weather: { value: noise },
    time: { value: 0 },
    flash: { value: 0 },
    eye: { value: new THREE.Vector3() }, // ground x, ground z, wind radius
    wave: { value: new THREE.Vector3(0, 0, -1) },
  };
}

export const atmosphere = /* glsl */ `
  uniform float time, flash;
  uniform vec3 eye, wave;
  uniform sampler2D weather;
  const vec3 sun = vec3(.239, .085, -.967);
  vec3 air(vec3 dir) {
    float dawn = pow(max(dot(dir, sun), 0.), 6.);
    return mix(vec3(.34,.41,.46), vec3(1.,.64,.36), dawn) + flash*.32;
  }
  vec3 haze(vec3 color, vec3 p) {
    vec3 v = p - cameraPosition;
    float dist = length(v);
    float depth = max(0., dist - 12.) * .004;
    float amount = 1. - exp(-depth * (.64 + depth) * exp(-max(p.y,0.) * .02));
    return mix(color, air(normalize(v)), amount);
  }
  float ripple(vec2 p) {
    float r = length(p - wave.xy);
    return wave.z < 0. ? 0. : max(0., 1.-wave.z/30.) * exp(-abs(r-wave.z)*.8);
  }
`;

export function solidMaterial(uniforms, canFall = false) {
  return new THREE.ShaderMaterial({
    uniforms, vertexColors: true, side: THREE.DoubleSide,
    defines: canFall ? { ROADSIDE: 1 } : {},
    vertexShader: /* glsl */ `
      ${canFall ? scarMap : ''}
      varying vec3 tint, p, n;
      void main() {
        p = (modelMatrix * vec4(position, 1.)).xyz;
        #ifdef ROADSIDE
          float wind=smoothstep(.08,.52,scarAt(p.xz));
          p.x-=p.y*wind*.86;
          p.y*=1.-wind*.95;
        #endif
        n = mat3(modelMatrix) * normal;
        tint = color;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      ${atmosphere}
      varying vec3 tint, p, n;
      void main() {
        vec3 N = normalize(n);
        if(!gl_FrontFacing) N = -N;
        float side = max(dot(N, normalize(vec3(.51,.52,-.68))), 0.);
        float up = N.y * .5 + .5;
        vec2 uv = p.xz + p.y * vec2(.31,.8);
        vec3 stain = texture2D(weather, uv * .09).rgb;
        float grit = texture2D(weather, uv * .87).b;
        vec3 fill = vec3(.28,.36,.44) * (.45 + up) + flash * (.22 + up);
        vec3 light = fill + vec3(.91,.59,.31) * side;
        float ao = .58 + .42 * smoothstep(0., 1.65, p.y);
        float facing = abs(N.y);
        float seam = clamp(fwidth(p.y * 3.8), .02, .5);
        float courses = smoothstep(.0, seam+.09, fract(p.y * 3.8));
        float weathering = .69 + stain.r * .27 + grit * .30;
        weathering *= 1. - (1.-courses)*.42*(1.-seam*2.)*(1.-step(.98,facing));
        float rim = pow(1.-abs(dot(normalize(cameraPosition-p),N)),4.);
        vec3 c = tint * light * weathering * ao + rim * side * vec3(.22,.16,.09);
        c += vec3(1.,.46,.19) * (ripple(p.xz) + .21 * exp(-length(p.xz-eye.xy)*.15));
        if (tint.r > 1.) c = tint;
        gl_FragColor = vec4(haze(c, p), 1.);
      }
    `,
  });
}

// A kit is baked to one colored mesh. No scene objects or draw calls per board,
// roof tile, fence picket, telephone wire, etc.
export class Kit {
  constructor() {
    this.vertices = [];
    this.colors = [];
  }

  tri(a, b, c, color) {
    this.vertices.push(...a, ...b, ...c);
    const rgb = typeof color === 'number'
      ? [(color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255]
      : color;
    this.colors.push(...rgb, ...rgb, ...rgb);
  }

  quad(a, b, c, d, color) {
    this.tri(a, b, c, color);
    this.tri(a, c, d, color);
  }

  box(x, y, z, w, h, d, color, roll = 0, yaw = 0, pitch = 0) {
    const rot = new THREE.Euler(pitch, yaw, roll, 'YXZ');
    const points = [];
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Vector3(i & 1 ? w / 2 : -w / 2, i & 2 ? h / 2 : -h / 2, i & 4 ? d / 2 : -d / 2);
      if (roll || yaw || pitch) p.applyEuler(rot);
      points.push([p.x + x, p.y + y, p.z + z]);
    }
    for (const [a,b,c,d] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]]) {
      this.quad(points[a], points[b], points[c], points[d], color);
    }
  }

  beam(a, b, radius, color, end = radius, sides = 5) {
    const dir = new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a)).normalize();
    const u = new THREE.Vector3(0, 1, 0);
    if (Math.abs(dir.y) > .98) u.set(1, 0, 0);
    u.cross(dir).normalize();
    const v = new THREE.Vector3().crossVectors(dir, u);
    let lastA, lastB;
    for (let i = 0; i <= sides; i++) {
      const angle = TAU * i / sides;
      const offset = u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v, Math.sin(angle)).toArray();
      const pa = a.map((x, j) => x + offset[j] * radius);
      const pb = b.map((x, j) => x + offset[j] * end);
      if (i > 0) this.quad(lastA, pa, pb, lastB, color);
      lastA = pa;
      lastB = pb;
    }
  }

  mesh(material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.computeVertexNormals();
    return new THREE.Mesh(geometry, material);
  }
}
