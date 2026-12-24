/* Alton Towers - Ride Rescue :: admin control room (password protected) */
'use strict';

(function () {
  const PASSWORD = 'TOWERSACCESS54321';
  const D = OPM.DATA;
  let api = null;
  const ui = { ride: '', sev: '', tpl: '', msg: '', msgType: 'info', confirmReset: false };

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function init(apiObj) {
    api = apiObj;
    const hud = $('#btn-admin');
    if (hud) hud.addEventListener('click', openLock);
    const title = $('#btn-admin-title');
    if (title) title.addEventListener('click', openLock);
  }

  function openLock() {
    if (!api) return;
    ui.msg = '';
    api.beginModal('admin-lock', lockHtml());
    bindLock();
    const input = $('#adm-pass');
    if (input) setTimeout(() => input.focus(), 60);
  }

  function lockHtml() {
    return `<div class="modal-back" data-back>
      <div class="modal">
        <button class="modal-close" data-admin-close aria-label="Close">✕</button>
        <div class="modal-kicker">STAFF ONLY · CONTROL ROOM</div>
        <h2>Admin access</h2>
        <p class="sub">Enter the admin password to open the control room. The password is case sensitive: capital letters must be capitals.</p>
        <label class="field-label" for="adm-pass">Password</label>
        <input class="name-input" id="adm-pass" type="password" maxlength="40" autocomplete="off" spellcheck="false">
        <div class="error-text" id="adm-err">${esc(ui.msg)}</div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-admin-close>Cancel</button>
          <button class="btn btn-primary" id="adm-unlock">Unlock</button>
        </div>
      </div>
    </div>`;
  }

  function bindLock() {
    const close = api.closeAdmin;
    document.querySelectorAll('#modal-root [data-admin-close]').forEach((b) => b.addEventListener('click', close));
    const input = $('#adm-pass');
    const err = $('#adm-err');
    const tryUnlock = () => {
      if (input.value === PASSWORD) {
        ui.msg = '';
        openPanel();
      } else {
        ui.msg = 'Access denied. Wrong password.';
        err.textContent = ui.msg;
        input.value = '';
        input.focus();
      }
    };
    $('#adm-unlock').addEventListener('click', tryUnlock);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); tryUnlock(); } });
    input.addEventListener('input', () => { err.textContent = ''; });
  }

  function openPanel() {
    if (!api) return;
    ui.confirmReset = false;
    api.beginModal('admin', panelHtml());
    bindPanel();
  }

  function rideName(id) {
    const r = D.ridersOf(id);
    return r ? r.name : id;
  }

  function panelHtml() {
    const save = api.getSave();
    const shift = api.getShift();
    const sevSel = ui.sev === '' ? '' : Number(ui.sev);
    const rides = D.RIDES.map((r) => `<option value="${esc(r.id)}" ${ui.ride === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('');
    const sevs = D.SEVERITY.map((s, i) => `<option value="${i}" ${ui.sev === String(i) ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
    let tplOpts = '';
    if (ui.ride && ui.sev !== '') {
      const list = D.INCIDENTS.filter((t) => t.rideId === ui.ride && t.severity === sevSel);
      tplOpts = `<option value="">Random incident</option>` + list.map((t) => `<option value="${esc(t.id)}" ${ui.tpl === t.id ? 'selected' : ''}>${esc(t.title)}</option>`).join('');
    }
    const tplDisabled = ui.ride && ui.sev !== '' ? '' : 'disabled';
    const tplHint = ui.ride && ui.sev !== '' ? '' : '<option value="">Pick a ride and severity first</option>';

    const noCareer = !save ? '<div class="admin-note">No career yet. Start a career on the title screen first.</div>' : '';
    const head = !save
      ? '<div class="admin-kicker-line">NO CAREER LOADED</div>'
      : `<div class="admin-kicker-line">${esc(save.name)} · ${esc(D.RANKS[save.rank].name)} · ${save.xp} XP · Day ${save.day} · ${save.marks}/3 marks · Status: ${esc(save.status)}</div>`;
    const shiftLine = shift && !shift.ended
      ? `<div class="admin-kicker-line">Shift: Day ${shift.day} · ${Math.floor(shift.time / 60)}:${String(Math.floor(shift.time % 60)).padStart(2, '0')} · Open jobs: ${shift.incidents.filter((i) => i.status === 'pending' || i.status === 'active').length}</div>`
      : '<div class="admin-kicker-line">Shift: not running (start or continue a career to use event tools)</div>';

    const xpBtns = [-100, 10, 50, 100, 500].map((v) => `<button type="button" class="admin-btn" data-xp="${v}">${v > 0 ? '+' : ''}${v} XP</button>`).join('');
    const rankBtns = D.RANKS.map((r, i) => `<button type="button" class="admin-btn" data-rank="${i}" ${save && save.xp === r.xp ? 'disabled' : ''}>${esc(r.name)} (${r.xp} XP)</button>`).join('');
    const markBtns = [0, 1, 2, 3].map((n) => `<button type="button" class="admin-btn ${save && save.marks === n ? 'on' : ''}" data-marks="${n}">${n} mark${n === 1 ? '' : 's'}</button>`).join('');
    const clockBtns = [[9, '09:00'], [12, '12:00'], [15, '15:00'], [16, '16:00']].map((c) => `<button type="button" class="admin-btn" data-clock="${c[0] * 60}">${c[1]}</button>`).join('');
    const canRevive = save && save.status !== 'active';

    return `<div class="modal-back" data-back>
      <div class="modal admin-modal">
        <button class="modal-close" data-admin-close aria-label="Close">✕</button>
        <div class="modal-kicker">ADMIN CONSOLE · CONTROL ROOM</div>
        <h2>Control Room</h2>
        ${head}
        ${shiftLine}
        <div class="admin-msg ${ui.msgType}" id="adm-status">${esc(ui.msg)}</div>
        <div class="admin-grid">
          <section class="admin-card">
            <h4>Start an event</h4>
            <label class="admin-label" for="adm-ride">Ride</label>
            <select class="admin-input" id="adm-ride">
              <option value="">Any ride</option>${rides}
            </select>
            <label class="admin-label" for="adm-sev">Severity</label>
            <select class="admin-input" id="adm-sev">
              <option value="">Any severity</option>${sevs}
            </select>
            <label class="admin-label" for="adm-tpl">Incident</label>
            <select class="admin-input" id="adm-tpl" ${tplDisabled}>${tplHint}${tplOpts}</select>
            <div class="admin-row">
              <button type="button" class="btn btn-primary admin-main-btn" id="adm-spawn">Start Event</button>
              <button type="button" class="btn btn-ghost admin-main-btn" id="adm-random">Random Event</button>
            </div>
          </section>
          <section class="admin-card">
            <h4>XP and rank</h4>
            <div class="admin-row">${xpBtns}</div>
            <div class="admin-row">
              <input class="admin-input admin-num" id="adm-xp-input" type="number" min="0" max="999999" step="10" placeholder="Exact XP">
              <button type="button" class="admin-btn" id="adm-xp-set">Set XP</button>
            </div>
            <label class="admin-label">Set rank (sets your XP to that rank)</label>
            <div class="admin-row">${rankBtns}</div>
          </section>
          <section class="admin-card">
            <h4>Penalty marks</h4>
            <div class="admin-row">${markBtns}</div>
            <div class="admin-note">Three marks means fired. Marks do not end the career on their own.</div>
          </section>
          <section class="admin-card">
            <h4>Day and clock</h4>
            <div class="admin-row">
              <input class="admin-input admin-num" id="adm-day-input" type="number" min="1" max="999" step="1" placeholder="Day number" value="${save ? save.day : ''}">
              <button type="button" class="admin-btn" id="adm-day-set">Set day</button>
            </div>
            <label class="admin-label">Jump the shift clock</label>
            <div class="admin-row">${clockBtns}</div>
          </section>
          <section class="admin-card">
            <h4>Shift tools</h4>
            <div class="admin-row">
              <button type="button" class="admin-btn" id="adm-clear">Clear all open jobs</button>
              <button type="button" class="admin-btn" id="adm-end">End shift now</button>
              ${canRevive ? '<button type="button" class="admin-btn good" id="adm-revive">Revive career</button>' : ''}
            </div>
            <div class="admin-note">End shift now closes the shift at 17:00 and shows the shift report. Revive career brings back a fired or arrested save.</div>
          </section>
          <section class="admin-card">
            <h4>Career</h4>
            <div class="admin-row">
              <input class="admin-input" id="adm-name-input" type="text" maxlength="18" placeholder="New mechanic name" value="${save ? esc(save.name) : ''}">
              <button type="button" class="admin-btn" id="adm-name-set">Rename</button>
            </div>
            <div class="admin-row">
              <button type="button" class="admin-btn ${ui.confirmReset ? 'danger' : ''}" id="adm-reset">${ui.confirmReset ? 'Click again to confirm reset' : 'Reset career to Day 1'}</button>
            </div>
          </section>
        </div>
        ${noCareer}
        <div class="modal-actions">
          <button class="btn btn-ghost" data-admin-close>Close Admin Panel</button>
        </div>
      </div>
    </div>`;
  }

  function note(msg, type) {
    ui.msg = msg;
    ui.msgType = type || 'info';
    refresh();
  }

  function refresh() {
    if (!api) return;
    api.beginModal('admin', panelHtml());
    bindPanel();
    api.refresh();
  }

  function bindPanel() {
    const root = $('#modal-root');
    if (!root) return;
    root.querySelectorAll('[data-admin-close]').forEach((b) => b.addEventListener('click', () => { ui.msg = ''; api.closeAdmin(); }));
    const on = (sel, ev, fn) => { const el = $(sel); if (el) el.addEventListener(ev, fn); };

    on('#adm-ride', 'change', (e) => { ui.ride = e.target.value; ui.tpl = ''; refresh(); });
    on('#adm-sev', 'change', (e) => { ui.sev = e.target.value; ui.tpl = ''; refresh(); });
    on('#adm-tpl', 'change', (e) => { ui.tpl = e.target.value; });

    on('#adm-spawn', 'click', () => {
      const save = api.getSave();
      if (!save) { note('Start a career first.', 'bad'); return; }
      const tplId = ui.tpl || '';
      if (tplId) {
        const t = D.incidentById(tplId);
        if (!t) { note('Pick an incident first.', 'bad'); return; }
        const res = api.spawnEvent(t.rideId, t.severity, t.id);
        if (res.error) { note(res.error, 'bad'); return; }
        note('Event started: ' + rideName(t.rideId) + ' — ' + t.title + ' (' + D.SEVERITY[t.severity].name + ').', 'good');
      } else if (ui.ride && ui.sev !== '') {
        const res = api.spawnEvent(ui.ride, Number(ui.sev), null);
        if (res.error) { note(res.error, 'bad'); return; }
        note('Event started: ' + rideName(res.inc.rideId) + ' — ' + res.inc.title + ' (' + D.SEVERITY[res.inc.severity].name + ').', 'good');
      } else if (ui.ride) {
        const res = api.spawnEvent(ui.ride, null, null);
        if (res.error) { note(res.error, 'bad'); return; }
        note('Event started: ' + rideName(res.inc.rideId) + ' — ' + res.inc.title + ' (' + D.SEVERITY[res.inc.severity].name + ').', 'good');
      } else if (ui.sev !== '') {
        const res = api.spawnEvent(null, Number(ui.sev), null);
        if (res.error) { note(res.error, 'bad'); return; }
        note('Event started: ' + rideName(res.inc.rideId) + ' — ' + res.inc.title + ' (' + D.SEVERITY[res.inc.severity].name + ').', 'good');
      } else {
        const res = api.randomEvent();
        if (res.error) { note(res.error, 'bad'); return; }
        note('Random event started: ' + rideName(res.inc.rideId) + ' — ' + res.inc.title + ' (' + D.SEVERITY[res.inc.severity].name + ').', 'good');
      }
    });

    on('#adm-random', 'click', () => {
      if (!api.getSave()) { note('Start a career first.', 'bad'); return; }
      const res = api.randomEvent();
      if (res.error) { note(res.error, 'bad'); return; }
      note('Random event started: ' + rideName(res.inc.rideId) + ' — ' + res.inc.title + ' (' + D.SEVERITY[res.inc.severity].name + ').', 'good');
    });

    root.querySelectorAll('[data-xp]').forEach((b) => b.addEventListener('click', () => {
      if (!api.getSave()) { note('Start a career first.', 'bad'); return; }
      const delta = Number(b.dataset.xp);
      const res = api.addXp(delta);
      note((delta > 0 ? 'Added ' : 'Removed ') + Math.abs(delta) + ' XP. You now have ' + res.xp + ' XP (' + D.RANKS[res.rank].name + ').', res.rankedUp ? 'good' : 'info');
    }));
    on('#adm-xp-set', 'click', () => {
      if (!api.getSave()) { note('Start a career first.', 'bad'); return; }
      const v = Number($('#adm-xp-input').value);
      if (!isFinite(v) || $('#adm-xp-input').value === '') { note('Type a number of XP first.', 'bad'); return; }
      const res = api.setXp(Math.round(v));
      note('XP set to ' + res.xp + ' (' + D.RANKS[res.rank].name + ').', 'good');
    });
    root.querySelectorAll('[data-rank]').forEach((b) => b.addEventListener('click', () => {
      if (!api.getSave()) { note('Start a career first.', 'bad'); return; }
      const res = api.setRank(Number(b.dataset.rank));
      note('Rank set to ' + D.RANKS[res.rank].name + ' at ' + res.xp + ' XP.', 'good');
    }));
    root.querySelectorAll('[data-marks]').forEach((b) => b.addEventListener('click', () => {
      if (!api.getSave()) { note('Start a career first.', 'bad'); return; }
      api.setMarks(Number(b.dataset.marks));
      note('Penalty marks set to ' + Number(b.dataset.marks) + ' of 3.', 'good');
    }));
    on('#adm-day-set', 'click', () => {
      if (!api.getSave()) { note('Start a career first.', 'bad'); return; }
      const v = Number($('#adm-day-input').value);
      if (!isFinite(v) || v < 1) { note('Type a day number of 1 or more.', 'bad'); return; }
      const res = api.setDay(Math.round(v));
      note('Day set to ' + res.day + '.', 'good');
    });
    root.querySelectorAll('[data-clock]').forEach((b) => b.addEventListener('click', () => {
      const res = api.setTime(Number(b.dataset.clock));
      if (res.error) { note(res.error, 'bad'); return; }
      note('Shift clock set to ' + res.text + '.', 'good');
    }));
    on('#adm-clear', 'click', () => {
      const res = api.clearIncidents();
      if (res.error) { note(res.error, 'bad'); return; }
      note(res.count ? 'Cleared ' + res.count + ' open job' + (res.count === 1 ? '' : 's') + '.' : 'There were no open jobs.', 'good');
    });
    on('#adm-end', 'click', () => {
      const res = api.endShiftNow();
      if (res.error) { note(res.error, 'bad'); return; }
    });
    on('#adm-revive', 'click', () => {
      const res = api.revive();
      if (res.error) { note(res.error, 'bad'); return; }
      note('Career revived. Status is active again.', 'good');
    });
    on('#adm-name-set', 'click', () => {
      if (!api.getSave()) { note('Start a career first.', 'bad'); return; }
      const res = api.rename($('#adm-name-input').value);
      if (res.error) { note(res.error, 'bad'); return; }
      note('Mechanic renamed to ' + res.name + '.', 'good');
    });
    on('#adm-reset', 'click', () => {
      if (!api.getSave()) { note('Start a career first.', 'bad'); return; }
      if (!ui.confirmReset) { ui.confirmReset = true; note('Press the red button again to reset the career to Day 1.', 'warn'); return; }
      ui.confirmReset = false;
      api.resetCareer();
      note('Career reset to Day 1 with 0 XP.', 'good');
    });
  }

  function close() {
    ui.msg = '';
    if (api) api.closeAdmin();
  }

  window.OPM = window.OPM || {};
  window.OPM.Admin = { init, open: openLock, close };
})();
