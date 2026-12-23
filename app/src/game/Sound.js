const unit = value => Math.max(0, Math.min(1, Number(value) || 0));
const random = (min, max) => min + Math.random() * (max - min);

export class Sound {
  constructor() {
    this.ctx = null;
    this.volume = 1;
    this.paused = false;
  }

  // Only create the graph on a gesture. Another gesture can resume an interrupted device.
  unlock() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return;
    try {
      if (!this.ctx) {
        this.ctx = new Context();
        this._build();
      }
      if (this.ctx.state !== 'running') this.ctx.resume()?.catch(() => {});
    } catch {
      this.ctx?.close?.()?.catch(() => {});
      this.ctx = null;
    }
  }

  setVolume(value) {
    this.volume = unit(value);
    this._fade();
  }

  setPaused(paused) {
    this.paused = paused;
    if (!paused && this.ctx) this.unlock();
    this._fade();
  }

  _fade() {
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(this.paused ? 0 : this.volume * 0.78, this.ctx.currentTime, 0.025);
  }

  _build() {
    const c = this.ctx;
    const rate = c.sampleRate;
    this.next = Object.create(null);
    this.bus = c.createBiquadFilter();
    this.bus.type = 'highpass';
    this.bus.frequency.value = 27;
    this.bus.Q.value = -3;
    const glue = c.createDynamicsCompressor();
    glue.threshold.value = -12;
    glue.knee.value = 9;
    glue.ratio.value = 6;
    this.master = c.createGain();
    this.master.gain.value = 0;
    this.bus.connect(glue).connect(this.master).connect(c.destination);

    // Shared noise, read at unrelated offsets. A quiet stereo impulse gives hits a distant tail.
    this.noise = c.createBuffer(1, rate * 5, rate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
    const impulse = c.createBuffer(2, rate, rate);
    const scale = 1 / Math.sqrt(rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < rate; i++) data[i] = random(-scale, scale) * (1 - i / rate) ** 4;
    }
    const space = c.createConvolver();
    space.normalize = false;
    space.buffer = impulse;
    this.bus.connect(space).connect(glue);

    this.roar = this._voice('lowpass', 110, 0);
    this.air = this._voice('bandpass', 460, 0);
    // Vowel-like harmonics over a low fifth and a slowly beating octave.
    const harmonics = Float32Array.of(0, 1, 0.38, 0.56, 0.23, 0.09, 0.04, 0.08, 0.03);
    this.vowel = c.createPeriodicWave(new Float32Array(harmonics.length), harmonics);
    this.choir = [73.42, 110, 146.83, 147.28].map((hz, i) => this._voice('choir', hz, i % 2 ? 0.42 : -0.42));
    this._fade();
    this.update(0);
  }

  _voice(type, hz, pan, at = this.ctx.currentTime) {
    const c = this.ctx;
    const noise = type === 'lowpass' || type === 'bandpass';
    const source = noise ? c.createBufferSource() : c.createOscillator();
    let tone = source;
    if (noise) {
      source.buffer = this.noise;
      source.loop = true;
      tone = c.createBiquadFilter();
      tone.type = type;
      tone.Q.value = type === 'lowpass' ? -3 : 1.3;
      source.connect(tone);
    } else if (type === 'choir') {
      source.setPeriodicWave(this.vowel);
    } else {
      source.type = type;
    }
    const amp = c.createGain();
    const stereo = c.createStereoPanner();
    tone.frequency.value = hz;
    amp.gain.value = 0;
    stereo.pan.value = pan;
    tone.connect(amp).connect(stereo).connect(this.bus);
    if (noise) source.start(at, random(0, this.noise.duration));
    else source.start(at);
    return { source, pitch: tone.frequency, gain: amp.gain, pan: stereo.pan };
  }

  _due(key, interval) {
    if (!this.ctx || this.paused || !this.volume) return false;
    const now = this.ctx.currentTime;
    if (now < this.next[key]) return false;
    this.next[key] = now + interval;
    return true;
  }

  // Control-rate modulation only; the same six voices run throughout the session.
  update(intensity) {
    if (!this._due('wind', 0.08)) return;
    const t = this.ctx.currentTime;
    const power = unit(intensity);
    const gust = 0.95 + 0.15 * Math.sin(0.81 * t) + 0.08 * Math.sin(2.17 * t);
    this.roar.gain.setTargetAtTime((0.27 + power * 0.9) * gust, t, 0.23);
    this.roar.pitch.setTargetAtTime(110 + 240 * power * gust, t, 0.32);
    this.air.gain.setTargetAtTime((0.055 + power * 0.26) * gust, t, 0.18);
    this.air.pitch.setTargetAtTime(460 + 790 * power * gust + 140 * Math.sin(t * 0.6), t, 0.3);
    this.air.pan.setTargetAtTime(0.6 * Math.sin(t * 0.73), t, 0.4);
    for (let i = 0; i < this.choir.length; i++) {
      const voice = this.choir[i];
      const breath = Math.sin(t * (0.24 + i * 0.07) + i * 2);
      voice.source.detune.setTargetAtTime(3 * breath, t, 1);
      voice.gain.setTargetAtTime((0.013 + 0.01 * power) * (1 + 0.55 * breath), t, 0.7);
    }
  }

  // Sweep pitch (or noise cutoff) through the transient, then let the body ring out.
  _shot(type, from, to, peak, tail, { attack = 0.004, delay = 0, pan = 0, endPan = pan } = {}) {
    const at = this.ctx.currentTime + delay;
    const hit = at + attack;
    const voice = this._voice(type, from, pan, at);
    voice.gain.setValueAtTime(0, at);
    voice.gain.linearRampToValueAtTime(peak, hit);
    voice.gain.exponentialRampToValueAtTime(peak * 0.001, hit + tail);
    voice.pitch.setValueAtTime(from, at + attack * 0.55);
    voice.pitch.exponentialRampToValueAtTime(to, hit + tail * 0.18);
    if (endPan !== pan) {
      voice.pan.setValueAtTime(pan, at);
      voice.pan.linearRampToValueAtTime(endPan, hit + tail * 0.32);
    }
    voice.source.stop(hit + tail);
  }

  select() {
    if (!this._due('select', 0.05)) return;
    this._shot('sine', 587, 587, 0.11, 0.24);
    this._shot('sine', 880, 880, 0.05, 0.36, { delay: 0.038 });
  }

  touchdown() {
    if (!this._due('touchdown', 1)) return;
    this._shot('sine', 85, 31, 0.29, 2.2, { attack: 0.035 });
    this._shot('lowpass', 680, 57, 1.85, 3.4, { attack: 0.046 });
    this._shot('bandpass', 130, 790, 0.64, 2.9, { attack: 0.28, pan: -0.3, endPan: 0.45 });
  }

  thunder() {
    if (!this._due('thunder', 2)) return;
    const delay = random(0.38, 1.2);
    const pan = random(-0.6, 0.6);
    this._shot('lowpass', 540, 93, 1.35, 3, { delay, pan, attack: 0.03 });
    this._shot('lowpass', 205, 46, 1.8, 4.9, { delay: delay + 0.26, pan: -pan, attack: 0.39 });
    this._shot('lowpass', 265, 63, 1.1, 3.5, { delay: delay + random(0.9, 1.6), pan, attack: 0.14 });
  }

  break(stage, gain = 1) {
    const g = unit(gain);
    const collapse = stage === 2;
    // Independent gates keep a roof tearing off from swallowing a simultaneous collapse.
    if (g < 0.005 || !this._due(stage, collapse ? 0.16 : 0.12)) return;
    const pan = random(-0.43, 0.43);
    const tune = random(0.86, 1.14);
    if (collapse) {
      this._shot('sine', 126 * tune, 42, 0.31 * g, 0.93, { pan });
      this._shot('lowpass', 1240 * tune, 95, 1.5 * g, 1.65, { pan, attack: 0.018 });
      this._shot('lowpass', 880, 155, 0.9 * g, 0.81, { pan: -pan, delay: 0.19 });
    } else {
      this._shot('triangle', 265 * tune, 117 * tune, 0.17 * g, 0.33, { pan });
      this._shot('bandpass', 350, 1850 * tune, 0.94 * g, 0.79, { pan, attack: 0.065, endPan: -pan });
    }
    // Split timbers: a dry snap, a hollow knock, then scattered glass on the downbeat.
    for (let i = 0; i < 3; i++) {
      const hit = { pan: pan + random(-0.2, 0.2), delay: i * random(0.036, 0.069) };
      const wood = random(590, 1250);
      this._shot('bandpass', wood * 2, wood * 0.5, g / (1 + i * 0.3), 0.18, hit);
      this._shot('triangle', wood * 0.38, wood * 0.25, 0.1 * g, 0.12, hit);
      if (collapse) {
        const glass = random(1480, 3370);
        this._shot('sine', glass, glass * 0.994, 0.034 * g, random(0.21, 0.48), {
          delay: hit.delay + 0.11, pan: -hit.pan,
        });
      }
    }
  }

  burst() {
    if (!this._due('burst', 0.4)) return;
    this._shot('sine', 176, 35, 0.36, 1.1);
    this._shot('lowpass', 1650, 85, 1.28, 1.55);
    for (const endPan of [-0.93, 0.93]) {
      this._shot('bandpass', 270, 1950, 0.54, 0.93, { attack: 0.09, endPan });
    }
  }

  jet() {
    if (!this._due('jet', 2.4)) return;
    const pan = Math.random() < 0.5 ? -0.92 : 0.92;
    const pass = { pan, endPan: -pan, attack: 0.89 };
    this._shot('bandpass', 1280, 310, 0.66, 2.5, pass);
    this._shot('lowpass', 790, 135, 0.84, 2.5, pass);
    this._shot('triangle', 490, 218, 0.045, 2.5, pass);
  }
}
