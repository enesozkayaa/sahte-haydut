// =============================================================
// Sahte Haydut - BİNALAR (dış cepheler, çatılar, sundurmalar, pencereler, tabelalar)
// Her şey kodla, tahta tahta kurulur. Ölçüler Kasaba haritasına (çarpışma kutularına) birebir uyar.
// Yerel çerçeve: x = yan, y = yukarı, z = ön (+). İç mekânlar ve eşyalar ic.js dosyasında.
// =============================================================

const Yapilar = (() => {
  const T = THREE, PI = Math.PI;
  const { kutu: Kutu, torna, uzat, cizim, boru, kure, silindir, yer, arasi, Yapi, rastgele, boz, egrit } = Sekil;
  const K = Kasaba, KY = K.KAT_Y;

  // ================= Malzemeler =================
  const BOYA_KODU = 'diffuseColor.rgb = mix( mix( zRenkT.rgb, diffuseColor.rgb, 0.35 ), mix( vec3( dot( diffuseColor.rgb, vec3( 0.34, 0.56, 0.10 ) ) ), diffuseColor.rgb, 0.60 ), smoothstep( 0.25, 0.75, zEk ) );';
  const GRI_TAHTA = 'diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.34, 0.56, 0.10 ) ) ) * vec3( 1.10, 1.0, 0.88 ), diffuseColor.rgb, 0.42 ) * 1.35;';   // güneşte bozarmış tahta
  const ACIK_TAS = 'diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.34, 0.56, 0.10 ) ) ) * vec3( 1.06, 1.0, 0.90 ), diffuseColor.rgb, 0.55 ) * 1.40;';
  let M = null;
  const disi = m => { m.defines.ZACIK = 1; return m; };      // açık hava yüzeyi: çatı katı üstünde iç mekân karartması uygulanmaz
  function malzemeler() {
    if (M) return M;
    M = {
      boyali: disi(Doku.mat('boyali', { kose: true, kir: 0.95, toz: 0.35, boya: BOYA_KODU })),
      tahta: disi(Doku.mat('ahsap', { kose: true, kir: 0.8, toz: 0.4, boya: GRI_TAHTA })),
      padavra: disi(Doku.mat('padavra', { kose: true, kir: 0.8, toz: 0.3 })),
      saccati: disi(Doku.mat('sac_cati', { kose: true, maske: 1, metal: 0.75, kir: 0.6, toz: 0.3 })),
      tugla: disi(Doku.mat('tugla', { kose: true, kir: 0.9, toz: 0.35 })),
      tas: disi(Doku.mat('blok', { kose: true, kir: 0.8, toz: 0.25, boya: ACIK_TAS })),
      camKapi: new T.MeshStandardMaterial({ color: 0x20262a, roughness: 0.22, metalness: 0, envMapIntensity: 0.4 }),
      kerpic: disi(Doku.mat('kerpic', { kose: true, kir: 0.7, toz: 0.25 })),
      siva: disi(Doku.mat('beton', { kose: true, kir: 0.6, toz: 0.2 })),
      demir: disi(Doku.mat('dovme', { kose: true, metal: 0.8, pas: 0.35, toz: 0.35 })),
      kumas: disi(Doku.mat('kumas', { kose: true, cift: true, gecir: 0.35, toz: 0.4, olcek: 2.5 })),
      cam: disi(new T.MeshStandardMaterial({ color: 0x0b0e11, roughness: 0.07, metalness: 0, envMapIntensity: 1.35 })),
      camIsikli: disi(new T.MeshStandardMaterial({ color: 0x0d0f11, roughness: 0.10, metalness: 0, envMapIntensity: 1.2, emissive: 0x000000 })),
      tabela: disi(tabelaMat()),
    };
    M.camIsikli.userData.gece = true;
    return M;
  }
  const ic = {};       // ic.js kendi malzemelerini buraya koyar

  // ================= Tabela yazıları (tek büyük resimde) =================
  const TABELA = {
    salon: ['SALON', '#6e1f12', '#f2d38a'], otel: ['OTEL', '#24361f', '#f0dfae'], banka: ['BANKA', '#2a2118', '#e6bf62'], postane: ['POSTANE', '#22384c', '#efe3c4'],
    belediye: ['BELEDİYE', '#3b2a18', '#efd798'], berber: ['BERBER', '#efe6d2', '#8c1f1a'], serif: ['ŞERİF', '#2b1b10', '#e8bd55'], silahci: ['SİLAHÇI', '#1c1712', '#d9b066'],
    firin: ['FIRIN', '#7a3f14', '#fbe6b4'], doktor: ['DOKTOR', '#f1ebdc', '#1f4a46'], terzi: ['TERZİ', '#5e2742', '#f3d9b8'], madenci: ['MADENCİ', '#3a2f20', '#e9b949'],
    demirci: ['DEMİRCİ', '#191716', '#d98a45'], istasyon: ['TREN İSTASYONU', '#1f2a22', '#f1e2bb'], ahir: ['AHIR', '#3a1d10', '#eed7a2'], samanlik: ['SAMANLIK', '#4b130d', '#f0dcae'],
    b_serif: ['HAPİSHANE', '#e9dcc0', '#3a2414'], b_banka: ['ALTIN ALINIR · PARA SAKLANIR', '#e9dcc0', '#3a2414'], b_salon: ['İÇKİ · KUMAR · DANS', '#efdfb8', '#7a1f12'], b_otel: ['TEMİZ YATAK · SICAK YEMEK', '#efe4c6', '#26401f'],
    b_postane: ['MEKTUP · TELGRAF', '#eee2c4', '#22384c'], b_silahci: ['TÜFEK · TABANCA · BARUT', '#e2d2ae', '#1c1712'], b_madenci: ['KAZMA · ELEK · ALTIN TARTILIR', '#e6d5ac', '#3a2f20'], b_demirci: ['NAL ÇAKILIR', '#dfcba2', '#231c18'],
  };
  const TB = { W: 2048, H: 2048, sat: 146, yer: {} };
  let tbDoku = null;
  function tabelaCiz() {
    const c = document.createElement('canvas'); c.width = TB.W; c.height = TB.H; const x = c.getContext('2d'), r = rastgele(77);
    Object.entries(TABELA).forEach(([ad, [yazi, zemin, renk]], i) => {
      const w = 1000, h = TB.sat - 8, X = (i % 2) * 1024 + 12, Y = Math.floor(i / 2) * TB.sat + 4; TB.yer[ad] = [X / TB.W, 1 - (Y + h) / TB.H, w / TB.W, h / TB.H];
      x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.fillStyle = zemin; x.fillRect(X, Y, w, h);
      for (let k = 0; k < 3; k++) { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(X, Y + h * (k + 1) / 4 + r() * 6, w, 2); }                      // tahta aralıkları
      for (let k = 0; k < 90; k++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,240,210'},${0.02 + r() * 0.05})`; x.fillRect(X, Y + r() * h, w, 1 + r() * 2); }
      x.strokeStyle = renk; x.lineWidth = 4; x.strokeRect(X + 14, Y + 12, w - 28, h - 24); x.lineWidth = 1.5; x.strokeRect(X + 22, Y + 19, w - 44, h - 38);
      let b = 92; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `${b}px Rye, "Rockwell", Georgia, serif`; b -= 3; } while (x.measureText(yazi).width > w - 130 && b > 20);
      const cx = X + w / 2, cy = Y + h / 2 + 4; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillText(yazi, cx + 5, cy + 5);
      const g = x.createLinearGradient(0, cy - 40, 0, cy + 40); g.addColorStop(0, renk); g.addColorStop(0.55, renk); g.addColorStop(1, zemin); x.fillStyle = renk; x.fillText(yazi, cx, cy); x.globalAlpha = 0.35; x.fillStyle = g; x.fillText(yazi, cx, cy); x.globalAlpha = 1;
      const ol = x.measureText(yazi).width / 2 + 26; if (ol < w / 2 - 70) [-1, 1].forEach(s => { x.fillStyle = renk; x.beginPath(); for (let q = 0; q < 10; q++) { const a = q / 10 * PI * 2 - PI / 2, R = q % 2 ? 7 : 17; x.lineTo(cx + s * (ol + 14) + Math.cos(a) * R, cy - 3 + Math.sin(a) * R); } x.fill(); });
      for (let k = 0; k < 150; k++) { x.fillStyle = zemin; x.globalAlpha = 0.25 + r() * 0.5; const L = 3 + r() * 26; x.fillRect(X + r() * w, Y + r() * h, L, 1 + r() * 1.6); } x.globalAlpha = 1;   // dökülen boya
      x.restore();
    });
    return c;
  }
  function tabelaMat() {
    tbDoku = new T.CanvasTexture(tabelaCiz()); tbDoku.colorSpace = T.SRGBColorSpace; tbDoku.anisotropy = 8;
    document.fonts?.load?.('40px Rye').then(() => { tbDoku.image = tabelaCiz(); tbDoku.needsUpdate = true; }).catch(() => {});
    return new T.MeshStandardMaterial({ map: tbDoku, roughness: 0.72, metalness: 0 });
  }

  // ================= Kalem: malzeme torbasına parça ekler =================
  class Torba {
    constructor() { this.m = new Map(); }
    al(ad) { let y = this.m.get(ad); if (!y) { y = new Yapi(); this.m.set(ad, y); } return y; }
    // torbadaki her malzeme tek ağ olur
    bitir(grup, mat, o = {}) {
      for (const [ad, y] of this.m) { if (y.bos) continue; const m = y.mesh(mat[ad] || M[ad], { golge: o.golge ?? !/^(cam|isik)/.test(ad), al: true }); m.name = ad; m.matrixAutoUpdate = false; grup.add(m); }
      this.m.clear(); return grup;
    }
  }
  const kutuDepo = new Map();
  function kutuAl(w, h, d, pah) { const k = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${pah}`; let g = kutuDepo.get(k); if (!g) { g = pah > 0 ? Kutu(w, h, d, pah) : duzKutu(w, h, d); kutuDepo.set(k, g); } return g; }
  function duzKutu(w, h, d) {      // pahsız kutu (uzak ve ince parçalar): 12 üçgen, uv metre, damar y boyunca
    const P = [], N = [], U = [], I = [], a = w / 2, b = h / 2, c = d / 2;
    [[[a, -b, c], [0, 0, -d], [0, h, 0], [1, 0, 0]], [[-a, -b, -c], [0, 0, d], [0, h, 0], [-1, 0, 0]], [[-a, b, c], [w, 0, 0], [0, 0, -d], [0, 1, 0]], [[-a, -b, -c], [w, 0, 0], [0, 0, d], [0, -1, 0]], [[-a, -b, c], [w, 0, 0], [0, h, 0], [0, 0, 1]], [[a, -b, -c], [-w, 0, 0], [0, h, 0], [0, 0, -1]]].forEach(([p, e, f, n]) => {
      const i = P.length / 3, eb = Math.hypot(...e), fb = Math.hypot(...f); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([s, t]) => { P.push(p[0] + e[0] * s + f[0] * t, p[1] + e[1] * s + f[1] * t, p[2] + e[2] * s + f[2] * t); N.push(...n); U.push(s * eb, t * fb); }); I.push(i, i + 1, i + 2, i, i + 2, i + 3); });
    return Sekil.geoYap(P, N, U, I);
  }
  const _t = new T.Matrix4(), RZ = new T.Matrix4().makeRotationZ(-PI / 2), RX = new T.Matrix4().makeRotationX(PI / 2);
  const zar = rastgele(4242);
  const ton = (renk, oyna = 0.08) => { if (Array.isArray(renk)) return oyna > 0.08 ? renk.map((v, i, a) => v) : renk; const c = renk.isColor ? renk : new T.Color(renk), k = 1 - oyna + zar() * oyna * 2; return [c.r * k, c.g * k, c.b * k]; };
  class Kalem {
    constructor(torba, m) { this.t = torba; this.M = m || new T.Matrix4(); }
    ic(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { return new Kalem(this.t, this.M.clone().multiply(yer(x, y, z, rx, ry, rz))); }
    g(mat, geo, m4, renk, o) { if (renk !== undefined && typeof renk !== 'function' && !Array.isArray(renk)) renk = ton(renk, o?.oyna ?? 0.05); this.t.al(mat).ekle(geo, m4 ? _t.multiplyMatrices(this.M, m4).clone() : this.M, renk, o); return this; }
    // kutu: (x, z) merkez, y0 taban. Tahta damarı en uzun kenar boyunca gider. o: { rx, ry, rz, oyna }
    k(mat, x, y0, z, w, h, d, renk = 0xffffff, pah = 0.008, o = {}) {
      let g, m = yer(x, y0 + h / 2, z, o.rx || 0, o.ry || 0, o.rz || 0);
      if (h >= w && h >= d) g = kutuAl(w, h, d, pah); else if (w >= d) { g = kutuAl(h, w, d, pah); m.multiply(RZ); } else { g = kutuAl(w, d, h, pah); m.multiply(RX); }
      this.t.al(mat).ekle(g, m.premultiply(this.M), ton(renk, o.oyna ?? 0.07), { uvx: zar() * 3, uvy: zar() * 3, ...o }); return this;
    }
    // iki nokta arasında kiriş / çubuk (kesit w×d)
    cubuk(mat, a, b, w, d, renk, pah = 0.006, donus = 0) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = arasi(a, b, donus).multiply(yer(0, L / 2, 0)); this.t.al(mat).ekle(kutuAl(w, +L.toFixed(3), d, pah), m.premultiply(this.M), ton(renk), { uvx: zar() * 3, uvy: zar() * 3 }); return this; }
    // dört köşeli yüzey: p köşe, a × b = normal. uv: a boyunca u, b boyunca v (o.cevir: damar a boyunca)
    q(mat, p, a, b, renk = 0xffffff, o = {}) {
      const Y = this.t.al(mat), i = Y.P.length / 3, la = Math.hypot(...a), lb = Math.hypot(...b), v = new T.Vector3(), n = new T.Vector3(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]).normalize().transformDirection(this.M);
      const c = Array.isArray(renk) ? renk : ton(renk, o.oyna ?? 0.05), ux = o.uvx ?? 0, uy = o.uvy ?? 0;
      [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([s, t]) => { v.set(p[0] + a[0] * s + b[0] * t, p[1] + a[1] * s + b[1] * t, p[2] + a[2] * s + b[2] * t).applyMatrix4(this.M); Y.P.push(v.x, v.y, v.z); Y.N.push(n.x, n.y, n.z); Y.C.push(...c); if (o.uv4) Y.U.push(o.uv4[0] + o.uv4[2] * s, o.uv4[1] + o.uv4[3] * t); else if (o.cevir) Y.U.push(t * lb + uy, s * la + ux); else Y.U.push(s * la + ux, t * lb + uy); });
      Y.I.push(i, i + 1, i + 2, i, i + 2, i + 3); return this;
    }
    // serbest dörtgen (yamuk): 4 köşe saat yönünün tersine
    q4(mat, P4, renk, o = {}) {
      const Y = this.t.al(mat), i = Y.P.length / 3, [A, B, , D] = P4, a = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], b = [D[0] - A[0], D[1] - A[1], D[2] - A[2]]; const n = new T.Vector3(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]).normalize(), nd = n.clone().transformDirection(this.M), v = new T.Vector3();
      const ea = new T.Vector3(...a).normalize(), eb = n.clone().cross(ea), c = Array.isArray(renk) ? renk : ton(renk, o.oyna ?? 0.05);
      P4.forEach(p => { const d = new T.Vector3(p[0] - A[0], p[1] - A[1], p[2] - A[2]); const U = d.dot(ea) + (o.uvx || 0), V = d.dot(eb) + (o.uvy || 0); v.set(...p).applyMatrix4(this.M); Y.P.push(v.x, v.y, v.z); Y.N.push(nd.x, nd.y, nd.z); Y.C.push(...c); if (o.cevir) Y.U.push(V, U); else Y.U.push(U, V); });
      Y.I.push(i, i + 1, i + 2, i, i + 2, i + 3); return this;
    }
    ucgen(mat, A, B, C, renk, o) { return this.q4(mat, [A, B, C, C], renk, o); }
    tabela(ad, x, y, z, w, h, o = {}) { const u = TB.yer[ad]; if (!u) return this; return this.q('tabela', [x - w / 2, y - h / 2, z], [w, 0, 0], [0, h, 0], [1, 1, 1], { uv4: u, ...o }); }
  }

  // ================= Duvar parçalama =================
  // L×(y0..y1) duvarından boşlukları (kapı, pencere) çıkar; kalan dikdörtgenler
  function parcala(t0, t1, y0, y1, bos) {
    const B = bos.filter(b => b.t1 < t1 - 1e-4 && b.t2 > t0 + 1e-4 && b.y1 < y1 - 1e-4 && b.y2 > y0 + 1e-4); if (!B.length) return [[t0, t1, y0, y1]];
    const ts = new Set([t0, t1]), ys = new Set([y0, y1]); B.forEach(b => { [b.t1, b.t2].forEach(t => { if (t > t0 && t < t1) ts.add(t); }); [b.y1, b.y2].forEach(y => { if (y > y0 && y < y1) ys.add(y); }); });
    const X = [...ts].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b), S = [];
    for (let j = 0; j < Y.length - 1; j++) { let bas = null; for (let i = 0; i < X.length - 1; i++) { const cx = (X[i] + X[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2, dolu = !B.some(b => cx > b.t1 && cx < b.t2 && cy > b.y1 && cy < b.y2); if (dolu) { if (bas === null) bas = X[i]; if (i === X.length - 2) S.push([bas, X[i + 1], Y[j], Y[j + 1]]); } else if (bas !== null) { S.push([bas, X[i], Y[j], Y[j + 1]]); bas = null; } } }
    return S;
  }
  const NA = 0.2;     // dış yüzün duvar ekseninden uzaklığı (duvar 40 cm)

  // Bindirme yalı kaplama: her tahta gerçekten eğik ve altındakinin üstüne biner
  function bindirme(k, L, y0, y1, bos, renk, o = {}) {
    const H = o.h || 0.185, m = o.mat || 'boyali'; let s = 0;
    for (let y = y0; y < y1 - 0.01; y += H, s++) {
      const yt = Math.min(y1, y + H), nn = yy => NA + 0.008 + 0.024 * (1 - (yy - y) / H);
      for (const [a, b, c, d] of parcala(-L / 2, L / 2, y, yt, bos)) {
        let t = a; while (t < b - 1e-3) { let u = Math.min(b, t + 2.2 + zar() * 2.6); if (b - u < 0.7) u = b; const r = ton(renk, 0.09), kay = zar() * 9, bo = zar() * 0.004;
          k.q4(m, [[t + 0.002, c, nn(c) + bo], [u - 0.002, c, nn(c) + bo], [u - 0.002, d, nn(d) + bo], [t + 0.002, d, nn(d) + bo]], r, { cevir: true, uvx: kay, uvy: kay * 1.7 });
          if (c < y + 0.01) k.q(m, [t, c, NA], [u - t, 0, 0], [0, 0, nn(c) - NA + bo], [r[0] * 0.55, r[1] * 0.55, r[2] * 0.55], { cevir: true });
          t = u; }
      }
    }
  }
  // Dik tahta + çıta (ahır, ev, arka duvarlar)
  function dikey(k, L, y0, y1, bos, renk, o = {}) {
    const W = o.w || 0.27, m = o.mat || 'tahta', ust = o.ust || (() => y1); const n = Math.max(1, Math.round(L / W)), w = L / n;
    for (let i = 0; i < n; i++) {
      const t0 = -L / 2 + i * w, t1 = t0 + w, a0 = ust(t0), a1 = ust(t1), en = Math.max(a0, a1), r = ton(renk, 0.13), z = NA + 0.004 + zar() * 0.012, kay = zar() * 9;
      for (const [a, b, c, d] of parcala(t0 + 0.003, t1 - 0.003, y0, en, bos)) k.q4(m, [[a, c, z], [b, c, z], [b, Math.min(d, a0 + (a1 - a0) * (b - t0) / w), z], [a, Math.min(d, a0 + (a1 - a0) * (a - t0) / w), z]], r, { uvx: kay, uvy: kay });
      if (o.cita !== false && i) for (const [a, b, c, d] of parcala(t0 - 0.03, t0 + 0.03, y0, a0, bos)) if (d - c > 0.05) k.k(m, (a + b) / 2, c, NA + 0.022, b - a, d - c, 0.026, r, 0);
    }
  }
  // Düz kaplama (tuğla, taş, sıva, kerpiç)
  function duz(k, L, y0, y1, bos, renk, o = {}) {
    for (const [a, b, c, d] of parcala(-L / 2, L / 2, y0, y1, bos)) k.q(o.mat, [a, c, NA], [b - a, 0, 0], [0, d - c, 0], renk, { uvx: a + 40, uvy: c, oyna: 0.01 });
    if (o.derin !== false) bos.forEach(b => {      // kalın duvarda pencere / kapı içi
      const D = 0.14, r = ton(renk, 0.02), t0 = b.t1, t1 = b.t2, w = t1 - t0, h = b.y2 - b.y1;
      k.q(o.mat, [t0, b.y1, NA], [0, 0, -D], [0, h, 0], r).q(o.mat, [t1, b.y1, NA - D], [0, 0, D], [0, h, 0], r).q(o.mat, [t0, b.y2, NA - D], [w, 0, 0], [0, 0, D].map(v => v), r); if (b.y1 > 0.05) k.q(o.mat, [t0, b.y1, NA], [w, 0, 0], [0, 0, -D], r); });
  }
  const KAPLAMA = {
    lap: (k, L, a, b, bos, r) => bindirme(k, L, a, b, bos, r),
    dik: (k, L, a, b, bos, r) => dikey(k, L, a, b, bos, r),
    dikBoya: (k, L, a, b, bos, r) => dikey(k, L, a, b, bos, r, { mat: 'boyali' }),
    ham: (k, L, a, b, bos, r) => bindirme(k, L, a, b, bos, r, { mat: 'tahta', h: 0.23 }),
    tugla: (k, L, a, b, bos, r) => duz(k, L, a, b, bos, r, { mat: 'tugla' }),
    tas: (k, L, a, b, bos, r) => duz(k, L, a, b, bos, r, { mat: 'tas' }),
    kerpic: (k, L, a, b, bos, r) => duz(k, L, a, b, bos, r, { mat: 'kerpic' }),
    siva: (k, L, a, b, bos, r) => duz(k, L, a, b, bos, r, { mat: 'siva' }),
  };

  // Yüz çerçevesi: (t: duvar boyunca, y, n: dışa)
  const YUZ = { on: b => yer(0, 0, b.d / 2), arka: b => yer(0, 0, -b.d / 2, 0, PI, 0), sag: b => yer(b.g / 2, 0, 0, 0, PI / 2, 0), sol: b => yer(-b.g / 2, 0, 0, 0, -PI / 2, 0) };
  const yuzBoy = (b, y) => (y === 'on' || y === 'arka' ? b.g : b.d) + 2 * NA;

  // ================= Pencere =================
  // o: { cer: çerçeve rengi, isikli, panjur: renk, bolme: [dikey, yatay], sade }
  function pencere(k, t, y, w, h, o = {}) {
    const c = o.cer || '#e9e0cb', m = o.mat || 'boyali', P = 0.007, z = NA + 0.03;
    if (!o.sade) {
      [-1, 1].forEach(s => k.k(m, t + s * (w / 2 + 0.06), y - 0.02, z, 0.13, h + 0.05, 0.055, c, P));
      k.k(m, t, y + h, z + 0.006, w + 0.30, 0.17, 0.06, c, P).k(m, t, y + h + 0.17, z + 0.03, w + 0.42, 0.05, 0.14, c, P);
      if (o.alinlik) k.g(m, uzat([[-w / 2 - 0.18, 0], [w / 2 + 0.18, 0], [0, 0.26]], 0.06, 0.006), yer(t, y + h + 0.22, z + 0.02), c);
    }
    k.k(m, t, y - 0.085, z + 0.045, w + 0.32, 0.065, 0.17, c, P);                                   // denizlik
    // kasa ve kanatlar (camın önünde derinlik)
    const zi = NA - 0.10, kx = 0.055;
    [-1, 1].forEach(s => { k.k(m, t + s * (w / 2 - kx / 2), y, zi + 0.02, kx, h, 0.07, c, 0).k(m, t + s * (w / 2 + 0.002), y, NA - 0.05, 0.02, h, 0.17, c, 0); });
    k.k(m, t, y + h - kx, zi + 0.02, w, kx, 0.07, c, 0).k(m, t, y, zi + 0.02, w, kx, 0.07, c, 0).k(m, t, y + h - 0.01, NA - 0.05, w, 0.02, 0.17, c, 0);
    const [bx, by] = o.bolme || [2, 2]; for (let i = 1; i < bx; i++) k.k(m, t - w / 2 + w * i / bx, y + kx, zi + 0.012, 0.028, h - 2 * kx, 0.03, c, 0);
    for (let i = 1; i < by; i++) k.k(m, t, y + h * i / by - 0.02, zi + 0.015, w - 2 * kx, i * 2 === by ? 0.05 : 0.028, i * 2 === by ? 0.05 : 0.03, c, 0);
    { const r = new T.Color(c); k.q(m, [t - w / 2, y + 0.001, NA + 0.03], [w, 0, 0], [0, 0, -0.17], [r.r, r.g, r.b]); }      // boşluğun altı (yoksa denizlikle çerçevenin arasından içerisi görünür)
    k.q(o.isikli === false ? 'cam' : 'camIsikli', [t - w / 2, y, zi], [w, 0, 0], [0, h, 0], [1, 1, 1]);
    if (o.panjur) [-1, 1].forEach(s => { const pw = Math.min(0.5, w * 0.5), px = t + s * (w / 2 + 0.14 + pw / 2); k.k(m, px - pw / 2 + 0.03, y, z + 0.03, 0.06, h, 0.035, o.panjur, 0).k(m, px + pw / 2 - 0.03, y, z + 0.03, 0.06, h, 0.035, o.panjur, 0); [0, h / 2 - 0.03, h - 0.06].forEach(q => k.k(m, px, y + q, z + 0.03, pw - 0.1, 0.06, 0.035, o.panjur, 0));
      const n = Math.floor((h - 0.18) / 0.075); for (let i = 0; i < n; i++) { const yy = y + 0.07 + i * 0.075; if (Math.abs(yy + 0.02 - y - h / 2) < 0.05) continue; k.k(m, px, yy, z + 0.026, pw - 0.11, 0.07, 0.01, o.panjur, 0, { rx: -0.6 }); } });
  }
  // ================= Kapı (içeri açılmış ağır kanat) =================
  function kapi(k, b, on, o = {}) {      // k: bina çerçevesi
    const s = on ? 1 : -1, c = o.cer || '#e9e0cb', kr = o.kanat || '#5b3a22', z = s * b.d / 2, m = 'boyali';
    const F = k.ic(0, 0, z, on ? 0 : PI);
    if (!o.masonry) { [-1, 1].forEach(q => F.k(m, q * 1.175, 0, NA + 0.03, 0.17, 2.66, 0.065, c)); F.k(m, 0, 2.6, NA + 0.036, 2.56, 0.2, 0.07, c).k(m, 0, 2.8, NA + 0.06, 2.72, 0.055, 0.16, c); }
    [-1, 1].forEach(q => F.k(m, q * 1.115, 0, 0, 0.035, 2.6, 0.42, c, 0.004)); F.k(m, 0, 2.565, 0, 2.2, 0.035, 0.42, c, 0.004); F.k('tahta', 0, 0, 0, 2.2, 0.022, 0.46, '#a08a70', 0.004);
    // kanat: u = 1.16, w: d/2-2.2 … d/2-0.1 (çarpışma kutusuyla aynı)
    const w0 = s * (b.d / 2 - 1.15), G = k.ic(1.155, 0.03, w0, PI / 2), KW = 2.06, KH = 2.5;
    G.k(m, 0, 0, 0, KW, KH, 0.045, kr, 0.006, { oyna: 0.03 });
    [-1, 1].forEach(q => { [-KW / 2 + 0.08, 0, KW / 2 - 0.08].forEach(x => G.k(m, x, 0, q * 0.03, 0.14, KH, 0.03, kr, 0.006)); [[0, 0.24], [1.0, 0.16], [KH - 0.16, 0.16]].forEach(([y, h]) => G.k(m, 0, y, q * 0.03, KW, h, 0.028, kr, 0.006));
      if (o.camli !== false) [-1, 1].forEach(x => G.q('camKapi', [x * KW / 4 - (q > 0 ? 0.42 : -0.42), 1.18, q * 0.026], [q > 0 ? 0.84 : -0.84, 0, 0], [0, 1.14, 0], [1, 1, 1])); });
    const tk = (s > 0 ? 1 : -1) * -(KW / 2 - 0.1); G.g('demir', kure(0.034, 10, 8), yer(tk, 1.08, 0.075), '#c79a4a').g('demir', kure(0.034, 10, 8), yer(tk, 1.08, -0.075), '#c79a4a');
  }

  // ================= Çatılar =================
  // Beşik çatı: sırt (eks 'z' → derinlik boyunca, 'x' → genişlik boyunca), sacak taşması
  function besik(k, g, d, y0, yT, eks, o = {}) {
    const R = eks === 'z' ? k : k.ic(0, 0, 0, PI / 2), G = eks === 'z' ? g : d, D = eks === 'z' ? d : g, sc = o.sacak ?? 0.45, m = o.mat || 'padavra', al = o.alin ?? 0.35;
    const eg = (yT - y0) / (G / 2), yu = Math.hypot(1, eg), x1 = G / 2 + sc, yS = y0 - sc * eg, kal = 0.09;
    [-1, 1].forEach(s => {
      const A = [s * x1, yS + kal, -D / 2 - al], B = [s * x1, yS + kal, D / 2 + al], C = [0, yT + kal, D / 2 + al], E = [0, yT + kal, -D / 2 - al];
      R.q4(m, s > 0 ? [B, A, E, C] : [A, B, C, E], o.renk || '#d6cbbd', { oyna: 0.02 });
      R.q4('tahta', s > 0 ? [[A[0], yS, A[2]], [B[0], yS, B[2]], [0, yT, C[2]], [0, yT, E[2]]] : [[B[0], yS, B[2]], [A[0], yS, A[2]], [0, yT, E[2]], [0, yT, C[2]]], '#9a8066', { cevir: true });
      R.k('boyali', s * (x1 + 0.012), yS - 0.03, 0, 0.03, 0.15, D + 2 * al, o.sacakRenk || '#d9cfb8', 0.004);                                              // saçak alnı
      [-1, 1].forEach(q => R.cubuk('boyali', [s * x1, yS + 0.02, q * (D / 2 + al + 0.012)], [0, yT + 0.03, q * (D / 2 + al + 0.012)], 0.17, 0.03, o.sacakRenk || '#d9cfb8', 0.004, s * 0));
      const nm = Math.floor(D / 0.8); if (!o.merteksiz) for (let i = 0; i <= nm; i++) { const z = -D / 2 + 0.1 + (D - 0.2) * i / nm; R.cubuk('tahta', [s * (G / 2 - 0.05), y0 - 0.06, z], [s * (x1 - 0.03), yS - 0.05, z], 0.06, 0.1, '#8d765c', 0); }
    });
    R.k('padavra', 0, yT + kal - 0.02, 0, 0.2, 0.05, D + 2 * al, '#a59785', 0.004);
    return yu;
  }
  // Üçgen alın duvarı
  function alinlik(k, yuz, b, y0, yT, tip, renk) {
    const L = yuzBoy(b, yuz), F = new Kalem(k.t, k.M.clone().multiply(YUZ[yuz](b))), ust = t => y0 + Math.max(0, 1 - Math.abs(t) / (L / 2)) * (yT - y0);
    if (tip === 'lap' || tip === 'ham') { const H = tip === 'ham' ? 0.23 : 0.185, m = tip === 'ham' ? 'tahta' : 'boyali'; for (let y = y0; y < yT - 0.05; y += H) { const w1 = (1 - (y - y0) / (yT - y0)) * L / 2, w2 = Math.max(0.01, (1 - (Math.min(yT, y + H) - y0) / (yT - y0)) * L / 2), r = ton(renk, 0.09), u = zar() * 9; F.q4(m, [[-w1, y, NA + 0.032], [w1, y, NA + 0.032], [w2, Math.min(yT, y + H), NA + 0.008], [-w2, Math.min(yT, y + H), NA + 0.008]], r, { cevir: true, uvx: u, uvy: u }); F.q(m, [-w1, y, NA], [2 * w1, 0, 0], [0, 0, 0.032], [r[0] * 0.5, r[1] * 0.5, r[2] * 0.5]); } }
    else if (tip === 'dik' || tip === 'dikBoya') dikey(F, L, y0, yT, [], renk, { ust, mat: tip === 'dikBoya' ? 'boyali' : 'tahta' });
    else F.ucgen(tip === 'kerpic' ? 'kerpic' : tip === 'tugla' ? 'tugla' : 'tas', [-L / 2, y0, NA], [L / 2, y0, NA], [0, yT, NA], renk);
    // iç yüz (çatı arası görünmesin)
    F.ucgen('tahta', [L / 2, y0, -NA], [-L / 2, y0, -NA], [0, yT, -NA], '#8d765c');
    return F;
  }
  const bacalar = [];
  function baca(k, b, x, z, y0, y1, w = 0.75, tip = 'tugla') {
    if (tip === 'soba') { k.g('demir', silindir(0.11, 0.11, y1 - y0, 12, 0.004), yer(x, y0, z), '#4a4642').g('demir', torna([[0, 0.30], [0.05, 0.27], [0.24, 0.08], [0.24, 0.06], [0, 0.06]], 14), yer(x, y1, z), '#4a4642'); }
    else { k.k(tip, x, y0, z, w, y1 - y0, w, '#ffffff', 0.01, { oyna: 0.02 }).k(tip, x, y1 - 0.3, z, w + 0.12, 0.12, w + 0.12, '#e8e0d8', 0.01, { oyna: 0.02 }).k(tip, x, y1 - 0.12, z, w + 0.2, 0.14, w + 0.2, '#e8e0d8', 0.01, { oyna: 0.02 }).k('demir', x, y1, z, w * 0.5, 0.03, w * 0.5, '#151210', 0); }
    const p = new T.Vector3(x, y1 + 0.15, z).applyMatrix4(k.M); bacalar.push({ x: p.x, y: p.y, z: p.z, bina: b.id });
  }

  // ================= Sahte cephe (ön duvarın çatıyı gizleyen üst kısmı) =================
  function sahteCephe(F, b, o) {      // F: ön yüz çerçevesi
    const L = b.g + 2 * NA, y0 = K.duvarY(b), y1 = b.y + (o.ek ?? 0.25), c = o.cer, r = o.renk;
    KAPLAMA[o.kap](F, L, y0, y1, [], r);
    F.q('tahta', [L / 2, y0, NA - 0.1], [-L, 0, 0], [0, y1 - y0, 0], '#8d765c', { cevir: true });
    for (let i = 0; i < 3; i++) { const t = -L / 2 + L * (i + 0.5) / 3; F.cubuk('tahta', [t, y1 - 0.2, NA - 0.14], [t, y0 + 0.05, NA - 1.5], 0.08, 0.08, '#84705a'); }
    // korniş: payandalar + iki kademe silme
    const yk = y1 - 0.06, m = o.kornisMat || 'boyali'; F.k(m, 0, yk - 0.44, NA + 0.045, L + 0.06, 0.09, 0.09, c).k(m, 0, yk - 0.07, NA + 0.11, L + 0.22, 0.11, 0.24, c).k(m, 0, yk + 0.04, NA + 0.17, L + 0.40, 0.07, 0.38, c).k(m, 0, yk + 0.11, NA + 0.19, L + 0.46, 0.05, 0.44, c).k('saccati', 0, yk + 0.16, NA + 0.1, L + 0.44, 0.012, 0.6, '#b9b4aa', 0);
    const n = Math.max(3, Math.round(L / 0.95)), pg = payanda(); for (let i = 0; i <= n; i++) F.g(m, pg, yer(-L / 2 + 0.1 + (L - 0.2) * i / n, yk - 0.07, NA + 0.03), c);
    [-1, 1].forEach(s => F.k(m, s * (L / 2 - 0.08), y0 - 0.1, NA + 0.035, 0.18, y1 - y0 - 0.3, 0.07, c));
    // tepelik
    const yt = yk + 0.16, A = o.tepelik;
    if (A === 'kemer') F.g(m, uzat(cizim(s => { s.moveTo(-1.7, 0); s.lineTo(-1.7, 0.16); s.quadraticCurveTo(-1.25, 0.2, -1.1, 0.42); s.absarc(0, 0.42, 1.1, PI, 0, true); s.quadraticCurveTo(1.25, 0.2, 1.7, 0.16); s.lineTo(1.7, 0); s.closePath(); }).getPoints ? cizim(s => { s.moveTo(-1.7, 0); s.lineTo(-1.7, 0.16); s.quadraticCurveTo(-1.2, 0.2, -1.05, 0.42); s.quadraticCurveTo(-0.7, 0.95, 0, 0.98); s.quadraticCurveTo(0.7, 0.95, 1.05, 0.42); s.quadraticCurveTo(1.2, 0.2, 1.7, 0.16); s.lineTo(1.7, 0); s.closePath(); }) : null, 0.2, 0.012, { seg: 12 }), yer(0, yt, NA + 0.02), r).g(m, boru([[-1.75, 0.2, 0], [-1.15, 0.34, 0], [-0.72, 0.9, 0], [0, 1.03, 0], [0.72, 0.9, 0], [1.15, 0.34, 0], [1.75, 0.2, 0]], 0.05, { seg: 6, adim: 28 }), yer(0, yt, NA + 0.1), c);
    if (A === 'ucgen') F.g(m, uzat([[-1.9, 0], [1.9, 0], [0, 0.85]], 0.2, 0.012), yer(0, yt, NA + 0.02), r).cubuk(m, [-2.05, yt - 0.02, NA + 0.08], [0, yt + 0.92, NA + 0.08], 0.11, 0.26, c).cubuk(m, [2.05, yt - 0.02, NA + 0.08], [0, yt + 0.92, NA + 0.08], 0.11, 0.26, c);
    if (A === 'basamak') { KAPLAMA[o.kap](F.ic(0, 0, 0), 4.4, yt, yt + 0.62, [], r); F.q('tahta', [2.2, yt, NA - 0.08], [-4.4, 0, 0], [0, 0.62, 0], '#8d765c').k(m, 0, yt + 0.62, NA + 0.06, 4.7, 0.08, 0.34, c).k(m, 0, yt + 0.7, NA + 0.08, 4.8, 0.05, 0.4, c); [-1, 1].forEach(s => F.k(m, s * 2.14, yt, NA + 0.04, 0.14, 0.62, 0.08, c)); }
    if (A === 'kure') [-1, 1].forEach(s => F.g(m, torna([[0, 0], [0.16, 0], [0.16, 0.08], [0.08, 0.12], [0.07, 0.2], [0.17, 0.32], [0.17, 0.42], [0.08, 0.54], [0.03, 0.64], [0, 0.72]], 14), yer(s * (L / 2 - 0.1), yt, NA + 0.02), c));
    return y1;
  }
  let _pay = null; const payanda = () => (_pay ??= uzat(cizim(s => { s.moveTo(0, 0); s.lineTo(0.22, 0); s.lineTo(0.22, -0.06); s.quadraticCurveTo(0.16, -0.09, 0.13, -0.17); s.quadraticCurveTo(0.10, -0.27, 0.045, -0.29); s.lineTo(0.045, -0.36); s.lineTo(0, -0.36); s.closePath(); }), 0.09, 0.006, { seg: 5 }).applyMatrix4(new T.Matrix4().makeRotationY(-PI / 2)));

  // ================= Sundurma (kaldırım + çatı ya da balkon) =================
  const direkler = b => { const L = []; for (let u = -b.g / 2 + 0.3; u <= b.g / 2; u += Math.max(3, b.g / 4)) if (Math.abs(u) >= 1.6) L.push(u); return L; };
  let _kose = null, _torDirek = null, _babaBas = null;
  function sundurma(k, b, o) {
    const w0 = b.d / 2 + NA, w1 = b.d / 2 + 2.3, L = b.g + 0.5, c = o.cer, D = direkler(b);
    // tahta kaldırım: caddeye dik tahtalar
    const n = Math.round(L / 0.205); for (let i = 0; i < n; i++) { const u = -L / 2 + (i + 0.5) * L / n, e = zar() * 0.05; k.k('tahta', u, -0.02, (w0 + w1 + 0.33 + e) / 2, L / n - 0.012, 0.055 + zar() * 0.008, w1 + 0.33 + e - w0, '#b3a18a', 0.004, { oyna: 0.16 }); }
    k.k('tahta', 0, -0.06, w1 + 0.30, L, 0.085, 0.09, '#8f7a62');
    const ust = 3.2, bal = o.balkon;
    _kose ??= uzat(cizim(s => { s.moveTo(0, 0); s.lineTo(0.62, 0); s.quadraticCurveTo(0.5, -0.05, 0.42, -0.16); s.quadraticCurveTo(0.36, -0.10, 0.27, -0.12); s.quadraticCurveTo(0.26, -0.24, 0.13, -0.33); s.quadraticCurveTo(0.09, -0.5, 0, -0.6); s.closePath(); }), 0.05, 0.005, { seg: 6 });
    _torDirek ??= torna([[0, 0], [0.085, 0], [0.085, 0.55], [0.06, 0.6], [0.075, 0.64], [0.055, 0.7], [0.062, 1.3], [0.05, 2.1], [0.075, 2.16], [0.055, 2.2], [0.085, 2.26], [0.085, 3.0], [0, 3.0]], 12);
    D.forEach(u => {
      if (o.torna) k.g('boyali', _torDirek, yer(u, 0, w1), c); else k.k('boyali', u, 0, w1, 0.14, 3.0, 0.14, c, 0.018).k('boyali', u, 0, w1, 0.2, 0.22, 0.2, c, 0.012).k('boyali', u, 2.62, w1, 0.19, 0.06, 0.19, c, 0.01);
      if (o.suslu !== false) [-1, 1].forEach(s => { if (Math.abs(u + s * 0.4) < b.g / 2 + 0.2) k.g('boyali', _kose, yer(u + s * 0.07, 2.98, w1, 0, s > 0 ? 0 : PI), c); });
    });
    k.k('boyali', 0, 2.98, w1, L - 0.1, 0.2, 0.11, c);                                                    // ön kiriş
    if (!bal) {
      const yA = 3.62, yB = 3.2, wB = w1 + 0.42, eg = (yA - yB) / (wB - w0), m = o.catiMat || 'padavra';
      k.q4(m, [[-L / 2 - 0.1, yB + 0.05, wB], [L / 2 + 0.1, yB + 0.05, wB], [L / 2 + 0.1, yA + 0.05, w0], [-L / 2 - 0.1, yA + 0.05, w0]], o.catiRenk || '#cfc4b6', { oyna: 0.02 });
      const nt = Math.round((wB - w0) / 0.22); for (let i = 0; i < nt; i++) { const a = w0 + (wB - w0) * i / nt, e = w0 + (wB - w0) * (i + 1) / nt - 0.008, f = w => yB + (wB - w) * eg; k.q4('tahta', [[-L / 2, f(a), a], [L / 2, f(a), a], [L / 2, f(e), e], [-L / 2, f(e), e]], '#a08a70', { cevir: true, uvx: zar() * 5, uvy: zar() * 5, oyna: 0.12 }); }
      const nk = Math.round(L / 0.75); for (let i = 0; i <= nk; i++) k.cubuk('tahta', [-L / 2 + 0.05 + (L - 0.1) * i / nk, yA - 0.05, w0], [-L / 2 + 0.05 + (L - 0.1) * i / nk, yB - 0.055, wB - 0.02], 0.06, 0.1, '#93795c', 0);
      k.k('boyali', 0, yB - 0.09, wB + 0.012, L + 0.24, 0.15, 0.03, c, 0.004); [-1, 1].forEach(s => k.cubuk('boyali', [s * (L / 2 + 0.11), yA - 0.02, w0], [s * (L / 2 + 0.11), yB - 0.02, wB], 0.03, 0.15, c, 0.004));
      if (o.tarak) { const nn = Math.round(L / 0.16); const tg = uzat(cizim(s => { s.moveTo(-0.075, 0.02); s.lineTo(0.075, 0.02); s.lineTo(0.075, -0.05); s.quadraticCurveTo(0.03, -0.06, 0, -0.14); s.quadraticCurveTo(-0.03, -0.06, -0.075, -0.05); s.closePath(); }), 0.016, 0, { seg: 3 }); for (let i = 0; i < nn; i++) k.g('boyali', tg, yer(-L / 2 + (i + 0.5) * L / nn, yB - 0.1, wB + 0.02), c); }
    } else {
      // balkon: tahta döşeme, tornalı korkuluk, üst direkler, üst çatı
      const yF = ust, wB = w1 + 0.12, nb = Math.round(L / 0.2); for (let i = 0; i < nb; i++) k.k('tahta', -L / 2 + (i + 0.5) * L / nb, yF - 0.03, (w0 + wB) / 2, L / nb - 0.01, 0.045, wB - w0, '#a8947a', 0, { oyna: 0.14 });
      const nk = Math.round(L / 0.8); for (let i = 0; i <= nk; i++) k.k('tahta', -L / 2 + 0.05 + (L - 0.1) * i / nk, yF - 0.17, (w0 + w1) / 2, 0.07, 0.14, w1 - w0, '#8d7356', 0);
      k.k('boyali', 0, yF - 0.06, wB + 0.02, L + 0.1, 0.12, 0.05, c);
      const pr = torna([[0, 0], [0.03, 0], [0.03, 0.1], [0.018, 0.13], [0.03, 0.22], [0.022, 0.42], [0.016, 0.56], [0.026, 0.6], [0.026, 0.72], [0, 0.72]], 7), sira = (x1, z1, x2, z2) => { const l = Math.hypot(x2 - x1, z2 - z1), q = Math.max(1, Math.round(l / 0.17)); for (let i = 1; i < q; i++) k.g('boyali', pr, yer(x1 + (x2 - x1) * i / q, yF + 0.1, z1 + (z2 - z1) * i / q), c); k.cubuk('boyali', [x1, yF + 0.86, z1], [x2, yF + 0.86, z2], 0.09, 0.06, c, 0.012).cubuk('boyali', [x1, yF + 0.09, z1], [x2, yF + 0.09, z2], 0.06, 0.05, c, 0.006); };
      const U = [-L / 2 + 0.12, ...D.filter(u => Math.abs(u) < L / 2 - 0.6), L / 2 - 0.12]; if (!U.some(u => Math.abs(u) < 2.5)) U.push(-1.9, 1.9); U.sort((a, q) => a - q);
      for (let i = 0; i < U.length - 1; i++) sira(U[i], w1, U[i + 1], w1); [-1, 1].forEach(s => sira(s * (L / 2 - 0.12), w0 + 0.05, s * (L / 2 - 0.12), w1));
      const yU = o.ustCati || 5.95; U.forEach(u => { k.k('boyali', u, yF, w1, 0.12, yU - yF - 0.1, 0.12, c, 0.014).g('boyali', kure(0.075, 12, 8), yer(u, yF + 0.98, w1), c); [-1, 1].forEach(s => { if (Math.abs(u + s * 0.4) < L / 2) k.g('boyali', _kose, yer(u + s * 0.06, yU - 0.12, w1, 0, s > 0 ? 0 : PI, 0, 0.8), c); }); });
      k.k('boyali', 0, yU - 0.12, w1, L, 0.18, 0.1, c); const yA = yU + 0.5, wC = w1 + 0.4; k.q4(o.catiMat || 'saccati', [[-L / 2 - 0.12, yU + 0.05, wC], [L / 2 + 0.12, yU + 0.05, wC], [L / 2 + 0.12, yA, w0], [-L / 2 - 0.12, yA, w0]], o.catiRenk || '#c9c3b8', { oyna: 0.02 }).q4('boyali', [[-L / 2, yA - 0.05, w0], [L / 2, yA - 0.05, w0], [L / 2, yU, wC], [-L / 2, yU, wC]], '#cfd8d4', { cevir: true }).k('boyali', 0, yU - 0.06, wC + 0.012, L + 0.26, 0.14, 0.03, c, 0.004);
      [-1, 1].forEach(s => k.cubuk('boyali', [s * (L / 2 + 0.12), yA - 0.03, w0], [s * (L / 2 + 0.12), yU + 0.01, wC], 0.03, 0.14, c, 0.004));
    }
  }

  // ================= Bina tarifleri =================
  const KREM = '#e6dcc4', KOYU = '#4a3222';
  const TARIF = {
    serif: { on: 'lap', yan: 'tas', renk: '#a9714a', yanRenk: '#c9bda8', cer: '#e2d3b0', tepelik: 'ucgen', kanat: '#4a2e1a', panjursuz: 1 },
    banka: { on: 'tugla', yan: 'tugla', renk: '#e8d9cf', yanRenk: '#e0d2c8', cer: '#ddd2ba', tepelik: 'ucgen', kosetasi: 1, kanat: '#33231a', catiMat: 'saccati' },
    salon: { on: 'lap', yan: 'lap', renk: '#9c4a34', yanRenk: '#8f4a38', cer: '#ecdcb2', tepelik: 'kemer', balkon: 1, kanat: '#5e2415', ustCati: 5.75, catiRenk: '#a86a50' },
    otel: { on: 'lap', yan: 'lap', renk: '#7f925f', yanRenk: '#7a8a60', cer: '#f0e8d2', tepelik: 'kure', balkon: 1, torna: 1, kanat: '#2f4326', ustCati: 6.0, tarak: 1 },
    postane: { on: 'lap', yan: 'lap', renk: '#7d97b2', yanRenk: '#7b91a8', cer: '#efe8d6', tepelik: 'basamak', kanat: '#27405a', tarak: 1 },
    belediye: { on: 'lap', yan: 'lap', renk: '#dcc48e', yanRenk: '#cfb98a', cer: '#f4eedd', tepelik: 'saat', torna: 1, kanat: '#4a3420', tarak: 1, catiMat: 'saccati' },
    berber: { on: 'lap', yan: 'lap', renk: '#c3dbe6', yanRenk: '#b9d0da', cer: '#f6f1e4', tepelik: 'kemer', kanat: '#8c1f1a', tarak: 1 },
    silahci: { on: 'ham', yan: 'ham', renk: '#8a6c50', yanRenk: '#94785c', cer: '#5a4330', tepelik: 'basamak', kanat: '#2c1f16', suslu: false, catiMat: 'saccati' },
    firin: { on: 'siva', yan: 'tugla', renk: '#e2b27a', yanRenk: '#ecd8c4', cer: '#8a4a1e', tepelik: 'basamak', kanat: '#6a3512', kap2: 'lap' },
    doktor: { on: 'lap', yan: 'lap', renk: '#efe8d8', yanRenk: '#e4dcc8', cer: '#5f7f7a', tepelik: 'ucgen', torna: 1, kanat: '#2f5a55', tarak: 1 },
    terzi: { on: 'lap', yan: 'lap', renk: '#b2688a', yanRenk: '#a5647f', cer: '#f0e2d0', tepelik: 'kemer', torna: 1, kanat: '#5e2742', tarak: 1 },
    madenci: { on: 'ham', yan: 'dik', renk: '#b3946a', yanRenk: '#a98c68', cer: '#6b4f30', tepelik: 'basamak', kanat: '#4a3620', suslu: false, catiMat: 'saccati' },
    demirci: { on: 'dik', yan: 'dik', renk: '#7d6b5c', yanRenk: '#766557', cer: '#3a302a', tepelik: null, kanat: '#2a221d', suslu: false, catiMat: 'saccati' },
    istasyon: { tur: 'istasyon', renk: '#b28a5c', cer: '#5c2d1c', kanat: '#4a2a18' },
    samanlik: { tur: 'ambar', renk: '#b1412c', cer: '#efe6d2' }, ahir: { tur: 'ambar', renk: '#8f5a38', cer: '#d9c9a8' },
    ev1: { tur: 'ev', kap: 'lap', renk: '#b98f72', cer: '#efe6d4', panjur: '#4d6350', kanat: '#4d6350' }, ev3: { tur: 'ev', kap: 'kerpic', renk: '#ecdcc8', cer: '#5f7f8a', kanat: '#4a6a76' },
    ev4: { tur: 'ev', kap: 'lap', renk: '#a58aa8', cer: '#f2ead8', panjur: '#5a4460', kanat: '#5a4460' }, ev5: { tur: 'ev', kap: 'dikBoya', renk: '#a9b382', cer: '#efe8d2', kanat: '#5a6a3a' },
    ev6: { tur: 'ev', kap: 'kerpic', renk: '#e6c8aa', cer: '#7a4a2a', kanat: '#6a3a1e' }, ev7: { tur: 'ev', kap: 'ham', renk: '#a89272', cer: '#6a553a', kanat: '#4a3826' },
    ev8: { tur: 'ev', kap: 'kerpic', renk: '#dfc6a8', cer: '#3f6a6a', kanat: '#2f5656' }, ev9: { tur: 'ev', kap: 'lap', renk: '#93a895', cer: '#f0ead6', panjur: '#35503f', kanat: '#6a2c20' },
    ev10: { tur: 'ev', kap: 'dik', renk: '#b9a67e', cer: '#e4d8bc', kanat: '#5a4a2c' },
  };
  const cerceve = b => yer(b.x, 0, b.z, 0, b.kapi === 'k' ? PI : 0, 0);

  // Bir binanın pencere yerleri: { on, arka, sag, sol } → [{t,y,w,h}]
  function pencereler(b) {
    const g = b.g, d = b.d, iki = b.ic === 2, P = { on: [], arka: [], sag: [], sol: [] }, ev = b.tur === 'ev', am = b.tur === 'ambar';
    if (b.id === 'kilise' || b.tur === 'kule') return P;
    const bos = g / 2 - 1.3, wF = ev ? 0.95 : Math.min(1.9, bos * 0.52), hF = ev ? 1.25 : 1.75, yF = ev ? 1.05 : 0.8;
    if (!am) {
      if (bos > 6.4) [-1, 1].forEach(s => [0.3, 0.72].forEach(q => P.on.push({ t: s * (1.3 + bos * q), y: yF, w: 1.6, h: hF }))); else [-1, 1].forEach(s => P.on.push({ t: s * (1.3 + bos * 0.52), y: yF, w: wF, h: hF }));
      if (iki) { const n = g > 16 ? 5 : 4; for (let i = 0; i < n; i++) P.on.push({ t: -g / 2 + g * (i + 0.5) / n, y: KY + 0.55, w: 1.05, h: 1.95, ust: 1 }); }
    }
    // yan pencereler: yerel w konumu (sağ yüzde t = -w, sol yüzde t = w)
    const yan = (yuz, w, y, en, h) => P[yuz].push({ t: yuz === 'sag' ? -w : w, y, w: en, h });
    if (am) { [-0.26, 0.26].forEach(q => { yan('sag', d * q, 1.9, 0.9, 0.7); yan('sol', d * q, 1.9, 0.9, 0.7); }); }
    else {
      const W = d > 12 ? [-d * 0.24, d * 0.2] : [-0.4, d * 0.27]; W.forEach(w => { if (!(b.id === 'serif' && w < 0)) yan('sag', w, 1.15, 0.95, 1.35); if (!iki && !(b.id === 'serif')) yan('sol', w + (ev ? 0.9 : 0), 1.15, 0.95, 1.35); });
      if (iki) [-d * 0.28, 0.3, d * 0.3].forEach(w => { yan('sag', w, KY + 0.7, 0.95, 1.6); yan('sol', w, KY + 0.7, 0.95, 1.6); });
      if (iki) [-1, 1].forEach(s => P.arka.push({ t: s * g * 0.27, y: KY + 0.75, w: 0.95, h: 1.5 }));
    }
    // arka duvar: dolap ve rafların olmadığı taraf (yerel u; arka yüzde t = -u)
    const AR = { serif: [], banka: [-4.4], salon: [-3.2], otel: [-5.2, 5.2], postane: [-3.6], belediye: [-4.4, 4.4], berber: [], silahci: [-3.2], firin: [], doktor: [], terzi: [-3], madenci: [], demirci: [-3.6], istasyon: [-7, -3.4, 4.5, 8.2] }[b.id];
    (AR || []).forEach(u => P.arka.push({ t: -u, y: 1.15, w: 0.95, h: 1.35 }));
    if (b.id === 'serif') { P.sol.push({ t: -3.6, y: 1.75, w: 0.6, h: 0.6, demirli: 1 }, { t: 2.6, y: 1.15, w: 0.95, h: 1.35 }); P.arka.push({ t: 4.6, y: 1.75, w: 0.6, h: 0.6, demirli: 1 }); }
    return P;
  }
  const boslukYap = (P, kapili) => { const L = P.map(p => ({ t1: p.t - p.w / 2, t2: p.t + p.w / 2, y1: p.y, y2: p.y + p.h })); if (kapili) L.push({ t1: -1.1, t2: 1.1, y1: -0.1, y2: 2.6 }); return L; };

  function kapama(k, b, tar) {        // köşe tahtaları ve temel
    const Y = K.duvarY(b), c = tar.cer, x = b.g / 2 + NA, z = b.d / 2 + NA, tasli = /tas|tugla|kerpic|siva/.test(tar.yan || tar.kap || '');
    if (!tasli) [-1, 1].forEach(a => [-1, 1].forEach(q => k.k('boyali', a * (x - 0.05), 0, q * (z - 0.05), 0.19, Y, 0.19, c, 0.012)));
    if (!tasli) { [-1, 1].forEach(q => { const p = (b.g + 0.5 - 2.6) / 2; [-1, 1].forEach(a => k.k('tas', a * (1.3 + p / 2), -0.1, q * (z + 0.03), p, 0.32, 0.14, '#b9ad9a', 0.02)); }); [-1, 1].forEach(a => k.k('tas', a * (x + 0.03), -0.1, 0, 0.14, 0.32, b.d + 0.5, '#b9ad9a', 0.02)); }
  }

  function dukkan(k, b, tar) {
    const Y = K.duvarY(b), P = pencereler(b), F = y => new Kalem(k.t, k.M.clone().multiply(YUZ[y](b)));
    const on = F('on'), r = tar.renk, ry = tar.yanRenk || r;
    KAPLAMA[tar.on](on, yuzBoy(b, 'on'), 0, Y, boslukYap(P.on, true), r);
    ['arka', 'sag', 'sol'].forEach(y => KAPLAMA[tar.yan](F(y), yuzBoy(b, y), 0, Y, boslukYap(P[y], y === 'arka'), ry));
    Object.entries(P).forEach(([y, L]) => { const f = F(y); L.forEach((p, i) => { pencere(f, p.t, p.y, p.w, p.h, { cer: tar.cer, bolme: p.demirli ? [1, 1] : y === 'on' && !p.ust ? [p.w > 1.4 ? 3 : 2, 2] : [2, 2], alinlik: !!p.ust && b.id === 'otel', isikli: (i + b.g) % 5 !== 0, sade: p.demirli });
      if (p.demirli) for (let q = 0; q < 5; q++) f.g('demir', silindir(0.013, 0.013, p.h, 6), yer(p.t - p.w / 2 + p.w * (q + 0.5) / 5, p.y, NA + 0.0), '#5a5450'); }); });
    const mas = /tas|tugla|siva/.test(tar.on); kapi(k, b, true, { cer: tar.cer, kanat: tar.kanat, masonry: false }); kapi(k, b, false, { cer: tar.cer, kanat: tar.kanat, camli: false });
    kapama(k, b, { ...tar, yan: mas ? tar.on : tar.yan });
    if (tar.kosetasi) { const n = Math.floor(b.y / 0.42); [-1, 1].forEach(s => { for (let i = 0; i < n; i++) { const g2 = i % 2 ? 0.55 : 0.34; on.k('siva', s * (b.g / 2 + NA - g2 / 2 + 0.03), i * 0.42, NA - 0.12, g2, 0.40, 0.32, '#e6dccb', 0.02); } }); on.k('siva', 0, -0.05, NA + 0.03, b.g + 0.5, 0.45, 0.12, '#d9cfbd', 0.02).k('siva', 0, Y - 0.12, NA + 0.04, b.g + 0.52, 0.2, 0.14, '#e6dccb', 0.015); }
    const y1 = sahteCephe(on, b, { cer: tar.cer, renk: r, kap: tar.on === 'siva' ? 'siva' : tar.on, tepelik: tar.tepelik, kornisMat: tar.kosetasi ? 'siva' : 'boyali' });
    // arkadaki asıl çatı
    const yT = Math.min(b.y - 0.35, Y + b.g * 0.16); besik(k.ic(0, 0, -0.18), b.g, b.d - 0.05, Y, yT, 'z', { mat: tar.catiMat || 'padavra', sacak: 0.3, alin: 0.12, sacakRenk: tar.cer, renk: tar.catiMat === 'saccati' ? '#c8c2b6' : '#c9bdae' }); alinlik(k, 'arka', b, Y, yT, /lap|ham|dik/.test(tar.yan) ? tar.yan : tar.yan, ry);
    sundurma(k, b, tar);
    // tabelalar: büyük olanı sahte cephede, küçüğü sundurmanın alnında
    const yo = Y + (b.y + 0.25 - Y - 0.55) / 2 + 0.02, bh = Math.min(1.15, b.y - Y - 0.5), bw = Math.min(b.g * 0.72, bh * 7.2); const yer2 = b.ic === 2 ? K.duvarY(b) - 0.02 : Y;
    const ty = b.ic === 2 ? Math.max(yo, yer2 + 0.4) : yo; if (bh > 0.4) { on.k('boyali', 0, ty - bh / 2 - 0.07, NA + 0.075, bw + 0.14, bh + 0.14, 0.05, tar.cer, 0.012).tabela(b.id, 0, ty, NA + 0.103, bw, bh); }
    if (TABELA['b_' + b.id]) { const w = Math.min(4.6, b.g * 0.34), h = w / 7.3, yy = tar.balkon ? 2.83 : 3.02, zz = b.d / 2 + 2.3 + (tar.balkon ? 0.1 : 0.47); k.k('boyali', 0, yy - h / 2 - 0.03, zz, w + 0.08, h + 0.06, 0.035, tar.cer, 0.008).tabela('b_' + b.id, 0, yy, zz + 0.0185, w, h); const K2 = k.ic(0, yy, zz, PI); K2.tabela('b_' + b.id, 0, 0, 0.0185, w, h); }
    return { y1, F };
  }

  function evYap(k, b, tar) {
    const Y = K.duvarY(b), P = pencereler(b), F = y => new Kalem(k.t, k.M.clone().multiply(YUZ[y](b))), r = tar.renk, ker = tar.kap === 'kerpic';
    ['on', 'arka', 'sag', 'sol'].forEach(y => { KAPLAMA[tar.kap](F(y), yuzBoy(b, y), 0, ker ? Y + 0.55 : Y, boslukYap(P[y], y === 'on' || y === 'arka'), r); P[y].forEach((p, i) => pencere(F(y), p.t, p.y, p.w, p.h, { cer: tar.cer, panjur: tar.panjur, sade: ker, isikli: (i + b.x) % 3 !== 0 })); });
    kapi(k, b, true, { cer: tar.cer, kanat: tar.kanat, camli: false, masonry: ker }); kapi(k, b, false, { cer: tar.cer, kanat: tar.kanat, camli: false, masonry: ker });
    if (ker) {      // kerpiç ev: düz dam, yuvarlak parapet, çıkma kirişler, su olukları
      const x = b.g / 2, z = b.d / 2, h = Y + 0.55, c = ton(r, 0.01);
      [-1, 1].forEach(s => { k.k('kerpic', 0, h - 0.12, s * z, b.g + 0.52, 0.26, 0.52, c, 0.11, { oyna: 0 }).k('kerpic', s * x, h - 0.12, 0, 0.52, 0.26, b.d + 0.52, c, 0.11, { oyna: 0 }); });
      k.q('kerpic', [-x, Y + 0.1, z], [b.g, 0, 0], [0, 0, -b.d], '#b99a78'); [-1, 1].forEach(s => { k.q('kerpic', [s * (x - 0.2), Y, s * z], [0, 0, -s * b.d], [0, 0.6, 0], c); k.q('kerpic', [-s * x, Y, s * (z - 0.2)], [s * b.g, 0, 0], [0, 0.6, 0].map(v => v), c); });
      const n = Math.round(b.g / 1.05); for (let i = 0; i < n; i++) [-1, 1].forEach(s => k.g('tahta', silindir(0.085, 0.095, 0.62 + zar() * 0.2, 9, 0.01), yer(-x + 0.4 + (b.g - 0.8) * i / (n - 1), Y - 0.12, s * (z + NA - 0.05), s * PI / 2), '#8a6d50'));
      [-1, 1].forEach(s => k.k('tahta', s * (x * 0.55), Y + 0.12, z + 0.45, 0.16, 0.05, 0.6, '#7d6247', 0.008));
      baca(k, b, -x + 0.9, -z + 0.9, Y, Y + 1.35, 0.7, 'kerpic');
      // ön gölgelik: iki direk yok (çarpışma kuralı) — duvardan çıkan konsol çardak
      for (let i = 0; i < 5; i++) k.cubuk('tahta', [-1.5 + i * 0.75, 2.98, z + NA - 0.05], [-1.5 + i * 0.75, 2.9, z + 1.25], 0.07, 0.09, '#8a6d50', 0); for (let i = 0; i < 9; i++) k.g('tahta', silindir(0.018, 0.022, 3.7, 6), yer(-1.85, 3.0 - i * 0.008, z + 0.32 + i * 0.115, 0, 0, -PI / 2), '#a58a66');
    } else {
      const yT = Y + b.d * 0.27; besik(k, b.g, b.d, Y, yT, 'x', { sacak: 0.5, alin: 0.4, sacakRenk: tar.cer, mat: b.id === 'ev7' ? 'saccati' : 'padavra' }); ['sag', 'sol'].forEach(y => { const f = alinlik(k, y, b, Y, yT, tar.kap, r); pencere(f, 0, Y + 0.25, 0.6, 0.7, { cer: tar.cer, isikli: false, bolme: [2, 1] }); }); kapama(k, b, tar);
      if (b.id === 'ev7' || b.id === 'ev5') baca(k, b, -b.g / 2 + 1.6, -0.9, Y + 0.6, yT + 0.9, 0, 'soba'); else baca(k, b, b.g / 2 - 1.3, -0.4, Y + 0.6, yT + 0.75, 0.62, 'tugla');
      // kapı saçağı (konsollu)
      const z = b.d / 2 + NA; k.q4('padavra', [[-1.75, 2.98, z + 1.15], [1.75, 2.98, z + 1.15], [1.75, 3.42, z], [-1.75, 3.42, z]], '#c9bdae').q4('tahta', [[-1.75, 3.36, z], [1.75, 3.36, z], [1.75, 2.93, z + 1.13], [-1.75, 2.93, z + 1.13]], '#9a8268').k('boyali', 0, 2.88, z + 1.16, 3.56, 0.12, 0.03, tar.cer, 0.004); [-1.45, 1.45].forEach(x => k.cubuk('boyali', [x, 2.62, z], [x, 2.98, z + 0.95], 0.08, 0.08, tar.cer).k('boyali', x, 2.45, z + 0.03, 0.08, 0.75, 0.06, tar.cer));
    }
    [1, -1].forEach(s => k.k('tas', 0, -0.05, s * (b.d / 2 + 0.72), 2.0, 0.075, 0.8, '#c4b8a4', 0.015));      // kapı önü taşı
  }

  function ambarYap(k, b, tar) {
    const Y = K.duvarY(b), P = pencereler(b), F = y => new Kalem(k.t, k.M.clone().multiply(YUZ[y](b))), r = tar.renk, c = tar.cer, L = b.g + 2 * NA, yK = Y + (b.y - Y) * 0.9, yT = b.y + 1.0, xK = L / 2 * 0.62;
    const ust = t => { const a = Math.abs(t); return a > xK ? Y + (L / 2 - a) / (L / 2 - xK) * (yK - Y) : yK + (xK - a) / xK * (yT - yK); };      // kırma (ambar) çatı kesiti
    ['on', 'arka'].forEach(y => { const f = F(y), bos = boslukYap(P[y], true); if (y === 'on') bos.push({ t1: -0.75, t2: 0.75, y1: Y + 0.35, y2: Y + 1.75 }); dikey(f, L, 0, yT, bos, r, { mat: 'boyali', ust, w: 0.3 }); dikey(f.ic(0, 0, 0, PI), L, 0, yT, [{ t1: -1.1, t2: 1.1, y1: -0.1, y2: 2.6 }], '#a08466', { ust, w: 0.32, cita: false }); });
    ['sag', 'sol'].forEach(y => { const bos = boslukYap(P[y], false); dikey(F(y), b.d + 2 * NA, 0, Y, bos, r, { mat: 'boyali', w: 0.3 }); dikey(F(y).ic(0, 0, 0, PI), b.d + 2 * NA, 0, Y, bos.map(q => ({ ...q, t1: -q.t2, t2: -q.t1 })), '#a08466', { w: 0.32, cita: false });      // iç yüz de olmalı: yoksa içerideki duvarın ardını görür
      P[y].forEach(p => { const f = F(y); [[p.t, p.y - 0.03, p.w + 0.06, 0.03], [p.t, p.y + p.h, p.w + 0.06, 0.03], [p.t - p.w / 2 - 0.015, p.y, 0.03, p.h], [p.t + p.w / 2 + 0.015, p.y, 0.03, p.h]].forEach(([t, h0, en, h]) => f.k('tahta', t, h0, -0.02, en, h, 2 * NA - 0.02, '#8b6f50', 0)); });      // pencere boşluğunun içi
      P[y].forEach(p => { const f = F(y); pencere(f, p.t, p.y, p.w, p.h, { cer: c, isikli: false, bolme: [2, 1] }); }); });
    // çatı: iki kademe
    const eg = [[L / 2 + 0.35, Y - 0.35 * (yK - Y) / (L / 2 - xK), xK, yK], [xK, yK, 0, yT]], D = b.d / 2 + NA + 0.35;
    eg.forEach(([xa, ya, xb, yb], i) => [-1, 1].forEach(s => { const A = [s * xa, ya + 0.08, -D], B = [s * xa, ya + 0.08, D], C = [s * xb, yb + 0.08, D], E = [s * xb, yb + 0.08, -D]; k.q4(b.id === 'ahir' ? 'saccati' : 'padavra', s > 0 ? [B, A, E, C] : [A, B, C, E], '#c9bdae', { oyna: 0.02 }); const d = p => [p[0], p[1] - 0.08, p[2]]; k.q4('tahta', s > 0 ? [d(A), d(B), d(C), d(E)] : [d(B), d(A), d(E), d(C)], '#98805f', { cevir: true }); [-1, 1].forEach(q => k.cubuk('boyali', [s * xa, ya, q * (D + 0.01)], [s * xb, yb, q * (D + 0.01)], 0.18, 0.035, c, 0.004)); if (!i) k.k('boyali', s * (xa + 0.01), ya - 0.07, 0, 0.03, 0.15, 2 * D, c, 0.004); }));
    // makaslar (içeriden görünür)
    const nm = Math.round(b.d / 3); for (let i = 0; i <= nm; i++) { const z = -b.d / 2 + 0.25 + (b.d - 0.5) * i / nm, a = (p, q) => k.cubuk('tahta', [p[0], p[1] - 0.12, z], [q[0], q[1] - 0.12, z], 0.12, 0.16, '#8b6f50'); [-1, 1].forEach(s => { a([s * (b.g / 2 - 0.2), Y], [s * xK, yK]); a([s * xK, yK], [0, yT]); a([s * (b.g / 2 - 0.3), Y - 0.9], [s * (b.g / 2 - 1.3), Y]); }); a([-b.g / 2 + 0.2, Y], [b.g / 2 - 0.2, Y]); a([-xK, yK], [xK, yK]); [-1, 1].forEach(s => k.k('tahta', s * (b.g / 2 - 0.28), 0, z, 0.16, Y, 0.16, '#8b6f50')); }
    const on = F('on'); [-1, 1].forEach(s => on.k('boyali', s * (L / 2 - 0.08), 0, NA + 0.035, 0.2, Y, 0.07, c)); on.k('boyali', 0, Y - 0.05, NA + 0.035, L, 0.18, 0.06, c);
    // kapı çerçevesi ve iki yana açılmış çaprazlı ambar kapıları
    [-1, 1].forEach(s => on.k('boyali', s * 1.19, 0, NA + 0.04, 0.18, 2.72, 0.07, c)); on.k('boyali', 0, 2.62, NA + 0.04, 2.6, 0.2, 0.07, c); kapi(k, b, true, { cer: c, kanat: tar.renk, camli: false }); kapi(k, b, false, { cer: c, kanat: tar.renk, camli: false });
    // saman kapağı, vinç kirişi, halat ve kanca
    const y2 = Y + 0.35; [-1, 1].forEach(s => { on.k('boyali', s * 0.82, y2 - 0.05, NA + 0.045, 0.13, 1.55, 0.06, c); const pn = on.ic(s * 0.82, y2, NA + 0.08, s * -0.25); pn.k('boyali', s * 0.4, 0, 0, 0.78, 1.4, 0.04, r).cubuk('boyali', [s * 0.05, 0.05, 0.03], [s * 0.75, 1.35, 0.03], 0.09, 0.02, c); }); on.k('boyali', 0, y2 + 1.42, NA + 0.045, 1.8, 0.13, 0.06, c).q('tahta', [-0.75, y2, NA - 0.35], [1.5, 0, 0], [0, 1.4, 0], '#2a1f16');
    on.cubuk('tahta', [0, yT - 0.35, -0.3], [0, yT - 0.35, 1.35], 0.14, 0.18, '#7d6247').g('demir', torna([[0.03, -0.03], [0.11, -0.03], [0.09, 0], [0.11, 0.03], [0.03, 0.03]], 14), yer(0, yT - 0.55, 1.2, 0, 0, PI / 2), '#5a5048').g('tahta', silindir(0.014, 0.014, 1.5, 6), yer(0, yT - 2.1, 1.31), '#c9b083').g('demir', boru([[0, 0.1, 0], [0, 0, 0], [0.05, -0.05, 0], [0.1, 0, 0]], 0.012, { seg: 6 }), yer(0, yT - 2.15, 1.31), '#5a5048');
    if (b.id === 'samanlik') { const S = on.ic(0, y2, NA - 0.2); for (let i = 0; i < 3; i++) S.k('saman', -0.45 + i * 0.45, 0, 0, 0.42, 0.45, 0.4, '#fff0cc', 0.04); }
    if (TABELA[b.id]) { on.k('boyali', 0, Y - 0.62, NA + 0.07, 4.1, 0.6, 0.05, c).tabela(b.id, 0, Y - 0.32, NA + 0.098, 3.9, 0.53); }
    // rüzgârgülü
    k.g('demir', silindir(0.02, 0.02, 1.1, 8), yer(0, yT, b.d * 0.2), '#4a4642').cubuk('demir', [-0.45, yT + 0.75, b.d * 0.2], [0.45, yT + 0.75, b.d * 0.2], 0.025, 0.025, '#4a4642', 0).cubuk('demir', [0, yT + 0.75, b.d * 0.2 - 0.45], [0, yT + 0.75, b.d * 0.2 + 0.45], 0.025, 0.025, '#4a4642', 0).g('demir', horoz(), yer(0, yT + 1.0, b.d * 0.2, 0, 0.7), '#5a4a3a');
  }
  let _hrz = null; const horoz = () => (_hrz ??= uzat(cizim(s => { s.moveTo(-0.1, 0); s.lineTo(0.1, 0); s.quadraticCurveTo(0.3, 0.12, 0.34, 0.38); s.lineTo(0.42, 0.40); s.lineTo(0.34, 0.48); s.quadraticCurveTo(0.30, 0.60, 0.22, 0.52); s.quadraticCurveTo(0.14, 0.28, -0.08, 0.26); s.quadraticCurveTo(-0.22, 0.46, -0.42, 0.44); s.quadraticCurveTo(-0.50, 0.28, -0.32, 0.14); s.closePath(); }), 0.02, 0.003));

  function istasyonYap(k, b, tar) {
    const Y = K.duvarY(b), P = pencereler(b), F = y => new Kalem(k.t, k.M.clone().multiply(YUZ[y](b))), c = tar.cer;
    ['on', 'arka', 'sag', 'sol'].forEach(y => { const f = F(y), bos = boslukYap(P[y], y === 'on' || y === 'arka'), L = yuzBoy(b, y); dikey(f, L, 0, 1.05, bos, '#8a4a2c', { mat: 'boyali', w: 0.16, cita: false }); parcala(-L / 2, L / 2, 0, 1.05, bos).forEach(([a, q, u, v]) => f.q('boyali', [a, u, NA - 0.004], [q - a, 0, 0], [0, v - u, 0], [0.05, 0.026, 0.016]));      // tahta aralarının arkası
      bindirme(f, L, 1.12, Y, bos, tar.renk); parcala(-L / 2, L / 2, 1.04, 1.13, bos).forEach(([a, q]) => f.k('boyali', (a + q) / 2, 1.04, NA + 0.045, q - a, 0.09, 0.07, c)); P[y].forEach((p, i) => pencere(f, p.t, p.y, p.w, p.h, { cer: c, isikli: i % 3 !== 1 })); });
    kapi(k, b, true, { cer: c, kanat: tar.kanat }); kapi(k, b, false, { cer: c, kanat: tar.kanat }); kapama(k, b, tar);
    const yT = b.y + 0.6; besik(k, b.g, b.d, Y, yT, 'x', { sacak: 1.7, alin: 0.9, sacakRenk: c, merteksiz: 1 }); ['sag', 'sol'].forEach(y => { const f = alinlik(k, y, b, Y, yT, 'lap', tar.renk); f.k('boyali', 0, Y - 0.06, NA + 0.04, b.d + 0.5, 0.14, 0.08, c); f.k('boyali', 0, Y - 0.02 + 0.55, NA + 0.07, 4.0, 0.62, 0.05, c).tabela('istasyon', 0, Y + 0.84, NA + 0.098, 3.8, 0.52); });
    // geniş saçağı taşıyan kavisli payandalar
    const pg = uzat(cizim(s => { s.moveTo(0, 0); s.lineTo(1.5, 0); s.lineTo(1.5, -0.12); s.quadraticCurveTo(0.35, -0.25, 0.13, -1.15); s.lineTo(0, -1.15); s.closePath(); s.moveTo(0.13, -0.13); }), 0.1, 0.01, { seg: 8, delik: undefined }); for (let i = 0; i <= 6; i++) { const u = -b.g / 2 + 0.2 + (b.g - 0.4) * i / 6; [-1, 1].forEach(s => k.g('boyali', pg, yer(u, Y - 0.28, s * (b.d / 2 + NA), 0, s > 0 ? -PI / 2 : PI / 2), c)); }
    const on = F('on'); on.k('boyali', 0, Y - 1.55, NA + 0.6, 5.6, 0.72, 0.05, c).tabela('istasyon', 0, Y - 1.19, NA + 0.628, 5.4, 0.6); [-2.3, 2.3].forEach(x => on.g('demir', silindir(0.012, 0.012, 0.7, 6), yer(x, Y - 0.84, NA + 0.6), '#4a4642')); const ar = F('arka'); ar.k('boyali', 0, Y - 1.55, NA + 0.6, 5.6, 0.72, 0.05, c).tabela('istasyon', 0, Y - 1.19, NA + 0.628, 5.4, 0.6); [-2.3, 2.3].forEach(x => ar.g('demir', silindir(0.012, 0.012, 0.7, 6), yer(x, Y - 0.84, NA + 0.6), '#4a4642'));
    const n = Math.round((b.g + 1) / 0.24); for (let i = 0; i < n; i++) [-1, 1].forEach(s => k.k('tahta', -(b.g + 1) / 2 + (i + 0.5) * (b.g + 1) / n, -0.02, s * (b.d / 2 + 1.15), (b.g + 1) / n - 0.012, 0.055, 1.9, '#b3a18a', 0, { oyna: 0.16 }));
    baca(k, b, 5, -0.2, Y + 1.0, yT + 0.8, 0.7, 'tugla');
  }

  function suKulesi(k, b) {
    const r = '#a98a68';
    // pompa odası (6×6, içi kapalı)
    [0, 1, 2, 3].forEach(i => { const f = k.ic(0, 0, 0, i * PI / 2).ic(0, 0, 3 - NA); dikey(f, 6, 0, 2.7, i === 0 ? [{ t1: -0.55, t2: 0.55, y1: 0, y2: 2.05 }] : [], '#a48b6c', { w: 0.26 }); if (i === 0) { f.k('boyali', 0, 0, NA - 0.03, 1.1, 2.05, 0.05, '#4a5a4a').k('boyali', -0.6, 0, NA + 0.03, 0.12, 2.12, 0.06, '#d9cfb8').k('boyali', 0.6, 0, NA + 0.03, 0.12, 2.12, 0.06, '#d9cfb8').k('boyali', 0, 2.05, NA + 0.03, 1.34, 0.14, 0.06, '#d9cfb8').g('demir', kure(0.035, 8, 6), yer(0.42, 1.0, NA + 0.03), '#8a7a5a'); } });
    [-1, 1].forEach(s => k.q4('padavra', s > 0 ? [[3.35, 2.62, 3.35], [3.35, 2.62, -3.35], [0, 3.35, -3.35], [0, 3.35, 3.35]] : [[-3.35, 2.62, -3.35], [-3.35, 2.62, 3.35], [0, 3.35, 3.35], [0, 3.35, -3.35]], '#c4b8a8')); [-1, 1].forEach(s => k.ucgen('tahta', [-3 * s, 2.7, s * 3], [3 * s, 2.7, s * 3], [0, 3.3, s * 3], '#a48b6c'));
    // ayaklar ve çaprazlar
    const A = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, q]) => [a * 2.5, q * 2.5]), Bz = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, q]) => [a * 2.0, q * 2.0]), yU = 7.4, ar = (i, y) => { const t = y / yU; return [A[i][0] + (Bz[i][0] - A[i][0]) * t, y, A[i][1] + (Bz[i][1] - A[i][1]) * t]; };
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; k.cubuk('tahta', ar(i, 0), ar(i, yU), 0.26, 0.26, r, 0.02); [[2.8, 5.0], [5.0, 7.2]].forEach(([a, q]) => { k.cubuk('tahta', ar(i, a), ar(j, q), 0.1, 0.05, r).cubuk('tahta', ar(j, a), ar(i, q), 0.1, 0.05, r); }); [5.0, 7.2].forEach(y => k.cubuk('tahta', ar(i, y), ar(j, y), 0.16, 0.2, r)); }
    for (let i = 0; i < 9; i++) k.k('tahta', -2.4 + i * 0.6, 7.4, 0, 0.14, 0.2, 5.2, r); for (let i = 0; i < 26; i++) k.k('tahta', 0, 7.6, -2.6 + i * 0.208, 5.2, 0.05, 0.195, r, 0);
    // fıçı tahtaları ve çemberler
    const R = 2.25, H = 3.1, n = 44; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; k.k('tahta', Math.sin(a) * R, 7.65, Math.cos(a) * R, 2 * PI * R / n * 0.985, H, 0.07, '#b79873', 0.008, { ry: a, oyna: 0.16 }); }
    [0.25, 0.85, 1.55, 2.3, 2.85].forEach(y => k.g('demir', torna([[R + 0.03, 0], [R + 0.055, 0], [R + 0.055, 0.075], [R + 0.03, 0.075]], 40), yer(0, 7.65 + y, 0), '#6a5a4c')); k.g('padavra', torna([[0, 1.25], [R + 0.3, 0.0], [R + 0.3, -0.05], [0, -0.05]], 40), yer(0, 7.65 + H, 0), '#bfb3a2').g('tahta', kure(0.14, 10, 8), yer(0, 7.65 + H + 1.3, 0), r);
    // oluk (lokomotife su veren boru) ve merdiven
    k.g('demir', boru([[0, 8.0, -2.3], [0, 8.05, -3.0], [0, 7.3, -3.7], [0, 6.2, -4.0]], 0.13, { seg: 12 }), null, '#6a625a').g('demir', boru([[0, 9.6, -2.35], [0, 9.2, -3.1], [0, 7.4, -3.75]], 0.012, { seg: 5 }), null, '#5a524a');
    [-0.2, 0.2].forEach(x => k.cubuk('tahta', [2.52, 3.0, x], [2.36, 10.8, x], 0.05, 0.05, r)); for (let i = 0; i < 24; i++) k.k('tahta', 2.51 - i * 0.0066, 3.2 + i * 0.32, 0, 0.035, 0.035, 0.42, r, 0);
  }

  // Şeriflerin oyun başında beklediği taş oda; doğudaki demir kapı döner
  let odaKapisi = null;
  function serifOdasi(k0) {
    const o = K.serifOdasi, k = k0.ic(o.x, 0, o.z), g = o.g, d = o.d, H = 3.15, N2 = 0.25, m = 'tas', r = '#cbbfaa', kg = o.kapiG / 2;
    const yuz = (F, L, bos) => { parcala(-L / 2, L / 2, 0, H, bos).forEach(([a, b, c, e]) => F.q(m, [a, c, N2], [b - a, 0, 0], [0, e - c, 0], r, { uvx: a, uvy: c }).q(m, [b, c, -N2], [a - b, 0, 0], [0, e - c, 0], '#b3a794', { uvx: a + 3, uvy: c })); };
    const bosK = [{ t1: -kg, t2: kg, y1: -0.1, y2: 2.5 }], pc = q => [{ t1: q - 0.35, t2: q + 0.35, y1: 1.75, y2: 2.35 }];
    yuz(k.ic(0, 0, d / 2), g + 0.5, pc(0)); yuz(k.ic(0, 0, -d / 2, PI), g + 0.5, pc(-2).concat(pc(2))); yuz(k.ic(-g / 2, 0, 0, -PI / 2), d + 0.5, []); const D = k.ic(g / 2, 0, 0, PI / 2); yuz(D, d + 0.5, bosK);
    D.k('siva', 0, 2.5, 0, 2 * kg + 0.7, 0.32, 0.6, '#d9ccb6', 0.02); [-1, 1].forEach(s => D.k('siva', s * (kg + 0.1), 0, 0, 0.24, 2.5, 0.58, '#d9ccb6', 0.02)); D.k('tahta', 0, 2.86, 0.33, 2.2, 0.42, 0.05, '#3a2a1c').tabela('serif', 0, 3.07, 0.357, 2.1, 0.36);
    [[0, d / 2, 0], [-2, -d / 2, PI], [2, -d / 2, PI]].forEach(([x, z, a]) => { const f = k.ic(x, 0, z, a); for (let i = 0; i < 5; i++) f.g('demir', silindir(0.014, 0.014, 0.6, 6), yer(-0.28 + i * 0.14, 1.75, 0), '#5a5450'); f.k('siva', 0, 1.64, 0, 0.86, 0.11, 0.62, '#d9ccb6', 0.02).k('siva', 0, 2.35, 0, 0.9, 0.16, 0.6, '#d9ccb6', 0.02); });
    // dam: kirişler + toprak örtü + korkuluk
    for (let i = 0; i < 9; i++) k.k('tahta', -g / 2 + 0.4 + (g - 0.8) * i / 8, H - 0.24, 0, 0.18, 0.2, d + 1.0, '#8d7356'); for (let i = 0; i < 40; i++) k.q('tahta', [-g / 2 + i * g / 40, H - 0.03, -d / 2], [g / 40 - 0.01, 0, 0], [0, 0, d], '#7d654b'); k.q(m, [-g / 2 - 0.25, H + 0.22, d / 2 + 0.25], [g + 0.5, 0, 0], [0, 0, -d - 0.5], '#b9ab94');
    [-1, 1].forEach(s => { k.k(m, 0, H - 0.05, s * (d / 2), g + 0.6, 0.42, 0.56, r, 0.03); k.k(m, s * (g / 2), H - 0.05, 0, 0.56, 0.42, d + 0.6, r, 0.03); });
    // zemin ve iç: şerif yıldızı, tüfeklik (duvarda), gaz lambası
    for (let i = 0; i < 34; i++) k.q('tahta', [-g / 2, 0.012, -d / 2 + (i + 1) * d / 34 - 0.006], [g, 0, 0], [0, 0, -d / 34 + 0.012], '#9c876c', { cevir: true, uvx: zar() * 5, uvy: zar() * 5, oyna: 0.16 });
    // kapı kanadı ayrı ağ (açılır)
    const t = new Torba(), kk = new Kalem(t), W = 2 * kg - 0.04; kk.k('boyali', W / 2, 0, 0, W, 2.44, 0.08, '#6a4a30'); [0.2, 1.15, 2.1].forEach(y => [-1, 1].forEach(s => kk.k('demir', W / 2, y, s * 0.045, W, 0.11, 0.014, '#4a4440', 0.003))); for (let i = 0; i < 6; i++) [-1, 1].forEach(s => kk.k('boyali', 0.2 + i * 0.39, 0, s * 0.043, 0.012, 2.44, 0.004, '#2a1c12', 0)); kk.g('demir', boru([[0, 0.16, 0], [0, 0.15, 0.09], [0, -0.15, 0.09], [0, -0.16, 0]], 0.014, { seg: 7 }), yer(W - 0.2, 1.05, 0.05), '#3a3632').g('demir', boru([[0, 0.16, 0], [0, 0.15, -0.09], [0, -0.15, -0.09], [0, -0.16, 0]], 0.014, { seg: 7 }), yer(W - 0.2, 1.05, -0.05), '#3a3632');
    odaKapisi = new T.Group(); t.bitir(odaKapisi, malzemeler()); odaKapisi.position.set(o.x + g / 2, 0.02, o.z + kg - 0.02); odaKapisi.rotation.y = PI / 2; odaKapisi.userData = { hedef: 0, aci: 0, hiz: 0 };
    return odaKapisi;
  }

  // Salonun yaylı kanat kapıları: geçenin arkasında sallanır
  const kanatlar = [];
  function salonKanatlari(grup, b) {
    const t0 = cerceve(b); [-1, 1].forEach(s => {
      const t = new Torba(), k = new Kalem(t), W = 1.03, sek = cizim(p => { p.moveTo(0, 0.08); p.quadraticCurveTo(W * 0.5, -0.06, W, 0.05); p.lineTo(W, 1.0); p.quadraticCurveTo(W * 0.72, 1.02, W * 0.55, 1.14); p.quadraticCurveTo(W * 0.3, 1.32, 0, 1.3); p.closePath(); });
      k.g('boyali', uzat(sek, 0.035, 0.005, { seg: 8 }), yer(0, 0, 0, 0, s > 0 ? PI : 0), '#8a3a22', { oyna: 0 }); const x = q => (s > 0 ? -q : q);
      for (let i = 0; i < 12; i++) [-1, 1].forEach(q => k.k('boyali', x(W / 2), 0.2 + i * 0.066, q * 0.022, W - 0.26, 0.05, 0.012, '#7a3220', 0, { rx: q * 0.5 })); [-1, 1].forEach(q => { k.k('boyali', x(0.07), 0.06, q * 0.022, 0.12, 1.12, 0.016, '#9a452a', 0.004).k('boyali', x(W - 0.07), 0.06, q * 0.022, 0.12, 0.9, 0.016, '#9a452a', 0.004); });
      const n = new T.Group(), m = new T.Group(); t.bitir(m, malzemeler()); m.position.set(s * 1.09, 0.56, 0.0); n.applyMatrix4(t0.clone().multiply(yer(0, 0, b.d / 2))); n.add(m); grup.add(n); kanatlar.push({ m, s, aci: 0, hiz: 0, b });
    });
  }
  // kisiler: [{x,z}] — kapıdan geçen birinin itmesiyle açılır, yay gibi sönümlenerek kapanır
  function kanatGuncelle(dt, kisiler) {
    if (!kanatlar.length) return; const b = kanatlar[0].b, L = [];
    for (const p of kisiler) { const y = K.yerel(b, p.x, p.z); y.w -= b.d / 2; if (Math.abs(y.u) < 1.3 && Math.abs(y.w) < 1.5) L.push(y); }
    for (const c of kanatlar) {
      let hed = 0, it = 0; for (const p of L) { if (p.u * c.s < -0.35) continue; const a = Math.atan2(Math.abs(p.w) < 1.1 ? 1 : 0, 0.55 + Math.abs(p.w)); if (a > it) { it = a; hed = (p.vw ?? -Math.sign(p.w || 1)) >= 0 ? a : -a; } }
      const F = it ? (hed * 1.15 - c.aci) * 60 - c.hiz * 9 : -c.aci * 34 - c.hiz * 1.7; c.hiz += F * dt; c.aci = Math.max(-1.45, Math.min(1.45, c.aci + c.hiz * dt)); if (Math.abs(c.aci) > 0.0008 || Math.abs(c.hiz) > 0.001) c.m.rotation.y = c.s * c.aci;
    }
  }

  // ================= Kurulum =================
  const BOLGE = b => (b.id === 'kilise' ? 'cami' : (b.z < -40 ? 'u' : b.z > 40 ? 'a' : b.z < 0 ? 'k' : 'g') + (b.x < 0 ? 'b' : 'd'));
  const bolgeler = {};
  let kok = null;
  function kur(scene, ekle = {}) {
    malzemeler(); kok = new T.Group(); kok.name = 'binalar'; scene.add(kok);
    const T0 = {}; const al = ad => (T0[ad] ??= new Torba());
    K.binalar.forEach(b => {
      const k = new Kalem(al(BOLGE(b)), cerceve(b)), t = TARIF[b.id];
      if (b.id === 'sukulesi') suKulesi(k, b); else if (b.id === 'kilise') ekle.cami?.(k, b); else if (!t) return; else if (t.tur === 'ev') evYap(k, b, t); else if (t.tur === 'ambar') ambarYap(k, b, t); else if (t.tur === 'istasyon') istasyonYap(k, b, t); else dukkan(k, b, t);
      ekle[b.id]?.(k, b, t);
    });
    kok.add(serifOdasi(new Kalem(al('kb')))); ekle.genel?.(ad => new Kalem(al(ad)));
    for (const ad in T0) { const g = new T.Group(); g.name = 'bolge-' + ad; T0[ad].bitir(g, { ...M, ...ic }); bolgeler[ad] = g; kok.add(g); }
    salonKanatlari(kok, K.binaBul('salon')); kutuDepo.clear();
    return kok;
  }
  // Gece camlardan sıcak ışık sızar
  function gece(g) { malzemeler(); M.camIsikli.emissive.setRGB(1.0, 0.52, 0.17).multiplyScalar(g * 1.5); }

  return { kur, gece, malzemeler, ic, Kalem, Torba, pencereler, pencere, kapi, parcala, YUZ, yuzBoy, NA, KAPLAMA, dikey, bindirme, duz, besik, cerceve, direkler, bacalar, TARIF, TB, TABELA, ton, zar, kanatGuncelle, get odaKapisi() { return odaKapisi; }, get bolgeler() { return bolgeler; }, get kok() { return kok; } };
})();
