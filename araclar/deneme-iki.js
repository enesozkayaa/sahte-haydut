// İki sekmeyle gerçek online deneme: sessiz, sekme gizliyken de tam hızda, çizim yapmadan.
//   İki sekmede de önce deneme-oyun.js, sonra bu dosya yüklenir. Ev: await ikiOda(); misafir: await ikiKatil('KOD'); ev: await ikiBasla(); ikisinde: ikiRapor()
var iki = window.iki ??= (() => {
  const W = new Worker(URL.createObjectURL(new Blob(['const T = new Map(); onmessage = e => { const [t, id, ms] = e.data; if (t) T.set(id, setInterval(() => postMessage(id), ms)); else { clearInterval(T.get(id)); T.delete(id); } };']))), F = new Map(), eskiC = window.clearInterval.bind(window); let say = 5e6;
  W.onmessage = e => F.get(e.data)?.(); window.setInterval = (f, ms, ...a) => { const id = ++say; F.set(id, () => f(...a)); W.postMessage([1, id, ms || 4]); return id; }; window.clearInterval = id => { if (F.delete(id)) W.postMessage([0, id]); else eskiC(id); };
  const o = { iz: new Map(), kare: 0, enUzun: 0, son: 0, kayit: false }; Sahne.ciz = () => { };
  setInterval(() => {
    const t = performance.now(); if (!arTest.oyun()) { o.son = t; return; } kuyruk.length = 0; arTest.dongu(t); o.kare++; if (o.son) o.enUzun = Math.max(o.enUzun, t - o.son); o.son = t;
    if (o.kayit) arTest.varliklar.forEach((v, no) => { let L = o.iz.get(no); if (!L) o.iz.set(no, L = []); L.push([t, v.x, v.z, v.h, v.durum ? 1 : 0]); });
  }, 16); return o;
})();
var ikiBekle = async (f, sn = 25) => { for (let i = 0; i < sn * 10; i++) { const r = f(); if (r) return r; await new Promise(q => { const id = setInterval(() => { clearInterval(id); q(); }, 100); }); } return null; };
var ikiAd = ad => { const k = document.getElementById('adim'); k.value = ad; k.dispatchEvent(new Event('input')); };
var ikiOda = async () => { ikiAd('Deneme 1'); document.getElementById('odaKurBtn').click(); return ikiBekle(() => Ag.kod); };
var ikiKatil = async kod => { ikiAd('Deneme 2'); document.getElementById('odaKoduGir').value = kod; document.getElementById('katilBtn').click(); return ikiBekle(() => Ag.oyuncular?.length > 1); };
var ikiTus = (kod, bas = true) => window.dispatchEvent(new KeyboardEvent(bas ? 'keydown' : 'keyup', { code: kod, key: kod, bubbles: true }));
// yürüyenlerin hızı ne kadar dalgalanıyor: 0,25 sn'lik parçalarda ortalamadan sapma (%), düz ve kesintisiz yürüyüş
var ikiRapor = () => { const S = []; iki.iz.forEach((L, no) => { let H = []; const bit = () => { if (H.length >= 6) { const m = H.reduce((a, b) => a + b, 0) / H.length, s = Math.sqrt(H.reduce((a, b) => a + (b - m) ** 2, 0) / H.length); S.push({ no, hiz: +m.toFixed(2), sapma: +(100 * s / m).toFixed(1), sn: H.length / 4 }); } H = []; }; let i = 0; for (let j = 1; j < L.length; j++) { if (L[j][3] !== L[i][3] || !(L[j][3] === 1 || L[j][3] === 2) || L[j][4]) { bit(); i = j; continue; } if (L[j][0] - L[i][0] >= 250) { H.push(Math.hypot(L[j][1] - L[i][1], L[j][2] - L[i][2]) / (L[j][0] - L[i][0]) * 1000); i = j; } } bit(); }); return S; };
'deneme-iki hazir';
