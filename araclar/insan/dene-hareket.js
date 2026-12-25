// Hareket motorunu tarayıcısız dener: NaN var mı, kişi başına ne kadar sürüyor, basan ayak kayıyor mu?
const fs = require('fs'), yol = require('path'), K = yol.join(__dirname, '..', '..');
const oku = ad => fs.readFileSync(yol.join(K, ad), 'utf8');
global.Kasaba = { ANIMLER: 'calis, ara, cevir, uzan, yirt, kes, dov, dok, cok, otur, kumar, tras, dans, besle, ye, yas, ver, dua, bicak, goster, eller, supur'.split(', '), it: (x, z) => ({ x, z }) };
const IV = new Function(oku('insan-veri.js') + ';return InsanVeri;')(); global.Model = { veri: IV, KN: {} };
const H = new Function(oku('hareket.js') + ';return Hareket;')();
let kotu = 0;
for (let no = 0; no < 11; no++) {
  const k = H.kur(no, no === 10); let x = 0, z = 0; const yaw = 0.4;
  for (const h of [0, 1, 2, 3, ...Array.from({ length: 22 }, (_, i) => 10 + i), 0]) {
    H.sec(k, h); const v = h === 1 ? 1.6 : h === 2 ? 4.6 : 0;
    for (let i = 0; i < 90; i++) { z += v / 60 * Math.cos(yaw); x += v / 60 * Math.sin(yaw); H.ilerle(k, x, 0, z, yaw, 1 / 60); H.coz(k, 1 / 60, i % 3); }
    if ([...k.R, ...k.P].some(a => !isFinite(a))) { kotu++; console.log('NaN', no, h); }
  }
  H.oldur(k, 0, 1, false, true); if ([...k.P, ...k.R].some(a => !isFinite(a))) { kotu++; console.log('NaN ölü', no); } console.log(no, 'ölüm süresi', k.olu.sure.toFixed(2), 'kalça y', k.P[1].toFixed(3), 'baş y', k.P[13].toFixed(3));
}
console.log('NaN sayısı', kotu);
for (const [no, v] of [[0, 1.6], [0, 4.6], [4, 1.6], [2, 4.6]]) {
  const k = H.kur(no, false); H.sec(k, v > 3 ? 2 : 1); let z = 0, kay = 0, say = 0, e = null; for (let i = 0; i < 240; i++) { z += v / 60; H.ilerle(k, 0, 0, z, 0, 1 / 60); H.coz(k, 1 / 60, 0); }
  for (let i = 0; i < 300; i++) { z += v / 60; H.ilerle(k, 0, 0, z, 0, 1 / 60); H.coz(k, 1 / 60, 0); const a = [0, 1].map(y => (k.F[y].kip === 0 ? k.P[[16, 20][y] * 3 + 2] + z : null)); if (e) for (let y = 0; y < 2; y++) if (a[y] !== null && e[y] !== null) { kay += Math.abs(a[y] - e[y]); say++; } e = a; }
  const t0 = performance.now(); for (let i = 0; i < 20000; i++) { z += v / 60; H.ilerle(k, 0, 0, z, 0, 1 / 60); H.coz(k, 1 / 60, 0); } console.log('tip', no, 'hız', v, '→ basan ayağın kayması mm/kare', (kay / say * 1000).toFixed(2), '· kişi başına µs', ((performance.now() - t0) / 20000 * 1000).toFixed(1));
}
