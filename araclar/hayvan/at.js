// =============================================================
// AT - uzaklık alanıyla yontulmuş kovboy atı (omuz başı yüksekliği ~1,55 m). +z'ye bakar, solu +x.
// Kaslar, eklemler, toynak, göz kapağı, burun deliği; yele ve kuyruk telleri; iskelet ağırlıkları.
// =============================================================
const O = require('./ortak.js'), { smin, smax, kis, yumusak, V, rkoni, kapsul, kure, elips, dilim, yassi, cizgi, kulak, KNO } = O;

// ---------- Baş çerçevesi: u alından buruna, v alından dışarı, x yana ----------
const JB = [1.775, 1.085], A = V.n([0, -0.766, 0.643]), B = V.n([0, 0.643, 0.766]);
const H = (u, v, x = 0) => [x, JB[0] + A[1] * u + B[1] * v, JB[1] + A[2] * u + B[2] * v], hYon = (x, u, v) => V.n([x, A[1] * u + B[1] * v, A[2] * u + B[2] * v]);
const hUV = (y, z) => [(y - JB[0]) * A[1] + (z - JB[1]) * A[2], (y - JB[0]) * B[1] + (z - JB[1]) * B[2]];
const eB = (u, v, x, r) => elips(H(u, v, x), r, [A, B]);

// ---------- Gövde ----------
const govdeP = dilim([
  [-0.90, 1.265, 1.10, 0.070, 0], [-0.86, 1.340, 1.04, 0.115, 0], [-0.78, 1.430, 1.00, 0.180, -0.05], [-0.66, 1.508, 0.985, 0.230, -0.06], [-0.52, 1.540, 0.975, 0.252, -0.05], [-0.40, 1.534, 0.955, 0.252, 0.02],
  [-0.26, 1.498, 0.900, 0.258, 0.08], [-0.10, 1.462, 0.852, 0.276, 0.13], [0.06, 1.449, 0.822, 0.284, 0.17], [0.20, 1.470, 0.802, 0.272, 0.22], [0.32, 1.520, 0.790, 0.248, 0.28], [0.43, 1.552, 0.802, 0.223, 0.34],
  [0.54, 1.536, 0.846, 0.203, 0.32], [0.64, 1.490, 0.905, 0.183, 0.22], [0.72, 1.430, 0.960, 0.155, 0.12], [0.78, 1.340, 1.020, 0.110, 0],
].map(([z, t, b, w, k]) => ({ T: [t, z], B: [b, z], w, k })), { yuvarlak: 0.05 });
const boyunP = dilim([
  [[1.548, 0.42], [1.00, 0.735], 0.172, 0.10], [[1.558, 0.54], [1.08, 0.790], 0.150, 0.16], [[1.602, 0.66], [1.18, 0.838], 0.126, 0.24], [[1.662, 0.765], [1.29, 0.884], 0.106, 0.30],
  [[1.724, 0.865], [1.40, 0.927], 0.092, 0.30], [[1.782, 0.96], [1.50, 0.964], 0.082, 0.24], [[1.822, 1.045], [1.575, 0.992], 0.076, 0.12], [[1.845, 1.125], [1.625, 1.015], 0.070, 0.0],
].map(([T, Q, w, k]) => ({ T, B: Q, w, k })), { yuvarlak: 0.03 });
const kas = {
  sirt: cizgi([[0, 1.492, 0.26], [0, 1.520, 0.45], [0, 1.480, 0.62]], [0.030, 0.034, 0.030]),
  kurek: elips([0.148, 1.265, 0.462], [0.070, 0.235, 0.120], [[0, 0.85, -0.53]]), kurekS: cizgi([[0.140, 1.390, 0.410], [0.180, 1.280, 0.475], [0.186, 1.130, 0.590]], [0.012, 0.026, 0.034]),
  tri: elips([0.188, 1.075, 0.405], [0.064, 0.135, 0.145], [[0, 1, 0.30]]), omuz: elips([0.172, 1.085, 0.625], [0.066, 0.115, 0.082], [[0, 1, -0.40]]), gogus: elips([0.072, 1.070, 0.728], [0.078, 0.128, 0.080]), gogus2: elips([0.085, 0.965, 0.600], [0.064, 0.060, 0.095]),
  sagri: elips([0.122, 1.385, -0.490], [0.122, 0.130, 0.245], [[0, 1, 0.15]]), kalca: elips([0.216, 1.378, -0.338], [0.030, 0.046, 0.050]), arka: elips([0.172, 1.130, -0.680], [0.096, 0.270, 0.142]), otur: kure([0.092, 1.245, -0.815], 0.058),
  on: elips([0.196, 1.070, -0.425], [0.070, 0.205, 0.112], [[0, 1, 0.12]]), dizk: elips([0.196, 0.945, -0.392], [0.044, 0.066, 0.050]), bosluk: elips([0.296, 1.225, -0.235], [0.045, 0.105, 0.085]),
  karin: elips([0, 0.900, -0.10], [0.20, 0.075, 0.30]),
};
// ---------- Bacaklar: ön ve arka hat (y: ön z, arka z, x, yarı en) ----------
const bacak = L => dilim(L.map(([y, a, b, x, w, k, p]) => ({ T: [y, a], B: [y, b], x, w, k: k || 0, p: p || 2 })), { yuvarlak: 0.012 });
const onP = bacak([[1.00, 0.605, 0.255, 0.165, 0.080], [0.91, 0.560, 0.282, 0.166, 0.079], [0.82, 0.538, 0.322, 0.163, 0.072], [0.74, 0.521, 0.343, 0.160, 0.064], [0.66, 0.505, 0.361, 0.157, 0.056], [0.58, 0.490, 0.376, 0.154, 0.049], [0.52, 0.483, 0.381, 0.152, 0.046],
  [0.485, 0.488, 0.374, 0.151, 0.050, 0, 2.4], [0.452, 0.488, 0.376, 0.150, 0.051, 0, 2.5], [0.415, 0.479, 0.385, 0.149, 0.045, 0, 2.3], [0.375, 0.468, 0.391, 0.148, 0.036], [0.32, 0.463, 0.393, 0.147, 0.030], [0.27, 0.462, 0.392, 0.146, 0.030], [0.235, 0.466, 0.387, 0.146, 0.036],
  [0.205, 0.471, 0.379, 0.146, 0.0405], [0.175, 0.477, 0.391, 0.146, 0.036], [0.145, 0.492, 0.411, 0.146, 0.033], [0.115, 0.512, 0.429, 0.146, 0.035], [0.088, 0.529, 0.438, 0.146, 0.041], [0.060, 0.545, 0.443, 0.146, 0.047], [0.040, 0.550, 0.450, 0.146, 0.046]]);
const arkaP = bacak([[1.02, -0.320, -0.850, 0.162, 0.110], [0.94, -0.330, -0.838, 0.172, 0.100], [0.87, -0.378, -0.822, 0.169, 0.088], [0.80, -0.455, -0.818, 0.162, 0.073], [0.73, -0.560, -0.832, 0.154, 0.060], [0.67, -0.652, -0.860, 0.148, 0.050], [0.62, -0.708, -0.886, 0.143, 0.046, 0, 2.2],
  [0.575, -0.735, -0.883, 0.141, 0.048, 0, 2.3], [0.53, -0.752, -0.872, 0.139, 0.043], [0.48, -0.768, -0.862, 0.137, 0.036], [0.42, -0.775, -0.857, 0.136, 0.031], [0.34, -0.773, -0.853, 0.135, 0.031], [0.28, -0.768, -0.850, 0.135, 0.033], [0.24, -0.757, -0.850, 0.135, 0.038],
  [0.21, -0.745, -0.845, 0.135, 0.0415], [0.18, -0.735, -0.830, 0.135, 0.037], [0.145, -0.718, -0.806, 0.135, 0.0335], [0.115, -0.700, -0.786, 0.135, 0.035], [0.088, -0.684, -0.776, 0.135, 0.041], [0.060, -0.668, -0.771, 0.135, 0.046], [0.040, -0.662, -0.764, 0.135, 0.045]]);
const toyP = [dilim([{ T: [0.074, 0.5425], B: [0.034, 0.4455], w: 0.0505, x: 0.146 }, { T: [0.037, 0.570], B: [0.017, 0.454], w: 0.0585, x: 0.147 }, { T: [0, 0.598], B: [0, 0.462], w: 0.0655, x: 0.148 }], { yuvarlak: 0.004 }), dilim([{ T: [0.072, -0.670], B: [0.034, -0.768], w: 0.0490, x: 0.135 }, { T: [0.036, -0.646], B: [0.017, -0.760], w: 0.0550, x: 0.136 }, { T: [0, -0.621], B: [0, -0.752], w: 0.0605, x: 0.137 }], { yuvarlak: 0.004 })];
const tacY = [z => 0.034 + (z - 0.4455) * 0.412, z => 0.034 + (z + 0.768) * 0.388];           // toynak ile bileğin birleştiği eğik çizgi
const bk = {
  on1: elips([0.180, 0.795, 0.492], [0.044, 0.125, 0.044], [[0.05, 1, 0.05]]), on2: elips([0.165, 0.800, 0.372], [0.043, 0.125, 0.043]), dirsek: elips([0.178, 0.905, 0.292], [0.030, 0.048, 0.034]), dizO: elips([0.150, 0.455, 0.470], [0.037, 0.043, 0.020]), dizA: elips([0.151, 0.482, 0.384], [0.017, 0.022, 0.015]),
  kirisO: rkoni([0.148, 0.40, 0.402], [0.146, 0.235, 0.401], 0.0125, 0.0130), olukO: kapsul([0.180, 0.385, 0.419], [0.178, 0.235, 0.420], 0.0040), olukI: kapsul([0.115, 0.385, 0.419], [0.114, 0.235, 0.420], 0.0040), topO: kure([0.146, 0.206, 0.396], 0.0235),
  bald: elips([0.186, 0.805, -0.545], [0.042, 0.130, 0.050], [[0, 1, 0.50]]), bald2: elips([0.170, 0.800, -0.705], [0.040, 0.120, 0.046], [[0, 1, 0.20]]), asil: cizgi([[0.158, 0.80, -0.795], [0.147, 0.70, -0.842], [0.142, 0.632, -0.868]], [0.022, 0.0145, 0.0205]), asilO: elips([0.196, 0.705, -0.798], [0.026, 0.066, 0.016], [[0, 1, 0.42]]), asilI: elips([0.102, 0.705, -0.798], [0.026, 0.066, 0.016], [[0, 1, 0.42]]),
  hockD: elips([0.180, 0.572, -0.798], [0.014, 0.034, 0.028]), hockI: elips([0.101, 0.572, -0.798], [0.014, 0.034, 0.028]), kirisA: rkoni([0.137, 0.46, -0.846], [0.135, 0.24, -0.838], 0.0130, 0.0135), olukA: kapsul([0.169, 0.45, -0.825], [0.167, 0.24, -0.821], 0.0040), olukB: kapsul([0.104, 0.45, -0.825], [0.103, 0.24, -0.821], 0.0040), topA: kure([0.135, 0.211, -0.829], 0.0230),
};
// ---------- Baş ----------
const basP = dilim([[-0.03, 0.070, -0.085, 0.050, 0, 2], [0, 0.085, -0.110, 0.062, 0, 2.1], [0.04, 0.097, -0.135, 0.074, -0.05, 2.2], [0.08, 0.103, -0.152, 0.083, -0.10, 2.3], [0.12, 0.105, -0.160, 0.087, -0.12, 2.4], [0.16, 0.102, -0.160, 0.085, -0.12, 2.4], [0.20, 0.096, -0.152, 0.079, -0.12, 2.4],
  [0.25, 0.086, -0.134, 0.069, -0.10, 2.4], [0.30, 0.075, -0.112, 0.059, -0.08, 2.4], [0.35, 0.065, -0.094, 0.051, -0.04, 2.4], [0.40, 0.057, -0.083, 0.046, 0, 2.3], [0.45, 0.050, -0.077, 0.046, 0, 2.2], [0.50, 0.044, -0.074, 0.049, 0, 2.2], [0.54, 0.035, -0.070, 0.050, 0, 2.2], [0.575, 0.020, -0.058, 0.045, 0, 2.1], [0.602, 0.000, -0.040, 0.032, 0, 2]]
  .map(([u, t, b, w, k, p]) => ({ T: H(u, t).slice(1), B: H(u, b).slice(1), w, k, p })), { yuvarlak: 0.022 });
const GOZ = H(0.146, 0.044, 0.0795), GR = 0.0225, gN = hYon(0.93, 0.10, 0.26), gE = V.n(V.c(hYon(0, 1, 0.10), V.s(gN, V.d(hYon(0, 1, 0.10), gN)))), gG = V.x(gN, gE);      // göz: bakış, yatay, dikey
const KUL = { k: H(-0.008, 0.074, 0.044), e: V.n([0.26, 0.93, 0.18]), o: [0.62, 0, 0.80] }, kul = kulak(KUL.k, KUL.e, KUL.o, 0.152, 0.0345);
const bs = {
  tepe: eB(-0.022, 0.064, 0, [0.046, 0.046, 0.030]), orb: eB(0.136, 0.048, 0.079, [0.023, 0.044, 0.037]), sirtG: cizgi([H(0.086, 0.078, 0.072), H(0.124, 0.085, 0.087), H(0.172, 0.067, 0.088)], [0.0105, 0.0125, 0.0095]), cukur: eB(0.078, 0.060, 0.098, [0.014, 0.024, 0.020]),
  kapak: kure(GOZ, GR + 0.0044), acik: elips(V.t(GOZ, V.s(gN, 0.014)), [0.0122, 0.0205, 0.030], [gE, gN]), yanak: eB(0.135, -0.074, 0.056, [0.036, 0.096, 0.086]), krest: cizgi([H(0.190, 0.022, 0.087), H(0.26, 0.009, 0.074), H(0.335, -0.004, 0.057)], [0.0080, 0.0070, 0.0045]),
  burunK: cizgi([H(0.20, 0.084, 0.038), H(0.34, 0.063, 0.027), H(0.46, 0.046, 0.019)], [0.013, 0.010, 0.008]), oy: eB(0.335, 0.032, 0.072, [0.022, 0.085, 0.017]), ceneK: cizgi([H(0.10, -0.150, 0.043), H(0.24, -0.127, 0.038), H(0.40, -0.076, 0.022)], [0.016, 0.014, 0.012]),
  delikD: eB(0.550, 0.012, 0.039, [0.0195, 0.034, 0.028]), delik: (() => { const a = cizgi([H(0.568, 0.024, 0.043), H(0.552, 0.013, 0.057), H(0.532, -0.003, 0.061)], [0.0060, 0.0100, 0.0058]), b = rkoni(H(0.550, 0.010, 0.058), H(0.500, 0.012, 0.030), 0.0100, 0.0050); return (x, y, z) => smin(a(x, y, z), b(x, y, z), 0.006); })(),
  ust: eB(0.572, -0.003, 0, [0.043, 0.030, 0.026]), alt: eB(0.566, -0.046, 0, [0.033, 0.030, 0.0145]), cen: eB(0.536, -0.068, 0, [0.029, 0.032, 0.019]), agiz: cizgi([H(0.606, -0.024, 0), H(0.592, -0.028, 0.024), H(0.562, -0.034, 0.041), H(0.515, -0.041, 0.050), H(0.472, -0.046, 0.051)], [0.0026, 0.0026, 0.0028, 0.0028, 0.0034], 0),
  damar: cizgi([H(0.27, -0.090, 0.066), H(0.32, -0.040, 0.0605), H(0.37, 0.004, 0.053), H(0.40, 0.026, 0.045)], [0.0022, 0.0023, 0.0022, 0.0018]),
};
function basAlan(x, y, z) {
  let d = basP(x, y, z); d = smin(d, bs.tepe(x, y, z), 0.030); d = smin(d, bs.yanak(x, y, z), 0.020); d = smin(d, bs.ceneK(x, y, z), 0.022); d = smin(d, bs.orb(x, y, z), 0.030); d = smin(d, bs.burunK(x, y, z), 0.022); d = smax(d, -bs.oy(x, y, z), 0.024); d = smin(d, bs.krest(x, y, z), 0.028); d = smin(d, bs.sirtG(x, y, z), 0.018); d = smax(d, -bs.cukur(x, y, z), 0.030);
  d = smin(d, bs.damar(x, y, z), 0.014); d = smin(d, bs.ust(x, y, z), 0.020); d = smin(d, bs.cen(x, y, z), 0.018); d = smin(d, bs.alt(x, y, z), 0.012); d = smin(d, bs.delikD(x, y, z), 0.016); d = smax(d, -bs.delik(x, y, z), 0.006); d = smax(d, -bs.agiz(x, y, z), 0.007);
  d = smin(d, bs.kapak(x, y, z), 0.010); d = smax(d, -bs.acik(x, y, z), 0.0030); d = smin(d, kul.f(x, y, z), 0.012); return d;
}
const boyunK = { bra: cizgi([[0.056, 1.655, 1.000], [0.086, 1.520, 0.905], [0.118, 1.380, 0.808], [0.150, 1.190, 0.690]], [0.022, 0.030, 0.040, 0.046]), jug: cizgi([[0.062, 1.590, 1.005], [0.086, 1.440, 0.945], [0.104, 1.290, 0.885]], [0.010, 0.012, 0.012]), nef: cizgi([[0, 1.600, 0.980], [0, 1.420, 0.915], [0, 1.220, 0.832]], [0.030, 0.034, 0.040]), spl: elips([0.052, 1.640, 0.880], [0.040, 0.200, 0.060], [[0, 0.66, 0.75]]) };

const kuyrukK = cizgi([[0, 1.420, -0.775], [0, 1.385, -0.862], [0, 1.270, -0.915], [0, 1.090, -0.930]], [0.044, 0.034, 0.024, 0.010], 0.01);
function at(x0, y, z) {
  const x = Math.abs(x0); let d = govdeP(x, y, z);
  if (z > -0.10) { d = smin(d, kas.sirt(x, y, z), 0.05); d = smin(d, kas.kurek(x, y, z), 0.050); d = smin(d, kas.tri(x, y, z), 0.038); d = smin(d, kas.kurekS(x, y, z), 0.050); d = smin(d, kas.gogus(x, y, z), 0.048); d = smin(d, kas.gogus2(x, y, z), 0.050); }
  if (z < 0.05) { d = smin(d, kas.sagri(x, y, z), 0.055); d = smin(d, kas.kalca(x, y, z), 0.060); d = smin(d, kas.arka(x, y, z), 0.045); d = smin(d, kas.otur(x, y, z), 0.045); d = smin(d, kas.on(x, y, z), 0.070); d = smin(d, kas.dizk(x, y, z), 0.050); d = smax(d, -kas.bosluk(x, y, z), 0.09); }
  if (z > 0.18 && y > 0.80) { let n = boyunP(x, y, z); n = smin(n, boyunK.bra(x, y, z), 0.050); n = smin(n, boyunK.spl(x, y, z), 0.045); n = smin(n, boyunK.nef(x, y, z), 0.040); n = smax(n, -boyunK.jug(x, y, z), 0.030); d = smin(d, n, 0.075); }
  if (z > -0.10) d = smin(d, kas.omuz(x, y, z), 0.034);
  if (y < 1.20 && z > 0.05 && z < 0.85) {
    let b = onP(x, y, z); b = smin(b, bk.on1(x, y, z), 0.026); b = smin(b, bk.on2(x, y, z), 0.026); b = smin(b, bk.dirsek(x, y, z), 0.026); d = smin(d, b, 0.036);
    if (y < 0.68) { d = smin(d, bk.dizO(x, y, z), 0.014); d = smin(d, bk.dizA(x, y, z), 0.014); d = smin(d, bk.kirisO(x, y, z), 0.010); d = smin(d, bk.topO(x, y, z), 0.014); d = smax(d, -bk.olukO(x, y, z), 0.012); d = smax(d, -bk.olukI(x, y, z), 0.012); d = smin(d, toyP[0](x, y, z), 0.007); }
  }
  if (y < 1.25 && z < -0.12) {
    let b = arkaP(x, y, z); b = smin(b, bk.bald(x, y, z), 0.028); b = smin(b, bk.bald2(x, y, z), 0.028); d = smin(d, b, 0.040);
    if (y < 1.0) { d = smin(d, bk.asil(x, y, z), 0.016); d = smax(d, -bk.asilO(x, y, z), 0.020); d = smax(d, -bk.asilI(x, y, z), 0.020); d = smin(d, bk.hockD(x, y, z), 0.018); d = smin(d, bk.hockI(x, y, z), 0.018); d = smin(d, bk.kirisA(x, y, z), 0.010); d = smin(d, bk.topA(x, y, z), 0.014); d = smax(d, -bk.olukA(x, y, z), 0.012); d = smax(d, -bk.olukB(x, y, z), 0.012); d = smin(d, toyP[1](x, y, z), 0.007); }
  }
  if (z < -0.60 && y > 0.95) d = smin(d, kuyrukK(x, y, z), 0.030);
  if (z > 0.72 && y > 1.05) d = smin(d, basAlan(x, y, z), 0.022);
  return d;
}

// ---------- Kemik ağırlıkları ----------
const J = { govde: [0, 1.22, -0.50], bel: [0, 1.30, -0.26], gogus: [0, 1.28, 0.10], boyun1: [0, 1.27, 0.60], boyun2: [0, 1.46, 0.80], boyun3: [0, 1.62, 0.955], bas: [0, ...JB], cene: H(0.085, -0.02), kulakL: KUL.k, kapakL: GOZ,
  kolL: [0.11, 1.42, 0.42], onkolL: [0.165, 0.90, 0.345], elL: [0.151, 0.465, 0.430], bilekL: [0.146, 0.205, 0.425], toynakL: [0.146, 0.062, 0.495], uylukL: [0.12, 1.19, -0.56], baldirL: [0.19, 0.93, -0.42], incikL: [0.142, 0.575, -0.80], topukL: [0.135, 0.207, -0.797], tabanL: [0.135, 0.060, -0.715],
  kuyruk1: [0, 1.415, -0.80], kuyruk2: [0, 1.25, -0.922], kuyruk3: [0, 1.00, -0.945], kuyruk4: [0, 0.75, -0.94] };
const duzlem = (y, z, j, n) => (y - j[1]) * n[0] + (z - j[2]) * n[1];
function kuyrukW(y) { const a = yumusak(1.37, 1.16, y), b = yumusak(1.12, 0.92, y), c = yumusak(0.86, 0.66, y); return { kuyruk1: 1 - a, kuyruk2: a * (1 - b), kuyruk3: a * b * (1 - c), kuyruk4: a * b * c }; }
function agirlik(p) {
  const [x0, y, z] = p, s = x0 >= 0 ? 'L' : 'R', x = Math.abs(x0), w = {}, ek = (k, v) => { if (v > 0.002) w[k] = (w[k] || 0) + v; };
  const [u, v] = hUV(y, z), hb = yumusak(-0.05, 0.05, u + 0.4545 * v) * yumusak(-0.30, -0.22, v) * yumusak(-0.35, -0.15, u);
  if (hb > 0) {
    const kl = yumusak(0.010, 0.040, V.d(V.c([x, y, z], KUL.k), KUL.e)) * yumusak(0.050, 0.036, V.l(V.c([x, y, z], V.t(KUL.k, V.s(KUL.e, kis(V.d(V.c([x, y, z], KUL.k), KUL.e), 0, 0.2))))));
    const q = V.c([x, y, z], GOZ), ru = V.l(q), kp = yumusak(0.0365, 0.0275, ru) * yumusak(-0.0045, 0.0015, V.d(q, gG)) * yumusak(-0.002, 0.010, V.d(q, gN));
    const agz = -0.026 - 0.020 * kis((0.60 - u) / 0.13, 0, 1) - 0.05 * yumusak(0.47, 0.25, u), cn = yumusak(0.006, -0.008, v - agz) * yumusak(0.09, 0.20, u);
    ek('kulak' + s, hb * kl); ek('kapak' + s, hb * (1 - kl) * kp); ek('cene', hb * (1 - kl) * (1 - kp) * cn); ek('bas', hb * (1 - kl) * (1 - kp) * (1 - cn));
  }
  const kalan = 1 - hb; if (kalan > 0.002) {
    const t = z > 0.35 && y > 0.95 ? boyunP.param(y, z) : 0, n1 = yumusak(0.5, 2.5, t), n2 = yumusak(2.3, 4.0, t), n3 = yumusak(4.0, 5.6, t), ba = n1 * kalan;
    ek('boyun1', ba * (1 - n2)); ek('boyun2', ba * n2 * (1 - n3)); ek('boyun3', ba * n2 * n3); const g = kalan - ba;
    if (g > 0.002) {
      const pen = y < 0.86 ? 1 : yumusak(0.13, 0.27, z) * yumusak(0.84, 0.66, z), L = z > 0 ? yumusak(0.02, 0.11, x) * yumusak(1.38, 0.98, y) * pen : 0, D = z < -0.1 ? yumusak(0.015, 0.10, x) * yumusak(1.38, 1.02, y) * (y < 0.86 ? 1 : yumusak(-0.20, -0.38, z)) : 0; let kl = g;
      if (L > 0) { const a = yumusak(0.975, 0.835, y + (z - 0.42) * 0.18), b = yumusak(0.508, 0.426, y), c = yumusak(0.236, 0.176, y), t2 = yumusak(0.012, -0.004, y - tacY[0](z)), q = g * L; kl -= q; ek('kol' + s, q * (1 - a)); ek('onkol' + s, q * a * (1 - b)); ek('el' + s, q * a * b * (1 - c)); ek('bilek' + s, q * a * b * c * (1 - t2)); ek('toynak' + s, q * a * b * c * t2); }
      if (D > 0) { const a = yumusak(-0.10, 0.085, duzlem(y, z, J.baldirL, [-0.988, -0.152])), b = yumusak(-0.055, 0.048, duzlem(y, z, J.incikL, [-0.921, -0.389])), c = yumusak(0.238, 0.180, y), t2 = yumusak(0.012, -0.004, y - tacY[1](z)), q = g * D; kl -= q; ek('uyluk' + s, q * (1 - a)); ek('baldir' + s, q * a * (1 - b)); ek('incik' + s, q * a * b * (1 - c)); ek('topuk' + s, q * a * b * c * (1 - t2)); ek('taban' + s, q * a * b * c * t2); }
      if (kl > 0.002) {
        const kd = z < -0.80 && y > 0.95 ? yumusak(0.030, 0.0, kuyrukK(x, y, z)) * yumusak(-0.80, -0.87, z) : 0; if (kd > 0) Object.entries(kuyrukW(y)).forEach(([k, v]) => ek(k, kl * kd * v)); kl *= 1 - kd;
        const a = yumusak(-0.48, -0.20, z), b = yumusak(-0.12, 0.18, z); ek('govde', kl * (1 - a)); ek('bel', kl * a * (1 - b)); ek('gogus', kl * a * b);
      }
    }
  }
  return O.say(w, KNO);
}

// ---------- Renk maskeleri: [nokta (koyu bölge), ak (beyaz işaret), tür] ; uv: [toynak, çıplak deri] ----------
function maske([x0, y, z]) {
  const x = Math.abs(x0), [u, v] = hUV(y, z); let nk = z > 0 ? yumusak(0.66, 0.40, y) : yumusak(0.76, 0.46, y), ak = 0;
  if (z > 0.80 && y > 1.10) { nk = Math.max(yumusak(0.40, 0.56, u) * 0.85, 0.75 * yumusak(0.09, 0.165, V.d(V.c([x, y, z], KUL.k), KUL.e)) * (y > 1.80 ? 1 : 0)); const on = yumusak(-0.01, 0.03, v - 0.02 + 0.06 * (u - 0.3)); ak = on * Math.max(kis(1 - Math.hypot(x / 0.055, (u - 0.085) / 0.075), 0, 1), 0.85 * kis(1 - x / 0.050, 0, 1) * yumusak(0.02, 0.10, u) * yumusak(0.62, 0.50, u)); }
  else if (y < 0.60) { const kt = z > 0 ? (x0 > 0 ? 0.42 : 0.06) : (x0 > 0 ? 1.0 : 0.74); ak = kt * yumusak(0.50, 0.06, y); }
  return [Math.round(nk * 255), Math.round(kis(ak, 0, 1) * 255), 0];
}
function uvm([x0, y, z]) {
  const x = Math.abs(x0); let ty = 0, dr = 0; if (y < 0.12) ty = yumusak(0.004, -0.0015, y - tacY[z > 0 ? 0 : 1](z));
  if (z > 0.95 && y > 1.1) { const de = bs.delik(x, y, z), q = V.c([x, y, z], GOZ); dr = Math.max(yumusak(0.010, 0.001, de), 0.85 * yumusak(0.009, 0.002, bs.agiz(x, y, z)), yumusak(0.0065, 0.001, bs.acik(x, y, z)) * (V.l(q) < 0.035 ? 1 : 0)); }
  return [ty, dr];
}

// ---------- Yele, perçem, kuyruk ----------
function killar(h, az) {
  const r = O.rastgele(az ? 5 : 3), T = [], dus = (p, L, n, yon, uz) => { const yol = [p], nr = [V.n(O.egim(at, ...p, 0.004))]; for (let i = 1; i <= n; i++) { const g = V.n(O.egim(at, ...p, 0.004)); let d = V.c(yon, V.s(g, V.d(yon, g))); d = V.l(d) < 0.05 ? [Math.sign(yon[0]) || 1, 0, 0] : V.n(d); p = V.t(p, V.s(d, L / n)); p = O.yakinlas(at, p, uz(i / n), 3); yol.push(p); nr.push(V.n(O.egim(at, ...p, 0.004))); } return [yol, nr]; };
  const kat2 = az === 2 ? [[10, 0.15, 3]] : az ? [[22, 0.085, 4]] : [[50, 0.050, 6], [58, 0.044, 6]];
  kat2.forEach(([N, en, sg], q) => { for (let i = 0; i < N; i++) {
    const t = 1.35 + 5.55 * (i + 0.5 + (r() - 0.5) * 0.7) / N, c = boyunP.ust(t), yan = az || r() < 0.86 ? -1 : 1, orta = Math.sin(Math.PI * kis((t - 1.0) / 6.4, 0, 1)), L = (0.17 + 0.23 * orta) * (0.75 + r() * 0.45) * (yan > 0 ? 0.55 : 1), p0 = O.yakinlas(at, V.t(c, [yan * -0.010, 0.01, 0]), 0.004), uz = 0.008 + q * 0.010 + r() * 0.006;
    const [yol, nr] = dus(p0, L, sg, [yan * 0.42, -1, -0.10 + (r() - 0.5) * 0.35], k => uz * Math.min(1, 0.4 + k * 1.6)), wk = agirlik(p0), gn = yol.map((_, k) => en * [1, 1.15, 1.1, 0.95, 0.75, 0.42, 0.2][Math.round(k / sg * 6)]); T.push(...O.tutam(h, yol, gn, nr, { agirlik: wk, rnd: r(), ton: q ? 160 : 90, golge: k => (q ? 0.85 : 0.62) + 0.15 * k }));
  } });
  const nP = az === 2 ? 2 : az ? 5 : 15; for (let i = 0; i < nP; i++) { const x = (r() - 0.5) * 0.050, p0 = O.yakinlas(at, H(-0.012, 0.10, x), 0.006), [yol, nr] = dus(p0, 0.15 + r() * 0.10, az ? 3 : 5, V.t(A, [(r() - 0.5) * 0.6 + x * 6, 0, 0]), k => 0.010 + 0.006 * r()), wk = O.say({ bas: 1 }, KNO); T.push(...O.tutam(h, yol, yol.map((_, k) => (az ? 0.05 : 0.026) * (1.1 - k / yol.length * 0.8)), nr, { agirlik: wk, rnd: r(), ton: 140 })); }
  // kuyruk: kök boyunca çıkan uzun teller, ortada dolgun, uçta incelir
  const nK = az === 2 ? 8 : az ? 20 : 78, dk = [[1.412, -0.802], [1.392, -0.862], [1.335, -0.905], [1.24, -0.928], [1.12, -0.935]]; for (let i = 0; i < nK; i++) {
    const s = Math.pow(r(), 0.8) * 3.99, k = Math.floor(s), f = s - k, y0 = dk[k][0] + (dk[k + 1][0] - dk[k][0]) * f, z0 = dk[k][1] + (dk[k + 1][1] - dk[k][1]) * f, a = i * 2.39996 + r() * 0.5, q = Math.sqrt(r()) * 0.35 + 0.65, ox = Math.cos(a) * q, oz = Math.sin(a) * q, son = 0.30 + 0.30 * r() + 0.10 * (1 - q), sg = az ? 5 : 8, yol = [], nr = [], gn = [];
    for (let j = 0; j <= sg; j++) { const t = j / sg, y = y0 + (son - y0) * Math.pow(t, 1.15), kal = kis((1.40 - y) / 0.35, 0.25, 1) * (y > 0.8 ? 1 : 0.35 + 0.65 * yumusak(0.36, 0.80, y)), ez = -0.945 + 0.03 * yumusak(1.0, 0.45, y) + 0.06 * yumusak(1.20, 1.42, y); const bas = 1 - Math.pow(1 - t, 3); yol.push([ox * 0.082 * kal * (0.30 + 0.70 * bas) + Math.sin(t * 5 + i) * 0.010 * t, y, z0 + (ez + oz * 0.068 * kal - z0) * bas]); nr.push([ox, 0.12, oz - 0.25]); gn.push((az === 2 ? 0.11 : az ? 0.075 : 0.038) * [0.7, 1, 1.15, 1.2, 1.1, 0.9, 0.7, 0.5, 0.25][Math.round(t * 8)]); }
    T.push(...O.tutam(h, yol, gn, nr, { agirlik: p => O.say(kuyrukW(p[1]), KNO), rnd: r(), ton: 90 + q * 80, golge: k => 0.55 + 0.4 * q })); }
  return T;
}

// ---------- Hazırla ----------
const kes = (y, z) => (y - 1.64) * 0.55 + (z - 0.955) * 0.83;      // baş ve gövde ayrı incelikte örülür, bu düzlemde birleşir
function yap() {
  const hz = process.env.HIZLI ? 1.6 : 1, h = O.bos(), ek = { maske, uv: uvm, agirlik };
  const g = O.yont(at, [[-0.36, -0.01, -1.02], [0.36, 1.92, 1.30]], 0.0105 * hz, 7800, { ayikla: c => kes(c[1], c[2]) < 0.014, agirlik: (x, y, z) => (y < 0.12 ? 3.0 : y < 0.62 ? 2.2 : 1) });
  const b = O.yont(at, [[-0.19, 1.24, 0.80], [0.19, 2.06, 1.55]], 0.0044 * hz, 5000, { eps: 0.0014, ao: [0.006, 0.015, 0.035, 0.08], ayikla: c => kes(c[1], c[2]) > -0.004, agirlik: (x, y, z) => { const ax = Math.abs(x), q = V.l(V.c([ax, y, z], GOZ)), [u, v] = hUV(y, z); return q < 0.042 ? 14 : u > 0.49 ? 5 : y > 1.84 ? 3 : 1; } });
  const Ig = O.kat(h, g, ek), Ib = O.kat(h, b, ek); let Iz = [];
  [1, -1].forEach(s => { const a = O.gozAg([GOZ[0] * s, GOZ[1], GOZ[2]], [gN[0] * s, gN[1], gN[2]], [gE[0] * s, gE[1], gE[2]], GR, { iris: 1.12, bebek: [0.50, 0.20], halka: 6, dilim: 12 }); Iz.push(...O.kat(h, a, { maske: (p, i) => [...a.M[i], 80], agirlik: () => O.say({ bas: 1 }, KNO) })); });
  const K0 = killar(h, 0), K1 = killar(h, 1), K2 = killar(h, 2);
  O.paketle('at', h, [[...Ig, ...Ib, ...Iz, ...K0], [...O.seyrek(h, Ig, 1500), ...O.seyrek(h, Ib, 950), ...O.seyrek(h, Iz, 60), ...K1], [...O.seyrek(h, Ig, 430), ...O.seyrek(h, Ib, 200), ...K2]]);
}
const iskelet = { J, goz: { e: gE, n: gN } };
module.exports = { yap, at, agirlik, iskelet, H, hUV, hYon, A, B, J, GOZ, boyunP, KNO };
