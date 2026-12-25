// =============================================================
// Sahte Haydut - FİZİK (sürüm 44)
// Uçan şapka, yuvarlanan şişe, düşen tahta: gerçek katı cisim hesabı (yerçekimi 9,81 m/s², sekme,
// sürtünme, dönme, uyuma). Kasabanın duvarları, eşyaları, katları, merdivenleri ve sokak eşyaları katıdır.
// Kurşunun nereye, hangi malzemeye çarptığını da burası söyler: Fizik.isin(...).
// Sadece GÖRÜNTÜ içindir: oyunun kuralları (vuruldu mu, geçilir mi) kasaba.js ve motor.js'tedir.
// =============================================================

const Fizik = (() => {
  const T = THREE, K = Kasaba, KY = K.KAT_Y, G = 9.81, H = 1 / 180, EN_COK = 40;
  let kok = null, kuruldu = false;

  // ================= 1) Dünyanın katı şekilleri =================
  // k 0 kutu: orta x,y,z + yarı boylar a,b,c + dönüş (co, si) · k 1 silindir: x, z, r, y1..y2 · k 2 küre (yalnız ışın)
  // cisim: yalnız düşen eşyalara katı · isin: yalnız kurşuna katı
  const S = [], HUC = 4, YARI = 100, N = 50, izgara = [];
  function sekil(s) {
    const r = s.k ? s.r : Math.hypot(s.a, s.c), ex = s.k ? s.r : s.si ? r : s.a, ez = s.k ? s.r : s.si ? r : s.c; s.x1 = s.x - ex; s.x2 = s.x + ex; s.z1 = s.z - ez; s.z2 = s.z + ez; if (!s.k) { s.y1 = s.y - s.b; s.y2 = s.y + s.b; } S.push(s);
    if (!s.isin) { const P = 0.9, h = v => Math.max(0, Math.min(N - 1, Math.floor((v + YARI) / HUC))); for (let j = h(s.z1 - P); j <= h(s.z2 + P); j++) for (let i = h(s.x1 - P); i <= h(s.x2 + P); i++) izgara[j * N + i].push(s); }
    return s;
  }
  // Bina içi kutu (u yana, w öne) → dünya
  function kutu(b, u1, u2, w1, w2, y1, y2, tur, ek) { const p = K.dunya(b, (u1 + u2) / 2, (w1 + w2) / 2); return sekil({ k: 0, x: p.x, y: (y1 + y2) / 2, z: p.z, a: Math.abs(u2 - u1) / 2, b: (y2 - y1) / 2, c: Math.abs(w2 - w1) / 2, co: 1, si: 0, tur, ...ek }); }
  // Dönük kutu: (lx, y, lz) yerel orta, ry dönüş
  function donuk(x, z, ry, lx, y, lz, a, b, c, tur, ek) { const co = Math.cos(ry), si = Math.sin(ry); return sekil({ k: 0, x: x + lx * co + lz * si, y, z: z - lx * si + lz * co, a, b, c, co, si, tur, ...ek }); }
  const sil = (x, z, r, y1, y2, tur, ek) => sekil({ k: 1, x, z, r, y1, y2, tur, ...ek });
  // Dış kaplamanın cinsi → yüzey
  const KAP = { lap: 'tahta', dik: 'tahta', dikBoya: 'tahta', ham: 'tahta', tugla: 'tas', tas: 'tas', kerpic: 'kerpic', siva: 'kerpic' }, YEDEK = { banka: ['tugla', 'tugla'], serif: ['lap', 'tas'], firin: ['siva', 'tugla'], ev3: ['kerpic', 'kerpic'], ev6: ['kerpic', 'kerpic'], ev8: ['kerpic', 'kerpic'], kilise: ['siva', 'siva'] };
  const Y3 = () => (typeof Yapilar !== 'undefined' ? Yapilar : null);
  function kaplama(b) { const t = Y3()?.TARIF?.[b.id], y = YEDEK[b.id]; return [t?.on || t?.kap || y?.[0] || 'dik', t?.yan || t?.kap || y?.[1] || 'dik']; }
  const dukkanMi = b => !(b.tur === 'kule' || b.tur === 'ambar' || b.tur === 'ev' || b.id === 'kilise' || Math.abs(b.z) >= 40);
  function esyaTur(b, e) {
    const c = e.renk; if (c === '#55555e' || b.id === 'serif' && c === '#c9a23a') return 'metal'; if (c === '#e2c46b') return 'saman'; if (c === '#a08a5a' || c === '#c06090' || c === '#eeeae0' && e.h < 1) return 'kumas';
    if (b.id === 'firin' && e.h > 1.5) return 'tas'; if (b.id === 'ahir' && e.h < 1 && e.h >= 0.5) return 'at'; return 'tahta';
  }
  function binaKur(b) {
    const g2 = b.g / 2, d2 = b.d / 2, D = K.DUVAR / 2, kg = K.KAPI / 2, Y = K.duvarY(b), [on, yan] = kaplama(b), P = Y3()?.pencereler?.(b), yOn = dukkanMi(b) ? Math.max(Y, b.y + 0.25) : Y;
    const yz = (kp, yuz, cam) => ({ damar: kp === 'dik' || kp === 'dikBoya' ? 1 : 0, yuz, bina: b, cam });
    for (const s of [1, -1]) {
      const w = s * d2, y1 = s > 0 ? yOn : Y, kp = s > 0 ? on : yan, t = KAP[kp] || 'tahta', e = yz(kp, s > 0 ? 'on' : 'arka', P?.[s > 0 ? 'on' : 'arka']);
      kutu(b, -g2 - D, -kg, w - D, w + D, 0, y1, t, e); kutu(b, kg, g2 + D, w - D, w + D, 0, y1, t, e); kutu(b, -kg, kg, w - D, w + D, 2.6, y1, t, e);
      const wk = w - s * (kg + 0.05); kutu(b, kg - 0.02, kg + 0.1, wk - kg + 0.05, wk + kg - 0.05, 0, 2.5, 'tahta', { damar: 1 });      // içe açık kapı kanadı
    }
    kutu(b, -g2 - D, -g2 + D, -d2, d2, 0, Y, KAP[yan] || 'tahta', yz(yan, 'sol', P?.sol)); kutu(b, g2 - D, g2 + D, -d2, d2, 0, Y, KAP[yan] || 'tahta', yz(yan, 'sag', P?.sag));
    kutu(b, -g2 - 0.3, g2 + 0.3, -d2 - 0.3, d2 + 0.3, Y, Y + 0.2, 'tahta');                                                    // tavan / dam
    if (b.ic === 2) {
      const m = merdiven(b); kutu(b, m.u2, g2, -d2, d2, KY - 0.16, KY + 0.004, 'tahta', { damar: 1 }); kutu(b, -g2, m.u2, -d2, m.wUst, KY - 0.16, KY + 0.004, 'tahta', { damar: 1 });      // üst kat döşemesi (merdiven boşluğu açık)
      kutu(b, m.u2 - 0.05, m.u2 + 0.05, m.wUst, d2, KY, KY + 1.0, 'tahta', { cisim: 1 });                                       // korkuluk
    }
    if (dukkanMi(b)) {      // sundurma: çatı ya da balkon + direkler
      const bal = b.id === 'salon' || b.id === 'otel'; kutu(b, -g2 - 0.3, g2 + 0.3, d2 + D, d2 + 2.7, bal ? 3.03 : 3.18, bal ? 3.24 : 3.45, 'tahta'); if (bal) kutu(b, -g2 - 0.3, g2 + 0.3, d2 + D, d2 + 2.7, 5.9, 6.15, 'tahta');
      for (let u = -g2 + 0.3; u <= g2; u += Math.max(3, b.g / 4)) if (Math.abs(u) >= 1.6) { const p = K.dunya(b, u, d2 + 2.3); sil(p.x, p.z, 0.08, 0, 3, 'tahta', { cisim: 1 }); }
    }
    K.esyaListesi(b).forEach(e => { if (e.gizli && b.id === 'serif') return; kutu(b, e.u - e.w / 2, e.u + e.w / 2, e.z - e.d / 2, e.z + e.d / 2, e.y - e.h / 2, e.y + e.h / 2, esyaTur(b, e), { esya: 1 }); });
  }
  function engelKur() {
    let ar = 0;
    K.engeller.forEach(e => {
      const { x, z } = e, y = e.yon || 0, c = e.cesit || 0;
      switch (e.tur) {
        case 'kuyu': sil(x, z, 1.32, 0, 0.96, 'tas', { su: 1 }); break;
        case 'araba': { const q = ar++ ? 0.6 : -0.35; donuk(x, z, q, 0, 1.02, 0, 0.7, 0.46, 1.67, 'tahta'); donuk(x, z, q, 0, ar === 1 ? 1.8 : 1.62, ar === 1 ? 0 : -0.25, ar === 1 ? 0.76 : 0.5, ar === 1 ? 0.4 : 0.2, ar === 1 ? 1.72 : 1.1, ar === 1 ? 'kumas' : 'tahta'); [[-1.15, 0.52], [1.15, 0.62]].forEach(([w, R]) => [-1, 1].forEach(s => donuk(x, z, q, s * 0.86, R, w, 0.05, R * 0.86, R * 0.86, 'tahta'))); break; }
        case 'fici': sil(x, z, 0.42, 0, 1.08, 'tahta', { su: 1, suY: 1.0, damar: 1 }); break;
        case 'saman': sil(x, z, 1.0, 0, 0.95, 'saman'); break;
        case 'yalak': donuk(x, z, y, 0, 0.35, 0, 0.94, 0.26, 0.31, 'tahta', { su: 1, suY: 0.5 }); break;
        case 'kaktus': sil(x, z, Math.min(e.r, 0.34), 0, 2.4, 'kaktus'); break;
        case 'posta': donuk(x, z, y, 0, 1.05, 0, 0.18, 0.21, 0.24, 'metal'); sil(x, z, 0.075, 0, 0.85, 'tahta', { damar: 1 }); break;
        case 'tabut': donuk(x, z, y, 0, 0.7, 0, 0.97, 0.22, 0.3, 'tahta'); break;
        case 'minare': sil(x, z, e.r, 0, 22, 'tas'); break;
        case 'agac': sil(x, z, 0.3, 0, 3 + c * 0.8, 'agac', { damar: 1 }); sekil({ k: 2, x, z, r: 1.7, y: 3.5 + c * 0.8, y1: 1.8, y2: 6, tur: 'yaprak', isin: 1 }); break;
        case 'kuruAgac': sil(x, z, 0.24, 0, 3.2, 'agac', { damar: 1 }); break;
        case 'at': donuk(x, z, y, 0, 1.15, 0, 0.3, 0.42, 0.95, 'at'); break;
        case 'sandik': donuk(x, z, y, -0.05, 0.45, 0.1, 0.51, 0.45, 0.47, 'tahta'); donuk(x, z, y, 0.02, 1.19, 0.12, 0.34, 0.29, 0.33, 'tahta'); donuk(x, z, y, 0.2, 0.25, -0.75, 0.26, 0.25, 0.24, 'tahta'); break;
        case 'ficiYigin': sil(x, z, 0.6, 0, 0.88, 'tahta', { damar: 1 }); sil(x, z, 0.28, 0.88, 1.52, 'tahta', { damar: 1 }); break;
        case 'kaya': sil(x, z, e.r * 0.9, 0, 0.55, 'tas'); break;
        case 'degirmen': sil(x, z, 0.9, 0, 8, 'tahta', { isin: 1, damar: 1 }); break;
      }
    });
    K.susler.forEach(e => { if (e.tur === 'bank') { donuk(e.x, e.z, e.yon, 0, 0.42, 0.02, 0.7, 0.03, 0.15, 'tahta', { cisim: 1 }); donuk(e.x, e.z, e.yon, 0, 0.7, -0.18, 0.7, 0.16, 0.03, 'tahta', { cisim: 1 }); } });
    for (let x = -80; x <= 80; x += 20) [-8.4, 8.4].forEach(z => sil(x + 4, z, 0.08, 0, 2.7, 'metal', { cisim: 1 }));
    // su kulesi: pompa odası, bacaklar, dolu fıçı
    { const b = K.binaBul('sukulesi'); if (b) { kutu(b, -3, 3, -3, 3, 0, 2.75, 'tahta', { damar: 1 }); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => sil(b.x + p * 2.25, b.z + q * 2.25, 0.16, 2.7, 7.4, 'tahta', { damar: 1 })); sil(b.x, b.z, 2.28, 7.65, 10.75, 'tahta', { damar: 1, su: 1, suY: 10.4 }); } }
    // şeriflerin taş odası
    { const o = K.serifOdasi, k = 0.25, x1 = o.x - o.g / 2, x2 = o.x + o.g / 2, z1 = o.z - o.d / 2, z2 = o.z + o.d / 2, kg = o.kapiG / 2, d = (a, b, c, e, y1, y2, t, ek) => sekil({ k: 0, x: (a + b) / 2, y: (y1 + y2) / 2, z: (c + e) / 2, a: (b - a) / 2, b: (y2 - y1) / 2, c: (e - c) / 2, co: 1, si: 0, tur: t, ...ek });
      d(x1 - k, x2 + k, z1 - k, z1 + k, 0, 3.3, 'tas'); d(x1 - k, x2 + k, z2 - k, z2 + k, 0, 3.3, 'tas'); d(x1 - k, x1 + k, z1, z2, 0, 3.3, 'tas'); d(x2 - k, x2 + k, z1, o.z - kg, 0, 3.3, 'tas'); d(x2 - k, x2 + k, o.z + kg, z2, 0, 3.3, 'tas'); d(x2 - k, x2 + k, o.z - kg, o.z + kg, 2.5, 3.3, 'tas'); d(x2 - 0.06, x2 + 0.06, o.z - kg, o.z + kg, 0, 2.5, 'tahta', { kapi: 1, damar: 1 }); d(x1, x2, z1, z2, 3.1, 3.35, 'tahta'); }
  }
  const MER = {}, merdiven = b => MER[b.id] ??= K.merdiven(b);
  function kur(sahne) {
    if (sahne) kok = sahne; if (kuruldu) return; kuruldu = true; for (let i = 0; i < N * N; i++) izgara.push([]);
    K.icBinalar.forEach(binaKur); engelKur();
  }

  // ================= 2) Zemin: cinsi ve yüksekliği =================
  const yonu = b => b.kapi === 'k' ? -1 : 1;
  // 'toprak' | 'tahta' | 'hali' | 'saman' | 'tas'  (ayak sesi, toz ve kurşun izi bunu kullanır)
  function zeminTur(x, z, y = 0, b = K.icBina(x, z)) {
    if (b) return b.id === 'kilise' ? (y > 0.3 ? 'tahta' : 'hali') : b.tur === 'ambar' ? 'saman' : 'tahta';
    const o = K.serifOdasi; if (Math.abs(x - o.x) < o.g / 2 && Math.abs(z - o.z) < o.d / 2) return 'tahta';
    if (Math.abs(z + 71) < 2.05 && Math.abs(x + 42) < 12.1) return 'tahta';                         // istasyon platformu
    for (const q of K.binalar) {
      const dx = Math.abs(x - q.x) - q.g / 2, dz = Math.abs(z - q.z) - q.d / 2; if (dx > 0.6 || dz > 2.7) continue;
      if (dukkanMi(q)) { if ((z - q.z) * yonu(q) > 0 && dx < 0.25) return 'tahta'; } else if (q.id === 'istasyon') { if (dz < 2.1 && dx < 0.5) return 'tahta'; } else if (q.tur === 'ev' && dz > 0.3 && dz < 1.12 && Math.abs(x - q.x) < 1) return 'tas';
    }
    return 'toprak';
  }
  // Noktanın altındaki yer: toprak, kaldırım, bina içi, merdiven (üst kat döşemesi ayrıca kutu olarak vardır)
  function yerY(x, z, y, b = K.icBina(x, z)) {
    if (b) {
      if (b.ic === 2) { const s = yonu(b), u = (x - b.x) * s, w = (z - b.z) * s, m = merdiven(b); if (u < m.u2 && w > m.wUst && w < m.wAlt) { const h = KY * (m.wAlt - w) / (m.wAlt - m.wUst); if (y > h - 0.45) return h; } if (y > KY - 0.2 && !(u < m.u2 && w > m.wUst)) return KY + 0.004; }
      else if (b.id === 'kilise') { const h = K.zeminY(x, z, y); if (h > 0.02 && y > h - 0.4) return h; } return 0.022;
    }
    const t = zeminTur(x, z, y, null); return t === 'tahta' ? 0.04 : t === 'tas' ? 0.028 : 0;
  }

  // ================= 3) Işın: neye, nerede çarptı? =================
  // (o noktası, birim yön d, en uzak). Dönüş (tek, paylaşılan nesne): { t, x,y,z, nx,ny,nz, tur, damar, su, suY } · tur 'cam': pencere
  const V = { t: 0, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, tur: '', damar: 0, su: 0, suY: 0, sekil: null };
  function isin(ox, oy, oz, dx, dy, dz, en = 60) {
    if (!kuruldu) kur(); let t0 = en, s0 = null, nx = 0, ny = 1, nz = 0;
    for (let i = 0; i < S.length; i++) {
      const s = S[i]; if (s.cisim || s.kapi && !K.kapiKapali) continue;
      if (!s.k) {
        const px = ox - s.x, pz = oz - s.z, lx = px * s.co - pz * s.si, lz = px * s.si + pz * s.co, ly = oy - s.y, ex = dx * s.co - dz * s.si, ez = dx * s.si + dz * s.co; let a = 0, b = t0, ek = -1, yn = 0;
        if (Math.abs(ex) < 1e-9) { if (Math.abs(lx) > s.a) continue; } else { const i1 = 1 / ex, q = ex > 0 ? -1 : 1, m = (q * s.a - lx) * i1, n = (-q * s.a - lx) * i1; if (m > a) { a = m; ek = 0; yn = q; } if (n < b) b = n; if (a > b) continue; }
        if (Math.abs(dy) < 1e-9) { if (Math.abs(ly) > s.b) continue; } else { const i1 = 1 / dy, q = dy > 0 ? -1 : 1, m = (q * s.b - ly) * i1, n = (-q * s.b - ly) * i1; if (m > a) { a = m; ek = 1; yn = q; } if (n < b) b = n; if (a > b) continue; }
        if (Math.abs(ez) < 1e-9) { if (Math.abs(lz) > s.c) continue; } else { const i1 = 1 / ez, q = ez > 0 ? -1 : 1, m = (q * s.c - lz) * i1, n = (-q * s.c - lz) * i1; if (m > a) { a = m; ek = 2; yn = q; } if (n < b) b = n; if (a > b) continue; }
        if (ek < 0 || a >= t0) continue; t0 = a; s0 = s; if (ek === 1) { nx = nz = 0; ny = yn; } else { ny = 0; if (ek === 0) { nx = yn * s.co; nz = -yn * s.si; } else { nx = yn * s.si; nz = yn * s.co; } }
      } else if (s.k === 1) {
        const px = ox - s.x, pz = oz - s.z, A = dx * dx + dz * dz, B = px * dx + pz * dz, C = px * px + pz * pz - s.r * s.r;
        if (A > 1e-9) { const q = B * B - A * C; if (q < 0) continue; const t = (-B - Math.sqrt(q)) / A, y = oy + dy * t; if (t > 0 && t < t0 && y >= s.y1 && y <= s.y2) { t0 = t; s0 = s; nx = (px + dx * t) / s.r; nz = (pz + dz * t) / s.r; ny = 0; continue; } }
        if (dy < -1e-6) { const t = (s.y2 - oy) / dy, hx = px + dx * t, hz = pz + dz * t; if (t > 0 && t < t0 && hx * hx + hz * hz < s.r * s.r) { t0 = t; s0 = s; nx = nz = 0; ny = 1; } }
      } else { const px = ox - s.x, py = oy - s.y, pz = oz - s.z, B = px * dx + py * dy + pz * dz, C = px * px + py * py + pz * pz - s.r * s.r, q = B * B - C; if (q < 0 || C < 0) continue; const t = -B - Math.sqrt(q); if (t > 0 && t < t0) { t0 = t; s0 = s; nx = (px + dx * t) / s.r; ny = (py + dy * t) / s.r; nz = (pz + dz * t) / s.r; } }
    }
    let yer = false; if (dy < -1e-5) { const t = oy / -dy; if (t > 0 && t < t0) { t0 = t; yer = true; } }
    if (!s0 && !yer) return null; V.t = t0; V.x = ox + dx * t0; V.y = oy + dy * t0; V.z = oz + dz * t0; V.sekil = yer ? null : s0; V.su = V.suY = V.damar = 0;
    if (yer) { V.nx = V.nz = 0; V.ny = 1; V.tur = zeminTur(V.x, V.z); V.y = yerY(V.x, V.z, 0.1); return V; }
    V.nx = nx; V.ny = ny; V.nz = nz; V.tur = s0.tur; V.damar = s0.damar || 0; if (s0.su) { V.su = 1; V.suY = s0.suY || 0; }
    if (s0.cam && !ny) { const b = s0.bina, g = yonu(b), u = (V.x - b.x) * g, w = (V.z - b.z) * g, t = s0.yuz === 'on' ? u : s0.yuz === 'arka' ? -u : s0.yuz === 'sag' ? -w : w; for (const c of s0.cam) if (Math.abs(t - c.t) < c.w / 2 - 0.04 && V.y > c.y + 0.04 && V.y < c.y + c.h - 0.04) { V.tur = 'cam'; V.x += dx * 0.12; V.y += dy * 0.12; V.z += dz * 0.12; break; } }
    return V;
  }

  // ================= 4) Serbest cisimler =================
  const canli = [], aday = []; let sonNo = 0;
  // Bir modelin dış uçları (köşe köşe yere değsin) ve orta noktası; bir kez hesaplanır, modelde saklanır
  const YON = (() => { const L = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if (i || j || k) { const l = Math.hypot(i, j, k); L.push([i / l, j / l, k / l]); } return L; })();
  function uclar(nesne) {
    if (nesne.userData.fizikUc) return nesne.userData.fizikUc; nesne.updateWorldMatrix(true, true); const ters = nesne.matrixWorld.clone().invert(), m = new T.Matrix4(), v = new T.Vector3(), en = YON.map(() => -1e9), nok = YON.map(() => [0, 0, 0]), ku = new T.Box3();
    nesne.traverse(o => { const p = o.isMesh && o.geometry?.attributes.position; if (!p) return; m.multiplyMatrices(ters, o.matrixWorld); const at = Math.max(1, p.count / 1500 | 0); for (let i = 0; i < p.count; i += at) { v.fromBufferAttribute(p, i).applyMatrix4(m); ku.expandByPoint(v); for (let k = 0; k < 26; k++) { const e = v.x * YON[k][0] + v.y * YON[k][1] + v.z * YON[k][2]; if (e > en[k]) { en[k] = e; nok[k] = [v.x, v.y, v.z]; } } } });
    if (ku.isEmpty()) ku.set(new T.Vector3(-0.1, -0.1, -0.1), new T.Vector3(0.1, 0.1, 0.1)); const o = ku.getCenter(new T.Vector3()), b = ku.getSize(new T.Vector3()).multiplyScalar(0.5), tek = [];
    nok.forEach(q => { const w = [q[0] - o.x, q[1] - o.y, q[2] - o.z]; if (!tek.some(t => Math.hypot(t[0] - w[0], t[1] - w[1], t[2] - w[2]) < 0.02)) tek.push(w); }); return (nesne.userData.fizikUc = { orta: [o.x, o.y, o.z], yari: [b.x, b.y, b.z], nok: tek });
  }
  const _p = new T.Vector3(), _q = new T.Quaternion(), _s = new T.Vector3(), _c = new T.Vector3();
  // nesne: sahnedeki (ya da karakterin üstündeki) Object3D; nerede duruyorsa oradan bırakılır, dünyaya bağlanır.
  // o: { v:[x,y,z] hız, w:[x,y,z] dönme (rad/sn), yaricap | kutu:[en,boy,derin] (yoksa modelden bulunur), merkez:[x,y,z] ağırlık merkezi (yerel),
  //      omur (sn, vars. 20; Infinity = temizle()'ye kadar), sekme 0..1, surtunme, hava (hava direnci), sallan (şapka gibi süzülür),
  //      carpinca(hiz,x,y,z), durunca(cisim), bitince() (verilirse nesneyi sahneden sen alırsın) }  → cisim { sil(), uyandir(), vx.. }
  function birak(nesne, o = {}) {
    if (!kuruldu) kur(); if (canli.length >= EN_COK) { let e = canli.findIndex(c => c.uyku && c.omur !== Infinity); if (e < 0) e = 0; bitir(canli.splice(e, 1)[0]); }
    nesne.updateWorldMatrix(true, false); nesne.matrixWorld.decompose(_p, _q, _s); let ust = nesne.parent; while (ust?.parent) ust = ust.parent; const hedef = kok || (ust?.isScene ? ust : typeof Sahne !== 'undefined' && Sahne.scene || ust); if (hedef && nesne.parent !== hedef) hedef.add(nesne); nesne.matrixAutoUpdate = true; nesne.position.copy(_p); nesne.quaternion.copy(_q); nesne.scale.copy(_s);
    const r = o.yaricap, sc = [_s.x, _s.y, _s.z]; let h, nok, yar, mk = o.merkez ? o.merkez.map((q, i) => q * sc[i]) : [0, 0, 0];
    if (r) { h = [r, r, r]; nok = [[0, 0, 0]]; yar = r; } else if (o.kutu) { h = o.kutu.map(q => q / 2); yar = Math.min(...h) * 0.18; nok = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) nok.push([i * (h[0] - yar), j * (h[1] - yar), k * (h[2] - yar)]); }
    else { const u = uclar(nesne); h = u.yari.map((q, i) => Math.max(0.012, q * sc[i])); nok = u.nok.map(q => q.map((e, i) => e * sc[i])); yar = 0.004; if (!o.merkez) mk = u.orta.map((q, i) => q * sc[i]); else nok = nok.map(q => q.map((e, i) => e + u.orta[i] * sc[i] - mk[i])); }
    const I = r ? [0.4 * r * r, 0.4 * r * r, 0.4 * r * r] : [(h[1] ** 2 + h[2] ** 2) / 3, (h[0] ** 2 + h[2] ** 2) / 3, (h[0] ** 2 + h[1] ** 2) / 3], v = o.v || [0, 0, 0], w = o.w || [0, 0, 0], c = _c.fromArray(mk).applyQuaternion(_q).add(_p);
    const B = {
      no: ++sonNo, nesne, px: c.x, py: c.y, pz: c.z, qx: _q.x, qy: _q.y, qz: _q.z, qw: _q.w, vx: v[0], vy: v[1], vz: v[2], wx: w[0], wy: w[1], wz: w[2], ix: 1 / Math.max(1e-6, I[0]), iy: 1 / Math.max(1e-6, I[1]), iz: 1 / Math.max(1e-6, I[2]), nok, yar, mk, cap: Math.hypot(h[0], h[1], h[2]) + 0.02,
      se: o.sekme ?? 0.3, sf: o.surtunme ?? 0.55, hava: o.hava ?? 0.12, sallan: !!o.sallan, omur: o.omur ?? 20, t: 0, artik: 0, dur: 0, uyku: false, carp: -1, olc: nesne.scale.clone(), o, R: new Float32Array(9),
      sil() { const i = canli.indexOf(B); if (i >= 0) { canli.splice(i, 1); bitir(B); } }, uyandir() { B.uyku = false; B.dur = 0; B.t = Math.min(B.t, 2); },
    };
    canli.push(B); return B;
  }
  function bitir(B) { B.nesne.scale.copy(B.olc); if (B.o.bitince) B.o.bitince(B); else B.nesne.removeFromParent(); }
  function matris(B) { const { qx: x, qy: y, qz: z, qw: w, R } = B; R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w); R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w); R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y); }
  // Dünya ekseninde ters eylemsizlik: j = R·I⁻¹·Rᵀ·a
  let jx = 0, jy = 0, jz = 0, carpHiz = 0, cx = 0, cy = 0, cz = 0;
  function tersI(B, x, y, z) { const R = B.R, a = (R[0] * x + R[3] * y + R[6] * z) * B.ix, b = (R[1] * x + R[4] * y + R[7] * z) * B.iy, c = (R[2] * x + R[5] * y + R[8] * z) * B.iz; jx = R[0] * a + R[1] * b + R[2] * c; jy = R[3] * a + R[4] * b + R[5] * c; jz = R[6] * a + R[7] * b + R[8] * c; }
  // Değme noktasında itme: sekme + sürtünme. r: ağırlık merkezinden değme noktasına, n: yüzeyin dışa bakan yönü
  function itme(B, rx, ry, rz, nx, ny, nz, derin) {
    let ux = B.vx + B.wy * rz - B.wz * ry, uy = B.vy + B.wz * rx - B.wx * rz, uz = B.vz + B.wx * ry - B.wy * rx; const vn = ux * nx + uy * ny + uz * nz;
    B.px += nx * derin * 0.45; B.py += ny * derin * 0.45; B.pz += nz * derin * 0.45; if (vn >= 0) return;
    let ax = ry * nz - rz * ny, ay = rz * nx - rx * nz, az = rx * ny - ry * nx; tersI(B, ax, ay, az); let tx = jx, ty = jy, tz = jz; const Kn = 1 + (ty * rz - tz * ry) * nx + (tz * rx - tx * rz) * ny + (tx * ry - ty * rx) * nz, j = -(1 + (vn < -0.55 ? B.se : 0)) * vn / Kn;
    B.vx += nx * j; B.vy += ny * j; B.vz += nz * j; B.wx += tx * j; B.wy += ty * j; B.wz += tz * j; if (-vn > carpHiz) { carpHiz = -vn; cx = B.px + rx; cy = B.py + ry; cz = B.pz + rz; }
    ux = B.vx + B.wy * rz - B.wz * ry; uy = B.vy + B.wz * rx - B.wx * rz; uz = B.vz + B.wx * ry - B.wy * rx; const q = ux * nx + uy * ny + uz * nz; ux -= q * nx; uy -= q * ny; uz -= q * nz; const vt = Math.sqrt(ux * ux + uy * uy + uz * uz); if (vt < 1e-5) return;
    ux /= vt; uy /= vt; uz /= vt; ax = ry * uz - rz * uy; ay = rz * ux - rx * uz; az = rx * uy - ry * ux; tersI(B, ax, ay, az); tx = jx; ty = jy; tz = jz; const Kt = 1 + (ty * rz - tz * ry) * ux + (tz * rx - tx * rz) * uy + (tx * ry - ty * rx) * uz, f = Math.min(vt / Kt, B.sf * j); B.vx -= ux * f; B.vy -= uy * f; B.vz -= uz * f; B.wx -= tx * f; B.wy -= ty * f; B.wz -= tz * f;
  }
  const kis = (v, a, b) => v < a ? a : v > b ? b : v;
  function adim(B, h) {
    B.vy -= G * h; matris(B); const R = B.R;
    if (B.sallan) {      // yassı ve hafif cisim: geniş yüzü havaya dayanınca çok, kenarı kesince az yavaşlar; o yüzden süzülür ve savrulur
      const n = B.vx * R[1] + B.vy * R[4] + B.vz * R[7], k = Math.min(0.5, Math.abs(n) * 0.95 * h); B.vx -= R[1] * n * k; B.vy -= R[4] * n * k; B.vz -= R[7] * n * k; const e = kis(n, -6, 6) * 1.5 * h; B.wx += (R[4] * B.vz - R[7] * B.vy) * e; B.wz += (R[1] * B.vy - R[4] * B.vx) * e; B.wx *= 1 - 1.3 * h; B.wz *= 1 - 1.3 * h;
      const rz = typeof Efekt !== 'undefined' ? Efekt.ruzgar : null; if (rz && B.py > 0.25) { B.vx += (rz.x * rz.guc * 1.6 - B.vx) * 0.12 * h; B.vz += (rz.z * rz.guc * 1.6 - B.vz) * 0.12 * h; }
    }
    const sv = 1 - B.hava * h, sw = 1 - (B.hava + 0.08) * h; B.vx *= sv; B.vy *= sv; B.vz *= sv; B.wx *= sw; B.wy *= sw; B.wz *= sw; let hz = Math.sqrt(B.vx * B.vx + B.vy * B.vy + B.vz * B.vz); if (hz > 24) { hz = 24 / hz; B.vx *= hz; B.vy *= hz; B.vz *= hz; }
    B.px += B.vx * h; B.py += B.vy * h; B.pz += B.vz * h; let wl = Math.sqrt(B.wx * B.wx + B.wy * B.wy + B.wz * B.wz); if (wl > 40) { const k = 40 / wl; B.wx *= k; B.wy *= k; B.wz *= k; wl = 40; }
    if (wl > 1e-5) { const a = wl * h * 0.5, s = Math.sin(a) / wl, x = B.wx * s, y = B.wy * s, z = B.wz * s, w = Math.cos(a), qx = B.qx, qy = B.qy, qz = B.qz, qw = B.qw, nx = w * qx + x * qw + y * qz - z * qy, ny = w * qy - x * qz + y * qw + z * qx, nz = w * qz + x * qy - y * qx + z * qw, nw = w * qw - x * qx - y * qy - z * qz, l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw); B.qx = nx * l; B.qy = ny * l; B.qz = nz * l; B.qw = nw * l; matris(B); }
    // yakındaki şekiller
    const ci = Math.floor((B.px + YARI) / HUC), cj = Math.floor((B.pz + YARI) / HUC); let na = 0; if (ci >= 0 && cj >= 0 && ci < N && cj < N) { const L = izgara[cj * N + ci], c = B.cap; for (let i = 0; i < L.length; i++) { const s = L[i]; if (B.px + c < s.x1 || B.px - c > s.x2 || B.pz + c < s.z1 || B.pz - c > s.z2 || B.py + c < s.y1 || B.py - c > s.y2 || s.kapi && !K.kapiKapali) continue; aday[na++] = s; } }
    const nok = B.nok, r = B.yar, bina = K.icBina(B.px, B.pz) || null, duz = !(bina && bina.ic === 2), altta = !duz ? 0 : B.py - B.cap < 1.4 ? yerY(B.px, B.pz, B.py, bina) : -99; let deg = 0; carpHiz = 0;
    if (B.py - B.cap < 4.6 || na) for (let it = 0; it < 2; it++) for (let i = 0; i < nok.length; i++) {
      const k = nok[i], rx = R[0] * k[0] + R[1] * k[1] + R[2] * k[2], ry = R[3] * k[0] + R[4] * k[1] + R[5] * k[2], rz = R[6] * k[0] + R[7] * k[1] + R[8] * k[2], x = B.px + rx, y = B.py + ry, z = B.pz + rz, y0 = duz ? altta : yerY(x, z, B.py, bina);
      if (y - r < y0) { if (!it) deg++; itme(B, rx, ry - r, rz, 0, 1, 0, y0 - y + r); }
      for (let q = 0; q < na; q++) {
        const s = aday[q]; if (y + r < s.y1 || y - r > s.y2) continue; const qx = x - s.x, qz = z - s.z;
        if (s.k) { const l2 = qx * qx + qz * qz, t = s.r + r; if (l2 > t * t) continue; const l = Math.sqrt(l2) || 1e-4, yan = t - l, ust = s.y2 + r - y; if (ust < yan) { if (!it) deg++; itme(B, rx, ry - r, rz, 0, 1, 0, ust); } else itme(B, rx - qx / l * r, ry, rz - qz / l * r, qx / l, 0, qz / l, yan); continue; }
        const lx = qx * s.co - qz * s.si, lz = qx * s.si + qz * s.co, ly = y - s.y, a = s.a + r - Math.abs(lx), b = s.b + r - Math.abs(ly), c = s.c + r - Math.abs(lz); if (a <= 0 || b <= 0 || c <= 0) continue;
        if (b <= a && b <= c) { const n = ly > 0 ? 1 : -1; if (!it && n > 0) deg++; itme(B, rx, ry - n * r, rz, 0, n, 0, b); } else if (a <= c) { const n = lx > 0 ? 1 : -1, nx = n * s.co, nz = -n * s.si; itme(B, rx - nx * r, ry, rz - nz * r, nx, 0, nz, a); } else { const n = lz > 0 ? 1 : -1, nx = n * s.si, nz = n * s.co; itme(B, rx - nx * r, ry, rz - nz * r, nx, 0, nz, c); }
      }
    }
    if (carpHiz > 0.5 && B.t - B.carp > 0.07) { B.carp = B.t; if (B.o.carpinca) B.o.carpinca(carpHiz, cx, cy, cz); }
    if (deg) { const k = 1 - (nok.length === 1 ? 0.9 : 2.2) * h; B.wx *= k; B.wy *= k; B.wz *= k; }
    if (deg && B.vx * B.vx + B.vy * B.vy + B.vz * B.vz < 0.006 && B.wx * B.wx + B.wy * B.wy + B.wz * B.wz < 0.10) { B.dur += h; if (B.dur > 0.25) { B.uyku = true; B.vx = B.vy = B.vz = B.wx = B.wy = B.wz = 0; } } else B.dur = 0;
  }
  function yaz(B, e) { const n = B.nesne, m = B.mk, R = B.R; matris(B); n.quaternion.set(B.qx, B.qy, B.qz, B.qw); n.position.set(B.px + B.vx * e - (R[0] * m[0] + R[1] * m[1] + R[2] * m[2]), B.py + B.vy * e - (R[3] * m[0] + R[4] * m[1] + R[5] * m[2]), B.pz + B.vz * e - (R[6] * m[0] + R[7] * m[1] + R[8] * m[2])); }
  function guncelle(dt) {
    if (!canli.length) return; dt = Math.min(dt, 0.06);
    for (let i = canli.length - 1; i >= 0; i--) {
      const B = canli[i]; if (!B) continue; B.t += dt;
      if (!B.uyku) { B.artik += dt; let n = 0; while (B.artik >= H && n++ < 11 && !B.uyku) { B.artik -= H; adim(B, H); } if (B.artik > H) B.artik = 0; if (B.t > 14) B.uyku = true; yaz(B, B.uyku ? 0 : B.artik); if (B.uyku && B.o.durunca) B.o.durunca(B); if (B.py < -6) { canli.splice(i, 1); bitir(B); continue; } }
      if (B.t > B.omur) { const k = 1 - (B.t - B.omur) / 0.4; if (k <= 0) { canli.splice(i, 1); bitir(B); } else B.nesne.scale.copy(B.olc).multiplyScalar(Math.max(0.02, k)); }
    }
  }
  // Yürüyen birinin ayağı yerdeki şeye değerse iter (şapka, şişe tekmelenir)
  function tekme(x, y, z, vx, vz, r = 0.32) { for (const B of canli) { const dx = B.px - x, dz = B.pz - z; if (dx * dx + dz * dz > r * r || Math.abs(B.py - y) > 0.4) continue; B.uyandir(); B.vx += vx * 0.7 + dx * 1.5; B.vz += vz * 0.7 + dz * 1.5; B.vy += 0.6; B.wx += vz * 3; B.wz -= vx * 3; } }
  function temizle() { canli.splice(0).forEach(bitir); }

  return { kur, guncelle, birak, tekme, temizle, isin, zeminTur, yerY, uclar, dukkanMi, get canli() { return canli; }, get sekiller() { return S; } };
})();
