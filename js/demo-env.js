/* demo-env.js — Adaptor LINGKUNGAN MEMORI untuk logika murni (mode demo di peramban + uji Node).
 * Meniru kontrak server: transaksi (rollback bila galat), kunci, nomor dokumen, antrean tugas (disimulasikan).
 * BUKAN untuk produksi: token demo tidak aman, data hanya di peramban ini. */
var DemoEnv = (function () {
  var D = null, nowFn = null, KEY = 'scmhub_demo_v2', POLA = /(token|password|passwd|sandi|secret|rahasia|credential|api[_-]?key|hash|salt|authorization|otp|pin|idtoken)/i;
  function p2(n) { return ('0' + n).slice(-2); }
  function reset() { D = { t: {}, seq: {}, pins: {}, props: {}, kid: {}, nq: 0 }; Object.keys(SKEMA).forEach(function (t) { D.t[t] = []; }); idxAll(); }
  var IDX = {};
  function idxAll() { IDX = {}; Object.keys(D.t).forEach(idx); }
  function idx(t) { var k = SKEMA[t].pk, m = IDX[t] = {}; D.t[t].forEach(function (r, i) { if (r[k] !== undefined && r[k] !== '') m[r[k]] = i; }); return m; }
  var db = {
    all: function (t) { return D.t[t].slice(); },
    get: function (t, id) { var i = IDX[t][id]; return i === undefined ? null : D.t[t][i]; },
    insert: function (t, rows) { rows.forEach(function (r) { IDX[t][r[SKEMA[t].pk]] = D.t[t].length; D.t[t].push(r); }); },
    tambah: function (t, rows) { db.insert(t, rows); },
    update: function (t, id, patch) { var i = IDX[t][id]; if (i === undefined) throw new Error('Baris ' + id + ' tidak ada di ' + t); Object.assign(D.t[t][i], patch); }
  };
  function galat(code, message, fields) { var e = new Error(message); e.code = code; e.fields = fields || null; return e; }
  function nowD() { return nowFn ? nowFn() : new Date(); }
  var env = {
    __demo: true, db: db, galat: galat, now: nowD,
    tgl: function (d) { d = d || nowD(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); },
    waktu: function (d) { d = d || nowD(); return env.tgl(d) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()); },
    uuid: function () { var h = ''; for (var i = 0; i < 32; i++) h += Math.floor(Math.random() * 16).toString(16); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20); },
    nomor: function (prefix, polos) { var ym = polos ? '' : env.tgl().slice(0, 7).replace('-', ''), k = prefix + (ym ? '_' + ym : ''); D.seq[k] = (D.seq[k] || 0) + 1; return prefix + '-' + (ym ? ym + '-' : '') + ('0000' + D.seq[k]).slice(-4); },
    kunci: function (fn) { var snap = JSON.stringify({ t: D.t, seq: D.seq }); try { return fn(); } catch (e) { var s = JSON.parse(snap); D.t = s.t; D.seq = s.seq; idxAll(); throw e; } },   // pins/props/kid TIDAK ikut rollback (seperti Script Properties di server)
    acak: function (n, h) { h = h || 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; var s = ''; while (s.length < n) s += h[Math.floor(Math.random() * h.length)]; return s; },
    redaksi: function red(o, d) { d = d || 0; if (o === null || typeof o !== 'object' || d > 4) return o; if (Array.isArray(o)) return o.map(function (x) { return red(x, d + 1); }); var out = {}; Object.keys(o).forEach(function (k) { out[k] = POLA.test(k) ? '[DISAMARKAN]' : red(o[k], d + 1); }); return out; },
    samarkan: function (v) { v = String(v || ''); return !v ? '' : v.length <= 8 ? '••••••' : v.slice(0, 4) + '••••••' + v.slice(-3); },
    pinAda: function (e) { return !!D.pins[e]; }, pinSet: function (e, pin) { D.pins[e] = { pin: pin, g: 0, k: 0 }; },
    pinCek: function (e, pin) { var o = D.pins[e]; if (!o) return { ok: false, code: 'PIN_BELUM_ADA' }; var n = Date.now(); if (o.k > n) return { ok: false, code: 'PIN_TERKUNCI', menit: Math.ceil((o.k - n) / 60000) }; if (o.pin === pin) { o.g = 0; return { ok: true }; } o.g++; if (o.g >= 5) { o.k = n + 15 * 60000; o.g = 0; return { ok: false, code: 'PIN_TERKUNCI', menit: 15 }; } return { ok: false, code: 'PIN_SALAH' }; },
    antre: function (rows) { rows.forEach(function (r) { db.insert('Antrean_Tugas', [r]); }); D.nq++; },
    kidGet: function (k) { return D.kid[k] || null; }, kidPut: function (k, v) { D.kid[k] = v; },
    prop: function (k) { return D.props[k] || ''; }, setProp: function (k, v) { D.props[k] = v; }, delProp: function (k) { delete D.props[k]; },
    simpanBerkas: function (folder, f) { return '#demo-berkas/' + folder + '/' + (f.nama || 'berkas'); },
    setHari: function (n) { nowFn = n ? function () { var x = new Date(); x.setDate(x.getDate() + n); return x; } : null; },
    revokeUser: function () { },
    prosesAntrean: function () { return { diproses: prosesAntrean() }; }
  };
  /* Simulasi pekerja antrean: PDF → (rantai) → EMAIL/WA terkirim (tidak ada pengiriman nyata) */
  function prosesAntrean() {
    var n = 0, guard = 0;
    while (guard++ < 10) {
      var jobs = D.t.Antrean_Tugas.filter(function (j) { return j.Status === 'Antri'; }); if (!jobs.length) break;
      jobs.forEach(function (j) {
        var L = CC.L; n++;
        if (j.Jenis === 'PDF') { db.update('Antrean_Tugas', j.ID_Tugas, { Status: 'Selesai', Percobaan: 1, Respon: 'PDF simulasi demo' }); L.setelahPdf(j, { url: '#demo-pdf/' + j.Ref, fileId: 'demo' }); }
        else { db.update('Antrean_Tugas', j.ID_Tugas, { Status: 'Terkirim', Percobaan: 1, Respon: 'Simulasi demo — tidak ada pengiriman nyata' }); L.setelahKirim(j); }
      });
    }
    D.nq = 0; return n;
  }
  function enc(s) { return typeof btoa !== 'undefined' ? btoa(unescape(encodeURIComponent(s))) : Buffer.from(s).toString('base64'); }
  function dec(s) { return typeof atob !== 'undefined' ? decodeURIComponent(escape(atob(s))) : Buffer.from(s, 'base64').toString(); }
  function pasang() {
    CC.env = env;
    CC.userByEmail = function (email) { email = String(email || '').toLowerCase().trim(); var r = db.all('M_Pengguna').filter(function (x) { return String(x.Email).toLowerCase() === email; })[0]; return r && r.Status_Aktif === 'Ya' ? CC.L.userObj(r) : null; };
    CC.verifikasiToken = function (t) { if (!t || t.indexOf('demo.') !== 0) return null; try { return CC.userByEmail(dec(t.slice(5))); } catch (e) { return null; } };
    CC.A['auth.config'] = { publik: 1, fn: function () { return { demo: true, googleClientId: '', appName: APP_NAME, versi: APP_VERSION }; } };
    CC.A['auth.demo'] = { publik: 1, fn: function (c, p) { var u = CC.userByEmail(p.email); if (!u) throw galat('AKSES_DITOLAK', 'Akun tidak terdaftar atau tidak aktif di M_Pengguna.', { kode: 'ERR_USER_NOT_ACTIVE' }); return { token: 'demo.' + enc(u.email), email: u.email }; } };
    CC.A['auth.keluar'] = { fn: function () { return { ok: true }; } };
    CC.A['demo.daftar'] = { publik: 1, fn: function () { return { pengguna: db.all('M_Pengguna').map(function (u) { return { email: u.Email, nama: u.Nama, peran: u.Peran }; }) }; } };
    CC.A['demo.reset'] = { publik: 1, fn: function () { init(true); return { ok: true }; } };
  }
  function simpan() { try { if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } }
  function init(paksa) {
    pasang(); var ada = null; try { if (!paksa && typeof localStorage !== 'undefined') ada = localStorage.getItem(KEY); } catch (e) { }
    if (ada) { try { D = JSON.parse(ada); Object.keys(SKEMA).forEach(function (t) { D.t[t] = D.t[t] || []; }); idxAll(); return; } catch (e) { } }
    reset(); CC.L.seedContoh(); prosesAntrean(); simpan();
  }
  function panggil(action, payload, token) {
    var res; try { res = CC.handle({ action: action, token: token, payload: JSON.parse(JSON.stringify(payload || {})) }); } catch (e) { res = { ok: false, error: { code: 'SERVER', message: 'Galat demo: ' + e.message } }; if (typeof console !== 'undefined') console.error(action, e); }
    var A = CC.A[action]; if (A && A.tulis && res.ok) { if (D.nq) prosesAntrean(); simpan(); }
    return JSON.parse(JSON.stringify(res));
  }
  return { init: init, reset: reset, panggil: panggil, env: env, setNow: function (f) { nowFn = f; }, data: function () { return D; }, prosesAntrean: prosesAntrean };
})();
if (typeof module !== 'undefined') module.exports = DemoEnv;
