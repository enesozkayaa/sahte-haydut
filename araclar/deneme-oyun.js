// Gerçek oyunu sessizce ve elle kare kare denemek için (sayfaya konsoldan yüklenir, oyunun parçası değil)
//   localhost:8780/?grafik=yuksek  →  (0,eval)(await (await fetch('araclar/deneme-oyun.js',{cache:'reload'})).text())
{ const K = window.AudioContext || window.webkitAudioContext; if (K && !K.susturuldu) { K.susturuldu = 1; const eski = K.prototype.createGain; Object.defineProperty(K.prototype, 'destination', { get() { return this._sus ??= (() => { const g = eski.call(this); g.gain.value = 0; return g; })(); } }); } HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; window.Audio = function () { return { play: () => Promise.resolve(), pause() { }, volume: 0, currentTime: 0 }; }; }
var HATA = window.HATA ??= []; if (!window.hataKur) { window.hataKur = 1; addEventListener('error', e => HATA.push(String(e.message) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => HATA.push('SOZ ' + (e.reason?.stack || e.reason))); const e = console.error; console.error = (...a) => { HATA.push(a.map(q => q?.stack || String(q)).join(' ').slice(0, 900)); e(...a); }; }
var bekle = ms => new Promise(r => setTimeout(r, ms)), kuyruk = window.kuyruk ??= [];
window.requestAnimationFrame = f => { kuyruk.push(f); return kuyruk.length; };
var kare = async (n = 1, ms = 16) => { for (let i = 0; i < n; i++) { kuyruk.length = 0; arTest.dongu(performance.now()); await bekle(ms); } };
var motorSay = 0;
var basla = async (rol = 'serif', ek = {}, kisi = 2) => {
  clearInterval(motorSay); const ayar = { ...arTest.ayarOku(), rolMod: 'secim', saat: 'ikindi', kasabali: 60, ...ek }; const L = [{ id: 'ben', ad: 'Deneme', rol }]; for (let i = 1; i < kisi; i++) L.push({ id: 'b' + i, ad: 'Arkadaş ' + i, rol: i === 1 ? (rol === 'serif' ? 'haydut' : 'serif') : (i % 2 ? 'haydut' : 'serif') });
  window.digerMesaj = {}; Motor.baslat(L, ayar, { kisiye: (id, m) => { if (id === 'ben') arTest.mesaj(m); else (digerMesaj[id] ??= []).push(m.tip); }, herkese: m => arTest.mesaj(m) });
  Ag.eveGonder = m => Motor.girdi('ben', m);
  let son = performance.now(); motorSay = setInterval(() => { const t = performance.now(), dt = Math.min(2, (t - son) / 1000); son = t; const n = Math.max(1, Math.ceil(dt / 0.15)); for (let i = 0; i < n; i++) Motor.adim(dt / n); }, 100);
  await kare(5, 30); return arTest.oyun()?.rol;
};
var kaydet = async (ad, L, sut = 3, W = 1650, H = 1080) => {      // L: [önce(), ...] her bakış için hazırlık işlevi (ya da null)
  const S = document.getElementById('sahne'), c = document.createElement('canvas'), sat = Math.ceil(L.length / sut); c.width = W; c.height = H; const x = c.getContext('2d'), w = W / sut, h = H / sat, oran = w / h;
  for (let i = 0; i < L.length; i++) { const B = await L[i]?.(); await kare(3, 10); kuyruk.length = 0; arTest.dongu(performance.now()); if (Array.isArray(B)) { const k = Sahne.kamera; k.position.set(B[0], B[1], B[2]); k.lookAt(B[3], B[4], B[5]); k.fov = B[6] || 40; k.updateProjectionMatrix(); k.updateMatrixWorld(); Gorsel.kesinti(); Sahne.ciz(0.016); Sahne.ciz(0.016); k.fov = 70; k.updateProjectionMatrix(); } const kw = Math.min(S.width, S.height * oran), kh = kw / oran; x.drawImage(S, (S.width - kw) / 2, (S.height - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 3, h - 3); }
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9)); await fetch('http://127.0.0.1:8872/' + ad + '.jpg', { method: 'POST', body: b }); return ad + ' ' + Math.round(b.size / 1024) + ' KB';
};
'deneme-oyun hazir'
