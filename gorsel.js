// =============================================================
// SALOON OYUNLARI - GÖRÜNTÜ MOTORU (kapalı mekân)
// Işıklar: avizenin yumuşak gölgeli ışığı, pencerelerden giren güneş/ay, mum alevleri, silah parlaması ve
// önceden hesaplanmış oda ışığı (duvarlardan seken ışık, isik-veri.js). Ekran: köşe karartması, tozlu ışık
// huzmeleri, odak bulanıklığı, parlama, film renkleri. Dört oyun da aynı dosyayı kullanır. Hazır resim/model yok.
// =============================================================
const Gorsel = (() => {
  const T = THREE, C = T.ShaderChunk;
  // kurk: tüy katmanı sayısı · golgeN: yumuşak gölge örneği · isin: huzme adımı · ayna: barın aynası canlı mı
  const SEVIYE = {
    dusuk:  { ad: 'Düşük',  zam: 0, post: false, msaa: 0, golge: 1024, golgeN: 3,  ao: 0,  isin: 0,  parlama: 0, odak: 0, doku: 512,  oran: 1,    kurk: 7,  ayna: 0, parcacik: 0.4 },
    orta:   { ad: 'Orta',   zam: 1, post: true,  msaa: 2, golge: 1024, golgeN: 5,  ao: 0,  isin: 7, parlama: 1, odak: 0, doku: 512,  oran: 1,    kurk: 11, ayna: 0, parcacik: 0.7 },
    yuksek: { ad: 'Yüksek', zam: 1, post: true,  msaa: 4, golge: 2048, golgeN: 9,  ao: 6,  isin: 12, parlama: 1, odak: 1, doku: 1024, oran: 1.25, kurk: 18, ayna: 1, parcacik: 1 },
    ultra:  { ad: 'Ultra',  zam: 1, post: true,  msaa: 4, golge: 3072, golgeN: 16, ao: 11, isin: 20, parlama: 1, odak: 1, doku: 1024, oran: 2,    kurk: 26, ayna: 1, parcacik: 1.4 },
  };
  const SIRA = ['dusuk', 'orta', 'yuksek', 'ultra'], NOK = 6;      // NOK: aynı anda yanan nokta ışığı (4 mum + parlama + 1)
  let kalite = 'yuksek', A = SEVIYE.yuksek, otomatik = true;
  const bos3 = () => { const t = new T.Data3DTexture(new Uint8Array([128, 128, 128, 0]), 1, 1, 1); t.format = T.RGBAFormat; t.needsUpdate = true; return t; };
  const LAMBA = { yakin: 0.25, uzak: 6.5, aci: 1.13, boy: 0.17 };      // avize ışığı: yarı açı (rad), ışık kaynağının yarıçapı (m)
  const ORTAK = {
    zZaman: { value: 0 }, zKare: { value: 0 }, zGurultu: { value: null }, zToz: { value: new T.Color(0.42, 0.31, 0.19) },
    zNokN: { value: 0 }, zNokP: { value: Array.from({ length: NOK }, () => new T.Vector4()) }, zNokR: { value: Array.from({ length: NOK }, () => new T.Color(1, 0.5, 0.18)) },
    // hazır oda ışığı: üç katlı 3 boyutlu doku (0 gök, 1 güneşin sekmesi, 2 lambalar)
    zHacA: { value: bos3() }, zHacC: { value: bos3() }, zHac0: { value: new T.Vector3() }, zHac1: { value: new T.Vector3(1, 1, 1) }, zHac2: { value: new T.Vector3() }, zHacN: { value: 1 }, zHacVar: { value: 0 },
    zSet: { value: [new T.Color(0.5, 0.6, 0.8), new T.Color(1, 0.7, 0.4), new T.Color(1, 0.6, 0.3)] }, zYansO: { value: 1 },
    zGokA: { value: new T.Color(0.4, 0.5, 0.7) }, zLamTan: { value: Math.tan(LAMBA.aci) }, zGunOl: { value: new T.Vector3(14, 30, 0.012) },      // güneş gölgesi: alan eni, derinlik, yumuşaklık
  };
  const AGX = /* glsl */`vec3 egri( vec3 x ) { vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232; }
vec3 agx( vec3 c ) {
	c = mat3( 0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104 ) * c;
	c = clamp( log2( max( c, vec3( 1e-6 ) ) ), -12.47393, 4.026069 ); c = ( c + 12.47393 ) / 16.5; c = egri( c );
	float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); c = max( pow( max( c, vec3( 0.0 ) ), vec3( 1.16 ) ) * 1.045 - 0.005, vec3( 0.0 ) ); c = mix( vec3( l ), c, 1.24 );
	c = mat3( 1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116 ) * c;
	return clamp( c, 0.0, 1.0 ); }
`;
  // ================= Three.js gölgelendirici yamaları (malzemelerden önce) =================
  (function yama() {
    C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', AGX + 'vec3 CustomToneMapping( vec3 color ) { vec3 c = agx( color * toneMappingExposure ); return mix( pow( c * 0.947867298578 + 0.0521327014218, vec3( 2.4 ) ), c * 0.0773993808, step( c, vec3( 0.04045 ) ) ); }');
    // 1) Yumuşak gölge: gölgeyi yapan cisim yüzeye yakınsa keskin, uzaksa yumuşak
    C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('float getShadow(', /* glsl */`
	#ifndef GOLGE_N
		#define GOLGE_N zGOLGEN
	#endif
	float zIgn( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
	float zLin( float d ) { return ${ (LAMBA.yakin * LAMBA.uzak).toFixed(5) } / ( ${ LAMBA.uzak.toFixed(3) } - d * ${ (LAMBA.uzak - LAMBA.yakin).toFixed(3) } ); }
	float getShadow( sampler2D sm, vec2 ms, float bias, float rad, vec4 sc ) {
		vec3 c = sc.xyz / sc.w; if ( sc.w <= 0.0 || c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0 ) return 1.0;
		bool lam = rad < 0.0; float z = lam ? zLin( c.z ) : c.z * zGunOl.y, pm = lam ? 0.5 / ( z * zLamTan ) : 1.0 / zGunOl.x, ara = lam ? - rad * pm * 0.75 : 0.010, a0 = zIgn( gl_FragCoord.xy + zKare * 5.588238 ) * 6.2831853, top = 0.0, say = 0.0; c.z += bias;
		for ( int i = 0; i < GOLGE_N; i ++ ) { float r = sqrt( ( float( i ) + 0.5 ) / float( GOLGE_N ) ), t = a0 + float( i ) * 2.3999632; float d = unpackRGBAToDepth( texture2D( sm, c.xy + vec2( cos( t ), sin( t ) ) * r * ara ) ); if ( d < c.z ) { top += lam ? zLin( d ) : d * zGunOl.y; say += 1.0; } }
		if ( say < 0.5 ) return 1.0; float zb = top / say, yar = lam ? - rad * ( z - zb ) / zb * pm : ( z - zb ) * zGunOl.z * pm; yar = clamp( yar, 0.9 / ms.x, lam ? 0.075 : 0.02 ); float g = 0.0;
		for ( int i = 0; i < GOLGE_N; i ++ ) { float r = sqrt( ( float( i ) + 0.5 ) / float( GOLGE_N ) ), t = a0 + 1.7 + float( i ) * 2.3999632; g += texture2DCompare( sm, c.xy + vec2( cos( t ), sin( t ) ) * r * yar, c.z ); }
		return g / float( GOLGE_N );
	}
	float zEskiGolge(`);
    // 2) Mumlar ve silah parlaması: nokta ışıklar
    const s = C.lights_fragment_begin.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'); if (s < 0) console.warn('Gorsel: ışık yaması uygulanamadı');
    C.lights_fragment_begin = C.lights_fragment_begin.slice(0, s) + /* glsl */`
#if defined( RE_Direct ) && ! defined( ZDIS )
if ( zNokN > 0 ) {
	vec3 zwp = cameraPosition + ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
	for ( int i = 0; i < ${ NOK }; i ++ ) {
		if ( i >= zNokN ) break; vec4 zq = zNokP[ i ]; if ( zq.w <= 0.0 ) continue; vec3 zL = zq.xyz - zwp; float zd2 = dot( zL, zL ); if ( zd2 > 36.0 ) continue; float zs = 1.0 - zd2 / 36.0;
		directLight.direction = normalize( ( viewMatrix * vec4( zL, 0.0 ) ).xyz ); directLight.color = zNokR[ i ] * ( zq.w * zs * zs / ( zd2 + 0.004 ) ); directLight.visible = true;
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
}
#endif
` + C.lights_fragment_begin.slice(s);
    C.lights_physical_fragment += '\nmaterial.specularF90 *= mix( 1.0, 0.20, smoothstep( 0.55, 0.95, material.roughness ) * ( 1.0 - metalnessFactor ) );\n';
    C.lights_pars_begin = /* glsl */`
uniform int zNokN; uniform vec4 zNokP[ ${ NOK } ]; uniform vec3 zNokR[ ${ NOK } ]; uniform float zZaman, zKare, zLamTan, zHacN, zHacVar, zYansO; uniform vec3 zGunOl, zGokA;
uniform highp sampler3D zHacA; uniform highp sampler3D zHacC; uniform vec3 zHac0, zHac1, zHac2, zSet[ 3 ];
// küresel ışığın bir yöne düşen payı: F ışığın geldiği yön (boyu yönlülük), n yüzey yönü
float zL1( vec3 F, vec3 n ) { float r = clamp( length( F ), 0.001, 0.96 ), q = clamp( 0.5 + 0.5 * dot( F, n ) / r, 0.0, 1.0 ), p = 1.0 + 2.0 * r, a = ( 1.0 - r ) / ( 1.0 + r ); return a + ( 1.0 - a ) * ( p + 1.0 ) * pow( q, p ); }
void zOda( vec3 p, vec3 n, vec3 r, out vec3 I, out vec3 S ) {
	I = vec3( 0.0 ); S = vec3( 0.0 ); vec3 u = clamp( ( ( p + n * 0.16 ).xzy - zHac0 ) * zHac1, vec3( 0.0 ), vec3( 1.0 ) ) * ( 1.0 - 2.0 * zHac2 ) + zHac2;
	for ( int i = 0; i < 3; i ++ ) { vec3 v = vec3( u.xy, ( u.z + float( i ) ) / 3.0 ); vec4 a = texture( zHacA, v ); vec3 c = texture( zHacC, v ).rgb * 3.0 * zSet[ i ] * ( a.a * a.a * zHacN ), f = a.rgb * 2.0 - 1.0; I += c * zL1( f, n ); S += c * zL1( f, r ); } }
` + C.lights_pars_begin;
    C.lights_fragment_end = /* glsl */`
#if defined( RE_IndirectDiffuse )
{
	#ifdef ZDIS
		irradiance += zGokA * ( 0.72 + 0.28 * inverseTransformDirection( geometryNormal, viewMatrix ).y ) * PI;
		#if defined( RE_IndirectSpecular )
			iblIrradiance *= 0.0; radiance *= 0.0;
		#endif
	#else
	if ( zHacVar > 0.5 ) {
		vec3 zwp = cameraPosition + ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz, zI, zS;
		zOda( zwp, inverseTransformDirection( geometryNormal, viewMatrix ), inverseTransformDirection( reflect( - geometryViewDir, geometryNormal ), viewMatrix ), zI, zS );
		irradiance += zI;
		#if defined( RE_IndirectSpecular )
			iblIrradiance *= 0.0; radiance *= clamp( dot( zS, vec3( 0.3, 0.59, 0.11 ) ) / zYansO, 0.12, 2.4 );
		#endif
	} else irradiance += mix( zSet[ 2 ] * 0.35, zSet[ 0 ] * 0.6, 0.5 + 0.5 * inverseTransformDirection( geometryNormal, viewMatrix ).y );
	#endif
}
#endif
` + C.lights_fragment_end;
    C.opaque_fragment += '\n#ifdef STANDARD\n\t{ float zm = max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) ); if ( zm > 2.5 ) gl_FragColor.rgb *= ( 2.5 + ( zm - 2.5 ) / ( 1.0 + ( zm - 2.5 ) * 0.22 ) ) / zm; }\n#endif\n';
    // 3) Paketli dokular: map = renk + pürüz (alfa), normalMap = eğim xy + oyuk (b) + ek maske (a)
    C.map_fragment = `
float zPuruz = 1.0, zOyuk = 1.0, zEk = 0.0;
#ifdef ZPAKET
	vec4 zRenkT = texture2D( map, vMapUv ); diffuseColor.rgb *= zRenkT.rgb; zPuruz = zRenkT.a;
#else
` + C.map_fragment + '\n#endif\n';
    C.normal_fragment_maps = `
#ifdef ZPAKET
	{ vec4 zNT = texture2D( normalMap, vNormalMapUv ); vec3 mapN; mapN.xy = zNT.xy * 2.0 - 1.0; mapN.z = sqrt( max( 0.05, 1.0 - dot( mapN.xy, mapN.xy ) ) ); mapN.xy *= normalScale; zOyuk = zNT.b; zEk = zNT.a; normal = normalize( tbn * mapN ); }
#else
` + C.normal_fragment_maps + '\n#endif\n';
    C.roughnessmap_fragment += '\n#ifdef ZPAKET\n\troughnessFactor *= zPuruz;\n#endif\n';
    C.aomap_fragment += '\n#ifdef ZPAKET\n\treflectedLight.indirectDiffuse *= zOyuk; reflectedLight.indirectSpecular *= zOyuk; reflectedLight.directDiffuse *= mix( 1.0, zOyuk, 0.45 );\n#endif\n';
  })();
  const GOLGE = { value: 14 };      // yumuşak gölge örnek sayısı: malzeme derlenirken yazılır
  const ortakEkle = sh => { Object.assign(sh.uniforms, ORTAK); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#define zGOLGEN ${ GOLGE.value }\n#include <common>`); };
  T.Material.prototype.onBeforeCompile = function (sh) { ortakEkle(sh); };

  // ================= Kurulum =================
  let ren = null, kanvas = null, genis = 1, yuksek = 1, dinamik = 1, dokun = false, kareNo = 0;
  const P = {}, M = {}, dinleyen = [], tamKam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tamGeo = new T.BufferGeometry();
  tamGeo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tamGeo.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const tamMesh = new T.Mesh(tamGeo, null); tamMesh.frustumCulled = false; const tamSahne = new T.Scene(); tamSahne.add(tamMesh); tamSahne.matrixAutoUpdate = false;
  const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
  const gecis = (frag, uniforms, ek = {}) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, ...ek });
  function gec(mat, h, temizle = false) { tamMesh.material = mat; ren.setRenderTarget(h || null); if (temizle) ren.clear(); ren.render(tamSahne, tamKam); }
  function gpuAdi() { try { const g = ren.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; } catch (e) { return ''; } }
  function tahmin() {
    const g = gpuAdi().toLowerCase(); if (dokun) return /apple|adreno \(tm\) (7[3-9]|8)\d\d|mali-g7[1-9]|xclipse/.test(g) ? 'orta' : 'dusuk';
    if (/swiftshader|llvmpipe|basic render|softwar/.test(g)) return 'dusuk'; if (/nvidia|geforce|rtx|radeon (rx|pro)|arc\(tm\)|apple m|iris|xe graphics|radeon/.test(g)) return 'yuksek'; return /intel|uhd/.test(g) ? 'orta' : 'yuksek';
  }
  const KAYIT = 'saloon.grafik';
  function kur(k) {
    kanvas = k; dokun = matchMedia('(pointer: coarse)').matches; let kayit = 'oto'; try { kayit = localStorage.getItem(KAYIT) || 'oto'; } catch (e) { /* kayıt kapalı */ }
    const url = new URLSearchParams(location.search).get('grafik'); if (url && (url === 'oto' || SEVIYE[url])) kayit = url;
    ren = new T.WebGLRenderer({ canvas: k, antialias: kayit === 'dusuk' || dokun, powerPreference: 'high-performance', stencil: false }); ren.outputColorSpace = T.SRGBColorSpace; ren.shadowMap.enabled = true; ren.shadowMap.type = T.BasicShadowMap; ren.info.autoReset = false;
    otomatik = kayit === 'oto'; kalite = otomatik ? tahmin() : kayit; if (!ren.capabilities.isWebGL2 || (!ren.extensions.has('EXT_color_buffer_float') && !ren.extensions.has('EXT_color_buffer_half_float'))) { kalite = 'dusuk'; otomatik = false; }
    A = SEVIYE[kalite]; GOLGE.value = A.golgeN; ren.toneMapping = A.post ? T.NoToneMapping : T.CustomToneMapping; gecisler(); k.addEventListener('webglcontextrestored', () => { Object.keys(P).forEach(a => { P[a] = null; }); boyutla(true); onaran.forEach(f => f()); }); return ren;
  }
  const onaran = []; let sahneSon = null;
  function kaliteAyarla(ad) { otomatik = ad === 'oto'; try { localStorage.setItem(KAYIT, ad); } catch (e) { /* kayıt kapalı */ } uygula(otomatik ? tahmin() : ad); }
  function uygula(ad) {
    if (!SEVIYE[ad] || ad === kalite) return; const eski = A; kalite = ad; A = SEVIYE[ad]; dinamik = 1; GOLGE.value = A.golgeN; ren.toneMapping = A.post ? T.NoToneMapping : T.CustomToneMapping;
    [gunes, lamba].forEach(l => { if (l && l.shadow.mapSize.x !== A.golge) { l.shadow.mapSize.set(A.golge, A.golge); l.shadow.map?.dispose(); l.shadow.map = null; } });
    sahneSon?.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; m.version++; }); }); gecisler(); boyutla(true); dinleyen.forEach(f => f(A, eski));
  }

  // ---------- Işıklar ----------
  let gunes = null, lamba = null; const gunYon = new T.Vector3(0.3, 0.4, -0.8).normalize();
  function isikKur(scene, o = {}) {
    gunes = new T.DirectionalLight(0xffc27a, 4); gunes.castShadow = true; const g = gunes.shadow; g.mapSize.set(A.golge, A.golge); g.bias = -0.0006; g.normalBias = 0.012; g.radius = 1; Object.assign(g.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 31 }); ORTAK.zGunOl.value.set(14, 30, 0.020);
    lamba = new T.SpotLight(0xffb469, 60, LAMBA.uzak, LAMBA.aci, 0.55, 2); lamba.position.set(...(o.lamba || [0, 2.35, 0])); lamba.target.position.set(lamba.position.x, 0, lamba.position.z); lamba.castShadow = true; const l = lamba.shadow; l.mapSize.set(A.golge, A.golge); l.bias = -0.0008; l.normalBias = 0.010; l.radius = -LAMBA.boy; l.camera.near = LAMBA.yakin; l.camera.far = LAMBA.uzak; l.focus = 1;
    scene.add(gunes, gunes.target, lamba, lamba.target); gunesYon(gunYon); return { gunes, lamba };
  }
  function gunesYon(v) { gunYon.copy(v).normalize(); if (gunes) { gunes.position.copy(gunYon).multiplyScalar(16); gunes.target.position.set(0, 1, 0); gunes.position.y += 1; } }
  // nokta ışıklar: her kare yeniden yazılır. nokta(x, y, z, güç, renk)
  let nokS = 0; const noktaSifirla = () => { nokS = 0; };
  function nokta(x, y, z, guc, renk) { if (nokS >= NOK || guc <= 0.0001) return; ORTAK.zNokP.value[nokS].set(x, y, z, guc); ORTAK.zNokR.value[nokS].set(renk || 0xff8a30); nokS++; }

  // ---------- Hedefler ----------
  let gecVar = false, darOlur = true, sonW = 0, sonH = 0, sonD = 0, denendi = false;
  const dar = () => (darOlur && ren.extensions.has('EXT_color_buffer_float') ? { format: 'RGB', type: 'UNSIGNED_INT_10F_11F_11F_REV', internalFormat: 'R11F_G11F_B10F' } : {});
  const hedef = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, generateMipmaps: false, ...o });
  function boyutla(zorla) {
    if (!ren) return; const kp = kanvas.parentElement; genis = kanvas.clientWidth || kp?.clientWidth || innerWidth || 1; yuksek = kanvas.clientHeight || kp?.clientHeight || innerHeight || 1;
    const pr = Math.min(devicePixelRatio || 1, A.oran, dokun ? 1.5 : 2) * (A.post ? 1 : dinamik); if (zorla || Math.abs(sonW - genis * pr) > 0.5 || Math.abs(sonH - yuksek * pr) > 0.5) { ren.setPixelRatio(pr); ren.setSize(genis, yuksek, false); sonW = genis * pr; sonH = yuksek * pr; zorla = true; }
    if (!A.post) { sil(); return; } if (!zorla && sonD === dinamik && P.ana) return; sil(); sonD = dinamik; const w = Math.max(2, Math.round(sonW * dinamik)), h = Math.max(2, Math.round(sonH * dinamik)), D = dar(), tek = { format: T.RedFormat, type: T.UnsignedByteType };
    const derin = new T.DepthTexture(w, h, T.UnsignedIntType); derin.format = T.DepthFormat; derin.minFilter = derin.magFilter = T.NearestFilter; P.ana = hedef(w, h, { ...D, samples: A.msaa, depthBuffer: true, depthTexture: derin }); P.renk = hedef(w, h, D); if (A.zam) { P.gec1 = hedef(w, h); P.gec2 = hedef(w, h); } gecVar = false;
    if (A.ao) { P.ao1 = hedef(w / 2, h / 2, tek); P.ao2 = hedef(w / 2, h / 2, tek); } if (A.isin) { P.is1 = hedef(w / 2, h / 2, D); P.is2 = hedef(w / 2, h / 2, D); } if (A.odak) { P.od1 = hedef(w / 2, h / 2); P.od2 = hedef(w / 2, h / 2); }
    P.pz = []; let pw = w / 2, ph = h / 2; for (let i = 0; i < 6 && Math.min(pw, ph) > 6; i++) { P.pz.push(hedef(pw, ph, D)); pw /= 2; ph /= 2; }
    if (!denendi) { denendi = true; const g = ren.getContext(); ren.setRenderTarget(P.ana); const s = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; ren.setRenderTarget(null); if (!s && !g.isContextLost()) { if (darOlur) { darOlur = denendi = false; boyutla(true); } else { otomatik = false; uygula('dusuk'); } } }
  }
  function sil() { ['ana', 'renk', 'gec1', 'gec2', 'ao1', 'ao2', 'is1', 'is2', 'od1', 'od2'].forEach(k => { if (P[k]) { P[k].depthTexture?.dispose(); P[k].dispose(); P[k] = null; } }); (P.pz || []).forEach(x => x.dispose()); P.pz = null; }

  // ================= Ekran geçişleri =================
  const DERIN = /* glsl */`uniform sampler2D tDerin; uniform mat4 zTersProj; vec3 gorusPoz( vec2 uv ) { vec4 p = zTersProj * vec4( uv * 2.0 - 1.0, texture2D( tDerin, uv ).r * 2.0 - 1.0, 1.0 ); return p.xyz / p.w; } float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }\n`;
  const u = v => ({ value: v }), DU = () => ({ tDerin: u(null), zTersProj: u(new T.Matrix4()) });
  function gecisler() {
    Object.values(M).forEach(m => m?.dispose?.());
    M.ao = A.ao ? gecis(DERIN + /* glsl */`varying vec2 vUv; uniform vec2 zPx, zProj; uniform float zKare;
void main() {
	vec3 p = gorusPoz( vUv ); if ( p.z < -14.0 ) { gl_FragColor = vec4( 1.0 ); return; } vec3 sg = gorusPoz( vUv + vec2( zPx.x, 0.0 ) ) - p, sl = p - gorusPoz( vUv - vec2( zPx.x, 0.0 ) ), us = gorusPoz( vUv + vec2( 0.0, zPx.y ) ) - p, al = p - gorusPoz( vUv - vec2( 0.0, zPx.y ) );
	vec3 n = normalize( cross( abs( sg.z ) < abs( sl.z ) ? sg : sl, abs( us.z ) < abs( al.z ) ? us : al ) ); float a0 = ign( gl_FragCoord.xy + zKare * 5.588238 ) * 6.2831853, top = 0.0;
	for ( int k = 0; k < 2; k ++ ) { float R = k == 0 ? 0.42 : 0.09; vec2 r = min( vec2( 0.25 ), zProj * R / - p.z * 0.5 ); for ( int i = 0; i < ORNEK; i ++ ) { float a = ( float( i ) + 0.5 ) / float( ORNEK ); vec2 o = vec2( cos( a0 ), sin( a0 ) ) * a * r; a0 += 2.39996323; vec3 v = gorusPoz( vUv + o ) - p; float vv = dot( v, v ), vn = dot( v, n ) - 0.004 - 0.0012 * - p.z, f = max( R * R - vv, 0.0 ) / ( R * R ); top += f * f * max( vn / ( sqrt( vv ) + 0.006 ), 0.0 ) * ( k == 0 ? 1.0 : 0.7 ); } }
	float ao = clamp( 1.0 - top * 1.55 / float( ORNEK ), 0.0, 1.0 ); gl_FragColor = vec4( ao, ao, ao, 1.0 ); }`, { ...DU(), zPx: u(new T.Vector2()), zProj: u(new T.Vector2()), zKare: ORTAK.zKare }, { defines: { ORNEK: A.ao } }) : null;
    M.aoBul = gecis(DERIN + /* glsl */`varying vec2 vUv; uniform sampler2D tAO; uniform vec2 zYon;
void main() { float z = gorusPoz( vUv ).z, top = texture2D( tAO, vUv ).r, ag = 1.0; for ( int i = 1; i < 5; i ++ ) for ( int j = 0; j < 2; j ++ ) { vec2 q = vUv + zYon * float( i ) * ( j == 0 ? 1.0 : -1.0 ); float w = exp( - float( i * i ) * 0.09 ) * clamp( 1.0 - abs( gorusPoz( q ).z - z ) * 9.0, 0.0, 1.0 ); top += texture2D( tAO, q ).r * w; ag += w; } gl_FragColor = vec4( vec3( top / ag ), 1.0 ); }`, { ...DU(), tAO: u(null), zYon: u(new T.Vector2()) });
    // Tozlu havada ışık: güneş/ay huzmesi ve avizenin altındaki koni
    M.isin = A.isin ? gecis('#include <packing>\n' + DERIN + /* glsl */`varying vec2 vUv; uniform sampler2D tGun, tLam, zGurultu; uniform mat4 zGunM, zLamM, zKam; uniform vec3 zKamP, zGunY, zGunR, zLamP, zLamR; uniform float zKare, zZaman, zTozK, zLamAci;
void main() {
	vec3 vp = gorusPoz( vUv ), w = ( zKam * vec4( vp, 1.0 ) ).xyz, d = w - zKamP; float L = length( d ); d /= L; vec3 e = d + vec3( 1e-5 ), t1 = ( vec3( -5.6, 0.0, -5.05 ) - zKamP ) / e, t2 = ( vec3( 5.6, 3.9, 5.6 ) - zKamP ) / e, tb = max( t1, t2 ); L = min( L, min( tb.x, min( tb.y, tb.z ) ) );
	float ad = L / float( ORNEK ), t = ign( gl_FragCoord.xy + zKare * 5.588 ) * ad, gun = 0.0, lam = 0.0; float cg = dot( d, zGunY ), fg = 0.22 + 0.9 * pow( max( cg, 0.0 ), 5.0 ) + 0.25 * cg * cg;
	for ( int i = 0; i < ORNEK; i ++ ) { vec3 q = zKamP + d * t; t += ad; float n = 0.55 + 0.9 * texture2D( zGurultu, q.xz * 0.16 + vec2( zZaman * 0.006, q.y * 0.21 - zZaman * 0.004 ) ).r; vec3 s = ( zGunM * vec4( q, 1.0 ) ).xyz;
		if ( s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 ) gun += n * step( s.z - 0.0012, unpackRGBAToDepth( texture2D( tGun, s.xy ) ) );
		vec3 v = q - zLamP; float v2 = dot( v, v ), cs = - v.y / sqrt( v2 ); if ( cs > zLamAci ) { vec4 h = zLamM * vec4( q, 1.0 ); vec3 k = h.xyz / h.w; lam += n * step( k.z - 0.002, unpackRGBAToDepth( texture2D( tLam, k.xy ) ) ) * smoothstep( zLamAci, zLamAci + 0.35, cs ) / ( v2 + 0.10 ); } }
	gl_FragColor = vec4( ( zGunR * gun * fg * 0.30 + zLamR * lam * 0.016 ) * ad * zTozK, 1.0 ); }`, { ...DU(), tGun: u(null), tLam: u(null), zGurultu: ORTAK.zGurultu, zGunM: u(new T.Matrix4()), zLamM: u(new T.Matrix4()), zKam: u(new T.Matrix4()), zKamP: u(new T.Vector3()), zGunY: u(gunYon), zGunR: u(new T.Color()), zLamP: u(new T.Vector3()), zLamR: u(new T.Color()), zKare: u(0), zZaman: ORTAK.zZaman, zTozK: u(0.1), zLamAci: u(Math.cos(LAMBA.aci)) }, { defines: { ORNEK: A.isin } }) : null;
    M.isinBul = gecis(DERIN + /* glsl */`varying vec2 vUv; uniform sampler2D tK; uniform vec2 zYon;
void main() { float z = gorusPoz( vUv ).z, ag = 1.0; vec3 t = texture2D( tK, vUv ).rgb; for ( int i = 1; i < 5; i ++ ) for ( int j = 0; j < 2; j ++ ) { vec2 q = vUv + zYon * float( i ) * ( j == 0 ? 1.5 : -1.5 ); float w = exp( - float( i * i ) * 0.10 ) * clamp( 1.0 - abs( gorusPoz( q ).z - z ) * 1.2, 0.02, 1.0 ); t += texture2D( tK, q ).rgb * w; ag += w; } gl_FragColor = vec4( t / ag, 1.0 ); }`, { ...DU(), tK: u(null), zYon: u(new T.Vector2()) });
    M.birles = gecis(/* glsl */`varying vec2 vUv; uniform sampler2D tRenk, tAO, tIsin; uniform float zAO, zIsin;
void main() { vec3 c = texture2D( tRenk, vUv ).rgb; if ( zAO > 0.0 ) { float a = texture2D( tAO, vUv ).r, l = dot( c, vec3( 0.3, 0.6, 0.1 ) ); a = mix( a, 1.0, smoothstep( 0.6, 2.5, l ) * 0.7 ); c *= mix( vec3( 1.0 ), vec3( a, a * mix( 0.94, 1.0, a ), a * mix( 0.88, 1.0, a ) ), zAO ); } if ( zIsin > 0.0 ) c += texture2D( tIsin, vUv ).rgb; gl_FragColor = vec4( max( c, vec3( 0.0 ) ), 1.0 ); }`, { tRenk: u(null), tAO: u(null), tIsin: u(null), zAO: u(0), zIsin: u(0) });
    // Kareleri birbirine yedirme: gölge ve ışık benekleri kaybolur, kenarlar durulur
    M.zaman = A.zam ? gecis(/* glsl */`varying vec2 vUv; uniform sampler2D tK, tEski, tDerin; uniform mat4 zGeri; uniform vec2 zPx, zNF; uniform float zKat; float lin( float d ) { return zNF.x * zNF.y / ( zNF.y - d * ( zNF.y - zNF.x ) ); }
vec3 sk( vec3 c ) { return c / ( 1.0 + dot( c, vec3( 0.3, 0.6, 0.1 ) ) ); }
void main() { vec3 c = sk( texture2D( tK, vUv ).rgb ), t = c, k = c * c; for ( int i = 0; i < 8; i ++ ) { float a = float( i ) * 0.7853982; vec2 o = floor( vec2( cos( a ), sin( a ) ) * 1.42 + 0.5 ); vec3 q = sk( texture2D( tK, vUv + o * zPx ).rgb ); t += q; k += q * q; } t /= 9.0; vec3 s = sqrt( max( k / 9.0 - t * t, vec3( 0.0 ) ) ) * 1.5 + 0.0015;
	float dr = texture2D( tDerin, vUv ).r; vec4 p = zGeri * vec4( vUv * 2.0 - 1.0, dr * 2.0 - 1.0, 1.0 ); vec2 e = p.xy / p.w * 0.5 + 0.5; float a = zKat; if ( e.x < 0.0 || e.y < 0.0 || e.x > 1.0 || e.y > 1.0 ) a = 1.0; a = max( a, min( 0.35, length( ( e - vUv ) / zPx ) * 0.03 ) );
	vec4 E = texture2D( tEski, e ); float zp = lin( p.z / p.w * 0.5 + 0.5 ); if ( abs( E.a - zp ) > 0.018 * zp + 0.006 ) a = max( a, 0.55 ); vec3 h = clamp( sk( E.rgb ), t - s, t + s ); c = mix( h, c, a ); gl_FragColor = vec4( c / max( 0.02, 1.0 - dot( c, vec3( 0.3, 0.6, 0.1 ) ) ), lin( dr ) ); }`, { zNF: u(new T.Vector2(0.05, 160)), tK: u(null), tEski: u(null), tDerin: u(null), zGeri: u(new T.Matrix4()), zPx: u(new T.Vector2()), zKat: u(1) }) : null;
    // Odak: x bakılan uzaklık (m), y açıklık
    M.odakHaz = A.odak ? gecis(DERIN + /* glsl */`varying vec2 vUv; uniform sampler2D tK; uniform vec2 zOdak; void main() { float z = - gorusPoz( vUv ).z, k = clamp( ( z - zOdak.x ) / max( z, 0.05 ) * zOdak.y, -1.0, 1.0 ); gl_FragColor = vec4( min( texture2D( tK, vUv ).rgb, vec3( 12.0 ) ), k ); }`, { ...DU(), tK: u(null), zOdak: u(new T.Vector2(2, 0)) }) : null;
    M.odakBul = A.odak ? gecis(/* glsl */`varying vec2 vUv; uniform sampler2D tK; uniform vec2 zPx; float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
void main() { vec4 m = texture2D( tK, vUv ); vec3 t = m.rgb; float ag = 1.0, a0 = ign( gl_FragCoord.xy ) * 6.28, R = 13.0; for ( int i = 1; i < 34; i ++ ) { float r = sqrt( float( i ) / 34.0 ), a = a0 + float( i ) * 2.39996; vec4 q = texture2D( tK, vUv + vec2( cos( a ), sin( a ) ) * r * R * zPx ); float k = abs( q.a ); if ( q.a > m.a ) k = min( k, abs( m.a ) * 1.2 ); float w = smoothstep( r - 0.14, r + 0.02, k ); t += q.rgb * w; ag += w; } gl_FragColor = vec4( t / ag, abs( m.a ) ); }`, { tK: u(null), zPx: u(new T.Vector2()) }) : null;
    M.kucult = gecis(/* glsl */`varying vec2 vUv; uniform sampler2D tK; uniform vec2 zPx; uniform float zEsik;
vec3 al( vec2 o ) { vec3 c = min( texture2D( tK, vUv + o * zPx ).rgb, vec3( 40.0 ) ); if ( zEsik > 0.0 ) { float l = max( c.r, max( c.g, c.b ) ); c *= smoothstep( zEsik * 0.6, zEsik * 2.2, l ) / ( 1.0 + l * 0.03 ); } return c; }
void main() { vec3 c = al( vec2( 0.0 ) ) * 0.25 + ( al( vec2( -1.0, -1.0 ) ) + al( vec2( 1.0, -1.0 ) ) + al( vec2( -1.0, 1.0 ) ) + al( vec2( 1.0 ) ) ) * 0.125 + ( al( vec2( 2.0, 0.0 ) ) + al( vec2( -2.0, 0.0 ) ) + al( vec2( 0.0, 2.0 ) ) + al( vec2( 0.0, -2.0 ) ) ) * 0.0625; gl_FragColor = vec4( c, 1.0 ); }`, { tK: u(null), zPx: u(new T.Vector2()), zEsik: u(0) });
    M.buyut = gecis(/* glsl */`varying vec2 vUv; uniform sampler2D tK; uniform vec2 zPx; uniform float zGuc; void main() { vec3 c = texture2D( tK, vUv ).rgb * 0.25; for ( int i = 0; i < 4; i ++ ) { vec2 o = vec2( i < 2 ? -1.0 : 1.0, mod( float( i ), 2.0 ) < 0.5 ? -1.0 : 1.0 ); c += texture2D( tK, vUv + o * zPx ).rgb * 0.125 + texture2D( tK, vUv + vec2( i < 2 ? o.x : 0.0, i < 2 ? 0.0 : o.y ) * zPx * 1.6 ).rgb * 0.0625; } gl_FragColor = vec4( c * zGuc, 1.0 ); }`, { tK: u(null), zPx: u(new T.Vector2()), zGuc: u(1) }, { blending: T.AdditiveBlending, transparent: true });
    M.son = gecis(AGX + /* glsl */`varying vec2 vUv; uniform sampler2D tK, tPar, tOdak; uniform vec2 zPx; uniform vec4 zRenkG, zRenkI; uniform float zPoz, zPar, zKen, zZaman, zOdakV, zRengiA, zKizil, zEn, zKapak, zZehir; uniform sampler2D tDom; uniform vec4 zDom;
float dhs( float n ) { return fract( sin( n * 12.9898 + zDom.z * 7.31 ) * 43758.5453 ); }
// domatesin kalınlığı: x yükseklik, y etli parça, z çekirdek (p: ekranın ortası 0, kısa kenar -1..1)
vec3 dyk( vec2 p ) {
	vec2 q = p / 1.55; vec4 d = abs( q.x ) < 1.0 && abs( q.y ) < 1.0 ? texture2D( tDom, q * 0.5 + 0.5 ) : vec4( 0.0 ); float h = d.r, ak = 0.0;
	for ( int i = 0; i < 9; i ++ ) { float n = float( i ), x0 = ( dhs( n + 1.0 ) - 0.5 ) * 1.35, y0 = ( dhs( n + 2.3 ) - 0.62 ) * 0.7, w = mix( 0.020, 0.050, dhs( n + 3.7 ) ), hz = mix( 0.10, 0.42, dhs( n + 4.9 ) * dhs( n + 6.1 ) ), bo = hz * max( 0.0, zDom.y - 0.25 - dhs( n + 5.5 ) * 0.6 ); x0 += 0.012 * sin( p.y * 9.0 + n ); vec2 a = p - vec2( x0, y0 ); float ty = clamp( - a.y, 0.0, bo ), uc = smoothstep( bo - 0.12, bo, ty ), r = w * ( 0.62 + 0.55 * uc ); float m = length( vec2( a.x, a.y + ty ) ) / r; ak = max( ak, ( 1.0 - m * m ) * ( 0.20 + 0.32 * uc ) * step( 0.004, bo ) ); }
	h = max( h, 0.0 ) + max( ak, 0.0 ) * ( 1.0 - 0.6 * h ); return vec3( max( 0.0, h - zDom.w ), d.g, d.b ); }
vec3 al( vec2 p ) { vec3 c = texture2D( tK, p ).rgb; if ( zOdakV > 0.0 ) { vec4 o = texture2D( tOdak, p ); c = mix( c, o.rgb, smoothstep( 0.04, 0.28, o.a ) ); } return c; }
void main() {
	vec2 m = vUv - 0.5; float r = dot( m, m ) * 2.0; vec2 k = m * r * zRengiA; vec2 kr = vec2( 0.0 ); vec3 em = vec3( 1.0 ), ek = vec3( 0.0 );
	if ( zDom.x > 0.0 ) { vec2 en = zEn > 1.0 ? vec2( zEn, 1.0 ) : vec2( 1.0, 1.0 / zEn ), p = m * 2.0 * en; vec3 d = dyk( p ); if ( d.x > 0.0 ) { float e = 0.006; vec2 g = vec2( dyk( p + vec2( e, 0.0 ) ).x - d.x, dyk( p + vec2( 0.0, e ) ).x - d.x ) / e; vec3 nr = normalize( vec3( - g * 0.20, 1.0 ) ); float kl = smoothstep( 0.0, 0.05, d.x ); kr = - nr.xy * 0.075 * kl; em = exp( - vec3( 0.40, 8.5, 12.0 ) * ( d.x * 1.3 + 0.16 * kl ) ); vec3 isk = normalize( vec3( 0.22, 0.62, 0.75 ) ), hv = normalize( isk + vec3( 0.0, 0.0, 1.0 ) ); float df = 0.35 + 0.65 * max( 0.0, dot( nr, isk ) ), et = smoothstep( 0.25, 0.65, d.y ) * smoothstep( 0.10, 0.35, d.x ); vec3 rk = mix( vec3( 0.72, 0.045, 0.012 ), vec3( 0.86, 0.105, 0.030 ), d.y ); rk = mix( rk, vec3( 0.88, 0.56, 0.18 ), d.z ); float fi = 0.12 * kl + 0.34 * smoothstep( 0.04, 0.40, d.x ); em *= 1.0 - max( et * 0.92, fi ); ek = rk * df * mix( fi, 0.66, max( et, d.z * 0.9 ) ) + ( pow( max( 0.0, dot( nr, hv ) ), 140.0 ) * 2.2 + pow( max( 0.0, dot( nr, normalize( vec3( - 0.55, 0.35, 0.75 ) ) ) ), 60.0 ) * 0.25 ) * kl; } }
	vec2 zu = vUv; if ( zZehir > 0.001 ) { float a = zZaman; zu = mix( zu, vec2( 0.5 ), 0.055 * min( zZehir, 1.0 ) ) + zZehir * vec2( 0.012 * sin( vUv.y * 8.0 + a * 2.1 ) + 0.005 * sin( vUv.y * 23.0 - a * 3.3 ), 0.010 * sin( vUv.x * 7.0 - a * 1.7 ) + 0.004 * sin( vUv.x * 19.0 + a * 2.9 ) ); k *= 1.0 + zZehir * 5.0; }
	vec3 c = vec3( al( zu - k + kr ).r, al( zu + kr ).g, al( zu + k + kr ).b ) * em + ek / max( zPoz, 0.1 ); if ( zZehir > 0.001 ) { vec2 zc = zZehir * vec2( 0.021 * sin( zZaman * 1.25 ), 0.008 * cos( zZaman * 1.6 ) ); c = mix( c, al( zu + zc + kr ) * vec3( 0.55, 1.20, 0.60 ), 0.44 * min( zZehir, 1.0 ) ); } c += texture2D( tPar, vUv ).rgb * zPar; vec2 q = m * vec2( zEn, 1.0 ); float v = smoothstep( 0.30, 1.05, length( q ) );
	c *= zPoz * ( 1.0 - zKen * v ); c = mix( c, c * vec3( 1.0, 0.30, 0.22 ), zKizil * smoothstep( 0.10, 0.75, length( q ) ) ); if ( zZehir > 0.001 ) c = mix( c, c * vec3( 0.34, 1.06, 0.30 ) + vec3( 0.0, 0.010, 0.0 ), min( 1.0, zZehir * ( 0.30 + 0.62 * smoothstep( 0.05, 0.75, length( q ) ) * ( 0.9 + 0.1 * sin( zZaman * 5.0 ) ) ) ) ); c = agx( c ); float l = dot( c, vec3( 0.3, 0.6, 0.1 ) ); c *= mix( zRenkG.rgb, zRenkI.rgb, smoothstep( 0.04, 0.70, l ) ); c = mix( vec3( dot( c, vec3( 0.3, 0.6, 0.1 ) ) ), c, zRenkG.w );
	float g = fract( sin( dot( gl_FragCoord.xy + fract( zZaman ) * 61.7, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - 0.5; c += g * 0.022 * ( 1.0 - l * 0.7 ); if ( zKapak > 0.0 ) { float lo = mix( 1.16, -0.36, zKapak ); c *= 1.0 - smoothstep( lo, lo + 0.30, abs( m.y ) * 2.0 + m.x * m.x * 0.5 ); } gl_FragColor = vec4( clamp( c, 0.0, 1.0 ), 1.0 ); }`, { tK: u(null), tPar: u(null), tOdak: u(null), zPx: u(new T.Vector2()), zRenkG: u(RENK.g), zRenkI: u(RENK.i), zPoz: u(1), zPar: u(0.05), zKen: u(0.42), zZaman: ORTAK.zZaman, zOdakV: u(0), zRengiA: u(0.004), zKizil: u(0), zZehir: u(0), zEn: u(1.7), zKapak: u(0), tDom: u(null), zDom: u(new T.Vector4()) });
    M.domPis = gecis(/* glsl */`varying vec2 vUv; uniform float zT; float hs( float n ) { return fract( sin( n * 91.345 + zT * 3.17 ) * 47453.5453 ); } float hs2( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) + zT ) * 43758.5453 ); }
float gr( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( hs2( i ), hs2( i + vec2( 1, 0 ) ), f.x ), mix( hs2( i + vec2( 0, 1 ) ), hs2( i + vec2( 1, 1 ) ), f.x ), f.y ); } float fb( vec2 p ) { return gr( p ) * 0.5 + gr( p * 2.1 + 3.0 ) * 0.27 + gr( p * 4.3 + 7.0 ) * 0.15 + gr( p * 8.7 + 1.0 ) * 0.08; }
void main() {
	vec2 p = ( vUv - 0.5 ) * 2.0; p += ( vec2( fb( p * 3.0 ), fb( p * 3.0 + 9.0 ) ) - 0.5 ) * 0.20; float F = 0.0, r = length( p ), a = atan( p.y, p.x );
	F += pow( max( 0.0, 1.0 - dot( p, p ) / 0.150 ), 2.0 ) * 0.95;
	for ( int i = 0; i < 26; i ++ ) { float n = float( i ), t = ( n + hs( n ) * 0.9 ) / 26.0 * 6.2832, l = 0.26 + 0.44 * pow( hs( n + 40.0 ), 2.6 ), w = mix( 0.034, 0.088, hs( n + 80.0 ) ); vec2 y = vec2( cos( t ), sin( t ) ), q = vec2( dot( p, y ), p.x * y.y - p.y * y.x ); float s = clamp( q.x, 0.10, l ), u = ( s - 0.10 ) / ( l - 0.10 ), g = w * ( 1.30 - 0.72 * u + 0.45 * smoothstep( 0.75, 1.0, u ) * hs( n + 120.0 ) ); float d = length( vec2( q.x - s, q.y ) ) / g; F += pow( max( 0.0, 1.0 - d * d * 0.55 ), 2.0 ) * ( 0.62 - 0.34 * u ); }
	for ( int i = 0; i < 46; i ++ ) { float n = float( i ) + 200.0, t = hs( n ) * 6.2832, l = 0.34 + 0.60 * sqrt( hs( n + 50.0 ) ), w = mix( 0.010, 0.056, pow( hs( n + 90.0 ), 2.6 ) ); vec2 c = vec2( cos( t ), sin( t ) ) * l, q = p - c; vec2 y = c / l; q = vec2( dot( q, y ) / ( 1.0 + 1.6 * hs( n + 7.0 ) ), q.x * y.y - q.y * y.x ); float d = dot( q, q ) / ( w * w ); F += pow( max( 0.0, 1.0 - d * 0.6 ), 1.5 ) * 0.42; }
	float h = smoothstep( 0.10, 1.15, F ), et = fb( p * 6.0 + 2.0 ) * 0.75 + fb( p * 15.0 ) * 0.35; et *= smoothstep( 0.62, 0.15, r ); float ck = 0.0; for ( int i = 0; i < 22; i ++ ) { float n = float( i ) + 400.0, t = hs( n ) * 6.2832, l = 0.05 + 0.40 * hs( n + 5.0 ), d = hs( n + 9.0 ) * 3.14; vec2 q = p - vec2( cos( t ), sin( t ) ) * l; q = vec2( q.x * cos( d ) + q.y * sin( d ), ( q.y * cos( d ) - q.x * sin( d ) ) * 1.7 ) / 0.021; ck = max( ck, smoothstep( 1.0, 0.7, length( q ) ) ); } ck *= step( 0.2, h );
	h = h * ( 0.55 + 0.75 * et ) + ck * 0.10; float ke = smoothstep( 1.0, 0.90, max( abs( vUv.x - 0.5 ), abs( vUv.y - 0.5 ) ) * 2.0 ); gl_FragColor = vec4( h * ke, et, ck, 1.0 ); }`, { zT: u(1) });
    M.kopya = gecis('varying vec2 vUv; uniform sampler2D tK; void main() { gl_FragColor = texture2D( tK, vUv ); }', { tK: u(null) });
  }
  const RENK = { g: new T.Vector4(0.985, 0.985, 1.02, 1.0), i: new T.Vector4(1.02, 1.0, 0.965, 1) };      // gölge ve ışık tonu · doygunluk
  // Oyunun her kare değiştirebildiği ekran ayarları
  const domlar = []; // birkaç ezik biçimi bir kez çizilir
  function domDoku(no) { if (domlar[no]) return domlar[no]; const r = hedef(640, 640, { generateMipmaps: false }); M.domPis.uniforms.zT.value = 1 + no * 2.7; gec(M.domPis, r); return (domlar[no] = r); }
  const ayar = { kapak: 0, dom: 0, domT: 0, domNo: 0, domInce: 0, poz: 1, toz: 0.10, odakUz: 2, odakGuc: 0, kizil: 0, zehir: 0, parlama: 0.055, kenar: 0.42 };

  // ================= Bir kareyi çiz =================
  const olcum = { ms: 16, cizim: 0, ucgen: 0 }, once = []; let sonT = 0, yavas = 0, hizli = 0;
  function ciz(scene, kam, dt = 0.016) {
    if (!ren) return; boyutla(); sahneSon = scene; kareNo++; ORTAK.zZaman.value += dt; ORTAK.zKare.value = A.zam ? kareNo % 64 : 0; ORTAK.zNokN.value = nokS; ren.info.reset(); once.forEach(f => f(kam, dt));
    if (!A.post) { ren.toneMappingExposure = ayar.poz; ren.setRenderTarget(null); ren.render(scene, kam); return bitir(); }
    ren.setRenderTarget(P.ana); ren.clear(); ren.render(scene, kam); sonrasi(P, kam, null, genis / yuksek); bitir();
  }
  function bitir() { olcum.cizim = ren.info.render.calls; olcum.ucgen = ren.info.render.triangles; const t = performance.now(), f = t - sonT; sonT = t; if (f > 2 && f < 200) { olcum.ms += (f - olcum.ms) * 0.05; if (otomatik && !document.hidden) uyarla(f); } }
  // Kendiliğinden kalite: kare süresi uzarsa önce çözünürlük, sonra kalite düşer
  function uyarla(f) { if (kareNo < 90) return; if (f > 27) { yavas++; hizli = 0; } else { yavas = Math.max(0, yavas - 0.6); hizli++; } if (yavas > 45) { yavas = 0; kareNo = 30; if (dinamik > 0.72) dinamik = +(dinamik - 0.14).toFixed(2); else { const i = SIRA.indexOf(kalite); if (i > 0) uygula(SIRA[i - 1]); } } }
  const eskiVP = new T.Matrix4(), _vp = new T.Matrix4();
  function sonrasi(H, kam, son, oran) {
    const w = H.ana.width, h = H.ana.height, ters = kam.projectionMatrixInverse, D = H.ana.depthTexture; if (kam.parent) kam.updateMatrixWorld();
    if (A.ao && H.ao1) { const m = M.ao.uniforms; m.tDerin.value = D; m.zTersProj.value.copy(ters); m.zPx.value.set(1 / w, 1 / h); m.zProj.value.set(kam.projectionMatrix.elements[0], kam.projectionMatrix.elements[5]); gec(M.ao, H.ao1); const b = M.aoBul.uniforms; b.tDerin.value = D; b.zTersProj.value.copy(ters); b.tAO.value = H.ao1.texture; b.zYon.value.set(2 / w, 0); gec(M.aoBul, H.ao2); b.tAO.value = H.ao2.texture; b.zYon.value.set(0, 2 / h); gec(M.aoBul, H.ao1); }
    const is = A.isin && H.is1 && gunes?.shadow.map && lamba?.shadow.map;
    if (is) { const m = M.isin.uniforms; m.tDerin.value = D; m.zTersProj.value.copy(ters); m.tGun.value = gunes.shadow.map.texture; m.tLam.value = lamba.shadow.map.texture; m.zGunM.value.copy(gunes.shadow.matrix); m.zLamM.value.copy(lamba.shadow.matrix); m.zKam.value.copy(kam.matrixWorld); m.zKamP.value.setFromMatrixPosition(kam.matrixWorld); m.zGunY.value = gunYon; m.zGunR.value.copy(gunes.color).multiplyScalar(gunes.intensity); m.zLamR.value.copy(lamba.color).multiplyScalar(lamba.intensity); m.zLamP.value.copy(lamba.position); m.zKare.value = kareNo % 32; m.zTozK.value = ayar.toz; gec(M.isin, H.is1); const b = M.isinBul.uniforms; b.tDerin.value = D; b.zTersProj.value.copy(ters); b.tK.value = H.is1.texture; b.zYon.value.set(2 / w, 0); gec(M.isinBul, H.is2); b.tK.value = H.is2.texture; b.zYon.value.set(0, 2 / h); gec(M.isinBul, H.is1); }
    { const m = M.birles.uniforms; m.tRenk.value = H.ana.texture; m.zAO.value = A.ao && H.ao1 ? 0.82 : 0; m.tAO.value = H.ao1?.texture || null; m.zIsin.value = is ? 1 : 0; m.tIsin.value = H.is1?.texture || null; gec(M.birles, H.renk); }
    let RK = H.renk; if (A.zam && H.gec1) { const m = M.zaman.uniforms; _vp.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse); m.zGeri.value.copy(_vp).invert().premultiply(eskiVP); eskiVP.copy(_vp); m.tK.value = H.renk.texture; m.tEski.value = H.gec1.texture; m.tDerin.value = D; m.zPx.value.set(1 / w, 1 / h); m.zNF.value.set(kam.near, kam.far); m.zKat.value = gecVar ? 0.10 : 1; gecVar = true; gec(M.zaman, H.gec2); const g = H.gec1; H.gec1 = H.gec2; H.gec2 = g; RK = H.gec1; }
    const od = A.odak && H.od1 && ayar.odakGuc > 0.01; if (od) { const m = M.odakHaz.uniforms; m.tDerin.value = D; m.zTersProj.value.copy(ters); m.tK.value = RK.texture; m.zOdak.value.set(ayar.odakUz, ayar.odakGuc); gec(M.odakHaz, H.od1); M.odakBul.uniforms.tK.value = H.od1.texture; M.odakBul.uniforms.zPx.value.set(2 / w * (h / 1080), 2 / h * (h / 1080)); gec(M.odakBul, H.od2); }
    if (A.parlama) { const L = H.pz, m = M.kucult.uniforms; let k = RK; L.forEach((q, i) => { m.tK.value = k.texture; m.zPx.value.set(1 / k.width, 1 / k.height); m.zEsik.value = i ? 0 : 1.15; gec(M.kucult, q); k = q; }); const b = M.buyut.uniforms; const eski = ren.autoClear; ren.autoClear = false; for (let i = L.length - 1; i > 0; i--) { b.tK.value = L[i].texture; b.zPx.value.set(1 / L[i].width, 1 / L[i].height); b.zGuc.value = 0.92; gec(M.buyut, L[i - 1]); } ren.autoClear = eski; }
    const s = M.son.uniforms; s.tK.value = RK.texture; s.tPar.value = H.pz?.[0]?.texture || null; s.zPar.value = A.parlama ? ayar.parlama : 0; s.zPoz.value = ayar.poz; s.zKizil.value = ayar.kizil; s.zZehir.value = ayar.zehir; s.zKen.value = ayar.kenar; s.zOdakV.value = od ? 1 : 0; s.tOdak.value = H.od2?.texture || null; s.zEn.value = Math.min(oran, 2.2); s.zKapak.value = ayar.kapak; if (ayar.dom) { s.tDom.value = domDoku(ayar.domNo).texture; s.zDom.value.set(1, ayar.domT, ayar.domNo * 3.1 + 1, ayar.domInce); } else s.zDom.value.x = 0; gec(M.son, son);
  }
  // Odanın yansıması: verilen noktadan altı yöne bakılıp parlak yüzeylerde kullanılır
  let pmrem = null, ortamRT = null;
  function ortamCek(scene, yer, gizle = []) {
    const n = 128, k = new T.WebGLCubeRenderTarget(n, { type: T.HalfFloatType, generateMipmaps: false }), c = new T.CubeCamera(0.12, 60, k), tm = ren.toneMapping, g = gizle.map(o => o.visible); c.position.set(...yer); gizle.forEach(o => { o.visible = false; }); const eski = scene.environment; scene.environment = null; ren.toneMapping = T.NoToneMapping; ORTAK.zNokN.value = 0; scene.updateMatrixWorld(); c.update(ren, scene);
    pmrem ??= new T.PMREMGenerator(ren); const r = pmrem.fromCubemap(k.texture); ortamRT?.dispose(); ortamRT = r; k.dispose(); ren.toneMapping = tm; gizle.forEach((o, i) => { o.visible = g[i]; }); scene.environment = r.texture; ren.setRenderTarget(null); return eski;
  }
  // Başka bir sahneyi (giydirme penceresi) küçük bir kanvasa çiz
  let kucuk = null; function kucukCiz(scene, kam, kan) {
    const w = kan.width, h = kan.height, ctx = kan.getContext('2d'); if (!kucuk || kucuk.w !== w || kucuk.h !== h) { kucuk?.a.dispose(); kucuk?.b.dispose(); kucuk = { w, h, a: hedef(w, h, { samples: A.post ? 4 : 0, depthBuffer: true }), b: hedef(w, h, { type: T.UnsignedByteType }), v: new Uint8Array(w * h * 4), i: ctx.createImageData(w, h) }; M.kucukSon = gecis(AGX + 'varying vec2 vUv; uniform sampler2D tK; uniform float zPoz; void main() { vec4 q = texture2D( tK, vUv ); gl_FragColor = vec4( agx( q.rgb * zPoz ), q.a ); }', { tK: u(null), zPoz: u(1) }); }
    const tm = ren.toneMapping, rk = ren.getClearColor(new T.Color()), ra = ren.getClearAlpha(), gz = ren.shadowMap.enabled, zv = ORTAK.zHacVar.value, zn = ORTAK.zNokN.value; ORTAK.zHacVar.value = 0; ORTAK.zNokN.value = 0; ren.toneMapping = T.NoToneMapping; ren.setClearColor(0, 0); ren.setRenderTarget(kucuk.a); ren.clear(); ren.render(scene, kam); M.kucukSon.uniforms.tK.value = kucuk.a.texture; M.kucukSon.uniforms.zPoz.value = scene.userData.poz || 1; gec(M.kucukSon, kucuk.b, true); ren.readRenderTargetPixels(kucuk.b, 0, 0, w, h, kucuk.v);
    ORTAK.zHacVar.value = zv; ORTAK.zNokN.value = zn; ren.toneMapping = tm; ren.setClearColor(rk, ra); ren.shadowMap.enabled = gz; ren.setRenderTarget(null); const V = kucuk.v, D = kucuk.i.data, s = w * 4; for (let y = 0; y < h; y++) D.set(V.subarray((h - 1 - y) * s, (h - y) * s), y * s); ctx.putImageData(kucuk.i, 0, 0);
  }
  const kesme = () => { gecVar = false; };      // kamera birden yer değiştirdi: eski kareyi unut
  return { domDoku, kesme, SEVIYE, SIRA, ORTAK, LAMBA, ayar, RENK, olcum, once, onaran, dinleyen, kur, kaliteAyarla, uygula, isikKur, gunesYon, nokta, noktaSifirla, boyutla, hedef, gecis, gec, ciz, ortamCek, kucukCiz, ortakEkle, get A() { return A; }, get kalite() { return kalite; }, get otomatik() { return otomatik; }, get ren() { return ren; }, get dokun() { return dokun; }, get gunes() { return gunes; }, get lamba() { return lamba; }, get gunYon() { return gunYon; }, get P() { return P; }, get dinamik() { return dinamik; } };
})();
