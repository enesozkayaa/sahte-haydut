// =============================================================
// 11 KASABA TİPİ: hangi parçalar, hangi renk/doku/desen, hangi vücut ölçüsü
// Malzeme: { r: renk, d: doku katmanı, s: desen, p: pürüz çarpanı }  (karakter.js'teki gölgelendiriciyle aynı numaralar)
// =============================================================
const DOKU = { kumas: 0, kot: 1, orgu: 2, deri: 3, sac: 4, ten: 5, metal: 6, ahsap: 7, hasir: 8, kece: 9, yun: 10 };
const DESEN = { duz: 0, gomlek: 1, kareli: 2, kot: 3, yelek: 4, brokar: 5, cizgili: 6, deri: 7, hasir: 8, sac: 9, ten: 10, goz: 11, metal: 12, dantel: 13, cubbe: 14, sacak: 15, alev: 16, cam: 17, entari: 18, sal: 19, etiket: 20, tuy: 21, saten: 22, cicekli: 23, firfir: 24, korse: 25, bandana: 26, sarik: 27, tulum: 28 };
const M = (r, d, s = 'duz', p = 1) => ({ r, d: DOKU[d], s: DESEN[s], p });
const ten = r => M(r, 'ten', 'ten'), sac = r => M(r, 'sac', 'sac', 0.85), metal = (r, p = 1) => M(r, 'metal', 'metal', p), deri = (r, p = 1) => M(r, 'deri', 'deri', p), GOZ = M('#ffffff', 'ten', 'goz');
const pirinc = metal('#b98d3c', 0.8), celik = metal('#a9a79f', 0.9);
// ek: { az: 1 → orta uzaklıkta çizilmez, 2 → yalnız uzakta çizilmez }
const TIP = [
  { ad: 'Kovboy', boy: 1.00, okce: [0.032, 0.024], olcu: {}, parca: [
    ['bas0', { ten: ten('#d39b74') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#cf9670') }, 0], ['sac_kisa', { ana: sac('#4b301d') }, 1], ['biyik_orta', { ana: sac('#5a3a22') }, 3],
    ['gomlek', { ana: M('#a8452f', 'kumas', 'gomlek') }, 1], ['yaka_acik', { ana: M('#a8452f', 'kumas') }, 2], ['yelek_acik', { ana: deri('#5f3c24') }, 3], ['bandana', { ana: M('#a01f2a', 'kumas', 'bandana') }, 4],
    ['kot', { ana: M('#3e5272', 'kot', 'kot') }, 2], ['kemer', { ana: deri('#3a2214', 0.8), metal: pirinc }, 4], ['cizme', { ana: deri('#5e381f', 0.75), taban: deri('#2a1a10') }, 1], ['mahmuz', { ana: celik }, 2, { az: 1 }],
    ['sapka_kovboy', { ana: M('#b08f5c', 'kece'), bant: deri('#4a2c18'), metal: pirinc }, 5]] },
  { ad: 'Barmen', boy: 1.00, okce: [0.026, 0.018], olcu: { gov: [1.10, 1.10], omuz: 1.05, kol: 1.10, on: 1.06, bacak: 1.08, boyun: 1.10, bas: 1.02, gobek: 0.040 }, parca: [
    ['bas1', { ten: ten('#d9a27c') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#d59d78') }, 0], ['sac_yan', { ana: sac('#2c1c12') }, 1], ['biyik_pala', { ana: sac('#2a1a10') }, 3],
    ['gomlek', { ana: M('#e6e3da', 'kumas', 'gomlek') }, 1], ['yaka_dik', { ana: M('#eceae2', 'kumas') }, 3], ['kol_lastigi', { ana: M('#2b2227', 'orgu') }, 3], ['yelek_kapali', { ana: M('#26262c', 'yun', 'yelek') }, 3], ['papyon', { ana: M('#141417', 'kumas', 'saten') }, 5],
    ['pant', { ana: M('#25252a', 'yun') }, 2], ['onluk_bel', { ana: M('#e8e4d8', 'kumas') }, 5], ['ayakkabi', { ana: deri('#1a1512', 0.55), taban: deri('#120e0b') }, 1]] },
  { ad: 'Saloon Kızı', boy: 0.95, okce: [0.026, 0.018], kadin: 1, olcu: { gov: [0.92, 0.94], omuz: 0.84, kol: 0.80, on: 0.80, el: 0.87, bacak: 0.92, baldir: 0.86, boyun: 0.84, bas: 0.955, ayak: 0.90 }, etek: [1.02, 0.52, 0.05], parca: [
    ['bas2', { ten: ten('#e8bf9f') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['eldiven', { ana: M('#1b1317', 'kumas', 'saten') }, 1], ['sac_topuz', { ana: sac('#74301c') }, 2], ['tuy', { ana: M('#e9cd76', 'kumas', 'tuy') }, 3],
    ['korse', { ana: M('#a51d33', 'kumas', 'korse'), dantel: M('#17100f', 'kumas', 'dantel') }, 2], ['gerdanlik', { ana: M('#140e10', 'kumas', 'saten'), metal: pirinc }, 3, { az: 2 }], ['etek_saloon', { ana: M('#a51d33', 'kumas', 'firfir'), ic: M('#2b1218', 'kumas'), firfir: M('#8d1a2d', 'kumas', 'firfir') }, 3], ['pant', { ana: M('#e6dfd2', 'kumas') }, 0], ['ayakkabi', { ana: deri('#1d1412', 0.6), taban: deri('#120e0b') }, 1]] },
  { ad: 'Madenci', boy: 0.99, okce: [0.030, 0.014], olcu: { gov: [1.01, 1.02], kol: 1.04, on: 1.04 }, parca: [
    ['bas3', { ten: ten('#bd8763') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#b98360') }, 0], ['sac_kisa', { ana: sac('#a8a49a') }, 1], ['sakal_uzun', { ana: sac('#b3afa4') }, 2], ['biyik_orta', { ana: sac('#b3afa4') }, 3],
    ['gomlek', { ana: M('#72757a', 'kumas', 'gomlek') }, 1], ['yaka_acik', { ana: M('#72757a', 'kumas') }, 2], ['aski', { ana: deri('#54351f') }, 3],
    ['pant', { ana: M('#48648f', 'kot', 'kot') }, 2], ['kemer_ince', { ana: deri('#33200f') }, 3], ['bot', { ana: deri('#3d2b1e'), taban: deri('#1c140d'), bag: M('#8a7a5a', 'kumas') }, 1, { azMal: { bag: 1 } }],
    ['sapka_maden', { ana: M('#65482f', 'kece'), bant: deri('#33200f'), metal: metal('#a5894a', 1.2), mum: M('#e8dcc0', 'ten', 'duz', 0.6), alev: M('#ffb040', 'ten', 'alev') }, 5]] },
  { ad: 'İmam', boy: 1.04, okce: [0.026, 0.018], olcu: { gov: [1.00, 1.00] }, etek: [1.00, 0.52, 0.09], parca: [
    ['bas4', { ten: ten('#d8a984') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#d5a581') }, 0], ['sac_kisa', { ana: sac('#3a2c20') }, 1], ['sakal_top', { ana: sac('#3a2c20') }, 2], ['biyik_orta', { ana: sac('#3a2c20') }, 3],
    ['gomlek', { ana: M('#ece8dc', 'kumas', 'duz') }, 1], ['yaka_dik', { ana: M('#efece2', 'kumas') }, 4], ['entari', { ana: M('#ece8dc', 'kumas', 'entari') }, 2], ['cubbe', { ana: M('#1d2947', 'yun', 'cubbe') }, 4], ['pant', { ana: M('#dcd6c8', 'kumas') }, 0], ['ayakkabi', { ana: deri('#241b14', 0.7), taban: deri('#14100c') }, 1],
    ['sarik', { ana: M('#f1efe6', 'kumas', 'sarik'), kavuk: M('#7c1c1e', 'kece') }, 5]] },
  { ad: 'Doktor', boy: 1.00, okce: [0.026, 0.018], olcu: { gov: [0.97, 0.97], kol: 0.96, on: 0.96 }, etek: [1.00, 0.55, 0.50], parca: [
    ['bas5', { ten: ten('#ddb08c') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#dbad8a') }, 0], ['sac_arkaya', { ana: sac('#6a5138') }, 1], ['biyik_orta', { ana: sac('#7c5f41') }, 3], ['gozluk', { metal: metal('#c9b069', 0.7) }, 4, { az: 2 }],
    ['gomlek', { ana: M('#e8e5dc', 'kumas', 'gomlek') }, 1], ['yaka_dik', { ana: M('#eeebe3', 'kumas') }, 3], ['fular', { ana: M('#2b3040', 'kumas', 'saten'), metal: pirinc }, 4], ['yelek_kapali', { ana: M('#3d4048', 'yun', 'yelek') }, 3], ['kostek', { ana: pirinc }, 4, { az: 1 }],
    ['redingot', { ana: M('#595c64', 'yun'), klapa: M('#50535b', 'yun'), dugme: M('#1c1c1f', 'deri') }, 5, { azMal: { dugme: 1 } }], ['pant', { ana: M('#45474d', 'yun', 'cizgili') }, 2], ['ayakkabi', { ana: deri('#191512', 0.5), taban: deri('#120e0b') }, 1],
    ['sapka_melon', { ana: M('#18181b', 'kece', 'duz', 0.85), bant: M('#0e0e10', 'kumas', 'saten') }, 5], ['canta', { ana: deri('#43291a', 0.7), metal: pirinc }, 1]] },
  { ad: 'Çiftçi', boy: 1.00, okce: [0.030, 0.014], olcu: { gov: [1.02, 1.02], kol: 1.05, on: 1.05 }, parca: [
    ['bas6', { ten: ten('#c58a60') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#c1865d') }, 0], ['sac_kisa', { ana: sac('#7b5a34') }, 1],
    ['gomlek', { ana: M('#4e7f3e', 'kumas', 'kareli') }, 1], ['yaka_acik', { ana: M('#4e7f3e', 'kumas', 'kareli') }, 2], ['pant', { ana: M('#815833', 'kot', 'kot') }, 2], ['tulum_on', { ana: M('#815833', 'kot', 'tulum'), metal: pirinc }, 3],
    ['bot', { ana: deri('#5b3e25'), taban: deri('#24180e'), bag: M('#8a7a5a', 'kumas') }, 1, { azMal: { bag: 1 } }], ['sapka_hasir', { ana: M('#d3b76d', 'hasir', 'hasir'), siper: M('#d3b76d', 'hasir', 'hasir'), bant: M('#6f3a26', 'kumas') }, 5]] },
  { ad: 'Demirci', boy: 1.05, okce: [0.030, 0.014], olcu: { gov: [1.12, 1.12], omuz: 1.10, kol: 1.26, on: 1.22, el: 1.08, bacak: 1.10, baldir: 1.08, boyun: 1.18, bas: 1.00, gobek: 0.012 }, parca: [
    ['bas7', { ten: ten('#b27c58') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el_kol', { ten: ten('#ae7955') }, 0], ['sakal_gur', { ana: sac('#1a130e') }, 2], ['biyik_orta', { ana: sac('#1a130e') }, 3],
    ['gomlek_kisa', { ana: M('#8d8069', 'kumas', 'gomlek') }, 1], ['pant', { ana: M('#2b2b2f', 'yun') }, 2], ['onluk_deri', { ana: deri('#603d24'), kayis: deri('#3a2415'), metal: pirinc }, 4], ['bot', { ana: deri('#2b1e15'), taban: deri('#14100b'), bag: M('#55452f', 'kumas') }, 1, { azMal: { bag: 1 } }]] },
  { ad: 'Kumarbaz', boy: 1.01, okce: [0.026, 0.018], olcu: { gov: [0.93, 0.93], omuz: 0.97, kol: 0.92, on: 0.93, bacak: 0.95, boyun: 0.95 }, etek: [1.00, 0.75, 0.70], parca: [
    ['bas8', { ten: ten('#ddae89') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#dbab87') }, 0], ['sac_arkaya', { ana: sac('#1c1613') }, 1], ['biyik_ince', { ana: sac('#1c1613') }, 3],
    ['gomlek', { ana: M('#ece9e2', 'kumas', 'gomlek') }, 1], ['yaka_dik', { ana: M('#f0ede6', 'kumas') }, 3], ['fular', { ana: M('#7c1f35', 'kumas', 'saten'), metal: pirinc }, 4], ['yelek_kapali', { ana: M('#d6caa4', 'kumas', 'brokar') }, 3], ['kostek', { ana: pirinc }, 4, { az: 1 }],
    ['ceket', { ana: M('#57305f', 'yun'), klapa: M('#3b2043', 'kumas', 'saten'), dugme: pirinc }, 5, { azMal: { dugme: 1 } }], ['pant', { ana: M('#3b2145', 'yun', 'cizgili') }, 2], ['ayakkabi', { ana: deri('#151113', 0.45), taban: deri('#100c0a') }, 1],
    ['sapka_kumar', { ana: M('#151517', 'kece', 'duz', 0.9), bant: M('#6b3a78', 'kumas', 'saten') }, 5]] },
  { ad: 'Yaşlı Nine', boy: 0.90, okce: [0.026, 0.018], kadin: 1, olcu: { gov: [0.95, 0.98], omuz: 0.86, kol: 0.84, on: 0.82, el: 0.90, bacak: 0.92, baldir: 0.88, boyun: 0.86, bas: 0.965, ayak: 0.92 }, etek: [1.02, 0.52, 0.05], parca: [
    ['bas9', { ten: ten('#dfb596') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el_kadin', { ten: ten('#dcb193') }, 0], ['sac_nine', { ana: sac('#c4c2bd') }, 1], ['gozluk', { metal: metal('#b3ab95', 0.8) }, 4, { az: 2 }],
    ['gomlek', { ana: M('#8f7fa8', 'kumas', 'cicekli') }, 1], ['yaka_dik', { ana: M('#e6dfd0', 'kumas') }, 3, { az: 2 }], ['etek_nine', { ana: M('#8f7fa8', 'kumas', 'cicekli') }, 2], ['sal', { ana: M('#cdc2ac', 'orgu', 'sal'), sacak: M('#cdc2ac', 'orgu', 'sacak'), metal: pirinc }, 4], ['pant', { ana: M('#e2dccf', 'kumas') }, 0], ['ayakkabi', { ana: deri('#2a201b'), taban: deri('#14100c') }, 1], ['baston', { ana: M('#6a4526', 'ahsap', 'duz', 0.7), uc: deri('#1c1612') }, 1]] },
  { ad: 'Şerif', boy: 1.03, okce: [0.032, 0.024], olcu: { gov: [1.05, 1.04], omuz: 1.04, kol: 1.08, on: 1.06, bacak: 1.04, boyun: 1.06 }, parca: [
    ['bas10', { ten: ten('#c98f67') }, 0], ['gozler', { goz: GOZ }, 0, { az: 2 }], ['el', { ten: ten('#c68c65') }, 0], ['sac_kisa', { ana: sac('#3a2818') }, 1], ['biyik_serif', { ana: sac('#3c2616') }, 3],
    ['gomlek', { ana: M('#bb9c66', 'kumas', 'gomlek') }, 1], ['yaka_acik', { ana: M('#bb9c66', 'kumas') }, 2], ['yelek_acik', { ana: deri('#46291a', 0.9) }, 3], ['yildiz', { ana: metal('#d6d4ce', 0.55) }, 4],
    ['pant_cizme', { ana: M('#3d3126', 'yun') }, 1], ['cizme', { ana: deri('#3f2415', 0.65), taban: deri('#1c120b') }, 2], ['mahmuz', { ana: celik }, 3, { az: 1 }], ['silah_kemeri', { ana: deri('#4c2b17', 0.75), pirinc, metal: metal('#c8c4b8', 0.8) }, 4],
    ['sapka_serif', { ana: M('#241a12', 'kece'), bant: M('#b8923c', 'kumas', 'saten') }, 5], ['silah_uzak', { celik: metal('#5a5d64', 0.8), topuz: metal('#62656c', 0.75), kabza: M('#5a3420', 'ahsap', 'duz', 0.6) }, 1]] },
];
// Ayrı duran eşyalar (elde tutulanlar ve birinci şahıs)
const ESYA = {
  cekic: [['p_cekic', { sap: M('#7a5230', 'ahsap'), celik: metal('#6f7278', 1.1) }]],
  sise: [['p_sise', { cam: M('#1f5a2a', 'ten', 'cam'), etiket: M('#e6dcc0', 'kumas', 'etiket') }]],
  bicak: [['p_bicak', { sap: M('#4a2d1a', 'ahsap', 'duz', 0.7), celik: metal('#c4c6ca', 0.6), pirinc }]],
  supurge: [['p_supurge', { sap: M('#94683a', 'ahsap'), saman: M('#c9ab62', 'hasir', 'duz'), ip: M('#6f3a26', 'kumas') }]],
  bs_sag: [['bs_sag', { ten: ten('#c68c65'), kol: M('#bb9c66', 'kumas', 'duz') }]], bs_sol: [['bs_sol', { ten: ten('#c68c65'), kol: M('#bb9c66', 'kumas', 'duz') }]],
  bs_silah: [['silah', { celik: metal('#565960', 0.75), topuz: metal('#5f6269', 0.7), kabza: M('#5e3822', 'ahsap', 'duz', 0.5) }]],
};
module.exports = { TIP, ESYA, DOKU, DESEN };
