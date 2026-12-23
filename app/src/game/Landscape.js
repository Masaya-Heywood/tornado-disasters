import * as THREE from 'three';
import { atmosphere, randomStream, TAU } from './Render.js';
import { scarMap } from './Scars.js';

// A baked volume supplies the expensive multiple layers of cloud lighting.
// Advect the canopy separately from the rain curtain and distant foothills.
function firmament(uniforms) {
  const sky = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide, depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 direction;
      void main() {
        direction = position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position = clip.xyww;
      }
    `,
    fragmentShader: /* glsl */ `
      ${atmosphere}
      uniform sampler2D sky;
      varying vec3 direction;
      void main() {
        vec3 d = normalize(direction);
        float u = atan(d.x,-d.z) / 6.2831853 + .5;
        float h = asin(d.y);
        vec2 uv = vec2(u, (h+.24)/1.82);
        vec3 warp = texture2D(weather, vec2(u*6.,h*.91) + time*.006).rgb - .5;
        float above = smoothstep(.02,.38,h);
        vec2 w = uv + above * vec2(.004,.012) * warp.rg;
        vec3 color = texture2D(sky, w).rgb;
        float sunset = pow(max(dot(d, sun),0.),11.);
        float shaft = texture2D(weather, vec2(u*26.-h*.23+time*.004, .7+h*.115)).r;
        float veil = texture2D(weather, vec2(3.*u + time*.006,h*.18)).g;
        float rain = (shaft*.48 + .73*veil) * (1.-smoothstep(.10,.42,h));
        color = mix(color, vec3(.16,.25,.30), .56*rain*(1.-sunset));
        color += vec3(.2,.1,.05)*rain*sunset;
        color += (.042*warp.b + .032*warp.g) * above;

        // Height-corrected ridgelines behind the playable field.
        if(h<.14) for(int i=0; i<3; i++) {
          float layer = float(i);
          float v = h + (cameraPosition.y-2.) / (840. - layer*174.);
          vec2 s = vec2(u*6.,layer*.37);
          float peak = texture2D(weather,s).r * .085 + texture2D(weather,s*3.).r*.027;
          peak += texture2D(weather,s*11.).b*.007 - layer*.026;
          vec3 ridge = mix(vec3(.15,.22,.26),vec3(1.,.58,.27),sunset*.75);
          color = mix(color, ridge*(1.-layer*.25), (1.-smoothstep(peak-.003,peak+.002,v))*.69);
        }
        float glow = max(0., d.y + .12) * (.45 + warp.b*.6);
        color = pow(max(color,vec3(.001)),vec3(1.12,1.1,1.04));
        color += vec3(.66,.81,1.) * glow * flash;
        color = mix(air(d),color,smoothstep(-cameraPosition.y/930.,.009,h));
        gl_FragColor = vec4(color,1.);
      }
    `,
  }));
  // Render last among opaque objects so covered sky pixels fail the depth test.
  sky.renderOrder = 10;
  sky.frustumCulled = false;
  return sky;
}

// Contact shading is painted once instead of rendering a huge shadow map on
// every frame. A leveled house still has a foundation and a blackened scar.
function impressions(plots, trees) {
  const canvas = document.createElement('canvas');
  const size = canvas.width = canvas.height = 1536;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0,0,size,size);
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 320, size / 320);
  for (const { x,z,w,d,yaw } of plots) {
    ctx.save();
    ctx.translate(x,z);
    ctx.rotate(-yaw);
    ctx.fillStyle = '#181818';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#000';
    ctx.shadowOffsetX = -5;
    ctx.shadowOffsetY = 9;
    ctx.fillRect(-w/2, -d/2, w, d);
    ctx.restore();
  }
  ctx.fillStyle = '#11111188';
  for (const { x,z,h } of trees) {
    ctx.beginPath();
    ctx.ellipse(x-h*.22,z+h*.45,h*.76,h*.26,-1.05,0,TAU);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  return texture;
}

function ground(uniforms, plots, trees) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1300, 1300), new THREE.ShaderMaterial({
    uniforms: { ...uniforms, shade: { value: impressions(plots, trees) } },
    vertexShader: /* glsl */ `
      varying vec3 p;
      void main() {
        p = (modelMatrix * vec4(position,1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      ${atmosphere}
      ${scarMap}
      uniform sampler2D shade;
      varying vec3 p;
      void main() {
        vec2 g = p.xz;
        vec2 ray = normalize(g-cameraPosition.xz);
        vec2 f = texture2D(weather,g*.025).rg;
        vec3 n = texture2D(weather,g*.23).rgb;
        float grain = texture2D(weather,g*1.53).b;
        float hill = texture2D(weather,g*.003).g;
        float strip = .5+.5*sin(g.x*9.+f.r*.4);
        vec3 field = mix(vec3(.13,.15,.12),vec3(.52,.365,.18),.2+.44*f.g+.46*n.b-.24*hill);
        field *= (.63 + .27*f.r + .14*strip + .38*grain);
        float shadows = texture2D(shade,g/320.+.5).r;
        float backlight = pow(max(0.,dot(ray, sun.xz)),8.);
        vec2 local = abs(g);
        vec2 grid = min(abs(local-49.), abs(local-104.));
        float main = abs(g.x - 2.6 * sin(g.y*.069+.3) + 2.);
        float intersect = min(grid.y,local.y);
        float road = min(min(main,grid.x),intersect);
        float rough = f.x + n.y*.5 + grain*.25;
        float edge = road + rough*.39 - .27;
        float paint = 1.-smoothstep(.048,.095,abs(road-.116));
        paint = max(paint*.82, 1.-smoothstep(.02,.06,abs(road-2.32)));
        paint *= smoothstep(2.6,3.,max(min(main,grid.x),intersect));
        vec3 asphalt = mix(vec3(.043,.062,.079),vec3(.25,.256,.25),.61*n.r+.42*grain);
        asphalt += vec3(.43,.33,.16)*paint*smoothstep(.58,1.16,rough);
        vec2 puddleUV = vec2(g.x*.12,g.y*.33);
        float wet = smoothstep(.49,.73, texture2D(weather,puddleUV).r + .1*grain);
        float specular = pow(max(0.,dot(ray,sun.xz)),35.);
        asphalt += wet*(vec3(.09,.12,.16) + vec3(.6,.352,.13)*specular);
        vec3 dirt = vec3(.32,.24,.17) * (.49 + n.b*.8 + grain*.46);
        vec3 land = mix(asphalt, dirt, smoothstep(2.46,2.69,edge));
        land = mix(land,field,smoothstep(2.84,3.48,edge));
        land *= (.51 + shadows*.49) * (1.13-hill*.35+flash*.79);
        land += vec3(.11,.054,.025)*backlight;
        // Broken seams of molten glass follow the storm long after it moves on.
        float track = scarAt(g);
        float charred = smoothstep(.08,.53,track + track*(rough-.86)*.72);
        vec3 glass = vec3(.043,.049,.081)*(.58 + n.r + .34*grain) + land*.12;
        float fault = abs(f.g-.49 + (n.b-.53)*.56 + .14*(grain-.5));
        float seam = exp(-fault*31.) * smoothstep(.46,.69,f.r+.19*n.g);
        float pulse = .76 + .24*sin(time*1.8+g.y*.31+g.x*.18);
        land = mix(land,glass + vec3(1.,.35,.054)*seam*pulse,charred);
        float scar = length(g-eye.xy);
        land *= .45+.55*smoothstep(0.,eye.z,scar);
        land += vec3(1.,.47,.15)*(ripple(g)+.58*exp(-scar*.33)*rough);
        gl_FragColor = vec4(haze(land, p), 1.);
      }
    `,
  }));
  mesh.rotation.x = -Math.PI/2;
  return mesh;
}

// Wind-blown ash in the foreground gives the title scene parallax and scale.
function embers(uniforms) {
  const rand = randomStream(980);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 780*3}, rand), 3));
  const mesh = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float time;
      varying float fade;
      void main() {
        float t = time * (.037+.064*position.z);
        vec2 p = fract(position.xy+vec2(t, t*.43)) * 2. - 1.;
        p.y += .093*sin(17.*t+position.x*121.);
        gl_Position = vec4(p,0.,1.);
        gl_PointSize = 2. + 12.*pow(position.z,6.);
        fade = max(0.,sin(position.y*384. + 24.*t)) * (1.-smoothstep(.03,1.,p.y));
      }
    `,
    fragmentShader: /* glsl */ `
      varying float fade;
      void main() {
        vec2 uv = gl_PointCoord-.5;
        float r = length(uv);
        float a = exp(-r*7.)+exp(-length(uv*vec2(3.,6.5))*4.);
        gl_FragColor = vec4(1.,.41,.083, a*fade);
      }
    `,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 12;
  return mesh;
}

export function addLandscape(scene, uniforms, plots, trees) {
  scene.add(firmament(uniforms), ground(uniforms, plots, trees), embers(uniforms));
}
