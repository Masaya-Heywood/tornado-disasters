// Parcel order doubles as the stable, compact ID used in multiplayer snapshots.
// Don't randomize this from a local clock.
export const boundary = 138;
export const lane = z => 2.6 * Math.sin(z * .069 + .3) - 2;

export function roadDistance(x, z) {
  const east = Math.abs(x), north = Math.abs(z);
  return Math.min(Math.abs(x - lane(z)), north, Math.abs(east-49), Math.abs(east-104),
    Math.abs(north-49), Math.abs(north-104));
}

export function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function parcels() {
  const plots = [];
  const rand = randomStream(1307);
  function put(type, x, z, yaw = 0) {
    const [w,d,h] = {
      barn: [9,12,4.2], silo: [4,4,10], tower: [6,6,12], chapel: [7,12,4.6],
      house: [7+rand()*2,5+rand()*2,rand() < .37 ? 5.8 : 3.2], farmhouse: [9.5,6,6],
    }[type];
    plots.push({ id: plots.length, type, x, z, yaw, w, d, h });
  }

  put('farmhouse', -17, 39, .36);
  put('barn', 16, 39, -.41);
  put('silo', 25, 36);
  put('house', -19, 11);
  put('house', 20, 11, Math.PI);
  put('barn', -12, -16, .1);
  put('silo', -20, -19);
  put('house', 14, -13, -.3);
  put('tower', -36, -18);
  put('chapel', 31, -31);
  put('farmhouse', -12, -39);
  put('house', 10, -36);

  for (const side of [-1, 1]) {
    for (const z of [-116, -92, -60, 64, 119]) {
      put('barn', side*25, z, z>0 ? Math.PI : 0);
      put('silo', side*33, z);
      put('house', side*(z===64 ? 40 : 12), z);
    }
    for (const z of [-123,-88,-72,-32,-16,14,32,76,88,119]) {
      const yaw = -side * Math.PI/2;
      put('house', side*(59+rand()*5), z, yaw);
      put('house', side*(89+rand()*3), z, yaw+Math.PI);
      if (rand() < .61) put('house', side*118,z,yaw);
    }
    put('tower', side*116, 56);
    put('barn', side*120, -56, Math.PI/2);
    put('chapel', side*77, 36, -.14);
  }
  return plots;
}
