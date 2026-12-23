const guests = [1, 2, 3];
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomCode = length => Array.from(crypto.getRandomValues(new Uint8Array(length)),
  byte => alphabet[byte % alphabet.length]).join('');
const counter = n => Number.isSafeInteger(n) && n >= 0;

function cleanPose(value) {
  if (!value) return;
  const { x, z, power, burst } = value;
  if ([x, z, power].every(Number.isFinite) && Math.abs(x) <= 180 && Math.abs(z) <= 180 &&
      power >= 0 && power <= 100 && counter(burst)) return { x, z, power, burst };
}

// One room per instance. Only the host has links to other guests.
export class Conclave {
  constructor(options) {
    if (!counter(options.size)) throw new RangeError('Expected a nonnegative structure count.');
    this.options = options;
    this.stages = Array(options.size).fill(null);
    this.players = Array(4).fill(null);
    this.links = new Map();
    this.round = 0;
  }

  get count() { return this.players.filter(Boolean).length; }

  async host() { return this._open(randomCode(6), true); }

  async join(code) {
    if (typeof code !== 'string' || !/^[a-z0-9]{6}$/i.test(code.trim())) {
      throw new Error('Enter a six-character friend code.');
    }
    return this._open(code.trim().toUpperCase(), false);
  }

  _open(code, hosting) {
    if (this.closed || this.code) throw new Error('Start a new room to connect again.');
    this.code = code;
    return new Promise((resolve, reject) => {
      this.opening = { resolve, reject };
      this.timer = setTimeout(() => this._end('Connection timed out. Check the code and network.'),
        this.options.timeoutMs ?? 18000);
      this._connect(hosting).catch(() => this._end('Could not start multiplayer. Check your connection.'));
    });
  }

  async _connect(hosting) {
    const Peer = this.options.Peer ?? (await import('peerjs')).Peer;
    if (this.closed) return;
    const target = `tornado-conclave-v1-${this.code}`;
    const peer = new Peer(hosting ? target : `tornado-guest-${randomCode(12)}`, this.options.peerOptions);
    this.peer = peer;
    peer.on('close', () => this._end('Room disconnected.'));
    peer.on('disconnected', () => {
      if (this.closed) return;
      if (this.opening || !this.links.size) this._end('Lost connection to the room service.');
      else this.options.onWarning?.('Room service offline. Existing players can keep playing.');
    });
    peer.on('error', ({ type }) => {
      if (this.closed) return;
      if (this.opening) {
        const errors = {
          'peer-unavailable': 'Room not found. Check the code and try again.',
          'unavailable-id': 'Code already in use. Try again.',
          'browser-incompatible': 'This browser does not support WebRTC.',
        };
        this._end(errors[type] ?? 'Could not connect. Check your network and try again.');
      } else if (type === 'webrtc' || type === 'peer-unavailable') {
        this.options.onWarning?.('A player could not connect.');
      }
    });
    peer.on('connection', link => {
      if (!hosting || this.closed) return link.close();
      link.on('error', () => link.close());
      link.once('open', () => this._accept(link));
    });
    peer.once('open', () => {
      if (this.closed) return;
      if (hosting) {
        this.players[0] = { pose: null };
        this._ready(0);
      } else {
        try {
          const link = peer.connect(target, { reliable: true });
          link.on('error', () => this._end('Connection to the host failed.'));
          this._listen(0, link);
        } catch {
          this._end('Could not reach the host.');
        }
      }
    });
  }

  _ready(slot) {
    clearTimeout(this.timer);
    this.slot = slot;
    this.opening.resolve(this);
    this.opening = null;
  }

  _accept(link) {
    if (this.closed) return link.close();
    const slot = guests.find(i => !this.players[i]);
    if (!slot) {
      link.send({ type: 'full' });
      return link.close({ flush: true });
    }
    this.players[slot] = { pose: null };
    this._listen(slot, link);
    this._publish(slot, { type: 'join' });
    link.send({ type: 'welcome', slot, round: this.round, players: this.players, stages: this.stages });
  }

  _listen(from, link) {
    this.links.set(from, link);
    link.on('close', () => {
      if (this.links.get(from) !== link) return;
      this.links.delete(from);
      if (from === 0) return this._end('Lost connection to the host.');
      this._leave(from);
      this._publish(from, { type: 'leave' });
    });
    link.on('data', data => {
      if (!data || this.links.get(from) !== link) return;
      if (from === 0 && this.opening) return this._welcome(data);
      if (from === 0 && data.type === 'reset' && data.round === this.round + 1) return this._restart();
      // Never accept a guest's claimed slot or replay its in-flight packets after a reset.
      const slot = from === 0 ? data.slot : from;
      if (data.round !== this.round || !counter(slot) || slot > 3 || slot === this.slot) return;
      if (from === 0 && slot && data.type === 'join' && !this.players[slot]) this.players[slot] = { pose: null };
      if (!this.players[slot]) return;
      if (from === 0 && slot && data.type === 'leave') this._leave(slot);
      if (data.type === 'pose') this._pose(slot, data.pose);
      if (data.type === 'damage') this._damage(slot, data.id, data.stage);
    });
  }

  _welcome({ type, slot, round, players, stages }) {
    if (type === 'full') return this._end('Room is full (four players).');
    if (type !== 'welcome' || !guests.includes(slot) || !counter(round) ||
        !Array.isArray(players) || players.length !== 4 || !players[0] || !players[slot] ||
        !Array.isArray(stages) || stages.length !== this.stages.length) {
      return this._end('Incompatible room. Refresh the game and try again.');
    }
    this.round = round;
    this.players = players.map(p => p ? { pose: cleanPose(p.pose) ?? null } : null);
    this._ready(slot);
    this.players.forEach((p, i) => {
      if (i !== slot && p?.pose) this.options.onPeer?.(i, p.pose);
    });
    stages.forEach((entry, id) => {
      if (entry) this._damage(entry.slot, id, entry.stage, true);
    });
  }

  _publish(slot, event) {
    if (this.slot !== 0 && slot !== this.slot) return;
    for (const [to, link] of this.links) {
      if (to !== slot) link.send({ ...event, slot, round: this.round });
    }
  }

  sendPose(pose) { this._pose(this.slot, pose); }

  _pose(slot, value) {
    const pose = cleanPose(value);
    if (!this.players[slot] || !pose) return;
    this.players[slot].pose = pose;
    this._publish(slot, { type: 'pose', pose });
    if (slot !== this.slot) this.options.onPeer?.(slot, { ...pose });
  }

  damage(id, stage) { this._damage(this.slot, id, stage); }

  _damage(slot, id, stage, silent = false) {
    if (!counter(slot) || slot > 3 || !counter(id) || id >= this.stages.length ||
        (stage !== 1 && stage !== 2) || this.stages[id]?.stage >= stage || this.closed) return;
    this.stages[id] = { slot, stage };
    if (!silent) this._publish(slot, { type: 'damage', id, stage });
    if (silent || slot !== this.slot) this.options.onStage?.(id, stage, slot, silent);
  }

  _leave(slot) {
    this.players[slot] = null;
    this.options.onLeave?.(slot);
  }

  reset() {
    if (this.slot === 0 && !this.closed) this._restart();
  }

  _restart() {
    this.round++;
    this.stages.fill(null);
    for (const player of this.players) if (player) player.pose = null;
    if (this.slot === 0) this._publish(0, { type: 'reset' });
    this.options.onReset?.();
  }

  close() { this._end(); }

  _end(message) {
    if (this.closed) return;
    this.closed = true;
    clearTimeout(this.timer);
    this.links.clear();
    this.players.fill(null);
    this.peer?.destroy();
    if (this.opening) this.opening.reject(new Error(message || 'Connection cancelled.'));
    else if (message) this.options.onClose?.(message);
  }
}
