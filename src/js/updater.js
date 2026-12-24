/* Alton Towers - Ride Rescue :: update bar (works with the updater bridge in preload.js) */
'use strict';

(function () {
  const api = window.nativeSave && window.nativeSave.update;
  const bar = document.getElementById('update-bar');
  if (!api || !bar) return;

  function hide() { bar.classList.add('hidden'); bar.innerHTML = ''; }

  function render(st) {
    if (!st || !st.state) { hide(); return; }
    if (st.state === 'downloaded') {
      bar.classList.remove('hidden');
      bar.innerHTML = '<span class="ub-dot"></span><span class="ub-text">Update ' + esc(st.version || '') + ' is ready. It installs when you quit, or now:</span>' +
        '<button type="button" class="ub-btn" id="ub-install">Restart and Install</button>' +
        '<button type="button" class="ub-x" id="ub-hide" aria-label="Hide">✕</button>';
      document.getElementById('ub-install').addEventListener('click', () => {
        bar.innerHTML = '<span class="ub-dot"></span><span class="ub-text">Installing update. The game will reopen by itself.</span>';
        api.install();
      });
      document.getElementById('ub-hide').addEventListener('click', hide);
      return;
    }
    if (st.state === 'downloading' || st.state === 'available') {
      bar.classList.remove('hidden');
      const pct = typeof st.percent === 'number' ? ' ' + st.percent + '%' : '';
      bar.innerHTML = '<span class="ub-dot"></span><span class="ub-text">Downloading update' + esc(st.version ? ' ' + st.version : '') + pct + '...</span>';
      return;
    }
    if (st.state === 'checking') {
      bar.classList.remove('hidden');
      bar.innerHTML = '<span class="ub-dot"></span><span class="ub-text">Checking for updates...</span>';
      return;
    }
    hide();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  api.onStatus(render);
  api.status().then(render).catch(() => {});
})();
