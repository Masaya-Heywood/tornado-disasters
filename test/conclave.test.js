import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { setImmediate as flush } from 'node:timers/promises';
import { Conclave } from '../app/src/game/Conclave.js';

// Model PeerJS's ordered, asynchronous data channels, including close-after-send.
class Link extends EventEmitter {
  send(data) {
    const packet = structuredClone(data);
    queueMicrotask(() => { if (this.open) this.other.emit('data', packet); });
  }

  close(options) {
    if (options?.flush) return queueMicrotask(() => this.close());
    if (!this.open) return;
    this.open = this.other.open = false;
    this.emit('close');
    this.other.emit('close');
  }
}

function network(t) {
  const peers = new Map();
  class Peer extends EventEmitter {
    constructor(id, options) {
      super();
      this.id = id;
      this.options = options;
      this.channels = [];
      peers.set(id, this);
      queueMicrotask(() => { if (peers.has(id)) this.emit('open', id); });
    }

    connect(id, options) {
      assert.equal(options.reliable, true);
      const target = peers.get(id);
      const local = new Link();
      if (!target) {
        queueMicrotask(() => this.emit('error', { type: 'peer-unavailable' }));
        return local;
      }
      const remote = new Link();
      local.other = remote;
      remote.other = local;
      this.channels.push(local);
      target.channels.push(remote);
      queueMicrotask(() => {
        target.emit('connection', remote);
        local.open = remote.open = true;
        local.emit('open');
        remote.emit('open');
      });
      return local;
    }

    destroy() {
      if (!peers.delete(this.id)) return;
      this.emit('disconnected');
      for (const link of this.channels) link.close();
      this.emit('close');
    }
  }

  t.after(() => { for (const peer of peers.values()) peer.destroy(); });
  return (options = {}) => {
    const events = [];
    const callbacks = {};
    for (const name of ['Peer', 'Leave', 'Stage', 'Reset', 'Close', 'Warning']) {
      callbacks[`on${name}`] = (...args) => events.push([name, ...args]);
    }
    const room = new Conclave({ size: 3, Peer, ...callbacks, ...options });
    room.events = events;
    room.network = peers;
    return room;
  };
}

const pose = { x: 180, z: -180, power: 100, burst: 0 };

test('does not open a peer before a valid request, and accepts a local server override', async t => {
  const client = network(t);
  const peerOptions = { host: 'localhost', port: 9000, secure: false };
  assert.throws(() => client({ size: '3' }), RangeError);
  const host = client({ peerOptions });
  for (const code of [123456, 'ABC', 'ABCDEFG', 'ABC*!?']) {
    await assert.rejects(client().join(code), /six-character/);
  }
  assert.equal(host.network.size, 0);
  assert.equal(await host.host(), host);
  assert.equal(host.peer.options, peerOptions);
  assert.match(host.code, /^[A-Z0-9]{6}$/);
  assert.equal(host.count, 1);
  const guest = client();
  assert.equal(await guest.join(` ${host.code.toLowerCase()} `), guest);
  assert.equal(guest.code, host.code);
  assert.deepEqual([host.slot, guest.slot, host.count, guest.count], [0, 1, 2, 2]);
});

test('concurrent joins fill distinct slots, reject overflow, and reuse a departed slot', async t => {
  const client = network(t);
  const host = await client().host();
  const others = await Promise.all([client(), client(), client()].map(room => room.join(host.code)));
  const [a, b, c] = others;
  assert.deepEqual(others.map(room => room.slot), [1, 2, 3]);
  await assert.rejects(client().join(host.code), /full/);
  for (const player of [host, ...others]) assert.equal(player.count, 4);
  b.close();
  b.close();
  await flush();
  assert.deepEqual(b.events, []);
  for (const player of [host, a, c]) {
    assert.deepEqual(player.events, [['Leave', 2]]);
    assert.equal(player.count, 3);
  }
  const next = await client().join(host.code);
  assert.equal(next.slot, 2);
  b.peer.channels[0].other.emit('close'); // A late event must not evict the new occupant.
  for (const player of [host, a, next, c]) assert.equal(player.count, 4);
});

test('poses and maximum stages relay without echoes; late joins silently restore the latest state', async t => {
  const client = network(t);
  const host = await client().host();
  const a = await client().join(host.code);
  const b = await client().join(host.code);
  const moving = { x: -7.5, z: 1, power: 0, burst: 4 };
  host.sendPose(pose);
  a.sendPose({ ...moving, extra: 'not relayed' });
  a.damage(0, 1);
  a.damage(0, 1);
  a.damage(0, 2);
  a.damage(0, 1);
  await flush();
  const updates = [['Peer', 1, moving], ['Stage', 0, 1, 1, false], ['Stage', 0, 2, 1, false]];
  assert.deepEqual(a.events, [['Peer', 0, pose]]);
  assert.deepEqual(host.events, updates);
  assert.deepEqual(b.events, [['Peer', 0, pose], ...updates]);
  host.damage(2, 1);
  const late = await client().join(host.code);
  assert.deepEqual(late.events, [
    ['Peer', 0, pose], ['Peer', 1, moving], ['Stage', 0, 2, 1, true], ['Stage', 2, 1, 0, true],
  ]);
  assert.deepEqual(b.events.at(-1), ['Stage', 2, 1, 0, false]);
});

test('the host validates packets, assigns sources and ignores guest control messages', async t => {
  const client = network(t);
  const host = await client().host();
  const guest = await client().join(host.code);
  const other = await client().join(host.code);
  const [link] = guest.peer.channels;
  const send = data => link.send({ round: 0, slot: 0, ...data });
  for (const type of ['join', 'leave', 'reset', 'welcome']) send({ type, slot: 2 });
  for (const [id, stage] of [[-1, 1], [3, 2], [1.5, 1], ['1', 2], [0, 0], [0, 3], [0, '1']]) {
    send({ type: 'damage', id, stage });
  }
  for (const bad of [{ x: NaN }, { x: 181 }, { z: -181 }, { power: '0' }, { power: Infinity },
    { power: -1 }, { power: 101 }, { burst: -1 }, { burst: 0.5 }]) {
    send({ type: 'pose', pose: { ...pose, ...bad } });
  }
  send({ type: 'pose', pose: { ...pose, extra: true } });
  send({ type: 'damage', id: 1, stage: 2 });
  await flush();
  for (const player of [host, other]) {
    assert.deepEqual(player.events, [['Peer', 1, pose], ['Stage', 1, 2, 1, false]]);
    assert.equal(player.count, 3);
  }
});

test('only a host can reset; damage already in flight cannot leak into the next round', async t => {
  const client = network(t);
  const host = await client().host();
  const guest = await client().join(host.code);
  guest.reset();
  guest.damage(0, 2);
  host.reset();
  await flush();
  assert.deepEqual(host.events, [['Reset']]);
  assert.deepEqual(guest.events, [['Reset']]);
  const late = await client().join(host.code);
  assert.deepEqual(late.events, []);
  guest.damage(0, 1);
  await flush();
  assert.deepEqual(late.events, [['Stage', 0, 1, 1, false]]);
});

test('signaling loss warns without breaking active channels; host exit closes guests once', async t => {
  const client = network(t);
  const host = await client().host();
  const guest = await client().join(host.code);
  host.peer.emit('disconnected');
  guest.sendPose(pose);
  await flush();
  assert.equal(host.events[0][0], 'Warning');
  assert.deepEqual(host.events[1], ['Peer', 1, pose]);
  host.close();
  host.close();
  guest.close();
  assert.equal(guest.events.length, 1);
  assert.equal(guest.events[0][0], 'Close');
  assert.match(guest.events[0][1], /host/);
  assert.equal(host.events.length, 2);
  assert.equal(host.network.size, 0);
});

test('a data channel failure disconnects only its owner and releases the slot', async t => {
  const client = network(t);
  const host = await client().host();
  const guest = await client().join(host.code);
  const other = await client().join(host.code);
  guest.peer.channels[0].emit('error', new Error('channel failed'));
  await flush();
  assert.equal(guest.events.length, 1);
  assert.equal(guest.events[0][0], 'Close');
  for (const player of [host, other]) {
    assert.deepEqual(player.events, [['Leave', 1]]);
    assert.equal(player.count, 2);
  }
});

test('rejects unreachable, incompatible, cancelled and timed out rooms without leftover peers', async t => {
  const client = network(t);
  await assert.rejects(client().join('NOBODY'), /not found/);
  const host = await client().host();
  await assert.rejects(client({ size: 2 }).join(host.code), /Incompatible/);
  assert.equal(host.count, 1);
  const guest = client();
  const pending = guest.join(host.code);
  guest.close();
  await assert.rejects(pending, /cancelled/);
  let destroyed = false;
  class SilentPeer extends EventEmitter {
    destroy() { destroyed = true; }
  }
  await assert.rejects(client({ Peer: SilentPeer, timeoutMs: 5 }).host(), /timed out/);
  assert.equal(destroyed, true);
  assert.equal(host.network.size, 1);
});
