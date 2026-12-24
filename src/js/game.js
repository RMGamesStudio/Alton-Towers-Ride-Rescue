/* Alton Towers - Ride Rescue :: main game logic, UI and loop */
'use strict';

(function () {
  const D = OPM.DATA;
  const S = OPM.Sound;
  const Save = OPM.Save;
  const FX = OPM.FX;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pad2 = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtClock = (mins) => {
    const m = Math.max(0, Math.floor(mins));
    return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60);
  };
  const fmtSec = (sec) => {
    const s = Math.max(0, Math.ceil(sec));
    return Math.floor(s / 60) + ':' + pad2(s % 60);
  };
  const initialsOf = (name) => {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const isTimed = () => !!(save && save.mode === 'timed');
  const maxXpFor = (sev, timed) => sev.baseXp + (timed ? Math.round(sev.baseXp * 0.25) : 0) + Math.round(sev.baseXp * 0.1);

  const BADGE_COLORS = ['#f2b632', '#4fb3ff', '#35d07f', '#ff7a4f', '#b58cff', '#ff6fa5'];
  const ICONS = { info: 'i', success: '✓', warn: '!', danger: '!', rank: '★' };

  let save = null;
  let uidCounter = 0;
  let radioEntries = [];
  let lastTint = -1;

  const state = {
    screen: 'title',
    modal: null,
    paused: false,
    muted: false,
    shift: null,
    activeJob: null,
    panel: null,
    jobToken: 0,
    hold: null,
    multiSel: new Set(),
    switches: [],
    codeProgress: 0,
    boltsTight: new Set(),
    stepTimeouts: [],
    uiAcc: 0,
    newColor: BADGE_COLORS[0],
    newMode: 'relaxed',
    lastResultMeta: null
  };

  /* =========================================================
     BOOT + TITLE
     ========================================================= */
  async function boot() {
    save = await Save.load();
    if (save) normalizeProfile(save);
    state.muted = !!(save && save.muted);
    S.setMuted(state.muted);
    FX.init($('#fx-canvas'));
    setupMarkers();
    bindTitleEvents();
    bindGlobalEvents();
    renderTitle();
    const info = window.nativeSave ? await window.nativeSave.info() : null;
    const ver = info && info.version ? 'v' + info.version : 'v1.0.0';
    $('#title-version').textContent = ver + ' · FAN EDITION';
    requestAnimationFrame(loop);
  }

  function normalizeProfile(p) {
    p.xp = Math.max(0, Number(p.xp) || 0);
    p.rank = D.rankForXp(p.xp);
    p.marks = clamp(Number(p.marks) || 0, 0, D.MARKS_FIRED);
    p.day = Math.max(1, Number(p.day) || 1);
    p.status = p.status === 'fired' || p.status === 'arrested' ? p.status : 'active';
    p.color = BADGE_COLORS.includes(p.color) ? p.color : BADGE_COLORS[0];
    p.name = String(p.name || 'Mechanic').slice(0, 20);
    p.stats = Object.assign({ fixed: 0, perfect: 0, failed: 0, missed: 0, criticalFixed: 0, shifts: 0, xpTotal: 0, bestJob: 0 }, p.stats || {});
    p.endedReason = p.endedReason || '';
    p.endedDay = p.endedDay || 0;
    p.muted = !!p.muted;
    p.mode = p.mode === 'timed' ? 'timed' : 'relaxed';
  }

  function showScreen(name) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === 'screen-' + name));
    state.screen = name;
  }

  function saveCardHtml(p) {
    const r = D.RANKS[D.rankForXp(p.xp)];
    const st = p.status || 'active';
    const stamp = st === 'active' ? 'ON DUTY' : st === 'fired' ? 'FIRED' : 'ARRESTED';
    const meta = st === 'active'
      ? `<span>Day ${p.day}</span><span>${p.xp} XP</span><span>${p.marks}/3 marks</span><span>${p.stats.fixed} jobs fixed</span>`
      : `<span>Career ended on Day ${p.endedDay || p.day}</span><span>${p.xp} XP</span><span>${p.stats.fixed} jobs fixed</span>`;
    return `<div class="sc-avatar" style="background:${p.color}">${esc(initialsOf(p.name))}</div>
      <div class="sc-body">
        <div class="sc-name">${esc(p.name)} <span class="sc-rank" style="background:${r.color}22;color:${r.color};border:1px solid ${r.color}66">${esc(r.name)}</span></div>
        <div class="sc-meta">${meta}</div>
      </div>
      <div class="sc-status ${st}">${stamp}</div>`;
  }

  function renderTitle() {
    const cont = $('#btn-continue');
    const newBtn = $('#btn-new');
    const card = $('#title-savecard');
    card.innerHTML = '';
    card.classList.remove('hidden');
    cont.classList.remove('hidden');

    if (save && save.status === 'active') {
      cont.textContent = 'Continue — Day ' + save.day;
      newBtn.textContent = 'New Career';
      newBtn.classList.remove('btn-primary');
      newBtn.classList.add('btn-ghost');
      card.innerHTML = saveCardHtml(save);
    } else if (save) {
      cont.classList.add('hidden');
      newBtn.textContent = 'Start New Career';
      newBtn.classList.add('btn-primary');
      newBtn.classList.remove('btn-ghost');
      card.innerHTML = saveCardHtml(save);
    } else {
      cont.classList.add('hidden');
      newBtn.textContent = 'Start Career';
      newBtn.classList.add('btn-primary');
      newBtn.classList.remove('btn-ghost');
      card.classList.add('hidden');
    }
  }

  function bindTitleEvents() {
    $('#btn-continue').addEventListener('click', () => {
      S.play('ui');
      if (save && save.status === 'active') enterGame();
    });
    $('#btn-new').addEventListener('click', () => {
      S.play('ui');
      if (save) {
        openConfirm({
          kicker: 'NEW CAREER',
          title: 'Start a new career?',
          text: save.status === 'active'
            ? 'Your current mechanic profile will be replaced when you begin the new career. Closing the next screen keeps your old save.'
            : 'This will replace the closed case file when you begin the new career.',
          confirmLabel: 'Continue to New Career',
          onConfirm: () => { openProfileModal(); }
        });
      } else {
        openProfileModal();
      }
    });
    $('#btn-howto-title').addEventListener('click', () => { S.play('ui'); openHowTo(false); });
  }

  /* =========================================================
     MODALS: how to play, pause, confirm, profile creation
     ========================================================= */
  function mountModal(html) {
    $('#modal-root').innerHTML = html;
  }

  function closeModal() {
    if (state.modal === 'summary' || state.modal === 'over') return;
    $('#modal-root').innerHTML = '';
    state.modal = null;
    state.paused = false;
    abortHold();
  }

  function openConfirm(opts) {
    state.modal = 'confirm';
    mountModal(`<div class="modal-back" data-back>
      <div class="modal">
        <button class="modal-close" data-close aria-label="Close">✕</button>
        <div class="modal-kicker">${esc(opts.kicker || 'CONFIRM')}</div>
        <h2>${esc(opts.title)}</h2>
        <p class="sub">${esc(opts.text)}</p>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close>Cancel</button>
          <button class="btn ${opts.danger ? 'btn-danger' : 'btn-primary'}" data-confirm>${esc(opts.confirmLabel || 'Confirm')}</button>
        </div>
      </div>
    </div>`);
    $('[data-confirm]').addEventListener('click', async () => {
      S.play('ui');
      const fn = opts.onConfirm;
      $('#modal-root').innerHTML = '';
      state.modal = null;
      if (fn) await fn();
    });
    $$('[data-close]').forEach((b) => b.addEventListener('click', () => { S.play('close'); closeModal(); }));
  }

  function openProfileModal() {
    state.modal = 'profile';
    state.newColor = BADGE_COLORS[randInt(0, BADGE_COLORS.length - 1)];
    state.newMode = 'relaxed';
    mountModal(`<div class="modal-back" data-back>
      <div class="modal">
        <button class="modal-close" data-close aria-label="Close">✕</button>
        <div class="modal-kicker">NEW CAREER · DAY 1</div>
        <h2>Create your mechanic</h2>
        <p class="sub">Your profile is saved on this PC. If you are fired or arrested, that save is over.</p>
        <div class="profile-row">
          <div class="profile-preview" id="pf-preview" style="background:${state.newColor}">Me</div>
          <div class="profile-fields">
            <label class="field-label" for="pf-name">Mechanic name</label>
            <input class="name-input" id="pf-name" type="text" maxlength="18" placeholder="e.g. Alex Carter" autocomplete="off" spellcheck="false">
          </div>
        </div>
        <label class="field-label">Badge colour</label>
        <div class="swatches" id="pf-swatches">
          ${BADGE_COLORS.map((c) => `<button class="swatch ${c === state.newColor ? 'selected' : ''}" data-color="${c}" style="background:${c}" aria-label="Badge colour ${c}"></button>`).join('')}
        </div>
        <label class="field-label">Shift style</label>
        <div class="mode-row" id="pf-modes">
          <button type="button" class="mode-opt selected" data-mode="relaxed"><b>Relaxed</b><span>No countdowns. Take your time on every repair. You can switch later in Pause.</span></button>
          <button type="button" class="mode-opt" data-mode="timed"><b>Timed</b><span>Response and job deadlines, speed bonuses, and missed jobs cost a penalty mark.</span></button>
        </div>
        <div class="error-text" id="pf-error"></div>
        <div class="profile-notes">
          <span><b>▸</b> Start as a Trainee. You can only respond to Minor faults.</span>
          <span><b>▸</b> Earn XP to reach Technician (90), Senior Technician (250) and Incident Lead (520).</span>
          <span><b>▸</b> Three penalty marks and you are fired. Fail a critical incident and you are arrested.</span>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close>Cancel</button>
          <button class="btn btn-primary" id="pf-begin">Begin Day 1</button>
        </div>
      </div>
    </div>`);

    const nameInput = $('#pf-name');
    const preview = $('#pf-preview');
    const err = $('#pf-error');
    const updatePreview = () => {
      const v = nameInput.value.trim();
      preview.textContent = v ? initialsOf(v) : 'Me';
      preview.style.background = state.newColor;
    };
    nameInput.addEventListener('input', () => { err.textContent = ''; updatePreview(); });
    $$('#pf-swatches .swatch').forEach((sw) => sw.addEventListener('click', () => {
      state.newColor = sw.dataset.color;
      $$('#pf-swatches .swatch').forEach((x) => x.classList.toggle('selected', x === sw));
      updatePreview();
      S.play('ui');
    }));
    $$('#pf-modes .mode-opt').forEach((btn) => btn.addEventListener('click', () => {
      state.newMode = btn.dataset.mode;
      $$('#pf-modes .mode-opt').forEach((x) => x.classList.toggle('selected', x === btn));
      S.play('ui');
    }));
    $$('[data-close]').forEach((b) => b.addEventListener('click', () => { S.play('close'); closeModal(); }));
    const begin = async () => {
      const name = nameInput.value.trim().replace(/\s+/g, ' ');
      if (name.length < 2) {
        err.textContent = 'Enter a name with at least 2 characters.';
        nameInput.focus();
        S.play('error');
        return;
      }
      S.play('accept');
      save = {
        version: 1, name: name.slice(0, 18), color: state.newColor, mode: state.newMode,
        xp: 0, rank: 0, marks: 0, day: 1, status: 'active', muted: state.muted,
        stats: { fixed: 0, perfect: 0, failed: 0, missed: 0, criticalFixed: 0, shifts: 0, xpTotal: 0, bestJob: 0 },
        endedReason: '', endedDay: 0, createdAt: new Date().toISOString()
      };
      await Save.write(save);
      $('#modal-root').innerHTML = '';
      state.modal = null;
      enterGame();
    };
    $('#pf-begin').addEventListener('click', begin);
    nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') begin(); });
    setTimeout(() => nameInput.focus(), 60);
  }

  function howToHtml(fromGame) {
    return `<div class="modal-back" data-back>
      <div class="modal wide">
        <button class="modal-close" data-close aria-label="Close">✕</button>
        <div class="modal-kicker">FIELD MANUAL</div>
        <h2>How to Play</h2>
        <p class="sub">You are the mechanic on call at Alton Towers. Keep the featured rides running from 09:00 to 17:00 and climb the ranks.</p>
        <div class="howto-grid">
          <div class="howto-item"><h4>1 · Respond</h4><p>When a fault is reported, the ride marker on the map starts to pulse and a job card appears. Click it to read the brief and accept the job. In Timed shifts, accept before the response window runs out.</p></div>
          <div class="howto-item"><h4>2 · Repair</h4><p>Each job is a set of interactive steps: read the control panel, flip breakers, hold pressure in the green zone, set a dial, enter reset sequences, torque bolts and call 999.</p></div>
          <div class="howto-item"><h4>3 · Your pace</h4><p><b>Relaxed</b> shifts (the default) have no countdowns: take as long as you need and no incident expires. <b>Timed</b> shifts add response windows, job deadlines, −10 seconds per wrong move and speed bonuses. Switch any time in the Pause menu.</p></div>
          <div class="howto-item"><h4>4 · Get it right</h4><p>Every wrong answer adds a mistake. Reach the mistake limit (4, or 3 on Critical) and the job fails. In Timed shifts, letting the job timer hit zero also fails the job.</p></div>
          <div class="howto-item"><h4>5 · Rank up</h4><p>Fixed jobs earn XP; clean jobs earn a bonus, and Timed shifts add a speed bonus. Trainee (Minor) → Technician (90 XP, Medium) → Senior Technician (250 XP, Major) → Incident Lead (520 XP, Critical).</p></div>
          <div class="howto-item"><h4>6 · Emergency services</h4><p>Critical incidents start with a 999 call. Choose every service needed, then work with them on scene. Fire & Rescue handles height, tunnel and water rescue; the Ambulance treats casualties.</p></div>
          <div class="howto-item"><h4>7 · Out of rank</h4><p>Some faults are above your rank. You cannot accept them; the senior team attends and there is no penalty. Claim the rank that unlocks them.</p></div>
          <div class="howto-item"><h4>8 · Critical incidents</h4><p>Only Incident Leads respond to Critical incidents. Failing one — too many mistakes, or a timeout in Timed shifts — ends the save with an arrest.</p></div>
        </div>
        <div class="howto-rules">
          <h4>Penalties and how the save ends</h4>
          <ul>
            <li><b>Failed job:</b> +1 penalty mark. <b>Ignored incident</b> (Timed shifts only, response window runs out): +1 penalty mark.</li>
            <li><b>3 penalty marks:</b> you are <b>FIRED</b>. That save is over.</li>
            <li><b>Failed Critical incident:</b> you are <b>ARRESTED</b>. That save is over.</li>
            <li><b>Clean shift:</b> finish a shift with 3+ fixed jobs, no failed and no missed incidents to clear 1 penalty mark.</li>
            <li>Shortcut keys: <b>Esc</b> closes a panel or pauses the game. <b>Minimise</b> keeps a job open while you look at the map.</li>
          </ul>
        </div>
        <div class="modal-actions">
          <button class="btn btn-primary" data-close>${fromGame ? 'Back' : 'Understood'}</button>
        </div>
      </div>
    </div>`;
  }

  function openHowTo(fromGame) {
    state.modal = 'howto';
    mountModal(howToHtml(fromGame));
    $$('[data-close]').forEach((b) => b.addEventListener('click', () => {
      S.play('close');
      if (fromGame) openPause(); else closeModal();
    }));
  }

function openPause() {
    if (!save || state.screen !== 'game') return;
    abortHold();
    state.modal = 'pause';
    state.paused = true;
    const r = D.RANKS[save.rank];
    mountModal(`<div class="modal-back" data-back>
      <div class="modal">
        <button class="modal-close" data-close aria-label="Close">✕</button>
        <div class="modal-kicker">SHIFT PAUSED · DAY ${save.day}</div>
        <h2>Taking a breather</h2>
        <div class="pause-stats">
          <span>Rank <b>${esc(r.name)}</b></span><span>XP <b>${save.xp}</b></span><span>Marks <b>${save.marks}/3</b></span><span>Jobs fixed <b>${save.stats.fixed}</b></span>
        </div>
        <label class="field-label">Shift style</label>
        <div class="mode-row" style="margin-bottom:16px">
          <button type="button" class="mode-opt ${isTimed() ? '' : 'selected'}" data-set-mode="relaxed"><b>Relaxed</b><span>No countdowns or missed-job penalties.</span></button>
          <button type="button" class="mode-opt ${isTimed() ? 'selected' : ''}" data-set-mode="timed"><b>Timed</b><span>Deadlines, −10s mistakes, speed bonus.</span></button>
        </div>
        <div class="pause-list">
          <button class="btn btn-primary" id="pz-resume">Resume Shift</button>
          <button class="btn btn-ghost" id="pz-howto">How to Play</button>
          <button class="btn btn-ghost" id="pz-quit">Save & Quit to Title</button>
        </div>
        <p class="sub" style="margin:14px 0 0;font-size:12.5px;">Your career saves when a shift ends. Quitting mid-shift restarts this day at 09:00 and discards jobs from the unfinished shift.</p>
      </div>
    </div>`);
    const resume = () => { S.play('close'); closeModal(); };
    $('#pz-resume').addEventListener('click', resume);
    $$('[data-close]').forEach((b) => b.addEventListener('click', resume));
    $('#pz-howto').addEventListener('click', () => { S.play('ui'); openHowTo(true); });
    $('#pz-quit').addEventListener('click', quitToTitle);
    $$('[data-set-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.setMode)));
  }

  function setMode(mode) {
    if (!save) return;
    save.mode = mode === 'timed' ? 'timed' : 'relaxed';
    if (state.shift && !state.shift.ended) {
      for (const inc of state.shift.incidents) {
        if (inc.status === 'pending') inc.responseLeft = inc.responseMax;
        if (inc.status === 'active') inc.jobLeft = inc.jobMax;
      }
    }
    persist();
    S.play('switch');
    const wasPaused = state.modal === 'pause';
    updateHUD();
    updateJobBoard();
    if (state.panel) renderPanel();
    updateLiveUI();
    if (wasPaused) openPause();
  }

  async function quitToTitle() {
    S.play('close');
    const sh = state.shift;
    if (sh && !sh.ended && sh.snapshot && save && save.status === 'active') {
      // Leaving mid-shift restarts the day: undo progress made since the shift began.
      save.xp = sh.snapshot.xp;
      save.marks = sh.snapshot.marks;
      save.day = sh.snapshot.day;
      save.stats = JSON.parse(JSON.stringify(sh.snapshot.stats));
      save.rank = D.rankForXp(save.xp);
    }
    await persist();
    $('#modal-root').innerHTML = '';
    state.modal = null;
    state.paused = false;
    abortHold();
    stopHoldSound();
    if (state.shift) state.shift.ended = true;
    state.shift = null;
    state.activeJob = null;
    closePanel(true);
    FX.setEnabled(false);
    FX.setIncidents([]);
    S.setTension(0);
    showScreen('title');
    renderTitle();
  }

  /* =========================================================
     HUD, MARKERS, RADIO, TOASTS
     ========================================================= */
  function updateHUD(newMarkIndex) {
    if (!save) return;
    const rank = D.rankForXp(save.xp);
    save.rank = rank;
    const r = D.RANKS[rank];
    const next = D.RANKS[rank + 1];
    $('#hud-day').textContent = 'DAY ' + save.day;
    const badge = $('#hud-rank-badge');
    badge.style.setProperty('--rank-color', r.color);
    $('#hud-rank-num').textContent = String(rank + 1);
    $('#hud-rank-name').textContent = r.name;
    const fill = $('#hud-xp-fill');
    if (next) {
      const span = next.xp - r.xp;
      const cur = save.xp - r.xp;
      fill.style.width = clamp((cur / span) * 100, 2, 100) + '%';
      $('#hud-xp-text').textContent = save.xp + ' / ' + next.xp + ' XP';
    } else {
      fill.style.width = '100%';
      $('#hud-xp-text').textContent = save.xp + ' XP · MAX';
    }
    $('#hud-marks').innerHTML = '<span class="marks-label">MARKS</span>' + [0, 1, 2].map((i) =>
      `<span class="mark-pip ${i < save.marks ? 'on' : ''} ${newMarkIndex === i ? 'just-added' : ''}" data-i="${i}"></span>`).join('');
    const sb = $('#btn-sound');
    sb.classList.toggle('off', state.muted);
    sb.textContent = state.muted ? 'SOUND OFF' : 'SOUND ON';
    if (state.panel && state.panel.mode === 'brief') updateBriefLive();
  }

  function toastIcon(type) { return ICONS[type] || 'i'; }

  function showToast(type, title, sub, ms) {
    const stack = $('#alert-stack');
    if (!stack) return null;
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = `<span class="t-ico">${toastIcon(type)}</span><div><div>${esc(title)}</div>${sub ? `<div class="t-sub">${esc(sub)}</div>` : ''}</div>`;
    stack.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, ms || 3600);
    while (stack.children.length > 3) stack.firstChild.remove();
    return el;
  }
  function bindGlobalEvents() {
    document.addEventListener('pointerdown', () => { S.resume(); }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.modal === 'admin' || state.modal === 'admin-lock') {
          if (OPM.Admin && OPM.Admin.close) { OPM.Admin.close(); return; }
        }
        if (state.modal === 'pause' || state.modal === 'howto' || state.modal === 'profile' || state.modal === 'confirm' || state.modal === 'admin' || state.modal === 'admin-lock') {
          if (state.modal === 'howto' && state.paused) { openPause(); } else { S.play('close'); closeModal(); }
        } else if (!state.modal && state.screen === 'game') {
          const frozenResult = state.panel && state.panel.mode === 'result' && state.lastResultMeta && state.lastResultMeta.outcome;
          if (state.panel && !frozenResult) { S.play('close'); closePanel(); }
          else openPause();
        }
      } else if ((e.key === 'm' || e.key === 'M') && state.screen === 'game' && !state.modal) {
        toggleMute();
      }
    });
    const wrap = $('#map-wrap');
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => FX.resize());
      ro.observe(wrap);
    }
    window.addEventListener('resize', () => FX.resize());
    $('#btn-pause').addEventListener('click', () => { S.play('ui'); openPause(); });
    $('#btn-sound').addEventListener('click', toggleMute);
  }

  function toggleMute() {
    state.muted = !state.muted;
    if (save) { save.muted = state.muted; persist(); }
    S.setMuted(state.muted);
    updateHUD();
    showToast('info', state.muted ? 'Sound off' : 'Sound on', '', 1400);
  }

  /* =========================================================
     RADIO LOG
     ========================================================= */
  function addRadio(text, kind) {
    const t = fmtClock(state.shift ? state.shift.time : D.SHIFT_START);
    radioEntries.unshift({ text, kind: kind || 'info', t });
    radioEntries = radioEntries.slice(0, 3);
    const log = $('#radio-log');
    if (!log) return;
    log.innerHTML = radioEntries.map((e) =>
      `<div class="radio-line ${e.kind}"><span class="r-tag"></span><span class="r-time">${e.t}</span><span class="r-text">${esc(e.text)}</span></div>`).join('');
  }

  /* =========================================================
     MAP MARKERS
     ========================================================= */
  function setupMarkers() {
    const root = $('#markers');
    root.innerHTML = '';
    for (const r of D.RIDES) {
      const b = document.createElement('button');
      b.className = 'marker';
      b.dataset.ride = r.id;
      b.dataset.state = 'ok';
      b.style.left = r.x + '%';
      b.style.top = r.y + '%';
      b.type = 'button';
      b.innerHTML = '<span class="m-pulse"></span><span class="m-core"></span><span class="m-label">' + esc(r.name) + '<small></small></span>';
      b.addEventListener('click', () => { S.play('ui'); onMarkerClick(r.id); });
      root.appendChild(b);
    }
    updateMarkers();
  }

  function incidentForRide(rideId) {
    if (!state.shift) return null;
    return state.shift.incidents.find((i) => i.rideId === rideId && (i.status === 'pending' || i.status === 'active')) || null;
  }

  function incidentByUid(uid) {
    if (!state.shift) return null;
    return state.shift.incidents.find((i) => i.uid === uid) || null;
  }

  function canRespond(inc) { return !!save && (save.rank >= inc.severity || !!inc.admin); }

  function updateMarkers() {
    const root = $('#markers');
    if (!root) return;
    for (const el of root.children) {
      const ride = D.ridersOf(el.dataset.ride);
      const inc = incidentForRide(ride.id);
      let st = 'ok';
      let sub = 'Running normally · Click for ride info';
      if (inc) {
        const sev = D.SEVERITY[inc.severity];
        if (inc.status === 'active') {
          st = inc.severity === 3 ? 'critical' : 'active';
          sub = (inc.severity === 3 ? 'CRITICAL' : 'Fixing') + ': ' + inc.title;
        } else if (!canRespond(inc)) {
          st = 'locked';
          sub = sev.name + ': ' + inc.title + ' · Needs ' + D.RANKS[inc.severity].name;
        } else if (inc.severity === 3) {
          st = 'critical';
          sub = 'CRITICAL: ' + inc.title + ' · Respond now';
        } else {
          st = 'pending';
          sub = sev.name + ': ' + inc.title + ' · Click to respond';
        }
      }
      el.dataset.state = st;
      const small = el.querySelector('.m-label small');
      if (small) small.textContent = sub;
      el.setAttribute('aria-label', ride.name + ' — ' + sub);
    }
    syncFxIncidents();
  }

  function syncFxIncidents() {
    const sh = state.shift;
    if (!sh) { FX.setIncidents([]); return; }
    const list = [];
    for (const inc of sh.incidents) {
      if (inc.status !== 'pending' && inc.status !== 'active') continue;
      const ride = D.ridersOf(inc.rideId);
      const st = inc.severity === 3 ? 'critical' : inc.status === 'active' ? 'working' : 'pending';
      list.push({ uid: inc.uid, rideId: inc.rideId, x: ride.x, y: ride.y, state: st, severity: inc.severity });
    }
    FX.setIncidents(list);
  }

  function flashMarker(rideId) {
    const el = $('#markers .marker[data-ride="' + rideId + '"]');
    if (!el) return;
    el.classList.remove('just-fixed');
    void el.offsetWidth;
    el.classList.add('just-fixed');
    setTimeout(() => el.classList.remove('just-fixed'), 800);
  }

  /* =========================================================
     SHIFT LIFECYCLE
     ========================================================= */
  function enterGame() {
    state.paused = false;
    state.modal = null;
    S.resume();
    S.init();
    S.startAmbience();
    state.muted = !!(save && save.muted);
    S.setMuted(state.muted);
    FX.setEnabled(true);
    FX.clearBursts();
    setupMarkers();
    showScreen('game');
    startShift();
    setTimeout(() => FX.resize(), 80);
  }

  function startShift() {
    if (!save) return;
    const shift = {
      day: save.day, time: D.SHIFT_START, nextSpawnAt: D.SHIFT_START + randInt(6, 10),
      incidents: [], ending: false, timeUp: false, ended: false, freeze: false,
      earnedXp: 0, lastCall: false, lastRideId: null,
      stats: { fixed: 0, perfect: 0, failed: 0, missed: 0 },
      snapshot: { xp: save.xp, marks: save.marks, day: save.day, stats: JSON.parse(JSON.stringify(save.stats)) }
    };
    state.shift = shift;
    state.activeJob = null;
    state.panel = null;
    state.lastResultMeta = null;
    state.lastTickSec = -1;
    state.jobToken++;
    radioEntries = [];
    lastTint = -1;
    abortHold();
    clearStepTimeouts();
    $('#side-panel').classList.remove('open');
    $('#screen-game').classList.remove('panel-open');
    $('#side-panel').innerHTML = '';
    $('#alert-stack').innerHTML = '';
    $('#hud-clock').parentElement.classList.remove('ending');
    FX.setIncidents([]);
    FX.clearBursts();
    S.setTension(0);
    updateHUD();
    updateMarkers();
    updateJobBoard();
    updateClockUi();
    addRadio('Day ' + shift.day + ', 09:00 — shift begins. All rides operating normally.', 'info');
    addRadio('Dispatch: click a ride marker to view it. Faults are reported here and on the map.', 'info');
    save.muted = state.muted;
  }

  function updateClockUi() {
    const sh = state.shift;
    if (!sh) return;
    const mins = Math.floor(sh.time);
    const clock = fmtClock(mins);
    $('#hud-clock').textContent = clock;
    $('#radio-time').textContent = clock;
    const prog = clamp((sh.time - D.SHIFT_START) / (D.SHIFT_END - D.SHIFT_START), 0, 1);
    $('#hud-clock-fill').style.width = (prog * 100).toFixed(1) + '%';
    $('#hud-clock').parentElement.classList.toggle('ending', sh.time >= D.SHIFT_LAST_CALL && !sh.timeUp);
    updateTints(false);
  }

  function updateTints(force) {
    const sh = state.shift;
    if (!sh) return;
    const t = clamp((sh.time - D.SHIFT_START) / (D.SHIFT_END - D.SHIFT_START), 0, 1);
    if (!force && lastTint >= 0 && Math.abs(t - lastTint) < 0.01) return;
    lastTint = t;
    const morning = (1 - smooth(t / 0.32)) * 0.85;
    const evening = smooth((t - 0.66) / 0.34) * 0.9;
    $('#tint-morning').style.opacity = morning.toFixed(3);
    $('#tint-evening').style.opacity = evening.toFixed(3);
  }

  function pickSeverity(rank) {
    const table = [[100, 0, 0, 0], [52, 48, 0, 0], [38, 34, 28, 0], [30, 27, 23, 20]];
    const w = table[clamp(rank, 0, 3)];
    const total = w.reduce((a, b) => a + b, 0);
    let roll = Math.random() * total;
    for (let i = 0; i < w.length; i++) { roll -= w[i]; if (roll <= 0) return i; }
    return 0;
  }

  function spawnIncident(opts) {
    const sh = state.shift;
    if (!sh || sh.timeUp || sh.ended) return null;
    opts = opts || {};
    let forcedTpl = null;
    if (opts.tplId) {
      forcedTpl = D.incidentById(opts.tplId) || null;
      if (!forcedTpl) return null;
      opts.rideId = forcedTpl.rideId;
      opts.severity = forcedTpl.severity;
    }
    const rank = save.rank;
    let severity = opts.severity != null ? opts.severity : pickSeverity(rank);
    if (opts.severity == null && rank < 3 && Math.random() < 0.13 && sh.incidents.filter((i) => i.status === 'pending').length < 2) {
      severity = rank + 1; // an above-rank fault for flavour; senior team handles it
    }
    const busy = new Set(sh.incidents.filter((i) => i.status !== 'done').map((i) => i.rideId));
    if (opts.rideId) busy.delete(opts.rideId);
    let pool = D.RIDES.filter((r) => !busy.has(r.id) && D.INCIDENTS.some((t) => t.rideId === r.id && t.severity === severity));
    for (let s = severity; s >= 0 && !pool.length; s--) {
      pool = D.RIDES.filter((r) => !busy.has(r.id) && D.INCIDENTS.some((t) => t.rideId === r.id && t.severity === s));
      if (pool.length) severity = s;
    }
    if (!pool.length) return null;
    let narrower = pool.filter((r) => r.id !== sh.lastRideId);
    if (!narrower.length) narrower = pool;
    const ride = opts.rideId ? D.ridersOf(opts.rideId) : pick(narrower);
    const tpls = D.INCIDENTS.filter((t) => t.rideId === ride.id && t.severity === severity);
    const tpl = forcedTpl || pick(tpls);
    if (!tpl) return null;
    const sev = D.SEVERITY[severity];
    const inc = {
      uid: 'inc-' + (++uidCounter), tplId: tpl.id, rideId: ride.id, severity,
      title: tpl.title, brief: tpl.brief, steps: tpl.steps,
      stepIndex: 0, mistakes: 0, status: 'pending',
      responseLeft: sev.response, responseMax: sev.response,
      jobLeft: sev.timeLimit, jobMax: sev.timeLimit,
      success: false, earnedXp: 0, xpBreakdown: null, failReason: '', outcome: null, rankUpTo: null,
      spawnedAt: sh.time, _feedback: null, admin: !!(opts.admin || forcedTpl)
    };
    sh.incidents.push(inc);
    sh.lastRideId = ride.id;
    updateMarkers();
    updateJobBoard();
    S.play(severity === 3 ? 'critical' : 'alarm');
    S.play('radio');
    addRadio((severity === 3 ? 'CRITICAL — ' : 'FAULT — ') + ride.name + ': ' + tpl.title + '.', severity >= 2 ? 'danger' : 'warn');
    showIncidentToast(inc);
    return inc;
  }

  function showIncidentToast(inc) {
    const stack = $('#alert-stack');
    if (!stack) return;
    const ride = D.ridersOf(inc.rideId);
    const sev = D.SEVERITY[inc.severity];
    const type = inc.severity === 3 ? 'danger' : inc.severity === 2 ? 'warn' : 'info';
    const el = document.createElement('div');
    el.className = 'toast ' + type + ' alert-toast';
    el.dataset.incident = inc.uid;
    const can = canRespond(inc);
    el.innerHTML = '<span class="t-ico">' + (inc.severity >= 2 ? '!' : 'i') + '</span><div><div>' + esc(sev.name.toUpperCase() + ' FAULT — ' + ride.name) +
      '</div><div class="t-sub">' + esc(inc.title) + ' · ' + (can ? 'Click to respond' : 'Above your rank — senior team notified') + '</div></div>' +
      '<span class="t-tag" style="background:' + sev.color + '22;color:' + sev.color + '">' + sev.name + '</span>';
    el.addEventListener('click', () => {
      el.remove();
      const cur = incidentByUid(inc.uid);
      if (cur && cur.status === 'pending' && state.shift && !state.shift.ended) { S.play('ui'); openIncidentBrief(cur.uid); }
    });
    stack.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 8000);
    while (stack.children.length > 3) stack.firstChild.remove();
  }

  function removeIncidentToast(uid) {
    $$('.alert-toast', $('#alert-stack')).forEach((t) => { if (t.dataset.incident === uid) t.remove(); });
  }

  function updateJobBoard() {
    const board = $('#job-board');
    if (!state.shift) { board.classList.add('hidden'); board.innerHTML = ''; return; }
    const incs = state.shift.incidents.filter((i) => i.status === 'pending' || i.status === 'active');
    if (!incs.length) { board.classList.add('hidden'); board.innerHTML = ''; return; }
    board.classList.remove('hidden');
    board.innerHTML = '<div class="jb-head"><span>OPEN JOBS</span><b>' + incs.length + '</b></div>' + incs.map((inc) => {
      const ride = D.ridersOf(inc.rideId);
      const sev = D.SEVERITY[inc.severity];
      const active = inc.status === 'active';
      const locked = !active && !canRespond(inc);
      const timed = isTimed();
      const remain = active ? inc.jobLeft : inc.responseLeft;
      const max = active ? inc.jobMax : inc.responseMax;
      const sub = active ? '● WORKING' : locked ? 'LOCKED · ' + D.RANKS[inc.severity].short + ' only' : sev.name.toUpperCase() + (timed ? ' · respond' : ' · open');
      const timeTxt = locked ? '—' : timed ? fmtSec(remain) : 'OPEN';
      const barW = timed ? clamp((remain / max) * 100, 0, 100) : 100;
      return '<button type="button" class="job-card' + (active ? ' active' : '') + (locked ? ' locked' : '') + '" data-uid="' + inc.uid + '" style="--sev:' + (active ? '#4fb3ff' : sev.color) + '">' +
        '<div class="jc-main"><div class="jc-ride">' + esc(ride.name) + '</div><div class="jc-title">' + esc(sub + ' · ' + inc.title) + '</div></div>' +
        '<div class="jc-time">' + timeTxt + '</div>' +
        '<div class="jc-bar"><i style="width:' + barW.toFixed(1) + '%"></i></div></button>';
    }).join('');
    $$('.job-card', board).forEach((el) => el.addEventListener('click', () => {
      const inc = incidentByUid(el.dataset.uid);
      if (!inc) return;
      const panelEl = $('#side-panel');
      const alreadyShowing = panelEl.classList.contains('open') && state.panel && state.panel.uid === inc.uid && state.panel.mode === (inc.status === 'active' ? 'job' : 'brief');
      if (alreadyShowing) return;
      S.play('ui');
      if (inc.status === 'active') { state.panel = { mode: 'job', uid: inc.uid }; renderPanel(); openPanel(true); }
      else { state.panel = { mode: 'brief', uid: inc.uid }; renderPanel(); openPanel(true); }
    }));
  }

  /* =========================================================
     PENALTIES AND JOB OUTCOMES
     ========================================================= */
  function addPenalty() {
    save.marks = Math.min(D.MARKS_FIRED, save.marks + 1);
    updateHUD(save.marks - 1);
  }

  function acceptIncident(uid) {
    const inc = incidentByUid(uid);
    if (!inc || inc.status !== 'pending' || !state.shift || state.shift.ended) return;
    if (!canRespond(inc)) {
      showToast('warn', 'Rank too low', 'This incident needs ' + D.RANKS[inc.severity].name + '. The senior team will attend.', 3200);
      S.play('error');
      return;
    }
    if (state.activeJob) {
      showToast('warn', 'Finish your current job first', 'You are already working on: ' + state.activeJob.title, 3200);
      S.play('error');
      return;
    }
    inc.status = 'active';
    inc.jobLeft = inc.jobMax;
    inc.stepIndex = 0;
    inc.mistakes = 0;
    inc._feedback = null;
    removeIncidentToast(inc.uid);
    state.activeJob = inc;
    state.panel = { mode: 'job', uid: inc.uid };
    state.multiSel = new Set();
    state.switches = [];
    state.codeProgress = 0;
    state.boltsTight = new Set();
    state.lastTickSec = -1;
    S.play('accept');
    const ride = D.ridersOf(inc.rideId);
    addRadio('RESPONDING — ' + ride.name + ': ' + inc.title + (isTimed() ? '. Job timer started.' : '. Take your time.'), inc.severity >= 2 ? 'danger' : 'warn');
    updateMarkers();
    updateJobBoard();
    renderPanel();
    openPanel(true);
  }

  function stepDone(msg) {
    const inc = state.activeJob;
    if (!inc || state.panel == null || state.panel.mode !== 'job') return;
    clearStepTimeouts();
    stopHoldSound();
    state.hold = null;
    inc.stepIndex++;
    inc._feedback = null;
    S.play('good');
    if (inc.stepIndex >= inc.steps.length) { succeedJob(); return; }
    state.jobToken++;
    state.multiSel = new Set();
    state.switches = [];
    state.codeProgress = 0;
    state.boltsTight = new Set();
    renderPanel();
  }

  function stepWrong(msg) {
    const inc = state.activeJob;
    if (!inc || inc.status !== 'active') return;
    inc.mistakes++;
    const timed = isTimed();
    if (timed) inc.jobLeft = Math.max(0, inc.jobLeft - D.STEP_TIME_PENALTY);
    const sev = D.SEVERITY[inc.severity];
    S.play('error');
    if (inc.mistakes >= sev.mistakeLimit) { inc.failReason = 'mistakes'; failJob('mistakes'); return; }
    if (timed && inc.jobLeft <= 0) { inc.failReason = 'timeout'; failJob('timeout'); return; }
    inc._feedback = { type: 'bad', text: msg + (timed ? '  (−' + D.STEP_TIME_PENALTY + ' seconds, mistake ' + inc.mistakes + '/' + sev.mistakeLimit + ')' : '  (mistake ' + inc.mistakes + '/' + sev.mistakeLimit + ')') };
    state.hold = null;
    stopHoldSound();
    state.multiSel = new Set();
    state.switches = [];
    state.codeProgress = 0;
    state.boltsTight = new Set();
    state.jobToken++;
    renderPanel(true);
  }

  function failJob(reason) {
    const inc = state.activeJob;
    if (!inc) return;
    clearStepTimeouts();
    stopHoldSound();
    state.hold = null;
    state.jobToken++;
    state.activeJob = null;
    const sh = state.shift;
    const ride = D.ridersOf(inc.rideId);
    const sev = D.SEVERITY[inc.severity];
    inc.status = 'done';
    inc.success = false;
    inc.failReason = reason;
    inc.xpBreakdown = { total: 0 };
    sh.stats.failed++;
    save.stats.failed++;
    addPenalty();
    const why = reason === 'timeout' ? 'the job timer ran out' : 'too many mistakes (' + sev.mistakeLimit + ')';
    let outcome = null;
    if (inc.severity === 3) {
      outcome = 'arrested';
      save.status = 'arrested';
      save.endedReason = 'A critical incident at ' + ride.name + ' was failed because ' + why + '. ' + inc.title + ' led to serious injury and a police investigation.';
      save.endedDay = sh.day;
    } else if (save.marks >= D.MARKS_FIRED) {
      outcome = 'fired';
      save.status = 'fired';
      save.endedReason = 'Third penalty mark received after failing a job at ' + ride.name + ' (' + inc.title + '): ' + why + '.';
      save.endedDay = sh.day;
    }
    inc.outcome = outcome;
    state.lastResultMeta = { outcome };
    if (outcome) sh.freeze = true;
    persist();
    FX.burst(ride.x, ride.y, 'fail');
    S.play('fail');
    addRadio('JOB FAILED — ' + ride.name + ': ' + inc.title + ' (' + why + '). Penalty mark added.', 'danger');
    removeIncidentToast(inc.uid);
    state.panel = { mode: 'result', uid: inc.uid };
    updateMarkers();
    updateJobBoard();
    renderPanel();
    openPanel(true);
  }

  function succeedJob() {
    const inc = state.activeJob;
    if (!inc) return;
    clearStepTimeouts();
    stopHoldSound();
    state.hold = null;
    state.jobToken++;
    state.activeJob = null;
    const sh = state.shift;
    const ride = D.ridersOf(inc.rideId);
    const sev = D.SEVERITY[inc.severity];
    const speed = isTimed() ? Math.round(sev.baseXp * 0.25 * clamp(inc.jobLeft / inc.jobMax, 0, 1)) : 0;
    const clean = inc.mistakes === 0 ? Math.round(sev.baseXp * 0.1) : 0;
    const total = sev.baseXp + speed + clean;
    const prevRank = save.rank;
    inc.status = 'done';
    inc.success = true;
    inc.earnedXp = total;
    inc.xpBreakdown = { base: sev.baseXp, speed, clean, total };
    save.xp += total;
    save.stats.fixed++;
    save.stats.xpTotal = (save.stats.xpTotal || 0) + total;
    save.stats.bestJob = Math.max(save.stats.bestJob || 0, total);
    if (inc.mistakes === 0) save.stats.perfect++;
    if (inc.severity === 3) save.stats.criticalFixed++;
    sh.stats.fixed++;
    if (inc.mistakes === 0) sh.stats.perfect++;
    sh.earnedXp += total;
    const newRank = D.rankForXp(save.xp);
    save.rank = newRank;
    if (newRank > prevRank) inc.rankUpTo = newRank;
    persist();
    FX.burst(ride.x, ride.y, 'success');
    flashMarker(ride.id);
    if (newRank > prevRank) {
      const r = D.RANKS[newRank];
      FX.burst(ride.x, ride.y, 'rank');
      S.play('rankup');
      addRadio('PROMOTION — ' + save.name + ' is now ' + r.name + '. Unlocked: ' + r.unlocks + '.', 'rank');
      const badge = $('#hud-rank-badge');
      badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop');
      showToast('rank', 'RANK UP — ' + r.name, r.unlocks, 6000);
    } else {
      S.play('success');
    }
    addRadio('FIXED — ' + ride.name + ': ' + inc.title + '. +' + total + ' XP' + (inc.mistakes === 0 ? ' · clean job' : '') + '.', 'good');
    removeIncidentToast(inc.uid);
    inc.outcome = null;
    state.lastResultMeta = { outcome: null };
    state.panel = { mode: 'result', uid: inc.uid };
    updateHUD();
    updateMarkers();
    updateJobBoard();
    renderPanel();
    openPanel(true);
  }

  function missIncident(inc) {
    if (!inc || inc.status !== 'pending') return;
    const sh = state.shift;
    if (!sh || sh.ended) return;
    const ride = D.ridersOf(inc.rideId);
    const sev = D.SEVERITY[inc.severity];
    inc.status = 'done';
    inc.success = false;
    inc.outcome = 'missed';
    removeIncidentToast(inc.uid);
    if (state.panel && state.panel.uid === inc.uid && state.panel.mode === 'brief') closePanel(true);
    if (!canRespond(inc)) {
      addRadio('Senior team attended — ' + ride.name + ': ' + inc.title + ' cleared.', 'info');
      updateMarkers(); updateJobBoard();
      return;
    }
    sh.stats.missed++;
    save.stats.missed++;
    addPenalty();
    FX.burst(ride.x, ride.y, 'fail');
    S.play('fail');
    addRadio('MISSED — ' + ride.name + ': ' + inc.title + '. Response window ran out. Penalty mark added.', 'danger');
    showToast('warn', 'Incident missed — penalty mark +1', ride.name + ': ' + inc.title + ' (' + sev.name + ')', 4200);
    if (save.marks >= D.MARKS_FIRED) {
      endCareer('fired', 'Three penalty marks reached. Last incident missed: ' + ride.name + ' — ' + inc.title + '.');
      return;
    }
    persist();
    updateMarkers();
    updateJobBoard();
  }

  function handleTimeUp() {
    const sh = state.shift;
    if (!sh || sh.timeUp) return;
    sh.time = D.SHIFT_END;
    sh.timeUp = true;
    updateClockUi();
    const pending = sh.incidents.filter((i) => i.status === 'pending');
    for (const inc of pending) inc.status = 'done';
    if (pending.length) addRadio('17:00 — Shift closed. ' + pending.length + ' open job' + (pending.length > 1 ? 's' : '') + ' handed to the night team.', 'info');
    updateMarkers();
    updateJobBoard();
    if (state.panel && (state.panel.mode === 'brief' || state.panel.mode === 'info')) closePanel(true);
    if (!state.activeJob && !(state.panel && state.panel.mode === 'result')) endShift();
  }

  function maybeEndShift() {
    const sh = state.shift;
    if (!sh || sh.ended || sh.freeze || !sh.timeUp) return;
    if (state.activeJob || state.modal || state.panel) return;
    endShift();
  }

  function endShift() {
    const sh = state.shift;
    if (!sh || sh.ended) return;
    sh.ended = true;
    clearStepTimeouts();
    abortHold();
    const dayDone = sh.day;
    save.day = dayDone + 1;
    save.stats.shifts = (save.stats.shifts || 0) + 1;
    let cleared = 0;
    if (sh.stats.failed === 0 && sh.stats.missed === 0 && sh.stats.fixed >= D.CLEAN_SHIFT_MIN_JOBS && save.marks > 0) {
      save.marks -= 1;
      cleared = 1;
    }
    persist();
    S.setTension(0);
    S.play('shiftend');
    openSummary(dayDone, sh, cleared);
  }

  function openSummary(dayDone, sh, cleared) {
    state.modal = 'summary';
    const rank = D.rankForXp(save.xp);
    const r = D.RANKS[rank];
    const next = D.RANKS[rank + 1];
    const rating = sh.stats.failed === 0 && sh.stats.missed === 0
      ? (sh.stats.perfect >= 3 ? 'Outstanding shift' : 'Clean shift')
      : (sh.stats.failed + sh.stats.missed >= 3 ? 'Rough shift' : 'Shift complete');
    const xpPct = next ? clamp(((save.xp - r.xp) / (next.xp - r.xp)) * 100, 0, 100) : 100;
    mountModal(`<div class="modal-back">
      <div class="modal">
        <div class="summary-head"><div class="summary-badge">☰</div><div><div class="modal-kicker">SHIFT REPORT · DAY ${dayDone}</div><h2>${esc(rating)}</h2></div></div>
        <div class="summary-stats">
          <div class="summary-stat"><strong class="good">${sh.stats.fixed}</strong><span>Jobs fixed</span></div>
          <div class="summary-stat"><strong>${sh.stats.perfect}</strong><span>Clean fixes</span></div>
          <div class="summary-stat"><strong class="${sh.stats.failed ? 'bad' : ''}">${sh.stats.failed}</strong><span>Failed</span></div>
          <div class="summary-stat"><strong class="${sh.stats.missed ? 'bad' : ''}">${sh.stats.missed}</strong><span>Missed</span></div>
        </div>
        <div class="summary-xp"><span>XP earned this shift</span><strong>+${sh.earnedXp}</strong></div>
        ${cleared ? '<p class="summary-note" style="margin-bottom:10px"><b>Clean shift bonus:</b> 1 penalty mark cleared.</p>' : ''}
        <div class="summary-rank">
          <div class="rank-line"><span class="rank-label">RANK</span><span class="rank-name">${esc(r.name)}</span><span class="rank-xp">${save.xp}${next ? ' / ' + next.xp : ''} XP</span></div>
          <div class="xp-bar"><i style="width:${xpPct.toFixed(1)}%"></i></div>
          <p class="summary-note" style="margin-top:9px">${next ? 'Next rank: <b>' + esc(next.name) + '</b> at ' + next.xp + ' XP. Unlocks: ' + esc(next.unlocks) + '.' : 'You have reached the top rank: Incident Lead.'} Penalty marks: ${save.marks}/3.</p>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="sum-menu">Main Menu</button>
          <button class="btn btn-primary" id="sum-next">Start Day ${dayDone + 1}</button>
        </div>
      </div>
    </div>`);
    $('#sum-next').addEventListener('click', () => { S.play('accept'); $('#modal-root').innerHTML = ''; state.modal = null; startShift(); });
    $('#sum-menu').addEventListener('click', async () => { S.play('close'); $('#modal-root').innerHTML = ''; state.modal = null; state.shift = null; state.paused = false; closePanel(true); FX.setEnabled(false); FX.setIncidents([]); showScreen('title'); renderTitle(); });
  }

  function overHtml(kind, reason) {
    const fired = kind === 'fired';
    const r = D.RANKS[D.rankForXp(save.xp)];
    const stats = save.stats;
    return `<div class="over-screen ${kind}">
      <div class="over-card">
        <div class="over-stamp">CASE CLOSED · ${fired ? 'DISMISSED' : 'IN CUSTODY'}</div>
        <div class="over-title">${fired ? 'You are fired' : 'You are under arrest'}</div>
        <p class="over-reason">${fired ? 'Alton Towers has ended your employment and revoked your ride access.' : 'Staffordshire Police have taken you into custody on suspicion of gross negligence.'} <b>${esc(reason)}</b></p>
        <div class="over-dossier">
          <div><span>Mechanic</span><b>${esc(save.name)}</b></div>
          <div><span>Final rank</span><b>${esc(r.name)}</b></div>
          <div><span>Day reached</span><b>Day ${save.endedDay || save.day}</b></div>
          <div><span>Jobs fixed</span><b>${stats.fixed}</b></div>
          <div><span>Clean fixes</span><b>${stats.perfect}</b></div>
          <div><span>Failed jobs</span><b>${stats.failed}</b></div>
          <div><span>Missed incidents</span><b>${stats.missed}</b></div>
          <div><span>Total XP</span><b>${save.xp}</b></div>
        </div>
        <p class="over-note">This save has ended and cannot be continued.${fired ? ' A new career starts again as a Trainee on Day 1.' : ' A failed critical incident is treated as gross negligence. A new career starts again as a Trainee on Day 1.'}</p>
        <div class="btn-row">
          <button class="btn ${fired ? 'btn-danger' : 'btn-primary'} btn-big" id="over-new">Start New Career</button>
          <button class="btn btn-ghost btn-big" id="over-menu">Main Menu</button>
        </div>
      </div>
    </div>`;
  }

  function bindOverEvents() {
    $('#over-new').addEventListener('click', async () => {
      S.play('ui');
      await Save.clear();
      save = null;
      $('#modal-root').innerHTML = '';
      state.modal = null;
      state.shift = null;
      state.paused = false;
      FX.setEnabled(false);
      FX.setIncidents([]);
      showScreen('title');
      renderTitle();
      openProfileModal();
    });
    $('#over-menu').addEventListener('click', () => {
      S.play('close');
      $('#modal-root').innerHTML = '';
      state.modal = null;
      state.shift = null;
      state.paused = false;
      FX.setEnabled(false);
      FX.setIncidents([]);
      FX.clearBursts();
      showScreen('title');
      renderTitle();
    });
  }

  function endCareer(kind, reason) {
    if (!save) return;
    if (state.shift) {
      state.shift.ended = true;
      state.shift.freeze = true;
    }
    save.status = kind;
    save.endedReason = reason;
    save.endedDay = state.shift ? state.shift.day : save.day;
    persist();
    abortHold();
    stopHoldSound();
    clearStepTimeouts();
    state.jobToken++;
    state.activeJob = null;
    state.panel = null;
    $('#side-panel').classList.remove('open');
    $('#screen-game').classList.remove('panel-open');
    $('#alert-stack').innerHTML = '';
    S.setTension(0);
    S.pump(false);
    FX.setEnabled(false);
    FX.setIncidents([]);
    S.play('over');
    state.modal = 'over';
    mountModal(overHtml(kind, reason));
    bindOverEvents();
  }

  let persistChain = Promise.resolve();
  function persist() {
    if (!save) return persistChain;
    save.rank = D.rankForXp(save.xp);
    const snap = JSON.parse(JSON.stringify(save));
    persistChain = persistChain.then(() => Save.write(snap)).catch(() => {});
    return persistChain;
  }

  /* =========================================================
     SIDE PANEL: BRIEF, JOB, RESULT, RIDE INFO
     ========================================================= */
  function openIncidentBrief(uid) {
    const inc = incidentByUid(uid);
    if (!inc) return;
    removeIncidentToast(uid);
    state.panel = { mode: 'brief', uid };
    renderPanel();
    openPanel(true);
  }

  function openPanel(alreadyRendered) {
    if (!state.panel) { closePanelClasses(); return; }
    if (!alreadyRendered) renderPanel();
    const el = $('#side-panel');
    const wasOpen = el.classList.contains('open');
    el.classList.add('open');
    $('#screen-game').classList.add('panel-open');
    if (!wasOpen) S.play('open');
  }

  function closePanelClasses() {
    $('#side-panel').classList.remove('open');
    $('#screen-game').classList.remove('panel-open');
  }

  function closePanel(silent) {
    const el = $('#side-panel');
    if (!el) return;
    if (state.panel && state.panel.mode === 'result' && state.lastResultMeta && state.lastResultMeta.outcome) return;
    const wasOpen = el.classList.contains('open');
    const sh = state.shift;
    state.hold = null;
    stopHoldSound();
    clearStepTimeouts();
    state.jobToken++;
    state.panel = null;
    state.multiSel = new Set();
    el.classList.remove('open');
    $('#screen-game').classList.remove('panel-open');
    if (!silent && wasOpen) S.play('close');
    if (sh && sh.timeUp) setTimeout(maybeEndShift, 430);
  }

  function renderPanel(shake) {
    const panel = state.panel;
    const el = $('#side-panel');
    if (!panel || !el) return;
    state.jobToken++;
    clearStepTimeouts();
    if (state.hold) { state.hold = null; stopHoldSound(); }
    let html = '';
    if (panel.mode === 'info') html = panelInfoHtml(panel.rideId);
    else if (panel.mode === 'brief') html = briefHtml(panel.uid);
    else if (panel.mode === 'job') html = jobHtml(panel.uid, shake);
    else if (panel.mode === 'result') html = resultHtml(panel.uid);
    el.innerHTML = html;
    const sc = el.querySelector('.panel-scroll');
    if (sc) sc.scrollTop = 0;
    bindPanelCommon();
    if (panel.mode === 'job') bindStepEvents();
    updateHoldUi();
    updateBriefLive();
  }

  function sevChipHtml(severity) {
    const sev = D.SEVERITY[severity];
    return '<span class="chip sev-' + severity + '"><span class="c-dot"></span>' + sev.name + '</span>';
  }

  function heroHtml(ride, compact, rightChip, showClose, closeLabel) {
    const close = showClose === false ? '' : '<button type="button" class="panel-close" data-close-panel aria-label="' + esc(closeLabel || 'Close') + '" title="' + esc(closeLabel || 'Close') + '">' + (closeLabel === 'Minimise' ? '–' : '✕') + '</button>';
    return '<div class="panel-hero ' + (compact ? 'compact' : '') + '">' +
      '<img src="' + ride.img + '" alt="' + esc(ride.name) + '" draggable="false">' +
      '<div class="panel-hero-top">' + (rightChip || '') + close + '</div>' +
      '<div class="panel-hero-info"><h2>' + esc(ride.name) + '</h2><div class="p-sub">' + esc(ride.area) + ' · ' + esc(ride.type) + '</div></div>' +
      '</div>';
  }

  function panelInfoHtml(rideId) {
    const ride = D.ridersOf(rideId);
    if (!ride) return '';
    return '<div class="panel-scroll">' + heroHtml(ride, false, '<span class="chip" style="color:#9ff0c5;border-color:rgba(53,208,127,.55)"><span class="c-dot"></span>Operating</span>') +
      '<div class="panel-body">' +
      '<h3 class="inc-title">All clear on ' + esc(ride.name) + '</h3>' +
      '<p class="brief-text">' + esc(ride.blurb) + '</p>' +
      '<div class="meta-grid">' +
      '<div class="meta-cell"><span>Area</span><b>' + esc(ride.area) + '</b></div>' +
      '<div class="meta-cell"><span>Ride type</span><b>' + esc(ride.type) + '</b></div>' +
      '<div class="meta-cell"><span>Status</span><b class="good">Running normally</b></div>' +
      '<div class="meta-cell"><span>Open faults</span><b>None</b></div>' +
      '</div>' +
      '<div class="callout info"><span>i</span><div>' + esc(ride.fact) + '</div></div>' +
      '</div>' +
      '<div class="panel-actions"><button type="button" class="btn btn-ghost" data-close-panel>Back to Map</button></div>' +
      '</div>';
  }

  function briefHtml(uid) {
    const inc = incidentByUid(uid);
    if (!inc) return '';
    const ride = D.ridersOf(inc.rideId);
    const sev = D.SEVERITY[inc.severity];
    const reqRank = D.RANKS[inc.severity];
    const allowed = canRespond(inc);
    const other = state.activeJob;
    const timed = isTimed();
    const maxXp = maxXpFor(sev, timed);
    let disabled = '';
    let acceptLabel = 'Accept Job';
    if (!allowed) { disabled = 'disabled'; acceptLabel = 'Rank Too Low'; }
    else if (other) { disabled = 'disabled'; acceptLabel = 'Finish Current Job First'; }
    const callouts = [];
    if (!allowed) {
      callouts.push('<div class="callout warn"><span>!</span><div><b>Rank too low.</b> This incident needs <b>' + esc(reqRank.name) + '</b> (' + esc(reqRank.unlocks) + '). The senior team has been notified. Stand down without penalty.</div></div>');
    }
    if (inc.severity === 3) {
      callouts.push('<div class="callout danger"><span>!</span><div><b>Critical incident.</b> Call emergency services first. Mistake limit is ' + sev.mistakeLimit + '. ' + (timed ? 'If the job times out or reaches the mistake limit' : 'If the job reaches the mistake limit') + ', you are <b>arrested</b> and this save ends.</div></div>');
    }
    if (other && allowed) {
      callouts.push('<div class="callout info"><span>i</span><div><b>One job at a time.</b> Finish <b>' + esc(other.title) + '</b> before you accept another.</div></div>');
    }
    return '<div class="panel-scroll">' + heroHtml(ride, false, '<div style="display:flex;gap:6px;align-items:center">' + sevChipHtml(inc.severity) + '</div>') +
      '<div class="panel-body">' +
      '<h3 class="inc-title">' + esc(inc.title) + '</h3>' +
      (timed ? '<div class="timer" id="brief-timer"><span class="timer-label">Response</span><div class="timer-bar"><i class="timer-fill" id="resp-fill"></i></div><span class="timer-text" id="resp-text">' + fmtSec(inc.responseLeft) + '</span></div>' : '<div class="callout info"><span>i</span><div><b>Relaxed shift:</b> no response countdown. Accept the job when you are ready.</div></div>') +
      '<p class="brief-text">' + esc(inc.brief) + '</p>' +
      '<div class="meta-grid">' +
      '<div class="meta-cell"><span>Reward</span><b>up to ' + maxXp + ' XP</b></div>' +
      '<div class="meta-cell"><span>Needs rank</span><b style="color:' + reqRank.color + '">' + esc(reqRank.name) + '</b></div>' +
      '<div class="meta-cell"><span>Job time</span><b>' + (timed ? fmtSec(sev.timeLimit) : 'No limit') + ' · ' + inc.steps.length + ' steps</b></div>' +
      '<div class="meta-cell"><span>Mistake limit</span><b>' + sev.mistakeLimit + (timed ? ' · wrong move −' + D.STEP_TIME_PENALTY + 's' : ' · wrong move +1') + '</b></div>' +
      '</div>' +
      callouts.join('') +
      '</div>' +
      '<div class="panel-actions">' +
      '<button type="button" class="btn btn-ghost" data-close-panel>Not Now</button>' +
      '<button type="button" class="btn ' + (inc.severity === 3 ? 'btn-danger' : 'btn-primary') + '" data-action="accept" ' + disabled + '>' + acceptLabel + '</button>' +
      '</div></div>';
  }

  function jobHtml(uid, shake) {
    const inc = state.activeJob && state.activeJob.uid === uid ? state.activeJob : incidentByUid(uid);
    if (!inc || inc.status !== 'active') return '';
    const ride = D.ridersOf(inc.rideId);
    const sev = D.SEVERITY[inc.severity];
    const step = inc.steps[inc.stepIndex];
    if (!step) return '';
    const timed = isTimed();
    const dots = inc.steps.map((_, i) => '<i class="' + (i < inc.stepIndex ? 'done' : i === inc.stepIndex ? 'now' : '') + '"></i>').join('');
    const chips = '<div style="display:flex;gap:6px;align-items:center">' + sevChipHtml(inc.severity) + '</div>';
    return '<div class="panel-scroll">' + heroHtml(ride, true, chips, true, 'Minimise') +
      '<div class="panel-body">' +
      (timed ? '<div class="timer" id="job-timer"><span class="timer-label">Time left</span><div class="timer-bar"><i class="timer-fill" id="job-timer-fill"></i></div><span class="timer-text" id="job-timer-text">' + fmtSec(inc.jobLeft) + '</span></div>' : '<div class="callout info"><span>i</span><div><b>Relaxed shift:</b> no time limit on this job. Watch your mistake limit.</div></div>') +
      '<div class="step-top"><span class="step-count">Step ' + (inc.stepIndex + 1) + ' of ' + inc.steps.length + '</span><div class="dots">' + dots + '</div></div>' +
      '<div class="job-meta"><span>Mistakes: <span class="mistakes ' + (inc.mistakes === 0 ? 'zero' : '') + '">' + inc.mistakes + '/' + sev.mistakeLimit + '</span></span><span>' + (timed ? 'Wrong move: −' + D.STEP_TIME_PENALTY + 's' : 'Wrong move: +1 mistake') + '</span><span style="margin-left:auto;color:#9fb0c8">' + esc(inc.title) + '</span></div>' +
      '<div class="step-card enter ' + (shake ? 'shake' : '') + '" id="step-card">' +
      '<div class="step-title">' + esc(step.title) + '</div>' +
      '<div class="step-prompt">' + esc(step.prompt) + '</div>' +
      stepZoneHtml(step, inc) +
      (inc._feedback ? '<div class="feedback ' + inc._feedback.type + '" id="step-feedback">' + esc(inc._feedback.text) + '</div>' : '') +
      '</div>' +
      '</div>' +
      '<div class="panel-actions"><button type="button" class="btn btn-ghost" data-close-panel>Minimise Job</button></div>' +
      '</div>';
  }

  function fmtNum(v) {
    const n = Number(v);
    return Math.abs(n - Math.round(n)) < 0.001 ? String(Math.round(n)) : String(n);
  }

  function stepZoneHtml(step, inc) {
    if (step.kind === 'choice') {
      return '<div class="opt-list">' + step.options.map((o, i) =>
        '<button type="button" class="opt" data-opt="' + i + '"><span class="key">' + 'ABCDEFGH'[i] + '</span><span>' + esc(o) + '</span></button>').join('') + '</div>';
    }
    if (step.kind === 'multi') {
      state.multiSel = new Set();
      return '<div class="opt-list">' + step.options.map((o, i) =>
        '<button type="button" class="opt multi" data-opt="' + i + '"><span class="box">✓</span><span>' + esc(o) + '</span></button>').join('') + '</div>' +
        '<button type="button" class="btn btn-primary btn-block" data-action="confirm-multi">' + esc(step.confirm || 'Confirm') + '</button>';
    }
    if (step.kind === 'toggles') {
      state.switches = step.switches.map((s) => !!s.initial);
      return '<div class="switch-list">' + step.switches.map((s, i) =>
        '<div class="switch-row"><span class="sw-label">' + esc(s.label) + '</span>' +
        '<button type="button" class="toggle ' + (s.initial ? 'on' : '') + '" data-sw="' + i + '" aria-label="' + esc(s.label) + '">' + (s.initial ? 'ON' : 'OFF') + '</button></div>').join('') + '</div>' +
        '<button type="button" class="btn btn-primary btn-block" data-action="confirm-toggles">' + esc(step.confirm || 'Confirm') + '</button>';
    }
    if (step.kind === 'hold') {
      state.hold = { active: true, holding: false, value: 0, min: step.targetMin, max: step.targetMax, rate: step.rate || 28, releaseFn: null };
      return '<div class="gauge"><div class="gauge-zone" style="left:' + step.targetMin + '%;width:' + (step.targetMax - step.targetMin) + '%"></div><div class="gauge-fill" id="hold-fill"></div><div class="gauge-read" id="hold-read">0%</div></div>' +
        '<div class="gauge-marks"><span>0%</span><span style="color:var(--green)">Green zone ' + step.targetMin + '–' + step.targetMax + '%</span><span>100%</span></div>' +
        '<button type="button" class="hold-btn" id="hold-btn">Hold to fill gauge</button>';
    }
    if (step.kind === 'slider') {
      const span = step.max - step.min;
      const left = ((step.targetMin - step.min) / span) * 100;
      const width = ((step.targetMax - step.targetMin) / span) * 100;
      const initPct = ((step.initial - step.min) / span) * 100;
      return '<div class="gauge"><div class="gauge-zone" style="left:' + left.toFixed(2) + '%;width:' + width.toFixed(2) + '%"></div><div class="gauge-fill" id="slider-fill" style="width:' + initPct.toFixed(2) + '%"></div></div>' +
        '<div class="gauge-marks"><span>' + fmtNum(step.min) + step.unit + '</span><span style="color:var(--green)">Green zone ' + fmtNum(step.targetMin) + '–' + fmtNum(step.targetMax) + step.unit + '</span><span>' + fmtNum(step.max) + step.unit + '</span></div>' +
        '<input type="range" class="slider-input" id="slider-input" min="' + step.min + '" max="' + step.max + '" step="0.1" value="' + step.initial + '" aria-label="' + esc(step.label) + '">' +
        '<div class="value-row"><span>' + esc(step.label) + '</span><span><b id="slider-read">' + fmtNum(step.initial) + '</b>' + esc(step.unit) + '</span></div>' +
        '<button type="button" class="btn btn-primary btn-block" data-action="confirm-slider">Set and confirm</button>';
    }
    if (step.kind === 'code') {
      state.codeProgress = 0;
      const seq = step.sequence.map((k, i) => (i ? '<span class="seq-arrow">→</span>' : '') + '<span class="seq-chip">' + esc(k) + '</span>').join('');
      const bars = step.sequence.map(() => '<i></i>').join('');
      return '<div class="code-seq">' + seq + '</div>' +
        '<div class="code-progress" id="code-progress">' + bars + '</div>' +
        '<div class="keypad">' + step.keys.map((k) => '<button type="button" class="key-btn" data-key="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div>';
    }
    if (step.kind === 'bolts') {
      state.boltsTight = new Set();
      let out = '<div class="bolts">';
      for (let i = 0; i < step.count; i++) {
        out += '<button type="button" class="bolt" data-bolt="' + i + '" aria-label="Tighten bolt ' + (i + 1) + '"><span class="bolt-num">B' + (i + 1) + '</span></button>';
      }
      return out + '</div>';
    }
    return '';
  }

  function resultHtml(uid) {
    const inc = incidentByUid(uid);
    if (!inc) return '';
    const ride = D.ridersOf(inc.rideId);
    const sev = D.SEVERITY[inc.severity];
    const outcome = inc.outcome || (state.lastResultMeta && state.lastResultMeta.outcome) || null;
    if (inc.success) {
      const b = inc.xpBreakdown || { base: 0, speed: 0, clean: 0, total: 0 };
      const rows = '<div class="xp-row"><span>Job complete (' + sev.name + ')</span><b>+' + b.base + ' XP</b></div>' +
        (b.speed ? '<div class="xp-row"><span>Speed bonus</span><b>+' + b.speed + ' XP</b></div>' : '') +
        (b.clean ? '<div class="xp-row"><span>Clean job bonus (no mistakes)</span><b>+' + b.clean + ' XP</b></div>' : '') +
        '<div class="xp-row total"><span>Total earned</span><b>+' + b.total + ' XP</b></div>';
      let rankNote = '';
      if (inc.rankUpTo != null) {
        const nr = D.RANKS[inc.rankUpTo];
        rankNote = '<div class="rankup-note"><span>★</span><div><b>Promoted to ' + esc(nr.name) + '.</b> ' + esc(nr.blurb) + ' New calls unlocked: ' + esc(nr.unlocks) + '.</div></div>';
      }
      return '<div class="panel-scroll">' + heroHtml(ride, true, sevChipHtml(inc.severity), false) +
        '<div class="panel-body"><div class="result ok">' +
        '<div class="result-icon ok">✓</div>' +
        '<h3>Ride restored</h3>' +
        '<p>' + esc(ride.name) + ' is back in service. <b>' + esc(inc.title) + '</b> is closed out.</p>' +
        rankNote +
        '<div class="xp-rows">' + rows + '</div>' +
        '<button type="button" class="btn btn-primary" data-action="back">Back to Park</button>' +
        '</div></div></div>';
    }
    const why = inc.failReason === 'timeout' ? 'The job timer ran out before the repair was finished.' : inc.failReason === 'ignored' ? 'The response window ran out.' : 'Too many mistakes on the job (limit ' + sev.mistakeLimit + ').';
    let callout;
    if (outcome === 'arrested') callout = '<div class="callout danger"><span>!</span><div><b>You are under arrest.</b> A failed critical incident is a serious safety failure. This save ends here.</div></div>';
    else if (outcome === 'fired') callout = '<div class="callout danger"><span>!</span><div><b>Three penalty marks.</b> You are fired. This save ends here.</div></div>';
    else callout = '<div class="callout warn"><span>!</span><div><b>1 penalty mark added.</b> You now have ' + save.marks + ' of ' + D.MARKS_FIRED + '. At ' + D.MARKS_FIRED + ' marks you are fired.</div></div>';
    return '<div class="panel-scroll">' + heroHtml(ride, true, sevChipHtml(inc.severity), false) +
      '<div class="panel-body"><div class="result bad">' +
      '<div class="result-icon bad">✕</div>' +
      '<h3>Incident failed</h3>' +
      '<p>' + why + ' <b>' + esc(ride.name) + ' — ' + esc(inc.title) + '</b>.</p>' +
      '<div class="xp-rows"><div class="xp-row"><span>Penalty marks</span><b>' + save.marks + ' / ' + D.MARKS_FIRED + '</b></div><div class="xp-row"><span>XP earned</span><b>0 XP</b></div></div>' +
      callout +
      '<button type="button" class="btn ' + (outcome ? 'btn-danger' : 'btn-primary') + '" data-action="back">' + (outcome ? 'Face the outcome' : 'Back to Park') + '</button>' +
      '</div></div></div>';
  }

  function updateBriefLive() {
    const panel = state.panel;
    if (!panel || panel.mode !== 'brief') return;
    const inc = incidentByUid(panel.uid);
    if (!inc || inc.status !== 'pending') return;
    if (!isTimed()) return;
    const ratio = clamp(inc.responseLeft / inc.responseMax, 0, 1);
    const fill = $('#resp-fill');
    const txt = $('#resp-text');
    const wrap = $('#brief-timer');
    if (fill) fill.style.width = (ratio * 100).toFixed(1) + '%';
    if (txt) txt.textContent = fmtSec(inc.responseLeft);
    if (wrap) {
      wrap.classList.toggle('warn', ratio <= 0.5 && ratio > 0.25);
      wrap.classList.toggle('danger', ratio <= 0.25);
    }
  }

  function updateHoldUi() {
    const h = state.hold;
    if (!h) return;
    const fill = $('#hold-fill');
    const read = $('#hold-read');
    if (fill) {
      fill.style.width = h.value.toFixed(1) + '%';
      fill.classList.toggle('over', h.value > h.max);
    }
    if (read) read.textContent = Math.round(h.value) + '%';
  }

  /* =========================================================
     STEP EVENTS AND HOLD MECHANICS
     ========================================================= */
  function later(fn, ms) {
    const t = setTimeout(() => {
      const i = state.stepTimeouts.indexOf(t);
      if (i >= 0) state.stepTimeouts.splice(i, 1);
      fn();
    }, ms);
    state.stepTimeouts.push(t);
    return t;
  }

  function clearStepTimeouts() {
    state.stepTimeouts.forEach(clearTimeout);
    state.stepTimeouts = [];
  }

  function stopHoldSound() { S.pump(false); }

  function abortHold() {
    const h = state.hold;
    if (!h) return;
    h.holding = false;
    h.value = 0;
    h.releaseFn = null;
    stopHoldSound();
    const btn = $('#hold-btn');
    if (btn) btn.classList.remove('holding');
    updateHoldUi();
  }

  function bindPanelCommon() {
    const panel = state.panel;
    if (!panel) return;
    $$('[data-close-panel]').forEach((b) => b.addEventListener('click', () => { S.play('close'); closePanel(); }));
    const accept = $('[data-action="accept"]');
    if (accept) accept.addEventListener('click', () => { if (state.panel && state.panel.mode === 'brief') acceptIncident(state.panel.uid); });
    const back = $('[data-action="back"]');
    if (back) back.addEventListener('click', () => {
      S.play('ui');
      const meta = state.lastResultMeta;
      if (meta && meta.outcome) { endCareer(meta.outcome, save.endedReason); return; }
      closePanel();
    });
  }

  function bindStepEvents() {
    const inc = state.activeJob;
    if (!inc) return;
    const step = inc.steps[inc.stepIndex];
    const card = $('#step-card');
    if (!step || !card) return;
    const token = state.jobToken;
    const alive = () => state.jobToken === token && state.activeJob === inc && state.panel && state.panel.mode === 'job';

    if (step.kind === 'choice') {
      $$('.opt', card).forEach((btn) => btn.addEventListener('click', () => {
        if (!alive()) return;
        const idx = Number(btn.dataset.opt);
        if (idx === step.answer) {
          btn.classList.add('correct');
          S.play('ok');
          later(() => { if (alive()) stepDone(); }, 240);
        } else {
          btn.classList.add('wrong');
          stepWrong(step.hint ? 'Not quite. ' + step.hint : 'That is not the right action.');
        }
      }));
      return;
    }

    if (step.kind === 'multi') {
      $$('.opt', card).forEach((btn) => btn.addEventListener('click', () => {
        if (!alive()) return;
        const i = Number(btn.dataset.opt);
        if (state.multiSel.has(i)) state.multiSel.delete(i); else state.multiSel.add(i);
        btn.classList.toggle('selected', state.multiSel.has(i));
        S.play('switch');
      }));
      const confirm = $('[data-action="confirm-multi"]', card);
      if (confirm) confirm.addEventListener('click', () => {
        if (!alive()) return;
        const answers = step.answers.slice().sort((a, b) => a - b);
        const picked = Array.from(state.multiSel).sort((a, b) => a - b);
        const same = answers.length === picked.length && answers.every((a, i) => a === picked[i]);
        if (same) { S.play('ok'); stepDone(); }
        else {
          const msg = step.answers.length > 1 ? 'Not the right combination. ' : 'That is not the right choice. ';
          stepWrong(msg + (step.hint ? step.hint : 'Think about what this incident really needs.'));
        }
      });
      return;
    }

    if (step.kind === 'toggles') {
      $$('.toggle', card).forEach((btn) => btn.addEventListener('click', () => {
        if (!alive()) return;
        const i = Number(btn.dataset.sw);
        state.switches[i] = !state.switches[i];
        btn.classList.toggle('on', state.switches[i]);
        btn.textContent = state.switches[i] ? 'ON' : 'OFF';
        S.play('switch');
      }));
      const confirm = $('[data-action="confirm-toggles"]', card);
      if (confirm) confirm.addEventListener('click', () => {
        if (!alive()) return;
        const ok = step.switches.every((s, i) => !!state.switches[i] === !!s.target);
        if (ok) { S.play('ok'); stepDone(); }
        else {
          const wrongCount = step.switches.filter((s, i) => !!state.switches[i] !== !!s.target).length;
          stepWrong(wrongCount + ' switch' + (wrongCount === 1 ? ' is' : 'es are') + ' in the wrong position. Follow the isolation order exactly.');
        }
      });
      return;
    }

    if (step.kind === 'hold') {
      const h = state.hold;
      const btn = $('#hold-btn');
      if (!h || !btn) return;
      const startHold = (e) => {
        if (!alive() || h.holding) return;
        h.holding = true;
        btn.classList.add('holding');
        S.pump(true);
        if (e && e.pointerId != null && btn.setPointerCapture) { try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
      };
      const endHold = () => {
        if (!alive() || !h.holding) return;
        h.holding = false;
        btn.classList.remove('holding');
        S.pump(false);
        const v = h.value;
        if (v >= h.min && v <= h.max) { S.play('ok'); stepDone(); return; }
        const msg = v < h.min
          ? 'Too low: you released at ' + Math.round(v) + '%. Hold until the needle is inside the green zone (' + h.min + '–' + h.max + '%).'
          : 'Too high: you released at ' + Math.round(v) + '%. Release inside the green zone (' + h.min + '–' + h.max + '%).';
        stepWrong(msg);
      };
      h.releaseFn = endHold;
      btn.addEventListener('pointerdown', startHold);
      btn.addEventListener('pointerup', endHold);
      btn.addEventListener('pointercancel', endHold);
      btn.addEventListener('lostpointercapture', () => { if (h.holding) endHold(); });
      btn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); startHold(); } });
      btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endHold(); } });
      return;
    }

    if (step.kind === 'slider') {
      const input = $('#slider-input', card);
      const fill = $('#slider-fill', card);
      const read = $('#slider-read', card);
      const span = step.max - step.min;
      if (input) input.addEventListener('input', () => {
        const v = Number(input.value);
        if (fill) fill.style.width = clamp(((v - step.min) / span) * 100, 0, 100).toFixed(2) + '%';
        if (read) read.textContent = fmtNum(v);
      });
      const confirm = $('[data-action="confirm-slider"]', card);
      if (confirm) confirm.addEventListener('click', () => {
        if (!alive()) return;
        const v = input ? Number(input.value) : step.initial;
        if (v >= step.targetMin && v <= step.targetMax) { S.play('ok'); stepDone(); }
        else stepWrong('The dial is at ' + fmtNum(v) + step.unit + ', outside the green zone (' + fmtNum(step.targetMin) + '–' + fmtNum(step.targetMax) + step.unit + '). Adjust it and confirm again.');
      });
      return;
    }

    if (step.kind === 'code') {
      const bars = $$('#code-progress i', card);
      const updateBars = () => bars.forEach((b, i) => b.classList.toggle('on', i < state.codeProgress));
      $$('.key-btn', card).forEach((btn) => btn.addEventListener('click', () => {
        if (!alive()) return;
        const key = btn.dataset.key;
        if (key === step.sequence[state.codeProgress]) {
          btn.classList.remove('hit');
          void btn.offsetWidth;
          btn.classList.add('hit');
          state.codeProgress++;
          updateBars();
          S.play('switch');
          if (state.codeProgress >= step.sequence.length) {
            S.play('ok');
            later(() => { if (alive()) stepDone(); }, 240);
          }
        } else {
          stepWrong('Wrong key. The sequence restarts. Read the work order carefully.');
        }
      }));
      return;
    }

    if (step.kind === 'bolts') {
      $$('.bolt', card).forEach((btn) => btn.addEventListener('click', () => {
        if (!alive()) return;
        const i = Number(btn.dataset.bolt);
        if (state.boltsTight.has(i)) return;
        state.boltsTight.add(i);
        btn.classList.add('tight');
        S.play('bolt');
        if (state.boltsTight.size >= step.count) {
          S.play('ok');
          later(() => { if (alive()) stepDone(); }, 320);
        }
      }));
    }
  }

  window.addEventListener('pointerup', () => {
    const h = state.hold;
    if (h && h.holding && typeof h.releaseFn === 'function') h.releaseFn();
  });

  /* =========================================================
     MARKER CLICKS, LIVE UI, SIMULATION TICK, LOOP
     ========================================================= */
  function onMarkerClick(rideId) {
    if (!state.shift || state.shift.ended) return;
    const inc = incidentForRide(rideId);
    const panelEl = $('#side-panel');
    const nextMode = inc ? (inc.status === 'active' ? 'job' : 'brief') : 'info';
    const nextUid = inc ? inc.uid : rideId;
    const alreadyShowing = panelEl.classList.contains('open') && state.panel && state.panel.mode === nextMode && (state.panel.uid === nextUid || state.panel.rideId === nextUid);
    if (alreadyShowing) return;
    if (inc) {
      if (inc.status === 'pending') removeIncidentToast(inc.uid);
      state.panel = { mode: nextMode, uid: inc.uid };
    } else {
      state.panel = { mode: 'info', rideId };
    }
    renderPanel();
    openPanel(true);
  }

  function updateLiveUI() {
    const sh = state.shift;
    if (!sh) return;
    updateClockUi();
    updateBriefLive();
    const job = state.activeJob;
    if (job && job.status === 'active' && isTimed()) {
      const ratio = clamp(job.jobLeft / job.jobMax, 0, 1);
      const fill = $('#job-timer-fill');
      const txt = $('#job-timer-text');
      const wrap = $('#job-timer');
      if (fill) fill.style.width = (ratio * 100).toFixed(1) + '%';
      if (txt) txt.textContent = fmtSec(job.jobLeft);
      if (wrap) {
        wrap.classList.toggle('warn', ratio <= 0.5 && ratio > 0.25);
        wrap.classList.toggle('danger', ratio <= 0.25);
      }
    }
    if (isTimed()) {
      $$('#job-board .job-card').forEach((el) => {
        const inc = incidentByUid(el.dataset.uid);
        if (!inc) return;
        const active = inc.status === 'active';
        const locked = !active && !canRespond(inc);
        const remain = active ? inc.jobLeft : inc.responseLeft;
        const max = active ? inc.jobMax : inc.responseMax;
        const t = el.querySelector('.jc-time');
        if (t) t.textContent = locked ? '—' : fmtSec(remain);
        const bar = el.querySelector('.jc-bar i');
        if (bar) bar.style.width = clamp((remain / max) * 100, 0, 100).toFixed(1) + '%';
      });
    }
    const crit = sh.incidents.some((i) => (i.status === 'pending' || i.status === 'active') && i.severity === 3 && canRespond(i));
    if (crit !== state.tensionOn) {
      state.tensionOn = crit;
      S.setTension(crit ? 1 : 0);
    }
  }

  function simulationTick(dt) {
    const sh = state.shift;
    if (!sh || sh.ended || sh.freeze) return;
    sh.time = Math.min(D.SHIFT_END, sh.time + dt * D.MINUTES_PER_SECOND);

    if (!sh.timeUp && sh.time < D.SHIFT_LAST_CALL && sh.time >= sh.nextSpawnAt) {
      const pending = sh.incidents.filter((i) => i.status === 'pending').length;
      if (pending < D.MAX_PENDING) {
        spawnIncident();
        const gapMin = isTimed() ? D.SPAWN_MIN : 46;
        const gapMax = isTimed() ? D.SPAWN_MAX : 72;
        sh.nextSpawnAt = sh.time + rand(gapMin, gapMax) + (state.activeJob ? 8 : 0);
      } else {
        sh.nextSpawnAt = sh.time + 5;
      }
      if (sh.ended || sh.freeze) return;
    }

    if (isTimed()) {
      for (const inc of sh.incidents.slice()) {
        if (inc.status !== 'pending') continue;
        inc.responseLeft -= dt;
        if (inc.responseLeft <= 0) {
          inc.responseLeft = 0;
          missIncident(inc);
          if (sh.ended || sh.freeze) return;
        }
      }
    }

    const job = state.activeJob;
    if (job && job.status === 'active' && isTimed()) {
      job.jobLeft -= dt;
      if (job.jobLeft <= 10.5 && job.jobLeft > 0) {
        const s = Math.ceil(job.jobLeft);
        if (s !== state.lastTickSec) { state.lastTickSec = s; S.play('tick'); }
      }
      if (job.jobLeft <= 0) {
        job.jobLeft = 0;
        failJob('timeout');
        if (sh.ended || sh.freeze) return;
      }
    }

    if (state.hold && state.hold.holding) {
      const h = state.hold;
      h.value = Math.min(100, h.value + h.rate * dt);
      updateHoldUi();
    }

    if (!sh.lastCall && sh.time >= D.SHIFT_LAST_CALL) {
      sh.lastCall = true;
      addRadio('Dispatch: 16:00 last call. No new faults will be raised after this time.', 'info');
      showToast('info', '16:00 — Last call', 'Finish open jobs before the shift ends at 17:00.', 4200);
    }
    if (!sh.timeUp && sh.time >= D.SHIFT_END) handleTimeUp();
  }

  function isSimRunning() {
    return state.screen === 'game' && !!state.shift && !state.shift.ended && !state.shift.freeze && !state.paused && !state.modal;
  }

  let lastFrame = performance.now();
  function loop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (state.screen === 'game' && state.shift) {
      const running = isSimRunning();
      if (running) simulationTick(dt);
      FX.step(running ? dt : 0);
      FX.render();
      state.uiAcc += dt;
      if (state.uiAcc >= 0.1) {
        state.uiAcc = 0;
        updateLiveUI();
      }
    }
    requestAnimationFrame(loop);
  }

  /* =========================================================
     ADMIN CONTROL ROOM BRIDGE
     ========================================================= */
  function adminSync() {
    if (!save) return;
    save.rank = D.rankForXp(save.xp);
    if (state.shift && state.shift.snapshot) {
      state.shift.snapshot = { xp: save.xp, marks: save.marks, day: save.day, stats: JSON.parse(JSON.stringify(save.stats)) };
    }
  }

  function adminRefresh() {
    if (save) save.rank = D.rankForXp(save.xp);
    if (state.screen === 'title') renderTitle();
    updateHUD();
    updateMarkers();
    updateJobBoard();
    updateLiveUI();
    if (state.panel && state.panel.mode !== 'job') renderPanel();
  }

  function adminAddXp(delta) {
    if (!save) return null;
    const prev = save.rank;
    save.xp = clamp(Math.floor(save.xp + delta), 0, 999999);
    save.rank = D.rankForXp(save.xp);
    adminSync();
    persist();
    adminRefresh();
    if (save.rank > prev && state.screen === 'game') showToast('rank', 'RANK UP — ' + D.RANKS[save.rank].name, D.RANKS[save.rank].unlocks, 4200);
    return { xp: save.xp, rank: save.rank, rankedUp: save.rank > prev };
  }

  function adminSetXp(n) {
    if (!save) return null;
    return adminAddXp(clamp(Math.floor(n), 0, 999999) - save.xp);
  }

  function adminSetRank(i) {
    if (!save) return null;
    const idx = clamp(Math.floor(i), 0, D.RANKS.length - 1);
    save.xp = D.RANKS[idx].xp;
    return adminAddXp(0);
  }

  function adminSetMarks(n) {
    if (!save) return null;
    save.marks = clamp(Math.floor(n), 0, D.MARKS_FIRED);
    adminSync();
    persist();
    adminRefresh();
    return { marks: save.marks };
  }

  function adminSetDay(n) {
    if (!save) return null;
    save.day = clamp(Math.floor(n), 1, 999);
    if (state.shift) state.shift.day = save.day;
    adminSync();
    persist();
    adminRefresh();
    return { day: save.day };
  }

  function adminSetTime(min) {
    const sh = state.shift;
    if (!sh || sh.ended) return { error: 'No shift is running. Start or continue a career first.' };
    if (sh.timeUp) return { error: 'The shift has already ended.' };
    sh.time = clamp(min, D.SHIFT_START, D.SHIFT_END - 1);
    if (sh.nextSpawnAt < sh.time + 1) sh.nextSpawnAt = sh.time + 1;
    sh.lastCall = sh.time >= D.SHIFT_LAST_CALL;
    updateClockUi();
    updateTints(true);
    updateLiveUI();
    return { time: sh.time, text: fmtClock(sh.time) };
  }

  function adminSpawn(rideId, severity, tplId) {
    const sh = state.shift;
    if (!save) return { error: 'Start a career first.' };
    if (!sh || sh.ended) return { error: 'No shift is running. Start or continue a career first.' };
    if (save.status !== 'active') return { error: 'This career has ended. Revive it first.' };
    if (sh.timeUp) return { error: 'The shift has ended.' };
    if (rideId && incidentForRide(rideId)) return { error: 'That ride already has an open job. Clear it first.' };
    let sev = severity != null ? severity : undefined;
    if (!tplId && rideId && sev == null) {
      // "Any severity" on a chosen ride: pick one of the severities that ride can have.
      const choices = [0, 1, 2, 3].filter((n) => D.INCIDENTS.some((t) => t.rideId === rideId && t.severity === n));
      if (choices.length) sev = pick(choices);
    }
    const inc = spawnIncident({
      rideId: rideId || undefined,
      severity: sev,
      tplId: tplId || undefined,
      admin: true
    });
    if (!inc) return { error: 'No incident could be started. Clear an open job or try another ride.' };
    return { inc };
  }

  function adminRandom() {
    const sh = state.shift;
    if (!save) return { error: 'Start a career first.' };
    if (!sh || sh.ended) return { error: 'No shift is running. Start or continue a career first.' };
    if (save.status !== 'active') return { error: 'This career has ended. Revive it first.' };
    if (sh.timeUp) return { error: 'The shift has ended.' };
    const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    for (const s of order) {
      const inc = spawnIncident({ severity: s, admin: true });
      if (inc) return { inc };
    }
    return { error: 'No incident could be started. Clear all open jobs first.' };
  }

  function adminClearIncidents() {
    const sh = state.shift;
    if (!sh) return { error: 'No shift is running.' };
    let count = 0;
    for (const inc of sh.incidents) {
      if (inc.status === 'pending' || inc.status === 'active') {
        inc.status = 'done';
        inc.success = false;
        inc.outcome = null;
        removeIncidentToast(inc.uid);
        count++;
      }
    }
    clearStepTimeouts();
    stopHoldSound();
    state.hold = null;
    state.jobToken++;
    state.activeJob = null;
    state.panel = null;
    state.lastResultMeta = null;
    state.multiSel = new Set();
    state.switches = [];
    state.codeProgress = 0;
    state.boltsTight = new Set();
    const sp = $('#side-panel');
    if (sp) { sp.classList.remove('open'); sp.innerHTML = ''; }
    $('#screen-game').classList.remove('panel-open');
    FX.setIncidents([]);
    S.setTension(0);
    state.tensionOn = false;
    if (sh.freeze && save && save.status === 'active') sh.freeze = false;
    updateMarkers();
    updateJobBoard();
    updateLiveUI();
    updateHUD();
    return { count };
  }

  function adminEndShift() {
    const sh = state.shift;
    if (!sh || sh.ended) return { error: 'No shift is running.' };
    if (!save || save.status !== 'active') return { error: 'This career has ended. Start a new career first.' };
    $('#modal-root').innerHTML = '';
    state.modal = null;
    state.paused = false;
    abortHold();
    if (!sh.timeUp) handleTimeUp();
    if (!state.activeJob && !(state.panel && state.panel.mode === 'result')) maybeEndShift();
    return { ok: true };
  }

  function adminRevive() {
    if (!save) return { error: 'No career to revive.' };
    if (save.status === 'active') return { error: 'This career is already active.' };
    save.status = 'active';
    save.endedReason = '';
    save.endedDay = 0;
    if (save.marks >= D.MARKS_FIRED) save.marks = 0;
    clearStepTimeouts();
    stopHoldSound();
    state.hold = null;
    state.activeJob = null;
    state.panel = null;
    state.shift = null;
    state.lastResultMeta = null;
    const sp = $('#side-panel');
    if (sp) { sp.classList.remove('open'); sp.innerHTML = ''; }
    $('#screen-game').classList.remove('panel-open');
    $('#alert-stack').innerHTML = '';
    FX.setEnabled(false);
    FX.setIncidents([]);
    S.setTension(0);
    showScreen('title');
    renderTitle();
    persist();
    return { ok: true };
  }

  function adminRename(raw) {
    if (!save) return { error: 'Start a career first.' };
    const name = String(raw || '').trim().replace(/\s+/g, ' ');
    if (name.length < 2) return { error: 'Enter a name with at least 2 characters.' };
    save.name = name.slice(0, 18);
    persist();
    return { name: save.name };
  }

  function adminResetCareer() {
    if (!save) return { error: 'No career to reset.' };
    const fresh = {
      version: 1, name: save.name, color: save.color, mode: save.mode, muted: state.muted,
      xp: 0, rank: 0, marks: 0, day: 1, status: 'active', endedReason: '', endedDay: 0,
      stats: { fixed: 0, perfect: 0, failed: 0, missed: 0, criticalFixed: 0, shifts: 0, xpTotal: 0, bestJob: 0 },
      createdAt: new Date().toISOString()
    };
    for (const k of Object.keys(save)) delete save[k];
    Object.assign(save, fresh);
    clearStepTimeouts();
    stopHoldSound();
    state.hold = null;
    state.jobToken++;
    state.activeJob = null;
    state.panel = null;
    state.lastResultMeta = null;
    state.multiSel = new Set();
    state.switches = [];
    state.codeProgress = 0;
    state.boltsTight = new Set();
    const sp = $('#side-panel');
    if (sp) { sp.classList.remove('open'); sp.innerHTML = ''; }
    $('#screen-game').classList.remove('panel-open');
    if (state.screen === 'game') { state.shift = null; startShift(); }
    persist();
    return { ok: true };
  }

  OPM.Admin.init({
    getSave: () => save,
    getShift: () => state.shift,
    beginModal(name, html) {
      state.modal = name;
      state.paused = false;
      mountModal(html);
    },
    closeAdmin() {
      if (state.modal !== 'admin' && state.modal !== 'admin-lock') return;
      $('#modal-root').innerHTML = '';
      state.modal = null;
      state.paused = false;
      abortHold();
      stopHoldSound();
      if (state.screen === 'title') renderTitle();
      if (state.shift && !state.shift.ended) {
        updateHUD();
        updateMarkers();
        updateJobBoard();
        updateLiveUI();
        if (state.shift.timeUp) setTimeout(maybeEndShift, 60);
      }
    },
    refresh() { adminRefresh(); },
    addXp: adminAddXp,
    setXp: adminSetXp,
    setRank: adminSetRank,
    setMarks: adminSetMarks,
    setDay: adminSetDay,
    setTime: adminSetTime,
    spawnEvent: adminSpawn,
    randomEvent: adminRandom,
    clearIncidents: adminClearIncidents,
    endShiftNow: adminEndShift,
    revive: adminRevive,
    rename: adminRename,
    resetCareer: adminResetCareer
  });

  /* =========================================================
     DEBUG / TEST API
     ========================================================= */
  // Test hooks exist only when the app is launched with OPM_TEST=1 (used by the automated tests).
  if (window.nativeSave && window.nativeSave.testMode) window.__game = {
    get state() { return state; },
    get save() { return save; },
    debug: {
      spawn(severity, rideId, tplId) { return spawnIncident({ severity, rideId, tplId }); },
      setTime(min) { if (state.shift) { state.shift.time = min; updateClockUi(); } },
      accept(uid) { acceptIncident(uid); },
      setXp(xp) { if (save) { save.xp = xp; updateHUD(); } },
      setMarks(n) { if (save) { save.marks = n; updateHUD(); } },
      forceTimeUp() { handleTimeUp(); },
      stepInfo() {
        const j = state.activeJob;
        return j ? { stepIndex: j.stepIndex, kind: j.steps[j.stepIndex].kind, mistakes: j.mistakes, jobLeft: j.jobLeft } : null;
      }
    }
  };

  boot();
})();
