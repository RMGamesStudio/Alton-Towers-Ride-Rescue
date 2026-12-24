/* Alton Towers - Ride Rescue :: live synth sound engine (no audio files) */
'use strict';

(function () {
  let ctx = null;
  let master = null;
  let sfxBus = null;
  let ambBus = null;
  let tensionBus = null;
  let pumpGain = null;
  let muted = false;
  let ambStarted = false;
  let noiseBuffer = null;

  function safe(fn) {
    try { fn(); } catch (e) { /* audio must never break the game */ }
  }

  function makeNoiseBuffer() {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    return buf;
  }

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.2;
    master.connect(comp);
    comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.85; sfxBus.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = 0.9; ambBus.connect(master);
    tensionBus = ctx.createGain(); tensionBus.gain.value = 0; tensionBus.connect(master);
    noiseBuffer = makeNoiseBuffer();
    return true;
  }

  function resume() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function tone(freq, dur, opts) {
    if (!ctx) return;
    opts = opts || {};
    const t0 = ctx.currentTime + (opts.when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
    const peak = (opts.gain == null ? 0.12 : opts.gain);
    const atk = opts.attack == null ? 0.008 : opts.attack;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(dur, atk + 0.02));
    let node = osc;
    if (opts.lowpass) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = opts.lowpass;
      node.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(opts.bus || sfxBus);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, opts) {
    if (!ctx || !noiseBuffer) return;
    opts = opts || {};
    const t0 = ctx.currentTime + (opts.when || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = opts.filter || 'bandpass';
    f.frequency.value = opts.freq || 1400;
    f.Q.value = opts.q || 0.8;
    const g = ctx.createGain();
    const peak = opts.gain == null ? 0.08 : opts.gain;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + (opts.attack == null ? 0.01 : opts.attack));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(dur, 0.03));
    src.connect(f); f.connect(g); g.connect(opts.bus || sfxBus);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  const BANK = {
    ui() { tone(560, 0.06, { type: 'triangle', gain: 0.07 }); },
    hover() { tone(900, 0.025, { type: 'sine', gain: 0.025 }); },
    open() { tone(420, 0.09, { type: 'triangle', gain: 0.08 }); tone(630, 0.12, { type: 'triangle', gain: 0.07, when: 0.07 }); },
    close() { tone(520, 0.08, { type: 'triangle', gain: 0.06 }); tone(340, 0.1, { type: 'triangle', gain: 0.06, when: 0.06 }); },
    ok() { tone(660, 0.09, { type: 'triangle', gain: 0.1 }); tone(880, 0.12, { type: 'triangle', gain: 0.1, when: 0.07 }); },
    good() { tone(660, 0.08, { type: 'triangle', gain: 0.08 }); tone(990, 0.13, { type: 'triangle', gain: 0.08, when: 0.06 }); },
    error() {
      tone(190, 0.16, { type: 'sawtooth', gain: 0.11, to: 120, lowpass: 900 });
      tone(150, 0.2, { type: 'square', gain: 0.05, to: 95, when: 0.12, lowpass: 700 });
    },
    alarm() {
      for (let i = 0; i < 3; i++) {
        tone(880, 0.09, { type: 'square', gain: 0.055, when: i * 0.22, lowpass: 2200 });
        tone(660, 0.09, { type: 'square', gain: 0.055, when: i * 0.22 + 0.11, lowpass: 2200 });
      }
    },
    critical() {
      for (let i = 0; i < 3; i++) {
        tone(520, 0.26, { type: 'sawtooth', gain: 0.075, to: 760, when: i * 0.52, lowpass: 1600 });
        tone(760, 0.26, { type: 'sawtooth', gain: 0.075, to: 520, when: i * 0.52 + 0.26, lowpass: 1600 });
      }
    },
    radio() {
      noise(0.11, { gain: 0.06, freq: 2100, q: 1.2 });
      tone(1400, 0.035, { type: 'square', gain: 0.035, when: 0.02, lowpass: 3000 });
      tone(900, 0.04, { type: 'square', gain: 0.03, when: 0.09, lowpass: 2500 });
    },
    accept() { tone(392, 0.1, { type: 'triangle', gain: 0.09 }); tone(523, 0.1, { type: 'triangle', gain: 0.09, when: 0.08 }); tone(659, 0.16, { type: 'triangle', gain: 0.09, when: 0.16 }); },
    switch() { tone(240, 0.045, { type: 'square', gain: 0.07, lowpass: 1500 }); noise(0.03, { gain: 0.04, freq: 3000 }); },
    ratchet() { noise(0.045, { gain: 0.07, freq: 2600, q: 2 }); tone(180, 0.03, { type: 'square', gain: 0.04, lowpass: 800 }); },
    tick() { tone(1040, 0.05, { type: 'square', gain: 0.045, lowpass: 2500 }); },
    step() { tone(700, 0.07, { type: 'triangle', gain: 0.07, to: 1000 }); },
    bolt() { noise(0.04, { gain: 0.06, freq: 3200, q: 2.5 }); tone(300, 0.035, { type: 'square', gain: 0.03, to: 220, lowpass: 1000 }); },
    success() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.28, { type: 'triangle', gain: 0.11, when: i * 0.085 }));
      tone(1568, 0.5, { type: 'sine', gain: 0.06, when: 0.34 });
      noise(0.35, { gain: 0.025, freq: 5200, q: 0.6, when: 0.34 });
    },
    fail() {
      tone(330, 0.28, { type: 'sawtooth', gain: 0.1, to: 150, lowpass: 1100 });
      tone(247, 0.34, { type: 'square', gain: 0.055, to: 110, when: 0.14, lowpass: 800 });
      tone(87, 0.6, { type: 'sine', gain: 0.12, when: 0.1 });
    },
    rankup() {
      [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(f, 0.32, { type: 'triangle', gain: 0.11, when: i * 0.095 });
        tone(f / 2, 0.32, { type: 'sine', gain: 0.05, when: i * 0.095 });
      });
      [1318.5, 1568, 2093].forEach((f, i) => tone(f, 0.5, { type: 'sine', gain: 0.05, when: 0.62 + i * 0.06 }));
      noise(0.6, { gain: 0.03, freq: 6000, q: 0.5, when: 0.6 });
    },
    over() {
      tone(196, 0.9, { type: 'sawtooth', gain: 0.09, to: 98, lowpass: 600 });
      tone(146.8, 1.1, { type: 'triangle', gain: 0.1, to: 73.4, when: 0.25, lowpass: 700 });
      tone(98, 1.2, { type: 'sine', gain: 0.16, when: 0.4 });
      noise(0.9, { gain: 0.04, freq: 420, filter: 'lowpass', when: 0.2 });
    },
    shiftend() {
      [523.25, 659.25, 783.99].forEach((f, i) => tone(f, 0.35, { type: 'sine', gain: 0.08, when: i * 0.13 }));
      tone(392, 0.5, { type: 'triangle', gain: 0.08, when: 0.4 });
    },
    emergency() {
      tone(440, 0.18, { type: 'square', gain: 0.06, lowpass: 1800 });
      tone(660, 0.18, { type: 'square', gain: 0.06, when: 0.2, lowpass: 1800 });
      tone(880, 0.25, { type: 'square', gain: 0.06, when: 0.4, lowpass: 2000 });
      noise(0.2, { gain: 0.04, freq: 1900, when: 0.05 });
    }
  };

  function play(name) {
    if (!init()) return;
    resume();
    const fn = BANK[name];
    if (fn) safe(fn);
  }

  function startAmbience() {
    if (!init() || ambStarted) return;
    ambStarted = true;
    // Low park hum: filtered noise plus two quiet oscillators.
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 320;
    const g = ctx.createGain();
    g.gain.value = 0.055;
    src.connect(f); f.connect(g); g.connect(ambBus);
    src.start();

    const o1 = ctx.createOscillator();
    o1.type = 'sine'; o1.frequency.value = 55;
    const g1 = ctx.createGain(); g1.gain.value = 0.018;
    o1.connect(g1); g1.connect(ambBus); o1.start();
    const o2 = ctx.createOscillator();
    o2.type = 'triangle'; o2.frequency.value = 82.5;
    const g2 = ctx.createGain(); g2.gain.value = 0.009;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.006;
    lfo.connect(lfoGain); lfoGain.connect(g2.gain); lfo.start();
    o2.connect(g2); g2.connect(ambBus); o2.start();

    // Tension pulse (played under alarms when a critical incident is open).
    const pulse = ctx.createOscillator();
    pulse.type = 'sine'; pulse.frequency.value = 48;
    const pulseGain = ctx.createGain(); pulseGain.gain.value = 0.028;
    const pulseLfo = ctx.createOscillator(); pulseLfo.frequency.value = 1.55;
    const pulseDepth = ctx.createGain(); pulseDepth.gain.value = 0.026;
    pulseLfo.connect(pulseDepth); pulseDepth.connect(pulseGain.gain); pulseLfo.start();
    pulse.connect(pulseGain); pulseGain.connect(tensionBus); pulse.start();

    // Pump loop for hold steps.
    const ps = ctx.createBufferSource(); ps.buffer = noiseBuffer; ps.loop = true;
    const pf = ctx.createBiquadFilter(); pf.type = 'bandpass'; pf.frequency.value = 520; pf.Q.value = 1.1;
    pumpGain = ctx.createGain(); pumpGain.gain.value = 0;
    ps.connect(pf); pf.connect(pumpGain); pumpGain.connect(sfxBus); ps.start();
  }

  function setTension(level) {
    if (!ctx || !tensionBus) return;
    const t = ctx.currentTime;
    tensionBus.gain.cancelScheduledValues(t);
    tensionBus.gain.setTargetAtTime(level > 0 ? 1 : 0, t, 0.25);
  }

  function pump(on) {
    if (!ctx || !pumpGain) return;
    const t = ctx.currentTime;
    pumpGain.gain.cancelScheduledValues(t);
    pumpGain.gain.setTargetAtTime(on ? 0.12 : 0, t, 0.03);
  }

  function setMuted(value) {
    muted = !!value;
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(muted ? 0 : 0.8, t, 0.03);
    if (!muted) resume();
  }

  window.OPM = window.OPM || {};
  window.OPM.Sound = {
    init, resume, play, startAmbience, setTension, pump, setMuted,
    isMuted() { return muted; },
    debugState() {
      return {
        hasCtx: !!ctx, state: ctx ? ctx.state : 'none', muted, ambStarted,
        masterGain: master ? Number(master.gain.value.toFixed(3)) : null
      };
    }
  };
})();
