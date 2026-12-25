// =============================================================
// Sahte Haydut - TREN
// 1880'lerin 4-4-0 "American" lokomotifi + kömürlü tender + posta vagonu + iki yolcu vagonu + iki yük vagonu + kuleli frenci vagonu;
// I kesitli raylar, eğri büğrü traversler, kırma taş. Hazır model, resim, ses yok: her parça kodla yontulur.
//   Tren.kur(sahne)   Tren.guncelle(dt, kamera)   Tren.baslat()   Tren.saatAyarla(ad)   Tren.gecisMi()
// Bütün tren malzemesine göre 5 ağdır: her köşe hangi parçaya (kemik) bağlı olduğunu bilir, parçaların yeri her karede ekran kartına yollanır.
// Krank, biyel, kızak gerçek geometriyle döner; tekerler gidilen yol kadar döner (kaymaz). Her şey yalnız baslat()'tan beri geçen
// zamana bağlıdır: bütün oyuncular aynı treni görür. Oynanışa etkisi yoktur (çarpışma yok, sadece manzara).
// =============================================================

const Tren = (() => {
  const T = THREE, PI = Math.PI, IKI = PI * 2, K = Kasaba;
  const { sin, cos, abs, min, max, hypot, floor, atan2, exp, round } = Math;
  const { yer, torna, uzat, boru, kure, rastgele, fbm, geoYap } = Sekil;
  const RZ = K.RAY_Z ?? -78, UC = 405.3, TRV = 0.045, RB = 0.12;      // hat, tünel ağızları (doga.js), travers üstü, ray boyu
  const yum = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
  const setY = x => 0.42 * yum(100, 150, abs(x));      // kasabanın dışında alçak toprak set
  const rayY = x => setY(x) + TRV + RB;
  const BOS = {}, zar = rastgele(1881);

  // ---------- Ölçüler (metre). Lokomotifin orijini: tahrik dingillerinin önü; +x ileri (doğu), +z sağ (kasaba) ----------
  const TR = 0.787, KOL = 0.305, X1 = 1.04, X2 = -1.55, BIYEL = 2.16, SX = 4.42, SZ = 0.965, OA = 0.93, OR = 0.365, BURUN = 7.1;
  const LOK = 1, TK1 = 2, TK2 = 3, YBR = 4, YBL = 5, ABR = 6, ABL = 7, KZR = 8, KZL = 9, VLR = 10, VLL = 11, OBJ = 12, OT1 = 13, OT2 = 14, CAN = 15, VAG = 16;
  // h: yarı boy (kancadan kancaya), b: boji merkezi, a: dingil yarı aralığı, r: teker
  const AR = [
    { ad: 'tender', h: 3.08, b: 1.80, a: 0.72, r: 0.40 }, { ad: 'posta', h: 7.20, b: 4.60, a: 0.92, r: 0.42 },
    { ad: 'yolcu', h: 7.72, b: 5.10, a: 0.92, r: 0.42 }, { ad: 'yolcu', h: 7.72, b: 5.10, a: 0.92, r: 0.42 },
    { ad: 'yuk', h: 5.35, b: 3.70, a: 0.76, r: 0.42 }, { ad: 'yuk', h: 5.35, b: 3.70, a: 0.76, r: 0.42 }, { ad: 'frenci', h: 4.68, b: 2.45, a: 0.74, r: 0.42 },
  ];
  let BOY = 3.12; AR.forEach(a => { BOY += a.h; a.x = -BOY; BOY += a.h; });

  // =============================================================
  // 1) GÖLGELENDİRİCİ: kemik + eskitme (is, toz, pas, yağ, aşınmış kenar)
  // =============================================================
  const KN = VAG + 7 * AR.length, kemikV = new Float32Array(KN * 8), U = { zTrB: { value: kemikV }, zTrGece: { value: 0 }, zTrFar: { value: 0 } };
  for (let i = 0; i < KN; i++) kemikV[i * 8 + 7] = 1;
  const DON = `uniform vec4 zTrB[ ${KN * 2} ];\nvec3 trDon( vec4 q, vec3 v ) { return v + 2.0 * cross( q.xyz, cross( q.xyz, v ) + q.w * v ); }\n`;
  const FBAS = 'varying vec4 vTrM, vTrK; varying vec3 vTrP, vTrN; uniform float zTrGece, zTrFar;\n';
  // aTrM: metal, pürüz/2, gece ışığı, eskime   aTrK: kemik, oyukluk, -, tür (1 yağlı, 2 isli çatı, 3 ateş, 4 kömür, 5 iç mekân, 7 parlak ray, 8 koyu cam, 9 mercek, 10 kırmızı cam)
  function kemikle(sh, sabit) {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aTrM, aTrK; varying vec4 vTrM, vTrK; varying vec3 vTrP, vTrN;\n' + (sabit ? '' : DON))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n\tvTrN = objectNormal;' + (sabit ? '' : '\n\tint trI = int( aTrK.x + 0.5 ) * 2; vec4 trQ = zTrB[ trI + 1 ]; objectNormal = trDon( trQ, objectNormal );'))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvTrP = transformed + aTrK.x * vec3( 1.7, 0.0, 2.3 );' + (sabit ? '' : '\n\ttransformed = trDon( trQ, transformed ) + zTrB[ trI ].xyz;') + '\n\tvTrM = aTrM; vTrK = vec4( transformed.y, aTrK.y / 255.0, aTrK.z, aTrK.w );');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FBAS)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n\treflectedLight.indirectDiffuse *= vTrK.y; reflectedLight.indirectSpecular *= vTrK.y;');
  }
  const ESKIT = tahta => /* glsl */`
{
	float trT = floor( vTrK.w + 0.5 ), trY = vTrK.x, trE = vTrM.w; vec3 trWn = inverseTransformDirection( normal, viewMatrix );
	float trUst = smoothstep( 0.30, 0.92, trWn.y ), trDik = 1.0 - abs( trWn.y ), trIc = step( 4.5, trT ) * step( trT, 5.5 ), trTemiz = step( 6.5, trT ) * step( trT, 7.5 );
	vec4 trG1 = texture2D( zGurultu, vTrP.xz * 0.115 + vTrP.y * vec2( 0.083, 0.061 ) ), trG2 = texture2D( zGurultu, vTrP.xz * 0.71 + vTrP.y * vec2( 0.47, 0.39 ) );
	float trAk = texture2D( zGurultu, vec2( dot( vTrP.xz, vec2( 0.83, 0.61 ) ) * 0.93, vTrP.y * 0.055 + 0.3 ) ).b;
	float trPx = length( fwidth( vTrP ) ), trEg = length( fwidth( vTrN ) ) / max( trPx, 1e-5 ), trKn = smoothstep( 55.0, 180.0, trEg ) * smoothstep( 0.012, 0.003, trPx );
	roughnessFactor *= vTrM.y * 2.0; metalnessFactor = vTrM.x;
	${tahta ? /* glsl */`
	vec3 trTah = mix( vec3( 0.98, 0.84, 0.68 ), vec3( 0.80, 0.78, 0.76 ), trG1.g ) * 0.72;
	float trB = mix( zEk, 1.0, max( trIc, ( 1.0 - trE ) * 0.75 ) ) * ( 1.0 - trKn * trE * smoothstep( 0.36, 0.58, trG2.b ) * 0.85 );
	diffuseColor.rgb = zRenkT.rgb * mix( trTah, vColor * ( 0.80 + 0.40 * trG1.r ), trB );
	` : /* glsl */`
	float trP = trE * smoothstep( 0.47, 0.80, zEk * 0.50 + trG1.r * 0.55 + ( trAk - 0.45 ) * 0.55 * trDik ) * ( 1.0 - trIc ) * step( trT, 3.5 );
	diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.105, 0.040, 0.018 ), vec3( 0.25, 0.105, 0.038 ), zPuruz ), trP * 0.85 ); roughnessFactor = mix( roughnessFactor, 0.92, trP ); metalnessFactor *= 1.0 - trP * 0.9;
	float trA = trKn * trE * smoothstep( 0.36, 0.60, trG2.b ) * step( vTrM.x, 0.8 ) * ( 1.0 - trIc ) * step( trT, 3.5 );
	diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.23, 0.215, 0.20 ), trA * 0.7 ); metalnessFactor = mix( metalnessFactor, 0.75, trA ); roughnessFactor = mix( roughnessFactor, 0.42, trA );
	roughnessFactor *= 0.80 + 0.44 * trG1.r;
	if ( trT > 0.5 && trT < 1.5 ) { float y = smoothstep( 0.44, 0.66, trG2.r ); diffuseColor.rgb *= 1.0 - 0.70 * y; roughnessFactor = mix( roughnessFactor, 0.30, y * 0.7 ); metalnessFactor *= 1.0 - 0.5 * y; }
	`}
	float trDis = ( 1.0 - trIc ) * ( 1.0 - trTemiz ) * step( trT, 6.5 );
	float trIs = trDis * ( ( trT > 1.5 && trT < 2.5 ? 0.70 : 0.60 * smoothstep( 1.9, 3.9, trY ) ) * ( 0.25 + 0.75 * trUst ) * ( 0.45 + 0.55 * smoothstep( 0.22, 0.84, trG1.g * 0.40 + trG2.r * 0.60 ) ) + 0.38 * trDik * smoothstep( 0.50, 0.74, trAk ) * smoothstep( 1.1, 3.2, trY ) );
	trIs = clamp( trIs, 0.0, 0.88 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.021, 0.020, 0.019 ), trIs ); roughnessFactor = mix( roughnessFactor, 0.90, trIs ); metalnessFactor *= 1.0 - trIs * 0.9;
	float trTz = trDis * step( trT, 3.5 ) * ( smoothstep( 2.2, 0.25, trY ) * ( 0.40 + 0.60 * smoothstep( 0.25, 0.78, trG2.g ) ) * 0.55 + trUst * 0.22 * ( 0.4 + 0.6 * smoothstep( 0.25, 0.80, trG2.g ) ) );
	diffuseColor.rgb = mix( diffuseColor.rgb, zToz * 0.60, trTz ); roughnessFactor = mix( roughnessFactor, 0.95, trTz * 0.9 ); metalnessFactor *= 1.0 - trTz * 0.8;
	roughnessFactor = clamp( roughnessFactor, 0.06, 1.0 );
	if ( trT > 2.5 && trT < 3.5 ) totalEmissiveRadiance += vColor * 4.5 * ( 0.8 + 0.2 * sin( zZaman * 9.0 + vTrP.y * 7.0 ) );
	else if ( trT > 7.5 && trT < 8.5 ) totalEmissiveRadiance += vec3( 1.0, 0.55, 0.22 ) * vTrM.z * zTrGece * ( 0.35 + 0.7 * trG2.g );
	else totalEmissiveRadiance += diffuseColor.rgb * vTrM.z * zTrGece * vec3( 1.0, 0.56, 0.24 ) * 3.4;
}
`;

  // =============================================================
  // 2) MALZEMELER ve YAZILAR
  // =============================================================
  const mz = (t, renk, me = 0, pu = 1, es = 0.5, tur = 0, isik = 0, kay = true) => { const c = new T.Color(renk); return { t, r: [c.r, c.g, c.b], me, pu, es, tur, isik, kay }; };
  const MZ = {
    siyah: mz('demir', '#2b2927', 0.25, 1.0, 0.50), siyahP: mz('demir', '#282522', 0.10, 1.45, 0.60), kazan: mz('demir', '#7f7f7b', 0.85, 0.98, 0.20), is: mz('demir', '#2c2a28', 0.10, 1.5, 0.35, 2), cati: mz('demir', '#4a443e', 0.05, 1.6, 0.35, 2),
    pirinc: mz('demir', '#d2a352', 1, 0.62, 0.08), celik: mz('demir', '#b4b0a8', 1, 0.76, 0.30), celikY: mz('demir', '#aaa69d', 1, 0.70, 0.25, 1), celikP: mz('demir', '#d2cec6', 1, 0.36, 0.0), bandaj: mz('demir', '#938f88', 1, 0.78, 0.45),
    krm: mz('demir', '#8c2417', 0, 0.95, 0.65, 1), bordo: mz('demir', '#57180f', 0, 0.80, 0.40), altin: mz('demir', '#d09c3e', 0.55, 0.85, 0.15), bakir: mz('demir', '#b56e46', 1, 0.75, 0.25), ayna: mz('demir', '#e6e6e2', 1, 0.20, 0, 5),
    komur: mz('demir', '#161618', 0.10, 0.80, 0, 4), ates: mz('demir', '#ff6a1c', 0, 1, 0, 3), rayYan: mz('ray', '#5c3c2a', 0.35, 1.35, 0.9), rayUst: mz('ray', '#cfccc6', 1, 0.42, 0, 7),
    ten: mz('demir', '#b07d5c', 0, 1.35, 0, 5, 1), g0: mz('demir', '#3c4a5e', 0, 1.7, 0, 5, 1), g1: mz('demir', '#5a4030', 0, 1.7, 0, 5, 1), g2: mz('demir', '#262527', 0, 1.7, 0, 5, 1), g3: mz('demir', '#6f5c48', 0, 1.7, 0, 5, 1), g4: mz('demir', '#6e2a28', 0, 1.7, 0, 5, 1), g5: mz('demir', '#918770', 0, 1.7, 0, 5, 1),
    camO: mz('demir', '#10151a', 0, 0.24, 0, 8, 1), perde: mz('demir', '#cdbb92', 0, 1.7, 0, 5, 0.8), lamba: mz('demir', '#ffe2b0', 0, 0.5, 0, 8, 1),
    sariL: mz('lambri', '#bd8836', 0, 1, 0.55, 0, 0, false), yesilL: mz('lambri', '#2e4a35', 0, 1, 0.55, 0, 0, false), kirmiziL: mz('lambri', '#8a2a1c', 0, 1, 0.55, 0, 0, false), pasL: mz('lambri', '#7c3f29', 0, 1.1, 0.7, 0, 0, false), griL: mz('lambri', '#74634f', 0, 1.1, 0.7, 0, 0, false),
    sari: mz('tahta', '#bd8836', 0, 0.9, 0.55), kahve: mz('tahta', '#4c2c1a', 0, 0.85, 0.55), yesilT: mz('tahta', '#263c2b', 0, 0.9, 0.55), kirmiziT: mz('tahta', '#80271a', 0, 0.9, 0.6), pasT: mz('tahta', '#6e3826', 0, 1, 0.7), griT: mz('tahta', '#66563f', 0, 1, 0.7), krmT: mz('tahta', '#701f13', 0, 0.9, 0.75),
    ceviz: mz('tahta', '#6d3b20', 0, 0.75, 0.45), tahtaK: mz('tahta', '#4a3c31', 0, 1, 0.6), tahtaG: mz('tahta', '#85745f', 0, 1.1, 0.7), krem: mz('tahta', '#d8c79e', 0, 0.9, 0.5), sandik: mz('tahta', '#a07d52', 0, 1, 0.5, 5, 1),
    icDuvar: mz('tahta', '#9a7448', 0, 1, 0, 5, 1), icTavan: mz('tahta', '#c4b492', 0, 1, 0, 5, 1), icDoseme: mz('tahta', '#5a4634', 0, 1, 0, 5, 1), kadife: mz('tahta', '#6e1c1e', 0, 1.2, 0, 5, 1), cevizI: mz('tahta', '#7a4a2a', 0, 1, 0, 5, 0.35),
    cam: mz('cam', '#ffffff', 0, 1, 0, 0, 1), camD: mz('cam', '#ffffff', 0, 1, 0, 0, 0), mercek: mz('cam', '#ffffff', 0, 1, 0, 9, 0), kirmiziCam: mz('cam', '#ff2a14', 0, 1, 0, 10, 1), yazi: mz('yazi', '#ffffff', 0, 1, 0, 0, 0, false),
  };
  const M = {};
  function malzemeler() {
    const ek = (ad, tahta, sabit) => ({ kose: true, anahtar: 'tr' + ad, ekDerle: sh => { kemikle(sh, sabit); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', ESKIT(tahta) + '\n#include <lights_physical_fragment>'); } });
    M.demir = Doku.mat('metal', { ...ek('demir'), normal: 0.6 }); M.lambri = Doku.mat('tr_lambri', ek('lambri', true)); M.tahta = Doku.mat('boyali', { ...ek('tahta', true), normal: 0.8 }); M.ray = Doku.mat('metal', { ...ek('ray', false, true), normal: 0.7 });
    M.cam = new T.MeshStandardMaterial({ color: 0x6d7a78, roughness: 0.08, metalness: 0, vertexColors: true, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, envMapIntensity: 1.7 });
    M.cam.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); kemikle(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D zGurultu;').replace('#include <opaque_fragment>', /* glsl */`
	{ float trN = saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ), trF = pow( 1.0 - trN, 4.0 ); vec4 trG = texture2D( zGurultu, vTrP.xy * 0.9 + vTrP.z * 0.7 );
	  float trA = clamp( 0.10 + 0.26 * smoothstep( 0.42, 0.76, trG.g ) + trF * 0.75, 0.0, 1.0 ); vec3 trE = vec3( 1.0, 0.56, 0.24 ) * zTrGece * vTrM.z * ( 0.05 + 0.10 * trG.g );
	  if ( vTrK.w > 8.5 && vTrK.w < 9.5 ) trE = vec3( 1.0, 0.76, 0.42 ) * zTrFar * 10.0; else if ( vTrK.w > 9.5 ) { trE = vec3( 1.0, 0.05, 0.02 ) * zTrGece * 5.0; trA = 0.8; }
	  gl_FragColor = vec4( totalDiffuse * trA + totalSpecular + trE, trA ); }`); }; M.cam.customProgramCacheKey = () => 'trCam';
    M.yazi = new T.MeshStandardMaterial({ map: yaziDoku(), roughness: 0.55, metalness: 0.30, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    M.yazi.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); kemikle(sh); }; M.yazi.customProgramCacheKey = () => 'trYazi';
    M.golge = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); M.golge.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aTrK;\n' + DON).replace('#include <begin_vertex>', '#include <begin_vertex>\n\tint trI = int( aTrK.x + 0.5 ) * 2; transformed = trDon( zTrB[ trI + 1 ], transformed ) + zTrB[ trI ].xyz;'); }; M.golge.customProgramCacheKey = () => 'trGolge';
    ['demir', 'lambri', 'tahta', 'ray', 'cam', 'yazi'].forEach(a => { (M[a].defines ??= {}).ZACIK = 1; });
  }

  // Yazılar: yaldızlı eski demiryolu harfleri ve beyaz şablon yazılar (yer yer dökülmüş)
  const YAZI = {};
  function yaziDoku() {
    const o = Gorsel.A.doku >= 1024 ? 1 : 0.5, c = document.createElement('canvas'); c.width = 2048 * o; c.height = 1024 * o; const x = c.getContext('2d'); x.scale(o, o); let X = 0, Y = 0, sat = 0;
    const al = (ad, w, h) => { if (X + w > 2048) { X = 0; Y += sat + 6; sat = 0; } const r = [X, Y]; YAZI[ad] = [(X + 1) / 2048, 1 - (Y + h - 1) / 1024, (X + w - 1) / 2048, 1 - (Y + 1) / 1024, w / h]; X += w + 6; sat = max(sat, h); return r; };
    const altin = h => { const g = x.createLinearGradient(0, -h * 0.4, 0, h * 0.4); g.addColorStop(0, '#f6dc92'); g.addColorStop(0.48, '#dcae52'); g.addColorStop(0.55, '#a87428'); g.addColorStop(1, '#d9a848'); return g; };
    const harf = (ad, m, w, h, { boy = 0.86, renk = null, ara = 0.06, golge = '#2a0f08', kon = '#3a1a0a', aile = 'Georgia, "Times New Roman", serif' } = {}) => {
      const [a, b] = al(ad, w, h); x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.translate(a + w / 2, b + h / 2); x.font = `900 ${h * boy}px ${aile}`; x.textAlign = 'center'; x.textBaseline = 'middle'; try { x.letterSpacing = h * ara + 'px'; } catch (e) { }
      const en = min(1.35, (w - h * 0.14) / x.measureText(m).width); x.scale(en, 1); const dy = h * 0.045; if (golge) { x.fillStyle = golge; for (let i = 6; i > 0; i--) x.fillText(m, i * h * 0.006, dy + i * h * 0.006); } x.fillStyle = renk || altin(h); x.fillText(m, 0, dy); if (kon) { x.lineWidth = h * 0.014; x.strokeStyle = kon; x.strokeText(m, 0, dy); } x.restore();
    };
    harf('bati', 'BATI DEMİRYOLU', 1500, 150); { const [a, b] = al('n44', 180, 180); x.save(); x.translate(a + 90, b + 90); x.fillStyle = '#5a120c'; x.beginPath(); x.arc(0, 0, 88, 0, 7); x.fill(); x.font = '900 118px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = altin(130); x.fillText('44', 0, 8); x.restore(); }
    { const [a, b] = al('fener44', 200, 150); x.save(); x.fillStyle = '#e9dfc4'; x.fillRect(a, b, 200, 150); x.fillStyle = '#17120e'; x.font = '900 128px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('44', a + 100, b + 82); x.restore(); }
    harf('kartal', 'KARTAL', 620, 150); harf('posta', 'POSTA', 500, 140); harf('bagaj', 'BAGAJ', 500, 140); harf('n12', '12', 150, 140); harf('n14', '14', 150, 140);
    const kalip = (ad, L) => { const [a, b] = al(ad, 430, 380); let y = b + 6; L.forEach(([m, h]) => { x.save(); x.translate(a + 215, y + h / 2); x.font = `700 ${h * 0.92}px "Arial Narrow", Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const en = min(1.2, 400 / x.measureText(m).width); x.scale(en, 1); x.fillStyle = '#d8d0bd'; x.fillText(m, 0, h * 0.05); x.restore(); y += h + 8; }); };
    kalip('yukA', [['B. D. Y.', 92], ['1203', 100], ['YÜK 12 TON', 52], ['BOŞ 9 TON', 52], ['YENİ 1882', 40]]); kalip('yukB', [['B. D. Y.', 92], ['1187', 100], ['TAHIL', 62], ['YÜK 12 TON', 48], ['BOŞ 9 TON', 42]]);
    harf('n7', '7', 120, 160, { renk: '#e6dcc2' }); harf('frenci', 'FRENCİ', 620, 120, { renk: '#e6dcc2', golge: '#3a0f08', kon: null });
    { const [a, b] = al('sus', 300, 150); x.save(); x.translate(a + 12, b + 12); x.strokeStyle = '#d9ac54'; x.lineCap = 'round'; const kiv = (cx, cy, r, bas, yon, kal) => { x.lineWidth = kal; x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, q = bas + yon * t * 8, rr = r * (1 - t * 0.86); x.lineTo(cx + cos(q) * rr, cy + sin(q) * rr); } x.stroke(); }; x.lineWidth = 7; x.beginPath(); x.moveTo(4, 122); x.lineTo(4, 4); x.lineTo(272, 4); x.stroke(); kiv(52, 50, 40, 3.6, 1, 6); kiv(118, 38, 28, 3.4, 1, 5); kiv(42, 100, 22, 4.6, -1, 5); kiv(176, 30, 20, 3.4, 1, 4); x.lineWidth = 4; x.beginPath(); x.moveTo(12, 12); x.quadraticCurveTo(120, 8, 262, 18); x.stroke(); x.restore(); }
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 1500; i++) { x.globalAlpha = 0.25 + zar() * 0.7; const u = zar() * 2048, v = zar() * 1024, r = 0.6 + zar() * zar() * 5; x.beginPath(); x.ellipse(u, v, r * (0.6 + zar()), r * (0.8 + zar() * 2.4), 0, 0, 7); x.fill(); } x.globalAlpha = 1;
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }

  // =============================================================
  // 3) GEOMETRİ TORBASI ve KALEM
  // =============================================================
  const _M = new T.Matrix4(), _n3 = new T.Matrix3(), _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _s = new T.Vector3(), _q = new T.Quaternion(), YUK = new T.Vector3(0, 1, 0), AYNA = new T.Matrix4().makeScale(1, 1, -1);
  class Torba {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.k = []; this.i = [[], [], []]; this.s = 0; }      // i: her iki uzaklık, yalnız yakın, yalnız uzak
    ekle(g, Mt, m, d, o) {
      const P = g.attributes.position.array, N = g.attributes.normal.array, W = g.attributes.uv && g.attributes.uv.array, n = P.length / 3, b = this.s, e = Mt.elements, ters = Mt.determinant() < 0, q = _n3.getNormalMatrix(Mt).elements, kay = m.kay && !o.uv4;
      const us = o.us ?? 1, vs = o.vs ?? us, ux = kay ? zar() * 4 : 0, uy = kay ? zar() * 4 : 0, t = (o.ton ?? 1) * (1 + (zar() - 0.5) * (o.oyna ?? 0.12)), R = m.r[0] * t, G = m.r[1] * t, B = m.r[2] * t;
      const a1 = round((o.me ?? m.me) * 255), a2 = round(min(1, (o.pu ?? m.pu) / 2) * 255), a3 = round((o.isik ?? m.isik) * 255), a4 = round((o.es ?? m.es) * 255), k2 = round((o.oy ?? d.oy) * 255), k4 = o.tur ?? m.tur;
      for (let i = 0; i < n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 3], c = N[i * 3 + 1], f = N[i * 3 + 2], X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
        const nx = q[0] * a + q[3] * c + q[6] * f, ny = q[1] * a + q[4] * c + q[7] * f, nz = q[2] * a + q[5] * c + q[8] * f, L = 1 / (hypot(nx, ny, nz) || 1), u = W ? W[i * 2] : 0, v = W ? W[i * 2 + 1] : 0, r = o.rf ? o.rf(X, Y, Z) : 1;
        this.p.push(X, Y, Z); this.n.push(nx * L, ny * L, nz * L); if (o.tk) this.u.push(v * us + ux, u * vs + uy); else this.u.push(u * us + ux, v * vs + uy); this.c.push(R * r, G * r, B * r); this.m.push(a1, a2, a3, a4); this.k.push(d.kemik, k2, 0, k4);
      }
      const L = this.i[d.lod], I = g.index ? g.index.array : null, c = I ? I.length : n; for (let i = 0; i < c; i += 3) { const x = b + (I ? I[i] : i), y = b + (I ? I[i + 1] : i + 1), z = b + (I ? I[i + 2] : i + 2); if (ters) L.push(x, z, y); else L.push(x, y, z); } this.s += n;
    }
    bitir() {
      const g = new T.BufferGeometry(), [b, a, c] = this.i, I = new (this.s > 65535 ? Uint32Array : Uint16Array)(a.length + b.length + c.length); I.set(a, 0); I.set(b, a.length); I.set(c, a.length + b.length);
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(this.u), 2)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.c), 3));
      g.setAttribute('aTrM', new T.BufferAttribute(new Uint8Array(this.m), 4, true)); g.setAttribute('aTrK', new T.BufferAttribute(new Uint8Array(this.k), 4)); g.setIndex(new T.BufferAttribute(I, 1)); g.yakin = [0, a.length + b.length]; g.uzak = [a.length, b.length + c.length]; return g;
    }
  }
  let torba = {}; const kalip = new Map(), kal = (ad, f) => { let g = kalip.get(ad); if (!g) kalip.set(ad, g = f()); return g; };
  // Kutunun uv'si: ağacın damarı (v) parçanın uzun kenarı boyunca
  function damarUv(g, dm) { const p = g.attributes.position, n = g.attributes.normal, W = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = abs(n.getX(i)) > 0.5 ? 0 : abs(n.getY(i)) > 0.5 ? 1 : 2; let u, v; if (dm === 'x') { u = a === 2 ? y : z; v = a === 0 ? y : x; } else if (dm === 'z') { u = a === 0 ? y : x; v = a === 2 ? y : z; } else { u = a === 0 ? z : x; v = a === 1 ? z : y; } W[i * 2] = u; W[i * 2 + 1] = v; } g.setAttribute('uv', new T.BufferAttribute(W, 2)); return g; }
  const kutuG = (w, h, d, pah, dm) => kal(`k${w.toFixed(4)},${h.toFixed(4)},${d.toFixed(4)},${pah},${dm}`, () => damarUv(pah > 0 ? Sekil.kutu(w, h, d, pah) : new T.BoxGeometry(w, h, d), dm));
  const silG = (seg, kapak) => kal('s' + seg + (kapak ? 'k' : ''), () => torna(kapak ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[1, 0], [1, 1]], seg, { uvR: 1 }));
  const percinG = () => kal('percin', () => { const P = [0, 0.62, 0], N = [0, 1, 0], W = [0, 0], I = []; for (let i = 0; i < 6; i++) { const a = i / 6 * IKI; P.push(sin(a), 0, cos(a)); N.push(sin(a) * 0.86, 0.5, cos(a) * 0.86); W.push(sin(a) * 0.02, cos(a) * 0.02); I.push(0, 1 + i, 1 + (i + 1) % 6); } return geoYap(P, N, W, I); });
  // Yatay eksenli boru gövde: iki ucunun yarıçapı ve merkezi farklı olabilir (kazanın arkaya doğru kabaran kısmı)
  function koni(xa, ya, ra, xb, yb, rb, seg) { const P = [], N = [], W = [], I = [], e = (ra - rb) / (xb - xa), L = hypot(1, e); for (let j = 0; j <= seg; j++) { const a = j / seg * IKI, s = sin(a), c = cos(a); for (const [x, y, r] of [[xa, ya, ra], [xb, yb, rb]]) { P.push(x, y + c * r, s * r); N.push(e / L, c / L, s / L); W.push(a * 0.66, x); } } for (let j = 0; j < seg; j++) { const a = j * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } return geoYap(P, N, W, I); }
  // Açık profil [z, y] boyunca x yönünde uzayan kabuk (çatı, ray): dışı, profil sağdan sola gidince yukarı bakar
  function kabuk(n, x0, x1, keskin = 35, y0 = 0, y1 = 0) {
    const P = [], N = [], W = [], I = [], es = cos(keskin * PI / 180), nr = []; let yol = 0; for (let i = 0; i < n.length - 1; i++) { const dz = n[i + 1][0] - n[i][0], dy = n[i + 1][1] - n[i][1], L = hypot(dz, dy) || 1e-9; nr.push([-dz / L, dy / L, L]); }
    const nrm = (j, i) => { const a = nr[j - 1], b = nr[j]; if (a && b && a[0] * b[0] + a[1] * b[1] > es) { const y = a[0] + b[0], z = a[1] + b[1], L = hypot(y, z); return [y / L, z / L]; } return nr[i]; };
    for (let i = 0; i < n.length - 1; i++) { const A = n[i], B = n[i + 1], p = nrm(i, i), q = nrm(i + 1, i), s = P.length / 3, L = nr[i][2]; P.push(x0, A[1] + y0, A[0], x1, A[1] + y1, A[0], x1, B[1] + y1, B[0], x0, B[1] + y0, B[0]); N.push(0, p[0], p[1], 0, p[0], p[1], 0, q[0], q[1], 0, q[0], q[1]); W.push(yol, x0, yol, x1, yol + L, x1, yol + L, x0); I.push(s, s + 1, s + 2, s, s + 2, s + 3); yol += L; } return geoYap(P, N, W, I);
  }
  // Plan çevresi [x, z] boyunca dikey duvar; ofs: alt ve üst kenarın dışa kayması (tenderin dışa açılan yakası)
  function cevre(n, y0, y1, o0 = 0, o1 = 0, ters) {
    const P = [], N = [], W = [], I = [], m = n.length, nr = []; let yol = 0; for (let i = 0; i < m - 1; i++) { const dx = n[i + 1][0] - n[i][0], dz = n[i + 1][1] - n[i][1], L = hypot(dx, dz) || 1e-9; nr.push([-dz / L, dx / L, L]); } const eg = (o0 - o1) / max(1e-4, y1 - y0);
    for (let i = 0; i < m; i++) { const a = nr[i - 1] || nr[i], b = nr[i] || nr[i - 1]; let x = a[0] + b[0], z = a[1] + b[1]; const L = hypot(x, z); x /= L; z /= L; const q = hypot(1, eg), y = ters ? -1 : 1; if (i) yol += nr[i - 1][2]; P.push(n[i][0] + x * o0, y0, n[i][1] + z * o0, n[i][0] + x * o1, y1, n[i][1] + z * o1); N.push(x / q * y, eg / q * y, z / q * y, x / q * y, eg / q * y, z / q * y); W.push(yol, y0, yol, y1); if (i < m - 1) { const s = i * 2; if (ters) I.push(s, s + 1, s + 2, s + 1, s + 3, s + 2); else I.push(s, s + 2, s + 1, s + 1, s + 2, s + 3); } } return geoYap(P, N, W, I);
  }
  // Döküm teker kolu: +y boyunca, elips kesitli, uçlarda kalınlaşır
  function telG(r0, r1, w0, w1, t0, t1, m = 6) { const P = [], N = [], W = [], I = [], H = [[r0, w0, t0], [r0 + (r1 - r0) * 0.78, w1, t1], [r1, w1 * 1.7, t1 * 1.15]]; H.forEach(([y, w, t]) => { for (let j = 0; j <= m; j++) { const a = j / m * IKI, x = sin(a) / w, z = cos(a) / t, L = hypot(x, z); P.push(sin(a) * w, y, cos(a) * t); N.push(x / L, 0, z / L); W.push(a * 0.03, y); } }); for (let i = 0; i < 2; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } return geoYap(P, N, W, I); }
  // Üstü yay kemerli pencere boşluğu
  const kemerli = (x0, x1, y0, y1, k, n = 8) => { const L = [[x0, y0], [x1, y0]]; for (let i = 0; i <= n; i++) { const t = i / n; L.push([x1 + (x0 - x1) * t, y1 - k + k * sin(t * PI)]); } return L; };
  // İki dairenin dış zarfı (krank kolu)
  const yumurta = (r1, r2, L, n = 14) => { const g = Math.acos((r1 - r2) / L), P = []; for (let i = 0; i <= n; i++) { const a = g + (IKI - 2 * g) * i / n; P.push([cos(a) * r1, sin(a) * r1]); } for (let i = 0; i <= 8; i++) { const a = -g + 2 * g * i / 8; P.push([L + cos(a) * r2, sin(a) * r2]); } return P; };
  const aynaProf = s => [...s, ...s.slice(0, -1).reverse().map(([z, y]) => [-z, y])];

  const dilim = s => s >= 40 ? round(s * 0.85) : s > 14 ? round(s * 0.74) : s > 9 ? round(s * 0.86) : s;      // yuvarlakların köşe sayısı (üçgen bütçesi)
  class Kalem {
    constructor(Mt, d) { this.M = Mt; this.d = d; }                     // d: { kemik, lod (0 hep, 1 yakın, 2 uzak), oy (oyukluk) }
    ic(x, y, z, rx = 0, ry = 0, rz = 0) { return new Kalem(this.M.clone().multiply(yer(x, y, z, rx, ry, rz)), this.d); }
    get ayna() { return new Kalem(this.M.clone().multiply(AYNA), this.d); }
    g(ad, geo, m4, o = BOS) { const m = MZ[ad]; if (!m) throw new Error('Tren malzemesi yok: ' + ad); _M.copy(this.M); if (m4) _M.multiply(m4); torba[m.t].ekle(geo, _M, m, this.d, o); return this; }
    k(ad, x, y, z, w, h, d, pah = 0, o = BOS) { if (pah && w + h + d - max(w, h, d) - min(w, h, d) < 0.085) pah = 0; return this.g(ad, kutuG(w, h, d, pah, o.damar || (w >= h && w >= d ? 'x' : d >= h ? 'z' : 'y')), new T.Matrix4().makeTranslation(x, y, z), o); }
    c(ad, a, b, w, h, pah = 0, o = BOS) { _a.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _a.length(); _a.divideScalar(L); _b.set(0, 1, 0); if (abs(_a.y) > 0.97) _b.set(1, 0, 0); _c.crossVectors(_a, _b).normalize(); _b.crossVectors(_c, _a); const m = new T.Matrix4().makeBasis(_a, _b, _c).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return this.g(ad, kutuG(L, h, w, pah, 'x'), m, o); }
    s(ad, a, b, r, seg = 7, o = BOS) { _a.fromArray(a); _b.fromArray(b); const L = _a.distanceTo(_b); _q.setFromUnitVectors(YUK, _c.copy(_b).sub(_a).divideScalar(L)); return this.g(ad, silG(seg, o.kapak), new T.Matrix4().compose(_a, _q, _s.set(r, L, r)), { us: r, vs: L, ...o }); }
    x(ad, p, x, y, z, seg = 24, o = BOS) { return this.g(ad, torna(p, dilim(seg)), yer(x, y, z, 0, 0, -PI / 2), o); }      // x eksenli torna: [yarıçap, x]
    z(ad, p, x, y, z, seg = 24, o = BOS) { return this.g(ad, torna(p, dilim(seg)), yer(x, y, z, PI / 2, 0, 0), o); }       // z eksenli
    y(ad, p, x, y, z, seg = 24, o = BOS) { return this.g(ad, torna(p, dilim(seg)), yer(x, y, z), o); }                     // dik
    b(ad, n, r, seg = 6, o = BOS) { return this.g(ad, boru(n, r, { seg: min(6, seg), adim: round((o.adim ?? max(5, (n.length - 1) * 4)) * 0.75), kapak: false }), null, o); }
    p(ad, x, y, z, nx, ny, nz, r, o = BOS) { _q.setFromUnitVectors(YUK, _c.set(nx, ny, nz).normalize()); return this.g(ad, percinG(), new T.Matrix4().compose(_a.set(x, y, z), _q, _s.setScalar(r)), o); }
    d4(ad, a, b, c, e, o = BOS) { _a.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); _b.set(e[0] - a[0], e[1] - a[1], e[2] - a[2]); const u = _a.length(), v = _b.length(); _c.crossVectors(_a, _b).normalize(); const w = o.uv4, n = [_c.x, _c.y, _c.z]; return this.g(ad, geoYap([...a, ...b, ...c, ...e], [...n, ...n, ...n, ...n], w ? [w[0], w[1], w[2], w[1], w[2], w[3], w[0], w[3]] : [0, 0, u, 0, u, v, 0, v], [0, 1, 2, 0, 2, 3]), null, o); }
    // +z'ye bakan duvar; delikler soldan sağa [xa, xb, ya, yb]; kal: söve derinliği; o.arka: iç yüzün malzemesi
    duvar(ad, x0, x1, y0, y1, z, delik = [], kalin = 0, o = BOS) {
      const yap = (on) => { const P = [], N = [], W = [], I = [], q = (a, b, c, e, n, uv) => { const s = P.length / 3; P.push(...a, ...b, ...c, ...e); N.push(...n, ...n, ...n, ...n); W.push(...uv); I.push(s, s + 1, s + 2, s, s + 2, s + 3); };
        const yz = (a, b, c, e) => { if (b - a < 1e-4 || e - c < 1e-4) return; if (on) q([a, c, z], [b, c, z], [b, e, z], [a, e, z], [0, 0, 1], [a, c, b, c, b, e, a, e]); else q([b, c, z - kalin], [a, c, z - kalin], [a, e, z - kalin], [b, e, z - kalin], [0, 0, -1], [b, c, a, c, a, e, b, e]); };
        let x = x0; delik.forEach(([a, b, c, e]) => { yz(x, a, y0, y1); yz(a, b, y0, c); yz(a, b, e, y1); x = b; if (on && kalin) { const k = z - kalin, h = e - c, w = b - a; q([a, c, z], [a, c, k], [a, e, k], [a, e, z], [1, 0, 0], [0, c, kalin, c, kalin, e, 0, e]); q([b, c, k], [b, c, z], [b, e, z], [b, e, k], [-1, 0, 0], [0, c, kalin, c, kalin, e, 0, e]); q([a, c, z], [b, c, z], [b, c, k], [a, c, k], [0, 1, 0], [0, 0, 0, w, kalin, w, kalin, 0]); q([a, e, k], [b, e, k], [b, e, z], [a, e, z], [0, -1, 0], [0, 0, 0, w, kalin, w, kalin, 0]); } }); yz(x, x1, y0, y1); return geoYap(P, N, W, I); };
      this.g(ad, yap(true), null, o); if (o.arka) this.g(o.arka, yap(false), null, { oy: 0.28 }); return this;
    }
    cizgi(ad, x0, x1, y0, y1, z, en, o) { return this.duvar(ad, x0, x1, y0, y1, z, [[x0 + en, x1 - en, y0 + en, y1 - en]], 0, o); }
    cokgen(ad, n, z = 0, o = BOS) { return this.g(ad, new T.ShapeGeometry(new T.Shape(n.map(p => new T.Vector2(p[0], p[1])))), new T.Matrix4().makeTranslation(0, 0, z), o); }
    // yassı demir: [x, y] kırık çizgisi, z'de en genişliğinde
    serit(ad, n, z, en, kalin, o = BOS) { const a = [], b = []; n.forEach((c, i) => { const p = n[max(0, i - 1)], q = n[min(n.length - 1, i + 1)]; let x1 = c[0] - p[0], y1 = c[1] - p[1], x2 = q[0] - c[0], y2 = q[1] - c[1]; const l1 = hypot(x1, y1), l2 = hypot(x2, y2); if (l1) { x1 /= l1; y1 /= l1; } if (l2) { x2 /= l2; y2 /= l2; } if (!l1) { x1 = x2; y1 = y2; } if (!l2) { x2 = x1; y2 = y1; } let nx = -(y1 + y2), ny = x1 + x2; const L = hypot(nx, ny) || 1; nx /= L; ny /= L; const m = kalin / 2 / max(0.5, -nx * y1 + ny * x1); a.push([c[0] - nx * m, c[1] - ny * m]); b.push([c[0] + nx * m, c[1] + ny * m]); }); return this.g(ad, uzat([...a, ...b.reverse()], en, 0), new T.Matrix4().makeTranslation(0, 0, z), o); }
    yazi(ad, x, y, z, h, o = BOS) { const r = YAZI[ad], w = h * r[4] * (o.en ?? 1) / 2; return this.d4('yazi', [x - w, y - h / 2, z], [x + w, y - h / 2, z], [x + w, y + h / 2, z], [x - w, y + h / 2, z], { uv4: r, oyna: 0, ...o }); }
    // iki kanatlı sürme pencere: çerçeve + cam
    pencere(ad, a, b, y0, y1, z, cam = 'cam') { const m = (y0 + y1) / 2, e = 0.042; this.duvar(ad, a, b, y0, m + 0.012, z - 0.030, [[a + e, b - e, y0 + e, m - 0.022]], 0.026); this.duvar(ad, a, b, m - 0.012, y1, z - 0.012, [[a + e, b - e, m + 0.022, y1 - e]], 0.026); return this.d4(cam, [a + e - 0.004, y0 + e - 0.004, z - 0.045], [b - e + 0.004, y0 + e - 0.004, z - 0.045], [b - e + 0.004, y1 - e + 0.004, z - 0.045], [a + e - 0.004, y1 - e + 0.004, z - 0.045]); }
  }
  const iki = (k, f) => { f(k, 1); f(k.ayna, -1); };                        // sağ + aynalı sol
  const yanlar = (k, f) => { f(k, 0); f(k.ic(0, 0, 0, 0, PI), 1); };        // döndürülmüş iki yan (yazılar düz okunur)
  const uclar = (k, L, f) => { f(k.ic(L, 0, 0, 0, PI / 2), 1); f(k.ic(-L, 0, 0, 0, -PI / 2), -1); };   // vagonun iki ucu: +z dışarı bakar
  const cember = (k, ad, x, y, r, n, a0, a1, R) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); k.p(ad, x, y + cos(a) * r, sin(a) * r, 0, cos(a), sin(a), R); } };
  const cemberY = (k, ad, x, y, r, n, R) => { for (let i = 0; i < n; i++) { const a = i / n * IKI; k.p(ad, x + sin(a) * r, y, cos(a) * r, sin(a), 0, cos(a), R); } };

  // Basit insan (kabinde ve vagon içinde, camın ardında): +x'e bakar, y oturma yüksekliği
  function adam(k, x, y, z, o = {}) {
    const q = k.ic(x, y, z, 0, o.yon || 0), g = 'g' + (o.g ?? floor(zar() * 6)), ince = o.ince, h = 0.95 + zar() * 0.1;
    q.g(g, kure([0.135, 0.31 * h, 0.21], ince ? 9 : 6, ince ? 7 : 4), yer(0, 0.29, 0)); q.g('ten', kure([0.092, 0.122, 0.080], ince ? 10 : 6, ince ? 8 : 5), yer(0.025, 0.765 * h, 0, 0, (zar() - 0.5) * 0.9));
    const s = o.s ?? floor(zar() * 3), sy = 0.835 * h; if (s === 0) q.y('g2', [[0.165, 0], [0.16, 0.014], [0.094, 0.016], [0.088, 0.075], [0.05, 0.105], [0, 0.11]], 0.015, sy, 0, ince ? 14 : 7); else if (s === 1) q.y(zar() < 0.5 ? 'g3' : 'g1', [[0.19, 0.012], [0.185, 0.020], [0.092, 0.012], [0.082, 0.10], [0, 0.115]], 0.015, sy, 0, ince ? 14 : 7); else q.g(['g1', 'g4', 'g2'][floor(zar() * 3)], kure([0.115, 0.125, 0.105], 6, 4), yer(-0.02, 0.80 * h, 0));
    if (ince) { q.b(g, [[0, 0.50, 0.17], [0.10, 0.31, 0.33], [0.30, 0.33, 0.33]], t => 0.055 - 0.018 * t, 7); q.g('ten', kure([0.05, 0.035, 0.035], 6, 5), yer(0.33, 0.335, 0.33)); q.g('ten', kure([0.03, 0.022, 0.016], 5, 4), yer(0.118, 0.755, 0)); q.g('g1', kure([0.055, 0.06, 0.062], 7, 5), yer(0.075, 0.70, 0)); }
  }

  // =============================================================
  // 4) TEKERLER ve BOJİLER
  // =============================================================
  // Telli döküm teker: dış yüzü +z; J bandajın iç yarıçapı
  function telliTeker(q, R, o) {
    const z0 = 0.690, J = R - (o.bandaj || 0.066), jk = o.jant || 0.085; q.z('bandaj', [[J, z0], [R + 0.022, z0], [R + 0.027, z0 + 0.014], [R + 0.006, z0 + 0.034], [R, z0 + 0.134], [R - 0.008, z0 + 0.142], [J, z0 + 0.142]], 0, 0, 0, o.seg);
    q.z('krm', [[J + 0.002, z0 + 0.128], [J - jk, z0 + 0.120], [J - jk - 0.008, z0 + 0.110], [J - jk - 0.008, z0 + 0.026], [J - jk, z0 + 0.016], [J + 0.002, z0 + 0.012]], 0, 0, 0, o.seg); const G = o.gobek, t = kal('tel' + R, () => telG(G * 0.8, J - jk + 0.01, o.w, o.w * 0.72, 0.042, 0.030));
    for (let i = 0; i < o.tel; i++) q.g('krm', t, yer(0, 0, z0 + 0.066, 0, 0, i / o.tel * IKI), { oyna: 0.05 });
    q.z('krm', [[G, z0 + 0.0], [G, z0 + 0.128], [G * 0.86, z0 + 0.150], [G * 0.55, z0 + 0.156]], 0, 0, 0, 16); q.z('celikY', [[G * 0.56, z0 + 0.150], [G * 0.56, z0 + 0.176], [G * 0.42, z0 + 0.184], [G * 0.16, z0 + 0.180], [0, z0 + 0.172]], 0, 0, 0, 14);
  }
  function uzakTeker(k, R, ad) { iki(k, q => { q.z('bandaj', [[R, 0.70], [R, 0.83], [R * 0.84, 0.83]], 0, 0, 0, 12); q.z(ad, [[R * 0.84, 0.825], [0, 0.80]], 0, 0, 0, 12, { ton: 0.55 }); }); }
  function tahrikTeker(k, ad, kn) {
    const d = k.d; d.kemik = kn; d.lod = 1; d.oy = 0.85; [[k, 0], [k.ayna, PI / 2]].forEach(([q, a]) => {
      telliTeker(q, TR, { seg: 40, tel: 14, gobek: 0.150, w: 0.036, jant: 0.052 }); const z0 = 0.690;
      q.g('krm', uzat(yumurta(0.165, 0.105, KOL), 0.085, 0.010), yer(0, 0, z0 + 0.128, 0, 0, a)); const px = cos(a) * KOL, py = sin(a) * KOL;       // krank kolu
      q.z('celikP', [[0.050, 0.855], [0.050, 1.083], [0.072, 1.084], [0.074, 1.112], [0.048, 1.122], [0, 1.120]], px, py, 0, 14);
      const L = [], b = a + PI, w = 0.86; for (let i = 0; i <= 10; i++) { const t = b - w + 2 * w * i / 10; L.push([cos(t) * 0.665, sin(t) * 0.665]); } for (let i = 6; i >= 0; i--) { const t = b - w * 0.92 + 2 * w * 0.92 * i / 6, r = 0.40 - 0.10 * cos((t - b) * 1.2); L.push([cos(t) * r, sin(t) * r]); } q.g('krm', uzat(L, 0.080, 0.008), yer(0, 0, z0 + 0.075));      // denge ağırlığı
    }); k.s('siyahP', [0, 0, -0.70], [0, 0, 0.70], 0.09, 10); d.lod = 2; uzakTeker(k, TR, 'krm');
  }
  function vagonTeker(k, r) { const p = [[r + 0.024, 0.700], [r + 0.026, 0.716], [r + 0.003, 0.730], [r, 0.824], [r - 0.012, 0.832], [r - 0.062, 0.830], [r - 0.070, 0.806], [r * 0.40, 0.790], [0.092, 0.842], [0, 0.846]]; iki(k, q => { q.z('bandaj', p.slice(0, 6), 0, 0, 0, 20); q.z('siyahP', p.slice(5), 0, 0, 0, 14, { es: 0.9 }); }); k.s('siyahP', [0, 0, -0.95], [0, 0, 0.95], 0.055, 6); }
  const yayG = () => kal('yay', () => torna([[0.050, 0], [0.068, 0.035], [0.050, 0.07], [0.068, 0.105], [0.050, 0.14], [0.068, 0.175], [0.050, 0.21]], 7, { keskin: 100 }));
  // Vagon bojisi: yük vagonlarında kemer demirli, yolcu vagonlarında ahşap kirişli ve dengeleyicili
  function boji(k, i, yon) {
    const a = AR[i], d = k.d, b0 = VAG + 7 * i + (yon > 0 ? 1 : 4), r = a.r, A = a.a, yk = a.ad === 'yolcu' || a.ad === 'posta'; d.kemik = b0; d.lod = 1; d.oy = 0.62;
    k.k('tahtaK', 0, r + 0.30, 0, 0.27, 0.20, 2.10, 0.01); k.k('tahtaK', 0, r - 0.12, 0, 0.30, 0.06, 1.9);
    iki(k, q => {
      const Z = 1.0; [-A, A].forEach(x => { q.k('siyahP', x, r, Z + 0.01, 0.20, 0.25, 0.19); q.k('siyah', x + 0.0, r + 0.01, Z + 0.115, 0.15, 0.17, 0.03, 0.008); });
      if (!yk) {
        q.serit('siyahP', [[-A - 0.20, r + 0.158], [-A + 0.16, r + 0.158], [-0.25, r + 0.40], [0.25, r + 0.40], [A - 0.16, r + 0.158], [A + 0.20, r + 0.158]], Z, 0.10, 0.026); q.serit('siyahP', [[-A - 0.20, r + 0.131], [-A + 0.16, r + 0.131], [-0.25, r - 0.17], [0.25, r - 0.17], [A - 0.16, r + 0.131], [A + 0.20, r + 0.131]], Z, 0.10, 0.026);
        q.k('siyahP', 0, r - 0.19, Z, 2 * A + 0.42, 0.022, 0.09); [-0.21, 0.21].forEach(x => { q.k('siyahP', x, r + 0.115, Z, 0.05, 0.57, 0.09); q.p('siyah', x, r + 0.413, Z, 0, 1, 0, 0.024); }); [-0.075, 0.075].forEach(x => q.g('siyahP', yayG(), yer(x, r - 0.10, Z)));
      } else {
        q.k('kahve', 0, r + 0.30, Z, 2 * A + 0.86, 0.17, 0.13, 0.012); q.serit('siyahP', [[-A, r + 0.145], [-A + 0.20, r + 0.13], [-0.42, r - 0.13], [0.42, r - 0.13], [A - 0.20, r + 0.13], [A, r + 0.145]], Z, 0.045, 0.075); [-0.36, 0.36].forEach(x => q.g('siyahP', yayG(), yer(x, r - 0.09, Z, 0, 0, 0, [1.05, 1.42, 1.05])));
        [-A, A].forEach(x => [-0.13, 0.13].forEach(u => q.k('siyahP', x + u, r + 0.02, Z, 0.035, 0.42, 0.10))); q.c('siyahP', [-A - 0.38, r + 0.21, Z], [A + 0.38, r + 0.21, Z], 0.02, 0.02);
      }
      [-1, 1].forEach(s => q.k('siyahP', s * (A + r + 0.045), r - 0.01, 0.765, 0.055, 0.25, 0.10));      // fren pabuçları
    }); [-1, 1].forEach(s => k.k('tahtaK', s * (A + r + 0.12), r - 0.03, 0, 0.09, 0.12, 1.75)); if (yk) [-1, 1].forEach(s => k.k('kahve', s * (A + 0.40), r + 0.30, 0, 0.12, 0.15, 1.9));
    d.lod = 2; iki(k, q => q.k('siyahP', 0, r + 0.12, 1.0, 2 * A + 0.3, 0.32, 0.10)); [1, -1].forEach((s, j) => { d.kemik = b0 + 1 + j; d.lod = 1; d.oy = 0.7; vagonTeker(k, r); d.lod = 2; uzakTeker(k, r, 'siyahP'); });
  }

  // =============================================================
  // 5) LOKOMOTİF
  // =============================================================
  function lokomotif(k) {
    const d = k.d, Y0 = 2.08, R0 = 0.66, Y1 = 2.14, R1 = 0.74; d.kemik = LOK; d.lod = 1; d.oy = 1;
    // --- kazan gömleği: mavimsi Rus sacı levhalar, araları çemberli ---
    [[-2.02, -0.55, 1, 1], [-0.55, 0.24, 1, 1], [0.24, 0.82, 1, 0], [0.82, 1.72, 0, 0], [1.72, 2.76, 0, 0], [2.76, 3.54, 0, 0]].forEach(([a, b, i, j]) => k.g('kazan', koni(a, i ? Y1 : Y0, i ? R1 : R0, b, j ? Y1 : Y0, j ? R1 : R0, 44), null, { oyna: 0.22 }));
    [[-0.55, 1], [0.24, 1], [0.82, 0], [1.72, 0], [2.76, 0], [3.48, 0]].forEach(([x, i]) => { const y = i ? Y1 : Y0, r = (i ? R1 : R0) + 0.006; k.x('pirinc', [[r, -0.026], [r, 0.026]], x, y, 0, 44); });
    // --- duman sandığı, kapağı, numara levhası ---
    k.x('is', [[0.648, 3.50], [0.648, 5.06], [0.664, 5.06], [0.664, 5.13], [0.61, 5.145], [0.50, 5.145], [0.485, 5.15], [0.478, 5.185], [0.40, 5.212], [0.20, 5.24], [0, 5.245]], 0, Y0, 0, 40); [3.58, 4.98].forEach(x => cember(k, 'is', x, Y0, 0.648, 28, -1.9, 1.9, 0.013));
    for (let i = 0; i < 22; i++) { const a = i / 22 * IKI; k.p('siyah', 5.137, Y0 + cos(a) * 0.637, sin(a) * 0.637, 1, 0, 0, 0.013); } for (let i = 0; i < 8; i++) k.ic(5.172, Y0, 0, (i + 0.5) / 8 * IKI).k('siyah', 0, 0.488, 0, 0.04, 0.10, 0.042, 0.006);
    [0.17, -0.17].forEach(h => k.c('siyah', [5.17, Y0 + h, -0.62], [5.236, Y0 + h * 0.9, -0.16], 0.02, 0.045)); k.s('siyah', [5.172, Y0 - 0.24, -0.60], [5.172, Y0 + 0.24, -0.60], 0.02, 8, { kapak: 1 });
    k.x('pirinc', [[0.172, 0], [0.178, 0.010], [0.172, 0.022], [0.152, 0.026], [0.145, 0.018], [0, 0.018]], 5.238, Y0, 0, 28); k.ic(5.258, Y0, 0, 0, PI / 2).yazi('n44', 0, 0, 0, 0.28);
    // --- elmas baca ---
    k.y('siyah', [[0.42, 2.58], [0.385, 2.70], [0.30, 2.78], [0.245, 2.88], [0.226, 3.02], [0.222, 3.32]], SX, 0, 0, 28); k.y('siyah', [[0.222, 3.315], [0.262, 3.32], [0.268, 3.34], [0.268, 3.375], [0.262, 3.395], [0.235, 3.40]], SX, 0, 0, 28); k.y('is', [[0.235, 3.395], [0.285, 3.47], [0.612, 3.90], [0.640, 3.935]], SX, 0, 0, 34);
    k.y('siyah', [[0.640, 3.93], [0.655, 3.94], [0.655, 4.005], [0.640, 4.015]], SX, 0, 0, 34); k.y('is', [[0.640, 4.01], [0.452, 4.275], [0.430, 4.30]], SX, 0, 0, 34); k.y('siyah', [[0.430, 4.295], [0.458, 4.30], [0.466, 4.325], [0.458, 4.355], [0.425, 4.362], [0.40, 4.35]], SX, 0, 0, 34); k.y('is', [[0.40, 4.352], [0.34, 4.22], [0.12, 4.12], [0, 4.12]], SX, 0, 0, 18, { oy: 0.15 }); cemberY(k, 'siyah', SX, 3.972, 0.655, 26, 0.013); cemberY(k, 'siyah', SX, 2.735, 0.352, 12, 0.016);
    // --- kum domu, buhar domu, emniyet supapları, düdük ---
    const dom = (x, r, y0, y1) => { k.y('bordo', [[r + 0.13, y0 - 0.13], [r + 0.105, y0 - 0.02], [r + 0.045, y0 + 0.05], [r + 0.015, y0 + 0.075]], x, 0, 0, 28); k.y('pirinc', [[r + 0.01, y0 + 0.07], [r + 0.030, y0 + 0.08], [r + 0.030, y0 + 0.105], [r, y0 + 0.115]], x, 0, 0, 28); k.y('bordo', [[r, y0 + 0.11], [r, y1 - 0.24]], x, 0, 0, 28); k.y('pirinc', [[r, y1 - 0.245], [r + 0.032, y1 - 0.230], [r + 0.037, y1 - 0.205], [r + 0.020, y1 - 0.180], [r - 0.01, y1 - 0.172]], x, 0, 0, 28); k.y('bordo', [[r - 0.008, y1 - 0.175], [r * 0.88, y1 - 0.10], [r * 0.62, y1 - 0.035], [r * 0.30, y1]], x, 0, 0, 28); };
    dom(2.15, 0.30, 2.74, 3.46); k.y('pirinc', [[0.092, 3.455], [0.098, 3.475], [0.06, 3.49], [0.045, 3.53], [0.055, 3.555], [0.035, 3.585], [0, 3.595]], 2.15, 0, 0, 16); dom(-0.12, 0.365, 2.88, 3.72); k.y('pirinc', [[0.115, 3.715], [0.15, 3.72], [0.15, 3.75], [0, 3.755]], -0.12, 0, 0, 18);
    [-0.075, 0.075].forEach(x => k.y('pirinc', [[0.038, 3.75], [0.034, 3.80], [0.030, 3.86], [0.048, 3.875], [0.048, 3.915], [0.022, 3.93], [0.018, 3.965], [0, 3.97]], -0.12 + x, 0, 0.03, 10)); k.y('pirinc', [[0.020, 3.70], [0.020, 3.86], [0.036, 3.875], [0.036, 3.90], [0.016, 3.905], [0.034, 3.918], [0.034, 4.02], [0.012, 4.04], [0, 4.055]], -0.12, 0, -0.12, 10); k.c('siyah', [-0.12, 3.86, -0.12], [-0.42, 3.90, -0.12], 0.012, 0.02); k.s('siyah', [-0.42, 3.90, -0.12], [-1.2, 3.60, -0.2], 0.006, 4);
    // --- çan askısı ---
    k.k('siyah', 3.22, 2.745, 0, 0.36, 0.04, 0.34, 0.008); iki(k, q => { q.b('siyah', [[3.22, 2.75, 0.12], [3.22, 2.82, 0.25], [3.22, 3.00, 0.305], [3.22, 3.17, 0.285]], t => 0.032 - 0.010 * t, 8); q.g('pirinc', kure(0.030, 9, 7), yer(3.22, 3.215, 0.285)); q.k('siyah', 3.22, 3.17, 0.285, 0.06, 0.06, 0.03, 0.006); });
    // --- büyük kutu fener ---
    const FX = 5.27, FY = 3.25; k.k('siyah', FX, 2.925, 0, 0.70, 0.028, 0.70, 0.006); iki(k, q => { q.c('siyah', [5.10, 2.55, 0.42], [5.56, 2.91, 0.30], 0.032, 0.04); q.c('siyah', [4.98, 2.62, 0.34], [4.98, 2.92, 0.30], 0.032, 0.04); q.ic(5.44, 2.72, 0.33, PI / 2 - 0.1).y('siyah', [[0.062, -0.01], [0.075, 0], [0.062, 0.01], [0.050, 0], [0.062, -0.01]], 0, 0, 0, 14); q.duvar('bordo', FX - 0.28, FX + 0.28, FY - 0.30, FY + 0.30, 0.30); q.cizgi('altin', FX - 0.25, FX + 0.25, FY - 0.27, FY + 0.27, 0.3025, 0.012); });
    { const n = []; for (let i = 0; i < 24; i++) { const a = -i / 24 * IKI; n.push([cos(a) * 0.255, sin(a) * 0.255]); } const q = k.ic(FX + 0.28, FY, 0, 0, PI / 2); q.g('bordo', uzat([[-0.30, -0.30], [0.30, -0.30], [0.30, 0.30], [-0.30, 0.30]], 0.02, 0, { delik: [n] }), yer(0, 0, -0.01)); k.ic(FX - 0.28, FY, 0, 0, -PI / 2).duvar('bordo', -0.30, 0.30, -0.30, 0.30, 0); k.k('bordo', FX, FY + 0.315, 0, 0.62, 0.035, 0.66, 0.010); k.k('bordo', FX, FY - 0.305, 0, 0.60, 0.02, 0.64); }
    k.x('ayna', [[0.250, -0.012], [0.235, -0.07], [0.19, -0.15], [0.12, -0.205], [0, -0.23]], FX + 0.28, FY, 0, 26, { es: 0 }); k.x('pirinc', [[0.250, -0.01], [0.292, 0], [0.300, 0.018], [0.294, 0.044], [0.268, 0.056], [0.252, 0.046], [0.250, 0.02]], FX + 0.28, FY, 0, 32); k.s('lamba', [FX + 0.16, FY - 0.05, 0], [FX + 0.16, FY + 0.10, 0], 0.028, 8, { tur: 8 }); k.y('pirinc', [[0.05, -0.16], [0.05, -0.08], [0.02, -0.05]], FX + 0.16, FY, 0, 10);
    { const q = k.ic(FX + 0.31, FY, 0, 0, PI / 2), n = []; for (let i = 0; i < 24; i++) { const a = i / 24 * IKI; n.push([cos(a) * 0.255, sin(a) * 0.255]); } q.cokgen('mercek', n, 0); } k.y('siyah', [[0.19, 3.58], [0.17, 3.625], [0.10, 3.67], [0.085, 3.75], [0.135, 3.765], [0.14, 3.79], [0.07, 3.845], [0.02, 3.86], [0, 3.89]], FX, 0, 0, 18); yanlar(k, (q, y) => q.yazi('fener44', y ? -FX : FX, FY, 0.304, 0.24));
    // --- yürüme sahanlığı, tırabzan ---
    iki(k, (q, s) => {
      q.k('tahtaK', 2.02, 1.692, 0.865, 5.94, 0.034, 0.585); q.k('pirinc', 2.02, 1.690, 1.165, 5.94, 0.052, 0.018, 0.004); [-0.3, 0.9, 2.12, 3.3, 4.6].forEach(x => { q.c('siyah', [x, 1.672, 1.12], [x, 1.50, 0.50], 0.035, 0.028); q.s('pirinc', [x, 2.50, x < 0.3 ? 0.62 : 0.50], [x, 2.50, 0.752], 0.012, 6); q.g('pirinc', kure(0.026, 8, 6), yer(x, 2.50, 0.752)); });
      q.s('celikP', [-0.94, 2.50, 0.752], [4.72, 2.50, 0.752], 0.016, 8, { pu: 0.7 }); q.b('celikP', [[4.70, 2.50, 0.752], [4.98, 2.47, 0.752], [5.16, 2.32, 0.752], [5.30, 1.95, 0.76], [5.46, 1.50, 0.78], [5.52, 1.17, 0.78]], 0.016, 7, { pu: 0.7, adim: 16 });
      // besleme suyu borusu ve çekvalfi, kum boruları
      q.y('pirinc', [[0.045, -0.10], [0.045, -0.05], [0.065, -0.045], [0.065, 0.05], [0.045, 0.06], [0.05, 0.10], [0.02, 0.12], [0, 0.125]], 2.98, 2.02, 0.735, 12); q.s('pirinc', [2.98, 2.0, 0.62], [2.98, 2.0, 0.72], 0.05, 10); q.b('bakir', [[2.98, 1.93, 0.735], [2.97, 1.78, 0.79], [2.80, 1.645, 1.02], [2.4, 1.632, 1.08], [0.6, 1.632, 1.08], [-0.7, 1.60, 1.08], [-0.92, 1.42, 1.08], [-0.95, 1.16, 1.06]], 0.026, 8, { adim: 30 });
      q.b('siyah', [[2.15, 2.86, 0.33], [2.12, 2.70, 0.47], [2.07, 2.36, 0.655], [2.03, 1.95, 0.72], [2.0, 1.72, 0.74]], 0.020, 6, { adim: 12 }); q.b('siyah', [[2.0, 1.67, 0.74], [1.97, 1.2, 0.76], [1.93, 0.62, 0.765], [1.86, 0.16, 0.765]], 0.020, 6, { adim: 8 });
      if (s > 0) { q.c('celikY', [-0.93, 1.93, 0.90], [1.98, 1.47, 0.90], 0.018, 0.052); q.c('siyah', [1.98, 1.52, 0.90], [1.98, 1.20, 0.70], 0.03, 0.05); }                                    // geri vites kolu (sağda)
      else { [[2.36, 0.145], [1.92, 0.125]].forEach(([y, r]) => { q.y('siyah', [[0, -0.19], [r + 0.02, -0.19], [r + 0.02, -0.16], [r, -0.155], [r, 0.155], [r + 0.02, 0.16], [r + 0.02, 0.19], [0, 0.19]], 1.28, y, 0.90, 18); [-0.08, 0.08].forEach(u => q.y('pirinc', [[r + 0.004, u - 0.014], [r + 0.004, u + 0.014]], 1.28, y, 0.90, 18)); }); q.y('siyah', [[0.06, 2.10], [0.06, 2.18]], 1.28, 0, 0.90, 10); q.b('bakir', [[1.28, 2.55, 0.90], [1.28, 2.66, 0.86], [0.9, 2.70, 0.74], [-0.9, 2.72, 0.76]], 0.018, 6); }   // hava pompası (solda)
    });
    // --- silindirler, buhar sandıkları ---
    k.k('siyah', SX, 1.13, 0, 0.70, 0.62, 1.30, 0.03); k.k('siyah', SX, 1.40, 0, 0.62, 0.20, 0.96, 0.06);
    iki(k, q => {
      q.x('celikY', [[0.05, -0.60], [0.085, -0.60], [0.085, -0.545], [0.245, -0.54], [0.288, -0.51], [0.292, -0.455]], SX, TR, SZ, 26); q.x('bordo', [[0.306, -0.46], [0.306, 0.46]], SX, TR, SZ, 30); [-0.43, -0.15, 0.15, 0.43].forEach(u => q.x('pirinc', [[0.311, -0.022], [0.311, 0.022]], SX + u, TR, SZ, 30)); q.x('celikP', [[0.292, 0.455], [0.290, 0.50], [0.245, 0.53], [0.11, 0.545], [0.105, 0.57], [0.055, 0.585], [0, 0.585]], SX, TR, SZ, 28, { pu: 0.8, es: 0.3 }); for (let i = 0; i < 10; i++) { const a = i / 10 * IKI; q.p('siyah', SX + 0.516, TR + cos(a) * 0.262, SZ + sin(a) * 0.262, 1, 0, 0, 0.018); }
      q.k('siyah', SX, 1.13, SZ, 0.66, 0.16, 0.36, 0.01); q.k('siyah', SX, 1.205, SZ - 0.02, 0.86, 0.035, 0.50, 0.006); q.k('bordo', SX, 1.37, SZ - 0.02, 0.78, 0.30, 0.44, 0.012); q.k('siyah', SX, 1.538, SZ - 0.02, 0.86, 0.045, 0.52, 0.012); q.cizgi('pirinc', SX - 0.33, SX + 0.33, 1.26, 1.48, SZ + 0.2025, 0.022); [-0.38, -0.13, 0.13, 0.38].forEach(x => [-0.24, 0.20].forEach(z => q.p('siyah', SX + x, 1.56, SZ + z, 0, 1, 0, 0.022)));
      q.y('pirinc', [[0.05, 1.56], [0.05, 1.60], [0.025, 1.61], [0.03, 1.66], [0, 1.68]], SX, 0, SZ, 10); q.k('siyah', 4.0, 1.36, SZ - 0.02, 0.07, 0.14, 0.14, 0.01); [SX - 0.40, SX + 0.40].forEach(x => { q.s('pirinc', [x, 0.50, SZ], [x, 0.36, SZ + 0.02], 0.020, 7); q.k('pirinc', x, 0.42, SZ + 0.01, 0.05, 0.03, 0.06); }); q.s('siyah', [SX - 0.42, 0.42, SZ + 0.05], [SX + 0.42, 0.42, SZ + 0.05], 0.010, 5);
      // kızak yolları ve köprüsü
      [0.112, -0.112].forEach(y => q.k('celikY', 3.30, TR + y, SZ, 1.20, 0.036, 0.075, 0.004)); q.k('siyah', 3.87, TR, SZ, 0.06, 0.30, 0.12, 0.006); q.k('siyah', 2.70, 1.36, SZ - 0.02, 0.055, 0.62, 0.36, 0.008); [0.17, -0.17].forEach(z => q.k('siyah', 2.70, 0.86, SZ + z, 0.055, 0.46, 0.035)); q.k('siyah', 2.70, 0.64, SZ, 0.055, 0.05, 0.38, 0.004); q.c('siyah', [3.36, 1.42, 0.78], [3.36, 0.98, 0.70], 0.05, 0.07); q.k('siyah', 3.36, 1.40, 0.86, 0.09, 0.07, 0.20, 0.01);
    });
    // --- şasi, ateş kutusu, yaylar, frenler ---
    d.oy = 0.55; iki(k, q => { q.k('siyahP', 1.40, 1.03, 0.555, 8.70, 0.11, 0.10); q.k('siyahP', -0.25, 0.47, 0.555, 4.10, 0.09, 0.09); [X1, X2].forEach(x => { [-0.20, 0.20].forEach(u => q.k('siyahP', x + u, 0.75, 0.555, 0.09, 0.50, 0.12)); q.g('siyahP', uzat([[-0.46, 0.03], [-0.30, -0.02], [0, -0.045], [0.30, -0.02], [0.46, 0.03], [0.46, 0.06], [0.2, 0.075], [0, 0.08], [-0.2, 0.075], [-0.46, 0.06]], 0.09, 0), yer(x, 1.28, 0.60)); q.k('siyahP', x, 1.16, 0.60, 0.10, 0.22, 0.10); }); q.serit('siyahP', [[X2 + 0.46, 1.30], [-0.55, 1.22], [-0.25, 1.17], [0.05, 1.22], [X1 - 0.46, 1.30]], 0.60, 0.06, 0.07); q.k('siyahP', X1 - TR - 0.045, 0.78, 0.765, 0.065, 0.32, 0.11, 0.01); q.k('siyahP', X2 - TR - 0.045, 0.78, 0.765, 0.065, 0.32, 0.11, 0.01); q.c('siyahP', [X1 - TR - 0.06, 0.78, 0.68], [X1 - TR - 0.02, 1.10, 0.62], 0.04, 0.03); q.c('siyahP', [4.5, 0.40, 0.42], [6.0, 0.62, 0.42], 0.05, 0.05); });
    k.k('is', -0.30, 1.10, 0, 1.74, 0.86, 1.04, 0.03); k.k('siyahP', -0.30, 0.56, 0, 1.60, 0.24, 0.92); iki(k, q => { for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) q.p('siyahP', -1.02 + i * 0.29, 0.82 + j * 0.22, 0.521, 0, 0, 1, 0.015); q.k('ates', -0.30, 0.685, 0.485, 1.2, 0.012, 0.02); }); k.k('ates', 0.51, 0.62, 0, 0.012, 0.06, 0.60); k.k('siyahP', -2.92, 1.03, 0, 0.16, 0.36, 2.1); k.k('siyahP', -2.86, 1.33, 0, 0.56, 0.03, 1.9); d.oy = 1;
    // --- kabin: cilalı ceviz, yaldız çizgili ---
    const kx0 = -2.80, kx1 = -0.93, KW = 1.335, SY = 3.30, kmr = z => SY + 0.02 + 0.40 * (1 - (z / 1.47) ** 2);
    iki(k, q => {
      q.g('ceviz', uzat([[kx0, 1.36], [kx1, 1.36], [kx1, SY], [kx0, SY]], 0.055, 0.005, { delik: [kemerli(-1.74, -1.08, 2.30, 3.04, 0.10), kemerli(-2.62, -1.92, 2.30, 3.04, 0.10)] }), yer(0, 0, KW), { oyna: 0.04 }); q.cizgi('altin', -2.71, -1.02, 1.46, 2.17, KW + 0.030, 0.016); q.cizgi('altin', -2.665, -1.065, 1.505, 2.125, KW + 0.030, 0.006);
      q.k('ceviz', -1.865, 2.262, KW + 0.045, 1.82, 0.045, 0.10, 0.010); q.k('kahve', -1.865, 1.385, KW + 0.018, 1.90, 0.075, 0.05, 0.008); [kx0 + 0.03, kx1 - 0.03].forEach(x => q.k('kahve', x, 2.34, KW + 0.012, 0.075, 1.90, 0.06, 0.008)); q.k('kahve', -1.865, 3.25, KW + 0.02, 1.90, 0.09, 0.05, 0.008);
      q.duvar('ceviz', -1.75, -1.07, 2.285, 3.06, KW - 0.035, [[-1.70, -1.12, 2.335, 3.0]], 0.024); q.d4('camD', [-1.705, 2.33, KW - 0.048], [-1.115, 2.33, KW - 0.048], [-1.115, 3.005, KW - 0.048], [-1.705, 3.005, KW - 0.048]); q.k('ceviz', -1.865, 3.30, 1.452, 2.60, 0.06, 0.032, 0.006);
      q.k('siyah', -2.86, 0.60, 1.18, 0.34, 0.028, 0.26, 0.005); q.k('siyah', -2.86, 0.95, 1.16, 0.32, 0.028, 0.22, 0.005); [-0.15, 0.15].forEach(u => q.k('siyah', -2.86 + u, 0.96, 1.08, 0.03, 0.76, 0.05)); q.s('pirinc', [kx0 - 0.05, 1.45, KW - 0.02], [kx0 - 0.05, 2.45, KW - 0.02], 0.014, 7); [1.45, 2.45].forEach(y => q.k('pirinc', kx0 - 0.02, y, KW - 0.02, 0.07, 0.035, 0.035));
      q.y('pirinc', [[0.035, 1.10], [0.05, 1.12], [0.05, 1.26], [0.03, 1.29], [0.03, 1.36]], -0.95, 0, 1.06, 10); q.k('kahve', -1.55, 1.62, 1.0, 0.95, 0.52, 0.42);
    });
    { const q = k.ic(kx1 - 0.03, 0, 0, 0, PI / 2), n = []; for (let i = 0; i <= 10; i++) { const z = KW - 2 * KW * i / 10; n.push([z, kmr(z) - 0.03]); } q.g('ceviz', uzat([[-KW, 1.36], [KW, 1.36], ...n], 0.05, 0.004, { delik: [kemerli(-1.24, -0.86, 2.30, 3.04, 0.08), kemerli(0.86, 1.24, 2.30, 3.04, 0.08)] }), null, { oyna: 0.04 }); [-1.05, 1.05].forEach(x => { q.duvar('ceviz', x - 0.2, x + 0.2, 2.285, 3.06, -0.01, [[x - 0.155, x + 0.155, 2.33, 3.0]], 0.02); q.d4('camD', [x - 0.16, 2.325, -0.02], [x + 0.16, 2.325, -0.02], [x + 0.16, 3.005, -0.02], [x - 0.16, 3.005, -0.02]); }); }
    { const n = [], x0 = -3.20, x1 = -0.60; for (let i = 0; i <= 14; i++) { const z = 1.47 - 2.94 * i / 14; n.push([z, kmr(z)]); } k.g('cati', kabuk(n, x0, x1), null, { tk: 1 }); k.g('cevizI', kabuk(n.slice().reverse().map(([z, y]) => [z, y - 0.05]), x0, x1), null, { oy: 0.4 });
      for (let i = 0; i < 14; i++) { const [a, p] = n[i], [b, q] = n[i + 1]; k.d4('ceviz', [x1, p - 0.05, a], [x1, q - 0.05, b], [x1, q, b], [x1, p, a]); k.d4('ceviz', [x0, q - 0.05, b], [x0, p - 0.05, a], [x0, p, a], [x0, q, b]); if (i > 1 && i < 12) k.d4('kahve', [kx0, q - 0.22, b], [kx0, p - 0.22, a], [kx0, p - 0.05, a], [kx0, q - 0.05, b]); } k.k('cati', -1.95, 3.765, 0, 0.66, 0.11, 0.56, 0.01); k.ic(-1.95, 3.87, 0, 0, 0, 0.16).k('cati', 0, 0, 0, 0.74, 0.03, 0.64, 0.006); }
    d.oy = 0.4; k.k('icDoseme', -1.92, 1.39, 0, 1.9, 0.06, 2.6); k.x('siyah', [[0, -2.07], [0.52, -2.07], [0.70, -2.05], [0.74, -2.01]], 0, Y1, 0, 24, { tur: 5 }); k.k('ates', -2.072, 1.80, 0, 0.02, 0.35, 0.45); k.k('siyah', -2.095, 1.80, 0, 0.04, 0.32, 0.42, 0.01, { tur: 5 }); [-0.2, 0.2].forEach(z => k.x('pirinc', [[0, -0.05], [0.07, -0.05], [0.085, -0.03], [0.085, 0.02]], -2.08, 2.62, z, 14, { tur: 5 }));
    k.c('celik', [-2.10, 2.36, 0.02], [-2.36, 2.44, 0.38], 0.03, 0.03, 0, { tur: 5 }); k.c('celik', [-2.22, 1.42, 0.66], [-2.36, 2.24, 0.66], 0.05, 0.022, 0, { tur: 5 }); k.b('bakir', [[-2.1, 2.5, -0.35], [-2.18, 2.3, -0.5], [-2.12, 1.9, -0.62], [-2.05, 1.5, -0.7]], 0.018, 6, { tur: 5 }); d.oy = 0.7; adam(k, -2.26, 1.97, 1.02, { ince: 1, g: 0, s: 2 }); adam(k.ayna, -2.22, 1.97, 0.98, { ince: 1, g: 5, s: 0 }); d.oy = 1; yanlar(k, (q, y) => q.yazi('kartal', y ? 1.865 : -1.865, 1.815, KW + 0.032, 0.34, { en: 0.92 }));
    // --- ön: tampon kirişi, sığır kapanı, basamaklar ---
    k.k('siyah', 5.42, 1.165, 0, 0.98, 0.030, 1.86, 0.006); k.k('krmT', 5.88, 1.00, 0, 0.21, 0.30, 2.56, 0.014); k.ic(5.985, 0, 0, 0, PI / 2).cizgi('altin', -1.22, 1.22, 0.885, 1.115, 0.003, 0.014); k.k('siyah', 7.03, 0.150, 0, 0.17, 0.09, 0.12, 0.01); k.c('krmT', [5.99, 1.10, 0], [7.04, 0.20, 0], 0.075, 0.065, 0.008); k.k('siyah', 6.05, 0.99, 0, 0.20, 0.15, 0.17, 0.012); k.c('siyah', [6.10, 1.05, 0], [6.96, 0.345, 0], 0.075, 0.055, 0.01); k.s('siyah', [6.10, 0.98, 0], [6.10, 1.16, 0], 0.018, 6, { kapak: 1 });
    iki(k, q => {
      q.c('krmT', [5.92, 0.155, 1.235], [7.06, 0.135, 0.02], 0.085, 0.075, 0.008); for (let i = 1; i <= 9; i++) { const t = i / 9.4; q.c('krmT', [7.03 - 1.06 * t, 0.175, 1.17 * t], [5.995, 1.02 - 0.03 * t, 0.10 + 0.93 * t], 0.052, 0.042, 0.006, { oyna: 0.22 }); } q.c('siyah', [5.98, 0.60, 0.62], [6.52, 0.585, 0.05], 0.02, 0.05);
      q.s('celik', [5.06, 1.76, 0.50], [5.86, 1.17, 0.86], 0.020, 8); q.y('pirinc', [[0.05, 1.15], [0.05, 1.17], [0.02, 1.19], [0.018, 1.34], [0.04, 1.36], [0.04, 1.40], [0.015, 1.42], [0.012, 1.50], [0, 1.51]], 5.88, 0, 1.12, 10); q.k('siyah', 5.34, 0.62, 1.16, 0.26, 0.025, 0.24, 0.004); [-0.11, 0.11].forEach(u => q.k('siyah', 5.34 + u, 0.88, 1.08, 0.025, 0.54, 0.045)); q.k('siyah', 5.18, 1.30, 0.86, 0.22, 0.22, 0.30, 0.01);
    });
    // --- hareketli parçalar ---
    [[k, KZR, ABR, YBR, VLR], [k.ayna, KZL, ABL, YBL, VLL]].forEach(([q, kz, ab, yb, vl]) => {
      d.oy = 1; d.kemik = kz; q.k('celikY', 0, 0, SZ, 0.25, 0.155, 0.088, 0.012); [0.084, -0.084].forEach(y => q.k('pirinc', 0, y, SZ, 0.32, 0.020, 0.10, 0.003, { tur: 1 })); q.s('celikP', [0.10, 0, SZ], [1.24, 0, SZ], 0.033, 12); q.k('celikY', 0.15, 0, SZ, 0.09, 0.10, 0.10, 0.012); q.z('celikP', [[0.05, 0], [0.05, 0.045], [0.02, 0.055], [0, 0.055]], 0, 0, SZ + 0.03, 12);
      d.kemik = ab; const L = BIYEL; q.k('celikY', 0.02, 0, SZ, 0.29, 0.19, 0.062, 0.012); q.k('celikY', 0.12, 0, SZ, 0.035, 0.235, 0.034, 0.004); q.g('celikY', uzat([[0.14, -0.062], [L - 0.08, -0.044], [L - 0.08, 0.044], [0.14, 0.062]], 0.024, 0), yer(0, 0, SZ)); [1, -1].forEach(s => q.c('celikY', [0.14, s * 0.056, SZ], [L - 0.07, s * 0.039, SZ], 0.052, 0.018, 0.003)); q.k('celikY', L, 0, SZ, 0.18, 0.135, 0.064, 0.010); q.y('pirinc', [[0.026, 0.09], [0.026, 0.135], [0.012, 0.145], [0.014, 0.16], [0, 0.165]], 0, 0, SZ, 8); q.y('pirinc', [[0.02, 0.06], [0.02, 0.10], [0, 0.11]], L, 0, SZ, 8);
      d.kemik = yb; const D = X2 - X1, Z = 1.052; [0, D].forEach(x => { q.k('celikY', x, 0, Z, 0.24, 0.175, 0.052, 0.012); q.k('celikY', x + (x ? 0.10 : -0.10), 0, Z, 0.03, 0.215, 0.03, 0.004); q.z('pirinc', [[0.092, 0], [0.090, 0.006], [0.050, 0.006]], x, 0, Z + 0.0255, 18); q.y('pirinc', [[0.024, 0.085], [0.024, 0.125], [0.01, 0.135], [0, 0.14]], x, 0, Z, 8); }); q.g('celikY', uzat([[D + 0.11, -0.045], [D / 2, -0.062], [-0.11, -0.045], [-0.11, 0.045], [D / 2, 0.062], [D + 0.11, 0.045]], 0.022, 0), yer(0, 0, Z)); [1, -1].forEach(s => { q.c('celikY', [D + 0.10, s * 0.042, Z], [D / 2, s * 0.058, Z], 0.046, 0.016, 0.003); q.c('celikY', [D / 2, s * 0.058, Z], [-0.10, s * 0.042, Z], 0.046, 0.016, 0.003); });
      d.kemik = vl; q.s('celikP', [3.38, 1.36, SZ - 0.02], [4.06, 1.36, SZ - 0.02], 0.018, 8); q.k('celikY', 3.38, 1.36, SZ - 0.02, 0.09, 0.07, 0.05, 0.008);
    });
    d.kemik = CAN; k.s('siyah', [0, 0, -0.29], [0, 0, 0.29], 0.016, 8); k.b('siyah', [[0, 0, -0.20], [0, 0.055, -0.13], [0, 0.0, 0], [0, 0.055, 0.13], [0, 0, 0.20]], 0.020, 6); k.y('pirinc', [[0.208, -0.345], [0.196, -0.312], [0.158, -0.262], [0.128, -0.20], [0.114, -0.12], [0.098, -0.06], [0.06, -0.03], [0, -0.022]], 0, 0, 0, 24, { oyna: 0 }); k.y('pirinc', [[0, -0.09], [0.09, -0.11], [0.14, -0.26], [0.196, -0.345], [0.208, -0.345]], 0, 0, 0, 20, { ton: 0.4 }); k.g('siyah', kure(0.032, 8, 6), yer(0, -0.31, 0)); k.c('siyah', [0, 0, 0.29], [-0.16, -0.06, 0.29], 0.015, 0.025);
    d.kemik = OBJ; d.oy = 0.5; k.k('siyahP', 0, OR + 0.16, 0, 1.0, 0.16, 0.90); iki(k, q => { q.k('siyahP', 0, OR + 0.13, 0.55, 2 * OA + 0.30, 0.10, 0.08); [-OA, OA].forEach(x => q.k('siyahP', x, OR, 0.55, 0.18, 0.22, 0.14)); });
    [OT1, OT2].forEach(b => { d.kemik = b; d.lod = 1; d.oy = 0.8; iki(k, q => telliTeker(q, OR, { seg: 28, tel: 10, gobek: 0.085, w: 0.026, jant: 0.030, bandaj: 0.050 })); k.s('siyahP', [0, 0, -0.70], [0, 0, 0.70], 0.06, 8); d.lod = 2; uzakTeker(k, OR, 'krm'); }); tahrikTeker(k, 'krm', TK1); tahrikTeker(k, 'krm', TK2);
    // --- uzaktan görünen sade hali ---
    d.kemik = LOK; d.lod = 2; d.oy = 1; k.g('kazan', koni(-1.0, Y1, R1, 0.5, Y1, R1, 14), null).g('kazan', koni(0.5, Y0, R0, 3.5, Y0, R0, 14), null); k.x('is', [[0.65, 3.5], [0.65, 5.1], [0, 5.2]], 0, Y0, 0, 14); k.y('is', [[0.32, 2.6], [0.225, 2.9], [0.225, 3.38], [0.64, 3.94], [0.64, 4.02], [0.44, 4.29], [0.44, 4.36], [0, 4.30]], SX, 0, 0, 12); [[2.15, 0.31, 2.7, 3.46], [-0.12, 0.38, 2.8, 3.74]].forEach(([x, r, a, b]) => k.y('bordo', [[r + 0.05, a], [r, a + 0.15], [r, b - 0.2], [0, b]], x, 0, 0, 10));
    k.k('siyah', FX, 3.25, 0, 0.58, 0.66, 0.62); k.k('pirinc', 3.22, 3.0, 0, 0.2, 0.36, 0.3); iki(k, q => { q.k('tahtaK', 2.02, 1.69, 0.86, 5.9, 0.05, 0.6); q.x('bordo', [[0, -0.5], [0.3, -0.5], [0.3, 0.5], [0, 0.5]], SX, TR, SZ, 10); q.k('siyah', SX, 1.36, SZ, 0.8, 0.38, 0.48); q.duvar('ceviz', kx0, kx1, 1.36, SY, KW + 0.02, [[-2.62, -1.92, 2.3, 3.02], [-1.74, -1.08, 2.3, 3.02]]); q.k('siyahP', 1.4, 1.03, 0.55, 8.7, 0.12, 0.1); q.d4('krmT', [5.98, 0.12, 1.24], [7.08, 0.12, 0], [6.0, 1.05, 0.06], [6.0, 1.05, 0.95]); });
    { const q = k.ic(kx1, 0, 0, 0, PI / 2); q.duvar('ceviz', -KW, KW, 1.36, SY + 0.1, 0); const n = []; for (let i = 0; i <= 6; i++) { const z = 1.47 - 2.94 * i / 6; n.push([z, kmr(z)]); } k.g('cati', kabuk(n, -3.2, -0.6)); k.g('cevizI', kabuk(n.slice().reverse(), -3.2, -0.6), null, { oy: 0.4 }); } k.k('siyahP', -0.3, 0.95, 0, 1.7, 1.1, 1.0); k.k('krmT', 5.88, 1.0, 0, 0.21, 0.30, 2.56);
    [[k, ABR, YBR], [k.ayna, ABL, YBL]].forEach(([q, ab, yb]) => { d.kemik = ab; q.k('celikY', BIYEL / 2, 0, SZ, BIYEL + 0.2, 0.12, 0.05); d.kemik = yb; q.k('celikY', (X2 - X1) / 2, 0, 1.05, X1 - X2 + 0.2, 0.12, 0.05); });
  }

  // =============================================================
  // 6) TENDER ve VAGONLAR
  // =============================================================
  // vagon ucu: kanca, zincir (q: +z dışarı bakan uç kalemi)
  function kanca(q, z, y = 0.86) { q.k('siyahP', 0, y, z + 0.12, 0.17, 0.15, 0.26, 0.01); q.b('siyah', [[-0.045, y, z + 0.16], [-0.05, y, z + 0.36], [0, y, z + 0.42], [0.05, y, z + 0.36], [0.045, y, z + 0.16]], 0.017, 5, { adim: 10 }); q.s('siyah', [0, y - 0.10, z + 0.18], [0, y + 0.13, z + 0.18], 0.016, 6); [-0.42, 0.42].forEach(x => q.b('siyahP', [[x, y + 0.06, z], [x, y - 0.13, z + 0.12], [x, y - 0.16, z + 0.24], [x * 0.96, y - 0.03, z + 0.34]], 0.013, 4, { adim: 6 })); }
  // alt gövde: boy kirişleri, gergi çubukları, fren silindiri
  function altTakim(k, L, y, gergi = 1.6) { const d = k.d, oy = d.oy; d.lod = 1; d.oy = 0.45; [-0.36, 0.36].forEach(z => k.k('tahtaK', 0, y - 0.10, z, 2 * L, 0.20, 0.13)); [-gergi, gergi].forEach(x => k.k('tahtaK', x, y - 0.12, 0, 0.20, 0.16, 2.30)); iki(k, q => [0.58, 1.08].forEach(z => { [-gergi, gergi].forEach(x => q.k('siyahP', x, y - 0.33, z, 0.05, 0.28, 0.05)); q.s('siyahP', [-L + 0.35, y - 0.04, z], [-gergi, y - 0.47, z], 0.014, 5); q.s('siyahP', [-gergi, y - 0.47, z], [gergi, y - 0.47, z], 0.014, 5); q.s('siyahP', [gergi, y - 0.47, z], [L - 0.35, y - 0.04, z], 0.014, 5); q.k('siyahP', 0, y - 0.47, z, 0.24, 0.05, 0.05); })); k.x('siyahP', [[0, -0.28], [0.17, -0.28], [0.17, 0.28], [0, 0.28]], 0.62, y - 0.36, 0.12, 12); k.s('siyahP', [0.3, y - 0.36, 0.12], [-2.4, y - 0.30, 0.05], 0.016, 5); d.oy = oy; }
  function frenCarki(q, x, z, y0, y1, yatay = true) { q.s('siyah', [x, y0, z], [x, y1, z], 0.016, 6); if (yatay) { const c = q.ic(x, y1, z); c.g('siyah', kal('cark', () => Sekil.halka(0.19, 0.014, 18, 5))); for (let i = 0; i < 5; i++) { const a = i / 5 * IKI; c.s('siyah', [0, -0.015, 0], [cos(a) * 0.185, 0, sin(a) * 0.185], 0.009, 4); } c.y('siyah', [[0.035, -0.02], [0.035, 0.01], [0, 0.025]], 0, 0, 0, 8); } }

  function tender(k, i) {
    const d = k.d, W = 1.22, A0 = -2.72, A1 = 2.36, R = 0.26, C = [[A1, -W]], dn = (cx, cz, a, b) => { for (let j = 0; j <= 5; j++) { const t = a + (b - a) * j / 5; C.push([cx + cos(t) * R, cz + sin(t) * R]); } }; dn(A0 + R, -W + R, -PI / 2, -PI); dn(A0 + R, W - R, PI, PI / 2); C.push([A1, W]); d.kemik = VAG + 7 * i;
    d.lod = 1; d.oy = 0.7; iki(k, q => { q.k('siyahP', 0, 0.985, 1.07, 5.86, 0.24, 0.14, 0.012); q.k('siyah', 2.70, 0.50, 1.20, 0.34, 0.028, 0.26, 0.005); q.k('siyah', 2.70, 0.84, 1.18, 0.34, 0.028, 0.22, 0.005); [-0.16, 0.16].forEach(u => q.k('siyah', 2.70 + u, 0.82, 1.10, 0.028, 0.68, 0.05)); }); [-2.92, 2.92].forEach(x => k.k('krmT', x, 0.985, 0, 0.17, 0.29, 2.46, 0.012)); d.oy = 1; k.k('siyah', 0, 1.128, 0, 5.86, 0.045, 2.50, 0.006);
    // su tankı: yuvarlak köşeli, dışa açılan yakalı, perçinli
    d.lod = 0; k.g('bordo', cevre(C, 1.15, 2.22), null, { oyna: 0 }); k.g('bordo', cevre(C, 2.22, 2.46, 0.0, 0.10), null, { oyna: 0 }); k.g('siyah', cevre(C, 2.20, 2.46, -0.012, 0.088, true), null); k.k('siyah', -1.80, 2.19, 0, 1.75, 0.03, 2.36); d.lod = 1; k.g('siyah', cevre(C, 1.15, 1.21, 0.012, 0.012)); k.g('siyah', cevre(C, 2.195, 2.235, 0.010, 0.012));
    { const n = C.map(([x, z], j) => { const a = C[max(0, j - 1)], b = C[min(C.length - 1, j + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = hypot(dx, dz); return [x - dz / L * 0.10, 2.462, z + dx / L * 0.10]; }); k.b('pirinc', n, 0.019, 7, { adim: 44 }); }
    iki(k, q => { q.k('siyah', 0.72, 2.19, 0.965, 3.30, 0.03, 0.48); q.k('siyah', 0.72, 1.80, 0.725, 3.30, 0.90, 0.02); q.k('bordo', A1 + 0.004, 1.685, 0.97, 0.02, 1.06, 0.50); q.s('pirinc', [A1 + 0.05, 1.25, W - 0.02], [A1 + 0.05, 2.36, W - 0.02], 0.014, 7); [1.25, 2.36].forEach(y => q.k('pirinc', A1 + 0.03, y, W - 0.02, 0.06, 0.035, 0.035)); for (let j = 0; j < 38; j++) { const x = -2.38 + j * 0.124; q.p('bordo', x, 1.245, W, 0, 0, 1, 0.012, { oyna: 0 }); q.p('bordo', x, 2.165, W, 0, 0, 1, 0.012, { oyna: 0 }); } [-0.95, 0.72].forEach(x => { for (let j = 0; j < 8; j++) q.p('bordo', x, 1.33 + j * 0.107, W, 0, 0, 1, 0.012, { oyna: 0 }); }); });
    for (let j = 0; j < 15; j++) [1.245, 2.165].forEach(y => k.p('bordo', A0, y, -0.90 + j * 0.128, -1, 0, 0, 0.012, { oyna: 0 }));
    yanlar(k, (q, y) => { const s = y ? 1 : -1; q.yazi('bati', s * 0.18, 1.70, W + 0.004, 0.36, { en: 0.98 }); q.cizgi('altin', s > 0 ? -2.24 : -2.34, s > 0 ? 2.34 : 2.24, 1.36, 2.05, W + 0.003, 0.014); q.cizgi('altin', s > 0 ? -2.19 : -2.29, s > 0 ? 2.29 : 2.19, 1.41, 2.0, W + 0.003, 0.006); });
    // kömür
    for (let j = 0; j < 4; j++) k.k('tahtaK', 2.30, 1.27 + j * 0.205, 0, 0.05, 0.19, 1.44, 0.005); { const nx = 13, nz = 7, P = [], W2 = [], yk = (x, z) => 2.08 + 0.58 * exp(-(((x - 0.15) / 1.25) ** 2)) * (1 - (z / 0.95) ** 2) + (fbm(x * 3.1, 0.3, z * 3.1, 3) - 0.5) * 0.34, p = (a, b) => { const x = -0.95 + 3.24 * a / nx, z = 0.72 - 1.44 * b / nz; return [x, yk(x, z), z]; }; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const v = [p(a, b), p(a + 1, b), p(a + 1, b + 1), p(a, b + 1)]; [0, 1, 2, 0, 2, 3].forEach(q => { P.push(...v[q]); W2.push(v[q][0], v[q][2]); }); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(W2, 2)); g.computeVertexNormals(); d.lod = 0; k.g('komur', g, null, { oyna: 0 }); d.lod = 1;
      const top = [0, 1, 2].map(j => { const g2 = new T.IcosahedronGeometry(1, 0), q = g2.attributes.position, h = new Map(); for (let a = 0; a < q.count; a++) { const key = [q.getX(a), q.getY(a), q.getZ(a)].map(v => v.toFixed(2)).join(); if (!h.has(key)) h.set(key, 0.62 + zar() * 0.62); const f = h.get(key); q.setXYZ(a, q.getX(a) * f, q.getY(a) * f, q.getZ(a) * f); } g2.computeVertexNormals(); return g2; }); for (let j = 0; j < 74; j++) { const x = -0.85 + zar() * 3.05, z = (zar() - 0.5) * 1.36, r = 0.045 + zar() * zar() * 0.095; k.g('komur', top[j % 3], yer(x, yk(x, z) + r * 0.35, z, zar() * 6, zar() * 6, 0, r), { oyna: 0.5, us: r }); } }
    k.y('siyah', [[0.25, 2.19], [0.25, 2.31], [0.27, 2.32], [0.27, 2.36], [0.06, 2.39], [0, 2.39]], -1.95, 0, 0, 20); k.k('siyah', -1.95, 2.42, 0, 0.16, 0.03, 0.04); k.k('tahtaK', -1.28, 2.32, 0, 0.42, 0.26, 1.5, 0.012);
    { const q = k.ic(A0, 0, 0, 0, -PI / 2); for (let j = 0; j < 4; j++) { q.k('siyah', 0.62, 1.38 + j * 0.24, 0.07, 0.36, 0.02, 0.02); [-0.18, 0.18].forEach(u => q.k('siyah', 0.62 + u, 1.38 + j * 0.24, 0.035, 0.02, 0.02, 0.07)); } q.k('siyah', -0.55, 1.95, 0.10, 0.24, 0.02, 0.18); q.y('siyah', [[0.07, 0], [0.075, 0.02], [0.075, 0.16], [0.05, 0.20], [0.03, 0.24], [0, 0.25]], -0.55, 1.96, 0.11, 10); kanca(q, 0.24); frenCarki(q, 0.95, 0.20, 1.0, 2.2); } d.lod = 1; altTakimTender(k);
    d.lod = 2; d.oy = 1; k.k('siyahP', 0, 1.02, 0, 5.86, 0.30, 2.40); iki(k, q => q.k('bordo', A1, 1.69, 0.97, 0.02, 1.06, 0.50));
  }
  function altTakimTender(k) { const d = k.d; d.oy = 0.45; k.k('tahtaK', 0, 0.90, 0, 5.6, 0.16, 0.5); k.s('siyahP', [2.4, 0.72, 0.1], [-2.4, 0.72, 0.1], 0.016, 5); d.oy = 1; }

  // Tek katlı kemer çatı profili (sağdan sola)
  const kemerProf = (W, y0, h, n) => { const L = []; for (let i = 0; i <= n; i++) { const z = W - 2 * W * i / n; L.push([z, y0 + h * (1 - (z / W) ** 2)]); } return L; };
  const ALT = aynaProf([[1.445, 3.035], [1.45, 3.075], [1.38, 3.155], [1.22, 3.245], [1.0, 3.325], [0.74, 3.392], [0.38, 3.44], [0, 3.455]]), UST = aynaProf([[0.815, 3.655], [0.82, 3.69], [0.72, 3.76], [0.50, 3.822], [0.25, 3.858], [0, 3.868]]);
  // Açık uç sahanlığı: q +z dışarı bakar, z = 0 gövde ucu; D sahanlık derinliği
  function sahanlik(q, D, o = {}) {
    const Z = D - 0.05, W = 1.10; q.k('tahtaK', 0, 1.145, D / 2, 2.30, 0.07, D, 0.006); q.k(o.kiris || 'kahve', 0, 1.04, D - 0.03, 2.36, 0.24, 0.11, 0.012); kanca(q, D, 0.90);
    [-1, 1].forEach(s => { q.s('siyah', [s * W, 1.18, Z], [s * W, o.ust || 3.12, Z], 0.021, 8); q.s('pirinc', [s * W, 2.12, Z], [s * 0.40, 2.12, Z], 0.018, 7); q.s('siyah', [s * W, 1.28, Z], [s * 0.40, 1.28, Z], 0.011, 5); q.s('siyah', [s * W, 1.98, Z], [s * 0.40, 1.98, Z], 0.011, 5); q.s('siyah', [s * 0.40, 1.18, Z], [s * 0.40, 2.13, Z], 0.018, 7); q.g('pirinc', kure(0.028, 7, 5), yer(s * 0.40, 2.15, Z)); for (let i = 1; i < 6; i++) { const x = s * (0.40 + (W - 0.40) * i / 6); q.s('siyah', [x, 1.28, Z], [x, 1.98, Z], 0.008, 4); }
      [[1.15, 0.86, 0.20], [1.245, 0.60, 0.20], [1.33, 0.35, 0.20]].forEach(([x, y, w]) => q.k('tahtaK', s * x, y, D * 0.5, w, 0.030, D - 0.16)); [0.07, D - 0.09].forEach(z => q.g('siyah', uzat(s > 0 ? [[1.03, 1.11], [1.22, 0.30], [1.42, 0.30], [1.42, 0.40], [1.20, 1.11]] : [[-1.20, 1.11], [-1.42, 0.40], [-1.42, 0.30], [-1.22, 0.30], [-1.03, 1.11]], 0.022, 0), yer(0, 0, z)));
      [0.05].forEach(z => { q.s('pirinc', [s * 1.33, 1.42, z + 0.03], [s * 1.33, 2.42, z + 0.03], 0.013, 6); [1.42, 2.42].forEach(y => q.k('pirinc', s * 1.33, y, z, 0.03, 0.03, 0.07)); }); });
    q.b('siyah', [[-0.40, 2.02, Z], [-0.2, 1.92, Z], [0, 1.885, Z], [0.2, 1.92, Z], [0.40, 2.02, Z]], 0.010, 4, { adim: 8 }); frenCarki(q, 0.72, D + 0.03, 0.95, 2.28);
  }

  function yolcu(k, i, no) {
    const d = k.d, Lb = 6.6, W = 1.38, n = 14, ad = 0.9; d.kemik = VAG + 7 * i; d.oy = 1; const pen = []; for (let j = 0; j < n; j++) { const x = (j - (n - 1) / 2) * ad; pen.push([x - 0.31, x + 0.31, 1.985, 2.725]); }
    yanlar(k, (q, y) => {
      d.lod = 0; q.duvar('sariL', -Lb, Lb, 1.02, 1.93, W); q.duvar('sari', -Lb, Lb, 2.72, 3.03, W, [], 0, { oyna: 0.04 }); d.lod = 1; q.duvar('sari', -Lb, Lb, 1.92, 2.73, W, pen, 0.06, { arka: 'icDuvar', oyna: 0.04 }); q.d4('icDuvar', [Lb, 1.18, W - 0.06], [-Lb, 1.18, W - 0.06], [-Lb, 1.985, W - 0.06], [Lb, 1.985, W - 0.06], { oy: 0.28 });
      q.k('yesilT', 0, 1.952, W + 0.016, 2 * Lb, 0.062, 0.048, 0.012); q.k('yesilT', 0, 1.045, W + 0.010, 2 * Lb, 0.075, 0.036, 0.008); q.k('yesilT', 0, 2.752, W + 0.008, 2 * Lb, 0.030, 0.028); q.k('yesilT', 0, 3.035, W + 0.030, 2 * Lb, 0.055, 0.085, 0.014); [-Lb + 0.045, Lb - 0.045].forEach(x => q.k('yesilT', x, 2.03, W + 0.008, 0.10, 1.96, 0.034, 0.008));
      pen.forEach(([a, b], j) => { q.pencere('kahve', a, b, 1.985, 2.725, W); if (zar() < 0.36) { const h = 0.16 + zar() * 0.30; q.d4('perde', [a + 0.02, 2.71 - h, W - 0.075], [b - 0.02, 2.71 - h, W - 0.075], [b - 0.02, 2.71, W - 0.075], [a + 0.02, 2.71, W - 0.075]); } q.k('yesilT', a - 0.14, 2.36, W + 0.004, 0.035, 0.72, 0.018); });
      q.yazi('bati', 0, 2.888, W + 0.004, 0.205, { en: 1.15 }); q.yazi(no, 0, 1.50, W + 0.004, 0.30); [-1, 1].forEach(s => q.yazi('sus', s * 5.6, 1.70, W + 0.004, 0.36, { en: s }));
      // içerisi: koltuklar, yolcular
      if (!y) for (let j = 0; j < n; j++) { const x = pen[j][0] + 0.06; [0.78, -0.78].forEach(z => { d.oy = 0.30; k.k('kadife', x, 1.88, z, 0.09, 0.66, 0.92); k.k('kadife', x + 0.28, 1.45, z, 0.46, 0.30, 0.92); d.oy = 0.42; if (zar() < 0.36) adam(k, x + 0.24, 1.60, z + (zar() < 0.5 ? 0.22 : -0.20) * Math.sign(z), {}); }); } d.oy = 1;
      d.lod = 2; q.duvar('sari', -Lb, Lb, 1.92, 2.73, W); pen.forEach(([a, b]) => q.d4('camO', [a, 1.985, W + 0.02], [b, 1.985, W + 0.02], [b, 2.725, W + 0.02], [a, 2.725, W + 0.02]));
    });
    d.lod = 1; k.d4('icDoseme', [-Lb, 1.19, W - 0.06], [Lb, 1.19, W - 0.06], [Lb, 1.19, -W + 0.06], [-Lb, 1.19, -W + 0.06], { oy: 0.25 }); k.d4('icTavan', [-Lb, 3.30, -W + 0.06], [Lb, 3.30, -W + 0.06], [Lb, 3.30, W - 0.06], [-Lb, 3.30, W - 0.06], { oy: 0.35 }); [-4, 0, 4].forEach(x => { k.s('pirinc', [x, 3.30, 0], [x, 3.02, 0], 0.012, 5, { tur: 5 }); k.y('lamba', [[0.02, 2.80], [0.055, 2.84], [0.05, 2.93], [0.03, 3.0]], x, 0, 0, 8); k.y('pirinc', [[0.04, 2.72], [0.07, 2.76], [0.06, 2.81], [0.02, 2.82]], x, 0, 0, 8, { tur: 5 }); });
    uclar(k, Lb, q => {
      d.lod = 1; q.duvar('sariL', -W, W, 1.02, 3.03, 0, [[-1.10, -0.56, 1.985, 2.70], [-0.38, 0.38, 1.18, 2.98], [0.56, 1.10, 1.985, 2.70]], 0.06, { arka: 'icDuvar' }); [-1.10, 0.56].forEach(x => q.pencere('kahve', x, x + 0.54, 1.985, 2.70, 0)); q.duvar('kahve', -0.38, 0.38, 1.18, 2.98, -0.03, [[-0.22, 0.22, 2.05, 2.78]], 0.03); q.d4('cam', [-0.225, 2.045, -0.05], [0.225, 2.045, -0.05], [0.225, 2.785, -0.05], [-0.225, 2.785, -0.05]); q.cizgi('yesilT', -0.27, 0.27, 1.32, 1.92, -0.027, 0.03); q.g('pirinc', kure(0.028, 8, 6), yer(0.31, 2.0, 0.0)); [-0.42, 0.42].forEach(x => q.k('yesilT', x, 2.08, 0.012, 0.075, 1.86, 0.03, 0.006)); q.k('yesilT', 0, 3.0, 0.012, 0.92, 0.07, 0.03, 0.006); q.cokgen('sari', [[-1.38, 3.02], [1.38, 3.02], ...ALT.filter(p => abs(p[0]) < 1.3).map(p => [p[0], p[1] - 0.01])], 0); sahanlik(q, 0.86);
      d.lod = 2; q.duvar('sari', -W, W, 1.02, 3.4, 0, [], 0, { ton: 0.8 }); q.k('siyahP', 0, 1.10, 0.43, 2.3, 0.18, 0.86);
    });
    // çatı: iki kademeli (havalandırma pencereli orta yükselti)
    d.lod = 0; k.g('cati', kabuk(ALT, -7.47, 7.47), null, { tk: 1 }); k.g('cati', kabuk(UST, -6.42, 6.42), null, { tk: 1 }); yanlar(k, q => { d.lod = 0; q.duvar('sari', -6.30, 6.30, 3.36, 3.68, 0.70, [], 0, { ton: 0.85 }); d.lod = 1; pen.forEach(([a, b]) => { q.d4('camO', [a + 0.04, 3.46, 0.704], [b - 0.04, 3.46, 0.704], [b - 0.04, 3.625, 0.704], [a + 0.04, 3.625, 0.704]); q.cizgi('kahve', a, b, 3.43, 3.645, 0.712, 0.035); }); }); d.lod = 1; k.g('icTavan', kabuk(ALT.slice().reverse().map(([z, y]) => [z * 0.985, y - 0.03]), -7.45, -6.6), null, { oy: 0.4, isik: 0 }); k.g('icTavan', kabuk(ALT.slice().reverse().map(([z, y]) => [z * 0.985, y - 0.03]), 6.6, 7.45), null, { oy: 0.4, isik: 0 });
    uclar(k, 0, q => { d.lod = 0; q.g('cati', burunG(6.42, 7.30)); d.lod = 1; q.g('yesilT', kenarSerit(ALT, 7.47, 0.075), null); }); [-5.2, -2.6, 0, 2.6, 5.2].forEach((x, j) => k.y('siyah', [[0.075, 0], [0.07, 0.17], [0.125, 0.18], [0.125, 0.205], [0.05, 0.25], [0, 0.255]], x, 3.80, j % 2 ? 0.36 : -0.36, 9)); k.y('is', [[0.065, 3.7], [0.065, 4.12], [0.11, 4.13], [0.11, 4.16], [0, 4.22]], 5.9, 0, -0.30, 10);
    d.lod = 1; altTakim(k, Lb, 1.10, 2.0); d.oy = 0.6; k.k('tahtaK', -2.9, 0.62, 0.86, 1.1, 0.36, 0.46, 0.01); k.x('siyahP', [[0, -0.7], [0.18, -0.7], [0.18, 0.7], [0, 0.7]], 2.9, 0.66, -0.80, 12); d.oy = 1; d.lod = 2; k.k('siyahP', 0, 0.95, 0, 2 * Lb, 0.18, 2.4);
  }
  const altY = z => { z = abs(z); for (let i = 1; i < 8; i++) if (z >= ALT[i][0]) { const a = ALT[i - 1], b = ALT[i]; return b[1] + (a[1] - b[1]) * (z - b[0]) / ((a[0] - b[0]) || 1); } return ALT[7][1]; };
  // iki profil arasında geçiş yüzeyi (uç kalemi: profil z'si yerel x olur, uzunluk +z)
  function gec(a, za, b, zb) { const P = [], W = [], I = []; for (let i = 0; i < a.length; i++) { P.push(a[i][0], a[i][1], za, b[i][0], b[i][1], zb); W.push(a[i][0], za, b[i][0], zb); if (i) { const s = i * 2; I.push(s - 2, s + 1, s - 1, s - 2, s, s + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(W, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
  const burunG = (za, zb) => { const e = altY(0.80) - 0.01, a = [[0.815, e], ...UST, [-0.815, e]], z = a.length - 1; return gec(a, za, a.map(([x], i) => [x * 0.98, altY(x * 0.98) + (i === 0 || i === z ? -0.01 : 0.012)]), zb); };
  function kenarSerit(n, z, h) { const P = [], N = [], W = [], I = []; n.forEach(([x, y], i) => { P.push(x, y - h, z, x, y, z); N.push(0, 0, 1, 0, 0, 1); W.push(0, x, h, x); if (i) { const s = i * 2; I.push(s, s - 2, s - 1, s, s - 1, s + 1); } }); return geoYap(P, N, W, I); }

  function posta(k, i) {
    const d = k.d, Lb = 6.35, W = 1.38; d.kemik = VAG + 7 * i; d.oy = 1; const D = [[-4.60, -3.10, 1.18, 2.86], [-1.95, -1.45, 2.02, 2.58], [-0.25, 0.25, 2.02, 2.58], [1.45, 1.95, 2.02, 2.58], [3.10, 4.60, 1.18, 2.86]];
    yanlar(k, (q, y) => {
      d.lod = 0; q.duvar('yesilL', -Lb, Lb, 1.02, 3.03, W, D, 0.07); d.lod = 1; q.k('kahve', 0, 1.045, W + 0.010, 2 * Lb, 0.075, 0.036, 0.008); q.k('kahve', 0, 3.035, W + 0.030, 2 * Lb, 0.055, 0.085, 0.014); [-Lb + 0.045, Lb - 0.045].forEach(x => q.k('kahve', x, 2.03, W + 0.008, 0.10, 1.96, 0.034, 0.008)); [[-2.98, 2.98]].forEach(([a, b]) => q.k('kahve', 0, 1.78, W + 0.012, b - a, 0.05, 0.034, 0.008)); q.k('siyah', 0.15, 2.93, W + 0.055, 2 * 5.75, 0.045, 0.022);
      D.slice(1, 4).forEach(([a, b, c, e]) => { q.cizgi('kahve', a - 0.06, b + 0.06, c - 0.06, e + 0.06, W + 0.010, 0.065); q.duvar('kahve', a, b, c, e, W - 0.03, [[a + 0.04, b - 0.04, c + 0.04, e - 0.04]], 0.02); q.d4('camO', [a, c, W - 0.052], [b, c, W - 0.052], [b, e, W - 0.052], [a, e, W - 0.052]); for (let j = 1; j < 5; j++) q.s('siyah', [a + (b - a) * j / 5, c, W - 0.012], [a + (b - a) * j / 5, e, W - 0.012], 0.008, 4); });
      D.filter((v, j) => j === 0 || j === 4).forEach(([a, b, c, e], j) => { const acik = j === 1, kx = (a + b) / 2 + (acik ? 1.05 : 0), z = W + 0.040; if (acik && kx + 0.8 > Lb) return; [a - 0.03, b + 0.03].forEach(x => q.k('kahve', x, (c + e) / 2, W + 0.008, 0.07, e - c + 0.06, 0.03, 0.006)); q.duvar('yesilL', kx - 0.78, kx + 0.78, c - 0.02, e + 0.02, z, [[kx - 0.42, kx + 0.42, 2.14, 2.66]], 0.03); [[kx - 0.72, 1], [kx + 0.72, 1], [kx, 0]].forEach(([x, u]) => q.k('kahve', x, u ? 2.02 : 1.62, z + 0.010, 0.11, u ? 1.70 : 0.80, 0.022, 0.005)); [1.24, 2.04, 2.78].forEach(yy => q.k('kahve', kx, yy, z + 0.012, 1.54, 0.10, 0.022, 0.005)); q.d4('camO', [kx - 0.42, 2.14, z - 0.028], [kx + 0.42, 2.14, z - 0.028], [kx + 0.42, 2.66, z - 0.028], [kx - 0.42, 2.66, z - 0.028]); [-0.5, 0.5].forEach(u => { q.k('siyah', kx + u, 2.90, z + 0.024, 0.06, 0.16, 0.02); q.z('siyah', [[0.05, 0], [0.05, 0.02], [0, 0.022]], kx + u, 2.985, z + 0.02, 10); }); q.b('pirinc', [[kx - 0.60, 1.86, z + 0.02], [kx - 0.60, 1.88, z + 0.07], [kx - 0.60, 2.08, z + 0.07], [kx - 0.60, 2.10, z + 0.02]], 0.010, 5, { adim: 6 }); });
      q.yazi('posta', -2.52, 2.30, W + 0.004, 0.26, { en: 0.72 }); q.yazi('bagaj', 2.52, 2.30, W + 0.004, 0.26, { en: 0.72 }); q.yazi('bati', 0, 1.42, W + 0.004, 0.30, { en: 1.02 }); q.yazi('sus', -5.55, 2.72, W + 0.004, 0.30); q.yazi('sus', 5.55, 2.72, W + 0.004, 0.30, { en: -1 });
      d.lod = 2; D.forEach(([a, b, c, e], j) => q.d4(j % 4 ? 'camO' : 'yesilT', [a, c, W + 0.01], [b, c, W + 0.01], [b, e, W + 0.01], [a, e, W + 0.01]));
    });
    // iç: açık kapıdan görünen sandıklar, posta çuvalları
    d.lod = 1; d.oy = 0.30; k.d4('icDoseme', [-Lb, 1.18, W - 0.08], [Lb, 1.18, W - 0.08], [Lb, 1.18, -W + 0.08], [-Lb, 1.18, -W + 0.08]); k.d4('icTavan', [-Lb, 3.0, -W + 0.08], [Lb, 3.0, -W + 0.08], [Lb, 3.0, W - 0.08], [-Lb, 3.0, W - 0.08]); yanlar(k, q => q.duvar('icDuvar', -Lb, Lb, 1.18, 3.0, W - 0.07, D, 0, { arka: 'icDuvar', oy: 0 })); d.oy = 0.45;
    [[-4.2, 0], [-3.5, 1], [3.5, 0], [4.25, 1], [2.7, 2], [-2.7, 2]].forEach(([x, t]) => { const r = zar() * 0.3 - 0.15, z = x > 0 ? 0.30 : -0.30; if (t === 0) { k.ic(x, 1.48, z, 0, r).k('sandik', 0, 0, 0, 0.78, 0.58, 0.62, 0.012); k.ic(x + 0.05, 1.95, z, 0, r + 0.3).k('kadife', 0, 0, 0, 0.60, 0.34, 0.42, 0.03); } else if (t === 1) { [[0, 0], [0.3, 0.25], [-0.2, 0.3]].forEach(([u, v]) => k.g('g3', kure([0.26, 0.32, 0.22], 8, 6), yer(x + u, 1.44, z + v, 0, zar() * 3))); k.g('g5', kure([0.28, 0.20, 0.24], 8, 6), yer(x, 1.82, z + 0.12)); } else k.k('sandik', x, 1.62, z, 0.7, 0.86, 0.7, 0.012); }); adam(k, 2.75, 2.05, 0.95, { yon: -PI / 2, g: 0, s: 0 }); d.oy = 1; [3.85, -3.85].forEach(x => { k.s('pirinc', [x, 3.0, 0], [x, 2.88, 0], 0.012, 5, { tur: 5 }); k.y('lamba', [[0.02, 2.68], [0.055, 2.72], [0.05, 2.82], [0.03, 2.88]], x, 0, 0, 8); });
    uclar(k, Lb, q => { d.lod = 0; q.duvar('yesilL', -W, W, 1.02, 3.03, 0); q.cokgen('yesilT', [[-1.38, 3.02], [1.38, 3.02], ...ALT.filter(p => abs(p[0]) < 1.3).map(p => [p[0], p[1] - 0.01])], 0); d.lod = 1; q.k('kahve', 0, 2.09, 0.005, 0.80, 1.82, 0.03, 0.006); q.d4('camO', [-0.2, 2.1, 0.022], [0.2, 2.1, 0.022], [0.2, 2.75, 0.022], [-0.2, 2.75, 0.022]); sahanlik(q, 0.60, { ust: 3.10 }); d.lod = 2; q.k('siyahP', 0, 1.10, 0.30, 2.3, 0.18, 0.60); });
    d.lod = 0; k.g('cati', kabuk(ALT, -6.96, 6.96), null, { tk: 1 }); k.g('cati', kabuk(UST, -5.92, 5.92), null, { tk: 1 }); yanlar(k, q => { d.lod = 0; q.duvar('yesilT', -5.80, 5.80, 3.36, 3.68, 0.70); d.lod = 1; for (let j = -5; j <= 5; j++) q.d4('camO', [j - 0.24, 3.46, 0.704], [j + 0.24, 3.46, 0.704], [j + 0.24, 3.625, 0.704], [j - 0.24, 3.625, 0.704]); }); uclar(k, 0, q => { d.lod = 0; q.g('cati', burunG(5.92, 6.80)); d.lod = 1; q.g('kahve', kenarSerit(ALT, 6.96, 0.075), null); }); d.lod = 1; [-4.4, -1.5, 1.5, 4.4].forEach((x, j) => k.y('siyah', [[0.075, 0], [0.07, 0.17], [0.125, 0.18], [0.125, 0.205], [0.05, 0.25], [0, 0.255]], x, 3.80, j % 2 ? 0.36 : -0.36, 9));
    altTakim(k, Lb, 1.10, 1.8); d.lod = 2; k.k('siyahP', 0, 0.95, 0, 2 * Lb, 0.18, 2.4);
  }

  function yuk(k, i, o) {
    const d = k.d, L = 5.0, W = 1.33, B = o.b, Q = o.d, us = { us: 0.66 }; d.kemik = VAG + 7 * i; d.oy = 1;
    yanlar(k, (q, y) => {
      d.lod = 0; q.duvar(B, -L, L, 1.0, 3.13, W, [], 0, us); d.lod = 1; q.k(Q, 0, 1.03, W + 0.012, 2 * L, 0.17, 0.036, 0.006); q.k(Q, 0, 3.09, W + 0.012, 2 * L, 0.10, 0.036, 0.006); [-L + 0.05, L - 0.05].forEach(x => q.k(Q, x, 2.06, W + 0.010, 0.11, 2.10, 0.030, 0.006)); [-2.2, 2.2, -3.6, 3.6].forEach(x => q.k('siyahP', x, 1.03, W + 0.034, 0.10, 0.20, 0.010));
      // sürgülü kapı: kuşaklar, askı rayı, mandal
      const z = W + 0.055, x0 = y ? 0.12 : -0.05; q.k(B, x0, 2.03, z - 0.02, 1.86, 1.92, 0.045, 0.004, { damar: 'y', us: 0.66 }); [-0.86, 0.86].forEach(u => q.k(Q, x0 + u, 2.03, z + 0.013, 0.13, 1.92, 0.026, 0.005)); [1.14, 2.03, 2.92].forEach(h => q.k(Q, x0, h, z + 0.013, 1.60, 0.13, 0.026, 0.005)); [[1.22, 1.95], [2.11, 2.84]].forEach(([a, b]) => q.c(Q, [x0 - 0.76, a, z + 0.012], [x0 + 0.76, b, z + 0.012], 0.020, 0.10, 0.004)); q.k('siyah', x0 + 0.85, 3.035, z + 0.030, 3.9, 0.05, 0.022); [-0.62, 0.62].forEach(u => { q.k('siyah', x0 + u, 2.94, z + 0.034, 0.07, 0.24, 0.014); q.z('siyah', [[0.055, 0], [0.055, 0.02], [0, 0.022]], x0 + u, 3.075, z + 0.03, 10); }); q.k('siyah', x0 - 0.98, 1.98, z + 0.02, 0.26, 0.05, 0.022, 0.005); q.s('siyah', [x0 - 0.90, 1.80, z + 0.045], [x0 - 0.90, 2.02, z + 0.045], 0.012, 5); q.k('siyahP', x0 + 0.85, 1.085, z + 0.03, 3.9, 0.035, 0.03);
      for (let j = 0; j < 5; j++) { const yy = 1.25 + j * 0.40; q.s('siyah', [L - 0.62, yy, W + 0.075], [L - 0.16, yy, W + 0.075], 0.011, 5); [L - 0.62, L - 0.16].forEach(x => q.k('siyah', x, yy, W + 0.045, 0.022, 0.04, 0.07)); } q.b('siyah', [[L - 0.62, 0.98, W - 0.02], [L - 0.60, 0.56, W + 0.0], [L - 0.18, 0.56, W + 0.0], [L - 0.16, 0.98, W - 0.02]], 0.012, 5, { adim: 12 });
      q.yazi(o.y, -3.15, 2.10, W + 0.004, 1.28); q.yazi('bati', 3.0, 2.72, W + 0.004, 0.17, { en: 1.0 });
    });
    uclar(k, L, (q, s) => { d.lod = 0; q.duvar(B, -W, W, 1.0, 3.13, 0, [], 0, us); q.cokgen(B, [[-W, 3.13], [W, 3.13], [0, 3.60]], 0, us); d.lod = 1; q.k(Q, 0, 0.99, 0.045, 2.62, 0.26, 0.12, 0.012); [-W + 0.05, W - 0.05].forEach(x => q.k(Q, x, 2.06, 0.010, 0.11, 2.10, 0.030)); kanca(q, 0.09, 0.90); for (let j = 0; j < 6; j++) { const yy = 1.25 + j * 0.38; q.s('siyah', [0.66, yy, 0.075], [1.14, yy, 0.075], 0.011, 5); [0.66, 1.14].forEach(x => q.k('siyah', x, yy, 0.04, 0.022, 0.04, 0.07)); } if (s < 0) frenCarki(q, -0.42, 0.13, 1.0, 3.98); });
    // çatı: enine tahtalar + üstünde yürüme kalası
    d.lod = 0; k.g(B, kabuk([[W + 0.10, 3.105], [W + 0.10, 3.135], [0, 3.625], [-W - 0.10, 3.135], [-W - 0.10, 3.105]], -L - 0.08, L + 0.08, 20), null, { tk: 1, us: 0.6, ton: 0.72, tur: 2 }); d.lod = 1; [-0.21, 0, 0.21].forEach(z => k.k('tahtaG', 0, 3.725, z, 2 * L + 0.5, 0.032, 0.195, 0.004, { tur: 2 })); for (let j = -4; j <= 4; j++) k.k('tahtaK', j * 1.22, 3.665, 0, 0.09, 0.09, 0.62); d.lod = 2; k.k('tahtaG', 0, 3.725, 0, 2 * L + 0.5, 0.04, 0.62, 0, { tur: 2 }); yanlar(k, q => q.duvar(Q, -0.95, 0.95, 1.1, 2.95, W + 0.04, [], 0, { ton: 0.85 }));
    altTakim(k, L, 1.02, 1.5); d.lod = 2; k.k('siyahP', 0, 0.88, 0, 2 * L, 0.18, 2.3);
  }

  function frenci(k, i) {
    const d = k.d, Lb = 3.55, W = 1.33, us = { us: 0.9 }, PR = kemerProf(1.43, 3.03, 0.42, 12), KX = -0.75, KL = 1.05, KY = 1.0; d.kemik = VAG + 7 * i; d.oy = 1; const P = [[-2.45, -1.85, 1.95, 2.65], [0.35, 0.95, 1.95, 2.65], [1.95, 2.55, 1.95, 2.65]];
    yanlar(k, (q, y) => { const Pn = y ? P.map(([a, b, c, e]) => [-b, -a, c, e]).reverse() : P; d.lod = 0; q.duvar('kirmiziL', -Lb, Lb, 1.02, 3.05, W, Pn, 0.06, us); d.lod = 1; q.k('kirmiziT', 0, 1.045, W + 0.010, 2 * Lb, 0.09, 0.036, 0.008); q.k('kirmiziT', 0, 3.03, W + 0.022, 2 * Lb, 0.075, 0.065, 0.012); [-Lb + 0.05, Lb - 0.05].forEach(x => q.k('kirmiziT', x, 2.03, W + 0.008, 0.11, 1.96, 0.034, 0.008)); Pn.forEach(([a, b, c, e]) => { q.cizgi('krem', a - 0.065, b + 0.065, c - 0.065, e + 0.065, W + 0.012, 0.07); q.pencere('krem', a, b, c, e, W); q.d4('camO', [a, c, W - 0.10], [b, c, W - 0.10], [b, e, W - 0.10], [a, e, W - 0.10], { pu: 1.2 }); }); q.yazi('frenci', y ? 0.75 : -0.75, 1.42, W + 0.004, 0.26, { en: 0.9 }); q.yazi('n7', y ? 0.45 : -0.45, 2.30, W + 0.004, 0.50); d.lod = 2; Pn.forEach(([a, b, c, e]) => q.d4('camO', [a, c, W + 0.01], [b, c, W + 0.01], [b, e, W + 0.01], [a, e, W + 0.01])); });
    uclar(k, Lb, (q, s) => { d.lod = 0; q.duvar('kirmiziL', -W, W, 1.02, 3.05, 0, [], 0, us); q.cokgen('kirmiziT', [[-W, 3.04], [W, 3.04], ...PR.filter(p => abs(p[0]) < 1.25).map(p => [p[0], p[1] - 0.02])], 0); d.lod = 1; q.k('krem', 0, 2.09, 0.005, 0.84, 1.88, 0.03, 0.006); q.k('kirmiziT', 0, 2.07, 0.012, 0.70, 1.76, 0.03, 0.005); q.d4('camO', [-0.21, 2.12, 0.029], [0.21, 2.12, 0.029], [0.21, 2.76, 0.029], [-0.21, 2.76, 0.029]); q.cizgi('krem', -0.25, 0.25, 2.08, 2.80, 0.031, 0.045); q.g('pirinc', kure(0.026, 8, 6), yer(0.27, 2.0, 0.04)); sahanlik(q, 0.84, { kiris: 'kirmiziT', ust: 3.10 });
      [-0.98, -0.62].forEach(x => q.s('siyah', [x, 1.18, 0.80], [x, 3.62, 0.66], 0.014, 6)); for (let j = 0; j < 8; j++) { const t = (j + 0.5) / 8; q.s('siyah', [-0.98, 1.18 + 2.44 * t, 0.80 - 0.14 * t], [-0.62, 1.18 + 2.44 * t, 0.80 - 0.14 * t], 0.010, 5); }
      if (s < 0) [-1.28, 1.28].forEach(x => { const c = q.ic(x, 2.52, 0.07); c.k('siyah', 0, -0.13, 0, 0.17, 0.03, 0.17); c.k('siyah', 0, 0, 0, 0.13, 0.22, 0.13, 0.01); c.y('siyah', [[0.09, 0.11], [0.05, 0.17], [0.03, 0.20], [0.05, 0.215], [0, 0.23]], 0, 0, 0, 9); c.z('kirmiziCam', [[0.052, 0.066], [0.045, 0.085], [0.02, 0.096], [0, 0.098]], 0, 0, 0, 12); c.z('pirinc', [[0.06, 0.062], [0.066, 0.072], [0.054, 0.078]], 0, 0, 0, 12); }); d.lod = 2; q.k('siyahP', 0, 1.10, 0.42, 2.3, 0.18, 0.84); });
    d.lod = 0; k.g('cati', kabuk(PR, -4.42, 4.42), null, { tk: 1 }); d.lod = 1; k.g('kirmiziT', kabuk(PR.slice().reverse().map(([z, y]) => [z, y - 0.03]), -4.40, -Lb), null, { oy: 0.4 }); k.g('kirmiziT', kabuk(PR.slice().reverse().map(([z, y]) => [z, y - 0.03]), Lb, 4.40), null, { oy: 0.4 }); uclar(k, 4.42, q => q.g('kirmiziT', kenarSerit(PR, 0, 0.07)));
    // kule: dört yanı pencereli gözcü yeri
    const kp = [[-KL + 0.12, -0.04, 3.62, 4.02], [0.04, KL - 0.12, 3.62, 4.02]], q0 = k.ic(KX, 0, 0); yanlar(q0, q => { d.lod = 0; q.duvar('kirmiziL', -KL, KL, 3.20, 4.13, KY, kp, 0.05, us); d.lod = 1; kp.forEach(([a, b, c, e]) => { q.cizgi('krem', a - 0.05, b + 0.05, c - 0.05, e + 0.05, KY + 0.010, 0.055); q.pencere('krem', a, b, c, e, KY); q.d4('camO', [a, c, KY - 0.09], [b, c, KY - 0.09], [b, e, KY - 0.09], [a, e, KY - 0.09], { pu: 1.2 }); }); d.lod = 2; kp.forEach(([a, b, c, e]) => q.d4('camO', [a, c, KY + 0.01], [b, c, KY + 0.01], [b, e, KY + 0.01], [a, e, KY + 0.01])); });
    uclar(q0, KL, q => { d.lod = 0; q.duvar('kirmiziL', -KY, KY, 3.25, 4.13, 0, [], 0, us); [-0.86, 0.08].forEach(x => { d.lod = 0; q.d4('camO', [x, 3.66, 0.012], [x + 0.78, 3.66, 0.012], [x + 0.78, 4.02, 0.012], [x, 4.02, 0.012]); d.lod = 1; q.cizgi('krem', x - 0.03, x + 0.81, 3.63, 4.05, 0.022, 0.055); q.k('krem', x + 0.39, 3.84, 0.018, 0.03, 0.36, 0.02); }); }); const KPR = kemerProf(1.12, 4.12, 0.20, 8); d.lod = 0; q0.g('cati', kabuk(KPR, -KL - 0.14, KL + 0.14), null, { tk: 1 }); d.lod = 1; uclar(q0, KL + 0.14, q => { q.g('kirmiziT', kenarSerit(KPR, 0, 0.07)); }); yanlar(q0, q => q.k('kirmiziT', 0, 4.105, 1.10, 2 * KL + 0.28, 0.05, 0.04));
    k.y('is', [[0.075, 3.35], [0.075, 4.05], [0.13, 4.07], [0.13, 4.10], [0, 4.18]], 2.2, 0, -0.55, 10); iki(k, q => q.s('siyah', [1.2, 3.52, 0.42], [4.2, 3.52, 0.42], 0.013, 5)); k.k('tahtaG', 2.75, 3.485, 0, 3.0, 0.03, 0.42, 0, { tur: 2 }); altTakim(k, Lb, 1.10, 1.0); d.oy = 0.6; k.k('kirmiziT', 0, 0.62, 0.86, 1.3, 0.40, 0.44, 0.01); d.oy = 1; d.lod = 2; k.k('siyahP', 0, 0.95, 0, 2 * Lb, 0.18, 2.3);
  }

  // =============================================================
  // 7) RAY, TRAVERS, BALAST
  // =============================================================
  let rayG = null; const RAYS = 9.144;                      // 30 ayak ray boyu; ek yerleri sağ ve solda şaşırtmalı
  function rayKur() {
    rayG = new T.Group(); rayG.name = 'demiryolu'; const r = rastgele(78), k = new Kalem(new T.Matrix4().makeTranslation(0, 0, RZ), { kemik: 0, lod: 0, oy: 1 }), PRF = [[0.052, 0], [0.052, 0.009], [0.012, 0.022], [0.0075, 0.032], [0.0075, 0.078], [0.030, 0.088], [0.030, 0.108], [0.024, 0.117], [0.016, 0.120], [-0.016, 0.120], [-0.024, 0.117], [-0.030, 0.108], [-0.030, 0.088], [-0.0075, 0.078], [-0.0075, 0.032], [-0.012, 0.022], [-0.052, 0.009], [-0.052, 0]]; torba.ray = new Torba();
    for (const s of [1, -1]) for (let n = -45; n <= 45; n++) {
      let a = n * RAYS + (s > 0 ? 0 : RAYS / 2), b = a + RAYS; if (b < -UC || a > UC) continue; a = max(a, -UC); b = min(b, UC); const q = k.ic(0, 0, s * 0.7475), ya = setY(a) + TRV, yb = setY(b) + TRV;
      if (min(abs(a), abs(b)) > 104) { q.g('rayYan', kabuk([[0.05, 0], [0.010, 0.03], [0.030, 0.09], [0.020, 0.119]], a, b, 10, ya, yb)); q.g('rayUst', kabuk([[0.020, 0.119], [-0.020, 0.119]], a, b, 10, ya, yb)); q.g('rayYan', kabuk([[-0.020, 0.119], [-0.030, 0.09], [-0.010, 0.03], [-0.05, 0]], a, b, 10, ya, yb)); continue; }
      a += 0.004; b -= 0.004; q.g('rayYan', kabuk(PRF.slice(0, 8), a, b, 30, ya, yb)); q.g('rayUst', kabuk(PRF.slice(7, 11), a, b, 30, ya, yb)); q.g('rayYan', kabuk(PRF.slice(10), a, b, 30, ya, yb));
      [1, -1].forEach(z => { q.k('rayYan', a, ya + 0.054, z * 0.017, 0.58, 0.050, 0.016); [-0.21, -0.07, 0.07, 0.21].forEach(x => q.k('rayYan', a + x, ya + 0.054, z * 0.031, 0.030, 0.030, 0.016)); });
    }
    // --- traversler: tek kalıp, her biri biraz eğri, çatlak, farklı renkte; ray altları pas lekeli ---
    const K6 = [[-0.106, -0.07], [-0.104, -0.010], [-0.086, 0], [0.084, 0.002], [0.105, -0.011], [0.106, -0.07]], P = [], W = [], C = [], I = [], ZS = [-1.225, -0.92, -0.60, 0.60, 0.92, 1.225]; ZS.forEach((z, j) => { const o1 = (r() - 0.5) * 0.016, o2 = (r() - 0.5) * 0.008; K6.forEach(([x, y], i) => { P.push(x + o1, i === 0 || i === 5 ? y : y + o2, z + (j === 0 || j === 5 ? (r() - 0.5) * 0.03 : 0)); W.push(x + (y < -0.03 ? (x > 0 ? 0.06 : -0.06) : 0), z); const f = j === 2 || j === 3 ? [0.62, 0.50, 0.42] : j === 1 || j === 4 ? [0.80, 0.66, 0.56] : [1.08, 1.04, 1.0]; C.push(...f); }); });
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const a = j * 6 + i, b = a + 6; I.push(a, b, a + 1, a + 1, b, b + 1); } { const u = [0, 1, 2, 3, 4, 5], s = 30; for (let i = 1; i < 5; i++) { I.push(u[0], u[i], u[i + 1]); I.push(s, s + i + 1, s + i); } }
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(W, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g = Sekil.yumusat(g, 30); g.computeBoundingSphere();
    const yerler = []; for (let x = -150; x <= 150; x += 0.61) yerler.push(x + (r() - 0.5) * 0.05); const tm = Doku.mat('ahsap', { kose: true, kir: 0.75, toz: 0.55, normal: 1.5, anahtar: 'trTravers', boya: 'diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.34, 0.56, 0.10 ) ) ) * vec3( 1.12, 1.0, 0.86 ), diffuseColor.rgb, 0.40 ) * 0.92;' }), tr = new T.InstancedMesh(g, tm, yerler.length), m = new T.Matrix4(), c = new T.Color();
    yerler.forEach((x, i) => { m.copy(yer(x, setY(x) + TRV + (r() - 0.5) * 0.012, RZ + (r() - 0.5) * 0.09, (r() - 0.5) * 0.012, (r() < 0.5 ? 0 : PI) + (r() - 0.5) * 0.045, (r() - 0.5) * 0.03, [0.90 + r() * 0.24, 1, 0.97 + r() * 0.05])); tr.setMatrixAt(i, m); const t = 0.55 + r() * 0.60, w = r() * 0.16; tr.setColorAt(i, c.setRGB(t * (1 + w), t, t * (1 - w))); }); tr.receiveShadow = true; tr.castShadow = false; tr.name = 'travers'; rayG.add(tr);
    // çiviler (gara yakın, yürünen yerde)
    for (const x of yerler) if (x > -80 && x < 50) [1, -1].forEach(s => [0.064, -0.064].forEach((z, j) => k.p('rayYan', x + (j ? 0.045 : -0.045) + (r() - 0.5) * 0.02, TRV + 0.008, s * 0.7475 + z, 0, 1, 0, 0.026)));
    // --- balast ---
    const X = []; for (let x = -UC; x < -112; x += 7) X.push(x); for (let x = -112; x < 112; x += 0.5) X.push(x); for (let x = 112; x < UC; x += 7) X.push(x); X.push(UC); const Zk = [1, 0.84, 0.66, 0.36, 0, -0.36, -0.66, -0.84, -1], n = Zk.length, BP = [], BW = [], BC = [], BI = [];
    X.forEach((x, i) => { const h = setY(x), en = 2.08 + 1.75 * h, uz = abs(x) > 112; Zk.forEach((q, j) => { const a = abs(q), gr = uz ? 0.5 : fbm(x * 1.7 + 40, 3.1, q * 5 + 9, 3), gr2 = uz ? 0.5 : fbm(x * 5.1, 7.7, q * 9, 2), z = RZ + q * (a > 0.9 ? en + (gr - 0.5) * 1.1 : a > 0.8 ? en + (gr - 0.5) * 0.5 : a > 0.5 ? 2.0 + h * 0.4 : 2.0), y = a > 0.9 ? -0.05 : a > 0.8 ? h * 0.42 + 0.006 + (gr2 - 0.5) * 0.03 : a > 0.5 ? h + 0.030 + (gr2 - 0.5) * 0.03 : a > 0 ? h + 0.026 + (gr2 - 0.5) * 0.026 : h + 0.018 + (gr2 - 0.5) * 0.026; BP.push(x, y, z); BW.push(x, z); const t = a > 0.9 ? [1.06, 0.86, 0.66] : a > 0.8 ? [1.02, 0.88, 0.74] : a > 0.5 ? [0.92, 0.86, 0.80] : a > 0 ? [0.74, 0.69, 0.64] : [0.60, 0.56, 0.53]; const f = 0.85 + 0.3 * gr; BC.push(t[0] * f, t[1] * f, t[2] * f); if (i && j) { const s = i * n + j; BI.push(s - n - 1, s - 1, s, s - n - 1, s, s - n); } }); });
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(BP, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(BW, 2)); bg.setAttribute('color', new T.Float32BufferAttribute(BC, 3)); bg.setIndex(BI); bg.computeVertexNormals(); const bm = new T.Mesh(bg, Doku.mat('tr_balast', { kose: true, kir: 0.6, toz: 0.45, normal: 1.2 })); bm.material.polygonOffset = true; bm.material.polygonOffsetFactor = -1; bm.material.polygonOffsetUnits = -3; bm.receiveShadow = true; bm.name = 'balast'; rayG.add(bm);
    const rm = new T.Mesh(torba.ray.bitir(), M.ray); rm.geometry.computeBoundingSphere(); rm.receiveShadow = true; rm.castShadow = Gorsel.kalite === 'yuksek' || Gorsel.kalite === 'ultra'; rm.name = 'raylar'; rayG.add(rm); rayG.traverse(o => { o.matrixAutoUpdate = false; }); sahne.add(rayG); bilgi.ray = (rm.geometry.index.count + bg.index.count) / 3 + g.attributes.position.count / 3 * yerler.length;
  }

  // =============================================================
  // 8) FENER HUZMESİ (gece): havada ışık konisi, mercek parlaması, pencerelerden yere vuran ışık. Gerçek ışık nesnesi yok:
  //    zemini ve yapıları gorsel.js'in ortak far kodu (ORTAK.zFar…) aydınlatır.
  // =============================================================
  let huzme = null; const HU = { zGuc: { value: 0 }, zPen: { value: 0 } };
  function huzmeKur() {
    const P = [], N = [], D = [], I = [], sg = 28, L = 34, r0 = 0.24, r1 = 4.6, FX = 5.58, FY = 3.25; [0, 0.08, 0.25, 0.55, 1].forEach((t, i) => { for (let j = 0; j <= sg; j++) { const a = j / sg * IKI, r = r0 + (r1 - r0) * t, c = cos(a), s = sin(a), e = (r1 - r0) / L; P.push(FX + L * t, FY + c * r - 0.9 * t, s * r); N.push(-e, c, s); D.push(t, 0, 0); if (i && j) { const q = i * (sg + 1) + j, w = q - sg - 1; I.push(w - 1, w, q, w - 1, q, q - 1); } } });
    { const s = P.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { P.push(FX + 0.04, FY, 0); N.push(0, 0, 0); D.push(a, b, 1); }); I.push(s, s + 1, s + 2, s, s + 2, s + 3); }
    AR.forEach(a => { if (a.ad !== 'yolcu' && a.ad !== 'frenci') return; const h = a.ad === 'yolcu' ? 6.6 : 3.2; [1, -1].forEach(z => { const s = P.length / 3; [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([u, v]) => { P.push(a.x + u * (h + v * 0.8), 0.02, z * (1.75 + v * 3.4)); N.push(u * h, 0, 0); D.push(u, v, 2); }); I.push(s, s + 1, s + 2, s, s + 2, s + 3); }); });
    const g = geoYap(P, N, D.filter((_, i) => i % 3 !== 2), I); g.setAttribute('aD', new T.Float32BufferAttribute(D, 3));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...HU, zGurultu: Gorsel.ORTAK.zGurultu, zZaman: Gorsel.ORTAK.zZaman, tDerin: Gorsel.KARE.derin, zTersProj: Gorsel.KARE.tersProj, zEkran: Gorsel.KARE.ekran, zYumusak: Gorsel.KARE.yumusak }, vertexShader: /* glsl */`
attribute vec3 aD; varying vec3 vD, vW, vN2; varying float vDerin, vAci;
void main() { vD = aD; vec3 w = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vN2 = normal; vAci = 0.0; if ( aD.z > 0.5 && aD.z < 1.5 ) { vec3 b = cameraPosition - w; float u = length( b ); b /= u; vAci = smoothstep( 0.0, 1.0, dot( b, normalize( vec3( 1.0, -0.03, 0.0 ) ) ) ); vec3 s = normalize( cross( vec3( 0.0, 1.0, 0.0 ), b ) ), y = cross( b, s ); float h = 0.45 + 1.9 * vAci + u * 0.012; w += ( s * aD.x + y * aD.y ) * h + b * 0.35; }
	vW = w; vec4 mv = viewMatrix * vec4( w, 1.0 ); vDerin = - mv.z; gl_Position = projectionMatrix * mv; }`, fragmentShader: /* glsl */`
uniform sampler2D zGurultu, tDerin; uniform mat4 zTersProj; uniform vec2 zEkran; uniform float zYumusak, zZaman, zGuc, zPen; varying vec3 vD, vW, vN2; varying float vDerin, vAci;
float sahneDerin() { if ( zYumusak < 0.5 ) return 1e5; vec4 p = zTersProj * vec4( gl_FragCoord.xy / zEkran * 2.0 - 1.0, texture2D( tDerin, gl_FragCoord.xy / zEkran ).r * 2.0 - 1.0, 1.0 ); return - p.z / p.w; }
void main() {
	float sd = sahneDerin(); vec3 c;
	if ( vD.z < 0.5 ) { float n = abs( dot( normalize( vN2 ), normalize( cameraPosition - vW ) ) ), g = texture2D( zGurultu, vW.xz * 0.05 + vec2( vW.y * 0.07 + zZaman * 0.012, zZaman * 0.02 ) ).r; c = vec3( 1.0, 0.74, 0.42 ) * pow( n, 2.0 ) * pow( 1.0 - vD.x, 2.6 ) * ( 0.35 + 1.1 * g ) * 0.23 * zGuc * clamp( ( sd - vDerin ) / 1.5, 0.0, 1.0 ); }
	else if ( vD.z < 1.5 ) { float r = length( vD.xy ), s = max( 0.0, 1.0 - r ); c = vec3( 1.0, 0.72, 0.38 ) * ( s * s * s * 0.7 + exp( - r * r * 30.0 ) * 2.6 + 0.10 * exp( - abs( vD.y ) * 26.0 ) * s ) * ( 0.05 + 1.6 * vAci * vAci ) * zGuc * clamp( ( sd - vDerin ) / 0.3, 0.0, 1.0 ); }
	else { float y = smoothstep( 1.0, 0.86, abs( vD.x ) ) * smoothstep( 0.0, 0.10, vD.y ) * pow( 1.0 - vD.y, 1.5 ), p = 0.62 + 0.38 * cos( vN2.x * 6.98 ); c = vec3( 1.0, 0.55, 0.22 ) * y * p * 0.075 * zPen * smoothstep( -0.45, -0.10, sd - vDerin ); }
	gl_FragColor = vec4( c, 0.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}` });
    huzme = new T.Mesh(g, m); huzme.frustumCulled = false; huzme.renderOrder = 8; huzme.visible = false; const ek = Gorsel.ekSahne || (Gorsel.ekSahne = new T.Scene()); ek.matrixWorldAutoUpdate = true; ek.add(huzme);
  }

  // =============================================================
  // 9) YOLCULUK: yol çizelgesi, parçaların yeri
  // =============================================================
  let S0, S1, SURE = 0, cizelge = null, ci = 0;
  const hizi = x => 11 - 4.2 * yum(-215, -75, x) * (1 - yum(-12, 130, x));           // gara yaklaşırken yavaşlar, sonra hızlanır
  const guc = x => 1 - 0.80 * yum(-225, -195, x) * (1 - yum(-40, -18, x)) + 0.55 * yum(-30, 0, x) * (1 - yum(110, 170, x));   // regülatör: yavaşlarken kapalı, kalkarken açık
  function cizelgeKur() { S0 = -UC - 1.5 - BURUN; S1 = UC + 1.5 + BOY; const n = Math.ceil(S1 - S0) + 1; cizelge = new Float32Array(n); for (let i = 1; i < n; i++) cizelge[i] = cizelge[i - 1] + 1 / hizi(S0 + i - 0.5); SURE = cizelge[n - 1]; }
  function konum(t) { const c = cizelge, n = c.length - 2; while (ci > 0 && c[ci] > t) ci--; while (ci < n && c[ci + 1] < t) ci++; return S0 + ci + (t - c[ci]) / (c[ci + 1] - c[ci]); }
  const yaz = (i, x, y, z, qx, qy, qz, qw) => { i *= 8; const B = kemikV; B[i] = x; B[i + 1] = y; B[i + 2] = z; B[i + 4] = qx; B[i + 5] = qy; B[i + 6] = qz; B[i + 7] = qw; };
  const doner = (i, x, y, a) => yaz(i, x, y, RZ, 0, 0, sin(a / 2), cos(a / 2));
  let _dy = 0, _yt = 0;                                    // ray ekinden geçerken: çökme, yatma
  function ek(x) { const q = x / (RAYS / 2), n = floor(q), f = (q - n) * RAYS / 2, e = exp(-f * 1.15); _dy = -0.0042 * e * sin(f * 3.4); _yt = (n & 1 ? 1 : -1) * 0.0040 * e * sin(f * 2.3); }
  function govde(i, xc, b1, b2, no, h) {
    ek(xc + b1); const y1 = rayY(xc + b1) + _dy * h, r1 = _yt; ek(xc + b2); const y2 = rayY(xc + b2) + _dy * h, eg = (y1 - y2) / (b1 - b2), rl = ((r1 + _yt) * 0.9 + 0.0036 * sin(xc * 0.143 + no * 1.7) + 0.0022 * sin(xc * 0.39 + no)) * h, sw = 0.0008 * sin(xc * 0.21 + no * 2.1) * h, L = 1 / hypot(rl / 2, sw / 2, eg / 2, 1);
    yaz(i, xc, y2 - eg * b2, RZ + 0.010 * sin(xc * 0.17 + no * 2.3) * h, rl / 2 * L, sw / 2 * L, eg / 2 * L, L); return eg;
  }
  let canA = 0;
  function kemikler(s, h) {
    const eg = govde(LOK, s, SX, (X1 + X2) / 2, 0, h * 0.8), L = LOK * 8, ly = kemikV[L + 1], y1 = rayY(s + X1) + TR, y2 = rayY(s + X2) + TR, fi = -(s + X1) / TR;
    doner(TK1, s + X1, y1, fi); doner(TK2, s + X2, y2, fi);
    for (let j = 0; j < 2; j++) { const a = fi + j * PI / 2, px = s + X1 + KOL * cos(a), py = y1 + KOL * sin(a), yk = ly + TR + eg * 3.2, xk = px + Math.sqrt(BIYEL * BIYEL - (py - yk) ** 2); doner(YBR + j, px, py, atan2(y1 - y2, X1 - X2)); doner(ABR + j, px, py, atan2(yk - py, xk - px)); doner(KZR + j, xk, yk, eg); doner(VLR + j, s + 0.055 * sin(a + 0.5), ly, eg); }
    const xo = s + SX; doner(OBJ, xo, rayY(xo), eg); doner(OT1, xo + OA, rayY(xo + OA) + OR, -(xo + OA) / OR); doner(OT2, xo - OA, rayY(xo - OA) + OR, -(xo - OA) / OR); doner(CAN, s + 3.22, ly + 3.17 + eg * 3.22, canA);
    for (let i = 0; i < AR.length; i++) { const a = AR[i], b = VAG + 7 * i, x = s + a.x; govde(b, x, a.b, -a.b, i + 1, h); for (let j = 0; j < 2; j++) { const xb = x + (j ? -a.b : a.b), q = b + 1 + 3 * j, e = (rayY(xb + a.a) - rayY(xb - a.a)) / (2 * a.a); doner(q, xb, rayY(xb), e); for (let n = 0; n < 2; n++) { const xt = xb + (n ? -a.a : a.a); doner(q + 1 + n, xt, rayY(xt) + a.r, -xt / a.r); } } }
  }

  // =============================================================
  // 10) DUMAN, BUHAR, TOZ, SES
  // =============================================================
  const dO = { v: [0, 0, 0], renk: [0, 0, 0], boy: 1, buyu: 4, omur: 4, yogun: 0.6, dir: 0.9, g: -0.02, ruz: 0.9, gir: 0.05 }, rn = a => (Math.random() - 0.5) * 2 * a;
  function puf(x, y, z, vx, vy, vz, r, boy, buyu, omur, yogun, dir, g = -0.02) { const o = dO; o.v[0] = vx; o.v[1] = vy; o.v[2] = vz; o.renk[0] = r; o.renk[1] = r * 0.985; o.renk[2] = r * 0.97; o.boy = boy; o.buyu = buyu; o.omur = omur; o.yogun = yogun; o.dir = dir; o.g = g; Efekt.duman(x, y, z, o); }
  const tO = { v: [0, 0, 0], boy: 0.5, buyu: 3, omur: 1.8, yogun: 0.2 }, kO = { v: [0, 0, 0], hiz: 1.0, omur: 1.5 }, sO = { x: 0, y: 1.5, z: RZ, guc: 0 }, yO = { guc: 1, ton: 1 };
  const DUDUK = [-396, -236, -22, 330];                    // düdük çalınan yerler: tünel çıkışı, gara yaklaşırken, kalkışta, tünele girerken
  let vurus = 0, tozS = 0, canS = 0, canH = 0, dudukK = 0, sesVar = false;
  const ses = (ad, x, y, g, t) => { if (typeof Ses !== 'undefined') { yO.guc = g; yO.ton = t; Ses.yer?.(ad, x, y, RZ, yO); } };
  function duduk(x) { dudukK = 1.0; ses('duduk', x, 4, x > -300 && x < 200 ? 1 : 0.55, 0.96); if (abs(x) < 120 && typeof Hayvan !== 'undefined') Hayvan.urk?.(x, RZ, 0.45); }
  function efektler(s0, s, h, dt, uz, kx) {
    for (const d of DUDUK) if (s0 < d && s >= d) duduk(s); dudukK = max(0, dudukK - dt);
    // çan: gara yaklaşırken sallanır
    const cal = s > -165 && s < 25; canS += dt; if (cal && canS > 0.72) { canS = 0; canH = canH > 0 ? -5.2 : 5.2; ses('can', s + 3.2, 3.2, 0.9 * exp(-abs(s + 40) / 160), 1); } canH += (-canA * 38 - canH * (cal ? 0.5 : 2.2)) * dt; canA += canH * dt; canA = max(-0.95, min(0.95, canA));
    if (typeof Efekt === 'undefined' || !Efekt.duman) return; const yk = kemikV[LOK * 8 + 1], g = guc(s), ic = x => abs(x) < UC - 1;
    const v0 = floor((s0 + X1) / (TR * PI / 2)), v1 = floor((s + X1) / (TR * PI / 2)); let n = min(2, v1 - v0); const bx = s + SX;
    while (n-- > 0 && ic(bx)) {       // her tam turda dört egzoz vuruşu
      vurus++; if (uz > 170 && vurus & 1) continue; const u = uz > 170 ? 1.35 : 1, x = bx - Math.random() * h * dt;
      puf(x + rn(0.1), yk + 4.42, RZ + rn(0.1), h * 0.86, 3.4 + 3.6 * g + rn(0.5), rn(0.35), 0.10 + 0.05 * Math.random() + 0.20 * (1 - min(1, g)), 0.60, (5.2 + 1.8 * g) * u, 4.4 + 2.2 * g + rn(0.6), 0.50 + 0.38 * min(1, g), 1.25);
      if (vurus % 2 === 0 && g > 0.5) puf(x, yk + 4.5, RZ, h * 0.86, 4.2 + 3 * g, rn(0.3), 0.80, 0.34, 5, 1.7, 0.42, 0.9);      // çürük buhar: çabuk dağılır
      if (U.zTrFar.value > 0 && uz < 140 && Efekt.kivilcim) { kO.v[0] = h * 0.8; kO.v[1] = 4.6; Efekt.kivilcim(x, yk + 4.5, RZ, 2, kO); }
    }
    if (uz < 130) {
      if (s > -34 && s < 46 && v1 > v0) { const j = v1 & 1 ? 1 : -1, o = v1 & 2 ? -0.40 : 0.40; for (let q = 0; q < 2; q++) puf(bx + o + rn(0.05), yk + 0.36, RZ + j * 1.04, h * 0.9 + rn(0.3), 0.2 + rn(0.2), j * (2.6 + rn(0.7)), 0.90, 0.20, 8, 1.5 + rn(0.3), 0.34, 2.2); }      // silindir muslukları
      if (dudukK > 0) puf(s - 0.12, yk + 4.06, RZ - 0.12, h * 0.95, 5.2 + rn(0.5), rn(0.4), 0.93, 0.10, 8, 1.1, 0.55, 1.6);
      if (s > -120 && s < 10 && Math.random() < dt * 26) puf(s - 0.05, yk + 3.98, RZ + 0.03, h * 0.95, 3.6, rn(0.3), 0.92, 0.07, 8, 0.9, 0.34, 1.8);   // emniyet supabı
      tozS += dt * h * 0.55; while (tozS > 1) { tozS--; const x = s + 4 - Math.random() * (BOY + 2), t = tO; if (abs(x - kx) > 70 || !ic(x)) continue; t.v[0] = h * 0.35; t.v[1] = 0.35; t.v[2] = rn(1.0); t.boy = 0.35 + Math.random() * 0.3; Efekt.toz?.(x, setY(x) + 0.15, RZ + rn(1.3), t); }
      if (uz < 60 && Math.random() < dt * 9) puf(s + AR[6].x + 2.2, yk + 4.15, RZ + 0.55, h * 0.9, 0.9, 0, 0.42, 0.12, 6, 2.2, 0.32, 0.8);                // frenci sobasının bacası
    }
  }

  // =============================================================
  // 11) KURULUŞ ve HER KARE
  // =============================================================
  let sadeG = false, sahne = null, grup = null, aglar = [], acik = false, isinma = 0, t0 = 0, gecen = 0, onS = 0, yakinMi = true, elle = false, zorLod = 0, uzakG = null, golgeSay = 0, gece = 0; const KURE = new T.Sphere(new T.Vector3(), 60), bilgi = {};
  function kur(s) {
    if (grup) return; sahne = s; malzemeler(); torba = { demir: new Torba(), lambri: new Torba(), tahta: new Torba(), cam: new Torba(), yazi: new Torba() }; const kalem = () => new Kalem(new T.Matrix4(), { kemik: 0, lod: 0, oy: 1 }); lokomotif(kalem()); const ay = { ...torba }, say = () => Object.values(ay).reduce((a, t) => a + (t.i[0].length + t.i[1].length) / 3, 0); bilgi.lokomotif = say();
    const ek = [null, null, 'n12', 'n14', { b: 'pasL', d: 'pasT', y: 'yukA' }, { b: 'griL', d: 'griT', y: 'yukB' }]; AR.forEach((a, i) => { const f = { tender, posta, yolcu, yuk, frenci }[a.ad], b = say(); f(kalem(), i, ek[i]); boji(kalem(), i, 1); boji(kalem(), i, -1); bilgi[a.ad + (i || '')] = say() - b; });
    grup = new T.Group(); grup.name = 'tren'; grup.matrixAutoUpdate = false; bilgi.yakin = bilgi.uzak = 0;
    for (const ad of ['demir', 'lambri', 'tahta', 'cam', 'yazi']) {
      const g = torba[ad].bitir(), m = new T.Mesh(g, M[ad]); g.boundingSphere = KURE; m.name = 'tren-' + ad; m.matrixAutoUpdate = false; m.receiveShadow = true; m.castShadow = ad !== 'cam' && ad !== 'yazi'; m.customDepthMaterial = M.golge; if (ad === 'yazi') m.renderOrder = 1; if (ad === 'cam') m.renderOrder = 2; bilgi.yakin += g.yakin[1] / 3; bilgi.uzak += g.uzak[1] / 3;
      // uzak gölge haritasında sade hali yeter
      m.onBeforeShadow = (r, o, c, sc) => { const a = sc.right > 40 || !yakinMi || sadeG ? g.uzak : g.yakin; g.setDrawRange(a[0], a[1]); }; m.onAfterShadow = () => { const a = yakinMi ? g.yakin : g.uzak; g.setDrawRange(a[0], a[1]); }; grup.add(m); aglar.push(m);
    }
    rayKur(); huzmeKur(); cizelgeKur(); kalip.clear(); torba = {}; Gorsel.ORTAK.zFarRenk.value.setRGB(1, 0.76, 0.46); kemikler(-UC - 60, 0); KURE.center.set(-UC - 60, 2, RZ); sahne.add(grup); lodYaz(true); isinma = 4; aglar.forEach(m => { m.frustumCulled = false; });      // ilk karelerde tünelin içinde çizilir: ekran kartına yüklenir, oyunda takılmaz
  }
  function lodYaz(y) { yakinMi = y; aglar.forEach(m => { const a = y ? m.geometry.yakin : m.geometry.uzak; m.geometry.setDrawRange(a[0], a[1]); }); }
  function baslat() { if (!grup) return; acik = true; gecen = 0; ci = 0; onS = S0; t0 = performance.now(); vurus = 0; canA = canH = dudukK = 0; grup.visible = true; aglar.forEach(m => { m.frustumCulled = true; }); isinma = 0; if (typeof Ses !== 'undefined') { Ses.surekli?.('tren', () => sO); sesVar = true; } }
  function bitir() { acik = false; grup.visible = false; if (huzme) huzme.visible = false; Gorsel.ORTAK.zFarN.value = 0; if (sesVar) { Ses.surekli?.('tren', null); sesVar = false; } }
  function saatAyarla(ad) { gece = { gece: 1, aksam: 0.55 }[ad] || 0; U.zTrGece.value = gece; U.zTrFar.value = gece ? 0.5 + 0.5 * gece : 0; HU.zGuc.value = gece ? 0.35 + 0.65 * gece : 0; HU.zPen.value = gece; }
  function guncelle(dt, kam) {
    if (!grup) return; if (!acik) { if (isinma > 0 && --isinma === 0) grup.visible = false; return; }
    const saat = (performance.now() - t0) / 1000; gecen += dt; if (!elle && abs(gecen - saat) > 0.4) gecen = saat; if (gecen >= SURE) { bitir(); return; }
    const s = konum(gecen), v = hizi(s), e = kam.matrixWorld.elements, cx = e[12], dx = max(0, cx - s - BURUN, s - BOY - cx), uz = hypot(dx, e[13] - 2, e[14] - RZ); kemikler(s, v / 11); KURE.center.set(s + (BURUN - BOY) / 2, 2, RZ); KURE.radius = (BURUN + BOY) / 2 + 3;
    const zayif = Gorsel.kalite === 'dusuk' ? 0.5 : Gorsel.kalite === 'orta' ? 0.75 : 1, y = zorLod ? zorLod === 1 : uz < (yakinMi ? 98 : 88) * zayif; sadeG = uz > 26 || zayif < 1; if (y !== yakinMi) lodYaz(y);
    // uzak gölge haritası seyrek yenilenir; tren geçerken sık yenilensin ki gölgesi geride kalmasın
    if (uz < 170) { uzakG ??= sahne.children.find(o => o.isDirectionalLight && o !== Gorsel.gunesIsik); if (uzakG && ++golgeSay >= (uz < 60 ? 3 : 8) * (zayif < 1 ? 2 : 1)) { golgeSay = 0; uzakG.shadow.needsUpdate = true; } }
    if (gece > 0) { const O = Gorsel.ORTAK, fx = s + 5.6, var_ = abs(fx) < UC; huzme.visible = var_; O.zFarN.value = var_ ? 1 : 0; const fy = kemikV[LOK * 8 + 1] + 3.25; O.zFarP.value[0].set(fx, fy, RZ, 95 * gece); O.zFarD.value[0].set(0.9945, -0.105, 0); huzme.position.set(s, kemikV[LOK * 8 + 1], RZ); } else if (huzme.visible) { huzme.visible = false; Gorsel.ORTAK.zFarN.value = 0; }
    sO.x = s; sO.guc = Math.pow(max(0, 1 - max(0, abs(s - 30) - 60) / 430), 1.6) * (0.55 + 0.35 * guc(s)); efektler(onS, s, v, dt, uz, cx); onS = s;
  }
  function temizle() { if (!grup) return; if (acik) bitir(); sahne.remove(grup, rayG); huzme.parent?.remove(huzme); [grup, rayG, huzme].forEach(o => o.traverse(m => { m.geometry?.dispose(); if (m.isInstancedMesh) m.dispose(); })); M.yazi.map.dispose(); for (const a in M) M[a].dispose(); huzme.material.dispose(); grup = rayG = huzme = uzakG = null; aglar = []; isinma = 0; }
  // deneme: lokomotifi istenen yere koy (saat durur, zaman yalnız dt ile ilerler)
  function koy(x) { elle = true; if (!acik) baslat(); let a = 0; const c = cizelge; while (a < c.length - 2 && S0 + a + 1 < x) a++; gecen = c[a] + (c[a + 1] - c[a]) * (x - S0 - a); ci = a; onS = x; }

  return { kur, hazirla: kur, yap: kur, guncelle, baslat, temizle, saatAyarla, gecisMi: () => acik, bitir: () => { if (grup && acik) bitir(); }, koy, lod(n) { zorLod = n; }, bilgi, get sure() { return SURE; }, get grup() { return grup; }, get hat() { return rayG; }, get yer() { return onS; }, get boy() { return BOY + BURUN; } };
})();
