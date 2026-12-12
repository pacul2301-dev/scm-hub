/* hal-dash.js — Dasbor per peran + Aksi persetujuan bersama + Grafik SVG mandiri */
var Grafik = (function () {
  function garis(data, o) {
    o = o || {}; var W = 640, H = o.h || 220, P = { l: 52, r: 16, t: 26, b: 28 }; if (!data.length) return '<p class="muted">Belum ada data.</p>';
    var v = data.map(function (d) { return d.nilai; }), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v); if (mn === mx) { mn = mn * 0.9; mx = mx * 1.1 + 1; } var pad = (mx - mn) * 0.1; mn = Math.max(0, mn - pad); mx += pad;
    var x = function (i) { return P.l + (data.length === 1 ? 0 : i * (W - P.l - P.r) / (data.length - 1)); }, y = function (val) { return P.t + (1 - (val - mn) / (mx - mn)) * (H - P.t - P.b); };
    var pts = data.map(function (d, i) { return [x(i), y(d.nilai)]; }), path = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '), area = path + ' L' + pts[pts.length - 1][0] + ' ' + (H - P.b) + ' L' + pts[0][0] + ' ' + (H - P.b) + ' Z';
    var g = ''; for (var i = 0; i <= 3; i++) { var yy = P.t + i * (H - P.t - P.b) / 3, val = mx - i * (mx - mn) / 3; g += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--abu)" stroke-width="1.5"/><text x="' + (P.l - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="11" font-weight="700" fill="var(--muted)">' + (o.fmt ? o.fmt(val) : UI.num(val, 0)) + '</text>'; }
    var xt = [0, Math.floor(data.length / 3), Math.floor(2 * data.length / 3), data.length - 1].filter(function (a, i, s) { return s.indexOf(a) === i; }).map(function (i) { var t = data[i].tgl || data[i].l || ''; return '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" font-weight="700" fill="var(--muted)">' + UI.esc(t.length > 8 ? t.slice(5).replace('-', '/') : t) + '</text>'; }).join('');
    var last = pts[pts.length - 1], lbl = o.fmt ? o.fmt(v[v.length - 1]) : UI.num(v[v.length - 1], 0), lw = lbl.length * 7 + 14, lx = Math.min(Math.max(last[0] - lw / 2, P.l), W - P.r - lw);
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + UI.esc(o.alt || 'Grafik garis') + '"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#386af4" stop-opacity=".35"/><stop offset="1" stop-color="#386af4" stop-opacity="0"/></linearGradient></defs>' + g + xt + '<path d="' + area + '" fill="url(#ga)"/><path d="' + path + '" fill="none" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' + last[0] + '" cy="' + last[1] + '" r="6" fill="var(--merah)" stroke="var(--ink)" stroke-width="2.5"/><g><rect x="' + lx + '" y="' + Math.max(2, last[1] - 34) + '" width="' + lw + '" height="22" rx="4" fill="var(--biru)" stroke="var(--ink)" stroke-width="2"/><text x="' + (lx + lw / 2) + '" y="' + (Math.max(2, last[1] - 34) + 15) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">' + UI.esc(lbl) + '</text></g></svg>';
  }
  function batang(rows, o) {   // rows: [{l, v, w?}] horizontal
    o = o || {}; if (!rows.length) return '<p class="muted">Belum ada data.</p>'; var mx = Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([o.maks || 0, 1]));
    return '<div class="komp">' + rows.map(function (r) { return '<div class="r"><div><span>' + UI.esc(r.l) + '</span><span>' + (o.fmt ? o.fmt(r.v) : UI.num(r.v)) + '</span></div><div class="bar ' + (r.w || '') + '"><i style="width:' + Math.min(100, r.v / mx * 100) + '%"></i></div></div>'; }).join('') + '</div>';
  }
  return { garis: garis, batang: batang };
})();

/* ---------- Aksi persetujuan bersama (dasbor + kotak persetujuan) ---------- */
var Aksi = {
  async setujui(jenis, id) {
    try {
      if (jenis === 'PO') {
        var me = App.me(), f = me.darurat ? [{ k: 'alasanBypass', l: 'Alasan (akun darurat, tercatat di log audit)', t: 'textarea', wajib: true, penuh: true }] : [{ k: 'pin', l: 'PIN persetujuan (6 digit)', t: 'password', wajib: true, max: 6, penuh: true, bantu: me.pinAda ? '' : 'Anda belum mengatur PIN. Atur dulu di menu profil.' }];
        var d = await Api.baca('po.detail', { id: id }, { fresh: true }), po = d.po, ring = '<div class="item"><div><b>' + UI.esc(po.ID_PO) + '</b> · ' + UI.esc(po.Supplier) + '<br><span class="muted kecil">' + UI.esc(po.ID_WO) + ' · ' + d.items.length + ' item</span></div><b>' + UI.rp(po.Total) + '</b></div>' + (po.Melebihi_Anggaran === 'Y' ? '<div class="peringatan bahaya">Melebihi anggaran material WO (' + UI.rp(po.Anggaran_WO) + ', terpakai ' + UI.rp(po.Terpakai_WO) + ').</div>' : '');
        return !!await UI.dlgForm({ judul: 'Setujui PO ' + id, intro: ring, fields: f, label: 'Setujui & terbitkan', kelasTombol: 'ok', simpan: function (v) { return Api.tulis('po.setujui', Object.assign({ id: id }, v)); } });
      }
      if (jenis === 'PR') { if (!await UI.konfirmasi('Setujui ' + id + '?', 'PR akan diteruskan ke SCM untuk RFQ.')) return false; await Api.tulis('pr.setujui', { id: id }); return true; }
      if (jenis === 'WO') { if (!await UI.konfirmasi('Setujui ' + id + '?', 'Production Order per tahap dan Subkontrak Order akan dibuat otomatis.')) return false; await Api.tulis('wo.setujui', { id: id }); return true; }
      if (jenis === 'ADJ') { if (!await UI.konfirmasi('Setujui adjustment ' + id + '?', 'Saldo stok akan disesuaikan dan tercatat sebagai mutasi.')) return false; await Api.tulis('adj.setujui', { ID_Adj: id }); return true; }
    } catch (e) { UI.galat(e); return false; }
  },
  async tolak(jenis, id) {
    var aksi = { PO: ['po.tolak', { id: id }], PR: ['pr.tolak', { id: id }], WO: ['wo.batal', { id: id }], ADJ: ['adj.tolak', { ID_Adj: id }] }[jenis];
    return !!await UI.dlgForm({ judul: (jenis === 'WO' ? 'Batalkan ' : 'Tolak ') + id, fields: [{ k: 'alasan', l: 'Alasan', t: 'textarea', wajib: true, penuh: true }], label: jenis === 'WO' ? 'Batalkan WO' : 'Tolak', kelasTombol: 'bahaya', simpan: function (v) { return Api.tulis(aksi[0], Object.assign({}, aksi[1], v)); } });
  }
};

(function () {
  var TAB_TOP = [['kritis', 'Stok Kritis'], ['terlambat', 'WO Terlambat'], ['vendor', 'Barang di Vendor']];
  var state = { tab: 'kritis', hari: 28 };
  function kartuKpi(k) { return '<div class="card ' + k.warna + '"><div class="atas"><div class="ik">' + Ik(k.ikon) + '</div><span class="badge hitam">' + UI.esc(k.badge) + '</span></div><div class="lbl">' + UI.esc(k.label) + '</div><div class="nilai' + (String(k.nilai).length > 7 ? ' pj' : '') + '">' + UI.esc(k.nilai) + '</div><div class="sub">' + UI.esc(k.sub) + '</div></div>'; }
  function daftarTeratas(d) {
    var t = d.teratas, h = '<div class="tabs">' + TAB_TOP.map(function (x) { return '<button class="tab" role="tab" aria-selected="' + (state.tab === x[0]) + '" data-aksi="dsh-tab" data-id="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>', rows = t[state.tab] || [];
    if (!rows.length) return h + '<div class="kosong">' + Ik('check') + '<p>Tidak ada item.</p></div>';
    return h + rows.map(function (r, i) {
      if (state.tab === 'kritis') return '<div class="item"><b style="font-family:var(--f-head);font-size:22px">' + (i + 1) + '</b><div class="tumbuh"><b>' + UI.esc(r.nama) + '</b> <span class="muted kecil">(' + UI.esc(r.id) + ')</span><br><span class="muted kecil">Sisa: ' + UI.num(r.sisa) + ' ' + UI.esc(r.satuan) + ' • Min: ' + UI.num(r.min) + '</span></div>' + UI.st(r.status) + '</div>';
      if (state.tab === 'terlambat') return '<a class="item" href="#/perencanaan?tab=wo&id=' + UI.esc(r.id) + '" style="text-decoration:none"><b style="font-family:var(--f-head);font-size:22px">' + (i + 1) + '</b><div class="tumbuh"><b>' + UI.esc(r.id) + '</b><br><span class="muted kecil">' + UI.esc(r.nama) + '</span></div>' + UI.badge(r.hari + ' hari telat', 'merah') + '</a>';
      return '<a class="item" href="#/subkontrak" style="text-decoration:none"><b style="font-family:var(--f-head);font-size:22px">' + (i + 1) + '</b><div class="tumbuh"><b>' + UI.esc(r.nama) + '</b><br><span class="muted kecil">' + UI.esc(r.id) + ' · ' + UI.num(r.qty) + ' unit</span></div>' + (r.hari > 0 ? UI.badge(r.hari + ' hari telat', 'merah') : UI.badge('Sesuai jadwal', 'hijau')) + '</a>';
    }).join('');
  }
  function aktivitas(d) {
    if (!d.persetujuan.length) return '<div class="kosong">' + Ik('check') + '<p>Tidak ada persetujuan tertunda.</p></div>';
    return d.persetujuan.map(function (p) { return '<div class="item" style="flex-direction:column;align-items:stretch"><div class="baris rata"><b>' + UI.esc(p.judul) + '</b>' + UI.badge(p.jenis, p.peringatan ? 'merah' : 'abu') + '</div><span class="muted kecil">' + UI.esc(p.ket) + '</span><div class="baris"><button class="btn kecil ok" data-aksi="dsh-ok" data-j="' + p.jenis + '" data-id="' + UI.esc(p.id) + '">Setujui</button><button class="btn kecil" data-aksi="dsh-no" data-j="' + p.jenis + '" data-id="' + UI.esc(p.id) + '">Tolak</button></div></div>'; }).join('');
  }
  var host, ctx, d;
  function gambar() {
    var perans = d.perannya.length > 1 ? '<select id="dsh-peran" aria-label="Tampilan peran" style="width:auto;min-height:36px">' + d.perannya.map(function (r) { return '<option value="' + r + '"' + (r === d.peran ? ' selected' : '') + '>Tampilan: ' + r + '</option>'; }).join('') + '</select>' : '';
    var woh = d.wo ? '<div class="card"><h2>WO Terbaru</h2><div class="item" style="flex-direction:column;align-items:stretch"><div class="baris rata"><b>' + UI.esc(d.wo.ID_WO) + '</b>' + UI.st(d.wo.Status) + '</div><b>' + UI.esc(d.wo.Produk) + '</b><span class="muted kecil">Target: ' + UI.num(d.wo.Qty) + ' unit • Tenggat ' + UI.tgl(d.wo.Target) + '</span><div class="baris rata kecil"><span>Tahap: ' + UI.esc(d.wo.tahapAktif || '—') + '</span><b>' + d.wo.progres + '%</b></div><div class="bar"><i style="width:' + d.wo.progres + '%"></i></div></div><div class="list-tipis"><a href="#/perencanaan?tab=wo&id=' + UI.esc(d.wo.ID_WO) + '">Detail ' + Ik('chev') + '</a><a href="#/produksi">Tindakan ' + Ik('chev') + '</a></div></div>' : '';
    var alat = d.alat.length ? '<div class="card kuning alat"><h2>Alat Cepat</h2>' + d.alat.slice(0, 6).map(function (a) { return '<a class="btn" href="' + a.rute + '">' + Ik(a.ikon) + UI.esc(a.judul) + '</a>'; }).join('') + '</div>' : '';
    var p = d.panel, panel = '<div class="card biru"><div style="margin-bottom:6px">' + Ik('bolt', '') + '</div><h2 style="font-size:24px">' + UI.esc(p.judul) + '</h2><p style="opacity:.9;margin-bottom:12px">' + UI.esc(p.teks) + '</p><a class="btn hitam blok" href="' + p.rute + '">' + UI.esc(p.aksi) + ' ' + Ik('arrow') + '</a></div>';
    var komp = d.komposisi.length ? d.komposisi.filter(function (k) { return k.pct > 0 || ['Bahan Baku', 'WIP', 'Barang Jadi'].indexOf(k.kategori) >= 0; }).map(function (k) { return { l: k.kategori, v: k.pct, w: { 'Bahan Baku': 'merah', 'WIP': '', 'WIP di Vendor': 'kuning', 'Barang Jadi': 'hijau', 'Konsinyasi': '', 'Karantina': 'kuning' }[k.kategori] }; }) : [];
    var scan = App.izin('Putaway/Picking/Packing', 'C') ? '<div class="card merah"><div class="baris rata"><div class="baris"><span class="ikon-btn" style="background:#111;color:var(--kuning)">' + Ik('star') + '</span><div><h2 style="margin:0;font-size:34px">PINDAI</h2><span>Pindai barcode atau QR batch untuk penerimaan &amp; stok opname instan.</span></div></div><a class="btn" href="#/pindai">' + Ik('camera') + ' Pindai Barcode</a></div></div>' : '';
    var sapa = d.peran === 'DRV' ? 'Tugas Pengiriman' : 'Dasbor SCM &amp; Gudang';
    host.innerHTML = '<div class="dash"><div class="kol-utama"><div class="card hitam hero"><div style="flex:1;min-width:240px"><h1>' + sapa + '</h1><p>Pantau stok real-time, kelola Work Order produksi, dan percepat pengiriman logistik dalam satu kendali.</p>' + (perans ? '<div style="margin-top:10px">' + perans + '</div>' : '') + '</div>' + (d.alat[0] ? '<a class="cta-kuning" href="' + d.alat[0].rute + '" style="text-decoration:none">' + UI.esc(d.alat[0].judul).replace(' ', '<br>') + ' ' + Ik('arrow') + '</a>' : '') + '</div>' +
      '<div class="kpi">' + d.kpi.map(kartuKpi).join('') + '</div>' +
      (d.tren.length ? '<div class="card"><div class="baris rata"><h2 style="margin:0">Tren Stok</h2><select id="dsh-hari" style="width:auto;min-height:36px;border-radius:8px"><option value="7"' + (d.hari == 7 ? ' selected' : '') + '>7 hari</option><option value="28"' + (d.hari == 28 ? ' selected' : '') + '>28 hari terakhir</option><option value="90"' + (d.hari == 90 ? ' selected' : '') + '>90 hari</option></select></div><div class="dua" style="margin-top:12px;grid-template-columns:minmax(0,1.6fr) minmax(220px,1fr)"><div class="grafik">' + Grafik.garis(d.tren, { fmt: UI.rpS, alt: 'Tren nilai persediaan' }) + '</div><div><h3>Komposisi Stok</h3>' + Grafik.batang(komp, { fmt: function (v) { return UI.num(v, 1) + '%'; }, maks: 100 }) + '</div></div></div>' : '') +
      '<div class="dua"><div class="card"><div class="baris rata"><h2 style="margin:0">Daftar Teratas</h2><a href="#/laporan" class="tebal">Lihat semua ' + Ik('arrow') + '</a></div><div id="dsh-top" style="margin-top:10px">' + daftarTeratas(d) + '</div></div><div class="card"><div class="baris rata"><h2 style="margin:0">Aktivitas &amp; Persetujuan</h2>' + (App.izin('RFQ & PO Supplier', 'A') || App.izin('Stock Adjustment', 'A') ? '<a href="#/master?tab=persetujuan" class="tebal">Semua ' + Ik('arrow') + '</a>' : '') + '</div><div id="dsh-akt" style="margin-top:10px">' + aktivitas(d) + '</div></div></div>' + scan + '</div>' +
      '<div class="kol-kanan">' + woh + alat + panel + '</div></div>';
  }
  async function muat(fresh) { d = await Api.baca('dash.data', { hari: state.hari, peran: state.peran || undefined }, { fresh: !!fresh }); if (!ctx.tok()) return; gambar(); }
  UI.A['dsh-tab'] = function (el) { state.tab = el.getAttribute('data-id'); var t = host.querySelector('#dsh-top'); if (t) t.innerHTML = daftarTeratas(d); };
  UI.A['dsh-ok'] = async function (el) { if (await Aksi.setujui(el.dataset.j, el.dataset.id)) { UI.toast('Disetujui.', 'ok'); muat(true); } };
  UI.A['dsh-no'] = async function (el) { if (await Aksi.tolak(el.dataset.j, el.dataset.id)) { UI.toast('Ditolak.', 'ok'); muat(true); } };
  document.addEventListener('change', function (e) { if (e.target.id === 'dsh-hari') { state.hari = Number(e.target.value); muat(); } if (e.target.id === 'dsh-peran') { state.peran = e.target.value; muat(); } });
  App.daftarHal('dashboard', { judul: 'Beranda', render: async function (h, q, c) { host = h; ctx = c; state.peran = state.peran && App.me().roles.indexOf(state.peran) >= 0 ? state.peran : ''; var cached = null; await muat(false); } });
})();
