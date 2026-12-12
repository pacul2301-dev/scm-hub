/* boot.js — Mode demo memuat paket logika (demo-bundle.js) secara dinamis; mode produksi langsung jalan. */
(function () {
  function jalan() { App.init(); }
  if (window.SCM_CONFIG && window.SCM_CONFIG.GAS_URL) return jalan();
  var s = document.createElement('script'); s.src = 'js/shared/demo-bundle.js'; s.onload = jalan;
  s.onerror = function () { document.body.innerHTML = '<p style="padding:20px;font-family:sans-serif">Gagal memuat paket demo. Isi <code>GAS_URL</code> di js/config.js atau jalankan build.sh.</p>'; };
  document.head.appendChild(s);
})();
