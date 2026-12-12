/* ui.js — Komponen UI: escape, format, toast, modal, form, tabel responsif, daftar generik. Semua keluaran di-escape. */
var UI = (function () {
  var A = {};   // registri aksi klik: data-aksi="nama" data-id="…"
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n, d) { n = Number(n); if (isNaN(n)) return '-'; return n.toLocaleString('id-ID', { maximumFractionDigits: d === undefined ? 2 : d }); }
  function rp(n) { n = Number(n); if (isNaN(n)) return '-'; return 'Rp' + Math.round(n).toLocaleString('id-ID'); }
  function rpS(n) { n = Number(n) || 0; var a = Math.abs(n), s = a >= 1e9 ? (a / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M' : a >= 1e6 ? (a / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt' : a.toLocaleString('id-ID'); return (n < 0 ? '-' : '') + 'Rp' + s; }
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function tgl(s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); return m ? (+m[3]) + ' ' + BLN[+m[2] - 1] + ' ' + m[1] + (m[4] ? ' ' + m[4] + ':' + m[5] : '') : esc(s || '-'); }
  function hari() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tambahHari(s, n) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var WARNA = { 'Draft': 'abu', 'Menunggu Persetujuan': 'kuning', 'Disetujui': 'hijau', 'Terkirim': 'biru', 'Sebagian': 'kuning', 'Selesai': 'hijau', 'Batal': 'abu', 'Ditolak': 'merah', 'Hold': 'kuning', 'Release': 'hijau', 'Reject': 'merah', 'Sebagian Lolos': 'kuning', 'Kritis': 'merah', 'Menipis': 'kuning', 'OK': 'hijau', 'Berlebih': 'biru', 'Berjalan': 'biru', 'Menunggu': 'kuning', 'Dibuat': 'abu', 'Dikirim': 'biru', 'Di Vendor': 'biru', 'Sebagian Kembali': 'kuning', 'Dikemas': 'kuning', 'Dijadwalkan': 'biru', 'Dalam Perjalanan': 'biru', 'Gagal': 'merah', 'Baru': 'abu', 'Dalam WO': 'biru', 'RFQ': 'biru', 'Belum': 'merah', 'Diajukan': 'kuning', 'Dibayar': 'hijau', 'Aktif': 'hijau', 'Nonaktif': 'abu', 'Ya': 'hijau', 'Tidak': 'abu', 'Antri': 'kuning', 'Proses': 'biru', 'Menghitung': 'kuning', 'Sesuai': 'hijau', 'Selisih': 'merah', 'Disesuaikan': 'hijau', 'Menunggu QC': 'kuning', 'Menunggu Penawaran': 'abu', 'Penawaran Masuk': 'kuning', 'Terpilih': 'hijau', 'Lolos': 'hijau', 'Tidak Perlu': 'abu', 'Diproses RFQ': 'biru', 'Kosong': 'abu', 'Terjadwal': 'biru', 'Tepat waktu': 'hijau', 'Terlambat': 'merah', 'Tanpa target': 'abu' };
  function st(s) { return s === undefined || s === '' || s === null ? '' : '<span class="badge ' + (WARNA[s] || 'abu') + '">' + esc(s) + '</span>'; }
  function badge(t, w) { return '<span class="badge ' + (w || 'abu') + '">' + esc(t) + '</span>'; }
  function toast(msg, tipe, ms) { var h = document.getElementById('toasts'); if (!h) return; var d = document.createElement('div'); d.className = 'toast ' + (tipe || 'info'); d.setAttribute('role', tipe === 'err' ? 'alert' : 'status'); d.innerHTML = Ik(tipe === 'ok' ? 'check' : tipe === 'err' ? 'alert' : 'bolt') + '<div>' + esc(msg) + '</div>'; h.appendChild(d); setTimeout(function () { d.remove(); }, ms || (tipe === 'err' ? 6500 : 3500)); }
  function galatToast(e) { toast(e && e.message ? e.message : 'Terjadi kesalahan.', 'err'); }
  /* ---------- modal ---------- */
  var tumpuk = [];
  function modal(html, opsi) {
    opsi = opsi || {}; var o = document.createElement('div'); o.className = 'lapis'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="modal ' + (opsi.kelas || '') + '">' + html + '</div>'; document.body.appendChild(o); var prev = document.activeElement; tumpuk.push(o);
    var tutup = function (v) { o.remove(); tumpuk.splice(tumpuk.indexOf(o), 1); if (prev && prev.focus) try { prev.focus(); } catch (e) { } if (opsi.onTutup) opsi.onTutup(v); };
    o.addEventListener('mousedown', function (e) { if (e.target === o && !opsi.kunci) tutup(); });
    o.querySelectorAll('[data-tutup]').forEach(function (b) { b.addEventListener('click', function () { tutup(); }); });
    var f = o.querySelector('input:not([type=hidden]),select,textarea,button.utama,button'); if (f && !opsi.tanpaFokus) setTimeout(function () { try { f.focus(); } catch (e) { } }, 30);
    return { el: o, tutup: tutup, q: function (s) { return o.querySelector(s); } };
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tumpuk.length) { tumpuk[tumpuk.length - 1].querySelector('[data-tutup]') ? tumpuk[tumpuk.length - 1].querySelector('[data-tutup]').click() : tumpuk[tumpuk.length - 1].remove(); } });
  function konfirmasi(judul, teks, opsi) {
    opsi = opsi || {}; return new Promise(function (res) { var m = modal('<h2>' + esc(judul) + '</h2><p>' + (opsi.html ? teks : esc(teks)) + '</p><div class="kaki"><button class="btn" data-n>Batal</button><button class="btn ' + (opsi.bahaya ? 'bahaya' : 'utama') + '" data-y>' + esc(opsi.label || 'Ya, lanjutkan') + '</button></div>', { kelas: 'sempit', onTutup: function () { res(false); } }); m.q('[data-n]').onclick = function () { m.tutup(); }; m.q('[data-y]').onclick = function () { res(true); m.tutup(); }; });
  }
  /* ---------- form ---------- */
  function fieldHtml(f, v, idp) {
    var id = (idp || 'f') + '_' + f.k, val = v === undefined || v === null ? (f.def === undefined ? '' : f.def) : v, w = f.wajib ? ' <span aria-hidden="true">*</span>' : '', ph = f.ph ? ' placeholder="' + esc(f.ph) + '"' : '', req = f.wajib ? ' required aria-required="true"' : '', dis = f.mati ? ' disabled' : '', inp;
    if (f.t === 'select') { inp = '<select id="' + id + '" name="' + esc(f.k) + '"' + req + dis + '>' + (f.tanpaKosong ? '' : '<option value="">— pilih —</option>') + (f.opsi || []).map(function (o) { var ov = typeof o === 'object' ? o.v : o, ol = typeof o === 'object' ? o.l : o; return '<option value="' + esc(ov) + '"' + (String(ov) === String(val) ? ' selected' : '') + '>' + esc(ol) + '</option>'; }).join('') + '</select>'; }
    else if (f.t === 'textarea') inp = '<textarea id="' + id + '" name="' + esc(f.k) + '"' + ph + req + dis + '>' + esc(val) + '</textarea>';
    else if (f.t === 'check') inp = '<input type="checkbox" id="' + id + '" name="' + esc(f.k) + '"' + (val === true || val === 'Y' || val === 'Ya' ? ' checked' : '') + dis + '>';
    else { var tp = f.t === 'number' ? 'number" step="' + (f.step || 'any') + '" min="' + (f.min === undefined ? 0 : f.min) + (f.maks !== undefined ? '" max="' + f.maks : '') : (f.t || 'text'); inp = '<input id="' + id + '" name="' + esc(f.k) + '" type="' + tp + '" value="' + esc(val) + '"' + ph + req + dis + (f.t === 'tel' ? ' inputmode="tel"' : '') + (f.t === 'number' ? ' inputmode="decimal"' : '') + (f.t === 'password' ? ' autocomplete="off"' : '') + (f.max ? ' maxlength="' + f.max + '"' : '') + '>'; }
    return '<div class="field' + (f.penuh ? ' penuh' : '') + '" data-k="' + esc(f.k) + '"><label for="' + id + '">' + esc(f.l) + w + '</label>' + inp + (f.bantu ? '<span class="bantu">' + esc(f.bantu) + '</span>' : '') + '<span class="galat" role="alert"></span></div>';
  }
  function form(fields, vals, idp) { return '<div class="grid-form">' + fields.map(function (f) { return f.t === 'info' ? '<div class="penuh muted kecil">' + f.l + '</div>' : fieldHtml(f, (vals || {})[f.k], idp); }).join('') + '</div>'; }
  function ambil(root, fields) {
    var o = {}; fields.forEach(function (f) { if (f.t === 'info') return; var el = root.querySelector('[name="' + f.k + '"]'); if (!el) return; o[f.k] = f.t === 'check' ? (el.checked ? 'Y' : 'N') : (f.t === 'number' && el.value !== '' ? Number(el.value) : String(el.value).trim()); }); return o;
  }
  function tandaiGalat(root, fields) { root.querySelectorAll('.field.salah').forEach(function (e) { e.classList.remove('salah'); e.querySelector('.galat').textContent = ''; }); Object.keys(fields || {}).forEach(function (k) { var f = root.querySelector('.field[data-k="' + k + '"]'); if (f) { f.classList.add('salah'); f.querySelector('.galat').textContent = fields[k]; } }); var p = root.querySelector('.field.salah input,.field.salah select,.field.salah textarea'); if (p) p.focus(); }
  /* dialog form: simpan(vals) → promise; galat validasi server ditampilkan pada bidang */
  function dlgForm(o) {
    return new Promise(function (res) {
      var m = modal('<h2>' + esc(o.judul) + '</h2>' + (o.intro ? '<p class="muted" style="margin-bottom:12px">' + o.intro + '</p>' : '') + '<form novalidate>' + form(o.fields, o.vals) + '</form><div class="peringatan bahaya" data-err hidden></div><div class="kaki"><button class="btn" data-tutup type="button">Batal</button><button class="btn ' + (o.kelasTombol || 'utama') + '" data-ok type="button">' + esc(o.label || 'Simpan') + '</button></div>', { kelas: o.kelas, onTutup: function () { res(null); } });
      var busy = false, ok = m.q('[data-ok]'), er = m.q('[data-err]'), fm = m.q('form');
      async function kirim() {
        if (busy) return; er.hidden = true; var v = ambil(m.el, o.fields), f = {}; o.fields.forEach(function (x) { if (x.wajib && !x.mati && (v[x.k] === '' || v[x.k] === undefined)) f[x.k] = 'Wajib diisi'; });
        if (Object.keys(f).length) { tandaiGalat(m.el, f); return; } tandaiGalat(m.el, {});
        busy = true; ok.classList.add('mati'); ok.innerHTML = '<span class="skel" style="width:60px;height:14px;margin:0"></span>';
        try { var r = await o.simpan(v); m.el.remove(); tumpuk.splice(tumpuk.indexOf(m.el), 1); res(r === undefined ? true : r); }
        catch (e) { busy = false; ok.classList.remove('mati'); ok.textContent = o.label || 'Simpan'; if (e.fields) tandaiGalat(m.el, e.fields); er.hidden = false; er.textContent = e.message; er.scrollIntoView({ block: 'nearest' }); }
      }
      ok.onclick = kirim; fm.addEventListener('submit', function (e) { e.preventDefault(); kirim(); }); fm.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); kirim(); } });
    });
  }
  /* ---------- tabel ---------- */
  function tabel(o) {
    var rows = o.rows || []; if (!rows.length) return '<div class="kosong">' + Ik(o.ikon || 'inbox') + '<p>' + esc(o.kosong || 'Belum ada data.') + '</p>' + (o.kosongAksi || '') + '</div>';
    var h = '<div class="tbl-wrap"><table class="tbl resp"><thead><tr>' + o.kolom.map(function (c) { return '<th class="' + (c.n ? 'n' : '') + '">' + esc(c.l) + '</th>'; }).join('') + (o.aksi ? '<th></th>' : '') + '</tr></thead><tbody>';
    rows.forEach(function (r, i) {
      h += '<tr' + (o.onRow ? ' class="klik" tabindex="0" data-aksi="' + o.onRow + '" data-i="' + i + '"' : '') + '>' + o.kolom.map(function (c) { var v = c.f ? c.f(r, i) : esc(r[c.k]); return '<td data-l="' + esc(c.l) + '" class="' + (c.n ? 'n ' : '') + (c.cls || '') + '">' + (v === undefined || v === '' ? '<span class="muted">–</span>' : v) + '</td>'; }).join('');
      if (o.aksi) h += '<td class="aksi-sel"><div class="aksi">' + o.aksi(r, i) + '</div></td>'; h += '</tr>';
    }); return h + '</tbody></table></div>';
  }
  function pager(d, aksi) { if (!d || d.total <= d.per) return d ? '<div class="pager muted kecil">' + num(d.total, 0) + ' data</div>' : ''; var hal = Math.ceil(d.total / d.per); return '<div class="pager"><span class="muted kecil">' + num(d.total, 0) + ' data · hal ' + d.page + '/' + hal + '</span><span class="baris"><button class="btn kecil" data-aksi="' + aksi + '" data-p="' + (d.page - 1) + '"' + (d.page <= 1 ? ' disabled' : '') + '>' + Ik('back') + ' Sebelumnya</button><button class="btn kecil" data-aksi="' + aksi + '" data-p="' + (d.page + 1) + '"' + (d.page >= hal ? ' disabled' : '') + '>Berikutnya ' + Ik('arrow') + '</button></span></div>'; }
  function skel(n) { var h = ''; for (var i = 0; i < (n || 4); i++) h += '<div class="skel" style="width:' + (60 + (i * 13) % 40) + '%"></div>'; return h; }
  function tabs(list, aktif, aksi) { return '<div class="tabs" role="tablist">' + list.map(function (t) { return '<button class="tab" role="tab" aria-selected="' + (t.id === aktif) + '" data-aksi="' + aksi + '" data-id="' + esc(t.id) + '">' + esc(t.l) + (t.n ? ' <span class="badge merah">' + t.n + '</span>' : '') + '</button>'; }).join('') + '</div>'; }
  /* ---------- daftar generik (filter + cari + halaman + SWR) ---------- */
  function daftar(host, o) {
    var S = Object.assign({ q: '', page: 1, status: '' }, o.awal || {}), nama = 'dft' + Math.random().toString(36).slice(2, 7), data = null, tmr = null, batal = null, mati = false, extra = {};
    (o.filter || []).forEach(function (f) { if (f.def !== undefined) S[f.k] = f.def; });
    host.innerHTML = '<div data-bar></div><div data-ring></div><div data-isi>' + skel(5) + '</div><div data-pg></div>';
    var bar = host.querySelector('[data-bar]'), ring = host.querySelector('[data-ring]'), isi = host.querySelector('[data-isi]'), pg = host.querySelector('[data-pg]');
    function barHtml() { var h = '<div class="filter">'; if (o.cari !== false) h += '<div class="field cari2"><label for="' + nama + 'q">Cari</label><input id="' + nama + 'q" type="search" placeholder="' + esc(o.cariPh || 'Ketik untuk mencari…') + '" value="' + esc(S.q) + '"></div>'; (o.filter || []).forEach(function (f) { h += '<div class="field"><label>' + esc(f.l) + '</label>' + (f.t === 'date' ? '<input type="date" data-f="' + f.k + '" value="' + esc(S[f.k] || '') + '">' : '<select data-f="' + f.k + '">' + (f.opsi || []).map(function (x) { var v = typeof x === 'object' ? x.v : x, l = typeof x === 'object' ? x.l : x; return '<option value="' + esc(v) + '"' + (String(S[f.k] || '') === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join('') + '</select>') + '</div>'; }); return h + (o.tombol || '') + '</div>'; }
    bar.innerHTML = barHtml();
    bar.addEventListener('input', function (e) { if (e.target.type === 'search') { clearTimeout(tmr); tmr = setTimeout(function () { S.q = e.target.value; S.page = 1; muat(); }, 260); } });
    bar.addEventListener('change', function (e) { var k = e.target.getAttribute('data-f'); if (k) { S[k] = e.target.value; S.page = 1; muat(); } });
    A[nama + 'p'] = function (el) { S.page = Number(el.getAttribute('data-p')); muat(); }; A[nama + 'r'] = function (el) { var r = data.rows[Number(el.getAttribute('data-i'))]; if (o.onRow) o.onRow(r, data); };
    function gambar(d) { data = d; extra = d; if (o.ringkas) ring.innerHTML = o.ringkas(d) || ''; isi.innerHTML = tabel({ kolom: o.kolom, rows: d.rows, kosong: o.kosong, ikon: o.ikon, kosongAksi: o.kosongAksi, onRow: o.onRow ? nama + 'r' : '', aksi: o.aksi }); pg.innerHTML = pager(d, nama + 'p'); if (o.setelah) o.setelah(d, host); }
    function muat() { if (batal) batal(); var p = Object.assign({ q: S.q, page: S.page, per: o.per || 20 }, S.status ? { status: S.status } : {}, typeof o.payload === 'function' ? o.payload(S) : (o.payload || {})); (o.filter || []).forEach(function (f) { if (S[f.k] !== undefined && S[f.k] !== '') p[f.k] = S[f.k]; });
      batal = Api.swr(o.action, p, function (d, m) { if (mati) return; if (m.galat) { if (!data) isi.innerHTML = '<div class="peringatan bahaya">' + esc(m.galat.message) + ' <button class="btn kecil" data-aksi="' + nama + 'x">Coba lagi</button></div>'; return; } gambar(d); }); }
    A[nama + 'x'] = function () { isi.innerHTML = skel(4); muat(); }; muat();
    return { muat: muat, S: S, data: function () { return data; }, hancur: function () { mati = true; if (batal) batal(); } };
  }
  /* delegasi klik global */
  document.addEventListener('click', function (e) { var el = e.target.closest('[data-aksi]'); if (!el) return; var f = A[el.getAttribute('data-aksi')]; if (f) { e.preventDefault(); f(el, e); } });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr.klik[data-aksi]')) { e.preventDefault(); e.target.click(); } });
  function memuat(host, teks) { host.innerHTML = '<div class="card">' + (teks ? '<p class="muted">' + esc(teks) + '</p>' : '') + skel(5) + '</div>'; }
  function aksiBtn(label, aksi, id, kls, ik, extra) { return '<button class="btn kecil ' + (kls || '') + '" data-aksi="' + aksi + '" data-id="' + esc(id) + '" ' + (extra || '') + '>' + (ik ? Ik(ik) : '') + esc(label) + '</button>'; }
  function unduh(nama, isi, mime) { var b = new Blob([isi], { type: mime || 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  return { A: A, esc: esc, num: num, rp: rp, rpS: rpS, tgl: tgl, hari: hari, tambahHari: tambahHari, st: st, badge: badge, toast: toast, galat: galatToast, modal: modal, konfirmasi: konfirmasi, form: form, ambil: ambil, tandaiGalat: tandaiGalat, dlgForm: dlgForm, tabel: tabel, pager: pager, skel: skel, tabs: tabs, daftar: daftar, memuat: memuat, aksiBtn: aksiBtn, unduh: unduh };
})();
