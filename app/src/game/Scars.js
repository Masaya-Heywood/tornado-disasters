import * as THREE from 'three';

// One texel per meter. Keep this cosmetic mask local, like the loose debris.
// The permanent marks at destroyed lots can be rebuilt from the room snapshot.
const size=320;
export const scarMap = /* glsl */ `
  uniform sampler2D scars;
  float scarAt(vec2 p) {
    return texture2D(scars,(p+.5)/${size}.+.5).r;
  }
`;

export class Scars {
  constructor() {
    this.data=new Uint8Array(size*size);
    this.texture=new THREE.DataTexture(this.data,size,size,THREE.RedFormat);
    this.texture.minFilter=this.texture.magFilter=THREE.LinearFilter;
    this.reset();
  }

  reset() {
    this.data.fill(0);
    this.texture.needsUpdate=true;
  }

  trail(storm) {
    this.stamp(storm.x,storm.z,7+storm.power*.064,184);
  }

  stamp(x,z,radius,intensity) {
    const cx=Math.round(x+size/2), cz=Math.round(z+size/2);
    const n=Math.ceil(radius);
    let changed=false;
    // Leave a clear border: the shader clamps the texture outside the valley.
    for (let j=Math.max(1,cz-n);j<=Math.min(size-2,cz+n);j++) {
      for (let i=Math.max(1,cx-n);i<=Math.min(size-2,cx+n);i++) {
        const r2=((i-cx)**2+(j-cz)**2)/(radius*radius);
        const value=Math.round(intensity*(1-r2));
        const index=j*size+i;
        if (value>this.data[index]) {
          this.data[index]=value;
          changed=true;
        }
      }
    }
    if (changed) this.texture.needsUpdate=true;
  }
}
