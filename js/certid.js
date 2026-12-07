/* Certification IDs.
   An ID like CCT-7KQ2-M9XD-4HFA holds 60 bits, scrambled with the program key so it looks random:
     month code   8 bits   months since January 2025 (covers January 2025 to April 2046)
     package     16 bits   which build issued it (1 = direct sales, other numbers = client companies)
     random      20 bits
     check       16 bits   rejects typos and made-up IDs
   The website reads the year, month and package back with CertID.read and the same key.
   tools/certid.py does the same in Python. */
(function (root) {
  var ALPHA = "0123456789ABCDEFGHJKMNPQRSTVWXYZ", M30 = 0x3FFFFFFF, BASE_YEAR = 2025;

  function mix(x) {
    x = x >>> 0;
    x ^= x >>> 16; x = Math.imul(x, 0x7feb352d);
    x ^= x >>> 15; x = Math.imul(x, 0x846ca68b);
    x ^= x >>> 16;
    return x >>> 0;
  }
  function keyWords(hex) {
    var k = [];
    for (var i = 0; i < 4; i++) k.push(parseInt(hex.substr(i * 8, 8), 16) >>> 0);
    return k;
  }
  function round(r, k, i) { return mix(((r ^ k[i]) + Math.imul(i + 1, 0x9e3779b9)) >>> 0) & M30; }
  function check(month, pkg, rnd, k) { return mix(mix(((month << 16) | pkg) ^ k[0]) ^ rnd ^ k[1]) & 0xFFFF; }

  function enc30(v) { var s = ""; for (var i = 5; i >= 0; i--) s += ALPHA[(v >>> (i * 5)) & 31]; return s; }
  function dec30(s) {
    var v = 0;
    for (var i = 0; i < 6; i++) { var d = ALPHA.indexOf(s[i]); if (d < 0) return -1; v = v * 32 + d; }
    return v;
  }

  function make(opts) {
    var k = keyWords(opts.key), y = opts.year, m = opts.month;
    var month = (y - BASE_YEAR) * 12 + (m - 1), pkg = opts.pkg & 0xFFFF, rnd = opts.random;
    if (month < 0 || month > 255) throw new Error("date out of range");
    if (rnd == null) {
      var a = new Uint32Array(1);
      (root.crypto || root.msCrypto).getRandomValues(a);
      rnd = a[0];
    }
    rnd = rnd & 0xFFFFF;
    var L = ((month << 22) | (pkg << 6) | (rnd >>> 14)) >>> 0;
    var R = (((rnd & 0x3FFF) << 16) | check(month, pkg, rnd, k)) >>> 0;
    for (var i = 0; i < 4; i++) { var t = R; R = (L ^ round(R, k, i)) >>> 0; L = t; }
    var s = enc30(L) + enc30(R);
    return opts.prefix + "-" + s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8);
  }

  function read(id, key, prefix) {
    var s = String(id || "").toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "");
    if (prefix && s.indexOf(prefix) === 0 && s.length === prefix.length + 12) s = s.slice(prefix.length);
    if (s.length !== 12) return { ok: false, reason: "length" };
    var L = dec30(s.slice(0, 6)), R = dec30(s.slice(6));
    if (L < 0 || R < 0) return { ok: false, reason: "characters" };
    var k = keyWords(key);
    for (var i = 3; i >= 0; i--) { var t = L; L = (R ^ round(L, k, i)) >>> 0; R = t; }
    var month = L >>> 22, pkg = (L >>> 6) & 0xFFFF, rnd = ((L & 63) << 14) | (R >>> 16);
    if ((R & 0xFFFF) !== check(month, pkg, rnd, k)) return { ok: false, reason: "check" };
    var year = BASE_YEAR + Math.floor(month / 12), mon = month % 12 + 1;
    return { ok: true, year: year, month: mon, pkg: pkg, expiresYear: year + 2, expiresMonth: mon };
  }

  root.CertID = { make: make, read: read };
  if (typeof module !== "undefined") module.exports = root.CertID;
})(typeof window !== "undefined" ? window : globalThis);
