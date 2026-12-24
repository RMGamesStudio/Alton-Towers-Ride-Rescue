'use strict';
/* Packaged build smoke test: launches the built EXE itself and plays a short session. */
const { _electron: electron } = require('playwright-core');
const path = require('path');
const fs = require('fs');
const os = require('os');

(async () => {
  const root = path.join(__dirname, '..');
  const outDir = path.join(__dirname, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const exe = path.join(root, 'dist', 'win-unpacked', 'Alton Towers - Ride Rescue.exe');
  if (!fs.existsSync(exe)) throw new Error('Packaged EXE missing: ' + exe);
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'atrr-pkg-'));
  const app = await electron.launch({ executablePath: exe, env: { ...process.env, OPM_USER_DATA: userData, OPM_TEST: '1' } });
  const page = await app.firstWindow();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.setDefaultTimeout(7000);
  await page.waitForSelector('#screen-title.active');
  await page.waitForTimeout(900);
  const titleInfo = await page.evaluate(() => ({
    hasGame: typeof window.__game,
    problems: OPM.DATA.validate(),
    imgs: Array.from(document.images).map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 }))
  }));
  console.log('title images loaded:', titleInfo.imgs.filter((i) => i.src && i.src.indexOf('logo') >= 0 || i.src.indexOf('map') >= 0).map((i) => i.src + ':' + i.ok).join(' | '));
  await page.locator('#btn-new').click();
  await page.waitForSelector('#pf-name');
  await page.fill('#pf-name', 'Packaged Test');
  await page.locator('#pf-begin').click();
  await page.waitForSelector('#screen-game.active');
  await page.waitForTimeout(900);
  await page.evaluate(() => { window.__game.state.shift.nextSpawnAt = 99999; });
  const job = await page.evaluate(() => { const i = window.__game.debug.spawn(0, 'wicker-man'); return i ? { uid: i.uid, title: i.title } : null; });
  console.log('spawned in packaged app:', JSON.stringify(job));
  await page.waitForTimeout(400);
  // Check every ride image loads in the panel.
  const rideImgs = await page.evaluate(async () => {
    const out = [];
    for (const r of OPM.DATA.RIDES) {
      const img = new Image();
      img.src = r.img;
      await new Promise((res) => { img.onload = res; img.onerror = res; });
      out.push({ id: r.id, ok: img.naturalWidth > 0, w: img.naturalWidth });
    }
    return out;
  });
  const badRideImgs = rideImgs.filter((r) => !r.ok);
  console.log('ride images loaded:', rideImgs.length - badRideImgs.length + '/' + rideImgs.length, badRideImgs);
  const saveFile = path.join(userData, 'profile-save.json');
  console.log('save file written:', fs.existsSync(saveFile));
  const pkgVersion = await app.evaluate(({ app }) => app.getVersion());
  console.log('packaged version:', pkgVersion, '| name:', await app.evaluate(({ app }) => app.getName()));
  console.log('test-mode hooks present:', titleInfo.hasGame, '| page errors:', errors.length, errors);
  const saveWritten = fs.existsSync(saveFile);
  await app.close();
  fs.rmSync(userData, { recursive: true, force: true });

  // Production launch (no OPM_TEST): debug/test hooks must not exist.
  const userData2 = fs.mkdtempSync(path.join(os.tmpdir(), 'atrr-pkg-prod-'));
  const env2 = { ...process.env, OPM_USER_DATA: userData2 };
  delete env2.OPM_TEST;
  const app2 = await electron.launch({ executablePath: exe, env: env2 });
  const page2 = await app2.firstWindow();
  await page2.waitForSelector('#screen-title.active');
  await page2.waitForTimeout(600);
  const prod = await page2.evaluate(() => ({ gameHook: typeof window.__game, saveApi: typeof window.nativeSave, testFlag: window.nativeSave && window.nativeSave.testMode }));
  console.log('production launch hooks:', JSON.stringify(prod));
  await app2.close();
  fs.rmSync(userData2, { recursive: true, force: true });
  if (errors.length || badRideImgs.length || !saveWritten || titleInfo.hasGame !== 'object' || prod.gameHook !== 'undefined' || prod.testFlag !== false) process.exit(1);
})().catch((e) => { console.error('PACKAGED TEST FAILED', e); process.exit(2); });
