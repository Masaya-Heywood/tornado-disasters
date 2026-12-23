import{A as e,C as t,D as n,E as r,M as i,N as a,O as o,P as s,S as c,T as l,_ as u,a as d,b as f,c as p,d as m,f as h,g,h as _,i as v,j as y,k as b,l as x,m as S,n as C,o as w,p as T,r as E,s as D,t as ee,u as te,v as ne,w as re,x as ie,y as ae}from"./three-CtA2SAil.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var oe=new URL(`firmament-C20hxjmp.webp`,import.meta.url).href,se=new URL(`weather-CCXQpOac.png`,import.meta.url).href,ce=new URL(`trees-CUHJBgt4.webp`,import.meta.url).href,O=320,k=`
  uniform sampler2D scars;
  float scarAt(vec2 p) {
    return texture2D(scars,(p+.5)/${O}.+.5).r;
  }
`,le=class{constructor(){this.data=new Uint8Array(O*O),this.texture=new p(this.data,O,O,n),this.texture.minFilter=this.texture.magFilter=ne,this.reset()}reset(){this.data.fill(0),this.texture.needsUpdate=!0}trail(e){this.stamp(e.x,e.z,7+e.power*.064,184)}stamp(e,t,n,r){let i=Math.round(e+O/2),a=Math.round(t+O/2),o=Math.ceil(n),s=!1;for(let e=Math.max(1,a-o);e<=Math.min(318,a+o);e++)for(let t=Math.max(1,i-o);t<=Math.min(318,i+o);t++){let o=((t-i)**2+(e-a)**2)/(n*n),c=Math.round(r*(1-o)),l=e*O+t;c>this.data[l]&&(this.data[l]=c,s=!0)}s&&(this.texture.needsUpdate=!0)}},A=e=>2.6*Math.sin(e*.069+.3)-2;function ue(e,t){let n=Math.abs(e),r=Math.abs(t);return Math.min(Math.abs(e-A(t)),r,Math.abs(n-49),Math.abs(n-104),Math.abs(r-49),Math.abs(r-104))}function j(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function de(){let e=[],t=j(1307);function n(n,r,i,a=0){let[o,s,c]={barn:[9,12,4.2],silo:[4,4,10],tower:[6,6,12],chapel:[7,12,4.6],house:[7+t()*2,5+t()*2,t()<.37?5.8:3.2],farmhouse:[9.5,6,6]}[n];e.push({id:e.length,type:n,x:r,z:i,yaw:a,w:o,d:s,h:c})}n(`farmhouse`,-17,39,.36),n(`barn`,16,39,-.41),n(`silo`,25,36),n(`house`,-19,11),n(`house`,20,11,Math.PI),n(`barn`,-12,-16,.1),n(`silo`,-20,-19),n(`house`,14,-13,-.3),n(`tower`,-36,-18),n(`chapel`,31,-31),n(`farmhouse`,-12,-39),n(`house`,10,-36);for(let e of[-1,1]){for(let t of[-116,-92,-60,64,119])n(`barn`,e*25,t,t>0?Math.PI:0),n(`silo`,e*33,t),n(`house`,e*(t===64?40:12),t);for(let r of[-123,-88,-72,-32,-16,14,32,76,88,119]){let i=-e*Math.PI/2;n(`house`,e*(59+t()*5),r,i),n(`house`,e*(89+t()*3),r,i+Math.PI),t()<.61&&n(`house`,e*118,r,i)}n(`tower`,e*116,56),n(`barn`,e*120,-56,Math.PI/2),n(`chapel`,e*77,36,-.14)}return e}var M=Math.PI*2,{clamp:N,damp:P,lerp:F,smoothstep:I}=ie;async function et(){let e=new i,[t,n,r]=await Promise.all([oe,se,ce].map(t=>e.loadAsync(t)));return t.wrapS=n.wrapS=n.wrapT=o,{sky:{value:t},trees:{value:r},weather:{value:n},time:{value:0},flash:{value:0},eye:{value:new a},wave:{value:new a(0,0,-1)}}}var L=`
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
`;function tt(e,t=!1){return new y({uniforms:e,vertexColors:!0,side:2,defines:t?{ROADSIDE:1}:{},vertexShader:`
      ${t?k:``}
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
    `,fragmentShader:`
      ${L}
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
    `})}var R=class{constructor(){this.vertices=[],this.colors=[]}tri(e,t,n,r){this.vertices.push(...e,...t,...n);let i=typeof r==`number`?[(r>>16)/255,(r>>8&255)/255,(r&255)/255]:r;this.colors.push(...i,...i,...i)}quad(e,t,n,r,i){this.tri(e,t,n,i),this.tri(e,n,r,i)}box(e,t,n,r,i,o,s,c=0,l=0,u=0){let d=new te(u,l,c,`YXZ`),f=[];for(let s=0;s<8;s++){let p=new a(s&1?r/2:-r/2,s&2?i/2:-i/2,s&4?o/2:-o/2);(c||l||u)&&p.applyEuler(d),f.push([p.x+e,p.y+t,p.z+n])}for(let[e,t,n,r]of[[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]])this.quad(f[e],f[t],f[n],f[r],s)}beam(e,t,n,r,i=n,o=5){let s=new a().fromArray(t).sub(new a().fromArray(e)).normalize(),c=new a(0,1,0);Math.abs(s.y)>.98&&c.set(1,0,0),c.cross(s).normalize();let l=new a().crossVectors(s,c),u,d;for(let a=0;a<=o;a++){let s=M*a/o,f=c.clone().multiplyScalar(Math.cos(s)).addScaledVector(l,Math.sin(s)).toArray(),p=e.map((e,t)=>e+f[t]*n),m=t.map((e,t)=>e+f[t]*i);a>0&&this.quad(u,p,m,d,r),u=p,d=m}}mesh(e){let t=new v;return t.setAttribute(`position`,new m(this.vertices,3)),t.setAttribute(`color`,new m(this.colors,3)),t.computeVertexNormals(),new c(t,e)}},nt=class{constructor(){this.view=new re(51,1,.22,1200),this.focus=new a,this.reset()}reset(){this.focus.set(0,0,0),this.pitch=.49,this.distance=55,this.yaw=this.shake=0}kick(e){this.shake=Math.min(.69,this.shake+e)}update(e,t,n,r,i){let a=this.view,o=innerWidth/innerHeight,s=o<=1,c=r;this.yaw=P(this.yaw,t.yaw,12,e),this.pitch=P(this.pitch,t.pitch,12,e);let l=Math.hypot(n.vx,n.vz);this.distance=P(this.distance,t.distance+l*.17,6,e);let u=this.focus;u.x=P(u.x,n.x,6,e),u.z=P(u.z,n.z,6,e);let d=this.distance*(s?1.32:1),f=I(d,55,115),p=this.pitch+(s?.12:0),m=Math.cos(p)*d,h=Math.max(12.8,d*Math.sin(p));a.position.set((u.x+Math.sin(this.yaw)*m)*c,F(2.8,h,c),F(96,u.z+Math.cos(this.yaw)*m,c)),!i&&this.shake>0&&(a.position.x+=(Math.random()-.5)*this.shake,a.position.y+=(Math.random()-.5)*this.shake),this.shake=Math.max(0,this.shake-e*1.85);let g=Math.atan2(h,m)-(s?.18:.235)-f*.095;a.rotation.set(-g*c,this.yaw*c,0,`YXZ`),a.fov=F(s?71:51,s?70:58+l*.09,c);let _=s?.5:.5+N(.32/o,.17,.212),v=s?.54:.674;a.setViewOffset(innerWidth,innerHeight,(.5-_)*innerWidth*(1-c),(.5-v)*innerHeight*(1-c),innerWidth,innerHeight)}},rt=class{constructor(t,n){this.renderer=t,this.target=new s(1,1,{minFilter:ae,generateMipmaps:!0}),this.screen=new e,this.lens=new d;let r=new y({depthTest:!1,depthWrite:!1,uniforms:{source:{value:this.target.texture},time:n.time},vertexShader:`
        varying vec2 st;
        void main(){
          st=uv;
          gl_Position=vec4(position.xy,0.,1.);
        }
      `,fragmentShader:`
        varying vec2 st;
        uniform float time;
        uniform sampler2D source;
        float hash(vec2 p) {
          vec3 v=fract(vec3(p.xyx)*.1031);
          v+=dot(v,v.yzx+33.33);
          return fract((v.x+v.y)*v.z);
        }
        void main(){
          vec3 rgb=texture2D(source,st).rgb;
          vec3 near=textureLod(source,st,2.35).rgb;
          vec3 far=textureLod(source,st,5.3).rgb;
          vec2 edge=st-.5;
          float r=dot(edge,edge);
          rgb+=max(near-.32,0.)*.34+max(far-.26,0.)*.41;
          rgb=mix(rgb,near,.06+r*.22);
          // Retain the amber edge light against blue-black shadows.
          rgb=clamp(rgb*1.13-.035,0.,1.);
          rgb=mix(rgb,rgb*rgb*(3.-2.*rgb),.23);
          rgb+=vec3(.008,.017,.026)*(1.-rgb.r);
          rgb*=1.-.91*r*r-.58*r;
          rgb+=(hash(gl_FragCoord.xy+mod(time,3.))-.5)*.028;
          gl_FragColor=vec4(rgb,1.);
        }
      `});this.screen.add(new c(new l(2,2),r))}resize(e,t,n){this.enabled=n!==`low`;let r=n===`high`?4:0;this.target.samples!==r&&(this.target.dispose(),this.target.samples=r),this.target.setSize(this.enabled?e:1,this.enabled?t:1)}render(e,t){this.enabled&&this.renderer.setRenderTarget(this.target),this.renderer.render(e,t),this.enabled&&(this.renderer.setRenderTarget(null),this.renderer.render(this.screen,this.lens))}};function it(e,t){let n=document.createElement(`canvas`),r=n.width=n.height=1536,i=n.getContext(`2d`);i.fillStyle=`white`,i.fillRect(0,0,r,r),i.translate(r/2,r/2),i.scale(r/320,r/320);for(let{x:t,z:n,w:r,d:a,yaw:o}of e)i.save(),i.translate(t,n),i.rotate(-o),i.fillStyle=`#181818`,i.shadowBlur=8,i.shadowColor=`#000`,i.shadowOffsetX=-5,i.shadowOffsetY=9,i.fillRect(-r/2,-a/2,r,a),i.restore();i.fillStyle=`#11111188`;for(let{x:e,z:n,h:r}of t)i.beginPath(),i.ellipse(e-r*.22,n+r*.45,r*.76,r*.26,-1.05,0,M),i.fill();let a=new w(n);return a.flipY=!1,a}function at(e){let t=j(980),n=new v;n.setAttribute(`position`,new m(Array.from({length:2340},t),3));let i=new r(n,new y({uniforms:e,transparent:!0,depthWrite:!1,blending:2,vertexShader:`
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
    `,fragmentShader:`
      varying float fade;
      void main() {
        vec2 uv = gl_PointCoord-.5;
        float r = length(uv);
        float a = exp(-r*7.)+exp(-length(uv*vec2(3.,6.5))*4.);
        gl_FragColor = vec4(1.,.41,.083, a*fade);
      }
    `}));return i.frustumCulled=!1,i.renderOrder=12,i}function ot(e,t,n,r){e.add(function(e){let t=new c(new C,new y({uniforms:e,side:1,depthWrite:!1,vertexShader:`
      varying vec3 direction;
      void main() {
        direction = position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position = clip.xyww;
      }
    `,fragmentShader:`
      ${L}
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
    `}));return t.renderOrder=10,t.frustumCulled=!1,t}(t),function(e,t,n){let r=new c(new l(1300,1300),new y({uniforms:{...e,shade:{value:it(t,n)}},vertexShader:`
      varying vec3 p;
      void main() {
        p = (modelMatrix * vec4(position,1.)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
      }
    `,fragmentShader:`
      ${L}
      ${k}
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
    `}));return r.rotation.x=-Math.PI/2,r}(t,n,r),at(t))}function st(e){let t=j(831),n=[];for(let r=0;r<1920;r++){let r=(t()-.5)*460,i=(t()-.5)*460;if(i>-20&&i<110&&r>-(96-i)*.53&&r<(96-i)*.48||Math.abs(i-96)<5&&Math.abs(r)<9||ue(r,i)<5||e.some(e=>(r-e.x)**2+(i-e.z)**2<72))continue;let a=Math.max(Math.abs(r),Math.abs(i))>134;!a&&t()<.74||n.push({x:r,z:i,h:a?6+t()*15:4+t()*8})}for(let[e,t,r]of[[-29,42,12],[-25,39,8],[-11,78,8],[18,65,11],[11,80,9],[15,69,7],[29,33,10],[-25,31,7]])n.push({x:e,z:t,h:r});return n}function ct(e,t){let n=j(280),r=new v,i=[],a=[],o=[],s=[];for(let{x:t,z:r,h:c}of e){let e=n()<.68,l=n()*M;for(let n of[l,l+Math.PI/2]){let l=(e?.53:.37)*c,u=Math.cos(n)*l,d=Math.sin(n)*l,f=i.length/3;i.push(t-u,0,r-d,t+u,0,r+d,t+u,c,r+d,t-u,c,r-d),s.push(t,r,t,r,t,r,t,r);let p=e?0:.5;a.push(p,0,p+.5,0,p+.5,1,p,1),o.push(f,f+1,f+2,f+2,f+3,f)}}return r.setAttribute(`position`,new m(i,3)),r.setAttribute(`root`,new m(s,2)),r.setAttribute(`uv`,new m(a,2)),r.setIndex(o),new c(r,new y({uniforms:t,side:2,vertexShader:`
      ${k}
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
    `,fragmentShader:`
      ${L}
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
    `}))}function lt(e){let t=j(418),n=[],r=[];function i(e,t,i,a,o,s,c){n.push(e-a,t,i,e+s,t+o,i+.06,e+a,t,i+.014),r.push(c*.29,c,c*.29)}for(let e=0;e<69e3;e++){let n=e<33500,r=n?38+t()*57:t()*320-160,a=n?A(r)+(t()-.5)*(6+(96-r)*1.54):(t()-.5)*320,o=ue(a,r);if(o<2.9)continue;let s=Math.sin(a*2+Math.sin(r*.33)),c=(.3+.57*t()+.18*s)*Math.min(1,(o-2.9)*1.15),l=t()*.52-.36,u=(.54+t()*.55)*(.95+s*.12);i(a,0,r,n?.016+t()*.04:.09,c,l,u),n&&t()>.44&&i(a+l*.78,c*.78,r+.04,.02,c*.31,l*.27,u*1.56)}let a=new v;return a.setAttribute(`position`,new m(n,3)),a.setAttribute(`shade`,new m(r,1)),new c(a,new y({uniforms:e,side:2,vertexShader:`
      ${L}
      ${k}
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
    `,fragmentShader:`
      varying vec3 tint;
      void main(){ gl_FragColor=vec4(tint,1.); }
    `}))}function ut(e,t,n){let r=st(n);return e.add(ct(r,t),lt(t)),r}var z=0xe2d4b6,B=4604746,V=8475449,H=2438471,U=[1.28,.68,.24],dt=[0xcbc1ad,0x9bafab,0xd2c597,0xa69179,0xb5bfc0,9918282];function en(e,t,n,r,i,a){let o=t/2*Math.tan(r);for(let s of[-1,1]){let c=n/2*s;e.tri([-t/2,0,c],[t/2,0,c],[0,o,c],a),e.box(t/4*s,o/2,0,t/2/Math.cos(r)+.8,.22,n+.75,i,-s*r);for(let i of[-1,1])e.box(t/4*s,o/2-.12,i*(n/2+.34),t/2/Math.cos(r)+.84,.23,.13,z,-s*r);e.box(0,o*.38,c,1,.58,.08,B)}e.box(0,o+.08,0,.32,.18,n+.8,B)}function tn(e,t,n,r){let{w:i,h:a,d:o,type:s}=n,c=s===`barn`,l=s===`chapel`,u=c?0xab3930:l||s===`farmhouse`?z:dt[n.id%dt.length];for(let t of[-1,1])e.box(t*(i/2-.12),a/2,0,.24,a,o,u),e.box(0,a/2,t*(o/2-.12),i-.48,a,.24,u);e.box(0,a*.57,0,i-.42,.16,o-.42,2629927);for(let t=1;t<6;t++){let n=t===3?.4:1;e.box((1-n)*i*.5,a-.19,o*(t/6-.5),i*n-.18,.28,.17,V)}e.box(0,.18,0,i+.18,.36,o+.18,7300704);let d=o/2;for(let t of[-1,1])for(let n of[-1,1])if(e.box(i/2*t,a/2,n*d,.18,a,.18,z),!c)for(let s=0;s<(a>5?2:1);s++){let a=s*2.8+1.62,c=r()>.45?U:H;e.box(t*i*.3,a,n*d,1.41,1.7,.17,z),e.box(t*i*.3,a,n*(d+.09),1.12,1.39,.06,c),e.box(t*i*.3,a,n*(d+.14),1.14,.083,.07,V),e.box(t*i*.3,a,n*(d+.14),.064,1.42,.07,B),e.box(t*i*.3,a-.82,n*(d+.12),1.6,.1,.2,z),e.box(t*i/2,a,n*o*.24,.11,1.42,1.08,r()>.6?U:H),e.box(t*(i/2+.07),a,n*o*.24,.075,1.56,.07,B)}if(c)for(let t of[-1,1]){for(let n=-6;n<=6;n++)e.box(t*i/2,a/2,n*.93,.13,a,.055,V);e.box(0,1.92,t*d,5,3.84,.17,z),e.box(0,1.83,t*(d+.09),4.6,3.63,.15,7874850);for(let n of[-1,1])e.box(0,1.83,t*(d+.18),5.7,.19,.08,z,.64*n),e.box(t*i/2,a*.88,n*2.8,.12,.65,1.45,H)}else{e.box(0,1.34,d,1.64,2.66,.28,z),e.box(0,1.33,d+.15,1.34,2.45,.11,V),e.box(0,1.85,d+.215,.74,.72,.06,U),e.box(0,.21,d+.72,i*.88,.42,1.58,7954518),e.box(0,.1,d+1.74,2,.19,.61,B),e.box(0,2.86,d+.78,i*.94,.24,2.05,B,0,0,.09);for(let t of[-.416,-.16,.16,.416])e.box(i*t,1.5,d+1.33,.17,2.62,.16,z);l||t.box(i*.28,1.36,-o*.26,.9,3,.87,8409414)}en(t,i,o,c||l?.68:.48,n.id%4?4799804:4277329,u),l&&(t.box(0,2.25,d-.8,2,4.5,2,z),t.box(0,3.49,d+.2,1.14,1.46,.14,H),t.beam([0,4.5,d-.8],[0,10,d-.8],1.6,B,0,8),t.box(0,10,d-.8,.15,1.5,.15,B),t.box(0,10.2,d-.8,.94,.15,.15,B))}function nn(e,t,{w:n,h:r,type:i}){let a=n/2,o=i===`tower`,s=o?r-4:.07;if(o){for(let t of[-1,1])for(let n of[-1,1])e.beam([t*2.5,0,n*2.5],[t*1.8,s,n*1.8],.14,B),e.beam([t*2.5,0,n*2.5],[-t*1.8,s,n*1.8],.062,B),e.beam([t*2.5,0,n*2.5],[t*1.8,s,-n*1.8],.062,B);e.beam([0,s-1.2,0],[0,s,0],.72,B,a,18)}e.beam([0,s,0],[0,r,0],a,0xaaa698,a,18);for(let t=s;t<r;t+=1.02)e.beam([0,t,0],[0,t+.076,0],a+.07,B,a+.07,18);e.beam([0,r-2.3,0],[0,r-1.4,0],a+.04,9516324,a+.04,18),t.beam([0,0,0],[0,1.34,0],a+.29,B,.08,18),t.box(0,1.34,0,.67,.57,.67,B),t.box(0,1.76,0,.17,.26,.17,[1.4,.25,.08])}function rn({w:e,d:t},n){let r=new R;r.box(0,.07,0,e,.18,t,B);for(let i=0;i<28;i++){let i=(n()-.5)*e,a=(n()-.5)*t;r.box(i,.24,a,.32+n()*1.52,.2+n()*.46,.16+n(),n()>.5?V:B,n()-.5,n()*M)}for(let e=0;e<7;e++){let t=M*e/7,i=Math.cos(t),a=Math.sin(t),o=[i*2.4,1.4+n()*2.5,a*2.4];r.beam([i,0,a],o,.62,2368309,.018,4),r.beam([i*1.61,.1,a*1.61],o,.081,U,0,3)}return r}function an(e,t,n){let r=new R,i=new R,a=j(n.id*749+9);n.type===`silo`||n.type===`tower`?nn(r,i,n):tn(r,i,n,a),n.body=r.mesh(t),n.roof=i.mesh(t),n.ruins=rn(n,a).mesh(t),e.add(n.body,n.roof,n.ruins),on(n)}function on(e){for(let t of[e.body,e.roof,e.ruins])t.position.set(e.x,t===e.roof?e.h:0,e.z),t.rotation.set(0,e.yaw,0),t.scale.setScalar(1),t.visible=t!==e.ruins}function sn(e){let t=new R,n=[1.04,.61,.18];function r(e,n){let r;for(let[i,a,o,s]of e){let e=[];for(let c=0;c<=56;c++){let l=M*c/56,u=1+(.033*Math.sin(15*l+.88*i)+.064*Math.cos(9*l+i))*Math.min(1.7,2.2-i);e.push([a*Math.cos(l)*u,i-.027*Math.cos(3*l),o*Math.sin(l)*u+s]),r&&c&&t.quad(r[c-1],r[c],e[c],e[c-1],n)}r=e}}r([[-.04,.59,.52,.23],[.45,.49,.41,.15],[.96,.397,.32,.052],[1.49,.34,.24,.015],[1.62,.17,.17,0]],4731715),r([[1.23,.403,.333,.033],[1.46,.378,.28,.05],[1.57,.32,.23,0],[1.68,.15,.171,0]],7682608),r([[1.228,.405,.337,.034],[1.25,.409,.34,.034]],0xaf7644),r([[1.49,.316,.27,.014],[1.55,.25,.25,.016],[1.59,.233,.237,.03],[1.78,.212,.237,.012],[1.91,.151,.176,.015],[1.985,.071,.093,.031],[2.03,0,0,.064]],5321541);for(let e of[-1,1])t.beam([0,1.52,.394],[e*.105,1.37,.395],.008,n),t.beam([0,1.164,.4],[e*.105,1.37,.395],.008,n),t.beam([e*.11,1.437,.397],[0,1.317,.397],.006,n);return t.box(0,1.37,.397,.017,.115,.012,n),t.box(0,1.12,.401,.023,.023,.014,n,Math.PI/4),t.mesh(e)}function cn(){let e=document.createElement(`canvas`);e.width=e.height=1024;let t=e.getContext(`2d`);t.translate(512,512),t.strokeStyle=`#fff`,t.shadowColor=`#fff`,t.shadowBlur=8;let n=j(741);function r(e,n,r=0,i=M){t.beginPath(),t.arc(0,0,e,r,r+i),t.lineWidth=n,t.stroke()}r(392,3),r(411,1.4),r(343,1),r(315,3);for(let e=0;e<12;e++){t.rotate(M/12),t.beginPath(),t.moveTo(-29,392),t.lineTo(0,460),t.lineTo(29,392),t.lineTo(0,354),t.closePath(),t.moveTo(0,361),t.lineTo(0,480),t.lineWidth=2,t.stroke(),r(366,5,.115,.27);for(let e=0;e<16;e++)r(329+n()*15,1+n()*3,e*.032,n()*.049),r(426,1+n()*2,e*.032,.008)}function i(e,n){if(n)for(let r=0;r<3;r++)t.save(),t.rotate(M*r/3),t.translate(0,-e/2),i(e/2,n-1),t.restore();else t.beginPath(),t.moveTo(-e*.866,e/2),t.lineTo(e*.866,e/2),t.lineTo(0,-e),t.closePath(),t.stroke()}i(314,0),t.rotate(.19),i(314,0),t.rotate(.19),t.lineWidth=1.45,t.shadowBlur=3,i(314,3);let a=new w(e);return a.anisotropy=4,a}function ln(e,t,n){let r=new c(new l(t,t),new y({uniforms:{...e,celestial:{value:n}},transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,blending:2,vertexShader:`
      varying vec2 vUv;
      varying vec3 pos;
      void main(){
        pos = (modelMatrix*vec4(position,1.)).xyz;
        vUv=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }
    `,fragmentShader:`
      uniform sampler2D sigil,weather;
      uniform float time,flash;
      uniform bool celestial;
      varying vec2 vUv;
      varying vec3 pos;
      void main(){
        float d = length(vUv-.5);
        float wisps=texture2D(weather,pos.xz*.03+time*.015).r;
        float mark=texture2D(sigil,vUv).a;
        float halo=exp(-abs(d-.383)*79.)*.42 + exp(-abs(d-.383)*28.)*.21;
        float blink=.9+.18*sin(time*1.4)+flash;
        float a = (mark*1.35 + halo)*blink;
        a *= celestial ? .24 + .83*smoothstep(.12,.74,wisps) : .84;
        gl_FragColor=vec4(1.,.53,.15,a);
      }
    `}));return r.rotation.order=`YXZ`,r.rotation.x=-Math.PI/2,r}function un(e){let t=new c(new b(.1,64,112,36),new y({uniforms:e,transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,vertexShader:`
      uniform sampler2D weather;
      uniform float time;
      varying vec2 plane;
      void main(){
        plane=position.xy;
        float r=length(plane);
        float fold=texture2D(weather,plane*.009+time*.007).g;
        float lip=46.+(fold-.5)*5.+.9*cos(.86*r+fold*5.);
        float h=lip+13.*smoothstep(26.,64.,r)+9.*(1.-smoothstep(0.,22.,r));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(plane.x,h,plane.y,1.);
      }
    `,fragmentShader:`
      uniform sampler2D weather;
      uniform float time, flash;
      varying vec2 plane;
      void main(){
        float r=length(plane);
        float turn=.05*r-.076*time;
        vec2 flow=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*plane*.009;
        vec3 billow=texture2D(weather,flow).rgb-.5;
        vec2 q=flow*2.32+.065*billow.rg;
        vec3 scud=texture2D(weather,q+vec2(0.,.016)*time).rgb-.5;
        float grit=texture2D(weather,q*3.7-.042*time).b-.5;
        float roll=sin(r*.84+billow.g*4.6+scud.b*1.6-time*.45);
        float vapor=.54*billow.r+.38*scud.g+.16*grit+.09*roll;
        float edge=smoothstep(29.,62.,r-13.*vapor);
        float rim=smoothstep(.19,.86,.46-vapor)*(.29+.71*edge);
        vec3 sun=mix(vec3(.29,.53,.67),vec3(1.,.53,.22),smoothstep(-9.,37.,plane.x));
        vec3 c=vec3(.037,.058,.089)+sun*rim+flash*.54;
        c+=vec3(.86,.36,.1)*exp(-abs(r-23.+5.*vapor)*.28)*(.29+.15*roll);
        float density=clamp(.85+.55*vapor-edge,0.,1.);
        // Preserve the view of the terrain when the camera looks down through the eye.
        density*=1.-smoothstep(32.,61.,cameraPosition.y);
        gl_FragColor=vec4(c,density);
      }
    `}));return t.frustumCulled=!1,t.renderOrder=1,t}var dn=class{constructor(e,t,n){this.procession=new h;let r=sn(n),i=new c(new l(1.8,6),new y({transparent:!0,depthWrite:!1,vertexShader:`varying vec2 st; void main(){st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 st; void main(){gl_FragColor=vec4(.016,.02,.03,.86*(1.-smoothstep(.2,.5,length(st-.5))));}`}));i.rotation.order=`YXZ`,i.rotation.set(-Math.PI/2,-.26,0);for(let[e,t,n]of[[-.31,88.2,-.07],[-3.97,83.6,-.18],[.09,82.7,.13],[-3.95,77.5,-.12],[-1.28,76.9,0],[-2.86,71,.13]]){let a=r.clone();a.position.set(e,0,t),a.rotation.y=n;let o=i.clone();o.position.set(e-.51,.027,t+1.92),this.procession.add(a,o)}t.sigil={value:cn()},this.circle=ln(t,28,!1),this.circle.position.y=.055,this.crown=ln(t,63,!0),this.crown.position.y=44,this.crown.renderOrder=3,this.cloud=un(t),e.add(this.procession,this.circle,this.crown,this.cloud)}update(e,t,n,r){this.procession.visible=r,this.cloud.position.set(t,0,n),this.crown.position.set(t,44,n),this.crown.rotation.y=e*.046,this.circle.rotation.y=-e*.092}};function er(e){let t=7426362,n=2104350,r=j(111),i;for(let n of[-1,1])for(let i=-144;i<143;i+=3){if(Math.abs(i%52)<5||Math.abs(i%52)>46)continue;let a=A(i)+n*4.23,o=A(i+3)+n*4.23;e.box(a,.65,i,.145,1.32,.155,t,r()*.11-.06);for(let n of[.47,1.08])e.box((a+o)/2,n,i+1.5,.075,.159,3.11,t,0,Math.atan((o-a)/3))}for(let r=-138;r<140;r+=24){let a=6.15;e.beam([a,0,r],[a,8.36,r],.155,t,.095,8),e.box(a,7.58,r,2.46,.14,.16,t),e.box(a,6.8,r,1.86,.13,.14,t);for(let t of[-1,1])e.box(a+t*.47,7.2,r,.052,1.13,.072,n,t*-.94);for(let t of[-1.04,0,1.04]){let o=t?7.77:8.42;if(e.box(a+t,o,r,.14,.28,.14,n),!i)continue;let s=[a+t,o,i];for(let c=1;c<=12;c++){let l=[a+t,o-.99*Math.sin(Math.PI*c/12),F(i,r,c/12)];e.beam(s,l,.024,n,.024,3),s=l}}i=r}}function tr(e,t,n,r,i){let a=6446677;for(let e of[-1,1])for(let t of[-1,1]){n.beam([r+e*1.16,0,i+t*1.16],[r+e*.18,10.4,i+t*.18],.073,a);for(let o=0;o<3;o++){let s=1.16-o*.31;n.beam([r+e*s,o*3.3,i+t*s],[r-e*(s-.31),(o+1)*3.3,i+t*(s-.31)],.033,a)}}let o=new R;for(let e=0;e<16;e++){let t=M*e/16;o.box(.93*Math.cos(t),.93*Math.sin(t),0,1.85,.047,.054,a,t),o.box(1.62*Math.cos(t),1.62*Math.sin(t),0,.93,.32,.035,0xb0ada0,t,0,.18)}let s=o.mesh(t);return s.position.set(r,10.4,i+.46),s.rotation.y=.48,e.add(s),s}var nr=class{constructor(e,t,n){this.plots=de(),this.scars=new le,t.scars={value:this.scars.texture};let r=ut(e,t,this.plots);ot(e,t,this.plots,r);for(let t of this.plots)an(e,n,t);this.rite=new dn(e,t,n);let i=new R;er(i),e.add(i.mesh(tt(t,!0)));let a=new R;this.pumps=[[-10.7,54],[35,-17],[-119,-45],[18,-83]].map(([t,r])=>tr(e,n,a,t,r)),e.add(a.mesh(n))}update(e){for(let t of this.pumps)t.rotation.z-=e*1.75}},rr=new Set([`KeyW`,`KeyA`,`KeyS`,`KeyD`,`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`ShiftLeft`,`ShiftRight`,`Space`,`KeyC`,`KeyH`]),ir=class{constructor(e,t){this.keys=new Set,this.pointers=new Map,this.knob=document.getElementById(`knob`),this.enabled=!1,this.release(),this.center(),window.addEventListener(`keydown`,e=>{e.ctrlKey||e.altKey||e.metaKey||(e.code===`Escape`?(e.preventDefault(),e.repeat||t.back()):this.enabled&&rr.has(e.code)&&(e.preventDefault(),e.repeat||(this.keys.add(e.code),e.code===`Space`&&t.burst(),e.code===`KeyC`&&this.center(),e.code===`KeyH`&&t.toggleHUD())))}),window.addEventListener(`keyup`,e=>this.keys.delete(e.code)),window.addEventListener(`blur`,()=>this.release()),e.addEventListener(`pointerdown`,t=>{this.enabled&&(e.setPointerCapture(t.pointerId),this.pointers.set(t.pointerId,t))}),e.addEventListener(`pointermove`,e=>{let t=this.pointers.get(e.pointerId);if(t){if(this.pointers.set(e.pointerId,e),this.pointers.size===2){let n=[...this.pointers.values()].find(t=>t!==e),r=e=>Math.hypot(e.clientX-n.clientX,e.clientY-n.clientY);this.zoom(r(t)-r(e))}else this.yaw-=(e.clientX-t.clientX)*.006,this.pitch=N(this.pitch+(e.clientY-t.clientY)*.004,.14,1.08)}}),e.addEventListener(`lostpointercapture`,e=>this.pointers.delete(e.pointerId)),e.addEventListener(`wheel`,e=>{this.enabled&&(this.zoom(e.deltaY*.27),e.preventDefault())},{passive:!1});let n=document.getElementById(`stick`),r=e=>{if(this.stickId!==e.pointerId)return;let t=n.getBoundingClientRect(),r=t.width/2,i=e.clientX-t.left-r,a=e.clientY-t.top-r,o=Math.max(r*.72,Math.hypot(i,a));this.stickX=i/o,this.stickY=a/o,this.knob.style.transform=`translate(${this.stickX*r*.68}px,${this.stickY*r*.68}px)`};n.addEventListener(`pointerdown`,e=>{this.enabled&&this.stickId===null&&(this.stickId=e.pointerId,n.setPointerCapture(e.pointerId),r(e))}),n.addEventListener(`pointermove`,r),n.addEventListener(`lostpointercapture`,e=>{this.stickId===e.pointerId&&this.resetStick()});let i=document.getElementById(`surge`);i.addEventListener(`pointerdown`,e=>{i.setPointerCapture(e.pointerId),this.surge=!0}),i.addEventListener(`lostpointercapture`,()=>this.surge=!1);let a=document.getElementById(`burst`);a.addEventListener(`pointerdown`,e=>{e.button===0&&!a.disabled&&t.burst()}),a.addEventListener(`click`,e=>{e.detail||t.burst()})}center(){this.pitch=.49,this.yaw=0,this.distance=55}zoom(e){this.distance=N(this.distance+e*.25,31,111)}resetStick(){this.stickId=null,this.stickX=this.stickY=0,this.knob.style.transform=``}release(){this.pointers.clear(),this.keys.clear(),this.surge=!1,this.resetStick()}read(e){let t=(e,t)=>Number(this.keys.has(e)||this.keys.has(t)),n=this.stickX+t(`KeyD`,`ArrowRight`)-t(`KeyA`,`ArrowLeft`),r=this.stickY+t(`KeyS`,`ArrowDown`)-t(`KeyW`,`ArrowUp`),i=Math.max(1,Math.hypot(n,r));return{x:(n*Math.cos(e)+r*Math.sin(e))/i,z:(r*Math.cos(e)-n*Math.sin(e))/i,boost:!!(this.surge||t(`ShiftLeft`,`ShiftRight`))}}},W=.32,ar=e=>Math.max(-138,Math.min(138,e)),or=class{constructor(e,t){this.plots=e,this.onDamage=t,this.reset()}spawn(e){this.player={x:[0,-24,24,0][e],z:[0,0,0,-26][e],vx:0,vz:0,burst:0,power:42}}reset(e=0){this.spawn(e),this.destroyed=0,this.wait=0,this.wave=null,this.suppressed=0;for(let e of this.plots)e.stage=0,e.strain=0}get radius(){return 9+this.player.power*.088}get atEdge(){return Math.max(Math.abs(this.player.x),Math.abs(this.player.z))>=137}damage(e,t,n=null,r=!1){let i=this.plots[e];!i||t<=i.stage||(i.stage=t,i.strain=t===1?Math.max(i.strain,W):1,t===2&&(this.destroyed++,n===null&&(this.player.power=Math.min(100,this.player.power+2.6))),this.onDamage(i,t,n,r))}rupture(){return this.wait>0||this.suppressed>0?!1:(this.wait=6,this.player.burst++,this.wave={x:this.player.x,z:this.player.z,r:0},!0)}suppress(){this.suppressed=3.5,this.player.power=Math.max(12,this.player.power-15)}update(e,t){let n=this.player;this.wait=Math.max(0,this.wait-e),this.suppressed=Math.max(0,this.suppressed-e),!this.suppressed&&n.power<42&&(n.power=Math.min(42,n.power+e*2));let r=(t.boost?26:14)*(this.suppressed?.64:1),i=1-Math.exp(-7*e);n.vx+=(t.x*r-n.vx)*i,n.vz+=(t.z*r-n.vz)*i,n.x=ar(n.x+n.vx*e),n.z=ar(n.z+n.vz*e);let a=this.wave,o=a?Math.min(29,a.r+e*38):0;for(let t of this.plots){if(t.stage===2)continue;let r=this.radius+t.w*.4,i=1-((n.x-t.x)**2+(n.z-t.z)**2)/(r*r);if(i>0){let n=this.suppressed?.68:2.45;t.strain+=i*e*n}else t.strain=Math.max(t.stage?W:0,t.strain-e*.18);if(a){let e=Math.hypot(a.x-t.x,a.z-t.z);(a.r===0||e>a.r)&&e<=o&&(t.strain+=e<22?1:.68)}t.strain>=W&&!t.stage&&this.damage(t.id,1),t.strain>=1&&this.damage(t.id,2)}a&&(a.r=o,o===29&&(this.wave=null))}},sr=`uniform sampler2D weather;
uniform float time, flash, rise;
uniform vec3 ember;
varying vec2 vUv, detail;
varying float depth;

// Three counter-advecting layers in cylindrical coordinates. The outer wisps
// overrun the dense core, so the silhouette isn't the edge of a mesh.
void main() {
  float h = vUv.y;
  float level = detail.x;
  float seed = detail.y;
  float core = 1. - step(.5, level);
  float turn = time * (.72 + .17 * level) + seed;
  float x = vUv.x;
  float a = asin(clamp(x,-.99,.99));
  float y = (h - .38*h*h) * (1. + .22*level);
  vec2 q = vec2(a*.22 - y*.59, y*2.6 + a*.145);
  vec2 flow = vec2(-.117,-.076) * turn;
  vec3 curl = texture2D(weather, q*.65 + flow*.43).rgb - .5;
  vec2 twisted = q + .072 * curl.rg;
  vec3 n = texture2D(weather, twisted + flow).rgb - .5;
  vec3 f = texture2D(weather, twisted*2.53 + flow*1.83 + .022*n.gb).rgb - .5;
  float grit = texture2D(weather, twisted*vec2(4.,7.) + flow*4.).b - .5;
  float rolls = sin(y*113. + a*6.3 - turn*3.3 + 4.*curl.g + n.b*1.7);
  float field = .36*curl.g + .55*n.r + .27*f.b + .13*grit + .05*rolls;
  float r = abs(x + field * .18) + .4*field;
  float density = 1. - smoothstep(.28,.78,r);
  float fade = mix(.72,1.,core) * (1. - smoothstep(.83,1.,h));
  // From above the cloud deck, look through the aperture into the funnel.
  fade *= 1. - core * smoothstep(40.,67.,cameraPosition.y) * smoothstep(.47,.79,h);
  fade *= smoothstep(0.,.12 + .51*(1.-rise),h + rise*.1);
  float close = 1. - smoothstep(28.,77.,depth);
  float alpha = clamp(density * 1.51,0.,1.) * fade;
  alpha *= (1. - close * (.14 + .28*h)) * smoothstep(.2,9.,depth);
  if (alpha < .004) discard;

  // Warm grazing light on the sunward edge, cold reflected light on the other.
  float depthLight = smoothstep(.04,.9, r + n.g*.3 + .24*f.r);
  vec3 edge = mix(vec3(.25,.39,.44), vec3(1.,.61,.31), smoothstep(-.4,.5,x));
  vec3 color = vec3(.033,.054,.072) + edge * (.48*depthLight + .072*rolls + .34*field);
  color += vec3(.125,.161,.166) * smoothstep(.62,1.,h);
  color += flash * (.22 + depthLight * .74);

  // Glowing fissures follow the folded surface, breaking into short filaments.
  float vein = abs(n.b*.86 + f.g*.19 + sin(y*19. + 3.*a - turn)*.18 + grit*.076);
  float heat = pow(max(0., .42 + curl.b + n.g*.59), 2.);
  float threads = (.6*exp(-vein*21.) + 2.2*exp(-vein*221.)) * heat;
  float base = (1.-smoothstep(.0,.21,h)) * (.51 + n.r);
  color += ember * (threads * (1.9 + .44*level) + base*.84 + .04*level);
  color = mix(color, vec3(.52,.49,.48), smoothstep(110.,340.,depth)*.87);
  gl_FragColor = vec4(max(color, vec3(.012)), alpha);
}
`,cr=[[1,.46,.12],[.34,.88,1],[1,.36,.39],[.82,.56,1]],lr=new a(.29,.46,.56),G=5;function ur(e,t){let n=j(272+t),r=[],i=[],a=[],o=[];function s(e,t,c,l,u,d){let f=[80,48,26,12][d],p=i.length/2,m={parent:e,angle:t,attachment:c,reach:l,width:u,level:d,count:f,start:p,phase:n()*M};r.push(m);for(let e=0;e<=f;e++){let t=e/f,n=p+e*2;i.push(-1,t,1,t),a.push(d,m.phase,d,m.phase),e&&o.push(n-2,n-1,n,n-1,n+1,n)}if(d===3)return;let h=[G,3,2][d];for(let e=0;e<h;e++)s(m,d?t+(e%2?-1:1)*(.65+n()*1.4):e*M/h+.21,d?.28+n()*.54:.46+n()*.42,d?l*(.24+n()*.24):13+n()*13,d?u*.29:1+n()*.9,d+1)}s(null,0,1,0,3,0);let l=new v,u=new E(new Float32Array(i.length*1.5),3);u.setUsage(x),l.setAttribute(`position`,u),l.setAttribute(`uv`,new m(i,2)),l.setAttribute(`fork`,new m(a,2));let d=new E(new Float32Array(i.length/2),1);l.setAttribute(`radius`,d),l.setIndex(o);let f=new c(l,new y({uniforms:e,transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,vertexShader:`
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
    `,fragmentShader:sr}));return f.frustumCulled=!1,f.renderOrder=4,{mesh:f,animate:function(t,n,i,a,o){let s=0;for(let c of r){let{parent:r,angle:l,attachment:f,reach:p,width:m,level:h,start:g,count:_,phase:v}=c,y=r?r.start+2*Math.round(f*r.count):0,b=r?u.getX(y):-a*.23,x=r?u.getZ(y):-o*.23,S=r?u.getY(y):63,C=l+.62*Math.sin(t*.29+v)+t*.16,w=(r?.endX||0)+Math.cos(C)*p*n,T=(r?.endZ||0)+Math.sin(C)*p*n;c.endX=w,c.endZ=T;let E=Math.max(0,1-i)*36+(h?Math.max(0,Math.sin(t+v)-.72)*9:0);h===1&&e.tips.value[s++].set(w,E,T);for(let e=0;e<=_;e++){let r=e/_,i=1-r,a=Math.sin(r*Math.PI),o=C+r*(3.2+h)-t*.36,s=a*(h?p*.46:3.7)*n,c=Math.sin(r*18+v-t*1.6)*a*m*.18,l=F(w,b,r)+s*Math.cos(o)+c,f=F(T,x,r)+s*Math.sin(o)+c,y=F(Math.min(E,S),S,r),D=g+e*2;u.setXYZ(D,l,y,f),u.setXYZ(D+1,l,y,f);let ee=h?m*(.36+r*.68+1.74*r*r*r):3.98+r*4.3+r*r*8.1+r**5*29+i**14*1.62,te=1.78*n*ee*(1+.066*Math.cos(t*1.8-r*28+v));d.setX(D,te),d.setX(D+1,te)}}u.needsUpdate=d.needsUpdate=!0}}}function dr(e){let t=new v,n=j(581);t.setAttribute(`position`,new m(Array.from({length:5400},n),3));let i=new r(t,new y({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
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
    `,fragmentShader:`
      uniform vec3 ember;
      varying float seed, opacity;
      void main() {
        vec2 p = gl_PointCoord - .5;
        float fade = 1.-smoothstep(.18,.5,length(p));
        vec3 c = seed < .74 ? vec3(.081,.073,.061) : ember * 1.75;
        gl_FragColor = vec4(c, opacity * fade);
      }
    `}));return i.frustumCulled=!1,i.renderOrder=6,i}function ei(e){let t=new S().copy(new l);t.instanceCount=92;let n=j(411);t.setAttribute(`seed`,new T(new Float32Array(Array.from({length:t.instanceCount*3},n)),3));let r=new c(t,new y({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
      uniform float time, scale, rise;
      uniform vec3 tips[${G}];
      attribute vec3 seed;
      varying vec2 st;
      varying vec3 info;
      void main(){
        vec2 origin=vec2(0.);
        float size=scale;
        float grounded=smoothstep(.81,1.,rise);
        if(gl_InstanceID>=52){
          vec3 tip=tips[(gl_InstanceID-52)/8];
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
    `,fragmentShader:`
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
    `}));return r.renderOrder=5,r.frustumCulled=!1,r}function ti(e){let t=new c(new b(.24,1.21,128,24),new y({uniforms:e,transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,blending:2,vertexShader:`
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
    `,fragmentShader:`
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
    `}));return t.frustumCulled=!1,t.renderOrder=3,t}var ni=class{constructor(e,t,n){this.group=new h,this.fire=new a(...cr[n]),this.uniforms={...t,scale:{value:1},rise:{value:1},tips:{value:Array.from({length:G},()=>new a)},progress:{value:0},pixelScale:{value:900},ember:{value:this.fire.clone()}},this.tree=ur(this.uniforms,n),this.front=ti(this.uniforms),this.group.add(this.tree.mesh,ei(this.uniforms),dr(this.uniforms),this.front),e.add(this.group)}update(e,t,n,{rise:r=1,wave:i,suppressed:a=0}){let o=I(a,0,.94),s=(.76+e.power*.005)*(1-.12*o);this.uniforms.ember.value.copy(this.fire).lerp(lr,o),this.uniforms.scale.value=s,this.uniforms.rise.value=r,this.uniforms.pixelScale.value=n,this.group.position.set(e.x,0,e.z),this.tree.animate(t,s,r,e.vx||0,e.vz||0),this.front.visible=!!i,i&&(this.uniforms.progress.value=i.r/29,this.front.scale.set(i.r,1,i.r),this.front.position.set(i.x-e.x,0,i.z-e.z))}};function ri(e){let t=[],n=j(e);function r(e,i,a,o,s,c){let l=o/52;for(let u=0;u<52;u++){let u=(s+n()*2.8-1.4)*l,d=(n()*.94+.53)*l,f=(n()-.5)*l;t.push(e,i,a,e+u,i-d,a+f),e+=u,i-=d,a+=f,c<2&&n()<.066&&r(e,i,a,o*(.13+n()*.22),n()*3-1.5,c+1)}}r(0,61,0,60,n()-.5,0);let i=new v;return i.setAttribute(`position`,new m(t,3)),i}var ii=class{constructor(e){this.variants=[842,901,1218,7].map(ri),this.fork=new u(this.variants[0],new g({color:0xd7eeff,transparent:!0,blending:2,depthWrite:!1})),this.fork.visible=!1,this.fork.renderOrder=2,e.add(this.fork),this.next=3.7,this.life=0}strike(e,t){this.life=.54,this.fork.geometry=this.variants[Math.floor(Math.random()*this.variants.length)],this.fork.position.set(e,0,t)}update(e,t,n,r){if(this.next-=e,this.next<0&&(this.next=7+Math.random()*12,this.strike(t.x-(29+Math.random()*42),t.z-56),n.thunder()),this.life=Math.max(0,this.life-e),this.fork.visible=this.life>0&&!r,!this.fork.visible)return 0;let i=Math.min(1,this.life*3);return this.fork.material.opacity=i,i**4*.52}},ai=620,oi=[0xbdb29a,7225904,0xb67141,4076593,7561299,8943991,0xcb9b62,0xa23c21],K=new t,q=new D;function si(e){let t=new y({uniforms:e,vertexShader:`
      ${L}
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
    `,fragmentShader:`
      varying vec3 shade;
      void main(){ gl_FragColor=vec4(shade,1.); }
    `}),n=new _(new C,t,ai);return n.instanceMatrix.setUsage(x),n.setColorAt(0,q),n.frustumCulled=!1,n.count=0,n}function J(e){let{position:t,source:n}=e,r=Math.atan2(t.z-n.z,t.x-n.x),i=22+Math.random()*28;e.velocity=new a(Math.cos(r)*i,5+Math.random()*11,Math.sin(r)*i)}function ci(e,t){let{position:n,source:r,angle:i,speed:a,velocity:o,roof:s}=e;e.age+=t;let c=e.age;if(o)return o.y-=32*t,n.addScaledVector(o,t),n.y>.06&&c<7;let l=I(c,0,s?.95:.7),u=i+c*a*l,d=F(e.dist,6+2.1*c,l);return n.x=F(e.x,r.x+Math.cos(u)*d,l),n.z=F(e.z,r.z+Math.sin(u)*d,l),n.y+=t*e.lift*(s?.26+.9*l:1),c>=e.life&&J(e),!0}var li=class{constructor(e,t,n){this.plots=t,this.mesh=si(n),e.add(this.mesh),this.parts=[],this.reset()}reset(){this.mesh.count=this.parts.length=0;for(let e of this.plots)e.flying=null,e.fall=0,on(e)}eject(e){for(let t of this.parts)t.source===e&&!t.velocity&&J(t);for(let t of this.plots)t.flying?.source===e&&!t.flying.velocity&&J(t.flying)}hit(e,t,n,r){let{x:i,z:o,w:s,h:c,d:l,roof:u}=e;if(r){u.visible=!1,e.body.visible=t!==2,e.ruins.visible=t===2,e.fall=1;return}let d={x:i,z:o,source:n,age:0,dist:Math.hypot(i-n.x,o-n.z),angle:Math.atan2(o-n.z,i-n.x)};t===1?e.flying={...d,roof:!0,position:u.position,speed:1.96,lift:7.9,life:2.82}:(e.fall=0,e.ruins.visible=!0);let f=t===1?16:46;this.parts.splice(0,Math.max(0,this.parts.length+f-ai));for(let e=0;e<f;e++){let n=e%4==0,r=n?.067:.16+Math.random()*.36;this.parts.push({...d,position:new a(i+(Math.random()-.5)*s,t===1?c:Math.random()*c,o+(Math.random()-.5)*l),speed:1.2+Math.random()*2.6,lift:4+Math.random()*9,life:1.42+Math.random()*2.4,color:n?null:oi[e%oi.length],scale:new a(r*(2+Math.random()*4),r,r*(.5+Math.random()*2))})}}update(e,t){for(let n of this.plots)n.flying&&(ci(n.flying,e)?(n.roof.rotation.x+=e*1.57,n.roof.rotation.z-=e*1.36,n.roof.rotation.y+=e*1.9):(n.flying=null,n.roof.visible=!1)),n.stage===2&&n.fall<1?(n.fall=N(n.fall+e*2.7,0,1),n.body.scale.y=1-n.fall*n.fall,n.body.rotation.z=.17*n.fall,n.body.visible=n.fall<1,n.ruins.scale.y=n.fall*(1+.48*Math.sin(n.fall*Math.PI))):n.stage||(n.roof.rotation.z=n.strain*(.39+Math.sin(t*36)*.083),n.roof.position.y=n.h+n.strain*1.54,n.body.rotation.z=n.strain*Math.sin(t*54)*.08);let n=0;for(let r of this.parts)ci(r,e)&&(this.parts[n]=r,K.position.copy(r.position),K.rotation.set(r.age*5,r.speed*t,r.lift*t),K.scale.copy(r.scale),K.updateMatrix(),this.mesh.setMatrixAt(n,K.matrix),r.color?q.setHex(r.color,f):q.setRGB(1.6,.52,.094),this.mesh.setColorAt(n,q),n++);this.parts.length=this.mesh.count=n,n&&(this.mesh.instanceMatrix.needsUpdate=this.mesh.instanceColor.needsUpdate=!0)}},ui=41;function di(e){let t=new S().copy(new l);t.instanceCount=156;let n=Float32Array.from({length:t.instanceCount*3},Math.random);t.setAttribute(`seed`,new T(n,3));let r=new c(t,new y({uniforms:e,transparent:!0,depthWrite:!1,vertexShader:`
      uniform float time;
      attribute vec3 seed;
      varying vec2 st;
      varying vec3 info;
      void main(){
        float life=fract(seed.x+time*${ui}./34.);
        float side=gl_InstanceID%2==0 ? 1. : -1.;
        vec3 center=vec3(-1.3-34.*life,-.3-life*(4.+7.*life),side*(1.8+life));
        center.yz+=(seed.yz-.5)*(.18+life*5.);
        vec4 p=modelViewMatrix*vec4(center,1.);
        p.xy+=position.xy*vec2(1.45,1.)*(.69+6.8*life);
        gl_Position=projectionMatrix*p;
        st=uv;
        info=vec3(seed.yz,life);
      }
    `,fragmentShader:`
      uniform sampler2D weather;
      varying vec2 st;
      varying vec3 info;
      void main(){
        vec3 n=texture2D(weather,st*.44+info.xy).rgb;
        float body=1.-smoothstep(.04,.49,length(st-.5)+.24*(n.r-.5));
        float density=body*(1.-smoothstep(.17,.97,info.z))*(.25+n.g*.37);
        gl_FragColor=vec4(mix(vec3(.32,.58,.71),vec3(.89,1.,1.),n.b),density);
      }
    `}));return r.frustumCulled=!1,r.renderOrder=4,r}var ea=class{constructor(e,t){let n=new R,r=0xd6d8d8;n.beam([-3,0,0],[1.9,0,0],.38,r,.49,10),n.beam([1.9,0,0],[3.9,0,0],.49,r,.014,10),n.box(1.38,.34,0,1.64,.47,.66,2707562,-.15),n.tri([-3,0,0],[-3.4,1.72,0],[-1,0,0],0xdc6a39);for(let e of[-1,1])n.quad([1,.24,0],[-1.46,.1,e*5],[-2.02,.1,e*5],[-.92,.24,0],r),n.tri([-2,.23,0],[-3.7,.23,e*2],[-3.6,.23,0],r),n.beam([-1.2,-.24,1.8*e],[.23,-.24,1.8*e],.24,6517896,.34,10),n.beam([.23,-.24,1.8*e],[.32,-.24,1.8*e],.34,r,.3,10),n.beam([.32,-.24,1.8*e],[.14,-.24,1.8*e],.3,1449002,0,10),n.box(-1.72,.15,e*4.41,.62,.12,.81,0xdc6a39),n.box(-1.6,.15,e*4.95,.31,.19,.14,[1.1,.22,.07]);this.mesh=n.mesh(t),this.mesh.rotation.x=.22,this.mesh.add(di(t.uniforms)),e.add(this.mesh),this.reset()}reset(){this.mesh.visible=!1,this.timer=21,this.hit=!1}update(e,t,n){let r=t.player;this.timer-=e;let i=this.mesh.position;if(this.timer<=0&&(i.set(r.x-121,15,r.z+5),this.timer=32,this.mesh.visible=!0,this.hit=!1),!this.mesh.visible)return;let a=i.x;i.x+=e*ui,a<r.x-39&&i.x>=r.x-39&&n.jet(),!this.hit&&Math.hypot(i.x-r.x-5,i.z-r.z)<13&&(this.hit=!0,t.suppress()),this.timer<25&&(this.mesh.visible=!1)}},ta=`modulepreload`,na=function(e,t){return new URL(e,t).href},ra={},ia={},aa=function(e){return e.pathname.endsWith(`.css`)},oa=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},sa=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=na(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=aa(i);return oa(ra,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?ia[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:ta,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete ia[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(ia[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},ca=[1,2,3],la=`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`,ua=e=>Array.from(crypto.getRandomValues(new Uint8Array(e)),e=>la[e%32]).join(``),Y=e=>Number.isSafeInteger(e)&&e>=0;function da(e){if(!e)return;let{x:t,z:n,power:r,burst:i}=e;if([t,n,r].every(Number.isFinite)&&Math.abs(t)<=180&&Math.abs(n)<=180&&r>=0&&r<=100&&Y(i))return{x:t,z:n,power:r,burst:i}}var eo=class{constructor(e){if(!Y(e.size))throw RangeError(`Expected a nonnegative structure count.`);this.options=e,this.stages=Array(e.size).fill(null),this.players=[,,,,].fill(null),this.links=new Map,this.round=0}get count(){return this.players.filter(Boolean).length}async host(){return this._open(ua(6),!0)}async join(e){if(typeof e!=`string`||!/^[a-z0-9]{6}$/i.test(e.trim()))throw Error(`Enter a six-character friend code.`);return this._open(e.trim().toUpperCase(),!1)}_open(e,t){if(this.closed||this.code)throw Error(`Start a new room to connect again.`);return this.code=e,new Promise((e,n)=>{this.opening={resolve:e,reject:n},this.timer=setTimeout(()=>this._end(`Connection timed out. Check the code and network.`),this.options.timeoutMs??18e3),this._connect(t).catch(()=>this._end(`Could not start multiplayer. Check your connection.`))})}async _connect(e){let t=this.options.Peer??(await sa(async()=>{let{Peer:e}=await import(`./bundler-Bh_vsukO.js`);return{Peer:e}},[],import.meta.url)).Peer;if(this.closed)return;let n=`tornado-conclave-v1-${this.code}`,r=new t(e?n:`tornado-guest-${ua(12)}`,this.options.peerOptions);this.peer=r,r.on(`close`,()=>this._end(`Room disconnected.`)),r.on(`disconnected`,()=>{this.closed||(this.opening||!this.links.size?this._end(`Lost connection to the room service.`):this.options.onWarning?.(`Room service offline. Existing players can keep playing.`))}),r.on(`error`,({type:e})=>{this.closed||(this.opening?this._end({"peer-unavailable":`Room not found. Check the code and try again.`,"unavailable-id":`Code already in use. Try again.`,"browser-incompatible":`This browser does not support WebRTC.`}[e]??`Could not connect. Check your network and try again.`):(e===`webrtc`||e===`peer-unavailable`)&&this.options.onWarning?.(`A player could not connect.`))}),r.on(`connection`,t=>{if(!e||this.closed)return t.close();t.on(`error`,()=>t.close()),t.once(`open`,()=>this._accept(t))}),r.once(`open`,()=>{if(!this.closed){if(e)this.players[0]={pose:null},this._ready(0);else try{let e=r.connect(n,{reliable:!0});e.on(`error`,()=>this._end(`Connection to the host failed.`)),this._listen(0,e)}catch{this._end(`Could not reach the host.`)}}})}_ready(e){clearTimeout(this.timer),this.slot=e,this.opening.resolve(this),this.opening=null}_accept(e){if(this.closed)return e.close();let t=ca.find(e=>!this.players[e]);if(!t)return e.send({type:`full`}),e.close({flush:!0});this.players[t]={pose:null},this._listen(t,e),this._publish(t,{type:`join`}),e.send({type:`welcome`,slot:t,round:this.round,players:this.players,stages:this.stages})}_listen(e,t){this.links.set(e,t),t.on(`close`,()=>{if(this.links.get(e)===t){if(this.links.delete(e),e===0)return this._end(`Lost connection to the host.`);this._leave(e),this._publish(e,{type:`leave`})}}),t.on(`data`,n=>{if(!n||this.links.get(e)!==t)return;if(e===0&&this.opening)return this._welcome(n);if(e===0&&n.type===`reset`&&n.round===this.round+1)return this._restart();let r=e===0?n.slot:e;n.round!==this.round||!Y(r)||r>3||r===this.slot||(e===0&&r&&n.type===`join`&&!this.players[r]&&(this.players[r]={pose:null}),this.players[r]&&(e===0&&r&&n.type===`leave`&&this._leave(r),n.type===`pose`&&this._pose(r,n.pose),n.type===`damage`&&this._damage(r,n.id,n.stage)))})}_welcome({type:e,slot:t,round:n,players:r,stages:i}){if(e===`full`)return this._end(`Room is full (four players).`);if(e!==`welcome`||!ca.includes(t)||!Y(n)||!Array.isArray(r)||r.length!==4||!r[0]||!r[t]||!Array.isArray(i)||i.length!==this.stages.length)return this._end(`Incompatible room. Refresh the game and try again.`);this.round=n,this.players=r.map(e=>e?{pose:da(e.pose)??null}:null),this._ready(t),this.players.forEach((e,n)=>{n!==t&&e?.pose&&this.options.onPeer?.(n,e.pose)}),i.forEach((e,t)=>{e&&this._damage(e.slot,t,e.stage,!0)})}_publish(e,t){if(this.slot===0||e===this.slot)for(let[n,r]of this.links)n!==e&&r.send({...t,slot:e,round:this.round})}sendPose(e){this._pose(this.slot,e)}_pose(e,t){let n=da(t);this.players[e]&&n&&(this.players[e].pose=n,this._publish(e,{type:`pose`,pose:n}),e!==this.slot&&this.options.onPeer?.(e,{...n}))}damage(e,t){this._damage(this.slot,e,t)}_damage(e,t,n,r=!1){!Y(e)||e>3||!Y(t)||t>=this.stages.length||n!==1&&n!==2||this.stages[t]?.stage>=n||this.closed||(this.stages[t]={slot:e,stage:n},r||this._publish(e,{type:`damage`,id:t,stage:n}),(r||e!==this.slot)&&this.options.onStage?.(t,n,e,r))}_leave(e){this.players[e]=null,this.options.onLeave?.(e)}reset(){this.slot===0&&!this.closed&&this._restart()}_restart(){this.round++,this.stages.fill(null);for(let e of this.players)e&&(e.pose=null);this.slot===0&&this._publish(0,{type:`reset`}),this.options.onReset?.()}close(){this._end()}_end(e){this.closed||(this.closed=!0,clearTimeout(this.timer),this.links.clear(),this.players.fill(null),this.peer?.destroy(),this.opening?this.opening.reject(Error(e||`Connection cancelled.`)):e&&this.options.onClose?.(e))}},to=[175e4,11e5,69e4,41e4,265e3],no=class{constructor(t,n,r){this.ui=r,this.sound=r.sound,this.settings=r.settings,this.uniforms=n,this.renderer=new ee({canvas:t,powerPreference:`high-performance`}),this.film=new rt(this.renderer,n),this.scene=new e,this.camera=new nt,this.controls=new ir(t,{back:()=>r.back(),burst:()=>this.rupture(),toggleHUD:()=>r.toggleHUD()});let i=tt(n);this.world=new nr(this.scene,n,i),this.lightning=new ii(this.scene),this.jets=new ea(this.scene,i),this.debris=new li(this.scene,this.world.plots,n),this.sim=new or(this.world.plots,(...e)=>this.damage(...e)),this.storms=[],this.peers=new Map,this.room=null,this.playing=!1,this.time=0,this.sent=0,this.slowFrames=0,this.tier=0,this.reset(),this.resize(),window.addEventListener(`resize`,()=>this.resize()),document.addEventListener(`visibilitychange`,()=>{this.sound.setPaused(document.hidden||this.playing&&!this.room&&!!r.panel),document.hidden&&this.playing&&!this.room&&!this.ui.panel&&this.ui.back(),this.controls.release(),this.last=performance.now()})}resize(){let e=this.settings.quality,t=this.playing?this.tier:Math.min(1,this.tier),n=e===`auto`?t?`medium`:`high`:e,r=e===`auto`?to[t]:e===`high`?32e5:36e4,i=Math.min(devicePixelRatio,1.75,Math.sqrt(r/(innerWidth*innerHeight))),a=Math.floor(innerWidth*i),o=Math.floor(innerHeight*i);this.renderer.setSize(a,o,!1),this.film.resize(a,o,n),this.height=o,this.needsFrame=!0}adapt(e){if(this.settings.quality!==`auto`)return;let t=this.playing?to.length-1:1;this.tier>=t||(e>(this.playing?.041:.055)?this.slowFrames++:this.slowFrames=Math.max(0,this.slowFrames-1),this.slowFrames>=6&&(this.slowFrames=0,this.tier=Math.min(t,this.tier+(e>.1?2:1)),this.resize()))}reset(){this.sim.reset(this.room?.slot??0),this.camera.reset(),this.controls.release(),this.controls.center(),this.jets.reset(),this.debris.reset(),this.world.scars.reset(),this.peers.clear(),this.age=0,this.sent=0,this.complete=!1}async play(e,t){if(this.reset(),e!==`solo`){let n=new eo({size:this.sim.plots.length,onStage:(...e)=>this.sim.damage(...e),onPeer:(e,t)=>this.receive(e,t),onLeave:e=>this.peers.delete(e),onReset:()=>{this.reset(),this.ui.enter()},onWarning:e=>this.ui.notify(e),onClose:e=>{this.title(),this.ui.notify(e)}});this.room=n;try{e===`host`?await n.host():await n.join(t)}catch(e){if(this.room!==n)return;throw this.room=null,n.close(),e}if(this.room!==n)return;this.sim.spawn(n.slot)}this.playing=!0,this.resize(),this.ui.enter()}title(){this.room?.close(),this.room=null,this.playing=!1,this.reset(),this.resize(),this.ui.title()}restart(){this.room?this.room.reset():(this.reset(),this.ui.enter())}receive(e,t){let n=this.peers.get(e);n?t.burst>n.burst&&(this.debris.eject(n),n.burst=t.burst,n.wave={x:t.x,z:t.z,r:0}):(n={...t},this.peers.set(e,n)),n.goal=t}damage(e,t,n,r){let i=this.peers.get(n)??this.sim.player;if(this.debris.hit(e,t,i,r),t===2&&this.world.scars.stamp(e.x,e.z,Math.max(e.w,e.d)+4,255),r)return;n===null&&this.room?.damage(e.id,t);let a=1-I(Math.hypot(this.sim.player.x-e.x,this.sim.player.z-e.z),17,62);this.sound.break(t,a),this.camera.kick((t===2?.31:.11)*a)}rupture(){this.controls.enabled&&this.sim.rupture()&&(this.debris.eject(this.sim.player),this.sound.burst(),this.camera.kick(.58),this.lightning.strike(this.sim.player.x-12,this.sim.player.z-5))}update(e){let t=this.sim.player,n=this.controls.read(this.camera.yaw),r=this.age<1.1;this.age+=e,r&&this.age>=1.1&&(this.sound.touchdown(),this.camera.kick(.69),this.lightning.strike(t.x+7,t.z)),this.jets.update(e,this.sim,this.sound);let i=Math.ceil(e*45);for(let t=0;t<i;t++)this.sim.update(e/i,n);this.debris.update(e,this.time),(this.age>=1.1||this.settings.reduced)&&this.world.scars.trail(t);for(let t of this.peers.values()){for(let n of[`x`,`z`,`power`])t[n]=P(t[n],t.goal[n],14,e);t.wave&&(t.wave.r+=e*38,t.wave.r>=29&&(t.wave=null)),this.world.scars.trail(t)}this.room&&this.time-this.sent>=.09&&(this.room.sendPose(t),this.sent=this.time),this.ui.hud(this),this.sim.destroyed===this.sim.plots.length&&!this.complete&&(this.complete=!0,this.ui.victory())}draw(e){let{player:t,wave:n,suppressed:r}=this.sim,{reduced:i}=this.settings,a=this.playing?i?1:I(this.age,0,2.28):0,o=this.playing&&!i?1-I(this.age,0,.26)+I(this.age,.26,1.15):1,s=this.uniforms;s.time.value=this.time,s.flash.value=this.lightning.update(e,t,this.sound,i),s.eye.value.set(t.x,t.z,this.sim.radius),s.wave.value.set(n?.x??0,n?.z??0,n?.r??-1),this.world.update(e),this.world.rite.update(this.time,t.x,t.z,a<.4),this.camera.update(e,this.controls,t,a,i);for(let e=0;e<4;e++){let i=e===(this.room?.slot??0),a=i?t:this.peers.get(e);if(a){let t=this.storms[e]??=new ni(this.scene,s,e);t.group.visible=!0,t.update(a,this.time,this.height,i?{rise:o,wave:n,suppressed:r}:{wave:a.wave})}else this.storms[e]&&(this.storms[e].group.visible=!1)}this.sound.update(this.playing?.23+t.power*.004+Math.hypot(t.vx,t.vz)*.013:0),this.film.render(this.scene,this.camera.view)}start(){this.last=performance.now(),this.draw(0),this.renderer.setAnimationLoop(e=>{let t=(e-this.last)/1e3;if(document.hidden||t<=0||!this.playing&&t<.025)return;if(this.last=e,this.ui.panel&&!(this.playing&&this.room)){this.needsFrame&&this.draw(0),this.needsFrame=!1;return}this.adapt(t);let n=Math.min(t,.2);this.time+=n,this.playing&&this.update(n),this.draw(n),this.needsFrame=!1})}},ro=e=>Math.max(0,Math.min(1,Number(e)||0)),X=(e,t)=>e+Math.random()*(t-e),io=class{constructor(){this.ctx=null,this.volume=1,this.paused=!1}unlock(){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(e)try{this.ctx||(this.ctx=new e,this._build()),this.ctx.state!==`running`&&this.ctx.resume()?.catch(()=>{})}catch{this.ctx?.close?.()?.catch(()=>{}),this.ctx=null}}setVolume(e){this.volume=ro(e),this._fade()}setPaused(e){this.paused=e,!e&&this.ctx&&this.unlock(),this._fade()}_fade(){this.ctx&&this.master.gain.setTargetAtTime(this.paused?0:this.volume*.78,this.ctx.currentTime,.025)}_build(){let e=this.ctx,t=e.sampleRate;this.next=Object.create(null),this.bus=e.createBiquadFilter(),this.bus.type=`highpass`,this.bus.frequency.value=27,this.bus.Q.value=-3;let n=e.createDynamicsCompressor();n.threshold.value=-12,n.knee.value=9,n.ratio.value=6,this.master=e.createGain(),this.master.gain.value=0,this.bus.connect(n).connect(this.master).connect(e.destination),this.noise=e.createBuffer(1,t*5,t);let r=this.noise.getChannelData(0);for(let e=0;e<r.length;e++)r[e]=X(-1,1);let i=e.createBuffer(2,t,t),a=1/Math.sqrt(t);for(let e=0;e<2;e++){let n=i.getChannelData(e);for(let e=0;e<t;e++)n[e]=X(-a,a)*(1-e/t)**4}let o=e.createConvolver();o.normalize=!1,o.buffer=i,this.bus.connect(o).connect(n),this.roar=this._voice(`lowpass`,110,0),this.air=this._voice(`bandpass`,460,0);let s=Float32Array.of(0,1,.38,.56,.23,.09,.04,.08,.03);this.vowel=e.createPeriodicWave(new Float32Array(s.length),s),this.choir=[73.42,110,146.83,147.28].map((e,t)=>this._voice(`choir`,e,t%2?.42:-.42)),this._fade(),this.update(0)}_voice(e,t,n,r=this.ctx.currentTime){let i=this.ctx,a=e===`lowpass`||e===`bandpass`,o=a?i.createBufferSource():i.createOscillator(),s=o;a?(o.buffer=this.noise,o.loop=!0,s=i.createBiquadFilter(),s.type=e,s.Q.value=e===`lowpass`?-3:1.3,o.connect(s)):e===`choir`?o.setPeriodicWave(this.vowel):o.type=e;let c=i.createGain(),l=i.createStereoPanner();return s.frequency.value=t,c.gain.value=0,l.pan.value=n,s.connect(c).connect(l).connect(this.bus),a?o.start(r,X(0,this.noise.duration)):o.start(r),{source:o,pitch:s.frequency,gain:c.gain,pan:l.pan}}_due(e,t){if(!this.ctx||this.paused||!this.volume)return!1;let n=this.ctx.currentTime;return n<this.next[e]?!1:(this.next[e]=n+t,!0)}update(e){if(!this._due(`wind`,.08))return;let t=this.ctx.currentTime,n=ro(e),r=.95+.15*Math.sin(.81*t)+.08*Math.sin(2.17*t);this.roar.gain.setTargetAtTime((.27+n*.9)*r,t,.23),this.roar.pitch.setTargetAtTime(110+240*n*r,t,.32),this.air.gain.setTargetAtTime((.055+n*.26)*r,t,.18),this.air.pitch.setTargetAtTime(460+790*n*r+140*Math.sin(t*.6),t,.3),this.air.pan.setTargetAtTime(.6*Math.sin(t*.73),t,.4);for(let e=0;e<this.choir.length;e++){let r=this.choir[e],i=Math.sin(t*(.24+e*.07)+e*2);r.source.detune.setTargetAtTime(3*i,t,1),r.gain.setTargetAtTime((.013+.01*n)*(1+.55*i),t,.7)}}_shot(e,t,n,r,i,{attack:a=.004,delay:o=0,pan:s=0,endPan:c=s}={}){let l=this.ctx.currentTime+o,u=l+a,d=this._voice(e,t,s,l);d.gain.setValueAtTime(0,l),d.gain.linearRampToValueAtTime(r,u),d.gain.exponentialRampToValueAtTime(r*.001,u+i),d.pitch.setValueAtTime(t,l+a*.55),d.pitch.exponentialRampToValueAtTime(n,u+i*.18),c!==s&&(d.pan.setValueAtTime(s,l),d.pan.linearRampToValueAtTime(c,u+i*.32)),d.source.stop(u+i)}select(){this._due(`select`,.05)&&(this._shot(`sine`,587,587,.11,.24),this._shot(`sine`,880,880,.05,.36,{delay:.038}))}touchdown(){this._due(`touchdown`,1)&&(this._shot(`sine`,85,31,.29,2.2,{attack:.035}),this._shot(`lowpass`,680,57,1.85,3.4,{attack:.046}),this._shot(`bandpass`,130,790,.64,2.9,{attack:.28,pan:-.3,endPan:.45}))}thunder(){if(!this._due(`thunder`,2))return;let e=X(.38,1.2),t=X(-.6,.6);this._shot(`lowpass`,540,93,1.35,3,{delay:e,pan:t,attack:.03}),this._shot(`lowpass`,205,46,1.8,4.9,{delay:e+.26,pan:-t,attack:.39}),this._shot(`lowpass`,265,63,1.1,3.5,{delay:e+X(.9,1.6),pan:t,attack:.14})}break(e,t=1){let n=ro(t),r=e===2;if(n<.005||!this._due(e,r?.16:.12))return;let i=X(-.43,.43),a=X(.86,1.14);r?(this._shot(`sine`,126*a,42,.31*n,.93,{pan:i}),this._shot(`lowpass`,1240*a,95,1.5*n,1.65,{pan:i,attack:.018}),this._shot(`lowpass`,880,155,.9*n,.81,{pan:-i,delay:.19})):(this._shot(`triangle`,265*a,117*a,.17*n,.33,{pan:i}),this._shot(`bandpass`,350,1850*a,.94*n,.79,{pan:i,attack:.065,endPan:-i}));for(let e=0;e<3;e++){let t={pan:i+X(-.2,.2),delay:e*X(.036,.069)},a=X(590,1250);if(this._shot(`bandpass`,a*2,a*.5,n/(1+e*.3),.18,t),this._shot(`triangle`,a*.38,a*.25,.1*n,.12,t),r){let e=X(1480,3370);this._shot(`sine`,e,e*.994,.034*n,X(.21,.48),{delay:t.delay+.11,pan:-t.pan})}}}burst(){if(this._due(`burst`,.4)){this._shot(`sine`,176,35,.36,1.1),this._shot(`lowpass`,1650,85,1.28,1.55);for(let e of[-.93,.93])this._shot(`bandpass`,270,1950,.54,.93,{attack:.09,endPan:e})}}jet(){if(!this._due(`jet`,2.4))return;let e=Math.random()<.5?-.92:.92,t={pan:e,endPan:-e,attack:.89};this._shot(`bandpass`,1280,310,.66,2.5,t),this._shot(`lowpass`,790,135,.84,2.5,t),this._shot(`triangle`,490,218,.045,2.5,t)}},Z=e=>document.getElementById(e),Q=(e,t)=>document.querySelectorAll(e).forEach(t),ao={rooms:`Multiplayer`,guide:`How to play`,settings:`Settings`,"pause-panel":`Paused`},oo=`heralds:preferences`,so=[`#ffd375`,`#6deaff`,`#ff7988`,`#da98ff`];function $(e,t){Z(e).textContent!==t&&(Z(e).textContent=t)}function co(e,t,n){let r=Z(e);r.querySelector(`use`).setAttribute(`href`,`#${t}`),r.title=n,r.setAttribute(`aria-label`,n)}function lo(){let e;try{e=JSON.parse(localStorage.getItem(oo))}catch{}return{volume:Number.isFinite(e?.volume)?e.volume:62,muted:!!e?.muted,reduced:e?.reduced??matchMedia(`(prefers-reduced-motion: reduce)`).matches,quality:[`high`,`low`].includes(e?.quality)?e.quality:`auto`}}var uo=class{constructor(){this.panel=null,this.settings=lo(),this.sound=new io,this.map=Z(`map`).getContext(`2d`),this.syncSettings(),window.addEventListener(`pointerdown`,()=>this.sound.unlock(),{passive:!0}),window.addEventListener(`keydown`,()=>this.sound.unlock()),window.addEventListener(`click`,e=>{e.target.closest(`button:not(#burst,#surge)`)&&this.sound.select()})}bind(e){this.game=e,Z(`solo`).onclick=()=>this.play(`solo`),Z(`multi`).onclick=()=>this.open(`rooms`),Z(`host`).onclick=()=>this.play(`host`),Z(`join`).onsubmit=e=>{e.preventDefault(),this.play(`join`)},Z(`view`).onclick=()=>{Z(`home`).hidden=!0,Z(`return`).hidden=!1},Z(`return`).onclick=()=>this.back(),Z(`pause`).onclick=()=>this.open(`pause-panel`),Z(`resume`).onclick=()=>this.enter(),Z(`restart`).onclick=()=>e.restart(),Z(`quit`).onclick=()=>e.title(),Z(`close`).onclick=()=>this.back(),Z(`panel`).oncancel=e=>{e.preventDefault(),this.back()},Q(`[data-back]`,e=>e.onclick=()=>this.back()),Q(`[data-panel]`,e=>e.onclick=()=>this.open(e.dataset.panel)),Q(`[data-copy]`,e=>e.onclick=()=>this.copyLink()),Z(`sound`).onclick=()=>{this.settings.muted=!this.settings.muted,!this.settings.muted&&!this.settings.volume&&(this.settings.volume=50),this.syncSettings()},Z(`volume-range`).oninput=e=>{this.settings.volume=Number(e.target.value),this.settings.muted=!this.settings.volume,this.syncSettings()},Z(`quality`).onchange=t=>{this.settings.quality=t.target.value,e.resize(),this.syncSettings()},Z(`reduced`).onchange=e=>{this.settings.reduced=e.target.checked,this.syncSettings()},Z(`fullscreen`).hidden=!document.fullscreenEnabled,document.onfullscreenchange=()=>{let e=!!document.fullscreenElement;co(`fullscreen`,e?`shrink`:`expand`,e?`Exit fullscreen`:`Enter fullscreen`)},Z(`fullscreen`).onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{this.notify(`Fullscreen is unavailable in this window.`)}},$(`total`,String(e.sim.plots.length)),Z(`loading`).hidden=!0,this.title();let t=location.hash.match(/^#join=([A-Z0-9]{6})$/i);t&&(Z(`friend-code`).value=t[1].toUpperCase(),this.open(`rooms`),history.replaceState(null,``,location.pathname+location.search))}syncSettings(){let{volume:e,muted:t,reduced:n,quality:r}=this.settings;this.sound.setVolume(t?0:e/100),co(`sound`,t?`mute`:`volume`,t?`Enable sound`:`Mute sound`),Z(`volume-range`).value=t?0:e,$(`percent`,`${t?0:e}%`),Z(`quality`).value=r,Z(`reduced`).checked=n;try{localStorage.setItem(oo,JSON.stringify(this.settings))}catch{}}async play(e){if(e===`solo`)return this.game.play(e);this.busy(!0),$(`network`,e===`host`?`Creating a room…`:`Connecting to the host…`);try{await this.game.play(e,Z(`friend-code`).value)}catch(e){$(`network`,e.message),this.busy(!1)}}busy(e){Q(`#rooms button, #rooms input`,t=>t.disabled=e)}open(e){if(this.panel=e,this.game.controls.enabled=!1,this.game.controls.release(),this.sound.setPaused(!this.game.room&&this.game.playing),Z(`home`).hidden=Z(`hud`).hidden=!0,$(`panel-note`,``),$(`network`,``),Q(`#panel section`,t=>t.hidden=t.id!==e),e===`pause-panel`){let{room:e,complete:t}=this.game;Z(`live-note`).hidden=!e,Z(`restart`).hidden=!!e?.slot,$(`quit`,e?e.slot===0?`End room`:`Leave room`:`Main menu`),$(`heading`,t?`Valley reborn`:e?`Room menu`:`Paused`)}else $(`heading`,ao[e]);Z(`panel`).showModal(),Z(`panel`).scrollTop=0,Z(e).querySelector(`button:not([hidden]), input`)?.focus({preventScroll:!0})}close(){this.panel=null,this.busy(!1),Z(`panel`).close(),Z(`return`).hidden=!0,this.sound.setPaused(document.hidden)}back(){if(this.panel===`rooms`&&this.game.room)return this.game.title();if(!this.game.playing)return this.title();if(this.panel===`pause-panel`)return this.enter();this.open(`pause-panel`)}title(){this.close(),this.game.controls.enabled=!1,Z(`home`).hidden=!1,Z(`hud`).hidden=!0}enter(){this.close(),Z(`home`).hidden=!0,Z(`hud`).hidden=!1,document.activeElement?.blur(),this.game.controls.enabled=!0,this.roomCount=-1,this.lastMap=-1,this.hud(this.game)}victory(){this.notify(`Valley reborn · All structures reclaimed`,6e3)}toggleHUD(){this.game.playing&&!this.panel&&(Z(`hud`).hidden=!Z(`hud`).hidden)}async copyLink(){let e=new URL(location.href);e.hash=`join=${this.game.room.code}`;try{await navigator.clipboard.writeText(e.href),this.notify(`Invite link copied`)}catch{this.notify(`Share room code ${this.game.room?.code??``}`)}}notify(e,t=3200){let n=this.panel?`panel-note`:`notice`;clearTimeout(this.timer),$(`notice`,``),$(n,e),this.timer=setTimeout(()=>$(n,``),t)}hud(e){let{sim:t,room:n}=e,r=n?.count??0;if(r!==this.roomCount&&(this.roomCount=r,Q(`[data-copy]`,e=>e.hidden=!n),Q(`.players`,e=>e.textContent=`${r}/4`),Q(`.code`,e=>e.textContent=n?.code??``)),this.panel||Z(`hud`).hidden)return;$(`power`,`${Math.round(t.player.power)}%`),Z(`fill`).style.transform=`scaleX(${t.player.power/100})`,$(`score`,String(t.destroyed));let i=Math.ceil(Math.max(t.wait,t.suppressed));$(`ability`,i?`Rupture · ${i}s`:`Rupture`),Z(`ability`).classList.toggle(`charging`,!!i),$(`burst-text`,i?`${i}s`:`Rupture`),Z(`burst`).disabled=!!i;let a=``;t.suppressed?a=`Storm suppressed · ${Math.ceil(t.suppressed)}s`:e.jets.timer<2.5||e.jets.timer>29?a=`Seeding jet inbound`:t.atEdge&&(a=`Valley boundary`),$(`warning`,a),e.time-this.lastMap>.1&&(this.lastMap=e.time,this.radar(e))}radar({sim:e,room:t,peers:n,camera:r}){let i=this.map,a=(e,t,n)=>{i.beginPath(),i.arc(e,t,n,0,2*Math.PI)};i.clearRect(0,0,328,328),i.save(),i.translate(164,164),i.rotate(r.yaw),a(0,0,157),i.fillStyle=`rgba(7,14,21,.77)`,i.fill(),i.strokeStyle=`#d8b678aa`,i.lineWidth=2,i.stroke(),a(0,0,151),i.stroke(),i.scale(.769,.769),i.strokeStyle=`#eef0eb38`,i.beginPath();for(let e of[-104,-49,0,49,104])e&&(i.moveTo(e,-138),i.lineTo(e,138)),i.moveTo(-138,e),i.lineTo(138,e);i.moveTo(A(-138),-138);for(let e=-130;e<=138;e+=4)i.lineTo(A(e),e);i.stroke();for(let t of e.plots)i.fillStyle=t.stage===2?`#604133`:`#f8e4c1`,i.fillRect(t.x-2.8,t.z-2.8,5.6,5.6);let o=(e,t)=>{a(e.x,e.z,10),i.fillStyle=so[t],i.strokeStyle=`#0a0c12`,i.lineWidth=3,i.fill(),i.stroke()};n.forEach(o),o(e.player,t?.slot??0);let s=e.player;i.translate(s.x,s.z),i.rotate(-r.yaw),i.fillStyle=`white`,i.beginPath(),i.moveTo(0,-22),i.lineTo(-8,-12),i.lineTo(8,-12),i.fill(),i.restore()}},es=document.getElementById(`game`),ts=document.getElementById(`load-label`);es.addEventListener(`webglcontextlost`,()=>{document.getElementById(`loading`).hidden=!1,ts.textContent=`Graphics interrupted. Reload to enter the valley again.`}),es.addEventListener(`webglcontextrestored`,()=>{document.getElementById(`loading`).hidden=!0}),async function(){let e=new uo,t=new no(es,await et(),e);t.start(),e.bind(t)}().catch(e=>{console.error(e),ts.textContent=/WebGL/i.test(e.message)?`Heralds needs WebGL 2. Enable hardware acceleration or try a different browser.`:`The valley could not load. Check your connection and refresh.`});