/* Alton Towers - Ride Rescue :: animated map canvas effects */
'use strict';

(function () {
  const W = 1600;
  const H = 791;

  let canvas = null;
  let ctx = null;
  let dpr = 1;
  let cw = 0;
  let ch = 0;
  let enabled = false;
  let time = 0;
  let motes = [];
  let particles = [];
  let fogs = [];
  let fxMap = new Map();
  let sprites = {};

  function makePuff(r, g, b, size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    const grad = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, `rgba(${r},${g},${b},0.85)`);
    grad.addColorStop(0.45, `rgba(${r},${g},${b},0.42)`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = grad;
    x.fillRect(0, 0, size, size);
    return c;
  }

  function makeDot(color) {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d');
    const grad = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = grad;
    x.fillRect(0, 0, 32, 32);
    return c;
  }

  function buildSprites() {
    sprites.puffWhite = makePuff(235, 240, 248, 96);
    sprites.puffGray = makePuff(120, 128, 140, 96);
    sprites.puffDark = makePuff(38, 40, 48, 96);
    sprites.puffFire = makePuff(255, 120, 40, 96);
    sprites.dotRed = makeDot('#ff3348');
    sprites.dotBlue = makeDot('#2f8cff');
    sprites.dotAmber = makeDot('#ffb020');
    sprites.dotGreen = makeDot('#3ee08a');
    sprites.dotGold = makeDot('#ffd76a');
    sprites.dotWater = makeDot('#7fd0ff');
    sprites.dotEmber = makeDot('#ff8a2a');
  }

  function init(c) {
    canvas = c;
    ctx = canvas.getContext('2d');
    buildSprites();
    resize();
    for (let i = 0; i < 26; i++) motes.push(newMote(true));
    for (let i = 0; i < 5; i++) {
      fogs.push({
        x: Math.random() * W, y: 80 + Math.random() * (H - 160),
        vx: 4 + Math.random() * 7, size: 420 + Math.random() * 380,
        alpha: 0.045 + Math.random() * 0.05
      });
    }
  }

  function newMote(anywhere) {
    return {
      x: anywhere ? Math.random() * W : -20,
      y: Math.random() * H,
      vx: 6 + Math.random() * 14,
      vy: -3 + Math.random() * 6,
      size: 1.2 + Math.random() * 2.2,
      alpha: 0.12 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2
    };
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    cw = Math.max(1, r.width);
    ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }

  function setEnabled(v) { enabled = !!v; }

  /* list: [{uid, rideId, x, y, state, severity}] ; x,y are percentages */
  function setIncidents(list) {
    const keep = new Set();
    for (const inc of list) {
      keep.add(inc.uid);
      let e = fxMap.get(inc.uid);
      if (!e) {
        e = { uid: inc.uid, acc: Math.random() * 0.2, acc2: 0 };
        fxMap.set(inc.uid, e);
      }
      e.rideId = inc.rideId;
      e.x = (inc.x / 100) * W;
      e.y = (inc.y / 100) * H;
      e.state = inc.state;
      e.severity = inc.severity;
    }
    for (const uid of Array.from(fxMap.keys())) if (!keep.has(uid)) fxMap.delete(uid);
  }

  function add(p) {
    particles.push(p);
    if (particles.length > 420) {
      // Drop the oldest ambient particle, never a burst.
      const idx = particles.findIndex((q) => q.kind !== 'burst');
      particles.splice(idx >= 0 ? idx : 0, 1);
    }
  }

  function smoke(x, y, color, size, life, alpha, vx, vy) {
    add({
      kind: 'smoke', x, y, vx: vx || (Math.random() - 0.5) * 10, vy: vy == null ? -(14 + Math.random() * 18) : vy,
      life: 0, maxLife: life || (1.6 + Math.random() * 1.2), size: size || (22 + Math.random() * 18),
      grow: 20, alpha: alpha == null ? 0.34 : alpha, sprite: color, rot: Math.random() * 6.28
    });
  }

  function dot(x, y, vx, vy, life, size, sprite, grav, alpha) {
    add({
      kind: 'dot', x, y, vx, vy, life: 0, maxLife: life, size, sprite,
      grav: grav || 0, alpha: alpha == null ? 1 : alpha
    });
  }

  function burst(xPct, yPct, type) {
    const x = (xPct / 100) * W;
    const y = (yPct / 100) * H;
    const specs = {
      success: { sprites: ['dotGreen', 'dotGold', 'dotGreen'], count: 26, speed: 90, life: 1.1 },
      fail: { sprites: ['dotRed', 'dotAmber', 'dotRed'], count: 22, speed: 70, life: 0.9 },
      rank: { sprites: ['dotGold', 'dotGreen', 'dotBlue', 'dotAmber'], count: 46, speed: 130, life: 1.6 },
      service: { sprites: ['dotRed', 'dotBlue'], count: 14, speed: 60, life: 0.9 }
    };
    const s = specs[type] || specs.success;
    for (let i = 0; i < s.count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = s.speed * (0.3 + Math.random() * 0.9);
      add({
        kind: 'burst', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 25,
        life: 0, maxLife: s.life * (0.6 + Math.random() * 0.7),
        size: 5 + Math.random() * 7, sprite: s.sprites[i % s.sprites.length], grav: 110, alpha: 1, rot: Math.random() * 6.28
      });
    }
    // soft ring
    add({ kind: 'ring', x, y, life: 0, maxLife: 0.7, size: 16, grow: 170, alpha: 0.65,
      color: type === 'fail' ? '255,80,90' : type === 'rank' ? '255,210,90' : '80,235,150' });
  }

  function step(dt) {
    if (!enabled) return;
    time += dt;

    for (const m of motes) {
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.x > W + 20) Object.assign(m, newMote(false));
    }
    for (const f of fogs) {
      f.x += f.vx * dt;
      if (f.x > W + f.size) { f.x = -f.size; f.y = 80 + Math.random() * (H - 160); }
    }

    for (const e of fxMap.values()) {
      const crit = e.state === 'critical';
      const working = e.state === 'working';
      const water = e.rideId === 'congo-river-rapids';
      const wooden = e.rideId === 'wicker-man';
      const rate = crit ? 0.075 : working ? 0.26 : 0.2;
      e.acc += dt;
      while (e.acc > rate) {
        e.acc -= rate;
        const jx = (Math.random() - 0.5) * 26;
        const jy = (Math.random() - 0.5) * 18;
        if (water) {
          for (let i = 0; i < 3; i++) {
            dot(e.x + jx, e.y + jy, (Math.random() - 0.5) * 70, -60 - Math.random() * 80, 0.8 + Math.random() * 0.5, 7 + Math.random() * 7, 'dotWater', 200, 0.85);
          }
        } else if (working) {
          smoke(e.x + jx, e.y + jy, 'puffWhite', 18 + Math.random() * 14, 1.1 + Math.random() * 0.6, 0.24);
        } else if (crit) {
          smoke(e.x + jx, e.y + jy, wooden ? 'puffDark' : 'puffGray', 26 + Math.random() * 22, 1.8 + Math.random() * 1.2, 0.42);
          if (wooden || Math.random() < 0.5) {
            smoke(e.x + jx, e.y + jy, 'puffFire', 18 + Math.random() * 16, 0.7 + Math.random() * 0.5, 0.42, (Math.random() - 0.5) * 20, -40 - Math.random() * 30);
          }
          for (let i = 0; i < 2; i++) {
            dot(e.x + jx, e.y + jy, (Math.random() - 0.5) * 60, -50 - Math.random() * 70, 0.6 + Math.random() * 0.7, 5 + Math.random() * 5, 'dotEmber', 60, 0.95);
          }
        } else {
          smoke(e.x + jx, e.y + jy, 'puffGray', 18 + Math.random() * 16, 1.7 + Math.random() * 1.1, 0.3);
          if (Math.random() < 0.55) {
            dot(e.x + jx, e.y + jy, (Math.random() - 0.5) * 55, -30 - Math.random() * 45, 0.5 + Math.random() * 0.5, 4 + Math.random() * 4, 'dotAmber', 20, 0.9);
          }
        }
      }
      if (crit) {
        e.acc2 += dt;
        while (e.acc2 > 0.22) {
          e.acc2 -= 0.22;
          const a = Math.random() * Math.PI * 2;
          dot(e.x, e.y, Math.cos(a) * 85, Math.sin(a) * 60, 0.45, 6 + Math.random() * 5, Math.random() < 0.5 ? 'dotRed' : 'dotBlue', 0, 0.85);
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
      if (p.kind === 'smoke') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.size += p.grow * dt; p.rot += dt * 0.3;
      } else if (p.kind === 'dot' || p.kind === 'burst') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt;
        if (p.kind === 'burst') { p.vx *= (1 - 1.4 * dt); p.rot += dt * 4; }
      } else if (p.kind === 'ring') {
        p.size += p.grow * dt;
      }
    }
  }

  function render() {
    if (!canvas || !ctx) return;
    const sx = cw / W;
    const sy = ch / H;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    if (!enabled) return;
    ctx.setTransform(dpr * sx, 0, 0, dpr * sy, 0, 0);

    // Fog banks.
    ctx.globalCompositeOperation = 'source-over';
    for (const f of fogs) {
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(sprites.puffWhite, f.x - f.size / 2, f.y - f.size * 0.32, f.size, f.size * 0.64);
    }
    ctx.globalAlpha = 1;

    // Glows and emergency strobes at active incidents.
    ctx.globalCompositeOperation = 'lighter';
    for (const e of fxMap.values()) {
      const crit = e.state === 'critical';
      if (crit) {
        const phase = Math.floor(time * 2.4) % 2;
        const col = phase === 0 ? sprites.dotRed : sprites.dotBlue;
        ctx.globalAlpha = 0.42 + 0.12 * Math.sin(time * 14);
        ctx.drawImage(col, e.x - 95, e.y - 95, 190, 190);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(col, e.x - 26, e.y - 26, 52, 52);
      } else {
        const col = e.state === 'working' ? sprites.dotBlue : sprites.dotAmber;
        ctx.globalAlpha = 0.25 + 0.1 * Math.sin(time * 5 + e.x);
        ctx.drawImage(col, e.x - 55, e.y - 55, 110, 110);
        ctx.globalAlpha = 0.75;
        ctx.drawImage(col, e.x - 14, e.y - 14, 28, 28);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // Smoke and soft particles first.
    for (const p of particles) {
      if (p.kind !== 'smoke') continue;
      const t = p.life / p.maxLife;
      const a = p.alpha * (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
      if (a <= 0) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      const s = sprites[p.sprite] || sprites.puffGray;
      const half = p.size;
      ctx.drawImage(s, p.x - half, p.y - half, half * 2, half * 2);
    }
    ctx.globalAlpha = 1;

    // Motes.
    ctx.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(time * 1.3 + m.phase));
      ctx.drawImage(sprites.dotGold, m.x - m.size * 2, m.y - m.size * 2, m.size * 4, m.size * 4);
    }

    // Sparks, water, embers and bursts.
    for (const p of particles) {
      const t = p.life / p.maxLife;
      if (p.kind === 'dot' || p.kind === 'burst') {
        const a = p.alpha * (1 - t * t);
        if (a <= 0) continue;
        ctx.globalAlpha = Math.max(0, Math.min(1, a));
        const s = sprites[p.sprite] || sprites.dotGold;
        const size = p.size * (p.kind === 'burst' ? (1 - t * 0.4) : 1) * 2;
        ctx.drawImage(s, p.x - size, p.y - size, size * 2, size * 2);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const p of particles) {
      if (p.kind !== 'ring') continue;
      const t = p.life / p.maxLife;
      ctx.globalAlpha = (1 - t) * p.alpha;
      ctx.strokeStyle = `rgb(${p.color})`;
      ctx.lineWidth = 4 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  window.OPM = window.OPM || {};
  window.OPM.FX = {
    init, resize, setEnabled, setIncidents, burst, step, render,
    clearBursts() { particles = particles.filter((p) => p.kind !== 'burst' && p.kind !== 'ring'); }
  };
})();
