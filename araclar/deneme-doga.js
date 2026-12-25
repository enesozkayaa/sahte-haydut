// Doğa denemesi: kasaba + arazi. Örnek:
//   deneme.html?js=yapi.js,ic.js,cami.js,sokak.js,doga.js&d=deneme-doga&saat=ikindi&grafik=yuksek
// konsol: await gor('ad', [[x,y,z,yaw,pitch],…], sütun)   → ekran/ad.jpg      olc() → çizim sayıları (doğalı / doğasız)
window.Ic = typeof Ic === 'undefined' ? null : Ic;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(+(Q.get('fov') || 65), 1, 0.08, 2600);
Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene);
const SAAT = Q.get('saat') || 'ikindi', gece = SAAT === 'gece' ? 1 : 0;
scene.environment = Gok.ayarla(SAAT, [0.30, 0.22, 0.14]);
if (typeof Yapilar !== 'undefined') { Yapilar.kur(scene, { cami: typeof Cami === 'undefined' ? null : Cami.dis, genel: typeof Sokak === 'undefined' ? null : Sokak.kur }); if (typeof Sokak !== 'undefined') { Sokak.ekle(scene); Sokak.gece(gece); } Yapilar.gece(gece); }
if (window.Ic) { Ic.kur(scene, typeof Cami === 'undefined' ? {} : { cami: Cami.ic }); Gorsel.ORTAK.zIsikH.value = Ic.isikHaritasi(); Gorsel.ORTAK.zLamba.value.setRGB(1.0, 0.56, 0.24).multiplyScalar(gece ? 11 : 9); }
{ const t = performance.now(); Doga.kur(scene, { saat: SAAT }); window.kurMs = performance.now() - t; }

const goz = { x: 0, y: 1.7, z: 0, yaw: 0, pitch: 0 };
const bak = (x, y, z, yaw, pitch = 0) => Object.assign(goz, { x, y, z, yaw, pitch });
function kareCiz(dt = 1 / 60) {
  cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.position.set(goz.x, goz.y, goz.z); cam.rotation.set(goz.pitch, goz.yaw + Math.PI, 0, 'YXZ'); cam.updateMatrixWorld();
  window.Ic?.guncelle(cam); Doga.guncelle(dt, cam); Gorsel.ciz(scene, cam, dt);
}
function don(n = 1, dt) { for (let i = 0; i < n; i++) kareCiz(dt); return Gorsel.olcum; }
(function dongu() { requestAnimationFrame(dongu); if (!window.elle) kareCiz(); })();
document.title = 'hazir';

function pano(L, sut = 2, isin = 3, W = 1600, H = 1100) {
  let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5'; document.body.append(c); }
  const S = document.getElementById('sahne'), sat = Math.ceil(L.length / sut); c.width = W; c.height = H; const x = c.getContext('2d'), w = c.width / sut, h = c.height / sat, oran = w / h; let r;
  L.forEach((b, i) => { bak(b[0], b[1], b[2], b[3], b[4] || 0); if (b[5]) { cam.fov = b[5]; } else cam.fov = +(Q.get('fov') || 65); Gorsel.golgeYenile?.(); r = don(isin); const sw = S.width, sh = S.height, kw = Math.min(sw, sh * oran), kh = kw / oran; x.drawImage(S, (sw - kw) / 2, (sh - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 3, h - 3); });
  return r;
}
const panoKapat = () => document.getElementById('pano')?.remove();
async function gor(ad, L, sut = 2, W = 1600, H = 1100) { window.elle = true; pano(L, sut, 3, W, H); await kaydet(ad, document.getElementById('pano'), W); panoKapat(); return ad; }
function olc() { window.elle = true; const o = {}; [['dogali', true], ['dogasiz', false]].forEach(([a, v]) => { Doga.grup.visible = v; let c = 0, u = 0; don(10); for (let i = 0; i < 8; i++) { const r = don(1); c = Math.max(c, r.cagri); u = Math.max(u, r.ucgen); } o[a] = [c, u]; }); Doga.grup.visible = true; o.fark = [o.dogali[0] - o.dogasiz[0], o.dogali[1] - o.dogasiz[1]]; return o; }
