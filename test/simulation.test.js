import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parcels, boundary, roadDistance } from '../app/src/game/Valley.js';
import { Simulation, cooldown } from '../app/src/game/Simulation.js';

const idle={x:0,z:0,boost:false};

function run() {
  const history=[];
  const sim=new Simulation(parcels(),(b,...args)=>history.push([b.id,...args]));
  function tick(seconds,input=idle) {
    for (let i=0;i<60*seconds;i++) sim.update(1/60,input);
  }
  return {sim,tick,history};
}

test('every browser gets the same hundred addressable structures clear of the roads',()=>{
  const valley=parcels();
  assert.equal(valley.length,100);
  assert.deepEqual(valley,parcels());
  for (const [id,p] of valley.entries()) {
    assert.equal(p.id,id);
    assert.ok(roadDistance(p.x,p.z)>6);
    assert.ok(valley.every(q=>q===p || Math.hypot(p.x-q.x,p.z-q.z)>=(Math.max(p.w,p.d)+Math.max(q.w,q.d))/2));
  }
});

test('a direct pass peels the roof before collapsing the walls and growing the storm',()=>{
  const {tick,sim,history}=run();
  const power=sim.player.power;
  tick(2,{...idle,x:-.6,z:-.8});
  assert.deepEqual(history.filter(([id])=>id===5).map(([,stage])=>stage),[1,2]);
  assert.ok(sim.player.power>power);
  tick(12,{...idle,x:1,boost:true});
  assert.equal(sim.player.x,boundary);
  assert.equal(sim.atEdge,true);
});

test('rupture sweeps out from the cast point, cannot repeat during cooldown, and resets cleanly',()=>{
  const {tick,sim}=run();
  assert.ok(sim.rupture());
  assert.equal(sim.rupture(),false);
  tick(.2,{...idle,x:1});
  assert.equal(sim.destroyed,0);
  tick(.7,{...idle,x:1});
  assert.ok(sim.destroyed>0);
  assert.equal(sim.wave,null);
  tick(cooldown);
  assert.ok(sim.rupture());
  sim.reset();
  assert.equal(sim.destroyed,0);
  assert.equal(sim.player.burst,0);
  assert.equal(sim.wave,null);
  assert.ok(sim.plots.every(b=>b.strain===0 && b.stage===0));
});

test('cloud seeding is temporary and standing still does not starve the player',()=>{
  const {tick,sim}=run();
  sim.suppress();
  assert.ok(sim.suppressed>0 && sim.player.power<42);
  assert.ok(!sim.rupture());
  tick(20);
  assert.ok(sim.rupture());
  assert.equal(sim.player.power,42);
});

test('late joins, repeated messages and simultaneous passes count each building only once',()=>{
  const {sim,history}=run();
  sim.damage(2,2,0,true);
  sim.damage(2,1,3);
  sim.damage(2,2);
  assert.deepEqual(history,[[2,2,0,true]]);
  assert.equal(sim.player.power,42);
  assert.equal(sim.destroyed,1);
  sim.damage(3,1,0);
  sim.damage(3,2);
  assert.equal(sim.destroyed,2);
});
