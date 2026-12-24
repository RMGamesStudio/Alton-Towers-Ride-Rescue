'use strict';
/* Launch the single portable EXE itself and check that it opens and plays. */
const { _electron: electron } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const os = require('os');

(async () => {
  const root = path.join(__dirname, '..');
  const outDir = path.join(__dirname, 'out');
  const exe = path.join(root, 'dist', 'AltonTowersRideRescue.exe');
  if (!fs.existsSync(exe)) throw new Error('Portable EXE missing: ' + exe);
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'atrr-portable-'));
  const app = await electron.launch({ executablePath: exe, env: { ...process.env, OPM_USER_DATA: userData, OPM_TEST: '1' }, timeout: 60000 });
  const page = await app.firstWindow({ timeout: 30000 });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.setDefaultTimeout(8000);
  await page.waitForSelector('#screen-title.active', { timeout: 20000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(outDir, 'portable-title.png') });
  await page.locator('#btn-new').click();
  await page.waitForSelector('#pf-name');
  await page.fill('#pf-name', 'Portable Test');
  await page.locator('#pf-begin').click();
  await page.waitForSelector('#screen-game.active');
  await page.waitForTimeout(900);
  await page.evaluate(() => { window.__game.state.shift.nextSpawnAt = 99999; });
  const job = await page.evaluate(() => { const i = window.__game.debug.spawn(0, 'galactica'); return i ? i.title : null; });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, 'portable-game.png') });
  const saveFile = path.join(userData, 'profile-save.json');
  console.log('portable EXE launched. job:', job, '| save written:', fs.existsSync(saveFile), '| errors:', errors.length, errors);
  await app.close();
  fs.rmSync(userData, { recursive: true, force: true });
  if (errors.length || !job || !fs.existsSync(saveFile)) process.exit(1);
})().catch((e) => { console.error('PORTABLE TEST FAILED', e); process.exit(2); });
