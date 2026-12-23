import { clamp } from './Render.js';

const keys = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',
  'ShiftLeft','ShiftRight','Space','KeyC','KeyH']);

export class Controls {
  constructor(canvas,actions) {
    this.keys=new Set();
    this.pointers=new Map();
    this.knob=document.getElementById('knob');
    this.enabled=false;
    this.release();
    this.center();
    window.addEventListener('keydown',e=>{
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.code==='Escape') {
        e.preventDefault();
        if (!e.repeat) actions.back();
        return;
      }
      if (!this.enabled || !keys.has(e.code)) return;
      e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code==='Space') actions.burst();
      if (e.code==='KeyC') this.center();
      if (e.code==='KeyH') actions.toggleHUD();
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.code));
    window.addEventListener('blur',()=>this.release());

    canvas.addEventListener('pointerdown',e=>{
      if (!this.enabled) return;
      canvas.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId,e);
    });
    canvas.addEventListener('pointermove',e=>{
      const last=this.pointers.get(e.pointerId);
      if (!last) return;
      this.pointers.set(e.pointerId,e);
      if (this.pointers.size===2) {
        const other=[...this.pointers.values()].find(t=>t!==e);
        const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);
        this.zoom(dist(last)-dist(e));
      } else {
        this.yaw-=(e.clientX-last.clientX)*.006;
        this.pitch=clamp(this.pitch+(e.clientY-last.clientY)*.004,.14,1.08);
      }
    });
    canvas.addEventListener('lostpointercapture',e=>this.pointers.delete(e.pointerId));
    canvas.addEventListener('wheel',e=>{
      if (!this.enabled) return;
      this.zoom(e.deltaY*.27);
      e.preventDefault();
    },{passive:false});

    const stick=document.getElementById('stick');
    const move=e=>{
      if (this.stickId!==e.pointerId) return;
      const rect=stick.getBoundingClientRect();
      const r=rect.width/2;
      const x=e.clientX-rect.left-r, y=e.clientY-rect.top-r;
      const length=Math.max(r*.72,Math.hypot(x,y));
      this.stickX=x/length;
      this.stickY=y/length;
      this.knob.style.transform=`translate(${this.stickX*r*.68}px,${this.stickY*r*.68}px)`;
    };
    stick.addEventListener('pointerdown',e=>{
      if (!this.enabled || this.stickId!==null) return;
      this.stickId=e.pointerId;
      stick.setPointerCapture(e.pointerId);
      move(e);
    });
    stick.addEventListener('pointermove',move);
    stick.addEventListener('lostpointercapture',e=>{
      if (this.stickId===e.pointerId) this.resetStick();
    });
    const surge=document.getElementById('surge');
    surge.addEventListener('pointerdown',e=>{
      surge.setPointerCapture(e.pointerId);
      this.surge=true;
    });
    surge.addEventListener('lostpointercapture',()=>this.surge=false);
    // The second thumb doesn't generate a click while the first is steering.
    const burst=document.getElementById('burst');
    burst.addEventListener('pointerdown',e=>{
      if (e.button===0 && !burst.disabled) actions.burst();
    });
    burst.addEventListener('click',e=>{
      if (!e.detail) actions.burst(); // keyboard and assistive activation
    });
  }

  center() {
    this.pitch=.49;
    this.yaw=0;
    this.distance=55;
  }

  zoom(delta) {
    this.distance=clamp(this.distance+delta*.25,31,111);
  }

  resetStick() {
    this.stickId=null;
    this.stickX=this.stickY=0;
    this.knob.style.transform='';
  }

  release() {
    this.pointers.clear();
    this.keys.clear();
    this.surge=false;
    this.resetStick();
  }

  read(yaw) {
    const down=(a,b)=>Number(this.keys.has(a)||this.keys.has(b));
    const x=this.stickX+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const z=this.stickY+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
    const len=Math.max(1,Math.hypot(x,z));
    return {
      x:(x*Math.cos(yaw)+z*Math.sin(yaw))/len,
      z:(z*Math.cos(yaw)-x*Math.sin(yaw))/len,
      boost:Boolean(this.surge || down('ShiftLeft','ShiftRight')),
    };
  }
}
