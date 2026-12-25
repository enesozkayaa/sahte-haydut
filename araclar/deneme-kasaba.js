// Kasaba denemesi: deneme.html?js=yapi.js&d=deneme-kasaba&saat=ikindi
window.Ic = typeof Ic === 'undefined' ? null : Ic;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(+(Q.get('fov') || 60), 1, 0.05, 2000);
Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene);
scene.environment = Gok.ayarla(Q.get('saat') || 'ikindi', [0.30, 0.22, 0.14]);
{ const yer = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), Doku.mat('kum', {})); const u = yer.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 400, u.getY(i) * 400); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; scene.add(yer); }
const t0 = performance.now(); Yapilar.kur(scene, { cami: typeof Cami === 'undefined' ? null : Cami.dis, genel: typeof Sokak === 'undefined' ? null : Sokak.kur }); if (typeof Sokak !== 'undefined') { Sokak.ekle(scene); Sokak.gece(Q.get('saat') === 'gece' ? 1 : 0); } window.kurMs = performance.now() - t0; const gece = Q.get('saat') === 'gece' ? 1 : 0; Yapilar.gece(gece);
if (window.Ic) { Ic.kur(scene, typeof Cami === 'undefined' ? {} : { cami: Cami.ic }); const t1 = performance.now(); Gorsel.ORTAK.zIsikH.value = Ic.isikHaritasi(); window.isikMs = performance.now() - t1; Gorsel.ORTAK.zLamba.value.setRGB(1.0, 0.69, 0.40).multiplyScalar(gece ? 11 : 9); }
const goz = { x: 0, y: 1.7, z: 0, yaw: 0, pitch: 0 };
const bak = (x, y, z, yaw, pitch = 0) => Object.assign(goz, { x, y, z, yaw, pitch });
function kareCiz(dt = 1 / 60) { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.position.set(goz.x, goz.y, goz.z); cam.rotation.set(goz.pitch, goz.yaw + Math.PI, 0, 'YXZ'); cam.updateMatrixWorld(); window.Ic?.guncelle(cam); Gorsel.ciz(scene, cam, dt); }
function don(n = 1) { for (let i = 0; i < n; i++) kareCiz(); return Gorsel.olcum; }
(function dongu() { requestAnimationFrame(dongu); if (!window.elle) kareCiz(); })();
document.title = 'hazir';

// birden çok bakışı tek resimde göster: pano([[x,y,z,yaw,pitch],…], sütun)
function pano(L, sut = 2, isin = 2) {
  let c = document.getElementById('pano'); if (!c) { c = document.createElement('canvas'); c.id = 'pano'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5'; document.body.append(c); }
  const S = document.getElementById('sahne'), sat = Math.ceil(L.length / sut); c.width = innerWidth; c.height = innerHeight; const x = c.getContext('2d'), w = c.width / sut, h = c.height / sat, oran = w / h; let r;
  L.forEach((b, i) => { Object.assign(goz, { x: b[0], y: b[1], z: b[2], yaw: b[3], pitch: b[4] || 0 }); r = don(isin); const sw = S.width, sh = S.height, kw = Math.min(sw, sh * oran), kh = kw / oran; x.drawImage(S, (sw - kw) / 2, (sh - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 2, h - 2); });
  return JSON.stringify(r);
}
const panoKapat = () => document.getElementById('pano')?.remove();
