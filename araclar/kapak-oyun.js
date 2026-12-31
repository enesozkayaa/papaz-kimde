// Papaz Kimde kapağı: maça papazı dev kartı yırtıp dışarı fırlıyor, kahkahalarla parmağını bize uzatıyor.
// Önde K İ M D E harfleri ceviz rafta dizili beş dev iskambil kartının üstünde; korkan hayvanların kartları havada uçuşuyor.
const AYAR = { saat: 0.52, yaziZ: 0.205, levhaZ: 0.050, levhaY: 0.974, simge: false };
const { sin, cos, PI, min, max, abs } = Math, kan = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const doku = (c, renk = true) => { const t = new THREE.CanvasTexture(c); if (renk) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
let altin = null, ermin = null;

// ---------- Kral: gerçek ayı, taç ve kürk yaka ----------
function kralYap(h) {
  const T = THREE, K = Karakterler, G0 = K.GIYIM.ayi, giyim = { ...G0, govde: 'kumarbaz', gomlek: [5, 6], yelek: [9], cizgili: 0, yunlu: 0, gozluk: 0, renk: { gomlek: '#efe7d2', yelek: '#b98322' }, boya: { 7: { r: '#efe7d2' }, 10: { r: '#a01512', d: 10 }, 11: { r: '#d9a033' }, 13: { r: '#222222' } } };
  const k = h.k = K.yap('ayi', { giyim, temiz: true }); k.kok.position.set(h.x, h.y || 0, h.z); k.kok.rotation.y = (h.don || 0) * PI / 180; Sofra.sahne.add(k.kok); if (k.sapka) k.sapka.visible = false;
  altin ??= new T.MeshStandardMaterial({ color: 0xffb23c, metalness: 0.80, roughness: 0.24, side: T.DoubleSide, envMapIntensity: 1.7, emissive: 0x5a3204, emissiveIntensity: 0.35 });
  const s = k.b.sapka, t = Kart.tac(false); t.scale.setScalar(s.o * 1.00); t.position.set(0.004, s.y + 0.012, s.z - 0.010); t.rotation.set(s.egim - 0.12, 0.3, -0.10); t.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; if (o.material.metalness > 0.2) o.material = altin; }); k.kafa.add(t);
  // kürk yaka: binlerce kısa tüy, siyah kuyruk uçlarıyla
  ermin ??= new T.MeshStandardMaterial({ color: 0xf6f0e2, roughness: 1 }); const er = new T.Group(), R = Sekil.rastgele(4), kr = new T.MeshStandardMaterial({ color: 0x17110d, roughness: 1 }), ic = new T.Mesh(new T.TorusGeometry(0.150, 0.036, 14, 48), ermin); ic.rotation.x = PI / 2 - 0.22; ic.scale.set(1.16, 0.86, 1); er.add(ic);
  const tuy = new T.ConeGeometry(0.0034, 0.024, 4); tuy.translate(0, 0.012, 0); const N = 5200, im = new T.InstancedMesh(tuy, new T.MeshStandardMaterial({ roughness: 1 }), N), M = new T.Matrix4(), q = new T.Quaternion(), yk = new T.Vector3(0, 1, 0), n = new T.Vector3(), p = new T.Vector3(), b = new T.Vector3(), c = new T.Color();
  for (let i = 0; i < N; i++) { const u = R() * PI * 2, v = R() * PI * 2, a = sin(u), e = cos(u), kc = 0.150 + 0.036 * cos(v); p.set(a * kc * 1.16, 0.036 * sin(v) - e * kc * 0.86 * sin(0.22), e * kc * 0.86); n.set(a * cos(v), sin(v), e * cos(v)); n.x += (R() - 0.5) * 0.7; n.y += (R() - 0.5) * 0.7 - 0.35; n.z += (R() - 0.5) * 0.7; q.setFromUnitVectors(yk, n.normalize()); b.setScalar(0.7 + R() * 0.7); M.compose(p, q, b); im.setMatrixAt(i, M); const kar = [0.5, 2.1, 3.6, 5.2].some(w => abs(((u * 4 / 1) % (PI * 2)) - w) < 0.18 && abs(v - 0.4) < 0.5), g = 0.80 + R() * 0.20; im.setColorAt(i, kar ? c.setRGB(0.03, 0.02, 0.015) : c.setRGB(g, g * 0.965, g * 0.89)); }
  im.castShadow = im.receiveShadow = true; er.add(im); er.position.set(0, k.B.P[10] + 0.022, 0.020); k.ic.add(er); void kr; Studyo.H.push(h);
  // ayının kendi kaşı üzgün durur: o içeri çekilir, yerine tel tel çatık kaş gelir (iç uç aşağıda, dış uç yukarıda)
  const m1 = new T.Matrix4(), m2 = new T.Matrix4(); Studyo.kareIs.push(() => { const D = k.B.isk.boneMatrices; for (const s of [1, -1]) { const o = (s > 0 ? 69 : 70) * 16; m1.fromArray(D, o); m1.multiply(m2.makeTranslation(0, 0.004, -(AYAR.kasIc ?? 0.020))); m1.toArray(D, o); } });
  { const tel = new T.ConeGeometry(0.0015, 0.024, 4); tel.translate(0, 0.0105, 0); const n2 = 1300, kas = new T.InstancedMesh(tel, new T.MeshStandardMaterial({ roughness: 0.75 }), n2 * 2), g = k.b.goz.C; for (let i = 0; i < n2 * 2; i++) { const s2 = i % 2 ? -1 : 1, u = R(), kal = 0.0085 * (1 - 0.55 * u) * (0.55 + 0.45 * Math.sin(min(1, u * 3) * PI / 2)), x = g[0] - 0.030 + 0.074 * u, y = (AYAR.kasY ?? 0.0125) + 0.040 * u ** 0.85 - 0.012 * u * u + (R() - 0.5) * 2 * kal, f = K.yuzNokta('ayi', x * s2, y); p.copy(f.p).addScaledVector(f.n, 0.0095); n.set(s2 * 0.80, 0.42 - 0.35 * u, 0).addScaledVector(f.n, 0.55 + R() * 0.5); n.x += (R() - 0.5) * 0.35; n.y += (R() - 0.5) * 0.35; q.setFromUnitVectors(yk, n.normalize()); b.setScalar(0.65 + R() * 0.6); M.compose(p, q, b); kas.setMatrixAt(i, M); const w = 0.6 + R() * 0.8; kas.setColorAt(i, c.setRGB(0.034 * w, 0.014 * w, 0.007 * w)); } kas.castShadow = kas.receiveShadow = true; k.kafa.add(kas); }
  return h;
}

// ---------- Yırtılan dev kart ----------
function devKart(CW, o = {}) {
  const T = THREE, CH = CW * 714 / 512, R = Sekil.rastgele(o.t || 5), g = new T.Group(), W = 1536, H = 2142, on = kan(W, H), ar = kan(W, H), x = on.getContext('2d'), y = ar.getContext('2d'); x.imageSmoothingQuality = y.imageSmoothingQuality = 'high'; x.drawImage(Kart.resim('P♠'), 0, 0, W, H); y.drawImage(Kart.resim('sirt'), 0, 0, W, H);
  const n = o.n || 15, m = [0.0, 0.035], A = [], U = [], U2 = []; for (let i = 0; i < n; i++) { const a = (i + (R() - 0.5) * 0.5) / n * PI * 2 + 0.2, r = 0.93 + R() * 0.12; A.push([m[0] * CW + cos(a) * r * CW * 0.405, m[1] * CH + sin(a) * r * CH * 0.395]); }
  const kab = (px, py) => 0.030 * Math.exp(-(((px - m[0] * CW) / (CW * 0.42)) ** 2 + ((py - m[1] * CH) / (CH * 0.42)) ** 2) * 0.8) - 0.055 * (px / (CW / 2)) ** 4 * 0.35 + 0.020 * abs(px / (CW / 2)) ** 3 * (py > 0 ? 1 : -0.4);
  const ux = q => (q / CW + 0.5) * W, uy = q => (0.5 - q / CH) * H;
  // lif lif yırtık kenar: iki yüzde de beyaz
  const yirt = (p, q, kal) => { for (const [c, ay] of [[x, 0], [y, 1]]) for (let k = 0; k < 3; k++) { c.beginPath(); const L = 26; for (let i = 0; i <= L; i++) { const t = i / L, X = p[0] + (q[0] - p[0]) * t + (R() - 0.5) * CW * 0.010, Y2 = p[1] + (q[1] - p[1]) * t + (R() - 0.5) * CW * 0.010; c[i ? 'lineTo' : 'moveTo'](ay ? W - ux(X) : ux(X), uy(Y2)); } c.strokeStyle = ['rgba(255,252,244,0.95)', 'rgba(236,226,204,0.9)', 'rgba(255,255,255,0.9)'][k]; c.lineWidth = kal * (1 - k * 0.28); c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
  for (let i = 0; i < n; i++) { const a = A[i], b = A[(i + 1) % n], o2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = 0.42 + R() * 0.50, uc = [o2[0] + (m[0] * CW - o2[0]) * L + (R() - 0.5) * CW * 0.10, o2[1] + (m[1] * CH - o2[1]) * L * 0.9 + (R() - 0.5) * CW * 0.08]; const g2 = 0.10 + R() * 0.16, sx = (b[0] - a[0]) * g2, sy = (b[1] - a[1]) * g2, u1 = [uc[0] - sx + (R() - 0.5) * CW * 0.03, uc[1] - sy + (R() - 0.5) * CW * 0.03], u2 = [uc[0] + sx, uc[1] + sy]; U.push(u1); U2.push(u2); yirt(a, u1, 24); yirt(b, u2, 24); yirt(u1, u2, 24); }
  // köşelerden dışa doğru küçük çatlaklar
  A.forEach(a => { const d = [a[0] - m[0] * CW, a[1] - m[1] * CH], l = Math.hypot(...d), k = CW * (0.02 + R() * 0.045); yirt(a, [a[0] + d[0] / l * k, a[1] + d[1] / l * k], 7); });
  const mo = new T.MeshStandardMaterial({ map: doku(on), color: 0xb9b0a0, roughness: 0.60, side: T.FrontSide, shadowSide: T.DoubleSide }), ma = new T.MeshStandardMaterial({ map: doku(ar), color: 0xd0c8bc, roughness: 0.55, side: T.BackSide, shadowSide: T.DoubleSide }); ma.map.wrapS = T.RepeatWrapping; ma.map.repeat.x = -1;
  const koy = geo => { for (const q of [mo, ma]) { const e = new T.Mesh(geo, q); e.castShadow = e.receiveShadow = true; g.add(e); } };
  // çerçeve: dış kenar ile delik arasında halka halka örgü
  { const P = [], UV = [], I = [], S = 8, D = []; for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const t = k / 6, a = A[i], b = A[(i + 1) % n]; D.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    const rk = CW * 0.052, dis = (a) => { const c = cos(a), s = sin(a), hx = CW / 2, hy = CH / 2; let t = min(hx / max(1e-6, abs(c)), hy / max(1e-6, abs(s))), X = c * t, Y2 = s * t; if (abs(X) > hx - rk && abs(Y2) > hy - rk) { const cx = Math.sign(X) * (hx - rk), cy = Math.sign(Y2) * (hy - rk); for (let q = 0; q < 24; q++) { const l = Math.hypot(X - cx, Y2 - cy) - rk; t -= l * 0.8; X = c * t; Y2 = s * t; } } return [X, Y2]; };
    const M = D.length, ek = []; D.forEach(d => ek.push(d)); for (let i = 0; i < M; i++) { const a = Math.atan2(D[i][1], D[i][0]), e = dis(a); for (let s = 0; s <= S; s++) { const t = s / S, X = D[i][0] + (e[0] - D[i][0]) * t, Y2 = D[i][1] + (e[1] - D[i][1]) * t; P.push(X, Y2, kab(X, Y2)); UV.push(X / CW + 0.5, Y2 / CH + 0.5); } } for (let i = 0; i < M; i++) for (let s = 0; s < S; s++) { const a = i * (S + 1) + s, b = ((i + 1) % M) * (S + 1) + s; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setIndex(I); geo.computeVertexNormals(); koy(geo); }
  // dışa kıvrılan dilimler
  for (let i = 0; i < n; i++) { const a = A[i], b = A[(i + 1) % n], o2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c1 = U[i], c2 = U2[i], uc = [(c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2], L = Math.hypot(uc[0] - o2[0], uc[1] - o2[1]), d = [(uc[0] - o2[0]) / L, (uc[1] - o2[1]) / L], t0 = 1.05 + R() * 0.80, th = 0.5 + R() * 1.5, kp = th / L, P = [], UV = [], I = [], nx = 5, ny = 12;
    for (let v = 0; v <= ny; v++) for (let u = 0; u <= nx; u++) { const s = u / nx, t = v / ny, w = 1 - t, X = (a[0] + (b[0] - a[0]) * s) * w + (c1[0] + (c2[0] - c1[0]) * s) * t, Y2 = (a[1] + (b[1] - a[1]) * s) * w + (c1[1] + (c2[1] - c1[1]) * s) * t, q = max(0, (X - o2[0]) * d[0] + (Y2 - o2[1]) * d[1]), ex = X - d[0] * q, ey = Y2 - d[1] * q, al = sin(kp * q) / kp, zc = (1 - cos(kp * q)) / kp, ax = cos(t0) * al - sin(t0) * zc, az = sin(t0) * al + cos(t0) * zc; P.push(ex + d[0] * ax, ey + d[1] * ax, kab(ex, ey) + az); UV.push(X / CW + 0.5, Y2 / CH + 0.5); }
    for (let v = 0; v < ny; v++) for (let u = 0; u < nx; u++) { const q = v * (nx + 1) + u; I.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1); } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setIndex(I); geo.computeVertexNormals();
    // üçgenin yönü: ön yüz +z'ye baksın
    const p0 = geo.attributes.normal; let z = 0; for (let j = 0; j <= nx; j++) z += p0.getZ(j); if (z * cos(t0) + 0.0001 < 0 === cos(t0) > 0) { const J = geo.index.array; for (let j = 0; j < J.length; j += 3) { const q = J[j]; J[j] = J[j + 1]; J[j + 1] = q; } geo.computeVertexNormals(); } koy(geo); }
  g.userData = { CW, CH, A, m }; return g;
}

// ---------- Harfli dev iskambil kartı ----------
function harfKart(h, t, boy) {
  const T = THREE, kir = t === '♥' || t === '♦', renk = kir ? '#a81c16' : '#1b1613', c = kan(2048, 1428), x = c.getContext('2d'), k = 2; x.imageSmoothingQuality = 'high';
  // kâğıt ve köşeler gerçek kart çizimindeki gibi: önce boş kâğıt
  x.save(); x.scale(k, k); const b = Kart.resim(kir ? '10♦' : '7♣'), W = 512, H = 714; x.drawImage(b, 0, 0); x.fillStyle = '#f1e7cf'; x.fillRect(20, 20, W - 40, H - 40); const R = Sekil.rastgele(h.charCodeAt(0)); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '120,90,50' : '255,252,240'},${(R() * 0.06).toFixed(3)})`; x.fillRect(20 + R() * (W - 40), 20 + R() * (H - 40), 1 + R() * 7, 0.6 + R()); }
  x.strokeStyle = renk; x.lineWidth = 3; x.strokeRect(76, 54, W - 152, H - 108); x.lineWidth = 1.2; x.strokeRect(69, 47, W - 138, H - 94);
  for (let i = 0; i < 2; i++) { x.save(); if (i) { x.translate(W, H); x.rotate(PI); } x.fillStyle = renk; x.textAlign = 'center'; x.font = '400 62px Rye'; x.fillText(h === 'İ' ? 'I' : h, 43, 92); if (h === 'İ') { x.beginPath(); x.arc(43, 33, 6.5, 0, 7); x.fill(); } x.font = '54px Georgia, serif'; x.fillText(t, 43, 146); x.restore(); } x.restore();
  x.drawImage(Kart.resim('sirt'), 1024, 0, 1024, 1428);
  const g = new T.Group(), m = Kart.mesh('A♠', true); { const t2 = doku(c); m.material = new T.MeshStandardMaterial({ map: t2, roughness: 0.38, emissiveMap: t2, emissive: 0xffd9a8, emissiveIntensity: 0.34 }); } g.add(m);
  // harf: karta yapışık parlak mine
  const mine = new T.MeshPhysicalMaterial({ color: kir ? 0xa80f0a : 0x15100d, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5 }), HB = 0.053, y = Yazi.yazi(h === 'İ' ? 'I' : h, { font: Studyo.FONT, boy: HB, kalin: 0.0026, pah: 0.0009, mat: mine, pahSeg: 4 }), en = 0.0445, s = min(1, en / y.W); y.g.scale.set(s, 1, 1); y.g.position.set(0, -HB / 2, 0.0030); g.add(y.g);
  if (h === 'İ') { const n = new T.Mesh(Sekil.kure([0.0050, 0.0050, 0.0020], 26, 14), mine); n.position.set(0, HB / 2 + 0.0082, 0.0030); g.add(n); }
  g.scale.setScalar(boy / Kart.BOY); return Studyo.golgeli(g);
}
function kur(o = {}) {
  Object.assign(AYAR, o); const S = Studyo, A = AYAR, Y = S.Y, V = S.V3, T = THREE; S.basla({ saat: A.saat, tohum: A.tohum ?? 11 });
  if (A.simge) return simge();
  // dev kart ve içinden çıkan papaz
  const CW = A.cw ?? 0.640, kart = devKart(CW, { t: A.kt || 5 }), kz = A.kz ?? -0.45; S.ekle(kart, 0.0, Y + kart.userData.CH / 2 + 0.006, kz); kart.rotation.set(-0.05, 0, A.kd ?? -0.055);
  const kral = kralYap({ tur: 'ayi', x: 0.0, y: A.ky ?? -0.085, z: kz - 0.130, don: 0, yaw: 0.05, pitch: A.kp ?? -0.02, ifade: A.kif || 'kizgin', agiz: A.kag ?? 1, faz: 1.1 }); kral.k.uzat = A.uz ?? 0.22;
  kral.k.tut = { sag: { p: V(...(A.sp || [-0.250, 1.230, -0.200])), n: V(0.15, -0.12, 1).normalize(), f: V(-0.08, 0.92, 0.36).normalize(), R: 0.0, el: [-0.20, 0.34, 0.30, 0.30, 0], ad: '1' }, sol: { p: V(...(A.lp || [0.255, 1.205, -0.260])), n: V(-0.15, -0.12, 1).normalize(), f: V(0.16, 0.90, 0.36).normalize(), R: 0.0, el: [-0.20, 0.34, 0.30, 0.30, 0], ad: '2' } };
  // korkanlar
  S.hayvan({ tur: 'at', x: -0.72, z: -0.48, don: 44, yaw: 0.16, pitch: -0.02, ifade: 'korkmus', agiz: 0.9, sag: 'panik', kart: ['sirt', 'sirt', 'sirt'], faz: 2.0 });
  S.hayvan({ tur: A.sagH || 'kurbaga', x: 0.72, z: -0.48, don: -44, yaw: -0.10, pitch: -0.04, ifade: 'korkmus', agiz: 0.8, sag: 'masa', kart: ['sirt', 'sirt'], faz: 3.1 });
  S.hayvan({ tur: 'akbaba', x: -0.47, z: -1.45, y: -0.20, don: 14, yaw: 0.10, pitch: 0.08, ifade: 'supheli', ayakta: true, faz: 4 });
  S.hayvan({ tur: 'rakun', x: 0.52, z: -1.45, y: -0.16, don: -16, yaw: -0.10, pitch: 0.06, ifade: 'korkmus', agiz: 0.5, ayakta: true, faz: 5 });
  // havada uçuşan kartlar
  const R = Sekil.rastgele(A.ut || 8); [['A♥', -0.385, 1.500, -0.30, 0.5, 0.5, 0.6], ['10♦', 0.395, 1.520, -0.32, -0.3, -0.5, -0.5], ['V♣', -0.330, 1.045, 0.10, -0.3, 0.6, -0.4], ['K♥', 0.330, 1.050, 0.10, 0.25, -0.5, 0.45], ['sirt', -0.555, 1.485, -0.24, 0.8, 0.4, 1.2], ['A♠', 0.560, 1.470, -0.24, -0.5, -0.4, -1.0], ['10♥', 0.420, 1.340, -0.36, 0.2, 0.7, 0.8], ['A♦', -0.410, 1.330, -0.36, -0.5, -0.5, -0.5]].forEach(([y, a, b, c, p, q, r]) => { const m = Kart.mesh(y, true); m.rotation.set(p, q, r); S.ekle(m, a, b, c); });
  // yırtılan karttan savrulan küçük kâğıt parçaları
  { const P = [0xf4ead2, 0xf4ead2, 0xe9dcc0, 0x8f1d1a, 0xb3322a].map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.7, side: T.DoubleSide })); for (let i = 0; i < 120; i++) { const a = R() * PI * 2, r = 0.30 + R() ** 1.4 * 0.42, n = 4 + Math.floor(R() * 3), s = 0.004 + R() * R() * 0.013, q = new T.Shape(); for (let j = 0; j < n; j++) { const b = j / n * PI * 2, w = s * (0.6 + R() * 0.7); q[j ? 'lineTo' : 'moveTo'](cos(b) * w, sin(b) * w * 1.4); } const m = new T.Mesh(new T.ShapeGeometry(q), P[i % 5]); m.rotation.set(R() * 6, R() * 6, R() * 6); m.castShadow = true; S.ekle(m, cos(a) * r * 1.15, 1.27 + sin(a) * r * 0.75, kz + 0.05 + R() * 0.45); } }
  // K İ M D E
  const RY = 1.35, B = 0.160; [['K', '♠'], ['İ', '♥'], ['M', '♣'], ['D', '♦'], ['E', '♠']].forEach(([h, t], i) => { const a = (i - 2) * 0.0860, m = harfKart(h, t, B); m.rotation.set(-0.06, 0, -a, 'ZYX'); S.ekle(m, sin(a) * RY, Y + 0.012 + B / 2 + cos(a) * RY - RY + 0.014, A.yaziZ + i * 0.0042); });
  const raf = S.golgeli(new T.Mesh(Sekil.kutu ? Sekil.kutu(0.645, 0.026, 0.050, 0.006) : new T.BoxGeometry(0.64, 0.026, 0.050), S.ceviz)); S.ekle(raf, 0, Y + 0.013, A.yaziZ + 0.012);
  const l = S.levha('PAPAZ', { boy: 0.098 }); S.ekle(l, 0, A.levhaY, A.levhaZ); l.rotation.x = -0.06; for (const s of [-1, 1]) S.ayak(s * (l.userData.W / 2 - 0.05), Y, A.levhaY - 0.05, A.levhaZ - 0.018);
  S.mum(-0.435, A.yaziZ - 0.040, 1.0, 1); S.mum(0.435, A.yaziZ - 0.040, 0.85, 1);
  S.isik(-0.25, 1.30, 0.05, 0.62, 0xffc48a); S.isik(0.30, 1.30, 0.02, 0.46, 0xffc48a); S.isik(0.0, 1.30, -0.86, 0.30, 0xff9040); S.isik(0.0, 1.14, 0.90, 0.36, 0xffdcb4);
  return 1;
}
// Simge: taçlı papaz bir kartın içinden bakıyor
function simge() {
  const S = Studyo, k = kralYap({ tur: 'ayi', x: 0, y: -0.085, z: -0.58, don: 0, yaw: 0.04, pitch: AYAR.kp ?? 0.04, ifade: AYAR.kif || 'kizgin', agiz: AYAR.kag ?? 0.95, faz: 1.1 }); k.k.uzat = 0.22; const kart = devKart(0.56, { t: 5 }); S.ekle(kart, 0, 1.27, -0.45); kart.rotation.set(-0.05, 0, -0.055); S.isik(-0.30, 1.36, 0.10, 0.50, 0xffc48a); S.isik(0.34, 1.34, 0.05, 0.42, 0xffc48a); S.isik(0, 1.2, 0.60, 0.20, 0xffd0a0); return 1;
}
Studyo.ac({ tabela: 'PAPAZ KİMDE', harfler: 'PAZKİIMDE', kartlar: ['sirt', 'P♠', 'A♥', 'A♠', 'A♦', '10♦', '10♥', '7♣', 'V♣', 'K♥'] }).then(() => { document.title = 'hazir'; }, e => { document.title = 'HATA ' + e.message; });
