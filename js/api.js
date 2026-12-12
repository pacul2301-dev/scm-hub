/* api.js — Klien API: cache L1 (SWR), batch, _sesudah, idempotensi (_kid), antrean offline, sesi. */
var Api = (function () {
  var cfg = window.SCM_CONFIG || {}, demo = !cfg.GAS_URL, token = '', L1 = {}, TTL = 30000, subs = {};
  try { token = sessionStorage.getItem('scm_token') || ''; } catch (e) { }
  function Galat(code, msg, fields) { var e = new Error(msg); e.code = code; e.fields = fields || null; return e; }
  function on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); } function emit(ev, d) { (subs[ev] || []).forEach(function (f) { try { f(d); } catch (e) { console.error(e); } }); }
  function kid() { return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function http(req, timeout) {
    if (demo) { await sleep(35 + Math.random() * 55); return DemoEnv.panggil(req.action, req.payload, req.token); }
    var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, timeout || 30000), r;
    try { r = await fetch(cfg.GAS_URL, { method: 'POST', body: JSON.stringify(req), signal: ctl.signal, redirect: 'follow' }); }
    catch (e) { throw Galat('OFFLINE', e.name === 'AbortError' ? 'Server lambat merespons.' : 'Tidak ada koneksi internet.'); } finally { clearTimeout(tm); }
    try { return await r.json(); } catch (e) { throw Galat('SERVER', 'Respons server tidak valid.'); }
  }
  function ambil(res) {
    if (res.tokenBaru) { token = res.tokenBaru; try { sessionStorage.setItem('scm_token', token); } catch (e) { } }
    if (res.nq) emit('antrean', res.nq);
    if (!res.ok) { var e = Galat(res.error.code, res.error.message, res.error.fields); if (e.code === 'AUTH_REQUIRED') emit('logout', e); throw e; } return res;
  }
  function key(a, p) { return a + '|' + JSON.stringify(p || {}); }
  async function panggil(action, payload, opsi) {
    opsi = opsi || {}; var p = Object.assign({}, payload || {}), t0 = Date.now();
    if (opsi.fresh) p._fresh = 1;
    var res = await http({ action: action, payload: p, token: token });
    res = ambil(res); res._ms = Date.now() - t0; return res;
  }
  /* baca: cache L1 + dedup permintaan sama; ttl ms */
  var inflight = {};
  function baca(action, payload, opsi) {
    opsi = opsi || {}; var k = key(action, payload), now = Date.now(), c = L1[k];
    if (!opsi.fresh && c && now - c.t < (opsi.ttl || TTL)) return Promise.resolve(c.v);
    if (inflight[k]) return inflight[k];
    return (inflight[k] = panggil(action, payload, opsi).then(function (r) { L1[k] = { t: Date.now(), v: r.data }; delete inflight[k]; return r.data; }, function (e) { delete inflight[k]; throw e; }));
  }
  /* stale-while-revalidate: panggil cb(data,{basi}) segera dari cache lalu data segar */
  function swr(action, payload, cb) {
    var k = key(action, payload), c = L1[k], jalan = true;
    if (c) cb(c.v, { basi: Date.now() - c.t > 5000 });
    baca(action, payload, { fresh: true }).then(function (d) { if (jalan) cb(d, { basi: false }); }, function (e) { if (jalan) cb(null, { galat: e }); });
    return function () { jalan = false; };
  }
  function hapusCache() { L1 = {}; }
  function prime(action, payload, data) { L1[key(action, payload)] = { t: Date.now(), v: data }; }
  /* tulis: _kid idempoten, _sesudah (baca segar 1 round-trip), coba ulang aman pada jaringan/SERVER_BUSY */
  async function tulis(action, payload, opsi) {
    opsi = opsi || {}; var p = Object.assign({}, payload || {}), id = kid(); p._kid = id; if (opsi.sesudah) p._sesudah = opsi.sesudah;
    var coba = 0, res;
    for (;;) {
      try { res = ambil(await http({ action: action, payload: p, token: token }, 45000)); break; }
      catch (e) { if (coba < 2 && (e.code === 'SERVER_BUSY' || e.code === 'OFFLINE') && !opsi.tanpaUlang) { coba++; await sleep(700 * coba); continue; } throw e; }
    }
    hapusCache(); (res.sesudah || []).forEach(function (s, i) { if (s.ok) prime(opsi.sesudah[i][0], opsi.sesudah[i][1], s.data); }); emit('tulis', action); return res;
  }
  /* antrean offline: hanya untuk aksi lapangan yang aman diulang (punya _kid) */
  var OUT = 'scm_outbox';
  function outbox() { try { return JSON.parse(localStorage.getItem(OUT) || '[]'); } catch (e) { return []; } }
  function simpanOut(a) { try { localStorage.setItem(OUT, JSON.stringify(a)); } catch (e) { } emit('outbox', a.length); }
  async function tulisLapangan(action, payload, opsi) {
    try { return await tulis(action, payload, Object.assign({ tanpaUlang: false }, opsi || {})); }
    catch (e) { if (e.code !== 'OFFLINE') throw e; var p = Object.assign({}, payload || {}); p._kid = kid(); var a = outbox(); a.push({ action: action, payload: p, t: Date.now() }); simpanOut(a); return { antre: true, data: null }; }
  }
  var sedangSinkron = false;
  async function sinkron() {
    if (sedangSinkron) return { ok: 0, gagal: 0 }; sedangSinkron = true; var a = outbox(), ok = 0, gagal = 0, sisa = [];
    try { for (var i = 0; i < a.length; i++) { try { ambil(await http({ action: a[i].action, payload: a[i].payload, token: token }, 45000)); ok++; } catch (e) { if (e.code === 'OFFLINE' || e.code === 'SERVER_BUSY') { sisa = a.slice(i); break; } gagal++; a[i].galat = e.message; try { var g = JSON.parse(localStorage.getItem(OUT + '_gagal') || '[]'); g.push(a[i]); localStorage.setItem(OUT + '_gagal', JSON.stringify(g.slice(-20))); } catch (x) { } } } }
    finally { sedangSinkron = false; simpanOut(sisa); if (ok) hapusCache(); } return { ok: ok, gagal: gagal, sisa: sisa.length };
  }
  function masuk(t) { token = t; try { sessionStorage.setItem('scm_token', t); } catch (e) { } }
  function keluar() { token = ''; L1 = {}; try { sessionStorage.removeItem('scm_token'); } catch (e) { } }
  return { demo: demo, baca: baca, swr: swr, panggil: panggil, tulis: tulis, tulisLapangan: tulisLapangan, sinkron: sinkron, outbox: outbox, hapusCache: hapusCache, prime: prime, masuk: masuk, keluar: keluar, ada: function () { return !!token; }, on: on, emit: emit, Galat: Galat, kid: kid };
})();
