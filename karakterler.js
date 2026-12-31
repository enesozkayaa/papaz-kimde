// =============================================================
// SALOON OYUNLARI - ON KOVBOY HAYVAN (gerçek 3D)
// Başlar kodla yontuldu (bas-veri.js), gövdeler gerçek kumaşlı giysiler (govde-veri.js). Kürk 7-26 kat gerçek tüydür; tüyler,
// kulaklar ve sakallar hareketle savrulur. Gözler ıslaktır, kapakları kapanır; ağız konuşunca açılır. Kollar eklemlidir:
// kartını tutar, masaya kart atar, altıpatını şakağına dayar, vurulunca masaya yığılır. Karakter +z yönüne bakar.
// Dört oyun da aynı dosyayı kullanır.
// =============================================================
const Karakterler = (() => {
  const T = THREE, B = Beden, { sin, cos, abs, min, max, PI, exp, hypot, random } = Math, { kis, yum, kar } = B, yak = (a, b, h, dt) => a + (b - a) * (1 - exp(-dt / h));
  const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const BILGI = {
    horoz:   { ad: 'Şerif Horoz',      emoji: '🐓', aciklama: 'Kasabanın şerifi. Herkesten şüphelenir.' },
    rakun:   { ad: 'Haydut Rakun',     emoji: '🦝', aciklama: 'Yüzü zaten maskeli. Gözünün içine bakarak yalan söyler.' },
    keci:    { ad: 'Yaşlı Keçi',       emoji: '🐐', aciklama: 'Altın arayıcısı. Sakalını sıvazlar, kimseye inanmaz.' },
    kurbaga: { ad: 'Kumarbaz Kurbağa', emoji: '🐸', aciklama: 'Altın dişli, puro tüttürür. Blöfün ustası.' },
    akbaba:  { ad: 'Akbaba',           emoji: '🦅', aciklama: 'Kasabanın cenazecisi. Sabırla bekler…' },
    kunduz:  { ad: 'Barmen Kunduz',    emoji: '🦫', aciklama: 'Saloonun barmeni. Bardak siler, her şeyi duyar.' },
    cakal:   { ad: 'Kaçak Çakal',      emoji: '🐺', aciklama: 'Üç eyalette aranıyor. Gülerken bile yalan söyler.' },
    at:      { ad: 'Postacı At',       emoji: '🐴', aciklama: 'Kasabanın postacısı. Herkesin sırrını bilir.' },
    ayi:     { ad: 'Madenci Ayı',      emoji: '🐻', aciklama: 'Kocaman ama yumuşak kalpli. Sinirlenince masa titrer.' },
    kaplumbaga: { ad: 'Doktor Kaplumbağa', emoji: '🐢', aciklama: 'Kasabanın doktoru. Yavaş düşünür ama çok bilir.' },
  };
  // Giydirme seçenekleri
  const AKSESUARLAR = { yok: 'Yok', gozluk: '🕶️ Güneş gözlüğü', monokl: '🧐 Monokl', biyik: '🥸 Bıyık', cicek: '🌼 Şapkada çiçek', tuy: '🪶 Şapkada tüy' };
  const RENKLER = {
    sapka: ['#cfae74', '#2a2522', '#7a4b24', '#151515', '#8a1c1c', '#e8e2d0', '#3b5f8a', '#c9a25a'],
    gomlek: ['#a83a24', '#3f5a3a', '#d4c9a6', '#efe7d2', '#3b5f8a', '#6b2f7a', '#e0b03a', '#2a2a2a'],
    yelek: ['#5e3a1e', '#2b2b2b', '#3b5f8a', '#5b2f7a', '#7a2626', '#2f6b3a', '#c9a25a', '#e8e2d0'],
  };
  const TURLER = Object.keys(BILGI);
  // govde: giysi kalıbı · gomlek/yelek: boyanacak parçalar · el: [deri türü, renk] · sapka: [kalıp, renk, bant, boy] · uc: tüy ucu rengi ve oranı · yat: şapka altında kulağın yatması
  const GIYIM = {
    horoz:   { bas: 1.10, parmak: 0.84, avuc: '#a87f34', govde: 'serif',   gomlek: [5, 6], yelek: [7],    el: [32, '#c4953a'], tirnak: ['#2e2218', 1.25], sapka: ['serif', '#2b211a', '#8a1c1c'],     renk: { gomlek: '#a83a24', yelek: '#5e3a1e' }, boya: { 9: { r: '#3d3328' } } },
    rakun:   { govde: 'kovboy',  gomlek: [5, 6], yelek: [7],    el: [30, '#4a423c'], tirnak: ['#1c1714', 0.9],  sapka: ['kovboy', '#3a3029', '#8a6a3a'],    renk: { gomlek: '#3f5a3a', yelek: '#2b2b2b' }, boya: { 8: { r: '#a3201b' }, 9: { r: '#2e2a26' } }, uc: ['#d8d0c0', 0.5], yat: 0.62 },
    keci:    { avuc: '#6d5a4c', govde: 'ciftci',  gomlek: [4, 5], yelek: [6, 7], el: [30, '#c8bca2'], tirnak: ['#3a3028', 0.8],  sapka: ['ciftci', '#c9a25a', '#6f3a26'],    renk: { gomlek: '#d4c9a6', yelek: '#3b5f8a' }, boya: {}, uc: ['#efe7d6', 0.35], yat: 0 },
    kurbaga: { kap: -0.12, parmak: 0.95, avuc: '#8b9a50', govde: 'kumarbaz', gomlek: [5, 6], yelek: [9],   el: [31, '#688f38'], tirnak: null,              sapka: ['kumarbaz', '#33213f', '#c7a33a'],  renk: { gomlek: '#efe7d2', yelek: '#5b2f7a' }, boya: { 7: { r: '#b8912f' }, 10: { r: '#2f2438' }, 11: { r: '#1c1522' }, 13: { r: '#2a2030' } } },
    akbaba:  { bas: 1.14, parmak: 0.86, avuc: '#5e564c', kap: -0.12, govde: 'doktor',  gomlek: [6, 7], yelek: [10],   el: [32, '#83786c'], tirnak: ['#17130f', 1.35], sapka: ['kumarbaz', '#131316', '#2a2a30', 1.65], renk: { gomlek: '#f0f0f0', yelek: '#1d1d22' }, boya: { 8: { r: '#101013' }, 11: { r: '#1b1b1f' }, 12: { r: '#151518' }, 14: { r: '#1d1d22' } } },
    kunduz:  { avuc: '#3a281c', govde: 'barmen',  gomlek: [5, 6], yelek: [8],    el: [30, '#5a381e'], tirnak: ['#2a1c12', 0.9],  sapka: ['doktor', '#3f2c1f', '#1a1210'],    renk: { gomlek: '#efe9dc', yelek: '#7a2626' }, boya: { 7: { r: '#a3201b' }, 10: { r: '#3a2a1e' } }, uc: ['#b07a44', 0.35], yat: 0.35 },
    cakal:   { kap: -0.14, govde: 'kovboy',  gomlek: [5, 6], cizgili: 1, yelek: [7], el: [30, '#86694a'], tirnak: ['#1d1712', 1], sapka: ['kovboy', '#7a4b24', '#2a2522'], renk: { gomlek: '#d4c9a6', yelek: '#2a2522' }, boya: { 8: { r: '#1f3f6b' }, 9: { r: '#2e2a26' } }, uc: ['#241c16', 0.62], yat: 0.55 },
    at:      { parmak: 1.06, avuc: '#2c1c14', govde: 'kovboy',  gomlek: [5, 6], yelek: [7], yunlu: 1, el: [30, '#6b3a1e'], tirnak: ['#241a14', 0.9], sapka: ['serif', '#3b5f8a', '#c9a25a'], renk: { gomlek: '#e8e2d0', yelek: '#3b5f8a' }, boya: { 8: { r: '#8a1c1c' }, 9: { r: '#3a3a40' } }, yat: 0.95 },
    ayi:     { parmak: 1.14, avuc: '#1d1512', govde: 'madenci', gomlek: [6, 7], yelek: [8],    el: [30, '#46291a'], tirnak: ['#1a1410', 1.35], sapka: ['madenci', '#7a5a3c', '#33200f'],   renk: { gomlek: '#a83a24', yelek: '#3a3a40' }, boya: { 9: { r: '#3b5f8a' } }, uc: ['#8d5f38', 0.40], yat: 0.45, olcek: 1.12 },
    kaplumbaga: { bas: 1.14, parmak: 1.12, avuc: '#a3945c', kap: -0.10, govde: 'doktor', gomlek: [6, 7], yelek: [10], el: [33, '#7f7b4c'], tirnak: ['#4a4232', 1], sapka: ['doktor', '#2a2522', '#7a2626'],       renk: { gomlek: '#f0f0f0', yelek: '#5e3a1e' }, boya: { 8: { r: '#2a4a8a' }, 11: { r: '#6d5d47' }, 12: { r: '#5c4e3a' }, 14: { r: '#3a2a1e' } }, gozluk: 1 },
  };
  const FELT = { kovboy: [15, 16], serif: [16, 17], madenci: [14, 15], doktor: [17, 18], ciftci: [12, 13], kumarbaz: [16, 17] };
  // şapka kalıbının başa oturduğu halkanın merkezi (kalıp ölçüsünde) ve kalıbın baş genişliği
  const HALKA = { kovboy: [0, 1.737, -0.006], serif: [0, 1.800, -0.006], madenci: [0, 1.722, -0.006], doktor: [0, 1.740, -0.006], ciftci: [0, 1.733, -0.006], kumarbaz: [0, 1.752, -0.006] };

  // ================= Kürk dokusu: her noktada bir tel =================
  let kurkT = null; const rast = t => { let a = (t * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
  function kurkDoku() {
    if (kurkT) return kurkT; const n = 512, h = 80, D = new Uint8Array(n * n * 4), r = rast(7), P = new Float32Array(h * h * 5); for (let i = 0; i < h * h * 5; i++) P[i] = r();
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * h, v = y / n * h, iu = Math.floor(u), iv = Math.floor(v); let en = 0, a = 0.5, b = 0.5;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = (((iv + j + h) % h) * h + ((iu + i + h) % h)) * 5, dx = iu + i + 0.1 + 0.8 * P[q] - u, dy = iv + j + 0.1 + 0.8 * P[q + 1] - v, d = Math.sqrt(dx * dx + dy * dy), t = (0.42 + 0.58 * P[q + 2]) * min(1, 1.22 - d * 1.75); if (t > en) { en = t; a = P[q + 3]; b = P[q + 4]; } }
      const q = (y * n + x) * 4; D[q] = a * 255; D[q + 1] = b * 255; D[q + 2] = 0; D[q + 3] = max(0, en) * 255;
    }
    kurkT = new T.DataTexture(D, n, n, T.RGBAFormat); kurkT.wrapS = kurkT.wrapT = T.RepeatWrapping; kurkT.minFilter = T.LinearMipmapLinearFilter; kurkT.magFilter = T.LinearFilter; kurkT.generateMipmaps = true; kurkT.anisotropy = 4; kurkT.needsUpdate = true; return kurkT;
  }

  // ================= Gölgelendirici =================
  const VS_ON = /* glsl */`
attribute vec3 tarak; attribute vec3 renk; attribute vec4 oz;
#ifdef KYKAT
attribute float katman;
#endif
varying vec3 kB, kN0, kC, kT, kY; varying vec4 kO; varying vec2 kU; varying float kK; flat varying float kTr;
vec4 kyKisi( int i ) { return texelFetch( boneTexture, ivec2( i & 31, i >> 5 ), 0 ); }
`;
  const VS_YER = /* glsl */`#include <begin_vertex>
	kB = position; kN0 = normal; kC = pow( renk, vec3( 2.2 ) ); kO = oz; kU = uv; kTr = floor( oz.y * 255.0 + 0.5 ); kK = 0.0; vec3 kyT = tarak; kY = tarak;
	#ifdef KYKAT
	{ float kyL = oz.x * 0.1275; kK = katman; vec3 kySv = kyKisi( 906 ).xyz; vec3 kyY = tarak * 0.92 + kySv * ( 0.25 + 0.75 * katman ); transformed += normal * kyL * katman * ( 1.0 - 0.30 * katman ) + kyY * kyL * katman * ( 0.25 + 0.55 * katman ); kyT = normalize( normal * ( 1.0 - 0.62 * katman ) + kyY * 0.9 ); }
	#endif
	{ mat4 kyM = getBoneMatrix( skinIndex.x ) * skinWeight.x + getBoneMatrix( skinIndex.y ) * skinWeight.y; kT = ( modelViewMatrix * vec4( mat3( kyM ) * kyT, 0.0 ) ).xyz; }`;
  const FS_ON = /* glsl */`
uniform sampler2D kyKurk, zGurultu; uniform highp sampler2D boneTexture; uniform vec3 zToz;
varying vec3 kB, kN0, kC, kT, kY; varying vec4 kO; varying vec2 kU; varying float kK; flat varying float kTr;
float kFz = 0.0, kDe = 0.0, kAl = 1.0, kOy = 1.0; vec3 kTg = vec3( 0.0 );
vec4 kyKisi( int i ) { return texelFetch( boneTexture, ivec2( i & 31, i >> 5 ), 0 ); }
vec3 kyEgim( vec3 sp, vec3 n, float h, float fd ) { vec3 sx = dFdx( sp ), sy = dFdy( sp ), r1 = cross( sy, n ), r2 = cross( n, sx ); float de = dot( sx, r1 ) * fd; vec3 g = sign( de ) * ( dFdx( h ) * r1 + dFdy( h ) * r2 ); return normalize( abs( de ) * n - g ); }
vec3 kyR3( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }
// hücreler: en yakın uzaklık, kenara uzaklık, hücre numarası
vec3 kyHuc( vec3 p ) { vec3 i = floor( p ), f = fract( p ); float a = 9.0, b = 9.0, r = 0.0; for ( int z = -1; z <= 1; z ++ ) for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec3 g = vec3( x, y, z ), o = kyR3( i + g ), v = g + 0.1 + 0.8 * o - f; float d = dot( v, v ); if ( d < a ) { b = a; a = d; r = o.x; } else if ( d < b ) b = d; } return vec3( sqrt( a ), sqrt( b ) - sqrt( a ), r ); }
`;
  const FS_GOV = /* glsl */`
	vec3 kc = kC; float kp = kO.z, kh = 0.0; kOy = kO.w; vec3 kw = abs( normalize( kN0 ) ); vec4 kg = texture2D( zGurultu, ( kB.xy + kB.z * vec2( 0.7, 0.4 ) ) * 6.0 ), kg2 = texture2D( zGurultu, ( kB.zy + kB.x * vec2( 0.6, 0.8 ) ) * 23.0 ); kw += ( kg2.rgb - 0.5 ) * 0.30;
	vec2 ku = kw.x >= max( kw.y, kw.z ) ? kB.zy + 0.31 : kw.y > kw.z ? kB.xz + 0.17 : kB.xy; vec3 kd1 = dFdx( kB ), kd2 = dFdy( kB ); vec2 kx = kw.x >= max( kw.y, kw.z ) ? kd1.zy : kw.y > kw.z ? kd1.xz : kd1.xy, ky = kw.x >= max( kw.y, kw.z ) ? kd2.zy : kw.y > kw.z ? kd2.xz : kd2.xy;
	#ifdef KYKAT
		float ktu = kO.x * 0.1275; if ( ktu < 0.0009 ) discard; float ksk = mix( 11.5, 8.4, smoothstep( 0.012, 0.030, ktu ) );
		vec4 k = textureGrad( kyKurk, ku * ksk, kx * ksk * 0.55, ky * ksk * 0.55 ), k3 = textureGrad( kyKurk, ku * ksk * 0.19 + 0.4, kx * ksk * 0.14, ky * ksk * 0.14 ); float kbu = smoothstep( 0.010, 0.030, ktu );
		k.a = k.a * mix( 1.0, 0.70 + 0.55 * k3.a, kbu * 0.9 ); { float es = 0.09 + 0.70 * pow( kK, 1.12 ), fw = 0.09 + 0.05 * kK; kAl = smoothstep( es - fw, es + fw, k.a ); if ( kAl < KYESIK ) discard; }
		vec4 kuc = kyKisi( 905 ); kc *= 0.72 + 0.56 * kg.g; kc *= mix( 1.0, 0.62 + 0.76 * k.r, smoothstep( 0.10, 0.70, kK ) ); kc = mix( kc, kuc.rgb * ( 0.6 + 0.6 * k.r ), kuc.a * smoothstep( 0.50, 0.95, kK ) * smoothstep( 0.45, 0.60, k.g ) * smoothstep( 0.006, 0.014, ktu ) * smoothstep( 0.05, 0.12, dot( kc, vec3( 0.33 ) ) + 0.04 ) );
		kc *= mix( 0.26, 1.10, smoothstep( 0.0, 0.80, kK ) ) * mix( 1.0, 0.72 + 0.50 * k3.a, kbu ); kOy *= mix( 0.34, 1.0, pow( kK, 0.7 ) ); kFz = 0.40 + 0.60 * kK; kp = 0.58 + 0.12 * k.g; kTg = normalize( kT );
	#else
	float kpx = length( abs( kd1 ) + abs( kd2 ) );
	if ( kTr < 0.5 ) {	// kürk altı ve çok kısa tüy
		float ktu = kO.x * 0.1275, kuz = smoothstep( 0.0030, 0.0070, ktu ); vec2 kyd = kw.x >= max( kw.y, kw.z ) ? kY.zy : kw.y > kw.z ? kY.xz : kY.xy; vec4 k = vec4( 0.0 ); for ( int i = 0; i < 4; i ++ ) k += textureGrad( kyKurk, ku * 13.0 + kyd * ( float( i ) - 1.5 ) * 0.020, kx * 9.0, ky * 9.0 ) * 0.25; k.a = clamp( ( k.a - 0.42 ) * 2.6 + 0.5, 0.0, 1.0 ); k.r = clamp( ( k.r - 0.5 ) * 1.8 + 0.5, 0.0, 1.0 ); kc *= ( 0.70 + 0.5 * kg.g ) * mix( 0.66 + 0.62 * k.a * ( 0.6 + 0.8 * k.r ), 0.34, kuz ); kh = k.a * 0.0011 * ( 1.0 - kuz ); kp = 0.62; kFz = 0.75 * ( 1.0 - kuz ); kTg = normalize( kT ); kOy *= mix( 1.0, 0.6, kuz );
	} else if ( kTr < 1.5 ) {	// çıplak deri: gözenek, kırışık, kan
		vec4 k3 = texture2D( zGurultu, ku * 60.0 ); kc *= ( 0.74 + 0.5 * kg.g ) * ( 0.86 + 0.28 * k3.b ); kc = mix( kc, kc * vec3( 1.25, 0.62, 0.55 ), smoothstep( 0.50, 0.75, kg2.r ) * 0.35 ); kh = k3.b * 0.0009 + kg2.a * 0.0014; kp *= 0.85 + 0.3 * k3.r; kDe = 0.85;
	} else if ( kTr < 2.5 ) {	// ıslak burun
		vec3 v = kyHuc( kB * 520.0 ); float ka = smoothstep( 0.0011, 0.0003, kpx ); kh = smoothstep( 0.0, 0.35, v.y ) * 0.00055 * ka; v.y = mix( 0.22, v.y, ka ); kc = mix( kc * 0.45, kc * 1.5 + 0.004, smoothstep( 0.0, 0.3, v.y ) ); kp = mix( 0.55, 0.20 + 0.10 * kg2.g, smoothstep( 0.0, 0.2, v.y ) );
	} else if ( kTr < 3.5 ) {	// boynuz, gaga, tırnak
		float cz = texture2D( zGurultu, vec2( ku.x * 9.0 + ku.y * 2.0, ku.y * 46.0 ) ).b; kc *= 0.62 + 0.72 * cz; kc = mix( kc, kc * 0.45, smoothstep( 0.62, 0.80, kg2.g ) * 0.5 ); kh = cz * 0.0007 + kg2.r * 0.0004; kp = clamp( kp + ( kg2.b - 0.5 ) * 0.30, 0.12, 0.9 ); kDe = 0.25;
	} else if ( kTr < 4.5 ) { kc *= 0.8 + 0.5 * kg2.g; kc = mix( kc, vec3( 0.012, 0.0085, 0.008 ), smoothstep( 0.30, 0.62, kO.w ) ); kh = kg2.b * 0.0006; kp = 0.30; kDe = 0.4;	// ağız içi
	} else if ( kTr < 5.5 ) { kc *= 0.85 + 0.25 * kg2.g; kp = 0.16; kDe = 0.3;	// diş
	} else if ( kTr < 6.5 ) {
		if ( kU.x > 1.5 ) {	// kuş tüyü: ortada sap, iki yanda telcikler
			float x = kU.x * 2.0 - 5.0, a = abs( x ), t = kU.y, fr = fwidth( t * 60.0 + a * 16.0 ), tel = sin( ( t * 60.0 + a * 16.0 ) * 1.6 ), ys = texture2D( zGurultu, vec2( t * 1.7 + kC.r * 9.0, a * 0.10 + kB.x * 5.0 ) ).b; kAl = smoothstep( 1.0, 0.86, a + 0.55 * smoothstep( 0.56, 0.72, ys ) + 0.25 * smoothstep( 0.80, 1.0, t ) ); if ( kAl < 0.25 ) discard;
			kc *= 1.0 + 0.26 * tel * ( 1.0 - clamp( fr, 0.0, 1.0 ) ); kc *= mix( 0.45, 1.15, smoothstep( 0.0, 0.45, t ) ); kc = mix( kc, kc * 1.6 + 0.02, smoothstep( 0.10, 0.03, a ) * 0.6 ); kc *= 0.86 + 0.20 * a; kh = - a * 0.0010 + tel * 0.00012; kFz = 0.7; kp = 0.46; kTg = normalize( kT );
		} else {	// saç, sakal, yele tutamı
			float x = kU.x, t = kU.y, s = texture2D( zGurultu, vec2( x * 0.46 + fract( kC.r * 37.0 + kB.z * 0.0 ), t * 0.045 + kC.g * 3.0 ) ).b, s2 = texture2D( zGurultu, vec2( x * 1.6, t * 0.07 + kC.r * 7.0 ) ).g; float yg = smoothstep( 0.0, 0.16, x ) * smoothstep( 1.0, 0.84, x ); kAl = smoothstep( 0.30 + 0.42 * t * t, 0.42 + 0.45 * t * t, s * 0.65 + s2 * 0.35 + 0.16 * yg - 0.10 * ( 1.0 - yg ) ); if ( kAl < 0.28 ) discard;
			kc *= 0.45 + 1.05 * s2; kc *= mix( 0.55, 1.05, smoothstep( 0.0, 0.3, t ) ); kh = s2 * 0.0008; kFz = 0.8; kp = 0.42; kTg = normalize( kT ); }
	} else if ( kTr < 7.5 ) {	// pullu deri (kaplumbağa)
		vec3 v = kyHuc( kB * ( abs( kB.x ) > 0.3 ? 250.0 : mix( 105.0, 190.0, smoothstep( 0.02, 0.12, kB.z ) ) ) ); float s = smoothstep( 0.02, 0.24, v.y ); kc *= mix( 0.34, 0.84 + 0.34 * v.z, s ) * ( 0.78 + 0.4 * kg.g ); kh = ( s * 0.0011 + kg2.b * 0.0005 ) * smoothstep( 0.0045, 0.0014, kpx ); kp = mix( 0.80, 0.40 + 0.16 * v.z, s ); kOy *= mix( 0.55, 1.0, s ); kDe = 0.2;
	} else if ( kTr < 8.5 ) {	// kurbağa derisi: ıslak, siğilli
		vec3 v = kyHuc( kB * 260.0 ); float s = smoothstep( 0.55, 0.05, v.x ); kc *= ( 0.76 + 0.42 * kg.g ) * ( 0.88 + 0.24 * s ); float ka = smoothstep( 0.0022, 0.0006, kpx ); kh = s * 0.00055 * ka + kg2.r * 0.0007 * smoothstep( 0.006, 0.002, kpx ); kp = mix( 0.40, 0.20 + 0.18 * kg2.g, ka ); kDe = 0.55;
	}
	#endif
	diffuseColor.rgb = max( kc, vec3( 0.0015 ) ); roughnessFactor = clamp( kp, 0.06, 1.0 ); metalnessFactor = 0.0; if ( kh != 0.0 ) normal = kyEgim( - vViewPosition, normal, kh, faceDirection );
`;
  const FS_ISIK = /* glsl */`
void kyIsikla( const in IncidentLight L, const in vec3 gp, const in vec3 gn, const in vec3 gv, const in vec3 gc, const in PhysicalMaterial mt, inout ReflectedLight rl ) {
	float nl = dot( gn, L.direction ), ark = saturate( dot( - L.direction, gv ) ), ken = 1.0 - saturate( dot( gn, gv ) );
	if ( kFz > 0.0 ) {	// tüy: ışık teller arasında yayılır, tel boyunca parlar, arkadan gelen ışık uçlardan süzülür
		float sar = saturate( ( nl + 0.38 ) / 1.38 ); rl.directDiffuse += L.color * mt.diffuseColor * RECIPROCAL_PI * mix( saturate( nl ), sar * sar, 0.85 * kFz ); rl.directDiffuse += L.color * ( mt.diffuseColor * 0.80 + 0.018 ) * ( ark * ark * ark * ken * ken * 0.55 * kFz );
		vec3 hv = normalize( L.direction + gv ); float th = dot( kTg, hv ), s1 = pow( sqrt( max( 0.0, 1.0 - th * th ) ), 70.0 ), t2 = th + 0.13, s2 = pow( sqrt( max( 0.0, 1.0 - t2 * t2 ) ), 18.0 ); rl.directSpecular += L.color * sar * kFz * ( s1 * vec3( 0.024 ) + s2 * mt.diffuseColor * 0.13 ); return; }
	RE_Direct_Physical( L, gp, gn, gv, gc, mt, rl );
	if ( kDe > 0.0 ) { float sar = saturate( ( nl + 0.55 ) / 1.55 ); rl.directDiffuse += L.color * mt.diffuseColor * RECIPROCAL_PI * vec3( 1.0, 0.34, 0.22 ) * ( max( 0.0, sar * sar - saturate( nl ) ) * 0.9 + saturate( - nl ) * 0.42 + ark * ark * ken * 0.5 ) * kDe; }
}
#undef RE_Direct
#define RE_Direct kyIsikla
`;
  const FS_AO = /* glsl */`#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= kOy; reflectedLight.indirectSpecular *= kOy * kOy * ( kFz > 0.0 ? 0.25 : 1.0 ); reflectedLight.directDiffuse *= mix( 1.0, kOy, 0.45 ); reflectedLight.directSpecular *= mix( 1.0, kOy, 0.7 );
	{ float kk = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ); kk *= kk * kk; reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * ( diffuseColor.rgb * 1.1 + 0.010 ) * kk * kFz; }`;
  const maller = {};
  function mal(ad) {      // 'bas' (alt yüzey) | 'kurk' (tüy katları)
    if (maller[ad]) return maller[ad]; const kurk = ad === 'kurk', m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, side: kurk ? T.FrontSide : T.DoubleSide }); m.name = 'hayvan-' + ad; m.defines = { ...m.defines }; m.userData.paylasimli = true;
    if (kurk) { m.defines.KYKAT = 1; m.defines.GOLGE_N = 3; m.defines.KYESIK = '0.12'; } m.alphaToCoverage = true; const U = { kyKurk: { value: kurkDoku() } };
    m.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, U); const mv = Gorsel.A.msaa > 0; if (kurk) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', mv ? '#include <common>' : '#undef KYESIK\n#define KYESIK 0.5\n#include <common>');
      sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + VS_ON).replace('#include <begin_vertex>', VS_YER);
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + FS_ISIK).replace('#include <common>', '#include <common>\n' + FS_ON).replace('#include <lights_physical_fragment>', FS_GOV + '\n#include <lights_physical_fragment>\n\tif ( kFz > 0.0 ) material.specularF90 = 0.10;').replace('#include <aomap_fragment>', FS_AO).replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.a = kAl;'); };
    m.customProgramCacheKey = () => 'hayvan3-' + ad + (Gorsel.A.msaa > 0 ? 'm' : ''); return (maller[ad] = m);
  }

  // ================= Başları aç =================
  let ham = null; const basDepo = {};
  function basAc(ad) {
    if (basDepo[ad]) return basDepo[ad]; ham ??= B.b64(BasVeri.b64); const k = BasVeri[ad], D = B.sis(ham, k.of, k.ham), n = k.n; let o = 0;
    const zz = f => { let v = 0; const a = o, b = o + n; o += 2 * n; for (let i = 0; i < n; i++) { const z = D[a + i] | (D[b + i] << 8); v += (z >>> 1) ^ -(z & 1); f(i, v); } }, bf = f => { let v = 0; for (let i = 0; i < n; i++) { v = (v + D[o + i]) & 255; f(i, v); } o += n; };
    const P = new Float32Array(n * 3), N = new Int16Array(n * 4), K = new Int16Array(n * 4), C = new Uint8Array(n * 4), O = new Uint8Array(n * 4), U = new Float32Array(n * 2), S = new Uint8Array(n * 4), W = new Uint8Array(n * 4);
    for (let e = 0; e < 3; e++) zz((i, v) => { P[i * 3 + e] = k.lo[e] + v * 0.00005; });
    for (const H of [N, K]) { const X = new Float32Array(n); bf((i, v) => { X[i] = (v - 128) / 127; }); bf((i, v) => { let x = X[i], y = (v - 128) / 127; const z = 1 - abs(x) - abs(y); if (z < 0) { const a = (1 - abs(y)) * (x < 0 ? -1 : 1), b = (1 - abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const L = 32767 / hypot(x, y, z); H[i * 4] = x * L; H[i * 4 + 1] = y * L; H[i * 4 + 2] = z * L; }); }
    for (let e = 0; e < 3; e++) bf((i, v) => { C[i * 4 + e] = v; }); for (let e = 0; e < 4; e++) bf((i, v) => { O[i * 4 + e] = v; }); for (let e = 0; e < 2; e++) zz((i, v) => { U[i * 2 + e] = v / 1000; });
    for (let e = 0; e < 4; e++) bf((i, v) => { S[i * 4 + e] = ad === 'kabuk' ? 80 : v + 64; }); W.fill(0); for (let i = 0; i < n; i++) W[i * 4] = 255; for (let e = 1; e < 4; e++) bf((i, v) => { W[i * 4 + e] = v; W[i * 4] -= v; });
    const t = k.u[0] + k.u[1], I = new Uint16Array(t); let ust = 0; for (let i = 0; i < t; i++) { const c = D[o + i] | (D[o + t + i] << 8); I[i] = ust - c; if (!c) ust++; }
    if (k.bilgi) for (let i = 0; i < n; i++) { let w = 0; for (let e = 0; e < 4; e++) if (S[i * 4 + e] === 64) w += W[i * 4 + e] / 255; if (!w) continue; const y = P[i * 3 + 1], d = kar(1, kar(0.80, 1, yum(-0.15, -0.075, y)), w); P[i * 3] *= d; P[i * 3 + 2] = (P[i * 3 + 2] + 0.02) * d - 0.02; O[i * 4] *= kar(1, yum(-0.145, -0.080, y), w); }
    const A = (a, b, nr) => new T.BufferAttribute(a, b, !!nr), at = { position: A(P, 3), normal: A(N, 4, 1), tarak: A(K, 4, 1), renk: A(C, 4, 1), oz: A(O, 4, 1), uv: A(U, 2), skinIndex: A(S, 4), skinWeight: A(W, 4, 1) }, g = new T.BufferGeometry(); for (const e in at) g.setAttribute(e, at[e]); g.setIndex(A(I.subarray(0, k.u[0]), 1)); kure(g); g.userData.paylasimli = true;
    return (basDepo[ad] = { at, g, b: k.bilgi || null, kI: k.u[1] ? A(I.subarray(k.u[0]), 1) : null, kat: {} });
  }
  const kure = g => { g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.5); g.boundingBox = new T.Box3(new T.Vector3(-2, -1, -2), new T.Vector3(2, 3, 2)); };
  // aynı ağın üst üste kopyaları: her kopya tüyün bir yüksekliği
  function katli(d, n) { if (d.kat[n]) return d.kat[n]; const g = new T.InstancedBufferGeometry(); for (const e in d.at) g.setAttribute(e, d.at[e]); g.setIndex(d.kI); const L = new Float32Array(n); for (let i = 0; i < n; i++) L[i] = (i + 0.6) / n; g.setAttribute('katman', new T.InstancedBufferAttribute(L, 1)); g.instanceCount = n; kure(g); g.userData.paylasimli = true; return (d.kat[n] = g); }

  // ---------- Eller: sırtında kısa kürk, avucu çıplak deri, parmak uçlarında tırnak; kuşta pullu ve ince, kurbağada ucu yastıklı ----------
  const elDepo = {}, PAR = [[0.0300, 0.0880, 0.96, 0.004], [0.0105, 0.0910, 1.06, 0.001], [-0.0090, 0.0885, 1.0, -0.002], [-0.0275, 0.0820, 0.80, -0.006]].map(([v, u, k, q]) => [[u, v, -0.002], [u + 0.040 * k, v + q, 0.010], [u + 0.062 * k, v + q * 1.6, 0.021], [u + 0.080 * k, v + q * 2, 0.034]]).concat([[[0.016, 0.028, 0.008], [0.044, 0.050, 0.018], [0.070, 0.060, 0.026], [0.090, 0.060, 0.034]]]);
  let elH = null; function elHam() { if (elH) return elH; const e = B.V.el, H = B.b64(B.V.v[e.v]), D = new DataView(H.buffer), n = e.n, r = { n, P: new Float32Array(n * 3), N: new Float32Array(n * 3), A: new Uint8Array(n), K: new Uint8Array(n * 3), W: new Uint8Array(n * 3), I: new Uint16Array(e.t) }; let o = 0; for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { r.P[i * 3 + j] = D.getInt16(o, true) / 1e5; o += 2; } for (let j = 0; j < 3; j++) r.N[i * 3 + j] = D.getInt8(o++) / 127; r.A[i] = H[o++]; for (let j = 0; j < 3; j++) r.K[i * 3 + j] = H[o++]; for (let j = 0; j < 3; j++) r.W[i * 3 + j] = H[o++]; } for (let i = 0; i < e.t; i++) { r.I[i] = D.getUint16(o, true); o += 2; } return (elH = r); }
  const zincir = (Z, p) => { let en = 9, t = 0, q = null; for (let i = 0; i < 3; i++) { const x = Z[i], y = Z[i + 1], d = [y[0] - x[0], y[1] - x[1], y[2] - x[2]], h = kis(((p[0] - x[0]) * d[0] + (p[1] - x[1]) * d[1] + (p[2] - x[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), 0, 1), c = [x[0] + d[0] * h, x[1] + d[1] * h, x[2] + d[2] * h], l = hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]); if (l < en) { en = l; t = i + h; q = c; } } return [en, t, q]; };
  function elAc(tur) {
    if (elDepo[tur]) return elDepo[tur]; const G = GIYIM[tur], E = elHam(), t = B.tipi(G.govde), es = t.es, kurklu = G.el[0] === 30, cins = { 30: 1, 31: 8, 32: 7, 33: 7 }[G.el[0]], kal = G.parmak || 1, s8 = c => { const q = new T.Color(c); return [q.r, q.g, q.b].map(v => 255 * Math.pow(v, 1 / 2.2)); }, c0 = s8(G.el[1]), c1 = s8(G.avuc || '#2a201b'), tB = 0.0095 * (tur === 'ayi' ? 1.7 : tur === 'at' ? 0.45 : tur === 'kunduz' ? 0.8 : 1);
    const p = [], nr = [], tk = [], rk = [], oz = [], uv = [], si = [], sw = [], bI = [], kI = [], ek = (P, N, D, C, O, U, S, W) => { p.push(...P); nr.push(N[0] * 32767, N[1] * 32767, N[2] * 32767, 0); tk.push(D[0] * 32767, D[1] * 32767, D[2] * 32767, 0); rk.push(...C, 0); oz.push(...O); uv.push(...U); si.push(...S); sw.push(...W); return p.length / 3 - 1; };
    for (let y = 0; y < 2; y++) {
      const C = t.C.el[y], sg = y ? -1 : 1, J = B.EL[y] * 3, KM = y ? [12, 22, 11, 32, 28, 29, 30, 31] : [8, 21, 7, 27, 23, 24, 25, 26], yon = q => [0, 1, 2].map(e => C[e] * q[0] + C[3 + e] * q[1] + C[6 + e] * q[2] * sg), yer = q => yon(q).map((v, e) => t.J[J + e] + v * es), bas = p.length / 3, Tu = [];
      for (let i = 0; i < E.n; i++) {
        let q = [E.P[i * 3], E.P[i * 3 + 1], E.P[i * 3 + 2]]; const n = [E.N[i * 3], E.N[i * 3 + 1], E.N[i * 3 + 2]], kb = E.K[i * 3]; let uc = 0;
        if (kb >= 3 || q[0] > 0.085) { let en = null; for (let f = kb === 3 ? 4 : 0; f < (kb === 3 ? 5 : 4); f++) { const z = zincir(PAR[f], q); if (!en || z[0] < en[0]) en = z; } uc = en[1] / 3; let s = kar(1, kal, yum(0.10, 0.35, uc)); if (tur === 'kurbaga') s *= 1 + 0.42 * yum(0.80, 0.97, uc); if (s !== 1) q = q.map((v, e) => en[2][e] + (v - en[2][e]) * s); }
        const av = n[2], sirt = 1 - yum(-0.20, 0.40, av), h = kurklu ? tB * sirt * (1 - yum(0.62, 1.0, uc)) * yum(-0.060, -0.020, q[0]) : 0, g = kurklu && h > 0.0004 ? 0 : cins, ck = kurklu ? kar(1, 0, sirt) : tur === 'kurbaga' ? yum(-0.2, 0.7, av) : yum(0.2, 0.9, av) * 0.6, ks = kurklu ? 1 - 0.45 * yum(0.72, 1, uc) : 1; Tu.push(h);
        ek(yer(q), yon(n), yon([0.95, 0, 0.1]), c0.map((v, e) => kar(v, c1[e], ck) * ks), [min(255, h * 2000), g, kurklu ? 150 : 110, 110 + E.A[i] * 0.57], [0, 0], [0, 1, 2].map(e => KM[E.K[i * 3 + e]]).concat(0), [0, 1, 2].map(e => E.W[i * 3 + e]).concat(0));
      }
      for (let i = 0; i < E.I.length; i += 3) { const a = E.I[i], b2 = E.I[i + (y ? 2 : 1)], c = E.I[i + (y ? 1 : 2)]; bI.push(bas + a, bas + b2, bas + c); if (max(Tu[a], Tu[b2], Tu[c]) > 0.0012) kI.push(bas + a, bas + b2, bas + c); }
      if (G.tirnak) {      // tırnaklar: aşağı kıvrık sivri koni
        const [tr, tb] = G.tirnak, rn = s8(tr); PAR.forEach((Z, f) => { const d = V3(Z[3][0] - Z[2][0], Z[3][1] - Z[2][1], Z[3][2] - Z[2][2]).normalize(), av = V3(0, 0, 1).addScaledVector(d, -d.z).normalize(), e1 = V3().crossVectors(d, av), kk = V3(...Z[3]).addScaledVector(d, 0.0015).addScaledVector(av, -0.0030 * kal), L = 0.0175 * tb, tas = p.length / 3, kb = KM[f === 4 ? 3 : f ? 7 : 5]; for (let j = 0; j <= 5; j++) { const q = j / 5, c = kk.clone().addScaledVector(d, L * q).addScaledVector(av, L * 0.36 * q * q), rr = 0.0037 * (0.75 + 0.25 * tb) * Math.pow(1 - q, 0.7) + 0.0002; for (let w = 0; w < 7; w++) { const h = w / 7 * 2 * PI, u = e1.clone().multiplyScalar(cos(h)).addScaledVector(av, sin(h) * 0.85); ek(yer(c.clone().addScaledVector(u, rr).toArray()), yon(u.clone().addScaledVector(d, 0.2).normalize().toArray()), yon(d.toArray()), rn, [0, 3, 80, 255], [w / 7, q], [kb, 0, 0, 0], [255, 0, 0, 0]); } } for (let j = 0; j < 5; j++) for (let w = 0; w < 7; w++) { const A = tas + j * 7 + w, D = tas + j * 7 + (w + 1) % 7; bI.push(A, D, A + 7, D, D + 7, A + 7); } });
      }
    }
    const A = (a, b, nrm) => new T.BufferAttribute(a, b, !!nrm), at = { position: A(new Float32Array(p), 3), normal: A(new Int16Array(nr), 4, 1), tarak: A(new Int16Array(tk), 4, 1), renk: A(new Uint8Array(rk), 4, 1), oz: A(new Uint8Array(oz), 4, 1), uv: A(new Float32Array(uv), 2), skinIndex: A(new Uint8Array(si), 4), skinWeight: A(new Uint8Array(sw), 4, 1) }, g = new T.BufferGeometry(); for (const e in at) g.setAttribute(e, at[e]); g.setIndex(A(new Uint16Array(bI), 1)); kure(g); g.userData.paylasimli = true;
    return (elDepo[tur] = { at, g, kI: kI.length ? A(new Uint16Array(kI), 1) : null, kat: {} });
  }

  // ---------- Göz ----------
  const gozGeo = new T.SphereGeometry(1, 28, 20), kapakU = new T.SphereGeometry(1, 26, 10, 0, PI * 2, 0, PI * 0.5), kapakA = new T.SphereGeometry(1, 26, 10, 0, PI * 2, PI * 0.5, PI * 0.5);
  const gozMal = {}, kapakMal = {};
  function gozM(tur, b) {
    if (gozMal[tur]) return gozMal[tur]; const m = new T.MeshPhysicalMaterial({ roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02 }); m.name = 'goz'; m.userData.paylasimli = true; const U = { zIris: { value: new T.Color(b.iris) }, zYatay: { value: b.bebek }, zOlu: { value: 0 } };
    m.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gV;').replace('#include <project_vertex>', '#include <project_vertex>\n\tgP = position; gV = ( inverse( modelViewMatrix ) * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz - position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 gP, gV; uniform vec3 zIris; uniform float zYatay; uniform sampler2D zGurultu;').replace('#include <lights_physical_fragment>', /* glsl */`
	{ vec3 q = normalize( gP ), v = normalize( gV ); float on = smoothstep( 0.0, 0.3, q.z ); vec2 p = q.xy - v.xy / max( 0.35, v.z ) * 0.16 * on; float r = length( p ), a = atan( p.y, p.x ), ti = texture2D( zGurultu, vec2( a * 1.27, r * 0.22 ) ).b, t2 = texture2D( zGurultu, vec2( a * 3.1, r * 0.4 + 0.3 ) ).g;
	  float bb = zYatay > 0.5 ? length( pow( abs( p ) / vec2( 0.44, 0.165 ), vec2( 2.6 ) ) ) : r / 0.34; vec3 ir = zIris * ( 0.40 + 1.5 * ti * t2 + 0.55 * smoothstep( 0.62, 0.30, r ) ); ir = mix( ir, zIris * 0.14, smoothstep( 0.62, 0.80, r ) );
	  vec3 ak = mix( vec3( 0.30, 0.22, 0.17 ), vec3( 0.10, 0.045, 0.035 ), smoothstep( 0.80, 1.0, length( q.xy ) ) ); vec3 c = mix( ir, ak, smoothstep( 0.80, 0.87, r ) ); c = mix( vec3( 0.0015 ), c, smoothstep( 0.92, 1.12, bb ) ); if ( q.z < 0.0 ) c = ak * 0.5;
	  c *= 0.42 + 0.58 * smoothstep( 0.75, 0.05, q.y ); diffuseColor.rgb = c; roughnessFactor = 0.22; }
#include <lights_physical_fragment>`); };
    m.customProgramCacheKey = () => 'goz2'; return (gozMal[tur] = m);
  }
  function kapakM(tur, b) {
    if (kapakMal[tur]) return kapakMal[tur]; const m = new T.MeshStandardMaterial({ roughness: 0.5, side: T.DoubleSide }); m.color.setRGB(...b.kapak.map(v => Math.pow(v / 255, 2.2))); m.name = 'kapak'; m.userData.paylasimli = true;
    m.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tgP = position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 gP; uniform sampler2D zGurultu;').replace('#include <lights_physical_fragment>', 'float gk = texture2D( zGurultu, gP.xy * vec2( 0.7, 1.9 ) ).b; diffuseColor.rgb *= ( 0.55 + 0.8 * gk ) * mix( 0.16, 1.0, smoothstep( 0.02, 0.20, abs( gP.y ) ) ); roughnessFactor = 0.42 + 0.3 * gk;\n#include <lights_physical_fragment>'); }; m.customProgramCacheKey = () => 'kapak1'; return (kapakMal[tur] = m);
  }

  // ================= Aksesuarlar =================
  const boruG = (nok, r, seg = 40, yan = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(nok.map(q => new T.Vector3(...q))), seg, r, yan), M = {};
  const pirinc = () => (M.pirinc ??= Object.assign(new T.MeshStandardMaterial({ color: 0xc9973f, metalness: 1, roughness: 0.26 }), { userData: { paylasimli: true } }));
  function yuzeyZ(tur, x0, y0) { const P = basAc(tur).at.position.array; let z = 0; for (let i = 0; i < P.length; i += 3) if (abs(P[i] - x0) < 0.007 && abs(P[i + 1] - y0) < 0.009 && P[i + 2] > z) z = P[i + 2]; return z || 0.1; }
  function gozluk(k, tur, b, koyu, tek) {
    const g = new T.Group(), G = b.goz, cam = koyu ? (M.koyu ??= Object.assign(new T.MeshPhysicalMaterial({ color: 0x0a0a0c, roughness: 0.04, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.90 }), { userData: { paylasimli: true } })) : (M.cam ??= Object.assign(new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.13, clearcoat: 1, depthWrite: false }), { userData: { paylasimli: true } })), r = G.R * (koyu ? 1.95 : 1.62), uz = G.R + (koyu ? 0.0125 : 0.0110), tl = pirinc();
    const n = new T.Vector3(...G.n), n2 = new T.Vector3(n.x * 0.70, n.y, n.z + n.x * 0.30).normalize(), C = new T.Vector3(...G.C).addScaledVector(n, uz), L = [];
    for (const s of tek ? [1] : [1, -1]) { const m = new T.Matrix4().lookAt(new T.Vector3(n2.x * s, n2.y, n2.z), new T.Vector3(), new T.Vector3(0, 1, 0)), h = new T.Group(); h.quaternion.setFromRotationMatrix(m); h.position.set(C.x * s, C.y, C.z); h.add(new T.Mesh(new T.TorusGeometry(r, 0.0016, 8, 40), tl)); const cm = new T.Mesh(new T.SphereGeometry(r * 3, 28, 8, 0, PI * 2, 0, Math.asin(1 / 3)), cam); cm.rotation.x = PI / 2; cm.position.z = -r * 3 * cos(Math.asin(1 / 3)); cm.renderOrder = 3; h.add(cm); g.add(h); h.updateMatrix(); L.push(h); }
    if (!tek) {      // köprü burnun üstünden, saplar şakaktan
      const ic = new T.Vector3(-r, 0.004, 0).applyMatrix4(L[0].matrix), zk = max(yuzeyZ(tur, 0, ic.y) + 0.004, ic.z), k2 = [[ic.x, ic.y, ic.z], [ic.x * 0.5, ic.y + 0.005, kar(ic.z, zk, 0.75)], [0, ic.y + 0.007, zk], [-ic.x * 0.5, ic.y + 0.005, kar(ic.z, zk, 0.75)], [-ic.x, ic.y, ic.z]]; g.add(new T.Mesh(boruG(k2, 0.0015), tl)); const ds = new T.Vector3(r, 0.004, 0).applyMatrix4(L[0].matrix), kx = max(ds.x + 0.004, abs(b.kulak?.[0] || 0.08) + 0.012); for (const s of [1, -1]) g.add(new T.Mesh(boruG([[ds.x * s, ds.y, ds.z], [kar(ds.x, kx, 0.7) * s, ds.y + 0.004, ds.z - 0.03], [kx * s, ds.y + 0.006, -0.02]], 0.0012), tl));
    } else { const a = new T.Vector3(0, -r, 0).applyMatrix4(L[0].matrix); g.add(new T.Mesh(boruG([a.toArray(), [a.x + 0.012, a.y - 0.03, a.z - 0.004], [a.x + 0.02, a.y - 0.08, a.z - 0.02], [a.x + 0.01, a.y - 0.13, a.z - 0.05]], 0.0007), tl)); }
    k.kafa.add(g); g.traverse(m => { if (m.isMesh) m.castShadow = !m.material.transparent; }); return g;
  }
  // tutam tutam bıyık: baş malzemesiyle (kafaya bağlı şeritler)
  function biyik(k, b) {
    const r = rast(17), P = [], N = [], D = [], C = [], O = [], U = [], S = [], W = [], I = [], bn = b.burun, y0 = b.kus ? b.agizY + 0.012 : bn[1] - 0.020, z0 = b.kus ? 0.085 : bn[2] - 0.012;
    for (const s of [1, -1]) for (let i = 0; i < 46; i++) { const q = r(), L = 0.055 + 0.035 * r(), n = P.length / 3, x0 = 0.004 + 0.020 * q, kal = (r() - 0.5) * 0.012; for (let j = 0; j <= 6; j++) { const t = j / 6, x = x0 + L * t * 0.95, y = y0 + kal * (1 - t) - 0.020 * sin(t * 2.4) + 0.030 * t * t * t, z = z0 + 0.012 * (1 - q) - x * 0.62 + 0.012 * sin(t * PI) + 0.003 * r(), w = 0.0065 * (1 - t * 0.8); for (const e of [-1, 1]) { P.push(s * x, y + e * w * 0.5, z); N.push(s * 0.35, 0.35 * e, 0.9); D.push(s * 0.9, 0, -0.3); C.push(42 + 22 * q, 26 + 14 * q, 16 + 9 * q); O.push(0, 6 / 255, 0.45, 1); U.push(e * 0.5 + 0.5, t); S.push(65, 0, 0, 0); W.push(1, 0, 0, 0); } if (j) { const a = n + j * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); } } }
    const g = new T.BufferGeometry(), F = (a, c) => new T.Float32BufferAttribute(a, c); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(N, 3)); g.setAttribute('tarak', F(D, 3)); g.setAttribute('renk', F(C.map(v => v / 255), 3)); g.setAttribute('oz', F(O, 4)); g.setAttribute('uv', F(U, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(S), 4)); g.setAttribute('skinWeight', F(W, 4)); g.setIndex(I); kure(g); const m = B.ag(k.B, g, mal('bas'), 'biyik'); m.receiveShadow = true; k.ic.add(m); k.kendi.push(g);
  }
  function cicek(h, x, y, z, yon) {
    const g = new T.Group(), sp = new T.Shape(); sp.moveTo(0, 0); sp.bezierCurveTo(0.004, 0.004, 0.0065, 0.016, 0.0035, 0.024); sp.quadraticCurveTo(0, 0.027, -0.0035, 0.024); sp.bezierCurveTo(-0.0065, 0.016, -0.004, 0.004, 0, 0); const pg = new T.ShapeGeometry(sp, 8), q = pg.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, 0.0045 * sin(q.getY(i) / 0.026 * PI) - abs(q.getX(i)) * 0.35); pg.computeVertexNormals();
    const by = M.yaprak ??= Object.assign(new T.MeshStandardMaterial({ color: 0xf2ede0, roughness: 0.62, side: T.DoubleSide }), { userData: { paylasimli: true } }), sr = M.sari ??= Object.assign(new T.MeshStandardMaterial({ color: 0xc98a12, roughness: 0.85 }), { userData: { paylasimli: true } }); for (let i = 0; i < 17; i++) { const m = new T.Mesh(pg, by); m.rotation.z = i / 17 * PI * 2; m.position.z = (i % 2) * 0.0012; m.rotation.order = 'ZXY'; m.rotation.x = 0.22 + (i % 3) * 0.07; g.add(m); } const o = new T.Mesh(new T.SphereGeometry(0.0085, 16, 10), sr); o.scale.z = 0.55; o.position.z = 0.002; g.add(o); g.position.set(x, y, z); g.rotation.set(-0.15, yon, 0); g.scale.setScalar(1.15); h.add(g); g.traverse(m => { m.castShadow = true; });
  }
  function tuyTak(h, x, y, z) {
    const P = [], N = [], U = [], I = [], n = 16; for (let i = 0; i <= n; i++) { const t = i / n, w = 0.0125 * Math.pow(sin(PI * min(1, 0.10 + t * 0.92)), 0.6), cy = y + 0.17 * t, cz = z - 0.03 * t - 0.11 * t * t; for (const e of [-1, 1]) { P.push(x + 0.010 * t, cy + e * w * 0.45, cz + e * w); N.push(1, 0.1 * e, 0); U.push(e * 0.5 + 0.5, t); } if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
    if (!M.tuy) { M.tuy = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, side: T.DoubleSide, alphaToCoverage: true }); M.tuy.userData.paylasimli = true; M.tuy.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 tU;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttU = uv;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 tU; uniform sampler2D zGurultu;\nfloat tA = 1.0;').replace('#include <lights_physical_fragment>', 'float a = abs( tU.x * 2.0 - 1.0 ), ys = texture2D( zGurultu, vec2( tU.y * 1.3, a * 0.08 + step( 0.5, tU.x ) * 0.4 ) ).b; tA = smoothstep( 1.0, 0.88, a + 0.7 * smoothstep( 0.60, 0.70, ys ) ); if ( tA < 0.2 ) discard; vec3 c = mix( vec3( 0.55, 0.045, 0.025 ), vec3( 0.80, 0.74, 0.62 ), smoothstep( 0.42, 0.46, tU.y ) ); c = mix( c, vec3( 0.03 ), smoothstep( 0.78, 0.82, tU.y ) ); c *= 0.78 + 0.35 * sin( ( tU.y * 130.0 + a * 26.0 ) ); c = mix( c, vec3( 0.62, 0.55, 0.42 ), smoothstep( 0.09, 0.03, a ) ); diffuseColor.rgb = max( c, vec3( 0.01 ) );\n#include <lights_physical_fragment>').replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.a = tA;'); }; M.tuy.customProgramCacheKey = () => 'saptuy'; }
    const m = new T.Mesh(g, M.tuy); m.castShadow = true; h.add(m);
  }
  // Puro (kurbağa): sarma yaprak, kor uç; dumanı sahne çizer
  function puro(k, yer) {
    const g = new T.Group(), yp = M.puro ??= Object.assign(new T.MeshStandardMaterial({ color: 0x3d2413, roughness: 0.82 }), { userData: { paylasimli: true } }), kul = M.kul ??= Object.assign(new T.MeshStandardMaterial({ color: 0x8f8a84, roughness: 1 }), { userData: { paylasimli: true } }), kr = new T.MeshStandardMaterial({ color: 0x2a0a04, emissive: 0xff4a10, emissiveIntensity: 3, roughness: 1 }), bn = pirinc(), s = (r1, r2, h, m, y) => { const q = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 18), m); q.position.y = y; q.castShadow = true; g.add(q); return q; };
    s(0.0072, 0.0062, 0.082, yp, 0.036); s(0.0074, 0.0072, 0.010, bn, 0.022); s(0.0066, 0.0071, 0.010, kul, 0.081); s(0.0064, 0.0066, 0.003, kr, 0.0865); g.position.set(yer[0], yer[1], yer[2] - 0.012); g.rotation.set(PI / 2 + 0.12, 0, -0.32); k.agizdaki = g; k.puroUcu = kr; k.kafa.add(g); k.puroNokta = new T.Object3D(); k.puroNokta.position.y = 0.09; g.add(k.puroNokta);
  }

  // ================= Kur =================
  const BIRIM = Float64Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1);
  function yap(tur, secenek = {}) {
    if (!BILGI[tur]) tur = 'horoz'; const G = secenek.giyim || GIYIM[tur], giy = secenek.kiyafet || {}, renk = { ...G.renk }, d = basAc(tur), b = d.b, olc = G.olcek || 1; for (const a of ['gomlek', 'yelek']) if (RENKLER[a].includes(giy[a])) renk[a] = giy[a];
    const kok = new T.Group(), ic = new T.Group(), kafa = new T.Group(); ic.scale.setScalar(olc); kok.add(ic); ic.add(kafa); kafa.matrixAutoUpdate = false; kok.name = 'hayvan-' + tur;
    const k = { tur, kok, ic, kafa, govde: ic, ayakta: !!secenek.ayakta, b, G, olcek: olc, B: B.kur(G.govde, { olcek: olc }), kendi: [], yaw: 0, pitch: 0, hedefYaw: 0, hedefPitch: 0, kirp: 0, sonrakiKirp: 1 + random() * 3, tepki: null, olu: false, oluOran: 0, oluT: 0, faz: random() * 10, kartSayisi: -1, ifade: 'normal', ifadeSure: 0, konusma: 0, konusmaHedef: 0, otoKonus: 0, yuru: 0, adim: 0, hedefAci: undefined, tabancaTut: false, tabancaKolu: 0, sol: secenek.ayakta ? 'sarkik' : 'masa', sag: secenek.ayakta ? 'sarkik' : 'masa', solV: null, sagV: null, is: secenek.is || null, bas: G.bas || 1, kapak: 0.8, kas: 0, kasY: 0, dudak: 0, kulak: 0, kulakT: 0, gozX: 0, gozY: 0, sav: V3(0, 0, 0), savV: V3(0, 0, 0), eskiKafa: null, vur: 0, birinci: false, sapkaVar: true };
    // gövde: renkleri kişiye özel
    const boya = {}; for (const e in G.boya) boya[e] = { ...G.boya[e] }; for (const m of G.gomlek) { boya[m] = { ...(boya[m] || {}), r: renk.gomlek }; if (G.cizgili) boya[m].s = 40; } for (const m of G.yelek) { boya[m] = { ...(boya[m] || {}), r: renk.yelek }; if (G.yunlu) { boya[m].d = 10; boya[m].s = 4; } }
    // ceketlilerde yakanın dışında kalan gömlek ve yelek parçaları ceket kumaşına döner
    const ck = { doktor: [6, 7, 10, 12], kumarbaz: [5, 6, 9, 11] }[G.govde]; if (ck) { const s = B.V.tip[G.govde].s; boya.yer = (no, x, y) => (no === ck[0] || no === ck[1] || no === ck[2]) && y > 1.395 * s && abs(x) > (0.066 + 0.05 * max(0, 1.44 * s - y)) * s ? ck[3] : no; }
    const gg = B.boyali('tip', G.govde, boya), gv = k.gov = B.ag(k.B, gg, B.mal('giysi'), 'govde'); k.kendi.push(gg); gv.castShadow = gv.receiveShadow = true; gv.customDepthMaterial = B.golgeMal(); ic.add(gv); const A = gg.userData.aralik; k.lodSec = l => { k.lod = l; gg.setDrawRange(A[l][0], A[l][1]); }; k.lodSec(Gorsel.kalite === 'dusuk' || secenek.uzak ? 1 : 0);
    // baş
    const by = k.basAg = B.ag(k.B, d.g, mal('bas'), 'bas'); by.castShadow = by.receiveShadow = true; ic.add(by); const kn = max(5, Math.round((Gorsel.A.kurk || 14) * (secenek.uzak ? 0.6 : 1))); if (d.kI) { const q = k.kurkAg = B.ag(k.B, katli(d, kn), mal('kurk'), 'kurk'); q.receiveShadow = true; q.renderOrder = 1; ic.add(q); }
    const e = elAc(tur); if (e.g) { const q = k.tirAg = B.ag(k.B, e.g, mal('bas'), 'tirnak'); q.castShadow = q.receiveShadow = true; ic.add(q); } if (e.kI) { const q = k.elAg = B.ag(k.B, katli(e, max(4, Math.round(kn * 0.55))), mal('kurk'), 'elkurk'); q.receiveShadow = true; q.renderOrder = 1; ic.add(q); }
    { const D = k.B.isk.boneMatrices, q = (B.KISI + 5) * 4, u = new T.Color(G.uc ? G.uc[0] : '#ffffff'); D[q] = u.r; D[q + 1] = u.g; D[q + 2] = u.b; D[q + 3] = G.uc ? G.uc[1] : 0; }
    // gözler ve kapaklar
    const gz = b.goz; k.gozler = [1, -1].map(s => { const g = new T.Group(), m = new T.Matrix4().makeBasis(V3(gz.E[0], gz.E[1] * s, gz.E[2] * s), V3(gz.G[0] * s, gz.G[1], gz.G[2]), V3(gz.n[0] * s, gz.n[1], gz.n[2])); g.quaternion.setFromRotationMatrix(m); g.position.set(gz.C[0] * s, gz.C[1], gz.C[2]); const kure2 = new T.Mesh(gozGeo, gozM(tur, b)), us = new T.Mesh(kapakU, kapakM(tur, b)), al = new T.Mesh(kapakA, kapakM(tur, b)); kure2.scale.setScalar(gz.R); us.scale.setScalar(gz.R + 0.0011); al.scale.setScalar(gz.R + 0.0009); us.receiveShadow = al.receiveShadow = kure2.receiveShadow = true; g.add(kure2, us, al); kafa.add(g); return { g, kure: kure2, us, al, s }; });
    sapkaTak(k, giy.sapka); if (G.gozluk && giy.aksesuar !== 'gozluk') k.gozlukG = gozluk(k, tur, b, false); if (tur === 'kurbaga' && !secenek.temiz) puro(k, b.puro);
    if (tur === 'kaplumbaga' && !secenek.temiz) { const kb = basAc('kabuk'), m = B.ag(k.B, kb.g, mal('bas'), 'kabuk'); m.castShadow = m.receiveShadow = true; k.kabuk = m; ic.add(m); }
    switch (giy.aksesuar) { case 'gozluk': k.gozlukG = gozluk(k, tur, b, true); break; case 'monokl': gozluk(k, tur, b, false, true); break; case 'biyik': biyik(k, b); break; case 'cicek': if (k.sapka) cicek(k.sapka, 0.055 * k.sapkaO, 0.030, 0.082 * k.sapkaO, 0.55); break; case 'tuy': if (k.sapka) tuyTak(k.sapka, 0.090 * k.sapkaO, 0.028, 0.005); break; }
    // eller: sağ elde tutulan (tabanca, bardak…) ve sol elde kart yelpazesi
    k.sagEl = new T.Group(); k.solEl = new T.Group(); k.sagEl.matrixAutoUpdate = k.solEl.matrixAutoUpdate = false; k.elKartlari = new T.Group(); ic.add(k.sagEl, k.solEl, k.elKartlari);
    k.kollar = [{ omuz: new T.Object3D(), el: k.solEl, y: -1 }, { omuz: new T.Object3D(), el: k.sagEl, y: 1 }]; guncelle(k, 0, 0.0001); return k;
  }
  function sapkaTak(k, renk) {
    const [kalip, r0, r1, boy = 1] = k.G.sapka, s = k.b.sapka, [f, bn] = FELT[kalip], g = B.boyali('sapka', kalip, { [f]: { r: RENKLER.sapka.includes(renk) ? renk : r0 }, [bn]: { r: r1 } }), h = k.sapka = new T.Group(), m = new T.Mesh(g, B.mal('esya')), H = HALKA[kalip]; k.kendi.push(g); m.castShadow = m.receiveShadow = true; m.scale.set(s.o, s.o * boy, s.o); m.position.set(-H[0] * s.o, -H[1] * s.o * boy, -H[2] * s.o); h.add(m); h.position.set(0, s.y + 0.016, s.z - 0.010); h.rotation.x = s.egim - (k.G.sy ?? 0.14); h.name = 'sapka'; k.sapkaO = s.o; k.kafa.add(h);
    if (kalip === 'madenci') { k.lamba = new T.Object3D(); k.lamba.position.set(0, 0.03, 0.16 * s.o); h.add(k.lamba); }
  }
  // şapka başından ayrılır (vurulunca uçar): sahne istediği gibi savurur
  function sapkaCikar(k, sahne) { if (!k.sapka || !k.sapkaVar) return null; k.sapkaVar = false; k.kok.updateMatrixWorld(true); const h = k.sapka; sahne.attach(h); return h; }
  function yokEt(k) { if (!k || k.yok) return; k.yok = true; k.kok.removeFromParent(); k.sapka?.removeFromParent(); k.kendi.forEach(g => g.dispose()); k.B.isk.dispose(); if (k.puroUcu) k.puroUcu.dispose(); }

  // ---------- Eldeki kartlar: yelpaze ----------
  function kartlariAyarla(k, adet, sirt, yuzler) {
    if (k.kartSayisi === adet && !yuzler) return; k.kartSayisi = adet; const g = k.elKartlari; while (g.children.length) g.remove(g.children[0]); const n = min(adet, 14), ac2 = min(0.17, 1.15 / max(1, n - 1));
    for (let i = 0; i < n; i++) { const m = Kart.mesh(yuzler?.[i] || 'sirt'), a = (i - (n - 1) / 2) * ac2, R = 0.115; m.position.set(sin(a) * R, cos(a) * R - R + 0.050, i * 0.0009); m.rotation.z = -a; m.rotation.y = 0.05; m.castShadow = m.receiveShadow = true; m.userData.sira = i; g.add(m); }
  }

  // ================= Tepkiler =================
  const TEPKI_IFADE = { zipla: 'korkmus', titre: 'korkmus', gul: 'mutlu', bagir: 'kizgin', rahat: 'mutlu', dusun: 'supheli', salla: 'mutlu', oksur: 'korkmus', bogul: 'korkmus' };
  function tepki(k, tur, sure = 1.4) { if (k.olu) return; k.tepki = { tur, t: 0, sure }; ifade(k, TEPKI_IFADE[tur] || 'normal', sure + 0.4); if (tur === 'bagir' || tur === 'gul') konus(k, sure * 0.8); }
  function ifade(k, tur, sure = 2) { k.ifade = tur; k.ifadeSure = sure; }
  function konus(k, sure = 1.2) { k.otoKonus = max(k.otoKonus, sure); }
  function oldur(k, hemen) { if (k.olu) return; k.olu = true; k.tepki = null; k.oluT = hemen ? 9 : 0; k.oluOran = hemen ? 1 : 0; k.elKartlari.visible = false; k.sag = 'olu'; k.sol = 'olu'; k.sagGec = k.solGec = null; k.uzanma = null; }
  // sağ el bir noktaya uzanır (kök uzayında ya da dünya noktası), geri döner. p: THREE.Vector3 (dünya)
  function uzan(k, p, sure = 0.75, el = 'sag') { if (k.olu) return; k.kok.updateWorldMatrix(true, false); k.uzanma = { p: k.ic.worldToLocal(p.clone()), t: 0, sure, el, x: k.ic.worldToLocal(p.clone()).x }; }
  function vurul(k, siddet = 1) { k.vur = siddet; }

  // ---------- El duruşları ----------  (metre; x dışa doğru, y yerden, z öne; dünya ölçüsü, içeride ölçeğe bölünür)
  const EY = V3(0, 1.2, 0.2), Q0 = new T.Quaternion(0, 1, 0, 0), _b = V3(), don = (q, [x, y, z]) => { _b.set(x, y, z).applyQuaternion(q); return [_b.x, _b.y, _b.z]; }, BEN = [[-0.052, -0.055, -0.040], [0.60, 0.80, 0], [-0.80, 0.60, 0], 0.0, 0.0, 0.92], SIL = [[0.128, -0.178, -0.400], [-0.44, 0.36, 0.82], [0.17, 0.90, -0.30]];
  const E = B.elP, KAVRA = [-0.05, 0.34, 0.30, 0.34, 0], _tp = V3(), _ti = new T.Matrix4(), EL_POZ = {
    masa: (k, y, t) => { const s = y ? 1 : 0.94, v = 0.004 * sin(t * 1.1 + y * 2), tik = k.tik > 0 && y ? 0.5 + 0.5 * sin(t * 11) : 0; return E(0.215 * s, 0.808 + v, 0.360 + (y ? 0.02 : 0), -0.42, -0.10, 0.90, -0.80, 0.52, 0.22, 0.05, 0.26, 0.20 - 0.22 * tik, 0.26); },
    kart: (k, y, t) => { const s = 0.006 * sin(t * 0.8), u = k.kartU || 0, h = k.kartH, v = E(0.082, 0.955 + s, 0.300, -0.62, 0.50, 0.60, -0.18, 0.80, -0.55, 0.05, 0.50, 0.42, 0.30); if (u > 0.001 && h) { v[0] = kar(v[0], h.x, u); v[1] = kar(v[1], h.y + s, u); v[2] = kar(v[2], h.z, u); } return v; },
    kartAl: () => E(0.010, 0.985, 0.335, -0.55, 0.42, 0.62, -0.42, 0.80, -0.20, -0.10, 0.42, 0.30, 0.42),
    // kartların tutulduğu yer (k.elYer) bakışla birlikte gelir: parmaklar arkada, başparmak önde
    kartBen: k => { const g = k.elYer || EY, a = k.elYon || Q0, [q, r, n] = BEN, w = don(a, q), f = don(a, r), h = don(a, n); return E(g.x + w[0], g.y + w[1], g.z + w[2], f[0], f[1], f[2], h[0], h[1], h[2], 0.35, BEN[3], BEN[4], BEN[5]); },
    kartAlBen: k => { const g = k.elYer || EY, a = k.elYon || Q0, w = don(a, [0.125, 0.000, 0.035]), f = don(a, [-0.72, 0.60, -0.35]), h = don(a, [-0.25, 0.30, 0.92]); return E(-g.x - w[0], g.y + w[1], g.z + w[2], -f[0], f[1], f[2], -h[0], h[1], h[2], 0.1, 0.42, 0.30, 0.42); },
    cene: (k, y, t) => E(0.060, 1.085, 0.190, -0.42, 0.86, 0.12, -0.45, 0.10, -0.80, -0.25, 0.72, 0.24 + 0.06 * sin(t * 2.4), 0.25),
    goster: () => E(0.115, 1.075, 0.470, -0.20, 0.04, 0.98, -0.30, 0.94, 0.0, -0.20, 0.92, -0.05, 0.62),
    salla: (k, y, t) => E(0.360, 1.300, 0.160, 0.10 + 0.30 * sin(t * 13), 0.98, 0.12, -0.92, 0.12, 0.28, -0.30, 0.10, 0.08, 0.12),
    alin: (k, y, t) => E(0.085 - 0.10 * (0.5 + 0.5 * sin(t * 4)), 1.300, 0.170, -0.88, 0.40, 0.05, -0.20, 0.35, -0.85, -0.45, 0.28, 0.24, 0.3),
    panik: () => E(0.265, 1.165, 0.300, 0.10, 0.92, 0.32, -0.90, 0.12, 0.30, -0.25, 0.08, 0.05, 0.06),
    kahkaha: () => E(0.100, 0.900, 0.250, -0.90, 0.02, 0.35, -0.10, 0.96, 0.10, -0.20, 0.30, 0.26, 0.3),
    sarkik: (k, y, t) => { const s = sin(k.adim + (y ? 0 : PI)) * 0.13 * k.yuru; return E(0.270, 0.840 + abs(s) * 0.25, 0.045 + s, 0.05, -1, 0.18, -0.22, 0.12, 1, -0.05, 0.34, 0.28, 0.3); },
    olu: (k, y, t) => { const u = yum(0.18, 0.85, k.oluT); return y ? E(kar(0.30, 0.36, u), kar(0.95, 0.800, u), kar(0.33, 0.470, u), -0.20, -0.12, 0.95, -0.72, 0.62, 0.1, 0.10, 0.34, 0.28, 0.2) : E(kar(0.24, 0.30, u), kar(0.98, 0.800, u), kar(0.36, 0.560, u), -0.55, -0.10, 0.80, -0.62, 0.70, 0.2, 0.05, 0.22, 0.16, 0.2); },
    piyano: (k, y, t) => { const a = t * 1.35 + y * 2.1, x = 0.15 + 0.13 * sin(a * 0.62 + y), v = abs(sin(t * 5.4 + y * PI / 2)); return E(x, 0.845 + 0.028 * v, 0.350, -0.04, -0.20, 1, -1, 0.10, 0.05, 0.05, 0.22 + 0.25 * v, 0.12 + 0.35 * abs(sin(t * 8.1 + y)), 0.2); },
    bardak: (k, y, t) => (y ? E(0.045 + 0.016 * sin(t * 4.2), 1.175 + 0.010 * cos(t * 4.2), 0.300, -0.62, -0.45, 0.42, -0.30, 0.75, -0.40, -0.35, 0.62, 0.5, 0.55) : E(0.055, 1.120, 0.300, -0.72, 0.10, 0.58, -0.05, 0.96, -0.18, -0.10, 0.62, 0.58, 0.55)),
    // elin tuttuğu nesneye göre (k.tut.sag / k.tut.sol, dünya ölçüsü): p nesnenin ortası, f parmakların yönü, a başparmağın yönü
    // (a yerine n: avucun baktığı yön), R kalınlığın yarısı, el: [dirsek, yumruk, işaret, başparmak, omuz]
    kavra: (k, y, t) => {
      const h = y ? k.tut?.sag : k.tut?.sol; if (!h) return EL_POZ.masa(k, y, t); const s = y ? -1 : 1, o = k.olcek, C = k.ic.worldToLocal(_tp.copy(h.p)).multiplyScalar(o); C.x *= s; const yon = v => { const q = _ti.copy(k.ic.matrixWorld).invert(), r = v.clone().transformDirection(q); r.x *= s; return r; };
      let F = yon(h.f), A, N; if (h.n) { N = yon(h.n); F.addScaledVector(N, -F.dot(N)).normalize(); A = N.clone().cross(F); } else { A = yon(h.a); F.addScaledVector(A, -F.dot(A)).normalize(); N = F.clone().cross(A); }
      const u = h.R + 0.012 * o, w = 0.066 * o, e = h.el || KAVRA; return E(C.x - N.x * u - F.x * w, C.y - N.y * u - F.y * w, C.z - N.z * u - F.z * w, F.x, F.y, F.z, A.x, A.y, A.z, e[0], e[1], e[2], e[3], e[4] || 0);
    },
    oksur: (k, y, t) => E(0.082, 1.105 + 0.012 * sin(t * 21), 0.262, -0.80, 0.42, 0.06, -0.12, 0.40, -0.90, -0.20, 0.86, 0.60, 0.62),
    bogaz: (k, y, t) => E(0.100 + 0.006 * sin(t * 27), 1.020, 0.150, -0.80, 0.52, 0.02, -0.10, 0.62, -0.60, -0.30, 0.30, 0.24, 0.34),
    tut: () => E(0.200, 0.850, 0.330, -0.30, -0.05, 0.95, -0.35, 0.92, 0.05, 0.05, 0.86, 0.45, 0.70),
    // altıpat: şakağa dayanır (kendi gözünden: namlu yüzüne döner)
    silah: (k, y, t) => { const tr = k.titre * 0.004; const is = 0.46 + 0.36 * (k.tetikU || 0), bp = 0.62 - 0.42 * (k.horozU || 0); if (k.birinci) { const q = k.kamYon || Q0, c = k.kamYeri || EY, w = don(q, SIL[0]), f = don(q, SIL[1]), g = don(q, SIL[2]); return E(-c.x - w[0] + tr * sin(t * 31), c.y + w[1] + tr * sin(t * 37), c.z + w[2], -f[0], f[1], f[2], -g[0], g[1], g[2], -0.25, 0.92, is, bp); } const h = k.sakak, x = h.x + 0.245, yy = h.y - 0.072; return E(x + tr * sin(t * 31), yy + tr * sin(t * 37), h.z + 0.020, -0.955, 0.16, -0.06, -0.10, 0.94, 0.30, -0.42, 0.92, is, bp); },
    silahMasa: () => E(0.300, 0.845, 0.330, -0.12, -0.10, 0.98, -0.62, 0.78, 0.05, 0.0, 0.88, 0.40, 0.62),
    firlat: (k, y, t) => { const u = k.firlatT, a = yum(0, 0.42, u), b = yum(0.42, 0.62, u); return E(kar(kar(0.24, 0.34, a), 0.12, b), kar(kar(0.90, 1.38, a), 1.16, b), kar(kar(0.34, -0.06, a), 0.56, b), kar(0.05, -0.10, b), kar(0.75, 0.10, b), kar(-0.25, 0.95, b), -0.70, 0.45, 0.2, -0.35, kar(0.55, 0.05, b), kar(0.5, 0.02, b), kar(0.5, 0.1, b)); },
  };
  EL_POZ.kavra1 = EL_POZ.kavra2 = EL_POZ.kavra; const GECIS = { kavra: 0.30, kavra1: 0.24, kavra2: 0.34, oksur: 0.16, bogaz: 0.16, silah: 0.62, silahMasa: 0.42, kart: 0.45, masa: 0.5, olu: 0.30, panik: 0.12, goster: 0.22, firlat: 0.10, piyano: 0.4 };
  function kol(k, y, hedef, t, dt) {
    const a = y ? 'sag' : 'sol', G = a + 'G', V = a + 'V'; if (k[G]?.ad !== hedef) k[G] = { ad: hedef, u: k[V] ? 0 : 1, s: k[V] ? k[V].slice() : null, sure: GECIS[hedef] ?? 0.4 };
    const g = k[G]; g.u = min(1, g.u + dt / g.sure); const h = (EL_POZ[hedef] || EL_POZ.masa)(k, y, t); if (g.u < 1 && g.s) { const u = yum(0, 1, g.u), yay = sin(u * PI) * (hedef === 'silah' ? 0.03 : 0.035); for (let i = 0; i < 14; i++) h[i] = kar(g.s[i], h[i], u); h[1] += yay; } k[V] = h; return h;
  }

  // Göz kapağı (0 kapalı - 1 açık), kaş, dudak köşesi ve kulak hedefleri (ifadeye göre)
  const IFADE = {
    normal:  { ust: 0.62, alt: 0.55, kas: 0, kasY: 0, dudak: 0, kulak: 0 },
    kizgin:  { ust: 0.34, alt: 0.40, kas: 0.0075, kasY: -0.0050, dudak: -0.0050, kulak: -0.55 },
    korkmus: { ust: 1.00, alt: 1.00, kas: -0.0045, kasY: 0.0065, dudak: -0.0035, kulak: -0.80 },
    supheli: { ust: 0.24, alt: 0.18, kas: 0.0030, kasY: -0.0025, dudak: -0.0015, kulak: 0.15 },
    mutlu:   { ust: 0.52, alt: 0.12, kas: -0.0015, kasY: 0.0030, dudak: 0.0075, kulak: 0.20 },
  };
  const Q = new Float64Array(9), Q2 = new Float64Array(9), R1 = new Float64Array(9), D0 = [0, 0, 0];
  // baş kemiği: dönüş q, dönme merkezi c, kayma d (baş uzayında)
  function kemik(k, i, q, c, d) {
    const M2 = k.B.isk.boneMatrices, o = (64 + i) * 16, s = k.bas, P = k.B.P, b = B.BAS; B.carp(Q2, 0, R1, 0, q, 0); const x = c[0] - (q[0] * c[0] + q[1] * c[1] + q[2] * c[2]) + d[0], y = c[1] - (q[3] * c[0] + q[4] * c[1] + q[5] * c[2]) + d[1], z = c[2] - (q[6] * c[0] + q[7] * c[1] + q[8] * c[2]) + d[2];
    M2[o] = Q2[0] * s; M2[o + 1] = Q2[3] * s; M2[o + 2] = Q2[6] * s; M2[o + 3] = 0; M2[o + 4] = Q2[1] * s; M2[o + 5] = Q2[4] * s; M2[o + 6] = Q2[7] * s; M2[o + 7] = 0; M2[o + 8] = Q2[2] * s; M2[o + 9] = Q2[5] * s; M2[o + 10] = Q2[8] * s; M2[o + 11] = 0; M2[o + 12] = P[b * 3] + s * (R1[0] * x + R1[1] * y + R1[2] * z); M2[o + 13] = P[b * 3 + 1] + s * (R1[3] * x + R1[4] * y + R1[5] * z); M2[o + 14] = P[b * 3 + 2] + s * (R1[6] * x + R1[7] * y + R1[8] * z); M2[o + 15] = 1;
  }

  // ================= Her kare =================
  const _v = V3(), _v2 = V3(), _q = new T.Quaternion(), _m = new T.Matrix4(), HIZ = { x: 0, y: 0, z: 0 };
  function guncelle(k, t, dt) {
    if (k.yok) return; const f = t + k.faz, X = k.B.X, b = k.b, os = 1 / k.olcek; dt = min(dt, 0.1); if (k.olu) { k.oluT += dt; k.oluOran = min(1, k.oluOran + dt * 1.6); } else k.oluOran = max(0, k.oluOran - dt * 2);
    k.yaw = yak(k.yaw, k.hedefYaw + sin(f * 0.7) * 0.035, 0.15, dt); k.pitch = yak(k.pitch, k.hedefPitch + sin(f * 0.9) * 0.02, 0.15, dt); k.vur *= exp(-dt * 7); k.tik = (k.tik || 0) - dt; if (k.tik < -4 && random() < dt * 0.08) k.tik = 0.9 + random();
    X.fill(0); let egim = 0.06, bas = 0, donme = 0, yan = 0, omuz = 0, zipla = 0, titre = 0, hp = 0, hw = 0, hr = sin(f * 0.5) * 0.03, sagP = k.sag, solP = k.sol; const nefes = sin(f * 1.7); k.titre = k.ifade === 'korkmus' ? 1 : 0.35;
    if (k.ayakta) { B.ayak(X, 0, 0.10, 0.015, 0.14); B.ayak(X, 1, 0.10, -0.015, 0.14); X[B.CER] = 1; egim = 0.02; } else B.otur(k.B, X, 0.45);
    if (k.is === 'piyano') { sagP = solP = 'piyano'; egim = 0.12 + 0.03 * sin(f * 2.7); yan = 0.05 * sin(f * 1.35); hp += 0.20 + 0.05 * sin(f * 5.4); hr += 0.06 * sin(f * 1.35); } else if (k.is === 'bardak') { sagP = solP = 'bardak'; hp += 0.10; }
    if (k.kartSayisi > 0 && !k.olu && !k.is && k.elKartlari.visible) solP = k.birinci ? 'kartBen' : 'kart';
    if (k.tabancaTut && !k.olu) { sagP = k.silahAsama === 'masa' ? 'silahMasa' : 'silah'; if (sagP === 'silah') { hr += k.birinci ? 0 : -0.05; omuz += 0.03; } }
    // eldeki nesne (zar bardağı, kadeh): zayıf tutuşu tepkiler bozabilir
    const kv = k.olu ? null : k.tut; if (kv?.sag?.zayif) sagP = 'kavra' + (kv.sag.ad || ''); if (kv?.sol?.zayif) solP = 'kavra' + (kv.sol.ad || ''); if (k.uzat) egim += k.uzat; if (k.basGeri) { hp -= 0.52 * k.basGeri; egim -= 0.13 * k.basGeri; }
    // ---- tepkiler ----
    const tp = k.tepki; if (tp) {
      tp.t += dt; const p = tp.t / tp.sure; if (p >= 1) k.tepki = null; else {
        const z = sin(PI * min(1, p * 1.2)), serb = !k.tabancaTut && !k.is;
        if (tp.tur === 'zipla') { const u = yum(0, 0.10, p) * (1 - yum(0.35, 1, p)); egim -= 0.24 * u; zipla = 0.05 * sin(min(1, p * 4) * PI); omuz += 0.16 * u; hp -= 0.16 * u; if (serb && p < 0.55) { sagP = 'panik'; if (!solP.startsWith('kart')) solP = 'panik'; } }
        else if (tp.tur === 'titre') { titre = 1 - p * 0.6; omuz += 0.10 * z; hp += 0.10 * z; egim -= 0.05 * z; k.titre = 2.2; }
        else if (tp.tur === 'gul') { const h = abs(sin(tp.t * 11)); egim += -0.16 * z + 0.05 * h * z; hp += -0.26 * z + 0.10 * h * z; omuz += 0.09 * h * z; if (serb) sagP = 'kahkaha'; }
        else if (tp.tur === 'bagir') { egim += 0.26 * z; hp -= 0.12 * z; omuz += 0.04 * z; if (serb) sagP = 'goster'; hr += 0.03 * sin(tp.t * 22) * z; }
        else if (tp.tur === 'rahat') { egim -= 0.12 * z; hp += -0.24 * sin(PI * min(1, p * 1.6)) + 0.16 * yum(0.5, 0.9, p) * (1 - p); omuz -= 0.05 * z; if (serb && p > 0.12 && p < 0.80) sagP = 'alin'; }
        else if (tp.tur === 'dusun') { hr += 0.10 * sin(tp.t * 1.6) * z; hp += 0.05 * z; if (serb && p < 0.86) sagP = 'cene'; }
        else if (tp.tur === 'oksur') { const h = max(0, sin(min(1, p * 1.25) * PI * 3)) ** 2 * (1 - p * 0.5); egim += 0.10 * z + 0.20 * h; hp += 0.10 * z + 0.16 * h; omuz += 0.10 * h; hr += 0.05 * sin(tp.t * 19) * z; if (serb && p < 0.86) sagP = 'oksur'; k.konusmaHedef = max(k.konusmaHedef, h); }
        else if (tp.tur === 'bogul') { const h = 0.5 + 0.5 * sin(tp.t * 23); egim += -0.10 * z + 0.05 * h; hp += -0.20 * z; hr += 0.09 * sin(tp.t * 17); omuz += 0.14; sagP = 'bogaz'; solP = 'bogaz'; k.titre = 2; k.konusmaHedef = max(k.konusmaHedef, 0.5 + 0.4 * h); }
        else if (tp.tur === 'salla') { if (serb && p < 0.85) sagP = 'salla'; hr += 0.08 * z; }
      }
    }
    if (k.firlatT !== undefined) { k.firlatT += dt / 0.55; if (k.firlatT > 1.15) k.firlatT = undefined; else { sagP = 'firlat'; donme = -0.30 * yum(0, 0.42, k.firlatT) * (1 - yum(0.42, 0.62, k.firlatT)) + 0.22 * yum(0.42, 0.62, k.firlatT) * (1 - yum(0.7, 1.1, k.firlatT)); } }
    if (kv?.sag && !kv.sag.zayif) sagP = 'kavra' + (kv.sag.ad || ''); if (kv?.sol && !kv.sol.zayif) solP = 'kavra' + (kv.sol.ad || '');
    // ---- vurulma: önce kafa savrulur, sonra gövde masaya yığılır ----
    let oz = 0; if (k.olu) { const q = k.oluT, sv = exp(-q * 7) * sin(min(1, q * 9) * PI * 0.5), ds = q < 0.10 ? 0 : min(1, ((q - 0.10) / 0.62) ** 2), sek = q > 0.72 ? 0.035 * exp(-(q - 0.72) * 6) * abs(sin((q - 0.72) * 13)) : 0; oz = ds; egim = kar(egim, 1.10, ds) - sek * 2.4 - 0.10 * sv; yan = -0.34 * sv - 0.10 * ds; hr = -0.75 * sv + kar(hr * (1 - ds), 0.42, ds); hp = kar(hp + k.pitch, -0.62, ds); hw = kar(k.yaw - 0.30 * sv, 0.92, ds); omuz = 0.05 * ds; if (k.ayakta) egim = 0; }
    else { hp += k.pitch; hw = k.yaw; }
    if (k.vur > 0.01) { hp -= 0.35 * k.vur; egim -= 0.12 * k.vur; hr += 0.10 * k.vur * sin(f * 30); }
    // ---- yürüyüş ----
    if (k.ayakta) {
      const y = k.yuru; k.adim += dt * y * 2 * PI * (1.15 / 1.24) * 0.98; const u = k.adim / (2 * PI), c = cos(k.adim); for (let i = 0; i < 2; i++) { const q = ((u + i * 0.5) % 1 + 1) % 1, S = 0.62 * 1.24 / 2; let z, h = 0, eg = 0; if (q < 0.62) { z = kar(S, -S, q / 0.62) * 0.98; eg = q < 0.10 ? -0.22 * (1 - q / 0.10) : q > 0.44 ? 0.50 * yum(0.44, 0.62, q) : 0; } else { const w = (q - 0.62) / 0.38; z = kar(-S, S, yum(0, 1, w)); h = 0.055 * sin(PI * w); eg = kar(0.55, -0.24, yum(0, 0.9, w)); } B.ayak(X, i, 0.085, z * y + 0.01, 0.10, h * y, eg * y); }
      X[B.KY] = -0.030 * y + 0.018 * y * cos(2 * k.adim + PI * 0.9); X[B.KW] = -0.10 * c * y; X[B.GW] += 0.16 * c * y; X[B.HW] -= 0.06 * c * y; X[B.KR] = 0.035 * sin(k.adim) * y; X[B.BR] = -0.035 * sin(k.adim) * y; egim += 0.03 * y;
      if (y < 0.5) { X[B.KX] = 0.022 * sin(f * 0.6) * (1 - y * 2); X[B.KR] += 0.03 * sin(f * 0.6) * (1 - y * 2); }
    }
    const tr = titre ? (random() - 0.5) * 0.030 * titre : 0; X[B.KP] += egim * 0.42 * (k.ayakta ? 1 : 1); X[B.BP] = egim * 0.30; X[B.GP] = egim * 0.28 - 0.008 * nefes; X[B.KR] += yan * 0.4; X[B.BR] += yan * 0.3; X[B.GR] = yan * 0.3 + tr; X[B.GW] += donme + (k.olu ? 0 : k.yaw * 0.16); X[B.KY] += zipla * os;
    const du = k.olu ? 1 - oz : 1; X[B.HW] += (hw - (k.olu ? 0 : k.yaw * 0.16)) + tr * 1.6; X[B.HP] += hp - egim * 0.86 * du; X[B.HR] = hr + tr;
    // ---- kollar ----
    const h1 = b.goz.C; k.sakak ??= V3(); k.sakak.set((h1[0] + 0.030) * k.bas, 1, 0.02); const uz = k.uzanma;
    for (let y = 0; y < 2; y++) {
      if (y && sagP === 'silah') { const P = k.B.P, q = B.BAS * 3; k.sakak.set((abs(P[q]) + (h1[0] + 0.028) * k.bas) * k.olcek, (P[q + 1] + (h1[1] + 0.012) * k.bas) * k.olcek, (P[q + 2] + (h1[2] - 0.045) * k.bas) * k.olcek); }
      let v = kol(k, y, y ? sagP : solP, t, dt);
      if (uz && (uz.el === 'sag') === !!y) {      // kartı alıp masaya koyma
        const p = uz.t / uz.sure, a = yum(0, 0.22, p), c = yum(0.26, 0.56, p), g = yum(0.70, 1, p), hz = E(kis((y ? -uz.p.x : uz.p.x), -0.18, 0.5) * k.olcek + 0.005, uz.p.y * k.olcek + 0.060 + 0.07 * sin(PI * c), min(0.60, uz.p.z * k.olcek - 0.105), -0.30, -0.28, 0.92, -0.80, 0.50, 0.12, 0, kar(0.45, 0.18, c), kar(0.35, 0.10, c), kar(0.45, 0.2, c)), al = k.birinci ? EL_POZ.kartAlBen(k) : EL_POZ.kartAl(k); const w = v.slice(); for (let i = 0; i < 14; i++) w[i] = kar(kar(kar(v[i], al[i], solP.startsWith('kart') && y ? a : 0), hz[i], c), v[i], g); v = w;
      }
      v = v.slice(); v[0] *= os; v[1] *= os; v[2] *= os; v[13] += omuz + 0.010 * nefes + (y ? (k.omuzSag || 0) : 0); B.kolYaz(X, y, v);
    }
    if (uz) { uz.t += dt; if (uz.t >= uz.sure) k.uzanma = null; }
    B.coz(k.B);
    // ---- baş kemikleri ----
    { const R = k.B.R, o = B.BAS * 9; for (let i = 0; i < 9; i++) R1[i] = R[B.BOYUN * 9 + i]; kemik(k, 0, BIRIM, D0, D0); for (let i = 0; i < 9; i++) R1[i] = R[o + i]; kemik(k, 1, BIRIM, D0, D0); }
    if (k.ifadeSure > 0) { k.ifadeSure -= dt; if (k.ifadeSure <= 0) k.ifade = 'normal'; } const F = IFADE[k.olu ? 'normal' : k.ifade] || IFADE.normal; k.sonrakiKirp -= dt; if (k.sonrakiKirp < 0) { k.kirp = 0.16; k.sonrakiKirp = 1.5 + random() * 3.8; } k.kirp -= dt; const kr = k.kirp > 0 && !k.olu ? sin(k.kirp / 0.16 * PI) : 0;
    k.ust = yak(k.ust ?? 0.6, k.olu ? kar(0.75, 0.10, yum(0.1, 1.1, k.oluT)) : F.ust, 0.10, dt); k.altK = yak(k.altK ?? 0.5, k.olu ? 0.3 : F.alt, 0.10, dt); k.kas = yak(k.kas, F.kas, 0.10, dt); k.kasY = yak(k.kasY, F.kasY, 0.10, dt); k.dudak = yak(k.dudak, F.dudak, 0.12, dt); k.kulak = yak(k.kulak, F.kulak, 0.14, dt); k.kulakT -= dt; if (k.kulakT < -3 && random() < dt * 0.35) { k.kulakT = 0.28; k.kulakY = random() < 0.5 ? 0 : 1; }
    // ağız: konuşma seyesi (mikrofondan) ya da botun kendi konuşması
    if (k.otoKonus > 0) { k.otoKonus -= dt; k.konusmaHedef = max(k.konusmaHedef, 0.22 + abs(sin(f * 15)) * 0.62 * abs(sin(f * 5.3))); } k.konusma += (min(1, k.konusmaHedef) - k.konusma) * min(1, dt * 18); k.konusmaHedef *= exp(-dt * 10);
    const acik = k.olu ? 0.45 * yum(0.05, 0.5, k.oluT) : k.konusma, cn = b.cene; B.euler(Q, 0, 0, kar(b.kus ? 0 : -0.018, b.kus ? 0.34 : 0.30, acik) + (k.olu ? 0 : 0.004 * nefes), 0); kemik(k, 2, Q, cn, D0);
    const kk = b.kulak, sp = k.sapkaVar && k.sapka ? k.G.yat || 0 : 0; if (kk) for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, tw = k.kulakT > 0 && k.kulakY === i ? sin(k.kulakT / 0.28 * PI * 3) * 0.16 : 0, sv = k.sav; B.euler(Q, 0, s * (-k.kulak * 0.55 + tw), sv.z * 0.9 + (k.kulak < 0 ? k.kulak * 0.25 : 0), -s * (sp - k.kulak * 0.30 * (k.kulak < 0 ? 1 : 0)) + sv.x * 0.9); kemik(k, 3 + i, Q, [kk[0] * s, kk[1], kk[2]], D0); }
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; kemik(k, 5 + i, BIRIM, D0, [-k.kas * s * 0.6, k.kasY - k.kas * 0.35, 0]); const du2 = k.dudak - (k.koku || 0); kemik(k, 7 + i, BIRIM, D0, [s * abs(k.dudak) * 0.35, du2 + acik * -0.004, -abs(k.dudak) * 0.5]); }
    { const g = b.gerdanYer, s = k.sav; if (g) { B.euler(Q, 0, s.x * 0.8, s.z * 1.6 + acik * 0.12, -s.x * 1.8); const sis = k.tur === 'kurbaga' ? 0.010 * (0.5 + 0.5 * sin(f * 3.1)) + 0.016 * acik : 0; kemik(k, 9, Q, g, [0, -sis, sis]); } else kemik(k, 9, BIRIM, D0, D0); const p = b.tepe || [0, 0.16, 0]; B.euler(Q, 0, 0, s.z * 0.9, -s.x * 1.1); if (k.tur === 'horoz' && k.sapkaVar) for (let i = 0; i < 9; i++) Q[i] *= 0.42; kemik(k, 10, Q, p, D0); }
    if (k.kabuk) { const P = k.B.P, R = k.B.R, g = B.GOGUS, M2 = k.B.isk.boneMatrices, o = 80 * 16; for (let e = 0; e < 3; e++) for (let j = 0; j < 3; j++) M2[o + e * 4 + j] = R[g * 9 + j * 3 + e] * 0.80; for (let j = 0; j < 3; j++) M2[o + 12 + j] = P[g * 3 + j] + R[g * 9 + j * 3 + 1] * 0.035 - R[g * 9 + j * 3 + 2] * 0.128; M2[o + 15] = 1; }
    B.yaz(k.B);
    // kafaya bağlı parçalar
    { const M2 = k.B.isk.boneMatrices, o = 65 * 16, e = k.kafa.matrix.elements; for (let i = 0; i < 16; i++) e[i] = M2[o + i]; k.kafa.matrixWorldNeedsUpdate = true; }
    const bx = kis((k.hedefYaw - k.yaw) * 0.6 + 0.10 * sin(f * 0.43) * (sin(f * 1.7) > 0.3 ? 1 : 0.2), -0.35, 0.35), byy = kis((k.hedefPitch - k.pitch) * 0.5, -0.25, 0.25); k.gozX = yak(k.gozX, k.olu ? 0 : bx, 0.05, dt); k.gozY = yak(k.gozY, k.olu ? -0.25 : byy, 0.05, dt);
    for (const g of k.gozler) { const u = kar(k.ust + (k.ifade === 'korkmus' ? 0 : k.G.kap || 0), -0.12, kr), a = kar(k.altK, 0.0, kr * 0.6); g.us.rotation.x = -kar(-0.12, 0.98, u) - k.gozY * -0.35; g.al.rotation.x = kar(0.10, 0.92, a); g.us.rotation.z = -g.s * k.kas * 26; g.kure.rotation.set(k.gozY, k.gozX, 0); }
    if (k.puroUcu) k.puroUcu.emissiveIntensity = 2.2 + 1.8 * max(0, sin(f * 0.9)) ** 6 * 2 + 0.5 * sin(f * 7);
    // eldekiler
    B.eldeki(k.B, 1, k.sagEl.matrix.elements); B.eldeki(k.B, 0, k.solEl.matrix.elements); k.sagEl.matrixWorldNeedsUpdate = k.solEl.matrixWorldNeedsUpdate = true;
    if (k.elKartlari.visible && k.kartSayisi > 0) { const g = k.elKartlari, e = k.solEl.matrix.elements, P = k.B.P, q = B.BAS * 3; _v.set(e[12], e[13], e[14]); g.position.set(_v.x - 0.012, _v.y + 0.018, _v.z + 0.012); if (k.birinci && k.elYer) { g.position.copy(k.elYer).multiplyScalar(os); g.quaternion.copy(k.elYon); } else { _v2.set(P[q] * 0.6, P[q + 1] + 0.10, P[q + 2] + 0.04); _m.lookAt(_v2, g.position, V3(0, 1, 0)); g.quaternion.setFromRotationMatrix(_m); } g.scale.setScalar(os); }
    // tüy, kulak ve sakal savrulması: başın hızına geç kalan yay
    if (dt > 0.001) { k.kafa.updateWorldMatrix(true, false); _v.setFromMatrixPosition(k.kafa.matrixWorld).addScaledVector(_v2.set(k.kafa.matrixWorld.elements[8], k.kafa.matrixWorld.elements[9], k.kafa.matrixWorld.elements[10]), 0.12); if (k.eskiKafa) { const h = _v2.subVectors(k.eskiKafa, _v).divideScalar(dt); if (h.length() > 6) h.setLength(6); const e = k.kafa.matrixWorld.elements, lx = (h.x * e[0] + h.y * e[1] + h.z * e[2]) / k.olcek, ly = (h.x * e[4] + h.y * e[5] + h.z * e[6]) / k.olcek, lz = (h.x * e[8] + h.y * e[9] + h.z * e[10]) / k.olcek, s = k.sav, v = k.savV, n = dt > 0.02 ? 3 : 1, d = dt / n; for (let i = 0; i < n; i++) { v.x += ((lx * 0.42 - s.x) * 210 - v.x * 13) * d; v.y += ((ly * 0.30 - s.y) * 210 - v.y * 13) * d; v.z += ((lz * 0.42 - s.z) * 210 - v.z * 13) * d; s.addScaledVector(v, d); } s.clampLength(0, 0.55); k.eskiKafa.copy(_v); } else k.eskiKafa = _v.clone(); const D = k.B.isk.boneMatrices, q = (B.KISI + 6) * 4; D[q] = k.sav.x; D[q + 1] = k.sav.y - 0.10; D[q + 2] = k.sav.z; }
  }
  // Oyuncunun kendisi: başı ve şapkası görünmez, eli kolu görünür (gerçek birinci şahıs)
  // kendi gözünden: baş ve gövde görünmez, yalnız kollarla bacaklar kalır (yukarıdan bakınca yakanın içi görünmesin)
  const UZUV = new Uint8Array(64); for (const [a, b] of [[6, 8], [10, 32], [53, 54]]) UZUV.fill(1, a, b + 1);
  function govdeSec(k, tam) {
    const g = k.gov.geometry; k.tamI ??= g.index; if (tam) { if (g.index !== k.tamI) { g.setIndex(k.tamI); k.lodSec(k.lod); } return; }
    if (!k.benI) { const I = k.tamI.array, S = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, tm = W instanceof Uint8Array ? 255 : W instanceof Uint16Array ? 65535 : 1, A = g.userData.aralik[k.lod], c = [], w = v => { let q = 0; for (let e = 0; e < 4; e++) if (UZUV[S[v * 4 + e]]) q += W[v * 4 + e]; return q; }; for (let i = A[0]; i < A[0] + A[1]; i += 3) if (w(I[i]) + w(I[i + 1]) + w(I[i + 2]) > 1.5 * tm) c.push(I[i], I[i + 1], I[i + 2]); k.benI = new T.BufferAttribute(new I.constructor(c), 1); }
    g.setIndex(k.benI); g.setDrawRange(0, k.benI.count);
  }
  function birinciSahis(k, acik) { k.birinci = !!acik; k.kafa.visible = k.basAg.visible = !acik; if (k.kurkAg) k.kurkAg.visible = !acik; if (k.kabuk) k.kabuk.visible = !acik; k.ic.children.forEach(o => { if (o.name === 'biyik') o.visible = !acik; }); govdeSec(k, !acik); }

  const yuzler = {}, isn = new T.Raycaster(); function yuzNokta(tur, x, y, yan = 0) { const a = tur + x.toFixed(3) + y.toFixed(3) + yan; if (yuzler[a]) return yuzler[a]; const d = basAc(tur), m = new T.Mesh(d.g, new T.MeshBasicMaterial({ side: T.DoubleSide })), C = d.b.goz.C; m.frustumCulled = false; d.g.boundingSphere ??= new T.Sphere(V3(0, 0.1, 0), 1); const s = yan ? V3(yan * 0.6, C[1] + y, C[2] + x) : V3(x, C[1] + y, 0.7), n = yan ? V3(-yan, 0, 0) : V3(0, 0, -1); isn.set(s, n); const h = isn.intersectObject(m)[0]; return (yuzler[a] = h ? { p: h.point.clone(), n: h.face.normal.clone().multiplyScalar(h.face.normal.dot(n) > 0 ? -1 : 1) } : { p: V3(x || yan * 0.08, C[1] + y, C[2] + 0.03), n: n.negate() }); }
  const elRengi = t => (GIYIM[t] || GIYIM.horoz).el[1], gomlekRengi = t => (GIYIM[t] || GIYIM.horoz).renk.gomlek;
  // Oyun başlamadan bütün hayvanları aç (her biri ayrı adımda: sayfa donmaz)
  async function hazirla(turler = TURLER) { await B.hazirla(); for (const t of turler) { basAc(t); elAc(t); await new Promise(r => setTimeout(r, 0)); } if (turler.includes('kaplumbaga')) basAc('kabuk'); }
  return { AKSESUARLAR, RENKLER, BILGI, TURLER, GIYIM, yap, guncelle, tepki, ifade, konus, oldur, kartlariAyarla, elRengi, gomlekRengi, uzan, vurul, sapkaCikar, yokEt, birinciSahis, govdeSec, yuzNokta, hazirla, mal, BEN, SIL, kurkDoku, EL_POZ };
})();
