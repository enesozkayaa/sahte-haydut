// Oyun Dükkanı kapağı ve simge: oyunun gerçek sahnesinde "fotoğraf" çeker. Aynı kare; güneş, mercek ve piksel her seferinde
// azıcık kaydırılarak onlarca kez çizilir, ortalaması alınır (yumuşak gölge, gerçek mercek bulanıklığı, pürüzsüz kenar).
//   deneme.html?js=…,sahne.js,araclar/kapak-yazi.js&d=kapak&grafik=ultra      konsol: await cek('K-1', 24)
window.HATA = []; { const e = console.error; console.error = (...a) => { HATA.push(a.map(q => q?.stack || String(q)).join(' ').slice(0, 700)); e(...a); }; }
addEventListener('error', e => HATA.push(e.message + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno));
const BOY = { w: +(Q.get('w') || 1280), h: +(Q.get('h') || 800) }; for (const [a, f] of [['innerWidth', () => BOY.w], ['innerHeight', () => BOY.h], ['devicePixelRatio', () => 1]]) Object.defineProperty(window, a, { get: f, set() { }, configurable: true });
const bekle = ms => new Promise(r => setTimeout(r, ms)), PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Rye&display=block'; document.head.append(l); }
let sahneK = null;
(async () => {
  await Sahne.hazirla(document.getElementById('sahne'), (a, o) => { document.title = Math.round(o * 100) + ' ' + a; }); Gorsel.sabit = true; Gorsel.dinamik = 1; Sahne.saatAyarla('aksam'); Gorsel.gunesAyarla({ sis: Gok.SAATLER ? Gok.SAATLER.aksam.sis * 0.16 : 0.0012, isinGuc: 0.0016 });
  for (let i = 0; i < 40; i++) { try { await document.fonts.load('400 120px Rye', 'SAHTEYDU'); if (document.fonts.check('400 120px Rye')) break; } catch (e) { } await bekle(200); }
  kur(); document.title = 'hazir';
})().catch(e => { HATA.push(String(e.stack)); document.title = 'HATA'; });

const kisiler = [];
function kisi(tip, x, z, yon, h, o = {}) { const g = Karakter.yap(tip, tip === 10); sahneK.add(g); g.position.set(x, 0, z); g.rotation.y = yon; if (o.nisan !== undefined) g.userData.nisan = o.nisan; const b = { uzaklik: 2, gorunur: true }; sahneK.updateMatrixWorld(true); kisiler.push({ g, h, b }); return g; }
function oturt(n = 90) { for (let i = 0; i < n; i++) kisiler.forEach(k => Karakter.canlandir(k.g, k.h, 1 / 30, k.b)); }
function kur() {
  // yerel eksen: x sağ, y yukarı, z kameraya doğru (dünyada kamera batıya, güneşe bakar)
  const S = sahneK = new THREE.Group(); S.position.set(23, 0, 3.6); S.rotation.y = PI / 2; Sahne.scene.add(S);
  const { kutu, silindir, yer, boz, torna, kure, uvKutu } = Sekil, ekle = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const a = new THREE.Mesh(g, m); a.position.set(x, y, z); a.rotation.set(rx, ry, rz); a.castShadow = a.receiveShadow = true; S.add(a); return a; };
  // iki basamaklı eski demiryolu traversi
  const tahta = Doku.mat('ahsap', { renk: '#b7a08a', kir: 0.5 }), demir = new THREE.MeshStandardMaterial({ color: 0x3a332e, metalness: 0.85, roughness: 0.55 }), altin = new THREE.MeshPhysicalMaterial({ color: 0xffc14f, metalness: 0.92, roughness: 0.30, emissive: 0x5a3000, emissiveIntensity: 0.35, clearcoat: 0.25, clearcoatRoughness: 0.3 });
  const kiris = (w, h, d, x, y, z, t) => ekle(boz(uvKutu(kutu(w, h, d, 0.018), {}), 0.006, 7), tahta, x, y + h / 2, z);
  kiris(3.3, 0.15, 0.36, 0, 0, 0.62, 1);
  const koyu = Doku.mat('ahsap', { renk: '#5a4636', kir: 0.5 }), levha = (w, h, x, y, z, t) => ekle(boz(uvKutu(kutu(w, h, 0.05, 0.008), {}), 0.004, 7, { tohum: t }), koyu, x, y + h / 2, z);
  levha(2.46, 0.212, 0, 0.15, 0.545, 1); levha(2.42, 0.212, 0.02, 0.365, 0.545, 2); levha(1.60, 0.295, 0, 0.580, 0.548, 3);
  for (const x of [-1.185, 1.195]) { ekle(kutu(0.05, 0.41, 0.012, 0.003), demir, x, 0.15 + 0.213, 0.573); [0.045, 0.17, 0.26, 0.385].forEach(y => ekle(kure(0.010, 10, 8), demir, x, 0.15 + y, 0.580)); }
  for (const x of [-1.42, -0.72, 0.72, 1.42]) { ekle(kutu(0.07, 0.16, 0.372, 0.004), demir, x, 0.075, 0.62); [-0.04, 0.04].forEach(y => ekle(kure(0.013, 10, 8), demir, x, 0.075 + y, 0.81)); }
  // altın harfler
  const y1 = Yazi.yazi('SAHTE', { font: '400|Rye', boy: 0.250, kalin: 0.05, ara: 0.030, mat: altin, oyma: { egim: 0.55, kalin: 0.2 } }), y2 = Yazi.yazi('HAYDUT', { font: '400|Rye', boy: 0.380, kalin: 0.07, ara: 0.018, mat: altin, oyma: { egim: 0.55, kalin: 0.2 } });
  y1.g.position.set(0, 0.605, 0.60); y2.g.position.set(0, 0.166, 0.61); [y1.g, y2.g].forEach(g => { g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); S.add(g); }); window.OLCU = [y1.W, y2.W];
  // ganimet: para çuvalı, altınlar, dinamit
  const bez = Doku.mat('kumas', { renk: '#b39a6c', olcek: 0.5, kir: 0.4 }), cuval = (x, z, s, ry = 0, rz = 0) => ekle(boz(torna([[0, 0], [0.24, 0], [0.31, 0.10], [0.31, 0.36], [0.25, 0.52], [0.10, 0.60], [0.13, 0.68], [0.05, 0.70], [0, 0.66]], 26), 0.05, 4), bez, x, 0, z, 0, ry, rz).scale.setScalar(s);
  cuval(1.36, -0.55, 0.85, 1); cuval(1.62, -0.25, 0.7, 2.2);
  const para = new THREE.InstancedMesh(silindir(0.019, 0.019, 0.0032, 18), altin, 150), r = Sekil.rastgele(4), M4 = new THREE.Matrix4(); for (let i = 0; i < 150; i++) { const on = i < 34, x = on ? (r() - 0.5) * 3 : 1.25 + (r() - 0.5) * 0.9, z = on ? 0.72 + r() * 0.06 : -0.35 + r() * 0.8, y = on ? 0.151 + (r() < 0.2 ? 0.0034 : 0) : 0.002 + r() * 0.012; M4.copy(yer(x, y, z, on ? 0 : (r() - 0.5) * 0.9, r() * 6, on ? 0 : (r() - 0.5) * 0.9)); para.setMatrixAt(i, M4); } para.castShadow = para.receiveShadow = true; para.frustumCulled = false; S.add(para);
  // oyuncular: solda nişan alan şerif, sağda elleri havada kovboy; arkada bakakalan kasabalılar
  const A = Kasaba.animKodu;
  kisi(10, -0.98, -0.72, 1.10, 0, { nisan: 0.03 }); kisi(0, 0.90, -0.10, -0.70, A('eller'));
  kisi(2, 0.02, -4.2, 0.1, 0); kisi(6, 2.6, -4.6, -0.5, A('goster')); kisi(9, -2.3, -4.8, 0.45, 0); kisi(8, -0.9, -6.6, 0.1, 0); kisi(3, 1.35, -6.2, -0.3, 0); kisi(5, 3.6, -8.5, -0.4, 1); kisi(1, -3.8, -8.0, 0.5, 0); oturt();
  // kameradan gelen yumuşak dolgu (yansıtıcı): yüzler okunsun
  const dolgu = new THREE.DirectionalLight(0xffdcb8, 3.1); dolgu.position.set(23 + 6, 3.4, 3.6 + 3.2); dolgu.target.position.set(22, 1, 3.6); Sahne.scene.add(dolgu, dolgu.target); window.dolgu = dolgu;
}
// kamera (yerel eksende): yer, bak, fov, mercek yarıçapı, odak noktası
const KAM = { yer: [0.0, 1.02, 4.35], bak: [0.02, 0.96, -0.8], fov: 30, mercek: 0.016, odak: [0, 1, -0.3], poz: 1.14 };
const elma = (u, v) => { const r = Math.sqrt(u), a = v * 2 * PI; return [r * Math.cos(a), r * Math.sin(a)]; }, dizi = (i, a) => (0.5 + a * (i + 1)) % 1;
async function cek(ad, N = 24, o = {}, w = BOY.w) {
  Object.assign(KAM, o); const k = Sahne.kamera, W = BOY.w, H = BOY.h, ren = Gorsel.ren, gl = ren.getContext(), T = new Float32Array(W * H * 3), P = new Uint8Array(W * H * 4), yerel = a => sahneK.localToWorld(V3(...a)), y0 = yerel(KAM.yer), b0 = yerel(KAM.bak), f0 = yerel(KAM.odak), gun = Gorsel.gunes.clone(), t0 = performance.now();
  Gorsel.boyutla(false); k.fov = KAM.fov; k.aspect = W / H; const ileri = b0.clone().sub(y0).normalize(), sag = ileri.clone().cross(V3(0, 1, 0)).normalize(), ust = sag.clone().cross(ileri), uz = f0.clone().sub(y0).dot(ileri);
  for (let i = 0; i < N; i++) {
    const [mx, my] = N > 1 ? elma(dizi(i, 0.7548776662), dizi(i, 0.5698402910)) : [0, 0], [gx, gy] = N > 1 ? elma(dizi(i, 0.8191725134), dizi(i, 0.6710436067)) : [0, 0], a = KAM.mercek * mx, b = KAM.mercek * my;
    k.position.copy(y0).addScaledVector(sag, a).addScaledVector(ust, b); k.up.set(0, 1, 0); k.lookAt(k.position.clone().add(ileri)); k.updateMatrixWorld();
    // odak düzlemi yerinde kalsın: görüntüyü ters yöne kaydır; piksel içi kaydırma kenarları yumuşatır
    const pb = H / 2 / Math.tan(KAM.fov * PI / 360) / uz; k.setViewOffset(W, H, a * pb * -1 + dizi(i, 0.6180339887) - 0.5, b * pb + dizi(i, 0.4142135624) - 0.5, W, H); k.updateProjectionMatrix();
    Gorsel.gunes.copy(gun).add(V3(gx * 0.012, gy * 0.012, -gx * 0.012)).normalize(); Gorsel.golgeYenile(); Gorsel.kesinti(); Gorsel.ekPoz = KAM.poz; Ic.guncelle(k, 40); if (i === 0) { for (let j = 0; j < 3; j++) Sahne.guncelle(1 / 60, []); }
    Gorsel.ekPoz = KAM.poz; Gorsel.ciz(Sahne.scene, k, 0.0001); ren.setRenderTarget(null); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, P); for (let q = 0, s = 0; q < P.length; q += 4) { T[s++] += P[q]; T[s++] += P[q + 1]; T[s++] += P[q + 2]; }
    if (i % 4 === 3) await bekle(0);
  }
  Gorsel.gunes.copy(gun); k.clearViewOffset(); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), D = x.createImageData(W, H); let g = 7; for (let y = 0; y < H; y++) for (let u = 0; u < W; u++) { const q = (y * W + u) * 4, s = ((H - 1 - y) * W + u) * 3; g = (g * 1103515245 + 12345) & 0x7fffffff; const n = (g / 0x7fffffff - 0.5) * 1.6; const kx = u / W * 2 - 1, ky = y / H * 2 - 1, kk = 1 - 0.13 * Math.max(0, kx * kx * 0.8 + ky * ky * 0.8 - 0.35), eg = t => { const c = Math.min(1, Math.max(0, t / N / 255)); return (c + 0.30 * (c * c * (3 - 2 * c) - c)) * 255 * kk + n; }; D.data[q] = eg(T[s]); D.data[q + 1] = eg(T[s + 1]); D.data[q + 2] = eg(T[s + 2]); D.data[q + 3] = 255; } x.putImageData(D, 0, 0); window.SON = c;
  return await kaydet(ad, c, w) + ' ' + Math.round(performance.now() - t0) + ' ms ' + JSON.stringify(HATA.slice(0, 4));
}
async function png(ad, c = window.SON, w = c.width) { const k = document.createElement('canvas'); k.width = k.height = w; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, w); const b = await new Promise(r => k.toBlob(r, 'image/png')); await fetch('http://127.0.0.1:8872/' + ad, { method: 'POST', body: b }); return ad + ' ' + Math.round(b.size / 1024) + ' KB'; }
