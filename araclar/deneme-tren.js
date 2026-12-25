// Tren denemesi (sessiz).
//   yalnız tren : deneme.html?js=efekt.js,tren.js&d=deneme-tren&saat=ikindi&grafik=yuksek
//   kasabada    : deneme.html?js=yapi.js,ic.js,cami.js,sokak.js,doga.js,fizik.js,efekt.js,tren.js&d=deneme-tren&saat=ikindi&grafik=yuksek
// konsol: await gor('T-ad', [{ t: tren yeri (x), g: [göz], b: [bakılan], f: görüş açısı }, …], sütun)  → ekran/T-ad.jpg      olc() → üçgen, çizim, ms
const icVar = typeof Ic !== 'undefined'; window.HATA = []; addEventListener('error', e => HATA.push(String(e.message))); { const e = console.error; console.error = (...a) => { HATA.push(a.map(String).join(' ').slice(0, 2500)); e(...a); }; }
const SAAT = Q.get('saat') || 'ikindi', gece = SAAT === 'gece' ? 1 : SAAT === 'aksam' ? 0.4 : 0, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.08, 2600);
Gorsel.kur(document.getElementById('sahne')); Doku.gurultuKur(); Gorsel.gunesKur(scene); Gok.kur(scene); scene.environment = Gok.ayarla(SAAT, [0.30, 0.22, 0.14]);
if (typeof Yapilar !== 'undefined') { Yapilar.kur(scene, { cami: typeof Cami === 'undefined' ? null : Cami.dis, genel: typeof Sokak === 'undefined' ? null : Sokak.kur }); if (typeof Sokak !== 'undefined') { Sokak.ekle(scene); Sokak.gece(gece ? 0.35 + 0.65 * gece : 0); } Yapilar.gece(gece); }
if (icVar) { Ic.kur(scene, typeof Cami === 'undefined' ? {} : { cami: Cami.ic }); Gorsel.ORTAK.zIsikH.value = Ic.isikHaritasi(); Gorsel.ORTAK.zLambaDis.value = gece ? 0.3 + 0.7 * gece : 0; }
if (typeof Doga !== 'undefined') Doga.kur(scene, { saat: SAAT }); else { const m = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), Doku.mat('kum', {})), u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 900, u.getY(i) * 500); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); }
if (typeof Efekt !== 'undefined') { Efekt.kur(scene); Efekt.ortam?.({ gece, saat: SAAT }); }
{ const t = performance.now(); Tren.kur(scene); Tren.saatAyarla(SAAT); window.trenMs = Math.round(performance.now() - t); }
window.elle = true; const goz = { g: [-4, 1.65, -66], b: [4, 2, -78], f: 50 };
function kareCiz(dt = 1 / 60) { cam.aspect = window.oranZor || innerWidth / innerHeight; cam.fov = goz.f || 50; cam.updateProjectionMatrix(); cam.position.set(...goz.g); cam.lookAt(...goz.b); cam.updateMatrixWorld(); if (icVar) Ic.guncelle(cam); if (typeof Doga !== 'undefined') Doga.guncelle(dt, cam); Tren.guncelle(dt, cam); if (typeof Efekt !== 'undefined') Efekt.guncelle(dt, cam); Gorsel.ciz(scene, cam, dt); }
function don(n = 1, dt) { for (let i = 0; i < n; i++) kareCiz(dt); return Gorsel.olcum; }
// treni x'e getir: duman ve buhar gerçekten oluşsun diye son birkaç saniyeyi çizmeden yürütür
function getir(x, sn = 5) { cam.position.set(...goz.g); cam.lookAt(...goz.b); cam.updateMatrixWorld(); Tren.koy(x); const t = 1 / 30; let y = x - 8 * sn; Tren.koy(y); for (let i = 0; i < 400 && Tren.yer < x; i++) { Tren.guncelle(t, cam); if (typeof Efekt !== 'undefined') Efekt.guncelle(t, cam); } }
async function gor(ad, L, sut = 3, W = 1650, H = 1080) {
  const c = document.createElement('canvas'), S = document.getElementById('sahne'), sat = Math.ceil(L.length / sut), w = W / sut, h = H / sat; c.width = W; c.height = H; const x = c.getContext('2d'); let son = null; const o = [];
  for (let i = 0; i < L.length; i++) { const b = L[i]; Object.assign(goz, { f: 50 }, b); if (b.t !== undefined && b.t !== son) { getir(b.t, b.sn); son = b.t; } b.once?.(); Gorsel.golgeYenile?.(); const r = don(b.kare || 3, 1 / 240); o.push([r.cagri, r.ucgen]); const oran = w / h, kw = Math.min(S.width, S.height * oran), kh = kw / oran; x.drawImage(S, (S.width - kw) / 2, (S.height - kh) / 2, kw, kh, (i % sut) * w, Math.floor(i / sut) * h, w - 3, h - 3); }
  const y = await kaydet(ad, c, W); return y + ' ' + JSON.stringify(o);
}
function olc(x = 0) { getir(x, 2); const o = { kur: trenMs, bilgi: Tren.bilgi }, say = () => { let c = 0, u = 0; don(8, 1 / 240); for (let i = 0; i < 6; i++) { const r = don(1, 1 / 240); c = Math.max(c, r.cagri); u = Math.max(u, r.ucgen); } return [c, u]; }; o.tren = say(); const t = performance.now(); for (let i = 0; i < 2000; i++) Tren.guncelle(0, cam); o.guncelleMs = (performance.now() - t) / 2000; Tren.bitir(); o.trensiz = say(); Tren.hat.visible = false; o.raysiz = say(); Tren.hat.visible = true; return o; }
document.title = 'hazir';
