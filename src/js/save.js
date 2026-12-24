/* Alton Towers - Ride Rescue :: save bridge (Electron file, or browser storage fallback) */
'use strict';

(function () {
  const KEY = 'atrr-profile-save-v1';
  const native = window.nativeSave || null;

  async function load() {
    try {
      if (native) return await native.load();
      const raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  async function write(data) {
    try {
      if (native) return await native.write(data);
      window.localStorage.setItem(KEY, JSON.stringify(data));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  async function clear() {
    try {
      if (native) return await native.clear();
      window.localStorage.removeItem(KEY);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  window.OPM = window.OPM || {};
  window.OPM.Save = { load, write, clear };
})();
