// =============================================================
// Sahte Haydut - İNSAN MODELLERİ
// insan-veri.js içindeki sıkıştırılmış kasabalıları açar; dokularını (kumaş, deri, ten, saç...) tek pakette toplar
// ve hepsinin paylaştığı gölgelendiriciyi kurar. Aynı tipteki bütün insanlar aynı ağı kullanır.
// =============================================================
const Model = (() => {
  const T = THREE, V = InsanVeri, KN = Object.fromEntries(V.kemik.map((k, i) => [k, i]));

  // ---------- Küçük bir "inflate" (deflate açıcı): her tarayıcıda çalışır ----------
  const UB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], UE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const MB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], ME = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], SR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  // kod uzunluklarından tek adımlık arama tablosu
  function tablo(uz) {
    let en = 0; for (const u of uz) if (u > en) en = u; const say = new Uint16Array(16), son = new Uint16Array(16), T = new Uint32Array(1 << en); for (const u of uz) say[u]++; say[0] = 0; let k = 0; for (let b = 1; b < 16; b++) { k = (k + say[b - 1]) << 1; son[b] = k; }
    for (let s = 0; s < uz.length; s++) { const u = uz[s]; if (!u) continue; let kod = son[u]++, t = 0; for (let i = 0; i < u; i++) { t = (t << 1) | (kod & 1); kod >>= 1; } for (; t < T.length; t += 1 << u) T[t] = (s << 4) | u; }
    return { T, m: (1 << en) - 1 };
  }
  let sabit = null;
  function sis(a, p, boy) {
    const C = new Uint8Array(boy); let c = 0, bit = 0, say = 0, bitti = 0;
    const al = n => { while (say < n) { bit |= a[p++] << say; say += 8; } const v = bit & ((1 << n) - 1); bit >>>= n; say -= n; return v; };
    const oku = t => { while (say < 15) { bit |= (a[p++] || 0) << say; say += 8; } const e = t.T[bit & t.m], u = e & 15; bit >>>= u; say -= u; return e >> 4; };
    while (!bitti) {
      bitti = al(1); const tur = al(2);
      if (tur === 0) { bit = 0; say = 0; const n = a[p] | (a[p + 1] << 8); p += 4; C.set(a.subarray(p, p + n), c); p += n; c += n; continue; }
      let H, M;
      if (tur === 1) { if (!sabit) { const u = new Uint8Array(288); u.fill(8, 0, 144); u.fill(9, 144, 256); u.fill(7, 256, 280); u.fill(8, 280); sabit = [tablo(u), tablo(new Uint8Array(30).fill(5))]; } [H, M] = sabit; }
      else {
        const nh = al(5) + 257, nm = al(5) + 1, nk = al(4) + 4, ku = new Uint8Array(19); for (let i = 0; i < nk; i++) ku[SR[i]] = al(3); const K = tablo(ku), uz = new Uint8Array(nh + nm); let i = 0;
        while (i < nh + nm) { const s = oku(K); if (s < 16) uz[i++] = s; else { let v = 0, t; if (s === 16) { v = uz[i - 1]; t = 3 + al(2); } else if (s === 17) t = 3 + al(3); else t = 11 + al(7); while (t--) uz[i++] = v; } }
        H = tablo(uz.subarray(0, nh)); M = tablo(uz.subarray(nh));
      }
      for (;;) { const s = oku(H); if (s < 256) C[c++] = s; else if (s === 256) break; else { let n = UB[s - 257] + (UE[s - 257] ? al(UE[s - 257]) : 0); const m = oku(M), d = MB[m] + (ME[m] ? al(ME[m]) : 0); while (n--) { C[c] = C[c - d]; c++; } } }
    }
    return C;
  }


  // ================= Parçayı aç =================
  function ac(k) {
    const s = atob(V.v[k.v]), H = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) H[i] = s.charCodeAt(i); V.v[k.v] = null;
    const D = sis(H, 0, k.ham), n = k.n, isk = !!k.J; let o = 0;
    const fark = f => { let v = 0; const a = o, b = o + n; o += 2 * n; for (let i = 0; i < n; i++) { const z = D[a + i] | (D[b + i] << 8); v += (z >>> 1) ^ -(z & 1); f(i, v); } };
    const P = new Float32Array(n * 3), N = new Int16Array(n * 4), U = new Float32Array(n * 2), R = new Uint8Array(n * 4), M = new Uint8Array(n * 4), X = new Uint8Array(n * 4), K = isk ? new Uint8Array(n * 4) : null, W = isk ? new Uint8Array(n * 4) : null;
    for (let e = 0; e < 3; e++) fark((i, v) => { P[i * 3 + e] = k.lo[e] + v * k.q; });
    const ox = new Int16Array(n); fark((i, v) => { ox[i] = v; });
    fark((i, v) => { let x = ox[i] / 255, y = v / 255; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const L = 32767 / Math.hypot(x, y, z); N[i * 4] = x * L; N[i * 4 + 1] = y * L; N[i * 4 + 2] = z * L; });
    if (isk) { for (let e = 0; e < 4; e++) { for (let i = 0; i < n; i++) K[i * 4 + e] = D[o + i]; o += n; } for (let i = 0; i < n; i++) W[i * 4] = 255; for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) { const w = Math.round(D[o + i] * 5.1); W[i * 4 + e] = w; W[i * 4] -= w; } o += n; } }
    for (let i = 0; i < n; i++) R[i * 4 + 3] = Math.min(255, D[o + i] * 4 + 3); o += n;
    for (let e = 0; e < 3; e++) { for (let i = 0; i < n; i++) M[i * 4 + e] = Math.min(255, Math.round(D[o + i] * 4.25)); o += n; }
    for (let e = 0; e < 2; e++) fark((i, v) => { U[i * 2 + e] = v / 1500; });
    const t = k.l.reduce((a, b) => a + b, 0) * 3, I = new (n > 65535 ? Uint32Array : Uint16Array)(t); let ust = 0; for (let i = 0; i < t; i++) { const c = D[o + i] | (D[o + t + i] << 8); I[i] = ust - c; if (!c) ust++; }
    let i = 0; for (const [say, mi] of k.b) { const [r, d, s, p, kat] = k.mt[mi]; for (let e = i + say; i < e; i++) { R[i * 4] = r >> 16; R[i * 4 + 1] = (r >> 8) & 255; R[i * 4 + 2] = r & 255; X[i * 4] = d; X[i * 4 + 1] = s; X[i * 4 + 2] = kat; X[i * 4 + 3] = p; } }
    const g = new T.BufferGeometry(), at = (ad, a, b, norm) => g.setAttribute(ad, new T.BufferAttribute(a, b, !!norm)); at('position', P, 3); at('normal', N, 4, true); at('uv', U, 2); at('zR', R, 4, true); at('zM', M, 4, true); at('zX', X, 4); if (isk) { at('skinIndex', K, 4); at('skinWeight', W, 4, true); }
    g.setIndex(new T.BufferAttribute(I, 1)); const b = []; let y = 0; for (const l of k.l) { b.push([y, l * 3]); y += l * 3; } g.userData.aralik = b; g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.35); g.boundingBox = new T.Box3(new T.Vector3(-1, -0.2, -1), new T.Vector3(1, 2.1, 1)); return g;
  }
  const depo = {}, esyaDepo = {};
  // Paltonun ve cübbenin altında kalan, hiçbir zaman görünmeyen gömlek parçaları çizilmez: kol geriye gidince koltuk altından taşıyorlardı
  function altiSil(g, no) {
    if (no !== 4 && no !== 5 && no !== 8) return g; const P = g.attributes.position.array, X = g.attributes.zX.array, I = g.index.array, n = P.length / 3, G = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const d = X[i * 4], kat = X[i * 4 + 2], x = Math.abs(P[i * 3]), y = P[i * 3 + 1], z = P[i * 3 + 2]; G[i] = kat === 1 && d === 0 ? (x > 0.10 || z < -0.02) && x < 0.50 && y > 0.85 : no === 4 ? kat === 2 && d === 0 && (y > 1.12 ? x > 0.12 || z < -0.02 : x > 0.185) : kat === 3 && y > 1.16 && y < 1.44 && x > 0.15; }
    for (let i = 0; i < I.length; i += 3) if (G[I[i]] && G[I[i + 1]] && G[I[i + 2]]) I[i] = I[i + 1] = I[i + 2] = 0; return g;
  }
  const geo = no => (depo[no] ??= altiSil(ac(V.tip[no]), no)), esya = ad => (esyaDepo[ad] ??= ac(V.esya[ad]));

  // ================= Doku paketi: bütün kumaşlar tek dizi dokuda =================
  const KATMAN = ['kumas', 'kot', 'orgu', 'deri', 'sac', 'ten', 'metal', 'ahsap', 'in_hasir', 'in_kece', 'in_yun'], NK = KATMAN.length;
  const U = { zDokR: { value: null }, zDokN: { value: null }, zOlc: { value: new Float32Array(NK).fill(0.2) }, zOrt: { value: Array.from({ length: NK }, () => new T.Vector3(1, 1, 1)) } };
  let bn = 0, RB = null, NB = null;
  function dokuBasla() { if (RB) return; bn = Gorsel.A.doku >= 1024 ? 512 : 256; RB = new Uint8Array(bn * bn * 4 * NK); NB = new Uint8Array(bn * bn * 4 * NK); }
  // tek katmanı pişir ve pakete kopyala
  function dokuKatman(i) {
    const s = Doku.pisir(KATMAN[i]), n = bn, ren = Gorsel.ren, eski = ren.getRenderTarget(), kop = Gorsel.gecis('varying vec2 vUv; uniform sampler2D t; void main() { gl_FragColor = texture2D( t, vUv ); }', { t: { value: null } }), top = n * n * 4;
    for (const [tx, B, renk] of [[s.map, RB, 1], [s.normalMap, NB, 0]]) { const h = new T.WebGLRenderTarget(n, n, { depthBuffer: false, type: T.UnsignedByteType, colorSpace: renk ? T.SRGBColorSpace : T.NoColorSpace, generateMipmaps: false, minFilter: T.LinearFilter }); kop.uniforms.t.value = tx; Gorsel.gec(kop, h); ren.readRenderTargetPixels(h, 0, 0, n, n, B.subarray(i * top, (i + 1) * top)); h.dispose(); }
    ren.setRenderTarget(eski); kop.dispose(); const o = [0, 0, 0]; let say = 0; for (let q = i * top; q < (i + 1) * top; q += 52) { for (let e = 0; e < 3; e++) o[e] += (RB[q + e] / 255) ** 2.2; say++; } U.zOrt.value[i].set(Math.max(0.03, o[0] / say), Math.max(0.03, o[1] / say), Math.max(0.03, o[2] / say)); U.zOlc.value[i] = s.olcek;
  }
  function dokuBitir() { const an = Math.min(Gorsel.dokun ? 2 : 6, Gorsel.ren.capabilities.getMaxAnisotropy()), yap = (B, renk) => { const t = new T.DataArrayTexture(B, bn, bn, NK); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.colorSpace = renk ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; return t; }; U.zDokR.value = yap(RB, 1); U.zDokN.value = yap(NB, 0); }

  // ================= Gölgelendirici =================
  const ON_V = /* glsl */`
attribute vec4 zR, zM, zX; varying vec4 vR, vM; varying vec3 vB; varying vec2 vU; flat varying vec4 vX;
#ifdef ZISK
vec4 zKisi( int i ) { return texelFetch( boneTexture, ivec2( i & 15, i >> 4 ), 0 ); }
#endif`;
  const GOV_V = /* glsl */`#include <begin_vertex>
	vR = vec4( pow( zR.rgb, vec3( 2.2 ) ), zR.a ); vM = zM; vX = zX; vU = uv; vB = position;
	#ifdef ZISK
	{ vec4 zo = zKisi( 243 ); vB = vec3( position.x, position.y - zo.y, position.z ) * zo.x; if ( zX.y > 9.5 && zX.y < 11.5 && vB.y > 1.4 ) vB = ( vB - vec3( 0.0, 1.590, -0.004 ) ) / zo.z + vec3( 0.0, 1.590, -0.004 ); }
	#endif`;
  // üst katman derinlikte biraz öne alınır: alttaki kumaş arasından görünmez
  const KAT_V = /* glsl */`#include <project_vertex>
	{ vec4 zkq = projectionMatrix * vec4( mvPosition.xyz * ( 1.0 - zX.z * 0.0011 / max( length( mvPosition.xyz ), 0.2 ) ), 1.0 ); gl_Position.z = zkq.z / zkq.w * gl_Position.w; }`;
  const ON_F = /* glsl */`
precision highp sampler2DArray;
varying vec4 vR, vM; varying vec3 vB; varying vec2 vU; flat varying vec4 vX;
uniform sampler2DArray zDokR, zDokN; uniform float zOlc[ ${NK} ]; uniform vec3 zOrt[ ${NK} ]; uniform sampler2D zGurultu; uniform vec3 zToz;
#ifdef ZISK
uniform highp sampler2D boneTexture;
vec4 zKisi( int i ) { return texelFetch( boneTexture, ivec2( i & 15, i >> 4 ), 0 ); }
#else
vec4 zKisi( int i ) { return vec4( 0.0 ); }
#endif
float zCz( float d, float w ) { float a = fwidth( d ) + 1e-5; return ( 1.0 - smoothstep( w - a, w + a, abs( d ) ) ) * min( 1.0, w / a * 1.4 ); }
float zIc( float d ) { float a = fwidth( d ) + 1e-5; return smoothstep( a, - a, d ); }
float zDk( float d, float s ) { float f = fwidth( s ) / 0.0040, k = smoothstep( 0.72, 0.60, abs( fract( s / 0.0040 ) * 2.0 - 1.0 ) ); return zCz( d, 0.00055 ) * mix( k, 0.7, clamp( f * 2.0, 0.0, 1.0 ) ); }
float zKutu( vec2 p, vec2 b ) { vec2 q = abs( p ) - b; return length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ); }
float zRas( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float zO = 1.0;
// düğme: p merkeze göre, r yarıçap → kapsama; e: eğim
float zDug( vec2 p, float r, inout vec2 e ) { float d = length( p ), k = zIc( d - r ); e += k * p / r * smoothstep( 0.55, 1.0, d / r ) * 0.7; return k; }
`;
  const GOV_F = /* glsl */`
	int zD = int( vX.x + 0.5 ), zS = int( vX.y + 0.5 ); float zPz = vX.w / 100.0; vec2 zq = vU / zOlc[ zD ]; if ( zD == 0 ) zq *= 3.0; if ( zD == 10 ) zq *= 2.2; if ( zD == 2 ) zq *= 1.35;
	vec4 zA = texture( zDokR, vec3( zq, vX.x ) ), zN = texture( zDokN, vec3( zq, vX.x ) );
	vec3 zc = vR.rgb, zd = zA.rgb / zOrt[ zD ]; zd = mix( vec3( dot( zd, vec3( 0.3333 ) ) ), zd, 0.45 ); float zp = zA.a, zm = 0.0, zNg = zD == 0 ? 0.26 : zD == 10 ? 0.36 : 1.0, zToza = 0.55; vec2 ze = vec2( 0.0 ); vec3 zEm = vec3( 0.0 );
	zO = mix( 0.22, 1.0, vR.a ) * mix( 1.0, zN.b, 0.8 ); float zDD = vM.x * 0.04, zyz = abs( vB.x ); vec4 zL1 = texture2D( zGurultu, vB.xy * 1.6 + vB.z * vec2( 1.3, 0.9 ) ), zL2 = texture2D( zGurultu, vB.zy * 6.0 + vB.x * vec2( 5.0, 3.0 ) ); vec4 zk0 = zKisi( 240 );
	if ( zS == 10 || zS == 11 ) {
		// ---------- ten ve göz ----------
		vec4 zk1 = zKisi( 241 ), zk2 = zKisi( 242 ), zk3 = zKisi( 243 ), zk4 = zKisi( 244 ); zToza = 0.25; zd = mix( vec3( 1.0 ), zd, 0.8 ); zp *= 0.98; zNg = 0.75;
		if ( zS == 11 ) {
			vec3 zg = normalize( vec3( zyz, vB.yz ) - vec3( 0.0318, 1.6955, 0.0705 ) ); float zgr = length( zg.xy - vec2( zk0.y * sign( vB.x ), zk0.z ) - vec2( -0.03, -0.02 ) );
			vec3 zak = mix( vec3( 0.70, 0.66, 0.62 ), vec3( 0.60, 0.34, 0.28 ), smoothstep( 0.45, 0.95, abs( zg.x ) ) * 0.55 + zk3.w * 0.12 ); float zcz = texture2D( zGurultu, vec2( atan( zg.y - zk0.z, zg.x ) * 1.9, zgr * 0.35 ) ).b;
			vec3 zir = zk2.rgb * ( 0.45 + 1.25 * zcz ) * ( 0.75 + 0.7 * smoothstep( 0.20, 0.42, zgr ) ); zir = mix( zir, zir * 0.22, smoothstep( 0.38, 0.47, zgr ) ); zir = mix( vec3( 0.004 ), zir, smoothstep( 0.165, 0.195, zgr ) );
			vec3 zgz = mix( zir, zak, smoothstep( 0.45, 0.50, zgr ) ); float zust2 = mix( 0.27 - 0.10 * zk3.w, -0.52, zk0.x ) - 0.30 * zg.x * zg.x + 0.05 * zg.x, zalt2 = -0.46 + 0.16 * zg.x * zg.x;
			zgz *= 1.0 - 0.70 * smoothstep( zust2 - 0.42, zust2, zg.y ); float zkp = max( smoothstep( zust2 - 0.015, zust2 + 0.015, zg.y ), smoothstep( zalt2 + 0.015, zalt2 - 0.015, zg.y ) ), zkr = smoothstep( 0.10 + 0.05 * zk4.y, 0.0, abs( zg.y - zust2 - 0.03 ) );
			zc = mix( zgz, zk4.xzw * vec3( 0.80, 0.62, 0.56 ) * ( 1.0 - 0.86 * zkr ), zkp ); zp = mix( 0.06, 0.62, zkp ); zd = vec3( 1.0 ); zNg = 0.0; zO = 1.0; zToza = 0.0;
		} else {
			float zyas = zk3.w, zkad = zk4.y; zc *= mix( vec3( 1.0 ), vec3( 0.88, 0.76, 0.73 ), smoothstep( 0.35, 0.72, zL1.g ) * ( 0.40 + 0.35 * zyas ) ); zc = mix( zc, zc * vec3( 1.08, 0.66, 0.60 ), vM.z * ( 0.72 - 0.2 * zkad ) + 0.16 * smoothstep( 0.55, 0.8, zL2.r ) );
			if ( vB.y > 1.42 && zyz < 0.12 ) {
				float zsac = vM.x, zskl = vM.y * smoothstep( 1.535, 1.555, vB.y );
				// kaş
				float zkx = ( zyz - 0.0300 ) / 0.0200, zky = vB.y - ( 1.7150 + 0.0010 * zkad + ( 0.0034 + 0.0016 * zkad ) * ( 1.0 - ( zkx - 0.35 ) * ( zkx - 0.35 ) * 1.3 ) ), zkw = mix( 0.0050, 0.0030, zkad ) * ( 1.0 - 0.45 * smoothstep( 0.1, 1.0, zkx ) ), ztl = texture2D( zGurultu, vec2( zyz * 22.0 - vB.y * 9.0, vB.y * 40.0 + zyz * 16.0 ) ).b;
				float zkas = smoothstep( 1.05, 0.70, abs( zkx ) ) * smoothstep( zkw, zkw * 0.35, abs( zky ) + ( ztl - 0.5 ) * 0.0036 ) * step( 0.03, vB.z ); zc = mix( zc, zk1.rgb * 0.60, zkas * 0.88 );
				// göz çukuru, kapak çizgisi, kirpik dibi
				vec2 zgk = ( vec2( zyz, vB.y ) - vec2( 0.0318, 1.6950 ) ) / vec2( 0.0155, 0.0072 ); float zgd = length( zgk ); zc *= mix( vec3( 1.0 ), vec3( 0.52, 0.38, 0.35 ), smoothstep( 1.32, 0.85, zgd ) * step( 0.045, vB.z ) * 0.72 );
				zc *= 1.0 - ( 0.16 + 0.20 * zyas ) * exp( - pow( ( vB.y - 1.6830 ) / 0.0045, 2.0 ) - pow( ( zyz - 0.031 ) / 0.013, 2.0 ) ) * step( 0.045, vB.z );
				// dudak
				float zdx = zyz / 0.0322, zust = 1.6438 - 0.0014 * smoothstep( 0.20, 0.0, zdx ) - 0.0102 * zdx * zdx, zalt = 1.6198 + 0.0112 * zdx * zdx, zdd = smoothstep( 0.0, 0.0022, zust - vB.y ) * smoothstep( 0.0, 0.0026, vB.y - zalt ) * smoothstep( 1.0, 0.86, zdx ) * step( 0.055, vB.z );
				zc = mix( zc, zc * mix( vec3( 0.90, 0.64, 0.60 ), vec3( 0.86, 0.34, 0.33 ), zkad * ( 1.0 - zyas ) ), zdd ); zp -= zdd * 0.30; zc *= 1.0 - 0.55 * zdd * smoothstep( 0.0016, 0.0, abs( vB.y - 1.6322 ) );
				// yanak pembesi, yaş lekeleri, kır sakal ve saç dibi
				zc = mix( zc, zc * vec3( 1.06, 0.72, 0.68 ), zkad * 0.55 * exp( - pow( ( zyz - 0.045 ) / 0.018, 2.0 ) - pow( ( vB.y - 1.665 ) / 0.016, 2.0 ) ) ); zc *= 1.0 - 0.30 * zyas * smoothstep( 0.66, 0.80, zL2.g );
				float zkt = texture2D( zGurultu, vU * 26.0 ).b * 0.5 + texture2D( zGurultu, vU * 61.0 ).b * 0.5; zc = mix( zc, mix( zc, zk1.rgb, 0.80 ), zk2.w * zsac * smoothstep( 0.05, 0.60, zkt + zsac * 0.42 ) );
				zc = mix( zc, mix( zc * vec3( 0.80, 0.84, 0.90 ), zk1.rgb, 0.42 ), zk1.w * zskl * smoothstep( 0.15, 0.80, zkt + zskl * 0.28 ) * ( 1.0 - zdd ) );
				zp -= 0.20 * smoothstep( 0.028, 0.0, zyz ) * step( 1.66, vB.y ) * ( 1.0 - zsac ); zO *= 1.0;
			} else { float zu = 0.0; zc *= 0.97; }
			zp -= 0.12 * smoothstep( 0.45, 0.72, zL1.r );
		}
	} else if ( zS == 9 ) {
		// ---------- saç, sakal ----------
		float zka = vM.x * 1.30 - ( 1.0 - zN.a ) * 0.95; if ( zka < 0.0 ) discard; zd = pow( zd, vec3( 0.85 ) ); zp = mix( 0.42, 0.62, 1.0 - zN.a ) + 0.05; zNg = 1.25; zToza = 0.10; zO *= mix( 0.55, 1.0, zN.a );
		float zkt = zRas( floor( vU.xx * 900.0 ) ); zc *= 0.82 + 0.36 * zkt;
	} else if ( zS == 12 ) { zm = 1.0; zp = clamp( zA.a * zPz * 0.62, 0.10, 0.9 ); zd = mix( vec3( 1.0 ), zd, 0.55 ); zPz = 1.0; zToza = 0.12; zc *= mix( 1.0, 0.55, smoothstep( 0.55, 0.75, zL2.g ) * 0.6 ); }
	else if ( zS == 16 ) { float zt = clamp( ( vB.y - 1.0 ) * 0.0 + fract( vU.y * 9.0 ), 0.0, 1.0 ); zEm = vec3( 1.0, 0.48, 0.10 ) * ( 9.0 + 2.5 * sin( zZaman * 23.0 + vB.x * 60.0 ) + 1.5 * sin( zZaman * 37.0 ) ); zd = vec3( 1.0 ); zToza = 0.0; }
	else if ( zS == 17 ) { zd = vec3( 1.0 ); zp = 0.07; zNg = 0.0; zToza = 0.0; zc *= 0.6 + 0.9 * pow( 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ), 2.0 ); }
	else {
		// ---------- giysiler ----------
		float zkol = step( 0.215, zyz ) * step( 0.86, vB.y ), zon = step( 0.0, vB.z ) * ( 1.0 - zkol ); vec3 zham = zc;
		if ( zD == 9 || zD == 10 || zD == 2 ) { float zk = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ); zc *= 1.0 + zk * zk * zk * 0.9; }
		if ( zS == 1 || zS == 2 ) {
			if ( zS == 2 ) { vec2 zg = vU / 0.034, zf = fract( zg ), zw = fwidth( zg ), zs = smoothstep( 0.0, zw.x + 0.02, zf.x ) - smoothstep( 0.5, 0.5 + zw.x + 0.02, zf.x ) + vec2( 0.0 ); zs.y = smoothstep( 0.0, zw.y + 0.02, zf.y ) - smoothstep( 0.5, 0.5 + zw.y + 0.02, zf.y ); zc *= mix( 1.0, 0.42, zs.x ) * mix( 1.0, 0.42, zs.y ) * 1.45; zc = mix( zc, vec3( 0.62, 0.58, 0.40 ), 0.75 * max( zCz( ( zf.x - 0.75 ) * 0.034, 0.0009 ), zCz( ( zf.y - 0.75 ) * 0.034, 0.0009 ) ) ); }
			float zpl = zon * step( zyz, 0.05 ); zO *= 1.0 - 0.45 * zpl * zCz( vB.x + 0.0175, 0.0012 ); zc *= 1.0 - 0.35 * zpl * ( zDk( vB.x - 0.0145, vB.y ) + zDk( vB.x + 0.0145, vB.y ) );
			float zby = mod( vB.y - 1.004, 0.082 ) - 0.041; float zbd = zpl * zDug( vec2( vB.x, zby ), 0.0056, ze ); zc = mix( zc, vec3( 0.62, 0.57, 0.48 ) * ( 0.75 + 0.35 * smoothstep( 0.002, 0.004, length( vec2( vB.x, zby ) ) ) ), zbd ); zp = mix( zp, 0.35, zbd );
			vec2 zcp = vec2( zyz - 0.092, vB.y - 1.315 ); float zcd = zKutu( zcp, vec2( 0.052, 0.058 ) ), zcv = zon * step( zyz, 0.17 ); zO *= 1.0 - 0.40 * zcv * zCz( zcd, 0.0010 ); zc *= 1.0 - 0.30 * zcv * zDk( zcd + 0.0030, zcp.x + zcp.y );
			float zro = vB.y - mix( 1.405, 1.438 - 0.25 * max( 0.0, zyz - 0.08 ), step( 0.0, vB.z ) ); zO *= 1.0 - 0.35 * ( 1.0 - zkol ) * step( 0.06, zyz + step( vB.z, 0.0 ) ) * zCz( zro, 0.0012 );
			zO *= 1.0 - 0.45 * zkol * zCz( zDD - 0.036, 0.0014 ); zc *= 1.0 - 0.30 * zDk( zDD - 0.0060, vU.x + vU.y );
		} else if ( zS == 3 || zS == 28 ) {
			float zds = abs( abs( vU.x ) - ( vB.y > 0.822 ? 0.2435 : 0.1257 ) ), zas = step( 0.10, vB.y ); vec3 zip = vec3( 0.55, 0.30, 0.10 );
			float zey = smoothstep( 0.30, 0.62, zL1.r ) * step( 0.0, vB.z ) * smoothstep( 0.30, 0.50, vB.y ) * smoothstep( 0.93, 0.78, vB.y ), zky = smoothstep( 0.40, 0.68, zL2.g ); zc *= 1.0 + 0.75 * zey + 0.18 * zky; zc = mix( zc, vec3( dot( zc, vec3( 0.33 ) ) ), 0.25 * zey );
			if ( zS == 3 ) {
				zO *= 1.0 - 0.45 * zCz( zds, 0.0013 ); zc = mix( zc, zip, 0.55 * ( zDk( zds - 0.0045, vU.y ) ) );
				float zf = vB.z > 0.0 && vB.y > 0.80 ? 1.0 : 0.0, zfl = vB.y > 0.90 ? vB.x - 0.034 : length( vec2( vB.x, vB.y - 0.90 ) ) - 0.034; zc = mix( zc, zip, 0.55 * zf * step( 0.0, vB.x ) * ( zDk( zfl, vB.y + vB.x ) + zDk( zfl + 0.005, vB.y + vB.x ) ) ); zO *= 1.0 - 0.5 * zf * zCz( vB.x, 0.0014 ) * step( 0.86, vB.y );
				float zcb = length( ( vec2( zyz, vB.y ) - vec2( 0.185, 0.995 ) ) / vec2( 1.0, 1.05 ) ) - 0.088; zO *= 1.0 - 0.5 * zf * zCz( zcb, 0.0014 ); zc = mix( zc, zip, 0.55 * zf * zDk( zcb - 0.005, zyz * 1.4 + vB.y ) );
				float zar = vB.z < 0.0 && vB.y > 0.78 ? 1.0 : 0.0; vec2 zp2 = vec2( zyz - 0.082, vB.y - 0.905 ); float zab = max( zKutu( zp2, vec2( 0.056, 0.060 ) ), dot( zp2, vec2( 0.45, -0.89 ) ) - 0.054 ); zab = max( zab, dot( zp2, vec2( -0.45, -0.89 ) ) - 0.054 ); zO *= 1.0 - 0.5 * zar * zCz( zab, 0.0014 ); zc = mix( zc, zip, 0.6 * zar * zDk( zab + 0.004, zp2.x + zp2.y ) ); zO *= 1.0 - 0.4 * zar * zCz( vB.x, 0.0014 );
			}
			zc = mix( zc, zip, 0.6 * ( zDk( zDD - 0.0065, vU.x + vU.y ) + ( zS == 28 ? zDk( zDD - 0.0115, vU.x + vU.y ) : 0.0 ) ) ); zc *= 1.0 + 0.35 * smoothstep( 0.004, 0.0, zDD );
		} else if ( zS == 4 || zS == 5 ) {
			if ( zS == 5 ) { vec2 zg = vB.xy / vec2( 0.050, 0.062 ); if ( vB.z < 0.0 ) zg.x += 0.0; zg.x += 0.5 * mod( floor( zg.y ), 2.0 ); vec2 zf = ( fract( zg ) - 0.5 ) * vec2( 1.0, 1.2 ); float zr = length( zf ), za = atan( zf.y, zf.x ), zw = fwidth( zr ) + 0.01, zmo = smoothstep( zw, - zw, zr - 0.17 - 0.06 * cos( za * 5.0 + 1.57 ) ) - 0.8 * smoothstep( zw, - zw, zr - 0.055 ), zy2 = smoothstep( zw, - zw, abs( zr - 0.37 - 0.045 * cos( za * 8.0 ) ) - 0.022 ); float zt = clamp( zmo + zy2, 0.0, 1.0 ); zc = mix( zc, vec3( 0.36, 0.20, 0.055 ), zt * 0.82 ); zp = mix( zp, 0.48, zt * 0.8 ); zm = zt * 0.25; }
			float zpl = zon * step( zyz, 0.06 ); zO *= 1.0 - 0.6 * zpl * zCz( vB.x + 0.012, 0.0014 ); float zby = mod( vB.y - 0.985, 0.052 ) - 0.026, zbd = zpl * step( vB.y, 1.262 ) * step( 0.985, vB.y ) * zDug( vec2( vB.x - 0.004, zby ), 0.0070, ze ); zc = mix( zc, zS == 5 ? vec3( 0.52, 0.33, 0.10 ) : vec3( 0.030, 0.026, 0.024 ), zbd ); zp = mix( zp, 0.32, zbd ); zm = mix( zm, zS == 5 ? 0.9 : 0.0, zbd );
			vec2 zcp = vec2( zyz - 0.090, vB.y - 1.075 - 0.10 * ( zyz - 0.09 ) ); float zcd = zKutu( zcp, vec2( 0.046, 0.0065 ) ); zO *= 1.0 - 0.6 * zon * zCz( zcd, 0.0012 ); zcp.y = vB.y - 1.262 - 0.10 * ( zyz - 0.09 ); zO *= 1.0 - 0.6 * zon * zCz( zKutu( zcp, vec2( 0.040, 0.0060 ) ), 0.0012 ); zO *= 1.0 - 0.3 * zon * zCz( zyz - 0.058 - 0.05 * ( vB.y - 1.0 ), 0.0011 ) * step( vB.y, 1.22 );
			zc *= 1.0 - 0.25 * zDk( zDD - 0.0045, vU.x + vU.y );
		} else if ( zS == 6 ) { float zs = zCz( ( fract( vU.x / 0.0165 ) - 0.5 ) * 0.0165, 0.0006 ); zc = mix( zc, zc * 2.6 + 0.02, zs * 0.75 ); zO *= 1.0 - 0.4 * zCz( abs( abs( vU.x ) - ( vB.y > 0.822 ? 0.2435 : 0.1257 ) ), 0.0012 ); }
		else if ( zS == 7 ) { float zy2 = smoothstep( 0.35, 0.75, zL2.g ), zkn = smoothstep( 0.0030, 0.0, zDD ); zc *= 0.80 + 0.45 * zy2; zc = mix( zc, zc * 1.7 + 0.012, zN.a * 0.55 ); zc *= 1.0 - 0.45 * zkn; float zd2 = zDk( zDD - 0.0070, vU.x + vU.y ); zc = mix( zc, vec3( 0.42, 0.30, 0.17 ), zd2 * 0.75 ); zO *= 1.0 - 0.35 * zCz( zDD - 0.0070, 0.0016 ); zp = zA.a * mix( 0.92, 1.15, zy2 ); zToza = 0.9; }
		else if ( zS == 8 ) { zNg = 1.5; zc *= mix( 1.0, 0.62, smoothstep( 0.45, 0.8, zL2.r ) * 0.5 ); }
		else if ( zS == 13 ) { vec2 zg = vU / 0.0052, zf = fract( zg ) - 0.5; float zh = length( zf ), zfl = length( fract( vU / 0.026 ) - 0.5 ), zdol = smoothstep( 0.34, 0.26, zfl ) + smoothstep( 0.03, 0.0, abs( zfl - 0.42 ) ), zuz = clamp( fwidth( zg.x ) * 1.4, 0.0, 1.0 ); if ( zh < 0.34 * ( 1.0 - zuz ) && zdol < 0.5 ) discard; zc *= 0.8 + 0.5 * zdol; zNg = 0.6; }
		else if ( zS == 14 ) { float zs = zIc( abs( zDD - 0.0085 ) - 0.0050 ), zi = zIc( abs( zDD - 0.0185 ) - 0.0011 ), zor = 0.75 + 0.35 * sin( ( vU.x + vU.y ) * 1700.0 ) * smoothstep( 0.0016, 0.0004, fwidth( vU.y ) ); float zt = max( zs, zi ); zc = mix( zc, vec3( 0.60, 0.38, 0.10 ) * zor, zt ); zm = zt * 0.70; zp = mix( zp, 0.40, zt ); zO *= 1.0 - 0.25 * zCz( zDD - 0.0145, 0.0012 ); }
		else if ( zS == 15 ) { float zf = fract( vU.x / 0.0055 ) - 0.5 + 0.12 * sin( vU.y * 160.0 + floor( vU.x / 0.0055 ) * 2.0 ), zuz = clamp( fwidth( vU.x / 0.0055 ) * 1.5, 0.0, 1.0 ); if ( abs( zf ) > mix( 0.30, 0.5, zuz ) || ( vU.y > 0.036 + 0.014 * zRas( vec2( floor( vU.x / 0.0055 ), 3.0 ) ) ) ) discard; zO *= 1.0 - 0.8 * abs( zf ); }
		else if ( zS == 18 ) { float zpl = step( zyz, 0.03 ); zO *= 1.0 - 0.4 * zpl * ( zCz( zyz - 0.013, 0.0011 ) ); float zby = mod( vB.y, 0.048 ) - 0.024, zbd = zpl * step( 0.85, vB.y ) * zDug( vec2( vB.x, zby ), 0.0044, ze ); zc = mix( zc, vec3( 0.55, 0.50, 0.40 ), zbd ); }
		else if ( zS == 19 ) { float zb = zIc( abs( zDD - 0.0300 ) - 0.0035 ) + zIc( abs( zDD - 0.0200 ) - 0.0020 ); zc *= mix( vec3( 1.0 ), vec3( 0.42, 0.34, 0.44 ), clamp( zb, 0.0, 1.0 ) ); vec2 zg = fract( vU / 0.024 ) - 0.5; float zde = smoothstep( 0.17, 0.07, length( zg * vec2( 1.0, 0.8 ) ) ); zO *= 1.0 - 0.62 * zde; zNg = 1.5; }
		else if ( zS == 20 ) { vec2 zg = vec2( vU.x / 0.23, vU.y / 0.075 ); float zy2 = smoothstep( 0.03, 0.0, abs( fract( zg.y * 5.0 ) - 0.5 ) - 0.16 ) * step( 0.18, zg.y ) * step( zg.y, 0.86 ) * step( 0.35, zRas( floor( vec2( vU.x * 260.0, zg.y * 5.0 ) ) ) ); zc = mix( zc, vec3( 0.12, 0.05, 0.03 ), zy2 * 0.8 ); }
		else if ( zS == 21 ) { float zb = sin( vU.y * 1500.0 - vU.x * 2600.0 ), zken = vU.x / 0.030, zyr = texture2D( zGurultu, vec2( vU.y * 9.0, 0.3 ) ).r; if ( zken > 0.80 + 0.2 * zb * 0.6 - 0.5 * smoothstep( 0.62, 0.70, zyr ) ) discard; zc *= 0.80 + 0.22 * zb; zO *= mix( 0.7, 1.0, zken ); zNg = 0.2; zp = 0.6; }
		else if ( zS == 22 ) { zp = 0.40 + 0.10 * zA.a; zd = mix( vec3( 1.0 ), zd, 0.35 ); zNg = 0.35; }
		else if ( zS == 23 ) { vec2 zg = vU / 0.0230, zi = floor( zg ), zf = fract( zg ) - 0.5 - ( vec2( zRas( zi ), zRas( zi + 7.0 ) ) - 0.5 ) * 0.45; float zr = length( zf ), za = atan( zf.y, zf.x ) + zRas( zi + 3.0 ) * 6.0, zw = fwidth( zg.x ) + 0.02, zci = smoothstep( zw, - zw, zr - 0.17 - 0.055 * cos( za * 5.0 ) ), zor = smoothstep( zw, - zw, zr - 0.055 ), zya = smoothstep( zw, - zw, length( ( zf - vec2( 0.27, -0.16 ) ) * vec2( 1.0, 2.2 ) ) - 0.10 ); zc = mix( zc, vec3( 0.16, 0.22, 0.12 ), zya * 0.7 ); zc = mix( zc, zRas( zi + 11.0 ) > 0.5 ? vec3( 0.62, 0.52, 0.62 ) : vec3( 0.20, 0.09, 0.22 ), zci * 0.85 ); zc = mix( zc, vec3( 0.55, 0.38, 0.12 ), zor ); }
		else if ( zS == 24 ) { float zb = smoothstep( 0.0090, 0.0080, zDD ), zde = smoothstep( 0.25, 0.15, length( fract( vec2( vU.x / 0.008, zDD / 0.005 ) ) - 0.5 ) ) * ( 1.0 - clamp( fwidth( vU.x ) * 300.0, 0.0, 1.0 ) ); zc = mix( zc, vec3( 0.016, 0.010, 0.012 ) + 0.03 * zde, zb ); zp = mix( zp * 0.80, 0.8, zb ); zO *= mix( 0.75, 1.0, vR.a ); }
		else if ( zS == 25 ) {
			float zy2 = 1.392 + 0.018 * cos( vB.x * 22.0 ) - 0.012 * step( vB.z, 0.0 ), zb = zIc( zy2 - vB.y ); vec2 zg = vU / 0.0030; float zfl = length( fract( vU / 0.017 ) - 0.5 ), zdol = clamp( smoothstep( 0.32, 0.25, zfl ) + smoothstep( 0.04, 0.0, abs( zfl - 0.43 ) ), 0.0, 1.0 ), zne = mix( 0.55, smoothstep( 0.30, 0.42, length( fract( zg ) - 0.5 ) ), 1.0 - clamp( fwidth( zg.x ) * 1.4, 0.0, 1.0 ) );
			vec3 zdan = mix( zham * 0.17, vec3( 0.012, 0.007, 0.009 ), clamp( zne * 0.75 + zdol * 0.8, 0.0, 1.0 ) ); zc = mix( zc, zdan, zb ); zp = mix( 0.52, 0.8, zb ); zc = mix( zc, vec3( 0.018, 0.010, 0.012 ), zCz( vB.y - zy2, 0.0045 ) );
			float zal = ( 1.0 - zb ), zs1 = zyz - 0.052 - 0.030 * smoothstep( 1.10, 1.32, vB.y ), zs2 = zyz - 0.104 - 0.02 * smoothstep( 1.10, 1.3, vB.y ); zO *= 1.0 - zal * 0.5 * ( zCz( zs1, 0.0013 ) + zCz( zs2, 0.0013 ) );
			float zf = zal * zon * step( zyz, 0.024 ); vec2 zl = vec2( vB.x, mod( vB.y, 0.0230 ) - 0.0115 ); float zca = min( abs( zl.y - zl.x * 0.95 ), abs( zl.y + zl.x * 0.95 ) ) * 0.72; zc = mix( zc, vec3( 0.014, 0.010, 0.010 ), zf * step( zyz, 0.0125 ) * zIc( zca - 0.0014 ) ); float zhl = length( vec2( zyz - 0.0125, abs( zl.y ) - 0.0115 ) ); float zha = zf * zIc( zhl - 0.0030 ); zc = mix( zc, vec3( 0.55, 0.36, 0.12 ), zha ); zm = zha; zO *= 1.0 - 0.45 * zf * zCz( zyz - 0.0195, 0.0014 );
		}
		else if ( zS == 26 ) { vec2 zg = vU / 0.0165, zi = floor( zg ); zg.x += 0.5 * mod( zi.y, 2.0 ); vec2 zf = fract( zg ) - 0.5; float zr = length( zf ), zw = fwidth( zg.y ) + 0.02, zt = smoothstep( zw, - zw, zr - 0.10 ) + smoothstep( zw, - zw, abs( zr - 0.27 ) - 0.035 ) * step( 0.0, sin( atan( zf.y, zf.x ) * 6.0 ) + 0.2 ); zc = mix( zc, vec3( 0.66, 0.60, 0.52 ), clamp( zt, 0.0, 1.0 ) * 0.72 ); }
	}
	{ float zl = dot( zc, vec3( 0.2126, 0.7152, 0.0722 ) ); zc = mix( vec3( zl ), zc, zS == 10 ? 0.86 : zS == 11 || zS == 16 ? 1.0 : 0.72 ); }
	zc *= zd; if ( zNg > 0.0 ) { vec3 za1 = dFdx( - vViewPosition ), za2 = dFdy( - vViewPosition ); vec2 zu1 = dFdx( vU ), zu2 = dFdy( vU ); vec3 zq1 = cross( za2, normal ), zq0 = cross( normal, za1 ), zTn = zq1 * zu1.x + zq0 * zu2.x, zBn = zq1 * zu1.y + zq0 * zu2.y; float zdt = max( dot( zTn, zTn ), dot( zBn, zBn ) ); if ( zdt > 0.0 ) { float zsk = inversesqrt( zdt ); vec2 zm2 = ( zN.xy * 2.0 - 1.0 ) * zNg * faceDirection; normal = normalize( normal + zTn * zsk * zm2.x + zBn * zsk * zm2.y ); if ( ze != vec2( 0.0 ) ) { vec3 zsg = normalize( ( viewMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz - normal * 0.0 ), zyu = cross( normal, zsg ); normal = normalize( normal - normalize( zTn * zsk + 1e-4 ) * ze.x * 0.7 - normalize( zBn * zsk + 1e-4 ) * ze.y * 0.7 ); } } }
	// kasabanın tozu: ayakkabıda ve paçada çok, yukarıda az
	{ float zt = zToza * ( 0.03 + 0.62 * smoothstep( 0.34, 0.0, vB.y ) ) * smoothstep( 0.28, 0.66, zL1.g * 0.6 + zL2.g * 0.4 ); zt *= step( 0.5, zKisi( 243 ).x ); zc = mix( zc, zToz * 1.0, clamp( zt, 0.0, 0.6 ) ); zp = mix( zp, 0.94, clamp( zt * 1.3, 0.0, 0.9 ) ); zm *= 1.0 - clamp( zt, 0.0, 0.7 ); }
	// kan lekesi (haydudun eli, kolu, önü)
	if ( zk0.w > 0.0 ) { float zel = smoothstep( 0.36, 0.50, zyz ) * step( vB.y, 1.30 ), zgg = step( 0.0, vB.z ) * exp( - pow( ( vB.x + 0.03 ) / 0.11, 2.0 ) - pow( ( vB.y - 1.19 ) / 0.13, 2.0 ) ) * step( zyz, 0.24 ), zkm = smoothstep( 0.46, 0.56, zL2.r * 0.55 + zL1.b * 0.35 + zel * 0.42 + zgg * 0.30 - 0.10 ) * step( 0.02, zel + zgg ) * zk0.w; if ( zS != 11 && zS != 9 ) { zc = mix( zc, vec3( 0.115, 0.006, 0.005 ) * ( 0.7 + 0.5 * zL2.b ), zkm * 0.92 ); zp = mix( zp, 0.34, zkm * 0.8 ); zm *= 1.0 - zkm; } }
	diffuseColor.rgb = max( zc, vec3( 0.0012 ) ); roughnessFactor = clamp( zp * zPz, 0.05, 1.0 ); metalnessFactor = zm; totalEmissiveRadiance += zEm;
`;
  const AO_F = /* glsl */`#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= zO; reflectedLight.indirectSpecular *= zO * zO; reflectedLight.directDiffuse *= mix( 1.0, zO, 0.40 ); reflectedLight.directSpecular *= mix( 1.0, zO, 0.7 );`;
  const maller = {};
  // ad: 'giysi' (iskeletli) | 'ten' (iskeletli, yakında) | 'esya' (iskeletsiz)
  function mal(ad) {
    if (maller[ad]) return maller[ad]; const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: ad === 'ten' ? T.FrontSide : T.DoubleSide }); m.name = 'insan-' + ad; m.defines = { ...m.defines }; if (ad !== 'esya') m.defines.ZISK = 1; if (ad === 'ten') m.defines.ZTEN = 1; m.userData.paylasimli = true;
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + ON_V).replace('#include <begin_vertex>', GOV_V).replace('#include <project_vertex>', KAT_V);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + ON_F).replace('#include <lights_physical_fragment>', GOV_F + '\n#include <lights_physical_fragment>\n\tmaterial.specularF90 = zS == 9 ? 0.18 : zS == 10 ? 0.75 : zS == 11 || zS == 12 || zS == 17 ? 1.0 : zD == 3 || zS == 22 ? 0.7 : 0.35;').replace('#include <aomap_fragment>', AO_F);
      // iki taraflı kumaş: yüzün sarımına değil köşe normaline bakılır (kat kenarlarında ışık sızmaz)
      if (ad !== 'ten') sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); float faceDirection = dot( normal, normalize( vViewPosition ) ) < -0.28 ? -1.0 : 1.0; normal *= faceDirection; vec3 nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => 'insan4-' + ad; return (maller[ad] = m);
  }
  // gölge ağı biraz içeride durur: kumaşın üstünde kendi gölgesinden çizgiler oluşmaz
  let golgeM = null;
  function golgeMal() { if (golgeM) return golgeM; const m = golgeM = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); m.userData.paylasimli = true; m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position - normal * 0.0085;'); }; m.customProgramCacheKey = () => 'insan-golge'; return m; }
  return { golgeMal, KN, KATMAN, veri: V, geo, esya, mal, dokuBasla, dokuKatman, dokuBitir, U, acik: no => !!depo[no] };
})();
