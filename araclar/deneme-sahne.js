// Oyunun gerçek sahnesi (Sahne.hazirla) ile deneme: bütün parçalar birlikte.
//   deneme.html?js=insan-veri.js,model.js,hareket.js,karakter.js,yapi.js,ic.js,cami.js,sokak.js,doga.js,hayvan-veri.js,hayvan.js,tren.js,fizik.js,efekt.js,sahne.js&d=deneme-sahne&saat=gece
// konsol: await gor('ad', [[x,y,z,yaw,pitch,fov?],…], sütun)   saat('gece')   olc()
window.HATA = []; addEventListener('error', e => HATA.push(String(e.message) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno)); { const e = console.error; console.error = (...a) => { HATA.push(a.map(q => q?.stack || String(q)).join(' ').slice(0, 900)); e(...a); }; }
if (typeof Karakter === 'undefined' || !Karakter.hazirla) { window.SAHTE = 1; (0, eval)('var Karakter; Karakter = { TIPLER: [], hazirla: async () => {}, yap: () => { const g = new THREE.Group(); g.userData.boy = 1; return g; }, canlandir() {}, yokEt() {}, vur() {}, elSilah: () => new THREE.Group(), haber: {} };'); }
window.elle = true; let kurMs = 0; const goz = { x: 0, y: 1.7, z: 0, yaw: 0, pitch: 0, fov: 70 }, ek = [];
const bekle = ms => new Promise(r => setTimeout(r, ms));
(async () => { const t = performance.now(); await Sahne.hazirla(document.getElementById('sahne'), (a, o) => { document.title = Math.round(o * 100) + ' ' + a; }); kurMs = Math.round(performance.now() - t); Sahne.saatAyarla(Q.get('saat') || 'ikindi'); don(3); document.title = 'hazir'; })();
function kareCiz(dt = 1 / 60) { const k = Sahne.kamera; k.aspect = innerWidth / innerHeight; k.fov = goz.fov; k.updateProjectionMatrix(); k.position.set(goz.x, goz.y, goz.z); k.rotation.set(goz.pitch, goz.yaw + Math.PI, 0, 'YXZ'); k.updateMatrixWorld(); ek.forEach(f => f(dt)); Sahne.sabitKisiler(dt, false); Sahne.guncelle(dt, []); Sahne.ciz(dt); }
function don(n = 1, dt) { for (let i = 0; i < n; i++) kareCiz(dt); return Gorsel.olcum; }
const saat = a => { Sahne.saatAyarla(a); don(2); };
function pano(L, sut = 3, n = 3, W = 1650, H = 1080) {
  let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5'; document.body.append(c); }
  const S = document.getElementById('sahne'), sat = Math.ceil(L.length / sut); c.width = W; c.height = H; const x = c.getContext('2d'), w = W / sut, h = H / sat, oran = w / h; let r;
  L.forEach((b, i) => { Object.assign(goz, { x: b[0], y: b[1], z: b[2], yaw: b[3], pitch: b[4] || 0, fov: b[5] || 62 }); b[6]?.(); Gorsel.kesinti(); Gorsel.golgeYenile(); for (let j = 0; j < 14; j++) { Gorsel.ekPoz = 1; } r = don(n, 0.25); const sw = S.width, sh = S.height, kw = Math.min(sw, sh * oran), kh = kw / oran; x.drawImage(S, (sw - kw) / 2, (sh - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 3, h - 3); });
  return r;
}
async function gor(ad, L, sut = 3, W = 1650, H = 1080, n = 3) { const r = pano(L, sut, n, W, H); const y = await kaydet(ad, document.getElementById('pano'), W); document.getElementById('pano').remove(); return JSON.stringify({ y, r, hata: HATA.slice(0, 6), n: HATA.length, kurMs }); }
function olc(L = [[-4, 2.85, 2, -1.57], [30, 1.7, 3, 0.9], [-24, 1.7, -14, 0], [0, 40, 60, 3.14, -0.5]]) { return L.map(b => { Object.assign(goz, { x: b[0], y: b[1], z: b[2], yaw: b[3], pitch: b[4] || 0, fov: 70 }); don(6); const t = performance.now(); let c = 0, u = 0; for (let i = 0; i < 20; i++) { const r = don(1); c = Math.max(c, r.cagri || 0); u = Math.max(u, r.ucgen || 0); } const gl = Gorsel.ren.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return [c, u, +((performance.now() - t) / 20).toFixed(1)]; }); }
