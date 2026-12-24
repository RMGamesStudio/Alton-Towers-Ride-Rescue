'use strict';
/* End-to-end playtest: real Electron app, real clicks, state and save checks. */
const { _electron: electron } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const os = require('os');
const assert = require('assert');

const root = path.join(__dirname, '..');
const outDir = path.join(__dirname, 'out');
fs.mkdirSync(outDir, { recursive: true });

const results = { pass: 0, fails: [], pageErrors: [] };
function check(cond, msg) {
  if (cond) { results.pass++; console.log('  ok   ' + msg); }
  else { results.fails.push(msg); console.log('  FAIL ' + msg); }
}
function section(name) { console.log('\n== ' + name + ' =='); }

async function launch(userData) {
  const app = await electron.launch({
    args: [root],
    env: { ...process.env, OPM_USER_DATA: userData, OPM_TEST: '1' }
  });
  const page = await app.firstWindow();
  page.on('pageerror', (e) => results.pageErrors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') results.pageErrors.push('console: ' + m.text()); });
  page.setDefaultTimeout(7000);
  await page.waitForSelector('#screen-title.active');
  return { app, page };
}

async function shot(page, name) {
  const file = path.join(outDir, name + '.png');
  await page.screenshot({ path: file });
  return file;
}

async function info(page) {
  return page.evaluate(() => {
    const s = window.__game.state;
    const p = window.__game.save;
    return {
      screen: s.screen, modal: s.modal, paused: s.paused,
      panel: s.panel ? Object.assign({}, s.panel) : null,
      hasHold: !!s.hold,
      activeUid: s.activeJob ? s.activeJob.uid : null,
      shift: s.shift ? {
        day: s.shift.day, time: s.shift.time, ended: s.shift.ended, freeze: s.shift.freeze, timeUp: s.shift.timeUp,
        stats: Object.assign({}, s.shift.stats), earnedXp: s.shift.earnedXp,
        incidents: s.shift.incidents.map((i) => ({
          uid: i.uid, rideId: i.rideId, severity: i.severity, status: i.status, title: i.title,
          outcome: i.outcome, mistakes: i.mistakes, stepIndex: i.stepIndex,
          responseLeft: i.responseLeft, jobLeft: i.jobLeft
        }))
      } : null,
      save: p ? { name: p.name, xp: p.xp, rank: p.rank, marks: p.marks, day: p.day, status: p.status, mode: p.mode, stats: Object.assign({}, p.stats) } : null
    };
  });
}

async function suppressSpawns(page) {
  await page.evaluate(() => {
    const s = window.__game.state;
    if (s.shift) s.shift.nextSpawnAt = 99999;
  });
}

async function spawn(page, severity, rideId, tplId) {
  // tplId pins an exact incident template. Without it the game picks one at random.
  const inc = await page.evaluate(([sev, ride, tpl]) => {
    const inc = window.__game.debug.spawn(sev, ride, tpl || undefined);
    return inc ? { uid: inc.uid, title: inc.title, rideId: inc.rideId, severity: inc.severity } : null;
  }, [severity, rideId || null, tplId || null]);
  await page.waitForTimeout(350);
  return inc;
}

async function openJobFromCard(page, uid) {
  const card = page.locator('#job-board .job-card[data-uid="' + uid + '"]');
  await card.waitFor({ state: 'visible' });
  await card.click();
  await page.waitForSelector('#side-panel.open');
}

async function solveStep(page) {
  const st = await page.evaluate(() => {
    const g = window.__game;
    const j = g.state.activeJob;
    if (!j) return null;
    return { uid: j.uid, idx: j.stepIndex, kind: j.steps[j.stepIndex].kind, step: j.steps[j.stepIndex] };
  });
  if (!st) return null;
  const card = page.locator('#step-card');
  await card.waitFor({ state: 'visible' });

  if (st.kind === 'choice') {
    await page.locator('#step-card .opt[data-opt="' + st.step.answer + '"]').click();
    await page.waitForTimeout(420);
  } else if (st.kind === 'multi') {
    for (const a of st.step.answers) await page.locator('#step-card .opt[data-opt="' + a + '"]').click();
    await page.locator('#step-card [data-action="confirm-multi"]').click();
    await page.waitForTimeout(320);
  } else if (st.kind === 'toggles') {
    for (let i = 0; i < st.step.switches.length; i++) {
      if (st.step.switches[i].initial !== st.step.switches[i].target) {
        await page.locator('#step-card .toggle[data-sw="' + i + '"]').click();
      }
    }
    await page.locator('#step-card [data-action="confirm-toggles"]').click();
    await page.waitForTimeout(320);
  } else if (st.kind === 'hold') {
    const btn = page.locator('#hold-btn');
    await btn.scrollIntoViewIfNeeded();
    const box = await btn.boundingBox();
    const min = st.step.targetMin, max = st.step.targetMax;
    const releaseAt = min + (max - min) * 0.45;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    let val = 0;
    for (let i = 0; i < 400; i++) {
      const text = await page.locator('#hold-read').textContent().catch(() => '0%');
      val = parseInt(text, 10) || 0;
      if (val >= releaseAt) break;
      await page.waitForTimeout(12);
    }
    await page.mouse.up();
    await page.waitForTimeout(350);
  } else if (st.kind === 'slider') {
    const mid = (st.step.targetMin + st.step.targetMax) / 2;
    await page.evaluate((v) => {
      const input = document.getElementById('slider-input');
      input.value = String(v);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, mid);
    await page.locator('#step-card [data-action="confirm-slider"]').click();
    await page.waitForTimeout(320);
  } else if (st.kind === 'code') {
    for (const key of st.step.sequence) {
      await page.locator('#step-card .key-btn[data-key="' + key + '"]').click();
      await page.waitForTimeout(70);
    }
    await page.waitForTimeout(420);
  } else if (st.kind === 'bolts') {
    const bolts = page.locator('#step-card .bolt');
    const n = await bolts.count();
    for (let i = 0; i < n; i++) { await bolts.nth(i).click(); await page.waitForTimeout(60); }
    await page.waitForTimeout(500);
  }
  return st;
}

async function waitResult(page, timeout) {
  await page.waitForFunction(() => {
    const g = window.__game;
    return g.state.panel && g.state.panel.mode === 'result';
  }, null, { timeout: timeout || 8000 });
  await page.waitForTimeout(250);
}

async function solveJob(page, onStep) {
  const seen = [];
  for (let i = 0; i < 14; i++) {
    const st = await solveStep(page);
    if (!st) break;
    seen.push(st.kind);
    if (onStep) await onStep(st);
    const done = await page.evaluate(() => {
      const g = window.__game;
      return !g.state.activeJob && g.state.panel && g.state.panel.mode === 'result';
    });
    if (done) break;
  }
  await waitResult(page);
  return seen;
}

async function createCareer(page, name, swatchIndex) {
  await page.locator('#btn-new').click();
  await page.waitForSelector('#pf-name');
  await page.fill('#pf-name', name);
  if (swatchIndex != null) await page.locator('#pf-swatches .swatch').nth(swatchIndex).click();
  await page.locator('#pf-begin').click();
  await page.waitForSelector('#screen-game.active');
  await page.waitForTimeout(700);
  await suppressSpawns(page);
}

(async () => {
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'atrr-test-'));
  let { app, page } = await launch(userData);

  section('A. Title screen');
  await page.waitForTimeout(900);
  await shot(page, '01-title');
  check(await page.locator('#btn-new').isVisible(), 'Start Career button is visible on a fresh install');
  check(await page.locator('#btn-continue').isHidden(), 'Continue is hidden with no save');
  check((await page.evaluate(() => OPM.DATA.validate())).length === 0, 'incident data passes validation');

  section('B. Create profile and start Day 1');
  await page.locator('#btn-new').click();
  await page.waitForSelector('#pf-name');
  await page.fill('#pf-name', 'Alex Carter');
  await page.locator('#pf-swatches .swatch').nth(1).click();
  await page.waitForTimeout(250);
  await shot(page, '02-profile-create');
  // invalid short name should be blocked
  await page.fill('#pf-name', 'A');
  await page.locator('#pf-begin').click();
  check((await page.locator('#pf-error').textContent()).length > 3, 'short name shows an error');
  await page.fill('#pf-name', 'Alex Carter');
  check((await page.locator('#pf-modes .mode-opt.selected').getAttribute('data-mode')) === 'relaxed', 'Relaxed is the default shift style in profile creation');
  await page.locator('#pf-modes .mode-opt[data-mode="timed"]').click();
  await page.waitForTimeout(200);
  await shot(page, '02b-profile-modes');
  await page.locator('#pf-begin').click();
  await page.waitForSelector('#screen-game.active');
  await page.waitForTimeout(900);
  await suppressSpawns(page);
  await shot(page, '03-game-map');
  check((await info(page)).save.mode === 'timed', 'chosen Timed mode is saved on the profile');
  let i = await info(page);
  check(i.save && i.save.name === 'Alex Carter', 'profile saved with name');
  check(i.save.rank === 0 && i.save.xp === 0 && i.save.marks === 0 && i.save.day === 1, 'new profile starts Trainee, 0 XP, 0 marks, Day 1');
  check((await page.locator('#markers .marker').count()) === 12, '12 ride markers on the map');
  check((await page.locator('#hud-rank-name').textContent()) === 'Trainee', 'HUD shows Trainee');
  check(i.panel === null, 'no panel open at shift start');
  const saveFile = path.join(userData, 'profile-save.json');
  check(fs.existsSync(saveFile), 'save file exists on disk');
  // Audio: the context must be running after real clicks, and mute must silence the master bus.
  await page.waitForTimeout(250);
  let audio = await page.evaluate(() => OPM.Sound.debugState());
  check(audio.hasCtx && audio.state === 'running', 'audio context is running after user input (' + audio.state + ')');
  check(audio.ambStarted === true, 'ambient sound bed started on entering the park');
  await page.locator('#btn-sound').click();
  await page.waitForTimeout(350);
  audio = await page.evaluate(() => OPM.Sound.debugState());
  check(audio.muted === true && audio.masterGain < 0.1, 'sound button mutes the master bus (gain ' + audio.masterGain + ')');
  await page.locator('#btn-sound').click();
  await page.waitForTimeout(350);
  audio = await page.evaluate(() => OPM.Sound.debugState());
  check(audio.muted === false && audio.masterGain > 0.6, 'sound button unmutes the master bus (gain ' + audio.masterGain + ')');

  section('C. Ride info panel (clean ride)');
  await page.locator('#markers .marker[data-ride="nemesis-reborn"]').click();
  await page.waitForSelector('#side-panel.open');
  await page.waitForTimeout(450);
  check((await page.locator('#side-panel .panel-hero-info h2').textContent()) === 'Nemesis Reborn', 'ride info shows the ride name');
  await shot(page, '04-ride-info');
  await page.locator('#side-panel [data-close-panel]').first().click();
  await page.waitForTimeout(500);
  i = await info(page);
  check(i.panel === null, 'panel state is cleared after Back to Map');
  check(!(await page.locator('#side-panel').getAttribute('class')).includes('open'), 'side panel is no longer open');
  check(!(await page.locator('#screen-game').getAttribute('class')).includes('panel-open'), 'map expands back to full width');

  section('D. Minor job: choice, toggles, bolts, code');
  let inc = await spawn(page, 0, 'nemesis-reborn', 'nemesis-minor');
  check(inc && inc.title === 'Lift chain sensor fault', 'minor fault spawned: ' + (inc && inc.title));
  check((await page.locator('#markers .marker[data-ride="nemesis-reborn"]').getAttribute('data-state')) === 'pending', 'marker turns amber (pending)');
  check(await page.locator('#job-board .job-card').first().isVisible(), 'job card appears on the incident board');
  await shot(page, '05-fault-reported');
  await openJobFromCard(page, inc.uid);
  await page.waitForTimeout(450);
  check((await page.locator('#side-panel .inc-title').textContent()) === 'Lift chain sensor fault', 'brief shows incident title');
  check(!(await page.locator('#side-panel [data-action="accept"]').isDisabled()), 'Accept Job is enabled for a minor fault as Trainee');
  await shot(page, '06-brief-minor');
  await page.locator('#side-panel [data-action="accept"]').click();
  await page.waitForTimeout(500);
  i = await info(page);
  check(i.activeUid === inc.uid && i.panel.mode === 'job', 'job accepted and job panel open');
  check((await page.locator('#markers .marker[data-ride="nemesis-reborn"]').getAttribute('data-state')) === 'active', 'marker turns blue while working');
  await shot(page, '07-job-choice');
  let xpBefore = (await info(page)).save.xp;
  const seen1 = await solveJob(page, async (st) => {
    if (st.kind === 'bolts') { await page.waitForTimeout(150); await shot(page, '08-job-bolts'); }
    if (st.kind === 'toggles') { await page.waitForTimeout(120); await shot(page, '09-job-toggles'); }
  });
  check(seen1.join(',') === 'choice,toggles,bolts,code', 'job ran steps: ' + seen1.join(','));
  i = await info(page);
  check(i.save.xp > xpBefore, 'XP increased after fixing the job (' + xpBefore + ' -> ' + i.save.xp + ')');
  check(i.save.stats.fixed === 1 && i.save.stats.perfect === 1, 'stats count 1 fixed and 1 clean job');
  check(i.shift.earnedXp >= 30, 'shift XP recorded: ' + i.shift.earnedXp);
  check((await page.locator('#side-panel .result h3').textContent()) === 'Ride restored', 'result panel shows Ride restored');
  check((await page.locator('#markers .marker[data-ride="nemesis-reborn"]').getAttribute('data-state')) === 'ok', 'marker returns to green after fix');
  await shot(page, '10-result-success');
  await page.locator('#side-panel [data-action="back"]').click();
  await page.waitForTimeout(550);
  i = await info(page);
  check(i.panel === null, 'panel closes after Back to Park');

  section('E. Ignored incident adds a penalty mark');
  inc = await spawn(page, 0, 'galactica');
  await openJobFromCard(page, inc.uid);
  await page.waitForTimeout(300);
  await page.locator('#side-panel [data-close-panel]').first().click();
  await page.waitForTimeout(450);
  i = await info(page);
  check(i.shift.incidents.find((x) => x.uid === inc.uid).status === 'pending', 'closing a brief leaves the incident pending');
  await page.evaluate((uid) => {
    const inc = window.__game.state.shift.incidents.find((x) => x.uid === uid);
    inc.responseLeft = 0.25;
  }, inc.uid);
  await page.waitForTimeout(1100);
  i = await info(page);
  check(i.save.marks === 1 && i.save.stats.missed === 1, 'missed incident adds 1 penalty mark');
  check(!i.shift.incidents.find((x) => x.uid === inc.uid) || i.shift.incidents.find((x) => x.uid === inc.uid).status === 'done', 'missed incident is closed');
  check((await page.locator('#hud-marks .mark-pip.on').count()) === 1, 'HUD shows 1 filled mark');
  await shot(page, '11-missed-toast');

  section('F. Wrong answer, penalties and slider job -> rank up');
  await page.evaluate(() => window.__game.debug.setXp(60));
  await page.waitForTimeout(200);
  inc = await spawn(page, 0, 'rita', 'rita-minor');
  await openJobFromCard(page, inc.uid);
  await page.locator('#side-panel [data-action="accept"]').click();
  await page.waitForTimeout(450);
  const beforeWrong = await page.evaluate(() => {
    const j = window.__game.state.activeJob;
    return { left: j.jobLeft, mistakes: j.mistakes, answer: j.steps[j.stepIndex].answer };
  });
  await page.locator('#step-card .opt[data-opt="' + ((beforeWrong.answer + 1) % 4) + '"]').click();
  await page.waitForTimeout(350);
  const afterWrong = await page.evaluate(() => {
    const j = window.__game.state.activeJob;
    return { left: j.jobLeft, mistakes: j.mistakes, feedback: (document.getElementById('step-feedback') || {}).textContent || '' };
  });
  check(afterWrong.mistakes === 1, 'wrong answer adds 1 mistake');
  check(afterWrong.left < beforeWrong.left - 8, 'wrong answer costs about 10 seconds (' + beforeWrong.left.toFixed(1) + ' -> ' + afterWrong.left.toFixed(1) + ')');
  check(afterWrong.feedback.length > 5, 'wrong answer shows feedback text');
  check(await page.locator('#step-card').evaluate((el) => el.classList.contains('shake')), 'step card shakes on a wrong answer');
  await shot(page, '12-job-wrong');
  xpBefore = (await info(page)).save.xp;
  const seen2 = await solveJob(page, async (st) => {
    if (st.kind === 'slider') { await page.waitForTimeout(150); await shot(page, '13-job-slider'); }
  });
  check(seen2.join(',') === 'choice,toggles,slider,code', 'Rita job ran steps: ' + seen2.join(','));
  i = await info(page);
  check(i.save.rank === 1, 'rank up to Technician at 90+ XP (' + i.save.xp + ' XP)');
  check((await page.locator('#side-panel .rankup-note').count()) === 1, 'result panel shows promotion note');
  check((await page.locator('#hud-rank-name').textContent()) === 'Technician', 'HUD rank name updates to Technician');
  await shot(page, '14-result-rankup');
  await page.locator('#side-panel [data-action="back"]').click();
  await page.waitForTimeout(550);

  section('G. Rank gating: above-rank incident cannot be accepted');
  inc = await spawn(page, 2, 'the-smiler');
  check((await page.locator('#markers .marker[data-ride="the-smiler"]').getAttribute('data-state')) === 'locked', 'above-rank incident shows a locked marker');
  await openJobFromCard(page, inc.uid);
  await page.waitForTimeout(400);
  check(await page.locator('#side-panel [data-action="accept"]').isDisabled(), 'Accept is disabled for an above-rank incident');
  check((await page.locator('#side-panel').textContent()).includes('Rank too low'), 'brief explains rank is too low');
  await shot(page, '15-brief-locked');
  await page.locator('#side-panel [data-close-panel]').first().click();
  await page.waitForTimeout(450);
  const marksBefore = (await info(page)).save.marks;
  await page.evaluate((uid) => {
    const inc = window.__game.state.shift.incidents.find((x) => x.uid === uid);
    inc.responseLeft = 0.25;
  }, inc.uid);
  await page.waitForTimeout(1100);
  i = await info(page);
  check(i.save.marks === marksBefore, 'out-of-rank incident expiring adds no penalty mark');
  check(i.shift.incidents.find((x) => x.uid === inc.uid).status === 'done', 'out-of-rank incident is resolved by the senior team');

  section('H. Medium job with hold pressure step and open multi step');
  inc = await spawn(page, 1, 'nemesis-reborn', 'nemesis-medium');
  await openJobFromCard(page, inc.uid);
  await page.locator('#side-panel [data-action="accept"]').click();
  await page.waitForTimeout(500);
  await shot(page, '16-job-choice-medium');
  xpBefore = (await info(page)).save.xp;
  const seen3 = await solveJob(page, async (st) => {
    if (st.kind === 'hold') { await page.waitForTimeout(150); await shot(page, '17-job-hold'); }
  });
  check(seen3.join(',') === 'choice,toggles,hold,code,choice', 'Nemesis medium ran steps: ' + seen3.join(','));
  i = await info(page);
  check(i.save.xp > xpBefore, 'medium job awarded XP (' + xpBefore + ' -> ' + i.save.xp + ')');
  await page.locator('#side-panel [data-action="back"]').click();
  await page.waitForTimeout(550);

  section('I. Multi wrong then right (Major job), hold step');
  await page.evaluate(() => window.__game.debug.setXp(420));
  await page.waitForTimeout(250);
  i = await info(page);
  check(i.save.rank === 2, 'Senior Technician unlocked at 250+ XP');
  inc = await spawn(page, 2, 'nemesis-reborn', 'nemesis-major');
  await openJobFromCard(page, inc.uid);
  await page.locator('#side-panel [data-action="accept"]').click();
  await page.waitForTimeout(500);
  await shot(page, '18-job-multi');
  await page.locator('#step-card .opt[data-opt="0"]').click();
  await page.locator('#step-card [data-action="confirm-multi"]').click();
  await page.waitForTimeout(350);
  let stepNow = await page.evaluate(() => ({
    idx: window.__game.state.activeJob.stepIndex,
    mistakes: window.__game.state.activeJob.mistakes,
    fb: (document.getElementById('step-feedback') || {}).textContent || ''
  }));
  check(stepNow.idx === 0 && stepNow.mistakes === 1, 'wrong multi selection adds a mistake and keeps the step');
  const seen4 = await solveJob(page);
  check(seen4.join(',') === 'multi,toggles,hold,code,choice', 'Nemesis major ran steps: ' + seen4.join(','));
  i = await info(page);
  check(i.shift.stats.fixed >= 4, 'four or more jobs fixed this shift: ' + i.shift.stats.fixed);
  await page.locator('#side-panel [data-action="back"]').click();
  await page.waitForTimeout(550);

  section('J. Critical job: 999 call, hold, success as Incident Lead');
  await page.evaluate(() => window.__game.debug.setXp(900));
  await page.waitForTimeout(250);
  i = await info(page);
  check(i.save.rank === 3, 'Incident Lead unlocked at 520+ XP');
  inc = await spawn(page, 3, 'oblivion', 'oblivion-critical');
  check(inc && inc.title.indexOf('Brake failure') === 0, 'critical fault spawned: ' + (inc && inc.title));
  check((await page.locator('#markers .marker[data-ride="oblivion"]').getAttribute('data-state')) === 'critical', 'marker turns red (critical)');
  await page.waitForTimeout(200);
  await shot(page, '19-critical-alert');
  await openJobFromCard(page, inc.uid);
  await page.waitForTimeout(500);
  check((await page.locator('#side-panel').textContent()).includes('Critical incident'), 'critical brief shows the arrest warning');
  await shot(page, '20-brief-critical');
  await page.locator('#side-panel [data-action="accept"]').click();
  await page.waitForTimeout(500);
  await shot(page, '21-job-critical');
  xpBefore = (await info(page)).save.xp;
  const seen5 = await solveJob(page);
  check(seen5.join(',') === 'multi,toggles,hold,code,choice', 'Oblivion critical ran steps: ' + seen5.join(','));
  i = await info(page);
  check(i.save.stats.criticalFixed === 1, 'critical fix recorded');
  check(i.save.xp - xpBefore >= 150, 'critical job awarded 150+ XP (' + (i.save.xp - xpBefore) + ')');
  await shot(page, '22-result-critical');
  await page.locator('#side-panel [data-action="back"]').click();
  await page.waitForTimeout(550);

  section('K. Shift end summary and next day');
  await page.evaluate(() => window.__game.debug.setTime(1019.7));
  await page.waitForFunction(() => window.__game.state.modal === 'summary', null, { timeout: 6000 });
  await page.waitForTimeout(450);
  i = await info(page);
  check(i.save.day === 2, 'after shift end save.day advances to 2');
  check(i.save.marks === 1, 'marks persist (1 from the missed incident)');
  check((await page.locator('.modal h2').textContent()).length > 3, 'summary modal shown: ' + (await page.locator('.modal h2').textContent()));
  await shot(page, '23-shift-summary');
  await page.locator('#sum-next').click();
  await page.waitForTimeout(700);
  await suppressSpawns(page);
  i = await info(page);
  check(i.modal === null && i.shift && i.shift.day === 2 && Math.floor(i.shift.time) <= 541, 'Day 2 shift starts at 09:00');
  check(i.save.xp >= 900, 'XP persisted into Day 2: ' + i.save.xp);
  await page.waitForTimeout(300);
  await shot(page, '24-day2-start');

  section('L. Relaunch: save persists and Continue works');
  await app.close();
  ({ app, page } = await launch(userData));
  await page.waitForTimeout(700);
  check(await page.locator('#btn-continue').isVisible(), 'Continue button is visible after relaunch');
  check((await page.locator('#btn-continue').textContent()).includes('Day 2'), 'Continue button names Day 2');
  check((await page.locator('#title-savecard').textContent()).includes('Alex Carter'), 'title save card shows the profile');
  await shot(page, '25-title-continued');
  await page.locator('#btn-continue').click();
  await page.waitForSelector('#screen-game.active');
  await page.waitForTimeout(700);
  await suppressSpawns(page);
  i = await info(page);
  check(i.save.rank === 3 && i.save.xp >= 900 && i.save.marks === 1 && i.save.day === 2, 'profile restored (rank, XP, marks, day)');

  section('M. Fired path: third mark ends the save');
  await page.evaluate(() => window.__game.debug.setMarks(2));
  await page.waitForTimeout(200);
  inc = await spawn(page, 0, 'galactica');
  await openJobFromCard(page, inc.uid);
  await page.locator('#side-panel [data-action="accept"]').click();
  await page.waitForTimeout(450);
  await page.evaluate(() => { window.__game.state.activeJob.jobLeft = 0.25; });
  await waitResult(page);
  await page.waitForTimeout(350);
  check((await page.locator('#side-panel .result.bad').count()) === 1, 'failed job shows failed result view');
  check((await page.locator('#side-panel [data-action="back"]').textContent()) === 'Face the outcome', 'failed third-mark job offers Face the outcome');
  i = await info(page);
  check(i.save.marks === 3 && i.save.status === 'fired', 'third penalty mark sets status fired and persists');
  await shot(page, '26-result-fired');
  await page.locator('#side-panel [data-action="back"]').click();
  await page.waitForSelector('.over-screen.fired');
  await page.waitForTimeout(500);
  check((await page.locator('.over-title').textContent()).toLowerCase().includes('fired'), 'fired screen shows You are fired');
  await shot(page, '27-over-fired');
  await page.locator('#over-menu').click();
  await page.waitForSelector('#screen-title.active');
  await page.waitForTimeout(700);
  check(await page.locator('#btn-continue').isHidden(), 'Continue is hidden after the career ends');
  check((await page.locator('.sc-status.fired').textContent()) === 'FIRED', 'title card shows FIRED stamp');
  await shot(page, '28-title-fired');
  await page.locator('#btn-new').click();
  await page.waitForSelector('.modal [data-confirm]');
  check((await page.locator('.modal h2').textContent()).includes('Start a new career'), 'New Career asks before replacing the closed save');
  await page.locator('.modal [data-close]').first().click();
  await page.waitForTimeout(300);
  check((await info(page)).save && (await info(page)).save.status === 'fired', 'Cancel keeps the closed save');
  await page.locator('#btn-new').click();
  await page.locator('.modal [data-confirm]').click();
  await page.waitForSelector('#pf-name');
  check((await page.evaluate(() => !!window.__game.save)) === true, 'old closed save is kept until the new career begins');
  await page.locator('.modal [data-close]').first().click();
  await page.waitForTimeout(350);
  check((await page.locator('.sc-status.fired').count()) === 1 && await page.locator('#btn-continue').isHidden(), 'cancelling profile creation keeps the closed save on the title screen');
  await page.locator('#btn-new').click();
  await page.locator('.modal [data-confirm]').click();
  await page.waitForSelector('#pf-name');

  section('N. Arrested path: failed critical incident');
  // The profile modal is already open after deleting the closed save.
  await page.waitForSelector('#pf-name');
  await page.fill('#pf-name', 'Sam River');
  await page.locator('#pf-swatches .swatch').nth(3).click();
  await page.locator('#pf-begin').click();
  await page.waitForSelector('#screen-game.active');
  await page.waitForTimeout(700);
  await suppressSpawns(page);
  await page.evaluate(() => window.__game.debug.setXp(900));
  await page.waitForTimeout(250);
  inc = await spawn(page, 3, 'wicker-man');
  await openJobFromCard(page, inc.uid);
  await page.locator('#side-panel [data-action="accept"]').click();
  await page.waitForTimeout(500);
  // Wrong 999 call three times -> mistake limit 3 on critical -> arrested.
  for (let k = 0; k < 3; k++) {
    await page.locator('#step-card .opt[data-opt="0"]').click();
    await page.locator('#step-card [data-action="confirm-multi"]').click();
    await page.waitForTimeout(420);
  }
  await waitResult(page);
  await page.waitForTimeout(400);
  i = await info(page);
  check(i.save.status === 'arrested', 'failing a critical incident sets status arrested');
  check((await page.locator('#side-panel .result.bad').textContent()).includes('under arrest'), 'result panel warns about arrest');
  check((await page.locator('#side-panel [data-action="back"]').textContent()) === 'Face the outcome', 'result panel offers Face the outcome');
  await shot(page, '29-result-arrested');
  await page.locator('#side-panel [data-action="back"]').click();
  await page.waitForSelector('.over-screen.arrested');
  await page.waitForTimeout(500);
  check((await page.locator('.over-title').textContent()).toLowerCase().includes('arrest'), 'arrest screen shows You are under arrest');
  await shot(page, '30-over-arrested');
  await page.locator('#over-new').click();
  await page.waitForSelector('#pf-name');
  check((await page.evaluate(() => window.__game.save)) === null, 'Start New Career after arrest clears the save');
  await page.waitForTimeout(350);
  await shot(page, '31-profile-after-arrest');

  section('O. Pause, How to Play and quit');
  await page.fill('#pf-name', 'Jordan Lee');
  await page.locator('#pf-begin').click();
  await page.waitForSelector('#screen-game.active');
  await page.waitForTimeout(700);
  await suppressSpawns(page);
  const tBefore = (await info(page)).shift.time;
  await page.locator('#btn-pause').click();
  await page.waitForTimeout(300);
  check((await info(page)).modal === 'pause', 'pause modal opens');
  await shot(page, '32-pause');
  await page.waitForTimeout(900);
  const tPaused = (await info(page)).shift.time;
  check(Math.abs(tPaused - tBefore) < 0.5, 'shift clock stops while paused');
  check((await page.locator('.modal .mode-opt.selected').getAttribute('data-set-mode')) === 'relaxed', 'Pause shows Relaxed as the current shift style');
  await page.locator('.modal .mode-opt[data-set-mode="timed"]').click();
  await page.waitForTimeout(350);
  check((await info(page)).save.mode === 'timed', 'Pause menu switches to Timed and saves it');
  await page.locator('.modal .mode-opt[data-set-mode="relaxed"]').click();
  await page.waitForTimeout(350);
  check((await info(page)).save.mode === 'relaxed', 'Pause menu switches back to Relaxed');
  await page.locator('#pz-howto').click();
  await page.waitForTimeout(300);
  check((await page.locator('.modal h2').textContent()) === 'How to Play', 'How to Play opens from pause');
  await shot(page, '33-howto');
  await page.locator('.modal [data-close]').last().click();
  await page.waitForTimeout(300);
  check((await info(page)).modal === 'pause', 'closing How to Play returns to the pause menu');
  await page.locator('#pz-quit').click();
  await page.waitForSelector('#screen-title.active');
  await page.waitForTimeout(600);
  check(await page.locator('#btn-continue').isVisible(), 'Save & Quit returns to title with Continue available');
  await shot(page, '34-title-jordan');

  section('P. Clean shift clears one penalty mark');
  await page.locator('#btn-continue').click();
  await page.waitForSelector('#screen-game.active');
  await page.waitForTimeout(700);
  await suppressSpawns(page);
  await page.evaluate(() => window.__game.debug.setMarks(1));
  await page.waitForTimeout(200);
  const cleanJobs = [[0, 'nemesis-reborn'], [0, 'galactica'], [0, 'the-smiler']];
  for (const [sev, ride] of cleanJobs) {
    const job = await spawn(page, sev, ride);
    await openJobFromCard(page, job.uid);
    const first = ride === 'nemesis-reborn';
    if (first) {
      check((await page.locator('#brief-timer').count()) === 0, 'Relaxed brief has no response countdown');
      check((await page.locator('#side-panel').textContent()).includes('Relaxed shift'), 'Relaxed brief explains there is no countdown');
    }
    await page.locator('#side-panel [data-action="accept"]').click();
    await page.waitForTimeout(450);
    if (first) {
      check((await page.locator('#job-timer').count()) === 0, 'Relaxed job has no countdown timer');
      const jb = await page.evaluate(() => ({ left: window.__game.state.activeJob.jobLeft, answer: window.__game.state.activeJob.steps[0].answer }));
      await page.waitForTimeout(1300);
      const waiting = await page.evaluate(() => { const a = window.__game.state.activeJob; return { left: a.jobLeft, resp: a.responseLeft, maxResp: a.responseMax, marks: window.__game.save.marks }; });
      check(Math.abs(waiting.left - jb.left) < 0.01 && Math.abs(waiting.resp - waiting.maxResp) < 0.01 && waiting.marks === 1, 'Relaxed job and response windows do not count down and add no mark');
      await page.locator('#step-card .opt[data-opt="' + ((jb.answer + 1) % 4) + '"]').click();
      await page.waitForTimeout(350);
      const ja = await page.evaluate(() => { const a = window.__game.state.activeJob; return { left: a.jobLeft, mistakes: a.mistakes, feedback: (document.getElementById('step-feedback') || {}).textContent || '' }; });
      check(ja.mistakes === 1 && Math.abs(ja.left - jb.left) < 0.01, 'Relaxed wrong answer adds a mistake but no time penalty');
      check(!ja.feedback.includes('−10'), 'Relaxed feedback does not mention a time penalty');
    }
    await solveJob(page);
    check((await page.locator('#side-panel .result h3').textContent()) === 'Ride restored', 'clean-shift job fixed on ' + ride);
    if (first) {
      const res = await page.locator('#side-panel').textContent();
      check(!res.includes('Speed bonus'), 'Relaxed job pays no speed bonus');
      check(res.includes('+30 XP'), 'Relaxed job pays base XP only (+30 XP)');
    }
    await page.locator('#side-panel [data-action="back"]').click();
    await page.waitForTimeout(520);
  }
  check((await info(page)).save.marks === 1, 'mark still present before the shift ends');
  await page.evaluate(() => window.__game.debug.setTime(1019.7));
  await page.waitForFunction(() => window.__game.state.modal === 'summary', null, { timeout: 6000 });
  await page.waitForTimeout(400);
  i = await info(page);
  check(i.save.marks === 0, 'clean shift (3+ fixed, 0 failed, 0 missed) clears 1 penalty mark');
  check((await page.locator('.modal').textContent()).includes('Clean shift bonus'), 'summary explains the cleared mark');
  await shot(page, '35-shift-summary-clean');
  await page.locator('#sum-menu').click();
  await page.waitForSelector('#screen-title.active');
  await page.waitForTimeout(500);
  check((await page.locator('#btn-continue').textContent()).includes('Day 2'), 'Main Menu from summary returns to title with next day saved');

  await app.close();
  fs.rmSync(userData, { recursive: true, force: true });

  console.log('\n==============================');
  console.log('Checks passed: ' + results.pass);
  console.log('Checks failed: ' + results.fails.length);
  results.fails.forEach((f) => console.log('  FAILED: ' + f));
  console.log('Page errors: ' + results.pageErrors.length);
  results.pageErrors.forEach((e) => console.log('  ' + e));
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(results, null, 2));
  if (results.fails.length || results.pageErrors.length) process.exit(1);
})().catch(async (e) => {
  console.error('\nTEST CRASHED:', e);
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify({ crash: String(e && e.stack || e), results }, null, 2));
  process.exit(2);
});
