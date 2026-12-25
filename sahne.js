// =============================================================
// Sahte Haydut - SAHNE: bütün 3B parçaları (gökyüzü, binalar, iç mekân, doğa, hayvanlar, tren, efektler)
// adım adım kurar, her karede yürütür ve çizer. Menünün arkasındaki canlı kasaba da buradadır.
// Çizimin kendisi gorsel.js'te; harita verisi kasaba.js'te.
// =============================================================

const Sahne = (() => {
  const T = THREE, K = Kasaba, PI = Math.PI;
  const mobil = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 1100);
  let scene = null, kamera = null, hazir = false, sozu = null, usta = null, barmen = null, imam = null, saat = null, zaman = 0, alisma = 0;
  const nefes = () => new Promise(r => setTimeout(r, 0));
  // Bölümler ayrı dosyalarda; biri yüklenemese de oyun açılsın
  const D = () => typeof Doga === 'undefined' ? null : Doga, H = () => typeof Hayvan === 'undefined' ? null : Hayvan, TR = () => typeof Tren === 'undefined' ? null : Tren;
  const E = () => typeof Efekt === 'undefined' ? null : Efekt, F = () => typeof Fizik === 'undefined' ? null : Fizik;
  const dene = (ad, f) => { try { return f(); } catch (e) { console.error('Kurulamadı: ' + ad, e); } };

  // ---------- Kuruluş: parça parça, sayfa donmasın ----------
  function hazirla(canvas, ilerle = () => {}) {
    return sozu ??= (async () => {
      const adimlar = [
        ['Gökyüzü açılıyor', () => {
          Gorsel.kur(canvas); Doku.gurultuKur(); scene = new T.Scene(); kamera = new T.PerspectiveCamera(70, innerWidth / innerHeight, 0.08, 2600); scene.add(kamera);
          Gorsel.gunesKur(scene); Gok.kur(scene); addEventListener('resize', boyut); boyut();
        }],
        ['Kasabalılar giyiniyor', () => Karakter.hazirla?.()],
        ['Tahtalar çakılıyor', () => { Ic.malzemeler(); Yapilar.kur(scene, { cami: Cami.dis, genel: Sokak.kur }); Sokak.ekle(scene); scene.add(Yapilar.odaKapisi); }],
        ['Lambalar yakılıyor', () => { Ic.kur(scene, { cami: Cami.ic }); }],
        ['Işık ayarlanıyor', () => { Gorsel.ORTAK.zIsikH.value = Ic.isikHaritasi(); }],
        ['Çöl seriliyor', () => dene('Doğa', () => D()?.kur(scene, { saat: 'ikindi' }))],
        ['Atlar bağlanıyor', () => { dene('Hayvan', () => H()?.kur(scene)); dene('Tren', () => TR()?.kur(scene)); }],
        ['Ocaklar tütüyor', () => { dene('Efekt', () => { E()?.kur(scene); F()?.kur?.(); kaynaklar(); }); }],
        ['Son rötuşlar', () => { tabelalar(); gorevliler(); saatAyarla('ikindi'); }],
        ['Kapılar açılıyor', isit],
      ];
      for (let i = 0; i < adimlar.length; i++) { ilerle(adimlar[i][0], i / adimlar.length); await nefes(); await nefes(); await adimlar[i][1](); }
      hazir = true; ilerle('Hazır', 1); return true;
    })();
  }
  function boyut() { if (kamera) { kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); } }
  // Bütün boyama programlarını baştan hazırla: oyunda ilk bakışta takılma olmasın
  async function isit() {
    const ren = Gorsel.ren; menuKamera(0); Gorsel.boyutla(false); Ic.gruplar.forEach(g => { g.g.visible = true; });
    if (ren.compileAsync) { const h = Gorsel.hedefler.ana; ren.setRenderTarget(h || null); try { await Promise.race([ren.compileAsync(scene, kamera), new Promise(r => setTimeout(r, 9000))]); } catch (e) { } ren.setRenderTarget(null); }
    Ic.guncelle(kamera, 30); Gorsel.golgeYenile(); Gorsel.ciz(scene, kamera, 1 / 60);
  }

  // ---------- Duman ve ateş kaynakları ----------
  function kaynaklar() {
    const e = E(); if (!e?.kaynak) return;
    Yapilar.bacalar.forEach((b, i) => { if (i % 3 !== 2) e.kaynak('baca' + i, { x: b.x, y: b.y, z: b.z, tur: 'baca' }); });
    Ic.lambalar.filter(l => l.ates).forEach((l, i) => e.kaynak('ates' + i, { x: l.x, y: l.y, z: l.z, tur: l.bina === 'firin' ? 'firin' : 'ocak' }));
  }

  // ---------- Günün saati ----------
  const GECE = { gece: 1, aksam: 0.4 };
  function saatAyarla(ad) {
    if (!Gok.SAATLER[ad]) ad = 'ikindi'; if (ad === saat) return; saat = ad; const g = GECE[ad] || 0;
    scene.environment = Gok.ayarla(ad, [0.30, 0.22, 0.14]);
    Yapilar.gece(g); Ic.gunIsigi(ad); Sokak.gece(g ? 0.35 + 0.65 * g : 0); D()?.saatAyarla?.(ad); H()?.saatAyarla?.(ad); TR()?.saatAyarla?.(ad); E()?.ortam?.({ gece: g, saat: ad });
    Gorsel.ORTAK.zLambaDis.value = g ? 0.3 + 0.7 * g : 0; Gorsel.kesinti(); Gorsel.golgeYenile();
  }

  // ---------- Posta kutularının üstündeki emaye sayı tabelası ----------
  const plakalar = []; let plakaDoku = null, plakaSayi = 0;
  function plakaCiz(n) {
    const c = plakaDoku ? plakaDoku.image : document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.clearRect(0, 0, 256, 256);
    const g = x.createRadialGradient(100, 90, 20, 128, 128, 126); g.addColorStop(0, '#fbf4e2'); g.addColorStop(0.8, '#e9dcbd'); g.addColorStop(1, '#b9a67e'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill();
    x.lineWidth = 16; x.strokeStyle = '#23508c'; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 94, 0, 7); x.stroke();
    x.strokeStyle = '#2a1608'; x.fillStyle = '#fffaf0'; x.lineWidth = 6; x.beginPath(); x.rect(88, 52, 80, 52); x.fill(); x.stroke(); x.beginPath(); x.moveTo(88, 52); x.lineTo(128, 84); x.lineTo(168, 52); x.stroke();
    x.fillStyle = '#2a1608'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 92px Rye, Georgia, serif'; x.fillText(String(n), 128, 160, 150);
    if (!plakaDoku) { plakaDoku = new T.CanvasTexture(c); plakaDoku.colorSpace = T.SRGBColorSpace; plakaDoku.anisotropy = 4; } else plakaDoku.needsUpdate = true;
  }
  function postaSayisi(n) { plakaSayi = n; plakaCiz(n); }
  function tabelalar() {
    plakaCiz(0); document.fonts?.load?.('bold 92px Rye').then(() => plakaCiz(plakaSayi)).catch(() => {});
    const on = new T.MeshStandardMaterial({ map: plakaDoku, roughness: 0.35, metalness: 0.05, side: T.DoubleSide, alphaTest: 0.5 }), dem = new T.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.6, metalness: 0.7 }), geo = new T.CircleGeometry(0.27, 40), kol = Sekil.silindir(0.016, 0.018, 0.95, 8);
    K.postaKutulari.forEach(p => { const s = new T.Mesh(kol, dem); s.position.set(p.x, 1.1, p.z); s.castShadow = true; scene.add(s); const m = new T.Mesh(geo, on); m.position.set(p.x, 2.25, p.z); m.castShadow = true; scene.add(m); plakalar.push(m); });
  }

  // ---------- Dükkânların sabit kişileri: berber, barmen, imam ----------
  function gorevliler() {
    const koy = (tip, y) => { const g = Karakter.yap(tip); g.position.set(y.x, y.y || 0, y.z); g.rotation.y = y.yon; scene.add(g); return g; };
    usta = koy(1, K.berberUsta); barmen = koy(1, K.barmenYeri); imam = koy(4, K.imamYeri);
  }

  // ---------- Şerif odasının kapısı: menteşede ağırlığıyla döner, sonuna çarpıp hafif seker ----------
  let kapiHedef = 0;
  function kapiUygula() { const o = Yapilar.odaKapisi; if (o) o.rotation.y = PI / 2 - o.userData.aci; }
  function serifKapisi(acik, hemen) {
    const o = Yapilar.odaKapisi; if (!o) return; kapiHedef = acik ? 1.72 : 0; const u = o.userData;
    if (hemen) { u.aci = kapiHedef; u.hiz = 0; kapiUygula(); } else if (acik) { u.hiz = 1.2; const s = K.serifOdasi; if (typeof Ses !== 'undefined') Ses.yer?.('kapi', s.x + s.g / 2, 1.2, s.z, { guc: 0.8 }); }
  }
  function kapiCanlandir(dt) {
    const o = Yapilar.odaKapisi; if (!o) return; const u = o.userData; if (Math.abs(kapiHedef - u.aci) < 0.001 && Math.abs(u.hiz) < 0.002) return;
    u.hiz += ((kapiHedef - u.aci) * 5.5 - u.hiz * 1.5) * dt; u.aci += u.hiz * dt; if (u.aci > 1.86) { u.aci = 1.86; u.hiz *= -0.4; } if (u.aci < 0) { u.aci = 0; u.hiz *= -0.25; } kapiUygula();
  }

  // ---------- Menünün arkası: kamera kasabada gezer, kasabalılar yürür ----------
  // a → b: kameranın yolu, c → d: bakılan nokta
  const CEKIM = [
    { a: [-70, 2.1, 3.4], b: [-52, 2.5, 1.8], c: [-30, 4.2, -3], d: [-8, 4.4, -5] },
    { a: [17, 6.5, 6.5], b: [9, 4.6, 7.5], c: [-20, 3.2, -4], d: [-26, 3.4, -5] },
    { a: [31, 2.2, -6.5], b: [37, 3.6, -4.5], c: [53, 8, 20], d: [54, 9, 20] },
    { a: [-70, 2.4, -66], b: [-56, 3.4, -64.5], c: [-30, 2.6, -77], d: [-22, 2.8, -78] },
    { a: [-6, 15, 30], b: [12, 19, 36], c: [0, 2, -4], d: [8, 2, -6] },
    { a: [5.4, 1.5, 6.2], b: [2.6, 1.9, 7.2], c: [-9, 3.4, -12], d: [-14, 3.8, -13] },
  ], CEKIM_SURE = 14;
  let menuT = 0, cekimNo = -1; const _a = new T.Vector3(), _b = new T.Vector3();
  function menuKamera(dt) {
    menuT += dt; const n = Math.floor(menuT / CEKIM_SURE) % CEKIM.length, c = CEKIM[n], q = (menuT % CEKIM_SURE) / CEKIM_SURE, s = q * q * (3 - 2 * q) * 0.6 + q * 0.4;
    if (n !== cekimNo) { cekimNo = n; Gorsel.kesinti(); Gorsel.golgeYenile(); }
    kamera.position.lerpVectors(_a.fromArray(c.a), _b.fromArray(c.b), s); kamera.lookAt(_a.fromArray(c.c).lerp(_b.fromArray(c.d), s)); if (kamera.fov !== 52) { kamera.fov = 52; kamera.updateProjectionMatrix(); }
    kamera.updateMatrixWorld(); return Math.min(1, Math.min(q, 1 - q) * CEKIM_SURE / 0.7);      // kesmelerde kısa kararma
  }
  const figuran = [], bilgi = { uzaklik: 0, gorunur: true };
  let yerler = null;
  function figuranKur() {
    yerler ??= K.ugraklar.filter(u => !u.kat); const n = mobil || Gorsel.kalite === 'dusuk' ? 8 : 20, TIP = [0, 2, 3, 4, 5, 6, 7, 8, 9, 0, 6, 3];
    for (let i = 0; i < n; i++) { const u = yerler[Math.floor(Math.random() * yerler.length)], g = Karakter.yap(TIP[i % TIP.length]); g.position.set(u.x, 0, u.z); g.rotation.y = Math.random() * 6; scene.add(g); figuran.push({ g, x: u.x, z: u.z, yaw: g.rotation.y, yol: null, i: 0, bekle: Math.random() * 6, h: 0 }); }
  }
  function figuranSil() { figuran.forEach(f => { scene.remove(f.g); Karakter.yokEt?.(f.g); }); figuran.length = 0; }
  const ISLER = ['ara', 'calis', 'goster', 'cok', 'supur', 'uzan'];
  function figuranYurut(dt) {
    for (const f of figuran) {
      if (f.bekle > 0) { f.bekle -= dt; if (f.bekle <= 0) { const u = yerler[Math.floor(Math.random() * yerler.length)]; f.yol = K.yol(f.x, f.z, u.x, u.z, 0, 0, u.bina); f.i = 0; f.h = 1; } }
      else {
        const p = f.yol?.[f.i]; if (!p) { f.yol = null; f.bekle = 3 + Math.random() * 6; f.h = Math.random() < 0.55 ? 0 : K.animKodu(ISLER[Math.floor(Math.random() * ISLER.length)]); }
        else { const dx = p.x - f.x, dz = p.z - f.z, d = Math.hypot(dx, dz), a = 1.6 * dt; if (d < 0.35) f.i++; else { f.x += dx / d * Math.min(a, d); f.z += dz / d * Math.min(a, d); const h = Math.atan2(dx, dz); f.yaw += (((h - f.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) * Math.min(1, dt * 6); } }
      }
      f.g.position.set(f.x, K.zeminY(f.x, f.z, 0), f.z); f.g.rotation.y = f.yaw; bilgi.uzaklik = f.g.position.distanceTo(kamera.position); Karakter.canlandir(f.g, f.h, dt, bilgi);
    }
  }
  function menuKare(dt) {
    if (!figuran.length) figuranKur();
    const p = menuKamera(dt); figuranYurut(dt); sabitKisiler(dt, false); guncelle(dt, figuran); if (menuT % 95 > 41 && menuT % 95 - dt <= 41) TR()?.baslat?.(); Gorsel.ekPoz *= 0.25 + 0.75 * p; ciz(dt);
  }

  // ---------- Her kare ----------
  function sabitKisiler(dt, tras) {
    const c = (g, h) => { if (!g) return; bilgi.uzaklik = g.position.distanceTo(kamera.position); if (bilgi.uzaklik < 45) Karakter.canlandir(g, h, dt, bilgi); g.visible = bilgi.uzaklik < 60; };
    c(usta, tras ? K.animKodu('tras') : 0); c(barmen, K.animKodu('calis')); c(imam, zaman % 14 < 8 ? K.animKodu('dua') : 0);      // barmen bardak siler, imam minberde dua eder
  }
  const salon = K.binaBul('salon');
  function guncelle(dt, kisiler) {
    zaman += dt; const p = kamera.position;
    Sokak.guncelle(dt, zaman); Ic.guncelle(kamera, mobil ? 20 : 32);
    if (Math.hypot(p.x - salon.x, p.z - salon.z) < 55) Yapilar.kanatGuncelle(dt, kisiler);
    D()?.guncelle?.(dt, kamera); H()?.guncelle?.(dt, kamera); TR()?.guncelle?.(dt, kamera); F()?.guncelle?.(dt); E()?.guncelle?.(dt, kamera);
    for (const m of plakalar) m.rotation.y = Math.atan2(p.x - m.position.x, p.z - m.position.z);
    // göz alışması: loş odaya girince yavaşça aydınlanır, dışarı çıkınca bir an gözün kamaşır
    const icde = p.y < 6.4 && K.icBina(p.x, p.z) ? 1 : 0; alisma += (icde - alisma) * (1 - Math.exp(-dt * (icde ? 2.2 : 3.2))); Gorsel.ekPoz = 1 + alisma * (saat === 'gece' ? 0.12 : 0.62);
    const l = (saat === 'gece' ? 11 : 9) * (1 + 0.035 * Math.sin(zaman * 9.1) * Math.sin(zaman * 5.3)); Gorsel.ORTAK.zLamba.value.setRGB(l, l * 0.69, l * 0.40);      // gaz lambası titrer
  }
  let sonCiz = 0;
  function ciz(dt) { const t = performance.now(); Gorsel.ciz(scene, kamera, dt ?? Math.min(0.05, (t - sonCiz) / 1000)); sonCiz = t; }

  // ---------- Kasaba haritası (küçük ve büyük harita bu resmi kullanır) ----------
  function haritaZemini(boyut) {
    const c = document.createElement('canvas'); c.width = c.height = boyut;
    const x = c.getContext('2d'), S = boyut / (K.SINIR * 2), P = v => (v + K.SINIR) * S;
    x.fillStyle = '#d9a866'; x.fillRect(0, 0, boyut, boyut);
    // eski kâğıt lekeleri
    for (let i = 0; i < 90; i++) { const a = i * 2.399, r = Math.sqrt(i / 90) * boyut * 0.7, g = x.createRadialGradient(0, 0, 0, 0, 0, boyut * (0.05 + (i % 7) * 0.012)); g.addColorStop(0, i % 2 ? 'rgba(120,70,20,.10)' : 'rgba(255,225,170,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(boyut / 2 + Math.cos(a) * r, boyut / 2 + Math.sin(a) * r); x.fillStyle = g; x.fillRect(-boyut * 0.14, -boyut * 0.14, boyut * 0.28, boyut * 0.28); x.restore(); }
    x.fillStyle = '#b8814a';
    x.fillRect(0, P(-K.CADDE), boyut, K.CADDE * 2 * S); x.fillRect(P(-K.ARA), 0, K.ARA * 2 * S, boyut);
    x.strokeStyle = '#5c5650'; x.lineWidth = Math.max(2, S * 0.5); x.beginPath(); x.moveTo(0, P(K.RAY_Z)); x.lineTo(boyut, P(K.RAY_Z)); x.stroke(); x.lineWidth = Math.max(1, S * 0.22); for (let v = -K.SINIR; v < K.SINIR; v += 2) { x.beginPath(); x.moveTo(P(v), P(K.RAY_Z - 1)); x.lineTo(P(v), P(K.RAY_Z + 1)); x.stroke(); }
    K.alanlar.forEach(a => { x.strokeStyle = '#7a5530'; x.lineWidth = Math.max(1, S * 0.3); x.strokeRect(P(a.x - a.g / 2), P(a.z - a.d / 2), a.g * S, a.d * S); });
    K.binalar.forEach(b => {
      const bx = P(b.x - b.g / 2), bz = P(b.z - b.d / 2), w = b.g * S, h = b.d * S; x.fillStyle = 'rgba(40,20,5,.35)'; x.fillRect(bx + S * 0.6, bz + S * 0.6, w, h);
      x.fillStyle = b.tur === 'ev' ? '#8a6a4f' : '#5a3a26'; x.fillRect(bx, bz, w, h); x.fillStyle = 'rgba(255,220,170,.10)'; x.fillRect(bx, bz, w, h / 2); x.strokeStyle = 'rgba(30,14,4,.7)'; x.lineWidth = Math.max(1, S * 0.18); x.strokeRect(bx, bz, w, h);
    });
    const so = K.serifOdasi;
    x.fillStyle = '#6a4a1a'; x.fillRect(P(so.x - so.g / 2), P(so.z - so.d / 2), so.g * S, so.d * S);
    // Yer adları burada çizilmez: oyun.js her karede görev işaretlerine çarpmayacak yere koyar
    c.yerler = [...K.binalar.filter(b => b.tur !== 'ev'), ...K.alanlar].map(b => ({ emoji: b.emoji, ad: b.ad, x: b.x, z: b.z, g: b.g, d: b.d }));
    c.yerler.push({ emoji: '🚪', ad: 'Şerif odası', x: so.x, z: so.z, g: so.g, d: so.d });
    const af = Math.round(boyut / 46);
    x.font = `${Math.round(af * 1.4)}px sans-serif`; x.fillStyle = '#fff'; K.postaKutulari.forEach(p => x.fillText('📬', P(p.x), P(p.z)));
    return c;
  }

  return {
    hazirla, get hazir() { return hazir; }, menuKare, figuranSil, saatAyarla, get saat() { return saat; }, guncelle, sabitKisiler, ciz,
    postaSayisi, haritaZemini, serifKapisi, kapiCanlandir, mobil,
    get berberUstasi() { return usta; }, get barmen() { return barmen; }, get imam() { return imam; }, get scene() { return scene; }, get kamera() { return kamera; },
  };
})();
