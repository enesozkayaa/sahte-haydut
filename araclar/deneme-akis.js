// Gerçek oyunu "sanal saatle" dener: ev sahibi, dalgalı internet ve misafir ekranı tek sayfada, sessizce.
//   önce araclar/deneme-oyun.js yüklenir, sonra bu dosya; ardından: await akisBasla('serif'); akisGec(20); akisRapor()
var akis = window.akis ??= {};
var akisBasla = async (rol = 'serif', ek = {}, z = 1) => {
  clearInterval(motorSay); const A = akis; A.z = z; A.gn ??= performance.now.bind(performance); A.dn ??= Date.now.bind(Date); A.t = A.gn(); A.fark = A.dn() - A.t; performance.now = () => A.t; Date.now = () => Math.round(A.t + A.fark);
  let tohum = 7; A.rn = () => (tohum = tohum * 16807 % 2147483647) / 2147483647; A.gec = () => A.z ? 35 + A.rn() * 40 * A.z + (A.rn() < 0.03 * A.z ? 80 : 0) : 0; A.ag = []; A.yolla = f => { A.ag.push([A.t + A.gec(), A.ag.length, f]); }; A.iz = new Map();
  const ayar = { ...arTest.ayarOku(), rolMod: 'secim', saat: 'ikindi', kasabali: 60, ...ek }, kop = m => JSON.parse(JSON.stringify(m)), D = rol === 'serif' ? 'haydut' : 'serif', L = [{ id: 'ben', ad: 'Deneme', rol }, { id: 'b1', ad: 'Arkadaş', rol: D }, { id: 'b2', ad: 'Arkadaş 2', rol: D }];
  A.baskasi = {}; const sirali = {}; const gonder = (k, f) => { const v = Math.max((sirali[k] || 0) + 0.01, A.t + A.gec()); sirali[k] = v; A.ag.push([v, 0, f]); };      // WebRTC sıralı: geç kalan arkadakini de bekletir
  A.gonder = gonder; Motor.baslat(L, ayar, { kisiye: (id, m) => { const q = kop(m); if (id === 'ben') gonder('ben', () => arTest.mesaj(q)); else (A.baskasi[id] ??= []).push(q); }, herkese: m => { const q = kop(m); gonder('ben', () => arTest.mesaj(q)); } });
  Ag.eveGonder = m => { const q = kop(m); gonder('ev', () => Motor.girdi('ben', q)); };
  A.sonM = A.t; A.tM = A.t; A.tK = A.t; A.tB = A.t; A.sonB = 0; A.b = null; A.ciz = false; if (!A.asilCiz) { A.asilCiz = Sahne.ciz; Sahne.ciz = dt => { if (akis.ciz) A.asilCiz(dt); }; }
  akisGec(1.5); return arTest.oyun()?.rol;
};
// b1 gerçek bir oyuncu gibi yürür: kendi saatiyle, düzensiz aralıklarla konum yollar
var akisBen = (yol, hiz, kos = 0) => { akis.b = { yol, i: 0, x: yol[0].x, z: yol[0].z, y: yol[0].y || 0, yaw: 0, hiz, kos, no: akis.b?.no }; };
var akisGec = sn => {
  const A = akis, son = A.t + sn * 1000; let n = 0;
  while (A.t < son) {
    A.ag.sort((p, q) => p[0] - q[0]); const s = Math.min(A.tM, A.tK, A.b ? A.tB : 1e18, A.ag.length ? A.ag[0][0] : 1e18); A.t = Math.max(A.t, s);
    if (A.ag.length && A.ag[0][0] === s) { A.ag.shift()[2](); continue; }
    if (s === A.tM) { const dt = Math.min(2, (A.t - A.sonM) / 1000); A.sonM = A.t; for (let i = 0, k = Math.max(1, Math.ceil(dt / 0.15)); i < k; i++) Motor.adim(dt / k); A.tM += 100 + A.rn() * 9 * A.z + (A.rn() < 0.02 * A.z ? 50 : 0); continue; }
    if (A.b && s === A.tB) {
      const b = A.b, d = 16.7 + (A.rn() - 0.5) * 5 * A.z; A.tB += d; let kal = b.hiz * d / 1000; while (kal > 0 && b.i < b.yol.length - 1) { const h = b.yol[b.i + 1], ux = h.x - b.x, uz = h.z - b.z, l = Math.hypot(ux, uz); if (l <= kal) { b.x = h.x; b.z = h.z; b.i++; kal -= l; } else { b.x += ux / l * kal; b.z += uz / l * kal; kal = 0; const q = Math.atan2(ux, uz); b.yaw += ((q - b.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; } }
      if (b.i >= b.yol.length - 1) { b.yol.reverse(); b.i = 0; } b.y = Kasaba.zeminY(b.x, b.z, b.y); if (A.t - A.sonB > 66) { A.sonB = A.t; const m = { tip: 'konum', t: Math.round(A.t + 123456), x: +b.x.toFixed(2), z: +b.z.toFixed(2), y: +b.y.toFixed(2), yaw: +b.yaw.toFixed(2), h: b.kos ? 2 : 1 }; A.gonder('b1', () => Motor.girdi('b1', m)); } continue;
    }
    const dt = A.t - (A.sonK ?? A.t); A.sonK = A.t; kuyruk.length = 0; arTest.dongu(A.t); n++; A.tK += 16.7 + (A.rn() - 0.5) * 8 * A.z + (A.rn() < 0.015 * A.z ? 55 : 0); if (dt > 0) arTest.varliklar.forEach((v, no) => { let L = A.iz.get(no); if (!L) A.iz.set(no, L = []); const F = v.g.userData.kisi?.h; L.push([A.t, v.x, v.z, v.h, F ? F.F[0].kip : 0, F ? F.F[1].kip : 0, F ? F.F[0].bx : 0, F ? F.F[0].bz : 0, F ? F.F[1].bx : 0, F ? F.F[1].bz : 0, v.durum, F ? F.P[1] : 0]); });
  } return n;
};
// her yürüyen için: hız dalgası, adım boyu ve süresi düzenli mi (yalnız düz ve kesintisiz yürüyüş parçaları)
var akisRapor = (enAz = 2.2) => {
  const S = []; akis.iz.forEach((L, no) => {
    let bas = -1; const bitir = son => { if (bas < 0) return; const P = L.slice(bas, son); bas = -1; const kes = P.filter(q => q[0] > P[0][0] + 700 && q[0] < P[P.length - 1][0] - 500); if (kes.length < 20 || kes[kes.length - 1][0] - kes[0][0] < enAz * 1000) return; let hz = []; for (let i = 1; i < kes.length; i++) hz.push(Math.hypot(kes[i][1] - kes[i - 1][1], kes[i][2] - kes[i - 1][2]) / (kes[i][0] - kes[i - 1][0]) * 1000); const ort = hz.reduce((a, b) => a + b) / hz.length, ss = Math.sqrt(hz.reduce((a, b) => a + (b - ort) ** 2, 0) / hz.length);
      const ad = []; for (let i = 1; i < kes.length; i++) for (const y of [0, 1]) if (kes[i - 1][4 + y] === 1 && kes[i][4 + y] === 0) ad.push([kes[i][0], kes[i][6 + y * 2], kes[i][7 + y * 2], y]); const boy = [], sur = [], ay = [[], []]; for (let i = 1; i < ad.length; i++) { const b = Math.hypot(ad[i][1] - ad[i - 1][1], ad[i][2] - ad[i - 1][2]); boy.push(b); sur.push(ad[i][0] - ad[i - 1][0]); ay[ad[i][3]].push(b); if (ad[i][3] === ad[i - 1][3]) S.ayni = (S.ayni || 0) + 1; }
      const o = l => l.reduce((a, b) => a + b, 0) / (l.length || 1), d = l => { const m = o(l); return Math.sqrt(o(l.map(q => (q - m) ** 2))); }, kl = kes.map(q => q[11]); S.push({ no, kos: P[P.length >> 1][3] === 2 ? 1 : 0, sn: +((kes[kes.length - 1][0] - kes[0][0]) / 1000).toFixed(1), hiz: +ort.toFixed(2), dalga: +(ss / ort * 100).toFixed(1), adim: ad.length, boy: +o(boy).toFixed(2), boySap: +(d(boy) * 100).toFixed(1), sol: +o(ay[0]).toFixed(2), sag: +o(ay[1]).toFixed(2), sureSap: Math.round(d(sur)), kalca: +((Math.max(...kl) - Math.min(...kl)) * 100).toFixed(1) }); };
    for (let i = 1; i < L.length; i++) { const h = L[i][3], yur = (h === 1 || h === 2) && !L[i][10]; if (yur && bas < 0) bas = i; else if (!yur || h !== L[i - 1][3]) bitir(i); } bitir(L.length);
  }); return S;
};
'deneme-akis hazir';
