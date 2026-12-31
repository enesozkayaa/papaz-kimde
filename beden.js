// =============================================================
// SALOON OYUNLARI - BEDEN
// govde-veri.js içindeki sıkıştırılmış giysili gövdeleri, şapkaları ve altıpatları açar; kumaşların gölgelendiricisini kurar;
// iskeleti çözer: oturan ya da yürüyen gövde, dirsekten bükülen kol, tek tek kapanan parmaklar, kumaş etekleri.
// Dört oyun da aynı dosyayı kullanır.
// =============================================================
const Beden = (() => {
  const T = THREE, V = GovdeVeri, KN = Object.fromEntries(V.kemik.map((k, i) => [k, i])), { sin, cos, sqrt, abs, min, max, PI, atan2, hypot } = Math;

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
  const b64 = s => { const t = atob(s), H = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) H[i] = t.charCodeAt(i); return H; };

  // ================= Parçayı aç =================
  function ac(k) {
    const D = sis(b64(V.v[k.v]), 0, k.ham), n = k.n, isk = !!k.J; let o = 0; V.v[k.v] = null;
    const fark = f => { let v = 0; const a = o, b = o + n; o += 2 * n; for (let i = 0; i < n; i++) { const z = D[a + i] | (D[b + i] << 8); v += (z >>> 1) ^ -(z & 1); f(i, v); } };
    const P = new Float32Array(n * 3), N = new Int16Array(n * 4), U = new Float32Array(n * 2), AO = new Uint8Array(n), M = new Uint8Array(n * 4), K = isk ? new Uint8Array(n * 4) : null, W = isk ? new Uint8Array(n * 4) : null;
    for (let e = 0; e < 3; e++) fark((i, v) => { P[i * 3 + e] = k.lo[e] + v * k.q; }); const ox = new Int16Array(n); fark((i, v) => { ox[i] = v; });
    fark((i, v) => { let x = ox[i] / 255, y = v / 255; const z = 1 - abs(x) - abs(y); if (z < 0) { const a = (1 - abs(y)) * (x < 0 ? -1 : 1), b = (1 - abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const L = 32767 / hypot(x, y, z); N[i * 4] = x * L; N[i * 4 + 1] = y * L; N[i * 4 + 2] = z * L; });
    if (isk) { for (let e = 0; e < 4; e++) { for (let i = 0; i < n; i++) K[i * 4 + e] = D[o + i]; o += n; } for (let i = 0; i < n; i++) W[i * 4] = 255; for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) { const w = Math.round(D[o + i] * 5.1); W[i * 4 + e] = w; W[i * 4] -= w; } o += n; } }
    for (let i = 0; i < n; i++) AO[i] = min(255, D[o + i] * 4 + 3); o += n; for (let e = 0; e < 3; e++) { for (let i = 0; i < n; i++) M[i * 4 + e] = min(255, Math.round(D[o + i] * 4.25)); o += n; } for (let e = 0; e < 2; e++) fark((i, v) => { U[i * 2 + e] = v / 1500; });
    const t = k.l.reduce((a, b) => a + b, 0) * 3, I = new Uint16Array(t); let ust = 0; for (let i = 0; i < t; i++) { const c = D[o + i] | (D[o + t + i] << 8); I[i] = ust - c; if (!c) ust++; }
    const mi = new Uint8Array(n); let i = 0; for (const [say, m] of k.b) { mi.fill(m, i, i + say); i += say; } const B = (a, b, norm) => new T.BufferAttribute(a, b, !!norm), at = { position: B(P, 3), normal: B(N, 4, true), uv: B(U, 2), zM: B(M, 4, true) }; if (isk) { at.skinIndex = B(K, 4); at.skinWeight = B(W, 4, true); }
    const ar = []; let y = 0; for (const l of k.l) { ar.push([y, l * 3]); y += l * 3; } return { at, AO, mi, I: B(I, 1), n, aralik: ar, k };
  }
  const depo = {}, kaynak = (tur, ad) => (depo[tur + ad] ??= ac(V[tur][ad]));
  // boya: { malzemeNo: { r: '#renk', d: doku, s: desen, p: pürüz, yok: 1 } }  (malzemeNo: kaynak modeldeki numara)
  const _c = new T.Color();
  function boyali(tur, ad, boya = {}) {
    const a = kaynak(tur, ad), n = a.n, g = new T.BufferGeometry(), R = new Uint8Array(n * 4), X = new Uint8Array(n * 4), M = a.k.mt.map(([r, d, s, p, kat, no]) => { const b = boya[no] || {}, c = b.r ? parseInt(b.r.slice(1), 16) : r; return [c >> 16, (c >> 8) & 255, c & 255, b.d ?? d, b.s ?? s, kat, b.p ?? p]; });
    const yer = boya.yer, sira = {}, Q = a.at.position.array; a.k.mt.forEach((m, i) => { sira[m[5]] = i; });      // boya.yer(no, x, y, z): o köşeye başka parçanın kumaşı
    for (let i = 0; i < n; i++) { const m = M[yer ? sira[yer(a.k.mt[a.mi[i]][5], Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2])] ?? a.mi[i] : a.mi[i]], q = i * 4; R[q] = m[0]; R[q + 1] = m[1]; R[q + 2] = m[2]; R[q + 3] = a.AO[i]; X[q] = m[3]; X[q + 1] = m[4]; X[q + 2] = m[5]; X[q + 3] = m[6]; }
    for (const e in a.at) g.setAttribute(e, a.at[e]); g.setAttribute('zR', new T.BufferAttribute(R, 4, true)); g.setAttribute('zX', new T.BufferAttribute(X, 4)); let I = a.I; const yok = a.k.mt.map(m => !!boya[m[5]]?.yok); if (yok.some(Boolean)) { const D = I.array.slice(); for (let i = 0; i < D.length; i += 3) if (yok[a.mi[D[i]]]) D[i + 1] = D[i + 2] = D[i]; I = new T.BufferAttribute(D, 1); }
    g.setIndex(I); g.userData.aralik = a.aralik; g.userData.kaynak = a; if (a.k.J) { g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.6); g.boundingBox = new T.Box3(new T.Vector3(-1, -0.2, -1), new T.Vector3(1, 2.2, 1)); } else { g.computeBoundingSphere(); g.setDrawRange(0, a.aralik[0][1]); } return g;
  }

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
  let soz = null; const nefes = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  const hazirla = () => (soz ??= (async () => { dokuBasla(); for (let i = 0; i < NK; i++) { dokuKatman(i); await nefes(); } dokuBitir(); })());

  // ================= Gölgelendirici =================
  const ON_V = /* glsl */`
attribute vec4 zR, zM, zX; varying vec4 vR, vM; varying vec3 vB; varying vec2 vU; flat varying vec4 vX;
#ifdef ZISK
vec4 zKisi( int i ) { i += 660; return texelFetch( boneTexture, ivec2( i & 31, i >> 5 ), 0 ); }
#endif`;
  const GOV_V = /* glsl */`#include <begin_vertex>
	vR = vec4( pow( zR.rgb, vec3( 2.2 ) ), zR.a ); vM = zM; vX = zX; vU = uv; vB = position;
	#ifdef ZISK
	{ vec4 zo = zKisi( 243 ); vB = vec3( position.x, position.y - zo.y, position.z ) * zo.x; if ( zX.y > 9.5 && zX.y < 11.5 && vB.y > 1.4 ) vB = ( vB - vec3( 0.0, 1.590, -0.004 ) ) / zo.z + vec3( 0.0, 1.590, -0.004 ); }
	#endif`;
  // üst katman derinlikte biraz öne alınır: alttaki kumaş arasından görünmez
  const KAT_V = /* glsl */`#include <project_vertex>
	{ vec4 zkq = projectionMatrix * vec4( mvPosition.xyz * ( 1.0 - zX.z * 0.0042 / max( length( mvPosition.xyz ), 0.2 ) ), 1.0 ); gl_Position.z = zkq.z / zkq.w * gl_Position.w; }`;
  const ON_F = /* glsl */`
precision highp sampler2DArray;
varying vec4 vR, vM; varying vec3 vB; varying vec2 vU; flat varying vec4 vX;
uniform sampler2DArray zDokR, zDokN; uniform float zOlc[ ${NK} ]; uniform vec3 zOrt[ ${NK} ]; uniform sampler2D zGurultu; uniform vec3 zToz;
#ifdef ZISK
uniform highp sampler2D boneTexture;
vec4 zKisi( int i ) { i += 660; return texelFetch( boneTexture, ivec2( i & 31, i >> 5 ), 0 ); }
#else
vec4 zKisi( int i ) { return vec4( 0.0 ); }
#endif
float zCz( float d, float w ) { float a = fwidth( d ) + 1e-5; return ( 1.0 - smoothstep( w - a, w + a, abs( d ) ) ) * min( 1.0, w / a * 1.4 ); }
float zIc( float d ) { float a = fwidth( d ) + 1e-5; return smoothstep( a, - a, d ); }
float zDk( float d, float s ) { float f = fwidth( s ) / 0.0040, k = smoothstep( 0.72, 0.60, abs( fract( s / 0.0040 ) * 2.0 - 1.0 ) ); return zCz( d, 0.00055 ) * mix( k, 0.7, clamp( f * 2.0, 0.0, 1.0 ) ); }
float zKutu( vec2 p, vec2 b ) { vec2 q = abs( p ) - b; return length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ); }
float zRas( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
vec3 zHuc( vec2 p ) { vec2 i = floor( p ), f = fract( p ); float a = 9.0, b = 9.0, r = 0.0; for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 g = vec2( x, y ), v = g + 0.15 + 0.7 * vec2( zRas( i + g ), zRas( i + g + 31.7 ) ) - f; float d = dot( v, v ); if ( d < a ) { b = a; a = d; r = zRas( i + g + 5.3 ); } else if ( d < b ) b = d; } return vec3( sqrt( a ), sqrt( b ) - sqrt( a ), r ); }
float zO = 1.0;
// düğme: p merkeze göre, r yarıçap → kapsama; e: eğim
float zDug( vec2 p, float r, inout vec2 e ) { float d = length( p ), k = zIc( d - r ); e += k * p / r * smoothstep( 0.55, 1.0, d / r ) * 0.7; return k; }
`;
  const GOV_F = /* glsl */`
	int zD = int( vX.x + 0.5 ), zS = int( vX.y + 0.5 ); float zPz = vX.w / 100.0; vec2 zq = vU / zOlc[ zD ]; if ( zD == 0 ) zq *= 3.0; if ( zD == 10 ) zq *= 2.2; if ( zD == 2 ) zq *= 1.35;
	vec4 zA = texture( zDokR, vec3( zq, vX.x ) ), zN = texture( zDokN, vec3( zq, vX.x ) );
	vec3 zc = vR.rgb, zd = zA.rgb / zOrt[ zD ]; zd = mix( vec3( dot( zd, vec3( 0.3333 ) ) ), zd, 0.45 ); float zp = zA.a, zm = 0.0, zNg = zD == 0 ? 0.26 : zD == 10 ? 0.36 : 1.0, zToza = 0.55; vec2 ze = vec2( 0.0 ); vec3 zEm = vec3( 0.0 );
	zO = mix( 0.22, 1.0, vR.a ) * mix( 1.0, zN.b, 0.8 ); float zDD = vM.x * 0.04, zyz = abs( vB.x ); vec4 zL1 = texture2D( zGurultu, vB.xy * 1.6 + vB.z * vec2( 1.3, 0.9 ) ), zL2 = texture2D( zGurultu, vB.zy * 6.0 + vB.x * vec2( 5.0, 3.0 ) ); vec4 zk0 = zKisi( 240 );
		if ( zS >= 30 && zS < 40 ) {
			// ---------- hayvan eli: 30 kürk altı deri, 31 kurbağa, 32 kuş ayağı, 33 kaplumbağa ----------
			zToza = 0.0; zd = vec3( 1.0 ); zNg = 0.0; vec4 zh1 = texture2D( zGurultu, vB.xy * 7.0 + vB.z * vec2( 5.0, 3.0 ) ), zh2 = texture2D( zGurultu, vB.zy * 19.0 + vB.x * vec2( 11.0, 17.0 ) );
			if ( zS == 30 ) { zc *= ( 0.62 + 0.55 * zh2.r ); zp = 0.62; }
			else if ( zS == 31 ) { zc = mix( zc, zc * vec3( 0.36, 0.42, 0.40 ), smoothstep( 0.55, 0.62, zh1.g ) * 0.8 ); zc *= 0.80 + 0.45 * zh2.b; vec3 zv = zHuc( vU * 330.0 ); zc *= mix( 0.80, 1.05, smoothstep( 0.0, 0.25, zv.y ) ); zp = 0.24 + 0.12 * zh2.r; }
			else { vec3 zv = zHuc( vU * ( zS == 32 ? 210.0 : 170.0 ) ); float zk = smoothstep( 0.02, 0.22, zv.y ); zc *= mix( 0.42, 0.86 + 0.30 * zv.z, zk ) * ( 0.75 + 0.5 * zh1.r ); zO *= mix( 0.65, 1.0, zk ); zp = mix( 0.75, 0.42 + 0.12 * zv.z, zk ); }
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
		else if ( zS == 22 ) { zp = 0.40 + 0.10 * zA.a; zd = mix( vec3( 1.0 ), zd, 0.35 ); zNg = 0.35; }
		else if ( zS == 40 ) { float zyl = zkol > 0.5 ? abs( vB.x ) * 0.66 - vB.y * 0.745 + vB.z * 0.09 : vB.y, zf = fract( zyl / 0.064 ), za2 = fwidth( zyl / 0.064 ) + 0.01, zst = smoothstep( 0.0, za2, zf ) - smoothstep( 0.5, 0.5 + za2, zf ); zc = mix( zc, vec3( 0.028, 0.030, 0.034 ), zst * 0.94 ); zc *= 0.82 + 0.3 * zL2.g; float zby = mod( vB.y - 1.004, 0.082 ) - 0.041, zpl = zon * step( zyz, 0.05 ), zbd = zpl * zDug( vec2( vB.x, zby ), 0.0056, ze ); zc = mix( zc, vec3( 0.50, 0.45, 0.36 ), zbd ); zO *= 1.0 - 0.45 * zpl * zCz( vB.x + 0.0175, 0.0012 ); }
		else if ( zS == 26 ) { vec2 zg = vU / 0.0165, zi = floor( zg ); zg.x += 0.5 * mod( zi.y, 2.0 ); vec2 zf = fract( zg ) - 0.5; float zr = length( zf ), zw = fwidth( zg.y ) + 0.02, zt = smoothstep( zw, - zw, zr - 0.10 ) + smoothstep( zw, - zw, abs( zr - 0.27 ) - 0.035 ) * step( 0.0, sin( atan( zf.y, zf.x ) * 6.0 ) + 0.2 ); zc = mix( zc, vec3( 0.66, 0.60, 0.52 ), clamp( zt, 0.0, 1.0 ) * 0.72 ); }
	}
	{ float zl = dot( zc, vec3( 0.2126, 0.7152, 0.0722 ) ); zc = mix( vec3( zl ), zc, zS >= 30 && zS < 40 ? 1.0 : zS == 16 ? 1.0 : 0.80 ); }
	{ vec3 zx1 = dFdx( vB ), zx2 = dFdy( vB ); vec2 zy1 = dFdx( vU ), zy3 = dFdy( vU ); float zor = abs( zy1.x * zy3.y - zy1.y * zy3.x ) / max( length( cross( zx1, zx2 ) ), 1e-12 ), zks = smoothstep( 0.15, 0.55, zor ); zd = mix( vec3( 1.0 ), zd, zks ); zNg *= zks; }
	zc *= zd; if ( zNg > 0.0 ) { vec3 za1 = dFdx( - vViewPosition ), za2 = dFdy( - vViewPosition ); vec2 zu1 = dFdx( vU ), zu2 = dFdy( vU ); vec3 zq1 = cross( za2, normal ), zq0 = cross( normal, za1 ), zTn = zq1 * zu1.x + zq0 * zu2.x, zBn = zq1 * zu1.y + zq0 * zu2.y; float zdt = max( dot( zTn, zTn ), dot( zBn, zBn ) ); if ( zdt > 0.0 ) { float zsk = inversesqrt( zdt ); vec2 zm2 = ( zN.xy * 2.0 - 1.0 ) * zNg * faceDirection; normal = normalize( normal + zTn * zsk * zm2.x + zBn * zsk * zm2.y ); if ( ze != vec2( 0.0 ) ) { vec3 zsg = normalize( ( viewMatrix * vec4( 1.0, 0.0, 0.0, 0.0 ) ).xyz - normal * 0.0 ), zyu = cross( normal, zsg ); normal = normalize( normal - normalize( zTn * zsk + 1e-4 ) * ze.x * 0.7 - normalize( zBn * zsk + 1e-4 ) * ze.y * 0.7 ); } } }
	// kasabanın tozu: ayakkabıda ve paçada çok, yukarıda az
	{ float zt = zToza * ( 0.03 + 0.62 * smoothstep( 0.34, 0.0, vB.y ) ) * smoothstep( 0.28, 0.66, zL1.g * 0.6 + zL2.g * 0.4 ); zt *= step( 0.5, zKisi( 243 ).x ); zc = mix( zc, zToz * 1.0, clamp( zt, 0.0, 0.6 ) ); zp = mix( zp, 0.94, clamp( zt * 1.3, 0.0, 0.9 ) ); zm *= 1.0 - clamp( zt, 0.0, 0.7 ); }
	diffuseColor.rgb = max( zc, vec3( 0.0012 ) ); roughnessFactor = clamp( zp * zPz, 0.05, 1.0 ); metalnessFactor = zm; totalEmissiveRadiance += zEm;
`;
  const AO_F = /* glsl */`#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= zO; reflectedLight.indirectSpecular *= zO * zO; reflectedLight.directDiffuse *= mix( 1.0, zO, 0.40 ); reflectedLight.directSpecular *= mix( 1.0, zO, 0.7 );`;
  const maller = {};
  // ad: 'giysi' (iskeletli) | 'esya' (iskeletsiz)
  function mal(ad) {
    if (maller[ad]) return maller[ad]; const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: T.DoubleSide }); m.name = 'beden-' + ad; m.defines = { ...m.defines }; if (ad !== 'esya') m.defines.ZISK = 1; m.userData.paylasimli = true;
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + ON_V).replace('#include <begin_vertex>', GOV_V).replace('#include <project_vertex>', KAT_V);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + ON_F).replace('#include <lights_physical_fragment>', GOV_F + '\n#include <lights_physical_fragment>\n\tmaterial.specularF90 = zS == 31 || zS == 12 || zS == 17 ? 1.0 : zD == 3 || zS == 22 || zS >= 32 && zS < 40 ? 0.7 : 0.35;').replace('#include <aomap_fragment>', AO_F);
      // iki taraflı kumaş: yüzün sarımına değil köşe normaline bakılır (kat kenarlarında ışık sızmaz)
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); float faceDirection = dot( normal, normalize( vViewPosition ) ) < -0.28 ? -1.0 : 1.0; normal *= faceDirection; vec3 nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => 'beden-' + ad; return (maller[ad] = m);
  }
  // gölge ağı biraz içeride durur: kumaşın üstünde kendi gölgesinden çizgiler oluşmaz
  let golgeM = null;
  function golgeMal() { if (golgeM) return golgeM; const m = golgeM = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); m.userData.paylasimli = true; m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position - normal * 0.0085;'); }; m.customProgramCacheKey = () => 'insan-golge'; return m; }

  // ================= İskelet =================
  const KEM = 56, D2 = PI / 180, KALCA = 0, BEL = 1, GOGUS = 2, BOYUN = 3, BAS = 4, KOPRU = [5, 9], KOL = [6, 10], ON = [7, 11], EL = [8, 12], UYL = [13, 17], BAL = [14, 18], AYA = [15, 19], PAR = [16, 20], ONT = [21, 22], P1 = [23, 28], HE = 37, HF = 45, KOLT = [53, 54], KISI = 900;
  const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, acf = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };
  // Kemik matrisleri 32x32 küçük bir dokuda: 0-55 gövde, 64-74 baş, 900+ kişisel bilgiler (yüz boyası, tüy savrulması…)
  class Iskelet { constructor() { this.boneMatrices = new Float32Array(4096); const t = this.boneTexture = new T.DataTexture(this.boneMatrices, 32, 32, T.RGBAFormat, T.FloatType); t.needsUpdate = true; this.boneTextureSize = 32; this.bones = []; this.boneInverses = []; this.frame = -1; } update() { } dispose() { this.boneTexture.dispose(); } }
  // ================= 3x3 matris işleri (satır sıralı, dizi + başlangıç) =================
  function euler(o, i, yaw, pit, rol) {
    const cy = cos(yaw), sy = sin(yaw), cx = cos(pit), sx = sin(pit), cz = cos(rol), sz = sin(rol), b0 = sy * sx, b2 = cy * sx;
    o[i] = cy * cz + b0 * sz; o[i + 1] = b0 * cz - cy * sz; o[i + 2] = sy * cx;
    o[i + 3] = cx * sz; o[i + 4] = cx * cz; o[i + 5] = -sx;
    o[i + 6] = b2 * sz - sy * cz; o[i + 7] = sy * sz + b2 * cz; o[i + 8] = cy * cx;
  }
  // o = A·B  (o, B ile aynı dizi olabilir ama aynı yer olmamalı)
  function carp(o, i, A, a, B, b) {
    for (let r = 0; r < 3; r++) {
      const x = A[a + r * 3], y = A[a + r * 3 + 1], z = A[a + r * 3 + 2], p = x * B[b] + y * B[b + 3] + z * B[b + 6], q = x * B[b + 1] + y * B[b + 4] + z * B[b + 7], s = x * B[b + 2] + y * B[b + 5] + z * B[b + 8];
      o[i + r * 3] = p; o[i + r * 3 + 1] = q; o[i + r * 3 + 2] = s;
    }
  }
  function eksen(o, i, x, y, z, a) { const c = cos(a), s = sin(a), t = 1 - c; o[i] = t * x * x + c; o[i + 1] = t * x * y - s * z; o[i + 2] = t * x * z + s * y; o[i + 3] = t * x * y + s * z; o[i + 4] = t * y * y + c; o[i + 5] = t * y * z - s * x; o[i + 6] = t * x * z - s * y; o[i + 7] = t * y * z + s * x; o[i + 8] = t * z * z + c; }
  // bağlama çerçevesi: [yön, menteşe, dik]  (menteşe yöne dik hale getirilir)
  function cerceve(dx, dy, dz, hx, hy, hz) {
    let l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const k = dx * hx + dy * hy + dz * hz; hx -= dx * k; hy -= dy * k; hz -= dz * k; l = hypot(hx, hy, hz) || 1; hx /= l; hy /= l; hz /= l;
    return Float64Array.of(dx, dy, dz, hx, hy, hz, dy * hz - dz * hy, dz * hx - dx * hz, dx * hy - dy * hx);
  }
  // R = yeni çerçeve · eski çerçeveᵀ
  function yonla(o, i, C, dx, dy, dz, hx, hy, hz) {
    let l = 1 / (sqrt(dx * dx + dy * dy + dz * dz) || 1e-9); dx *= l; dy *= l; dz *= l; const k = dx * hx + dy * hy + dz * hz; hx -= dx * k; hy -= dy * k; hz -= dz * k; l = hx * hx + hy * hy + hz * hz;
    if (l < 1e-10) { hx = abs(dy) < 0.9 ? 0 : 1; hy = abs(dy) < 0.9 ? 1 : 0; hz = 0; const q = dx * hx + dy * hy; hx -= dx * q; hy -= dy * q; hz -= dz * q; l = hx * hx + hy * hy + hz * hz; }
    l = 1 / sqrt(l); hx *= l; hy *= l; hz *= l; const nx = dy * hz - dz * hy, ny = dz * hx - dx * hz, nz = dx * hy - dy * hx;
    for (let e = 0; e < 3; e++) { const a = C[e], b = C[3 + e], c = C[6 + e]; o[i + e] = dx * a + hx * b + nx * c; o[i + 3 + e] = dy * a + hy * b + ny * c; o[i + 6 + e] = dz * a + hz * b + nz * c; }
  }

  // ================= Duruş değişkenleri =================
  const TA = new Float64Array(9);
  function cocuk(k, c, a) { const J = k.t.J, R = k.R, P = k.P, i = a * 9, x = J[c * 3] - J[a * 3], y = J[c * 3 + 1] - J[a * 3 + 1], z = J[c * 3 + 2] - J[a * 3 + 2]; P[c * 3] = P[a * 3] + R[i] * x + R[i + 1] * y + R[i + 2] * z; P[c * 3 + 1] = P[a * 3 + 1] + R[i + 3] * x + R[i + 4] * y + R[i + 5] * z; P[c * 3 + 2] = P[a * 3 + 2] + R[i + 6] * x + R[i + 7] * y + R[i + 8] * z; }
  function kop(k, c, a) { const R = k.R; for (let e = 0; e < 9; e++) R[c * 9 + e] = R[a * 9 + e]; }
  // a kemiğinin (bağlama uzayındaki) bir noktası şimdi nerede?
  function nokta(k, a, x, y, z, o, i = 0) { const J = k.t.J, R = k.R, P = k.P, q = a * 9; x -= J[a * 3]; y -= J[a * 3 + 1]; z -= J[a * 3 + 2]; o[i] = P[a * 3] + R[q] * x + R[q + 1] * y + R[q + 2] * z; o[i + 1] = P[a * 3 + 1] + R[q + 3] * x + R[q + 4] * y + R[q + 5] * z; o[i + 2] = P[a * 3 + 2] + R[q + 6] * x + R[q + 7] * y + R[q + 8] * z; }

  // ---------- Bacak ----------
  function bacak(k, i, ax, ay, az, yon, eg, teg, splay) {
    const t = k.t, P = k.P, R = k.R, u = UYL[i], sg = i ? -1 : 1; cocuk(k, u, KALCA); const hx = P[u * 3], hy = P[u * 3 + 1], hz = P[u * 3 + 2], a = t.Lb1, b = t.Lb2; let nx = ax - hx, ny = ay - hy, nz = az - hz, d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; nx /= d; ny /= d; nz /= d; d = kis(d, abs(a - b) + 0.05, (a + b) * 0.9992);
    // diz ileri bakar: ayak yönü ile kalça yönünün ortası
    const py = atan2(R[2], R[8]), ya = py + acf(yon - py) * 0.6 + sg * splay; let mx = sin(ya), my = ny > -0.35 ? 0.6 : 0, mz = cos(ya), q = mx * nx + my * ny + mz * nz; mx -= nx * q; my -= ny * q; mz -= nz * q; q = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1e-6); mx *= q; my *= q; mz *= q;
    const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)), kx = hx + nx * x + mx * h, ky = hy + ny * x + my * h, kz = hz + nz * x + mz * h, ex = hx + nx * d, ey = hy + ny * d, ez = hz + nz * d, bx = my * nz - mz * ny, by = mz * nx - mx * nz, bz = mx * ny - my * nx, g = BAL[i], f = AYA[i], p = PAR[i];
    yonla(R, u * 9, t.C.uy[i], kx - hx, ky - hy, kz - hz, bx, by, bz); P[g * 3] = kx; P[g * 3 + 1] = ky; P[g * 3 + 2] = kz; yonla(R, g * 9, t.C.ba[i], ex - kx, ey - ky, ez - kz, bx, by, bz);
    P[f * 3] = ex; P[f * 3 + 1] = ey; P[f * 3 + 2] = ez; euler(R, f * 9, yon, eg, 0); cocuk(k, p, f); euler(R, p * 9, yon, teg, 0);
  }
  // ---------- Kol ----------
  function kolCoz(k, y, wx, wy, wz, X) {
    const t = k.t, P = k.P, R = k.R, o = KO[y], sg = y ? -1 : 1, kp = KOPRU[y], kl = KOL[y], on = ON[y], e = EL[y], G = GOGUS * 9; cocuk(k, kp, GOGUS); kop(k, kp, GOGUS); cocuk(k, kl, kp);
    // köprücük: kol kalkınca omuz da kalkar, öne uzanınca öne gelir
    let sx = P[kl * 3], sy = P[kl * 3 + 1], sz = P[kl * 3 + 2], nx = wx - sx, ny = wy - sy, nz = wz - sz, d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; const yu = (R[G + 1] * nx + R[G + 4] * ny + R[G + 7] * nz) / d, il = (R[G + 2] * nx + R[G + 5] * ny + R[G + 8] * nz) / d, uz = yum(0.75, 1.0, d / (t.Lk1 + t.Lk2)), kal = yum(-0.35, 1, yu) * 0.38 - yum(0.35, 0.95, -yu) * 0.17 + X[o + 13], one = il * (0.06 + 0.22 * uz);
    euler(TA, 0, -sg * one, 0, sg * kal); carp(R, kp * 9, R, G, TA, 0); cocuk(k, kl, kp); sx = P[kl * 3]; sy = P[kl * 3 + 1]; sz = P[kl * 3 + 2];
    nx = wx - sx; ny = wy - sy; nz = wz - sz; d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; nx /= d; ny /= d; nz /= d; const a = t.Lk1, b = t.Lk2; d = kis(d, abs(a - b) + 0.10, (a + b) * 0.9985);
    // dirsek nereye: arkaya, aşağı, biraz dışa (göğse göre); dirsek dönüşü eklenir
    let lx = sg * 0.42, ly = -0.72, lz = -0.55; if (yu > 0.2) { lx += sg * 0.55 * yu; ly += 0.35 * yu; lz -= 0.2 * yu; } let mx = R[G] * lx + R[G + 1] * ly + R[G + 2] * lz, my = R[G + 3] * lx + R[G + 4] * ly + R[G + 5] * lz, mz = R[G + 6] * lx + R[G + 7] * ly + R[G + 8] * lz, q = mx * nx + my * ny + mz * nz; mx -= nx * q; my -= ny * q; mz -= nz * q; q = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1e-6); mx *= q; my *= q; mz *= q;
    let bx = my * nz - mz * ny, by = mz * nx - mx * nz, bz = mx * ny - my * nx; const dn = X[o + 9] * 1.6 * sg; if (dn) { const c = cos(dn), s = sin(dn); mx = mx * c - bx * s; my = my * c - by * s; mz = mz * c - bz * s; bx = my * nz - mz * ny; by = mz * nx - mx * nz; bz = mx * ny - my * nx; }
    const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)), ux = (nx * x + mx * h) / a, uy = (ny * x + my * h) / a, uz2 = (nz * x + mz * h) / a, ex = sx + ux * a, ey = sy + uy * a, ez = sz + uz2 * a; wx = sx + nx * d; wy = sy + ny * d; wz = sz + nz * d; const fx = (wx - ex) / b, fy = (wy - ey) / b, fz = (wz - ez) / b;
    // omuz başı az burulur, dirsek tam burulur (kol "sarılmış şeker" gibi olmasın)
    const C = t.C.kol[y], u0 = R[G] * C[0] + R[G + 1] * C[1] + R[G + 2] * C[2], u1 = R[G + 3] * C[0] + R[G + 4] * C[1] + R[G + 5] * C[2], u2 = R[G + 6] * C[0] + R[G + 7] * C[1] + R[G + 8] * C[2], h0 = R[G] * C[3] + R[G + 1] * C[4] + R[G + 2] * C[5], h1 = R[G + 3] * C[3] + R[G + 4] * C[4] + R[G + 5] * C[5], h2 = R[G + 6] * C[3] + R[G + 7] * C[4] + R[G + 8] * C[5], c = max(-0.96, u0 * ux + u1 * uy + u2 * uz2), k0 = u1 * uz2 - u2 * uy, k1 = u2 * ux - u0 * uz2, k2 = u0 * uy - u1 * ux, v0 = k1 * h2 - k2 * h1, v1 = k2 * h0 - k0 * h2, v2 = k0 * h1 - k1 * h0, g = 1 / (1 + c), s0 = h0 + v0 + (k1 * v2 - k2 * v1) * g, s1 = h1 + v1 + (k2 * v0 - k0 * v2) * g, s2 = h2 + v2 + (k0 * v1 - k1 * v0) * g;
    yonla(R, kl * 9, C, ux, uy, uz2, s0 * 0.62 + bx * 0.38, s1 * 0.62 + by * 0.38, s2 * 0.62 + bz * 0.38); const q2 = KOLT[y]; yonla(R, q2 * 9, C, ux, uy, uz2, s0 * 0.35 + bx * 0.65, s1 * 0.35 + by * 0.65, s2 * 0.35 + bz * 0.65); P[q2 * 3] = sx; P[q2 * 3 + 1] = sy; P[q2 * 3 + 2] = sz;
    P[on * 3] = ex; P[on * 3 + 1] = ey; P[on * 3 + 2] = ez; yonla(R, on * 9, t.C.on[y], fx, fy, fz, bx, by, bz);
    // el: istenen yön (göğüs çerçevesinden yere geçerken karışır); bilek 70 dereceden çok kırılmaz
    let ax = X[o + 3], ay = X[o + 4], az = X[o + 5], tx = X[o + 6], ty = X[o + 7], tz = X[o + 8]; const ce = X[CER]; if (ce < 1) { const g0 = R[G] * ax + R[G + 1] * ay + R[G + 2] * az, g1 = R[G + 3] * ax + R[G + 4] * ay + R[G + 5] * az, g2 = R[G + 6] * ax + R[G + 7] * ay + R[G + 8] * az, q0 = R[G] * tx + R[G + 1] * ty + R[G + 2] * tz, q1 = R[G + 3] * tx + R[G + 4] * ty + R[G + 5] * tz, q3 = R[G + 6] * tx + R[G + 7] * ty + R[G + 8] * tz; ax = kar(g0, ax, ce); ay = kar(g1, ay, ce); az = kar(g2, az, ce); tx = kar(q0, tx, ce); ty = kar(q1, ty, ce); tz = kar(q3, tz, ce); }
    q = 1 / (sqrt(ax * ax + ay * ay + az * az) || 1e-6); ax *= q; ay *= q; az *= q; const ic = ax * fx + ay * fy + az * fz; if (ic < 0.22) { const w = (0.22 - ic) * 1.05; ax += fx * w; ay += fy * w; az += fz * w; }
    P[e * 3] = wx; P[e * 3 + 1] = wy; P[e * 3 + 2] = wz; const E9 = e * 9, Cl = t.C.el[y], w = ONT[y]; yonla(R, E9, Cl, ax, ay, az, tx, ty, tz); P[w * 3] = ex; P[w * 3 + 1] = ey; P[w * 3 + 2] = ez;
    yonla(R, w * 9, t.C.ont[y], fx, fy, fz, R[E9] * Cl[3] + R[E9 + 1] * Cl[4] + R[E9 + 2] * Cl[5], R[E9 + 3] * Cl[3] + R[E9 + 4] * Cl[4] + R[E9 + 5] * Cl[5], R[E9 + 6] * Cl[3] + R[E9 + 7] * Cl[4] + R[E9 + 8] * Cl[5]);
  }
  function parmaklar(k, y, yk, is, bp) {
    const e = EL[y], p = P1[y], A = k.t.AX[y], R = k.R, C = k.t.C.el[y], sg = y ? -1 : 1;
    for (let q = 0; q < 2; q++) { const c = q ? yk : is, b1 = p + q * 2, b2 = b1 + 1; cocuk(k, b1, e); eksen(TA, 0, A[0], A[1], A[2], (c * 1.45 - 0.12) * sg); carp(R, b1 * 9, R, e * 9, TA, 0); cocuk(k, b2, b1); eksen(TA, 0, A[0], A[1], A[2], (c * 1.75 - 0.10) * sg); carp(R, b2 * 9, R, b1 * 9, TA, 0); }
    const b = p + 4; cocuk(k, b, e); eksen(TA, 0, C[0] * 0.80 - C[3] * 0.60, C[1] * 0.80 - C[4] * 0.60, C[2] * 0.80 - C[5] * 0.60, sg * (bp * 0.95 - 0.10)); carp(R, b * 9, R, e * 9, TA, 0);
  }

  const TP = new Float64Array(3), TU = new Float64Array(3);
  // Etek, palto, önlük: sekiz telli kumaş halkası (oturanın bacağı üstüne serilir)
  function halka(k) {
    const t = k.t, P = k.P, R = k.R, J = t.J, lw = 1 / (hypot(R[8], R[2]) || 1), cw = R[8] * lw, sw = R[2] * lw;
    for (let q = 0; q < 8; q++) {
      const eb = HE + q, fb = HF + q, e3 = eb * 3, f3 = fb * 3, ux = t.HA[q][0], uz = t.HA[q][1]; cocuk(k, eb, KALCA); const ex = P[e3], ey = P[e3 + 1], ez = P[e3 + 2], f0 = J[f3], f1 = J[f3 + 1], f2 = J[f3 + 2];
      nokta(k, KALCA, f0, f1, f2, TP); const a0 = f0 - J[e3], b0 = f2 - J[e3 + 2], m = 0.72; let px = kar(TP[0], ex + cw * a0 + sw * b0, m), py = kar(TP[1], ey + f1 - J[e3 + 1], m), pz = kar(TP[2], ez - sw * a0 + cw * b0, m);
      const oX = R[0] * ux + R[2] * uz, oY = R[3] * ux + R[5] * uz, oZ = R[6] * ux + R[8] * uz; let ix = 0, iy = 0, iz = 0;
      for (let y = 0; y < 2; y++) { const w = kis(0.5 + 0.9 * (y ? -1 : 1) * ux, 0, 1) * (abs(uz) > 0.5 ? 1 : 0.85); if (w <= 0) continue; nokta(k, UYL[y], f0, f1, f2, TU); const a = TU[0] - px, b = TU[1] - py, c = TU[2] - pz, it = a * oX + b * oY + c * oZ; if (it > 0) { const ww = w * yum(0, 0.03, it); if ((abs(a) + abs(b) + abs(c)) * ww > abs(ix) + abs(iy) + abs(iz)) { ix = a * ww; iy = b * ww; iz = c * ww; } } }
      px += ix; py += iy; pz += iz; const l = t.HL1[q] / (hypot(px - ex, py - ey, pz - ez) || 1e-6), fx = ex + (px - ex) * l, fy = max(0.03, ey + (py - ey) * l), fz = ez + (pz - ez) * l, tx = R[0] * uz - R[2] * ux, ty = R[3] * uz - R[5] * ux, tz = R[6] * uz - R[8] * ux; yonla(R, eb * 9, t.HC1[q], fx - ex, fy - ey, fz - ez, tx, ty, tz); P[f3] = fx; P[f3 + 1] = fy; P[f3 + 2] = fz;
      const u = t.HU[q], L2 = t.HL2[q]; if (L2 < 0.03) { for (let e = 0; e < 9; e++) R[fb * 9 + e] = R[eb * 9 + e]; continue; } const r0 = hypot(u[0] - f0, u[2] - f2) * (hypot(u[0], u[2]) > hypot(f0, f2) ? 1 : -1); let qx = fx + oX * r0, qy = fy + u[1] - f1, qz = fz + oZ * r0;
      for (let y = 0; y < 2; y++) { const w = kis(0.5 + 0.9 * (y ? -1 : 1) * ux, 0, 1); if (w <= 0) continue; const a = AYA[y] * 3, g = BAL[y] * 3, hh = kis((qy - P[a + 1]) / (P[g + 1] - P[a + 1] || 1), 0, 1), it = (kar(P[a], P[g], hh) - qx) * oX + (kar(P[a + 2], P[g + 2], hh) - qz) * oZ + 0.095 * t.kb; if (it > 0) { qx += oX * it * w; qz += oZ * it * w; } }
      const l2 = L2 / (hypot(qx - fx, qy - fy, qz - fz) || 1e-6); yonla(R, fb * 9, t.HC2[q], (qx - fx) * l2, (qy - fy) * l2, (qz - fz) * l2, tx, ty, tz);
    }
  }

  // ---------- Duruş değişkenleri ----------
  // kalça: yer(0-2) dönüş(3-5: yön, öne eğim, yana yatma) · bel(6-8) · göğüs(9-11) · baş(12-14) · sol kol(15..28) · sağ kol(29..42)
  // ayaklar(44..53): x z yön kalkma eğim · 54,55 diz açıklığı
  const NX = 60, KX = 0, KY = 1, KZ = 2, KW = 3, KP = 4, KR = 5, BW = 6, BP = 7, BR = 8, GW = 9, GP = 10, GR = 11, HW = 12, HP = 13, HR = 14, KO = [15, 29], CER = 43, AY = [44, 49], DZ = 54;
  // kol: 0-2 bilek yeri (x dışa doğru +), 3-5 parmak yönü, 6-8 başparmak yönü, 9 dirsek dönüşü, 10 yumruk, 11 işaret parmağı, 12 başparmak, 13 omuz kaldırma
  const elP = (x, y, z, ax, ay, az, tx, ty, tz, dir = 0, yk = 0.3, is = yk, bp = 0.3, om = 0) => { let l = 1 / hypot(ax, ay, az), q = 1 / hypot(tx, ty, tz); return [x, y, z, ax * l, ay * l, az * l, tx * q, ty * q, tz * q, dir, yk, is, bp, om]; };
  function kolYaz(X, y, v) { const o = KO[y], s = y ? -1 : 1; for (let e = 0; e < 14; e++) X[o + e] = v[e]; if (y) { X[o] *= s; X[o + 3] *= s; X[o + 6] *= s; } }
  function ayak(X, y, x, z, yon, kal = 0, eg = 0) { const o = AY[y], s = y ? -1 : 1; X[o] = x * s; X[o + 1] = z; X[o + 2] = yon * s; X[o + 3] = kal; X[o + 4] = eg; }

  const tipler = {};
  function tipi(ad) {
    if (tipler[ad]) return tipler[ad]; const v = V.tip[ad], J = new Float64Array(KEM * 3); v.J.forEach((p, i) => { J[i * 3] = p[0]; J[i * 3 + 1] = p[1]; J[i * 3 + 2] = p[2]; });
    const kb = v.boy, d = (a, b) => [J[b * 3] - J[a * 3], J[b * 3 + 1] - J[a * 3 + 1], J[b * 3 + 2] - J[a * 3 + 2]], uz = a => hypot(...a), t = { ad, J, v, kb, s: v.s, C: { kol: [], on: [], ont: [], el: [], uy: [], ba: [] }, AX: [] };
    for (let y = 0; y < 2; y++) {
      const u = d(KOL[y], ON[y]), f = d(ON[y], EL[y]), h = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]];
      t.C.kol.push(cerceve(...u, ...h)); t.C.on.push(cerceve(...f, ...h)); t.C.ont.push(cerceve(...f, 0, 0, 1)); t.C.el.push(cerceve(...f, 0, 0, 1)); const c = t.C.el[y]; t.AX.push(Float64Array.of(-c[3], -c[4], -c[5]));
      const a = d(UYL[y], BAL[y]), b = d(BAL[y], AYA[y]); t.C.uy.push(cerceve(...a, 1, 0, 0)); t.C.ba.push(cerceve(...b, 1, 0, 0)); if (!y) { t.Lk1 = uz(u); t.Lk2 = uz(f); t.Lb1 = uz(a); t.Lb2 = uz(b); }
    }
    t.uyY = J[UYL[0] * 3 + 1]; t.ha = J[AYA[0] * 3 + 1]; t.zb = J[PAR[0] * 3 + 2] - J[AYA[0] * 3 + 2]; t.zh = -0.052 * v.s;
    t.es = uz(d(EL[0], P1[0])) / 0.0930; t.AV = [0, 1].map(y => { const c = t.C.el[y], sg = y ? -1 : 1; return Float64Array.of(...[0, 1, 2].map(e => J[EL[y] * 3 + e] + (c[e] * 0.066 + c[6 + e] * 0.0245 * sg) * t.es)); });
    if (v.hal) { t.HU = v.hal; t.HL1 = []; t.HL2 = []; t.HC1 = []; t.HC2 = []; t.HA = []; for (let k = 0; k < 8; k++) { const a = d(HE + k, HF + k), f = v.J[HF + k], u = v.hal[k], b = [u[0] - f[0], u[1] - f[1], u[2] - f[2]], an = k * PI / 4, tx = cos(an), tz = -sin(an); t.HL1.push(uz(a)); t.HL2.push(uz(b)); t.HC1.push(cerceve(...a, tx, 0, tz)); t.HC2.push(uz(b) > 0.03 ? cerceve(...b, tx, 0, tz) : cerceve(0, -1, 0, tx, 0, tz)); t.HA.push([sin(an), cos(an)]); } }
    return (tipler[ad] = t);
  }
  function kur(ad, o = {}) {
    const t = tipi(ad), k = { t, R: new Float64Array(KEM * 9), P: Float64Array.from(t.J), X: new Float32Array(NX), isk: new Iskelet(), olcek: o.olcek || 1 }; for (let i = 0; i < KEM; i++) k.R[i * 9] = k.R[i * 9 + 4] = k.R[i * 9 + 8] = 1;
    const B = k.isk.boneMatrices, q = (KISI + 3) * 4; B[q] = 1 / t.v.s; B[q + 1] = 0.028; B[q + 2] = 1; return k;
  }
  // sandalyede oturuş: kalça yüksekliği dünya ölçüsünde aynı kalır
  function otur(k, X, sandalye = 0.45) { const t = k.t; X[KX] = 0; X[KY] = (sandalye / k.olcek + 0.105 * t.kb - t.uyY); X[KZ] = -0.03; ayak(X, 0, 0.13, 0.36, 0.12); ayak(X, 1, 0.13, 0.34, 0.14); X[CER] = 1; X[DZ] = X[DZ + 1] = 0.12; }

  // Bütün kemikleri çöz
  function coz(k) {
    const { t, X, R, P } = k, J = t.J, kb = t.kb;
    euler(R, 0, X[KW], X[KP], X[KR]); P[0] = X[KX]; P[1] = J[1] + X[KY]; P[2] = J[2] + X[KZ];
    cocuk(k, BEL, KALCA); euler(TA, 0, X[BW], X[BP], X[BR]); carp(R, 9, R, 0, TA, 0); cocuk(k, GOGUS, BEL); euler(TA, 0, X[GW], X[GP], X[GR]); carp(R, 18, R, 9, TA, 0);
    cocuk(k, BOYUN, GOGUS); euler(TA, 0, X[HW] * 0.36, X[HP] * 0.42, X[HR] * 0.42); carp(R, 27, R, 18, TA, 0); cocuk(k, BAS, BOYUN); euler(TA, 0, X[HW] * 0.64, X[HP] * 0.58, X[HR] * 0.58); carp(R, 36, R, 27, TA, 0);
    for (let i = 0; i < 2; i++) { const o = AY[i], eg = X[o + 4], c = cos(eg), s = sin(eg), f = eg >= 0 ? t.ha * s - t.zb * c : t.zh - t.zb + t.ha * s - t.zh * c, h = eg >= 0 ? t.ha * c + t.zb * s : t.ha * c + t.zh * s, yn = X[o + 2]; bacak(k, i, X[o] * kb + sin(yn) * f, h + X[o + 3], X[o + 1] * kb + t.zb + cos(yn) * f, yn, eg, eg > 0 ? eg * 0.35 : eg, X[DZ + i]); }
    const ce = X[CER]; for (let y = 0; y < 2; y++) { const o = KO[y], a = X[o], b = X[o + 1], c = X[o + 2]; nokta(k, GOGUS, a, b, c, TP); kolCoz(k, y, kar(TP[0], a, ce), kar(TP[1], b, ce), kar(TP[2], c, ce), X); parmaklar(k, y, X[o + 10], X[o + 11], X[o + 12]); }
    for (let b = 33; b < 37; b++) { kop(k, b, BAS); P[b * 3] = P[12]; P[b * 3 + 1] = P[13]; P[b * 3 + 2] = P[14]; } if (t.HU) halka(k);
  }
  function yaz(k) {
    const { R, P, t } = k, J = t.J, B = k.isk.boneMatrices;
    for (let b = 0, i = 0, r = 0, j = 0; b < 55; b++, i += 16, r += 9, j += 3) {
      const x = J[j], y = J[j + 1], z = J[j + 2]; B[i] = R[r]; B[i + 1] = R[r + 3]; B[i + 2] = R[r + 6]; B[i + 4] = R[r + 1]; B[i + 5] = R[r + 4]; B[i + 6] = R[r + 7]; B[i + 8] = R[r + 2]; B[i + 9] = R[r + 5]; B[i + 10] = R[r + 8];
      B[i + 12] = P[j] - R[r] * x - R[r + 1] * y - R[r + 2] * z; B[i + 13] = P[j + 1] - R[r + 3] * x - R[r + 4] * y - R[r + 5] * z; B[i + 14] = P[j + 2] - R[r + 6] * x - R[r + 7] * y - R[r + 8] * z; B[i + 15] = 1;
    }
    k.isk.boneTexture.needsUpdate = true;
  }
  // Eldeki eşyanın dönüşümü: y başparmak yönü, z parmak yönü
  function eldeki(k, y, M) {
    const C = k.t.C.el[y], q = EL[y] * 9, R = k.R, d = (e, i) => R[q + e * 3] * C[i] + R[q + e * 3 + 1] * C[i + 1] + R[q + e * 3 + 2] * C[i + 2]; nokta(k, EL[y], k.t.AV[y][0], k.t.AV[y][1], k.t.AV[y][2], TP);
    const zx = d(0, 0), zy = d(1, 0), zz = d(2, 0), yx = d(0, 3), yy = d(1, 3), yz = d(2, 3); M[0] = yy * zz - yz * zy; M[1] = yz * zx - yx * zz; M[2] = yx * zy - yy * zx; M[3] = 0; M[4] = yx; M[5] = yy; M[6] = yz; M[7] = 0; M[8] = zx; M[9] = zy; M[10] = zz; M[11] = 0; M[12] = TP[0]; M[13] = TP[1]; M[14] = TP[2]; M[15] = 1;
  }
  // İskeletli ağ
  const YOK = () => { };
  function ag(k, geo, mal, ad) { const m = new T.SkinnedMesh(geo, mal); m.name = ad; m.skeleton = k.isk; m.bindMode = 'detached'; m.updateMatrixWorld = T.Object3D.prototype.updateMatrixWorld; m.raycast = YOK; m.frustumCulled = false; m.boundingSphere = geo.boundingSphere || new T.Sphere(new T.Vector3(0, 1, 0), 2); m.boundingBox = geo.boundingBox || new T.Box3(new T.Vector3(-1, 0, -1), new T.Vector3(1, 2, 1)); return m; }
  return { V, KN, sis, b64, kaynak, boyali, hazirla, mal, golgeMal, kur, tipi, otur, coz, yaz, eldeki, nokta, ag, elP, kolYaz, ayak, euler, carp, eksen, kis, yum, kar, acf, Iskelet, KISI, EL, KOL, BAS, BOYUN, GOGUS, KALCA, P1, NX, KX, KY, KZ, KW, KP, KR, BW, BP, BR, GW, GP, GR, HW, HP, HR, KO, CER, AY, DZ, KATMAN };
})();
