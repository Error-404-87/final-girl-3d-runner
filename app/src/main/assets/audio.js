// Final Girl 3D v3.0 — Multi-Track 1980s Horror Cinema Synthesizer (11 Unique Scores + Spatial SFX)
export class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverb = null;
    this.delay = null;
    this.droneOscs = [];
    this.droneFilter = null;
    this.droneGain = null;
    this.muted = false;
    this.started = false;
    this.paused = false;
    this.tension = 0.2;
    this.currentTrackId = 0; // 0 = Menu, 1..10 = Level 1..10
    this.stepIndex = 0;
    this.nextNoteTime = 0;

    // 11 Distinct Musical Compositions (0 = Menu, 1..10 = Levels 1..10)
    this.tracks = {
      0: { // Menu: Haunted Music Box in D Minor
        name: "Midnight VHS",
        stepDur: 0.34,
        droneFreq: 36.71, // D1
        leadVoice: "celesta",
        bassVoice: "warm_pad",
        perc: "none",
        melody: [74, null, 77, null, 81, null, 82, 81, 77, null, 76, null, 73, null, 74, null],
        bass: [38, 38, 34, 34, 33, 33, 38, 38]
      },
      1: { // Lvl 1: Camp Crystal Trail — Sparse Pizzicato + Whispers
        name: "Crystal Fog",
        stepDur: 0.25,
        droneFreq: 32.70, // C1
        leadVoice: "pizzicato",
        bassVoice: "bowed_sub",
        perc: "whisper_heartbeat",
        melody: [60, null, 63, 62, null, null, 67, 66, null, 60, null, 59, 60, null, null, null],
        bass: [36, 36, 35, 36, 32, 32, 31, 31]
      },
      2: { // Lvl 2: Elm Street Midnight — Haunted Nursery Chimes + Boiling Brass
        name: "1428 Elm Lullaby",
        stepDur: 0.23,
        droneFreq: 46.25, // F#1
        leadVoice: "celesta",
        bassVoice: "oberheim",
        perc: "boiler_clank",
        melody: [78, null, 79, null, 82, null, 83, null, 82, null, 79, null, 78, 77, 78, null],
        bass: [42, 42, 43, 43, 40, 40, 37, 42]
      },
      3: { // Lvl 3: Good Guys Back Alley — 1988 Outrun Darkwave Synth + Gated Snare
        name: "Neon Darkwave",
        stepDur: 0.145,
        droneFreq: 32.70, // C1
        leadVoice: "synth_arp",
        bassVoice: "arp_bass",
        perc: "linndrum",
        melody: [72, 75, 79, 84, 82, 79, 75, 79, 72, 75, 79, 86, 84, 79, 75, 74],
        bass: [36, 36, 39, 39, 32, 32, 34, 35]
      },
      4: { // Lvl 4: Haddonfield Oct 31 — Urgent 5/4 Carpenter Staccato Piano
        name: "October 31st (5/4)",
        stepDur: 0.155,
        droneFreq: 46.25, // F#1
        leadVoice: "carpenter_piano",
        bassVoice: "arp_bass",
        perc: "tick_heartbeat",
        melody: [78, 73, 78, 73, 74, 73, 78, 73, 79, 78, 77, 72, 77, 72, 73, 72, 77, 72, 78, 77],
        bass: [42, 42, 42, 43, 42, 41, 41, 41, 42, 41]
      },
      5: { // Lvl 5: Texas Slaughterhouse — Industrial Anvil + Tribal Chase Toms
        name: "Butcher's Hook",
        stepDur: 0.185,
        droneFreq: 38.89, // Eb1
        leadVoice: "metallic_stab",
        bassVoice: "saw_growl",
        perc: "tribal_anvil",
        melody: [51, null, 52, null, null, 57, 51, null, 50, null, null, 56, 51, null, 45, null],
        bass: [27, 27, 28, 27, 26, 27, 33, 27]
      },
      6: { // Lvl 6: Foggy Harbor Pier — Mournful Foghorn Brass + Ship Bells
        name: "Ghost Foghorn",
        stepDur: 0.22,
        droneFreq: 55.00, // A1
        leadVoice: "harbor_bell",
        bassVoice: "oberheim",
        perc: "whisper_heartbeat",
        melody: [69, 72, 76, null, 77, 76, 72, null, 68, 71, 76, null, 74, 72, 71, null],
        bass: [33, 33, 29, 29, 32, 32, 28, 32]
      },
      7: { // Lvl 7: Ward 13 Asylum Yard — Gothic Pipe Organ + Eerie Theremin
        name: "Asylum Organ",
        stepDur: 0.175,
        droneFreq: 49.00, // G1
        leadVoice: "pipe_organ",
        bassVoice: "bowed_sub",
        perc: "clockwork",
        melody: [79, 78, 79, 74, 75, 74, 70, 72, 74, 67, 78, 74, 79, 82, 81, 78],
        bass: [31, 31, 39, 38, 36, 35, 33, 38]
      },
      8: { // Lvl 8: Starlight Drive-In — 1983 Slasher Synth-Rock Drive
        name: "Midnight Feature",
        stepDur: 0.14,
        droneFreq: 41.20, // E1
        leadVoice: "goblin_lead",
        bassVoice: "arp_bass",
        perc: "linndrum",
        melody: [76, 76, 79, 76, 81, 79, 78, 76, 74, 74, 78, 74, 79, 78, 76, 74],
        bass: [28, 28, 28, 31, 33, 33, 35, 30]
      },
      9: { // Lvl 9: Boiler Room Furnace — Locrian Steam-Techno Terror
        name: "Furnace Pressure",
        stepDur: 0.135,
        droneFreq: 29.14, // Bb0
        leadVoice: "metallic_stab",
        bassVoice: "saw_growl",
        perc: "steam_industrial",
        melody: [70, 71, 70, null, 76, 75, 70, null, 70, 71, 73, 71, 76, null, 82, null],
        bass: [34, 34, 35, 34, 40, 34, 37, 35]
      },
      10: { // Lvl 10: Blood Moon Cemetery — Apocalyptic Gothic Organ & Synth Choir Finale
        name: "Blood Moon Requiem",
        stepDur: 0.128,
        droneFreq: 36.71, // D1
        leadVoice: "pipe_organ",
        bassVoice: "arp_bass",
        perc: "finale_drums",
        melody: [74, 77, 81, 86, 85, 81, 77, 81, 74, 79, 82, 88, 86, 85, 81, 73],
        bass: [38, 38, 34, 34, 31, 31, 33, 37]
      }
    };
  }

  init() {
    if (this.started) {
      if (this.ctx && this.ctx.state === "suspended" && !this.paused) this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.84;
    this.master.connect(this.ctx.destination);

    // Dark cathedral convolution reverb
    this.reverb = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * 2.4);
    const impulse = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.7) * 0.48;
      }
    }
    this.reverb.buffer = impulse;
    const revFlt = this.ctx.createBiquadFilter();
    revFlt.type = "lowpass";
    revFlt.frequency.value = 2200;
    this.reverb.connect(revFlt);
    revFlt.connect(this.master);

    // Stereo horror tape delay
    this.delay = this.ctx.createDelay(1.0);
    this.delay.delayTime.value = 0.23;
    const fb = this.ctx.createGain();
    fb.gain.value = 0.42;
    const dFlt = this.ctx.createBiquadFilter();
    dFlt.type = "bandpass";
    dFlt.frequency.value = 1400;
    this.delay.connect(dFlt);
    dFlt.connect(fb);
    fb.connect(this.delay);
    dFlt.connect(this.reverb);

    this.startDrone();
    this.started = true;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.scheduler();
  }

  setTrack(trackId) {
    const id = this.tracks[trackId] ? trackId : 10;
    if (this.currentTrackId === id) return;
    this.currentTrackId = id;
    this.stepIndex = 0;
    const tr = this.tracks[id];
    if (this.ctx && this.droneOscs.length) {
      const now = this.ctx.currentTime;
      const f = tr.droneFreq;
      [f, f * 1.006, f * 1.5, f * 2.0].forEach((freq, i) => {
        if (this.droneOscs[i]) {
          this.droneOscs[i].frequency.setTargetAtTime(freq, now, 0.25);
        }
      });
    }
  }

  startDrone() {
    const t = this.ctx.currentTime;
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.01, t);
    this.droneGain.gain.linearRampToValueAtTime(0.20, t + 1.5);

    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneFilter.type = "lowpass";
    this.droneFilter.frequency.value = 140;
    this.droneFilter.Q.value = 3.5;

    const lfo = this.ctx.createOscillator();
    const lfoG = this.ctx.createGain();
    lfo.frequency.value = 0.16;
    lfoG.gain.value = 55;
    lfo.connect(lfoG);
    lfoG.connect(this.droneFilter.frequency);
    lfo.start();

    const base = this.tracks[this.currentTrackId].droneFreq;
    [base, base * 1.006, base * 1.5, base * 2.0].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx < 2 ? "sawtooth" : "triangle";
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = idx < 2 ? 0.34 : 0.14;
      osc.connect(g);
      g.connect(this.droneFilter);
      osc.start();
      this.droneOscs.push(osc);
    });

    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.master);
  }

  midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  scheduler() {
    if (!this.started) return;
    if (this.ctx && !this.paused && this.ctx.state === "running") {
      const tr = this.tracks[this.currentTrackId] || this.tracks[1];
      const stepDur = Math.max(0.095, tr.stepDur * (1 - this.tension * 0.12));
      while (this.nextNoteTime < this.ctx.currentTime + 0.16) {
        this.scheduleStep(tr, this.stepIndex, this.nextNoteTime, stepDur);
        this.nextNoteTime += stepDur;
        this.stepIndex++;
      }
    }
    setTimeout(() => this.scheduler(), 42);
  }

  scheduleStep(tr, step, time, dur) {
    const note = tr.melody[step % tr.melody.length];
    if (note !== null && note !== undefined) {
      this.playLeadVoice(tr.leadVoice, this.midiToFreq(note), time, dur);
    }

    if (step % 2 === 0) {
      const bNote = tr.bass[Math.floor(step / 2) % tr.bass.length];
      if (bNote) this.playBassVoice(tr.bassVoice, this.midiToFreq(bNote), time, dur * 1.9);
    }

    this.playPercussion(tr.perc, step, time);
  }

  playLeadVoice(voice, freq, time, dur) {
    const vol = 0.15 + this.tension * 0.06;
    if (voice === "celesta" || voice === "harbor_bell") {
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      o1.type = "sine";
      o2.type = "triangle";
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * (voice === "harbor_bell" ? 2.996 : 2.004), time);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, time + dur * 2.4);
      o1.connect(g);
      o2.connect(g);
      g.connect(this.reverb);
      g.connect(this.master);
      o1.start(time); o2.start(time);
      o1.stop(time + dur * 2.5); o2.stop(time + dur * 2.5);
    } else if (voice === "pizzicato") {
      const o = this.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(freq, time);
      const flt = this.ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(freq * 4, time);
      flt.frequency.exponentialRampToValueAtTime(freq * 0.9, time + 0.14);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * 1.2, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
      o.connect(flt); flt.connect(g);
      g.connect(this.reverb); g.connect(this.delay);
      o.start(time); o.stop(time + 0.2);
    } else if (voice === "synth_arp" || voice === "goblin_lead") {
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      o1.type = "sawtooth";
      o2.type = "square";
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 1.005, time);
      const flt = this.ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.Q.value = 4.2;
      flt.frequency.setValueAtTime(voice === "goblin_lead" ? 3200 : 2100, time);
      flt.frequency.exponentialRampToValueAtTime(480, time + dur * 1.2);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(vol * 0.85, time + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur * 1.25);
      o1.connect(flt); o2.connect(flt);
      flt.connect(g);
      g.connect(this.master); g.connect(this.reverb);
      o1.start(time); o2.start(time);
      o1.stop(time + dur * 1.3); o2.stop(time + dur * 1.3);
    } else if (voice === "pipe_organ") {
      [1, 2, 3].forEach((harm, idx) => {
        const o = this.ctx.createOscillator();
        o.type = idx === 1 ? "triangle" : "sine";
        o.frequency.setValueAtTime(freq * harm, time);
        const g = this.ctx.createGain();
        const hv = (vol * 0.72) / harm;
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(hv, time + 0.018);
        g.gain.exponentialRampToValueAtTime(0.001, time + dur * 1.5);
        o.connect(g);
        g.connect(this.reverb);
        g.connect(this.master);
        o.start(time);
        o.stop(time + dur * 1.55);
      });
    } else if (voice === "metallic_stab") {
      [1, 1.414, 2.73].forEach((ratio) => {
        const o = this.ctx.createOscillator();
        o.type = "square";
        o.frequency.setValueAtTime(freq * ratio, time);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol * 0.48, time);
        g.gain.exponentialRampToValueAtTime(0.0008, time + 0.24);
        o.connect(g);
        g.connect(this.reverb);
        o.start(time);
        o.stop(time + 0.26);
      });
    } else {
      // carpenter_piano default
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      o1.type = "triangle";
      o2.type = "sine";
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 2.002, time);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur * 1.35);
      o1.connect(g); o2.connect(g);
      g.connect(this.master); g.connect(this.reverb);
      o1.start(time); o2.start(time);
      o1.stop(time + dur * 1.4); o2.stop(time + dur * 1.4);
    }
  }

  playBassVoice(voice, freq, time, dur) {
    const vol = 0.22 + this.tension * 0.12;
    const osc = this.ctx.createOscillator();
    osc.type = voice === "warm_pad" ? "triangle" : "sawtooth";
    osc.frequency.setValueAtTime(freq, time);

    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.Q.value = voice === "saw_growl" ? 7.5 : 4.2;
    const mult = voice === "oberheim" ? 4.5 : (voice === "saw_growl" ? 9.5 : 6.8);
    flt.frequency.setValueAtTime(freq * mult, time);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.4, time + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(vol, time + (voice === "oberheim" ? 0.05 : 0.012));
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  playPercussion(perc, step, time) {
    if (perc === "none") return;

    if (perc === "whisper_heartbeat") {
      if (step % 4 === 0) this.playHeartbeat(time, 0.30);
      if (step % 32 === 12) this.playSlasherWhisper(time);
    } else if (perc === "boiler_clank") {
      if (step % 4 === 0) this.playHeartbeat(time, 0.28);
      if (step % 8 === 4) this.playMetallicHit(time, 620, 0.16);
    } else if (perc === "linndrum" || perc === "finale_drums") {
      if (step % 4 === 0) this.playKick80s(time, 0.42);
      if (step % 8 === 4) this.playGatedSnare(time, 0.26);
      if (perc === "finale_drums" && step % 2 === 1) this.playKick80s(time, 0.22);
    } else if (perc === "tick_heartbeat") {
      if (step % 5 === 0) this.playHeartbeat(time, 0.38);
      this.playHiHatTick(time, step % 5 === 0 ? 0.09 : 0.04);
    } else if (perc === "tribal_anvil") {
      if (step % 2 === 0) this.playHeartbeat(time, step % 4 === 0 ? 0.46 : 0.24);
      if (step % 8 === 6) this.playMetallicHit(time, 940, 0.22);
    } else if (perc === "clockwork") {
      this.playHiHatTick(time, step % 2 === 0 ? 0.09 : 0.045);
      if (step % 8 === 0) this.playHeartbeat(time, 0.32);
    } else if (perc === "steam_industrial") {
      if (step % 4 === 0) this.playKick80s(time, 0.45);
      if (step % 4 === 2) this.playSteamHiss(time, 0.18);
    }
  }

  playKick80s(time, vol) {
    const o = this.ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(125, time);
    o.frequency.exponentialRampToValueAtTime(36, time + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.17);
    o.connect(g); g.connect(this.master);
    o.start(time); o.stop(time + 0.18);
  }

  playGatedSnare(time, vol) {
    const len = Math.floor(this.ctx.sampleRate * 0.18);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (i < len * 0.72 ? 1 : (1 - i / len) * 3);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = 1350;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    src.connect(flt); flt.connect(g);
    g.connect(this.master); g.connect(this.reverb);
    src.start(time);
  }

  playHiHatTick(time, vol) {
    const len = Math.floor(this.ctx.sampleRate * 0.035);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "highpass";
    flt.frequency.value = 5500;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(time);
  }

  playSteamHiss(time, vol) {
    const len = Math.floor(this.ctx.sampleRate * 0.16);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "highpass";
    flt.frequency.value = 2600;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(flt); flt.connect(g); g.connect(this.reverb);
    src.start(time);
  }

  playMetallicHit(time, baseFreq, vol) {
    [baseFreq, baseFreq * 1.47, baseFreq * 2.19].forEach((f) => {
      const o = this.ctx.createOscillator();
      o.type = "square";
      o.frequency.setValueAtTime(f, time);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * 0.35, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.32);
      o.connect(g); g.connect(this.reverb);
      o.start(time); o.stop(time + 0.34);
    });
  }

  playHeartbeat(time, vol) {
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(76, time);
    osc.frequency.exponentialRampToValueAtTime(32, time + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(g); g.connect(this.master);
    osc.start(time); osc.stop(time + 0.2);
  }

  playSlasherWhisper(time) {
    const bufSize = Math.floor(this.ctx.sampleRate * 0.13);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    [0, 0.68].forEach((offset, idx) => {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = idx === 0 ? 2450 : 920;
      flt.Q.value = 4.5;
      const g = this.ctx.createGain();
      g.gain.value = 0.26;
      src.connect(flt); flt.connect(g); g.connect(this.delay);
      src.start(time + offset);
    });
  }

  // --- Spatial & Gameplay Sound Effects ---
  sfxSwipe() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.08);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.1);
  }

  sfxTurn() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [330, 495].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, t + i * 0.04);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.22, t + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.04 + 0.16);
      o.connect(g); g.connect(this.reverb);
      o.start(t + i * 0.04); o.stop(t + i * 0.04 + 0.18);
    });
  }

  sfxJump() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(165, t);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.15);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.18);
  }

  sfxSlide() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this.playSteamHiss(t, 0.24);
  }

  sfxChainsaw() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(74, t);
    osc.frequency.linearRampToValueAtTime(142, t + 0.2);
    osc.frequency.linearRampToValueAtTime(88, t + 0.5);
    const flt = this.ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = 430;
    flt.Q.value = 2.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
    osc.connect(flt); flt.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.55);
  }

  sfxBladeScrape() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [2200, 2680, 3180].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + 0.22);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.048, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
      osc.connect(g); g.connect(this.reverb);
      osc.start(t); osc.stop(t + 0.25);
    });
  }

  sfxCarHorn() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [311.13, 392.0].forEach((f) => {
      const o = this.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, t);
      o.frequency.linearRampToValueAtTime(f * 0.94, t + 0.42);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
      o.connect(g); g.connect(this.reverb);
      o.start(t); o.stop(t + 0.45);
    });
  }

  sfxPickup() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [659.25, 987.77].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t + i * 0.055);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, t + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.22);
      osc.connect(g); g.connect(this.reverb);
      osc.start(t + i * 0.055); osc.stop(t + i * 0.055 + 0.24);
    });
  }

  sfxThunder() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 1.3);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(360, t);
    flt.frequency.exponentialRampToValueAtTime(80, t + 1.2);
    const g = this.ctx.createGain();
    g.gain.value = 0.55;
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t);
  }

  sfxSlasherHit(fatal = false) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const dur = fatal ? 1.15 : 0.45;
    [932.33, 987.77, 1318.5, 1396.9].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * 0.91, t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(this.master); g.connect(this.reverb);
      osc.start(t); osc.stop(t + dur + 0.05);
    });
    this.playHeartbeat(t, 0.85);
  }

  sfxLevelClear() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      this.playLeadVoice("celesta", f, t + idx * 0.1, 0.4);
    });
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.84, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  pause() {
    this.paused = true;
    if (this.ctx && this.ctx.state === "running") this.ctx.suspend();
  }

  resume() {
    this.paused = false;
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }
}
