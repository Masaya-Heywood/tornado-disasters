import * as THREE from 'three';
import { Kit, randomStream, TAU } from './Render.js';

// A fluted cloak, shoulder cape and hood, lofted from rings. Everything in the
// foreground procession is lit by the same sky as the town behind it.
function acolyte(material) {
  const kit = new Kit();
  const gold = [1.04,.61,.18];
  function fabric(rows, tint) {
    let prev;
    for (const [y,w,d,offset] of rows) {
      const ring = [];
      for (let i=0;i<=56;i++) {
        const a = TAU*i/56;
        const fold = 1 + (.033*Math.sin(15*a+.88*y) + .064*Math.cos(9*a+y)) * Math.min(1.7,2.2-y);
        ring.push([w*Math.cos(a)*fold,y-.027*Math.cos(3*a),d*Math.sin(a)*fold+offset]);
        if (prev && i) kit.quad(prev[i-1],prev[i],ring[i],ring[i-1],tint);
      }
      prev=ring;
    }
  }
  fabric([[-.04,.59,.52,.23],[.45,.49,.41,.15],[.96,.397,.32,.052],[1.49,.34,.24,.015],[1.62,.17,.17,0]],0x483343);
  fabric([[1.23,.403,.333,.033],[1.46,.378,.28,.05],[1.57,.32,.23,0],[1.68,.15,.171,0]],0x753a30);
  fabric([[1.228,.405,.337,.034],[1.25,.409,.34,.034]],0xaf7644);
  fabric([[1.49,.316,.27,.014],[1.55,.25,.25,.016],[1.59,.233,.237,.03],
    [1.78,.212,.237,.012],[1.91,.151,.176,.015],[1.985,.071,.093,.031],[2.03,0,0,.064]],0x513345);
  // Stitched eye and falling star on the back of each robe.
  for (const side of [-1,1]) {
    kit.beam([0,1.52,.394],[side*.105,1.37,.395],.008,gold);
    kit.beam([0,1.164,.4],[side*.105,1.37,.395],.008,gold);
    kit.beam([side*.11,1.437,.397],[0,1.317,.397],.006,gold);
  }
  kit.box(0,1.37,.397,.017,.115,.012,gold);
  kit.box(0,1.12,.401,.023,.023,.014,gold,Math.PI/4);
  return kit.mesh(material);
}

function glyph() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.translate(512,512);
  ctx.strokeStyle='#fff';
  ctx.shadowColor='#fff';
  ctx.shadowBlur=8;
  const rand=randomStream(741);
  function ring(r, width, a=0, len=TAU) {
    ctx.beginPath();
    ctx.arc(0,0,r,a,a+len);
    ctx.lineWidth=width;
    ctx.stroke();
  }
  ring(392,3);
  ring(411,1.4);
  ring(343,1);
  ring(315,3);
  for (let i=0;i<12;i++) {
    ctx.rotate(TAU/12);
    ctx.beginPath();
    ctx.moveTo(-29,392);
    ctx.lineTo(0,460);
    ctx.lineTo(29,392);
    ctx.lineTo(0,354);
    ctx.closePath();
    ctx.moveTo(0,361);
    ctx.lineTo(0,480);
    ctx.lineWidth=2;
    ctx.stroke();
    ring(366,5,.115,.27);
    for (let k=0;k<16;k++) {
      ring(329 + rand()*15,1+rand()*3,k*.032,rand()*.049);
      ring(426,1+rand()*2,k*.032,.008);
    }
  }
  // Repeat the same aperture inside each of its three corners. The same
  // engraving appears in the cloud deck, on the road and in a Rupture.
  function aperture(r,depth) {
    if (depth) {
      for (let i=0;i<3;i++) {
        ctx.save();
        ctx.rotate(TAU*i/3);
        ctx.translate(0,-r/2);
        aperture(r/2,depth-1);
        ctx.restore();
      }
      return;
    }
    ctx.beginPath();
    ctx.moveTo(-r*.866,r/2);
    ctx.lineTo(r*.866,r/2);
    ctx.lineTo(0,-r);
    ctx.closePath();
    ctx.stroke();
  }
  aperture(314,0);
  ctx.rotate(.19);
  aperture(314,0);
  ctx.rotate(.19);
  ctx.lineWidth=1.45;
  ctx.shadowBlur=3;
  aperture(314,3);
  const map=new THREE.CanvasTexture(canvas);
  map.anisotropy=4;
  return map;
}

function seal(uniforms, size, sky) {
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.ShaderMaterial({
    uniforms:{ ...uniforms, celestial:{value:sky} },
    transparent:true, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true,
    blending:THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 pos;
      void main(){
        pos = (modelMatrix*vec4(position,1.)).xyz;
        vUv=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }
    `,
    fragmentShader: /* glsl */ `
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
    `,
  }));
  mesh.rotation.order='YXZ';
  mesh.rotation.x=-Math.PI/2;
  return mesh;
}

// A moving wall cloud between the distant sky and the seal. Its low lip
// catches the sun while the inner edge curls upwards into the opening.
function wallCloud(uniforms) {
  const cloud=new THREE.Mesh(new THREE.RingGeometry(.1,64,112,36),new THREE.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true,
    vertexShader: /* glsl */ `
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
    `,
    fragmentShader: /* glsl */ `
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
    `,
  }));
  cloud.frustumCulled=false;
  cloud.renderOrder=1;
  return cloud;
}

export class Rite {
  constructor(scene, uniforms, material) {
    this.procession = new THREE.Group();
    const robe=acolyte(material);
    const shade=new THREE.Mesh(new THREE.PlaneGeometry(1.8,6),new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`varying vec2 st; void main(){st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 st; void main(){gl_FragColor=vec4(.016,.02,.03,.86*(1.-smoothstep(.2,.5,length(st-.5))));}`,
    }));
    shade.rotation.order='YXZ';
    shade.rotation.set(-Math.PI/2,-.26,0);
    for (const [x,z,a] of [[-.31,88.2,-.07],[-3.97,83.6,-.18],[.09,82.7,.13],
      [-3.95,77.5,-.12],[-1.28,76.9,0],[-2.86,71,.13]]) {
      const person=robe.clone();
      person.position.set(x,0,z);
      person.rotation.y=a;
      const shadow=shade.clone();
      shadow.position.set(x-.51,.027,z+1.92);
      this.procession.add(person,shadow);
    }
    uniforms.sigil={value:glyph()};
    this.circle=seal(uniforms,28,false);
    this.circle.position.y=.055;
    this.crown=seal(uniforms,63,true);
    this.crown.position.y=44;
    this.crown.renderOrder=3;
    this.cloud=wallCloud(uniforms);
    scene.add(this.procession,this.circle,this.crown,this.cloud);
  }

  update(t,x,z,intro) {
    this.procession.visible=intro;
    this.cloud.position.set(x,0,z);
    this.crown.position.set(x,44,z);
    this.crown.rotation.y=t*.046;
    this.circle.rotation.y=-t*.092;
  }
}
