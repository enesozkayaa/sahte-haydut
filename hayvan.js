// =============================================================
// Sahte Haydut - HAYVANLAR: bağlı ve ahırdaki atlar, uzun boynuzlu inekler, şerifin köpeği (Kangal),
// tavuklar, damlardaki kargalar, gökte dönen akbabalar.
// Modeller araclar/hayvan/ içinde kodla yontulur, hayvan-veri.js'e sıkıştırılır.
// Her sürü tek "kemik dokusu" kullanır: bütün atlar bir çizim çağrısıdır (uzaklığa göre 3 ayrıntı düzeyi).
// Hayvanlar oyuncuya tepki VERMEZ (kimlik ele vermesin); yalnız silah sesinden ve trenden ürkerler: Hayvan.urk(x, z, güç).
// =============================================================

const Hayvan = (() => {
  const T = THREE, PI = Math.PI, K = typeof Kasaba !== 'undefined' ? Kasaba : null;
  const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, yak = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt)), rs = (a, b) => a + Math.random() * (b - a), kesir = x => x - Math.floor(x), sar = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;

  // ================= Sıkıştırılmış modeli açma =================
  const UB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], UE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const MB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], ME = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], SR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  function tablo(uz) {
    let en = 0; for (const u of uz) if (u > en) en = u; const say = new Uint16Array(16), son = new Uint16Array(16), C = new Uint32Array(1 << en); for (const u of uz) say[u]++; say[0] = 0; let k = 0; for (let b = 1; b < 16; b++) { k = (k + say[b - 1]) << 1; son[b] = k; }
    for (let s = 0; s < uz.length; s++) { const u = uz[s]; if (!u) continue; let kod = son[u]++, t = 0; for (let i = 0; i < u; i++) { t = (t << 1) | (kod & 1); kod >>= 1; } for (; t < C.length; t += 1 << u) C[t] = (s << 4) | u; } return { T: C, m: (1 << en) - 1 };
  }
  let sabit = null;
  function sis(a, p, boy) {
    const C = new Uint8Array(boy); let c = 0, bit = 0, say = 0, bitti = 0; const al = n => { while (say < n) { bit |= a[p++] << say; say += 8; } const v = bit & ((1 << n) - 1); bit >>>= n; say -= n; return v; }, oku = t => { while (say < 15) { bit |= (a[p++] || 0) << say; say += 8; } const e = t.T[bit & t.m], u = e & 15; bit >>>= u; say -= u; return e >> 4; };
    while (!bitti) {
      bitti = al(1); const tur = al(2); if (tur === 0) { p -= say >> 3; bit = 0; say = 0; const n = a[p] | (a[p + 1] << 8); p += 4; C.set(a.subarray(p, p + n), c); p += n; c += n; continue; } let H, M;
      if (tur === 1) { if (!sabit) { const u = new Uint8Array(288); u.fill(8, 0, 144); u.fill(9, 144, 256); u.fill(7, 256, 280); u.fill(8, 280); sabit = [tablo(u), tablo(new Uint8Array(30).fill(5))]; } [H, M] = sabit; }
      else { const nh = al(5) + 257, nm = al(5) + 1, nk = al(4) + 4, ku = new Uint8Array(19); for (let i = 0; i < nk; i++) ku[SR[i]] = al(3); const Q = tablo(ku), uz = new Uint8Array(nh + nm); let i = 0; while (i < nh + nm) { const s = oku(Q); if (s < 16) uz[i++] = s; else { let v = 0, t; if (s === 16) { v = uz[i - 1]; t = 3 + al(2); } else if (s === 17) t = 3 + al(3); else t = 11 + al(7); while (t--) uz[i++] = v; } } H = tablo(uz.subarray(0, nh)); M = tablo(uz.subarray(nh)); }
      for (;;) { const s = oku(H); if (s < 256) C[c++] = s; else if (s === 256) break; else { let n = UB[s - 257] + (UE[s - 257] ? al(UE[s - 257]) : 0); const m = oku(M), d = MB[m] + (ME[m] ? al(ME[m]) : 0); while (n--) { C[c] = C[c - d]; c++; } } }
    } return C;
  }
  let HAM = null; const acik = {};
  function modelAl(ad) {
    if (acik[ad]) return acik[ad]; if (typeof HayvanVeri === 'undefined' || !HayvanVeri.parca[ad]) return null; const k = HayvanVeri.parca[ad];
    if (!HAM) { const s = atob(HayvanVeri.b64); HAM = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) HAM[i] = s.charCodeAt(i); HayvanVeri.b64 = null; }
    const D = sis(HAM, k.of, k.ham), n = k.n; let o = 0; const fark = f => { let v = 0; const a = o, b = o + n; o += 2 * n; for (let i = 0; i < n; i++) { const z = D[a + i] | (D[b + i] << 8); v += (z >>> 1) ^ -(z & 1); f(i, v); } };
    const P = new Float32Array(n * 3), N = new Int16Array(n * 4), kem = new Uint8Array(n * 4), W = new Uint8Array(n * 4), M = new Uint8Array(n * 4), U = new Float32Array(n * 2), ox = new Int16Array(n);
    for (let e = 0; e < 3; e++) fark((i, v) => { P[i * 3 + e] = k.lo[e] + v * k.q; }); if (ad === 'kopek') for (let i = 0; i < n; i++) { const z = P[i * 3 + 2]; if (z > 0.545 && P[i * 3 + 1] > 0.6) P[i * 3 + 2] = 0.545 + (z - 0.545) * 0.70; }      // kangal burnu: kısa ve güçlü
    fark((i, v) => { ox[i] = v; });
    fark((i, v) => { let x = ox[i] / 255, y = v / 255; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const L = 32767 / Math.hypot(x, y, z); N[i * 4] = x * L; N[i * 4 + 1] = y * L; N[i * 4 + 2] = z * L; });
    for (let e = 0; e < 4; e++) { for (let i = 0; i < n; i++) kem[i * 4 + e] = D[o + i]; o += n; } for (let i = 0; i < n; i++) W[i * 4] = 255; for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) { const w = Math.round(D[o + i] * 5.1); W[i * 4 + e] = w; W[i * 4] -= w; } o += n; }
    for (let i = 0; i < n; i++) M[i * 4] = Math.min(255, D[o + i] * 4 + 3); o += n; for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) M[i * 4 + e] = D[o + i]; o += n; } for (let e = 0; e < 2; e++) fark((i, v) => { U[i * 2 + e] = v / 1024; });
    const t = k.u.reduce((a, b) => a + b, 0) * 3, I = new Uint16Array(t); let ust = 0; for (let i = 0; i < t; i++) { const c = D[o + i] | (D[o + t + i] << 8); I[i] = ust - c; if (!c) ust++; }
    const lod = []; let q = 0; k.u.forEach(u => { lod.push(I.subarray(q, q + u * 3)); q += u * 3; }); return (acik[ad] = { P, N, kem, W, M, U, lod, u: k.u, n });
  }

  // ================= Malzeme: kürk, kıl, tüy, toynak, göz, deri, yün, metal tek gölgelendiricide =================
  // maske: x karartma, y koyu bölge / ton, z beyaz işaret / rastgele, w tür ×255 → 0 kürk · 55 boynuz-gaga-dil · 80 göz · 115 telek · 160 kıl · 200 deri · 215 yün · 230 metal · 245 ip
  const VS_BAS = /* glsl */`
attribute vec4 kemik; attribute vec4 agirlik; attribute vec4 maske; attribute float no;
uniform highp sampler2D hyKemik; uniform float hyTuy;
varying vec3 vBp; varying vec3 vBn; varying vec4 vMk; varying vec2 vUh; flat varying vec4 vP0; flat varying vec4 vP1; flat varying vec4 vP2; flat varying vec4 vP3; varying float vKt;
#ifdef HYKAT
attribute float katman;
#endif
vec4 hyAl( int x ) { return texelFetch( hyKemik, ivec2( x, int( no + 0.5 ) ), 0 ); }
`;
  const VS_DERI = /* glsl */`
	vec4 hA = vec4( 0.0 ), hB = vec4( 0.0 ), hC = vec4( 0.0 );
	for ( int i = 0; i < 4; i ++ ) { float w = agirlik[ i ]; if ( w > 0.0 ) { int k = int( kemik[ i ] + 0.5 ) * 3; hA += hyAl( k ) * w; hB += hyAl( k + 1 ) * w; hC += hyAl( k + 2 ) * w; } }
	vec3 hyP = position; vKt = 0.0;
	#ifdef HYKAT
	{ vKt = katman; float hyU = katman * hyTuy * step( maske.w, 0.05 ) * uv.y; hyP += normal * hyU + vec3( 0.0, -0.30, -0.60 ) * katman * hyU; }
	#endif
	vec3 objectNormal = normalize( vec3( dot( hA.xyz, normal ), dot( hB.xyz, normal ), dot( hC.xyz, normal ) ) );
`;
  const VS_YER = 'vec3 transformed = vec3( dot( hA, vec4( hyP, 1.0 ) ), dot( hB, vec4( hyP, 1.0 ) ), dot( hC, vec4( hyP, 1.0 ) ) );';
  const FS_BAS = /* glsl */`
uniform sampler2D hyKurk, hySac, hyDeri, zGurultu; uniform vec3 zToz;
varying vec3 vBp; varying vec3 vBn; varying vec4 vMk; varying vec2 vUh; flat varying vec4 vP0; flat varying vec4 vP1; flat varying vec4 vP2; flat varying vec4 vP3; varying float vKt;
vec3 hyEgim( vec3 sp, vec3 n, float h, float fd ) { vec3 sx = dFdx( sp ), sy = dFdy( sp ); vec3 r1 = cross( sy, n ), r2 = cross( n, sx ); float de = dot( sx, r1 ) * fd; vec3 g = sign( de ) * ( dFdx( h ) * r1 + dFdy( h ) * r2 ); return normalize( abs( de ) * n - g ); }
`;
  const FS_RENK = /* glsl */`
	float hyPz = 0.62, hyOy = vMk.x, hyMt = 0.0, hyH = 0.0, hyFz = 0.0; float hyTur = vMk.w * 255.0; vec3 hyR = vec3( 0.5 );
	if ( hyTur < 40.0 ) {
		vec3 w = abs( normalize( vBn ) ); w *= w; w *= w; w /= w.x + w.y + w.z; vec2 gp = vec2( vBp.z + vBp.x * 0.41, vBp.y - vBp.x * 0.37 ); vec4 g = texture2D( zGurultu, gp * 0.85 + vP3.w * 7.1 ), g2 = texture2D( zGurultu, gp * 3.1 + vP3.w * 3.7 );
		#if HYCINS == 2
		{	// kuş: baştan kuyruğa üst üste binen tüyler
			vec2 t1 = vec2( vBp.y * 0.94 - vBp.z * 0.34, -vBp.z * 0.94 - vBp.y * 0.34 ) * HYSIK, t2 = vec2( vBp.x, -vBp.z ) * HYSIK; vec4 k = texture2D( hyKurk, t1 ) * w.x + texture2D( hyKurk, t2 + 0.31 ) * w.y + texture2D( hyKurk, vec2( vBp.x, -vBp.y ) * HYSIK + 0.63 ) * w.z;
			float kn = clamp( vMk.y + ( g2.r - 0.5 ) * 0.4 * smoothstep( 0.0, 0.2, vMk.y ) * smoothstep( 1.0, 0.8, vMk.y ), 0.0, 1.0 ); vec3 c = mix( vP0.rgb, vP1.rgb, kn ); c = mix( c, vP3.rgb, vMk.z );
			c *= ( 0.72 + 0.40 * k.b ) * ( 0.80 + 0.40 * g.r ) * ( 1.12 - 0.30 * k.a ); hyPz = 0.58 - 0.24 * vP2.w; hyOy *= 0.55 + 0.45 * k.b; hyH = ( 1.0 - k.a ) * 0.0011 + k.b * 0.0008; hyFz = 0.8;
			float cd = vUh.y; c = mix( c, vP2.rgb * ( 0.7 + 0.5 * g2.g ), cd ); hyPz = mix( hyPz, 0.42, cd ); hyH = mix( hyH, g2.b * 0.0012, cd ); hyFz *= 1.0 - cd; hyR = c; }
		#else
		vec2 hy1 = vec2( vBp.z * 0.643 - vBp.y * 0.766, vBp.z * 0.766 + vBp.y * 0.643 );
		vec4 k = texture2D( hyKurk, hy1 * HYSIK ) * w.x + texture2D( hyKurk, vBp.xz * HYSIK + 0.37 ) * w.y + texture2D( hyKurk, vBp.xy * HYSIK + 0.71 ) * w.z;
		#ifdef HYKAT
		if ( vKt > 0.01 && k.a * 0.75 + k.b * 0.25 < 0.24 + vKt * 0.60 ) discard;
		#endif
		vec3 c = vP0.rgb; float alt = smoothstep( 0.25, -0.75, vBn.y ) * 0.55 + smoothstep( 0.25, 0.0, vMk.x ) * 0.3; c = mix( c, vP3.rgb, alt * smoothstep( HYALT, HYALT * 1.9, vBp.y ) );
		#if HYCINS == 1
		{	// inek: iri beyaz-kahve yamalar ve benekler
			vec4 y1 = texture2D( zGurultu, vec2( vBp.z * 0.33 + vBp.x * 0.27, vBp.y * 0.36 - vBp.x * 0.19 ) + vP3.w * 5.3 ); float ya = y1.r * 0.65 + y1.g * 0.35 + ( g2.b - 0.5 ) * 0.10 + 0.10 * smoothstep( -0.2, -0.9, vBn.y );
			float m = smoothstep( 1.0 - vP0.w, 1.028 - vP0.w, ya ); c = mix( c, vP1.rgb, m ); }
		float nk = vMk.y * vP1.w; c = mix( c, vec3( 0.045, 0.032, 0.026 ), nk );
		#else
		float nk = clamp( vMk.y * 1.25 + ( g2.r - 0.5 ) * 0.5 * smoothstep( 0.0, 0.3, vMk.y ), 0.0, 1.0 ); c = mix( c, vP1.rgb, nk );
		{ float bas = step( 1.05, vBp.y ), esik = 1.0 - mix( vP1.w, vP0.w, bas ); float m = smoothstep( esik, esik + HYAKY, vMk.z + ( g2.g - 0.5 ) * 0.16 ) * step( 0.004, vMk.z ); c = mix( c, HYAK, m ); }
		#endif
		c *= ( 0.74 + 0.46 * k.a ) * ( 0.91 + 0.18 * g.r ) * ( 0.94 + 0.12 * g2.b );
		#ifdef HYKAT
		c *= 0.60 + 0.55 * vKt + 0.25 * k.a; hyOy *= 0.72 + 0.28 * max( vKt, 0.35 );
		#endif
		float tz = smoothstep( 0.62, 0.02, vBp.y ) * smoothstep( 0.36, 0.66, g.g ) * 0.55 + smoothstep( 0.55, 0.75, g2.g ) * 0.08; c = mix( c, zToz * 1.25, tz * HYTOZ );
		hyPz = 0.68 - 0.15 * vP2.w + 0.12 * ( 1.0 - k.a ) + tz * 0.22; hyOy *= 0.72 + 0.28 * k.b; hyH = k.a * 0.00045 + g2.r * 0.0014; hyFz = 1.0;
		#ifndef HYKAT
		float ty = vUh.x, dr = vUh.y; vec3 tyr = mix( vec3( 0.045, 0.036, 0.030 ), vec3( 0.20, 0.155, 0.115 ), smoothstep( 0.35, 0.75, g2.r * 0.6 + 0.4 * sin( vBp.x * 260.0 + vBp.z * 90.0 ) * 0.5 + 0.2 ) );
		c = mix( c, mix( tyr, zToz * 0.9, 0.45 * smoothstep( 0.05, 0.0, vBp.y ) ), ty ); hyPz = mix( hyPz, 0.52, ty ); hyH = mix( hyH, sin( vBp.y * 1300.0 + g.r * 9.0 ) * 0.00012, ty );
		c = mix( c, HYDERI, dr ); hyPz = mix( hyPz, 0.36, dr ); hyH = mix( hyH, g2.b * 0.0006, dr ); hyFz *= ( 1.0 - ty ) * ( 1.0 - dr );
		#endif
		hyR = c;
		#endif
	} else if ( hyTur < 70.0 ) {	// boynuz, gaga, tırnak; z > 0.5: ibik, dil
		vec4 g = texture2D( zGurultu, vec2( vUh.x * 0.6, vUh.y * 5.0 ) + vP3.w ); hyR = mix( vec3( 0.62, 0.55, 0.42 ), vec3( 0.075, 0.062, 0.052 ), clamp( vMk.y * 1.1 + ( g.r - 0.5 ) * 0.7 * vMk.y, 0.0, 1.0 ) ) * ( 0.8 + 0.4 * g.g ); if ( vMk.z > 0.5 ) hyR = vP2.rgb * ( 0.80 + 0.35 * g.g ); hyPz = 0.38 + 0.2 * g.b; hyH = g.a * 0.0008;
	} else if ( hyTur < 100.0 ) {	// göz: ıslak, parlak
		hyR = mix( HYGOZAK, HYGOZ, vMk.y ); hyR = mix( hyR, vec3( 0.004 ), vMk.z ); hyPz = 0.045; hyOy = mix( 0.55, 1.0, hyOy );
	} else if ( hyTur < 130.0 ) {	// telek: uçuş ve kuyruk tüyü
		float x = vUh.x * 2.0 - 1.0, y = vUh.y, ax = abs( x ), gn = sqrt( max( 0.0, 1.0 - pow( max( 0.0, y - 0.70 ) / 0.30, 2.3 ) ) ), yr = texture2D( zGurultu, vec2( vMk.z * 5.3, y * 0.55 + ax * 0.10 ) ).r; if ( ax > gn - step( 0.62, yr ) * 0.35 * smoothstep( 0.4, 1.0, ax ) ) discard;
		float kl = 0.5 + 0.5 * sin( ( y * 7.0 + ax * 1.1 ) * 46.0 ); hyR = mix( vP1.rgb, vP0.rgb, vMk.y ) * ( 0.72 + 0.30 * kl ) * ( 0.85 + 0.3 * vMk.z ); hyR = mix( hyR, hyR * 2.2 + 0.03, smoothstep( 0.09, 0.03, ax ) * 0.55 ); hyPz = 0.52 - 0.2 * vP2.w; hyH = kl * 0.0002 + smoothstep( 0.12, 0.03, ax ) * 0.0010; hyFz = 0.6;
	} else if ( hyTur < 180.0 ) {	// yele, kuyruk
		vec4 s = texture2D( hySac, vec2( vMk.z * 7.3 + vUh.x * 0.52, vUh.y * 1.7 + vMk.z * 3.1 ) ); float ke = abs( vUh.x * 2.0 - 1.0 ), es = 0.10 + 0.62 * smoothstep( 0.45, 1.0, ke ) + 0.78 * smoothstep( 0.50, 1.02, vUh.y );
		if ( s.a < es ) discard; hyR = vP2.rgb * ( 0.42 + 1.05 * s.a ) * ( 0.55 + 0.7 * vMk.y ); hyPz = 0.46; hyH = s.a * 0.0012; hyFz = 0.4;
	} else if ( hyTur < 207.0 ) {	// deri: eyer, koşum
		vec4 d = texture2D( hyDeri, vUh * 2.9 + vMk.z * 3.0 ), g = texture2D( zGurultu, vUh * 1.3 + vMk.z ); hyR = vP0.rgb * ( 0.55 + 0.75 * vMk.y ) * ( 0.62 + 0.62 * g.r ) * ( 0.75 + 0.25 * d.b ); float as = smoothstep( 0.52, 0.78, g.g ); hyR = mix( hyR, vP0.rgb * 1.9 + 0.02, as * 0.28 ); hyPz = 0.44 + 0.20 * g.b + 0.1 * as; hyOy *= 0.6 + 0.4 * d.b; hyH = d.a * 0.0002 + d.b * 0.0009;
		if ( vMk.z > 0.5 ) { vec2 q = vUh * 88.0, f = fract( q ); float al = mod( floor( q.x ) + floor( q.y ), 2.0 ); f = al > 0.5 ? f.yx : f; float or = sqrt( max( 0.0, sin( f.x * 3.14159 ) ) ) * ( 0.72 + 0.28 * abs( sin( f.y * 9.42477 ) ) ); hyH += or * 0.0009; hyR *= 0.60 + 0.46 * or; }
	} else if ( hyTur < 222.0 ) {	// yün battaniye: dokuma çizgiler
		float q = vUh.y, s = abs( q ); vec2 ip = vUh * vec2( 210.0, 260.0 ); float or = 0.5 + 0.5 * sin( ip.x * 3.14159 ) * sin( ip.y * 3.14159 ); vec4 g = texture2D( zGurultu, vUh * 2.3 );
		float zk = abs( fract( vUh.x * 7.0 ) - 0.5 ) * 0.055, b1 = step( abs( s - 0.255 ), 0.022 ), b2 = step( abs( s - 0.20 - zk ), 0.011 ), b3 = step( abs( s - 0.305 ), 0.008 ) + step( abs( s - 0.335 ), 0.008 ), b4 = step( s, 0.030 + zk * 1.3 ) * step( 0.012 + zk * 0.6, s );
		hyR = vP1.rgb; hyR = mix( hyR, vP2.rgb, clamp( b1 + b4, 0.0, 1.0 ) ); hyR = mix( hyR, vP3.rgb, clamp( b2 + b3, 0.0, 1.0 ) ); hyR *= ( 0.62 + 0.42 * or ) * ( 0.75 + 0.4 * g.r ); hyR = mix( hyR, zToz, 0.14 * g.g ); hyPz = 0.95; hyH = or * 0.0009; hyFz = 0.7;
	} else if ( hyTur < 238.0 ) {	// metal: gem, halka, toka
		vec4 g = texture2D( zGurultu, vUh * 9.0 + vMk.z ); hyMt = 1.0; hyR = mix( vec3( 0.52, 0.50, 0.47 ), vec3( 0.72, 0.53, 0.26 ), step( 0.5, vMk.z ) ) * ( 0.55 + 0.6 * vMk.y ); hyPz = 0.26 + 0.34 * g.r;
	} else {	// ip: burgulu kıl urgan
		float b = 0.5 + 0.5 * sin( vUh.y * 300.0 + vUh.x * 260.0 ); hyR = mix( vec3( 0.34, 0.24, 0.13 ), vec3( 0.60, 0.46, 0.28 ), b ) * ( 0.6 + 0.6 * vMk.y ); hyPz = 0.92; hyH = b * 0.0012;
	}
	diffuseColor.rgb = hyR;
`;
  const FS_SON = /* glsl */`
#if defined( RE_IndirectDiffuse )
	{ float hyK = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ); hyK *= hyK * hyK; reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * ( diffuseColor.rgb * 0.9 + 0.012 ) * hyK * hyFz; }
#endif
`;
  function yama(sh, u, golge) {
    Object.assign(sh.uniforms, u); if (!golge) Gorsel.ortakEkle(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VS_BAS).replace('#include <begin_vertex>', (golge ? VS_DERI : '') + VS_YER + (golge ? '' : `\nvBp = position; vBn = normal; vMk = maske; vUh = uv; vP0 = hyAl( HYEK ); vP1 = hyAl( HYEK + 1 ); vP2 = hyAl( HYEK + 2 ); vP3 = hyAl( HYEK + 3 );`));
    if (golge) return;
    sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', VS_DERI);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FS_BAS).replace('#include <map_fragment>', FS_RENK).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( hyPz, 0.04, 1.0 );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = hyMt;')
      .replace('#include <normal_fragment_maps>', 'normal = hyEgim( - vViewPosition, normal, hyH, faceDirection );').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + FS_SON)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= hyOy; reflectedLight.indirectSpecular *= hyOy * hyOy; reflectedLight.directDiffuse *= mix( 1.0, hyOy, 0.4 ); reflectedLight.directSpecular *= mix( 1.0, hyOy, 0.7 );');
  }
  const v3 = a => `vec3( ${a.map(v => (+v).toFixed(4)).join(', ')} )`;
  function malzeme(suru, o = {}) {
    const u = { hyKemik: { value: suru.doku }, hyTuy: { value: o.tuy ?? 0 }, hyKurk: { value: Doku.pisir(o.cins === 2 ? 'hy_tuy' : 'hy_kurk').normalMap }, hySac: { value: Doku.pisir('sac').normalMap }, hyDeri: { value: Doku.pisir('deri').normalMap } };
    const def = { HYEK: suru.nb * 3 + (o.ek ?? 0), HYCINS: o.cins ?? 0, HYTOZ: (o.toz ?? 1).toFixed(2), HYSIK: (o.sik ?? 3.3).toFixed(2), HYALT: (o.alt ?? 0.42).toFixed(3), HYAKY: (o.akY ?? 0.07).toFixed(2), HYAK: v3(o.ak || [0.74, 0.71, 0.66]), HYDERI: v3(o.deri || [0.040, 0.032, 0.030]), HYGOZ: v3(o.goz || [0.050, 0.022, 0.010]), HYGOZAK: v3(o.gozAk || [0.30, 0.24, 0.20]) }; if (o.kat) def.HYKAT = 1; if (o.acik) def.ZACIK = 1;
    const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, side: T.DoubleSide, shadowSide: T.BackSide }); m.defines = { ...m.defines, ...def }; m.onBeforeCompile = sh => yama(sh, u, false); m.customProgramCacheKey = () => 'hayvan'; m.userData.u = u;
    const g = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); g.defines = { ...def }; g.onBeforeCompile = sh => yama(sh, u, true); g.customProgramCacheKey = () => 'hayvanG'; return { m, g };
  }

  // ================= Sürü: aynı iskeletli hayvanlar tek dokuda =================
  const _fr = new T.Frustum(), _pm = new T.Matrix4(), _ks = new T.Sphere(), _kp = new T.Vector3(); let sahne = null, uzOl = 1;
  class Suru {
    constructor(isk, kap, o = {}) {
      this.kap = kap; this.J = isk.J; this.ata = isk.ata; this.no = isk.no; this.nb = isk.ata.length; this.gen = this.nb * 3 + (o.renk ?? 4); this.veri = new Float32Array(this.gen * 4 * kap); this.doku = new T.DataTexture(this.veri, this.gen, kap, T.RGBAFormat, T.FloatType); this.doku.magFilter = this.doku.minFilter = T.NearestFilter; this.doku.needsUpdate = true; this.uyeler = []; this.parca = []; this.R = o.R ?? 1.6; this.boyY = o.y ?? 1; this.kirli = false; this.gozE = isk.d.goz?.e || [0, 0, 1]; this.kapakA = -0.95;
    }
    // uz: ayrıntı düzeylerinin bittiği uzaklıklar
    ekle(ad, uz, o = {}) {
      const m = modelAl(ad); if (!m) return null; const mt = malzeme(this, o), kap = this.kap * (o.kat || 1), at = { position: new T.BufferAttribute(m.P, 3), normal: new T.BufferAttribute(m.N, 4, true), uv: new T.BufferAttribute(m.U, 2), kemik: new T.BufferAttribute(m.kem, 4), agirlik: new T.BufferAttribute(m.W, 4, true), maske: new T.BufferAttribute(m.M, 4, true) }, p = { ad, uz, lod: [], sec: o.sec, kat: o.kat || 0, enCok: o.enCok || [], mat: mt.m };
      m.lod.forEach((I, i) => { if (i >= uz.length) return; const g = new T.InstancedBufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new T.BufferAttribute(I, 1)); const no = new T.InstancedBufferAttribute(new Float32Array(kap), 1); no.setUsage(T.DynamicDrawUsage); g.setAttribute('no', no); let kt = null; if (o.kat) { kt = new T.InstancedBufferAttribute(new Float32Array(kap), 1); kt.setUsage(T.DynamicDrawUsage); g.setAttribute('katman', kt); } g.instanceCount = 0; const e = new T.Mesh(g, mt.m); e.name = 'hayvan-' + ad + i; e.customDepthMaterial = mt.g; e.castShadow = o.golge ?? true; e.receiveShadow = true; e.visible = false; e.matrixAutoUpdate = false; e.boundingSphere = new T.Sphere(); e.raycast = () => { }; sahne.add(e); p.lod.push({ e, g, no, kt, n: 0 }); }); this.parca.push(p); return p;
    }
    renk(no, i, r, g, b, a) { const o = (no * this.gen + this.nb * 3 + i) * 4; this.veri[o] = r; this.veri[o + 1] = g; this.veri[o + 2] = b; this.veri[o + 3] = a; this.kirli = true; }
    // görünenleri uzaklığa göre düzeylere dağıt
    dagit() {
      for (const p of this.parca) for (const l of p.lod) { l.n = 0; l.x0 = l.y0 = l.z0 = 1e9; l.x1 = l.y1 = l.z1 = -1e9; }
      for (const a of this.uyeler) { if (!a.gor) continue; for (const p of this.parca) { if (p.sec && !p.sec(a)) continue; const u = a.uz / uzOl; let i = 0; while (i < p.uz.length && (u > p.uz[i] || (p.enCok[i] && p.lod[i] && p.lod[i].n >= p.enCok[i] * (p.kat || 1)))) i++; if (i >= p.lod.length) continue; const l = p.lod[i], kt = p.kat ? (u < p.uz[0] * 0.6 ? p.kat : Math.max(3, Math.round(p.kat * 0.55))) : 1; for (let q = 0; q < kt; q++) { l.no.array[l.n] = a.no; if (l.kt) l.kt.array[l.n] = (q + 1) / kt; l.n++; } l.x0 = Math.min(l.x0, a.x); l.x1 = Math.max(l.x1, a.x); l.y0 = Math.min(l.y0, a.y); l.y1 = Math.max(l.y1, a.y); l.z0 = Math.min(l.z0, a.z); l.z1 = Math.max(l.z1, a.z); } }
      for (const p of this.parca) for (const l of p.lod) { l.e.visible = l.n > 0; l.g.instanceCount = l.n; if (l.n) { l.no.needsUpdate = true; if (l.kt) l.kt.needsUpdate = true; l.e.boundingSphere.center.set((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2 + this.boyY, (l.z0 + l.z1) / 2); l.e.boundingSphere.radius = Math.hypot(l.x1 - l.x0, l.y1 - l.y0, l.z1 - l.z0) / 2 + this.R; } }
      if (this.kirli) { this.doku.needsUpdate = true; this.kirli = false; }
    }
  }
  // Hayvan kaydı: konum, yön, açılar
  const uye = (s, x, y, z, yon, ek = {}) => { const a = { no: s.uyeler.length, x, y, z, yon, ol: 1, gor: false, uz: 0, aci: new Float32Array(s.nb * 3), t: Math.random() * 100, ilk: true, kx: 0, ky: 0, kz: 0, nx: 0, ny: 0, ...ek }; s.uyeler.push(a); return a; };

  // ---------- İskelet hesabı (dizi üretmez) ----------
  const EB = 48, MW = new Float32Array(EB * 9), PW = new Float32Array(EB * 3), EM = new Float32Array(9); let S = null, U = null;       // S: sürü, U: hesaplanan hayvan
  function donme(o, ax, ay, az, p) {      // M[o] = (p<0 ? I : M[p]) · Ry·Rx·Rz
    const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az), a = cy * cz + sy * sx * sz, b = -cy * sz + sy * sx * cz, c = sy * cx, d = cx * sz, e = cx * cz, f = -sx, g = -sy * cz + cy * sx * sz, h = sy * sz + cy * sx * cz, i = cy * cx; const k = o * 9;
    if (p < 0) { MW[k] = a; MW[k + 1] = b; MW[k + 2] = c; MW[k + 3] = d; MW[k + 4] = e; MW[k + 5] = f; MW[k + 6] = g; MW[k + 7] = h; MW[k + 8] = i; return; }
    const q = p * 9; for (let r = 0; r < 3; r++) { const u = MW[q + r * 3], v = MW[q + r * 3 + 1], w = MW[q + r * 3 + 2]; MW[k + r * 3] = u * a + v * d + w * g; MW[k + r * 3 + 1] = u * b + v * e + w * h; MW[k + r * 3 + 2] = u * c + v * f + w * i; }
  }
  function eklem(b) { const J = S.J, p = S.ata[b], q = p * 9, dx = J[b * 3] - J[p * 3], dy = J[b * 3 + 1] - J[p * 3 + 1], dz = J[b * 3 + 2] - J[p * 3 + 2]; for (let r = 0; r < 3; r++) PW[b * 3 + r] = PW[p * 3 + r] + MW[q + r * 3] * dx + MW[q + r * 3 + 1] * dy + MW[q + r * 3 + 2] * dz; }
  function kemikler(bas, son) { const A = U.aci; for (let b = bas; b < son; b++) { if (S.ata[b] < 0) { PW[b * 3] = S.J[b * 3] + U.kx; PW[b * 3 + 1] = S.J[b * 3 + 1] + U.ky; PW[b * 3 + 2] = S.J[b * 3 + 2] + U.kz; donme(b, A[b * 3], A[b * 3 + 1], A[b * 3 + 2], -1); } else { eklem(b); donme(b, A[b * 3], A[b * 3 + 1], A[b * 3 + 2], S.ata[b]); } } }
  // eksen çevresinde dönme (göz kapağı)
  function eksenDon(b, ex, ey, ez, a) { eklem(b); const c = Math.cos(a), s = Math.sin(a), t = 1 - c, k = b * 9, q = S.ata[b] * 9, m = EM; m[0] = t * ex * ex + c; m[1] = t * ex * ey - s * ez; m[2] = t * ex * ez + s * ey; m[3] = t * ex * ey + s * ez; m[4] = t * ey * ey + c; m[5] = t * ey * ez - s * ex; m[6] = t * ex * ez - s * ey; m[7] = t * ey * ez + s * ex; m[8] = t * ez * ez + c; for (let r = 0; r < 3; r++) for (let j = 0; j < 3; j++) MW[k + r * 3 + j] = MW[q + r * 3] * m[j] + MW[q + r * 3 + 1] * m[3 + j] + MW[q + r * 3 + 2] * m[6 + j]; }
  // Dünya matrislerini dokuya yaz. nx, ny: göğüs kafesi genişlemesi (nefes); eg, yt: bütün gövdenin yunuslama / yatması (uçan kuşlar)
  function yaz(a, nefesK = -1) {
    const c = Math.cos(a.yon) * a.ol, s = Math.sin(a.yon) * a.ol, V = S.veri, J = S.J; let o = a.no * S.gen * 4;
    for (let b = 0; b < S.nb; b++) {
      const k = b * 9; let m0 = MW[k], m1 = MW[k + 1], m2 = MW[k + 2], m3 = MW[k + 3], m4 = MW[k + 4], m5 = MW[k + 5], m6 = MW[k + 6], m7 = MW[k + 7], m8 = MW[k + 8]; if (b === nefesK || b === nefesK - 1) { const e = b === nefesK ? 1 : 0.6, nx = 1 + a.nx * e, ny = 1 + a.ny * e; m0 *= nx; m3 *= nx; m6 *= nx; m1 *= ny; m4 *= ny; m7 *= ny; }
      const jx = J[b * 3], jy = J[b * 3 + 1], jz = J[b * 3 + 2], px = PW[b * 3] - m0 * jx - m1 * jy - m2 * jz, py = PW[b * 3 + 1] - m3 * jx - m4 * jy - m5 * jz, pz = PW[b * 3 + 2] - m6 * jx - m7 * jy - m8 * jz;
      V[o] = c * m0 + s * m6; V[o + 1] = c * m1 + s * m7; V[o + 2] = c * m2 + s * m8; V[o + 3] = c * px + s * pz + a.x; V[o + 4] = m3 * a.ol; V[o + 5] = m4 * a.ol; V[o + 6] = m5 * a.ol; V[o + 7] = py * a.ol + a.y; V[o + 8] = c * m6 - s * m0; V[o + 9] = c * m7 - s * m1; V[o + 10] = c * m8 - s * m2; V[o + 11] = c * pz - s * px + a.z; o += 12;
    } S.kirli = true;
  }
  // Bağlama duruşundaki bir noktanın (b kemiğine bağlı) şimdiki dünya yeri
  function nokta(b, x, y, z, a, hedef) { const J = S.J, k = b * 9, dx = x - J[b * 3], dy = y - J[b * 3 + 1], dz = z - J[b * 3 + 2], px = (PW[b * 3] + MW[k] * dx + MW[k + 1] * dy + MW[k + 2] * dz) * a.ol, py = (PW[b * 3 + 1] + MW[k + 3] * dx + MW[k + 4] * dy + MW[k + 5] * dz) * a.ol, pz = (PW[b * 3 + 2] + MW[k + 6] * dx + MW[k + 7] * dy + MW[k + 8] * dz) * a.ol, c = Math.cos(a.yon), s = Math.sin(a.yon); return hedef.set(c * px + s * pz + a.x, py + a.y, c * pz - s * px + a.z); }

  // ---------- Bacak çözücü ----------
  // l: 0 ön sol, 1 ön sağ, 2 arka sol, 3 arka sağ. (tx,ty,tz): tabanın yere değdiği nokta (hayvan yerelinde); tp: taban eğimi (+ topuk kalkık); bp: bilek açısı; sal: 0 basıyor → 1 havada
  const KAT = [[[0.9, -0.7, -0.7], [0.35, -1.0, 1.25]], [[-0.5, 0.7, -0.5], [-0.7, 0.8, -0.9]]];
  function bacak(a, l, tx, ty, tz, tp, bp, sal, zorla, zw) {
    const J = S.J, b0 = 12 + l * 5, arka = l > 1 ? 1 : 0, p = S.ata[b0], q = p * 9, j0 = b0 * 3, j1 = j0 + 3, j2 = j0 + 6, jf = j0 + 9, jt = j0 + 12; const ax0 = J[j0] - J[p * 3], ay0 = J[j0 + 1] - J[p * 3 + 1], az0 = J[j0 + 2] - J[p * 3 + 2];
    let X = PW[p * 3] + MW[q] * ax0 + MW[q + 1] * ay0 + MW[q + 2] * az0, Y = PW[p * 3 + 1] + MW[q + 3] * ax0 + MW[q + 4] * ay0 + MW[q + 5] * az0, Z = PW[p * 3 + 2] + MW[q + 6] * ax0 + MW[q + 7] * ay0 + MW[q + 8] * az0;
    const uc = tp > 0 ? a.uc : -a.uc * 0.35, cp = Math.cos(tp), sp = Math.sin(tp), jy = J[jt + 1]; const cX = tx, cY = ty + jy * cp + uc * sp, cZ = tz + uc + jy * sp - uc * cp;      // taç eklemi
    const s3y = J[jt + 1] - J[jf + 1], s3z = J[jt + 2] - J[jf + 2], cb = Math.cos(bp), sb = Math.sin(bp); const fX = cX - (J[jt] - J[jf]), fY = cY - (s3y * cb - s3z * sb), fZ = cZ - (s3y * sb + s3z * cb);
    const k0 = KAT[arka][0], k1 = KAT[arka][1], q0 = kar(k0[0], k1[0], sal), q1 = kar(k0[1], k1[1], sal), q2 = kar(k0[2], k1[2], sal), y0 = J[j1 + 1] - J[j0 + 1], z0 = J[j1 + 2] - J[j0 + 2], y1 = J[j2 + 1] - J[j1 + 1], z1 = J[j2 + 2] - J[j1 + 2], y2 = J[jf + 1] - J[j2 + 1], z2 = J[jf + 2] - J[j2 + 2], dx0 = J[jf] - J[j0];
    const dx = fX - X, dy = fY - Y, dz = fZ - Z, D2 = dx * dx + dy * dy, L2 = Math.sqrt(Math.max(1e-4, D2 - dx0 * dx0)), tau = Math.atan2(dx, -dy) - Math.atan2(dx0, L2), hedef = Math.hypot(L2, dz); let f = a.fl[l], cy = 0, cz = 0;
    for (let t = 0; t < 6; t++) {      // bükülmeyi uzunluğa uydur (Newton)
      const a0 = f * q0, a1 = f * q1, a2 = f * q2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2); const p0y = y0 * c0 - z0 * s0, p0z = y0 * s0 + z0 * c0, p1y = y1 * c1 - z1 * s1, p1z = y1 * s1 + z1 * c1, p2y = y2 * c2 - z2 * s2, p2z = y2 * s2 + z2 * c2; cy = p0y + p1y + p2y; cz = p0z + p1z + p2z;
      const R = Math.hypot(cy, cz), dyf = -q0 * p0z - q1 * p1z - q2 * p2z, dzf = q0 * p0y + q1 * p1y + q2 * p2y, dR = (cy * dyf + cz * dzf) / R, e = R - hedef; if (Math.abs(e) < 2e-4) break; if (dR > -0.02) { if (e <= 0) break; f = Math.max(f, 0) + 0.12; } else f = kis(f - kis(e / dR, -0.35, 0.35), -0.16, 1.9);
    }
    a.fl[l] = f; { const a0 = f * q0, a1 = f * q1, a2 = f * q2; cy = y0 * Math.cos(a0) - z0 * Math.sin(a0) + y1 * Math.cos(a1) - z1 * Math.sin(a1) + y2 * Math.cos(a2) - z2 * Math.sin(a2); cz = y0 * Math.sin(a0) + z0 * Math.cos(a0) + y1 * Math.sin(a1) + z1 * Math.cos(a1) + y2 * Math.sin(a2) + z2 * Math.cos(a2); }
    const th = Math.atan2(cz, -cy) - Math.atan2(dz, L2), fark = hedef - Math.hypot(cy, cz); if (fark > 0.0005) { const o = Math.min(fark, a.kayma) / Math.hypot(dx, dy, dz); X += dx * o; Y += dy * o; Z += dz * o; }      // bacak düzse omuz hafifçe kayar
    const ct = Math.cos(tau), st = Math.sin(tau); let A0 = f * q0 + th, A1 = f * q1 + th, A2 = f * q2 + th; if (zorla) { A0 = kar(A0, zorla[0], zw); A1 = kar(A1, zorla[1], zw); A2 = kar(A2, zorla[2], zw); bp = kar(bp, zorla[3], zw); tp = kar(tp, zorla[4], zw); }
    for (let i = 0; i < 5; i++) {
      const b = b0 + i, k = b * 9, an = i === 0 ? A0 : i === 1 ? A1 : i === 2 ? A2 : i === 3 ? bp : tp, c = Math.cos(an), s = Math.sin(an), C = i < 4 ? ct : 1, Q = i < 4 ? st : 0; MW[k] = C; MW[k + 1] = -Q * c; MW[k + 2] = Q * s; MW[k + 3] = Q; MW[k + 4] = C * c; MW[k + 5] = -C * s; MW[k + 6] = 0; MW[k + 7] = s; MW[k + 8] = c; PW[b * 3] = X; PW[b * 3 + 1] = Y; PW[b * 3 + 2] = Z;
      if (i < 4) { const ex = J[(b + 1) * 3] - J[b * 3], ey = J[(b + 1) * 3 + 1] - J[b * 3 + 1], ez = J[(b + 1) * 3 + 2] - J[b * 3 + 2]; X += MW[k] * ex + MW[k + 1] * ey + MW[k + 2] * ez; Y += MW[k + 3] * ex + MW[k + 4] * ey + MW[k + 5] * ez; Z += MW[k + 7] * ey + MW[k + 8] * ez; }
    }
  }
  const iskeletYap = ad => { const v = HayvanVeri.iskelet, d = v[ad]; if (!d) return null; const kem = d.kemik || v.kemik, ata = (d.ata || v.ata).slice(), J = new Float32Array(kem.length * 3); kem.forEach((k, i) => { let j = d.J[k], s = 1; if (!j && k.endsWith('R')) { j = d.J[k.slice(0, -1) + 'L']; s = -1; } if (!j) j = [0, 0, 0]; J[i * 3] = j[0] * s; J[i * 3 + 1] = j[1]; J[i * 3 + 2] = j[2]; }); return { J, ata, no: Object.fromEntries(kem.map((k, i) => [k, i])), d }; };

  // ================= AT ve İNEK davranışı =================
  // Hedef açılar yumuşak yaylarla izlenir; kulak, kuyruk, göz kapağı, ağırlık değiştirme ayrı ayrı rastgele işler.
  const DUR = { // boyun1, boyun2, boyun3, baş (x dönmesi) ; kulak, göz kapağı
    normal: [0.06, 0.03, 0, 0.02, 0, 0.0], uyanik: [-0.16, -0.08, 0, 0.16, 0, 0], dinlen: [0.26, 0.16, 0.06, -0.10, -0.5, 0.55], otla: [0.80, 0.56, 0.40, -0.80, 0.1, 0.1], yalak: [0.50, 0.36, 0.22, -0.42, 0, 0], bak: [0.02, 0, 0, 0.04, 0.1, 0],
  };
  function dortluHazirla(a, o = {}) { a.fl = new Float32Array(4); a.uc = o.uc ?? 0.10; a.kayma = o.kayma ?? 0.05; a.ph = new Float32Array(6); a.ph.set(DUR.normal); a.hd = DUR.normal; a.by = 0; a.byH = 0; a.durT = rs(2, 14); a.kul = [0, 0, 0, 0]; a.kulT = rs(0.5, 4); a.kirT = rs(1, 5); a.kuy = 9; a.kuyT = rs(1, 9); a.kuyG = 0; a.agr = 0; a.agrH = Math.random() < 0.5 ? 1 : -1; a.agrT = rs(12, 50); a.sil = 0; a.silT = rs(20, 70); a.urk = 0; a.urkT = 0; a.adim = [0, 0, 0, 0]; a.esel = 0; a.eselT = rs(25, 90); a.cene = 0; a.geri = 0; a.geriH = 0; return a; }
  function dortlu(a, dt, tur) {      // tur: 0 at, 1 inek
    S = tur ? inekS : atS; U = a; const A = a.aci, n = S.no, s = sahneZaman; a.t += dt; const t = a.t;
    // ürkme: baş kalkar, kulaklar döner, küçük bir geri adım
    if (a.urkT > 0) { a.urkT -= dt; if (a.urkT <= 0) { a.urk = Math.max(a.urk, a.urkG); a.durT = rs(2.5, 6); a.hd = DUR.uyanik; a.byH = rs(-0.35, 0.35); a.geriH = -rs(0.04, 0.10) * a.urkG; a.kuyG = 1; a.kuy = 0; ses(tur ? 'inek' : a.urkG > 0.7 && Math.random() < 0.35 ? 'kisneme' : 'at', a, 0.6 * a.urkG); } }
    a.urk = Math.max(0, a.urk - dt * 0.28); if (a.urk <= 0 && a.geriH) a.geriH = 0;
    a.durT -= dt; if (a.durT <= 0) { a.durT = rs(7, 26); a.byH = 0; const l = a.duruslar, d = l[Math.floor(Math.random() * l.length)]; a.hd = DUR[d]; if (d === 'bak') a.byH = rs(0.25, 0.6) * (Math.random() < 0.5 ? -1 : 1); if (d === 'uyanik') { a.byH = rs(-0.3, 0.3); a.durT *= 0.5; } if (Math.random() < 0.2) a.agrT = Math.min(a.agrT, 1); }
    const hh = a.urk > 0.05 ? 6 : 1.5; for (let i = 0; i < 6; i++) a.ph[i] = yak(a.ph[i], a.hd[i], hh, dt); a.by = yak(a.by, a.byH + (a.byT || 0), hh * 0.8, dt);
    // kulaklar: ayrı ayrı, çabuk dönüşler
    a.kulT -= dt; if (a.kulT <= 0) { a.kulT = rs(0.4, 5); const q = Math.random() < 0.5 ? 0 : 1; a.kul[q] = a.kul[q] > 0.3 ? 0 : rs(0.4, 1.25); if (Math.random() < 0.3) a.kul[1 - q] = a.kul[q]; } if (a.urk > 0.3) a.kul[0] = a.kul[1] = a.urk > 0.75 ? 1.5 : -0.25; for (let q = 0; q < 2; q++) a.kul[2 + q] = yak(a.kul[2 + q], a.kul[q] - a.ph[4], 11, dt);
    // göz kırpma
    a.kirT -= dt; if (a.kirT < 0) a.kirT = rs(2, 9); const kir = Math.max(a.ph[5] * (1 - a.urk), a.kirT < 0.24 ? 1 - Math.abs(a.kirT / 0.12 - 1) : 0);
    // kuyruk: sinek kovalama
    a.kuyT -= dt; if (a.kuyT <= 0) { a.kuyT = rs(2.5, 12); a.kuy = 0; a.kuyG = rs(0.4, 1) * (Math.random() < 0.5 ? -1 : 1); } a.kuy += dt; const ke = a.kuy < 2.4 ? Math.sin(a.kuy * 5.2) * Math.exp(-a.kuy * 1.1) * a.kuyG : 0, k2 = a.kuy < 2.8 ? Math.sin((a.kuy - 0.16) * 5.2) * Math.exp(-Math.max(0, a.kuy - 0.16) * 1.1) * a.kuyG * yum(0, 0.16, a.kuy) : 0;
    const rz = Math.sin(s * 0.9 + a.no) * 0.025; A[n.kuyruk1 * 3 + 2] = ke * 0.34 + rz; A[n.kuyruk2 * 3 + 2] = ke * 0.42 + rz; A[n.kuyruk3 * 3 + 2] = k2 * 0.65 + rz * 1.5; A[n.kuyruk4 * 3 + 2] = k2 * 0.75 + rz * 2; A[n.kuyruk1 * 3] = -Math.abs(ke) * 0.30 - a.urk * 0.10; A[n.kuyruk3 * 3] = Math.abs(k2) * 0.15 + Math.sin(s * 0.7 + a.no * 2) * 0.03;
    // ağırlık değiştirme: bir arka ayak dinlenir (at), kalça o yana düşer
    a.agrT -= dt; if (a.agrT <= 0) { a.agrT = rs(18, 60); a.agrH = a.agrH ? (Math.random() < 0.6 ? -a.agrH : 0) : (Math.random() < 0.5 ? 1 : -1); } if (a.urk > 0.1) a.agrH = 0; a.agr = yak(a.agr, a.agrH, a.urk > 0.1 ? 5 : 1.1, dt); const ag = a.agr, din = tur ? 0 : 1;
    // nefes
    const nf = Math.sin(t * (a.urk > 0.1 ? 3.6 : 1.25)); a.nx = 0.011 * nf + 0.004; a.ny = 0.005 * nf;
    a.geri = yak(a.geri, a.geriH, 5, dt); a.kx = -ag * 0.022 + Math.sin(t * 0.37) * 0.004; a.ky = -Math.abs(ag) * 0.010 * din; a.kz = a.geri + Math.sin(t * 0.29 + 1) * 0.004;
    const gv = n.govde * 3, bl = n.bel * 3, gg = n.gogus * 3; A[gv + 2] = -ag * 0.045 * din; A[bl + 2] = ag * 0.028 * din; A[gg + 2] = ag * 0.017 * din; A[gv] = a.urk * -0.012;
    // baş sallama / silkelenme / çiğneme
    a.silT -= dt; if (a.silT <= 0) { a.silT = rs(30, 110); a.sil = 1.1; if (Math.random() < 0.7) { ses(tur ? 'inek' : 'at', a, 0.35); a.sum = 1; } } a.sil = Math.max(0, a.sil - dt); const sl = a.sil > 0 ? Math.sin((1.1 - a.sil) * 27) * Math.sin(PI * a.sil / 1.1) : 0;
    const cig = a.hd === DUR.otla || a.hd === DUR.yalak || (tur && a.gevis) ? 1 : 0; a.cene = yak(a.cene, cig, 3, dt); const cp = t * (tur ? 6.4 : 8.2), ca = a.cene * (0.5 + 0.5 * Math.sin(cp));
    const y = a.by, p = a.ph, sal = Math.sin(t * 0.55) * 0.012 + Math.sin(t * 1.25) * 0.006; A[n.boyun1 * 3] = p[0] + sal; A[n.boyun2 * 3] = p[1] + sal; A[n.boyun3 * 3] = p[2]; A[n.bas * 3] = p[3] - sal * 1.5 + (cig && !tur ? Math.sin(t * 1.9) * 0.03 : 0); A[n.boyun1 * 3 + 1] = y * 0.34; A[n.boyun2 * 3 + 1] = y * 0.30; A[n.boyun3 * 3 + 1] = y * 0.20; A[n.bas * 3 + 1] = y * 0.22; A[n.boyun2 * 3 + 2] = sl * 0.10; A[n.boyun3 * 3 + 2] = sl * 0.18; A[n.bas * 3 + 2] = sl * 0.34 - y * 0.10;
    A[n.cene * 3] = ca * (tur ? 0.05 : 0.07); A[n.cene * 3 + 1] = a.cene * Math.cos(cp) * (tur ? 0.085 : 0.03); const ku = tur ? 0.6 : 1; A[n.kulakL * 3 + 1] = a.kul[2] * ku; A[n.kulakR * 3 + 1] = -a.kul[3] * ku; A[n.kulakL * 3] = -Math.max(0, a.kul[2] - 0.6) * 0.5 + sl * 0.5; A[n.kulakR * 3] = -Math.max(0, a.kul[3] - 0.6) * 0.5 - sl * 0.5; A[n.kulakL * 3 + 2] = -Math.max(0, a.ph[5]) * 0.5; A[n.kulakR * 3 + 2] = Math.max(0, a.ph[5]) * 0.5;
    kemikler(0, 10); const e = S.gozE; eksenDon(n.kapakL, e[0], e[1], e[2], kir * S.kapakA); eksenDon(n.kapakR, e[0], -e[1], -e[2], kir * S.kapakA); kemikler(n.kuyruk1, n.kuyruk4 + 1);
    // ayaklar yerde sabit; ürkünce sırayla kısa adım atar
    for (let l = 0; l < 4; l++) {
      const jt = (12 + l * 5 + 4) * 3, yn = l % 2 ? -1 : 1, arka = l > 1; let tx = S.J[jt] + a.ay[l * 2], ty = 0, tz = S.J[jt + 2] + a.ay[l * 2 + 1], tp = 0, bp = 0, sa = 0;
      if (a.adim[l] > 0) { a.adim[l] = Math.max(0, a.adim[l] - dt / 0.34); const u = 1 - a.adim[l], q = Math.sin(PI * u); ty = q * 0.09; tp = 0.75 * Math.sin(PI * Math.min(1, u * 1.35)) * (u < 0.74 ? 1 : 0); bp = tp * 0.9; sa = q; const w = yum(0, 1, u); a.ay[l * 2 + 1] = kar(a.ayE[l], a.ayH[l], w); tz = S.J[jt + 2] + a.ay[l * 2 + 1]; if (a.adim[l] === 0 && !arka) toz(a, tx, tz); }
      else if (Math.abs(a.ay[l * 2 + 1] - a.geriH - a.tb[l]) > 0.03 && !a.adim[0] && !a.adim[1] && !a.adim[2] && !a.adim[3]) { a.adim[l] = 1; a.ayE[l] = a.ay[l * 2 + 1]; a.ayH[l] = a.geriH + a.tb[l]; const c = 3 - l; if (Math.abs(a.ay[c * 2 + 1] - a.geriH - a.tb[c]) > 0.03) { a.adim[c] = 1; a.ayE[c] = a.ay[c * 2 + 1]; a.ayH[c] = a.geriH + a.tb[c]; } }
      if (arka && din) { const r = kis(ag * yn, 0, 1); if (r > 0.01) { tp = Math.max(tp, r * 0.86); bp = Math.max(bp, r * 0.50); tz += r * 0.085; sa = Math.max(sa, r * 0.35); } }
      if (!arka && a.esel > 0 && l === (a.eselL || 0)) { const u = a.esel, q = Math.sin(PI * u); ty += q * 0.16; tz += Math.sin(PI * 2 * u) * 0.14; tp = q * 1.1; bp = q * 1.2; sa = q; }
      bacak(a, l, tx, ty, tz, tp, bp, sa);
    }
    if (!tur) { a.eselT -= dt; if (a.eselT <= 0) { a.eselT = rs(40, 140); a.esel = 1; a.eselL = Math.random() < 0.5 ? 0 : 1; } if (a.esel > 0) { a.esel = Math.max(0, a.esel - dt / 1.1); if (a.esel === 0 && !a.kapali) toz(a, 0.14, 0.55); } }
    if (a.sum) { a.sum = 0; if (!tur && a.uz < 18 && typeof Efekt !== 'undefined' && Efekt.duman) { nokta(n.bas, 0.05, 1.36, 1.44, a, _a); Efekt.duman(_a.x, _a.y, _a.z, { v: [Math.sin(a.yon) * 0.7, -0.5, Math.cos(a.yon) * 0.7], boy: 0.05, buyu: 4, omur: 0.7, renk: [0.8, 0.8, 0.8], yogun: 0.12 }); } }
    yaz(a, n.gogus);
  }
  const _a = new T.Vector3();
  function ses(ad, a, guc) { if (typeof Ses !== 'undefined' && Ses.yer && a.uz < 70) Ses.yer(ad, a.x, a.y + 1.2, a.z, { guc: kis(guc, 0, 1), ton: rs(0.92, 1.08) }); }
  function toz(a, lx, lz) { if (typeof Efekt === 'undefined' || !Efekt.toz || a.uz > 30) return; const c = Math.cos(a.yon), s = Math.sin(a.yon); Efekt.toz(a.x + c * lx + s * lz, a.y + 0.04, a.z - s * lx + c * lz, { boy: 0.22, omur: 1.2, yogun: 0.4 }); }

  // ================= Sürüler =================
  let atS = null, inekS = null, kopS = null, tavS = null, karS = null, akbS = null, dizgin = null, sahneZaman = 0, kurulu = false, geceMi = false;
  const _c = new T.Color(), RENK = h => { _c.set(h); return [_c.r, _c.g, _c.b]; };
  // at donları: gövde, uç (bacak, burun), yele, karın ; akıtma, seki, parlaklık
  const DON = [
    { g: '#6b3a1c', n: '#140d09', y: '#0f0b09', k: '#8a5a34', ak: 0.30, sk: 0.42, p: 0.9 },      // doru
    { g: '#1d1613', n: '#0d0a09', y: '#0b0908', k: '#2c211b', ak: 0.62, sk: 0.0, p: 1.0 },       // yağız
    { g: '#83431c', n: '#6d3517', y: '#8a4a22', k: '#a56538', ak: 0.80, sk: 0.62, p: 0.95 },     // al
    { g: '#b98a4c', n: '#ab8150', y: '#e2d3ae', k: '#d2b183', ak: 0.66, sk: 0.66, p: 0.85 },     // palomino
    { g: '#4a2614', n: '#120c09', y: '#0e0a08', k: '#6d4022', ak: 0.0, sk: 0.30, p: 0.95 },      // koyu doru
  ];
  const BATT = [['#7e1f1b', '#e2d3b0', '#1d1c22'], ['#1f3f5c', '#d9c79c', '#8a2f22'], ['#c2a878', '#7a2a1e', '#24303a'], ['#3d4a30', '#d8c08a', '#6e2a1c']], DERI = ['#4c301c', '#33221a', '#6c492b', '#3f2a1c'];
  function dortluUye(s, x, z, yon, ek) { const a = uye(s, x, 0, z, yon, ek); dortluHazirla(a, ek.o); a.ay = new Float32Array(8); a.ayE = new Float32Array(4); a.ayH = new Float32Array(4); a.tb = new Float32Array(4); const fo = rs(-1, 1), fa = rs(-1, 1); for (let l = 0; l < 4; l++) { a.ay[l * 2] = rs(-0.014, 0.014); a.tb[l] = (l < 2 ? fo * (l ? -0.055 : 0.055) : fa * (l === 3 ? -0.085 : 0.085)) + rs(-0.015, 0.015); a.ay[l * 2 + 1] = a.tb[l]; } return a; }
  function atlariKur() {
    const isk = iskeletYap('at'); if (!isk || !K) return; const yer = []; K.susler.forEach(e => { if (e.tur === 'at' && !K.icBina(e.x, e.z)) yer.push({ x: e.x, z: e.z, yon: e.yon, c: e.cesit, ray: Math.abs(Math.abs(e.z) - 8.3) < 0.01 }); });
    const b = K.binaBul('ahir'); if (b) K.esyaListesi(b).filter(e => e.w === 0.7 && e.d === 1.8).forEach((e, i) => { const p = K.dunya(b, e.u, e.z + 0.12); yer.push({ x: p.x, z: p.z, yon: b.kapi === 'k' ? PI : 0, c: i, ahir: true }); });
    const s = atS = new Suru(isk, yer.length, { renk: 8, R: 1.9 }); let sira = 0; s.gem = isk.d.gem;
    yer.forEach((y, i) => {
      const a = dortluUye(s, y.x, y.z, y.yon, { ray: y.ray, kapali: y.ahir, eyer: y.ray || (!y.ahir && i % 2 === 0) }); a.ol = 0.975 + (i * 37 % 10) * 0.006; const d = DON[y.ahir ? [4, 1, 3, 0][i % 4] : (i * 2 + y.c) % 5];
      a.duruslar = y.ray ? ['normal', 'normal', 'dinlen', 'dinlen', 'bak', 'uyanik'] : y.ahir ? ['normal', 'normal', 'dinlen', 'yalak', 'bak', 'uyanik'] : a.eyer ? ['normal', 'dinlen', 'otla', 'bak', 'uyanik'] : ['otla', 'otla', 'otla', 'normal', 'uyanik']; a.byT = y.ray ? 0.22 : 0;
      s.renk(a.no, 0, ...RENK(d.g), d.ak); s.renk(a.no, 1, ...RENK(d.n), d.sk); s.renk(a.no, 2, ...RENK(d.y), d.p); s.renk(a.no, 3, ...RENK(d.k), (i * 0.377) % 1); const bt = BATT[sira % 4], dr = DERI[sira % 4]; if (a.eyer) sira++; s.renk(a.no, 4, ...RENK(dr), 0); s.renk(a.no, 5, ...RENK(bt[0]), 0); s.renk(a.no, 6, ...RENK(bt[1]), 0); s.renk(a.no, 7, ...RENK(bt[2]), 0);
    });
    s.ekle('at', [9, 34, 220], { toz: 0.55, enCok: [3, 9] }); s.ekle('takim', [11, 45, 160], { ek: 4, sec: a => a.eyer, enCok: [3, 9] }); s.tur = 0;
  }
  function inekleriKur() {
    const isk = iskeletYap('inek'); if (!isk || !K) return; const g = K.alanlar.find(a => a.id === 'agil'); if (!g) return; const s = inekS = new Suru(isk, 6, { renk: 4, R: 2.0 });
    const R = [['#74432a', '#dfd5c2', 0.46, 0.2], ['#dcd0ba', '#7a4a2c', 0.42, 0.1], ['#54301a', '#ddd2bd', 0.36, 0.8], ['#8a5836', '#e2d8c5', 0.52, 0.1], ['#2c211b', '#e8dfd0', 0.48, 0.9], ['#b99a73', '#6b4129', 0.40, 0.3]];
    for (let i = 0; i < 6; i++) { const a = dortluUye(s, g.x - 5 + (i % 3) * 5, g.z - 2 + Math.floor(i / 3) * 5, i * 1.3, { gevis: i % 3 !== 1, o: { uc: 0.075 } }), r = R[i]; a.ol = 0.95 + (i * 7 % 5) * 0.025; a.agrH = 0; a.duruslar = i % 3 === 1 ? ['otla', 'otla', 'normal'] : ['normal', 'normal', 'dinlen', 'bak', 'otla']; s.renk(i, 0, ...RENK(r[0]), r[2]); s.renk(i, 1, ...RENK(r[1]), r[3]); s.renk(i, 2, ...RENK('#2a1c14'), 0.55); s.renk(i, 3, ...RENK(r[0]).map(v => v * 1.25), (i * 0.29 + 0.13) % 1); }
    s.ekle('inek', [11, 38, 220], { cins: 1, deri: [0.085, 0.052, 0.045], enCok: [3, 6] }); s.tur = 1;
  }

  // ================= KÖPEK: şerifin Kangal'ı Karabaş =================
  // Yere basan ayak dünyada sabittir (kaymaz). Adım boyu ve ayak sırası gerçek hıza göre: yürüyüş → tırıs → dörtnal.
  // Oyun her kare grubu taşır ve canlandir(dt, { h }) çağırır: 0 dur, 1 yürü, 2 koş, 3 koklayarak dolan, 4 havla, 5 otur
  const KOP_ENCOK = 12, SIRA = [[0.25, 0.75, 0, 0.5], [0.5, 1, 0, 0.5], [0.56, 0.68, 0, 0.12]], OTUR = [-0.88, 0.34, -1.35, 0, 0];
  // ky, kz, gövde, bel, göğüs, boyun1, boyun2, boyun3, baş, kuyruk1-4, kulak, çene, arka ayak kayması
  const KPOZ = {
    dur: [0, 0, 0, 0, 0, 0.02, 0, 0, 0, 0.30, 0.25, 0.25, 0.30, 0, 0, 0], yuru: [-0.008, 0, 0.01, 0, 0, 0.18, 0.10, 0, -0.18, 0.50, 0.25, 0.20, 0.20, 0, 0, 0], tiris: [-0.015, 0, 0.02, 0, 0, 0.24, 0.10, 0, -0.24, 0.95, 0.20, 0.20, 0.30, 0.1, 0.06, 0], kos: [-0.035, 0, 0.02, 0, 0, 0.46, 0.12, 0, -0.46, 1.25, 0.10, 0.05, 0.10, 0.3, 0.12, 0],
    kokla: [-0.035, 0, 0.09, 0.02, 0.05, 0.95, 0.50, 0.28, -0.80, 1.10, 0.30, 0.35, 0.35, 0, 0, 0], havla: [0, 0.01, -0.03, 0, 0, -0.10, -0.05, 0, -0.02, 1.35, 0.45, 0.50, 0.50, -0.15, 0, 0], otur: [-0.315, 0.19, -0.86, 0.04, 0.10, 0.36, 0.22, 0.05, 0.14, 1.70, 0.65, 0.05, 0.10, 0, 0, 0.29],
  };
  function kopekKur() {
    const isk = iskeletYap('kopek'); if (!isk) return; const s = kopS = new Suru(isk, KOP_ENCOK, { renk: 4, R: 1.0, y: 0.4 }); s.ekle('kopek', [6, 22, 110], { toz: 0.30, sik: 4.6, alt: 0.18, ak: [0.60, 0.49, 0.36], akY: 0.95, goz: [0.070, 0.030, 0.012], gozAk: [0.12, 0.08, 0.07], deri: [0.018, 0.016, 0.016], enCok: [3, 5] }); s.ekle('kopekT', [5], { kat: 10, tuy: 0.017, toz: 0.30, sik: 4.6, alt: 0.18, ak: [0.60, 0.49, 0.36], akY: 0.95, golge: false, enCok: [2] });
  }
  function kopekSifirla(a) { a.fl.fill(0); a.bas.fill(1); a.su.fill(1); a.vx = a.vz = a.don = 0; a.ilk = true; }
  function kopekYap() {
    const g = new T.Group(), s = kopS; g.name = 'kopek'; if (!s) { g.userData.canlandir = () => { }; return g; }
    let a = s.uyeler.find(q => !q.g); if (!a) { if (s.uyeler.length >= KOP_ENCOK) { g.userData.canlandir = () => { }; return g; } a = uye(s, 0, 0, 0, 0, { fl: new Float32Array(4), uc: 0.050, kayma: 0.035, bas: new Uint8Array(4), su: new Float32Array(4), ax: new Float32Array(4), ay: new Float32Array(4), az: new Float32Array(4), bx: new Float32Array(4), by: new Float32Array(4), bz: new Float32Array(4), poz: new Float32Array(16), faz: Math.random(), gait: 0, yorgun: 0, sallan: 0, sallanT: rs(1, 5), kirT: 3, bakY: 0, bakH: 0, bakT: 2, hv: 0, kulS: 0, kulV: 0 }); const r = RENK; s.renk(a.no, 0, ...r(['#bd9566', '#c9a878', '#ae875a'][a.no % 3]), 0.35); s.renk(a.no, 1, ...r('#1a1411'), 0.98); s.renk(a.no, 2, ...r('#b8646a'), 0.35); s.renk(a.no, 3, ...r('#d8c4a0'), (a.no * 0.37) % 1); }
    a.g = g; a.yok = 0; a.h = 0; a.dt = 0; kopekSifirla(a); g.userData.canlandir = (dt, b) => { if (a.g === g) { a.h = b && b.h | 0; a.dt += dt; } }; g.userData.hayvan = a; return g;
  }
  function kopekGuncelle(dt0) {
    const s = kopS; if (!s) return; for (const a of s.uyeler) { const g = a.g; a.gor = false; if (!g) continue; if (!g.parent) { if (++a.yok > 90) a.g = null; continue; } a.yok = 0; const p = g.position; a.uz = Math.hypot(p.x - _kp.x, p.y - _kp.y, p.z - _kp.z); if (!g.visible || a.uz > 110 * uzOl) { a.ilk = true; a.dt = 0; continue; } _ks.center.set(p.x, p.y + 0.4, p.z); _ks.radius = 2.4; if (!_fr.intersectsSphere(_ks)) { a.ilk = true; a.dt = 0; continue; } a.gor = true; if (a.dt > 0 || a.ilk) { kopekKare(a, kis(a.dt, 1e-3, 0.1)); a.dt = 0; } } s.dagit();
  }
  const zemin = (x, z, y) => (K ? K.zeminY(x, z, y) : 0);
  function kopekKare(a, dt) {
    S = kopS; U = a; const g = a.g, n = S.no, A = a.aci, J = S.J, X = g.position.x, Y = g.position.y, Z = g.position.z, yon = g.rotation.y, h = a.h; let dx = X - a.x, dz = Z - a.z, dy = sar(yon - a.yon); const zip = a.ilk || Math.hypot(dx, dz) > 1.2; if (zip) dx = dz = dy = 0;
    a.x = X; a.z = Z; a.yon = yon; a.y = zip ? Y : yak(a.y, Y, 10, dt); a.t += dt; const q0 = 1 - Math.exp(-dt * 14); a.vx += (dx / dt - a.vx) * q0; a.vz += (dz / dt - a.vz) * q0; a.don += (dy / dt - a.don) * (1 - Math.exp(-dt * 8)); const c = Math.cos(yon), s = Math.sin(yon), v = Math.hypot(a.vx, a.vz), t = a.t, otur = h === 5 && v < 0.2 ? 1 : 0;
    // yürüyüş biçimi
    let hd = v < 1.45 ? 0 : v < (a.gait > 1.5 ? 2.9 : 3.5) ? 1 : 2; if (h === 3 && hd > 1) hd = 1; a.gait = yak(a.gait, hd, 6, dt); const gi = Math.min(1, Math.floor(a.gait)), gf = a.gait - gi, o0 = SIRA[gi], o1 = SIRA[gi + 1], ka = (x0, x1, x2) => (gi === 0 ? kar(x0, x1, gf) : kar(x1, x2, gf)), hareket = v > 0.14;
    const L = ka(0.48 + 0.40 * v, 0.70 + 0.44 * v, 0.95 + 0.25 * v), fr = hareket ? kis(v / L, 0.9, 3.4) : 0, bet = ka(0.64, 0.46, 0.31), P = fr ? 1 / fr : 1; a.faz = kesir(a.faz + fr * dt); const fz = a.faz * 2 * PI, git = a.git = yak(a.git || 0, hareket ? 1 : 0, 8, dt);
    // hedef duruş
    const H = otur ? KPOZ.otur : h === 3 ? KPOZ.kokla : h === 4 ? KPOZ.havla : !hareket ? KPOZ.dur : hd === 0 ? KPOZ.yuru : hd === 1 ? KPOZ.tiris : KPOZ.kos; for (let i = 0; i < 16; i++) a.poz[i] = zip ? H[i] : yak(a.poz[i], H[i], i < 5 || i === 15 ? 5.5 : 7, dt); const p = a.poz, ot = kis(-p[2] / 0.86, 0, 1);
    a.yorgun = kis(a.yorgun + (v > 2.4 ? dt * 0.25 : -dt * 0.06), 0, 1); const sol = Math.max(a.yorgun, 0.25 + 0.2 * Math.sin(t * 0.21 + a.no)), nf = Math.sin(t * kar(2.2, 21, yum(0.35, 0.6, sol))), sak = h === 3 || h === 4 ? 0 : yum(0.35, 0.55, sol); a.nx = nf * 0.012; a.ny = nf * 0.006;
    // gövde salınımı: yürürken yanlara, tırısta iki kez, dörtnalda bir kez iner kalkar
    const zp = ka(Math.cos(fz * 2 + 0.6) * 0.007, Math.cos(fz * 2 - 0.5) * 0.015, Math.sin(fz + 0.9) * 0.040) * git, eg = ka(Math.sin(fz * 2) * 0.010, Math.sin(fz * 2) * 0.012, Math.sin(fz + 2.4) * 0.105) * git, bk = ka(0, 0, Math.sin(fz + 0.4) * 0.20) * git, yv = ka(Math.sin(fz) * 0.055, Math.sin(fz) * 0.020, 0) * git, dn = kis(a.don * 0.10, -0.32, 0.32);
    a.kx = ka(Math.cos(fz) * 0.010, 0, 0) * git; a.ky = p[0] + zp; a.kz = p[1]; const gv = n.govde * 3, bl = n.bel * 3, gg = n.gogus * 3; A[gv] = p[2] + eg - bk * 0.45; A[gv + 1] = -yv - dn * 0.5; A[gv + 2] = Math.sin(fz) * ka(0.045, 0.015, 0) * git - kis(a.don * v * 0.018, -0.16, 0.16); A[bl] = p[3] + bk * 0.65; A[bl + 1] = yv + dn * 0.55; A[bl + 2] = -A[gv + 2] * 0.4; A[gg] = p[4] + bk * 0.25; A[gg + 1] = yv * 0.7 + dn * 0.5; A[gg + 2] = -A[gv + 2] * 0.4;
    // havlama: göğüsten itilen kısa patlamalar
    if (h === 4) { a.hv += dt; const u = a.hv % 1.25; a.hvG = Math.max(Math.exp(-Math.pow((u - 0.10) / 0.055, 2)), Math.exp(-Math.pow((u - 0.38) / 0.055, 2)), u > 0.6 ? 0.9 * Math.exp(-Math.pow((u - 0.84) / 0.06, 2)) : 0); } else { a.hv = 0; a.hvG = yak(a.hvG || 0, 0, 12, dt); } const hv = a.hvG; a.kz += hv * 0.022; A[gg] -= hv * 0.05; a.ky += hv * 0.008;
    // bakış: durunca başını ağır ağır çevirir
    a.bakT -= dt; if (a.bakT < 0) { a.bakT = rs(1.2, 5); a.bakH = Math.random() < 0.4 ? 0 : rs(-0.7, 0.7); } a.bakY = yak(a.bakY, (hareket || h === 4 ? 0 : a.bakH) + dn * 0.8 + (h === 3 ? Math.sin(t * 3.1) * 0.35 + Math.sin(t * 5.3) * 0.12 : 0), 5, dt); const by = a.bakY, tit = h === 3 ? Math.sin(t * 34) * 0.012 : 0, bas = Math.cos(fz * 2 + 0.2) * ka(0.05, 0.02, 0) * git + Math.sin(fz + 0.2) * ka(0, 0, 0.12) * git;
    A[n.boyun1 * 3] = p[5] + bas - eg * 0.6 - hv * 0.10; A[n.boyun2 * 3] = p[6] - hv * 0.08; A[n.boyun3 * 3] = p[7]; A[n.bas * 3] = p[8] - bas - eg * 0.3 - bk * 0.4 + tit - hv * 0.12; A[n.boyun1 * 3 + 1] = by * 0.35; A[n.boyun2 * 3 + 1] = by * 0.25; A[n.boyun3 * 3 + 1] = by * 0.15; A[n.bas * 3 + 1] = by * 0.30; A[n.bas * 3 + 2] = -by * 0.12 + (otur ? Math.sin(t * 0.31 + a.no) * 0.06 : 0);
    A[n.cene * 3] = p[14] + sak * (0.15 + 0.025 * nf) + hv * 0.42; { const ku = p[13], iv = (-zp * 9 - eg * 2 + hv * 0.7) - a.kulS; a.kulV += (iv * 190 - a.kulV * 13) * dt; a.kulS += a.kulV * dt; const kk = kis(a.kulS, -0.4, 0.6); A[n.kulakL * 3 + 2] = kk + ku * 0.4; A[n.kulakR * 3 + 2] = -kk - ku * 0.4; A[n.kulakL * 3] = -ku * 0.5; A[n.kulakR * 3] = -ku * 0.5; }
    // kuyruk
    a.sallanT -= dt; if (a.sallanT < 0) { a.sallanT = rs(1.5, 6); a.sallan = Math.random() < 0.65 ? rs(0.25, 0.55) : 0.05; } const sg = h === 3 ? 0.5 : h === 4 ? 0.12 : hareket ? 0.14 : a.sallan; a.sg = yak(a.sg || 0, sg, 4, dt); const sw = t * (h === 3 ? 17 : 12.5); for (let i = 0; i < 4; i++) { const k = (n.kuyruk1 + i) * 3; A[k] = p[9 + i] + (i ? 0 : -bk * 0.5); A[k + 1] = 0; A[k + 2] = Math.sin(sw - i * 0.55) * a.sg * (0.55 + i * 0.12); }
    a.kirT -= dt; if (a.kirT < 0) a.kirT = rs(1.5, 6); const kir = a.kirT < 0.2 ? 1 - Math.abs(a.kirT / 0.1 - 1) : h === 5 ? 0.12 : 0;
    kemikler(0, 10); const e = S.gozE; eksenDon(n.kapakL, e[0], e[1], e[2], kir * S.kapakA); eksenDon(n.kapakR, e[0], -e[1], -e[2], kir * S.kapakA); kemikler(n.kuyruk1, n.kuyruk4 + 1); if (n.dil) { a.dl = yak(a.dl || 0, sak * (1 - hv), 5, dt); const b = n.dil, k = b * 9, o = -0.105 * (1 - a.dl); eklem(b); donme(b, 0.10 * (1 - a.dl) + Math.sin(t * 21) * 0.03 * sak, Math.sin(t * 2.3) * 0.05 * a.dl, 0, S.ata[b]); PW[b * 3] += MW[k + 2] * o; PW[b * 3 + 1] += MW[k + 5] * o; PW[b * 3 + 2] += MW[k + 8] * o; }
    // ayaklar
    const havada = !a.bas[0] + !a.bas[1] + !a.bas[2] + !a.bas[3];
    for (let l = 0; l < 4; l++) {
      const jt = (12 + l * 5 + 4) * 3, arka = l > 1, nx = J[jt], nz = J[jt + 2] + (arka ? p[15] : -0.02 * ot), wx = X + c * nx + s * nz, wz = Z - s * nx + c * nz; let tp = 0, bp = 0, sa = 0;
      if (zip) { a.ax[l] = wx; a.az[l] = wz; a.ay[l] = Y; a.bas[l] = 1; a.su[l] = 1; }
      const ofs = kar(o0[l], o1[l], gf), f = kesir(a.faz - ofs + 2), bs = f < bet;
      if (a.bas[l]) { const ex = a.ax[l] - wx, ez = a.az[l] - wz, uz = Math.hypot(ex, ez); if (hareket ? !bs || uz > 0.40 : uz > 0.05 && havada < 1 + (Math.abs(a.don) > 1 ? 1 : 0) && a.bas[3 - l]) { a.bas[l] = 0; a.su[l] = 0; a.bx[l] = a.ax[l]; a.by[l] = a.ay[l]; a.bz[l] = a.az[l]; } if (hareket && bs) { const sp = f / bet; tp = 0.62 * yum(0.60, 1, sp) * ka(0.8, 1, 1); bp = tp * 0.75; } }
      if (!a.bas[l]) {
        const sure = (1 - bet) * P; let kalan; if (hareket) { const u = bs ? 1 : (f - bet) / (1 - bet); a.su[l] = Math.min(1, Math.max(a.su[l] + dt / Math.max(0.09, sure) * 0.6, u)); kalan = (1 - a.su[l]) * sure; } else { a.su[l] = Math.min(1, a.su[l] + dt / 0.22); kalan = 0; }
        const u = a.su[l], il = hareket ? kalan + bet * P * 0.5 : 0, hx = wx + a.vx * il, hz = wz + a.vz * il, e2 = u * u * (3 - 2 * u), yk = ka(0.055, 0.085, arka ? 0.11 : 0.14) * (hareket ? 1 : 0.7); a.ax[l] = kar(a.bx[l], hx, e2); a.az[l] = kar(a.bz[l], hz, e2); const gy = zemin(a.ax[l], a.az[l], a.y + 0.1); a.ay[l] = kar(a.by[l], gy, yum(0.1, 0.8, u)) + Math.sin(PI * Math.pow(u, 0.85)) * yk; sa = Math.sin(PI * u); tp = 0.95 * Math.sin(PI * Math.min(1, u * 1.12 + 0.12)) - 0.14 * yum(0.72, 1, u); bp = tp * 0.85; if (u >= 1) { a.bas[l] = 1; a.ay[l] = gy; if (v > 2.6 && a.uz < 22) toz(a, nx, nz); }
      }
      const gx = a.ax[l] - X, gz = a.az[l] - Z, w = arka ? ot * ot * (3 - 2 * ot) : 0; bacak(a, l, c * gx - s * gz, a.ay[l] - a.y, s * gx + c * gz, tp, bp, sa, w > 0.001 ? OTUR : null, w);
    }
    a.ilk = false; yaz(a, n.gogus);
  }

  // ================= KUŞLAR: tavuklar, kargalar, akbabalar =================
  // İki kemikli kuş bacağı: diz gövdede saklı, bilek arkaya kırılır. (x,y,z): parmakların yere değdiği nokta (kuş yerelinde)
  function kusBacak(sag, x, y, z, tp) {
    const J = S.J, n = S.no, b1 = sag ? n.baldirR : n.baldirL, b2 = b1 + 1, b3 = b1 + 2, u = b1 - 1; eklem(u); donme(u, 0, 0, 0, S.ata[u]); eklem(b1); const X = PW[b1 * 3], Y = PW[b1 * 3 + 1], Z = PW[b1 * 3 + 2], y1 = J[b2 * 3 + 1] - J[b1 * 3 + 1], z1 = J[b2 * 3 + 2] - J[b1 * 3 + 2], y2 = J[b3 * 3 + 1] - J[b2 * 3 + 1], z2 = J[b3 * 3 + 2] - J[b2 * 3 + 2], L1 = Math.hypot(y1, z1), L2 = Math.hypot(y2, z2), dy = y + J[b3 * 3 + 1] - Y, dz = z - Z, D = kis(Math.hypot(dy, dz), Math.abs(L1 - L2) + 0.002, L1 + L2 - 0.0005);
    const yn = Math.atan2(dz, -dy), a1 = Math.acos(kis((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), g1 = yn - a1, ey = -Math.cos(g1) * L1, ez = Math.sin(g1) * L1, g2 = Math.atan2(dz - ez, -(dy - ey)), r1 = Math.atan2(z1, -y1) - g1, r2 = Math.atan2(z2, -y2) - g2, tau = Math.atan2(x - X, -dy) - Math.atan2(J[b3 * 3] - J[b1 * 3], -dy);
    for (let i = 0; i < 3; i++) { const b = b1 + i, k = b * 9, an = i === 0 ? r1 : i === 1 ? r2 : tp, C = i < 2 ? Math.cos(tau) : 1, Q = i < 2 ? Math.sin(tau) : 0, cs = Math.cos(an), sn = Math.sin(an); if (i) { const q = b - 1, w = q * 9, ex = J[b * 3] - J[q * 3], hy = J[b * 3 + 1] - J[q * 3 + 1], hz = J[b * 3 + 2] - J[q * 3 + 2]; PW[b * 3] = PW[q * 3] + MW[w] * ex + MW[w + 1] * hy + MW[w + 2] * hz; PW[b * 3 + 1] = PW[q * 3 + 1] + MW[w + 3] * ex + MW[w + 4] * hy + MW[w + 5] * hz; PW[b * 3 + 2] = PW[q * 3 + 2] + MW[w + 7] * hy + MW[w + 8] * hz; } MW[k] = C; MW[k + 1] = -Q * cs; MW[k + 2] = Q * sn; MW[k + 3] = Q; MW[k + 4] = C * cs; MW[k + 5] = -C * sn; MW[k + 6] = 0; MW[k + 7] = sn; MW[k + 8] = cs; }
  }
  const TAVUK_YER = [[-36.5, 50.5], [-34.0, 52.2], [-39.5, 49.2], [-77.5, 50.6]];
  function kusKur() {
    let isk = iskeletYap('tavuk'); if (isk && K) {
      const s = tavS = new Suru(isk, TAVUK_YER.length, { R: 0.5, y: 0.2 }), R = [['#8a4318', '#15201c', '#c07a2a'], ['#d9cfbc', '#4a3c30', '#e4dac6'], ['#5a2c16', '#141a18', '#a8581e'], ['#2a2422', '#161c1a', '#3a2f28']];
      TAVUK_YER.forEach(([x, z], i) => { const p = K.it(x, z, 0.3, 0), a = uye(s, p.x, 0, p.z, rs(0, 6), { ex: p.x, ez: p.z, hal: 'bak', ht: rs(0.5, 3), hx: p.x, hz: p.z, v: 0, faz: 0, kf: 0, boy: 0, gag: 0, kac: 0, by: 0, byH: 0, bT: 0, cir: 0, ax: [0, 0], az: [0, 0], bas: [1, 1], su: [1, 1], bx: [0, 0], bz: [0, 0] }); a.ol = i === 3 ? 1.12 : 0.96 + i * 0.03; s.renk(i, 0, ...RENK(R[i][0]), 0); s.renk(i, 1, ...RENK(R[i][1]), 0); s.renk(i, 2, ...RENK('#9e1a14'), 0.35); s.renk(i, 3, ...RENK(R[i][2]), i * 0.23); });
      s.ekle('tavuk', [9, 60], { cins: 2, sik: 6.2, goz: [0.55, 0.22, 0.03], gozAk: [0.5, 0.2, 0.05] });
    }
    isk = iskeletYap('karga'); if (isk && K) {
      const T1 = []; const ah = K.binaBul('ahir'), sm = K.binaBul('samanlik'); [[ah, -3.4], [ah, -2.7], [ah, 1.2], [ah, 3.9], [sm, -4.2], [sm, -0.6], [sm, 0.4], [sm, 4.6]].forEach(([b, w]) => { const p = K.dunya(b, 0, w); T1.push([p.x, b.y + 1.02, p.z, PI / 2]); }); [[-11, 0.55], [-11, -0.7], [33, 0.6], [55, -0.5]].forEach(([x, k]) => T1.push([x + 0, 6.92, -88.5 + k, 0])); ['ev8', 'ev5', 'ev1'].forEach(id => { const b = K.binaBul(id); T1.push([b.x + 2.2, K.duvarY(b) + b.d * 0.27 + 0.03, b.z, 0]); });
      const s = karS = new Suru(isk, 9, { R: 0.7, y: 0.1 }); s.tunek = T1; const sr = [0, 1, 3, 5, 6, 8, 10, 12, 13]; for (let i = 0; i < 9; i++) { const t = T1[sr[i] % T1.length], a = uye(s, t[0], t[1], t[2], t[3] + rs(-0.6, 0.6) + (Math.random() < 0.5 ? PI : 0), { hal: 'kon', yer: sr[i] % T1.length, ht: rs(1, 5), vx: 0, vy: 0, vz: 0, kf: 0, bas: 0, basH: 0, ic: 0, egr: 0, yat: 0, dv: 0, gakT: rs(12, 60), gak: 0, kan: 0, nok: [], sar: 0 }); s.renk(i, 0, 0.0085, 0.0085, 0.0115, 0); s.renk(i, 1, 0.0060, 0.0060, 0.0085, 0); s.renk(i, 2, 0.01, 0.01, 0.01, 0.95); s.renk(i, 3, 0.010, 0.010, 0.016, i * 0.17); }
      s.ekle('karga', [14, 90], { cins: 2, sik: 9, acik: true, golge: false, goz: [0.02, 0.012, 0.008], gozAk: [0.02, 0.015, 0.01], sec: a => a.hal === 'kon' }); s.ekle('kargaU', [170], { cins: 2, sik: 9, acik: true, golge: false, goz: [0.02, 0.012, 0.008], sec: a => a.hal !== 'kon' });
    }
    isk = iskeletYap('akbaba'); if (isk) { const s = akbS = new Suru(isk, 3, { R: 2, y: 0 }); for (let i = 0; i < 3; i++) { uye(s, 0, 60, 0, 0, { mx: [18, 40, -30][i], mz: [-20, 26, 8][i], my: [58, 71, 64][i], r: [26, 34, 30][i], ac: i * 2.1, yn: i === 1 ? -1 : 1, v: 9.5 + i * 0.7, kan: 0, kT: rs(8, 40), kf: 0 }); s.renk(i, 0, 0.040, 0.028, 0.020, 0); s.renk(i, 1, 0.030, 0.022, 0.017, 0); s.renk(i, 2, 0.36, 0.075, 0.050, 0.2); s.renk(i, 3, 0.17, 0.155, 0.14, i * 0.3); } s.ekle('akbaba', [900], { cins: 2, sik: 3, acik: true, golge: false }); }
  }
  function tavukKare(a, dt) {
    S = tavS; U = a; const A = a.aci, n = S.no, J = S.J; a.t += dt; a.ht -= dt; const t = a.t; let v = 0, egH = 0.0, b1 = 0, b2 = 0, bs = 0;
    if (a.kac > 0) { a.kac -= dt; const dx = a.hx - a.x, dz = a.hz - a.z, d = Math.hypot(dx, dz); if (d < 0.4 || a.kac <= 0) { a.kac = 0; a.hal = 'bak'; a.ht = rs(1, 3); } else { v = 2.6; a.yonH = Math.atan2(dx, dz); } }
    else if (a.hal === 'yuru') { const dx = a.hx - a.x, dz = a.hz - a.z, d = Math.hypot(dx, dz); if (d < 0.12 || a.ht < -8) { a.hal = Math.random() < 0.7 ? 'yem' : 'bak'; a.ht = a.hal === 'yem' ? rs(1.4, 4.5) : rs(0.8, 3); a.gag = 0; } else { v = 0.42; a.yonH = Math.atan2(dx, dz); } }
    else if (a.ht <= 0) { const r = Math.random(); if (r < 0.45) { a.hal = 'yuru'; a.ht = 6; const w = rs(0, 6.28), m = rs(0.4, 2.2), p = K.it(a.ex + Math.sin(w) * m, a.ez + Math.cos(w) * m, 0.25, 0); a.hx = p.x; a.hz = p.z; } else if (r < 0.8) { a.hal = 'yem'; a.ht = rs(1.2, 4); a.gag = 0; } else { a.hal = 'bak'; a.ht = rs(0.8, 3); if (Math.random() < 0.25) ses('tavuk', a, 0.3); } }
    a.v = yak(a.v, v, 9, dt); if (a.yonH !== undefined && a.v > 0.05) { const d = sar(a.yonH - a.yon); a.yon += kis(d, -1, 1) * Math.min(1, dt * (a.kac > 0 ? 10 : 5)); } const s = Math.sin(a.yon), c = Math.cos(a.yon); if (a.v > 0.02) { const p = K.it(a.x + s * a.v * dt, a.z + c * a.v * dt, 0.18, 0); a.x = p.x; a.z = p.z; }
    // baş: yürürken öne atılıp havada durur; durunca kesik kesik bakar; yemlenirken vurur
    const kos = yum(0.8, 2, a.v), L = 0.17 + 0.10 * a.v; a.faz = kesir(a.faz + a.v / L * dt * 0.5); const kf = kesir(a.faz * 2), one = (kf < 0.28 ? yum(0, 0.28, kf) : 1 - (kf - 0.28) / 0.72) * yum(0.05, 0.25, a.v) * (1 - kos);
    a.bT -= dt; if (a.bT < 0) { a.bT = rs(0.25, 1.4); a.byH = a.hal === 'yem' ? rs(-0.25, 0.25) : rs(-0.9, 0.9); } a.by = yak(a.by, a.v > 0.1 ? 0 : a.byH, 26, dt); let gg = 0; if (a.hal === 'yem' && a.v < 0.1) { a.gag += dt; const u = a.gag % 0.62; gg = yum(0, 0.10, u) * (1 - yum(0.13, 0.26, u)); a.eg = yak(a.eg || 0, 0.42, 7, dt); } else a.eg = yak(a.eg || 0, kos * 0.12, 6, dt); egH = a.eg; const yem = kis(egH / 0.42, 0, 1) * (1 - kos);
    a.ky = -0.018 * yem + Math.abs(Math.sin(a.faz * 2 * PI)) * 0.006 * yum(0.05, 0.3, a.v); a.kz = 0; a.kx = Math.sin(a.faz * 2 * PI) * 0.008 * yum(0.05, 0.3, a.v); A[0] = egH; A[2] = Math.sin(a.faz * 2 * PI) * 0.05 * yum(0.05, 0.3, a.v); b1 = 0.62 * yem + 0.42 * gg + 0.40 * one - 0.10; b2 = 0.42 * yem + 0.30 * gg - 0.45 * one; bs = 0.25 * yem + 0.1 * gg - egH * 0.6 + 0.05 * one; A[n.boyun1 * 3] = b1; A[n.boyun2 * 3] = b2; A[n.bas * 3] = bs; A[n.boyun1 * 3 + 1] = a.by * 0.25; A[n.boyun2 * 3 + 1] = a.by * 0.35; A[n.bas * 3 + 1] = a.by * 0.4; A[n.gaga * 3] = gg > 0.6 ? 0.25 : 0; A[n.kuyruk * 3] = Math.sin(t * 1.7) * 0.03 - egH * 0.3;
    a.cir = yak(a.cir, a.kac > 0.1 ? 1 : 0, 8, dt); const cr = a.cir * (0.55 + 0.45 * Math.sin(t * 46)); for (let q = 0; q < 2; q++) { const k = (q ? n.kanat1R : n.kanat1L) * 3, i = q ? -1 : 1; A[k + 2] = cr * 0.9 * i; A[k + 1] = cr * -0.35 * i; } kemikler(0, n.uylukL);
    for (let q = 0; q < 2; q++) { const b3 = (q ? n.ayakR : n.ayakL) * 3, nx = J[b3], nz = J[b3 + 2], wx = a.x + (c * nx + s * nz) * a.ol, wz = a.z + (-s * nx + c * nz) * a.ol, f = kesir(a.faz + q * 0.5), bet = 0.58 - 0.2 * kos; if (a.ilk) { a.ax[q] = wx; a.az[q] = wz; } const gd = a.v > 0.06, P = gd ? 2 * L / a.v : 1; let y = 0, tp = 0; if (a.bas[q]) { if (gd ? f >= bet : Math.hypot(a.ax[q] - wx, a.az[q] - wz) > 0.03 && a.bas[1 - q]) { a.bas[q] = 0; a.su[q] = 0; a.bx[q] = a.ax[q]; a.bz[q] = a.az[q]; } } if (!a.bas[q]) { const u0 = gd ? (f < bet ? 1 : (f - bet) / (1 - bet)) : 1; a.su[q] = Math.min(1, gd ? Math.max(a.su[q], u0) : a.su[q] + dt / 0.18); const u = a.su[q], il = gd ? (1 - u) * (1 - bet) * P + bet * P * 0.5 : 0, e = u * u * (3 - 2 * u); a.ax[q] = kar(a.bx[q], wx + s * a.v * il, e); a.az[q] = kar(a.bz[q], wz + c * a.v * il, e); y = Math.sin(PI * u) * 0.05; tp = Math.sin(PI * u) * 0.9; if (u >= 1) a.bas[q] = 1; } const gx = (a.ax[q] - a.x) / a.ol, gz = (a.az[q] - a.z) / a.ol; kusBacak(q, c * gx - s * gz, y, s * gx + c * gz, tp); }
    a.ilk = false; a.y = K.zeminY(a.x, a.z, 0); yaz(a);
  }
  const bosTunek = () => { const T1 = karS.tunek; for (let i = 0; i < 20; i++) { const k = Math.floor(Math.random() * T1.length); if (!karS.uyeler.some(q => q.yer === k)) return k; } return -1; };
  function kargaKare(a, dt) {
    S = karS; U = a; const A = a.aci, n = S.no; a.t += dt; const t = a.t; A.fill(0); a.kx = a.ky = a.kz = 0;
    if (a.hal === 'kon') {
      if (a.urkT > 0) { a.urkT -= dt; if (a.urkT <= 0) { a.hal = 'uc'; const w = Math.atan2(a.x - a.ux, a.z - a.uz0) + rs(-0.7, 0.7); a.vx = Math.sin(w) * 2.5; a.vz = Math.cos(w) * 2.5; a.vy = 2.6; a.nok.length = 0; let px = a.x + Math.sin(w) * rs(14, 24), pz = a.z + Math.cos(w) * rs(14, 24), y = Math.max(13, a.y + rs(5, 10)), d = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < 5; i++) { a.nok.push([kis(px, -92, 92), y + rs(-2, 3), kis(pz, -95, 88)]); const g = w + d * (i + 1) * 1.15; px += Math.sin(g) * rs(12, 20); pz += Math.cos(g) * rs(12, 20); } a.eski = a.yer; a.yer = -1; ses('karga', a, 0.8); } }
      a.ht -= dt; if (a.ht < 0) { a.ht = rs(0.35, 2.6); a.basH = rs(-1.1, 1.1); a.egr = Math.random() < 0.25 ? rs(0.2, 0.5) : 0; if (Math.random() < 0.08) a.yon += rs(-0.8, 0.8); } a.bas = yak(a.bas, a.basH, 18, dt); a.eg2 = yak(a.eg2 || 0, a.egr, 6, dt); a.gakT -= dt; if (a.gakT < 0) { a.gakT = rs(25, 90); a.gak = 1.5; if (!geceMi) ses('karga', a, 0.45); } a.gak = Math.max(0, a.gak - dt); const gk = a.gak > 0 && !geceMi ? Math.max(0, Math.sin(a.gak * 12.5)) : 0;
      A[0] = a.eg2 * 0.5 + gk * 0.18 + Math.sin(t * 1.9) * 0.008; A[n.boyun1 * 3] = -gk * 0.1 + (geceMi ? 0.25 : 0); A[n.bas * 3] = a.eg2 * 0.3 - gk * 0.05 + (geceMi ? 0.3 : 0); A[n.boyun2 * 3 + 1] = a.bas * 0.4; A[n.bas * 3 + 1] = a.bas * 0.6; A[n.bas * 3 + 2] = -a.bas * 0.12; A[n.gaga * 3] = gk * 0.4; A[n.kuyruk * 3] = -gk * 0.15 + Math.sin(t * 0.8) * 0.02; kemikler(0, S.nb);
    } else {
      // uçuş: ara noktalardan dolanır, sonra boş bir tüneğe süzülür
      let h = a.nok[0]; if (!h) { if (a.yer < 0) { const k = bosTunek(); a.yer = k < 0 ? a.eski : k; } h = karS.tunek[a.yer]; } const dx = h[0] - a.x, dy = h[1] - a.y, dz = h[2] - a.z, d = Math.hypot(dx, dy, dz), son = !a.nok.length; if (!son && d < 5) a.nok.shift(); if (son && d < 0.16) { a.hal = 'kon'; a.x = h[0]; a.y = h[1]; a.z = h[2]; a.yon = h[3] + (Math.abs(sar(h[3] - a.yon)) > PI / 2 ? PI : 0); a.ht = 0.5; a.dv = 0; a.yat = 0; kargaKare(a, 0); return; }
      const hz = son ? Math.min(9, d * 1.35 + 0.8) : 9, k = Math.min(1, dt * (son ? 3.2 : 1.7)), ek = son ? Math.min(2.5, d * 0.10) : 0; a.vx += (dx / d * hz - a.vx) * k; a.vy += ((dy + ek) / d * hz - a.vy) * k; a.vz += (dz / d * hz - a.vz) * k; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; const vh = Math.hypot(a.vx, a.vz), y1 = vh > 0.3 ? Math.atan2(a.vx, a.vz) : a.yon, dn = sar(y1 - a.yon); a.yon += dn * Math.min(1, dt * 6); a.yat = yak(a.yat, kis(dn * 2.2, -0.9, 0.9), 4, dt);
      const inis = son ? yum(4, 0.6, d) : 0, cir = Math.max(yum(-0.6, 0.8, a.vy), inis, yum(7.5, 4.5, Math.hypot(vh, a.vy)), a.sar > 0 ? 1 : 0); a.sar -= dt; if (a.sar < -rs(1, 2.5)) a.sar = rs(0.5, 1.6); a.dv = yak(a.dv, cir, 5, dt); a.kf += dt * kar(3.6, 5.2, a.dv) * 2 * PI; const w = a.kf, g1 = a.dv, k1 = Math.sin(w) * 0.85 * g1 + 0.12 + 0.06 * (1 - g1), k2 = Math.sin(w - 0.9) * 0.55 * g1 - 0.10, k3 = Math.sin(w - 1.5) * 0.40 * g1 + 0.05; A[0] = -kis(Math.atan2(a.vy, Math.max(vh, 1.5)), -0.7, 0.8) * 0.7 - inis * 0.75; A[2] = -a.yat; a.ky = -Math.sin(w) * 0.03 * g1; A[n.bas * 3] = -A[0] * 0.6; A[n.kuyruk * 3] = inis * -0.4;
      for (let q = 0; q < 2; q++) { const i = q ? -1 : 1, b = q ? n.kanat1R : n.kanat1L; A[b * 3 + 2] = k1 * i; A[b * 3 + 3 + 2] = k2 * i; A[b * 3 + 6 + 2] = k3 * i; A[b * 3 + 1] = (0.10 + 0.22 * Math.max(0, -Math.cos(w)) * g1) * i; A[b * 3 + 4] = -(0.12 + 0.55 * Math.max(0, Math.cos(w)) * g1) * i; A[b * 3] = inis * -0.3; } kemikler(0, S.nb);
    } yaz(a);
  }
  function akbabaKare(a, dt) {
    S = akbS; U = a; const A = a.aci, n = S.no; a.t += dt; const t = a.t, r = a.r + Math.sin(t * 0.05 + a.no) * 6; a.ac += a.yn * a.v / r * dt; a.x = a.mx + Math.sin(t * 0.013 + a.no * 2) * 14 + Math.sin(a.ac) * r; a.z = a.mz + Math.cos(t * 0.011 + a.no) * 14 + Math.cos(a.ac) * r; a.y = a.my + Math.sin(t * 0.07 + a.no * 1.7) * 5; a.yon = a.ac + a.yn * PI / 2;
    a.kT -= dt; if (a.kT < 0) { a.kT = rs(14, 50); a.kan = 2.2; } a.kan = Math.max(0, a.kan - dt); a.kf += dt * 2.3 * 2 * PI; const g = yum(0, 0.4, a.kan), sn = Math.sin(a.kf), tt = Math.sin(t * 1.3 + a.no) * 0.05 + Math.sin(t * 2.9) * 0.03; A[0] = -0.04; A[2] = -a.yn * (0.42 + tt * 1.6); A[n.bas * 3] = 0.25; A[n.bas * 3 + 1] = a.yn * 0.3 + Math.sin(t * 0.4) * 0.3; A[n.kuyruk * 3 + 2] = -a.yn * 0.18 + Math.sin(t * 0.9) * 0.12;
    for (let q = 0; q < 2; q++) { const i = q ? -1 : 1, b = q ? n.kanat1R : n.kanat1L; A[b * 3 + 2] = (0.17 + sn * 0.5 * g + tt * i) * i; A[b * 3 + 5] = (0.05 + Math.sin(a.kf - 0.8) * 0.35 * g) * i; A[b * 3 + 8] = (0.12 + Math.sin(a.kf - 1.4) * 0.3 * g + tt) * i; } kemikler(0, S.nb); yaz(a);
  }
  function kusGuncelle(dt) {
    for (const s of [tavS, karS, akbS]) { if (!s) continue; const f = s === tavS ? tavukKare : s === karS ? kargaKare : akbabaKare, en = s === akbS ? 900 : (s === karS ? 170 : 60) * uzOl; for (const a of s.uyeler) { a.uz = Math.hypot(a.x - _kp.x, a.y - _kp.y, a.z - _kp.z); _ks.center.set(a.x, a.y + 0.2, a.z); _ks.radius = s.R + 0.6; const g = a.uz < en && _fr.intersectsSphere(_ks); a.birik = (a.birik || 0) + dt; const her = a.uz < 25 ? 1 : a.uz < 60 ? 2 : 3, ucar = s === karS && a.hal !== 'kon'; if (a.ilk || ((g || ucar || a.kac > 0) && (kareS + a.no) % (g ? her : 6) === 0)) { let d = Math.min(a.birik, 0.25); while (ucar && d > 0.06) { f(a, 0.05); d -= 0.05; } f(a, d); a.birik = 0; a.ilk = false; } a.gor = g; } s.dagit(); }
  }

  // ================= Dizginler: gem halkasından bağlama rayına sarkan kayışlar =================
  function dizginKur() {
    if (!atS || !atS.gem) return; const L = atS.uyeler.filter(a => a.eyer); if (!L.length) return; const n = L.length * 2, seg = 12, yan = 4, P = [], I = []; for (let i = 0; i <= seg; i++) for (let j = 0; j < yan; j++) P.push(i / seg, j / yan * PI * 2, 0); for (let i = 0; i < seg; i++) for (let j = 0; j < yan; j++) { const a = i * yan + j, b = i * yan + (j + 1) % yan; I.push(a, a + yan, b, b, a + yan, b + yan); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(P.length).fill(0.577), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(P.flatMap((v, i) => (i % 3 === 0 ? [v * 2, P[i + 1] * 0.02] : [])), 2)); g.setIndex(I); const u1 = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), u2 = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); u1.setUsage(T.DynamicDrawUsage); u2.setUsage(T.DynamicDrawUsage); g.setAttribute('uc1', u1); g.setAttribute('uc2', u2); g.instanceCount = 0;
    const EGRI = 'float dt0 = position.x; vec3 dzD = uc2 - uc1.xyz, dzP = uc1.xyz + dzD * dt0; dzP.y -= uc1.w * 4.0 * dt0 * ( 1.0 - dt0 ); vec3 dzT = normalize( dzD + vec3( 0.0, - uc1.w * 4.0 * ( 1.0 - 2.0 * dt0 ), 0.0 ) ), dzN = normalize( cross( dzT, vec3( 0.31, 0.05, 0.95 ) ) ), dzB = cross( dzT, dzN ), dzO = dzN * cos( position.y ) + dzB * sin( position.y );';
    const YER = ' vec3 transformed = dzP + dzN * cos( position.y ) * 0.0100 + dzB * sin( position.y ) * 0.0038; transformed.y = max( transformed.y, 0.008 );', oz = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 uc1; attribute vec3 uc2;'); };
    const m = Doku.mat('deri', { renk: '#4a3324', cift: true, anahtar: 'dizgin', ekDerle: sh => { oz(sh); sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', EGRI + ' vec3 objectNormal = dzO;').replace('#include <begin_vertex>', YER); } }), dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dm.onBeforeCompile = sh => { oz(sh); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', EGRI + YER); }; dm.customProgramCacheKey = () => 'dizginG'; const e = new T.Mesh(g, m); e.customDepthMaterial = dm; e.castShadow = true; e.receiveShadow = true; e.frustumCulled = false; e.matrixAutoUpdate = false; e.name = 'dizginler'; e.raycast = () => { }; sahne.add(e); dizgin = { e, g, u1, u2, L };
  }
  function dizginGuncelle() {
    const d = dizgin; if (!d) return; let n = 0; for (const a of d.L) { if (!a.gor || a.uz > 32 * uzOl || !a.gem) continue; const c = Math.cos(a.yon), s = Math.sin(a.yon); for (let q = 0; q < 2; q++) { const g = a.gem, o = n * 4, k = n * 3; d.u1.array[o] = g[q * 3]; d.u1.array[o + 1] = g[q * 3 + 1]; d.u1.array[o + 2] = g[q * 3 + 2]; const lx = a.ray ? 0.82 : (q ? -0.16 : 0.14), ly = a.ray ? 1.005 : 0.012, lz = a.ray ? 0.50 + q * 0.035 : 0.80 + q * 0.1; const X = a.x + c * lx + s * lz, Z = a.z - s * lx + c * lz; d.u2.array[k] = X; d.u2.array[k + 1] = ly; d.u2.array[k + 2] = Z; const uz = Math.hypot(X - g[q * 3], ly - g[q * 3 + 1], Z - g[q * 3 + 2]), L = a.ray ? 1.32 : 1.5; d.u1.array[o + 3] = Math.sqrt(Math.max(0.0004, (L * L - uz * uz) * 0.1875)) * (a.ray ? 1 : 0.35); n++; } }
    d.g.instanceCount = n; d.e.visible = n > 0; if (n) { d.u1.needsUpdate = true; d.u2.needsUpdate = true; }
  }

  // ================= Dış arayüz =================
  let ms = 0, kareS = 0; const UZOL = { dusuk: 0.45, orta: 0.75, yuksek: 1, ultra: 1.3 };
  function kur(scene) {
    sahne = scene; if (kurulu || typeof HayvanVeri === 'undefined') return; uzOl = UZOL[Gorsel.kalite] || 1; Gorsel.degisince?.(() => { uzOl = UZOL[Gorsel.kalite] || 1; });
    atlariKur(); inekleriKur(); kopekKur(); kusKur(); dizginKur(); kurulu = true;
  }
  function guncelle(dt, kamera) {
    if (!kurulu) return; const t0 = performance.now(); dt = Math.min(dt, 0.1); sahneZaman += dt; kareS++; kamera.getWorldPosition(_kp); _pm.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
    for (let i = 0; i < 2; i++) { const s = i ? inekS : atS; if (!s) continue; for (const a of s.uyeler) {
      a.uz = Math.hypot(a.x - _kp.x, a.z - _kp.z); _ks.center.set(a.x, 1, a.z); _ks.radius = s.R + 2.5; const g = a.uz < 220 * uzOl && _fr.intersectsSphere(_ks), her = a.uz < 16 ? 1 : a.uz < 36 ? 2 : a.uz < 80 ? 4 : 10; a.birik = (a.birik || 0) + dt;
      if (a.ilk || (g && (!a.gor || (kareS + a.no) % her === 0))) { dortlu(a, Math.min(a.birik, 0.35), s.tur); a.birik = 0; a.ilk = false; if (a.eyer && s.gem && a.uz < 34) { const G = s.gem; a.gem ||= new Float32Array(6); for (let q = 0; q < 2; q++) { nokta(s.no.bas, G[0] * (q ? -1 : 1), G[1], G[2], a, _a); a.gem[q * 3] = _a.x; a.gem[q * 3 + 1] = _a.y; a.gem[q * 3 + 2] = _a.z; } } } a.gor = g;
    } s.dagit(); }
    kopekGuncelle(dt); kusGuncelle(dt); dizginGuncelle(); ms += (performance.now() - t0 - ms) * 0.05;
  }
  function urk(x, z, guc = 1) {
    if (!kurulu) return; for (const s of [atS, inekS]) if (s) for (const a of s.uyeler) { const d = Math.hypot(a.x - x, a.z - z), g = guc * (1 - d / 46); if (g > 0.12 && !(a.urkT > 0)) { a.urkG = kis(g * 1.2, 0, 1); a.urkT = 0.06 + d / 340 + Math.random() * 0.22; } }
    if (tavS) for (const a of tavS.uyeler) { const d = Math.hypot(a.x - x, a.z - z); if (d < 32 * guc) { const w = Math.atan2(a.x - x, a.z - z) + rs(-0.6, 0.6), m = rs(2, 3.4), p = K.it(a.ex + Math.sin(w) * m, a.ez + Math.cos(w) * m, 0.25, 0); a.hx = p.x; a.hz = p.z; a.kac = 2.6; a.hal = 'bak'; ses('tavuk', a, 0.8); } }
    if (karS) for (const a of karS.uyeler) { const d = Math.hypot(a.x - x, a.z - z); if (a.hal === 'kon' && d < 58 * guc && !(a.urkT > 0)) { a.ux = x; a.uz0 = z; a.urkT = 0.08 + d / 340 + Math.random() * 0.45; } }
  }
  function saatAyarla(ad) { geceMi = ad === 'gece'; }
  return { kur, guncelle, urk, saatAyarla, kopek: kopekYap, get olcum() { return { ms: +ms.toFixed(3), at: atS?.uyeler.length, inek: inekS?.uyeler.length, kopek: kopS?.uyeler.filter(a => a.g).length, tavuk: tavS?.uyeler.length, karga: karS?.uyeler.length }; }, get ic() { return { atS, inekS, kopS, tavS, karS, akbS, dizgin, DUR, KPOZ, OTUR, KAT, modelAl, bacak, MW, PW }; } };
})();
