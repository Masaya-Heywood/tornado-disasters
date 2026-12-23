import assert from 'node:assert/strict';
import test from 'node:test';
import { Scars } from '../app/src/game/Scars.js';

test('storm trails keep the strongest mark and do not reupload while stationary', () => {
  const scars = new Scars();
  const storm = { x: -19, z: 11, power: 50 };
  scars.stamp(storm.x, storm.z, 12, 255);
  const { width } = scars.texture.image;
  const center = (width / 2 + storm.z) * width + width / 2 + storm.x;
  const version = scars.texture.version;
  scars.trail(storm);
  assert.equal(scars.texture.version, version);
  assert.equal(scars.data[center], 255);
  assert.ok(scars.data[center + 5] > 0 && scars.data[center + 5] < 255);
  assert.equal(scars.data[center + 12], 0);
  scars.trail({ ...storm, x: 6 });
  assert.ok(scars.texture.version > version);
  scars.reset();
  assert.ok(scars.data.every(byte => byte === 0));
});

test('marks at the edge cannot bleed into the surrounding terrain', () => {
  const scars = new Scars();
  const { width } = scars.texture.image;
  scars.stamp(width / 2, -width / 2, 15, 255);
  assert.ok(scars.data[width * 2 - 2] > 0);
  for (let i = 0; i < width; i++) {
    assert.equal(scars.data[i], 0);
    assert.equal(scars.data[i * width + width - 1], 0);
  }
});
