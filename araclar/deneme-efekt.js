// Efekt, fizik ve ses denemesi (kasabanın içinde). SES ÇIKARMAZ: sesler yalnız OfflineAudioContext ile sayıya dökülür.
// deneme.html?js=yapi.js,ic.js,cami.js,sokak.js,fizik.js,efekt.js,ses.js&d=deneme-efekt&saat=ikindi&grafik=yuksek
// Konsol: pano([{x,y,z,yaw,pitch, once(){…}, gec: sn, ad: 'yazı'}, …], sütun); await kaydet('D-ad') · olc() · await sesOlc()
window.elle = Q.get('canli') !== '1';
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(+(Q.get('fov') || 60), 1, 0.08, 2600);
Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene);
{ const yer = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), Doku.mat('kum', {})), u = yer.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 400, u.getY(i) * 400); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; scene.add(yer); }
Ic.malzemeler?.(); Yapilar.kur(scene, { cami: typeof Cami === 'undefined' ? null : Cami.dis, genel: Sokak.kur }); Sokak.ekle(scene); Ic.kur(scene, typeof Cami === 'undefined' ? {} : { cami: Cami.ic }); Gorsel.ORTAK.zIsikH.value = Ic.isikHaritasi();
Efekt.kur(scene); Fizik.kur(); Yapilar.bacalar.forEach((b, i) => { if (i % 3 !== 2) Efekt.kaynak('baca' + i, { x: b.x, y: b.y, z: b.z, tur: 'baca' }); }); Ic.lambalar.filter(l => l.ates).forEach((l, i) => Efekt.kaynak('ates' + i, { x: l.x, y: l.y, z: l.z, tur: l.bina === 'firin' ? 'firin' : 'ocak' }));
let saatAd = '';
function saatAyarla(ad) { saatAd = ad; const g = { gece: 1, aksam: 0.4 }[ad] || 0, l = ad === 'gece' ? 11 : 9; scene.environment = Gok.ayarla(ad, [0.30, 0.22, 0.14]); Yapilar.gece(g); Sokak.gece(g ? 0.35 + 0.65 * g : 0); Efekt.ortam({ gece: g, saat: ad }); Gorsel.ORTAK.zLamba.value.setRGB(l, l * 0.56, l * 0.24); if (Gorsel.ORTAK.zLambaDis) Gorsel.ORTAK.zLambaDis.value = g ? 0.3 + 0.7 * g : 0; Gorsel.kesinti(); Gorsel.golgeYenile(); }
saatAyarla(Q.get('saat') || 'ikindi');

// Boy ölçüsü için manken (karakter.js olmadan da çalışsın)
const mk = new THREE.MeshStandardMaterial({ color: 0x6a5a4a, roughness: 0.9 }), adamlar = [];
function adam(x, z, yaw = 0, y = 0) { const g = new THREE.Group(), e = (geo, px, py, pz, rx = 0) => { const m = new THREE.Mesh(geo, mk); m.position.set(px, py, pz); m.rotation.x = rx; m.castShadow = m.receiveShadow = true; g.add(m); }; e(new THREE.CapsuleGeometry(0.2, 0.5, 4, 12), 0, 1.15, 0); e(new THREE.CapsuleGeometry(0.09, 0.7, 4, 10), -0.1, 0.45, 0); e(new THREE.CapsuleGeometry(0.09, 0.7, 4, 10), 0.1, 0.45, 0); e(new THREE.SphereGeometry(0.12, 16, 12), 0, 1.68, 0); e(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), 0, 1.76, 0); e(new THREE.CapsuleGeometry(0.05, 0.5, 4, 8), -0.24, 1.42, 0.3, Math.PI / 2); g.position.set(x, y, z); g.rotation.y = yaw; scene.add(g); adamlar.push(g); return g; }
const goz = { x: 0, y: 1.7, z: 8, yaw: Math.PI, pitch: 0, fov: 60 }, heKare = [];
function kareYurut(dt, ciz = true) {
  cam.aspect = innerWidth / innerHeight; cam.fov = goz.fov; cam.updateProjectionMatrix(); cam.position.set(goz.x, goz.y, goz.z); cam.rotation.set(goz.pitch, goz.yaw + Math.PI, 0, 'YXZ'); cam.updateMatrixWorld(); heKare.forEach(f => f(dt)); Fizik.guncelle(dt); Efekt.guncelle(dt, cam);
  if (ciz) { Ic.guncelle(cam); Sokak.guncelle(dt, Gorsel.ORTAK.zZaman.value); Gorsel.ciz(scene, cam, dt); } else Gorsel.ORTAK.zZaman.value += dt;
}
function don(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) kareYurut(dt); return Gorsel.olcum; }
let sonK = performance.now(); (function dongu() { requestAnimationFrame(dongu); const s = performance.now(), dt = Math.min(0.05, (s - sonK) / 1000); sonK = s; if (!window.elle) kareYurut(dt); })();
// Birden çok bakış tek resimde. once(): kareden önce yapılacak iş · gec: ondan sonra kaç saniye geçsin
function pano(L, sut = 2, W = 1500, H = 1000) {
  let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5'; document.body.append(c); }
  const S = document.getElementById('sahne'), sat = Math.ceil(L.length / sut); c.width = W; c.height = H; const x = c.getContext('2d'), w = W / sut, h = H / sat, oran = w / h; goz.fov = 60;
  L.forEach((b, i) => {
    const y = goz.x + goz.z + goz.yaw; for (const k of ['x', 'y', 'z', 'yaw', 'pitch', 'fov']) if (b[k] !== undefined) goz[k] = b[k]; if (y !== goz.x + goz.z + goz.yaw) { Gorsel.kesinti(); don(2); } b.once?.();
    const n = Math.max(1, Math.round((b.gec ?? 0.034) * 60)); for (let j = 0; j < n; j++) kareYurut(1 / 60, j > n - 4); const kw = Math.min(S.width, S.height * oran), kh = kw / oran; x.drawImage(S, (S.width - kw) / 2, (S.height - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 2, h - 2);
    if (b.ad) { x.font = '15px system-ui'; x.fillStyle = '#000a'; x.fillRect((i % sut) * w + 4, Math.floor(i / sut) * h + 4, x.measureText(b.ad).width + 12, 21); x.fillStyle = '#fff'; x.fillText(b.ad, (i % sut) * w + 10, Math.floor(i / sut) * h + 20); }
  });
  return JSON.stringify({ tanecik: Efekt.sayi, ...Gorsel.olcum });
}
const panoKapat = () => document.getElementById('pano')?.remove();
const vek = (x, y, z) => new THREE.Vector3(x, y, z);
function atis(x, y, z, hx, hy, hz, ek = {}) { const o = vek(x, y, z), d = vek(hx, hy, hz).sub(o), uz = d.length(); d.normalize(); Efekt.atis({ o, d, uz, uzaklik: 5, ...ek }); }
// Bir yüzeye yakından bak: bina yüzünde (u, y) noktası; kamera uz m önünde, yana kaymış. Dönen nesnede vur(): oraya ateş et
function yuzNokta(id, u, y, yuz = 'on') { const b = Kasaba.binaBul(id), s = yuz === 'arka' ? -1 : 1, yan = yuz === 'sag' ? 1 : yuz === 'sol' ? -1 : 0, p = yan ? Kasaba.dunya(b, yan * (b.g / 2 + 0.2), u) : Kasaba.dunya(b, u, s * (b.d / 2 + 0.2)), q = yan ? Kasaba.dunya(b, yan * (b.g / 2 + 1.2), u) : Kasaba.dunya(b, u, s * (b.d / 2 + 1.2)); return { x: p.x, y, z: p.z, nx: q.x - p.x, nz: q.z - p.z }; }
function yakin(p, uz = 1.5, yan = 0.6, yuk = 0.15, fov = 40) { const x = p.x + p.nx * uz - p.nz * yan, z = p.z + p.nz * uz + p.nx * yan, y = p.y + yuk; return { x, y, z, yaw: Math.atan2(p.x - x, p.z - z), pitch: Math.atan2(p.y - y, Math.hypot(p.x - x, p.z - z)), fov, vur: () => atis(p.x + p.nx * 5 + p.nz * 1.2, 1.4, p.z + p.nz * 5 - p.nx * 1.2, p.x, p.y, p.z) }; }
function cift(p, ad, o = {}) { const k = yakin(p, o.uz, o.yan, o.yuk, o.fov); return [{ ...k, once: k.vur, gec: 0.10, ad: ad + ' 80 ms' }, { ...k, gec: o.sonra ?? 2, ad: ad + ' 2 sn' }]; }
// Kalabalık çatışma: işlemci yükü (ms/kare)
function olc(kare = 240) {
  const kay = [], ciz = []; for (let i = 0; i < kare; i++) {
    if (i % 12 === 0) atis(-6 + i % 24, 1.4, 4, 10, 1 + (i % 3), -9.3); if (i % 5 === 0) for (let j = 0; j < 9; j++) { const t = i / 60 * 4.2; Efekt.kosuTozu(-20 + j * 4, 0.12, -4 + (t + j) % 9, 0); Efekt.ayakIzi(-20 + j * 4, -4 + (t + j) % 9, 0, i % 2); Efekt.adimTozu(-20 + j * 4, 0, -4 + (t + j) % 9, 0, 2); }
    if (i % 20 === 0) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.25, 8), mk); m.position.set(Math.random() * 6 - 3, 2, 3); scene.add(m); Fizik.birak(m, { v: [Math.random() * 3, 2, 0], w: [5, 3, 8], omur: 6 }); }
    const t0 = performance.now(); Fizik.guncelle(1 / 60); const t1 = performance.now(); Efekt.guncelle(1 / 60, cam); const t2 = performance.now(); kay.push([t1 - t0, t2 - t1]); Gorsel.ciz(scene, cam, 1 / 60); ciz.push(performance.now() - t2);
  }
  const s = kay.slice(30), ort = k => +(s.reduce((a, b) => a + b[k], 0) / s.length).toFixed(3), en = k => +s.map(a => a[k]).sort((a, b) => a - b)[Math.floor(s.length * 0.97)].toFixed(3); return JSON.stringify({ fizikOrt: ort(0), fizik97: en(0), efektOrt: ort(1), efekt97: en(1), cizOrt: +(ciz.reduce((a, b) => a + b, 0) / ciz.length).toFixed(2), tanecik: Efekt.sayi, cisim: Fizik.canli.length, ...Gorsel.olcum });
}
// ---------- Sesler: hoparlörsüz ölçüm. Eski ve yeni işaret sesleri yan yana: tepe, en yüksek 50 ms ortalaması, süre (-46 dB) ----------
async function kayit(yap, sn = 1.6, sr = 44100) { const c = new OfflineAudioContext(1, sn * sr, sr); yap(c); return (await c.startRendering()).getChannelData(0); }
// kulak ağırlığı (K süzgeci) ve en yüksek 50 ms ortalaması
function kAg(d, sr) { const biq = (b0, b1, b2, a0, a1, a2) => x => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }; let w = 2 * Math.PI * 1681.97 / sr, al = Math.sin(w) / 1.4144, c = Math.cos(w); const A = 10 ** (3.99984 / 40), q = 2 * Math.sqrt(A) * al, s1 = biq(A * (A + 1 + (A - 1) * c + q), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - q), A + 1 - (A - 1) * c + q, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - q); w = 2 * Math.PI * 38.135 / sr; al = Math.sin(w) / 1.0006; c = Math.cos(w); return biq((1 + c) / 2, -1 - c, (1 + c) / 2, 1 + al, -2 * c, 1 - al)(s1(d)); }
function enRms(d, sr, sn = 0.05) { const w = Math.round(sn * sr); let e = 0, m = 0; for (let i = 0; i < d.length; i++) { e += d[i] * d[i] - (i >= w ? d[i - w] ** 2 : 0); m = Math.max(m, e / w); } return Math.sqrt(Math.max(0, m)); }
function olcu(d, sr = 44100) { let t = 0, son = 0; for (let i = 0; i < d.length; i++) t = Math.max(t, Math.abs(d[i])); for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > t * 0.005 && Math.abs(d[i]) > 1e-4) son = i; return { tepe: t, rms: enRms(d, sr), kulak: enRms(kAg(d, sr), sr), sure: son / sr }; }
// eskinin ORTALAMASI ile yeninin EN YÜKSEĞİ karşılaştırılır
async function sesOlc(tur = 6) {
  const m = await (await fetch('../eski/ses.js')).text(), S = [], L = [['ates', 0], ['ates', 15], ['ates', 30], ['ates', 80], ['adim', 1], ['adim', 1, { zemin: 'tahta' }], ['adim', 1, { zemin: 'hali' }], ['adim', 0.45, { zemin: 'kum' }], ['havla', 1], ['havla', 0.3], ...['bildirim', 'is', 'gorev', 'posta', 'iyi', 'kotu', 'kelepce', 'hapis', 'inle', 'tik', 'kazandi', 'kaybetti'].map(a => [a])], K = ['tepe', 'rms', 'kulak', 'sure']; Ses._dene = true;
  for (const [ad, ...a] of L) { const e = { tepe: 0, rms: 0, kulak: 0, sure: 0 }, y = { ...e }; for (let i = 0; i < tur; i++) { const E = olcu(await kayit(c => { new Function('Ag', m + ';return Ses;')({ ctxAl: () => c })[ad](...a); })), Y = olcu(await kayit(c => { window.Ag = { ctxAl: () => c }; Ses[ad](...a); })); window.Ag = { ctxAl: () => null }; for (const k of K) { e[k] += E[k] / tur; y[k] = Math.max(y[k], Y[k]); } } S.push(`${ad} ${a[1]?.zemin || a[0] || ''}: ` + K.map(k => `${k} ${e[k].toFixed(3)}→${y[k].toFixed(3)}`).join('  ') + (K.every(k => y[k] <= e[k] * (k === 'tepe' ? 1.06 : 1.02) + 0.0015) ? '  tamam' : '  FAZLA')); }
  return S;
}
// Konumlu sesler: cevre kapalıyken sessiz, açıkken hep yumuşak; aynı anda çalan ses sayısı sınırlı
async function cevreOlc() {
  Ses._dene = true; const S = [], ad = Object.keys(Ses.YER); Ses.dinleyici(0, 1.6, 6, Math.PI);
  for (const cv of [false, true]) { Ses.cevre = cv; for (const a of ad) { const o = olcu(await kayit(c => { window.Ag = { ctxAl: () => c }; Ses.yer(a, 1.5, 1, 4, { guc: 1 }); })), u = cv ? olcu(await kayit(c => { window.Ag = { ctxAl: () => c }; Ses.yer(a, 14, 1, -8, { guc: 1 }); })) : o; if (cv || o.tepe > 0) S.push(`${cv ? 'açık' : 'KAPALI'} ${a}: 2,5 m kulak ${o.kulak.toFixed(4)} tepe ${o.tepe.toFixed(3)} süre ${o.sure.toFixed(2)}` + (cv ? ` · 20 m ${u.kulak.toFixed(4)}` : '')); } }
  let en = 0; const cok = olcu(await kayit(c => { window.Ag = { ctxAl: () => c }; for (let i = 0; i < 200; i++) Ses.yer(ad[i % ad.length], 1, 1, 5, { guc: 1 }); for (let i = 0; i < 6; i++) Ses.ates(0); en = Ses.calanlar.tek; })); S.push(`200 ses + 6 atış üst üste: çalan ${en}, tepe ${cok.tepe.toFixed(3)}`); Ses.cevre = false; window.Ag = { ctxAl: () => null }; return S;
}
// Tayf resmi: her ses için üstte dalga, altta 0-8 kHz tayf (kulakla değil gözle denetim)
function tayf(L, sut = 6, W = 1680, H = 1080) {
  let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5'; document.body.append(c); } c.width = W; c.height = H; const x = c.getContext('2d'), sat = Math.ceil(L.length / sut), w = W / sut | 0, h = H / sat | 0; x.fillStyle = '#111'; x.fillRect(0, 0, W, H); const N = 512, re = new Float32Array(N), im = new Float32Array(N), rapor = [];
  const fft = () => { for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let l = 2; l <= N; l <<= 1) { const a = -2 * Math.PI / l; for (let i = 0; i < N; i += l) for (let k = 0; k < l / 2; k++) { const wr = Math.cos(a * k), wi = Math.sin(a * k), p = i + k, q = p + l / 2, tr = re[q] * wr - im[q] * wi, ti = re[q] * wi + im[q] * wr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; } } };
  L.forEach((ad, i) => { const t0 = performance.now(), { sr, d } = Ses.ornek(ad), ms = performance.now() - t0, X = (i % sut) * w, Y = Math.floor(i / sut) * h, gw = w - 6, gh = h * 0.72 | 0, o = olcu(d, sr), im2 = x.createImageData(gw, gh); let z = 0; for (let k = 1; k < d.length; k++) if (!isFinite(d[k])) z++; for (let a = 0; a < gw; a++) { const s = Math.floor(a / gw * d.length) - N / 2; for (let k = 0; k < N; k++) { re[k] = (d[s + k] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / N)); im[k] = 0; } fft(); for (let b = 0; b < gh; b++) { const f = (1 - b / gh) ** 1.6 * 8000, q = Math.min(N / 2 - 1, f / sr * N | 0), db = 20 * Math.log10(Math.hypot(re[q], im[q]) / 40 + 1e-6), v = Math.max(0, Math.min(1, (db + 62) / 62)), p = (b * gw + a) * 4; im2.data[p] = 255 * Math.min(1, v * 1.7); im2.data[p + 1] = 255 * Math.max(0, v * 1.7 - 0.6); im2.data[p + 2] = 255 * Math.max(0, 0.25 * v + (v > 0.8 ? (v - 0.8) * 4 : 0)); im2.data[p + 3] = 255; } } x.putImageData(im2, X, Y + 18); x.strokeStyle = '#7cf'; x.beginPath(); for (let a = 0; a < gw; a++) { let m = 0; const s = Math.floor(a / gw * d.length), e = Math.floor((a + 1) / gw * d.length); for (let k = s; k < e; k++) m = Math.max(m, Math.abs(d[k])); x.moveTo(X + a, Y + 18 + gh + (h - gh - 20) * (0.5 - m / 2)); x.lineTo(X + a, Y + 18 + gh + (h - gh - 20) * (0.5 + m / 2)); } x.stroke(); x.fillStyle = '#fff'; x.font = '13px system-ui'; x.fillText(`${ad}  ${(d.length / sr).toFixed(2)} sn  rms ${o.rms}`, X + 3, Y + 13); rapor.push([ad, +(d.length / sr).toFixed(2), o.rms, Math.round(ms) + 'ms', z ? 'BOZUK' : ''].join(' ')); });
  return rapor;
}
document.title = 'hazir';
