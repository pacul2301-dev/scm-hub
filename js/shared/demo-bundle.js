/* ===== Config.gs ===== */
/* ============================================================================
 * Config.gs — SCM HUB
 * Skema 50+ tabel (PRD §4.2), peran, matriks hak akses (PRD §3.2), menu,
 * registry notifikasi, pengaturan bawaan. Murni data: tidak ada akses Google.
 * File ini juga dimuat di peramban (mode demo) — jangan pakai API Google di sini.
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
var APP_NAME = 'SCM Hub';
var APP_VERSION = '1.0.0';

/* ---------- Skema tabel: nama → { pk, kolom[] } ----------
 * Kolom standar (Dibuat_Oleh, Dibuat_Pada, Diubah_Oleh, Diubah_Pada, Status) ditambahkan
 * otomatis ke tabel transaksi/master, kecuali bila 'polos' (tabel append-only / sistem). */
var SKEMA = {};
function T_(nama, pk, kolom, polos) {
  var k = kolom.split(',');
  if (!polos) { ['Dibuat_Oleh', 'Dibuat_Pada', 'Diubah_Oleh', 'Diubah_Pada'].forEach(function (c) { if (k.indexOf(c) < 0) k.push(c); }); if (k.indexOf('Status') < 0 && k.indexOf('Status_Aktif') < 0) k.push('Status'); }
  SKEMA[nama] = { pk: pk, kolom: [pk].concat(k.filter(function (c) { return c !== pk; })), polos: !!polos };
}
/* A. Master */
T_('M_Pengguna', 'Email', 'Nama,Peran,Departemen,No_WA,Status_Aktif');
T_('M_Barang', 'ID_Barang', 'Nama,Jenis,Satuan,Kontrol_Batch,Kontrol_Kedaluwarsa,Stok_Minimum,Stok_Maksimum,Harga_Standar');
T_('M_BOM', 'ID_BOM', 'ID_Produk,ID_Barang_Komponen,Qty_Per_Unit,Toleransi_Susut_Persen,Catatan');
T_('M_Tahap', 'ID_Tahap', 'Nama_Tahap,Jenis,Butuh_QC,Satuan_Hasil');
T_('M_Proses', 'ID_Proses', 'ID_Produk,Urutan,ID_Tahap,Lead_Time_Hari');
T_('M_Supplier', 'ID_Supplier', 'Nama,Kontak,Email,No_WA,Alamat,Termin_Bayar,Skor_Evaluasi');
T_('M_Vendor_Proses', 'ID_Vendor', 'Nama,Kontak,Email,No_WA,Alamat,ID_Tahap,Harga_Satuan,Lead_Time_Hari');
T_('M_Pelanggan', 'ID_Pelanggan', 'Nama,Alamat_Kirim,Kontak,Email,No_WA,Termin_Bayar');
T_('M_Lokasi_Rak', 'ID_Lokasi', 'Zona,Rak,Level,Posisi,Kapasitas,Jenis_Lokasi');
T_('M_Armada', 'ID_Armada', 'Plat_Nomor,Jenis,Kapasitas,Tanggal_Servis_Berikut');
T_('M_Pengaturan', 'Kunci', 'Nilai,Keterangan', true);
/* B. Hulu */
T_('PO_Pelanggan', 'ID_PO_Pelanggan', 'No_PO_Customer,ID_Pelanggan,ID_Produk,Qty,Tanggal,Tanggal_Kirim_Diminta,Lampiran_URL');
T_('Work_Order', 'ID_WO', 'ID_Produk,Qty,Tanggal_Mulai,Tanggal_Target,Anggaran_Material,Anggaran_Terpakai,Catatan,Alasan_Batal');
T_('WO_PO_Link', 'ID_Link', 'ID_WO,ID_PO_Pelanggan', true);
T_('Kebutuhan_Material', 'ID_KM', 'ID_WO,ID_Barang,Qty_Butuh,Qty_Stok_Tersedia,Qty_Sudah_PO,Qty_Kurang,Status', true);
T_('Purchase_Request', 'ID_PR', 'ID_WO,Pemohon,Departemen,Tanggal,Catatan,Alasan_Tolak');
T_('PR_Detail', 'ID_PRD', 'ID_PR,ID_Barang,Qty,Alasan', true);
T_('RFQ', 'ID_RFQ', 'ID_PR,ID_Supplier,Harga_Item,Harga_Penawaran,Lead_Time,Termin,Terpilih');
T_('Purchase_Order', 'ID_PO', 'ID_Supplier,ID_WO,ID_PR,ID_RFQ,Tanggal,Tanggal_Dibutuhkan,Total,Melebihi_Anggaran,Revisi,Disetujui_Oleh,Disetujui_Pada,PDF_URL,Kode_Verifikasi,Alasan_Batal,Catatan');
T_('PO_Detail', 'ID_POD', 'ID_PO,ID_Barang,Qty,Harga,Qty_Diterima', true);
/* C. Produksi */
T_('Production_Order', 'ID_PRO', 'ID_WO,ID_Tahap,Urutan,Qty_Rencana,Qty_Jadi,Qty_Reject,Tanggal_Mulai,Tanggal_Selesai,Pengecualian');
T_('Laporan_Produksi', 'ID_Laporan', 'ID_PRO,Tanggal,Shift,Operator,Mesin,Qty_Jadi,Qty_Reject,Alasan_Reject,Catatan');
/* D. Subkontrak */
T_('Subkontrak_Order', 'ID_SKO', 'ID_WO,ID_Tahap,ID_Vendor,Qty_Kirim,Qty_Kembali,Harga_Satuan,Tanggal_Kirim,Tenggat_Kembali,Alasan_Tutup');
T_('Surat_Jalan_Subkontrak', 'ID_SJS', 'ID_SKO,Tanggal,Pengirim,Kendaraan,PDF_URL');
T_('Penerimaan_Subkontrak', 'ID_TSK', 'ID_SKO,Tanggal_Terima,Qty_Terima_Baik,Qty_Reject,Qty_Susut,Status_QC,Catatan');
T_('Biaya_Subkontrak', 'ID_SKO', 'ID_Vendor,Qty_Ditagih,Harga_Satuan,Total,Status_Tagihan', true);
/* E. Gudang */
T_('GRN', 'ID_GRN', 'ID_PO,ID_Supplier,Tanggal,No_Surat_Jalan_Supplier,Penerima,Konsinyasi');
T_('GRN_Detail', 'ID_GRND', 'ID_GRN,ID_Barang,Qty_Terima,No_Batch,Tanggal_Produksi,Tanggal_Kedaluwarsa,Status_QC_Awal,ID_Batch', true);
T_('Batch_Lot', 'ID_Batch', 'ID_Barang,No_Batch,Tanggal_Masuk,Tanggal_Kedaluwarsa,Status_QC,Kepemilikan,ID_Supplier,Ref', true);
T_('Mutasi_Stok', 'ID_Mutasi', 'Waktu,Jenis_Mutasi,ID_Barang,ID_Batch,Lokasi_Asal,Lokasi_Tujuan,Kategori_Asal,Kategori_Tujuan,Qty,Ref_Dokumen,Pelaku', true);
T_('Saldo_Stok', 'ID_Saldo', 'ID_Barang,ID_Batch,ID_Lokasi,Kategori_Stok,Qty,Nilai', true);
T_('Stock_Opname', 'ID_Opname', 'Sesi,Tanggal,ID_Lokasi,ID_Barang,ID_Batch,Kategori_Stok,Qty_Sistem,Qty_Fisik,Selisih');
T_('Stock_Adjustment', 'ID_Adj', 'ID_Opname,ID_Barang,ID_Batch,ID_Lokasi,Kategori_Stok,Qty,Alasan,Diajukan_Oleh,Disetujui_Oleh');
T_('QC_Antrean', 'ID_QC', 'Jenis,Ref,ID_Barang,ID_Batch,Qty,Keputusan,Qty_Lolos,Catatan,Konteks,Diputuskan_Oleh,Diputuskan_Pada');
/* F. Logistik */
T_('Delivery_Order', 'ID_DO', 'ID_WO,ID_Pelanggan,Tanggal,Alamat_Kirim,Kemasan,PDF_URL,Revisi,ID_Jadwal,Alasan_Gagal,Alasan_Batal,Tgl_Terkirim');
T_('DO_Detail', 'ID_DOD', 'ID_DO,ID_Barang,ID_Batch,Qty', true);
T_('Jadwal_Pengiriman', 'ID_Jadwal', 'Tanggal,ID_Armada,ID_Driver,Daftar_DO,Estimasi_Berangkat');
T_('Rute', 'ID_Rute', 'ID_Jadwal,Urutan_Stop,ID_DO,Estimasi_Tiba', true);
T_('Tracking_Status', 'ID_Track', 'ID_DO,Waktu,Status,Pelaku,Catatan', true);
T_('e_POD', 'ID_POD', 'ID_DO,Waktu,Nama_Penerima,Foto_URL,Tanda_Tangan_URL,Catatan', true);
T_('Biaya_Armada', 'ID_BA', 'ID_Armada,Tanggal,Jenis_Biaya,Jumlah,Ref', true);
/* G. Konsinyasi */
T_('Konsinyasi_Stok', 'ID_Konsinyasi', 'ID_Supplier,ID_Barang,ID_Batch,Qty_Titip,Qty_Terpakai,Qty_Retur,Harga_Per_Unit,Tanggal_Titip', true);
T_('Konsinyasi_Pemakaian', 'ID_Pakai', 'ID_Konsinyasi,ID_WO,Qty,Tanggal,Status_Tagihan', true);
/* H. Sistem & Doc Engine */
T_('Log_Aktivitas', 'ID_Log', 'Waktu,Email,Peran,Aksi,Modul,ID_Rekaman,Nilai_Lama,Nilai_Baru', true);
T_('Antrean_Tugas', 'ID_Tugas', 'Jenis,Event,Tujuan,Subjek,Payload,Status,Percobaan,Waktu,Respon,Ref', true);
T_('DE_Template', 'id', 'kode,nama,modul,engine,fileId,bidang,slotTtd,versi,aktif,diperbarui', true);
T_('DE_Dokumen', 'id', 'templateId,versi,nomor,status,dataIsian,penandatangan,kodeVerifikasi,hashPdf,berkas,dibuat,terbit,oleh', true);
T_('DE_Persetujuan', 'id', 'dokumenId,slot,pejabat,status,catatan,metode,waktu', true);

/* Tabel append-only: ditulis tanpa memuat isi lama (kecepatan, PRD §6) */
var TABEL_APPEND = { Mutasi_Stok: 1, Log_Aktivitas: 1, Tracking_Status: 1 };

/* ---------- Peran ---------- */
var PERAN = {
  SCM: 'Supply Chain & Procurement', PROD: 'Admin Produksi', WH_ADM: 'Admin Gudang', WH_OPR: 'Operator Gudang & Produksi',
  LOG: 'Koordinator Logistik & Subkontrak', DRV: 'Pengemudi / Kurir', MGR: 'Manajer SCM, Warehouse & Logistic',
  REQ: 'Requester', QC: 'QA/QC', FIN: 'Finance'
};
var URUT_PERAN = ['SCM', 'PROD', 'WH_ADM', 'WH_OPR', 'LOG', 'DRV', 'MGR', 'REQ', 'QC', 'FIN'];

/* ---------- Matriks hak akses PRD §3.2 (urutan kolom = URUT_PERAN) ----------
 * C=buat U=ubah A=setujui R=lihat –=tanpa akses *=hanya data sendiri. C/U/A otomatis berarti boleh R. */
var MATRIKS = {};
(function () {
  var M = [
    ['Dashboard', 'R R R R R R* R R R R'],
    ['PO Pelanggan & WO', 'C/U R R - R - A - - R'],
    ['Kebutuhan Material', 'C/R R R - - - R - - -'],
    ['PR', 'C/R - - - - - A C/R* - R'],
    ['RFQ & PO Supplier', 'C/U - R - - - A - - R'],
    ['Evaluasi Supplier', 'C/U - - - - - R - R -'],
    ['Production Order & Hasil', 'R C/U R C* - - R - R -'],
    ['Subkontrak', 'R R R C* C/U - R - R R'],
    ['GRN & Label', 'R - C/U C* - - R - - -'],
    ['Putaway/Picking/Packing', '- - R C - - R - - -'],
    ['Master Lokasi Rak', '- - C/U R - - R - - -'],
    ['Stock Opname', 'R - R C - - A - - R'],
    ['Stock Adjustment', '- - C - - - A - - R'],
    ['Status QC', 'R R R R - - R - C/U -'],
    ['DO / Surat Jalan', 'R - C/U R C/U R* R - - R'],
    ['Jadwal & Rute', '- - R - C/U R* R - - -'],
    ['Status Pengiriman & e-POD', '- - R - R C/U* R - - R'],
    ['Armada & Biaya', '- - - - C/U - R - - R'],
    ['Konsinyasi', 'R - C/U C* - - R - - R'],
    ['Laporan & KPI', 'R R R - R - R - - R'],
    ['Master Barang/BOM/Supplier/Vendor', 'C/U R R - R - C/U/A - - R'],
    ['Master Tahap', 'R C/U - - - - C/U/A - - -'],
    ['Kelola Pengguna', '- - - - - - C/U - - -'],
    ['Log Aktivitas', '- - - - - - R - - R']
  ];
  M.forEach(function (b) { var c = b[1].split(' '), o = {}; URUT_PERAN.forEach(function (r, i) { if (c[i] !== '-') o[r] = c[i]; }); MATRIKS[b[0]] = o; });
})();

/* ---------- Menu sidebar (PRD §7.4) — tampil bila peran punya akses ke salah satu modul ---------- */
var MENU = [
  { id: 'dashboard', judul: 'Home', ikon: 'home', modul: ['Dashboard'] },
  { id: 'perencanaan', judul: 'Perencanaan', ikon: 'calendar', modul: ['PO Pelanggan & WO', 'Kebutuhan Material', 'PR', 'RFQ & PO Supplier'] },
  { id: 'produksi', judul: 'Produksi', ikon: 'factory', modul: ['Production Order & Hasil'] },
  { id: 'subkontrak', judul: 'Subkontrak', ikon: 'handshake', modul: ['Subkontrak'] },
  { id: 'gudang', judul: 'Gudang', ikon: 'warehouse', modul: ['GRN & Label', 'Putaway/Picking/Packing', 'Master Lokasi Rak', 'Stock Opname', 'Stock Adjustment'] },
  { id: 'logistik', judul: 'Logistik', ikon: 'truck', modul: ['DO / Surat Jalan', 'Jadwal & Rute', 'Status Pengiriman & e-POD', 'Armada & Biaya'] },
  { id: 'konsinyasi', judul: 'Konsinyasi', ikon: 'box', modul: ['Konsinyasi'] },
  { id: 'qc', judul: 'QA/QC', ikon: 'shield', modul: ['Status QC'] },
  { id: 'laporan', judul: 'Laporan', ikon: 'chart', modul: ['Laporan & KPI'] },
  { id: 'master', judul: 'Master', ikon: 'settings', modul: ['Master Barang/BOM/Supplier/Vendor', 'Master Tahap', 'Kelola Pengguna', 'Log Aktivitas'] }
];

/* ---------- Nomor dokumen ---------- */
var PREFIX = { WO: 'WO', PO: 'PO', GRN: 'GRN', PR: 'PR', RFQ: 'RFQ', POP: 'POC', PRO: 'PRO', SKO: 'SKO', SJS: 'SJS', DO: 'DO', ADJ: 'ADJ', OPN: 'OPN', QC: 'QC', JDW: 'JDW', BATCH: 'BATCH', KON: 'KON', TSK: 'TSK' };

/* ---------- Pengaturan bawaan (M_Pengaturan) ---------- */
var PENGATURAN_BAWAAN = [
  ['NAMA_PERUSAHAAN', 'PT Contoh Manufaktur', 'Nama pada dokumen PO & Surat Jalan'],
  ['ALAMAT_PERUSAHAAN', 'Jl. Industri No. 1, Kawasan Industri', 'Alamat pada dokumen'],
  ['BATAS_NILAI_PO', '10000000', 'PO dengan total ≥ nilai ini wajib disetujui Manajer (Rp)'],
  ['HARI_PERINGATAN_KEDALUWARSA', '30', 'Batch mendekati kedaluwarsa'],
  ['TOLERANSI_GRN_PERSEN', '5', 'Kelebihan penerimaan terhadap sisa PO yang masih diizinkan (%)'],
  ['TOLERANSI_HARGA_PERSEN', '0', 'Reserved'],
  ['HARI_STOK_MATI', '90', 'Tanpa pergerakan sekian hari = stok mati'],
  ['TARGET_OTD', '95', 'Target On-Time Delivery (%)'],
  ['NOTIF_WA_AKTIF', 'Tidak', 'Saklar utama WhatsApp (Fonnte)'],
  ['NOTIF_EMAIL_AKTIF', 'Ya', 'Saklar utama Email'],
  ['NOTIF_MATRIKS', '{}', 'JSON: kejadian → {wa,email}. Kosong = bawaan registry'],
  ['APP_URL', '', 'Alamat frontend (untuk tautan di notifikasi)'],
  ['LOGO_URL', '', 'Opsional']
];
/* Pengaturan yang boleh dikirim ke peramban (allowlist, R5) */
var SETTING_PUBLIK = ['NAMA_PERUSAHAAN', 'BATAS_NILAI_PO', 'HARI_PERINGATAN_KEDALUWARSA', 'TARGET_OTD', 'TOLERANSI_GRN_PERSEN', 'HARI_STOK_MATI'];

/* ---------- Registry kejadian notifikasi (PRD §5.10) ---------- */
var NOTIF_EVENTS = {
  PO_MENUNGGU: { label: 'PO menunggu persetujuan', penerima: 'MGR', wa: true, email: true, subjek: 'PO {id} menunggu persetujuan', pesan: 'PO *{id}* ke {supplier} senilai *{total}* untuk {wo} menunggu persetujuan Anda.{peringatan}\nBuka: {link}' },
  PO_DISETUJUI: { label: 'PO disetujui & dikirim ke supplier', penerima: 'SUPPLIER', wa: true, email: true, subjek: 'Purchase Order {id} — {perusahaan}', pesan: 'Yth. {nama},\nBerikut Purchase Order *{id}* dari {perusahaan} senilai {total}. Mohon konfirmasi ketersediaan dan jadwal kirim. Dokumen PO terlampir (PDF ber-QR).\nTerima kasih.' },
  PO_HASIL: { label: 'Keputusan PO untuk pembuat', penerima: 'PEMBUAT', wa: true, email: true, subjek: 'PO {id} {status}', pesan: 'PO *{id}* telah *{status}* oleh {oleh}.{catatan}' },
  ADJ_MENUNGGU: { label: 'Stock adjustment menunggu persetujuan', penerima: 'MGR', wa: false, email: true, subjek: 'Stock Adjustment {id} menunggu persetujuan', pesan: 'Adjustment *{id}* ({barang}, selisih {qty}) menunggu persetujuan Anda.\nBuka: {link}' },
  SUB_KIRIM: { label: 'Order subkontrak dikirim ke vendor', penerima: 'VENDOR', wa: true, email: true, subjek: 'Order Subkontrak {id}', pesan: 'Yth. {nama},\nOrder subkontrak *{id}* ({tahap}, {qty} unit) telah dikirim. Tenggat kembali: {tenggat}.' },
  SUB_TENGGAT: { label: 'Tenggat vendor H-2 / H-0 / terlambat', penerima: 'LOG+VENDOR', wa: true, email: true, subjek: 'Tenggat {id}: {keterangan}', pesan: 'Order subkontrak *{id}* ({vendor}) — {keterangan}. Tenggat: {tenggat}.' },
  KEDALUWARSA: { label: 'Batch mendekati kedaluwarsa', penerima: 'WH_ADM+SCM', wa: false, email: true, subjek: 'Batch mendekati kedaluwarsa', pesan: 'Batch berikut mendekati kedaluwarsa:\n{daftar}' },
  STOK_MINIMUM: { label: 'Stok di bawah minimum', penerima: 'SCM', wa: false, email: true, subjek: 'Stok di bawah minimum', pesan: 'Barang di bawah stok minimum:\n{daftar}' },
  DO_BERANGKAT: { label: 'Pengiriman berangkat (pelanggan)', penerima: 'PELANGGAN', wa: true, email: true, subjek: 'Pesanan {id} dalam perjalanan', pesan: 'Yth. {nama},\nPesanan Anda (Surat Jalan *{id}*) sedang dalam perjalanan.' },
  DO_TERKIRIM: { label: 'Pengiriman terkirim (pelanggan)', penerima: 'PELANGGAN', wa: true, email: true, subjek: 'Pesanan {id} telah diterima', pesan: 'Yth. {nama},\nPesanan Anda (Surat Jalan *{id}*) telah diterima oleh {penerima}. Terima kasih.' },
  SERVIS_ARMADA: { label: 'Servis armada mendekati jadwal', penerima: 'LOG', wa: false, email: true, subjek: 'Servis armada {plat}', pesan: 'Armada {plat} dijadwalkan servis pada {tanggal}.' }
};

/* Kategori stok */
var KAT = { BB: 'BAHAN_BAKU', FG: 'BARANG_JADI', KON: 'KONSINYASI', KAR: 'KARANTINA' };
function katWip_(nama) { return 'WIP-' + nama; }
function katVendor_(nama) { return 'WIP-VENDOR-' + nama; }
/* Lokasi sistem yang dibuat saat setup */
var LOK = { KAR: 'LOC-KARANTINA', PROD: 'LOC-PRODUKSI', VENDOR: 'LOC-VENDOR', FG: 'LOC-FG', STG: 'LOC-STAGING' };

/* ===== QrLib.gs ===== */
/* ============================================================================
 * QrLib.gs — Pembuat QR Code mandiri (mode byte, ECC L/M, versi 1–10, UTF-8)
 * Tanpa pustaka luar, tanpa jaringan. Dipakai server (PNG untuk PDF) dan
 * peramban (SVG untuk label). Kapasitas ECC M v10 = 213 byte.
 * ========================================================================== */
var QrLib = (function () {
  var ECC_PER_BLOCK = { L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18], M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26] };
  var N_BLOCKS = { L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4], M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5] };
  var FMT_BITS = { L: 1, M: 0 };

  function rawModules(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var na = Math.floor(v / 7) + 2; r -= (25 * na - 10) * na - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function dataCodewords(v, ecc) { return Math.floor(rawModules(v) / 8) - ECC_PER_BLOCK[ecc][v - 1] * N_BLOCKS[ecc][v - 1]; }
  function utf8(s) {
    var o = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c < 0xDC00 && i + 1 < s.length) { c = 0x10000 + ((c - 0xD800) << 10) + (s.charCodeAt(++i) - 0xDC00); }
      if (c < 0x80) o.push(c);
      else if (c < 0x800) o.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) o.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else o.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return o;
  }
  /* GF(256) */
  function gfMul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; }
  function rsDivisor(deg) {
    var r = []; for (var i = 0; i < deg; i++) r.push(0); r[deg - 1] = 1; var root = 1;
    for (i = 0; i < deg; i++) { for (var j = 0; j < deg; j++) { r[j] = gfMul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; } root = gfMul(root, 2); }
    return r;
  }
  function rsRemainder(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= gfMul(c, f); }); });
    return r;
  }
  function pilihVersi(len, ecc) {
    for (var v = 1; v <= 10; v++) { var bits = 4 + (v < 10 ? 8 : 16) + len * 8; if (bits <= dataCodewords(v, ecc) * 8) return v; }
    return 0;
  }
  function buatData(bytes, v, ecc) {
    var bits = []; function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
    var cap = dataCodewords(v, ecc) * 8; put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
    var cw = []; for (var i = 0; i < bits.length; i += 8) { var x = 0; for (var j = 0; j < 8; j++) x = (x << 1) | bits[i + j]; cw.push(x); }
    for (var pad = 0xEC; cw.length < cap / 8; pad ^= 0xEC ^ 0x11) cw.push(pad);
    return cw;
  }
  function interleave(data, v, ecc) {
    var nb = N_BLOCKS[ecc][v - 1], eb = ECC_PER_BLOCK[ecc][v - 1], raw = Math.floor(rawModules(v) / 8);
    var nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), blocks = [], div = rsDivisor(eb), k = 0;
    for (var i = 0; i < nb; i++) {
      var dat = data.slice(k, k + shortLen - eb + (i < nShort ? 0 : 1)); k += dat.length;
      var e = rsRemainder(dat, div); if (i < nShort) dat.push(0); blocks.push(dat.concat(e));
    }
    var out = [];
    for (i = 0; i < blocks[0].length; i++) blocks.forEach(function (b, j) { if (i !== shortLen - eb || j >= nShort) out.push(b[i]); });
    return out;
  }
  function alignPos(v) {
    if (v === 1) return [];
    var na = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, r = [6];
    for (var p = v * 4 + 17 - 7; r.length < na; p -= step) r.splice(1, 0, p);
    return r;
  }
  function Matriks(v, ecc) {
    var n = v * 4 + 17; this.n = n; this.m = []; this.f = [];
    for (var i = 0; i < n; i++) { this.m.push(new Array(n).fill(false)); this.f.push(new Array(n).fill(false)); }
    this.fungsi(v, ecc);
  }
  Matriks.prototype.set = function (x, y, d) { this.m[y][x] = d; this.f[y][x] = true; };
  Matriks.prototype.fungsi = function (v, ecc) {
    var n = this.n, i, j;
    for (i = 0; i < n; i++) { this.set(6, i, i % 2 === 0); this.set(i, 6, i % 2 === 0); }
    var self = this;
    function finder(cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) self.set(x, y, d !== 2 && d !== 4); } }
    finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
    var ap = alignPos(v);
    ap.forEach(function (a, ia) { ap.forEach(function (b, ib) {
      if ((ia === 0 && ib === 0) || (ia === 0 && ib === ap.length - 1) || (ia === ap.length - 1 && ib === 0)) return;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) self.set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }); });
    this.format(ecc, 0);
    if (v >= 7) {
      var rem = v; for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      var bits = (v << 12) | rem;
      for (i = 0; i < 18; i++) { var bit = ((bits >>> i) & 1) === 1, a = n - 11 + i % 3, b = Math.floor(i / 3); this.set(a, b, bit); this.set(b, a, bit); }
    }
  };
  Matriks.prototype.format = function (ecc, mask) {
    var n = this.n, data = (FMT_BITS[ecc] << 3) | mask, rem = data, i;
    for (i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    var bits = ((data << 10) | rem) ^ 0x5412;
    function bt(k) { return ((bits >>> k) & 1) === 1; }
    for (i = 0; i <= 5; i++) this.set(8, i, bt(i));
    this.set(8, 7, bt(6)); this.set(8, 8, bt(7)); this.set(7, 8, bt(8));
    for (i = 9; i < 15; i++) this.set(14 - i, 8, bt(i));
    for (i = 0; i < 8; i++) this.set(n - 1 - i, 8, bt(i));
    for (i = 8; i < 15; i++) this.set(8, n - 15 + i, bt(i));
    this.set(8, n - 8, true);
  };
  Matriks.prototype.isi = function (cw) {
    var n = this.n, i = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < n; vert++) for (var j = 0; j < 2; j++) {
        var x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - vert : vert;
        if (!this.f[y][x] && i < cw.length * 8) { this.m[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
      }
    }
  };
  Matriks.prototype.mask = function (k) {
    for (var y = 0; y < this.n; y++) for (var x = 0; x < this.n; x++) {
      var inv;
      switch (k) {
        case 0: inv = (x + y) % 2 === 0; break; case 1: inv = y % 2 === 0; break; case 2: inv = x % 3 === 0; break; case 3: inv = (x + y) % 3 === 0; break;
        case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break; case 5: inv = x * y % 2 + x * y % 3 === 0; break;
        case 6: inv = (x * y % 2 + x * y % 3) % 2 === 0; break; default: inv = ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
      if (!this.f[y][x] && inv) this.m[y][x] = !this.m[y][x];
    }
  };
  Matriks.prototype.penalti = function () {
    var n = this.n, m = this.m, r = 0, x, y, k;
    function garis(arr) {
      var s = 0, run = 1;
      for (var i = 1; i < arr.length; i++) { if (arr[i] === arr[i - 1]) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1; }
      var str = arr.map(function (b) { return b ? '1' : '0'; }).join(''), pat = /(?=(1011101(0000|$)|(^|0000)1011101))/g, mt;
      while ((mt = pat.exec(str))) { s += 40; pat.lastIndex = mt.index + 1; }
      return s;
    }
    for (y = 0; y < n; y++) r += garis(m[y]);
    for (x = 0; x < n; x++) { var col = []; for (y = 0; y < n; y++) col.push(m[y][x]); r += garis(col); }
    for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) r += 3;
    var dark = 0; m.forEach(function (row) { row.forEach(function (b) { if (b) dark++; }); });
    k = Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1; r += Math.max(0, k) * 10;
    return r;
  };

  /* API: buat(teks, {ecc:'M'|'L'}) → { n, m[y][x] } */
  function buat(teks, opsi) {
    var ecc = (opsi && opsi.ecc) || 'M', bytes = utf8(String(teks)), v = pilihVersi(bytes.length, ecc);
    if (!v && ecc === 'M') { ecc = 'L'; v = pilihVersi(bytes.length, ecc); }
    if (!v) throw new Error('Teks terlalu panjang untuk QR (maks. ±213 byte).');
    var cw = interleave(buatData(bytes, v, ecc), v, ecc), best = null, bestP = 1e9, base = new Matriks(v, ecc);
    base.isi(cw);
    for (var mk = 0; mk < 8; mk++) {
      var t = new Matriks(v, ecc); t.m = base.m.map(function (r) { return r.slice(); }); t.mask(mk); t.format(ecc, mk);
      var p = t.penalti(); if (p < bestP) { bestP = p; best = t; }
    }
    return { n: best.n, m: best.m, versi: v, ecc: ecc };
  }
  /* SVG satu path (mudah dicetak). tepi = quiet zone (modul). */
  function svg(teks, px, tepi) {
    var q = buat(teks), t = tepi == null ? 2 : tepi, d = '', y, x, n = q.n;
    for (y = 0; y < n; y++) { x = 0; while (x < n) { if (q.m[y][x]) { var s = x; while (x < n && q.m[y][x]) x++; d += 'M' + (s + t) + ' ' + (y + t) + 'h' + (x - s) + 'v1h-' + (x - s) + 'z'; } else x++; } }
    var w = n + t * 2;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + w + '" width="' + (px || w * 4) + '" height="' + (px || w * 4) + '" shape-rendering="crispEdges"><rect width="' + w + '" height="' + w + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }
  /* PNG skala keabuan, deflate "stored" (tanpa kompresi) — cukup untuk QR kecil. Mengembalikan array byte 0..255 */
  var _crcT = null;
  function crc32(b) {
    if (!_crcT) { _crcT = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; _crcT[n] = c >>> 0; } }
    var c2 = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c2 = _crcT[(c2 ^ b[i]) & 255] ^ (c2 >>> 8); return (c2 ^ 0xFFFFFFFF) >>> 0;
  }
  function u32(v) { return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]; }
  function chunk(tipe, data) { var t = [tipe.charCodeAt(0), tipe.charCodeAt(1), tipe.charCodeAt(2), tipe.charCodeAt(3)], body = t.concat(data); return u32(data.length).concat(body, u32(crc32(body))); }
  function png(teks, skala, tepi) {
    var q = buat(teks), s = skala || 6, t = tepi == null ? 3 : tepi, w = (q.n + t * 2) * s, raw = [], y, x, k;
    for (y = 0; y < w; y++) { raw.push(0); var my = Math.floor(y / s) - t; for (x = 0; x < w; x++) { var mx = Math.floor(x / s) - t; raw.push(my >= 0 && mx >= 0 && my < q.n && mx < q.n && q.m[my][mx] ? 0 : 255); } }
    var z = [0x78, 0x01], pos = 0;
    while (pos < raw.length) { var len = Math.min(65535, raw.length - pos), fin = pos + len >= raw.length ? 1 : 0; z.push(fin, len & 255, len >> 8, (~len) & 255, ((~len) >> 8) & 255); for (k = 0; k < len; k++) z.push(raw[pos + k]); pos += len; }
    var a = 1, b = 0; raw.forEach(function (v) { a = (a + v) % 65521; b = (b + a) % 65521; }); z = z.concat(u32(((b << 16) | a) >>> 0));
    var ihdr = u32(w).concat(u32(w), [8, 0, 0, 0, 0]);
    return [137, 80, 78, 71, 13, 10, 26, 10].concat(chunk('IHDR', ihdr), chunk('IDAT', z), chunk('IEND', []));
  }
  return { buat: buat, svg: svg, png: png, crc32: crc32 };
})();

/* ===== Logika.gs ===== */
/* ============================================================================
 * Logika.gs — Kerangka logika MURNI (jalan di server GAS, peramban demo, dan uji Node)
 * Hanya memakai CC.env (db, now, uuid, nomor, kunci, …). Tidak memanggil API Google.
 *  • CC.L  : helper umum, stok (mutasi append-only, saldo tak boleh negatif), audit
 *  • CC.handle : RBAC dari matriks PRD §3.2 + idempotensi _kid + audit otomatis
 *  • master.* generik, pengaturan, pencarian global, auth.boot
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
CC.L = CC.L || {};
(function () {
  var L = CC.L;
  function E() { return CC.env; }
  L.db = function () { return CC.env.db; };
  L.num = function (v) { var n = Number(v); return isNaN(n) ? 0 : n; };
  L.r3 = function (n) { return Math.round(n * 1000) / 1000; };
  L.uang = function (n) { return 'Rp' + Math.round(L.num(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  L.uangS = function (n) { n = L.num(n); var a = Math.abs(n), s = a >= 1e9 ? (Math.round(a / 1e8) / 10).toString().replace('.', ',') + ' M' : a >= 1e6 ? (Math.round(a / 1e5) / 10).toString().replace('.', ',') + ' jt' : Math.round(a).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-' : '') + 'Rp' + s; };
  L.s = function (v) { return v === undefined || v === null ? '' : String(v); };
  L.hariIni = function () { return CC.env.tgl(CC.env.now()); };
  L.waktu = function () { return CC.env.waktu(CC.env.now()); };
  L.tglMs = function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
  L.tambahHari = function (s, n) { var d = new Date(L.tglMs(s) + n * 864e5); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); };
  L.selisihHari = function (a, b) { return Math.round((L.tglMs(a) - L.tglMs(b)) / 864e5); };
  L.cek = function (kond, kode, pesan, fields) { if (!kond) throw CC.env.galat(kode || 'VALIDATION', pesan, fields); };
  L.jsonOr = function (s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };
  L.norm = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
  L.uuid8 = function () { return CC.env.uuid().replace(/-/g, '').slice(0, 8).toUpperCase(); };
  L.hp08 = function (v) { var s = String(v || '').replace(/[^0-9+]/g, ''); if (s.indexOf('+62') === 0) s = '0' + s.slice(3); else if (s.indexOf('62') === 0) s = '0' + s.slice(2); return s && s[0] !== '0' ? '0' + s : s; };
  L.hp62 = function (v) { var s = L.hp08(v); return s ? '62' + s.slice(1) : ''; };
  L.hpValid = function (v) { return /^08\d{8,12}$/.test(L.hp08(v)); };
  L.emailValid = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()); };

  /* ---------- Pengguna & hak akses ---------- */
  L.userObj = function (r) { return { email: String(r.Email).toLowerCase().trim(), nama: r.Nama || r.Email, roles: String(r.Peran || '').split(/[\s,;]+/).filter(function (x) { return PERAN[x]; }), wa: r.No_WA || '', dept: r.Departemen || '', darurat: false }; };
  L.userDarurat = function () { return { email: 'darurat', nama: 'Akses Darurat', roles: ['MGR'], wa: '', dept: '', darurat: true }; };
  L.adaPeran = function (u, daftar) { return (daftar || []).some(function (r) { return u.roles.indexOf(r) >= 0; }); };
  L.izin = function (u, modul, huruf) {
    var best = null, tab = MATRIKS[modul] || {};
    u.roles.forEach(function (r) {
      var cell = tab[r]; if (!cell) return; var own = cell.indexOf('*') >= 0, ls = cell.replace('*', '').split('/');
      var ok = huruf === 'R' ? ls.length > 0 : ls.indexOf(huruf) >= 0; if (!ok) return;
      if (!best || (best.own && !own)) best = { ok: true, own: own };
    });
    return best || { ok: false, own: false };
  };
  L.huruf = function (u, modul) { var s = {}; u.roles.forEach(function (r) { var c = (MATRIKS[modul] || {})[r]; if (c) c.replace('*', '').split('/').forEach(function (x) { s[x] = 1; }); }); return Object.keys(s).join(''); };
  L.punyaIzin = function (u, modul, h) { return L.izin(u, modul, h || 'R').ok; };
  L.wajibIzin = function (u, modul, h) { L.cek(L.izin(u, modul, h).ok, 'FORBIDDEN', 'Peran Anda tidak berhak untuk aksi ini.'); };

  /* ---------- Baris: buat / ubah (kolom standar otomatis) ---------- */
  L.idBaru = function (prefix, polos) { return CC.env.nomor(prefix, polos); };
  L.baru = function (c, t, obj, prefix, polos) {
    var sk = SKEMA[t], row = {}; sk.kolom.forEach(function (k) { row[k] = ''; }); Object.keys(obj).forEach(function (k) { row[k] = obj[k]; });
    if (!row[sk.pk]) row[sk.pk] = prefix ? L.idBaru(prefix, polos) : L.uuid8();
    var w = L.waktu(), em = c && c.u ? c.u.email : 'sistem';
    if (sk.kolom.indexOf('Dibuat_Oleh') >= 0) { row.Dibuat_Oleh = em; row.Dibuat_Pada = w; row.Diubah_Oleh = em; row.Diubah_Pada = w; }
    if (sk.kolom.indexOf('Status') >= 0 && !row.Status) row.Status = 'Aktif';
    CC.env.db.insert(t, [row]); if (c && !c.idRek) c.idRek = row[sk.pk]; return row;
  };
  L.ubah = function (c, t, id, patch) {
    var r = CC.env.db.get(t, id); L.cek(r, 'NOT_FOUND', 'Data ' + id + ' tidak ditemukan.');
    if (c) { c.lama = c.lama || {}; Object.keys(patch).forEach(function (k) { c.lama[k] = r[k]; }); if (!c.idRek) c.idRek = id; }
    var p = Object.assign({}, patch), sk = SKEMA[t]; if (sk.kolom.indexOf('Diubah_Oleh') >= 0) { p.Diubah_Oleh = c && c.u ? c.u.email : 'sistem'; p.Diubah_Pada = L.waktu(); }
    CC.env.db.update(t, id, p); return CC.env.db.get(t, id);
  };
  L.where = function (t, f) { return CC.env.db.all(t).filter(f); };
  L.by = function (t, kol, val) { return CC.env.db.all(t).filter(function (r) { return String(r[kol]) === String(val); }); };
  L.satu = function (t, id, pesan) { var r = CC.env.db.get(t, id); L.cek(r, 'NOT_FOUND', pesan || ('Data ' + id + ' tidak ditemukan.')); return r; };
  L.nama = function (t, id, kol) { var r = id ? CC.env.db.get(t, id) : null; return r ? r[kol || 'Nama'] : (id || ''); };
  L.set = function (kunci, def) { var r = CC.env.db.get('M_Pengaturan', kunci); return r && r.Nilai !== '' ? r.Nilai : (def === undefined ? '' : def); };
  L.setNum = function (kunci, def) { return L.num(L.set(kunci, def)); };

  /* ---------- Daftar: cari + filter + urut + halaman ---------- */
  L.halaman = function (rows, p, opsi) {
    opsi = opsi || {}; p = p || {};
    var q = L.norm(p.q), kf = opsi.cari || [];
    if (q) rows = rows.filter(function (r) { return kf.some(function (k) { return L.norm(r[k]).indexOf(q) >= 0; }); });
    if (p.status && p.status !== 'semua') rows = rows.filter(function (r) { return String(r[opsi.statusKol || 'Status']) === String(p.status); });
    (opsi.filter || []).forEach(function (k) { if (p[k] !== undefined && p[k] !== '' && p[k] !== 'semua') rows = rows.filter(function (r) { return String(r[k]) === String(p[k]); }); });
    if (p.dari) rows = rows.filter(function (r) { return String(r[opsi.tglKol || 'Tanggal'] || '') >= p.dari; });
    if (p.sampai) rows = rows.filter(function (r) { return String(r[opsi.tglKol || 'Tanggal'] || '').slice(0, 10) <= p.sampai; });
    var urut = opsi.urut || 'Dibuat_Pada';
    rows = rows.slice().sort(function (a, b) { var x = String(a[urut] || ''), y = String(b[urut] || ''); return x < y ? 1 : x > y ? -1 : (String(a[opsi.pk] || '') < String(b[opsi.pk] || '') ? 1 : -1); });
    var per = Math.min(200, L.num(p.per) || 25), page = Math.max(1, L.num(p.page) || 1), total = rows.length;
    return { rows: p.semua ? rows : rows.slice((page - 1) * per, page * per), total: total, page: page, per: per };
  };

  /* ---------- Audit (PRD §5.9 #6) ---------- */
  L.audit = function (c, a, p, hasil) {
    if (a.log === false) return;
    var nb = ''; try { nb = JSON.stringify(CC.env.redaksi(p)); } catch (e) { }
    CC.env.db.tambah('Log_Aktivitas', [{ ID_Log: 'LOG-' + L.uuid8(), Waktu: L.waktu(), Email: c.u ? c.u.email : '', Peran: c.u ? c.u.roles.join(',') : '', Aksi: c.req.action, Modul: a.m || '', ID_Rekaman: c.idRek || (hasil && (hasil.id || hasil.ID)) || '', Nilai_Lama: c.lama ? JSON.stringify(c.lama).slice(0, 1500) : '', Nilai_Baru: nb.slice(0, 1500) }]);
  };
  L.logSistem = function (aksi, modul, id, baru) { CC.env.db.tambah('Log_Aktivitas', [{ ID_Log: 'LOG-' + L.uuid8(), Waktu: L.waktu(), Email: 'sistem', Peran: '', Aksi: aksi, Modul: modul, ID_Rekaman: id || '', Nilai_Lama: '', Nilai_Baru: JSON.stringify(baru || '').slice(0, 1500) }]); };

  /* ---------- Stok: satu-satunya jalur perubahan saldo ---------- */
  L.saldoId = function (b, bt, lk, kat) { return [b, bt || '', lk || '', kat].join('|'); };
  L.harga = function (idBarang) { var b = CC.env.db.get('M_Barang', idBarang); return b ? L.num(b.Harga_Standar) : 0; };
  L.saldoQty = function (b, bt, lk, kat) { var r = CC.env.db.get('Saldo_Stok', L.saldoId(b, bt, lk, kat)); return r ? L.num(r.Qty) : 0; };
  function geser(c, b, bt, lk, kat, delta, nilaiUnit) {
    var id = L.saldoId(b, bt, lk, kat), r = CC.env.db.get('Saldo_Stok', id), q0 = r ? L.num(r.Qty) : 0, q1 = L.r3(q0 + delta);
    if (q1 < -0.0005) throw CC.env.galat('STOK_KURANG', 'Stok tidak cukup: ' + L.nama('M_Barang', b) + ' (' + kat + ' @ ' + (lk || '-') + (bt ? ', ' + bt : '') + ') tersedia ' + q0 + ', diminta ' + (-delta) + '. Saldo tidak boleh negatif.');
    var nilai = L.r3(q1 * (nilaiUnit != null ? nilaiUnit : L.harga(b)));
    if (r) CC.env.db.update('Saldo_Stok', id, { Qty: q1, Nilai: nilai });
    else CC.env.db.insert('Saldo_Stok', [{ ID_Saldo: id, ID_Barang: b, ID_Batch: bt || '', ID_Lokasi: lk || '', Kategori_Stok: kat, Qty: q1, Nilai: nilai }]);
  }
  /* m: {jenis, barang, batch, asal, tujuan, katAsal, katTujuan, qty, ref}. asal/katAsal kosong = masuk dari luar; tujuan/katTujuan kosong = keluar sistem */
  L.mutasi = function (c, m) {
    var q = L.r3(L.num(m.qty)); L.cek(q > 0, 'VALIDATION', 'Qty mutasi harus lebih dari 0.');
    var keluar = !!m.katAsal, masuk = !!m.katTujuan; L.cek(keluar || masuk, 'VALIDATION', 'Mutasi tanpa asal dan tujuan.');
    var bt = m.batch && CC.env.db.get('Batch_Lot', m.batch), konsi = bt && bt.Kepemilikan === 'Konsinyasi', hk = konsi ? L.hargaKonsi(m.batch) : null;
    var nilaiDi = function (kat) { return konsi ? ((kat === KAT.KON || kat === KAT.KAR) ? 0 : hk) : null; };   // konsinyasi tak masuk nilai persediaan sampai terpakai (aturan #7)
    if (keluar) geser(c, m.barang, m.batch, m.asal, m.katAsal, -q, nilaiDi(m.katAsal));
    if (masuk) geser(c, m.barang, m.batch, m.tujuan, m.katTujuan, q, nilaiDi(m.katTujuan));
    CC.env.db.tambah('Mutasi_Stok', [{ ID_Mutasi: 'MUT-' + L.uuid8(), Waktu: L.waktu(), Jenis_Mutasi: m.jenis, ID_Barang: m.barang, ID_Batch: m.batch || '', Lokasi_Asal: m.asal || '', Lokasi_Tujuan: m.tujuan || '', Kategori_Asal: m.katAsal || '', Kategori_Tujuan: m.katTujuan || '', Qty: q, Ref_Dokumen: m.ref || '', Pelaku: c && c.u ? c.u.email : 'sistem' }]);
  };
  L.hargaKonsi = function (b) { var r = CC.env.db.all('Konsinyasi_Stok').filter(function (x) { return x.ID_Batch === b; })[0]; return r ? L.num(r.Harga_Per_Unit) : 0; };
  L.batchOk = function (idBatch) { var b = CC.env.db.get('Batch_Lot', idBatch); return b && b.Status_QC === 'Release'; };
  L.stokTersedia = function (barang, kats) {
    kats = kats || [KAT.BB, KAT.KON]; var t = 0;
    CC.env.db.all('Saldo_Stok').forEach(function (r) { if (r.ID_Barang === barang && kats.indexOf(r.Kategori_Stok) >= 0 && L.num(r.Qty) > 0 && (!r.ID_Batch || L.batchOk(r.ID_Batch))) t += L.num(r.Qty); });
    return L.r3(t);
  };

  /* ---------- Notifikasi: helper pengantre (kirim sesungguhnya di Notifikasi.gs) ---------- */
  L.matriksNotif = function () { var o = L.jsonOr(L.set('NOTIF_MATRIKS', '{}'), {}), out = {}; Object.keys(NOTIF_EVENTS).forEach(function (k) { var d = NOTIF_EVENTS[k], m = o[k] || {}; out[k] = { wa: m.wa === undefined ? d.wa : !!m.wa, email: m.email === undefined ? d.email : !!m.email }; }); return out; };
  L.isiTemplate = function (t, v) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined || v[k] === null ? '' : String(v[k]); }); };
  /* penerima: [{nama, hp, email}] */
  L.notif = function (event, penerima, vars, ref, lampiran) {
    var d = NOTIF_EVENTS[event]; if (!d) return 0;
    var waOn = L.set('NOTIF_WA_AKTIF', 'Tidak') === 'Ya', emOn = L.set('NOTIF_EMAIL_AKTIF', 'Ya') === 'Ya', m = L.matriksNotif()[event]; if (!m || (!m.wa && !m.email)) return 0;
    var dasar = { perusahaan: L.set('NAMA_PERUSAHAAN', APP_NAME), link: L.set('APP_URL', '') }, rows = [], now = L.waktu();
    (penerima || []).forEach(function (p) {
      var v = Object.assign({}, dasar, { nama: p.nama || 'Bapak/Ibu' }, vars || {}), pesan = L.isiTemplate(d.pesan, v), subjek = L.isiTemplate(d.subjek, v);
      if (waOn && m.wa && L.hpValid(p.hp)) rows.push({ ID_Tugas: 'TGS-' + L.uuid8(), Jenis: 'WA', Event: event, Tujuan: L.hp62(p.hp), Subjek: '', Payload: JSON.stringify({ nama: p.nama, pesan: pesan }), Status: 'Antri', Percobaan: 0, Waktu: now, Respon: '', Ref: ref || '' });
      if (emOn && m.email && L.emailValid(p.email)) rows.push({ ID_Tugas: 'TGS-' + L.uuid8(), Jenis: 'EMAIL', Event: event, Tujuan: String(p.email).trim(), Subjek: subjek, Payload: JSON.stringify({ nama: p.nama, pesan: pesan, lampiran: lampiran || null }), Status: 'Antri', Percobaan: 0, Waktu: now, Respon: '', Ref: ref || '' });
    });
    if (rows.length) CC.env.antre(rows); return rows.length;
  };
  L.penggunaPeran = function (roles) { return L.where('M_Pengguna', function (u) { return String(u.Status_Aktif) === 'Ya' && String(u.Peran).split(/[\s,;]+/).some(function (r) { return roles.indexOf(r) >= 0; }); }).map(function (u) { return { nama: u.Nama, hp: u.No_WA, email: u.Email }; }); };
})();

/* ---------- Dispatcher: RBAC dari matriks, idempotensi, audit ---------- */
CC.handle = function (req) {
  var L = CC.L, a = CC.A[req.action];
  if (!a) return { ok: false, error: { code: 'VALIDATION', message: 'Aksi tidak dikenal: ' + req.action } };
  var sesi = {}, u = null, iz = { ok: true, own: false };
  try {
    if (!a.publik) {
      u = CC.verifikasiToken(req.token, sesi);
      if (!u) return { ok: false, error: { code: 'AUTH_REQUIRED', message: 'Sesi berakhir. Silakan masuk kembali.' } };
      if (a.m) { iz = L.izin(u, a.m, a.h || 'R'); if (!iz.ok) return { ok: false, error: { code: 'FORBIDDEN', message: 'Peran Anda tidak berhak untuk aksi ini.' } }; }
      if (a.peran && !L.adaPeran(u, a.peran)) return { ok: false, error: { code: 'FORBIDDEN', message: 'Peran Anda tidak berhak untuk aksi ini.' } };
    }
    var p = req.payload || {}, c = { u: u, own: iz.own, req: req, lama: null, idRek: '' };
    var kid = a.tulis && p._kid; if (kid) { var prev = CC.env.kidGet && CC.env.kidGet(kid); if (prev) return prev; } delete p._kid;
    if (a.pra) p = a.pra(c, p) || p;
    var data = a.tulis ? CC.env.kunci(function () { var r = a.fn(c, p); L.audit(c, a, p, r); return r; }) : a.fn(c, p);
    var res = { ok: true, data: data }; if (sesi.tokenBaru) res.tokenBaru = sesi.tokenBaru;
    if (kid && CC.env.kidPut) CC.env.kidPut(kid, res);
    return res;
  } catch (e) {
    if (e && e.code) return { ok: false, error: { code: e.code, message: e.message, fields: e.fields || null } };
    throw e;
  }
};

/* ============================ auth.boot (1 panggilan untuk seluruh kerangka) ============================ */
CC.A['auth.boot'] = { cache: 1, fn: function (c) {
  var L = CC.L, u = c.u, menu = MENU.filter(function (m) { return m.modul.some(function (x) { return L.izin(u, x, 'R').ok; }); }).map(function (m) { return { id: m.id, judul: m.judul, ikon: m.ikon }; });
  var izin = {}; Object.keys(MATRIKS).forEach(function (k) { var h = L.huruf(u, k); if (h) izin[k] = { h: h, own: L.izin(u, k, 'R').own }; });
  var pub = {}; SETTING_PUBLIK.forEach(function (k) { pub[k] = L.set(k, ''); });
  var badge = L.hitungBadge(u);
  return { me: { email: u.email, nama: u.nama, roles: u.roles, dept: u.dept, darurat: u.darurat, pinAda: u.darurat ? false : CC.env.pinAda(u.email) }, menu: menu, izin: izin, badge: badge, setelan: pub, app: { nama: APP_NAME, versi: APP_VERSION }, peran: PERAN };
} };
CC.L.hitungBadge = function (u) {
  var L = CC.L, n = 0, qc = 0, db = CC.env.db;
  if (L.izin(u, 'RFQ & PO Supplier', 'A').ok) n += db.all('Purchase_Order').filter(function (r) { return r.Status === 'Menunggu Persetujuan'; }).length;
  if (L.izin(u, 'PR', 'A').ok) n += db.all('Purchase_Request').filter(function (r) { return r.Status === 'Menunggu Persetujuan'; }).length;
  if (L.izin(u, 'PO Pelanggan & WO', 'A').ok) n += db.all('Work_Order').filter(function (r) { return r.Status === 'Draft'; }).length;
  if (L.izin(u, 'Stock Adjustment', 'A').ok) n += db.all('Stock_Adjustment').filter(function (r) { return r.Status === 'Menunggu Persetujuan'; }).length;
  if (L.izin(u, 'Status QC', 'C').ok) qc = db.all('QC_Antrean').filter(function (r) { return r.Keputusan === 'Menunggu'; }).length;
  return { persetujuan: n, qc: qc };
};

/* ============================ Master data generik ============================ */
CC.L.MASTER = {
  barang: { t: 'M_Barang', m: 'Master Barang/BOM/Supplier/Vendor', prefix: 'BRG', judul: 'Barang', wajib: ['Nama', 'Jenis', 'Satuan'], enum: { Jenis: ['Bahan Baku', 'Setengah Jadi', 'Barang Jadi', 'Pembantu'], Kontrol_Batch: ['Y', 'N'], Kontrol_Kedaluwarsa: ['Y', 'N'] }, num: ['Stok_Minimum', 'Stok_Maksimum', 'Harga_Standar'], cari: ['ID_Barang', 'Nama'], filter: ['Jenis'], def: { Kontrol_Batch: 'N', Kontrol_Kedaluwarsa: 'N', Stok_Minimum: 0, Stok_Maksimum: 0, Harga_Standar: 0 } },
  bom: { t: 'M_BOM', m: 'Master Barang/BOM/Supplier/Vendor', prefix: 'BOM', judul: 'BOM', wajib: ['ID_Produk', 'ID_Barang_Komponen', 'Qty_Per_Unit'], num: ['Qty_Per_Unit', 'Toleransi_Susut_Persen'], cari: ['ID_Produk', 'ID_Barang_Komponen'], filter: ['ID_Produk'], def: { Toleransi_Susut_Persen: 0 }, fk: { ID_Produk: 'M_Barang', ID_Barang_Komponen: 'M_Barang' } },
  supplier: { t: 'M_Supplier', m: 'Master Barang/BOM/Supplier/Vendor', prefix: 'SUP', judul: 'Supplier', wajib: ['Nama'], num: ['Skor_Evaluasi'], cari: ['ID_Supplier', 'Nama', 'Email'], def: { Skor_Evaluasi: 0 } },
  vendor: { t: 'M_Vendor_Proses', m: 'Master Barang/BOM/Supplier/Vendor', prefix: 'VND', judul: 'Vendor Proses', wajib: ['Nama', 'ID_Tahap'], num: ['Harga_Satuan', 'Lead_Time_Hari'], cari: ['ID_Vendor', 'Nama'], filter: ['ID_Tahap'], def: { Harga_Satuan: 0, Lead_Time_Hari: 3 }, fk: { ID_Tahap: 'M_Tahap' } },
  pelanggan: { t: 'M_Pelanggan', m: 'Master Barang/BOM/Supplier/Vendor', prefix: 'PLG', judul: 'Pelanggan', wajib: ['Nama', 'Alamat_Kirim'], cari: ['ID_Pelanggan', 'Nama'] },
  lokasi: { t: 'M_Lokasi_Rak', m: 'Master Lokasi Rak', prefix: 'LOC', judul: 'Lokasi Rak', wajib: ['Zona', 'Jenis_Lokasi'], enum: { Jenis_Lokasi: ['Penyimpanan', 'Karantina', 'Konsinyasi', 'Staging'] }, num: ['Kapasitas'], cari: ['ID_Lokasi', 'Zona', 'Rak'], filter: ['Zona', 'Jenis_Lokasi'], def: { Kapasitas: 0 } },
  armada: { t: 'M_Armada', m: 'Armada & Biaya', prefix: 'ARM', judul: 'Armada', wajib: ['Plat_Nomor', 'Jenis'], num: ['Kapasitas'], cari: ['ID_Armada', 'Plat_Nomor'], def: { Kapasitas: 0 } },
  tahap: { t: 'M_Tahap', m: 'Master Tahap', prefix: 'THP', judul: 'Tahap Proses', wajib: ['Nama_Tahap', 'Jenis'], enum: { Jenis: ['Internal', 'Subkontrak'], Butuh_QC: ['Y', 'N'] }, cari: ['ID_Tahap', 'Nama_Tahap'], filter: ['Jenis'], def: { Butuh_QC: 'N', Satuan_Hasil: 'pcs' } },
  pengguna: { t: 'M_Pengguna', m: 'Kelola Pengguna', prefix: null, judul: 'Pengguna', wajib: ['Email', 'Nama', 'Peran'], enum: { Status_Aktif: ['Ya', 'Tidak'] }, cari: ['Email', 'Nama'], def: { Status_Aktif: 'Ya' }, statusKol: 'Status_Aktif' }
};
CC.L.validasiMaster = function (c, k, row, baru) {
  var L = CC.L, d = L.MASTER[k], db = CC.env.db, f = {};
  d.wajib.forEach(function (x) { if (L.s(row[x]).trim() === '') f[x] = 'Wajib diisi'; });
  Object.keys(d.enum || {}).forEach(function (x) { if (L.s(row[x]) !== '' && d.enum[x].indexOf(row[x]) < 0) f[x] = 'Pilih salah satu: ' + d.enum[x].join(' / '); });
  (d.num || []).forEach(function (x) { if (L.s(row[x]) !== '' && (isNaN(Number(row[x])) || Number(row[x]) < 0)) f[x] = 'Harus angka ≥ 0'; });
  Object.keys(d.fk || {}).forEach(function (x) { if (row[x] && !db.get(d.fk[x], row[x])) f[x] = 'Referensi tidak ditemukan: ' + row[x]; });
  if (k === 'barang' && L.num(row.Stok_Maksimum) > 0 && L.num(row.Stok_Minimum) > L.num(row.Stok_Maksimum)) f.Stok_Maksimum = 'Maksimum harus ≥ minimum';
  if (k === 'pengguna') {
    if (L.s(row.Email) && !L.emailValid(row.Email)) f.Email = 'Format email tidak valid';
    var rl = L.s(row.Peran).split(/[\s,;]+/).filter(Boolean); if (!rl.length || rl.some(function (r) { return !PERAN[r]; })) f.Peran = 'Peran valid: ' + URUT_PERAN.join(', ');
    if (L.s(row.No_WA) && !L.hpValid(row.No_WA)) f.No_WA = 'Nomor WA tidak valid (08…)';
  }
  if (k === 'tahap') {   // FR-MST-02: nama unik, menolak yang sama/mirip
    var nn = L.norm(row.Nama_Tahap);
    if (!f.Nama_Tahap && !nn) f.Nama_Tahap = 'Nama tidak valid';
    db.all('M_Tahap').forEach(function (t) { if (t.ID_Tahap === row.ID_Tahap) return; var n2 = L.norm(t.Nama_Tahap); if (!f.Nama_Tahap && (n2 === nn || (nn.length >= 5 && L.lev(nn, n2) <= 1))) f.Nama_Tahap = 'Nama sama/mirip dengan tahap "' + t.Nama_Tahap + '"'; });
  }
  if (k === 'vendor' || k === 'proses') { /* tahap harus Subkontrak */
    var th = row.ID_Tahap && db.get('M_Tahap', row.ID_Tahap); if (k === 'vendor' && th && th.Jenis !== 'Subkontrak') f.ID_Tahap = 'Vendor hanya untuk tahap berjenis Subkontrak';
  }
  if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Periksa isian yang bertanda.', f);
};
CC.L.lev = function (a, b) { var m = [], i, j; for (i = 0; i <= a.length; i++) m[i] = [i]; for (j = 0; j <= b.length; j++) m[0][j] = j; for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; };
CC.A['master.list'] = { m: null, cache: 1, fn: function (c, p) {
  var L = CC.L, d = L.MASTER[p.k]; L.cek(d, 'VALIDATION', 'Master tidak dikenal.'); L.wajibIzin(c.u, d.m, 'R');
  var rows = CC.env.db.all(d.t); if (p.k === 'pengguna') rows = rows.map(function (r) { return Object.assign({}, r, { PIN_Ada: CC.env.pinAda ? (CC.env.pinAda(String(r.Email).toLowerCase()) ? 'Ya' : 'Tidak') : '' }); });
  var h = L.halaman(rows, p, { cari: d.cari, filter: d.filter || [], pk: SKEMA[d.t].pk, statusKol: d.statusKol, urut: 'Dibuat_Pada' });
  if (p.k === 'proses' || p.k === 'bom') { /* urut alami */ }
  h.izin = L.huruf(c.u, d.m); return h;
} };
CC.A['master.simpan'] = { tulis: 1, fn: function (c, p) {
  var L = CC.L, d = L.MASTER[p.k], db = CC.env.db; L.cek(d, 'VALIDATION', 'Master tidak dikenal.');
  var row = Object.assign({}, p.row || {}), pkN = SKEMA[d.t].pk, id = row[pkN], ada = id ? db.get(d.t, id) : null;
  L.wajibIzin(c.u, d.m, ada ? 'U' : 'C');
  var bentuk = Object.assign({}, d.def || {}, ada || {}, row); if (p.k === 'pengguna') { bentuk.Email = L.s(bentuk.Email).toLowerCase().trim(); row.Email = bentuk.Email; id = bentuk.Email; ada = db.get(d.t, id); bentuk[pkN] = id; }
  L.validasiMaster(c, p.k, bentuk, !ada);
  if (p.k === 'pengguna') { bentuk.No_WA = L.hp08(bentuk.No_WA); bentuk.Peran = L.s(bentuk.Peran).split(/[\s,;]+/).filter(Boolean).join(','); }
  if (p.k === 'vendor' && !ada) { /* ok */ }
  if (p.k === 'bom') { L.cek(bentuk.ID_Produk !== bentuk.ID_Barang_Komponen, 'VALIDATION', 'Komponen tidak boleh sama dengan produk.'); }
  if (!ada) {
    L.cek(!(id && db.get(d.t, id)), 'DUPLIKAT', 'ID sudah dipakai: ' + id);
    var baru = L.baru(c, d.t, bentuk, d.prefix, true); CC.L.setelahMaster(c, p.k, baru); return { id: baru[pkN], baru: true };
  }
  if (p.k === 'pengguna' && !bentuk.Peran.split(',').some(function (r) { return r === 'MGR'; }) || (p.k === 'pengguna' && bentuk.Status_Aktif === 'Tidak')) {   // jangan sampai tidak ada MGR aktif
    var lain = db.all('M_Pengguna').filter(function (u) { return u.Email !== id && u.Status_Aktif === 'Ya' && String(u.Peran).split(',').indexOf('MGR') >= 0; });
    var jadiMgr = bentuk.Status_Aktif === 'Ya' && bentuk.Peran.split(',').indexOf('MGR') >= 0;
    L.cek(jadiMgr || lain.length > 0, 'VALIDATION', 'Minimal harus ada satu Manajer (MGR) aktif.');
  }
  var patch = {}; SKEMA[d.t].kolom.forEach(function (k2) { if (bentuk[k2] !== undefined && k2 !== pkN && ['Dibuat_Oleh', 'Dibuat_Pada', 'Diubah_Oleh', 'Diubah_Pada'].indexOf(k2) < 0) patch[k2] = bentuk[k2]; });
  L.ubah(c, d.t, id, patch); CC.L.setelahMaster(c, p.k, db.get(d.t, id)); return { id: id, baru: false };
} };
CC.L.setelahMaster = function (c, k, row) { if (k === 'pengguna') CC.env.revokeUser && CC.env.revokeUser(row.Email); };
CC.A['master.status'] = { tulis: 1, fn: function (c, p) {   // nonaktif / aktif (soft delete, PRD §4.1)
  var L = CC.L, d = L.MASTER[p.k], db = CC.env.db; L.cek(d, 'VALIDATION', 'Master tidak dikenal.'); L.wajibIzin(c.u, d.m, 'U');
  var r = L.satu(d.t, p.id), kol = d.statusKol || 'Status', baru = p.aktif ? (p.k === 'pengguna' ? 'Ya' : 'Aktif') : (p.k === 'pengguna' ? 'Tidak' : 'Nonaktif');
  if (!p.aktif) {
    if (p.k === 'tahap') {   // FR-MST-03: tidak dapat dinonaktifkan bila dipakai WO berjalan
      var pakai = db.all('Production_Order').filter(function (o) { return o.ID_Tahap === p.id && ['Selesai', 'Batal'].indexOf(o.Status) < 0; }).length + db.all('Subkontrak_Order').filter(function (o) { return o.ID_Tahap === p.id && ['Selesai', 'Batal'].indexOf(o.Status) < 0; }).length;
      L.cek(!pakai, 'TAHAP_DIPAKAI', 'Tahap dipakai oleh ' + pakai + ' order yang masih berjalan. Selesaikan dulu atau ubah urutan proses.');
    }
    if (p.k === 'pengguna') { L.cek(r.Email !== c.u.email, 'VALIDATION', 'Anda tidak dapat menonaktifkan akun sendiri.'); var lain = db.all('M_Pengguna').filter(function (u) { return u.Email !== r.Email && u.Status_Aktif === 'Ya' && String(u.Peran).split(',').indexOf('MGR') >= 0; }); L.cek(String(r.Peran).split(',').indexOf('MGR') < 0 || lain.length, 'VALIDATION', 'Minimal harus ada satu Manajer (MGR) aktif.'); }
    if (p.k === 'barang') { var sisa = L.stokTersedia(p.id, [KAT.BB, KAT.KON, KAT.FG, KAT.KAR]); L.cek(!sisa, 'VALIDATION', 'Barang masih punya stok (' + sisa + '). Kosongkan stok dulu.'); }
  }
  var patch = {}; patch[kol] = baru; L.ubah(c, d.t, p.id, patch); CC.L.setelahMaster(c, p.k, db.get(d.t, p.id)); return { id: p.id, status: baru };
} };
CC.A['master.opsi'] = { cache: 1, fn: function (c, p) {   // daftar ringkas untuk dropdown (semua peran terautentikasi)
  var L = CC.L, db = CC.env.db, aktif = function (r) { return r.Status === 'Aktif' || r.Status_Aktif === 'Ya'; };
  return {
    barang: db.all('M_Barang').filter(aktif).map(function (r) { return { id: r.ID_Barang, nama: r.Nama, jenis: r.Jenis, satuan: r.Satuan, batch: r.Kontrol_Batch, exp: r.Kontrol_Kedaluwarsa, harga: L.izin(c.u, 'RFQ & PO Supplier', 'R').ok || L.izin(c.u, 'Master Barang/BOM/Supplier/Vendor', 'R').ok ? r.Harga_Standar : 0 }; }),
    supplier: db.all('M_Supplier').filter(aktif).map(function (r) { return { id: r.ID_Supplier, nama: r.Nama }; }),
    vendor: db.all('M_Vendor_Proses').filter(aktif).map(function (r) { return { id: r.ID_Vendor, nama: r.Nama, tahap: r.ID_Tahap, harga: r.Harga_Satuan, lead: r.Lead_Time_Hari }; }),
    pelanggan: db.all('M_Pelanggan').filter(aktif).map(function (r) { return { id: r.ID_Pelanggan, nama: r.Nama, alamat: r.Alamat_Kirim }; }),
    tahap: db.all('M_Tahap').filter(aktif).map(function (r) { return { id: r.ID_Tahap, nama: r.Nama_Tahap, jenis: r.Jenis, qc: r.Butuh_QC }; }),
    lokasi: db.all('M_Lokasi_Rak').filter(aktif).map(function (r) { return { id: r.ID_Lokasi, zona: r.Zona, rak: r.Rak, level: r.Level, posisi: r.Posisi, jenis: r.Jenis_Lokasi, kap: r.Kapasitas }; }),
    armada: db.all('M_Armada').filter(aktif).map(function (r) { return { id: r.ID_Armada, plat: r.Plat_Nomor, jenis: r.Jenis, kap: r.Kapasitas }; }),
    pengguna: db.all('M_Pengguna').filter(aktif).map(function (r) { return { email: r.Email, nama: r.Nama, peran: r.Peran }; })
  };
} };

/* ============================ Pengaturan & rahasia ============================ */
CC.A['set.list'] = { m: 'Kelola Pengguna', fn: function () { var db = CC.env.db; return PENGATURAN_BAWAAN.map(function (b) { var r = db.get('M_Pengaturan', b[0]); return { Kunci: b[0], Nilai: r ? r.Nilai : b[1], Keterangan: b[2] }; }); } };
CC.A['set.simpan'] = { m: 'Kelola Pengguna', h: 'U', tulis: 1, fn: function (c, p) {
  var L = CC.L, db = CC.env.db, ok = PENGATURAN_BAWAAN.map(function (b) { return b[0]; });
  Object.keys(p.nilai || {}).forEach(function (k) {   // allowlist (R5)
    L.cek(ok.indexOf(k) >= 0, 'VALIDATION', 'Pengaturan tidak dikenal: ' + k); var v = L.s(p.nilai[k]);
    if (['BATAS_NILAI_PO', 'HARI_PERINGATAN_KEDALUWARSA', 'TOLERANSI_GRN_PERSEN', 'HARI_STOK_MATI', 'TARGET_OTD'].indexOf(k) >= 0) L.cek(v !== '' && !isNaN(Number(v)) && Number(v) >= 0, 'VALIDATION', k + ' harus angka ≥ 0', { [k]: 'Angka ≥ 0' });
    if (k === 'NOTIF_MATRIKS') L.cek(L.jsonOr(v, null) !== null, 'VALIDATION', 'NOTIF_MATRIKS harus JSON valid.');
    if (k.indexOf('NOTIF_') === 0 && k !== 'NOTIF_MATRIKS') L.cek(['Ya', 'Tidak'].indexOf(v) >= 0, 'VALIDATION', k + ' harus Ya/Tidak.');
    var ada = db.get('M_Pengaturan', k), ket = (PENGATURAN_BAWAAN.filter(function (b) { return b[0] === k; })[0] || [])[2] || '';
    if (ada) { c.lama = c.lama || {}; c.lama[k] = ada.Nilai; db.update('M_Pengaturan', k, { Nilai: v }); } else db.insert('M_Pengaturan', [{ Kunci: k, Nilai: v, Keterangan: ket }]);
  });
  return { ok: true };
} };
var RAHASIA_DASHBOARD = ['FONNTE_TOKEN', 'GOOGLE_CLIENT_ID', 'DOMAIN_DIZINKAN', 'EMAIL_NAMA_PENGIRIM'];
CC.A['rahasia.status'] = { m: 'Kelola Pengguna', fn: function () { var o = {}; RAHASIA_DASHBOARD.forEach(function (k) { var v = CC.env.prop(k) || ''; o[k] = { ada: !!v, tersamar: k === 'FONNTE_TOKEN' ? CC.env.samarkan(v) : (k === 'GOOGLE_CLIENT_ID' || k === 'DOMAIN_DIZINKAN' || k === 'EMAIL_NAMA_PENGIRIM' ? v : '') }; }); return o; } };
CC.A['rahasia.simpan'] = { m: 'Kelola Pengguna', h: 'U', tulis: 1, fn: function (c, p) {
  var L = CC.L, hasil = {}; Object.keys(p.nilai || {}).forEach(function (k) {
    L.cek(RAHASIA_DASHBOARD.indexOf(k) >= 0, 'VALIDATION', 'Kunci tidak diizinkan: ' + k); var v = L.s(p.nilai[k]).trim();
    if (v === '') return; if (v === '__HAPUS__') { CC.env.delProp(k); hasil[k] = 'dihapus'; return; }
    if (k === 'GOOGLE_CLIENT_ID') L.cek(/\.apps\.googleusercontent\.com$/.test(v), 'VALIDATION', 'Client ID harus berakhiran .apps.googleusercontent.com');
    CC.env.setProp(k, v); hasil[k] = 'tersimpan';
  }); c.idRek = Object.keys(hasil).join(','); return hasil;
} };
CC.A['pin.set'] = { tulis: 1, log: true, fn: function (c, p) {   // penyetuju (A) menetapkan PIN 6 digit
  var L = CC.L; L.cek(!c.u.darurat, 'VALIDATION', 'Akun darurat tidak memakai PIN.'); L.cek(/^\d{6}$/.test(L.s(p.pin)), 'VALIDATION', 'PIN harus 6 digit angka.', { pin: '6 digit angka' });
  var punya = CC.env.pinAda(c.u.email); if (punya) { var cek = CC.env.pinCek(c.u.email, L.s(p.pinLama)); L.cek(cek.ok, 'PIN_SALAH', 'PIN lama salah.'); }
  CC.env.pinSet(c.u.email, p.pin); return { ok: true };
} };

/* ============================ Log audit & pencarian & lonceng ============================ */
CC.A['log.list'] = { m: 'Log Aktivitas', fn: function (c, p) {
  var L = CC.L, rows = CC.env.db.all('Log_Aktivitas').slice(-4000).reverse();
  if (p.modul) rows = rows.filter(function (r) { return r.Modul === p.modul; }); if (p.email) rows = rows.filter(function (r) { return r.Email === p.email; });
  var h = L.halaman(rows, p, { cari: ['Aksi', 'Email', 'ID_Rekaman', 'Modul'], pk: 'ID_Log', urut: 'Waktu', tglKol: 'Waktu' }); return h;
} };
CC.A['cari.global'] = { fn: function (c, p) {
  var L = CC.L, db = CC.env.db, q = L.norm(p.q); if (q.length < 2) return { hasil: [] }; var out = [], cocok = function () { for (var i = 0; i < arguments.length; i++) if (L.norm(arguments[i]).indexOf(q) >= 0) return true; return false; };
  if (L.izin(c.u, 'PO Pelanggan & WO', 'R').ok) db.all('Work_Order').forEach(function (r) { if (cocok(r.ID_WO, L.nama('M_Barang', r.ID_Produk))) out.push({ jenis: 'WO', id: r.ID_WO, judul: r.ID_WO, sub: L.nama('M_Barang', r.ID_Produk) + ' · ' + r.Status, rute: '#/perencanaan?tab=wo&id=' + r.ID_WO }); });
  if (L.izin(c.u, 'RFQ & PO Supplier', 'R').ok) db.all('Purchase_Order').forEach(function (r) { if (cocok(r.ID_PO, L.nama('M_Supplier', r.ID_Supplier))) out.push({ jenis: 'PO', id: r.ID_PO, judul: r.ID_PO, sub: L.nama('M_Supplier', r.ID_Supplier) + ' · ' + r.Status, rute: '#/perencanaan?tab=po&id=' + r.ID_PO }); });
  if (L.izin(c.u, 'Master Barang/BOM/Supplier/Vendor', 'R').ok || L.izin(c.u, 'GRN & Label', 'R').ok) db.all('M_Barang').forEach(function (r) { if (cocok(r.ID_Barang, r.Nama)) out.push({ jenis: 'Barang', id: r.ID_Barang, judul: r.Nama, sub: r.ID_Barang + ' · ' + r.Jenis, rute: '#/gudang?tab=stok&q=' + encodeURIComponent(r.ID_Barang) }); });
  if (L.izin(c.u, 'GRN & Label', 'R').ok) db.all('Batch_Lot').forEach(function (r) { if (cocok(r.ID_Batch, r.No_Batch)) out.push({ jenis: 'Batch', id: r.ID_Batch, judul: r.ID_Batch, sub: L.nama('M_Barang', r.ID_Barang) + ' · ' + r.Status_QC, rute: '#/gudang?tab=stok&q=' + encodeURIComponent(r.ID_Batch) }); });
  return { hasil: out.slice(0, 20) };
} };
CC.A['notif.inapp'] = { cache: 1, fn: function (c) {   // lonceng: peringatan relevan peran (dihitung, bukan disimpan)
  var L = CC.L, db = CC.env.db, u = c.u, out = [], hari = L.hariIni();
  var b = L.hitungBadge(u); if (b.persetujuan) out.push({ tipe: 'persetujuan', teks: b.persetujuan + ' item menunggu persetujuan Anda', rute: '#/master?tab=persetujuan' }); if (b.qc) out.push({ tipe: 'qc', teks: b.qc + ' item menunggu keputusan QC', rute: '#/qc' });
  if (L.izin(u, 'Laporan & KPI', 'R').ok || L.izin(u, 'GRN & Label', 'R').ok) {
    var krit = CC.L.stokKritis(); if (krit.length) out.push({ tipe: 'stok', teks: krit.length + ' barang di bawah stok minimum', rute: '#/gudang?tab=stok&kritis=1' });
    var hx = L.setNum('HARI_PERINGATAN_KEDALUWARSA', 30), exp = db.all('Batch_Lot').filter(function (r) { return r.Tanggal_Kedaluwarsa && L.selisihHari(r.Tanggal_Kedaluwarsa, hari) <= hx && L.selisihHari(r.Tanggal_Kedaluwarsa, hari) >= 0 && L.stokTersedia(r.ID_Barang, [KAT.BB, KAT.KON, KAT.KAR]) > 0; }); if (exp.length) out.push({ tipe: 'exp', teks: exp.length + ' batch mendekati kedaluwarsa (≤ ' + hx + ' hari)', rute: '#/gudang?tab=stok' });
  }
  if (L.izin(u, 'Subkontrak', 'R').ok) { var tel = db.all('Subkontrak_Order').filter(function (r) { return ['Dikirim', 'Di Vendor', 'Sebagian Kembali'].indexOf(r.Status) >= 0 && r.Tenggat_Kembali && r.Tenggat_Kembali < hari; }); if (tel.length) out.push({ tipe: 'vendor', teks: tel.length + ' order di vendor lewat tenggat', rute: '#/subkontrak' }); }
  return { daftar: out };
} };

/* ===== Logika_Hulu.gs ===== */
/* ============================================================================
 * Logika_Hulu.gs — SCM & Pengadaan (PRD §5.1) + Master Tahap/Proses (§5.7)
 * PO Pelanggan → WO → Kebutuhan Material → PR → RFQ → PO Supplier → Evaluasi
 * Aturan inti: WO = jangkar anggaran; PO wajib WO; PO ≥ batas/over-anggaran wajib MGR (PIN).
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
CC.L = CC.L || {};
(function () {
  var L = CC.L, A = CC.A, db = function () { return CC.env.db; };
  L.podet = function (id) { return L.by('PO_Detail', 'ID_PO', id).filter(function (d) { return d.ID_Barang !== '~hapus'; }); };
  var PO_AKTIF = ['Menunggu Persetujuan', 'Disetujui', 'Terkirim', 'Sebagian', 'Selesai'];

  /* ---------- PO Pelanggan ---------- */
  A['popel.list'] = { m: 'PO Pelanggan & WO', cache: 1, fn: function (c, p) {
    var rows = db().all('PO_Pelanggan').map(function (r) { return Object.assign({}, r, { Pelanggan: L.nama('M_Pelanggan', r.ID_Pelanggan), Produk: L.nama('M_Barang', r.ID_Produk), ID_WO: (L.by('WO_PO_Link', 'ID_PO_Pelanggan', r.ID_PO_Pelanggan)[0] || {}).ID_WO || '' }); });
    var h = L.halaman(rows, p, { cari: ['ID_PO_Pelanggan', 'No_PO_Customer', 'Pelanggan', 'Produk'], pk: 'ID_PO_Pelanggan', tglKol: 'Tanggal', filter: ['ID_Pelanggan'] }); h.izin = L.huruf(c.u, 'PO Pelanggan & WO'); return h;
  } };
  A['popel.simpan'] = { m: 'PO Pelanggan & WO', h: 'C', tulis: 1, pra: function (c, p) { if (p.lampiran && CC.env.simpanBerkas) { p.row = p.row || {}; p.row.Lampiran_URL = CC.env.simpanBerkas('PO_Pelanggan', p.lampiran); delete p.lampiran; } return p; }, fn: function (c, p) {
    var r = Object.assign({}, p.row || {}), f = {};
    ['No_PO_Customer', 'ID_Pelanggan', 'ID_Produk', 'Tanggal'].forEach(function (k) { if (!L.s(r[k]).trim()) f[k] = 'Wajib diisi'; });
    if (L.num(r.Qty) <= 0) f.Qty = 'Qty harus > 0'; if (r.ID_Pelanggan && !db().get('M_Pelanggan', r.ID_Pelanggan)) f.ID_Pelanggan = 'Pelanggan tidak ditemukan'; if (r.ID_Produk && !db().get('M_Barang', r.ID_Produk)) f.ID_Produk = 'Produk tidak ditemukan';
    if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Periksa isian yang bertanda.', f);
    if (r.ID_PO_Pelanggan) { var ada = L.satu('PO_Pelanggan', r.ID_PO_Pelanggan); L.cek(ada.Status === 'Baru', 'FINAL', 'PO Pelanggan yang sudah masuk WO tidak dapat diubah.'); var pt = {}; ['No_PO_Customer', 'ID_Pelanggan', 'ID_Produk', 'Qty', 'Tanggal', 'Tanggal_Kirim_Diminta', 'Lampiran_URL'].forEach(function (k) { if (r[k] !== undefined) pt[k] = r[k]; }); L.ubah(c, 'PO_Pelanggan', r.ID_PO_Pelanggan, pt); return { id: r.ID_PO_Pelanggan }; }
    var dup = L.where('PO_Pelanggan', function (x) { return x.ID_Pelanggan === r.ID_Pelanggan && L.norm(x.No_PO_Customer) === L.norm(r.No_PO_Customer) && x.Status !== 'Batal'; }); L.cek(!dup.length, 'DUPLIKAT', 'No. PO customer ini sudah tercatat (' + (dup[0] || {}).ID_PO_Pelanggan + ').');
    var b = L.baru(c, 'PO_Pelanggan', { No_PO_Customer: r.No_PO_Customer, ID_Pelanggan: r.ID_Pelanggan, ID_Produk: r.ID_Produk, Qty: L.num(r.Qty), Tanggal: r.Tanggal, Tanggal_Kirim_Diminta: r.Tanggal_Kirim_Diminta || '', Lampiran_URL: r.Lampiran_URL || '', Status: 'Baru' }, PREFIX.POP); return { id: b.ID_PO_Pelanggan };
  } };
  A['popel.batal'] = { m: 'PO Pelanggan & WO', h: 'U', tulis: 1, fn: function (c, p) { var r = L.satu('PO_Pelanggan', p.id); L.cek(r.Status === 'Baru', 'FINAL', 'PO sudah masuk WO. Batalkan WO-nya dulu.'); L.ubah(c, 'PO_Pelanggan', p.id, { Status: 'Batal' }); return { id: p.id }; } };

  /* ---------- Perhitungan kebutuhan material (FR-SCM-02) ---------- */
  L.poTerbuka = function (idWO, barang) {
    var t = 0; L.where('Purchase_Order', function (o) { return o.ID_WO === idWO && PO_AKTIF.indexOf(o.Status) >= 0; }).forEach(function (o) { L.podet(o.ID_PO).forEach(function (d) { if (d.ID_Barang === barang) t += Math.max(0, L.num(d.Qty) - L.num(d.Qty_Diterima)); }); });
    return L.r3(t);
  };
  L.sudahDiambilWO = function (idWO) {   // material yang sudah di-picking ke produksi untuk WO ini
    var m = {}; db().all('Mutasi_Stok').forEach(function (x) { if (x.Ref_Dokumen === idWO && x.Jenis_Mutasi === 'PICKING_PRODUKSI') m[x.ID_Barang] = (m[x.ID_Barang] || 0) + L.num(x.Qty); }); return m;
  };
  L.hitungKebutuhan = function (wo) {
    var ambil = L.sudahDiambilWO(wo.ID_WO), bom = L.where('M_BOM', function (b) { return b.ID_Produk === wo.ID_Produk && b.Status === 'Aktif'; });
    return bom.map(function (b) {
      var butuh = L.r3(L.num(wo.Qty) * L.num(b.Qty_Per_Unit) * (1 + L.num(b.Toleransi_Susut_Persen) / 100)), sdh = ambil[b.ID_Barang_Komponen] || 0, tersedia = L.stokTersedia(b.ID_Barang_Komponen), sudahPO = L.poTerbuka(wo.ID_WO, b.ID_Barang_Komponen);
      var sisaButuh = Math.max(0, L.r3(butuh - sdh)), kurang = Math.max(0, L.r3(sisaButuh - tersedia - sudahPO));
      return { ID_WO: wo.ID_WO, ID_Barang: b.ID_Barang_Komponen, Nama: L.nama('M_Barang', b.ID_Barang_Komponen), Satuan: L.nama('M_Barang', b.ID_Barang_Komponen, 'Satuan'), Qty_Butuh: butuh, Qty_Sudah_Diambil: L.r3(sdh), Qty_Stok_Tersedia: tersedia, Qty_Sudah_PO: sudahPO, Qty_Kurang: kurang, Status: kurang > 0 ? 'Kurang' : 'Cukup', Harga: L.harga(b.ID_Barang_Komponen) };
    });
  };
  L.simpanKebutuhan = function (c, wo) {
    var rows = L.hitungKebutuhan(wo), ada = {}; L.by('Kebutuhan_Material', 'ID_WO', wo.ID_WO).forEach(function (r) { ada[r.ID_Barang] = r; });
    rows.forEach(function (r) { var o = { Qty_Butuh: r.Qty_Butuh, Qty_Stok_Tersedia: r.Qty_Stok_Tersedia, Qty_Sudah_PO: r.Qty_Sudah_PO, Qty_Kurang: r.Qty_Kurang, Status: r.Status }; if (ada[r.ID_Barang]) db().update('Kebutuhan_Material', ada[r.ID_Barang].ID_KM, o); else db().insert('Kebutuhan_Material', [Object.assign({ ID_KM: 'KM-' + L.uuid8(), ID_WO: wo.ID_WO, ID_Barang: r.ID_Barang }, o)]); });
    return rows;
  };
  L.anggaranTerpakai = function (idWO, kecuali) { var t = 0; L.where('Purchase_Order', function (o) { return o.ID_WO === idWO && o.ID_PO !== kecuali && PO_AKTIF.indexOf(o.Status) >= 0; }).forEach(function (o) { t += L.num(o.Total); }); return L.r3(t); };

  /* ---------- Work Order ---------- */
  L.tahapWO = function (idWO) {   // bilah progres tahap (FR-PRD-06)
    var pros = L.by('Production_Order', 'ID_WO', idWO).filter(function (x) { return x.Status !== 'Batal'; }).sort(function (a, b) { return L.num(a.Urutan) - L.num(b.Urutan); });
    return pros.map(function (x) { var t = db().get('M_Tahap', x.ID_Tahap) || {}; return { ID_PRO: x.ID_PRO, urutan: L.num(x.Urutan), tahap: t.Nama_Tahap || x.ID_Tahap, jenis: t.Jenis, status: x.Status, rencana: L.num(x.Qty_Rencana), jadi: L.num(x.Qty_Jadi), reject: L.num(x.Qty_Reject) }; });
  };
  L.progresWO = function (wo) {
    var st = L.tahapWO(wo.ID_WO); if (!st.length) { var pv = L.by('M_Proses', 'ID_Produk', wo.ID_Produk).filter(function (x) { return x.Status === 'Aktif'; }).sort(function (a, b) { return L.num(a.Urutan) - L.num(b.Urutan); }); st = pv.map(function (x) { return { urutan: L.num(x.Urutan), tahap: L.nama('M_Tahap', x.ID_Tahap, 'Nama_Tahap'), status: 'Menunggu', rencana: L.num(wo.Qty), jadi: 0 }; }); }
    var selesai = st.filter(function (s) { return s.status === 'Selesai'; }).length; return { tahap: st, pct: st.length ? Math.round(selesai / st.length * 100 + (function () { var a = st.filter(function (s) { return s.status === 'Berjalan'; })[0]; return a && a.rencana ? a.jadi / a.rencana * 100 / st.length : 0; })()) : 0 };
  };
  L.woTelat = function (wo) { return ['Disetujui', 'Berjalan'].indexOf(wo.Status) >= 0 && wo.Tanggal_Target && wo.Tanggal_Target < L.hariIni(); };
  A['wo.list'] = { m: 'PO Pelanggan & WO', cache: 1, fn: function (c, p) {
    var rows = db().all('Work_Order').map(function (w) { var pr = L.progresWO(w); return Object.assign({}, w, { Produk: L.nama('M_Barang', w.ID_Produk), progres: pr.pct, tahap: pr.tahap, terlambat: L.woTelat(w), jml_po: L.by('WO_PO_Link', 'ID_WO', w.ID_WO).length }); });
    var h = L.halaman(rows, p, { cari: ['ID_WO', 'Produk'], pk: 'ID_WO', tglKol: 'Tanggal_Mulai' }); h.izin = L.huruf(c.u, 'PO Pelanggan & WO'); return h;
  } };
  A['wo.detail'] = { m: 'PO Pelanggan & WO', fn: function (c, p) {
    var w = L.satu('Work_Order', p.id), pr = L.progresWO(w), lihatHarga = L.izin(c.u, 'RFQ & PO Supplier', 'R').ok || L.izin(c.u, 'PO Pelanggan & WO', 'R').ok;
    return { wo: Object.assign({}, w, { Produk: L.nama('M_Barang', w.ID_Produk), terlambat: L.woTelat(w) }), popel: L.by('WO_PO_Link', 'ID_WO', w.ID_WO).map(function (l) { var x = db().get('PO_Pelanggan', l.ID_PO_Pelanggan) || {}; return Object.assign({}, x, { Pelanggan: L.nama('M_Pelanggan', x.ID_Pelanggan) }); }),
      kebutuhan: (['Batal'].indexOf(w.Status) >= 0 ? [] : L.hitungKebutuhan(w)).map(function (k) { if (!lihatHarga) delete k.Harga; return k; }), progres: pr,
      po: L.by('Purchase_Order', 'ID_WO', w.ID_WO).map(function (o) { return { ID_PO: o.ID_PO, Supplier: L.nama('M_Supplier', o.ID_Supplier), Total: o.Total, Status: o.Status }; }),
      sko: L.by('Subkontrak_Order', 'ID_WO', w.ID_WO).map(function (o) { return { ID_SKO: o.ID_SKO, Tahap: L.nama('M_Tahap', o.ID_Tahap, 'Nama_Tahap'), Vendor: L.nama('M_Vendor_Proses', o.ID_Vendor), Status: o.Status }; }),
      dok: L.by('Delivery_Order', 'ID_WO', w.ID_WO).map(function (o) { return { ID_DO: o.ID_DO, Status: o.Status, Tanggal: o.Tanggal }; }), izin: L.huruf(c.u, 'PO Pelanggan & WO') };
  } };
  A['wo.buat'] = { m: 'PO Pelanggan & WO', h: 'C', tulis: 1, fn: function (c, p) {
    var ids = p.popel || []; L.cek(ids.length, 'VALIDATION', 'Pilih minimal satu PO Pelanggan.', { popel: 'Pilih PO Pelanggan' });
    var pos = ids.map(function (id) { return L.satu('PO_Pelanggan', id); }); pos.forEach(function (x) { L.cek(x.Status === 'Baru', 'FINAL', x.ID_PO_Pelanggan + ' sudah dipakai WO lain / batal.'); L.cek(x.ID_Produk === pos[0].ID_Produk, 'VALIDATION', 'Semua PO dalam satu WO harus untuk produk yang sama.'); });
    var prod = pos[0].ID_Produk, qty = 0, minKirim = ''; pos.forEach(function (x) { qty += L.num(x.Qty); if (x.Tanggal_Kirim_Diminta && (!minKirim || x.Tanggal_Kirim_Diminta < minKirim)) minKirim = x.Tanggal_Kirim_Diminta; });
    var bom = L.where('M_BOM', function (b) { return b.ID_Produk === prod && b.Status === 'Aktif'; }); L.cek(bom.length, 'BOM_KOSONG', 'Produk ' + L.nama('M_Barang', prod) + ' belum punya BOM. Lengkapi di Master → BOM.');
    var mulai = p.Tanggal_Mulai || L.hariIni(), target = p.Tanggal_Target || minKirim; L.cek(target, 'VALIDATION', 'Tanggal target wajib diisi.', { Tanggal_Target: 'Wajib diisi' }); L.cek(target >= mulai, 'VALIDATION', 'Target tidak boleh sebelum tanggal mulai.', { Tanggal_Target: 'Sebelum tanggal mulai' });
    var anggaran = p.Anggaran_Material !== undefined && p.Anggaran_Material !== '' ? L.num(p.Anggaran_Material) : null;
    var w = L.baru(c, 'Work_Order', { ID_Produk: prod, Qty: qty, Tanggal_Mulai: mulai, Tanggal_Target: target, Anggaran_Material: 0, Anggaran_Terpakai: 0, Catatan: p.Catatan || '', Status: 'Draft' }, PREFIX.WO);
    ids.forEach(function (id) { db().insert('WO_PO_Link', [{ ID_Link: 'LNK-' + L.uuid8(), ID_WO: w.ID_WO, ID_PO_Pelanggan: id }]); L.ubah(null, 'PO_Pelanggan', id, { Status: 'Dalam WO' }); });
    var keb = L.simpanKebutuhan(c, w); if (anggaran === null) { anggaran = 0; keb.forEach(function (k) { anggaran += k.Qty_Butuh * k.Harga; }); anggaran = Math.round(anggaran * 1.1); }   // bawaan: kebutuhan × harga standar + 10% cadangan
    L.ubah(null, 'Work_Order', w.ID_WO, { Anggaran_Material: anggaran });
    L.notif('PO_HASIL', [], {}, w.ID_WO); return { id: w.ID_WO, anggaran: anggaran, kebutuhan: keb.length };
  } };
  A['wo.ubah'] = { m: 'PO Pelanggan & WO', h: 'U', tulis: 1, fn: function (c, p) {
    var w = L.satu('Work_Order', p.id); L.cek(w.Status === 'Draft', 'FINAL', 'WO yang sudah disetujui tidak dapat diubah (hanya anggaran lewat persetujuan, atau batalkan).');
    var pt = {}; ['Tanggal_Mulai', 'Tanggal_Target', 'Catatan'].forEach(function (k) { if (p[k] !== undefined) pt[k] = p[k]; }); if (p.Anggaran_Material !== undefined) { L.cek(L.num(p.Anggaran_Material) >= 0, 'VALIDATION', 'Anggaran harus ≥ 0.'); pt.Anggaran_Material = L.num(p.Anggaran_Material); }
    L.cek((pt.Tanggal_Target || w.Tanggal_Target) >= (pt.Tanggal_Mulai || w.Tanggal_Mulai), 'VALIDATION', 'Target tidak boleh sebelum tanggal mulai.'); L.ubah(c, 'Work_Order', p.id, pt); return { id: p.id };
  } };
  A['wo.hitung'] = { m: 'Kebutuhan Material', h: 'C', tulis: 1, fn: function (c, p) { var w = L.satu('Work_Order', p.id); return { kebutuhan: L.simpanKebutuhan(c, w) }; } };
  A['wo.anggaran'] = { m: 'PO Pelanggan & WO', h: 'A', tulis: 1, fn: function (c, p) { var w = L.satu('Work_Order', p.id); L.cek(L.num(p.Anggaran_Material) >= L.anggaranTerpakai(p.id), 'VALIDATION', 'Anggaran tidak boleh di bawah PO yang sudah berjalan (' + L.uang(L.anggaranTerpakai(p.id)) + ').'); L.ubah(c, 'Work_Order', p.id, { Anggaran_Material: L.num(p.Anggaran_Material) }); return { id: p.id }; } };
  /* Persetujuan WO → terbitkan Production Order per tahap + Subkontrak Order (FR-PRD-01, FR-SUB-01) */
  A['wo.setujui'] = { m: 'PO Pelanggan & WO', h: 'A', tulis: 1, fn: function (c, p) {
    var w = L.satu('Work_Order', p.id); L.cek(w.Status === 'Draft', 'FINAL', 'WO bukan berstatus Draft.');
    var proses = L.by('M_Proses', 'ID_Produk', w.ID_Produk).filter(function (x) { return x.Status === 'Aktif'; }).sort(function (a, b) { return L.num(a.Urutan) - L.num(b.Urutan); });
    L.cek(proses.length, 'PROSES_KOSONG', 'Produk belum punya urutan proses. Susun di Master → Builder Urutan Proses.');
    proses.forEach(function (x, i) {
      var t = L.satu('M_Tahap', x.ID_Tahap); L.cek(t.Status === 'Aktif', 'TAHAP_NONAKTIF', 'Tahap "' + t.Nama_Tahap + '" nonaktif. Perbarui urutan proses.');
      L.baru(c, 'Production_Order', { ID_WO: w.ID_WO, ID_Tahap: x.ID_Tahap, Urutan: i + 1, Qty_Rencana: w.Qty, Qty_Jadi: 0, Qty_Reject: 0, Pengecualian: 'N', Status: 'Menunggu' }, PREFIX.PRO);
      if (t.Jenis === 'Subkontrak') L.baru(c, 'Subkontrak_Order', { ID_WO: w.ID_WO, ID_Tahap: x.ID_Tahap, ID_Vendor: '', Qty_Kirim: w.Qty, Qty_Kembali: 0, Harga_Satuan: 0, Status: 'Dibuat' }, PREFIX.SKO);
    });
    L.ubah(c, 'Work_Order', p.id, { Status: 'Disetujui' }); L.simpanKebutuhan(c, L.satu('Work_Order', p.id)); return { id: p.id, tahap: proses.length };
  } };
  A['wo.batal'] = { m: 'PO Pelanggan & WO', h: 'A', tulis: 1, fn: function (c, p) {
    var w = L.satu('Work_Order', p.id); L.cek(['Draft', 'Disetujui', 'Berjalan'].indexOf(w.Status) >= 0, 'FINAL', 'WO ' + w.Status + ' tidak dapat dibatalkan.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan pembatalan wajib diisi.', { alasan: 'Wajib diisi' });
    L.cek(!L.by('Purchase_Order', 'ID_WO', p.id).some(function (o) { return PO_AKTIF.indexOf(o.Status) >= 0; }), 'MASIH_DIPAKAI', 'Masih ada PO Supplier aktif untuk WO ini. Batalkan PO-nya dulu.');
    L.cek(!L.by('Production_Order', 'ID_WO', p.id).some(function (o) { return L.num(o.Qty_Jadi) > 0 || L.num(o.Qty_Reject) > 0; }), 'MASIH_DIPAKAI', 'Produksi sudah berjalan. WO tidak dapat dibatalkan.');
    L.cek(!L.by('Subkontrak_Order', 'ID_WO', p.id).some(function (o) { return ['Dikirim', 'Di Vendor', 'Sebagian Kembali', 'Selesai'].indexOf(o.Status) >= 0; }), 'MASIH_DIPAKAI', 'Ada barang di vendor untuk WO ini.');
    L.by('Production_Order', 'ID_WO', p.id).forEach(function (o) { L.ubah(null, 'Production_Order', o.ID_PRO, { Status: 'Batal' }); }); L.by('Subkontrak_Order', 'ID_WO', p.id).forEach(function (o) { L.ubah(null, 'Subkontrak_Order', o.ID_SKO, { Status: 'Batal' }); });
    L.by('WO_PO_Link', 'ID_WO', p.id).forEach(function (l) { L.ubah(null, 'PO_Pelanggan', l.ID_PO_Pelanggan, { Status: 'Baru' }); });
    L.ubah(c, 'Work_Order', p.id, { Status: 'Batal', Alasan_Batal: p.alasan }); return { id: p.id };
  } };
  A['wo.tutup'] = { m: 'PO Pelanggan & WO', h: 'U', tulis: 1, fn: function (c, p) { var w = L.satu('Work_Order', p.id); L.cek(['Disetujui', 'Berjalan'].indexOf(w.Status) >= 0, 'FINAL', 'WO tidak sedang berjalan.'); L.ubah(c, 'Work_Order', p.id, { Status: 'Selesai' }); return { id: p.id }; } };
  L.tandaiWOBerjalan = function (c, idWO) { var w = db().get('Work_Order', idWO); if (w && w.Status === 'Disetujui') L.ubah(c, 'Work_Order', idWO, { Status: 'Berjalan' }); };

  /* ---------- Purchase Request ---------- */
  function prRow(r) { var items = L.by('PR_Detail', 'ID_PR', r.ID_PR); return Object.assign({}, r, { Pemohon_Nama: L.nama('M_Pengguna', r.Pemohon, 'Nama'), jml_item: items.length, items: items.map(function (d) { return { ID_Barang: d.ID_Barang, Nama: L.nama('M_Barang', d.ID_Barang), Satuan: L.nama('M_Barang', d.ID_Barang, 'Satuan'), Qty: L.num(d.Qty), Alasan: d.Alasan }; }) }); }
  A['pr.list'] = { m: 'PR', cache: 1, fn: function (c, p) {
    var rows = db().all('Purchase_Request'); if (c.own) rows = rows.filter(function (r) { return r.Pemohon === c.u.email; });
    var h = L.halaman(rows.map(prRow), p, { cari: ['ID_PR', 'ID_WO', 'Pemohon_Nama', 'Departemen'], pk: 'ID_PR', tglKol: 'Tanggal' }); h.izin = L.huruf(c.u, 'PR'); return h;
  } };
  function buatPR(c, items, idWO, dept, cat) {
    L.cek(items.length, 'VALIDATION', 'Tambahkan minimal satu barang.'); if (idWO) { var w = L.satu('Work_Order', idWO); L.cek(['Draft', 'Disetujui', 'Berjalan'].indexOf(w.Status) >= 0, 'VALIDATION', 'WO tidak aktif.'); }
    var pr = L.baru(c, 'Purchase_Request', { ID_WO: idWO || '', Pemohon: c.u.email, Departemen: dept || c.u.dept || '', Tanggal: L.hariIni(), Catatan: cat || '', Status: 'Menunggu Persetujuan' }, PREFIX.PR);
    items.forEach(function (i) { L.cek(db().get('M_Barang', i.ID_Barang), 'VALIDATION', 'Barang tidak ditemukan: ' + i.ID_Barang); L.cek(L.num(i.Qty) > 0, 'VALIDATION', 'Qty harus > 0.'); db().insert('PR_Detail', [{ ID_PRD: 'PRD-' + L.uuid8(), ID_PR: pr.ID_PR, ID_Barang: i.ID_Barang, Qty: L.num(i.Qty), Alasan: i.Alasan || '' }]); });
    return pr;
  }
  A['pr.buat'] = { m: 'PR', h: 'C', tulis: 1, fn: function (c, p) { var pr = buatPR(c, p.items || [], p.ID_WO, p.Departemen, p.Catatan); L.notif('PO_HASIL', [], {}, pr.ID_PR); return { id: pr.ID_PR }; } };
  A['pr.dariKebutuhan'] = { m: 'PR', h: 'C', tulis: 1, fn: function (c, p) {   // FR-SCM-03: satu klik dari barang yang kurang
    L.wajibIzin(c.u, 'Kebutuhan Material', 'R'); var w = L.satu('Work_Order', p.ID_WO), keb = L.hitungKebutuhan(w), terbuka = {};
    L.where('Purchase_Request', function (r) { return r.ID_WO === w.ID_WO && ['Ditolak', 'Selesai'].indexOf(r.Status) < 0; }).forEach(function (r) { L.by('PR_Detail', 'ID_PR', r.ID_PR).forEach(function (d) { terbuka[d.ID_Barang] = (terbuka[d.ID_Barang] || 0) + L.num(d.Qty); }); });
    var items = []; keb.forEach(function (k) { var q = L.r3(k.Qty_Kurang - (terbuka[k.ID_Barang] || 0)); if (q > 0) items.push({ ID_Barang: k.ID_Barang, Qty: q, Alasan: 'Kebutuhan ' + w.ID_WO }); });
    L.cek(items.length, 'TIDAK_ADA_KEKURANGAN', 'Tidak ada kekurangan material yang belum dibuatkan PR.'); var pr = buatPR(c, items, w.ID_WO, 'SCM', 'Dibuat otomatis dari kebutuhan material'); return { id: pr.ID_PR, item: items.length };
  } };
  A['pr.setujui'] = { m: 'PR', h: 'A', tulis: 1, fn: function (c, p) { var r = L.satu('Purchase_Request', p.id); L.cek(r.Status === 'Menunggu Persetujuan', 'FINAL', 'PR bukan berstatus menunggu persetujuan.'); L.ubah(c, 'Purchase_Request', p.id, { Status: 'Disetujui' }); return { id: p.id }; } };
  A['pr.tolak'] = { m: 'PR', h: 'A', tulis: 1, fn: function (c, p) { var r = L.satu('Purchase_Request', p.id); L.cek(r.Status === 'Menunggu Persetujuan', 'FINAL', 'PR bukan berstatus menunggu persetujuan.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan wajib diisi.', { alasan: 'Wajib diisi' }); L.ubah(c, 'Purchase_Request', p.id, { Status: 'Ditolak', Alasan_Tolak: p.alasan }); return { id: p.id }; } };

  /* ---------- RFQ (FR-SCM-04/05) ---------- */
  A['rfq.buat'] = { m: 'RFQ & PO Supplier', h: 'C', tulis: 1, fn: function (c, p) {
    var pr = L.satu('Purchase_Request', p.ID_PR); L.cek(['Disetujui', 'RFQ'].indexOf(pr.Status) >= 0, 'VALIDATION', 'PR harus disetujui dulu sebelum RFQ.');
    var sup = p.suppliers || []; L.cek(sup.length, 'VALIDATION', 'Pilih minimal satu supplier.', { suppliers: 'Pilih supplier' });
    var sudah = L.by('RFQ', 'ID_PR', p.ID_PR).map(function (r) { return r.ID_Supplier; }), baru = [];
    sup.forEach(function (s) { L.satu('M_Supplier', s); if (sudah.indexOf(s) >= 0) return; var m = L.satu('M_Supplier', s); baru.push(L.baru(c, 'RFQ', { ID_PR: p.ID_PR, ID_Supplier: s, Harga_Item: '{}', Harga_Penawaran: 0, Lead_Time: 0, Termin: m.Termin_Bayar || '', Terpilih: 'N', Status: 'Menunggu Penawaran' }, PREFIX.RFQ)); });
    L.ubah(c, 'Purchase_Request', p.ID_PR, { Status: 'RFQ' });
    baru.forEach(function (r) { var s = db().get('M_Supplier', r.ID_Supplier); L.notif('PO_HASIL', [], {}, r.ID_RFQ); }); return { dibuat: baru.length };
  } };
  A['rfq.isi'] = { m: 'RFQ & PO Supplier', h: 'U', tulis: 1, fn: function (c, p) {
    var r = L.satu('RFQ', p.ID_RFQ); L.cek(r.Terpilih !== 'Y' || true, 'x'); var pr = L.satu('Purchase_Request', r.ID_PR), items = L.by('PR_Detail', 'ID_PR', r.ID_PR), harga = p.harga || {}, total = 0, f = {};
    items.forEach(function (d) { var h = L.num(harga[d.ID_Barang]); if (!(h > 0)) f['h_' + d.ID_Barang] = 'Harga wajib > 0'; total += h * L.num(d.Qty); });
    if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Isi harga semua barang.', f); L.cek(L.num(p.Lead_Time) >= 0, 'VALIDATION', 'Lead time tidak valid.');
    L.ubah(c, 'RFQ', p.ID_RFQ, { Harga_Item: JSON.stringify(harga), Harga_Penawaran: L.r3(total), Lead_Time: L.num(p.Lead_Time), Termin: p.Termin || r.Termin, Status: 'Penawaran Masuk' }); return { id: p.ID_RFQ, total: L.r3(total) };
  } };
  A['rfq.banding'] = { m: 'RFQ & PO Supplier', cache: 1, fn: function (c, p) {   // FR-SCM-05 berdampingan
    var pr = L.satu('Purchase_Request', p.ID_PR), items = L.by('PR_Detail', 'ID_PR', p.ID_PR).map(function (d) { return { ID_Barang: d.ID_Barang, Nama: L.nama('M_Barang', d.ID_Barang), Satuan: L.nama('M_Barang', d.ID_Barang, 'Satuan'), Qty: L.num(d.Qty) }; });
    var rfq = L.by('RFQ', 'ID_PR', p.ID_PR).map(function (r) { return { ID_RFQ: r.ID_RFQ, ID_Supplier: r.ID_Supplier, Supplier: L.nama('M_Supplier', r.ID_Supplier), Skor: L.num(L.nama('M_Supplier', r.ID_Supplier, 'Skor_Evaluasi')), harga: L.jsonOr(r.Harga_Item, {}), total: L.num(r.Harga_Penawaran), Lead_Time: L.num(r.Lead_Time), Termin: r.Termin, Terpilih: r.Terpilih, Status: r.Status }; });
    var ada = rfq.filter(function (r) { return r.total > 0; }), min = ada.length ? Math.min.apply(null, ada.map(function (r) { return r.total; })) : 0, cep = ada.length ? Math.min.apply(null, ada.map(function (r) { return r.Lead_Time; })) : 0;
    rfq.forEach(function (r) { r.termurah = r.total > 0 && r.total === min; r.tercepat = r.total > 0 && r.Lead_Time === cep; });
    return { pr: { ID_PR: pr.ID_PR, ID_WO: pr.ID_WO, Status: pr.Status }, items: items, rfq: rfq, izin: L.huruf(c.u, 'RFQ & PO Supplier') };
  } };
  A['rfq.pilih'] = { m: 'RFQ & PO Supplier', h: 'U', tulis: 1, fn: function (c, p) {
    var r = L.satu('RFQ', p.ID_RFQ); L.cek(L.num(r.Harga_Penawaran) > 0, 'VALIDATION', 'Penawaran supplier ini belum diisi.');
    var ada = L.where('Purchase_Order', function (o) { return o.ID_PR === r.ID_PR && PO_AKTIF.concat(['Draft']).indexOf(o.Status) >= 0; }); L.cek(!ada.length, 'FINAL', 'PR ini sudah punya PO (' + ada[0].ID_PO + ').');
    L.by('RFQ', 'ID_PR', r.ID_PR).forEach(function (x) { L.ubah(null, 'RFQ', x.ID_RFQ, { Terpilih: x.ID_RFQ === p.ID_RFQ ? 'Y' : 'N', Status: x.ID_RFQ === p.ID_RFQ ? 'Terpilih' : (x.Status === 'Menunggu Penawaran' ? x.Status : 'Tidak Terpilih') }); }); c.idRek = p.ID_RFQ; return { id: p.ID_RFQ };
  } };
  A['rfq.list'] = { m: 'RFQ & PO Supplier', cache: 1, fn: function (c, p) {
    var prs = db().all('Purchase_Request').filter(function (r) { return ['Disetujui', 'RFQ'].indexOf(r.Status) >= 0 || L.by('RFQ', 'ID_PR', r.ID_PR).length; }).map(function (r) { var q = L.by('RFQ', 'ID_PR', r.ID_PR); return Object.assign(prRow(r), { rfq_n: q.length, rfq_isi: q.filter(function (x) { return L.num(x.Harga_Penawaran) > 0; }).length, terpilih: (q.filter(function (x) { return x.Terpilih === 'Y'; })[0] || {}).ID_Supplier || '', po: (L.where('Purchase_Order', function (o) { return o.ID_PR === r.ID_PR && o.Status !== 'Batal'; })[0] || {}).ID_PO || '' }); });
    var h = L.halaman(prs, p, { cari: ['ID_PR', 'ID_WO'], pk: 'ID_PR', tglKol: 'Tanggal' }); h.izin = L.huruf(c.u, 'RFQ & PO Supplier'); return h;
  } };

  /* ---------- PO Supplier (FR-SCM-06/07/08) ---------- */
  function poItems(id) { return L.podet(id).map(function (d) { return { ID_POD: d.ID_POD, ID_Barang: d.ID_Barang, Nama: L.nama('M_Barang', d.ID_Barang), Satuan: L.nama('M_Barang', d.ID_Barang, 'Satuan'), Qty: L.num(d.Qty), Harga: L.num(d.Harga), Qty_Diterima: L.num(d.Qty_Diterima), Subtotal: L.r3(L.num(d.Qty) * L.num(d.Harga)) }; }); }
  function poRow(o) { var w = db().get('Work_Order', o.ID_WO) || {}; return Object.assign({}, o, { Supplier: L.nama('M_Supplier', o.ID_Supplier), Anggaran_WO: L.num(w.Anggaran_Material), Terpakai_WO: L.anggaranTerpakai(o.ID_WO, o.ID_PO), perlu_persetujuan: L.num(o.Total) >= L.setNum('BATAS_NILAI_PO', 10000000) || o.Melebihi_Anggaran === 'Y' }); }
  A['po.list'] = { m: 'RFQ & PO Supplier', cache: 1, fn: function (c, p) {
    var h = L.halaman(db().all('Purchase_Order').map(poRow), p, { cari: ['ID_PO', 'Supplier', 'ID_WO'], pk: 'ID_PO', tglKol: 'Tanggal', filter: ['ID_WO', 'ID_Supplier'] }); h.izin = L.huruf(c.u, 'RFQ & PO Supplier'); return h;
  } };
  A['po.detail'] = { m: 'RFQ & PO Supplier', fn: function (c, p) {
    var o = L.satu('Purchase_Order', p.id), s = db().get('M_Supplier', o.ID_Supplier) || {};
    return { po: poRow(o), items: poItems(o.ID_PO), supplier: { ID_Supplier: s.ID_Supplier, Nama: s.Nama, Email: s.Email, Termin_Bayar: s.Termin_Bayar }, grn: L.by('GRN', 'ID_PO', o.ID_PO).map(function (g) { return { ID_GRN: g.ID_GRN, Tanggal: g.Tanggal, Status: g.Status }; }), batas: L.setNum('BATAS_NILAI_PO', 10000000), izin: L.huruf(c.u, 'RFQ & PO Supplier'), pinAda: c.u.darurat ? false : CC.env.pinAda(c.u.email) };
  } };
  function simpanPO(c, p, ada) {
    var f = {}; var wo = p.ID_WO ? db().get('Work_Order', p.ID_WO) : null;
    if (!p.ID_Supplier || !db().get('M_Supplier', p.ID_Supplier)) f.ID_Supplier = 'Pilih supplier'; if (!wo) f.ID_WO = 'PO wajib mereferensikan WO (FR-SCM-06)';
    var items = p.items || []; if (!items.length && p.ID_RFQ) {
      var rq = L.satu('RFQ', p.ID_RFQ), hg = L.jsonOr(rq.Harga_Item, {}); L.cek(L.num(rq.Harga_Penawaran) > 0, 'VALIDATION', 'Penawaran RFQ belum diisi.');
      items = L.by('PR_Detail', 'ID_PR', rq.ID_PR).map(function (d) { return { ID_Barang: d.ID_Barang, Qty: L.num(d.Qty), Harga: L.num(hg[d.ID_Barang]) }; }); p.ID_PR = rq.ID_PR; if (!p.ID_Supplier) p.ID_Supplier = rq.ID_Supplier;
    }
    if (!items.length) f.items = 'Tambahkan minimal satu barang'; if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Periksa isian yang bertanda.', f);
    L.cek(['Disetujui', 'Berjalan'].indexOf(wo.Status) >= 0, 'VALIDATION', 'WO ' + wo.ID_WO + ' berstatus ' + wo.Status + '. PO hanya untuk WO yang disetujui/berjalan.', { ID_WO: 'WO belum disetujui' });
    var total = 0, seen = {}; items.forEach(function (i) { L.cek(db().get('M_Barang', i.ID_Barang), 'VALIDATION', 'Barang tidak ditemukan: ' + i.ID_Barang); L.cek(L.num(i.Qty) > 0 && L.num(i.Harga) > 0, 'VALIDATION', 'Qty dan harga harus > 0 (' + i.ID_Barang + ').'); L.cek(!seen[i.ID_Barang], 'VALIDATION', 'Barang ganda dalam satu PO: ' + i.ID_Barang); seen[i.ID_Barang] = 1; total += L.num(i.Qty) * L.num(i.Harga); });
    total = L.r3(total); var terpakai = L.anggaranTerpakai(wo.ID_WO, ada ? ada.ID_PO : ''), over = terpakai + total > L.num(wo.Anggaran_Material);
    var peringatan = over ? 'Total PO + PO lain ' + L.uang(terpakai + total) + ' melebihi anggaran material WO ' + L.uang(wo.Anggaran_Material) + '. Wajib persetujuan Manajer.' : '';
    var data = { ID_Supplier: p.ID_Supplier, ID_WO: wo.ID_WO, ID_PR: p.ID_PR || '', ID_RFQ: p.ID_RFQ || '', Tanggal_Dibutuhkan: p.Tanggal_Dibutuhkan || '', Total: total, Melebihi_Anggaran: over ? 'Y' : 'N', Catatan: p.Catatan || '' };
    var po; if (ada) { L.podet(ada.ID_PO).forEach(function (d) { L.ubah(null, 'PO_Detail', d.ID_POD, { Qty: 0, Harga: 0, ID_Barang: '~hapus' }); }); po = L.ubah(c, 'Purchase_Order', ada.ID_PO, data); }
    else po = L.baru(c, 'Purchase_Order', Object.assign({ Tanggal: L.hariIni(), Revisi: 0, Status: 'Draft' }, data), PREFIX.PO);
    items.forEach(function (i) { db().insert('PO_Detail', [{ ID_POD: 'POD-' + L.uuid8(), ID_PO: po.ID_PO, ID_Barang: i.ID_Barang, Qty: L.num(i.Qty), Harga: L.num(i.Harga), Qty_Diterima: 0 }]); });
    return { id: po.ID_PO, total: total, melebihi: over, peringatan: peringatan };
  }
  A['po.buat'] = { m: 'RFQ & PO Supplier', h: 'C', tulis: 1, fn: function (c, p) { return simpanPO(c, p, null); } };
  A['po.ubah'] = { m: 'RFQ & PO Supplier', h: 'U', tulis: 1, fn: function (c, p) { var o = L.satu('Purchase_Order', p.ID_PO); L.cek(o.Status === 'Draft', 'FINAL', 'Dokumen final tidak dapat diedit. Gunakan Batalkan lalu terbitkan ulang dengan nomor revisi (aturan #5).'); return simpanPO(c, p, o); } };
  L.poFinal = function (c, o, oleh, metode) {   // dipanggil saat disetujui (manual) atau otomatis (di bawah batas)
    var kode = CC.env.acak(20, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); L.ubah(c, 'Purchase_Order', o.ID_PO, { Status: 'Disetujui', Disetujui_Oleh: oleh, Disetujui_Pada: L.waktu(), Kode_Verifikasi: kode });
    L.ubah(null, 'Work_Order', o.ID_WO, { Anggaran_Terpakai: L.anggaranTerpakai(o.ID_WO) });
    var s = db().get('M_Supplier', o.ID_Supplier) || {};
    CC.env.antre([{ ID_Tugas: 'TGS-' + L.uuid8(), Jenis: 'PDF', Event: 'PO_DISETUJUI', Tujuan: s.Email || '', Subjek: 'PO ' + o.ID_PO, Payload: JSON.stringify({ tipe: 'PO', id: o.ID_PO, metode: metode || '' }), Status: 'Antri', Percobaan: 0, Waktu: L.waktu(), Respon: '', Ref: o.ID_PO }]);
  };
  A['po.ajukan'] = { m: 'RFQ & PO Supplier', h: 'C', tulis: 1, fn: function (c, p) {
    var o = L.satu('Purchase_Order', p.id); L.cek(o.Status === 'Draft', 'FINAL', 'PO bukan berstatus Draft.'); var r = poRow(o);
    if (r.perlu_persetujuan) {
      L.ubah(c, 'Purchase_Order', o.ID_PO, { Status: 'Menunggu Persetujuan' });
      L.notif('PO_MENUNGGU', L.penggunaPeran(['MGR']), { id: o.ID_PO, supplier: r.Supplier, total: L.uang(o.Total), wo: o.ID_WO, peringatan: o.Melebihi_Anggaran === 'Y' ? '\n⚠ Melebihi anggaran WO.' : '' }, o.ID_PO);
      return { id: o.ID_PO, status: 'Menunggu Persetujuan' };
    }
    L.poFinal(c, o, 'Otomatis (di bawah batas ' + L.uang(L.setNum('BATAS_NILAI_PO', 10000000)) + ')', 'AUTO'); return { id: o.ID_PO, status: 'Disetujui' };
  } };
  A['po.setujui'] = { m: 'RFQ & PO Supplier', h: 'A', tulis: 1, fn: function (c, p) {
    var o = L.satu('Purchase_Order', p.id); L.cek(o.Status === 'Menunggu Persetujuan', 'FINAL', 'PO bukan berstatus menunggu persetujuan.'); var metode;
    if (c.u.darurat) { L.cek(L.s(p.alasanBypass).trim().length >= 5, 'PIN_DIPERLUKAN', 'Akun darurat wajib menulis alasan (tercatat di log audit).', { alasanBypass: 'Wajib diisi' }); metode = 'BYPASS: ' + p.alasanBypass; }
    else { L.cek(CC.env.pinAda(c.u.email), 'PIN_BELUM_ADA', 'Anda belum mengatur PIN persetujuan. Atur di menu profil.'); var k = CC.env.pinCek(c.u.email, L.s(p.pin)); L.cek(k.ok, k.code || 'PIN_SALAH', k.code === 'PIN_TERKUNCI' ? 'PIN terkunci ' + k.menit + ' menit karena terlalu banyak salah.' : 'PIN salah.', { pin: 'PIN salah' }); metode = 'GOOGLE+PIN'; }
    L.poFinal(c, o, c.u.nama + ' <' + c.u.email + '>', metode); L.notif('PO_HASIL', [{ nama: L.nama('M_Pengguna', o.Dibuat_Oleh, 'Nama'), hp: L.nama('M_Pengguna', o.Dibuat_Oleh, 'No_WA'), email: o.Dibuat_Oleh }], { id: o.ID_PO, status: 'DISETUJUI', oleh: c.u.nama, catatan: '' }, o.ID_PO); return { id: o.ID_PO, status: 'Disetujui' };
  } };
  A['po.tolak'] = { m: 'RFQ & PO Supplier', h: 'A', tulis: 1, fn: function (c, p) {
    var o = L.satu('Purchase_Order', p.id); L.cek(o.Status === 'Menunggu Persetujuan', 'FINAL', 'PO bukan berstatus menunggu persetujuan.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan penolakan wajib diisi.', { alasan: 'Wajib diisi' });
    L.ubah(c, 'Purchase_Order', o.ID_PO, { Status: 'Draft', Catatan: (o.Catatan ? o.Catatan + ' | ' : '') + 'Ditolak ' + c.u.nama + ': ' + p.alasan }); L.notif('PO_HASIL', [{ nama: L.nama('M_Pengguna', o.Dibuat_Oleh, 'Nama'), hp: L.nama('M_Pengguna', o.Dibuat_Oleh, 'No_WA'), email: o.Dibuat_Oleh }], { id: o.ID_PO, status: 'DITOLAK', oleh: c.u.nama, catatan: '\nAlasan: ' + p.alasan }, o.ID_PO); return { id: o.ID_PO };
  } };
  A['po.batal'] = { m: 'RFQ & PO Supplier', h: 'U', tulis: 1, fn: function (c, p) {
    var o = L.satu('Purchase_Order', p.id); L.cek(['Selesai', 'Batal'].indexOf(o.Status) < 0, 'FINAL', 'PO ' + o.Status + ' tidak dapat dibatalkan.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan pembatalan wajib diisi.', { alasan: 'Wajib diisi' });
    L.cek(!L.podet(o.ID_PO).some(function (d) { return L.num(d.Qty_Diterima) > 0; }), 'MASIH_DIPAKAI', 'Barang dari PO ini sudah diterima (GRN). Tidak dapat dibatalkan.');
    L.ubah(c, 'Purchase_Order', o.ID_PO, { Status: 'Batal', Alasan_Batal: p.alasan }); L.ubah(null, 'Work_Order', o.ID_WO, { Anggaran_Terpakai: L.anggaranTerpakai(o.ID_WO) }); return { id: o.ID_PO };
  } };
  A['po.revisi'] = { m: 'RFQ & PO Supplier', h: 'C', tulis: 1, fn: function (c, p) {   // aturan #5: batalkan + terbitkan ulang dengan nomor revisi
    var o = L.satu('Purchase_Order', p.id); L.cek(['Disetujui', 'Terkirim', 'Menunggu Persetujuan', 'Draft'].indexOf(o.Status) >= 0, 'FINAL', 'PO ' + o.Status + ' tidak dapat direvisi.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan revisi wajib diisi.', { alasan: 'Wajib diisi' });
    L.cek(!L.podet(o.ID_PO).some(function (d) { return L.num(d.Qty_Diterima) > 0; }), 'MASIH_DIPAKAI', 'Sebagian barang sudah diterima. Revisi tidak dapat dilakukan; buat PO tambahan.');
    var dasar = o.ID_PO.replace(/-R\d+$/, ''), rev = L.num(o.Revisi) + 1, idBaru = dasar + '-R' + rev; L.cek(!db().get('Purchase_Order', idBaru), 'DUPLIKAT', 'Revisi ' + idBaru + ' sudah ada.');
    L.ubah(c, 'Purchase_Order', o.ID_PO, { Status: 'Batal', Alasan_Batal: 'Direvisi → ' + idBaru + ': ' + p.alasan });
    var n = L.baru(c, 'Purchase_Order', { ID_PO: idBaru, ID_Supplier: o.ID_Supplier, ID_WO: o.ID_WO, ID_PR: o.ID_PR, ID_RFQ: o.ID_RFQ, Tanggal: L.hariIni(), Tanggal_Dibutuhkan: o.Tanggal_Dibutuhkan, Total: o.Total, Melebihi_Anggaran: o.Melebihi_Anggaran, Revisi: rev, Catatan: 'Revisi dari ' + o.ID_PO, Status: 'Draft' });
    L.podet(o.ID_PO).forEach(function (d) { if (d.ID_Barang !== '~hapus') db().insert('PO_Detail', [{ ID_POD: 'POD-' + L.uuid8(), ID_PO: idBaru, ID_Barang: d.ID_Barang, Qty: d.Qty, Harga: d.Harga, Qty_Diterima: 0 }]); });
    L.ubah(null, 'Work_Order', o.ID_WO, { Anggaran_Terpakai: L.anggaranTerpakai(o.ID_WO) }); c.idRek = idBaru; return { id: idBaru };
  } };

  /* ---------- Evaluasi supplier (FR-SCM-09) ---------- */
  L.metrikSupplier = function (idSup) {
    var pos = L.by('Purchase_Order', 'ID_Supplier', idSup).filter(function (o) { return PO_AKTIF.indexOf(o.Status) >= 0; }), tepat = 0, nT = 0, pesan = 0, terima = 0;
    pos.forEach(function (o) {
      var g = L.by('GRN', 'ID_PO', o.ID_PO).sort(function (a, b) { return String(a.Tanggal) < String(b.Tanggal) ? -1 : 1; }); var dt = L.podet(o.ID_PO).filter(function (d) { return d.ID_Barang !== '~hapus'; });
      if (g.length && o.Tanggal_Dibutuhkan) { nT++; if (g[0].Tanggal <= o.Tanggal_Dibutuhkan) tepat++; }
      if (g.length) dt.forEach(function (d) { pesan += L.num(d.Qty); terima += Math.min(L.num(d.Qty_Diterima), L.num(d.Qty)); });
    });
    var qcTot = 0, qcRej = 0; db().all('QC_Antrean').forEach(function (q) { if (q.Jenis !== 'GRN' || q.Keputusan === 'Menunggu') return; var ctx = L.jsonOr(q.Konteks, {}); if (ctx.supplier !== idSup) return; qcTot += L.num(q.Qty); qcRej += L.num(q.Qty) - L.num(q.Qty_Lolos); });
    var data = nT + (pesan ? 1 : 0) + (qcTot ? 1 : 0), ontime = nT ? tepat / nT : 1, jml = pesan ? terima / pesan : 1, rej = qcTot ? qcRej / qcTot : 0;
    return { po: pos.length, ketepatan: Math.round(ontime * 100), kesesuaian: Math.round(jml * 100), reject: Math.round(rej * 1000) / 10, skor: data ? Math.round((0.4 * ontime + 0.3 * jml + 0.3 * (1 - rej)) * 1000) / 10 : 0, cukup: data > 0 };
  };
  A['sup.list'] = { m: 'Evaluasi Supplier', cache: 1, fn: function (c, p) { var rows = db().all('M_Supplier').filter(function (s) { return s.Status === 'Aktif'; }).map(function (s) { return Object.assign({ ID_Supplier: s.ID_Supplier, Nama: s.Nama, Skor_Tersimpan: L.num(s.Skor_Evaluasi) }, L.metrikSupplier(s.ID_Supplier)); }); return L.halaman(rows, p, { cari: ['ID_Supplier', 'Nama'], pk: 'ID_Supplier', urut: 'skor' }); } };
  A['sup.hitung'] = { m: 'Evaluasi Supplier', h: 'U', tulis: 1, fn: function (c) { var n = 0; db().all('M_Supplier').forEach(function (s) { var m = L.metrikSupplier(s.ID_Supplier); if (m.cukup) { L.ubah(null, 'M_Supplier', s.ID_Supplier, { Skor_Evaluasi: m.skor }); n++; } }); return { diperbarui: n }; } };

  /* ---------- Builder urutan proses (FR-MST-04/05) ---------- */
  A['proses.get'] = { m: 'Master Tahap', cache: 1, fn: function (c, p) {
    var tahap = db().all('M_Tahap').filter(function (t) { return t.Status === 'Aktif'; }).map(function (t) { var v = L.where('M_Vendor_Proses', function (x) { return x.ID_Tahap === t.ID_Tahap && x.Status === 'Aktif'; }); return { id: t.ID_Tahap, nama: t.Nama_Tahap, jenis: t.Jenis, qc: t.Butuh_QC, vendor: v.length, kategori: katWip_(t.Nama_Tahap) + (t.Jenis === 'Subkontrak' ? ' · ' + katVendor_(t.Nama_Tahap) : '') }; });
    var produk = db().all('M_Barang').filter(function (b) { return b.Status === 'Aktif' && ['Barang Jadi', 'Setengah Jadi'].indexOf(b.Jenis) >= 0; }).map(function (b) { return { id: b.ID_Barang, nama: b.Nama, n: L.by('M_Proses', 'ID_Produk', b.ID_Barang).filter(function (x) { return x.Status === 'Aktif'; }).length }; });
    var urutan = p.ID_Produk ? L.by('M_Proses', 'ID_Produk', p.ID_Produk).filter(function (x) { return x.Status === 'Aktif'; }).sort(function (a, b) { return L.num(a.Urutan) - L.num(b.Urutan); }).map(function (x) { return { ID_Tahap: x.ID_Tahap, Lead_Time_Hari: L.num(x.Lead_Time_Hari) }; }) : [];
    return { tahap: tahap, produk: produk, urutan: urutan, izin: L.huruf(c.u, 'Master Tahap') };
  } };
  A['proses.simpan'] = { m: 'Master Tahap', h: 'U', tulis: 1, fn: function (c, p) {
    var prod = L.satu('M_Barang', p.ID_Produk), list = p.tahap || []; L.cek(list.length, 'VALIDATION', 'Susun minimal satu tahap.'); var seen = {}, f = {};
    list.forEach(function (x, i) {
      var t = db().get('M_Tahap', x.ID_Tahap); if (!t || t.Status !== 'Aktif') { f['t' + i] = 'Tahap tidak aktif/tidak ada'; return; } if (seen[x.ID_Tahap]) f['t' + i] = 'Tahap "' + t.Nama_Tahap + '" muncul dua kali'; seen[x.ID_Tahap] = 1;
      if (t.Jenis === 'Subkontrak' && !L.where('M_Vendor_Proses', function (v) { return v.ID_Tahap === t.ID_Tahap && v.Status === 'Aktif'; }).length) f['t' + i] = 'Tahap subkontrak "' + t.Nama_Tahap + '" belum punya vendor terdaftar (FR-MST-04)';
      if (L.num(x.Lead_Time_Hari) < 0) f['t' + i] = 'Lead time tidak valid';
    });
    if (Object.keys(f).length) throw CC.env.galat('VALIDATION', Object.keys(f).map(function (k) { return f[k]; }).join('; '), f);
    var aktif = L.where('Work_Order', function (w) { return w.ID_Produk === p.ID_Produk && ['Disetujui', 'Berjalan'].indexOf(w.Status) >= 0; }); L.cek(!aktif.length, 'MASIH_DIPAKAI', 'Produk punya WO berjalan (' + aktif[0].ID_WO + '). Urutan tidak dapat diubah sampai WO selesai.');
    L.by('M_Proses', 'ID_Produk', p.ID_Produk).forEach(function (x) { if (x.Status === 'Aktif') L.ubah(null, 'M_Proses', x.ID_Proses, { Status: 'Nonaktif' }); });
    list.forEach(function (x, i) { L.baru(c, 'M_Proses', { ID_Produk: p.ID_Produk, Urutan: i + 1, ID_Tahap: x.ID_Tahap, Lead_Time_Hari: L.num(x.Lead_Time_Hari), Status: 'Aktif' }, 'PRS', true); });
    c.idRek = p.ID_Produk; return { id: p.ID_Produk, tahap: list.length };
  } };

  /* ---------- Kotak persetujuan (Manajer) ---------- */
  A['persetujuan.list'] = { fn: function (c) {
    var u = c.u, out = [];
    if (L.izin(u, 'RFQ & PO Supplier', 'A').ok) db().all('Purchase_Order').filter(function (o) { return o.Status === 'Menunggu Persetujuan'; }).forEach(function (o) { out.push({ jenis: 'PO', id: o.ID_PO, judul: o.ID_PO + ' (' + L.nama('M_Supplier', o.ID_Supplier) + ')', ket: L.uang(o.Total) + ' · ' + o.ID_WO + (o.Melebihi_Anggaran === 'Y' ? ' · MELEBIHI ANGGARAN' : ''), waktu: o.Diubah_Pada, peringatan: o.Melebihi_Anggaran === 'Y' }); });
    if (L.izin(u, 'PR', 'A').ok) db().all('Purchase_Request').filter(function (o) { return o.Status === 'Menunggu Persetujuan'; }).forEach(function (o) { out.push({ jenis: 'PR', id: o.ID_PR, judul: o.ID_PR + (o.ID_WO ? ' (' + o.ID_WO + ')' : ''), ket: L.by('PR_Detail', 'ID_PR', o.ID_PR).length + ' item · ' + L.nama('M_Pengguna', o.Pemohon, 'Nama'), waktu: o.Diubah_Pada }); });
    if (L.izin(u, 'PO Pelanggan & WO', 'A').ok) db().all('Work_Order').filter(function (o) { return o.Status === 'Draft'; }).forEach(function (o) { out.push({ jenis: 'WO', id: o.ID_WO, judul: o.ID_WO + ' — ' + L.nama('M_Barang', o.ID_Produk), ket: o.Qty + ' unit · target ' + o.Tanggal_Target, waktu: o.Diubah_Pada }); });
    if (L.izin(u, 'Stock Adjustment', 'A').ok) db().all('Stock_Adjustment').filter(function (o) { return o.Status === 'Menunggu Persetujuan'; }).forEach(function (o) { out.push({ jenis: 'ADJ', id: o.ID_Adj, judul: o.ID_Adj + ' (' + L.nama('M_Barang', o.ID_Barang) + ')', ket: 'Selisih ' + o.Qty + ' · ' + o.Alasan, waktu: o.Diubah_Pada }); });
    out.sort(function (a, b) { return String(b.waktu) < String(a.waktu) ? -1 : 1; }); return { daftar: out };
  } };
})();

/* ===== Logika_Gudang.gs ===== */
/* ============================================================================
 * Logika_Gudang.gs — Gudang (PRD §5.2), QC (Hold/Release), Konsinyasi (§5.6)
 * GRN→Hold→QC→Putaway→Picking FEFO/FIFO→Opname→Adjustment. Semua pergerakan lewat L.mutasi.
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
CC.L = CC.L || {};
(function () {
  var L = CC.L, A = CC.A, db = function () { return CC.env.db; };

  /* ---------- Ringkasan stok per barang & peringatan (FR-WH-11) ---------- */
  L.ringkasStok = function () {
    var per = {}; db().all('Saldo_Stok').forEach(function (r) { var q = L.num(r.Qty); if (!q) return; var o = per[r.ID_Barang] = per[r.ID_Barang] || { total: 0, tersedia: 0, nilai: 0, kat: {} }; o.total += q; o.nilai += L.num(r.Nilai); o.kat[r.Kategori_Stok] = (o.kat[r.Kategori_Stok] || 0) + q; if ((r.Kategori_Stok === KAT.BB || r.Kategori_Stok === KAT.KON || r.Kategori_Stok === KAT.FG) && (!r.ID_Batch || L.batchOk(r.ID_Batch))) o.tersedia += q; });
    return db().all('M_Barang').filter(function (b) { return b.Status === 'Aktif'; }).map(function (b) {
      var o = per[b.ID_Barang] || { total: 0, tersedia: 0, nilai: 0, kat: {} }, mn = L.num(b.Stok_Minimum), mx = L.num(b.Stok_Maksimum), st = 'OK';
      if (mn > 0 && o.tersedia < mn) st = o.tersedia <= mn * 0.5 ? 'Kritis' : 'Menipis'; else if (mx > 0 && o.tersedia > mx) st = 'Berlebih';
      return { ID_Barang: b.ID_Barang, Nama: b.Nama, Jenis: b.Jenis, Satuan: b.Satuan, Min: mn, Max: mx, Tersedia: L.r3(o.tersedia), Total: L.r3(o.total), Nilai: Math.round(o.nilai), Kategori: o.kat, Status_Stok: st };
    });
  };
  L.stokKritis = function () { return L.ringkasStok().filter(function (r) { return r.Status_Stok === 'Kritis' || r.Status_Stok === 'Menipis'; }); };
  L.lokasiTerisi = function () { var m = {}; db().all('Saldo_Stok').forEach(function (r) { if (r.ID_Lokasi) m[r.ID_Lokasi] = (m[r.ID_Lokasi] || 0) + L.num(r.Qty); }); return m; };

  /* ---------- Stok (daftar, cari, peta rak, mutasi, integritas) ---------- */
  A['stok.list'] = { m: 'GRN & Label', cache: 1, fn: function (c, p) {
    var rows = db().all('Saldo_Stok').filter(function (r) { return L.num(r.Qty) !== 0; }).map(function (r) {
      var b = r.ID_Batch ? db().get('Batch_Lot', r.ID_Batch) || {} : {}; var lk = db().get('M_Lokasi_Rak', r.ID_Lokasi) || {};
      return { ID_Saldo: r.ID_Saldo, ID_Barang: r.ID_Barang, Nama: L.nama('M_Barang', r.ID_Barang), Satuan: L.nama('M_Barang', r.ID_Barang, 'Satuan'), ID_Batch: r.ID_Batch, No_Batch: b.No_Batch || '', Status_QC: b.Status_QC || '', Kedaluwarsa: b.Tanggal_Kedaluwarsa || '', Masuk: b.Tanggal_Masuk || '', Kepemilikan: b.Kepemilikan || '', ID_Lokasi: r.ID_Lokasi, Zona: lk.Zona || '', Kategori_Stok: r.Kategori_Stok, Qty: L.num(r.Qty), Nilai: L.num(r.Nilai) };
    });
    if (p.kategori) rows = rows.filter(function (r) { return r.Kategori_Stok === p.kategori; }); if (p.lokasi) rows = rows.filter(function (r) { return r.ID_Lokasi === p.lokasi; }); if (p.barang) rows = rows.filter(function (r) { return r.ID_Barang === p.barang; });
    if (p.kritis) { var k = {}; L.stokKritis().forEach(function (x) { k[x.ID_Barang] = 1; }); rows = rows.filter(function (r) { return k[r.ID_Barang]; }); }
    var h = L.halaman(rows, p, { cari: ['ID_Barang', 'Nama', 'ID_Batch', 'No_Batch', 'ID_Lokasi'], pk: 'ID_Saldo', urut: 'Nama', statusKol: 'Status_QC' }); h.rows.sort(function (a, b) { return String(a.Nama) < String(b.Nama) ? -1 : 1; });
    h.ringkas = p.ringkas ? L.ringkasStok() : null; var nl = L.huruf(c.u, 'Laporan & KPI'); if (!L.izin(c.u, 'Laporan & KPI', 'R').ok && !L.izin(c.u, 'Stock Opname', 'R').ok) { h.rows.forEach(function (r) { delete r.Nilai; }); } return h;
  } };
  A['stok.ringkas'] = { m: 'GRN & Label', cache: 1, fn: function (c, p) { var rows = L.ringkasStok(); if (p.status) rows = rows.filter(function (r) { return r.Status_Stok === p.status; }); return L.halaman(rows, p, { cari: ['ID_Barang', 'Nama'], pk: 'ID_Barang', urut: 'Nama', statusKol: 'Status_Stok' }); } };
  A['stok.peta'] = { m: 'GRN & Label', cache: 1, fn: function (c, p) {
    var terisi = L.lokasiTerisi(), isi = {}; db().all('Saldo_Stok').forEach(function (r) { if (L.num(r.Qty) > 0 && r.ID_Lokasi) (isi[r.ID_Lokasi] = isi[r.ID_Lokasi] || []).push({ barang: L.nama('M_Barang', r.ID_Barang), batch: r.ID_Batch, kat: r.Kategori_Stok, qty: L.num(r.Qty) }); });
    var rows = db().all('M_Lokasi_Rak').filter(function (l) { return l.Status === 'Aktif'; }).map(function (l) { var t = terisi[l.ID_Lokasi] || 0, kap = L.num(l.Kapasitas); return { ID_Lokasi: l.ID_Lokasi, Zona: l.Zona, Rak: l.Rak, Level: l.Level, Posisi: l.Posisi, Jenis: l.Jenis_Lokasi, Kapasitas: kap, Terisi: L.r3(t), Pct: kap > 0 ? Math.min(999, Math.round(t / kap * 100)) : null, isi: isi[l.ID_Lokasi] || [] }; });
    if (p.barang) rows = rows.filter(function (r) { return r.isi.some(function (i) { return L.norm(i.barang).indexOf(L.norm(p.barang)) >= 0; }); }); return { lokasi: rows, zona: Object.keys(rows.reduce(function (a, r) { a[r.Zona] = 1; return a; }, {})) };
  } };
  A['stok.mutasi'] = { m: 'GRN & Label', fn: function (c, p) { var rows = db().all('Mutasi_Stok').slice(-6000).map(function (r) { return Object.assign({}, r, { Nama: L.nama('M_Barang', r.ID_Barang) }); }); if (p.barang) rows = rows.filter(function (r) { return r.ID_Barang === p.barang; }); if (p.batch) rows = rows.filter(function (r) { return r.ID_Batch === p.batch; }); if (p.jenis) rows = rows.filter(function (r) { return r.Jenis_Mutasi === p.jenis; }); return L.halaman(rows, p, { cari: ['ID_Barang', 'Nama', 'ID_Batch', 'Ref_Dokumen', 'Jenis_Mutasi'], pk: 'ID_Mutasi', urut: 'Waktu', tglKol: 'Waktu' }); } };
  A['stok.integritas'] = { m: 'Stock Adjustment', h: 'A', tulis: 1, fn: function (c, p) {   // saldo = hasil hitung dari mutasi (uji integritas PRD §8.3)
    var calc = {}; db().all('Mutasi_Stok').forEach(function (m) { var q = L.num(m.Qty); if (m.Kategori_Asal) { var k = L.saldoId(m.ID_Barang, m.ID_Batch, m.Lokasi_Asal, m.Kategori_Asal); calc[k] = (calc[k] || 0) - q; } if (m.Kategori_Tujuan) { var k2 = L.saldoId(m.ID_Barang, m.ID_Batch, m.Lokasi_Tujuan, m.Kategori_Tujuan); calc[k2] = (calc[k2] || 0) + q; } });
    var beda = [], neg = 0; db().all('Saldo_Stok').forEach(function (r) { var h = L.r3(calc[r.ID_Saldo] || 0); delete calc[r.ID_Saldo]; if (Math.abs(h - L.num(r.Qty)) > 0.001) beda.push({ ID_Saldo: r.ID_Saldo, saldo: L.num(r.Qty), hitung: h }); if (L.num(r.Qty) < -0.001) neg++; });
    Object.keys(calc).forEach(function (k) { if (Math.abs(calc[k]) > 0.001) beda.push({ ID_Saldo: k, saldo: 0, hitung: L.r3(calc[k]) }); });
    if (p.perbaiki) beda.forEach(function (b) { if (db().get('Saldo_Stok', b.ID_Saldo)) db().update('Saldo_Stok', b.ID_Saldo, { Qty: b.hitung }); }); return { selisih: beda, negatif: neg, sehat: !beda.length && !neg };
  } };

  /* ---------- GRN (FR-WH-01..03) ---------- */
  A['grn.poTerbuka'] = { m: 'GRN & Label', fn: function (c, p) {
    var o = L.satu('Purchase_Order', p.ID_PO); L.cek(['Disetujui', 'Terkirim', 'Sebagian'].indexOf(o.Status) >= 0, 'VALIDATION', 'PO ' + o.ID_PO + ' berstatus ' + o.Status + ', belum bisa diterima.');
    return { po: { ID_PO: o.ID_PO, ID_Supplier: o.ID_Supplier, Supplier: L.nama('M_Supplier', o.ID_Supplier), ID_WO: o.ID_WO }, items: L.podet(o.ID_PO).map(function (d) { var b = db().get('M_Barang', d.ID_Barang) || {}; return { ID_Barang: d.ID_Barang, Nama: b.Nama, Satuan: b.Satuan, Qty: L.num(d.Qty), Diterima: L.num(d.Qty_Diterima), Sisa: L.r3(L.num(d.Qty) - L.num(d.Qty_Diterima)), batch: b.Kontrol_Batch === 'Y', exp: b.Kontrol_Kedaluwarsa === 'Y' }; }), toleransi: L.setNum('TOLERANSI_GRN_PERSEN', 5) };
  } };
  A['grn.poSiap'] = { m: 'GRN & Label', cache: 1, fn: function () { return { po: L.where('Purchase_Order', function (o) { return ['Disetujui', 'Terkirim', 'Sebagian'].indexOf(o.Status) >= 0; }).map(function (o) { return { id: o.ID_PO, supplier: L.nama('M_Supplier', o.ID_Supplier), wo: o.ID_WO, status: o.Status }; }) }; } };
  A['grn.buat'] = { m: 'GRN & Label', h: 'C', tulis: 1, fn: function (c, p) {
    var items = p.items || [], konsi = p.Konsinyasi === 'Y', po = null, f = {}, peringatan = [];
    L.cek(items.length, 'VALIDATION', 'Tambahkan minimal satu barang yang diterima.');
    if (konsi) { L.cek(p.ID_Supplier && db().get('M_Supplier', p.ID_Supplier), 'VALIDATION', 'Konsinyasi: pilih supplier.', { ID_Supplier: 'Wajib' }); }
    else { po = L.satu('Purchase_Order', p.ID_PO); L.cek(['Disetujui', 'Terkirim', 'Sebagian'].indexOf(po.Status) >= 0, 'VALIDATION', 'PO ' + po.ID_PO + ' berstatus ' + po.Status + '.'); }
    var tol = L.setNum('TOLERANSI_GRN_PERSEN', 5), pdet = po ? L.podet(po.ID_PO) : [], sup = konsi ? p.ID_Supplier : po.ID_Supplier, hari = L.hariIni(), pakai = {};
    items.forEach(function (i, n) {
      var b = db().get('M_Barang', i.ID_Barang), q = L.num(i.Qty_Terima); if (!b || b.Status !== 'Aktif') { f['i' + n] = 'Barang tidak ditemukan/nonaktif'; return; } if (!(q > 0)) { f['i' + n] = 'Qty harus > 0'; return; }
      if (b.Kontrol_Batch === 'Y' && !L.s(i.No_Batch).trim()) f['b' + n] = 'No. batch wajib (' + b.Nama + ')'; if (b.Kontrol_Kedaluwarsa === 'Y') { if (!i.Tanggal_Kedaluwarsa) f['e' + n] = 'Tanggal kedaluwarsa wajib (' + b.Nama + ')'; else if (i.Tanggal_Kedaluwarsa < hari) f['e' + n] = 'Sudah kedaluwarsa (' + b.Nama + ')'; }
      if (konsi && !(L.num(i.Harga) > 0)) f['h' + n] = 'Harga per unit konsinyasi wajib';
      if (po) { var d = pdet.filter(function (x) { return x.ID_Barang === i.ID_Barang; })[0]; if (!d) { f['i' + n] = b.Nama + ' tidak ada di ' + po.ID_PO; return; } pakai[i.ID_Barang] = (pakai[i.ID_Barang] || 0) + q; var sisa = L.num(d.Qty) - L.num(d.Qty_Diterima);
        if (pakai[i.ID_Barang] > sisa * (1 + tol / 100) + 0.0005) f['i' + n] = b.Nama + ': melebihi sisa PO (' + sisa + ') dan toleransi ' + tol + '%'; else if (pakai[i.ID_Barang] > sisa + 0.0005) peringatan.push(b.Nama + ': melebihi sisa PO ' + sisa + ' (dalam toleransi ' + tol + '%)'); }
    });
    if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Periksa isian yang bertanda: ' + Object.keys(f).map(function (k) { return f[k]; }).slice(0, 3).join('; '), f);
    var g = L.baru(c, 'GRN', { ID_PO: po ? po.ID_PO : '', ID_Supplier: sup, Tanggal: L.hariIni(), No_Surat_Jalan_Supplier: p.No_Surat_Jalan_Supplier || '', Penerima: c.u.email, Konsinyasi: konsi ? 'Y' : 'N', Status: 'Menunggu QC' }, PREFIX.GRN), batches = [];
    items.forEach(function (i) {
      var b = db().get('M_Barang', i.ID_Barang), q = L.num(i.Qty_Terima), noB = L.s(i.No_Batch).trim() || ('AUTO-' + g.ID_GRN.slice(-4));
      var bt = L.baru(c, 'Batch_Lot', { ID_Barang: i.ID_Barang, No_Batch: noB, Tanggal_Masuk: L.hariIni(), Tanggal_Kedaluwarsa: i.Tanggal_Kedaluwarsa || '', Status_QC: 'Hold', Kepemilikan: konsi ? 'Konsinyasi' : 'Milik', ID_Supplier: sup, Ref: g.ID_GRN, Status: 'Aktif' }, PREFIX.BATCH);
      db().insert('GRN_Detail', [{ ID_GRND: 'GRD-' + L.uuid8(), ID_GRN: g.ID_GRN, ID_Barang: i.ID_Barang, Qty_Terima: q, No_Batch: noB, Tanggal_Produksi: i.Tanggal_Produksi || '', Tanggal_Kedaluwarsa: i.Tanggal_Kedaluwarsa || '', Status_QC_Awal: 'Hold', ID_Batch: bt.ID_Batch }]);
      if (konsi) db().insert('Konsinyasi_Stok', [{ ID_Konsinyasi: L.idBaru(PREFIX.KON), ID_Supplier: sup, ID_Barang: i.ID_Barang, ID_Batch: bt.ID_Batch, Qty_Titip: q, Qty_Terpakai: 0, Qty_Retur: 0, Harga_Per_Unit: L.num(i.Harga), Tanggal_Titip: L.hariIni() }]);
      L.mutasi(c, { jenis: 'GRN_MASUK', barang: i.ID_Barang, batch: bt.ID_Batch, tujuan: LOK.KAR, katTujuan: KAT.KAR, qty: q, ref: g.ID_GRN });   // FR-WH-03: otomatis Hold di karantina
      L.baru(c, 'QC_Antrean', { Jenis: 'GRN', Ref: g.ID_GRN, ID_Barang: i.ID_Barang, ID_Batch: bt.ID_Batch, Qty: q, Keputusan: 'Menunggu', Konteks: JSON.stringify({ supplier: sup, konsinyasi: konsi, grn: g.ID_GRN }), Status: 'Aktif' }, PREFIX.QC);
      if (po) { var d = pdet.filter(function (x) { return x.ID_Barang === i.ID_Barang; })[0]; L.ubah(null, 'PO_Detail', d.ID_POD, { Qty_Diterima: L.r3(L.num(db().get('PO_Detail', d.ID_POD).Qty_Diterima) + q) }); }
      batches.push({ ID_Batch: bt.ID_Batch, ID_Barang: i.ID_Barang, Nama: b.Nama, No_Batch: noB, Qty: q, Satuan: b.Satuan, Kedaluwarsa: i.Tanggal_Kedaluwarsa || '', QR: 'B|' + bt.ID_Batch });
    });
    if (po) { var sisaTotal = 0; L.podet(po.ID_PO).forEach(function (d) { sisaTotal += Math.max(0, L.num(d.Qty) - L.num(d.Qty_Diterima)); }); L.ubah(null, 'Purchase_Order', po.ID_PO, { Status: sisaTotal <= 0.0005 ? 'Selesai' : 'Sebagian' }); }
    return { id: g.ID_GRN, batches: batches, peringatan: peringatan };
  } };
  A['grn.list'] = { m: 'GRN & Label', cache: 1, fn: function (c, p) { var rows = db().all('GRN').map(function (g) { var d = L.by('GRN_Detail', 'ID_GRN', g.ID_GRN); return Object.assign({}, g, { Supplier: L.nama('M_Supplier', g.ID_Supplier), jml_item: d.length, total_qty: L.r3(d.reduce(function (a, x) { return a + L.num(x.Qty_Terima); }, 0)), Penerima_Nama: L.nama('M_Pengguna', g.Penerima, 'Nama') }); }); var h = L.halaman(rows, p, { cari: ['ID_GRN', 'ID_PO', 'Supplier', 'No_Surat_Jalan_Supplier'], pk: 'ID_GRN', tglKol: 'Tanggal' }); h.izin = L.huruf(c.u, 'GRN & Label'); return h; } };
  A['grn.detail'] = { m: 'GRN & Label', fn: function (c, p) { var g = L.satu('GRN', p.id); return { grn: Object.assign({}, g, { Supplier: L.nama('M_Supplier', g.ID_Supplier) }), batches: L.by('GRN_Detail', 'ID_GRN', g.ID_GRN).map(function (d) { var b = db().get('Batch_Lot', d.ID_Batch) || {}, bm = db().get('M_Barang', d.ID_Barang) || {}; return { ID_Batch: d.ID_Batch, ID_Barang: d.ID_Barang, Nama: bm.Nama, Satuan: bm.Satuan, No_Batch: d.No_Batch, Qty: L.num(d.Qty_Terima), Kedaluwarsa: d.Tanggal_Kedaluwarsa, Status_QC: b.Status_QC, QR: 'B|' + d.ID_Batch }; }) }; } };
  A['label.lokasi'] = { m: 'Master Lokasi Rak', fn: function (c, p) { var ids = p.ids || []; return { labels: db().all('M_Lokasi_Rak').filter(function (l) { return !ids.length || ids.indexOf(l.ID_Lokasi) >= 0; }).slice(0, 200).map(function (l) { return { ID_Lokasi: l.ID_Lokasi, teks: [l.Zona, l.Rak, l.Level, l.Posisi].filter(Boolean).join('-'), jenis: l.Jenis_Lokasi, QR: 'L|' + l.ID_Lokasi }; }) }; } };

  /* ---------- QC (Hold/Release/Reject) — semua jenis: GRN, PRODUKSI, SUBKON ---------- */
  L.antreQC = function (c, jenis, ref, barang, batch, qty, konteks) { return L.baru(c, 'QC_Antrean', { Jenis: jenis, Ref: ref, ID_Barang: barang, ID_Batch: batch || '', Qty: qty, Keputusan: 'Menunggu', Konteks: JSON.stringify(konteks || {}), Status: 'Aktif' }, PREFIX.QC); };
  A['qc.list'] = { m: 'Status QC', cache: 1, fn: function (c, p) {
    var rows = db().all('QC_Antrean').map(function (q) { var k = L.jsonOr(q.Konteks, {}), b = q.ID_Batch ? db().get('Batch_Lot', q.ID_Batch) || {} : {}; return Object.assign({}, q, { Nama: L.nama('M_Barang', q.ID_Barang), Satuan: L.nama('M_Barang', q.ID_Barang, 'Satuan'), Supplier: k.supplier ? L.nama('M_Supplier', k.supplier) : '', Vendor: k.vendor ? L.nama('M_Vendor_Proses', k.vendor) : '', Tahap: k.tahap || '', Kedaluwarsa: b.Tanggal_Kedaluwarsa || '', No_Batch: b.No_Batch || '' }); });
    if (p.jenis) rows = rows.filter(function (r) { return r.Jenis === p.jenis; }); var h = L.halaman(rows, p, { cari: ['ID_QC', 'Ref', 'Nama', 'ID_Batch', 'Supplier', 'Vendor'], pk: 'ID_QC', statusKol: 'Keputusan' }); h.izin = L.huruf(c.u, 'Status QC');
    h.ringkas = { menunggu: rows.filter(function (r) { return r.Keputusan === 'Menunggu'; }).length, reject: rows.filter(function (r) { return r.Keputusan !== 'Menunggu' && L.num(r.Qty_Lolos) < L.num(r.Qty); }).length, total: rows.length }; return h;
  } };
  /* Alirkan qty lolos dari KARANTINA ke tujuan sesuai konteks */
  L.alirkanLolos = function (c, q, k, qty) {
    if (qty <= 0) return;
    L.mutasi(c, { jenis: 'QC_RELEASE', barang: q.ID_Barang, batch: q.ID_Batch, asal: k.asalLok || LOK.KAR, katAsal: KAT.KAR, tujuan: k.tujuanLok, katTujuan: k.tujuanKat, qty: qty, ref: q.Ref });
  };
  A['qc.putuskan'] = { m: 'Status QC', h: 'C', tulis: 1, fn: function (c, p) {
    var q = L.satu('QC_Antrean', p.ID_QC); L.cek(q.Keputusan === 'Menunggu', 'FINAL', 'Item QC ini sudah diputuskan.'); var tot = L.num(q.Qty), k = L.jsonOr(q.Konteks, {}), lolos;
    L.cek(['Release', 'Reject', 'Sebagian'].indexOf(p.keputusan) >= 0, 'VALIDATION', 'Pilih keputusan: Release / Reject / Sebagian.');
    lolos = p.keputusan === 'Release' ? tot : p.keputusan === 'Reject' ? 0 : L.r3(L.num(p.qtyLolos)); L.cek(lolos >= 0 && lolos <= tot, 'VALIDATION', 'Qty lolos harus 0–' + tot + '.', { qtyLolos: '0–' + tot });
    if (p.keputusan !== 'Release') L.cek(L.s(p.catatan).trim().length >= 3, 'VALIDATION', 'Catatan alasan reject wajib diisi.', { catatan: 'Wajib diisi' });
    var tujuanKat = k.tujuanKat, tujuanLok = k.tujuanLok;
    if (q.Jenis === 'GRN') { tujuanKat = k.konsinyasi ? KAT.KON : KAT.BB; tujuanLok = LOK.KAR; k = Object.assign(k, { tujuanKat: tujuanKat, tujuanLok: tujuanLok }); }
    if (q.Jenis === 'GRN') {   // bahan masuk: status batch berubah; saldo tetap di karantina fisik, kategori berubah dari KARANTINA ke BAHAN_BAKU/KONSINYASI
      L.alirkanLolos(c, q, k, lolos); L.ubah(null, 'Batch_Lot', q.ID_Batch, { Status_QC: lolos > 0 ? 'Release' : 'Reject' });
      var gd = L.by('GRN_Detail', 'ID_Batch', q.ID_Batch)[0]; if (gd) L.ubah(null, 'GRN_Detail', gd.ID_GRND, { Status_QC_Awal: lolos > 0 ? 'Release' : 'Reject' });
    } else { L.alirkanLolos(c, q, k, lolos); }
    if (q.Jenis === 'SUBKON') { var tsk = db().get('Penerimaan_Subkontrak', k.tsk); if (tsk) L.ubah(null, 'Penerimaan_Subkontrak', k.tsk, { Status_QC: lolos >= tot ? 'Lolos' : lolos > 0 ? 'Sebagian Lolos' : 'Reject' }); L.tambahBiayaSubkon(c, k.sko, lolos); }
    if (q.Jenis === 'PRODUKSI' && k.pro) L.setelahQCProduksi && L.setelahQCProduksi(c, k, lolos, tot);
    L.ubah(c, 'QC_Antrean', q.ID_QC, { Keputusan: lolos >= tot ? 'Release' : lolos > 0 ? 'Sebagian' : 'Reject', Qty_Lolos: lolos, Catatan: p.catatan || '', Diputuskan_Oleh: c.u.email, Diputuskan_Pada: L.waktu() });
    if (q.Jenis === 'GRN') { var sisa = L.by('QC_Antrean', 'Ref', q.Ref).filter(function (x) { return x.Keputusan === 'Menunggu' && x.ID_QC !== q.ID_QC; }); if (!sisa.length && db().get('GRN', q.Ref)) L.ubah(null, 'GRN', q.Ref, { Status: 'Selesai' }); }
    return { id: q.ID_QC, lolos: lolos, reject: L.r3(tot - lolos) };
  } };

  /* ---------- Scan: resolusi kode barcode/QR ---------- */
  A['scan.resolve'] = { m: 'Putaway/Picking/Packing', fn: function (c, p) {
    var k = L.s(p.kode).trim(), t = k.split('|'); var tipe = t.length > 1 ? t[0] : (/^BATCH-/.test(k) ? 'B' : /^LOC-/.test(k) ? 'L' : ''), id = t.length > 1 ? t.slice(1).join('|') : k;
    if (tipe === 'B') { var b = L.satu('Batch_Lot', id, 'Batch tidak dikenal: ' + id); return { tipe: 'batch', batch: { ID_Batch: b.ID_Batch, ID_Barang: b.ID_Barang, Nama: L.nama('M_Barang', b.ID_Barang), Satuan: L.nama('M_Barang', b.ID_Barang, 'Satuan'), No_Batch: b.No_Batch, Status_QC: b.Status_QC, Kedaluwarsa: b.Tanggal_Kedaluwarsa, Kepemilikan: b.Kepemilikan }, posisi: db().all('Saldo_Stok').filter(function (r) { return r.ID_Batch === id && L.num(r.Qty) > 0; }).map(function (r) { return { lokasi: r.ID_Lokasi, kat: r.Kategori_Stok, qty: L.num(r.Qty) }; }) }; }
    if (tipe === 'L') { var l = L.satu('M_Lokasi_Rak', id, 'Lokasi tidak dikenal: ' + id); return { tipe: 'lokasi', lokasi: { ID_Lokasi: l.ID_Lokasi, Zona: l.Zona, Rak: l.Rak, Level: l.Level, Posisi: l.Posisi, Jenis: l.Jenis_Lokasi, Kapasitas: L.num(l.Kapasitas), Terisi: L.r3(L.lokasiTerisi()[l.ID_Lokasi] || 0) } }; }
    throw CC.env.galat('NOT_FOUND', 'Kode tidak dikenali. Gunakan label batch (B|…) atau lokasi (L|…).');
  } };
  A['putaway.tugas'] = { m: 'Putaway/Picking/Packing', cache: 1, fn: function () {
    var t = db().all('Saldo_Stok').filter(function (r) { return L.num(r.Qty) > 0 && [LOK.KAR, LOK.FG].indexOf(r.ID_Lokasi) >= 0 && r.Kategori_Stok !== KAT.KAR; }).map(function (r) { var b = db().get('Batch_Lot', r.ID_Batch) || {}; return { ID_Batch: r.ID_Batch, ID_Barang: r.ID_Barang, Nama: L.nama('M_Barang', r.ID_Barang), Satuan: L.nama('M_Barang', r.ID_Barang, 'Satuan'), asal: r.ID_Lokasi, kat: r.Kategori_Stok, qty: L.num(r.Qty), Kedaluwarsa: b.Tanggal_Kedaluwarsa || '' }; });
    return { rows: t, total: t.length, page: 1, per: 200 };
  } };
  /* ---------- Putaway (FR-WH-04) ---------- */
  A['putaway.simpan'] = { m: 'Putaway/Picking/Packing', h: 'C', tulis: 1, fn: function (c, p) {
    var b = L.satu('Batch_Lot', p.ID_Batch, 'Batch tidak dikenal.'); L.cek(b.Status_QC === 'Release', 'BATCH_HOLD', 'Batch ' + b.ID_Batch + ' berstatus ' + b.Status_QC + '. Hanya batch Release yang boleh disimpan ke rak.');
    var lk = L.satu('M_Lokasi_Rak', p.ID_Lokasi, 'Lokasi tidak dikenal.'); L.cek(lk.Status === 'Aktif', 'VALIDATION', 'Lokasi nonaktif.'); L.cek(lk.Jenis_Lokasi === 'Penyimpanan' || lk.Jenis_Lokasi === 'Konsinyasi', 'LOKASI_SALAH', 'Lokasi ' + lk.ID_Lokasi + ' berjenis ' + lk.Jenis_Lokasi + ', bukan lokasi penyimpanan.');
    var src = db().all('Saldo_Stok').filter(function (r) { return r.ID_Batch === b.ID_Batch && L.num(r.Qty) > 0 && [KAT.BB, KAT.KON, KAT.FG].indexOf(r.Kategori_Stok) >= 0 && (!p.asal || r.ID_Lokasi === p.asal) && r.ID_Lokasi !== lk.ID_Lokasi && [LOK.KAR, LOK.FG, LOK.STG, LOK.PROD].indexOf(r.ID_Lokasi) >= 0; }).sort(function (a, b2) { return L.num(b2.Qty) - L.num(a.Qty); })[0];
    L.cek(src, 'TIDAK_ADA_STOK', 'Tidak ada stok batch ini yang menunggu putaway.'); var qty = p.qty ? L.num(p.qty) : L.num(src.Qty); L.cek(qty > 0 && qty <= L.num(src.Qty) + 0.0005, 'VALIDATION', 'Qty putaway 0–' + src.Qty + '.');
    if (src.Kategori_Stok === KAT.KON) L.cek(true, 'x'); var kap = L.num(lk.Kapasitas), terisi = L.lokasiTerisi()[lk.ID_Lokasi] || 0;
    L.cek(!(kap > 0 && terisi + qty > kap + 0.0005), 'KAPASITAS', 'Kapasitas ' + lk.ID_Lokasi + ' terlampaui (isi ' + terisi + ' + ' + qty + ' > ' + kap + ').');
    L.mutasi(c, { jenis: 'PUTAWAY', barang: b.ID_Barang, batch: b.ID_Batch, asal: src.ID_Lokasi, katAsal: src.Kategori_Stok, tujuan: lk.ID_Lokasi, katTujuan: src.Kategori_Stok, qty: qty, ref: p.ID_Batch }); return { id: b.ID_Batch, lokasi: lk.ID_Lokasi, qty: qty };
  } };

  /* ---------- Picking FEFO/FIFO (FR-WH-05/06) ---------- */
  L.kandidatPicking = function (barang, kats) {
    return db().all('Saldo_Stok').filter(function (r) { var lk = db().get('M_Lokasi_Rak', r.ID_Lokasi) || {}; return r.ID_Barang === barang && kats.indexOf(r.Kategori_Stok) >= 0 && L.num(r.Qty) > 0 && lk.Jenis_Lokasi && ['Penyimpanan', 'Konsinyasi'].indexOf(lk.Jenis_Lokasi) >= 0 && r.ID_Batch && L.batchOk(r.ID_Batch); }).map(function (r) { var b = db().get('Batch_Lot', r.ID_Batch); return { ID_Batch: r.ID_Batch, lokasi: r.ID_Lokasi, kategori: r.Kategori_Stok, qty: L.num(r.Qty), exp: b.Tanggal_Kedaluwarsa || '', masuk: b.Tanggal_Masuk || '', No_Batch: b.No_Batch }; }).sort(function (a, b) { var ea = a.exp || '9999-99-99', eb = b.exp || '9999-99-99'; if (ea !== eb) return ea < eb ? -1 : 1; return a.masuk < b.masuk ? -1 : a.masuk > b.masuk ? 1 : 0; });
  };
  A['picking.wo'] = { m: 'Putaway/Picking/Packing', fn: function (c, p) {   // data minimum untuk picking (operator tidak punya hak baca modul WO)
    var daftar = db().all('Work_Order').filter(function (w) { return ['Disetujui', 'Berjalan'].indexOf(w.Status) >= 0; }).map(function (w) { return { ID_WO: w.ID_WO, Produk: L.nama('M_Barang', w.ID_Produk), Status: w.Status }; }), out = { daftar: daftar };
    if (p.id) { var w = L.satu('Work_Order', p.id); L.cek(['Disetujui', 'Berjalan'].indexOf(w.Status) >= 0, 'VALIDATION', 'WO ' + w.ID_WO + ' berstatus ' + w.Status + '.'); out.wo = { ID_WO: w.ID_WO, ID_Produk: w.ID_Produk, Produk: L.nama('M_Barang', w.ID_Produk), Qty: L.num(w.Qty) }; out.kebutuhan = L.hitungKebutuhan(w).map(function (k) { return { ID_Barang: k.ID_Barang, Nama: k.Nama, Satuan: k.Satuan, Qty_Butuh: k.Qty_Butuh, Qty_Sudah_Diambil: k.Qty_Sudah_Diambil, Qty_Stok_Tersedia: k.Qty_Stok_Tersedia }; }); }
    return out;
  } };
  A['picking.saran'] = { m: 'Putaway/Picking/Packing', fn: function (c, p) {
    var kats = p.tujuan === 'PENGIRIMAN' ? [KAT.FG] : [KAT.BB, KAT.KON], sisa = L.num(p.qty), plan = []; L.cek(sisa > 0, 'VALIDATION', 'Qty harus > 0.');
    L.kandidatPicking(p.barang, kats).forEach(function (k) { if (sisa <= 0) return; var ambil = Math.min(sisa, k.qty); plan.push(Object.assign({}, k, { ambil: L.r3(ambil) })); sisa = L.r3(sisa - ambil); });
    var tolak = db().all('Saldo_Stok').filter(function (r) { return r.ID_Barang === p.barang && L.num(r.Qty) > 0 && r.ID_Batch && !L.batchOk(r.ID_Batch); }).reduce(function (a, r) { return a + L.num(r.Qty); }, 0);
    return { rencana: plan, kurang: Math.max(0, sisa), ditolakHold: L.r3(tolak), aturan: 'FEFO (kedaluwarsa terdekat) lalu FIFO (masuk tertua). Batch Hold/Reject tidak disarankan.' };
  } };
  A['picking.konfirmasi'] = { m: 'Putaway/Picking/Packing', h: 'C', tulis: 1, fn: function (c, p) {
    var items = p.items || [], peringatan = []; L.cek(items.length, 'VALIDATION', 'Tidak ada item untuk di-picking.'); var wo = L.satu('Work_Order', p.ref, 'Referensi WO wajib dan harus valid.');
    L.cek(['Disetujui', 'Berjalan'].indexOf(wo.Status) >= 0, 'VALIDATION', 'WO ' + wo.ID_WO + ' berstatus ' + wo.Status + '.'); var prod = p.tujuan === 'PRODUKSI';
    var ambil = prod ? L.sudahDiambilWO(wo.ID_WO) : {}, keb = {}; if (prod) L.hitungKebutuhan(wo).forEach(function (k) { keb[k.ID_Barang] = k.Qty_Butuh; });
    var pros = L.by('Production_Order', 'ID_WO', wo.ID_WO).filter(function (x) { return x.Status !== 'Batal'; }).sort(function (a, b) { return L.num(a.Urutan) - L.num(b.Urutan); }), t1 = pros.length ? db().get('M_Tahap', pros[0].ID_Tahap) : null;
    if (prod) L.cek(t1, 'PROSES_KOSONG', 'WO belum punya tahap produksi.'); var kum = {};
    items.forEach(function (i) {
      var b = L.satu('Batch_Lot', i.ID_Batch); L.cek(b.Status_QC === 'Release', 'BATCH_HOLD', 'Batch ' + b.ID_Batch + ' berstatus ' + b.Status_QC + ' — tidak boleh di-picking (aturan #2).'); var q = L.num(i.qty); L.cek(q > 0, 'VALIDATION', 'Qty harus > 0.');
      var kat = i.kategori; L.cek(prod ? [KAT.BB, KAT.KON].indexOf(kat) >= 0 : kat === KAT.FG, 'VALIDATION', 'Kategori stok tidak sesuai tujuan picking.');
      if (prod) { kum[i.ID_Barang] = (kum[i.ID_Barang] || 0) + q; L.cek(keb[i.ID_Barang] !== undefined, 'BUKAN_BOM', L.nama('M_Barang', i.ID_Barang) + ' bukan komponen BOM produk WO ini.'); L.cek((ambil[i.ID_Barang] || 0) + kum[i.ID_Barang] <= keb[i.ID_Barang] + 0.0005, 'MELEBIHI_KEBUTUHAN', 'Picking ' + L.nama('M_Barang', i.ID_Barang) + ' melebihi kebutuhan WO (' + keb[i.ID_Barang] + ', sudah diambil ' + L.r3(ambil[i.ID_Barang] || 0) + ').'); }
      var kand = L.kandidatPicking(i.ID_Barang, [kat]).filter(function (k) { return k.exp && b.Tanggal_Kedaluwarsa && k.exp < b.Tanggal_Kedaluwarsa; })[0]; if (kand) peringatan.push('FEFO: batch ' + kand.ID_Batch + ' kedaluwarsa lebih dekat (' + kand.exp + ') masih tersedia.');
      if (prod) {
        L.mutasi(c, { jenis: 'PICKING_PRODUKSI', barang: i.ID_Barang, batch: i.ID_Batch, asal: i.lokasi, katAsal: kat, tujuan: LOK.PROD, katTujuan: katWip_(t1.Nama_Tahap), qty: q, ref: wo.ID_WO });
        if (b.Kepemilikan === 'Konsinyasi') {   // FR-KON-02: kepemilikan beralih pada qty yang terpakai
          var ks = db().all('Konsinyasi_Stok').filter(function (x) { return x.ID_Batch === i.ID_Batch; })[0]; if (ks) { db().update('Konsinyasi_Stok', ks.ID_Konsinyasi, { Qty_Terpakai: L.r3(L.num(ks.Qty_Terpakai) + q) }); db().insert('Konsinyasi_Pemakaian', [{ ID_Pakai: 'PKI-' + L.uuid8(), ID_Konsinyasi: ks.ID_Konsinyasi, ID_WO: wo.ID_WO, Qty: q, Tanggal: L.hariIni(), Status_Tagihan: 'Belum' }]); }
        }
      } else L.mutasi(c, { jenis: 'PICKING_KIRIM', barang: i.ID_Barang, batch: i.ID_Batch, asal: i.lokasi, katAsal: kat, tujuan: LOK.STG, katTujuan: KAT.FG, qty: q, ref: wo.ID_WO });
    });
    if (prod) L.tandaiWOBerjalan(c, wo.ID_WO); c.idRek = wo.ID_WO; return { ref: wo.ID_WO, item: items.length, peringatan: peringatan };
  } };

  /* ---------- Stock opname & adjustment (FR-WH-08/09) ---------- */
  A['opname.mulai'] = { m: 'Stock Opname', h: 'C', tulis: 1, fn: function (c, p) {
    var lk = L.satu('M_Lokasi_Rak', p.ID_Lokasi); var rows = db().all('Saldo_Stok').filter(function (r) { return r.ID_Lokasi === lk.ID_Lokasi && L.num(r.Qty) > 0; }); L.cek(rows.length, 'VALIDATION', 'Lokasi ' + lk.ID_Lokasi + ' tidak punya stok untuk dihitung.');
    var buka = L.where('Stock_Opname', function (x) { return x.ID_Lokasi === lk.ID_Lokasi && x.Status === 'Menghitung'; }); L.cek(!buka.length, 'DUPLIKAT', 'Lokasi ini sedang dihitung (sesi ' + (buka[0] || {}).Sesi + ').');
    var sesi = L.idBaru(PREFIX.OPN); rows.forEach(function (r, i) { L.baru(c, 'Stock_Opname', { ID_Opname: sesi + '-' + ('0' + (i + 1)).slice(-2), Sesi: sesi, Tanggal: L.hariIni(), ID_Lokasi: lk.ID_Lokasi, ID_Barang: r.ID_Barang, ID_Batch: r.ID_Batch, Kategori_Stok: r.Kategori_Stok, Qty_Sistem: L.num(r.Qty), Qty_Fisik: '', Selisih: '', Status: 'Menghitung' }); }); c.idRek = sesi; return { sesi: sesi, baris: rows.length };
  } };
  A['opname.list'] = { m: 'Stock Opname', fn: function (c, p) {
    var rows = db().all('Stock_Opname').map(function (o) { return Object.assign({}, o, { Nama: L.nama('M_Barang', o.ID_Barang) }); }); if (p.sesi) rows = rows.filter(function (r) { return r.Sesi === p.sesi; });
    var sesi = {}; db().all('Stock_Opname').forEach(function (o) { var s = sesi[o.Sesi] = sesi[o.Sesi] || { Sesi: o.Sesi, ID_Lokasi: o.ID_Lokasi, Tanggal: o.Tanggal, baris: 0, dihitung: 0, selisih: 0, status: 'Selesai Hitung' }; s.baris++; if (o.Qty_Fisik !== '') s.dihitung++; if (o.Selisih !== '' && L.num(o.Selisih) !== 0) s.selisih++; if (o.Status === 'Menghitung') s.status = 'Menghitung'; });
    var h = L.halaman(rows, p, { cari: ['ID_Opname', 'Nama', 'ID_Batch'], pk: 'ID_Opname', urut: 'ID_Opname' }); h.sesi = Object.keys(sesi).map(function (k) { return sesi[k]; }).sort(function (a, b) { return a.Sesi < b.Sesi ? 1 : -1; }); h.izin = L.huruf(c.u, 'Stock Opname'); return h;
  } };
  A['opname.hitung'] = { m: 'Stock Opname', h: 'C', tulis: 1, fn: function (c, p) {
    var o = L.satu('Stock_Opname', p.ID_Opname); L.cek(o.Status === 'Menghitung', 'FINAL', 'Sesi sudah selesai dihitung.'); var q = Number(p.Qty_Fisik); L.cek(!isNaN(q) && q >= 0 && L.s(p.Qty_Fisik) !== '', 'VALIDATION', 'Qty fisik harus angka ≥ 0.', { Qty_Fisik: 'Angka ≥ 0' });
    var sis = L.saldoQty(o.ID_Barang, o.ID_Batch, o.ID_Lokasi, o.Kategori_Stok); L.ubah(c, 'Stock_Opname', o.ID_Opname, { Qty_Sistem: sis, Qty_Fisik: q, Selisih: L.r3(q - sis) }); return { id: o.ID_Opname, selisih: L.r3(q - sis) };
  } };
  A['opname.selesai'] = { m: 'Stock Opname', h: 'C', tulis: 1, fn: function (c, p) {
    var rows = L.by('Stock_Opname', 'Sesi', p.sesi).filter(function (o) { return o.Status === 'Menghitung'; }); L.cek(rows.length, 'FINAL', 'Sesi tidak ditemukan / sudah selesai.'); var belum = rows.filter(function (o) { return o.Qty_Fisik === ''; }); L.cek(!belum.length, 'BELUM_LENGKAP', belum.length + ' baris belum dihitung.');
    rows.forEach(function (o) { L.ubah(null, 'Stock_Opname', o.ID_Opname, { Status: L.num(o.Selisih) === 0 ? 'Sesuai' : 'Selisih' }); }); c.idRek = p.sesi; return { sesi: p.sesi, selisih: rows.filter(function (o) { return L.num(o.Selisih) !== 0; }).length };
  } };
  A['adj.ajukan'] = { m: 'Stock Adjustment', h: 'C', tulis: 1, fn: function (c, p) {
    var ids = p.ID_Opname || []; L.cek(ids.length, 'VALIDATION', 'Pilih baris selisih opname.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan adjustment wajib diisi.', { alasan: 'Wajib diisi' }); var out = [];
    ids.forEach(function (id) { var o = L.satu('Stock_Opname', id); L.cek(o.Status === 'Selisih', 'VALIDATION', id + ' tidak berselisih / sudah diajukan.'); var a = L.baru(c, 'Stock_Adjustment', { ID_Opname: id, ID_Barang: o.ID_Barang, ID_Batch: o.ID_Batch, ID_Lokasi: o.ID_Lokasi, Kategori_Stok: o.Kategori_Stok, Qty: L.num(o.Selisih), Alasan: p.alasan, Diajukan_Oleh: c.u.email, Status: 'Menunggu Persetujuan' }, PREFIX.ADJ); L.ubah(null, 'Stock_Opname', id, { Status: 'Diajukan' }); out.push(a.ID_Adj); L.notif('ADJ_MENUNGGU', L.penggunaPeran(['MGR']), { id: a.ID_Adj, barang: L.nama('M_Barang', o.ID_Barang), qty: o.Selisih }, a.ID_Adj); });
    return { diajukan: out };
  } };
  A['adj.list'] = { m: 'Stock Adjustment', cache: 1, fn: function (c, p) { var h = L.halaman(db().all('Stock_Adjustment').map(function (a) { return Object.assign({}, a, { Nama: L.nama('M_Barang', a.ID_Barang), Pengaju: L.nama('M_Pengguna', a.Diajukan_Oleh, 'Nama') }); }), p, { cari: ['ID_Adj', 'Nama', 'Alasan'], pk: 'ID_Adj' }); h.izin = L.huruf(c.u, 'Stock Adjustment'); return h; } };
  A['adj.setujui'] = { m: 'Stock Adjustment', h: 'A', tulis: 1, fn: function (c, p) {
    var a = L.satu('Stock_Adjustment', p.ID_Adj); L.cek(a.Status === 'Menunggu Persetujuan', 'FINAL', 'Adjustment bukan berstatus menunggu.'); var q = L.num(a.Qty); L.cek(q !== 0, 'VALIDATION', 'Selisih 0.');
    if (q > 0) L.mutasi(c, { jenis: 'ADJUSTMENT', barang: a.ID_Barang, batch: a.ID_Batch, tujuan: a.ID_Lokasi, katTujuan: a.Kategori_Stok, qty: q, ref: a.ID_Adj });
    else L.mutasi(c, { jenis: 'ADJUSTMENT', barang: a.ID_Barang, batch: a.ID_Batch, asal: a.ID_Lokasi, katAsal: a.Kategori_Stok, qty: -q, ref: a.ID_Adj });
    L.ubah(c, 'Stock_Adjustment', a.ID_Adj, { Status: 'Disetujui', Disetujui_Oleh: c.u.email }); L.ubah(null, 'Stock_Opname', a.ID_Opname, { Status: 'Disesuaikan' }); return { id: a.ID_Adj };
  } };
  A['adj.tolak'] = { m: 'Stock Adjustment', h: 'A', tulis: 1, fn: function (c, p) { var a = L.satu('Stock_Adjustment', p.ID_Adj); L.cek(a.Status === 'Menunggu Persetujuan', 'FINAL', 'Adjustment bukan berstatus menunggu.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan wajib diisi.', { alasan: 'Wajib diisi' }); L.ubah(c, 'Stock_Adjustment', a.ID_Adj, { Status: 'Ditolak', Disetujui_Oleh: c.u.email, Alasan: a.Alasan + ' | Ditolak: ' + p.alasan }); L.ubah(null, 'Stock_Opname', a.ID_Opname, { Status: 'Selisih' }); return { id: a.ID_Adj }; } };

  /* ---------- Konsinyasi (§5.6) ---------- */
  A['kons.list'] = { m: 'Konsinyasi', cache: 1, fn: function (c, p) {
    var rows = db().all('Konsinyasi_Stok').map(function (k) { var sisa = L.r3(L.num(k.Qty_Titip) - L.num(k.Qty_Terpakai) - L.num(k.Qty_Retur)), b = db().get('Batch_Lot', k.ID_Batch) || {}; return Object.assign({}, k, { Supplier: L.nama('M_Supplier', k.ID_Supplier), Nama: L.nama('M_Barang', k.ID_Barang), Satuan: L.nama('M_Barang', k.ID_Barang, 'Satuan'), Sisa: sisa, Status_QC: b.Status_QC, Nilai_Terpakai: Math.round(L.num(k.Qty_Terpakai) * L.num(k.Harga_Per_Unit)) }); });
    var h = L.halaman(rows, p, { cari: ['ID_Konsinyasi', 'Supplier', 'Nama', 'ID_Batch'], pk: 'ID_Konsinyasi', tglKol: 'Tanggal_Titip', urut: 'Tanggal_Titip', filter: ['ID_Supplier'] }); h.izin = L.huruf(c.u, 'Konsinyasi'); return h;
  } };
  A['kons.rekap'] = { m: 'Konsinyasi', cache: 1, fn: function (c, p) {   // FR-KON-03/05: tagihan hanya barang terpakai
    var rows = db().all('Konsinyasi_Pemakaian').map(function (u) { var k = db().get('Konsinyasi_Stok', u.ID_Konsinyasi) || {}; return { ID_Pakai: u.ID_Pakai, ID_Konsinyasi: u.ID_Konsinyasi, ID_Supplier: k.ID_Supplier, Supplier: L.nama('M_Supplier', k.ID_Supplier), ID_Barang: k.ID_Barang, Nama: L.nama('M_Barang', k.ID_Barang), ID_WO: u.ID_WO, Qty: L.num(u.Qty), Harga: L.num(k.Harga_Per_Unit), Total: Math.round(L.num(u.Qty) * L.num(k.Harga_Per_Unit)), Tanggal: u.Tanggal, Status_Tagihan: u.Status_Tagihan }; });
    if (p.ID_Supplier) rows = rows.filter(function (r) { return r.ID_Supplier === p.ID_Supplier; }); if (p.ID_WO) rows = rows.filter(function (r) { return r.ID_WO === p.ID_WO; });
    var h = L.halaman(rows, p, { cari: ['ID_Pakai', 'Supplier', 'Nama', 'ID_WO'], pk: 'ID_Pakai', statusKol: 'Status_Tagihan', tglKol: 'Tanggal', urut: 'Tanggal', semua: true }); var per = {}; rows.forEach(function (r) { var s = per[r.ID_Supplier] = per[r.ID_Supplier] || { ID_Supplier: r.ID_Supplier, Supplier: r.Supplier, Belum: 0, Diajukan: 0, Dibayar: 0 }; s[r.Status_Tagihan] = (s[r.Status_Tagihan] || 0) + r.Total; });
    h.ringkas = Object.keys(per).map(function (k) { return per[k]; }); h.total = h.rows.length; h.izin = L.huruf(c.u, 'Konsinyasi'); return h;
  } };
  A['kons.tagihan'] = { m: 'Konsinyasi', peran: ['FIN', 'MGR', 'WH_ADM'], tulis: 1, fn: function (c, p) {   // FR-KON-05: Finance mengubah status tagihan
    var ids = p.ids || []; L.cek(ids.length, 'VALIDATION', 'Pilih pemakaian.'); L.cek(['Belum', 'Diajukan', 'Dibayar'].indexOf(p.status) >= 0, 'VALIDATION', 'Status tidak valid.'); var urut = { Belum: 0, Diajukan: 1, Dibayar: 2 };
    ids.forEach(function (id) { var u = db().get('Konsinyasi_Pemakaian', id); L.cek(u, 'NOT_FOUND', id + ' tidak ditemukan.'); L.cek(urut[p.status] >= urut[u.Status_Tagihan] || c.u.roles.indexOf('MGR') >= 0, 'VALIDATION', 'Status tagihan tidak boleh mundur.'); db().update('Konsinyasi_Pemakaian', id, { Status_Tagihan: p.status }); }); c.idRek = ids.join(','); return { diubah: ids.length };
  } };
  A['kons.retur'] = { m: 'Konsinyasi', h: 'C', tulis: 1, fn: function (c, p) {   // FR-KON-04
    var k = L.satu('Konsinyasi_Stok', p.ID_Konsinyasi), q = L.num(p.qty), sisa = L.num(k.Qty_Titip) - L.num(k.Qty_Terpakai) - L.num(k.Qty_Retur); L.cek(q > 0 && q <= sisa + 0.0005, 'VALIDATION', 'Qty retur 0–' + L.r3(sisa) + '.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan retur wajib diisi.', { alasan: 'Wajib diisi' });
    var s = db().all('Saldo_Stok').filter(function (r) { return r.ID_Batch === k.ID_Batch && r.Kategori_Stok === KAT.KON && L.num(r.Qty) >= q; })[0] || db().all('Saldo_Stok').filter(function (r) { return r.ID_Batch === k.ID_Batch && r.Kategori_Stok === KAT.KAR && L.num(r.Qty) >= q; })[0]; L.cek(s, 'STOK_KURANG', 'Stok konsinyasi di satu lokasi tidak cukup untuk retur ' + q + '. Putaway/gabungkan dulu.');
    L.mutasi(c, { jenis: 'RETUR_KONSINYASI', barang: k.ID_Barang, batch: k.ID_Batch, asal: s.ID_Lokasi, katAsal: s.Kategori_Stok, qty: q, ref: k.ID_Konsinyasi }); db().update('Konsinyasi_Stok', k.ID_Konsinyasi, { Qty_Retur: L.r3(L.num(k.Qty_Retur) + q) }); c.idRek = k.ID_Konsinyasi; return { id: k.ID_Konsinyasi, qty: q };
  } };
})();

/* ===== Logika_Prod.gs ===== */
/* ============================================================================
 * Logika_Prod.gs — Produksi internal (PRD §5.3) + Subkontrak (§5.4)
 * Konsep kategori stok: WIP-<Tahap> = barang yang SEDANG berada di tahap itu (menunggu/diproses).
 *  Tahap k selesai → barang pindah ke WIP-<Tahap k+1> (atau BARANG_JADI bila terakhir).
 *  Kirim vendor: WIP-<Tahap> → WIP-VENDOR-<Tahap>. Terima: → tujuan berikut / KARANTINA (QC) / susut keluar.
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
CC.L = CC.L || {};
(function () {
  var L = CC.L, A = CC.A, db = function () { return CC.env.db; };

  L.prosWO = function (idWO) { return L.by('Production_Order', 'ID_WO', idWO).filter(function (x) { return x.Status !== 'Batal'; }).sort(function (a, b) { return L.num(a.Urutan) - L.num(b.Urutan); }); };
  L.lotProduk = function (c, wo) {
    var b = L.where('Batch_Lot', function (x) { return x.Ref === wo.ID_WO && x.ID_Barang === wo.ID_Produk; })[0];
    return b || L.baru(c, 'Batch_Lot', { ID_Barang: wo.ID_Produk, No_Batch: wo.ID_WO, Tanggal_Masuk: L.hariIni(), Tanggal_Kedaluwarsa: '', Status_QC: 'Release', Kepemilikan: 'Milik', ID_Supplier: '', Ref: wo.ID_WO, Status: 'Aktif' }, PREFIX.BATCH);
  };
  /* tujuan barang setelah tahap berurutan ke-n selesai */
  L.tujuanSetelah = function (wo, urutan) {
    var next = L.prosWO(wo.ID_WO).filter(function (x) { return L.num(x.Urutan) > urutan; })[0];
    if (!next) return { kat: KAT.FG, lok: LOK.FG, akhir: true };
    return { kat: katWip_(L.nama('M_Tahap', next.ID_Tahap, 'Nama_Tahap')), lok: LOK.PROD, akhir: false };
  };
  /* konsumsi material dari WIP (FEFO per batch) — tidak boleh negatif */
  L.konsumsiWIP = function (c, barang, kat, qty, ref) {
    var sisa = qty, rows = db().all('Saldo_Stok').filter(function (r) { return r.ID_Barang === barang && r.Kategori_Stok === kat && r.ID_Lokasi === LOK.PROD && L.num(r.Qty) > 0; }).sort(function (a, b) { var ba = db().get('Batch_Lot', a.ID_Batch) || {}, bb = db().get('Batch_Lot', b.ID_Batch) || {}; var ea = ba.Tanggal_Kedaluwarsa || '9999', eb = bb.Tanggal_Kedaluwarsa || '9999'; return ea < eb ? -1 : ea > eb ? 1 : 0; });
    rows.forEach(function (r) { if (sisa <= 0.0005) return; var a = Math.min(sisa, L.num(r.Qty)); L.mutasi(c, { jenis: 'KONSUMSI_PRODUKSI', barang: barang, batch: r.ID_Batch, asal: LOK.PROD, katAsal: kat, qty: a, ref: ref }); sisa = L.r3(sisa - a); });
    L.cek(sisa <= 0.0005, 'STOK_KURANG', 'Material ' + L.nama('M_Barang', barang) + ' di ' + kat + ' kurang ' + L.r3(sisa) + '. Lakukan picking untuk produksi dulu.');
  };

  A['pro.list'] = { m: 'Production Order & Hasil', cache: 1, fn: function (c, p) {
    var rows = db().all('Production_Order').filter(function (x) { return x.Status !== 'Batal'; }).map(function (x) {
      var t = db().get('M_Tahap', x.ID_Tahap) || {}, w = db().get('Work_Order', x.ID_WO) || {}, sebelum = L.prosWO(x.ID_WO).filter(function (y) { return L.num(y.Urutan) === L.num(x.Urutan) - 1; })[0];
      var tertahan = !!sebelum && L.num(sebelum.Qty_Jadi) <= 0 && x.Pengecualian !== 'Y' && x.Status !== 'Selesai';
      return Object.assign({}, x, { Tahap: t.Nama_Tahap, Jenis: t.Jenis, Butuh_QC: t.Butuh_QC, Produk: L.nama('M_Barang', w.ID_Produk), WO_Status: w.Status, tertahan: tertahan, Sisa: Math.max(0, L.r3(L.num(x.Qty_Rencana) - L.num(x.Qty_Jadi) - L.num(x.Qty_Reject))), pct: L.num(x.Qty_Rencana) ? Math.round((L.num(x.Qty_Jadi) + L.num(x.Qty_Reject)) / L.num(x.Qty_Rencana) * 100) : 0 });
    });
    if (p.ID_WO) rows = rows.filter(function (r) { return r.ID_WO === p.ID_WO; }); if (p.aktif) rows = rows.filter(function (r) { return ['Menunggu', 'Berjalan'].indexOf(r.Status) >= 0 && ['Disetujui', 'Berjalan'].indexOf(r.WO_Status) >= 0; });
    var h = L.halaman(rows, p, { cari: ['ID_PRO', 'ID_WO', 'Tahap', 'Produk'], pk: 'ID_PRO', tglKol: 'Tanggal_Mulai', filter: ['ID_Tahap'] }); h.izin = L.huruf(c.u, 'Production Order & Hasil'); return h;
  } };
  A['pro.laporan'] = { m: 'Production Order & Hasil', cache: 1, fn: function (c, p) {
    var rows = db().all('Laporan_Produksi').map(function (r) { var o = db().get('Production_Order', r.ID_PRO) || {}; return Object.assign({}, r, { ID_WO: o.ID_WO, Tahap: L.nama('M_Tahap', o.ID_Tahap, 'Nama_Tahap'), Operator_Nama: L.nama('M_Pengguna', r.Operator, 'Nama') }); });
    if (p.ID_PRO) rows = rows.filter(function (r) { return r.ID_PRO === p.ID_PRO; }); if (c.own) rows = rows.filter(function (r) { return r.Dibuat_Oleh === c.u.email; });
    var h = L.halaman(rows, p, { cari: ['ID_Laporan', 'ID_WO', 'Tahap', 'Mesin', 'Operator_Nama'], pk: 'ID_Laporan', tglKol: 'Tanggal', urut: 'Tanggal' }); h.ringkas = { jadi: rows.reduce(function (a, r) { return a + L.num(r.Qty_Jadi); }, 0), reject: rows.reduce(function (a, r) { return a + L.num(r.Qty_Reject); }, 0) }; return h;
  } };
  A['pro.lapor'] = { m: 'Production Order & Hasil', h: 'C', tulis: 1, fn: function (c, p) {
    var o = L.satu('Production_Order', p.ID_PRO), t = L.satu('M_Tahap', o.ID_Tahap), wo = L.satu('Work_Order', o.ID_WO), f = {};
    L.cek(t.Jenis === 'Internal', 'VALIDATION', 'Tahap ' + t.Nama_Tahap + ' adalah subkontrak. Gunakan menu Subkontrak (kirim/terima).');
    L.cek(['Disetujui', 'Berjalan'].indexOf(wo.Status) >= 0, 'VALIDATION', 'WO ' + wo.ID_WO + ' berstatus ' + wo.Status + '.'); L.cek(['Menunggu', 'Berjalan'].indexOf(o.Status) >= 0, 'FINAL', 'Production Order sudah ' + o.Status + '.');
    var jadi = L.num(p.Qty_Jadi), rej = L.num(p.Qty_Reject); if (jadi < 0) f.Qty_Jadi = 'Tidak boleh negatif'; if (rej < 0) f.Qty_Reject = 'Tidak boleh negatif'; if (!(jadi + rej > 0)) f.Qty_Jadi = 'Isi jumlah jadi atau reject';
    if (rej > 0 && !L.s(p.Alasan_Reject).trim()) f.Alasan_Reject = 'Alasan reject wajib diisi'; ['Tanggal', 'Shift'].forEach(function (k) { if (!L.s(p[k]).trim()) f[k] = 'Wajib diisi'; }); if (!L.s(p.Operator).trim()) f.Operator = 'Wajib diisi'; if (!L.s(p.Mesin).trim()) f.Mesin = 'Wajib diisi';
    if (p.Tanggal && p.Tanggal > L.hariIni()) f.Tanggal = 'Tidak boleh di masa depan'; if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Periksa isian yang bertanda.', f);
    var sisa = L.num(o.Qty_Rencana) - L.num(o.Qty_Jadi) - L.num(o.Qty_Reject); L.cek(jadi + rej <= sisa + 0.0005, 'MELEBIHI_RENCANA', 'Hasil (' + (jadi + rej) + ') melebihi sisa rencana tahap ini (' + L.r3(sisa) + ').', { Qty_Jadi: 'Maks ' + L.r3(sisa) });
    var urut = L.num(o.Urutan), sebelum = L.prosWO(wo.ID_WO).filter(function (y) { return L.num(y.Urutan) === urut - 1; })[0];   // FR-PRD-02
    if (sebelum && o.Pengecualian !== 'Y') L.cek(L.num(sebelum.Qty_Jadi) > 0, 'TAHAP_TERTAHAN', 'Tahap sebelumnya (' + L.nama('M_Tahap', sebelum.ID_Tahap, 'Nama_Tahap') + ') belum melaporkan hasil. Mintakan pengecualian Manajer bila perlu.');
    var lot = L.lotProduk(c, wo), kat = katWip_(t.Nama_Tahap), tuj = L.tujuanSetelah(wo, urut), qc = t.Butuh_QC === 'Y';
    if (urut === L.num((L.prosWO(wo.ID_WO)[0] || {}).Urutan)) {   // tahap pertama: backflush material dari WIP
      L.by('M_BOM', 'ID_Produk', wo.ID_Produk).filter(function (b) { return b.Status === 'Aktif'; }).forEach(function (b) { L.konsumsiWIP(c, b.ID_Barang_Komponen, kat, L.r3((jadi + rej) * L.num(b.Qty_Per_Unit)), wo.ID_WO); });
      if (jadi > 0) L.mutasi(c, { jenis: 'HASIL_PRODUKSI', barang: wo.ID_Produk, batch: lot.ID_Batch, tujuan: qc ? LOK.KAR : tuj.lok, katTujuan: qc ? KAT.KAR : tuj.kat, qty: jadi, ref: o.ID_PRO });
    } else {
      var ada = L.saldoQty(wo.ID_Produk, lot.ID_Batch, LOK.PROD, kat); if (jadi + rej > ada + 0.0005) { var qcp = db().all('QC_Antrean').some(function (q) { return q.Jenis === 'PRODUKSI' && q.Keputusan === 'Menunggu' && L.jsonOr(q.Konteks, {}).wo === wo.ID_WO; }); throw CC.env.galat('TAHAP_TERTAHAN', 'Barang di ' + t.Nama_Tahap + ' hanya ' + L.r3(ada) + ' (butuh ' + (jadi + rej) + ').' + (qcp ? ' Hasil tahap sebelumnya masih menunggu QC.' : ' Tahap sebelumnya belum meneruskan barang.')); }
      if (jadi > 0) L.mutasi(c, { jenis: 'PINDAH_TAHAP', barang: wo.ID_Produk, batch: lot.ID_Batch, asal: LOK.PROD, katAsal: kat, tujuan: qc ? LOK.KAR : tuj.lok, katTujuan: qc ? KAT.KAR : tuj.kat, qty: jadi, ref: o.ID_PRO });
      if (rej > 0) L.mutasi(c, { jenis: 'REJECT_PRODUKSI', barang: wo.ID_Produk, batch: lot.ID_Batch, asal: LOK.PROD, katAsal: kat, tujuan: LOK.KAR, katTujuan: KAT.KAR, qty: rej, ref: o.ID_PRO });   // FR-PRD-04: reject ke karantina
    }
    if (qc && jadi > 0) L.antreQC(c, 'PRODUKSI', o.ID_PRO, wo.ID_Produk, lot.ID_Batch, jadi, { pro: o.ID_PRO, wo: wo.ID_WO, tahap: t.Nama_Tahap, tujuanKat: tuj.kat, tujuanLok: tuj.lok });   // FR-PRD-05
    var lp = L.baru(c, 'Laporan_Produksi', { ID_PRO: o.ID_PRO, Tanggal: p.Tanggal, Shift: p.Shift, Operator: p.Operator, Mesin: p.Mesin, Qty_Jadi: jadi, Qty_Reject: rej, Alasan_Reject: p.Alasan_Reject || '', Catatan: p.Catatan || '', Status: 'Aktif' }, 'LPR');
    var nj = L.r3(L.num(o.Qty_Jadi) + jadi), nr = L.r3(L.num(o.Qty_Reject) + rej), done = nj + nr >= L.num(o.Qty_Rencana) - 0.0005;
    L.ubah(null, 'Production_Order', o.ID_PRO, { Qty_Jadi: nj, Qty_Reject: nr, Status: done ? 'Selesai' : 'Berjalan', Tanggal_Mulai: o.Tanggal_Mulai || p.Tanggal, Tanggal_Selesai: done ? p.Tanggal : '' });
    L.tandaiWOBerjalan(c, wo.ID_WO); c.idRek = o.ID_PRO; return { id: lp.ID_Laporan, selesai: done, qc: qc && jadi > 0 };
  } };
  L.setelahQCProduksi = function (c, k, lolos, tot) {
    var o = db().get('Production_Order', k.pro); if (!o || lolos >= tot) return; var tolak = L.r3(tot - lolos);
    L.ubah(null, 'Production_Order', o.ID_PRO, { Qty_Jadi: Math.max(0, L.r3(L.num(o.Qty_Jadi) - tolak)), Qty_Reject: L.r3(L.num(o.Qty_Reject) + tolak) });
  };
  A['pro.pengecualian'] = { m: 'Production Order & Hasil', peran: ['MGR'], tulis: 1, fn: function (c, p) { var o = L.satu('Production_Order', p.ID_PRO); L.cek(L.s(p.alasan).trim().length >= 5, 'VALIDATION', 'Alasan pengecualian wajib (min. 5 karakter).', { alasan: 'Wajib diisi' }); L.cek(['Menunggu', 'Berjalan'].indexOf(o.Status) >= 0, 'FINAL', 'Order sudah ' + o.Status + '.'); L.ubah(c, 'Production_Order', o.ID_PRO, { Pengecualian: 'Y' }); L.logSistem('PENGECUALIAN_TAHAP', 'Production Order & Hasil', o.ID_PRO, { alasan: p.alasan, oleh: c.u.email }); return { id: o.ID_PRO }; } };

  /* ============================ Subkontrak ============================ */
  function skoRow(s) {
    var wo = db().get('Work_Order', s.ID_WO) || {}, t = db().get('M_Tahap', s.ID_Tahap) || {}, aktif = ['Dikirim', 'Di Vendor', 'Sebagian Kembali'].indexOf(s.Status) >= 0, hari = L.hariIni(), tel = aktif && s.Tenggat_Kembali ? L.selisihHari(hari, s.Tenggat_Kembali) : 0;
    return Object.assign({}, s, { Tahap: t.Nama_Tahap, Vendor: L.nama('M_Vendor_Proses', s.ID_Vendor), Produk: L.nama('M_Barang', wo.ID_Produk), Satuan: L.nama('M_Barang', wo.ID_Produk, 'Satuan'), di_vendor: aktif, hari_terlambat: tel > 0 ? tel : 0, sisa_hari: aktif && s.Tenggat_Kembali ? L.selisihHari(s.Tenggat_Kembali, hari) : null, Qty_Sisa: Math.max(0, L.r3(L.num(s.Qty_Kirim) - L.num(s.Qty_Kembali))), Butuh_QC: t.Butuh_QC });
  }
  A['sko.list'] = { m: 'Subkontrak', cache: 1, fn: function (c, p) {
    var rows = db().all('Subkontrak_Order').filter(function (s) { return s.Status !== 'Batal'; }).map(skoRow); if (p.ID_Vendor) rows = rows.filter(function (r) { return r.ID_Vendor === p.ID_Vendor; }); if (p.vendorAktif) rows = rows.filter(function (r) { return r.di_vendor; }).sort(function (a, b) { return b.hari_terlambat - a.hari_terlambat; });
    var h = L.halaman(rows, p, { cari: ['ID_SKO', 'ID_WO', 'Vendor', 'Tahap', 'Produk'], pk: 'ID_SKO', tglKol: 'Tanggal_Kirim', semua: p.semua }); var all = db().all('Subkontrak_Order').map(skoRow); h.ringkas = { aktif: all.filter(function (r) { return r.di_vendor; }).length, terlambat: all.filter(function (r) { return r.hari_terlambat > 0; }).length, dibuat: all.filter(function (r) { return r.Status === 'Dibuat'; }).length }; h.izin = L.huruf(c.u, 'Subkontrak'); return h;
  } };
  A['sko.atur'] = { m: 'Subkontrak', h: 'U', peran: ['LOG', 'MGR'], tulis: 1, fn: function (c, p) {
    var s = L.satu('Subkontrak_Order', p.ID_SKO); L.cek(s.Status === 'Dibuat', 'FINAL', 'Order sudah ' + s.Status + ' dan tidak dapat diatur ulang.'); var v = L.satu('M_Vendor_Proses', p.ID_Vendor); L.cek(v.Status === 'Aktif', 'VALIDATION', 'Vendor nonaktif.'); L.cek(v.ID_Tahap === s.ID_Tahap, 'VALIDATION', 'Vendor ' + v.Nama + ' tidak melayani tahap ini (FR-SUB-01).', { ID_Vendor: 'Bukan vendor tahap ini' });
    var q = p.Qty_Kirim !== undefined && p.Qty_Kirim !== '' ? L.num(p.Qty_Kirim) : L.num(s.Qty_Kirim); L.cek(q > 0, 'VALIDATION', 'Qty kirim harus > 0.', { Qty_Kirim: '> 0' }); var teng = p.Tenggat_Kembali || L.tambahHari(L.hariIni(), L.num(v.Lead_Time_Hari) || 3); L.cek(teng >= L.hariIni(), 'VALIDATION', 'Tenggat tidak boleh di masa lalu.', { Tenggat_Kembali: 'Masa lalu' });
    L.ubah(c, 'Subkontrak_Order', s.ID_SKO, { ID_Vendor: v.ID_Vendor, Harga_Satuan: L.num(v.Harga_Satuan), Qty_Kirim: q, Tenggat_Kembali: teng }); return { id: s.ID_SKO, tenggat: teng };
  } };
  A['sko.kirim'] = { m: 'Subkontrak', h: 'C', tulis: 1, fn: function (c, p) {   // FR-SUB-02
    var s = L.satu('Subkontrak_Order', p.ID_SKO); L.cek(s.Status === 'Dibuat', 'FINAL', 'Order sudah ' + s.Status + '.'); L.cek(s.ID_Vendor, 'VENDOR_BELUM', 'Pilih vendor dan tenggat dulu (Atur order).'); var wo = L.satu('Work_Order', s.ID_WO), t = L.satu('M_Tahap', s.ID_Tahap), lot = L.lotProduk(c, wo), q = L.num(s.Qty_Kirim);
    L.cek(['Disetujui', 'Berjalan'].indexOf(wo.Status) >= 0, 'VALIDATION', 'WO ' + wo.ID_WO + ' berstatus ' + wo.Status + '.'); var pro = L.prosWO(wo.ID_WO).filter(function (x) { return x.ID_Tahap === s.ID_Tahap; })[0];
    var ada = L.saldoQty(wo.ID_Produk, lot.ID_Batch, LOK.PROD, katWip_(t.Nama_Tahap)); L.cek(ada >= q - 0.0005, 'TAHAP_TERTAHAN', 'Barang di ' + t.Nama_Tahap + ' baru ' + L.r3(ada) + ' (akan dikirim ' + q + '). Tahap sebelumnya belum meneruskan barang.');
    L.mutasi(c, { jenis: 'KIRIM_VENDOR', barang: wo.ID_Produk, batch: lot.ID_Batch, asal: LOK.PROD, katAsal: katWip_(t.Nama_Tahap), tujuan: LOK.VENDOR, katTujuan: katVendor_(t.Nama_Tahap), qty: q, ref: s.ID_SKO });
    var sj = L.baru(c, 'Surat_Jalan_Subkontrak', { ID_SKO: s.ID_SKO, Tanggal: L.hariIni(), Pengirim: p.Pengirim || c.u.nama, Kendaraan: p.Kendaraan || '', PDF_URL: '', Status: 'Terbit' }, PREFIX.SJS);
    L.ubah(c, 'Subkontrak_Order', s.ID_SKO, { Status: 'Dikirim', Tanggal_Kirim: L.hariIni() }); if (pro) L.ubah(null, 'Production_Order', pro.ID_PRO, { Status: 'Berjalan', Tanggal_Mulai: pro.Tanggal_Mulai || L.hariIni() }); L.tandaiWOBerjalan(c, wo.ID_WO);
    var v = db().get('M_Vendor_Proses', s.ID_Vendor) || {}; CC.env.antre([{ ID_Tugas: 'TGS-' + L.uuid8(), Jenis: 'PDF', Event: 'SUB_KIRIM', Tujuan: v.Email || '', Subjek: 'SJ Subkontrak ' + sj.ID_SJS, Payload: JSON.stringify({ tipe: 'SJS', id: sj.ID_SJS }), Status: 'Antri', Percobaan: 0, Waktu: L.waktu(), Respon: '', Ref: sj.ID_SJS }]);
    L.notif('SUB_KIRIM', [{ nama: v.Nama, hp: v.No_WA, email: v.Email }], { id: s.ID_SKO, tahap: t.Nama_Tahap, qty: q, tenggat: s.Tenggat_Kembali }, s.ID_SKO); return { id: s.ID_SKO, sj: sj.ID_SJS };
  } };
  A['sko.konfirmasi'] = { m: 'Subkontrak', h: 'U', tulis: 1, fn: function (c, p) { var s = L.satu('Subkontrak_Order', p.ID_SKO); L.cek(s.Status === 'Dikirim', 'FINAL', 'Hanya order berstatus Dikirim yang dapat dikonfirmasi tiba di vendor.'); L.ubah(c, 'Subkontrak_Order', s.ID_SKO, { Status: 'Di Vendor' }); return { id: s.ID_SKO }; } };
  L.tambahBiayaSubkon = function (c, idSko, qtyBaik) {
    if (!(qtyBaik > 0)) return; var s = db().get('Subkontrak_Order', idSko), b = db().get('Biaya_Subkontrak', idSko), h = L.num(s.Harga_Satuan);
    if (b) { var q = L.r3(L.num(b.Qty_Ditagih) + qtyBaik); db().update('Biaya_Subkontrak', idSko, { Qty_Ditagih: q, Total: Math.round(q * h) }); } else db().insert('Biaya_Subkontrak', [{ ID_SKO: idSko, ID_Vendor: s.ID_Vendor, Qty_Ditagih: qtyBaik, Harga_Satuan: h, Total: Math.round(qtyBaik * h), Status_Tagihan: 'Belum' }]);   // FR-SUB-06: diterima baik × harga satuan
  };
  function selesaikanSko(c, s, wo, t, tutupAlasan) {
    var pro = L.prosWO(wo.ID_WO).filter(function (x) { return x.ID_Tahap === s.ID_Tahap; })[0]; L.ubah(c, 'Subkontrak_Order', s.ID_SKO, { Status: 'Selesai', Alasan_Tutup: tutupAlasan || '' });
    if (pro) { var tsk = L.by('Penerimaan_Subkontrak', 'ID_SKO', s.ID_SKO), baik = tsk.reduce(function (a, x) { return a + L.num(x.Qty_Terima_Baik); }, 0), rj = tsk.reduce(function (a, x) { return a + L.num(x.Qty_Reject); }, 0); L.ubah(null, 'Production_Order', pro.ID_PRO, { Status: 'Selesai', Qty_Jadi: baik, Qty_Reject: rj, Tanggal_Selesai: L.hariIni() }); }
  }
  A['sko.terima'] = { m: 'Subkontrak', h: 'C', tulis: 1, fn: function (c, p) {   // FR-SUB-04/05
    var s = L.satu('Subkontrak_Order', p.ID_SKO); L.cek(['Dikirim', 'Di Vendor', 'Sebagian Kembali'].indexOf(s.Status) >= 0, 'FINAL', 'Order berstatus ' + s.Status + ': tidak ada barang di vendor.');
    var baik = L.num(p.Qty_Baik), rej = L.num(p.Qty_Reject), sus = L.num(p.Qty_Susut), tot = L.r3(baik + rej + sus); L.cek(baik >= 0 && rej >= 0 && sus >= 0 && tot > 0, 'VALIDATION', 'Isi jumlah baik / reject / susut (≥ 0, total > 0).', { Qty_Baik: 'Isi jumlah' }); if (rej > 0) L.cek(L.s(p.Catatan).trim(), 'VALIDATION', 'Catatan wajib bila ada reject.', { Catatan: 'Wajib diisi' });
    var sisa = L.r3(L.num(s.Qty_Kirim) - L.num(s.Qty_Kembali)); L.cek(tot <= sisa + 0.0005, 'MELEBIHI_KIRIM', 'Total terima (' + tot + ') melebihi yang masih di vendor (' + sisa + ').', { Qty_Baik: 'Maks ' + sisa });
    var wo = L.satu('Work_Order', s.ID_WO), t = L.satu('M_Tahap', s.ID_Tahap), lot = L.lotProduk(c, wo), kv = katVendor_(t.Nama_Tahap), tuj = L.tujuanSetelah(wo, L.num((L.prosWO(wo.ID_WO).filter(function (x) { return x.ID_Tahap === s.ID_Tahap; })[0] || {}).Urutan)), qc = t.Butuh_QC === 'Y';
    if (baik > 0) L.mutasi(c, { jenis: 'TERIMA_VENDOR', barang: wo.ID_Produk, batch: lot.ID_Batch, asal: LOK.VENDOR, katAsal: kv, tujuan: qc ? LOK.KAR : tuj.lok, katTujuan: qc ? KAT.KAR : tuj.kat, qty: baik, ref: s.ID_SKO });
    if (rej > 0) L.mutasi(c, { jenis: 'REJECT_VENDOR', barang: wo.ID_Produk, batch: lot.ID_Batch, asal: LOK.VENDOR, katAsal: kv, tujuan: LOK.KAR, katTujuan: KAT.KAR, qty: rej, ref: s.ID_SKO });
    if (sus > 0) L.mutasi(c, { jenis: 'SUSUT_VENDOR', barang: wo.ID_Produk, batch: lot.ID_Batch, asal: LOK.VENDOR, katAsal: kv, qty: sus, ref: s.ID_SKO });
    var tsk = L.baru(c, 'Penerimaan_Subkontrak', { ID_SKO: s.ID_SKO, Tanggal_Terima: L.hariIni(), Qty_Terima_Baik: baik, Qty_Reject: rej, Qty_Susut: sus, Status_QC: qc && baik > 0 ? 'Menunggu' : 'Tidak Perlu', Catatan: p.Catatan || '', Status: 'Aktif' }, PREFIX.TSK);
    if (qc && baik > 0) L.antreQC(c, 'SUBKON', s.ID_SKO, wo.ID_Produk, lot.ID_Batch, baik, { sko: s.ID_SKO, tsk: tsk.ID_TSK, vendor: s.ID_Vendor, tahap: t.Nama_Tahap, tujuanKat: tuj.kat, tujuanLok: tuj.lok }); else L.tambahBiayaSubkon(c, s.ID_SKO, baik);
    var kembali = L.r3(L.num(s.Qty_Kembali) + tot); L.ubah(c, 'Subkontrak_Order', s.ID_SKO, { Qty_Kembali: kembali, Status: 'Sebagian Kembali' }); var selesai = kembali >= L.num(s.Qty_Kirim) - 0.0005;
    if (selesai) selesaikanSko(c, L.satu('Subkontrak_Order', s.ID_SKO), wo, t, ''); else { var pro = L.prosWO(wo.ID_WO).filter(function (x) { return x.ID_Tahap === s.ID_Tahap; })[0]; if (pro) L.ubah(null, 'Production_Order', pro.ID_PRO, { Qty_Jadi: L.r3(L.num(pro.Qty_Jadi) + baik), Qty_Reject: L.r3(L.num(pro.Qty_Reject) + rej) }); }
    return { id: tsk.ID_TSK, selesai: selesai, sisa: Math.max(0, L.r3(L.num(s.Qty_Kirim) - kembali)), qc: qc && baik > 0 };
  } };
  A['sko.tutup'] = { m: 'Subkontrak', h: 'U', peran: ['LOG', 'MGR'], tulis: 1, fn: function (c, p) {   // FR-SUB-05: tutup manual dengan alasan
    var s = L.satu('Subkontrak_Order', p.ID_SKO); L.cek(['Dikirim', 'Di Vendor', 'Sebagian Kembali'].indexOf(s.Status) >= 0, 'FINAL', 'Order tidak sedang di vendor.'); L.cek(L.s(p.alasan).trim().length >= 5, 'VALIDATION', 'Alasan penutupan wajib (min. 5 karakter).', { alasan: 'Wajib diisi' });
    var wo = L.satu('Work_Order', s.ID_WO), t = L.satu('M_Tahap', s.ID_Tahap), lot = L.lotProduk(c, wo), sisa = L.r3(L.num(s.Qty_Kirim) - L.num(s.Qty_Kembali));
    if (sisa > 0) L.mutasi(c, { jenis: 'SUSUT_VENDOR', barang: wo.ID_Produk, batch: lot.ID_Batch, asal: LOK.VENDOR, katAsal: katVendor_(t.Nama_Tahap), qty: sisa, ref: s.ID_SKO });   // sisa tak kembali dihapus dari WIP vendor
    L.ubah(null, 'Subkontrak_Order', s.ID_SKO, { Qty_Kembali: L.num(s.Qty_Kirim) }); selesaikanSko(c, L.satu('Subkontrak_Order', s.ID_SKO), wo, t, p.alasan); return { id: s.ID_SKO, disusutkan: sisa };
  } };
  A['sko.batal'] = { m: 'Subkontrak', h: 'U', peran: ['LOG', 'MGR'], tulis: 1, fn: function (c, p) { var s = L.satu('Subkontrak_Order', p.ID_SKO); L.cek(s.Status === 'Dibuat', 'FINAL', 'Hanya order yang belum dikirim yang dapat dibatalkan.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan wajib diisi.', { alasan: 'Wajib diisi' }); L.ubah(c, 'Subkontrak_Order', s.ID_SKO, { Status: 'Batal', Alasan_Tutup: p.alasan }); return { id: s.ID_SKO }; } };
  A['sko.detail'] = { m: 'Subkontrak', fn: function (c, p) { var s = L.satu('Subkontrak_Order', p.id); return { sko: skoRow(s), sj: L.by('Surat_Jalan_Subkontrak', 'ID_SKO', s.ID_SKO), terima: L.by('Penerimaan_Subkontrak', 'ID_SKO', s.ID_SKO), biaya: db().get('Biaya_Subkontrak', s.ID_SKO), vendorOpsi: db().all('M_Vendor_Proses').filter(function (v) { return v.ID_Tahap === s.ID_Tahap && v.Status === 'Aktif'; }).map(function (v) { return { id: v.ID_Vendor, nama: v.Nama, harga: L.num(v.Harga_Satuan), lead: L.num(v.Lead_Time_Hari) }; }), izin: L.huruf(c.u, 'Subkontrak') }; } };
  A['biaya.list'] = { m: 'Subkontrak', cache: 1, fn: function (c, p) {
    var rows = db().all('Biaya_Subkontrak').map(function (b) { var s = db().get('Subkontrak_Order', b.ID_SKO) || {}; return Object.assign({}, b, { Vendor: L.nama('M_Vendor_Proses', b.ID_Vendor), ID_WO: s.ID_WO, Tahap: L.nama('M_Tahap', s.ID_Tahap, 'Nama_Tahap') }); });
    var h = L.halaman(rows, p, { cari: ['ID_SKO', 'Vendor', 'ID_WO', 'Tahap'], pk: 'ID_SKO', statusKol: 'Status_Tagihan', urut: 'ID_SKO' }); h.ringkas = { belum: rows.filter(function (r) { return r.Status_Tagihan === 'Belum'; }).reduce(function (a, r) { return a + L.num(r.Total); }, 0), diajukan: rows.filter(function (r) { return r.Status_Tagihan === 'Diajukan'; }).reduce(function (a, r) { return a + L.num(r.Total); }, 0), dibayar: rows.filter(function (r) { return r.Status_Tagihan === 'Dibayar'; }).reduce(function (a, r) { return a + L.num(r.Total); }, 0) }; return h;
  } };
  A['biaya.status'] = { m: 'Subkontrak', peran: ['FIN', 'MGR', 'LOG'], tulis: 1, fn: function (c, p) { var b = L.satu('Biaya_Subkontrak', p.ID_SKO); L.cek(['Belum', 'Diajukan', 'Dibayar'].indexOf(p.status) >= 0, 'VALIDATION', 'Status tidak valid.'); db().update('Biaya_Subkontrak', p.ID_SKO, { Status_Tagihan: p.status }); c.idRek = p.ID_SKO; c.lama = { Status_Tagihan: b.Status_Tagihan }; return { id: p.ID_SKO }; } };

  /* Pengingat tenggat vendor H-2 / H-0 / terlambat (FR-SUB-07) — dipanggil trigger harian */
  L.pengingatSubkon = function () {
    var hari = L.hariIni(), n = 0, sudah = {}; db().all('Antrean_Tugas').forEach(function (t) { if (t.Event === 'SUB_TENGGAT' && String(t.Ref).slice(-10) === hari) sudah[t.Ref] = 1; });
    db().all('Subkontrak_Order').filter(function (s) { return ['Dikirim', 'Di Vendor', 'Sebagian Kembali'].indexOf(s.Status) >= 0 && s.Tenggat_Kembali; }).forEach(function (s) {
      var d = L.selisihHari(s.Tenggat_Kembali, hari), ket = d === 2 ? 'tenggat 2 hari lagi (H-2)' : d === 0 ? 'jatuh tempo HARI INI (H-0)' : d < 0 ? 'TERLAMBAT ' + (-d) + ' hari' : ''; if (!ket) return; var ref = s.ID_SKO + '|' + hari; if (sudah[ref]) return;
      var v = db().get('M_Vendor_Proses', s.ID_Vendor) || {}; n += L.notif('SUB_TENGGAT', L.penggunaPeran(['LOG']).concat([{ nama: v.Nama, hp: v.No_WA, email: v.Email }]), { id: s.ID_SKO, vendor: v.Nama, keterangan: ket, tenggat: s.Tenggat_Kembali }, ref);
    }); return n;
  };
})();

/* ===== Logika_Log.gs ===== */
/* ============================================================================
 * Logika_Log.gs — Packing, Delivery Order/Surat Jalan, Jadwal & Rute, Driver, e-POD, Armada (PRD §5.5)
 * Reservasi: stok FG di LOC-STAGING yang sudah masuk DO (belum berangkat) tidak bisa dipakai DO lain.
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
CC.L = CC.L || {};
(function () {
  var L = CC.L, A = CC.A, db = function () { return CC.env.db; };
  var DO_BELUM_BERANGKAT = ['Dikemas', 'Dijadwalkan'];

  L.jadwalDO = function (idDO) { var d = db().get('Delivery_Order', idDO); return d && d.ID_Jadwal ? db().get('Jadwal_Pengiriman', d.ID_Jadwal) : null; };
  L.stagedBebas = function (barang, batch, kecualiDO) {
    var ada = L.saldoQty(barang, batch, LOK.STG, KAT.FG), res = 0;
    db().all('Delivery_Order').forEach(function (d) { if (DO_BELUM_BERANGKAT.indexOf(d.Status) < 0 || d.ID_DO === kecualiDO) return; L.by('DO_Detail', 'ID_DO', d.ID_DO).forEach(function (x) { if (x.ID_Barang === barang && x.ID_Batch === batch) res += L.num(x.Qty); }); });
    return L.r3(ada - res);
  };
  L.targetKirimWO = function (idWO) { var t = ''; L.by('WO_PO_Link', 'ID_WO', idWO).forEach(function (l) { var po = db().get('PO_Pelanggan', l.ID_PO_Pelanggan); if (po && po.Tanggal_Kirim_Diminta && (!t || po.Tanggal_Kirim_Diminta < t)) t = po.Tanggal_Kirim_Diminta; }); return t; };

  /* ---------- Packing → DO (FR-WH-07, FR-LOG-01) ---------- */
  A['packing.siap'] = { m: 'Putaway/Picking/Packing', cache: 1, fn: function (c, p) {
    var rows = db().all('Saldo_Stok').filter(function (r) { return r.Kategori_Stok === KAT.FG && r.ID_Lokasi === LOK.STG && L.num(r.Qty) > 0; }).map(function (r) { var b = db().get('Batch_Lot', r.ID_Batch) || {}; return { ID_Barang: r.ID_Barang, Nama: L.nama('M_Barang', r.ID_Barang), Satuan: L.nama('M_Barang', r.ID_Barang, 'Satuan'), ID_Batch: r.ID_Batch, ID_WO: b.Ref, Staged: L.num(r.Qty), Bebas: L.stagedBebas(r.ID_Barang, r.ID_Batch) }; }).filter(function (r) { return r.Bebas > 0; });
    if (p.ID_WO) rows = rows.filter(function (r) { return r.ID_WO === p.ID_WO; }); return { siap: rows };
  } };
  A['packing.simpan'] = { m: 'Putaway/Picking/Packing', h: 'C', tulis: 1, fn: function (c, p) {
    var wo = L.satu('Work_Order', p.ID_WO), items = p.items || [], f = {}; L.cek(items.length, 'VALIDATION', 'Pilih barang yang dikemas.'); L.cek(L.s(p.Kemasan).trim(), 'VALIDATION', 'Isi jenis/jumlah kemasan (mis. "3 palet, 12 dus").', { Kemasan: 'Wajib diisi' });
    var link = L.by('WO_PO_Link', 'ID_WO', wo.ID_WO)[0], po = link && db().get('PO_Pelanggan', link.ID_PO_Pelanggan), plg = p.ID_Pelanggan || (po && po.ID_Pelanggan); L.cek(plg && db().get('M_Pelanggan', plg), 'VALIDATION', 'Pelanggan tidak ditemukan untuk WO ini.'); var pl = db().get('M_Pelanggan', plg), pakai = {};
    items.forEach(function (i, n) { var b = db().get('Batch_Lot', i.ID_Batch); if (!b || b.Status_QC !== 'Release') { f['i' + n] = 'Batch ' + i.ID_Batch + ' tidak Release'; return; } var q = L.num(i.Qty), k = i.ID_Barang + '|' + i.ID_Batch; pakai[k] = (pakai[k] || 0) + q; var bebas = L.stagedBebas(i.ID_Barang, i.ID_Batch); if (!(q > 0)) f['i' + n] = 'Qty harus > 0'; else if (pakai[k] > bebas + 0.0005) f['i' + n] = L.nama('M_Barang', i.ID_Barang) + ': hanya ' + bebas + ' siap kirim (hasil picking pengiriman).'; });
    if (Object.keys(f).length) throw CC.env.galat('VALIDATION', Object.keys(f).map(function (k) { return f[k]; })[0], f);
    var d = L.baru(c, 'Delivery_Order', { ID_WO: wo.ID_WO, ID_Pelanggan: plg, Tanggal: L.hariIni(), Alamat_Kirim: p.Alamat_Kirim || pl.Alamat_Kirim, Kemasan: p.Kemasan, PDF_URL: '', Revisi: 0, Status: 'Dikemas' }, PREFIX.DO);
    items.forEach(function (i) { db().insert('DO_Detail', [{ ID_DOD: 'DOD-' + L.uuid8(), ID_DO: d.ID_DO, ID_Barang: i.ID_Barang, ID_Batch: i.ID_Batch, Qty: L.num(i.Qty) }]); });
    db().tambah('Tracking_Status', [{ ID_Track: 'TRK-' + L.uuid8(), ID_DO: d.ID_DO, Waktu: L.waktu(), Status: 'Dikemas', Pelaku: c.u.email, Catatan: p.Kemasan }]);
    CC.env.antre([{ ID_Tugas: 'TGS-' + L.uuid8(), Jenis: 'PDF', Event: 'DO_PDF', Tujuan: '', Subjek: 'Surat Jalan ' + d.ID_DO, Payload: JSON.stringify({ tipe: 'DO', id: d.ID_DO }), Status: 'Antri', Percobaan: 0, Waktu: L.waktu(), Respon: '', Ref: d.ID_DO }]); return { id: d.ID_DO };
  } };
  function doRow(d) {
    var det = L.by('DO_Detail', 'ID_DO', d.ID_DO), j = d.ID_Jadwal ? db().get('Jadwal_Pengiriman', d.ID_Jadwal) : null, ep = L.by('e_POD', 'ID_DO', d.ID_DO)[0], tgt = L.targetKirimWO(d.ID_WO), plg = db().get('M_Pelanggan', d.ID_Pelanggan) || {};
    return Object.assign({}, d, { Pelanggan: plg.Nama, Kontak: plg.Kontak, WA: plg.No_WA, jml_item: det.length, total_qty: L.r3(det.reduce(function (a, x) { return a + L.num(x.Qty); }, 0)), Driver: j ? L.nama('M_Pengguna', j.ID_Driver, 'Nama') : '', Armada: j ? L.nama('M_Armada', j.ID_Armada, 'Plat_Nomor') : '', Tgl_Jadwal: j ? j.Tanggal : '', ada_epod: !!ep, Target_Kirim: tgt, tepat_waktu: d.Status === 'Terkirim' && tgt ? String(d.Tgl_Terkirim).slice(0, 10) <= tgt : null });
  }
  function doDetailRows(id) { return L.by('DO_Detail', 'ID_DO', id).map(function (x) { return { ID_Barang: x.ID_Barang, Nama: L.nama('M_Barang', x.ID_Barang), Satuan: L.nama('M_Barang', x.ID_Barang, 'Satuan'), ID_Batch: x.ID_Batch, Qty: L.num(x.Qty) }; }); }
  A['do.list'] = { m: 'DO / Surat Jalan', cache: 1, fn: function (c, p) {
    var rows = db().all('Delivery_Order').map(doRow); if (c.own) rows = rows.filter(function (d) { var j = L.jadwalDO(d.ID_DO); return j && j.ID_Driver === c.u.email; });
    var h = L.halaman(rows, p, { cari: ['ID_DO', 'ID_WO', 'Pelanggan', 'Alamat_Kirim'], pk: 'ID_DO', tglKol: 'Tanggal' }); h.izin = L.huruf(c.u, 'DO / Surat Jalan'); h.belumJadwal = db().all('Delivery_Order').filter(function (d) { return d.Status === 'Dikemas'; }).length; return h;
  } };
  A['do.detail'] = { m: 'DO / Surat Jalan', fn: function (c, p) {
    var d = L.satu('Delivery_Order', p.id); if (c.own) { var j = L.jadwalDO(d.ID_DO); L.cek(j && j.ID_Driver === c.u.email, 'FORBIDDEN', 'Pengiriman ini bukan tugas Anda.'); }
    return { do: doRow(d), items: doDetailRows(d.ID_DO), tracking: db().all('Tracking_Status').filter(function (t) { return t.ID_DO === d.ID_DO; }).sort(function (a, b) { return a.Waktu < b.Waktu ? -1 : 1; }), epod: L.by('e_POD', 'ID_DO', d.ID_DO)[0] || null, izin: L.huruf(c.u, 'DO / Surat Jalan') };
  } };
  A['do.batal'] = { m: 'DO / Surat Jalan', h: 'U', tulis: 1, fn: function (c, p) {
    var d = L.satu('Delivery_Order', p.id); L.cek(DO_BELUM_BERANGKAT.indexOf(d.Status) >= 0, 'FINAL', 'DO ' + d.Status + ' tidak dapat dibatalkan (dokumen final).'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan pembatalan wajib diisi.', { alasan: 'Wajib diisi' });
    if (d.ID_Jadwal) { L.by('Rute', 'ID_Jadwal', d.ID_Jadwal).forEach(function (r) { if (r.ID_DO === d.ID_DO) db().update('Rute', r.ID_Rute, { ID_DO: '~batal' }); }); var j = db().get('Jadwal_Pengiriman', d.ID_Jadwal); if (j) db().update('Jadwal_Pengiriman', j.ID_Jadwal, { Daftar_DO: L.s(j.Daftar_DO).split(',').filter(function (x) { return x && x !== d.ID_DO; }).join(',') }); }
    L.ubah(c, 'Delivery_Order', d.ID_DO, { Status: 'Batal', Alasan_Batal: p.alasan, ID_Jadwal: '' }); db().tambah('Tracking_Status', [{ ID_Track: 'TRK-' + L.uuid8(), ID_DO: d.ID_DO, Waktu: L.waktu(), Status: 'Batal', Pelaku: c.u.email, Catatan: p.alasan }]); return { id: d.ID_DO };
  } };
  A['do.revisi'] = { m: 'DO / Surat Jalan', h: 'C', tulis: 1, fn: function (c, p) {   // aturan #5
    var d = L.satu('Delivery_Order', p.id); L.cek(['Dikemas', 'Dijadwalkan', 'Batal'].indexOf(d.Status) >= 0, 'FINAL', 'DO ' + d.Status + ' tidak dapat direvisi.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan revisi wajib diisi.', { alasan: 'Wajib diisi' });
    var dasar = d.ID_DO.replace(/-R\d+$/, ''), rev = L.num(d.Revisi) + 1, idB = dasar + '-R' + rev; L.cek(!db().get('Delivery_Order', idB), 'DUPLIKAT', 'Revisi sudah ada.');
    if (d.Status !== 'Batal') A['do.batal'].fn(c, { id: d.ID_DO, alasan: 'Direvisi → ' + idB + ': ' + p.alasan });
    L.baru(c, 'Delivery_Order', { ID_DO: idB, ID_WO: d.ID_WO, ID_Pelanggan: d.ID_Pelanggan, Tanggal: L.hariIni(), Alamat_Kirim: p.Alamat_Kirim || d.Alamat_Kirim, Kemasan: p.Kemasan || d.Kemasan, Revisi: rev, Status: 'Dikemas' });
    L.by('DO_Detail', 'ID_DO', d.ID_DO).forEach(function (x) { db().insert('DO_Detail', [{ ID_DOD: 'DOD-' + L.uuid8(), ID_DO: idB, ID_Barang: x.ID_Barang, ID_Batch: x.ID_Batch, Qty: x.Qty }]); });
    CC.env.antre([{ ID_Tugas: 'TGS-' + L.uuid8(), Jenis: 'PDF', Event: 'DO_PDF', Tujuan: '', Subjek: 'Surat Jalan ' + idB, Payload: JSON.stringify({ tipe: 'DO', id: idB }), Status: 'Antri', Percobaan: 0, Waktu: L.waktu(), Respon: '', Ref: idB }]); c.idRek = idB; return { id: idB };
  } };

  /* ---------- Jadwal & Rute (FR-LOG-02/03) ---------- */
  function menit(t) { var m = String(t || '08:00').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : 480; }
  A['jadwal.list'] = { m: 'Jadwal & Rute', cache: 1, fn: function (c, p) {
    var rows = db().all('Jadwal_Pengiriman').map(function (j) { var dos = L.s(j.Daftar_DO).split(',').filter(Boolean).map(function (id) { return db().get('Delivery_Order', id); }).filter(Boolean); return Object.assign({}, j, { Armada: L.nama('M_Armada', j.ID_Armada, 'Plat_Nomor'), Driver: L.nama('M_Pengguna', j.ID_Driver, 'Nama'), n_do: dos.length, selesai: dos.filter(function (d) { return ['Terkirim', 'Gagal'].indexOf(d.Status) >= 0; }).length, status_jadwal: !dos.length ? 'Kosong' : dos.every(function (d) { return ['Terkirim', 'Gagal'].indexOf(d.Status) >= 0; }) ? 'Selesai' : dos.some(function (d) { return d.Status === 'Dalam Perjalanan'; }) ? 'Berjalan' : 'Terjadwal' }); });
    if (c.own) rows = rows.filter(function (j) { return j.ID_Driver === c.u.email; }); var h = L.halaman(rows, p, { cari: ['ID_Jadwal', 'Armada', 'Driver'], pk: 'ID_Jadwal', tglKol: 'Tanggal', urut: 'Tanggal', statusKol: 'status_jadwal' }); h.izin = L.huruf(c.u, 'Jadwal & Rute'); return h;
  } };
  A['jadwal.detail'] = { m: 'Jadwal & Rute', fn: function (c, p) {
    var j = L.satu('Jadwal_Pengiriman', p.id); if (c.own) L.cek(j.ID_Driver === c.u.email, 'FORBIDDEN', 'Jadwal ini bukan tugas Anda.');
    return { jadwal: Object.assign({}, j, { Armada: L.nama('M_Armada', j.ID_Armada, 'Plat_Nomor'), Driver: L.nama('M_Pengguna', j.ID_Driver, 'Nama') }), rute: L.by('Rute', 'ID_Jadwal', j.ID_Jadwal).filter(function (r) { return r.ID_DO !== '~batal'; }).sort(function (a, b) { return L.num(a.Urutan_Stop) - L.num(b.Urutan_Stop); }).map(function (r) { return Object.assign({}, r, { do: doRow(db().get('Delivery_Order', r.ID_DO)) }); }) };
  } };
  A['jadwal.buat'] = { m: 'Jadwal & Rute', h: 'C', tulis: 1, fn: function (c, p) {
    var f = {}, dos = p.rute || []; if (!p.Tanggal) f.Tanggal = 'Wajib diisi'; if (!db().get('M_Armada', p.ID_Armada)) f.ID_Armada = 'Pilih armada'; var dr = db().get('M_Pengguna', p.ID_Driver); if (!dr || dr.Status_Aktif !== 'Ya' || String(dr.Peran).split(',').indexOf('DRV') < 0) f.ID_Driver = 'Pilih pengguna berperan DRV (aktif)'; if (!dos.length) f.rute = 'Pilih minimal satu DO';
    if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Periksa isian yang bertanda.', f); L.cek(p.Tanggal >= L.hariIni(), 'VALIDATION', 'Tanggal jadwal tidak boleh di masa lalu.', { Tanggal: 'Masa lalu' });
    var mulai = menit(p.Estimasi_Berangkat), armada = db().get('M_Armada', p.ID_Armada); L.cek(armada.Status === 'Aktif', 'VALIDATION', 'Armada nonaktif.');
    db().all('Jadwal_Pengiriman').forEach(function (j) {   // tidak boleh ganda (FR-LOG-03): perjalanan dianggap 4 jam
      if (j.Tanggal !== p.Tanggal || j.Status === 'Batal' || Math.abs(menit(j.Estimasi_Berangkat) - mulai) >= 240) return; var aktif = L.s(j.Daftar_DO).split(',').filter(Boolean).some(function (id) { var d = db().get('Delivery_Order', id); return d && ['Terkirim', 'Gagal', 'Batal'].indexOf(d.Status) < 0; }); if (!aktif) return;
      L.cek(j.ID_Armada !== p.ID_Armada, 'ARMADA_GANDA', 'Armada ' + armada.Plat_Nomor + ' sudah terjadwal pada ' + j.Tanggal + ' ' + (j.Estimasi_Berangkat || '') + ' (' + j.ID_Jadwal + ').'); L.cek(j.ID_Driver !== p.ID_Driver, 'DRIVER_GANDA', 'Driver ' + dr.Nama + ' sudah terjadwal pada waktu yang berdekatan (' + j.ID_Jadwal + ').');
    });
    var muat = 0, seen = {}; dos.forEach(function (id) { var d = L.satu('Delivery_Order', id); L.cek(d.Status === 'Dikemas', 'VALIDATION', id + ' berstatus ' + d.Status + ' — hanya DO Dikemas yang dapat dijadwalkan.'); L.cek(!seen[id], 'VALIDATION', id + ' dobel di rute.'); seen[id] = 1; L.by('DO_Detail', 'ID_DO', id).forEach(function (x) { muat += L.num(x.Qty); }); });
    var peringatan = []; if (L.num(armada.Kapasitas) > 0 && muat > L.num(armada.Kapasitas)) peringatan.push('Muatan ' + muat + ' melebihi kapasitas armada ' + armada.Kapasitas + '.');
    var j = L.baru(c, 'Jadwal_Pengiriman', { Tanggal: p.Tanggal, ID_Armada: p.ID_Armada, ID_Driver: p.ID_Driver, Daftar_DO: dos.join(','), Estimasi_Berangkat: p.Estimasi_Berangkat || '08:00', Status: 'Aktif' }, PREFIX.JDW);
    dos.forEach(function (id, i) { var est = (p.estimasiTiba || {})[id] || ''; db().insert('Rute', [{ ID_Rute: 'RUT-' + L.uuid8(), ID_Jadwal: j.ID_Jadwal, Urutan_Stop: i + 1, ID_DO: id, Estimasi_Tiba: est }]); L.ubah(null, 'Delivery_Order', id, { Status: 'Dijadwalkan', ID_Jadwal: j.ID_Jadwal }); db().tambah('Tracking_Status', [{ ID_Track: 'TRK-' + L.uuid8(), ID_DO: id, Waktu: L.waktu(), Status: 'Dijadwalkan', Pelaku: c.u.email, Catatan: j.ID_Jadwal + ' stop ' + (i + 1) }]); });
    return { id: j.ID_Jadwal, muatan: muat, peringatan: peringatan };
  } };
  A['jadwal.batal'] = { m: 'Jadwal & Rute', h: 'U', tulis: 1, fn: function (c, p) {
    var j = L.satu('Jadwal_Pengiriman', p.id), dos = L.s(j.Daftar_DO).split(',').filter(Boolean); L.cek(!dos.some(function (id) { return ['Dalam Perjalanan', 'Terkirim', 'Gagal'].indexOf((db().get('Delivery_Order', id) || {}).Status) >= 0; }), 'FINAL', 'Sudah ada DO yang berangkat/selesai. Jadwal tidak dapat dibatalkan.');
    dos.forEach(function (id) { L.ubah(null, 'Delivery_Order', id, { Status: 'Dikemas', ID_Jadwal: '' }); }); L.by('Rute', 'ID_Jadwal', j.ID_Jadwal).forEach(function (r) { db().update('Rute', r.ID_Rute, { ID_DO: '~batal' }); }); L.ubah(c, 'Jadwal_Pengiriman', j.ID_Jadwal, { Status: 'Batal', Daftar_DO: '' }); return { id: j.ID_Jadwal };
  } };

  /* ---------- Mode Driver & e-POD (FR-LOG-04..07) ---------- */
  A['drv.tugas'] = { m: 'Status Pengiriman & e-POD', cache: 1, fn: function (c, p) {
    var hari = p.tanggal || L.hariIni(), out = []; db().all('Jadwal_Pengiriman').forEach(function (j) {
      if (j.Status === 'Batal' || (c.own && j.ID_Driver !== c.u.email) || (p.semuaTgl ? false : j.Tanggal !== hari)) return;
      L.by('Rute', 'ID_Jadwal', j.ID_Jadwal).filter(function (r) { return r.ID_DO !== '~batal'; }).sort(function (a, b) { return L.num(a.Urutan_Stop) - L.num(b.Urutan_Stop); }).forEach(function (r) { var d = db().get('Delivery_Order', r.ID_DO); if (!d) return; out.push(Object.assign({ stop: L.num(r.Urutan_Stop), ID_Jadwal: j.ID_Jadwal, Armada: L.nama('M_Armada', j.ID_Armada, 'Plat_Nomor'), Estimasi_Berangkat: j.Estimasi_Berangkat, Estimasi_Tiba: r.Estimasi_Tiba, muatan: doDetailRows(d.ID_DO) }, doRow(d))); });
    });
    var ep = db().all('DO_Detail').length; return { tugas: out, ringkas: { total: out.length, selesai: out.filter(function (x) { return x.Status === 'Terkirim'; }).length, sisa: out.filter(function (x) { return ['Terkirim', 'Gagal'].indexOf(x.Status) < 0; }).length, epodBelum: out.filter(function (x) { return x.Status === 'Dalam Perjalanan' && !x.ada_epod; }).length } };
  } };
  function cekTugasDriver(c, d) { if (c.own) { var j = L.jadwalDO(d.ID_DO); L.cek(j && j.ID_Driver === c.u.email, 'FORBIDDEN', 'Pengiriman ini bukan tugas Anda.'); } }
  A['drv.status'] = { m: 'Status Pengiriman & e-POD', h: 'C', tulis: 1, fn: function (c, p) {
    var d = L.satu('Delivery_Order', p.ID_DO); cekTugasDriver(c, d); var plg = db().get('M_Pelanggan', d.ID_Pelanggan) || {}, aksi = p.status, cat = p.catatan || '';
    function lacak(st) { db().tambah('Tracking_Status', [{ ID_Track: 'TRK-' + L.uuid8(), ID_DO: d.ID_DO, Waktu: L.waktu(), Status: st, Pelaku: c.u.email, Catatan: cat }]); }
    if (aksi === 'Berangkat') {
      L.cek(d.Status === 'Dijadwalkan', 'STATUS_SALAH', 'DO berstatus ' + d.Status + '. Hanya DO Dijadwalkan yang dapat berangkat.');
      L.by('DO_Detail', 'ID_DO', d.ID_DO).forEach(function (x) { L.cek(L.batchOk(x.ID_Batch), 'BATCH_HOLD', 'Batch ' + x.ID_Batch + ' bukan Release — tidak boleh dikirim.'); L.mutasi(c, { jenis: 'KIRIM_PELANGGAN', barang: x.ID_Barang, batch: x.ID_Batch, asal: LOK.STG, katAsal: KAT.FG, qty: L.num(x.Qty), ref: d.ID_DO }); });
      L.ubah(c, 'Delivery_Order', d.ID_DO, { Status: 'Dalam Perjalanan' }); lacak('Dalam Perjalanan'); L.notif('DO_BERANGKAT', [{ nama: plg.Nama, hp: plg.No_WA, email: plg.Email }], { id: d.ID_DO }, d.ID_DO);
    } else if (aksi === 'Tiba') { L.cek(d.Status === 'Dalam Perjalanan', 'STATUS_SALAH', 'DO belum berangkat.'); lacak('Tiba di tujuan'); }
    else if (aksi === 'Gagal') {
      L.cek(d.Status === 'Dalam Perjalanan', 'STATUS_SALAH', 'Hanya DO dalam perjalanan yang dapat dinyatakan gagal.'); L.cek(L.s(p.alasan).trim().length >= 3, 'VALIDATION', 'Alasan gagal wajib diisi.', { alasan: 'Wajib diisi' }); cat = p.alasan;
      L.by('DO_Detail', 'ID_DO', d.ID_DO).forEach(function (x) { L.mutasi(c, { jenis: 'RETUR_GAGAL_KIRIM', barang: x.ID_Barang, batch: x.ID_Batch, tujuan: LOK.STG, katTujuan: KAT.FG, qty: L.num(x.Qty), ref: d.ID_DO }); });
      L.ubah(c, 'Delivery_Order', d.ID_DO, { Status: 'Gagal', Alasan_Gagal: p.alasan }); lacak('Gagal'); 
    } else throw CC.env.galat('VALIDATION', 'Status tidak valid (Berangkat / Tiba / Gagal).');
    c.idRek = d.ID_DO; return { id: d.ID_DO, status: db().get('Delivery_Order', d.ID_DO).Status };
  } };
  A['epod.kirim'] = { m: 'Status Pengiriman & e-POD', h: 'C', tulis: 1,
    pra: function (c, p) {   // simpan berkas ke Drive SEBELUM mengunci (tidak ada I/O lambat dalam lock)
      var B = 700000; ['foto', 'ttd'].forEach(function (k) { if (p[k] && p[k].b64) { if (p[k].b64.length > B) throw CC.env.galat('PAYLOAD_BESAR', 'Gambar ' + (k === 'foto' ? 'foto' : 'tanda tangan') + ' terlalu besar (' + Math.round(p[k].b64.length / 1370) + ' KB). Kompres < 300 KB.'); } });
      if (CC.env.simpanBerkas && p.foto && p.foto.b64) { p.Foto_URL = CC.env.simpanBerkas('e_POD', { nama: p.ID_DO + '_foto.jpg', mime: p.foto.mime || 'image/jpeg', b64: p.foto.b64 }); p.fotoAda = 1; }
      if (CC.env.simpanBerkas && p.ttd && p.ttd.b64) { p.Tanda_Tangan_URL = CC.env.simpanBerkas('e_POD', { nama: p.ID_DO + '_ttd.png', mime: 'image/png', b64: p.ttd.b64 }); p.ttdAda = 1; }
      delete p.foto; delete p.ttd; return p;
    },
    fn: function (c, p) {
      var d = L.satu('Delivery_Order', p.ID_DO); cekTugasDriver(c, d); L.cek(d.Status === 'Dalam Perjalanan', 'STATUS_SALAH', 'e-POD hanya untuk DO yang sedang dalam perjalanan (status sekarang: ' + d.Status + ').'); L.cek(!L.by('e_POD', 'ID_DO', d.ID_DO).length, 'DUPLIKAT', 'e-POD sudah ada untuk DO ini.');
      var f = {}; if (!L.s(p.Nama_Penerima).trim()) f.Nama_Penerima = 'Wajib diisi'; if (!p.Foto_URL) f.foto = 'Foto bukti wajib'; if (!p.Tanda_Tangan_URL) f.ttd = 'Tanda tangan penerima wajib'; if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Lengkapi e-POD: nama penerima, foto, dan tanda tangan.', f);
      var plg = db().get('M_Pelanggan', d.ID_Pelanggan) || {}; db().insert('e_POD', [{ ID_POD: 'POD-' + L.uuid8(), ID_DO: d.ID_DO, Waktu: L.waktu(), Nama_Penerima: p.Nama_Penerima, Foto_URL: p.Foto_URL, Tanda_Tangan_URL: p.Tanda_Tangan_URL, Catatan: p.Catatan || '' }]);
      L.ubah(c, 'Delivery_Order', d.ID_DO, { Status: 'Terkirim', Tgl_Terkirim: L.waktu() }); db().tambah('Tracking_Status', [{ ID_Track: 'TRK-' + L.uuid8(), ID_DO: d.ID_DO, Waktu: L.waktu(), Status: 'Terkirim', Pelaku: c.u.email, Catatan: 'Diterima ' + p.Nama_Penerima }]);
      L.notif('DO_TERKIRIM', [{ nama: plg.Nama, hp: plg.No_WA, email: plg.Email }], { id: d.ID_DO, penerima: p.Nama_Penerima }, d.ID_DO);
      var wo = db().get('Work_Order', d.ID_WO); if (wo && ['Disetujui', 'Berjalan'].indexOf(wo.Status) >= 0) { var terkirim = 0; L.by('Delivery_Order', 'ID_WO', wo.ID_WO).forEach(function (x) { if (x.Status === 'Terkirim' || x.ID_DO === d.ID_DO) L.by('DO_Detail', 'ID_DO', x.ID_DO).forEach(function (y) { if (y.ID_Barang === wo.ID_Produk) terkirim += L.num(y.Qty); }); }); if (terkirim >= L.num(wo.Qty) - 0.0005) L.ubah(null, 'Work_Order', wo.ID_WO, { Status: 'Selesai' }); }
      c.idRek = d.ID_DO; return { id: d.ID_DO };
    } };
  A['epod.list'] = { m: 'Status Pengiriman & e-POD', cache: 1, fn: function (c, p) {   // FR-LOG-07: bukti untuk Finance/Admin
    var rows = db().all('Delivery_Order').filter(function (d) { return ['Dalam Perjalanan', 'Terkirim'].indexOf(d.Status) >= 0; }).map(function (d) { var e = L.by('e_POD', 'ID_DO', d.ID_DO)[0] || {}; return Object.assign(doRow(d), { Nama_Penerima: e.Nama_Penerima || '', Foto_URL: e.Foto_URL || '', Tanda_Tangan_URL: e.Tanda_Tangan_URL || '', Waktu_POD: e.Waktu || '', jam_epod: e.Waktu && d.Tgl_Terkirim ? Math.round((L.tglMs(String(e.Waktu).slice(0, 10)) - L.tglMs(String(d.Tgl_Terkirim).slice(0, 10))) / 36e5) : null }); });
    if (c.own) rows = rows.filter(function (r) { var j = L.jadwalDO(r.ID_DO); return j && j.ID_Driver === c.u.email; }); if (p.tanpa) rows = rows.filter(function (r) { return !r.ada_epod; }); return L.halaman(rows, p, { cari: ['ID_DO', 'ID_WO', 'Pelanggan', 'Nama_Penerima'], pk: 'ID_DO', tglKol: 'Tanggal' });
  } };

  /* ---------- Armada & biaya (FR-LOG-09) ---------- */
  A['armada.list'] = { m: 'Armada & Biaya', cache: 1, fn: function (c, p) {
    var hari = L.hariIni(), rows = db().all('M_Armada').map(function (a) { var b = L.by('Biaya_Armada', 'ID_Armada', a.ID_Armada), s = a.Tanggal_Servis_Berikut; return Object.assign({}, a, { total_biaya: b.reduce(function (x, y) { return x + L.num(y.Jumlah); }, 0), servis_hari: s ? L.selisihHari(s, hari) : null, servis_dekat: !!s && L.selisihHari(s, hari) <= 14 }); });
    var h = L.halaman(rows, p, { cari: ['ID_Armada', 'Plat_Nomor', 'Jenis'], pk: 'ID_Armada', urut: 'Plat_Nomor' }); h.izin = L.huruf(c.u, 'Armada & Biaya'); return h;
  } };
  A['biaya.armada.list'] = { m: 'Armada & Biaya', cache: 1, fn: function (c, p) { var rows = db().all('Biaya_Armada').map(function (b) { return Object.assign({}, b, { Plat: L.nama('M_Armada', b.ID_Armada, 'Plat_Nomor') }); }); if (p.ID_Armada) rows = rows.filter(function (r) { return r.ID_Armada === p.ID_Armada; }); if (p.jenis) rows = rows.filter(function (r) { return r.Jenis_Biaya === p.jenis; }); var h = L.halaman(rows, p, { cari: ['Plat', 'Jenis_Biaya', 'Ref'], pk: 'ID_BA', tglKol: 'Tanggal', urut: 'Tanggal' }); h.total = h.total; h.jumlah = rows.reduce(function (a, r) { return a + L.num(r.Jumlah); }, 0); return h; } };
  A['biaya.armada.simpan'] = { m: 'Armada & Biaya', h: 'C', tulis: 1, fn: function (c, p) {
    var f = {}; if (!db().get('M_Armada', p.ID_Armada)) f.ID_Armada = 'Pilih armada'; if (['BBM', 'Servis', 'Tol', 'Lain'].indexOf(p.Jenis_Biaya) < 0) f.Jenis_Biaya = 'BBM / Servis / Tol / Lain'; if (!(L.num(p.Jumlah) > 0)) f.Jumlah = 'Harus > 0'; if (!p.Tanggal) f.Tanggal = 'Wajib diisi'; if (Object.keys(f).length) throw CC.env.galat('VALIDATION', 'Periksa isian yang bertanda.', f);
    var b = L.baru(c, 'Biaya_Armada', { ID_Armada: p.ID_Armada, Tanggal: p.Tanggal, Jenis_Biaya: p.Jenis_Biaya, Jumlah: L.num(p.Jumlah), Ref: p.Ref || '' }, 'BYA'); if (p.Jenis_Biaya === 'Servis' && p.servisBerikut) L.ubah(null, 'M_Armada', p.ID_Armada, { Tanggal_Servis_Berikut: p.servisBerikut }); return { id: b.ID_BA };
  } };
  L.pengingatArmada = function () { var hari = L.hariIni(), n = 0; db().all('M_Armada').forEach(function (a) { if (a.Status === 'Aktif' && a.Tanggal_Servis_Berikut) { var d = L.selisihHari(a.Tanggal_Servis_Berikut, hari); if (d === 7 || d === 1 || d === 0) n += L.notif('SERVIS_ARMADA', L.penggunaPeran(['LOG']), { plat: a.Plat_Nomor, tanggal: a.Tanggal_Servis_Berikut }, a.ID_Armada + '|' + hari); } }); return n; };
})();

/* ===== Logika_Lap.gs ===== */
/* ============================================================================
 * Logika_Lap.gs — Dasbor per peran (PRD §7.6), Laporan & KPI (§5.8)
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
CC.L = CC.L || {};
(function () {
  var L = CC.L, A = CC.A, db = function () { return CC.env.db; };
  var WARNA = ['kuning', 'biru', 'hijau', 'merah'];
  var KELUAR = ['PICKING_PRODUKSI', 'KONSUMSI_PRODUKSI', 'KIRIM_PELANGGAN', 'PICKING_KIRIM', 'KIRIM_VENDOR', 'RETUR_KONSINYASI'];

  L.nilaiPersediaan = function () {   // nilai milik perusahaan: tanpa KONSINYASI & tanpa batch konsinyasi di karantina (aturan #7)
    var t = 0; db().all('Saldo_Stok').forEach(function (r) { if (r.Kategori_Stok === KAT.KON) return; var b = r.ID_Batch ? db().get('Batch_Lot', r.ID_Batch) : null; if (b && b.Kepemilikan === 'Konsinyasi' && r.Kategori_Stok === KAT.KAR) return; t += L.num(r.Qty) * (b && b.Kepemilikan === 'Konsinyasi' ? L.hargaKonsi(b.ID_Batch) : L.harga(r.ID_Barang)); }); return Math.round(t);
  };
  function milik(kat, batch) { if (!kat || kat === KAT.KON) return false; var b = batch ? db().get('Batch_Lot', batch) : null; return !(b && b.Kepemilikan === 'Konsinyasi' && kat === KAT.KAR); }
  L.trenNilai = function (hari) {   // hitung mundur dari nilai sekarang memakai mutasi
    var now = L.nilaiPersediaan(), n = Math.min(Math.max(hari, 2), 120), today = L.hariIni(), delta = {};
    db().all('Mutasi_Stok').forEach(function (m) { var d = String(m.Waktu).slice(0, 10); if (d < L.tambahHari(today, -n + 1)) return; var b = m.ID_Batch ? db().get('Batch_Lot', m.ID_Batch) : null, h = (b && b.Kepemilikan === 'Konsinyasi') ? L.hargaKonsi(m.ID_Batch) : L.harga(m.ID_Barang), q = L.num(m.Qty) * h; delta[d] = (delta[d] || 0) + (milik(m.Kategori_Tujuan, m.ID_Batch) ? q : 0) - (milik(m.Kategori_Asal, m.ID_Batch) ? q : 0); });
    var out = [], v = now; for (var i = 0; i < n; i++) { var d = L.tambahHari(today, -i); out.unshift({ tgl: d, nilai: Math.round(v) }); v -= (delta[d] || 0); } return out;
  };
  L.komposisiStok = function () {
    var k = { 'Bahan Baku': 0, 'WIP': 0, 'WIP di Vendor': 0, 'Barang Jadi': 0, 'Konsinyasi': 0, 'Karantina': 0 };
    db().all('Saldo_Stok').forEach(function (r) { var v = L.num(r.Qty) * L.harga(r.ID_Barang), c = r.Kategori_Stok; if (c === KAT.BB) k['Bahan Baku'] += v; else if (c === KAT.FG) k['Barang Jadi'] += v; else if (c === KAT.KON) k['Konsinyasi'] += v; else if (c === KAT.KAR) k['Karantina'] += v; else if (c.indexOf('WIP-VENDOR-') === 0) k['WIP di Vendor'] += v; else if (c.indexOf('WIP-') === 0) k['WIP'] += v; });
    var tot = 0; Object.keys(k).forEach(function (x) { tot += k[x]; }); return Object.keys(k).map(function (x) { return { kategori: x, nilai: Math.round(k[x]), pct: tot ? Math.round(k[x] / tot * 1000) / 10 : 0 }; });
  };
  L.otd = function (hari) {
    var dari = L.tambahHari(L.hariIni(), -(hari || 90)), n = 0, ok = 0; db().all('Delivery_Order').forEach(function (d) { if (d.Status !== 'Terkirim' || String(d.Tgl_Terkirim).slice(0, 10) < dari) return; var t = L.targetKirimWO(d.ID_WO); if (!t) return; n++; if (String(d.Tgl_Terkirim).slice(0, 10) <= t) ok++; }); return { n: n, ok: ok, pct: n ? Math.round(ok / n * 1000) / 10 : null };
  };
  function kartu(w, ikon, label, nilai, sub, badge) { return { warna: w, ikon: ikon, label: label, nilai: nilai, sub: sub || '', badge: badge || '' }; }
  var PRIORITAS = ['MGR', 'SCM', 'PROD', 'WH_ADM', 'WH_OPR', 'LOG', 'DRV', 'QC', 'FIN', 'REQ'];
  L.kpiPeran = function (peran, u) {
    var hari = L.hariIni(), nilai = L.nilaiPersediaan(), wos = db().all('Work_Order'), sko = db().all('Subkontrak_Order').filter(function (s) { return ['Dikirim', 'Di Vendor', 'Sebagian Kembali'].indexOf(s.Status) >= 0; }), telVendor = sko.filter(function (s) { return s.Tenggat_Kembali && s.Tenggat_Kembali < hari; }).length, o = L.otd(90), target = L.setNum('TARGET_OTD', 95);
    var wb = wos.filter(function (w) { return ['Disetujui', 'Berjalan'].indexOf(w.Status) >= 0; }), telWO = wb.filter(L.woTelat).length, tren = L.trenNilai(29), awal = tren[0] ? tren[0].nilai : nilai, dlt = awal ? Math.round((nilai - awal) / awal * 1000) / 10 : 0;
    var kPersed = kartu('kuning', 'cash', 'Nilai Persediaan', L.uangS(nilai), 'vs 28 hari lalu', (dlt >= 0 ? '↑ ' : '↓ ') + Math.abs(dlt) + '%');
    var kWO = kartu('biru', 'wrench', 'WO Berjalan', wb.length, telWO + ' berisiko terlambat', 'Aktif'), kVend = kartu('hijau', 'handshake', 'Barang di Vendor', sko.length + ' order', telVendor + ' lewat tenggat', 'Subkon'), kOTD = kartu('merah', 'truck', 'On-Time Delivery', o.pct === null ? '—' : o.pct + '%', 'target ' + target + '%', 'KPI');
    switch (peran) {
      case 'SCM': { var sk = L.db().all('M_Supplier').filter(function (s) { return L.num(s.Skor_Evaluasi) > 0; }); var avg = sk.length ? Math.round(sk.reduce(function (a, s) { return a + L.num(s.Skor_Evaluasi); }, 0) / sk.length) : 0; return [kartu('kuning', 'doc', 'PR Menunggu', db().all('Purchase_Request').filter(function (r) { return r.Status === 'Menunggu Persetujuan'; }).length, 'perlu persetujuan', 'PR'), kartu('biru', 'cart', 'PO Terbuka', db().all('Purchase_Order').filter(function (r) { return ['Menunggu Persetujuan', 'Disetujui', 'Terkirim', 'Sebagian'].indexOf(r.Status) >= 0; }).length, 'belum selesai diterima', 'PO'), kartu('hijau', 'alert', 'Stok Kritis', L.stokKritis().length, 'di bawah minimum', 'Stok'), kartu('merah', 'star', 'Skor Supplier', avg || '—', 'rata-rata evaluasi', 'Skor')]; }
      case 'PROD': { var pr = db().all('Production_Order'), lp = db().all('Laporan_Produksi'), hi = lp.filter(function (r) { return r.Tanggal === hari; }), j = lp.reduce(function (a, r) { return a + L.num(r.Qty_Jadi); }, 0), rj = lp.reduce(function (a, r) { return a + L.num(r.Qty_Reject); }, 0); var tertahan = 0; pr.forEach(function (x) { if (['Menunggu', 'Berjalan'].indexOf(x.Status) < 0) return; var sb = L.prosWO(x.ID_WO).filter(function (y) { return L.num(y.Urutan) === L.num(x.Urutan) - 1; })[0]; if (sb && L.num(sb.Qty_Jadi) <= 0 && x.Pengecualian !== 'Y' && ['Disetujui', 'Berjalan'].indexOf((db().get('Work_Order', x.ID_WO) || {}).Status) >= 0) tertahan++; });
        return [kartu('kuning', 'factory', 'Production Order Aktif', pr.filter(function (x) { return ['Menunggu', 'Berjalan'].indexOf(x.Status) >= 0 && ['Disetujui', 'Berjalan'].indexOf((db().get('Work_Order', x.ID_WO) || {}).Status) >= 0; }).length, 'tahap berjalan', 'PRO'), kartu('biru', 'check', 'Hasil Hari Ini', hi.reduce(function (a, r) { return a + L.num(r.Qty_Jadi); }, 0), hi.length + ' laporan', 'Jadi'), kartu('hijau', 'alert', '% Reject', (j + rj ? Math.round(rj / (j + rj) * 1000) / 10 : 0) + '%', 'seluruh laporan', 'QC'), kartu('merah', 'pause', 'Tahap Tertahan', tertahan, 'menunggu tahap sebelumnya', 'Tahan')]; }
      case 'WH_ADM': case 'WH_OPR': { var put = db().all('Saldo_Stok').filter(function (r) { return L.num(r.Qty) > 0 && [LOK.KAR, LOK.FG].indexOf(r.ID_Lokasi) >= 0 && r.Kategori_Stok !== KAT.KAR; }).length; var pick = wb.filter(function (w) { return L.hitungKebutuhan(w).some(function (k) { return k.Qty_Butuh - k.Qty_Sudah_Diambil > 0.0005 && k.Qty_Stok_Tersedia > 0; }); }).length; return [kartu('kuning', 'inbox', 'GRN Hari Ini', db().all('GRN').filter(function (g) { return g.Tanggal === hari; }).length, 'penerimaan', 'GRN'), kartu('biru', 'shelf', 'Tugas Putaway', put, 'menunggu ke rak', 'Rak'), kartu('hijau', 'box', 'Tugas Picking', pick, 'WO siap di-picking', 'Pick'), kartu('merah', 'pause', 'Batch Hold', db().all('Batch_Lot').filter(function (b) { return b.Status_QC === 'Hold'; }).length, 'menunggu QC', 'Hold')]; }
      case 'LOG': { var dos = db().all('Delivery_Order'), jd = db().all('Jadwal_Pengiriman').filter(function (j) { return j.Tanggal === hari && j.Status !== 'Batal'; }); var sv = db().all('M_Armada').filter(function (a) { return a.Status === 'Aktif' && a.Tanggal_Servis_Berikut && L.selisihHari(a.Tanggal_Servis_Berikut, hari) <= 14; }).length; return [kartu('kuning', 'truck', 'Pengiriman Hari Ini', jd.length, 'jadwal', 'Hari ini'), kartu('biru', 'doc', 'DO Belum Dijadwalkan', dos.filter(function (d) { return d.Status === 'Dikemas'; }).length, 'siap dijadwalkan', 'DO'), kartu('hijau', 'handshake', 'Barang di Vendor', sko.length, telVendor + ' lewat tenggat', 'Subkon'), kartu('merah', 'wrench', 'Servis Armada', sv, '≤ 14 hari', 'Servis')]; }
      case 'DRV': { var t = A['drv.tugas'].fn({ u: u, own: true }, {}).ringkas; return [kartu('kuning', 'pin', 'Tujuan Hari Ini', t.total, 'pengiriman', 'Hari ini'), kartu('biru', 'check', 'Selesai', t.selesai, 'terkirim', 'OK'), kartu('hijau', 'route', 'Tersisa', t.sisa, 'belum selesai', 'Sisa'), kartu('merah', 'camera', 'e-POD Belum', t.epodBelum, 'segera unggah', 'POD')]; }
      case 'QC': { var q = db().all('QC_Antrean'), mn = q.filter(function (x) { return x.Keputusan === 'Menunggu'; }), ps = q.filter(function (x) { return x.Keputusan !== 'Menunggu'; }), tq = ps.reduce(function (a, x) { return a + L.num(x.Qty); }, 0), rq = ps.reduce(function (a, x) { return a + L.num(x.Qty) - L.num(x.Qty_Lolos); }, 0); return [kartu('kuning', 'shield', 'Batch Menunggu QC', mn.filter(function (x) { return x.Jenis === 'GRN'; }).length, 'penerimaan gudang', 'GRN'), kartu('biru', 'handshake', 'Kembali Vendor', mn.filter(function (x) { return x.Jenis === 'SUBKON'; }).length, 'menunggu QC', 'Vendor'), kartu('hijau', 'factory', 'QC Produksi', mn.filter(function (x) { return x.Jenis === 'PRODUKSI'; }).length, 'menunggu QC', 'Prod'), kartu('merah', 'alert', 'Tingkat Reject', (tq ? Math.round(rq / tq * 1000) / 10 : 0) + '%', 'dari yang sudah diputuskan', 'QC')]; }
      case 'FIN': { var bs = db().all('Biaya_Subkontrak').filter(function (b) { return b.Status_Tagihan !== 'Dibayar'; }).reduce(function (a, b) { return a + L.num(b.Total); }, 0), kn = db().all('Konsinyasi_Pemakaian').filter(function (x) { return x.Status_Tagihan !== 'Dibayar'; }).reduce(function (a, x) { var k = db().get('Konsinyasi_Stok', x.ID_Konsinyasi) || {}; return a + L.num(x.Qty) * L.num(k.Harga_Per_Unit); }, 0), tp = db().all('Delivery_Order').filter(function (d) { return d.Status === 'Terkirim' && !L.by('e_POD', 'ID_DO', d.ID_DO).length; }).length + db().all('Delivery_Order').filter(function (d) { return d.Status === 'Dalam Perjalanan'; }).length; return [kPersed, kartu('biru', 'handshake', 'Tagihan Subkon', L.uangS(bs), 'belum dibayar', 'Subkon'), kartu('hijau', 'box', 'Tagihan Konsinyasi', L.uangS(kn), 'belum dibayar', 'Konsinyasi'), kartu('merah', 'camera', 'DO Tanpa e-POD', tp, 'perlu bukti kirim', 'POD')]; }
      case 'REQ': { var m = db().all('Purchase_Request').filter(function (r) { return r.Pemohon === u.email; }); return [kartu('kuning', 'doc', 'PR Saya', m.length, 'total pengajuan', 'PR'), kartu('biru', 'clock', 'Menunggu', m.filter(function (r) { return r.Status === 'Menunggu Persetujuan'; }).length, 'persetujuan Manajer', 'Tunggu'), kartu('hijau', 'check', 'Disetujui', m.filter(function (r) { return ['Disetujui', 'RFQ', 'Selesai'].indexOf(r.Status) >= 0; }).length, 'diproses SCM', 'OK'), kartu('merah', 'alert', 'Ditolak', m.filter(function (r) { return r.Status === 'Ditolak'; }).length, 'cek alasan', 'Tolak')]; }
      default: return [kPersed, kWO, kVend, kOTD];
    }
  };
  var ALAT = [
    { id: 'grn', judul: 'Buat GRN', ikon: 'inbox', rute: '#/gudang?tab=grn&baru=1', m: 'GRN & Label', h: 'C' }, { id: 'scan', judul: 'Pindai Barcode', ikon: 'scan', rute: '#/pindai', m: 'Putaway/Picking/Packing', h: 'C' },
    { id: 'wo', judul: 'Buat WO', ikon: 'wrench', rute: '#/perencanaan?tab=wo&baru=1', m: 'PO Pelanggan & WO', h: 'C' }, { id: 'vendor', judul: 'Kirim ke Vendor', ikon: 'handshake', rute: '#/subkontrak', m: 'Subkontrak', h: 'C' },
    { id: 'sj', judul: 'Buat Surat Jalan', ikon: 'doc', rute: '#/gudang?tab=packing', m: 'Putaway/Picking/Packing', h: 'C' }, { id: 'pr', judul: 'Ajukan PR', ikon: 'cart', rute: '#/perencanaan?tab=pr&baru=1', m: 'PR', h: 'C' },
    { id: 'qc', judul: 'Keputusan QC', ikon: 'shield', rute: '#/qc', m: 'Status QC', h: 'C' }, { id: 'lapor', judul: 'Lapor Produksi', ikon: 'factory', rute: '#/produksi', m: 'Production Order & Hasil', h: 'C' }, { id: 'jadwal', judul: 'Jadwalkan Kirim', ikon: 'route', rute: '#/logistik?tab=jadwal&baru=1', m: 'Jadwal & Rute', h: 'C' }, { id: 'tugas', judul: 'Tugas Saya', ikon: 'pin', rute: '#/driver', m: 'Status Pengiriman & e-POD', h: 'C' },
    { id: 'setuju', judul: 'Kotak Persetujuan', ikon: 'check', rute: '#/master?tab=persetujuan', m: 'RFQ & PO Supplier', h: 'A' }, { id: 'lap', judul: 'Laporan & KPI', ikon: 'chart', rute: '#/laporan', m: 'Laporan & KPI', h: 'R' }, { id: 'log', judul: 'Log Aktivitas', ikon: 'list', rute: '#/master?tab=log', m: 'Log Aktivitas', h: 'R' }, { id: 'pengguna', judul: 'Kelola Pengguna', ikon: 'user', rute: '#/master?tab=pengguna', m: 'Kelola Pengguna', h: 'C' }
  ];
  A['dash.data'] = { cache: 1, fn: function (c, p) {
    var u = c.u, L2 = L, hari = Math.min(90, L.num(p.hari) || 28), peran = (p.peran && u.roles.indexOf(p.peran) >= 0) ? p.peran : PRIORITAS.filter(function (r) { return u.roles.indexOf(r) >= 0; })[0] || 'MGR', db_ = db();
    var kpi = L.kpiPeran(peran, u), wo = L.izin(u, 'PO Pelanggan & WO', 'R').ok ? db_.all('Work_Order').filter(function (w) { return w.Status !== 'Batal'; }).sort(function (a, b) { return String(b.Dibuat_Pada) < String(a.Dibuat_Pada) ? -1 : 1; }).slice(0, 1).map(function (w) { var pr = L.progresWO(w); return { ID_WO: w.ID_WO, Produk: L.nama('M_Barang', w.ID_Produk), Status: w.Status, Qty: L.num(w.Qty), Target: w.Tanggal_Target, progres: pr.pct, tahap: pr.tahap, tahapAktif: (pr.tahap.filter(function (t) { return t.status === 'Berjalan'; })[0] || pr.tahap.filter(function (t) { return t.status !== 'Selesai'; })[0] || {}).tahap || '' }; })[0] || null : null;
    var lihatStok = L.izin(u, 'GRN & Label', 'R').ok || L.izin(u, 'Laporan & KPI', 'R').ok;
    var persetujuan = A['persetujuan.list'].fn(c).daftar, hold = db_.all('QC_Antrean').filter(function (q) { return q.Keputusan === 'Menunggu'; }).length, tel = db_.all('Work_Order').filter(L.woTelat);
    var teratas = { kritis: lihatStok ? L.stokKritis().slice(0, 8).map(function (r) { return { id: r.ID_Barang, nama: r.Nama, sisa: r.Tersedia, min: r.Min, satuan: r.Satuan, status: r.Status_Stok }; }) : [], terlambat: L.izin(u, 'PO Pelanggan & WO', 'R').ok ? tel.slice(0, 8).map(function (w) { return { id: w.ID_WO, nama: L.nama('M_Barang', w.ID_Produk), hari: L.selisihHari(L.hariIni(), w.Tanggal_Target) }; }) : [], vendor: L.izin(u, 'Subkontrak', 'R').ok ? db_.all('Subkontrak_Order').filter(function (s) { return ['Dikirim', 'Di Vendor', 'Sebagian Kembali'].indexOf(s.Status) >= 0; }).map(function (s) { return { id: s.ID_SKO, nama: L.nama('M_Vendor_Proses', s.ID_Vendor) + ' · ' + L.nama('M_Tahap', s.ID_Tahap, 'Nama_Tahap'), hari: s.Tenggat_Kembali ? L.selisihHari(L.hariIni(), s.Tenggat_Kembali) : 0, qty: L.num(s.Qty_Kirim) - L.num(s.Qty_Kembali) }; }).sort(function (a, b) { return b.hari - a.hari; }).slice(0, 8) : [] };
    var panel = persetujuan.length ? { judul: persetujuan.length + ' item menunggu persetujuan', teks: 'Tinjau segera agar proses pengadaan dan stok tidak tertunda.', aksi: 'Tinjau', rute: '#/master?tab=persetujuan' } : (hold && L.izin(u, 'Status QC', 'C').ok ? { judul: hold + ' item menunggu QC', teks: 'Barang Hold tidak dapat dipakai sebelum keputusan QC.', aksi: 'Buka antrean', rute: '#/qc' } : { judul: 'Semua beres', teks: 'Tidak ada persetujuan yang tertunda.', aksi: 'Lihat laporan', rute: '#/laporan' });
    return { peran: peran, perannya: u.roles, kpi: kpi, wo: wo, komposisi: lihatStok ? L.komposisiStok() : [], tren: lihatStok ? L.trenNilai(hari) : [], teratas: teratas, persetujuan: persetujuan.slice(0, 6), panel: panel, alat: ALAT.filter(function (a) { return L.izin(u, a.m, a.h).ok; }), hari: hari };
  } };

  /* ============================ Laporan ============================ */
  var K = function (k, l, t) { return { k: k, l: l, t: t || 's' }; };
  var LAPORAN = {
    nilai_persediaan: { judul: 'Nilai Persediaan', filter: ['q', 'ID_Barang', 'kategori', 'ID_Lokasi'], kolom: [K('ID_Barang', 'ID Barang'), K('Nama', 'Barang'), K('Kategori_Stok', 'Kategori'), K('ID_Lokasi', 'Lokasi'), K('Qty', 'Qty', 'n'), K('Harga', 'Harga Std', 'rp'), K('Nilai', 'Nilai', 'rp')], fn: function (f) {
      var rows = []; db().all('Saldo_Stok').forEach(function (r) { if (L.num(r.Qty) <= 0) return; var b = r.ID_Batch ? db().get('Batch_Lot', r.ID_Batch) : null, konsi = r.Kategori_Stok === KAT.KON || (b && b.Kepemilikan === 'Konsinyasi' && r.Kategori_Stok === KAT.KAR), h = b && b.Kepemilikan === 'Konsinyasi' ? L.hargaKonsi(b.ID_Batch) : L.harga(r.ID_Barang); rows.push({ ID_Barang: r.ID_Barang, Nama: L.nama('M_Barang', r.ID_Barang), Kategori_Stok: r.Kategori_Stok, kategori: r.Kategori_Stok, ID_Lokasi: r.ID_Lokasi, Qty: L.num(r.Qty), Harga: h, Nilai: konsi ? 0 : Math.round(L.num(r.Qty) * h) }); }); return rows; } },
    umur_stok: { judul: 'Umur Stok (Aging)', filter: ['q', 'ID_Barang'], kolom: [K('ID_Barang', 'ID Barang'), K('Nama', 'Barang'), K('ID_Batch', 'Batch'), K('Masuk', 'Tgl Masuk'), K('Umur', 'Umur (hari)', 'n'), K('Bucket', 'Kelompok'), K('Qty', 'Qty', 'n')], fn: function () {
      var rows = [], hari = L.hariIni(); db().all('Saldo_Stok').forEach(function (r) { if (L.num(r.Qty) <= 0 || !r.ID_Batch || [KAT.BB, KAT.KON, KAT.FG].indexOf(r.Kategori_Stok) < 0) return; var b = db().get('Batch_Lot', r.ID_Batch) || {}, u = b.Tanggal_Masuk ? L.selisihHari(hari, b.Tanggal_Masuk) : 0; rows.push({ ID_Barang: r.ID_Barang, Nama: L.nama('M_Barang', r.ID_Barang), ID_Batch: r.ID_Batch, Masuk: b.Tanggal_Masuk, Umur: u, Bucket: u <= 30 ? '0–30 hari' : u <= 60 ? '31–60 hari' : u <= 90 ? '61–90 hari' : '> 90 hari', Qty: L.num(r.Qty) }); }); return rows; } },
    stok_mati: { judul: 'Stok Mati (Dead Stock)', filter: ['q'], kolom: [K('ID_Barang', 'ID Barang'), K('Nama', 'Barang'), K('Qty', 'Qty', 'n'), K('Terakhir', 'Pergerakan Keluar Terakhir'), K('Hari', 'Hari Diam', 'n'), K('Nilai', 'Nilai', 'rp')], fn: function () {
      var ambang = L.setNum('HARI_STOK_MATI', 90), hari = L.hariIni(), terakhir = {}; db().all('Mutasi_Stok').forEach(function (m) { if (KELUAR.indexOf(m.Jenis_Mutasi) >= 0) { var d = String(m.Waktu).slice(0, 10); if (!terakhir[m.ID_Barang] || d > terakhir[m.ID_Barang]) terakhir[m.ID_Barang] = d; } });
      return L.ringkasStok().filter(function (r) { return r.Tersedia > 0; }).map(function (r) { var t = terakhir[r.ID_Barang] || '', first = ''; if (!t) { db().all('Batch_Lot').forEach(function (b) { if (b.ID_Barang === r.ID_Barang && (!first || b.Tanggal_Masuk < first)) first = b.Tanggal_Masuk; }); } var ref = t || first, d = ref ? L.selisihHari(hari, ref) : 0; return { ID_Barang: r.ID_Barang, Nama: r.Nama, Qty: r.Tersedia, Terakhir: t || '(belum pernah keluar)', Hari: d, Nilai: r.Nilai }; }).filter(function (r) { return r.Hari >= ambang; }); } },
    barang_vendor: { judul: 'Barang di Vendor', filter: ['q', 'ID_Vendor', 'status'], kolom: [K('ID_SKO', 'Order'), K('ID_WO', 'WO'), K('Tahap', 'Tahap'), K('Vendor', 'Vendor'), K('Qty_Sisa', 'Qty di Vendor', 'n'), K('Tenggat_Kembali', 'Tenggat'), K('hari_terlambat', 'Hari Terlambat', 'n'), K('Status', 'Status')], fn: function () { return A['sko.list'].fn({ u: { roles: ['MGR'], email: '' } }, { vendorAktif: 1, semua: 1 }).rows; } },
    status_wo: { judul: 'Status Work Order', filter: ['q', 'status', 'ID_WO', 'dari', 'sampai'], kolom: [K('ID_WO', 'WO'), K('Produk', 'Produk'), K('Qty', 'Qty', 'n'), K('Tanggal_Mulai', 'Mulai'), K('Tanggal_Target', 'Target'), K('progres', 'Progres %', 'n'), K('Anggaran_Material', 'Anggaran', 'rp'), K('Anggaran_Terpakai', 'Terpakai (PO)', 'rp'), K('Status', 'Status')], tgl: 'Tanggal_Mulai', fn: function () { return db().all('Work_Order').map(function (w) { return Object.assign({}, w, { Produk: L.nama('M_Barang', w.ID_Produk), progres: L.progresWO(w).pct, Anggaran_Terpakai: L.anggaranTerpakai(w.ID_WO) }); }); } },
    evaluasi_supplier: { judul: 'Evaluasi Supplier', filter: ['q', 'ID_Supplier'], kolom: [K('ID_Supplier', 'ID'), K('Nama', 'Supplier'), K('po', 'Jml PO', 'n'), K('ketepatan', 'Ketepatan %', 'n'), K('kesesuaian', 'Kesesuaian Jumlah %', 'n'), K('reject', 'Reject %', 'n'), K('skor', 'Skor', 'n')], fn: function () { return A['sup.list'].fn({}, { semua: 1 }).rows; } },
    biaya_subkon: { judul: 'Biaya Subkontrak', filter: ['q', 'ID_Vendor', 'status', 'ID_WO'], kolom: [K('ID_SKO', 'Order'), K('ID_WO', 'WO'), K('Vendor', 'Vendor'), K('Tahap', 'Tahap'), K('Qty_Ditagih', 'Qty Baik', 'n'), K('Harga_Satuan', 'Harga', 'rp'), K('Total', 'Total', 'rp'), K('Status_Tagihan', 'Tagihan')], statusKol: 'Status_Tagihan', fn: function () { return A['biaya.list'].fn({}, { semua: 1 }).rows; } },
    tagihan_konsinyasi: { judul: 'Tagihan Konsinyasi', filter: ['q', 'ID_Supplier', 'status', 'ID_WO', 'dari', 'sampai'], kolom: [K('ID_Pakai', 'ID'), K('Supplier', 'Supplier'), K('Nama', 'Barang'), K('ID_WO', 'WO'), K('Qty', 'Qty Terpakai', 'n'), K('Harga', 'Harga', 'rp'), K('Total', 'Total', 'rp'), K('Tanggal', 'Tanggal'), K('Status_Tagihan', 'Tagihan')], statusKol: 'Status_Tagihan', tgl: 'Tanggal', fn: function () { return A['kons.rekap'].fn({ u: { roles: ['MGR'] } }, { semua: 1 }).rows; } },
    biaya_armada: { judul: 'Biaya Armada', filter: ['q', 'ID_Armada', 'dari', 'sampai'], kolom: [K('Tanggal', 'Tanggal'), K('Plat', 'Armada'), K('Jenis_Biaya', 'Jenis'), K('Jumlah', 'Jumlah', 'rp'), K('Ref', 'Ref')], tgl: 'Tanggal', fn: function () { return db().all('Biaya_Armada').map(function (b) { return Object.assign({}, b, { Plat: L.nama('M_Armada', b.ID_Armada, 'Plat_Nomor') }); }); } },
    otd: { judul: 'Ketepatan Pengiriman (OTD)', filter: ['q', 'ID_Pelanggan', 'dari', 'sampai'], kolom: [K('ID_DO', 'Surat Jalan'), K('ID_WO', 'WO'), K('Pelanggan', 'Pelanggan'), K('Target_Kirim', 'Target'), K('Terkirim', 'Terkirim'), K('Selisih', 'Selisih (hari)', 'n'), K('Hasil', 'Hasil')], tgl: 'Terkirim', fn: function () { return db().all('Delivery_Order').filter(function (d) { return d.Status === 'Terkirim'; }).map(function (d) { var t = L.targetKirimWO(d.ID_WO), tk = String(d.Tgl_Terkirim).slice(0, 10), sel = t ? L.selisihHari(tk, t) : 0; return { ID_DO: d.ID_DO, ID_WO: d.ID_WO, ID_Pelanggan: d.ID_Pelanggan, Pelanggan: L.nama('M_Pelanggan', d.ID_Pelanggan), Target_Kirim: t, Terkirim: tk, Selisih: sel, Hasil: !t ? 'Tanpa target' : sel <= 0 ? 'Tepat waktu' : 'Terlambat' }; }); } }
  };
  A['lap.daftar'] = { m: 'Laporan & KPI', cache: 1, fn: function () { return { laporan: Object.keys(LAPORAN).map(function (k) { return { id: k, judul: LAPORAN[k].judul, filter: LAPORAN[k].filter }; }) }; } };
  A['lap.jalankan'] = { m: 'Laporan & KPI', cache: 1, fn: function (c, p) {   // FR-RPT-02: filter periode, WO, barang, supplier, vendor, pelanggan, status, lokasi
    var d = LAPORAN[p.jenis]; L.cek(d, 'VALIDATION', 'Laporan tidak dikenal.'); var rows = d.fn(p), q = L.norm(p.q);
    ['ID_WO', 'ID_Barang', 'ID_Supplier', 'ID_Vendor', 'ID_Pelanggan', 'ID_Lokasi', 'ID_Armada', 'kategori'].forEach(function (k) { if (p[k]) rows = rows.filter(function (r) { return String(r[k] === undefined ? '' : r[k]) === String(p[k]); }); });
    if (p.status && p.status !== 'semua') rows = rows.filter(function (r) { return String(r[d.statusKol || 'Status']) === String(p.status); }); var tk = d.tgl || 'Tanggal'; if (p.dari) rows = rows.filter(function (r) { return String(r[tk] || '').slice(0, 10) >= p.dari; }); if (p.sampai) rows = rows.filter(function (r) { return String(r[tk] || '').slice(0, 10) <= p.sampai; });
    if (q) rows = rows.filter(function (r) { return d.kolom.some(function (k) { return L.norm(r[k.k]).indexOf(q) >= 0; }); });
    var tot = {}; d.kolom.forEach(function (k) { if (k.t === 'rp' || (k.t === 'n' && ['Qty', 'Jumlah', 'Total', 'Nilai', 'Qty_Sisa', 'Qty_Ditagih'].indexOf(k.k) >= 0)) tot[k.k] = L.r3(rows.reduce(function (a, r) { return a + L.num(r[k.k]); }, 0)); });
    var per = Math.min(500, L.num(p.per) || 50), page = Math.max(1, L.num(p.page) || 1), total = rows.length; var slim = rows.slice(p.semua ? 0 : (page - 1) * per, p.semua ? 100000 : page * per).map(function (r) { var o = {}; d.kolom.forEach(function (k) { o[k.k] = r[k.k] === undefined ? '' : r[k.k]; }); return o; });
    return { judul: d.judul, kolom: d.kolom, rows: slim, total: total, page: page, per: per, jumlah: tot, dibuat: L.waktu(), filter: d.filter };
  } };
  A['lap.grafik'] = { m: 'Laporan & KPI', cache: 1, fn: function (c, p) {   // FR-RPT-01
    var hari = Math.min(90, L.num(p.hari) || 28), out = {};
    out.tren_stok = L.trenNilai(hari); out.komposisi = L.komposisiStok();
    out.progres = db().all('Work_Order').filter(function (w) { return ['Disetujui', 'Berjalan'].indexOf(w.Status) >= 0; }).map(function (w) { return { id: w.ID_WO, nama: L.nama('M_Barang', w.ID_Produk), pct: L.progresWO(w).pct }; });
    var rj = {}; db().all('Production_Order').forEach(function (o) { var n = L.nama('M_Tahap', o.ID_Tahap, 'Nama_Tahap'), x = rj[n] = rj[n] || { jadi: 0, reject: 0 }; x.jadi += L.num(o.Qty_Jadi); x.reject += L.num(o.Qty_Reject); }); out.reject_tahap = Object.keys(rj).map(function (k) { var t = rj[k].jadi + rj[k].reject; return { tahap: k, reject: rj[k].reject, pct: t ? Math.round(rj[k].reject / t * 1000) / 10 : 0 }; });
    var lt = {}; db().all('Subkontrak_Order').forEach(function (s) { if (s.Status !== 'Selesai' || !s.Tanggal_Kirim) return; var t = L.by('Penerimaan_Subkontrak', 'ID_SKO', s.ID_SKO).map(function (x) { return x.Tanggal_Terima; }).sort().pop(); if (!t) return; var v = L.nama('M_Vendor_Proses', s.ID_Vendor) + ' · ' + L.nama('M_Tahap', s.ID_Tahap, 'Nama_Tahap'), x = lt[v] = lt[v] || { n: 0, hari: 0 }; x.n++; x.hari += Math.max(0, L.selisihHari(t, s.Tanggal_Kirim)); }); out.leadtime_subkon = Object.keys(lt).map(function (k) { return { vendor: k, hari: Math.round(lt[k].hari / lt[k].n * 10) / 10 }; });
    var bl = {}; db().all('Delivery_Order').forEach(function (d) { if (d.Status !== 'Terkirim') return; var t = L.targetKirimWO(d.ID_WO); if (!t) return; var b = String(d.Tgl_Terkirim).slice(0, 7), x = bl[b] = bl[b] || { n: 0, ok: 0 }; x.n++; if (String(d.Tgl_Terkirim).slice(0, 10) <= t) x.ok++; }); out.otd_bulan = Object.keys(bl).sort().map(function (k) { return { bulan: k, pct: Math.round(bl[k].ok / bl[k].n * 1000) / 10, n: bl[k].n }; }); out.target_otd = L.setNum('TARGET_OTD', 95); return out;
  } };
})();

/* ===== Logika_Notif.gs ===== */
/* ============================================================================
 * Logika_Notif.gs — Modul Notifikasi & rantai penerbitan PO (skill gas-notifikasi-wa-crm, gas-doc-engine)
 * Murni: antrean Antrean_Tugas (WA / EMAIL / PDF). Pengiriman nyata ada di Notifikasi.gs & Dokumen.gs.
 * Rantai PO: po.setujui → job PDF → (PDF jadi) → job EMAIL/WA ke supplier → (terkirim) PO = Terkirim.
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
CC.L = CC.L || {};
(function () {
  var L = CC.L, A = CC.A, db = function () { return CC.env.db; };

  /* Dipanggil pekerja setelah PDF berhasil dibuat */
  L.setelahPdf = function (job, hasil) {
    var pl = L.jsonOr(job.Payload, {});
    if (pl.tipe === 'PO') {
      var o = db().get('Purchase_Order', pl.id); if (!o) return;
      db().update('Purchase_Order', o.ID_PO, { PDF_URL: hasil.url || '' });
      var s = db().get('M_Supplier', o.ID_Supplier) || {};
      var n = L.notif('PO_DISETUJUI', [{ nama: s.Nama, hp: s.No_WA, email: s.Email }], { id: o.ID_PO, total: L.uang(o.Total), supplier: s.Nama }, o.ID_PO, { fileId: hasil.fileId || '', url: hasil.url || '' });
      if (!n) L.logSistem('PO_TANPA_NOTIF', 'RFQ & PO Supplier', o.ID_PO, { catatan: 'PDF siap, tetapi tidak ada kanal notifikasi aktif/kontak supplier valid. Kirim manual.' });
    } else if (pl.tipe === 'DO') { if (db().get('Delivery_Order', pl.id)) db().update('Delivery_Order', pl.id, { PDF_URL: hasil.url || '' }); }
    else if (pl.tipe === 'SJS') { if (db().get('Surat_Jalan_Subkontrak', pl.id)) db().update('Surat_Jalan_Subkontrak', pl.id, { PDF_URL: hasil.url || '' }); }
  };
  /* Dipanggil pekerja setelah EMAIL/WA berhasil terkirim */
  L.setelahKirim = function (job) {
    if (job.Event === 'PO_DISETUJUI' && job.Ref) { var o = db().get('Purchase_Order', job.Ref); if (o && o.Status === 'Disetujui') db().update('Purchase_Order', o.ID_PO, { Status: 'Terkirim' }); }
  };

  A['notif.antrean'] = { m: 'Kelola Pengguna', fn: function (c, p) {
    var rows = db().all('Antrean_Tugas').slice(-3000); if (p.jenis) rows = rows.filter(function (r) { return r.Jenis === p.jenis; });
    var h = L.halaman(rows.map(function (r) { return Object.assign({}, r, { Isi: (L.jsonOr(r.Payload, {}).pesan || r.Subjek || '').slice(0, 120) }); }), p, { cari: ['Event', 'Tujuan', 'Subjek', 'Ref', 'Isi'], pk: 'ID_Tugas', urut: 'Waktu', tglKol: 'Waktu' });
    var all = db().all('Antrean_Tugas'); h.ringkas = { antri: all.filter(function (r) { return r.Status === 'Antri'; }).length, gagal: all.filter(function (r) { return r.Status === 'Gagal'; }).length, terkirim: all.filter(function (r) { return r.Status === 'Terkirim' || r.Status === 'Selesai'; }).length }; return h;
  } };
  A['notif.ulang'] = { m: 'Kelola Pengguna', h: 'U', tulis: 1, fn: function (c, p) { var j = L.satu('Antrean_Tugas', p.id); L.cek(j.Status === 'Gagal', 'FINAL', 'Hanya tugas gagal yang dapat diulang.'); db().update('Antrean_Tugas', p.id, { Status: 'Antri', Percobaan: 0, Respon: '' }); CC.env.antre([]); return { id: p.id }; } };
  A['notif.batal'] = { m: 'Kelola Pengguna', h: 'U', tulis: 1, fn: function (c, p) { var j = L.satu('Antrean_Tugas', p.id); L.cek(j.Status === 'Antri' || j.Status === 'Gagal', 'FINAL', 'Tugas sudah diproses.'); db().update('Antrean_Tugas', p.id, { Status: 'Batal' }); return { id: p.id }; } };
  A['notif.tes'] = { m: 'Kelola Pengguna', h: 'U', tulis: 1, fn: function (c, p) {
    var kanal = p.kanal === 'WA' ? 'WA' : 'EMAIL', t = L.s(p.tujuan).trim(); if (kanal === 'WA') L.cek(L.hpValid(t), 'VALIDATION', 'Nomor WA tidak valid (08…).', { tujuan: 'Nomor tidak valid' }); else L.cek(L.emailValid(t), 'VALIDATION', 'Email tidak valid.', { tujuan: 'Email tidak valid' });
    L.cek(kanal === 'EMAIL' || L.set('NOTIF_WA_AKTIF', 'Tidak') === 'Ya', 'KANAL_MATI', 'Saklar WhatsApp masih Tidak. Aktifkan di Pengaturan dan isi token Fonnte.');
    CC.env.antre([{ ID_Tugas: 'TGS-' + L.uuid8(), Jenis: kanal, Event: 'TES', Tujuan: kanal === 'WA' ? L.hp62(t) : t, Subjek: 'Tes notifikasi ' + APP_NAME, Payload: JSON.stringify({ nama: c.u.nama, pesan: 'Tes notifikasi ' + APP_NAME + ' dari ' + c.u.nama + '. Jika Anda menerima ini, kanal berfungsi.' }), Status: 'Antri', Percobaan: 0, Waktu: L.waktu(), Respon: '', Ref: '' }]); return { ok: true };
  } };
  A['notif.matriks'] = { m: 'Kelola Pengguna', fn: function () { var m = L.matriksNotif(); return { kejadian: Object.keys(NOTIF_EVENTS).map(function (k) { return { id: k, label: NOTIF_EVENTS[k].label, penerima: NOTIF_EVENTS[k].penerima, wa: m[k].wa, email: m[k].email }; }), wa_aktif: L.set('NOTIF_WA_AKTIF', 'Tidak') === 'Ya', email_aktif: L.set('NOTIF_EMAIL_AKTIF', 'Ya') === 'Ya' }; } };
  A['notif.matriks.simpan'] = { m: 'Kelola Pengguna', h: 'U', tulis: 1, fn: function (c, p) {
    var o = {}; (p.kejadian || []).forEach(function (k) { L.cek(NOTIF_EVENTS[k.id], 'VALIDATION', 'Kejadian tidak dikenal: ' + k.id); o[k.id] = { wa: !!k.wa, email: !!k.email }; });
    var ada = db().get('M_Pengaturan', 'NOTIF_MATRIKS'); if (ada) db().update('M_Pengaturan', 'NOTIF_MATRIKS', { Nilai: JSON.stringify(o) }); else db().insert('M_Pengaturan', [{ Kunci: 'NOTIF_MATRIKS', Nilai: JSON.stringify(o), Keterangan: '' }]); return { ok: true };
  } };
  A['notif.kuras'] = { fn: function (c, p) { return CC.env.prosesAntrean ? CC.env.prosesAntrean(p || {}) : { diproses: 0 }; } };
  A['po.kirimUlang'] = { m: 'RFQ & PO Supplier', h: 'U', tulis: 1, fn: function (c, p) {
    var o = L.satu('Purchase_Order', p.id); L.cek(['Disetujui', 'Terkirim'].indexOf(o.Status) >= 0, 'STATUS_SALAH', 'PO belum disetujui.'); var s = db().get('M_Supplier', o.ID_Supplier) || {};
    CC.env.antre([{ ID_Tugas: 'TGS-' + L.uuid8(), Jenis: 'PDF', Event: 'PO_DISETUJUI', Tujuan: s.Email || '', Subjek: 'PO ' + o.ID_PO, Payload: JSON.stringify({ tipe: 'PO', id: o.ID_PO, ulang: true }), Status: 'Antri', Percobaan: 0, Waktu: L.waktu(), Respon: '', Ref: o.ID_PO }]); return { id: o.ID_PO };
  } };
  A['po.tandaiTerkirim'] = { m: 'RFQ & PO Supplier', h: 'U', tulis: 1, fn: function (c, p) { var o = L.satu('Purchase_Order', p.id); L.cek(o.Status === 'Disetujui', 'STATUS_SALAH', 'Hanya PO berstatus Disetujui.'); L.ubah(c, 'Purchase_Order', o.ID_PO, { Status: 'Terkirim' }); return { id: o.ID_PO }; } };
  A['verifikasi.dokumen'] = { publik: 1, fn: function (c, p) {   // verifikasi publik kode dokumen (gas-doc-engine)
    var k = L.s(p.kode).trim().toUpperCase(); L.cek(/^[A-Z0-9]{20}$/.test(k), 'VALIDATION', 'Kode verifikasi harus 20 karakter.'); var o = db().all('Purchase_Order').filter(function (x) { return x.Kode_Verifikasi === k; })[0];
    if (!o) return { valid: false }; return { valid: true, jenis: 'Purchase Order', nomor: o.ID_PO, status: o.Status, tanggal: o.Tanggal, penerbit: L.set('NAMA_PERUSAHAAN', APP_NAME), supplier: L.nama('M_Supplier', o.ID_Supplier), total: L.uang(o.Total), disetujui_oleh: String(o.Disetujui_Oleh || '').replace(/<.*>/, '').trim(), disetujui_pada: o.Disetujui_Pada };
  } };
})();

/* ===== Seed.gs ===== */
/* ============================================================================
 * Seed.gs — Data awal sistem + data contoh UAT (murni; jalan di server & demo)
 *  seedSistem(c)  : lokasi sistem, pengaturan bawaan, tahap contoh  → WAJIB saat setup
 *  seedContoh(c)  : master + transaksi contoh lewat logika bisnis asli → HANYA Dev/UAT/demo
 * ========================================================================== */
var CC = (typeof CC !== 'undefined') ? CC : { A: {}, env: {}, L: {} };
CC.L = CC.L || {};
(function () {
  var L = CC.L, A = CC.A, db = function () { return CC.env.db; };
  L.seedSistem = function (c) {
    PENGATURAN_BAWAAN.forEach(function (b) { if (!db().get('M_Pengaturan', b[0])) db().insert('M_Pengaturan', [{ Kunci: b[0], Nilai: b[1], Keterangan: b[2] }]); });
    [[LOK.KAR, 'KARANTINA', 'Karantina'], [LOK.PROD, 'PRODUKSI', 'Staging'], [LOK.VENDOR, 'VENDOR', 'Staging'], [LOK.FG, 'BARANG JADI', 'Staging'], [LOK.STG, 'STAGING KIRIM', 'Staging']].forEach(function (x) { if (!db().get('M_Lokasi_Rak', x[0])) L.baru(c, 'M_Lokasi_Rak', { ID_Lokasi: x[0], Zona: x[1], Rak: '-', Level: '-', Posisi: '-', Kapasitas: 0, Jenis_Lokasi: x[2] }); });
  };
  L.seedTahap = function (c) {
    [['Potong', 'Internal', 'N'], ['Las', 'Internal', 'N'], ['Galvanis', 'Subkontrak', 'Y'], ['Finishing', 'Internal', 'Y']].forEach(function (t) { if (!L.where('M_Tahap', function (x) { return x.Nama_Tahap === t[0]; }).length) L.baru(c, 'M_Tahap', { Nama_Tahap: t[0], Jenis: t[1], Butuh_QC: t[2], Satuan_Hasil: 'unit' }, 'THP', true); });
  };
  function ctxSeed(email) { var u = { email: email || 'seed@sistem', nama: 'Seed', roles: URUT_PERAN.slice(), dept: 'SCM', wa: '', darurat: false }; return { u: u, own: false, req: { action: 'seed' }, lama: null, idRek: '' }; }
  L.seedContoh = function (hari) {
    var c = ctxSeed(), em = function (r) { return r.toLowerCase().replace('_', '') + '@contoh.co.id'; }, id = {};
    var hr = L.hariIni(), jh = function (n) { if (CC.env.setHari) CC.env.setHari(n); }; jh(-24);
    L.seedSistem(c); L.seedTahap(c);
    var NM = { SCM: 'Sari Planner', PROD: 'Putra Produksi', WH_ADM: 'Wati Admin Gudang', WH_OPR: 'Wawan Operator', LOG: 'Lukman Logistik', DRV: 'Doni Driver', MGR: 'Maya Manajer', REQ: 'Rudi Requester', QC: 'Qori QC', FIN: 'Fitri Finance' };
    URUT_PERAN.forEach(function (r) { if (!db().get('M_Pengguna', em(r))) L.baru(c, 'M_Pengguna', { Email: em(r), Nama: NM[r], Peran: r, Departemen: r === 'REQ' ? 'Maintenance' : r, No_WA: '0812000000' + (URUT_PERAN.indexOf(r) + 10), Status_Aktif: 'Ya' }); });
    var B = [['BRG-BP02', 'Baja Plat 2mm', 'Bahan Baku', 'lembar', 'Y', 'N', 50, 400, 242500], ['BRG-SK01', 'Besi Siku 40x40', 'Bahan Baku', 'batang', 'Y', 'N', 30, 200, 95000], ['BRG-BM08', 'Baut M8 Galvanis', 'Bahan Baku', 'pcs', 'Y', 'N', 500, 5000, 1500], ['BRG-CE04', 'Cat Epoxy Abu', 'Pembantu', 'kaleng', 'Y', 'Y', 15, 80, 320000], ['BRG-BM10', 'Baut M10 Hex (Konsinyasi)', 'Bahan Baku', 'pcs', 'Y', 'N', 0, 0, 2200], ['BRG-PK400', 'Panel Kontrol Listrik 400V', 'Barang Jadi', 'unit', 'N', 'N', 0, 0, 4500000], ['BRG-RK01', 'Rak Besi Gudang', 'Barang Jadi', 'unit', 'N', 'N', 0, 0, 1800000]];
    B.forEach(function (b) { if (!db().get('M_Barang', b[0])) L.baru(c, 'M_Barang', { ID_Barang: b[0], Nama: b[1], Jenis: b[2], Satuan: b[3], Kontrol_Batch: b[4], Kontrol_Kedaluwarsa: b[5], Stok_Minimum: b[6], Stok_Maksimum: b[7], Harga_Standar: b[8] }); });
    [['BRG-PK400', 'BRG-BP02', 2, 5], ['BRG-PK400', 'BRG-SK01', 1, 0], ['BRG-PK400', 'BRG-BM08', 12, 0], ['BRG-PK400', 'BRG-CE04', 0.2, 0], ['BRG-RK01', 'BRG-SK01', 4, 0], ['BRG-RK01', 'BRG-BM10', 8, 0]].forEach(function (b) { if (!L.where('M_BOM', function (x) { return x.ID_Produk === b[0] && x.ID_Barang_Komponen === b[1]; }).length) L.baru(c, 'M_BOM', { ID_Produk: b[0], ID_Barang_Komponen: b[1], Qty_Per_Unit: b[2], Toleransi_Susut_Persen: b[3] }, 'BOM', true); });
    var th = {}; db().all('M_Tahap').forEach(function (t) { th[t.Nama_Tahap] = t.ID_Tahap; });
    [['SUP-001', 'PT Baja Utama', 'purchasing@bajautama.example', '0811000001', '30 hari'], ['SUP-002', 'CV Mitra Jaya', 'sales@mitrajaya.example', '0811000002', '14 hari'], ['SUP-003', 'UD Sinar Fastener', 'order@sinarfastener.example', '0811000003', '30 hari'], ['SUP-004', 'PT Cat Prima', 'cs@catprima.example', '0811000004', '30 hari']].forEach(function (s) { if (!db().get('M_Supplier', s[0])) L.baru(c, 'M_Supplier', { ID_Supplier: s[0], Nama: s[1], Kontak: 'Bagian Penjualan', Email: s[2], No_WA: s[3], Alamat: 'Kawasan Industri', Termin_Bayar: s[4], Skor_Evaluasi: 0 }); });
    [['VND-001', 'PT Galvanis Nusantara', th.Galvanis, 150000, 3], ['VND-002', 'CV Zinc Perkasa', th.Galvanis, 135000, 5]].forEach(function (v) { if (!db().get('M_Vendor_Proses', v[0])) L.baru(c, 'M_Vendor_Proses', { ID_Vendor: v[0], Nama: v[1], Kontak: 'PPIC', Email: v[1].toLowerCase().replace(/[^a-z]/g, '') + '@vendor.example', No_WA: '0822000001', Alamat: 'Cikarang', ID_Tahap: v[2], Harga_Satuan: v[3], Lead_Time_Hari: v[4] }); });
    [['PLG-001', 'PT Maju Elektrik', 'Jl. Raya Bekasi KM 21, Bekasi'], ['PLG-002', 'CV Sentra Teknik', 'Jl. Soekarno-Hatta 88, Bandung']].forEach(function (p) { if (!db().get('M_Pelanggan', p[0])) L.baru(c, 'M_Pelanggan', { ID_Pelanggan: p[0], Nama: p[1], Alamat_Kirim: p[2], Kontak: 'Bagian Gudang', Email: 'gudang@' + p[1].toLowerCase().replace(/[^a-z]/g, '') + '.example', No_WA: '0833000001', Termin_Bayar: '30 hari' }); });
    ['A', 'B', 'K'].forEach(function (z, zi) { for (var r = 1; r <= (z === 'K' ? 2 : 3); r++) for (var lv = 1; lv <= 2; lv++) { var lid = 'LOC-' + z + '0' + r + '-L' + lv; if (!db().get('M_Lokasi_Rak', lid)) L.baru(c, 'M_Lokasi_Rak', { ID_Lokasi: lid, Zona: z, Rak: '0' + r, Level: String(lv), Posisi: z + '-0' + r + '-' + lv, Kapasitas: z === 'A' ? 400 : z === 'B' ? 50 : 3000, Jenis_Lokasi: z === 'K' ? 'Konsinyasi' : 'Penyimpanan' }); } });
    [['ARM-001', 'B 9123 XYZ', 'Truk CDD', 2000, 21], ['ARM-002', 'D 8450 KLM', 'Pickup Box', 800, 5]].forEach(function (a) { if (!db().get('M_Armada', a[0])) L.baru(c, 'M_Armada', { ID_Armada: a[0], Plat_Nomor: a[1], Jenis: a[2], Kapasitas: a[3], Tanggal_Servis_Berikut: L.tambahHari(L.hariIni(), a[4]) }); });
    var seqProduk = function (prod, urut) { if (L.by('M_Proses', 'ID_Produk', prod).length) return; urut.forEach(function (x, i) { L.baru(c, 'M_Proses', { ID_Produk: prod, Urutan: i + 1, ID_Tahap: th[x[0]], Lead_Time_Hari: x[1], Status: 'Aktif' }, 'PRS', true); }); };
    seqProduk('BRG-PK400', [['Potong', 1], ['Las', 2], ['Galvanis', 3], ['Finishing', 1]]); seqProduk('BRG-RK01', [['Potong', 1], ['Las', 2], ['Finishing', 1]]);
    if (db().all('Work_Order').length) { jh(0); return { sudah: true }; }
    jh(-18);
    /* ----- transaksi contoh lewat logika asli ----- */
    var run = function (a, p, ctx) { return A[a].fn(ctx || c, p); }, mgr = ctxSeed(em('MGR'));
    var pp1 = run('popel.simpan', { row: { No_PO_Customer: 'PO-ME-7781', ID_Pelanggan: 'PLG-001', ID_Produk: 'BRG-PK400', Qty: 4, Tanggal: L.tambahHari(hr, -10), Tanggal_Kirim_Diminta: L.tambahHari(hr, 14) } }).id, pp2 = run('popel.simpan', { row: { No_PO_Customer: 'PO-ME-7790', ID_Pelanggan: 'PLG-001', ID_Produk: 'BRG-PK400', Qty: 2, Tanggal: L.tambahHari(hr, -8), Tanggal_Kirim_Diminta: L.tambahHari(hr, 10) } }).id;
    var pp3 = run('popel.simpan', { row: { No_PO_Customer: 'PO-ST-0155', ID_Pelanggan: 'PLG-002', ID_Produk: 'BRG-RK01', Qty: 10, Tanggal: L.tambahHari(hr, -3), Tanggal_Kirim_Diminta: L.tambahHari(hr, 25) } }).id;
    var wo1 = run('wo.buat', { popel: [pp1, pp2], Anggaran_Material: 30000000, Tanggal_Mulai: L.tambahHari(hr, -7), Tanggal_Target: L.tambahHari(hr, 10) }).id; run('wo.setujui', { id: wo1 }, mgr); id.wo1 = wo1;
    var wo2 = run('wo.buat', { popel: [pp3], Tanggal_Mulai: hr, Tanggal_Target: L.tambahHari(hr, 25) }).id; id.wo2 = wo2;   // Draft → menunggu persetujuan
    function poDanTerima(sup, items, wo, batchExp, konsi) {
      var po = run('po.buat', { ID_Supplier: sup, ID_WO: wo, items: items.map(function (i) { return { ID_Barang: i[0], Qty: i[1], Harga: i[2] }; }), Tanggal_Dibutuhkan: L.tambahHari(hr, -3) }); run('po.ajukan', { id: po.id }, mgr); id[po.id] = po.id; return po.id;
    }
    jh(-13);
    var po1 = poDanTerima('SUP-001', [['BRG-BP02', 14, 242500]], wo1), po2 = poDanTerima('SUP-002', [['BRG-SK01', 80, 95000]], wo1), po3 = poDanTerima('SUP-003', [['BRG-BM08', 120, 1500]], wo1), po4 = poDanTerima('SUP-004', [['BRG-CE04', 4, 320000]], wo1);
    var grnItems = { }; function terima(po, brg, qty, nb, exp) { var g = run('grn.buat', { ID_PO: po, No_Surat_Jalan_Supplier: 'SJ-' + nb, items: [{ ID_Barang: brg, Qty_Terima: qty, No_Batch: nb, Tanggal_Kedaluwarsa: exp || '' }] }); return g; }
    var g1 = terima(po1, 'BRG-BP02', 14, 'BP02-2611'), g2 = terima(po2, 'BRG-SK01', 80, 'SK01-2611'), g3 = terima(po3, 'BRG-BM08', 120, 'BM08-2611'), g4 = terima(po4, 'BRG-CE04', 4, 'CE04-2611', L.tambahHari(hr, 20));
    var gk = run('grn.buat', { Konsinyasi: 'Y', ID_Supplier: 'SUP-003', No_Surat_Jalan_Supplier: 'SJK-001', items: [{ ID_Barang: 'BRG-BM10', Qty_Terima: 2000, No_Batch: 'BM10-KONS', Harga: 2000 }] });
    jh(-12);
    var qcCtx = ctxSeed(em('QC')); db().all('QC_Antrean').filter(function (q) { return q.Keputusan === 'Menunggu' && q.Jenis === 'GRN'; }).forEach(function (q) { run('qc.putuskan', { ID_QC: q.ID_QC, keputusan: 'Release' }, qcCtx); });   // CE04 dibiarkan Hold untuk demo antrean QC
    var lokBB = { 'BRG-BP02': 'LOC-A01-L1', 'BRG-SK01': 'LOC-A01-L2', 'BRG-BM08': 'LOC-A02-L1', 'BRG-CE04': 'LOC-A02-L2', 'BRG-BM10': 'LOC-K01-L1' }; db().all('Batch_Lot').forEach(function (b) { if (b.Status_QC === 'Release' && lokBB[b.ID_Barang]) run('putaway.simpan', { ID_Batch: b.ID_Batch, ID_Lokasi: lokBB[b.ID_Barang] }); });
    jh(-2);
    var po5 = poDanTerima('SUP-004', [['BRG-CE04', 2, 320000]], wo1); terima(po5, 'BRG-CE04', 2, 'CE04-2612', L.tambahHari(hr, 90));   // dibiarkan Hold → tampil di antrean QC
    /* PO besar menunggu persetujuan Manajer (≥ batas) */
    var poB = run('po.buat', { ID_Supplier: 'SUP-001', ID_WO: wo1, items: [{ ID_Barang: 'BRG-BP02', Qty: 200, Harga: 242500 }], Tanggal_Dibutuhkan: L.tambahHari(hr, 5) }); run('po.ajukan', { id: poB.id }); id.poBesar = poB.id;
    jh(-8);
    /* produksi WO1: ambil material, Potong & Las selesai, Galvanis dikirim ke vendor (lewat tenggat) */
    var keb = L.hitungKebutuhan(db().get('Work_Order', wo1)), items = []; keb.forEach(function (k) { var rest = k.Qty_Butuh; L.kandidatPicking(k.ID_Barang, [KAT.BB, KAT.KON]).forEach(function (x) { if (rest <= 0) return; var q = Math.min(rest, x.qty); items.push({ ID_Barang: k.ID_Barang, ID_Batch: x.ID_Batch, lokasi: x.lokasi, kategori: x.kategori, qty: q }); rest = L.r3(rest - q); }); });
    run('picking.konfirmasi', { tujuan: 'PRODUKSI', ref: wo1, items: items });
    jh(-6);
    var pros = L.prosWO(wo1), opr = em('WH_OPR'); run('pro.lapor', { ID_PRO: pros[0].ID_PRO, Tanggal: L.hariIni(), Shift: '1', Operator: opr, Mesin: 'Gunting CNC-1', Qty_Jadi: 6, Qty_Reject: 0 }); jh(-5); run('pro.lapor', { ID_PRO: pros[1].ID_PRO, Tanggal: L.hariIni(), Shift: '1', Operator: opr, Mesin: 'Las MIG-2', Qty_Jadi: 5, Qty_Reject: 1, Alasan_Reject: 'Porositas las' });
    jh(-4);
    var sko = L.by('Subkontrak_Order', 'ID_WO', wo1)[0]; run('sko.atur', { ID_SKO: sko.ID_SKO, ID_Vendor: 'VND-001', Qty_Kirim: 5, Tenggat_Kembali: hr }, mgr); run('sko.kirim', { ID_SKO: sko.ID_SKO, Pengirim: 'Lukman Logistik', Kendaraan: 'B 9123 XYZ' }); db().update('Subkontrak_Order', sko.ID_SKO, { Tenggat_Kembali: L.tambahHari(hr, -1) }); id.sko1 = sko.ID_SKO;
    jh(-1);
    var pr = run('pr.buat', { Departemen: 'Maintenance', items: [{ ID_Barang: 'BRG-BM08', Qty: 300, Alasan: 'Perbaikan rak area A' }] }, ctxSeed(em('REQ'))); id.pr1 = pr.id;
    jh(0);
    return id;
  };
})();

/* ===== demo-env.js ===== */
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
