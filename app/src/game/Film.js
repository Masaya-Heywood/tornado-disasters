import * as THREE from 'three';

// Keep bloom to a single pass. Adjacent mip levels of the scene color act as
// the two blur scales; the performance preset skips the offscreen pass entirely.
export class Film {
  constructor(renderer, uniforms) {
    this.renderer = renderer;
    this.target = new THREE.WebGLRenderTarget(1,1,{
      minFilter:THREE.LinearMipmapLinearFilter, generateMipmaps:true,
    });
    this.screen = new THREE.Scene();
    this.lens = new THREE.Camera();
    const material = new THREE.ShaderMaterial({
      depthTest:false, depthWrite:false,
      uniforms:{ source:{value:this.target.texture}, time:uniforms.time },
      vertexShader: /* glsl */ `
        varying vec2 st;
        void main(){
          st=uv;
          gl_Position=vec4(position.xy,0.,1.);
        }
      `,
      fragmentShader: /* glsl */ `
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
      `,
    });
    this.screen.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
  }

  resize(width,height,quality) {
    this.enabled = quality!=='low';
    const samples=quality==='high' ? 4 : 0;
    if (this.target.samples!==samples) {
      this.target.dispose();
      this.target.samples=samples;
    }
    this.target.setSize(this.enabled ? width : 1,this.enabled ? height : 1);
  }

  render(scene,camera) {
    if (this.enabled) this.renderer.setRenderTarget(this.target);
    this.renderer.render(scene,camera);
    if (!this.enabled) return;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.screen,this.lens);
  }
}
