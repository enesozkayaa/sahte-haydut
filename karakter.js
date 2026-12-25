// =============================================================
// Sahte Haydut - İNSANLAR (karakterler)
// Ağlar ve gölgelendirici model.js'te, hareket hareket.js'te; burada kişiler kurulur, uzaklığa göre sadeleşir,
// takım çizgisi, kan lekesi, uçan şapka, elde taşınanlar ve birinci şahıs kolu vardır.
// KURAL: aynı tipteki herkes birebir aynıdır; oyuncu ile kasabalı arasında hiçbir görünüş farkı yoktur.
// Karakter +z yönüne bakar; grup.rotation.y = yön.
// =============================================================
const Karakter = (() => {
  const T = THREE, H = Hareket, NK = H.NK, { min, max, sin, cos, PI, exp } = Math;
  // renk: uzaktan tanınan ana renk · kadin, sac/kaş, göz, kirli sakal, saç dibi, yaş: yüzü boyayan gölgelendiriciye gider
  const TIPLER = [
    { ad: 'Kovboy', renk: '#a8452f', sac: '#4b301d', goz: '#6b8a99', kirli: 0.60, dip: 0.90, yas: 0.25 },
    { ad: 'Barmen', renk: '#e6e3da', sac: '#2c1c12', goz: '#4f3620', kirli: 0.30, dip: 0.15, yas: 0.35 },
    { ad: 'Saloon Kızı', renk: '#a51d33', sac: '#74301c', goz: '#5f7345', kirli: 0, dip: 0.90, yas: 0, kadin: 1 },
    { ad: 'Madenci', renk: '#48648f', sac: '#a8a49a', goz: '#7c8f9c', kirli: 0.45, dip: 0.70, yas: 0.75 },
    { ad: 'İmam', renk: '#1d2947', sac: '#3a2c20', goz: '#4a301c', kirli: 0.40, dip: 0.90, yas: 0.35 },
    { ad: 'Doktor', renk: '#595c64', sac: '#6a5138', goz: '#71643c', kirli: 0.22, dip: 0.90, yas: 0.55 },
    { ad: 'Çiftçi', renk: '#815833', sac: '#7b5a34', goz: '#6c8894', kirli: 0.50, dip: 0.90, yas: 0.25 },
    { ad: 'Demirci', renk: '#603d24', sac: '#1a130e', goz: '#38241a', kirli: 0.85, dip: 0.40, yas: 0.30 },
    { ad: 'Kumarbaz', renk: '#57305f', sac: '#1c1613', goz: '#3c2618', kirli: 0.28, dip: 0.90, yas: 0.10 },
    { ad: 'Yaşlı Nine', renk: '#8f7fa8', sac: '#c4c2bd', goz: '#8497a3', kirli: 0, dip: 0.80, yas: 1.0, kadin: 1 },
    // 10: Şerif — sadece şerifler giyer, kasabalılarda yok
    { ad: 'Şerif', renk: '#46291a', sac: '#3a2818', goz: '#65808f', kirli: 0.45, dip: 0.90, yas: 0.45 },
  ];
  const SERIF_TIP = 10, ANIMLER = Kasaba.ANIMLER, animKodu = ad => Kasaba.animKodu(ad), haber = { adim: null, carpma: null, vurus: null };
  // hangi işte elde ne var (şerifin sağ eli silahlıdır, eşya tutmaz)
  const ESYALI = { [animKodu('dov')]: 'cekic', [animKodu('dok')]: 'sise', [animKodu('bicak')]: 'bicak', [animKodu('supur')]: 'supurge' };
  // işin "vurma" anı: [süre, evre] → haber.vurus
  const VURUS = { [animKodu('dov')]: [1.1, 0.86], [animKodu('kes')]: [2 * PI / 4.6, 0.25], [animKodu('supur')]: [PI / 3.1, 0.5], [animKodu('yirt')]: [1.35, 0.48] };
  const SAPKALI = new Set([0, 3, 5, 6, 8, 10]);      // sarık başta kalır

  // ---------- Hazırlık: her adım kısa, sayfa donmaz ----------
  const nefes = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  let soz = null;
  function hazirla() {
    return soz ??= (async () => {
      Model.dokuBasla(); for (let i = 0; i < Model.KATMAN.length; i++) { Model.dokuKatman(i); await nefes(); } Model.dokuBitir(); await nefes();
      for (let i = 0; i < TIPLER.length; i++) { Model.geo(i); await nefes(); } for (const a in Model.veri.esya) Model.esya(a); await nefes(); return true;
    })();
  }

  // ---------- İskelet: kemikler tek küçük dokuda; duruş yalnız çizilecekken hesaplanır ----------
  // tam ayrıntılı modelin kullanıldığı uzaklık (m), görüntü kalitesine göre
  const YAKIN = { dusuk: 4, orta: 5.5, yuksek: 8, ultra: 8.5 };
  class Iskelet {
    constructor(k) { this.k = k; this.boneMatrices = new Float32Array(1024); const t = this.boneTexture = new T.DataTexture(this.boneMatrices, 16, 16, T.RGBAFormat, T.FloatType); t.needsUpdate = true; this.boneTextureSize = 16; this.bones = []; this.boneInverses = []; this.frame = -1; }
    update() { const k = this.k; if (k.kirli && k.gecen >= k.aralik) durusYaz(k); }
    dispose() { this.boneTexture.dispose(); }
  }
  // kemik dönüşlerini gölgelendiricinin okuyacağı yere yaz
  function durusYaz(k) {
    H.coz(k.h, k.gecen, k.lod); k.gecen = 0; k.kirli = false; const { R, P, t } = k.h, J = t.J, B = k.isk.boneMatrices;
    for (let b = 0, i = 0, r = 0, j = 0; b < NK; b++, i += 16, r += 9, j += 3) {
      const x = J[j], y = J[j + 1], z = J[j + 2]; B[i] = R[r]; B[i + 1] = R[r + 3]; B[i + 2] = R[r + 6]; B[i + 4] = R[r + 1]; B[i + 5] = R[r + 4]; B[i + 6] = R[r + 7]; B[i + 8] = R[r + 2]; B[i + 9] = R[r + 5]; B[i + 10] = R[r + 8];
      B[i + 12] = P[j] - R[r] * x - R[r + 1] * y - R[r + 2] * z; B[i + 13] = P[j + 1] - R[r + 3] * x - R[r + 4] * y - R[r + 5] * z; B[i + 14] = P[j + 2] - R[r + 6] * x - R[r + 7] * y - R[r + 8] * z; B[i + 15] = 1;
    }
    if (k.sapkaYok || k.basYok) sakla(B, P, H.SAPKA, H.BAS); if (k.basYok) sakla(B, P, H.BAS, 3);
    B[960] = k.h.olu ? k.gozKapak : k.h.kirp; B[961] = k.h.gozX; B[962] = k.h.gozY; B[963] = k.kan; k.isk.boneTexture.needsUpdate = true;
  }
  function sakla(B, P, b, yer) { const i = b * 16; for (let e = 0; e < 12; e++) B[i + e] = 0; B[i + 12] = P[yer * 3]; B[i + 13] = P[yer * 3 + 1]; B[i + 14] = P[yer * 3 + 2]; }

  // ---------- Kişi kur ----------
  const _c = new T.Color(), _m = new T.Matrix4(), _v = new T.Vector3(), YOK = () => { }, F9 = new Float64Array(3);
  function ag(k, mal, ad) {
    const m = new T.SkinnedMesh(k.geo, mal); m.name = 'insan-' + ad; m.skeleton = k.isk; m.bindMode = 'detached'; m.matrixAutoUpdate = false; m.updateMatrixWorld = T.Object3D.prototype.updateMatrixWorld; m.raycast = YOK; m.boundingSphere = k.kure; m.boundingBox = k.geo.boundingBox; return m;
  }
  function yap(tipNo, serif = false) {
    const no = TIPLER[tipNo] ? tipNo : 0, t = TIPLER[no], g = new T.Group(), h = H.kur(no, serif || no === SERIF_TIP), geo = Model.geo(no), v = h.t.v, A = geo.userData.aralik; g.name = 'insan'; g.userData.boy = v.boy; g.userData.kan = false; g.userData.nisan = null;
    const k = { g, no, h, geo, isk: null, kure: new T.Sphere(new T.Vector3(0, 0.95, 0), 1.35), lod: 0, gecen: 0.016, aralik: 0, kirli: true, uz: 0, kan: 0, kanH: 0, gozKapak: 0, sapkaYok: false, basYok: false, cizgi: null, esya: null, esyaAd: null, sapka: null, atesSur: 0, oncekiEvre: 0, bildirildi: false, sesli: null }; k.isk = new Iskelet(k);
    k.sesli = (x, z, yon) => { if (haber.adim) haber.adim(g, x, g.position.y, z, yon, h.h); };
    // kişinin yüz boyası: sütunlar model.js'teki zKisi ile aynı
    const B = k.isk.boneMatrices, renk = (i, c) => { _c.set(c); B[i] = _c.r; B[i + 1] = _c.g; B[i + 2] = _c.b; }; renk(964, t.sac); B[967] = t.kirli; renk(968, t.goz); B[971] = t.dip; B[972] = 1 / v.s; B[973] = v.dip; B[974] = v.bas; B[975] = t.yas;
    const te = v.mt.find(q => q[2] === 10); _c.set(te ? te[0] : 0xd0a080); B[976] = _c.r; B[977] = t.kadin || 0; B[978] = _c.g; B[979] = _c.b;
    const govde = k.govde = ag(k, Model.mal('giysi'), 'govde'), ten = k.ten = ag(k, Model.mal('ten'), 'ten'); govde.castShadow = govde.receiveShadow = ten.receiveShadow = true; govde.customDepthMaterial = Model.golgeMal();
    govde.onBeforeRender = () => { const a = A[k.lod + 1]; geo.setDrawRange(a[0], a[1]); }; ten.onBeforeRender = () => { geo.setDrawRange(A[0][0], A[0][1]); }; govde.onBeforeShadow = () => { const a = A[k.lod === 0 ? 2 : 3]; geo.setDrawRange(a[0], a[1]); };
    g.add(govde, ten); g.userData.kisi = k; return g;
  }

  // ---------- Her kare ----------
  function canlandir(g, h, dt, o) {
    const k = g.userData.kisi; if (!k) return; const K = k.h, u = g.userData, uz = k.uz = o ? o.uzaklik ?? 0 : 0, gor = o ? o.gorunur !== false : true;
    // uzaklığa göre sadeleşme (geri dönüşte pay var: sınırda titremesin)
    const l = k.lod, yk = YAKIN[typeof Gorsel === 'undefined' ? 'yuksek' : Gorsel.kalite] || 8.5, yl = uz < (l === 0 ? yk + 0.4 : yk - 0.4) ? 0 : uz < (l <= 1 ? 31 : 29) ? 1 : 2; if (yl !== l) { k.lod = yl; k.kirli = true; } if (k.ten.visible !== (yl === 0)) k.ten.visible = yl === 0; const gl = uz < 75; if (k.govde.castShadow !== gl) k.govde.castShadow = gl; k.aralik = !gor ? 0.09 : yl === 2 ? 0.030 : 0;
    k.gecen += dt; if (k.kan !== k.kanH) { k.kan += (k.kanH > k.kan ? 1 : -1) * dt * 2.5; if (Math.abs(k.kan - k.kanH) < dt * 3) k.kan = k.kanH; k.kirli = true; }
    if (K.olu) { oluKare(k, dt); return; }
    if (u.olum > 0) { vur(g, { x: 0, z: 0, tur: 'bicak', hemen: false }); return; }      // eski usul ölüm bilgisi
    const p = g.position; if (h !== K.h) { H.sec(K, h); esyaSec(k, h); } if (K.serif) { const n = u.nisan; if (k.atesSur > 0) k.atesSur -= dt; K.nisanVar = (n !== null && n !== undefined) || k.atesSur > 0; if (n !== null && n !== undefined) K.nisanEgim += (H.kis(n, -1.2, 1.2) - K.nisanEgim) * (1 - exp(-dt / 0.05)); }
    H.ilerle(K, p.x, p.y, p.z, g.rotation.y, dt, uz < 45 ? k.sesli : null); k.kirli = true;
    const vu = VURUS[h]; if (vu && uz < 40) { const e = (K.t0 / vu[0]) % 1; if (haber.vurus && k.oncekiEvre < vu[1] && e >= vu[1]) haber.vurus(g, ANIMLER[h - 10]); k.oncekiEvre = e; }
    if (k.esya && gor && uz < 45) { durusYaz(k); H.eldeki(K, 1, k.esya.matrix.elements); k.esya.matrixWorldNeedsUpdate = true; }
  }
  function esyaSec(k, h) {
    const ad = k.h.serif ? null : ESYALI[h] || null; if (ad === k.esyaAd) return; if (k.esya) { k.g.remove(k.esya); k.esya = null; } k.esyaAd = ad; if (!ad) return;
    const m = k.esya = new T.Mesh(Model.esya(ad), Model.mal('esya')); m.name = 'esya-' + ad; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; m.raycast = YOK; if (k.cizgi) m.renderOrder = 1002; k.g.add(m);
  }

  // ---------- Vurulma ----------
  function vur(g, o = {}) {
    const k = g.userData.kisi; if (!k || k.h.olu) return; const K = k.h, x = o.x || 0, z = o.z || 0, bicak = o.tur !== 'kursun'; if (K.ilk) H.ilerle(K, g.position.x, g.position.y, g.position.z, g.rotation.y, 0.016, null); K.wy = g.position.y; if (k.kirli) durusYaz(k);
    if (SAPKALI.has(k.no)) sapkaUcur(k, x, z, bicak, !!o.hemen); H.oldur(K, x, z, bicak, !!o.hemen); k.gozKapak = o.hemen ? 1 : 0; k.kure.center.set(0, 0.5, 0); k.kure.radius = 2.6; if (k.esya) { birak(k, k.esya, [x * 0.8, 0.6, z * 0.8]); k.esya = null; k.esyaAd = null; } k.kirli = true; k.gecen = 0.016; if (o.hemen) durusYaz(k);
  }
  function oluKare(k, dt) {
    const K = k.h; if (k.gozKapak < 1) { k.gozKapak = min(1, k.gozKapak + dt * 1.6); k.kirli = true; } if (H.oluIlerle(K, dt)) k.kirli = true; const d = K.olu.vurdu;
    if (d && !k.bildirildi) { k.bildirildi = true; if (haber.carpma) { const p = k.g.position; haber.carpma(k.g, p.x, p.y, p.z, d); } }
  }
  function birak(k, m, v) {      // elindeki eşya yere düşer
    if (typeof Fizik === 'undefined' || !Fizik.birak || !k.g.parent) { k.g.remove(m); return; } m.updateWorldMatrix(true, false); const y = new T.Mesh(m.geometry, m.material); y.castShadow = true; m.matrixWorld.decompose(y.position, y.quaternion, y.scale); k.g.remove(m); k.g.parent.add(y); y.updateMatrixWorld(true); k.dusen = Fizik.birak(y, { v, w: [3, 1, 2], omur: 40, sekme: 0.25, surtunme: 0.6 });
  }
  // tipin şapkası ayrı ağ olarak (ilk ihtiyaçta çıkarılır)
  const sapkalar = {};
  function sapkaGeo(no) {
    if (sapkalar[no]) return sapkalar[no]; const g = Model.geo(no), A = g.attributes, I = g.index.array, [b0, n0] = g.userData.aralik[1], es = new Map(), liste = [], ic = q => A.skinIndex.getX(q) === H.SAPKA && A.skinWeight.array[q * 4] > 127 && A.zX.array[q * 4 + 1] !== 16;
    for (let i = b0; i < b0 + n0; i += 3) { if (!ic(I[i]) || !ic(I[i + 1]) || !ic(I[i + 2])) continue; for (let e = 0; e < 3; e++) { const q = I[i + e]; if (!es.has(q)) es.set(q, es.size); liste.push(es.get(q)); } }
    const n = es.size, y = new T.BufferGeometry(), kopya = (ad, norm) => { const a = A[ad], s = a.itemSize, D = new a.array.constructor(n * s); es.forEach((yn, q) => { for (let e = 0; e < s; e++) D[yn * s + e] = a.array[q * s + e]; }); y.setAttribute(ad, new T.BufferAttribute(D, s, a.normalized)); return D; }; const P = kopya('position'); ['normal', 'uv', 'zR', 'zM', 'zX'].forEach(a => kopya(a)); y.setIndex(liste);
    const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < n * 3; i++) { lo[i % 3] = min(lo[i % 3], P[i]); hi[i % 3] = max(hi[i % 3], P[i]); } const orta = lo.map((a, e) => (a + hi[e]) / 2); for (let i = 0; i < n * 3; i++) P[i] -= orta[i % 3]; y.computeBoundingSphere(); y.computeBoundingBox(); return (sapkalar[no] = { geo: y, orta, kutu: lo.map((a, e) => hi[e] - a) });
  }
  function sapkaUcur(k, x, z, bicak, hemen) {
    const s = sapkaGeo(k.no), g = k.g, ust = g.parent; k.sapkaYok = true; if (!ust || !s.geo.index.count || k.basYok) return; const m = k.sapka = new T.Mesh(s.geo, Model.mal('esya')), R = k.h.R, i = H.BAS * 9; m.name = 'sapka'; m.castShadow = m.receiveShadow = true; g.updateWorldMatrix(true, false);
    H.nokta(k.h, H.BAS, s.orta[0], s.orta[1], s.orta[2], F9); _m.set(R[i], R[i + 1], R[i + 2], F9[0], R[i + 3], R[i + 4], R[i + 5], F9[1], R[i + 6], R[i + 7], R[i + 8], F9[2], 0, 0, 0, 1).premultiply(g.matrixWorld); _m.decompose(m.position, m.quaternion, m.scale); ust.add(m);
    if (hemen || typeof Fizik === 'undefined' || !Fizik.birak) { const a = k.no * 1.7 + g.position.x; m.position.set(g.position.x + sin(a) * 0.95, g.position.y + s.kutu[1] / 2 + 0.005, g.position.z + cos(a) * 0.95); m.rotation.set(0, a * 2, 0); m.updateMatrixWorld(true); return; }
    m.updateMatrixWorld(true); const f = bicak ? 0.9 : 2.4; k.sapkaB = Fizik.birak(m, { v: [x * f, bicak ? 1.1 : 2.3, z * f], w: [z * 5 + 1, 2.5, -x * 5 + 0.6], kutu: [s.kutu[0] * 0.92, s.kutu[1] * 0.8, s.kutu[2] * 0.92], omur: Infinity, sekme: 0.18, surtunme: 0.7, hava: 0.9 });
  }

  // ---------- Takım çizgisi: önde kenar, duvar arkasında silüet ----------
  const cizgiler = {};
  function cizgiMal(renk) {
    const c = _c.set(renk), a = c.getHexString(); if (cizgiler[a]) return cizgiler[a]; const m = new T.ShaderMaterial({
      uniforms: { renk: { value: c.clone() } }, side: T.BackSide, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, toneMapped: false, fog: false,
      vertexShader: `#include <common>
#include <skinning_pars_vertex>
varying vec3 vN, vG;
void main() {
	#include <beginnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <begin_vertex>
	#include <skinning_vertex>
	vec3 n = normalize( normalMatrix * objectNormal ); vec4 mv = modelViewMatrix * vec4( transformed, 1.0 );
	mv.xyz += n * ( 0.004 + max( 0.4, - mv.z ) / projectionMatrix[ 1 ][ 1 ] * 0.0052 ); vN = n; vG = - mv.xyz; gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `uniform vec3 renk; varying vec3 vN, vG;
void main() { float f = abs( dot( normalize( vN ), normalize( vG ) ) ), k = pow( 1.0 - f, 2.2 ); gl_FragColor = vec4( renk * mix( 0.16, 1.9, k ) + 0.25 * k * k, 1.0 ); }`,
    }); m.name = 'cizgi'; m.userData.paylasimli = true; return (cizgiler[a] = m);
  }
  function cizgiEkle(g, renk) {
    const k = g.userData.kisi; if (!k) return; if (k.cizgi) { k.cizgi.material = cizgiMal(renk); return; } const m = k.cizgi = ag(k, cizgiMal(renk), 'cizgi'), A = k.geo.userData.aralik; m.renderOrder = 1001; m.onBeforeRender = () => { const a = A[k.lod === 2 ? 3 : 2]; k.geo.setDrawRange(a[0], a[1]); }; g.add(m); k.govde.renderOrder = k.ten.renderOrder = 1002; if (k.esya) k.esya.renderOrder = 1002;
  }
  function cizgiKaldir(g) { const k = g.userData.kisi; if (!k || !k.cizgi) return; g.remove(k.cizgi); k.cizgi = null; k.govde.renderOrder = k.ten.renderOrder = 0; if (k.esya) k.esya.renderOrder = 0; }
  function kanEkle(g, acik) { const k = g.userData.kisi; g.userData.kan = !!acik; if (k) k.kanH = acik ? 1 : 0; }
  function basGizle(g, gizli) { const k = g.userData.kisi; if (k) { k.basYok = !!gizli; k.kirli = true; } }
  function yokEt(g) {
    const k = g.userData.kisi; if (!k) return; cizgiKaldir(g); if (k.sapkaB?.sil) k.sapkaB.sil(); if (k.sapka) k.sapka.removeFromParent(); if (k.dusen?.sil) k.dusen.sil(); k.isk.dispose(); g.clear(); g.userData.kisi = null;
  }

  // ---------- Şerifin silahı ----------
  function atesEt(g) { const k = g.userData.kisi; if (!k) return; const K = k.h; K.tepme = 1; K.horoz = 1; K.topuzH += PI / 3; k.atesSur = 0.7; }
  function namlu(g, hedef) {
    const k = g.userData.kisi; if (!k) return hedef.copy(g.position); if (k.kirli && !k.h.olu) durusYaz(k); const t = k.h.t, C = t.C.el[1], s = t.s; g.updateWorldMatrix(true, false);
    // silah uzayı: Y başparmak yönü, Z parmak yönü (sağ el)
    H.nokta(k.h, H.EL[1], t.SIL[0] + s * (C[3] * 0.066 + C[0] * 0.206), t.SIL[1] + s * (C[4] * 0.066 + C[1] * 0.206), t.SIL[2] + s * (C[5] * 0.066 + C[2] * 0.206), F9); return hedef.set(F9[0], F9[1], F9[2]).applyMatrix4(g.matrixWorld);
  }

  // ---------- Birinci şahıs: şerifin kolu ve altıpatları (kameranın çocuğu) ----------
  function elSilah() {
    const g = new T.Group(), s = new T.Group(), M = Model.mal('esya'), koy = (ad, ust, y = 0, z = 0) => { const p = new T.Group(), m = new T.Mesh(Model.esya(ad), M); p.position.set(0, y, z); m.position.set(0, -y, -z); m.renderOrder = 1003; m.frustumCulled = false; m.receiveShadow = true; m.raycast = YOK; p.add(m); ust.add(p); return p; };
    g.name = 'elSilah'; s.rotation.order = 'YXZ'; g.add(s); koy('bs_sag', s); koy('bs_silah', s); const topuz = koy('bs_topuz', s, 0.0545, 0), horoz = koy('bs_horoz', s, 0.056, -0.013);
    let t = 0, tep = 0, tepV = 0, nis = 0, kos = 0, yur = 0, topA = 0, topH = 0, hz = 0, kur = 0;
    const alev = new T.Object3D(); alev.visible = false; g.userData.alev = alev; g.userData.namlu = v => s.localToWorld(v.set(0, 0.066, 0.206));
    g.userData.ates = () => { tepV = 11; topH += PI / 3; hz = 1; };
    g.userData.guncelle = (dt, o = {}) => {
      dt = min(dt, 0.05); const h = o.h || 0, y = (a, b, h2) => a + (b - a) * (1 - exp(-dt / h2)); t += dt; nis = y(nis, o.nisan ? 1 : 0, 0.07); yur = y(yur, h === 1 ? 1 : 0, 0.12); kos = y(kos, h === 2 ? 1 : 0, 0.12); tepV += (-tep * 260 - tepV * 19) * dt; tep += tepV * dt; topA = y(topA, topH, 0.045); hz = max(0, hz - dt * 5); kur = y(kur, hz > 0.35 ? 0 : nis, 0.05);
      const f = t * (yur > kos ? 7.6 : 10.4), a = yur * 0.010 + kos * 0.026, n1 = 1 - nis, sx = sin(t * 1.1) * 0.0025 + sin(t * 1.9 + 1) * 0.0014, sy = sin(t * 1.55) * 0.0035;
      s.position.set(0.150 * n1 + 0.055 * nis + (sx + sin(f) * a) * (0.35 + 0.65 * n1), -0.205 * n1 - 0.142 * nis + (sy - Math.abs(cos(f)) * a * 1.2) * (0.35 + 0.65 * n1) - kos * 0.05 + tep * 0.035, -0.46 * n1 - 0.50 * nis + kos * 0.05 + tep * 0.11);
      s.rotation.set(0.02 * n1 - tep * 0.62 + kos * 0.42 * n1 + sy * 1.2, PI + 0.075 * n1 + 0.012 * nis + sx * 2 + sin(f) * a * 0.8 - kos * 0.35 * n1, -0.09 * n1 + kos * 0.12 + sin(f) * a);
      topuz.rotation.z = topA; horoz.rotation.x = -0.75 * kur;
    };
    g.userData.guncelle(0.016, {}); return g;
  }

  return { TIPLER, SERIF_TIP, ANIMLER, animKodu, haber, hazirla, yap, canlandir, atesEt, vur, cizgiEkle, cizgiKaldir, kanEkle, basGizle, yokEt, namlu, elSilah, elTabancasi: elSilah };
})();
