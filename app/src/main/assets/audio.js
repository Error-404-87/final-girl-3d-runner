// Dark 1980s Slasher Cinema Audio Synthesizer & Spatial SFX Engine
class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverb = null;
    this.delay = null;
    this.droneGain = null;
    this.muted = false;
    this.started = false;
    this.paused = false;
    this.tension = 0.2; // 0..1 dynamic dread
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.timerId = null;

    // Haunting 1980s John Carpenter / Halloween inspired minor-key 5/4 & Phrygian motif (MIDI notes)
    // High eerie piano/synth bells: F#5, C#5, F#5, C#5, D5, C#5, F#5, C#5, G5, F#5
    this.melodyA = [78, 73, 78, 73, 74, 73, 78, 73, 79, 78];
    // Lower shift down a semitone (classic Halloween modulation!)
    this.melodyB = [77, 72, 77, 72, 73, 72, 77, 72, 78, 77];
    this.bassNotes = [30, 30, 30, 31, 29, 29, 29, 30]; // F#1 / G1 / F1 sub-bass pulses
  }

  init() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended' && !this.paused) {
        this.ctx.resume();
      }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.82;
    this.master.connect(this.ctx.destination);

    // Dark cavern / cathedral impulse response for authentic 80s horror score depth
    this.reverb = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * 2.6);
    const impulse = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const decay = Math.pow(1 - i / len, 2.8);
        data[i] = (Math.random() * 2 - 1) * decay * 0.5;
      }
    }
    this.reverb.buffer = impulse;
    const revFilter = this.ctx.createBiquadFilter();
    revFilter.type = 'lowpass';
    revFilter.frequency.value = 1900;
    this.reverb.connect(revFilter);
    revFilter.connect(this.master);

    // Tape echo delay for "ki-ki-ki ma-ma-ma" whispers & lead notes
    this.delay = this.ctx.createDelay(1.0);
    this.delay.delayTime.value = 0.24;
    const fb = this.ctx.createGain();
    fb.gain.value = 0.46;
    const dFilter = this.ctx.createBiquadFilter();
    dFilter.type = 'bandpass';
    dFilter.frequency.value = 1300;
    this.delay.connect(dFilter);
    dFilter.connect(fb);
    fb.connect(this.delay);
    dFilter.connect(this.reverb);

    // Continuous dark sub-bass analog dread drone
    this.startDrone();

    this.started = true;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.scheduler();
  }

  startDrone() {
    const t = this.ctx.currentTime;
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.01, t);
    this.droneGain.gain.linearRampToValueAtTime(0.24, t + 2.0);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 145;
    filter.Q.value = 4.0;

    // Slow LFO modulating filter cutoff for breathing dread
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 65;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    [36.71, 36.95, 55.0, 73.42].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = idx < 2 ? 0.35 : 0.16;
      osc.connect(g);
      g.connect(filter);
      osc.start();
    });

    filter.connect(this.droneGain);
    this.droneGain.connect(this.master);
  }

  midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  scheduler() {
    if (!this.started) return;
    if (this.ctx && !this.paused && this.ctx.state === 'running') {
      const stepDur = 0.185 - this.tension * 0.035; // speeds up subtly as killers close in!
      while (this.nextNoteTime < this.ctx.currentTime + 0.15) {
        this.scheduleStep(this.stepIndex, this.nextNoteTime, stepDur);
        this.nextNoteTime += stepDur;
        this.stepIndex++;
      }
    }
    this.timerId = setTimeout(() => this.scheduler(), 45);
  }

  scheduleStep(step, time, dur) {
    const bar = Math.floor(step / 20);
    const motif = (bar % 2 === 0) ? this.melodyA : this.melodyB;
    const note = motif[step % motif.length];

    // 1. Eerie cold 80s horror piano / detuned prophet bell
    this.playHorrorPiano(this.midiToFreq(note), time, dur * 1.4, 0.15 + this.tension * 0.07);

    // 2. Pulsing analog bass every 2 steps
    if (step % 2 === 0) {
      const bMidi = this.bassNotes[Math.floor(step / 2) % this.bassNotes.length];
      this.playAnalogBass(this.midiToFreq(bMidi), time, dur * 1.8, 0.24 + this.tension * 0.14);
    }

    // 3. Pounding heartbeat kick on tense moments
    if (step % 5 === 0 || (this.tension > 0.45 && step % 5 === 1)) {
      this.playHeartbeat(time, 0.28 + this.tension * 0.25);
    }

    // 4. Friday-the-13th style whispered "ki-ki-ki... ma-ma-ma..." every 40 steps
    if (step % 40 === 12) {
      this.playSlasherWhisper(time);
    }

    // 5. Dissonant bowed horror string swell when tension is high
    if (this.tension > 0.55 && step % 20 === 0) {
      this.playDissonantStrings(time, 1.8);
    }
  }

  playHorrorPiano(freq, time, dur, vol) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2.003, time); // eerie slightly detuned harmonic

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc1.connect(g);
    osc2.connect(g);
    g.connect(this.master);
    g.connect(this.reverb);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.05);
    osc2.stop(time + dur + 0.05);
  }

  playAnalogBass(freq, time, dur, vol) {
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.Q.value = 5.0;
    flt.frequency.setValueAtTime(freq * 7.5, time);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.6, time + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(this.master);

    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  playHeartbeat(time, vol) {
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(78, time);
    osc.frequency.exponentialRampToValueAtTime(34, time + 0.14);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    osc.connect(g);
    g.connect(this.master);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  playSlasherWhisper(time) {
    // Filtered breath burst sent into stereo tape delay -> "ki-ki-ki... ma-ma-ma..."
    const bufSize = Math.floor(this.ctx.sampleRate * 0.14);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    [0, 0.72].forEach((offset, idx) => {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = idx === 0 ? 2400 : 950; // "ki" vs "ma" formant!
      flt.Q.value = 4.5;
      const g = this.ctx.createGain();
      g.gain.value = 0.28;
      src.connect(flt);
      flt.connect(g);
      g.connect(this.delay);
      src.start(time + offset);
    });
  }

  playDissonantStrings(time, dur) {
    [311.13, 329.63, 466.16].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, time);
      osc.frequency.linearRampToValueAtTime(f * 0.985, time + dur);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = 900;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(0.07, time + dur * 0.45);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.reverb);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    });
  }

  // --- Gameplay Sound Effects ---
  sfxSwipe() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.09);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  sfxJump() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.16);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  sfxSlide() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.28);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(900, t);
    flt.frequency.exponentialRampToValueAtTime(280, t + 0.28);
    const g = this.ctx.createGain();
    g.gain.value = 0.28;
    src.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  sfxChainsaw() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(72, t);
    osc.frequency.linearRampToValueAtTime(138, t + 0.22);
    osc.frequency.linearRampToValueAtTime(86, t + 0.52);
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 420;
    flt.Q.value = 2.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.58);
  }

  sfxBladeScrape() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [2150, 2630, 3120].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + 0.24);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.26);
      osc.connect(g);
      g.connect(this.reverb);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  sfxPickup() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [587.33, 880].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.06);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, t + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.22);
      osc.connect(g);
      g.connect(this.reverb);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + 0.24);
    });
  }

  sfxThunder() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 1.4);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(340, t);
    flt.frequency.exponentialRampToValueAtTime(85, t + 1.3);
    const g = this.ctx.createGain();
    g.gain.value = 0.55;
    src.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  sfxSlasherHit(fatal = false) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const dur = fatal ? 1.15 : 0.45;
    // Classic Psycho / 80s slasher dissonant violin shriek + heavy sub impact
    [932.33, 987.77, 1318.5, 1396.9].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * 0.92, t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.master);
      g.connect(this.reverb);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
    this.playHeartbeat(t, 0.85);
  }

  sfxLevelClear() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [440, 523.25, 659.25, 880].forEach((f, idx) => {
      this.playHorrorPiano(f, t + idx * 0.11, 0.9, 0.24);
    });
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.82, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  pause() {
    this.paused = true;
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend();
    }
  }

  resume() {
    this.paused = false;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
}

window.HorrorAudio = HorrorAudio;
