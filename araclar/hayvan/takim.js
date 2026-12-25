// =============================================================
// AT TAKIMI - kovboy eyeri, dokuma battaniye, kolan, göğüslük, kement, yatak rulosu, başlık ve gem.
// Hepsi at.js'teki atın derisine oturtulur; aynı kemikleri kullanır.
// tür: 200 deri (z>0.5: sepet örgü desenli) · 215 yün · 230 metal (z>0.5: pirinç) · 245 ip
// =============================================================
const O = require('./ortak.js'), AT = require('./at.js'), { smin, smax, kis, yumusak, V, rkoni, kapsul, kure, elips, kutu, cizgi, KNO } = O, { at, H } = AT;

const govdeAg = z => AT.agirlik([0.02, 1.30, kis(z, -0.40, 0.40)]);
// ---------- Eyer alanı ----------
const yuvD = (a, b, ha, hb, r) => { const u = Math.abs(a) - ha + r, v = Math.abs(b) - hb + r; return Math.min(Math.max(u, v), 0) + Math.hypot(Math.max(u, 0), Math.max(v, 0)) - r; };
const kas = cizgi([[-0.165, 1.515, -0.120], [-0.135, 1.585, -0.195], [-0.070, 1.632, -0.232], [0, 1.645, -0.242], [0.070, 1.632, -0.232], [0.135, 1.585, -0.195], [0.165, 1.515, -0.120]], [0.018, 0.019, 0.019, 0.019, 0.019, 0.019, 0.018], 0.01);
const oturak = elips([0, 1.462, 0.0], [0.178, 0.070, 0.235]), cukur = elips([0, 1.672, -0.015], [0.21, 0.145, 0.185]), sis = elips([0, 1.520, 0.180], [0.158, 0.088, 0.058], [[0, 1, 0.12]]), sis2 = elips([0.105, 1.500, 0.182], [0.055, 0.070, 0.052]);
const sirtlik = elips([0, 1.540, -0.206], [0.150, 0.108, 0.026], [[0, 1, -0.36]]);
const boynuz = cizgi([[0, 1.560, 0.190], [0, 1.625, 0.215], [0, 1.668, 0.232]], [0.030, 0.020, 0.0175], 0.008), basl = elips([0, 1.688, 0.240], [0.041, 0.0115, 0.044], [[0, 1, 0.22]]);
function eyer(x0, y, z) {
  const x = Math.abs(x0), a = at(x, y, z); let d = smax(smax(a - 0.044, 0.018 - a, 0.004), yuvD(y - 1.36, z - 0.005, 0.200, 0.285, 0.10), 0.006);           // etek: ata oturan deri
  const e2 = smax(smax(a - 0.053, 0.03 - a, 0.004), yuvD(y - 1.385, z - 0.015, 0.140, 0.215, 0.09), 0.005); d = smin(d, e2, 0.004);
  let u = smin(oturak(x, y, z), kas(x0, y, z), 0.075); u = smin(u, sis(x, y, z), 0.045); u = smin(u, sis2(x, y, z), 0.030); u = smax(u, -cukur(x, y, z), 0.030); u = smin(u, sirtlik(x, y, z), 0.030); u = smin(u, kas(x0, y, z), 0.012); u = smin(u, boynuz(x, y, z), 0.022); u = smin(u, basl(x, y, z), 0.007); u = smax(u, 0.022 - a, 0.006); return smin(d, u, 0.012);
}
// ---------- Yanlık ve üzengi ----------
const uzP = [[0.330, 0.955, -0.012], [0.332, 0.930, 0.030], [0.334, 0.880, 0.058], [0.335, 0.822, 0.066], [0.335, 0.800, 0.056]], uz1 = cizgi(uzP, [0.010, 0.0105, 0.0105, 0.0105, 0.012], 0.006), uz2 = cizgi(uzP.map(p => [p[0], p[1], -0.024 - p[2]]), [0.010, 0.0105, 0.0105, 0.0105, 0.012], 0.006), taban = kutu([0.335, 0.800, -0.012], [0.030, 0.0075, 0.060], 0.006);
function yanlik(x0, y, z) {
  const x = Math.abs(x0), t = kis((1.32 - y) / 0.36, 0, 1), X = 0.300 + 0.030 * Math.sin(Math.min(1, t * 1.4) * 1.57), g = 0.098 - 0.052 * yumusak(0.35, 1, t); let d = smax(Math.abs(x - X) - 0.0055, yuvD(y - 1.135, z + 0.012, 0.180, g, 0.035), 0.004) * 0.8;
  const w = smax(uz1(x, y, z), Math.abs(x - 0.334) - 0.024, 0.004), w2 = smax(uz2(x, y, z), Math.abs(x - 0.334) - 0.024, 0.004); const h = Math.min(w, w2, taban(x, y, z)); return Math.min(d, h);
}

function yap() {
  const h = O.bos(), hz = process.env.HIZLI ? 1.5 : 1, L0 = [], L1 = [], L2 = [], hepsi = I => { L0.push(...I); return I; };
  // battaniye: sırta ışınla oturtulan örtü
  const NU = 22, NV = 34, ortu = (u, v, kal) => { const z = -0.345 + 0.715 * u, th = (v * 2 - 1) * 1.36, s = Math.sin(th), c = Math.cos(th), ey = 1.17; let r = 0.62; for (let i = 0; i < 40; i++) { const d = at(s * r, ey + c * r, z) - kal; if (d < 0.0006) break; r -= d * 0.8; } return [s * r, ey + c * r, z]; };
  const ag = O.izgara(NU, NV, (u, v) => { const k = Math.min(u, 1 - u) * NU, m = Math.min(v, 1 - v) * NV, kn = Math.min(k, m); const q = kn < 0.5 ? 0.001 : kn < 1.5 ? 0.0125 : 0.0165; const sn = Math.max(1.0 / NU * 0.35, 0); return ortu(k < 0.5 ? (u < 0.5 ? 0 : 1) : k < 1.5 ? (u < 0.5 ? sn : 1 - sn) : u, m < 0.5 ? v : m < 1.5 ? (v < 0.5 ? 0.012 : 0.988) : v, q); });
  { const nk = NV + 1; for (let i = 0; i <= NU; i++) { let b = 0; const o = NV / 2, yay = new Float64Array(nk); for (let j = o + 1; j <= NV; j++) { const a = (i * nk + j) * 3, q = a - 3; b += Math.hypot(ag.P[a] - ag.P[q], ag.P[a + 1] - ag.P[q + 1], ag.P[a + 2] - ag.P[q + 2]); yay[j] = b; } b = 0; for (let j = o - 1; j >= 0; j--) { const a = (i * nk + j) * 3, q = a + 3; b -= Math.hypot(ag.P[a] - ag.P[q], ag.P[a + 1] - ag.P[q + 1], ag.P[a + 2] - ag.P[q + 2]); yay[j] = b; } for (let j = 0; j <= NV; j++) { ag.U[(i * nk + j) * 2] = ag.P[(i * nk + j) * 3 + 2]; ag.U[(i * nk + j) * 2 + 1] = yay[j]; } }
    let ters = 0; for (let i = 0; i < ag.P.length; i += 3) ters += ag.N[i + 1] * (ag.P[i + 1] - 1.2) + ag.N[i] * ag.P[i]; if (ters < 0) { for (let i = 0; i < ag.N.length; i++) ag.N[i] = -ag.N[i]; for (let i = 0; i < ag.I.length; i += 3) { const q = ag.I[i]; ag.I[i] = ag.I[i + 1]; ag.I[i + 1] = q; } } }
  const Iort = hepsi(O.kat(h, ag, { maske: () => [200, 128, 215], agirlik: p => govdeAg(p[2]) })); L1.push(...O.seyrek(h, Iort, 260)); L2.push(...O.seyrek(h, Iort, 90));
  // eyer
  const e = O.yont(eyer, [[-0.36, 1.10, -0.34], [0.36, 1.74, 0.34]], 0.0095 * hz, 3000, { eps: 0.003, ao: [0.01, 0.03, 0.07], agirlik: (x, y, z) => (y > 1.56 ? 2.5 : 1) }), dUV = p => [p[2] + 0.4, Math.abs(p[0]) * 0.9 + (1.6 - p[1]) * 0.8];
  const Iey = hepsi(O.kat(h, e, { maske: (p, i, n) => { const a = at(...p), et = p[1] < 1.49 && Math.abs(n[0]) > 0.35 && a < 0.056, ke = kis((0.006 + Math.max(yuvD(p[1] - 1.36, p[2] - 0.005, 0.2, 0.285, 0.1), -0.02)) / 0.006, 0, 1); const otr = Math.hypot(p[0] / 0.13, (p[2] + 0.02) / 0.16) < 1 && p[1] > 1.45; return [Math.round(150 - 50 * (et ? ke : 0) + (otr ? 40 : 0)), et && ke < 0.4 ? 220 : 60, 200]; }, uv: dUV, agirlik: p => govdeAg(p[2]) })); L1.push(...O.seyrek(h, Iey, 700)); L2.push(...O.seyrek(h, Iey, 170));
  const y = O.yont(yanlik, [[0.24, 0.76, -0.14], [0.42, 1.34, 0.12]], 0.0062 * hz, 900, { eps: 0.002, ao: [0.01, 0.03, 0.06] });
  for (const s of [1, -1]) { const m = { P: y.P.map((v, i) => (i % 3 === 0 ? v * s : v)), N: y.N.map((v, i) => (i % 3 === 0 ? v * s : v)), I: s > 0 ? y.I : y.I.map((v, i) => y.I[i - i % 3 + [0, 2, 1][i % 3]]), A: y.A }; const I = hepsi(O.kat(h, m, { maske: (p) => [p[1] < 0.955 ? 120 : 160, p[1] > 1.0 ? 220 : 40, 200], uv: p => [p[2] + 0.3, 1.4 - p[1]], agirlik: () => govdeAg(0) })); L1.push(...O.seyrek(h, I, 170)); }
  const serit = (yol, en, kal, uz, ad, o = {}) => { const m = O.kayis(o.f === undefined ? at : o.f, yol, en, kal, uz, ad, o); const I = hepsi(O.kat(h, m, { maske: () => [o.ton ?? 140, o.z ?? 40, o.tur ?? 200], agirlik: o.ag || (p => AT.agirlik(p)) })); if (o.uzak) L1.push(...I); return m; };
  const iki = L => [...L, ...L.slice(0, -1).reverse().map(p => [-p[0], p[1], p[2]])];
  // kolanlar: önde kıl örgü, arkada deri
  serit(iki([[0.292, 1.18, 0.185], [0.275, 1.02, 0.190], [0.195, 0.86, 0.195], [0, 0.80, 0.200]]), 0.090, 0.010, 0.006, 22, { tur: 245, ton: 150, uzak: 1 }); serit(iki([[0.300, 1.20, -0.150], [0.292, 1.02, -0.155], [0.200, 0.86, -0.160], [0, 0.815, -0.165]]), 0.038, 0.006, 0.010, 22, { ton: 130 });
  for (const s of [1, -1]) { serit([[s * 0.262, 1.36, 0.165], [s * 0.283, 1.28, 0.178], [s * 0.292, 1.17, 0.185]], 0.042, 0.007, 0.030, 5, { ton: 120 }); serit([[s * 0.200, 1.36, 0.285], [s * 0.225, 1.25, 0.420], [s * 0.225, 1.15, 0.580], [s * 0.130, 1.10, 0.760], [0, 1.09, 0.805]], 0.040, 0.007, 0.004, 16, { ton: 150, z: 220, uzak: 1 }); }
  serit([[0, 1.09, 0.805], [0, 0.96, 0.66], [0, 0.86, 0.42], [0, 0.80, 0.20]], 0.030, 0.006, 0.004, 9, { ton: 130 });
  // halkalar
  const halka = (c, n, R, r, tur, z, ag, seg = 12, yan = 5) => { n = V.n(n); const a = V.n(V.x(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = V.x(n, a), P = [], N = [], I = [], U = []; for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI * 2, d = V.t(V.s(a, Math.cos(t)), V.s(b, Math.sin(t))); for (let j = 0; j < yan; j++) { const q = j / yan * Math.PI * 2, nn = V.t(V.s(d, Math.cos(q)), V.s(n, Math.sin(q))); P.push(...V.t(V.t(c, V.s(d, R)), V.s(nn, r))); N.push(...nn); U.push(t * R, q * r); } } for (let i = 0; i < seg; i++) for (let j = 0; j < yan; j++) { const A = i * yan + j, B = i * yan + (j + 1) % yan, C = ((i + 1) % seg) * yan + j, D = ((i + 1) % seg) * yan + (j + 1) % yan; I.push(A, C, B, B, C, D); } return hepsi(O.kat(h, { P, N, I, U }, { maske: () => [170, z, tur], agirlik: ag })); };
  const kabara = (c, n, R, ag) => { n = V.n(n); const a = V.n(V.x(n, [0, 1, 0.1])), b = V.x(n, a), P = [...V.t(c, V.s(n, R * 0.35))], N = [...n], I = [], U = [0, 0]; for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2, d = V.t(V.s(a, Math.cos(t)), V.s(b, Math.sin(t))); P.push(...V.t(c, V.s(d, R))); N.push(...V.n(V.t(n, V.s(d, 0.9)))); U.push(Math.cos(t) * R, Math.sin(t) * R); I.push(0, 1 + i, 1 + (i + 1) % 8); } return hepsi(O.kat(h, { P, N, I, U }, { maske: () => [190, 40, 230], agirlik: ag })); };
  for (const s of [1, -1]) { const g = () => govdeAg(0.18); halka(O.yakinlas(at, [s * 0.29, 1.165, 0.186], 0.016), [s, 0.05, 0], 0.036, 0.0052, 230, 40, g); halka(O.yakinlas(at, [s * 0.262, 1.365, 0.165], 0.058), [s, 0.35, 0], 0.030, 0.0050, 230, 40, g); [[0.215, 1.47, 0.115], [0.225, 1.45, -0.175], [0.255, 1.36, 0.245], [0.262, 1.33, -0.245]].forEach(p => { const q = O.yakinlas(eyer, [p[0] * s, p[1], p[2]], 0.002); kabara(q, O.egim(eyer, ...q, 0.004), 0.017, g); }); }
  halka(O.yakinlas(at, [0, 1.09, 0.805], 0.014), [0, 0.2, 1], 0.030, 0.0048, 230, 40, p => AT.agirlik(p));
  // kement: sağ omuzda asılı urgan halkaları
  { const P = [], N = [], I = [], U = [], tur = 5, seg = 15, yan = 5, top = tur * seg; const C = i => { const t = i / seg * Math.PI * 2, k = i / top, R = 0.136 + 0.012 * Math.sin(i * 1.7) + 0.008 * Math.sin(k * 21); return [-0.268 - 0.010 * Math.sin(k * 6.28 * 1.5) - 0.018 * k - 0.055 * kis(Math.cos(t) * -0.5 + 0.3, 0, 1), 1.335 + Math.cos(t) * R * 1.16, 0.262 + Math.sin(t) * R]; };
    for (let i = 0; i <= top; i++) { const p = C(i), t = V.n(V.c(C(i + 0.5), C(i - 0.5))), a = V.n(V.x(t, [1, 0, 0])), b = V.x(t, a); for (let j = 0; j < yan; j++) { const q = j / yan * Math.PI * 2, n = V.t(V.s(a, Math.cos(q)), V.s(b, Math.sin(q))); P.push(...V.t(p, V.s(n, 0.0085))); N.push(...n); U.push(q * 0.012, i * 0.05); } } for (let i = 0; i < top; i++) for (let j = 0; j < yan; j++) { const A = i * yan + j, B = i * yan + (j + 1) % yan; I.push(A, A + yan, B, B, A + yan, B + yan); } hepsi(O.kat(h, { P, N, I, U }, { maske: () => [165, 30, 245], agirlik: () => govdeAg(0.2) })); }
  // yatak rulosu (terkide) ve bağları
  { const P = [], N = [], I = [], U = [], ns = 14, na = 18, R = 0.078, cy = 1.632, cz = -0.352; const ek = (x, r) => { for (let j = 0; j <= na; j++) { const t = j / na * Math.PI * 2, rr = r * (1 + 0.05 * Math.sin(t * 2 + x * 9) + 0.025 * Math.sin(t * 5 + 2)); P.push(x, cy - 0.055 * Math.pow(Math.abs(x) / 0.30, 2) + Math.cos(t) * rr * 0.92, cz + Math.sin(t) * rr); N.push(0, Math.cos(t), Math.sin(t)); U.push(t * R, x * 1.12); } };
    const X = [-0.292, -0.290, -0.275]; for (let i = 1; i < ns; i++) X.push(-0.275 + 0.55 * i / ns); X.push(0.275, 0.290, 0.292); X.forEach((x, i) => ek(x, i === 0 || i === X.length - 1 ? 0.004 : i === 1 || i === X.length - 2 ? 0.062 : (Math.abs(Math.abs(x) - 0.157) < 0.021 ? 0.068 : R))); X.forEach((x, i) => { if (i < 2 || i > X.length - 3) for (let j = 0; j <= na; j++) { const a = (i * (na + 1) + j) * 3; N[a] = Math.sign(x) * (i === 0 || i === X.length - 1 ? 5 : 0.9); const l = Math.hypot(N[a], N[a + 1], N[a + 2]); N[a] /= l; N[a + 1] /= l; N[a + 2] /= l; } });
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < na; j++) { const A = i * (na + 1) + j, B = A + na + 1; I.push(A, A + 1, B, B, A + 1, B + 1); } const Ir = hepsi(O.kat(h, { P, N, I, U }, { maske: () => [190, 200, 215], agirlik: () => govdeAg(-0.3) })); L1.push(...O.seyrek(h, Ir, 110));
    for (const s of [1, -1]) { const x = s * 0.157, yol = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI * 2; yol.push([x, cy - 0.015 + Math.cos(t) * 0.074, cz + Math.sin(t) * 0.078]); } serit(yol, 0.024, 0.005, 0, 14, { f: null, nrm: p => [0, p[1] - cy, p[2] - cz], ton: 110, ag: () => govdeAg(-0.3) }); } }
  // ---------- Başlık ----------
  const yan = (L, en, kal, uz, ad, o = {}) => { for (const s of [1, -1]) serit(L.map(([u, v, x]) => H(u, v, x * s)), en, kal, uz, ad, { ton: 150, uzak: 1, ...o }); };
  yan([[0.472, -0.046, 0.054], [0.400, -0.036, 0.054], [0.310, -0.030, 0.068], [0.200, -0.022, 0.090], [0.090, 0.000, 0.094], [0.012, 0.030, 0.078], [-0.040, 0.066, 0.056], [-0.056, 0.088, 0.024], [-0.058, 0.096, 0]], 0.020, 0.0040, 0.0025, 18);
  yan([[0.030, 0.036, 0.084], [0.050, 0.080, 0.074], [0.052, 0.104, 0.038], [0.050, 0.112, 0]], 0.022, 0.0040, 0.0030, 7, { z: 220 }); yan([[0.004, 0.034, 0.076], [0.030, -0.070, 0.082], [0.040, -0.140, 0.060], [0.030, -0.165, 0]], 0.013, 0.0032, 0.0060, 8, { uzak: 0 });
  yan([[0.352, -0.032, 0.060], [0.345, 0.030, 0.052], [0.340, 0.070, 0.024], [0.340, 0.076, 0]], 0.019, 0.0040, 0.0025, 7); yan([[0.352, -0.032, 0.060], [0.356, -0.080, 0.040], [0.356, -0.100, 0]], 0.017, 0.0040, 0.0025, 5, { uzak: 0 });
  const basAg = () => O.say({ bas: 1 }, KNO), gem = H(0.520, -0.118, 0.064);
  for (const s of [1, -1]) {
    halka(H(0.474, -0.046, 0.060 * s), [s, 0.05, 0.05], 0.021, 0.0042, 230, 40, basAg, 12, 5); [[0.150, -0.012, 0.094], [0.052, 0.080, 0.075], [0.352, -0.032, 0.062]].forEach(([u, v, x]) => { const q = O.yakinlas(at, H(u, v, x * s), 0.0068); kabara(q, O.egim(at, ...q, 0.004), 0.0125, basAg); });
    const f = cizgi([H(0.462, -0.020, 0.062 * s), H(0.476, -0.052, 0.064 * s), H(0.492, -0.082, 0.066 * s), H(0.520, -0.118, 0.064 * s)], [0.0036, 0.0046, 0.0040, 0.0046], 0.003), a = H(0.49, -0.07, 0.064 * s), m = O.yont(f, [[a[0] - 0.02, a[1] - 0.09, a[2] - 0.08], [a[0] + 0.02, a[1] + 0.09, a[2] + 0.08]], 0.0032, 110, { eps: 0.001 }); hepsi(O.kat(h, m, { maske: () => [170, 40, 230], uv: p => [p[1], p[2]], agirlik: basAg }));
  }
  O.paketle('takim', h, [L0, L1, L2]); return gem;
}
{ const g = H(0.520, -0.118, 0.064); AT.iskelet.gem = g; }
module.exports = { yap };
