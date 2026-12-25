// =============================================================
// Sahte Haydut - DOĞA
// Kasabanın toprağı (tekerlek izi, nal izi, patikalar, saman, ıslak toprak), çöl arazisi, kuru dere,
// kaya kuleleri (mesalar), ağaçlar, kaktüsler, kayalar, otlar ve rüzgârla yuvarlanan çalı topları.
// Hiç resim dosyası yok: dokular ekran kartında, yapraklar tuvalde, modeller kodla üretilir.
//   Doga.kur(sahne, { saat })   Doga.guncelle(dt, kamera)   Doga.yukseklik(x, z)   Doga.saatAyarla(ad)
// Kasabanın içi (|x|,|z| ≤ 92) ve tren hattı dümdüzdür (y = 0); arazi ancak dışarıda yükselir.
// =============================================================

const Doga = (() => {
  const T = THREE, K = Kasaba, PI = Math.PI, IKI = PI * 2;
  const { sin, cos, abs, min, max, hypot, floor, sqrt, pow, exp } = Math;
  const yum = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
  const olcum = {};
  let sahne = null, grup = null, saat = 'ikindi';

  // ---------- Hızlı 2B gürültü (tablolu, her bilgisayarda aynı) ----------
  const TAB = (() => { const r = Sekil.rastgele(77), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; })();
  function g2(x, y) {
    const X = floor(x), Y = floor(y), fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = X & 255, b = (X + 1) & 255, c = (Y & 255) << 8, d = ((Y + 1) & 255) << 8;
    const p = TAB[a + c], q = TAB[b + c], r = TAB[a + d], s = TAB[b + d]; return p + (q - p) * u + (r - p + (p - q - r + s) * u) * v;
  }
  function f2(x, y, o) { let s = 0, a = 0.5, w = 0; for (let i = 0; i < o; i++) { s += a * g2(x, y); w += a; a *= 0.5; const xx = x * 1.62 - y * 1.18 + 31.7; y = x * 1.18 + y * 1.62 + 11.3; x = xx; } return s / w; }

  // =============================================================
  // 1) DOKU TARİFLERİ (Doku'nun tarif defterine eklenir; yükseklikler metre)
  // =============================================================
  // Taş, iz ve saplar hücrelerinin içinde kalır (komşu hücreye bakılmaz): hem hızlı derlenir hem hızlı pişer.
  // DON: tam sayılı döndürme; desenin tekrarını bozmadan ızgarayı eğer.
  const HUCRE = /* glsl */`
#define DON1( u ) vec2( 2.0 * (u).x + (u).y, 2.0 * (u).y - (u).x )
#define DON2( u ) vec2( 3.0 * (u).x - (u).y, 3.0 * (u).y + (u).x )
#define DON3( u ) vec2( 3.0 * (u).x + 2.0 * (u).y, 3.0 * (u).y - 2.0 * (u).x )
vec4 tane( vec2 u, float f, float t ) { vec2 p = u * f, i = mod( floor( p ), f ) + t * 13.7, v = fract( p ) - 0.30 - 0.40 * h22( i ); return vec4( length( v ), h12( i + 7.7 ), atan( v.y, v.x + 1e-5 ), h12( i + 3.3 ) ); }
float tas( vec4 k, float yog, float b1, float b2 ) { float r = mix( b1, b2, k.w * k.w ) * ( 1.0 + 0.22 * sin( k.z * 2.0 + k.y * 40.0 ) + 0.13 * sin( k.z * 3.0 + k.y * 90.0 ) ); return step( 1.0 - yog, k.y ) * sqrt( sat( 1.0 - pow( k.x / r, 2.6 ) ) ) * r; }
`;
  Object.assign(Doku.TARIF, {
    // ----- Çiğnenmiş yol tozu: silinmeye yüz tutmuş nal ve çizme izleri, ufalanmış topaklar, kum taneleri -----
    dogaYol: { ek: 'h.z', olcek: 4.0, boy: 2, y: HUCRE + /* glsl */`
vec2 nal( vec2 u, float f, float hc, float t, float yog ) {
	vec2 p = u * f, i = mod( floor( p ), f ) + t * 13.7, o = h22( i ), v = ( fract( p ) - 0.32 - 0.36 * o ) * hc; float a = ( o.x + o.y * 7.0 ) * 6.2832, k = h12( i + 3.1 );
	vec2 q = vec2( cos( a ) * v.x + sin( a ) * v.y, cos( a ) * v.y - sin( a ) * v.x ) / vec2( 0.060, 0.071 ); float l = length( q ), ac = smoothstep( 0.20, 0.7, - q.y ) * smoothstep( 0.66, 0.26, abs( q.x ) );
	float hal = smoothstep( 0.50, 0.72, l ) * smoothstep( 1.16, 0.90, l ) * ( 1.0 - ac ), ic = smoothstep( 1.12, 0.70, l ) * ( 1.0 - ac * 0.8 ), ke = smoothstep( 1.55, 1.14, l ) * smoothstep( 0.90, 1.14, l );
	return vec2( ic * 0.68 + hal * 0.26, ke ) * step( k, yog ) * ( 0.25 + 0.75 * o.x * o.x ); }
float cukur( vec2 u, float f, float t ) { vec2 p = u * f, i = mod( floor( p ), f ) + t * 13.7, o = h22( i ), v = fract( p ) - 0.38 - 0.24 * o; float a = o.x * 6.2832; v = vec2( cos( a ) * v.x + sin( a ) * v.y, ( cos( a ) * v.y - sin( a ) * v.x ) * 0.72 ); return smoothstep( 0.30, 0.10, length( v ) ) * ( 0.2 + 0.8 * o.y ); }
float cizme( vec2 u, float f, float hc, float t, float yog ) {
	vec2 p = u * f, i = mod( floor( p ), f ) + t * 13.7, o = h22( i ), v = ( fract( p ) - 0.44 - 0.12 * o ) * hc; float a = ( o.x * 3.0 + o.y ) * 6.2832, k = h12( i + 3.1 ); vec2 q = vec2( cos( a ) * v.x + sin( a ) * v.y, cos( a ) * v.y - sin( a ) * v.x );
	float on = length( ( q - vec2( 0.005 * sign( o.x - 0.5 ), 0.045 ) ) / vec2( 0.046, 0.092 ) ), ok = length( ( q + vec2( 0.0, 0.118 ) ) / vec2( 0.037, 0.040 ) ); return max( smoothstep( 1.20, 0.74, on ), smoothstep( 1.20, 0.70, ok ) ) * step( k, yog ) * ( 0.3 + 0.7 * o.y ); }
vec4 y( vec2 u ) {
	vec2 w = u + ( vec2( fbm( u, vec2( 17.0 ), 3, 1.0 ), fbm( u, vec2( 17.0 ), 3, 2.0 ) ) - 0.5 ) * 0.024;
	vec2 n = max( nal( w, 11.0, 0.3636, 1.0, 0.085 ), nal( DON1( w ), 5.0, 0.3578, 5.0, 0.06 ) ); float cz = cizme( DON2( w ), 3.0, 0.4216, 4.0, 0.50 );
	float ck = max( cukur( DON3( w ), 6.0, 3.0 ), cukur( DON2( w ), 9.0, 6.0 ) * 0.8 ), si = smoothstep( 0.30, 0.62, gk( u, vec2( 23.0 ), 31.0 ) ); n *= si; cz *= 0.4 + 0.6 * si;
	float t1 = tas( tane( DON1( w ), 17.0, 3.0 ), 0.16, 0.05, 0.22 ) * 0.105, t2 = tas( tane( DON2( u ), 27.0, 4.0 ), 0.34, 0.05, 0.24 ) * 0.047, t3 = tas( tane( DON3( u ), 41.0, 5.0 ), 0.50, 0.08, 0.26 ) * 0.027, t4 = tas( tane( u, 71.0, 6.0 ), 0.22, 0.06, 0.24 ) * 0.056, ta = max( max( t1, t4 ), max( t2, t3 ) );
	float top = fbm( u, vec2( 31.0 ), 5, 6.0 ), kr = pow( gk( u, vec2( 230.0 ), 7.0 ), 3.0 );
	float h = fbm( u, vec2( 7.0 ), 4, 2.0 ) * 0.026 + top * 0.022 + kr * 0.0042 + fbm( u, vec2( 110.0 ), 3, 4.0 ) * 0.0058 - n.x * 0.0060 + n.y * 0.0012 - cz * 0.0060 - ck * 0.0110 + ta * 0.62;
	return vec4( h, max( n.x, cz * 0.5 ), step( 0.0004, ta ) * smoothstep( 0.0, 0.0022, ta ), fract( ta * 7919.0 + top * 3.0 ) ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 17.0 ), 5, 11.0 ), k = fbm( u, vec2( 23.0 ), 4, 12.0 ), g = gk( u, vec2( 420.0 ), 13.0 ), g3 = h12( floor( u / zPx ) ), g4 = gk( u, vec2( 170.0 ), 15.0 );
	c = mix( R( 163.0, 141.0, 116.0 ), R( 199.0, 178.0, 151.0 ), sat( n * 1.5 - 0.25 ) );
	c = mix( c, R( 146.0, 121.0, 97.0 ), smoothstep( 0.50, 0.74, k ) * 0.35 ); c *= 0.80 + 0.18 * g + 0.10 * g3 + 0.14 * g4; c *= 1.0 - 0.10 * h.y;
	vec3 t = mix( R( 112.0, 102.0, 92.0 ), R( 188.0, 164.0, 139.0 ), h.w ); c = mix( c, t * ( 0.85 + 0.3 * g ), h.z * 0.85 );
	p = 0.97 - 0.08 * h.y - 0.10 * h.z; e = h.z; }`, ao: 3.4 },

    // ----- Çöl toprağı: beş boy çakıl, kum, kuru dal kırıntısı -----
    dogaCol: { ek: 'h.y', olcek: 4.6, boy: 2, y: HUCRE + /* glsl */`
vec4 y( vec2 u ) {
	vec2 w = u + ( vec2( fbm( u, vec2( 13.0 ), 3, 1.0 ), fbm( u, vec2( 13.0 ), 3, 2.0 ) ) - 0.5 ) * 0.020; float yg = gk( u, vec2( 6.0 ), 21.0 ), y2 = smoothstep( 0.35, 0.70, gk( u, vec2( 11.0 ), 22.0 ) );
	vec4 a1 = tane( w, 15.0, 1.0 ), a2 = tane( DON1( w ), 13.0, 2.0 ), a3 = tane( DON2( w ), 11.0, 3.0 ), a4 = tane( DON3( u ), 21.0, 4.0 ), a5 = tane( DON1( u ), 41.0, 5.0 ), a6 = tane( DON2( u ), 53.0, 6.0 );
	float t1 = tas( a1, 0.13, 0.05, 0.22 ) * 0.307, t2 = tas( a2, 0.24, 0.05, 0.25 ) * 0.158, t3 = tas( a3, 0.20 + 0.25 * y2, 0.06, 0.26 ) * 0.132, t4 = tas( a4, 0.25 + 0.45 * y2, 0.07, 0.27 ) * 0.0608, t5 = tas( a5, 0.35 + 0.45 * yg, 0.09, 0.28 ) * 0.0502, t6 = tas( a6, 0.65, 0.09, 0.28 ) * 0.0274;
	float ta = max( max( max( t1, t2 ), t3 ), max( max( t4, t5 ), t6 ) ), id = ta == t1 ? a1.y : ta == t2 ? a2.y : ta == t3 ? a3.y : ta == t4 ? a4.y : ta == t5 ? a5.y : a6.y; id = fract( id * 131.0 );
		float h = fbm( u, vec2( 6.0 ), 5, 5.0 ) * 0.040 + fbm( u, vec2( 44.0 ), 5, 6.0 ) * 0.022 + pow( gk( u, vec2( 260.0 ), 7.0 ), 3.0 ) * 0.0045 + ta * 0.66;
	return vec4( h, step( 0.0004, ta ) * smoothstep( 0.0, 0.0024, ta ), id, yg ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 19.0 ), 5, 11.0 ), k = fbm( u, vec2( 27.0 ), 4, 12.0 ), g = gk( u, vec2( 390.0 ), 13.0 ), g3 = h12( floor( u / zPx ) ), g4 = gk( u, vec2( 160.0 ), 15.0 );
	c = mix( R( 137.0, 112.0, 89.0 ), R( 181.0, 154.0, 127.0 ), sat( n * 1.5 - 0.25 ) );
	c = mix( c, R( 130.0, 98.0, 75.0 ), smoothstep( 0.52, 0.76, k ) * 0.35 ); c *= 0.74 + 0.22 * g + 0.12 * g3 + 0.18 * g4;
	vec3 t = h.z < 0.30 ? R( 154.0, 120.0, 95.0 ) : h.z < 0.55 ? R( 130.0, 121.0, 111.0 ) : h.z < 0.74 ? R( 176.0, 157.0, 136.0 ) : h.z < 0.90 ? R( 100.0, 90.0, 82.0 ) : R( 208.0, 198.0, 183.0 );
	t *= 0.78 + 0.40 * fract( h.z * 37.0 ); t *= 0.84 + 0.32 * g; c = mix( c, t, h.y * 0.92 );
	p = mix( 0.96, 0.84, h.y ); e = h.y; }`, ao: 4 },

    // ----- Saman ve kuru çöp: üst üste ince saplar (ek kanalı: sapların sırası, miktar arttıkça çoğalır) -----
    dogaSap: { ek: 'h.y * ( 0.08 + 0.92 * h.z )', olcek: 1.9, boy: 1, y: HUCRE + /* glsl */`
vec3 sap( vec2 u, float f, float t, float ince ) {
	vec2 p = u * f, i = mod( floor( p ), f ) + t * 13.7, o = h22( i ), v = fract( p ) - 0.5 - ( o - 0.5 ) * 0.26; float a = h12( i + 5.1 ) * PI, sr = h12( i + 2.2 ); vec2 d = vec2( cos( a ), sin( a ) );
	float l = dot( v, d ), q = abs( dot( v, vec2( - d.y, d.x ) ) + 0.55 * l * l * ( o.x - 0.5 ) ), m = smoothstep( ince, ince * 0.45, q ) * smoothstep( 0.20 + 0.17 * o.y, 0.18 + 0.17 * o.y, abs( l ) ); return vec3( m, sr, 1.0 - q / ince ); }
vec3 ust( vec3 a, vec3 b ) { return b.x * ( 0.2 + b.y ) > a.x * ( 0.2 + a.y ) ? b : a; }
vec4 y( vec2 u ) {
	vec3 s = sap( u, 13.0, 1.0, 0.020 ); s = ust( s, sap( DON1( u ), 5.0, 2.0, 0.018 ) ); s = ust( s, sap( DON2( u ), 5.0, 3.0, 0.026 ) ); s = ust( s, sap( DON3( u ), 5.0, 4.0, 0.030 ) ); s = ust( s, sap( DON1( u + 0.4 ), 8.0, 5.0, 0.034 ) ); s = ust( s, sap( DON2( u + 0.7 ), 7.0, 6.0, 0.036 ) ); s = ust( s, sap( DON3( u + 0.2 ), 4.0, 7.0, 0.018 ) );
	return vec4( s.x * ( 0.001 + s.y * 0.004 + s.z * 0.0015 ) + fbm( u, vec2( 30.0 ), 3, 5.0 ) * 0.002, s.x, s.y, s.z ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	c = mix( R( 152.0, 127.0, 88.0 ), R( 214.0, 192.0, 145.0 ), fract( h.z * 17.0 ) ); c = mix( c, R( 116.0, 98.0, 74.0 ), step( 0.78, fract( h.z * 53.0 ) ) );
	c *= 0.72 + 0.38 * h.w; p = 0.80; e = h.y * ( 0.08 + 0.92 * h.z ); }`, ao: 2 },

    // ----- Kumtaşı: yatay katmanlar, her katmanda dik derzler, oyuklar (mesa, kaya, yamaç; renk gölgelendiricide verilir) -----
    dogaKaya: { ek: 'h.y', olcek: 12.0, boy: 1.5, y: HUCRE + /* glsl */`
vec4 y( vec2 u ) {
	vec2 w = u + ( vec2( fbm( u, vec2( 3.0 ), 4, 1.0 ), fbm( u, vec2( 3.0, 5.0 ), 4, 2.0 ) ) - 0.5 ) * vec2( 0.10, 0.045 );
	float kt = fbm( w, vec2( 1.0, 13.0 ), 2, 3.0 ) * 12.0, sr = floor( kt ), bs = ( sr + smoothstep( 0.0, 0.26, fract( kt ) ) ) / 12.0, ks = fbm( w, vec2( 2.0, 64.0 ), 3, 4.0 );
	float dz = w.x * 6.0 + h12( vec2( sr, 3.0 ) ) * 6.0 + ( gk( u, vec2( 14.0, 20.0 ), 5.0 ) - 0.5 ) * 0.22, jx = abs( fract( dz ) - 0.5 ), de = smoothstep( 0.455, 0.497, jx ) * smoothstep( 0.35, 0.60, gk( u, vec2( 11.0, 9.0 ), 15.0 ) ), bl = h12( vec2( mod( floor( dz ), 6.0 ), sr ) + 1.7 );
	float ca = smoothstep( 0.80, 0.98, sirt( w, vec2( 7.0, 1.0 ), 3, 6.0 ) ), ok = tas( tane( DON1( w ), 13.0, 8.0 ), 0.30, 0.06, 0.24 );
	float h = bs * 0.66 + ks * 0.10 - ca * 0.24 - de * 0.09 + bl * 0.13 - ok * 0.30 + fbm( u, vec2( 24.0, 32.0 ), 5, 9.0 ) * 0.18;
	return vec4( h, max( ca, de * 0.45 ), bs, ks ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 9.0 ), 5, 11.0 ), l = fbm( u, vec2( 16.0, 3.0 ), 4, 12.0 ), g = gk( u, vec2( 260.0 ), 13.0 );
	c = vec3( 0.54 + 0.30 * n + 0.22 * ( h.z - 0.5 ) + 0.16 * ( h.w - 0.5 ) ); c *= mix( vec3( 1.0 ), vec3( 0.86, 0.81, 0.79 ), smoothstep( 0.52, 0.74, l ) * 0.7 );
	c = mix( c, c * vec3( 1.10, 1.02, 0.90 ), step( 0.5, fract( h.z * 5.5 ) ) * 0.6 ); c *= 0.84 + 0.32 * g; c *= 1.0 - 0.40 * h.y; p = 0.93; e = h.y; }`, ao: 3 },

    // ----- Ağaç kabuğu: boydan boya derin yarıklar, birbirine geçen sırtlar -----
    dogaKabuk: { ek: '0.0', olcek: 1.2, boy: 0.75, y: /* glsl */`
vec4 y( vec2 u ) {
	vec2 w = u + ( vec2( fbm( u, vec2( 7.0, 5.0 ), 4, 1.0 ), gk( u, vec2( 5.0, 3.0 ), 2.0 ) ) - 0.5 ) * vec2( 0.075, 0.16 );
	float a = sirt( w, vec2( 19.0, 3.0 ), 3, 3.0 ), s = smoothstep( 0.18, 0.62, a ), k = fbm( w, vec2( 34.0, 6.0 ), 4, 5.0 );
	return vec4( s * 0.016 + k * 0.014 + fbm( u, vec2( 70.0, 30.0 ), 3, 7.0 ) * 0.005, s, k, 0.0 ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = gk( u, vec2( 9.0, 5.0 ), 9.0 ); c = mix( R( 82.0, 71.0, 60.0 ), mix( R( 110.0, 97.0, 84.0 ), R( 142.0, 129.0, 113.0 ), n ), 0.25 + 0.75 * h.y ); c *= 0.62 + 0.76 * h.z; p = 0.95; e = 0.0; }`, ao: 3.2 },

    // ----- Dev kaktüs derisi: kaburga sırtı, diken yastıkları (4 kaburga × 16 yastık) -----
    dogaKaktus: { ek: 'h.y', olcek: 0.4, boy: 0.5, y: /* glsl */`
vec4 y( vec2 u ) {
	vec2 p = u * vec2( 4.0, 16.0 ), q = vec2( fract( p.x ) - 0.5, fract( p.y + 0.5 * mod( floor( p.x ), 2.0 ) ) - 0.5 ) * vec2( 0.1, 0.025 );
	float sr = 1.0 - abs( q.x ) * 20.0, d = length( q ), a = atan( q.y, q.x ), ys = smoothstep( 0.0058, 0.0038, d ), dk = smoothstep( 0.50, 0.95, cos( a * 11.0 + 1.0 ) ) * smoothstep( 0.024, 0.008, d ) * smoothstep( 0.002, 0.004, d );
	return vec4( sqrt( max( sr, 0.0 ) ) * 0.013 + ys * 0.0030 + dk * 0.0016 + fbm( u, vec2( 16.0 ), 5, 1.0 ) * 0.0022, max( ys, dk ), sr, ys ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 6.0 ), 5, 3.0 ), l = fbm( u, vec2( 12.0, 3.0 ), 4, 5.0 );
	c = mix( R( 78.0, 86.0, 62.0 ), R( 124.0, 132.0, 100.0 ), sat( h.z * 0.60 + n * 0.7 - 0.20 ) ); c = mix( c, R( 146.0, 132.0, 102.0 ), smoothstep( 0.54, 0.76, l ) * 0.50 );
	c = mix( c, mix( R( 206.0, 192.0, 160.0 ), R( 128.0, 108.0, 82.0 ), h.w ), h.y * 0.92 ); p = 0.80; e = h.y; }`, ao: 3 },
  });

  // Ekran kartı programları tek tek değil HEP BİRLİKTE derlenir (tarayıcı paralel derler) ve bu sırada geometri hazırlanır.
  // Sonuç Doku'nun deposuna konur; bağlantı koparsa Doku.yenile() aynı tarifle yeniden boyar.
  const DOKULAR = ['dogaYol', 'dogaCol', 'dogaSap', 'dogaKaya', 'dogaKabuk', 'dogaKaktus'], bekleyen = new Map();
  function hazirla() {
    const ren = Gorsel.ren, sh = new T.Scene(), geo = new T.PlaneGeometry(2, 2), S = Doku.KUTUPHANE;
    DOKULAR.forEach(ad => {
      if (Doku.depo.has(ad) || bekleyen.has(ad)) return; const t = Doku.TARIF[ad], n = max(128, Math.round(Gorsel.A.doku * t.boy)), U = { tY: { value: null }, zPx: { value: new T.Vector2(1 / n, 1 / n) }, zGuc: { value: n / t.olcek }, zAO: { value: t.ao } };
      const m = [S + t.y + '\nvoid main() { gl_FragColor = y( vUv ); }', S + t.b + '\nvoid main() { vec3 c; float p, e; b( vUv, texture2D( tY, vUv ), c, p, e ); gl_FragColor = vec4( clamp( c, 0.0, 1.0 ), clamp( p, 0.04, 1.0 ) ); }', S + `
float Y( vec2 o ) { return texture2D( tY, vUv + o * zPx ).r; }
void main() {
	vec2 g = vec2( Y( vec2( 1, 0 ) ) - Y( vec2( -1, 0 ) ), Y( vec2( 0, 1 ) ) - Y( vec2( 0, -1 ) ) ) * 0.5 * zGuc; vec3 nn = normalize( vec3( - g, 1.0 ) ); vec4 h = texture2D( tY, vUv ); float k = 0.0;
	for ( int i = 0; i < 12; i ++ ) { float a = float( i ) * 2.39996, r = 1.5 + float( i ) * 1.15; k += max( 0.0, Y( vec2( cos( a ), sin( a ) ) * r ) - h.r ) / ( r * 0.6 + 1.0 ); }
	gl_FragColor = vec4( nn.xy * 0.5 + 0.5, clamp( 1.0 - k / 12.0 * zGuc * zAO * 0.75, 0.12, 1.0 ), clamp( EK, 0.0, 1.0 ) );
}`.replace('EK', t.ek)].map(k => Gorsel.gecis(k, U)); m.forEach(q => sh.add(new T.Mesh(geo, q))); bekleyen.set(ad, { m, U, n, t });
    });
    if (!sh.children.length) return; const e = ren.getRenderTarget(), h = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); ren.setRenderTarget(h); ren.compile(sh, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); ren.setRenderTarget(e); h.dispose();
  }
  function pisir() {
    const ren = Gorsel.ren, e = ren.getRenderTarget(), ani = min(Gorsel.dokun ? 2 : 8, ren.capabilities.getMaxAnisotropy()), W = { depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping };
    bekleyen.forEach(({ m, U, n, t }, ad) => {
      const mip = { ...W, type: T.UnsignedByteType, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, anisotropy: ani }, rRenk = new T.WebGLRenderTarget(n, n, { ...mip, colorSpace: T.SRGBColorSpace }), rNor = new T.WebGLRenderTarget(n, n, mip), yuk = new T.WebGLRenderTarget(n, n, { ...W, type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false });
      [rRenk, rNor].forEach(q => { q.texture.userData = { paylasimli: true }; q.texture.name = ad; }); Gorsel.gec(m[0], yuk); U.tY.value = yuk.texture; Gorsel.gec(m[1], rRenk); Gorsel.gec(m[2], rNor); Doku.depo.set(ad, { map: rRenk.texture, normalMap: rNor.texture, olcek: t.olcek, rRenk, rNor }); m.forEach(q => q.dispose()); yuk.dispose();
    });
    bekleyen.clear(); ren.setRenderTarget(e);
  }

  // =============================================================
  // 2) ARAZİ
  // =============================================================
  const DUZ = 94, RAYZ = K.RAY_Z ?? -78;
  const dereZ = x => 172 + 34 * sin(x / 120 + 0.6) + 14 * sin(x / 47);
  // Kasabanın iki ucundan ve güneyinden çıkan araba yolları kıvrılarak uzaklaşır (gölgelendiricide de aynısı var)
  const izZ = x => { const d = abs(x) - 90; return d <= 0 ? 0 : yum(0, 130, d) * (26 * sin(x / 95 + 1.1) + 9 * sin(x / 37)); };
  const izX = z => { const d = z - 90; return d <= 0 ? 0 : yum(0, 110, d) * (22 * sin(z / 88 - 0.7) + 6 * sin(z / 31)); };

  function arazi(x, z) {
    const ax = abs(x), az = abs(z), dx = max(0, ax - DUZ), dz = max(0, az - DUZ); if (dx === 0 && dz === 0) return 0;
    const e = hypot(dx, dz), R = hypot(x, z), kr = 1 - (1 - yum(0, 46, abs(z + 82) - 17)) * (1 - yum(398, 440, ax)); if (kr <= 0) return 0;
    let h = (f2(x / 150 + 3.1, z / 150 + 7.7, 3) - 0.40) * 11 * yum(0, 190, e) + (f2(x / 52 + 11, z / 52 + 4, 2) - 0.42) * 3.8 * yum(0, 70, e) + (g2(x / 19, z / 19) - 0.5) * 0.7 * yum(0, 22, e) + 6 * yum(40, 560, e);
    if (ax < 1000 && z > 60) {
      const dr = z - dereZ(x), ad = abs(dr); if (ad < 64) {
        const kd = (1 - yum(700, 1000, ax)) * yum(0, 16, e), w = (1 - yum(14, 64, ad)) * kd;
        h = h * (1 - w) + (dr > 0 ? 1.7 : 0.15) * w; h -= (3.3 + (g2(x / 11, z / 11) - 0.5) * 0.9) * (1 - yum(7.5, 13.5, ad)) * kd;
      }
    }
    if (R > 620) { const s = 1 - abs(2 * f2(x / 430 + 5, z / 430 + 9, 4) - 1); h += yum(620, 1700, R) * (10 + 92 * s * s); }
    return h * kr;
  }
  const yukseklik = (x, z) => arazi(x, z);

  // ---------- Kaya kuleleri: x, z, yarıçaplar, yükseklik, yön, tohum, ayrıntı, tür ----------
  const MESA = [
    [640, -40, 58, 42, 138, 0.30, 1, 96], [800, 200, 98, 60, 118, 0.5, 2, 88], [520, -430, 88, 60, 106, -0.6, 3, 84], [90, -850, 250, 92, 124, 0.08, 4, 112],
    [-430, -560, 84, 62, 120, 0.7, 5, 84], [-322, -604, 17, 13, 92, 0, 6, 40], [-296, -580, 10, 9, 58, 0, 7, 32], [-700, 66, 128, 84, 112, 1.2, 8, 84], [-585, 158, 16, 13, 94, 0, 9, 40],
    [-560, 500, 92, 70, 104, 0.4, 10, 84], [-110, 960, 230, 88, 108, -0.1, 11, 92], [430, 590, 88, 62, 110, 0.9, 12, 84], [668, 432, 74, 60, 128, 0.2, 13, 84],
    [1180, -420, 160, 110, 170, 0.2, 14, 60], [1130, 620, 180, 120, 152, 0.9, 15, 60], [-1150, -380, 190, 120, 172, 0.5, 16, 60], [-1080, 560, 170, 110, 150, 2.1, 17, 60], [430, -1320, 220, 120, 172, 0.3, 18, 60],
    [-560, -1250, 200, 130, 160, 0.1, 19, 60], [560, 1260, 210, 120, 165, 0.4, 20, 60], [-700, 1160, 190, 110, 150, 0.7, 21, 60],
    [462, -80, 56, 66, 38, 0, 31, 84, 1], [-462, -80, 56, 66, 38, 0, 32, 84, -1],       // tren tünellerinin tepeleri
  ].map(m => ({ x: m[0], z: m[1], rx: m[2], rz: m[3], h: m[4], yon: m[5], t: m[6], S: m[7], tunel: m[8] || 0, R: sqrt(m[2] * m[3]) }));

  // =============================================================
  // 3) GEOMETRİ TORBASI: köşeleri biriktirir; üçgenler 4 kademede (düşük, orta, yüksek, ultra) sıralanır
  // =============================================================
  class Ag {
    constructor(ekBoy = 0) { this.p = []; this.n = []; this.u = []; this.c = []; this.e = []; this.eb = ekBoy; this.i = [[], [], [], []]; this.s = 0; }
    k(x, y, z, nx, ny, nz, u, v, r, g, b, e0 = 0, e1 = 0, e2 = 0) {
      this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(r, g, b);
      if (this.eb === 1) this.e.push(e0); else if (this.eb === 3) this.e.push(e0, e1, e2); return this.s++;
    }
    uc(kv, a, b, c) { this.i[kv].push(a, b, c); }
    // Yaprak/ot kartı: merkez, yarım en vektörü, yarım boy vektörü, doku karesi, ışık normali, renk, sallanma (alt, üst)
    kart(kv, x, y, z, ex, ey, ez, fx, fy, fz, uv, nx, ny, nz, r, g, b, s0, s1, yuvarla = 0.3, alt = 1) {
      const a = this.s, L = 1 / (hypot(ex, ey, ez) || 1), M = 1 / (hypot(fx, fy, fz) || 1), q = yuvarla;
      for (let i = 0; i < 4; i++) {
        const u = i === 1 || i === 2 ? 1 : -1, v = i > 1 ? 1 : -1; let mx = nx + (ex * L * u + fx * M * v) * q, my = ny + (ey * L * u + fy * M * v) * q, mz = nz + (ez * L * u + fz * M * v) * q; const l = 1 / (hypot(mx, my, mz) || 1);
        this.k(x + ex * u + fx * v, y + ey * u + fy * v, z + ez * u + fz * v, mx * l, my * l, mz * l, u > 0 ? uv[2] : uv[0], v > 0 ? uv[3] : uv[1], v > 0 ? r : r * alt, v > 0 ? g : g * alt, v > 0 ? b : b * alt, v > 0 ? s1 : s0);
      }
      this.i[kv].push(a, a + 1, a + 2, a, a + 2, a + 3);
    }
    geo(ad) {
      const g = new T.BufferGeometry(), I = this.i, say = I[0].length + I[1].length + I[2].length + I[3].length, d = this.s > 65535 ? new Uint32Array(say) : new Uint16Array(say); let o = 0; const kd = [];
      for (let k = 0; k < 4; k++) { d.set(I[k], o); o += I[k].length; kd.push(o); }
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(this.u), 2)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.c), 3));
      if (this.eb) g.setAttribute(ad, new T.BufferAttribute(new Float32Array(this.e), this.eb));
      g.setIndex(new T.BufferAttribute(d, 1)); g.userData.kademe = kd; return g;
    }
  }
  // Dal / gövde: noktalar [x, y, z, yarıçap]; kok: dipte kök kabarması
  function boru(ag, kv, N, ken, ren, pur = 0, tohum = 0, kok = 0, uvBoy = 1, uvEn = 1.2) {
    let ox = 1, oy = 0, oz = 0, uzun = 0; const ilk = ag.s, m = N.length;
    for (let i = 0; i < m; i++) {
      const a = N[max(0, i - 1)], b = N[min(m - 1, i + 1)], q = N[i]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], l = 1 / (hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l;
      let d = ox * tx + oy * ty + oz * tz; if (abs(d) > 0.95) { ox = 0; oy = 0; oz = 1; d = tz; } ox -= tx * d; oy -= ty * d; oz -= tz * d; l = 1 / (hypot(ox, oy, oz) || 1); ox *= l; oy *= l; oz *= l;
      const px = ty * oz - tz * oy, py = tz * ox - tx * oz, pz = tx * oy - ty * ox; if (i) uzun += hypot(q[0] - N[i - 1][0], q[1] - N[i - 1][1], q[2] - N[i - 1][2]);
      for (let k = 0; k <= ken; k++) {
        const t = (k % ken) / ken * IKI, c = cos(t), s = sin(t), nx = ox * c + px * s, ny = oy * c + py * s, nz = oz * c + pz * s;
        let r = q[3]; if (pur) r *= 1 + (g2(c * 1.8 + tohum, s * 1.8 + uzun * 1.7 + tohum * 3) - 0.5) * pur; if (kok) r *= 1 + kok * max(0, 1 - uzun / 0.75) * (0.5 + 0.5 * cos(t * 5 + tohum));
        const g = q[4] ?? 1; ag.k(q[0] + nx * r, q[1] + ny * r, q[2] + nz * r, nx, ny, nz, k / ken * uvEn, uzun * uvBoy, ren[0] * g, ren[1] * g, ren[2] * g);
      }
    }
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < ken; k++) { const a = ilk + i * (ken + 1) + k, b = a + ken + 1; ag.uc(kv, a, a + 1, b); ag.uc(kv, a + 1, b + 1, b); }
  }
  // Izgaradan şerit (kaya, mesa): P[satır][sütun] = [x,y,z,u,v,ao]; normaller farklardan
  function serit(ag, P, S, ren, ek, kv = 0, tekrar = true) {
    const ilk = ag.s, M = P.length;
    for (let r = 0; r < M; r++) for (let j = 0; j <= S; j++) {
      const q = P[r][j], a = P[r][tekrar ? (j + S - 1) % S : max(0, j - 1)], b = P[r][tekrar ? (j + 1) % S : min(S, j + 1)], c = P[max(0, r - 1)][j], d = P[min(M - 1, r + 1)][j];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]; let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; let l = hypot(nx, ny, nz); if (l < 1e-9) { nx = 0; ny = 1; nz = 0; l = 1; }
      const g = q[5]; ag.k(q[0], q[1], q[2], nx / l, ny / l, nz / l, q[3], q[4], ren[0] * g, ren[1] * g, ren[2] * g, ek[0], ek[1], 0);
    }
    for (let r = 0; r < M - 1; r++) for (let j = 0; j < S; j++) { const a = ilk + r * (S + 1) + j, b = a + S + 1; ag.uc(kv, a, b, a + 1); ag.uc(kv, b, b + 1, a + 1); }
  }
  function kutuKoy(ag, x, y, z, w, h, d, ren, ek) {
    const X = w / 2, Y = h / 2, Z = d / 2; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(n => {
      const a = ag.s, u = n[0] ? [0, 0, -n[0]] : n[1] ? [1, 0, 0] : [n[2], 0, 0], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, t]) => { const px = (n[0] + u[0] * s + v[0] * t) * X, py = (n[1] + u[1] * s + v[1] * t) * Y, pz = (n[2] + u[2] * s + v[2] * t) * Z; ag.k(x + px, y + py, z + pz, ...n, (px + pz) * 0.1, py * 0.1, ...ren, ...ek, 0); });
      ag.uc(0, a, a + 1, a + 2); ag.uc(0, a, a + 2, a + 3);
    });
  }

  // =============================================================
  // 4) KARIŞIM HARİTASI: patikalar, çöp, saman/nem, duvar dibi karartması (192 m, 1024²)
  // =============================================================
  const YOLLAR = [      // evlerin kapılarından sokağa inen patikalar (bina aralarından) + arka yollar
    [[-42, -57], [-38, -44], [-36, -30], [-35.5, -18], [-36, -8]], [[-42, -56], [-26, -53], [-12, -50], [-2, -44]], [[-74, -50], [-71, -38], [-69.2, -26], [-69, -16], [-68.5, -8]],
    [[24, -53], [15, -46], [7, -40], [2, -33]], [[24, -53], [28, -42], [29.8, -28], [29.7, -16], [29.7, -8]], [[52, -52], [48, -42], [46, -28], [46, -16], [46, -8]], [[70, -52], [67, -40], [65, -28], [65, -16], [65, -8]],
    [[-10, -53], [-6, -48], [-2, -42]], [[-44, 53.5], [-43, 42], [-41.6, 28], [-41.5, 16], [-41, 8]], [[-40, 53], [-24, 50], [-11, 47], [-2, 40]], [[-72, 53], [-70.5, 41], [-69.5, 27], [-69.5, 16], [-69, 8]],
    [[12, 55], [7, 49], [2, 42]], [[70, 53], [66.5, 42], [65, 29], [64.8, 16], [65, 8]], [[42, 55.5], [42.5, 44], [42, 30], [42, 16], [42, 8]], [[-16, 55], [-11, 51], [-2, 47]],
    [[-82, -28], [-60, -27.5], [-44, -29], [-25, -28.5], [-8, -27], [0, -26]], [[0, -26], [16, -28], [38, -26], [55, -28], [73, -26], [82, -27]], [[-82, 26], [-62, 25.5], [-48, 26.5], [-35, 25.5], [-21, 26], [0, 25]], [[0, 25], [17, 26], [32, 27], [41, 32], [54, 33], [66, 30], [80, 26]],
    [[-54, -66.5], [-42, -67], [-28, -66.5]], [[-90, -70], [-50, -70.5], [0, -69.5], [50, -70.5], [90, -70]],
  ];
  let krVeri = null, krDoku = null; const KN = 1024;
  function karisimYap() {
    const n = KN, o = n / 192, tuval = () => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'lighter'; x.setTransform(o, 0, 0, o, n / 2, n / 2); x.lineCap = x.lineJoin = 'round'; return x; };
    const a = tuval(), b = tuval(), r = Sekil.rastgele(515), KIR = [255, 0, 0], YES = [0, 255, 0], MAV = [0, 0, 255], rk = (c, g) => `rgba(${c[0]},${c[1]},${c[2]},${g})`;
    const hat = (x, N, gen, c, guc) => { for (let i = 0; i < 5; i++) { x.lineWidth = gen * (1.8 - i * 0.36); x.strokeStyle = rk(c, guc / 5); x.beginPath(); x.moveTo(N[0][0], N[0][1]); for (let k = 1; k < N.length - 1; k++) x.quadraticCurveTo(N[k][0], N[k][1], (N[k][0] + N[k + 1][0]) / 2, (N[k][1] + N[k + 1][1]) / 2); const s = N[N.length - 1]; x.lineTo(s[0], s[1]); x.stroke(); } };
    const leke = (x, px, pz, R, c, guc, ez = 1, don = 0) => { for (let i = 0; i < 6; i++) { x.fillStyle = rk(c, guc / 6); x.beginPath(); x.ellipse(px + (r() - 0.5) * R * 0.3, pz + (r() - 0.5) * R * 0.3, R * (1.25 - i * 0.2), R * (1.25 - i * 0.2) * ez, don, 0, IKI); x.fill(); } };
    // patikalar
    YOLLAR.forEach(N => { hat(a, N, 1.7, KIR, 0.95); const M = N.map(([x, z], i) => [x + (r() - 0.5) * 2.6, z + (r() - 0.5) * 2.0]); hat(a, M, 0.8, KIR, 0.55); });
    K.binalar.forEach(q => {
      if (q.tur === 'kule') return; const on = K.dunya(q, 0, q.d / 2 + 0.2), ar = K.dunya(q, 0, -q.d / 2 - 0.2), yz = abs(q.z) < 30;
      if (yz) { hat(a, [[on.x, on.z], [on.x + (r() - 0.5) * 2, on.z * 0.75], [on.x + (r() - 0.5) * 4, on.z * 0.45]], 1.8, KIR, 0.8); const s = q.z < 0 ? -1 : 1, yolZ = s < 0 ? -27.5 : 26; hat(a, [[ar.x, ar.z], [ar.x + (r() - 0.5) * 2, (ar.z + yolZ) / 2], [ar.x + (r() - 0.5) * 5, yolZ]], 1.1, KIR, 0.8); }
      leke(a, on.x, on.z, 1.7, KIR, 0.75); leke(a, ar.x, ar.z, 1.2, KIR, 0.6);
    });
    // eski ara yollar, avlular
    [[-42, -45, 6, 30], [24, -45, 6, 26], [-44, 42, 6, 26], [-16, 40, 5, 26]].forEach(([x, z, g, d]) => hat(a, [[x, z - d / 2], [x + 1, z], [x, z + d / 2]], g * 0.55, KIR, 0.45));
    K.alanlar.forEach(q => { if (q.id === 'agil') leke(a, q.x, q.z, 5.2, KIR, 0.9, 0.8); else hat(a, [[q.x, q.z - q.d / 2], [q.x, q.z + q.d / 2 - 1.5]], 1.1, KIR, 0.6); });
    // duvar dibi çöpü + karartma
    K.binalar.forEach(q => {
      const c = [K.dunya(q, -q.g / 2, -q.d / 2), K.dunya(q, q.g / 2, q.d / 2)], x1 = min(c[0].x, c[1].x), x2 = max(c[0].x, c[1].x), z1 = min(c[0].z, c[1].z), z2 = max(c[0].z, c[1].z);
      if (q.tur !== 'kule') { [[2.6, 0.10], [1.7, 0.13], [1.0, 0.16], [0.55, 0.18], [0.25, 0.18]].forEach(([e, g]) => { b.fillStyle = rk(YES, g); b.fillRect(x1 - e, z1 - e, x2 - x1 + 2 * e, z2 - z1 + 2 * e); }); a.save(); [[2.2, 0.25], [1.2, 0.30], [0.6, 0.35]].forEach(([e, g]) => { a.fillStyle = rk(YES, g); a.fillRect(x1 - e, z1 - e, x2 - x1 + 2 * e, z2 - z1 + 2 * e); }); a.restore(); }
      else leke(b, q.x, q.z, 3.0, YES, 0.35);
    });
    { const q = K.serifOdasi; if (q) [[1.6, 0.14], [0.8, 0.2], [0.35, 0.25]].forEach(([e, g]) => { b.fillStyle = rk(YES, g); b.fillRect(q.x - q.g / 2 - e, q.z - q.d / 2 - e, q.g + 2 * e, q.d + 2 * e); }); }
    K.alanlar.forEach(q => { const x1 = q.x - q.g / 2, x2 = q.x + q.g / 2, z1 = q.z - q.d / 2, z2 = q.z + q.d / 2; hat(a, [[x1, z1], [x1, z2], [x2, z2], [x2, z1], [q.x + 3, z1]], 0.9, YES, 0.8); });
    K.engeller.forEach(q => {
      if (q.tur === 'agac') { leke(a, q.x, q.z, 2.3, YES, 0.75); leke(b, q.x, q.z, 0.8, YES, 0.55); }
      else if (q.tur === 'kaya' || q.tur === 'kaktus' || q.tur === 'kuruAgac') { leke(a, q.x, q.z, 1.0, YES, 0.7); leke(b, q.x, q.z, 0.75, YES, 0.5); }
      else if (q.tur === 'saman') { leke(a, q.x, q.z, 3.6, MAV, 1.25); leke(a, q.x + 1.2, q.z + 0.8, 2.2, MAV, 0.6); leke(b, q.x, q.z, 1.5, YES, 0.5); }
      else if (q.tur === 'at') { leke(a, q.x, q.z, 1.8, MAV, 0.55, 0.6); leke(a, q.x, q.z, 1.9, KIR, 0.8); }
      else if (q.tur === 'yalak') { leke(b, q.x, q.z, 1.9, KIR, 1.0, 0.6); leke(b, q.x + 1.1, q.z - 0.5 * Math.sign(q.z), 1.1, KIR, 0.7); }
      else if (q.tur === 'kuyu') { leke(b, q.x, q.z, 3.0, KIR, 1.0); leke(b, q.x + 1.9, q.z + 0.9, 1.3, KIR, 0.8, 0.6, 0.4); leke(b, q.x - 1.6, q.z + 1.8, 0.9, KIR, 0.7); }
      else if (q.tur === 'araba' || q.tur === 'fici' || q.tur === 'ficiYigin' || q.tur === 'sandik') leke(b, q.x, q.z, (q.r || 0.5) + 0.5, YES, 0.45);
    });
    leke(b, -10, -58, 3.4, KIR, 0.95); hat(b, [[-10, -58], [-7.5, -54], [-6, -51]], 0.9, KIR, 0.6);                    // su kulesinin damlattığı yer
    leke(a, 24, -51.6, 5.2, MAV, 1.0, 0.6); leke(a, 24, -51, 1.8, MAV, 0.6, 0.7); leke(a, -44, 52, 5.2, MAV, 1.0, 0.55); leke(a, -16, 62, 4.6, MAV, 0.45, 0.7); leke(a, -20, 65, 1.6, MAV, 0.7);
    const A = a.getImageData(0, 0, n, n).data, B = b.getImageData(0, 0, n, n).data, d = new Uint8Array(n * n * 4);
    for (let i = 0; i < d.length; i += 4) { d[i] = A[i]; d[i + 1] = A[i + 1]; d[i + 2] = max(0, min(255, 128 + ((A[i + 2] - B[i]) >> 1))); d[i + 3] = 255 - B[i + 1]; }
    krVeri = d; krDoku = new T.DataTexture(d, n, n, T.RGBAFormat); krDoku.minFilter = T.LinearMipmapLinearFilter; krDoku.magFilter = T.LinearFilter; krDoku.generateMipmaps = true; krDoku.anisotropy = 4; krDoku.needsUpdate = true;
  }
  const krOku = (x, z, k) => { const i = floor((x / 192 + 0.5) * KN), j = floor((z / 192 + 0.5) * KN); return i < 0 || j < 0 || i >= KN || j >= KN ? 0 : krVeri[(j * KN + i) * 4 + k] / 255; };
  // Trafiğin yoğunluğu: sokak, ara sokak, patika (süs otlarının yeri için)
  const trafik = (x, z) => max(abs(z - izZ(x)) < (abs(x) > 110 ? 3.4 : 9.2) ? 1 : 0, z > -76 && abs(x - izX(z)) < 4.4 ? 1 : 0, krOku(x, z, 0));

  // =============================================================
  // 5) MALZEMELER
  // =============================================================
  const SIS = { value: new T.Vector4(0.5, 0.45, 0.4, 0.0013) }, BULUT = { value: 1 };
  const SIS_GLSL = /* glsl */`
#ifdef ZSISLI
{ float zsL = length( vViewPosition ), zod = zsL * zSisU.w * 0.8, zsf = 1.0 - exp( - 0.55 * zod - 0.75 * zod * zod ); gl_FragColor.rgb = mix( gl_FragColor.rgb, zSisU.rgb, zsf ); }
#endif
`;
  // Uzak yüzeylerde: bulut gölgeleri gezinir, mesaların gölgesi yere düşer
  const UZAK_ISIK = /* glsl */`
{ float zuk = smoothstep( 110.0, 270.0, max( abs( vDP.x ), abs( vDP.z ) ) ), zbl = smoothstep( 0.50, 0.63, texture2D( zGurultu, vDP.xz / 2300.0 + zRuzgar.xy * zZaman * 0.0013 ).r ) * 0.62 * zuk * zBulut;
  float zgl = ( 1.0 - zbl ) * ( 1.0 - ZGOLGE ); reflectedLight.directDiffuse *= zgl; reflectedLight.directSpecular *= zgl; }
`;
  const IZ_GLSL = /* glsl */`
float zIzZ( float x ) { float d = abs( x ) - 90.0; return d <= 0.0 ? 0.0 : smoothstep( 0.0, 130.0, d ) * ( 26.0 * sin( x / 95.0 + 1.1 ) + 9.0 * sin( x / 37.0 ) ); }
float zIzX( float z ) { float d = z - 90.0; return d <= 0.0 ? 0.0 : smoothstep( 0.0, 110.0, d ) * ( 22.0 * sin( z / 88.0 - 0.7 ) + 6.0 * sin( z / 31.0 ) ); }
`;
  const ZEMIN_ON = /* glsl */`
varying vec3 vDP, vDN; varying vec4 vDA;
uniform sampler2D zGurultu, tKar, tY1, tY2, tC1, tC2, tS1, tS2, tK1, tK2; uniform vec4 zRuzgar, zSisU; uniform float zBulut;
${IZ_GLSL}
// Döşeme tekrarı görünmesin: iki ayrı kaydırma arasında gürültüyle geçilir
void zOrnek( sampler2D a, sampler2D b, vec2 u, vec2 dx, vec2 dy, float k, out vec4 c, out vec4 n ) {
#ifdef ZBASIT
	c = textureGrad( a, u, dx, dy ); n = textureGrad( b, u, dx, dy );
#else
	float f = fract( k ), i = floor( k ); vec2 o1 = u + sin( vec2( 3.0, 7.0 ) * i ), o2 = u + sin( vec2( 3.0, 7.0 ) * ( i + 1.0 ) );
	if ( f < 0.22 ) { c = textureGrad( a, o1, dx, dy ); n = textureGrad( b, o1, dx, dy ); }
	else if ( f > 0.78 ) { c = textureGrad( a, o2, dx, dy ); n = textureGrad( b, o2, dx, dy ); }
	else { vec4 c1 = textureGrad( a, o1, dx, dy ), c2 = textureGrad( a, o2, dx, dy ); float m = smoothstep( 0.22, 0.78, f - 0.6 * ( dot( c1.rgb - c2.rgb, vec3( 0.333 ) ) ) * ( f - 0.22 ) * ( 0.78 - f ) * 12.0 );
		c = mix( c1, c2, m ); n = mix( textureGrad( b, o1, dx, dy ), textureGrad( b, o2, dx, dy ), m ); }
#endif
}
// Tekerlek izi çifti: x eğim, y oluk, z omuz (kabaran toprak)
vec3 zTeker( float u, float w, float fw ) {
	float v = abs( u ) - 0.71, we = sqrt( w * w + fw * fw * 0.6 ), q = v / we, k = w / we, e = exp( - q * q ), s = abs( q ) - 2.0, o = exp( - s * s );
	return vec3( ( 2.0 * q * e - 0.7 * s * sign( q ) * o ) * sign( u ) * k * k, e * k, o * k ); }
const vec4 ZIZ[ 6 ] = vec4[ 6 ]( vec4( -5.9, 0.7, 0.4, 0.072 ), vec4( -3.7, 0.9, 2.1, 0.058 ), vec4( -1.8, 0.8, 4.0, 0.066 ), vec4( 1.5, 0.9, 1.2, 0.060 ), vec4( 3.4, 0.8, 5.3, 0.075 ), vec4( 5.6, 0.7, 3.1, 0.056 ) );
`;
  const ZEMIN = /* glsl */`
float zPuruz = 0.95, zOyuk = 1.0, zEk = 0.0, zDuvar = 1.0; vec3 zW = normalize( vDN );
{
	vec2 p = vDP.xz, px = dFdx( p ), py = dFdy( p ); float L = length( vViewPosition ), fw = max( length( px ), length( py ) );
	vec3 d3x = dFdx( vDP ), d3y = dFdy( vDP );
	vec4 g1 = texture2D( zGurultu, p / 222.0 ), g2 = texture2D( zGurultu, p.yx / 47.0 + 0.31 ), g3 = texture2D( zGurultu, p / 7.3 + 0.67 + g2.rb * 0.9 + g1.gr * 1.7 ), g4 = texture2D( zGurultu, p.yx / 1.9 + 0.13 + g3.rb * 0.45 );
	float dis = max( abs( p.x ), abs( p.y ) ), ic = 1.0 - smoothstep( 89.0, 95.5, dis ), dag = smoothstep( 230.0, 900.0, length( p ) );
	vec4 kr = vec4( 0.0, 0.0, 0.5, 1.0 );
	if ( ic > 0.0 ) {
		vec2 ky = p + ( vec2( g3.r, g3.b ) - 0.5 ) * 1.5 + ( vec2( g2.r, g2.b ) - 0.5 ) * 1.2 + ( vec2( g4.r, g4.b ) - 0.5 ) * 0.7;
		kr = mix( kr, textureGrad( tKar, ky / 192.0 + 0.5, px / 192.0, py / 192.0 ), ic ); zDuvar = mix( 1.0, textureGrad( tKar, p / 192.0 + 0.5, px / 192.0, py / 192.0 ).a, ic );
	}
	// ----- yollar -----
	float ax = abs( p.x ), kz = zIzZ( p.x ), kx = zIzX( p.y ), sp = ( g3.r - 0.5 ) * 2.6 + ( g2.r - 0.5 ) * 2.4 + ( g4.g - 0.5 ) * 1.2;
	float yg = mix( 8.9, 2.1, smoothstep( 86.0, 150.0, ax ) ), ana = ( 1.0 - smoothstep( yg - 2.4, yg + 1.4, abs( p.y - kz ) + sp ) ) * ( 1.0 - smoothstep( 420.0, 560.0, ax ) );
	float yn = mix( 3.9, 1.8, smoothstep( 86.0, 140.0, p.y ) ), yan = ( 1.0 - smoothstep( yn - 1.8, yn + 1.1, abs( p.x - kx ) + sp * 0.8 ) ) * smoothstep( -77.0, -72.0, p.y ) * ( 1.0 - smoothstep( 420.0, 560.0, p.y ) );
	float yol = max( max( ana, yan ), kr.r ), dere = smoothstep( 0.25, 0.75, vDA.y + ( g3.r - 0.5 ) * 0.5 ), kaya = smoothstep( 0.32, 0.62, vDA.x + ( g3.a - 0.4 ) * 0.5 + ( g2.r - 0.5 ) * 0.4 );
	float toz = clamp( yol * ( 0.66 + 0.66 * g2.r ) + ( g2.b - 0.56 ) * 0.9 * ( 1.0 - yol ), 0.0, 1.0 );
	// ----- katmanlar: çakıllı çöl toprağı, üstünde ince yol tozu (çakıllar tozun içinden çıkar) -----
	vec4 c1, n1, c2, n2; zOrnek( tC1, tC2, p / 4.6, px / 4.6, py / 4.6, g2.g * 13.0 + g1.r * 5.0, c2, n2 );
	vec3 c = c2.rgb; vec2 n = n2.xy * 2.0 - 1.0; float pz = c2.a, oy = n2.b, w1 = smoothstep( 0.22, 0.62, toz - n2.a * 0.30 * ( 1.0 - toz * 0.6 ) + ( g3.g - 0.5 ) * 0.24 + ( g4.r - 0.5 ) * 0.30 );
	if ( w1 > 0.01 ) { zOrnek( tY1, tY2, p / 4.0, px / 4.0, py / 4.0, g2.r * 11.0 + g1.b * 5.0, c1, n1 ); c = mix( c, c1.rgb, w1 ); n = mix( n, n1.xy * 2.0 - 1.0, w1 ); pz = mix( pz, c1.a, w1 ); oy = mix( oy, n1.b, w1 ); }
	// ----- büyük lekeler: renk hiçbir yerde aynı kalmaz -----
	c *= 0.74 + 0.52 * g1.r; c *= 0.80 + 0.40 * g2.g; c *= 0.84 + 0.32 * g3.g; c *= 0.88 + 0.24 * g4.r;
	c = mix( c, c * vec3( 1.08, 0.92, 0.80 ), smoothstep( 0.42, 0.66, g1.g ) * 0.50 * ( 1.0 - 0.6 * yol ) ); c = mix( c, c * vec3( 0.80, 0.81, 0.82 ), smoothstep( 0.50, 0.72, g2.a ) * 0.32 );
	c = mix( c, c * vec3( 0.90, 0.92, 0.76 ), smoothstep( 0.46, 0.64, g2.r ) * ( 1.0 - yol ) * 0.55 * ic );
	{ float sel = smoothstep( 0.50, 0.78, texture2D( zGurultu, p / 640.0 + 0.21 ).a + ( g2.r - 0.5 ) * 0.25 ) * smoothstep( 110.0, 230.0, dis ); c = mix( c, c * vec3( 1.24, 1.22, 1.18 ) + 0.02, sel * 0.75 ); }
	// ----- kuru dere: ince açık kum -----
	if ( dere > 0.0 ) { c = mix( c, vec3( 0.50, 0.42, 0.33 ) * ( 0.74 + 0.52 * g3.r ), dere * 0.78 ); n *= 1.0 - 0.6 * dere; }
	// ----- yamaç kayası -----
	if ( kaya > 0.01 ) {
		vec3 an = abs( zW ); bool dz = an.y > 0.90; bool xx = an.x > an.z; vec2 ku = dz ? p : vec2( xx ? p.y : p.x, vDP.y ), kdx = dz ? px : vec2( xx ? d3x.z : d3x.x, d3x.y ), kdy = dz ? py : vec2( xx ? d3y.z : d3y.x, d3y.y );
		vec4 kc = textureGrad( tK1, ku / 12.0, kdx / 12.0, kdy / 12.0 ), kn = textureGrad( tK2, ku / 12.0, kdx / 12.0, kdy / 12.0 ); vec3 kr2 = kc.rgb * mix( vec3( 0.66, 0.43, 0.30 ), vec3( 0.74, 0.58, 0.43 ), g2.r );
		c = mix( c, kr2, kaya * 0.85 ); n = mix( n, kn.xy * 2.0 - 1.0, kaya * 0.8 ); oy = mix( oy, kn.b, kaya );
	}
	// ----- uzaktaki toprak kızarır; çalı benekleri -----
	c = mix( c, c * vec3( 1.10, 0.85, 0.68 ), dag * 0.8 );
	{ float cb = smoothstep( 0.53, 0.63, texture2D( zGurultu, p / 23.0 ).b + ( g2.g - 0.5 ) * 0.45 ), cm = mix( cb, 0.22 + 0.30 * smoothstep( 0.40, 0.65, g1.b ), smoothstep( 300.0, 800.0, L ) ) * smoothstep( 130.0, 330.0, dis ) * ( 1.0 - yol ) * ( 1.0 - dere ) * ( 1.0 - 0.6 * kaya );
	  c = mix( c, vec3( 0.165, 0.155, 0.100 ), cm * 0.66 ); }
	// ----- kuru ot döküntüsü, saman -----
	float sam = max( 0.0, kr.b * 2.0 - 1.0 ), cop = kr.g * ( 0.30 + 1.2 * g3.b ) * ( 1.0 - yol * 0.75 ), mik = max( max( cop * 0.66, sam * 1.05 ), ( 1.0 - yol ) * ( 0.05 + smoothstep( 0.44, 0.64, g2.r ) * 0.30 ) * ( 1.0 - dere ) * ( 1.0 - dag ) );
	if ( mik > 0.01 ) {
		vec2 su = p / 1.9 + ( vec2( g2.r, g2.g ) ) * 0.6; vec4 sc = textureGrad( tS1, su, px / 1.9, py / 1.9 ), sn = textureGrad( tS2, su, px / 1.9, py / 1.9 );
		float sy = mix( smoothstep( 1.0 - mik, 1.14 - mik, sn.a ), mik * 0.42, smoothstep( 6.0, 26.0, L ) ); c = mix( c, sc.rgb * mix( vec3( 0.74, 0.71, 0.64 ), vec3( 1.08, 1.0, 0.82 ), smoothstep( 0.0, 0.25, sam ) ), sy * 0.92 ); n = mix( n, sn.xy * 2.0 - 1.0, sy * 0.8 ); pz = mix( pz, 0.80, sy ); c *= 1.0 - 0.18 * mik * ( 1.0 - sy );
	}
	// ----- tekerlek izleri: demir çemberin kestiği dar oluk, iki yanında kabaran toprak -----
	if ( fw < 0.9 && max( ana, yan ) > 0.02 ) {
		vec2 eg = vec2( 0.0 ); float ol = 0.0, om = 0.0, gen = 0.0, kes = 0.25 + 0.75 * smoothstep( 0.10, 0.50, g3.a + ( g4.a - 0.4 ) * 0.35 ), kd = ( g4.r - 0.5 ) * 0.030 + ( g3.b - 0.5 ) * 0.10;
		if ( ana > 0.02 ) { float dr = mix( 1.0, 0.09, smoothstep( 84.0, 132.0, ax ) );
			for ( int i = 0; i < 6; i ++ ) { vec4 a = ZIZ[ i ]; float c0 = a.x * dr, z0 = kz + c0 + dr * ( a.y * sin( p.x * 0.052 + a.z ) + 0.30 * sin( p.x * 0.17 + a.z * 2.3 ) ) + 0.05 * sin( p.x * 1.1 + a.z ) + sign( c0 ) * 1.6 * exp( - p.x * p.x / 90.0 );
				float gu = clamp( 0.58 + 0.62 * sin( p.x * 0.047 + a.z * 5.0 ), 0.08, 1.0 ) * ana, uu = p.y - z0 + kd; vec3 t = zTeker( uu, a.w, fw ) * gu * kes; float vv = ( abs( uu ) - 0.71 ) / 0.26; eg.y += t.x; ol = max( ol, t.y ); om = max( om, t.z ); gen = max( gen, exp( - vv * vv ) * gu ); } }
		if ( yan > 0.02 ) { float dr = mix( 1.0, 0.12, smoothstep( 84.0, 125.0, p.y ) );
			for ( int i = 0; i < 2; i ++ ) { float s = i == 0 ? -1.0 : 1.0, x0 = kx + dr * ( s * 1.5 + 0.5 * sin( p.y * 0.06 + s ) + 0.2 * sin( p.y * 0.19 - s ) ) + 0.05 * sin( p.y * 1.2 ) + s * 1.3 * exp( - p.y * p.y / 60.0 );
				float gu = clamp( 0.60 + 0.5 * sin( p.y * 0.05 + s * 2.0 ), 0.12, 1.0 ) * yan, uu = p.x - x0 + kd; vec3 t = zTeker( uu, 0.062, fw ) * gu * kes; float vv = ( abs( uu ) - 0.71 ) / 0.26; eg.x += t.x; ol = max( ol, t.y ); om = max( om, t.z ); gen = max( gen, exp( - vv * vv ) * gu ); } }
		n *= 1.0 - 0.60 * max( ol, gen * 0.45 ); zW.xz -= eg * ( 0.34 + 0.30 * g4.g ); c *= 1.0 - 0.15 * ol - 0.13 * gen; c = mix( c, c * 1.10 + 0.008, om * g4.r * 0.8 ); pz -= 0.10 * ol; oy *= 1.0 - 0.28 * ol;
	}
	// ----- ıslak toprak -----
	{ float nem = smoothstep( 0.12, 0.62, max( 0.0, 1.0 - kr.b * 2.0 ) + ( ( g3.r - 0.5 ) * 0.55 + ( g4.r - 0.5 ) * 0.5 ) * step( kr.b, 0.47 ) ); c *= mix( vec3( 1.0 ), vec3( 0.46, 0.41, 0.37 ), nem ); pz = mix( pz, 0.46 + 0.3 * g3.b, nem ); n *= 1.0 - 0.45 * nem; }
	c *= mix( vec3( 0.70, 0.67, 0.64 ), vec3( 1.0 ), smoothstep( 0.15, 0.95, zDuvar + ( g3.r - 0.5 ) * 0.25 ) );
	diffuseColor.rgb = c; zPuruz = clamp( pz, 0.3, 1.0 ); zOyuk = oy; zW = normalize( zW + vec3( n.x, 0.0, n.y ) * 1.25 );
}
`;
  function zeminMat() {
    const Y = Doku.pisir('dogaYol'), C = Doku.pisir('dogaCol'), S = Doku.pisir('dogaSap'), Q = Doku.pisir('dogaKaya'), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
    [Y, C].forEach(d => { d.map.anisotropy = d.normalMap.anisotropy = min(16, Gorsel.ren.capabilities.getMaxAnisotropy()); });
    m.defines = { ...m.defines, ZACIK: 1 }; m.userData.u = { tKar: { value: krDoku }, tY1: { value: Y.map }, tY2: { value: Y.normalMap }, tC1: { value: C.map }, tC2: { value: C.normalMap }, tS1: { value: S.map }, tS2: { value: S.normalMap }, tK1: { value: Q.map }, tK2: { value: Q.normalMap }, zSisU: SIS, zBulut: BULUT };
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, m.userData.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDP, vDN; varying vec4 vDA; attribute vec4 aArazi;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvDP = position; vDN = normal; vDA = aArazi;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + ZEMIN_ON).replace('#include <map_fragment>', ZEMIN).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = zPuruz;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tnormal = normalize( ( viewMatrix * vec4( zW, 0.0 ) ).xyz );')
        .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>' + UZAK_ISIK.replace('ZGOLGE', 'vDA.z'))
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n\t{ float zao = zOyuk * mix( 0.42, 1.0, zDuvar ); reflectedLight.indirectDiffuse *= zao; reflectedLight.indirectSpecular *= zao; reflectedLight.directDiffuse *= mix( 1.0, zOyuk, 0.45 ) * mix( 0.80, 1.0, zDuvar ); }')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>' + SIS_GLSL);
    };
    m.customProgramCacheKey = () => 'dogazemin'; return m;
  }
  const KAYA_ON = /* glsl */`
varying vec3 vDP, vDN, vKE; varying vec2 vKU; uniform sampler2D zGurultu, tK1, tK2; uniform vec4 zRuzgar, zSisU; uniform float zBulut;
`;
  const KAYA = /* glsl */`
float zPuruz = 0.93, zOyuk = 1.0, zEk = 0.0; vec3 zW = normalize( vDN );
{
	vec3 zT = normalize( vec3( zW.z, 0.0, - zW.x ) + vec3( 1e-4, 0.0, 0.0 ) ), zB = cross( zW, zT ); float ust = smoothstep( 0.60, 0.84, zW.y );
	vec4 a1 = texture2D( tK1, vKU ), a2 = texture2D( tK2, vKU ), b1 = texture2D( tK1, vDP.zx * vKE.x * 0.62 + 0.37 ), b2 = texture2D( tK2, vDP.zx * vKE.x * 0.62 + 0.37 ), kc = a1, kn = a2; b1.rgb = mix( vec3( 0.64 ), b1.rgb, 0.45 ); b2 = mix( vec4( 0.5, 0.5, 0.92, 0.0 ), b2, 0.40 ); kc = mix( kc, b1, ust ); kn = mix( kn, b2, ust ); if ( vKE.y < 0.5 ) { kc.rgb = mix( vec3( 0.62 ), kc.rgb, 0.60 ); kn.xy = mix( vec2( 0.5 ), kn.xy, 0.75 ); } vec2 n = kn.xy * 2.0 - 1.0;
	vec3 c = kc.rgb, sag = mix( zT * n.x + zB * n.y, vec3( n.x, 0.0, n.y ), ust );
	if ( vKE.y > 0.5 ) {
		// mesa: bütün kulelerde aynı yükseklikte aynı katman (gerçek jeoloji), üstten inen koyu çöl cilası
		vec4 gm = texture2D( zGurultu, vDP.xz / 310.0 ), dg = texture2D( tK1, vKU * 0.23 ), dn = texture2D( tK2, vKU * 0.23 ); float yk = vDP.y + ( gm.r - 0.5 ) * 16.0, s1 = texture2D( zGurultu, vec2( yk / 230.0, 0.13 ) ).r, s2 = texture2D( zGurultu, vec2( yk / 61.0, 0.71 ) ).g, s3 = texture2D( zGurultu, vec2( yk / 23.0, 0.41 ) ).b;
		float dik = 1.0 - smoothstep( 0.30, 0.62, zW.y );
		vec3 r = mix( vec3( 0.33, 0.135, 0.075 ), vec3( 0.62, 0.285, 0.145 ), smoothstep( 0.32, 0.62, s1 ) ); r = mix( r, vec3( 0.70, 0.46, 0.29 ), smoothstep( 0.52, 0.70, s2 ) * 0.62 ); r = mix( r, vec3( 0.26, 0.105, 0.065 ), smoothstep( 0.56, 0.72, s3 ) * mix( 0.62, 0.25, dik ) );
		float ak = texture2D( zGurultu, vec2( vKU.x * 0.75, vDP.y / 260.0 ) ).b; r *= 1.0 - 0.50 * dik * smoothstep( 0.50, 0.70, ak );
		r = mix( r, r * 0.55 + vec3( 0.10, 0.075, 0.05 ), ( 1.0 - dik ) * 0.45 );
		float cb = smoothstep( 0.56, 0.66, texture2D( zGurultu, vDP.xz / 34.0 + vDP.y / 50.0 ).b ); r = mix( r, vec3( 0.16, 0.15, 0.09 ), cb * ( 1.0 - dik ) * 0.55 );
		c = r * ( 0.42 + 0.92 * mix( kc.r, dg.r, 0.5 ) ); vec2 n0 = dn.xy * 2.0 - 1.0; sag = sag * 0.7 + ( zT * n0.x + zB * n0.y ) * ( 1.0 - ust ) * 1.1; zOyuk = mix( 1.0, dn.b, 0.7 );
	}
	else { vec4 gm = texture2D( zGurultu, vDP.xz * 0.21 + vDP.y * 0.13 ); c *= 0.74 + 0.52 * gm.r; c = mix( c, c * vec3( 0.80, 0.80, 0.74 ), smoothstep( 0.50, 0.70, gm.b ) * 0.5 ); c = mix( c, vec3( 0.42, 0.33, 0.25 ), smoothstep( 0.28, 0.0, vDP.y ) * 0.35 * ( 1.0 - ust ) ); }
	diffuseColor.rgb = c; zOyuk *= kn.b; zPuruz = kc.a; zW = normalize( zW + sag * 1.15 );
}
`;
  function kayaMat() {
    const Q = Doku.pisir('dogaKaya'), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, vertexColors: true }); m.defines = { ...m.defines, ZACIK: 1 };
    m.userData.u = { tK1: { value: Q.map }, tK2: { value: Q.normalMap }, zSisU: SIS, zBulut: BULUT };
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, m.userData.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDP, vDN, vKE; varying vec2 vKU; attribute vec3 aKaya;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvDP = position; vDN = normal; vKE = aKaya; vKU = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + KAYA_ON).replace('#include <map_fragment>', KAYA).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = zPuruz;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tnormal = normalize( ( viewMatrix * vec4( zW, 0.0 ) ).xyz );')
        .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>' + UZAK_ISIK.replace('ZGOLGE', 'vKE.z'))
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n\treflectedLight.indirectDiffuse *= zOyuk; reflectedLight.indirectSpecular *= zOyuk; reflectedLight.directDiffuse *= mix( 1.0, zOyuk, 0.45 );')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>' + SIS_GLSL);
    };
    m.customProgramCacheKey = () => 'dogakaya'; return m;
  }
  // Yaprak, ot, çalı: tek yaprak dokusu; rüzgârda sallanır, güneşi arkadan geçirir
  const SALLA = /* glsl */`
{ float zf = dot( transformed.xz, vec2( 0.21, 0.17 ) ), zes = 0.55 + 0.45 * sin( zZaman * 0.43 + zf * 0.35 ) * sin( zZaman * 0.27 + zf * 0.2 + 1.3 ), zg = max( aSal > 5.0 ? aSal - 10.0 : aSal, 0.0 ) * zRuzgar.z * zes;
  transformed.xz += zRuzgar.xy * zg * ( 0.05 + 0.06 * sin( zZaman * 1.6 + zf * 2.0 ) + 0.03 * sin( zZaman * 3.1 + zf * 5.0 ) );
  transformed += vec3( 0.7, 0.4, -0.6 ) * ( sin( zZaman * 8.3 + dot( transformed, vec3( 5.1, 3.7, 4.3 ) ) ) * zg * 0.012 ); }
`;
  const salKat = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSal; varying float vSy, vGec; uniform float zZaman; uniform vec4 zRuzgar;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvSy = step( aSal, -0.5 ); vGec = aSal > 5.0 || aSal < -0.5 ? 0.0 : 0.60;' + SALLA); };
  function yaprakMat(doku) {
    const m = new T.MeshStandardMaterial({ map: doku, alphaTest: 0.4, side: T.DoubleSide, vertexColors: true, roughness: 0.82, metalness: 0 }); m.defines = { ...m.defines, ZACIK: 1, ZGECIR: 'vGec' }; m.alphaToCoverage = true; m.userData.u = { zSisU: SIS };
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, m.userData.u); salKat(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 zSisU; varying float vSy, vGec; float zAlfa = 1.0;')
        .replace('#include <alphatest_fragment>', `
	{ vec2 zdx = dFdx( vMapUv ) * vec2( 2048.0, 1024.0 ), zdy = dFdy( vMapUv ) * vec2( 2048.0, 1024.0 ); float zmip = max( 0.0, 0.5 * log2( max( dot( zdx, zdx ), dot( zdy, zdy ) ) ) );
	  float za = diffuseColor.a * ( 1.0 + 0.28 * zmip * ( 1.0 - vSy ) ); zAlfa = clamp( ( za - 0.42 ) / max( fwidth( za ), 0.001 ) + 0.5, 0.0, 1.0 ); zAlfa = mix( zAlfa, clamp( diffuseColor.a * 1.5, 0.0, 0.9 ), vSy * smoothstep( 1.0, 2.5, zmip ) ); if ( zAlfa < 0.04 ) discard; }`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n\tnormal = normalize( vNormal );')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.a = zAlfa;' + SIS_GLSL);
    };
    m.customProgramCacheKey = () => 'dogayaprak';
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: doku, alphaTest: 0.4, side: T.DoubleSide }); d.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); salKat(sh); }; d.customProgramCacheKey = () => 'dogayaprakderin'; m.userData.derin = d; return m;
  }

  // =============================================================
  // 6) YAPRAK DOKUSU (tuvalde boyanır): 4×2 kare
  // 0 kavak · 1 ardıç · 2 adaçayı · 3 uzun kuru ot · 4 kısa ot · 5 çalı yumağı · 6 kuru dal · 7 üst: kaktüs dikeni, alt: sarı çiçek + düz renk
  // =============================================================
  const KRE = k => { const u = (k % 4) / 4, v = k < 4 ? 0.5 : 0, e = 0.003; return [u + e, v + e, u + 0.25 - e, v + 0.5 - e]; };
  const UV = [0, 1, 2, 3, 4, 5, 6, 7].map(KRE); UV.diken = [0.752, 0.254, 0.998, 0.498]; UV.cicek = [0.752, 0.004, 0.965, 0.246]; UV.duz = [0.985, 0.12, 0.986, 0.13];
  function atlasYap(n) {
    const kv = document.createElement('canvas'); kv.width = n * 4; kv.height = n * 2; const x = kv.getContext('2d', { willReadFrequently: true }), r = Sekil.rastgele(404), hs = (h, s, l) => `hsl(${h.toFixed(0)} ${s.toFixed(0)}% ${l.toFixed(0)}%)`, ar = (a, b) => a + (b - a) * r();
    const kare = (k, f) => { x.save(); x.translate((k % 4) * n + n / 2, (k >> 2) * n + n / 2); x.scale(n / 512, n / 512); x.beginPath(); x.rect(-253, -253, 506, 506); x.clip(); x.lineCap = 'round'; f(); x.restore(); };
    const ciz = (x1, y1, x2, y2, g, c) => { x.strokeStyle = c; x.lineWidth = g; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
    // Yaprak: sapı (0,0)'da, ucu a yönünde
    const yaprak = (px, py, a, b, h, s, l) => { x.save(); x.translate(px, py); x.rotate(a + PI / 2); x.scale(b * ar(0.62, 1), b); x.translate(0, -0.72); const g = x.createLinearGradient(-0.6, 0, 0.6, 0); g.addColorStop(0, hs(h, s, l + 5)); g.addColorStop(0.49, hs(h, s, l + 1)); g.addColorStop(0.51, hs(h, s, l - 4)); g.addColorStop(1, hs(h, s, l - 1)); x.fillStyle = g; x.beginPath(); x.moveTo(0, -1); x.quadraticCurveTo(0.72, -0.5, 0.64, 0.12); x.quadraticCurveTo(0.5, 0.52, 0, 0.44); x.quadraticCurveTo(-0.5, 0.52, -0.64, 0.12); x.quadraticCurveTo(-0.72, -0.5, 0, -1); x.fill(); x.strokeStyle = hs(h, s * 0.7, l + 12); x.lineWidth = 0.055; x.beginPath(); x.moveTo(0, 0.72); x.lineTo(0, -0.85); x.stroke(); x.restore(); };
    // Sürgün: ana sap alttan yukarı, iki yana ince dallar (kart ağacın dalından dışa uzanır, arası boş kalır)
    const surgunCiz = (adet, uz, dalF) => { const ana = t => [sin(t * 2.6) * 20, 252 - t * 440]; x.strokeStyle = '#6a5c48'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 253); for (let i = 1; i <= 12; i++) x.lineTo(...ana(i / 12)); x.stroke(); const L = []; for (let i = 0; i < adet; i++) { const t = 0.10 + 0.90 * i / (adet - 1), y = i % 2 ? 1 : -1, [x0, y0] = ana(t), a = -PI / 2 + y * ar(0.45, 1.15) * (1 - t * 0.55), l = uz * ar(0.62, 1.08) * (1 - pow(t, 1.6) * 0.62) * (0.55 + 0.45 * min(1, t * 4)); L.push([x0, y0, a, l, ar(-0.5, 0.5)]); } L.forEach(q => dalF(...q)); };
    kare(0, () => { const Y = []; surgunCiz(17, 205, (x0, y0, a, l, bk) => { x.strokeStyle = '#6f614b'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(x0, y0); const N = 7; for (let k = 1; k <= N; k++) { const s = k / N, q = a + bk * s, px = x0 + cos(q) * l * s, py = y0 + sin(q) * l * s; x.lineTo(px, py); if (k > 1) for (let j = 0; j < (k === N ? 3 : 1); j++) Y.push([px, py, q + (k % 2 ? 1 : -1) * ar(0.3, 1.2) + ar(-0.3, 0.3), ar(19, 31)]); } x.stroke(); });
      Y.sort(() => r() - 0.5).forEach(([px, py, a, b], i) => { const t = i / Y.length, sari = r() < 0.11; yaprak(px, py, a, b, sari ? ar(44, 52) : ar(58, 76), sari ? 46 : ar(20, 31), (sari ? 40 : 20) + t * 24 + ar(-4, 5)); }); });
    kare(1, () => { for (let g = 0; g < 2; g++) surgunCiz(23, 190, (x0, y0, a, l, bk) => { const N = 15; for (let k = 0; k < N; k++) { const s = k / N, q = a + bk * s, px = x0 + cos(q) * l * s, py = y0 + sin(q) * l * s; for (let j = -1; j <= 1; j += 2) { const ya = q + j * ar(0.35, 1.0), b = ar(15, 32) * (1 - s * 0.5); ciz(px, py, px + cos(ya) * b, py + sin(ya) * b, 4.6 - s * 1.6, hs(ar(62, 84), ar(13, 23), 17 + g * 12 + s * 12 + ar(-4, 5))); } } }); });
    // Adaçayı dalı: dipten yelpaze gibi açılan ince dallar, uçlarında gümüşî küçük yapraklar
    kare(2, () => { const Y = []; for (let i = 0; i < 38; i++) { const a = -PI / 2 + (i / 37 - 0.5) * 1.9 + ar(-0.12, 0.12), l = ar(330, 500) * (1 - abs(a + PI / 2) * 0.30), bk = ar(-0.35, 0.35); x.strokeStyle = hs(ar(28, 38), ar(10, 18), ar(24, 40)); x.lineWidth = ar(2.6, 5); x.beginPath(); x.moveTo(ar(-9, 9), 253); for (let k = 1; k <= 22; k++) { const s = k / 22, q = a + bk * s, px = cos(q) * l * s, py = 253 + sin(q) * l * s; x.lineTo(px, py); if (s > 0.30) for (let j = 0; j < 2; j++) Y.push([px + ar(-7, 7), py + ar(-7, 7), q + (j ? 1 : -1) * ar(0.25, 1.0), s]); } x.stroke(); }
      Y.sort(() => r() - 0.5).forEach(([px, py, a, s], i) => { const t = i / Y.length, u = ar(10, 17); x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = hs(ar(50, 72), ar(9, 17), 22 + t * 24 + s * 16 + ar(-4, 5)); x.beginPath(); x.ellipse(u * 0.6, 0, u * 0.62, ar(2.4, 4.0), 0, 0, IKI); x.fill(); x.restore(); }); });
    const biclak = (x0, y0, ux, uy, bk, g, h, s, l) => { const kx = x0 + (ux - x0) * 0.30 - bk, ky = y0 + (uy - y0) * 0.62, q = x.createLinearGradient(0, y0, 0, uy); q.addColorStop(0, hs(h - 4, s, l * 0.52)); q.addColorStop(0.35, hs(h, s, l * 0.9)); q.addColorStop(1, hs(h + 3, s, l * 1.12)); x.fillStyle = q; x.beginPath(); x.moveTo(x0 - g, y0); x.quadraticCurveTo(kx - g * 0.7, ky, ux, uy); x.quadraticCurveTo(kx + g * 0.7, ky, x0 + g, y0); x.fill(); };
    kare(3, () => { for (let i = 0; i < 125; i++) { const x0 = ar(-46, 46), ux = x0 * 1.6 + ar(-150, 150), uy = -ar(20, 245) + abs(ux) * 0.35; biclak(x0, 253, ux, uy, ar(-20, 20), ar(2.0, 3.6), ar(35, 45), ar(28, 42), 40 + i / 125 * 24); if (i % 5 === 0) for (let k = 0; k < 7; k++) ciz(ux + ar(-3, 3), uy + k * 6, ux + ar(-9, 9), uy + k * 6 - 9, 3, hs(38, 32, ar(44, 64))); } });
    kare(4, () => { for (let i = 0; i < 175; i++) { const x0 = ar(-120, 120), ux = x0 * 1.45 + ar(-85, 85), uy = 253 - ar(70, 330) * (1 - abs(x0) / 230), ys = r() < 0.16; biclak(x0, 253, ux, uy, ar(-22, 22), ar(1.8, 3.4), ys ? ar(58, 72) : ar(33, 44), ys ? 22 : ar(22, 36), 36 + i / 175 * 26); } });
    kare(5, () => { for (let i = 0; i < 46; i++) {
      const t = i / 46, a = r() * IKI, b = a + ar(0.6, 2.4), R1 = ar(120, 236), R2 = ar(90, 236), m = (a + b) / 2, km = ar(70, 270), c = hs(ar(30, 41), ar(18, 30), 30 + t * 34 + ar(-5, 5)); x.strokeStyle = c; x.lineWidth = ar(2.0, 4.0); x.beginPath(); x.moveTo(cos(a) * R1, sin(a) * R1); x.quadraticCurveTo(cos(m) * km, sin(m) * km, cos(b) * R2, sin(b) * R2); x.stroke();
      for (let k = 0; k < 6; k++) { const s = r(), w = 1 - s, px = w * w * cos(a) * R1 + 2 * w * s * cos(m) * km + s * s * cos(b) * R2, py = w * w * sin(a) * R1 + 2 * w * s * sin(m) * km + s * s * sin(b) * R2, q = r() * IKI, l = ar(18, 52), ux = px + cos(q) * l, uy = py + sin(q) * l; if (hypot(ux, uy) > 250) continue; ciz(px, py, ux, uy, 2.1, c); ciz(ux, uy, ux + cos(q + 0.8) * l * 0.4, uy + sin(q + 0.8) * l * 0.4, 1.8, c); ciz(ux, uy, ux + cos(q - 0.7) * l * 0.4, uy + sin(q - 0.7) * l * 0.4, 1.8, c); }
    } });
    kare(6, () => { const dal = (x0, y0, a, l, g, d) => { const x1 = x0 + cos(a) * l, y1 = y0 + sin(a) * l; ciz(x0, y0, x1, y1, g, hs(ar(26, 34), ar(8, 16), ar(38, 56))); if (d <= 0) return; const m = 2 + (r() < 0.5 ? 1 : 0); for (let i = 0; i < m; i++) dal(x0 + (x1 - x0) * ar(0.55, 1), y0 + (y1 - y0) * ar(0.55, 1), a + ar(-0.75, 0.75), l * ar(0.62, 0.86), max(1.7, g * 0.66), d - 1); }; for (let i = 0; i < 4; i++) dal(ar(-14, 14), 253, -PI / 2 + ar(-0.6, 0.6), ar(90, 130), 8, 5); });
    kare(7, () => {
      for (let i = 0; i < 40; i++) for (let k = 0; k < 6; k++) { const px = -256 + (i + 0.5) * 12.8, a = -PI / 2 + ar(-1.0, 1.0), l = ar(60, 215); ciz(px, -3, px + cos(a) * l * 0.35, -3 + sin(a) * l, 2.6, hs(ar(36, 46), ar(18, 32), ar(52, 78))); }
      x.save(); x.beginPath(); x.rect(-253, 4, 440, 250); x.clip(); for (let i = 0; i < 26; i++) { const x0 = -35 + ar(-40, 40), ux = -35 + ar(-190, 190), uy = ar(18, 120) + abs(ux + 35) * 0.25; ciz(x0, 253, ux, uy, 3.4, hs(ar(70, 90), 16, ar(30, 46))); for (let k = 0; k < 9; k++) { x.fillStyle = hs(ar(43, 51), ar(62, 82), ar(42, 62)); x.beginPath(); x.arc(ux + ar(-20, 20), uy + ar(-13, 15), ar(4, 8.5), 0, IKI); x.fill(); } } x.restore();
      x.fillStyle = '#fff'; x.fillRect(196, 8, 57, 245);
    });
    const W = kv.width, H = kv.height, d = x.getImageData(0, 0, W, H).data, c = new Uint8Array(W * H * 4);
    for (let q = 0; q < 8; q++) {                                     // saydam yerlere karenin ortalama rengi yayılır (uzakta koyu kenar kalmasın)
      const x0 = (q % 4) * n, y0 = (q >> 2) * n; let R = 0, G = 0, B = 0, A = 0; for (let j = y0; j < y0 + n; j += 2) for (let i = (j * W + x0) * 4, s = i + n * 4; i < s; i += 8) { const a = d[i + 3]; if (a > 60) { R += d[i]; G += d[i + 1]; B += d[i + 2]; A++; } } R /= A || 1; G /= A || 1; B /= A || 1;
      for (let j = y0; j < y0 + n; j++) for (let i = (j * W + x0) * 4, s = i + n * 4, o = ((H - 1 - j) * W + x0) * 4; i < s; i += 4, o += 4) { const a = d[i + 3], t = a / 255; c[o] = R + (d[i] - R) * t; c[o + 1] = G + (d[i + 1] - G) * t; c[o + 2] = B + (d[i + 2] - B) * t; c[o + 3] = a; }
    }
    const t = new T.DataTexture(c, W, H, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }

  // =============================================================
  // 7) MODELLER
  // =============================================================
  // ---------- Yaprak lobu: dallardan dışa uzanan sürgün kartları; ışık normali küreseldir ----------
  function lob(ag, l, m, kare, boy, adet, r, ton, sal = 1) {
    const [lx, ly, lz, lr] = l, [mx, my, mz, mr] = m; let ox = lx - mx, oy = ly - my, oz = lz - mz; { const L = 1 / (hypot(ox, oy, oz) || 1); ox *= L; oy *= L; oz *= L; }
    for (let i = 0; i < adet; i++) {
      const w = r() * 2 - 1, a = r() * IKI, q = sqrt(1 - w * w); let dx = cos(a) * q + ox * 0.70, dy = w * 0.80 + oy * 0.55 + 0.12, dz = sin(a) * q + oz * 0.70, L = 1 / (hypot(dx, dy, dz) || 1); dx *= L; dy *= L; dz *= L;
      const b = boy * (0.70 + r() * 0.58) / 2, k = lr * (0.05 + 0.60 * r()) + b * 0.9, x = lx + dx * k, y = ly + dy * k, z = lz + dz * k;
      let ex = -dz, ez = dx; L = 1 / (hypot(ex, ez) || 1); if (L > 20) { ex = 1; ez = 0; L = 1; } ex *= L; ez *= L; const ux = -ez * dy, uy = ez * dx - ex * dz, uz = ex * dy, t = (r() - 0.5) * 2.5, c = cos(t) * b * 0.92, s = sin(t) * b * 0.92;
      let nx = (x - mx) / mr * 0.75 + (x - lx) / lr * 0.35, ny = (y - my) / mr * 0.75 + (y - ly) / lr * 0.35 + 0.30, nz = (z - mz) / mr * 0.75 + (z - lz) / lr * 0.35; L = 1 / (hypot(nx, ny, nz) || 1); nx *= L; ny *= L; nz *= L;
      const dis = hypot(x - mx, (y - my) * 1.1, z - mz) / mr, ao = 0.40 + 0.60 * yum(0.35, 1.15, dis * 0.72 + (y - my) / mr * 0.42 + 0.12), g = ao * (0.84 + r() * 0.34), sr = (r() - 0.5) * 0.16;
      ag.kart(i < adet * 0.40 ? 0 : i < adet * 0.66 ? 1 : i < adet * 0.88 ? 2 : 3, x, y, z, ex * c + ux * s, uy * s, ez * c + uz * s, dx * b, dy * b, dz * b, UV[kare], nx, ny, nz, ton[0] * g * (1 + sr), ton[1] * g, ton[2] * g * (1 - sr), sal * 0.5, sal, 0.30, 0.62);
    }
  }
  const ara = (a, b, t) => a + (b - a) * t;
  // Kıvrımlı dal noktaları
  function kivrim(a, b, r0, r1, n, sap, r, sark = 0, g = 1) {
    const N = [], ax = (r() - 0.5) * sap, ay = (r() - 0.5) * sap, az = (r() - 0.5) * sap, bx = (r() - 0.5) * sap, bz = (r() - 0.5) * sap;
    for (let i = 0; i <= n; i++) { const t = i / n, s = sin(t * PI), s2 = sin(t * IKI); N.push([ara(a[0], b[0], t) + ax * s + bx * s2, ara(a[1], b[1], t) + ay * s + sark * s, ara(a[2], b[2], t) + az * s + bz * s2, r0 + (r1 - r0) * pow(t, 0.8), g]); }
    return N;
  }
  // ---------- Ağaç: 0 ardıç, 1-2 ova kavağı. Gövde boyu 3 + cesit × 0,8; taç küresi R 1,7 (mermi kuralıyla aynı) ----------
  function uzakAgac(yap, x, y, z, cesit, r) {
    const H = 3 + cesit * 0.8 + r() * 0.9, g = 0.90 + r() * 0.24, R = 1.8 + r() * 0.8, ton = cesit ? [1.06 * g, 0.98 * g, 0.80 * g] : [1.0 * g, 0.95 * g, 0.84 * g], k = UV[cesit ? 0 : 1], yb = y + H * 0.50;
    cali1(yap, 0, x, yb, z, R, H * 0.78, k, 13, ton, r, 0.35); const t = r() * IKI; cali1(yap, 0, x + cos(t) * R * 0.42, yb - 0.1, z + sin(t) * R * 0.42, R * 0.8, H * 0.55, k, 7, ton, r, 0.35);
    yap.kart(0, x, y + H * 0.30, z, 0.20, 0, 0, 0, H * 0.36, 0, UV.duz, 0.3, 0.4, 0.8, 0.12, 0.10, 0.08, 10, 10, 0); yap.kart(0, x, y + H * 0.30, z, 0, 0, 0.20, 0, H * 0.36, 0, UV.duz, 0.8, 0.4, 0.3, 0.12, 0.10, 0.08, 10, 10, 0);
  }
  function agacYap(kabuk, yap, a, y0, r) {
    const H = 3 + a.cesit * 0.8, ardic = a.cesit === 0, cy = y0 + H + 0.5, R = 1.70, X = a.x, Z = a.z, don = r() * IKI, m = [X, cy, Z, R], L = [], n = ardic ? 9 : 10, ex0 = 0.92 + r() * 0.20, ez0 = 0.92 + r() * 0.20, ey0 = ardic ? 0.74 : 0.86 + r() * 0.16;
    for (let i = 0; i < n; i++) { const w = 0.80 - 1.36 * (i + 0.5) / n, t = don + i * 2.39996 + (r() - 0.5) * 0.5, q = sqrt(1 - w * w), d = R * (0.50 + r() * 0.16); L.push([X + cos(t) * q * d * ex0, cy + w * d * ey0 + (r() - 0.5) * 0.24, Z + sin(t) * q * d * ez0, 0.50 + r() * 0.14]); }
    const kb = ardic ? [1.05, 0.93, 0.82] : [1.12, 1.08, 1.02], cat = y0 + H * (ardic ? 0.30 : 0.42);
    {
      const ex = (r() - 0.5) * 0.34, ez = (r() - 0.5) * 0.34, ts = r() * 50;
      if (ardic) { for (let i = 0; i < 3; i++) {                    // birkaç gövdeli, burgulu
        const t = don + i / 3 * IKI, h = L[i + 4], N = kivrim([X + cos(t) * 0.13, y0 - 0.2, Z + sin(t) * 0.13], [ara(X, h[0], 0.5), cat + 0.85, ara(Z, h[2], 0.5)], 0.25, 0.13, 6, 0.24, r); boru(kabuk, 0, N, 7, kb, 0.5, ts + i * 7, 0.25); const s = N[6]; s[4] = 0.8; for (let k = i; k < n; k += 3) boru(kabuk, k < 6 ? 0 : 1, kivrim(s, L[k], 0.090, 0.022, 4, 0.34, r, 0, 0.7), 4, kb, 0, ts, 0, 2); } }
      else {
        const N = kivrim([X, y0 - 0.25, Z], [X + ex, cat, Z + ez], 0.40, 0.255, 6, 0.10, r); N[0][3] = 0.50; N[1][3] = 0.375; boru(kabuk, 0, N, 10, kb, 0.32, ts, 0.35, 1, 2.4);
        const s = N[6], g1 = kivrim(s, [X + ex + cos(don) * 0.34, cat + 1.1, Z + ez + sin(don) * 0.34], 0.215, 0.12, 4, 0.14, r, 0, 0.9), g3 = kivrim(s, [X + ex - cos(don) * 0.38, cat + 0.9, Z + ez - sin(don) * 0.38], 0.19, 0.11, 4, 0.14, r, 0, 0.9); boru(kabuk, 0, g1, 8, kb, 0.28, ts + 3); boru(kabuk, 0, g3, 8, kb, 0.28, ts + 5);
        L.forEach((q, k) => { const u1 = g1[k % 2 ? 4 : 3], u2 = g3[k % 2 ? 4 : 3], u = hypot(q[0] - u1[0], q[2] - u1[2]) < hypot(q[0] - u2[0], q[2] - u2[2]) ? u1 : u2; boru(kabuk, k < 7 ? 0 : 1, kivrim(u, q, 0.080, 0.020, 4, 0.34, r, 0.08, 0.72), 4, kb, 0, ts + k, 0, 2); });
      }
    }
    const tn = 0.92 + r() * 0.20, sr = (r() - 0.5) * 0.14, T1 = ardic ? [1.05, 1.0, 0.90] : [1.10, 1.02, 0.86], ton = [T1[0] * tn * (1 + sr), T1[1] * tn, T1[2] * tn * (1 - sr)];
    L.forEach(q => lob(yap, q, m, ardic ? 1 : 0, ardic ? 0.86 : 0.84, 27, r, ton)); lob(yap, [X, cy, Z, 0.7], m, ardic ? 1 : 0, 0.9, 14, r, ton);
  }
  // ---------- Kurumuş ağaç: güneşten ağarmış, burgulu ----------
  function kuruYap(kabuk, yap, a, r) {
    const X = a.x, Z = a.z, kb = [1.75, 1.66, 1.54], ts = r() * 90, don = a.yon || r() * IKI, N = kivrim([X, -0.25, Z], [X + cos(don) * 0.28, 2.05, Z + sin(don) * 0.28], 0.30, 0.12, 8, 0.20, r); N[0][3] = 0.31; N[1][3] = 0.25; for (let i = 2; i < 9; i++) N[i][3] *= 0.82; boru(kabuk, 0, N, 9, kb, 0.60, ts, 0.40, 1.6, 3.6);
    const kol = (s, yn, eg, uz, r0, d) => {
      const u = [s[0] + cos(yn) * cos(eg) * uz, s[1] + sin(eg) * uz, s[2] + sin(yn) * cos(eg) * uz], n = d > 1 ? 4 : 3, P = kivrim(s, u, r0, r0 * 0.32, n, uz * 0.34, r); boru(kabuk, d > 0 ? 0 : 1, P, d > 1 ? 6 : d > 0 ? 4 : 3, kb, d > 1 ? 0.4 : 0, ts, 0, 2);
      if (d > 0) for (let i = 0; i < 3; i++) { const q = P[max(1, min(n, floor(n * (0.45 + i * 0.28))))]; kol(q, yn + (r() - 0.5) * 2.2, eg + (r() - 0.35) * 0.9, uz * (0.45 + r() * 0.2), q[3] * 0.72, d - 1); }
      else { const b = 0.20 + r() * 0.13, q = P[n - 1]; let dx = u[0] - q[0], dy = u[1] - q[1], dz = u[2] - q[2], l = 1 / (hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l; let ex = -dz, ez = dx; l = 1 / (hypot(ex, ez) || 1); ex *= l; ez *= l; const a = r() * PI, c = cos(a) * b * 0.9, w = sin(a) * b * 0.9; yap.kart(1, u[0] + dx * b * 0.86, u[1] + dy * b * 0.86, u[2] + dz * b * 0.86, ex * c - ez * dy * w, (ez * dx - ex * dz) * w, ez * c + ex * dy * w, dx * b, dy * b, dz * b, UV[6], dx * 0.4, 0.8, dz * 0.4, 0.86, 0.82, 0.76, 10, 10.3); }
    };
    const s = N[8]; for (let i = 0; i < 3; i++) kol(s, don + i / 3 * IKI + r() * 0.6, 0.55 + r() * 0.5, 0.95 + r() * 0.25, 0.10, 2); [4, 6].forEach((k, i) => kol(N[k], don + 1.4 + i * 2.6 + r(), 0.35 + r() * 0.4, 0.75 + r() * 0.3, 0.075, 1));
  }
  // ---------- Dev kaktüs (saguaro): kaburgalı gövde, yukarı kıvrılan kollar ----------
  function kaburgali(ag, yap, N, kb, ren, diken) {
    const ilk = ag.s, n = kb * 2, m = N.length; let ox = 1, oy = 0, oz = 0, uz = 0;
    for (let i = 0; i < m; i++) {
      const a = N[max(0, i - 1)], b = N[min(m - 1, i + 1)], q = N[i]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], l = 1 / (hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l; let d = ox * tx + oy * ty + oz * tz; if (abs(d) > 0.95) { ox = 0; oy = 0; oz = 1; d = tz; } ox -= tx * d; oy -= ty * d; oz -= tz * d; l = 1 / (hypot(ox, oy, oz) || 1); ox *= l; oy *= l; oz *= l;
      const px = ty * oz - tz * oy, py = tz * ox - tx * oz, pz = tx * oy - ty * ox; if (i) uz += hypot(q[0] - N[i - 1][0], q[1] - N[i - 1][1], q[2] - N[i - 1][2]); const u = q[4] || 0;
      for (let k = 0; k <= n; k++) { const t = (k % n) / n * IKI, c = cos(t), s = sin(t), sr = k % 2; const nx = ox * c + px * s, ny = oy * c + py * s, nz = oz * c + pz * s, r = q[3] * (sr ? 1 : 0.84), g = (sr ? 1.03 : 0.78) * (q[5] ?? 1), kh = yum(0.1, 0.75, uz); let mx = nx + tx * u, my = ny + ty * u, mz = nz + tz * u; const L = 1 / hypot(mx, my, mz); ag.k(q[0] + nx * r, q[1] + ny * r, q[2] + nz * r, mx * L, my * L, mz * L, k * 0.05, uz, ren[0] * g * (1.10 - 0.10 * kh), ren[1] * g * (0.90 + 0.10 * kh), ren[2] * g * (0.80 + 0.20 * kh)); }
    }
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < n; k++) { const a = ilk + i * (n + 1) + k, b = a + n + 1; ag.uc(0, a, a + 1, b); ag.uc(0, a + 1, b + 1, b); }
    if (diken) for (let k = 1; k < n; k += 2) for (let i = 1; i < m - 1; i++) {      // kaburga sırtı boyunca diken perdesi
      const a = ilk + i * (n + 1) + k, b = a + n + 1, P = ag.p, Q = ag.n, d = 0.040, s = yap.s, u0 = (i * 0.37 + k * 0.13) % 0.5, du = 0.246 * 0.5; [[a, 0, u0], [b, 0, u0 + 0.5], [b, 1, u0 + 0.5], [a, 1, u0]].forEach(([v, dis, u]) => yap.k(P[v * 3] + Q[v * 3] * (d * dis - 0.002), P[v * 3 + 1] + Q[v * 3 + 1] * d * dis, P[v * 3 + 2] + Q[v * 3 + 2] * (d * dis - 0.002), Q[v * 3], Q[v * 3 + 1], Q[v * 3 + 2], UV.diken[0] + u * 0.246, dis ? UV.diken[3] : UV.diken[1], 1, 1, 1, 0));
      yap.uc(1, s, s + 1, s + 2); yap.uc(1, s, s + 2, s + 3);
    }
  }
  function kaktusYap(ag, yap, x, y, z, boy, r, kaba, dis = 1) {
    const kb = kaba ? 7 : 16, R = 0.265 * dis, ren = [1.0 + r() * 0.16, 1.0 + r() * 0.10, 0.94 + r() * 0.12], h = boy, ey = (r() - 0.5) * 0.06, don = r() * IKI, uc4 = kaba ? [[0.55, 0.86, 0.7], [0.92, 0.42, 1.8], [1, 0.02, 4]] : [[0.40, 0.93, 0.45], [0.72, 0.72, 1.0], [0.92, 0.42, 1.9], [1, 0.03, 4]];
    const tepe = (P, dx, dy, dz, rr) => { const s = P[P.length - 1]; uc4.forEach(([t, k, u]) => P.push([s[0] + dx * rr * t, s[1] + dy * rr * t, s[2] + dz * rr * t, rr * k, u])); return P; };
    const G = [], n = kaba ? 4 : 7; for (let i = 0; i <= n; i++) { const t = i / n; G.push([x + ey * t, y - 0.15 + (h - R + 0.15) * t, z, R * (0.90 + 0.18 * sin(t * PI * 0.9)), 0, i === 0 ? 0.7 : 1]); } kaburgali(ag, yap, tepe(G, 0, 1, 0, G[n][3]), kb, ren, !kaba);
    const kol = kaba ? (r() < 0.10 ? 0 : 1 + floor(r() * 2.7)) : 2 + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < kol; i++) { const t = don + i / max(1, kol) * IKI + (r() - 0.5) * 0.5, cx = cos(t), cz = sin(t), b = y + h * (0.36 + r() * 0.16), rr = R * (0.46 + r() * 0.1), D = R + (kaba ? rr * 1.7 : 0.13), us = h * (0.18 + r() * 0.20); const P = [], dn = kaba ? 3 : 6, x0 = R * 0.62; for (let q = 0; q <= dn; q++) { const f = q / dn * PI / 2, d = x0 + (D - x0) * sin(f); P.push([x + cx * d, b + rr * 1.9 * (1 - cos(f)), z + cz * d, rr * (0.74 + 0.26 * sin(f))]); } P.push([x + cx * D, b + rr * 2 + us * 0.5, z + cz * D, rr * 1.03], [x + cx * D, b + rr * 2 + us, z + cz * D, rr * 0.98]); kaburgali(ag, yap, tepe(P, 0, 1, 0, rr), kaba ? 4 : 10, ren, !kaba); }
  }
  // Frenk inciri: yassı tabakalar (gövdeye çarpılmaz, alçak süs)
  function frenkYap(ag, yap, x, z, r) {
    const tab = (px, py, pz, yn, eg, b, d) => {
      const S = 7, M = 4, ilk = ag.s, cy = cos(yn), sy = sin(yn), ce = cos(eg), se = sin(eg), g = 0.86 + r() * 0.28; for (let i = 0; i <= M; i++) for (let k = 0; k <= S; k++) {
        const f = i / M * PI, t = k / S * IKI, a = sin(f) * cos(t) * b * 0.80, q = (1 - cos(f)) * b, e = sin(f) * sin(t) * b * 0.16, nx0 = sin(f) * cos(t) * 0.35, ny0 = -cos(f) * 0.35, nz0 = sin(f) * sin(t) * 1.6, Y = q * ce - e * se, W = q * se + e * ce, NY = ny0 * ce - nz0 * se, NW = ny0 * se + nz0 * ce, L = 1 / (hypot(nx0, NY, NW) || 1);
        ag.k(px + a * cy - W * sy, py + Y, pz + a * sy + W * cy, (nx0 * cy - NW * sy) * L, NY * L, (nx0 * sy + NW * cy) * L, a, q, 1.12 * g, 1.10 * g, 0.98 * g); }
      for (let i = 0; i < M; i++) for (let k = 0; k < S; k++) { const a = ilk + i * (S + 1) + k, c = a + S + 1; ag.uc(1, a, c, a + 1); ag.uc(1, a + 1, c, c + 1); }
      if (d > 0) { const m = 1 + (r() < 0.65 ? 1 : 0); for (let i = 0; i < m; i++) { const t = (i ? -1 : 1) * (0.2 + r() * 0.6), u = sin(t) * b * 0.78, v = b + cos(t) * b * 0.92; tab(px + u * cy - v * se * sy, py + v * ce, pz + u * sy + v * se * cy, yn + (r() - 0.5) * 1.2, eg + (r() - 0.5) * 0.7, b * (0.78 + r() * 0.16), d - 1); } }
    };
    for (let i = 0; i < 3; i++) { const t = i / 3 * IKI + r(); tab(x + cos(t) * 0.13, -0.03, z + sin(t) * 0.13, r() * IKI, (r() - 0.5) * 0.7, 0.085 + r() * 0.03, r() < 0.5 ? 2 : 1); }
  }
  // Avize ağacı (yuka): sivri yapraklı rozet
  function yukaYap(yap, x, y, z, b, r) {
    const n = 46; for (let i = 0; i < n; i++) { const t = i * 2.39996, eg = 0.12 + 1.25 * pow(i / n, 0.8), l = b * (0.78 + r() * 0.4), g = 0.020 * b / 0.45, ce = cos(eg), se = sin(eg), c = cos(t), s = sin(t), a = yap.s, k = 0.72 + 0.5 * (i / n) + r() * 0.15, uv = UV.duz, ren = [0.215 * k, 0.225 * k, 0.130 * k]; yap.k(x - s * g + c * 0.03, y, z + c * g + s * 0.03, c * 0.4, 0.8, s * 0.4, uv[0], uv[1], ren[0] * 0.6, ren[1] * 0.6, ren[2] * 0.6, 0); yap.k(x + s * g + c * 0.03, y, z - c * g + s * 0.03, c * 0.4, 0.8, s * 0.4, uv[0], uv[1], ren[0] * 0.6, ren[1] * 0.6, ren[2] * 0.6, 0); yap.k(x + c * ce * l, y + se * l, z + s * ce * l, c * 0.4, 0.8, s * 0.4, uv[0], uv[1], ren[0] * 1.35, ren[1] * 1.3, ren[2] * 1.2, 0.15); yap.uc(i % 3 ? 0 : 1, a, a + 1, a + 2); }
  }
  // Yerden çıkan öbek (ot, adaçayı): çapraz kartlar
  function obek(yap, kv, x, y, z, en, boy, kare, adet, ren, r, sal = 1) {
    const t0 = r() * PI; for (let i = 0; i < adet; i++) { const t = t0 + i / adet * PI + (r() - 0.5) * 0.4, c = cos(t), s = sin(t), b = boy * (0.82 + r() * 0.36), e = en * (0.85 + r() * 0.3) / 2, yt = (r() - 0.5) * 0.5, kx = -s * yt * b * 0.5, kz = c * yt * b * 0.5, d = (r() - 0.5) * en * 0.35, g = 0.86 + r() * 0.28, ii = i / adet; yap.kart(ii < 0.5 ? kv : min(3, kv + 1), x - s * d + kx, y + b / 2 - 0.02, z + c * d + kz, c * e, 0, s * e, kx, b / 2, kz, kare, -s * 0.25, 0.92, c * 0.25, ren[0] * g, ren[1] * g, ren[2] * g, 0, sal * boy, 0.25); }
  }
  // Çalı: dipten dört bir yana açılan dal demetleri (her yönden dolgun görünür)
  function cali1(yap, kv, x, y, z, R, H, kare, adet, ren, r, sal = 0.3) {
    const t0 = r() * IKI; for (let i = 0; i < adet; i++) {
      const t = t0 + i * 2.39996 + (r() - 0.5) * 0.4, eg = 0.28 + 1.15 * ((i * 0.618 + 0.2) % 1), ce = cos(eg), se = sin(eg), L = (0.84 + r() * 0.32) / sqrt(ce * ce / (R * R) + se * se / (H * H)), dx = cos(t) * ce, dz = sin(t) * ce, b = L / 2, a = (r() - 0.5) * 1.4, w = L * 0.50, c = cos(a) * w, s = sin(a) * w, ex = -sin(t), ez = cos(t), g = 0.80 + r() * 0.36; let nx = dx * 0.55, ny = se * 0.5 + 0.62, nz = dz * 0.55; const M = 1 / hypot(nx, ny, nz);
      yap.kart(i / adet < 0.6 ? kv : min(3, kv + 1), x + dx * b * 0.94, y + se * b * 0.94, z + dz * b * 0.94, ex * c - ez * se * s, (ez * dx - ex * dz) * s, ez * c + ex * se * s, dx * b, se * b, dz * b, kare, nx * M, ny * M, nz * M, ren[0] * g, ren[1] * g, ren[2] * g, 0, sal * H, 0.25, 0.50);
    }
  }
  // ---------- Kumtaşı kayası: kesik yüzlü, yatay katmanlı ----------
  function kayaYap(ag, x0, y0, z0, r, h, tohum, S, M, ren, olc, ez = 0.86, kv = 0) {
    const rr = Sekil.rastgele(tohum), KS = [], yn = rr() * IKI, cy = cos(yn), sy = sin(yn), P = [], kt = rr() * 40; for (let i = 0; i < 7; i++) { const a = i < 1 ? 0 : (i + rr() * 0.7) / 6 * IKI, u = i < 1 ? 0.97 : (rr() - 0.30) * 0.7, q = sqrt(1 - u * u); KS.push([cos(a) * q, u, sin(a) * q, i < 1 ? 0.70 + rr() * 0.14 : 0.78 + rr() * 0.16]); }
    for (let m = 0; m <= M; m++) { const f = -0.95 + m / M * (PI / 2 + 0.95), sat = []; for (let s = 0; s <= S; s++) {
      const t = (s % S) / S * IKI, nx = cos(t) * cos(f), ny = sin(f), nz = sin(t) * cos(f), k = pow(pow(abs(nx), 3) + pow(abs(ny), 3) + pow(abs(nz), 3), -1 / 3); let px = nx * k, py = ny * k, pz = nz * k;
      for (const c of KS) { const d = px * c[0] + py * c[1] + pz * c[2] - c[3]; if (d > 0) { px -= c[0] * d * 0.94; py -= c[1] * d * 0.94; pz -= c[2] * d * 0.94; } }
      const bn = S > 8 ? g2(py * 3.4 + kt, kt * 1.7) : 0.5, oy = 0.17 * yum(0.52, 0.78, bn), g = 1 - oy + (Sekil.fbm(px * 1.9 + tohum, py * 1.9, pz * 1.9, 3) - 0.5) * 0.30; px *= g; pz *= g; py *= 1 + (Sekil.gurultu(px * 2.6, py * 2.6 + tohum, pz * 2.6) - 0.5) * 0.10;
      const wx = px * r, wz = pz * r * ez, Y = h * (0.40 + 0.64 * py); sat.push([x0 + wx * cy - wz * sy, y0 + Y, z0 + wx * sy + wz * cy, -(s / S) * IKI * r * olc, Y * olc, (0.60 + 0.40 * yum(-0.02, 0.5 * h, Y)) * (1 - oy * 1.6)]);
    } P.push(sat); }
    serit(ag, P, S, ren, [olc, 0], kv);
  }
  // ---------- Mesa ----------
  function mesaYap(ag, m) {
    const { x: X, z: Z, rx, rz, h: H, yon, t, S, tunel } = m, y0 = arazi(X, Z) * (tunel ? 0 : 0.6), cy = cos(yon), sy = sin(yon), ol = 1 / (tunel ? 12 : 46), dar = m.R < 24, Q = [];
    for (let j = 0; j <= S; j++) { const a = (j % S) / S * IKI, c = cos(a), s = sin(a), n = 2.7; let R = pow(pow(abs(c / rx), n) + pow(abs(s / rz), n), -1 / n); R *= 0.80 + 0.46 * f2(c * 1.25 + t * 7.1, s * 1.25 + t * 3.3, 3); const k = R / 15, ol1 = 1 - abs(2 * f2(c * k + t * 5.7, s * k + t, 2) - 1), kb = f2(c * 2.2 + t, s * 2.2 + t * 9, 2); Q.push({ a, c, s, R, ol: yum(0.55, 0.98, ol1), kb, tl: 0.72 + 0.56 * f2(c * k * 0.8 + t * 2, s * k * 0.8, 2), ry: g2(c * 5 + t, s * 5) - 0.5 }); }
    const et = tunel ? 0.16 : dar ? 0.34 : 0.42, us = tunel ? 0.30 : 0.62;
    const nk = (q, ro, of, y, derin, ao, ky = 0) => { const r = q.R * ro * (1 - derin * q.ol * (dar ? 1.6 : 1)) + of * H * us * q.tl; let wx = q.c * r, wz = q.s * r, x = X + wx * cy - wz * sy, z = Z + wx * sy + wz * cy, Y = y0 + H * (y + ky * (q.kb - 0.5) + (y > 0.8 ? q.ry * 0.035 : 0)); if (tunel && abs(z + 78) < 9 && Y < 9.5 && (x - X) * tunel < 0) x = tunel * 405.6; return [x, Y, z, -q.a * q.R * ol, Y * ol, ao * (1 - 0.45 * q.ol * (derin > 0 ? 1 : 0.25))]; };
    const sat = (...L) => { const P = L.map(l => Q.map(q => nk(q, ...l))); serit(ag, P, S, [1, 1, 1], [ol, 1]); };
    sat([1, 1.42, -16 / H, 0, 0.95], [1, 1.0, 0, 0, 0.95], [1, 0.62, et * 0.24, 0, 0.92, 0.02], [1, 0.34, et * 0.50, 0, 0.90, 0.04], [1, 0.13, et * 0.78, 0, 0.86, 0.06], [1.015, 0, et, 0.03, 0.78, 0.08]);
    if (tunel) { sat([1.015, 0, et, 0.03, 0.75, 0.08], [0.95, 0, 0.30, 0.16, 0.95, 0.10], [0.86, 0, 0.44, 0.16, 1, 0.16]); sat([0.86, 0, 0.44, 0.16, 0.9, 0.16], [0.82, 0, 0.46, 0.14, 0.8, 0.17], [0.72, 0, 0.62, 0.18, 0.95, 0.24], [0.60, 0, 0.74, 0.16, 1, 0.28]); sat([0.60, 0, 0.74, 0.16, 0.9, 0.28], [0.55, 0, 0.76, 0.12, 0.85, 0.28], [0.44, 0, 0.90, 0.16, 1, 0.3], [0.26, 0, 0.99, 0.1, 1, 0.24], [0, 0, 1.03, 0, 1, 0]); return; }
    sat([1.0, 0, et - 0.01, 0.07, 0.72, 0.08], [0.985, 0, et + 0.12, 0.11, 0.92, 0.04], [0.97, 0, et + 0.26, 0.12, 1, 0.02], [0.955, 0, 0.80, 0.10, 1], [0.95, 0, 0.855, 0.07, 0.96]);
    sat([0.95, 0, 0.855, 0.07, 1], [0.895, 0, 0.868, 0.05, 0.86]); sat([0.895, 0, 0.868, 0.05, 0.78], [0.885, 0, 0.93, 0.07, 0.96], [0.878, 0, 0.99, 0.06, 1]); sat([0.878, 0, 0.99, 0.06, 1], [0.80, 0, 1.004, 0.03, 1], [0.42, 0, 1.012, 0, 1], [0.0, 0, 1.016, 0, 1]);
  }

  // =============================================================
  // 8) KURULUM
  // =============================================================
  const parca = [];          // kademe ayarlanacak ağlar
  const yakinlik = [], KK = [];   // [ağ, yerler]: yakında örneği yoksa yakın gölgeye girmez
  let KD = 2;                // çizilen kademe: 0 düşük … 3 ultra
  let zeminAg = null, mesaAg = null, zeminM = null, kayaM = null, yapM = null;
  function ekle(geo, mat, ad, golge) {      // mat: malzemenin adı (dokular pişince MAT'tan atanır)
    const m = new T.Mesh(geo); m.userData.mat = mat; m.name = 'doga-' + ad; m.castShadow = !!golge; m.receiveShadow = true; if (golge) { m.onBeforeShadow = (a, b, c, k, g) => g.setDrawRange(0, k.right < 40 && m.userData.uzakta ? 0 : g.userData.kademe[min(KD, golge[k.right > 40 ? 1 : 0])]); m.onAfterShadow = (a, b, c, k, g) => g.setDrawRange(0, g.userData.kademe[KD]); } m.matrixAutoUpdate = false; if (geo.userData.kademe) parca.push(m); grup.add(m); return m;
  }
  const sure = (ad, f) => { const t = performance.now(), s = f(); olcum[ad] = +(performance.now() - t).toFixed(1); return s; };

  function zeminKur() {
    const N = 432, A = 95, D = [0]; { let a = 2.2; while (D[D.length - 1] < 2330) { D.push(D[D.length - 1] + a); a *= 1.085; } } const M = D.length, vs = N * M, ic = 9, vt = vs + (ic + 1) * (ic + 1), P = new Float32Array(vt * 3), NR = new Float32Array(vt * 3), E = new Float32Array(vt * 4), I = new Uint32Array((N * (M - 1) + ic * ic) * 6); let o = 0;
    for (let i = 0; i < M; i++) { const d = D[i], bl = yum(50, 520, d), Rk = A + d; for (let j = 0; j < N; j++) {
      const k = floor(j / (N / 4)), t = Math.tan(((j % (N / 4)) / (N / 4) - 0.5) * PI / 2); let ux = k === 0 ? 1 : k === 1 ? -t : k === 2 ? -1 : t, uz = k === 0 ? t : k === 1 ? 1 : k === 2 ? -t : -1; const L = hypot(ux, uz), s = 1 + (1 / L - 1) * bl; const x = ux * s * Rk, z = uz * s * Rk; P[o++] = x; P[o++] = i === 0 ? 0 : arazi(x, z); P[o++] = z; } }
    // normaller ve öznitelikler
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) {
      const a = i * N + j, l = i * N + (j + N - 1) % N, r = i * N + (j + 1) % N, u = min(M - 1, i + 1) * N + j, d = max(0, i - 1) * N + j, ax = P[r * 3] - P[l * 3], ay = P[r * 3 + 1] - P[l * 3 + 1], az = P[r * 3 + 2] - P[l * 3 + 2], bx = P[u * 3] - P[d * 3], by = P[u * 3 + 1] - P[d * 3 + 1], bz = P[u * 3 + 2] - P[d * 3 + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const L = 1 / (hypot(nx, ny, nz) || 1) * (ny < 0 ? -1 : 1); nx *= L; ny *= L; nz *= L; if (i === 0) { nx = nz = 0; ny = 1; } NR[a * 3] = nx; NR[a * 3 + 1] = ny; NR[a * 3 + 2] = nz;
      const x = P[a * 3], z = P[a * 3 + 2], R = hypot(x, z); E[a * 4] = max(yum(0.10, 0.36, 1 - ny) * 0.9, yum(760, 1500, R) * 0.5); E[a * 4 + 1] = z > 60 && abs(x) < 1000 ? 1 - yum(7, 14, abs(z - dereZ(x))) : 0;
    }
    let q = 0; for (let i = 0; i < M - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N, c = a + N, d = b + N; I[q++] = a; I[q++] = b; I[q++] = c; I[q++] = b; I[q++] = d; I[q++] = c; }
    { const a = P, i0 = I[0] * 3, i1 = I[1] * 3, i2 = I[2] * 3; const ny = (a[i1 + 2] - a[i0 + 2]) * (a[i2] - a[i0]) - (a[i1] - a[i0]) * (a[i2 + 2] - a[i0 + 2]); if (ny < 0) for (let k = 0; k < q; k += 3) { const s = I[k]; I[k] = I[k + 1]; I[k + 1] = s; } }
    for (let i = 0; i <= ic; i++) for (let j = 0; j <= ic; j++) { const a = vs + i * (ic + 1) + j; P[a * 3] = (j / ic * 2 - 1) * 96.5; P[a * 3 + 2] = (i / ic * 2 - 1) * 96.5; NR[a * 3 + 1] = 1; }
    for (let i = 0; i < ic; i++) for (let j = 0; j < ic; j++) { const a = vs + i * (ic + 1) + j, b = a + ic + 1; I[q++] = a; I[q++] = b; I[q++] = a + 1; I[q++] = a + 1; I[q++] = b; I[q++] = b + 1; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(NR, 3)); g.setAttribute('aArazi', new T.BufferAttribute(E, 4)); g.setIndex(new T.BufferAttribute(I, 1)); zeminAg = ekle(g, 'zemin', 'zemin', false); zeminAg.renderOrder = 1;
  }
  function mesaKur() {
    const ag = new Ag(3); MESA.forEach(m => mesaYap(ag, m)); const r = Sekil.rastgele(909);
    // tünel ağızları: ahşap çerçeve + karanlık
    [1, -1].forEach(s => { const x = s * 404.9, ah = [0.16, 0.10, 0.06], ek = [0.08, 0]; kutuKoy(ag, x + s * 0.55, 2.9, RAYZ, 0.1, 5.8, 5.4, [0, 0, 0], ek); [-1, 1].forEach(k => kutuKoy(ag, x - s * 0.3, 3, RAYZ + k * 2.95, 0.9, 6.2, 0.6, ah, ek)); kutuKoy(ag, x - s * 0.35, 6.3, RAYZ, 1.0, 0.7, 7.4, ah, ek); kutuKoy(ag, x - s * 0.1, 7.0, RAYZ, 0.6, 0.5, 6.4, ah, ek); });
    // dışarıdaki kayalar (gölgesiz)
    for (let i = 0; i < 120; i++) { const a = r() * IKI, R = 150 + 330 * pow(r(), 1.3), x = cos(a) * R, z = sin(a) * R; if (abs(z + 80) < 22 || trafik(x, z) > 0.5 || abs(z - dereZ(x)) < 6) continue; const b = 0.5 + 2.6 * pow(r(), 3), kr = 0.75 + r() * 0.4; kayaYap(ag, x, arazi(x, z) - b * 0.12, z, b, b * (0.7 + r() * 0.7), 700 + i, 9, 4, [0.92 * kr, 0.60 * kr, 0.42 * kr], 0.33 / max(0.6, b * 0.6)); }
    mesaAg = ekle(ag.geo('aKaya'), 'kaya', 'mesa', false);
  }
  function kasabaKur() {
    const r = Sekil.rastgele(1881), kaya = new Ag(3), KB = [0, 1, 2, 3].map(() => new Ag()), etli = new Ag(), Y = [0, 1, 2, 3].map(() => new Ag(1)), ceyrek = (x, z) => (x > 0 ? 1 : 0) + (z > 0 ? 2 : 0), bol = (x, z) => Y[ceyrek(x, z)];
    const KUM = [[0.90, 0.69, 0.52], [0.86, 0.60, 0.44], [0.90, 0.76, 0.61]], ot1 = [1.05, 0.98, 0.88], ot2 = [0.96, 0.92, 0.85], ada = [1.08, 1.03, 0.90];
    // K.icerde yalnız duvarı bilir; binaların İÇİ de boş değil (halıda, tahta döşemede ot bitmesin)
    const evde = (x, z, p) => K.icBina(x, z) || K.icBina(x + p, z) || K.icBina(x - p, z) || K.icBina(x, z + p) || K.icBina(x, z - p);
    const bosMu = (x, z, p = 0.06) => !K.icerde(x, z, p) && !evde(x, z, p) && trafik(x, z) < 0.45;
    // küçük ot öbeği (≤ 0,45 m)
    const tutam = (x, z, kv = 1, b = 1) => { if (!bosMu(x, z)) return; const k = r(), g = bol(x, z); if (k < 0.55) obek(g, kv, x, 0, z, (0.36 + r() * 0.26) * b, (0.18 + r() * 0.16) * b, UV[4], 3, ot2, r, 0.7); else if (k < 0.86) obek(g, kv, x, 0, z, (0.34 + r() * 0.22) * b, (0.30 + r() * 0.15) * b, UV[3], 3, ot1, r, 0.9); else cali1(g, kv, x, 0, z, (0.22 + r() * 0.12) * b, (0.24 + r() * 0.14) * b, UV[2], 6, ada, r); };
    const cakil = (x, z, b) => { if (K.icerde(x, z, 0.05) || evde(x, z, 0.05)) return; const g = 0.45 + r() * 0.5, k = KUM[floor(r() * 3)]; kayaYap(kaya, x, -b * 0.15, z, b, b * (0.7 + r() * 0.6), floor(r() * 9999), 5, 2, [k[0] * g, k[1] * g, k[2] * g], 0.25, 0.86, 1); };
    K.susler.forEach((s, i) => {
      if (s.tur === 'ot' && K.icBina(s.x, s.z)) return;
      if (s.tur === 'agac') { agacYap(KB[ceyrek(s.x, s.z)], bol(s.x, s.z), s, 0, r); for (let k = 0; k < 7; k++) { const t = r() * IKI, d = 0.5 + r() * 1.3; tutam(s.x + cos(t) * d, s.z + sin(t) * d); } }
      else if (s.tur === 'kuruAgac') { kuruYap(KB[ceyrek(s.x, s.z)], bol(s.x, s.z), s, r); for (let k = 0; k < 5; k++) { const t = r() * IKI, d = 0.42 + r() * 0.5; tutam(s.x + cos(t) * d, s.z + sin(t) * d); } }
      else if (s.tur === 'kaya') { const k = KUM[s.cesit % 3], g = 0.92 + r() * 0.16; kayaYap(kaya, s.x, -0.02, s.z, 0.60, 0.74 + r() * 0.12, 100 + i, 22, 10, [k[0] * g, k[1] * g, k[2] * g], 0.36, 0.9); for (let q = 0; q < 9; q++) { const t = r() * IKI, d = 0.66 + r() * 0.35; if (q < 5) tutam(s.x + cos(t) * d, s.z + sin(t) * d); else cakil(s.x + cos(t) * (d + 0.1), s.z + sin(t) * (d + 0.1), 0.035 + r() * 0.06); } }
      else if (s.tur === 'ot') { const g = bol(s.x, s.z), b = 0.50 + r() * 0.16; if (s.cesit === 0) cali1(g, 0, s.x, 0, s.z, b * 0.85, b, UV[2], 12, ada, r); else if (s.cesit === 1) obek(g, 0, s.x, 0, s.z, b * 1.1, b * 1.05, UV[3], 8, ot1, r, 1); else { if (r() < 0.4) obek(g, 0, s.x, 0, s.z, b * 1.4, b * 0.95, UV.cicek, 5, ada, r, 0.3); cali1(g, 0, s.x, 0, s.z, b * 0.72, b * 0.8, UV[2], 9, ada, r); obek(g, 1, s.x + 0.25, 0, s.z - 0.12, 0.45, 0.3, UV[4], 3, ot2, r, 0.7); } }
    });
    KK.length = 0; K.engeller.forEach(s => { if (s.tur === 'kaktus') { KK.push(s); kaktusYap(etli, bol(s.x, s.z), s.x, 0, s.z, 2.42 + r() * 0.22, r, 0); for (let k = 0; k < 6; k++) { const t = r() * IKI, d = 0.55 + r() * 0.3; tutam(s.x + cos(t) * d, s.z + sin(t) * d); } } });
    // duvar dipleri
    K.binalar.forEach(b => {
      if (b.tur === 'kule') { for (let i = 0; i < 18; i++) { const t = r() * IKI, d = 2.6 + r() * 1.4; tutam(b.x + cos(t) * d, b.z + sin(t) * d); } return; }
      const g = b.g / 2, d = b.d / 2, cevre = 2 * (b.g + b.d), n = floor(cevre * 1.7); for (let i = 0; i < n; i++) {
        let s = r() * cevre, u, w; const o = 0.16 + r() * r() * 0.55; if (s < b.g) { u = s - g; w = -d - o; if (abs(u) < 1.5) continue; } else if ((s -= b.g) < b.g) { u = s - g; w = d + o; if (abs(u) < 1.7) continue; } else if ((s -= b.g) < b.d) { u = -g - o; w = s - d; } else { s -= b.d; u = g + o; w = s - d; }
        const p = K.dunya(b, u, w); if (abs(p.z) < 11.9 && abs(p.x) < 92) continue; if (g2(p.x * 0.5, p.z * 0.5) < 0.38) continue; tutam(p.x, p.z, i % 3 ? 1 : 2, 0.9); if (r() < 0.10) cakil(p.x + (r() - 0.5) * 0.5, p.z + (r() - 0.5) * 0.5, 0.02 + r() * 0.045);
      }
    });
    // çit dipleri
    K.alanlar.forEach(q => { const X = q.g / 2, W = q.d / 2, c = 2 * (q.g + q.d); for (let i = 0; i < c * 1.6; i++) { let s = r() * c, x, z; if (s < q.g) { x = s - X; z = -W; if (abs(x) < 2.4) continue; } else if ((s -= q.g) < q.g) { x = s - X; z = W; } else if ((s -= q.g) < q.d) { x = -X; z = s - W; } else { s -= q.d; x = X; z = s - W; } tutam(q.x + x + (r() - 0.5) * 0.5, q.z + z + (r() - 0.5) * 0.5); } });
    for (let x = -99; x <= 99; x += 22) for (let i = 0; i < 5; i++) { const t = r() * IKI, X = x + cos(t) * 0.38, W = -88.5 + sin(t) * 0.38; obek(bol(X, W), 1, X, 0, W, 0.45, 0.26 + r() * 0.2, UV[r() < 0.5 ? 3 : 4], 3, ot1, r, 0.8); }
    // boş arsalarda küme küme ot, alçak çalı, taş, yuka, frenk inciri (hiçbiri insanı saklayacak boyda değil)
    for (let i = 0, k = 0; i < 6000 && k < 880; i++) { const x = (r() - 0.5) * 183, z = (r() - 0.5) * 183; if (abs(z) < 13 || g2(x * 0.075 + 40, z * 0.075) * 0.7 + g2(x * 0.31, z * 0.31) * 0.3 < 0.49 || !bosMu(x, z, 0.3)) continue; k++; tutam(x, z, k % 3 ? 1 : 2, 0.85 + r() * 0.3); if (r() < 0.6) tutam(x + (r() - 0.5) * 1.2, z + (r() - 0.5) * 1.2, 2); }
    for (let i = 0, k = 0; i < 1500 && k < 165; i++) { const x = (r() - 0.5) * 182, z = (r() - 0.5) * 182; if (abs(z) < 26 || !bosMu(x, z, 0.5) || krOku(x, z, 0) > 0.15) continue; k++; const b = 0.36 + r() * 0.16; cali1(bol(x, z), k % 2, x, 0, z, b * (0.75 + r() * 0.3), b, UV[2], 9, ada, r); }
    for (let i = 0, k = 0; i < 600 && k < 110; i++) { const x = (r() - 0.5) * 182, z = (r() - 0.5) * 182; if (abs(z) < 9 || trafik(x, z) > 0.6) continue; k++; cakil(x, z, 0.02 + 0.06 * r() * r()); }
    for (let i = 0, k = 0; i < 400 && k < 18; i++) { const x = (r() - 0.5) * 178, z = (r() - 0.5) * 178; if (abs(z) < 27 || !bosMu(x, z, 0.8) || krOku(x, z, 0) > 0.1) continue; k++; yukaYap(bol(x, z), x, 0, z, 0.40 + r() * 0.12, r); }
    for (let i = 0, k = 0; i < 400 && k < 9; i++) { const x = (r() - 0.5) * 178, z = (r() - 0.5) * 178; if (abs(z) < 27 || !bosMu(x, z, 0.9) || krOku(x, z, 0) > 0.1) continue; k++; KK.push({ x, z }); frenkYap(etli, null, x, z, r); }
    // kasabanın hemen dışındaki dev kaktüsler de gölge düşürür
    for (let i = 0, k = 0; i < 60 && k < 7; i++) { const a = r() * IKI, R = 116 + r() * 34, x = cos(a) * R * 1.15, z = sin(a) * R; if (abs(z + 80) < 14 || trafik(x, z) > 0.4 || abs(z - dereZ(x)) < 16 || max(abs(x), abs(z)) < 98) continue; k++; KK.push({ x, z }); kaktusYap(etli, null, x, arazi(x, z), z, 4 + r() * 2.4, r, 1, 1.35); }
    KB.forEach((g, i) => ekle(g.geo(), 'kabuk', 'kabuk' + i, [1, 0])); yakinlik.push([ekle(kaya.geo('aKaya'), 'kaya', 'kaya', [1, 0]), K.susler.filter(q => q.tur === 'kaya')], [ekle(etli.geo(), 'kaktus', 'kaktus', [1, 0]), KK]); Y.forEach((g, i) => ekle(g.geo('aSal'), 'yaprak', 'bitki' + i, [2, 1]));
  }
  function disariKur() {
    const r = Sekil.rastgele(3107), D = [0, 1, 2, 3, 4, 5].map(() => new Ag(1)), F = [0, 1, 2].map(() => new Ag(1)), etli = new Ag(), aci = (x, z) => ((Math.atan2(z, x) / IKI + 1) % 1), dil = (x, z) => { const a = aci(x, z); return hypot(x, z) < 172 ? D[floor(a * 6) % 6] : F[floor(a * 3) % 3]; };
    // adaçayı, katran çalısı ve ot: kasabaya yakın sık, uzaklaştıkça seyrek
    for (let i = 0, k = 0; i < 26000 && k < 6800; i++) {
      const yk = i % 5 < 2, a = r() * IKI, R = yk ? 96 + 76 * r() : 150 + 340 * pow(r(), 1.25), kare = 1 / max(abs(cos(a)), abs(sin(a))), kr = 1 + (kare - 1) * (1 - yum(100, 330, R)), x = cos(a) * R * kr, z = sin(a) * R * kr; if (max(abs(x), abs(z)) < 93) continue;
      if (g2(x / 27, z / 27) * 0.6 + g2(x / 7.5, z / 7.5) * 0.4 < 0.45 || abs(z + 78) < 4.5 || trafik(x, z) > 0.4) continue; const dr = abs(z - dereZ(x)); if (dr < 9) continue; k++;
      const uz = hypot(x, z) > 172, g = dil(x, z), y = arazi(x, z) - 0.03, b = (0.40 + r() * 0.42) * (uz ? 1.35 : 1), t = r(), kv = k % 5 < 2 ? 0 : k % 5 < 4 ? 1 : 2, s = 0.80 + r() * 0.32;
      if (t < 0.48) { const R = [1.08 * s, 1.03 * s, 0.90 * s]; if (uz) obek(g, kv, x, y, z, b * 1.9, b, UV[2], 2, R, r, 0.3); else cali1(g, kv, x, y, z, b * 0.9, b, UV[2], 7, R, r); } else if (t < 0.58) { const q = 1.4 + r() * 0.8, R = [1.10 * s, 1.02 * s, 0.76 * s]; if (uz) obek(g, kv, x, y, z, b * 2.0 * q, b * q, UV[2], 2, [0.72 * s, 0.70 * s, 0.52 * s], r, 0.4); else cali1(g, kv, x, y, z, b * 0.95 * q, b * q, UV[1], 11, R, r, 0.4); }
      else if (t < 0.92) obek(g, kv, x, y, z, b * 1.3, b * 0.85, UV[t < 0.76 ? 4 : 3], uz ? 2 : 3, [1.0 * s, 0.94 * s, 0.84 * s], r, 0.7); else if (t < 0.95) obek(g, kv, x, y, z, b * 1.4, b * 0.9, UV.cicek, 2, [s, s * 0.96, s * 0.9], r, 0.3); else if (!uz) yukaYap(g, x, y, z, 0.5, r); else obek(g, kv, x, y, z, b * 1.6, b * 1.2, UV[6], 2, [s, s, s], r, 0.2);
    }
    // dere boyunda kavaklar, dışarıda ardıçlar
    for (let i = 0; i < 44; i++) { const x = -430 + i * 20 + (r() - 0.5) * 16, s = r() < 0.5 ? -1 : 1, z = dereZ(x) + s * (15 + r() * 9); if (abs(x - izX(z)) < 7 || max(abs(x), z) < 97) continue; uzakAgac(dil(x, z), x, arazi(x, z) - 0.15, z, r() < 0.7 ? 2 : 1, r); }
    for (let i = 0; i < 40; i++) { const a = r() * IKI, R = 135 + r() * 260, x = cos(a) * R, z = sin(a) * R; if (abs(z + 82) < 20 || trafik(x, z) > 0.4 || abs(z - dereZ(x)) < 12 || max(abs(x), abs(z)) < 104) continue; uzakAgac(dil(x, z), x, arazi(x, z) - 0.5, z, 0, r); }
    for (let i = 0; i < 42; i++) { const a = r() * IKI, R = 155 + r() * 260, x = cos(a) * R, z = sin(a) * R; if (abs(z + 82) < 18 || trafik(x, z) > 0.4 || abs(z - dereZ(x)) < 14) continue; kaktusYap(etli, null, x, arazi(x, z) - 0.05, z, 4 + r() * 3.4, r, 1, 1.45); }
    D.forEach((g, i) => ekle(g.geo('aSal'), 'yaprak', 'dis' + i, [1, 1])); F.forEach((g, i) => ekle(g.geo('aSal'), 'yaprak', 'uzak' + i, false)); ekle(etli.geo(), 'kaktus', 'diskaktus', false);
  }

  // =============================================================
  // 9) ÇALI TOPLARI: rüzgârla yuvarlanır, seker, duvara çarpar
  // =============================================================
  const CN = 7, CR = 0.36, cali = { x: new Float32Array(CN), y: new Float32Array(CN), z: new Float32Array(CN), vx: new Float32Array(CN), vy: new Float32Array(CN), vz: new Float32Array(CN), b: new Float32Array(CN), o: new Float32Array(CN), s: new Float32Array(CN), q: Array.from({ length: CN }, () => new T.Quaternion()) };
  let caliAg = null; const cR = Sekil.rastgele(62), _q = new T.Quaternion(), _e = new T.Vector3(), _p = new T.Vector3(), _s = new T.Vector3(), _m = new T.Matrix4();
  function caliKur() {
    const g = new Ag(1), r = Sekil.rastgele(17); for (let i = 0; i < 17; i++) { const w = r() * 2 - 1, a = r() * IKI, q = sqrt(1 - w * w), nx = cos(a) * q, ny = w, nz = sin(a) * q, d = i < 5 ? 0 : 0.16 + r() * 0.10, b = i < 5 ? 0.37 : 0.27 + r() * 0.05; let ex = nz, ez = -nx, L = 1 / (hypot(ex, ez) || 1); ex *= L; ez *= L; const fx = ny * ez, fy = nz * ex - nx * ez, fz = -ny * ex, k = 0.85 + r() * 0.35; g.kart(i < 12 ? 0 : 1, nx * d, ny * d, nz * d, ex * b, 0, ez * b, fx * b, fy * b, fz * b, UV[5], nx, ny, nz, k, k * 0.96, k * 0.9, -1, -1, 0.6); }
    caliAg = new T.InstancedMesh(g.geo('aSal'), yapM, CN); caliAg.name = 'doga-cali'; caliAg.customDepthMaterial = yapM.userData.derin; caliAg.castShadow = caliAg.receiveShadow = true; caliAg.frustumCulled = false; caliAg.instanceMatrix.setUsage(T.DynamicDrawUsage); parca.push(caliAg); grup.add(caliAg);
    for (let i = 0; i < CN; i++) { dogur(i); cali.b[i] = i < 3 ? 0 : 3 + cR() * 16; if (i < 3) cali.x[i] = [-52, 18, -8][i]; }
  }
  function dogur(i) {       // rüzgâr üstünden (batıdan) doğar; çoğu ana sokaktan geçer
    const sk = i < 4; cali.x[i] = sk ? -99 : -130 + cR() * 60; cali.z[i] = sk ? (cR() - 0.5) * 13 : (cR() < 0.5 ? -1 : 1) * (96 + cR() * 22); cali.s[i] = 0.8 + cR() * 0.5; cali.y[i] = arazi(cali.x[i], cali.z[i]) + CR * cali.s[i]; cali.vx[i] = 2; cali.vy[i] = 0; cali.vz[i] = 0; cali.o[i] = 0; cali.b[i] = 5 + cR() * 20; cali.q[i].set(cR() - 0.5, cR() - 0.5, cR() - 0.5, cR()).normalize();
  }
  let zaman = 0;
  function caliGuncelle(dt) {
    const w = Gorsel.ORTAK.zRuzgar.value, yx = 0.94, guc = 3.4 * (0.6 + 0.4 * w.z);
    for (let i = 0; i < CN; i++) {
      if (cali.b[i] > 0) { cali.b[i] -= dt; _m.makeScale(0, 0, 0); caliAg.setMatrixAt(i, _m); continue; }
      const R = CR * cali.s[i], es = max(0, 0.55 + 0.55 * sin(zaman * 0.42 + i * 1.9) + 0.35 * sin(zaman * 1.13 + i * 4.1)), hx = yx * guc * es, hz = (0.10 + 0.22 * sin(zaman * 0.31 + i * 2.7)) * guc * es, k = min(1, dt * 0.9); let { [i]: x } = cali.x, y = cali.y[i], z = cali.z[i], vx = cali.vx[i], vy = cali.vy[i], vz = cali.vz[i];
      vx += (hx - vx) * k; vz += (hz - vz) * k; vy -= 7.4 * dt; vy -= vy * 0.5 * dt; const ex = x, ez = z; x += vx * dt; y += vy * dt; z += vz * dt;
      const yr = arazi(x, z) + R * 0.94, hiz = hypot(vx, vz);
      if (y <= yr) { y = yr; if (vy < -0.7) { vy = -vy * (0.40 + cR() * 0.18); vz += (cR() - 0.5) * 0.8; vx *= 0.93; } else { vy = 0; vx -= vx * 0.35 * dt; vz -= vz * 0.35 * dt; if (hiz > 1.3 && cR() < dt * 1.5) vy = 0.7 + cR() * 1.25; } }
      if (max(abs(x), abs(z)) < 93 && y < 3 && K.icerde(x, z, R * 0.8)) {       // duvara çarptı: kayabildiği yöne gider, biraz seker
        if (!K.icerde(x, ez, R * 0.8)) { z = ez; vz = -vz * 0.45 + (cR() - 0.5) * 0.4; } else if (!K.icerde(ex, z, R * 0.8)) { x = ex; vx = -vx * 0.40; vz += (z > 0 ? -1 : 1) * 0.6; } else { x = ex; z = ez; vx = -vx * 0.4; vz = -vz * 0.4 + (z > 0 ? -1 : 1) * 0.5; }
      }
      // yuvarlanma: yer değiştirme / yarıçap
      const d = hypot(x - ex, z - ez); if (d > 1e-5) { _e.set((z - ez) / d, 0, -(x - ex) / d); _q.setFromAxisAngle(_e, d / R); cali.q[i].premultiply(_q); }
      cali.x[i] = x; cali.y[i] = y; cali.z[i] = z; cali.vx[i] = vx; cali.vy[i] = vy; cali.vz[i] = vz; cali.o[i] += dt; if (x > 150 || cali.o[i] > 110 || abs(z) > 170) { dogur(i); continue; }
      _m.compose(_p.set(x, y, z), cali.q[i], _s.setScalar(cali.s[i])); caliAg.setMatrixAt(i, _m);
    }
    caliAg.instanceMatrix.needsUpdate = true;
  }

  // ---------- Mesaların yere ve birbirine düşen gölgesi (güneşin yönüne göre köşelere yazılır) ----------
  function golgele() {
    const g = Gorsel.gunes, yt = hypot(g.x, g.z) || 1e-3, ux = g.x / yt, uz = g.z / yt, eg = max(0.02, g.y / yt), n = MESA.length;
    const hesap = (x, y, z, atla) => { let m = 0; for (let k = 0; k < n; k++) { if (k === atla) continue; const M = MESA[k], dx = M.x - x, dz = M.z - z, s = dx * ux + dz * uz; if (s <= 0) continue; const yR = y + eg * max(0, s - M.R * 0.7); if (yR > M.h * 1.05) continue; const d = abs(dx * uz - dz * ux), rd = M.R * 0.95 + (yR < 0.4 * M.h ? 0.62 * M.h * pow(1 - max(0, yR) / (0.4 * M.h), 1.6) : 0); if (d > rd * 1.1) continue; m = max(m, (1 - yum(rd * 0.84, rd * 1.1, d)) * (1 - yum(0.9 * M.h, 1.05 * M.h, yR))); } return m; };
    { const p = zeminAg.geometry.attributes.position.array, a = zeminAg.geometry.attributes.aArazi, e = a.array; for (let i = 0, k = 0; i < p.length; i += 3, k += 4) e[k + 2] = max(abs(p[i]), abs(p[i + 2])) < 120 ? 0 : hesap(p[i], p[i + 1], p[i + 2], -1) * 0.94; a.needsUpdate = true; }
    { const p = mesaAg.geometry.attributes.position.array, a = mesaAg.geometry.attributes.aKaya, e = a.array; for (let i = 0; i < p.length; i += 3) { let en = -1, b = 1e9; if (e[i + 1] > 0.5) for (let k = 0; k < n; k++) { const M = MESA[k], d = hypot(p[i] - M.x, p[i + 2] - M.z) / (M.R + M.h * 0.6); if (d < b) { b = d; en = k; } } e[i + 2] = hesap(p[i], p[i + 1], p[i + 2], en) * 0.94; } a.needsUpdate = true; }
  }

  // ---------- Kalite: kademe sayısı, basit zemin, sis ----------
  function kaliteUygula() {
    const k = { dusuk: 0, orta: 1, yuksek: 2, ultra: 3 }[Gorsel.kalite] ?? 2; KD = k; parca.forEach(m => m.geometry.setDrawRange(0, m.geometry.userData.kademe[k]));
    const sisli = !Gorsel.A.post, basit = k === 0; [zeminM, kayaM, yapM].forEach(m => { const d = { ...m.defines }; delete d.ZSISLI; delete d.ZBASIT; if (sisli) d.ZSISLI = 1; if (basit) d.ZBASIT = 1; if (JSON.stringify(d) !== JSON.stringify(m.defines)) { m.defines = d; m.needsUpdate = true; } });
    if (yapM.alphaToCoverage !== (Gorsel.A.msaa > 0)) { yapM.alphaToCoverage = Gorsel.A.msaa > 0; yapM.needsUpdate = true; }
  }
  function saatAyarla(ad) {
    saat = ad || saat; if (!grup) return; const S = Gorsel.ORT; SIS.value.set(S.sisRenk.r, S.sisRenk.g, S.sisRenk.b, S.sis); BULUT.value = saat === 'gece' || saat === 'firtina' ? 0.35 : 1; golgele();
  }
  function kur(scene, o = {}) {
    const t0 = performance.now(); if (grup) { sahne.remove(grup); parca.length = 0; yakinlik.length = 0; } sahne = scene; saat = o.saat || saat; grup = new T.Group(); grup.name = 'doga'; grup.matrixAutoUpdate = false;
    sure('derle', hazirla); sure('karisim', karisimYap); sure('atlas', () => { yapM = yaprakMat(atlasYap(Gorsel.A.doku >= 1024 ? 512 : 256)); }); sure('zemin', zeminKur); sure('mesa', mesaKur); sure('kasaba', kasabaKur); sure('disari', disariKur); caliKur();
    sure('pisir', pisir); zeminM = zeminMat(); kayaM = kayaMat(); const etli = (ad, n) => { const m = Doku.mat(ad, { kose: true, normal: n }); m.defines.ZACIK = 1; m.customProgramCacheKey = () => 'dogakabuk'; return m; }, MAT = { zemin: zeminM, kaya: kayaM, yaprak: yapM, kabuk: etli('dogaKabuk', 1.5), kaktus: etli('dogaKaktus', 1.1) };
    grup.children.forEach(m => { const q = MAT[m.userData.mat]; if (q) { m.material = q; if (q.userData.derin) m.customDepthMaterial = q.userData.derin; } }); kaliteUygula(); scene.add(grup); sure('golge', () => saatAyarla(saat));
    if (!kur.bagli) { kur.bagli = true; Gorsel.degisince?.(() => grup && kaliteUygula()); }
    olcum.toplam = +(performance.now() - t0).toFixed(1); return grup;
  }
  function guncelle(dt, kamera) { if (!grup) return; dt = min(0.05, dt || 0); zaman += dt; caliGuncelle(dt);
    if (kamera) { const x = kamera.position.x, z = kamera.position.z, u = (Gorsel.A.alan || 20) * 1.7 + 4; for (let i = 0; i < yakinlik.length; i++) { const L = yakinlik[i][1]; let v = true; for (let k = 0; k < L.length; k++) if (abs(L[k].x - x) < u && abs(L[k].z - z) < u) { v = false; break; } yakinlik[i][0].userData.uzakta = v; } }
  }

  return { kur, hazirla, guncelle, yukseklik, saatAyarla, get grup() { return grup; }, olcum, MESA };
})();
