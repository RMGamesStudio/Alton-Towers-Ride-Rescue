'use strict';
/* Natural flow check: no debug spawns. Waits for the timer-driven first fault and checks live timers. */
const { _electron: electron } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const os = require('os');

(async () => {
  const root = path.join(__dirname, '..');
  const outDir = path.join(__dirname, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'atrr-natural-'));
  const app = await electron.launch({ args: [root], env: { ...process.env, OPM_USER_DATA: userData, OPM_TEST: '1' } });
  const page = await app.firstWindow();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.waitForSelector('#screen-title.active');
  await page.waitForTimeout(600);
  await page.locator('#btn-new').click();
  await page.waitForSelector('#pf-name');
  await page.fill('#pf-name', 'Natural Tester');
  await page.locator('#pf-modes .mode-opt[data-mode="timed"]').click();
  await page.locator('#pf-begin').click();
  await page.waitForSelector('#screen-game.active');
  console.log('shift started; waiting for the automatic first fault...');
  await page.waitForFunction(() => window.__game.state.shift.incidents.length > 0, null, { timeout: 15000 });
  const first = await page.evaluate(() => {
    const g = window.__game;
    const i = g.state.shift.incidents[0];
    return { title: i.title, sev: i.severity, ride: i.rideId, time: g.state.shift.time, status: i.status };
  });
  console.log('first natural fault:', JSON.stringify(first));
  const jobCards = await page.locator('#job-board .job-card').count();
  console.log('job cards shown:', jobCards);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(outDir, 'natural-fault.png') });
  // Wait for the response window to run out naturally (minor = 45 s worst case). Check that it does.
  console.log('waiting for response window to expire (up to 50s)...');
  const marksBefore = await page.evaluate(() => window.__game.save.marks);
  await page.waitForFunction(() => window.__game.save.marks > 0 || window.__game.state.shift.incidents[0].status !== 'pending', null, { timeout: 55000 });
  const after = await page.evaluate(() => {
    const g = window.__game;
    return { marks: g.save.marks, missed: g.save.stats.missed, incidents: g.state.shift.incidents.map((i) => ({ status: i.status, sev: i.severity })) };
  });
  console.log('after expiry:', JSON.stringify(after), 'marksBefore', marksBefore);
  // Let one more spawn appear if timing allows, then take a screenshot of two things at once.
  await page.waitForTimeout(2500);
  const summary = await page.evaluate(() => {
    const g = window.__game;
    return { time: g.state.shift.time, pending: g.state.shift.incidents.filter((i) => i.status === 'pending').length, total: g.state.shift.incidents.length, xp: g.save.xp, marks: g.save.marks };
  });
  console.log('state check:', JSON.stringify(summary));
  await page.screenshot({ path: path.join(outDir, 'natural-after.png') });
  console.log('page errors:', errors.length, errors);
  await app.close();
  fs.rmSync(userData, { recursive: true, force: true });
  if (errors.length) process.exit(1);
})().catch((e) => { console.error('NATURAL TEST FAILED', e); process.exit(2); });
