import { Kit, randomStream, TAU } from './Render.js';

const trim = 0xe2d4b6;
const iron = 0x46434a;
const wood = 0x815339;
const glass = 0x253547;
const lamp = [1.28,.68,.24];
const siding = [0xcbc1ad,0x9bafab,0xd2c597,0xa69179,0xb5bfc0,0x97574a];

function gable(roof, w, d, slope, color, panel) {
  const top = w/2 * Math.tan(slope);
  for (const s of [-1,1]) {
    const edge = d/2*s;
    roof.tri([-w/2,0,edge],[w/2,0,edge],[0,top,edge],panel);
    roof.box(w/4*s,top/2,0, w/2/Math.cos(slope)+.8,.22,d+.75,color,-s*slope);
    for (const face of [-1,1]) {
      roof.box(w/4*s,top/2-.12,face*(d/2+.34),w/2/Math.cos(slope)+.84,.23,.13,trim,-s*slope);
    }
    roof.box(0,top*.38,edge,1,.58,.08,iron);
  }
  roof.box(0,top+.08,0,.32,.18,d+.8,iron);
}

function home(b, roof, plot, rand) {
  const { w,h,d,type } = plot;
  const barn = type === 'barn', chapel = type === 'chapel';
  const paint = barn ? 0xab3930 : (chapel || type === 'farmhouse' ? trim : siding[plot.id%siding.length]);
  // Leave a hollow attic with broken joists when the roof is torn away.
  for (const s of [-1,1]) {
    b.box(s*(w/2-.12),h/2,0,.24,h,d,paint);
    b.box(0,h/2,s*(d/2-.12),w-.48,h,.24,paint);
  }
  b.box(0,h*.57,0,w-.42,.16,d-.42,0x282127);
  for (let i=1;i<6;i++) {
    const span = i===3 ? .4 : 1;
    b.box((1-span)*w*.5,h-.19,d*(i/6-.5),w*span-.18,.28,.17,wood);
  }
  b.box(0,.18,0,w+.18,.36,d+.18,0x6f6660);
  const e = d/2;
  for (const s of [-1,1]) {
    for (const f of [-1,1]) {
      b.box(w/2*s,h/2,f*e,.18,h,.18,trim);
      if (barn) continue;
      for (let i=0; i<(h>5 ? 2 : 1); i++) {
        const y = i*2.8+1.62;
        const lit = rand() > .45 ? lamp : glass;
        b.box(s*w*.30,y,f*e,1.41,1.7,.17,trim);
        b.box(s*w*.30,y,f*(e+.09),1.12,1.39,.06,lit);
        b.box(s*w*.30,y,f*(e+.14),1.14,.083,.07,wood);
        b.box(s*w*.30,y,f*(e+.14),.064,1.42,.07,iron);
        b.box(s*w*.3,y-.82,f*(e+.12),1.6,.1,.2,trim);
        b.box(s*w/2,y,f*d*.24,.11,1.42,1.08,rand()>.6 ? lamp : glass);
        b.box(s*(w/2+.07),y,f*d*.24,.075,1.56,.07,iron);
      }
    }
  }
  if (barn) {
    for (const s of [-1,1]) {
      for (let i=-6;i<=6;i++) b.box(s*w/2,h/2,i*.93,.13,h,.055,wood);
      b.box(0,1.92,s*e,5,3.84,.17,trim);
      b.box(0,1.83,s*(e+.09),4.6,3.63,.15,0x782922);
      for (const side of [-1,1]) {
        b.box(0,1.83,s*(e+.18),5.7,.19,.08,trim,.64*side);
        b.box(s*w/2,h*.88,side*2.8,.12,.65,1.45,glass);
      }
    }
  } else {
    b.box(0,1.34,e,1.64,2.66,.28,trim);
    b.box(0,1.33,e+.15,1.34,2.45,.11,wood);
    b.box(0,1.85,e+.215,.74,.72,.06,lamp);
    b.box(0,.21,e+.72,w*.88,.42,1.58,0x796056);
    b.box(0,.1,e+1.74,2,.19,.61,iron);
    b.box(0,2.86,e+.78,w*.94,.24,2.05,iron,0,0,.09);
    for (const x of [-.416,-.16,.16,.416]) b.box(w*x,1.5,e+1.33,.17,2.62,.16,trim);
    if (!chapel) roof.box(w*.28,1.36,-d*.26,.9,3,.87,0x805146);
  }
  gable(roof,w,d,barn || chapel ? .68 : .48, plot.id%4 ? 0x493d3c : 0x414451,paint);
  if (chapel) {
    roof.box(0,2.25,e-.8,2,4.5,2,trim);
    roof.box(0,3.49,e+.2,1.14,1.46,.14,glass);
    roof.beam([0,4.5,e-.8],[0,10,e-.8],1.6,iron,0,8);
    roof.box(0,10,e-.8,.15,1.5,.15,iron);
    roof.box(0,10.2,e-.8,.94,.15,.15,iron);
  }
}

function tank(b, roof, { w,h,type }) {
  const radius = w/2;
  const tower = type === 'tower';
  const start = tower ? h-4 : .07;
  if (tower) {
    for (const s of [-1,1]) {
      for (const f of [-1,1]) {
        b.beam([s*2.5,0,f*2.5],[s*1.8,start,f*1.8],.14,iron);
        b.beam([s*2.5,0,f*2.5],[-s*1.8,start,f*1.8],.062,iron);
        b.beam([s*2.5,0,f*2.5],[s*1.8,start,-f*1.8],.062,iron);
      }
    }
    b.beam([0,start-1.2,0],[0,start,0],.72,iron,radius,18);
  }
  b.beam([0,start,0],[0,h,0],radius,0xaaa698,radius,18);
  for (let y=start;y<h;y+=1.02) b.beam([0,y,0],[0,y+.076,0],radius+.07,iron,radius+.07,18);
  b.beam([0,h-2.3,0],[0,h-1.4,0],radius+.04,0x913524,radius+.04,18);
  roof.beam([0,0,0],[0,1.34,0],radius+.29,iron,.08,18);
  roof.box(0,1.34,0,.67,.57,.67,iron);
  roof.box(0,1.76,0,.17,.26,.17,[1.4,.25,.08]);
}

function foundation({ w,d }, rand) {
  const base = new Kit();
  base.box(0,.07,0,w,.18,d,iron);
  for (let i=0;i<28;i++) {
    const x = (rand()-.5)*w, z = (rand()-.5)*d;
    base.box(x,.24,z,.32+rand()*1.52,.2+rand()*.46,.16+rand(),rand()>.5 ? wood : iron,rand()-.5,rand()*TAU);
  }
  // Black glass spires split the foundations after a site is reclaimed.
  for (let i=0;i<7;i++) {
    const a = TAU*i/7;
    const x = Math.cos(a), z = Math.sin(a);
    const end = [x*2.4,1.4+rand()*2.5,z*2.4];
    base.beam([x,0,z],end,.62,0x242335,.018,4);
    base.beam([x*1.61,.1,z*1.61],end,.081,lamp,0,3);
  }
  return base;
}

export function build(scene, material, plot) {
  const wall = new Kit();
  const cap = new Kit();
  const rand = randomStream(plot.id * 749 + 9);
  if (plot.type === 'silo' || plot.type === 'tower') tank(wall,cap,plot);
  else home(wall,cap,plot,rand);
  plot.body = wall.mesh(material);
  plot.roof = cap.mesh(material);
  plot.ruins = foundation(plot,rand).mesh(material);
  scene.add(plot.body, plot.roof, plot.ruins);
  restore(plot);
}

export function restore(plot) {
  for (const mesh of [plot.body,plot.roof,plot.ruins]) {
    mesh.position.set(plot.x,mesh === plot.roof ? plot.h : 0,plot.z);
    mesh.rotation.set(0,plot.yaw,0);
    mesh.scale.setScalar(1);
    mesh.visible = mesh !== plot.ruins;
  }
}
