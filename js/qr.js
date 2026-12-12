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
if (typeof module !== 'undefined') module.exports = QrLib;
