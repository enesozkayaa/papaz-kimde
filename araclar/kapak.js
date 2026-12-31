// Dört saloon oyununun ortak kapak stüdyosu: hayvanlar poz verir, harfler üç boyutlu kurulur, kare dondurulup çekilir.
// Oyunun parçası değil. Her oyunun kendi dizilişi: kapak-oyun.js
const Studyo = (() => {
  const T = THREE, S = Sekil, { sin, cos, PI, max, min, abs } = Math, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), bekle = ms => new Promise(r => setTimeout(r, ms)), Y = Salon.MASA_Y;
  const FONT = '400|"Rye"', IMZA = '400 120px "Rye"';
  let H = [], M = [], I = [], kareIs = [], G = null, tt = 5;
  // her çekimde aynı resim çıksın
  const tohum = s => { let q = s >>> 0; Math.random = () => { q = (q + 0x6D2B79F5) >>> 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  async function ac(o) {
    for (let i = 0; i < 60; i++) { try { await document.fonts.load(IMZA, o.harfler); if (document.fonts.check(IMZA, o.harfler)) break; } catch (e) { /* bir daha dene */ } await bekle(150); }
    await Sofra.baslat(document.getElementById('sahne'), { tabela: o.tabela, tabanca: true, saat: 0, afis: false, kartlar: o.kartlar }); Sofra.gizli = true;
  }
  const ekle = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); G.add(o); return o; };
  const golgeli = o => { o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return o; };
  function basla(o = {}) {
    H.forEach(h => Karakterler.yokEt(h.k)); G?.removeFromParent(); H = []; M = []; I = []; kareIs = []; tohum(o.tohum ?? 7); tt = 5;
    Sofra.kur([], -1); G = new T.Group(); Sofra.sahne.add(G); Sofra.saatAyarla(o.saat ?? 0.4, true); for (let i = 0; i < 4; i++) Salon.sandalyeKoy(i, 40, 40, 0);
    Sofra.NPC.forEach(n => { if (n.k) n.k.kok.visible = o.halk !== false && n.rol !== 'gezgin'; });
    return G;
  }
  // h: { tur, x, z, y, don (derece), yaw, pitch, ifade, agiz 0-1, kart: ['K', …] | sayı, sag, sol, tepki: ['bagir', 0.4], kiyafet, ayakta }
  function hayvan(h) {
    const k = h.k = Karakterler.yap(h.tur, { kiyafet: h.kiyafet, ayakta: h.ayakta }); k.kok.position.set(h.x, h.y || 0, h.z); k.kok.rotation.y = (h.don || 0) * PI / 180; Sofra.sahne.add(k.kok);
    if (!h.ayakta && H.filter(q => !q.ayakta).length < 4) Salon.sandalyeKoy(H.filter(q => !q.ayakta).length, h.x, h.z, k.kok.rotation.y);
    if (h.kart) { const yuzler = Array.isArray(h.kart) ? h.kart : null, n = yuzler ? yuzler.length : h.kart; Karakterler.kartlariAyarla(k, n, null, yuzler || Array(n).fill('sirt')); k.kartSayisi = n; }
    if (h.tabanca) { const t = Esya.tabanca(); t.scale.setScalar(1 / k.olcek); k.sagEl.add(t); k.tabancaTut = true; k.silahAsama = 'masa'; h.tab = t; }
    H.push(h); return h;
  }
  const isik = (x, y, z, guc, renk = 0xffc890) => I.push([x, y, z, guc, new T.Color(renk)]);
  function mum(x, z, boy = 1, guc = 1, y = Y) { const m = Esya.mum(); m.userData.boy = boy; m.userData.guc = guc; m.rotation.y = 2; ekle(m, x, y, z); M.push(m); return m; }
  // ---------- Pirinç harfli ceviz levha ----------
  const plaka = (W, B, r) => { const s = new T.Shape(), a = W / 2, b = B / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a, -b, r, PI, PI / 2, true); s.lineTo(a, b - r); s.absarc(a, b, r, -PI / 2, -PI, true); s.lineTo(-a + r, b); s.absarc(-a, b, r, 0, -PI / 2, true); s.lineTo(-a, -b + r); s.absarc(-a, -b, r, PI / 2, 0, true); return s; };
  let pirinc = null, ceviz = null;
  function mallar() {
    if (pirinc) return; Esya.malzemeler(); pirinc = new T.MeshStandardMaterial({ color: 0xf0b95c, metalness: 1, roughness: 0.27, envMapIntensity: 2.1, emissive: 0x6a3c08, emissiveIntensity: 0.42 });
    ceviz = Doku.ortak('ahsap', { renk: 0x4a2a18, puruz: 0.46, normal: 0.8, olcek: 0.5 });
  }
  function levha(metin, { boy = 0.088, kalin = 0.018, ara = 0.006, kenar = 0.030, pay = 0.026, mat, zemin } = {}) {
    mallar(); const g = new T.Group(), y = Yazi.yazi(metin, { font: FONT, boy, kalin, pah: 0.0032, ara, mat: mat || pirinc, pahSeg: 4 }), W = y.W + kenar * 2, B = boy + pay * 2, r = 0.016;
    const t = new T.Mesh(S.uzat(plaka(W, B, r), 0.022, 0.0035, { pahSeg: 3, seg: 10 }), zemin || ceviz); g.add(t); y.g.position.set(0, -boy / 2, 0.011 + kalin / 2); g.add(y.g);
    const c = plaka(W - 0.012, B - 0.012, r), ic = plaka(W - 0.0165, B - 0.0165, r); c.holes.push(new T.Path(ic.getPoints(12))); const h = new T.Mesh(S.uzat(c, 0.004, 0.0008, { seg: 12 }), pirinc); h.position.z = 0.012; g.add(h);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const v = new T.Mesh(S.kure([0.0045, 0.0045, 0.003], 14, 10), pirinc); v.position.set(a * (W / 2 - 0.024), b * (B / 2 - 0.018), 0.012); g.add(v); }
    g.userData = { W, B }; return golgeli(g);
  }
  // levhayı taşıyan iki pirinç ayak
  function ayak(x, y0, y1, z) { mallar(); const L = y1 - y0, m = new T.Mesh(S.torna([[0, 0], [0.026, 0], [0.028, 0.003], [0.024, 0.008], [0.011, 0.012], [0.0062, 0.020], [0.0058, L * 0.45], [0.0095, L * 0.48], [0.0095, L * 0.52], [0.0058, L * 0.55], [0.0058, L], [0, L]], 30, { keskin: 40 }), pirinc); golgeli(m); return ekle(m, x, y0, z); }
  // ---------- Mumdan harfler: her ayağın tepesinde gerçek fitil ve alev, kenarlarından mum akar ----------
  // uc: harfin genişliğine göre alevlerin yeri
  function mumYazi(metin, { boy = 0.13, kalin = 0.042, ara = 0.012, uc = { M: [0.2, 0.8], U: [0.22, 0.79] }, guc = 0, alev = 1.12, derin = 0.42 } = {}) {
    mallar(); const g = new T.Group(), wm = Esya.M.mum.clone(); wm.onBeforeCompile = Esya.M.mum.onBeforeCompile; wm.customProgramCacheKey = Esya.M.mum.customProgramCacheKey; wm.color.set(0xe2c78e); wm.emissive.setRGB(1.25, 0.50, 0.12); wm.roughness = 0.34; wm.userData.elle = [1.25, 0.50, 0.12];
    const zUst = q => { const p = q.attributes.position, z = new Float32Array(p.count); for (let i = 0; i < p.count; i++) z[i] = max(0.0001, (boy - p.getY(i)) * derin); q.setAttribute('zUst', new T.BufferAttribute(z, 1)); return q; };
    // harfin yüzü hafifçe dalgalanır: dökme mum
    const y = Yazi.yazi(metin, { font: FONT, boy, kalin, pah: 0.0085, ara, mat: wm, pahSeg: 5 }), R = S.rastgele(5); y.g.traverse(m => { if (m.isMesh) { m.geometry = zUst(m.geometry.clone()); } }); g.add(y.g);
    const parca = (q, x, yy, z) => { q.translate(x, yy, z); const m = new T.Mesh(zUst(q), wm); g.add(m); return m; };
    [...metin].forEach((h, i) => { const [a, b] = y.kutular[i], w = b - a; (uc[h] || [0.5]).forEach((u, j) => {
      const x = a + w * u, e = Esya.mum(), c = e.userData; e.children.forEach(o => { o.visible = o === c.alev || o === c.fitil; }); e.position.set(x, boy - (0.0285 + c.H - 0.0038) - 0.001, 0); e.userData.boy = 1; e.userData.guc = (i + j) % 2 ? 0 : guc; c.alev.scale.setScalar(1); c.alev.scale.set(alev, alev, alev); g.add(e); M.push(e);
      // akan mum: önde ve yanda farklı boylarda
      const n = 4; for (let d = 0; d < n; d++) { const r = 0.0042 + R() * 0.0030, L = 0.018 + R() * R() * boy * 0.62, X = x + (d / (n - 1) - 0.5) * 0.050 + (R() - 0.5) * 0.006, Z = kalin / 2 - 0.0005; parca(S.boru([[0, 0.002, -0.004], [0, -0.004, 0], [0, -L * 0.5, 0.0004], [0, -L, 0]], [r * 1.25, r * 1.05, r * 0.72, r * 0.98], { adim: 18, seg: 12 }), X, boy - 0.004, Z); parca(S.kure([r * 1.12, r * 1.5, r * 1.05], 14, 12), X, boy - 0.004 - L, Z + 0.0002); }
    }); const gol = S.torna([[0, 0.0045], [0.80, 0.0042], [0.96, 0.0026], [1.0, 0]], 48, { bicim: t => 1 + 0.10 * sin(t * 3 + i) + 0.07 * sin(t * 5 + i * 2) }); gol.scale((w * 0.60), 1, kalin * 1.05); parca(gol, (a + b) / 2, 0.0004, 0.004); });
    g.userData = { W: y.W, kutular: y.kutular }; return golgeli(g);
  }
  // ---------- Ayakta duran kart yelpazesi ----------
  function yelpaze(yuzler, { aci = 0.34, r = 0.10, olcek = 1 } = {}) { const g = new T.Group(), n = yuzler.length; yuzler.forEach((y, i) => { const m = Kart.mesh(y, true), a = (i - (n - 1) / 2) * aci; m.position.set(sin(a) * r, cos(a) * r - r + Kart.BOY / 2, i * 0.0016); m.rotation.z = -a; g.add(m); }); g.scale.setScalar(olcek); return golgeli(g); }
  // namludan ya da fitilden yükselen kesintisiz duman
  function duman(p, o = {}) { const n = o.n || 90, R = S.rastgele(o.t || 3); for (let i = 0; i < n; i++) { const u = i / n, h = u * (o.boy || 0.42), g = 0.004 + 0.030 * u; Esya.puf({ p: [p.x + g * sin(u * 9 + 1) * 1.5 + (R() - 0.5) * 0.006 + (o.yan || 0) * u * u, p.y + h, p.z + g * cos(u * 7)], v: [0, 0, 0], boy: 0.010 + 0.034 * u + R() * 0.006, buyu: 0.0001, omur: 1e5, alfa: (o.alfa || 0.20) * (1 - u) ** 0.8, renk: o.renk || [0.62, 0.58, 0.54], yk: 0, sur: 0 }); } }
  function tabancaYat(x, z, don, yan = 1) { const t = Esya.tabanca(); t.rotation.set(0, don, yan * PI / 2, 'YXZ'); ekle(t, x, Y + 0.0155, z); t.updateMatrixWorld(true); return t; }

  // ---------- Çekim ----------
  function kare(dt, kam) {
    tt += dt; Gorsel.noktaSifirla();
    H.forEach(h => { const k = h.k; k.hedefYaw = h.yaw || 0; k.hedefPitch = h.pitch || 0; if (h.sag) k.sag = h.sag; if (h.sol) k.sol = h.sol; k.ifade = h.ifade || 'normal'; k.ifadeSure = 9; k.kirp = 0; k.sonrakiKirp = 9; k.kulakT = 0; k.tik = -3; if (h.agiz !== undefined) k.konusmaHedef = h.agiz; if (h.tepki) k.tepki = { tur: h.tepki[0], t: h.tepki[1] * 1e6 + (h.tepki[2] || 0), sure: 1e6 }; Karakterler.guncelle(k, 40 + (h.faz || 0) + min(tt, 8) * 0.2, dt); });
    Sofra.NPC.forEach(n => { if (n.k && n.k.kok.visible) Karakterler.guncelle(n.k, tt, dt); }); M.forEach(m => Esya.mumGuncelle(m, tt, dt, m.userData.guc ?? 1)); I.forEach(q => Gorsel.nokta(...q)); kareIs.forEach(f => f(tt, dt));
    Esya.parcacikGuncelle(tt, dt); Salon.guncelle(tt, dt, 0); Gorsel.gunes.shadow.needsUpdate = Gorsel.lamba.shadow.needsUpdate = true; Gorsel.ciz(Sofra.sahne, kam, dt);
  }
  const KAM = { yer: [0, 1.13, 1.14], bak: [0, 1.005, -0.4], fov: 39.5, odak: 1.4, odakGuc: 0.25, poz: 1, canli: 1.10, zit: 0.34, kenar: 0.16, once: 60, son: 40, toz: 0.045 };
  async function cek(o = {}) {
    const k = { ...KAM, ...o }, kam = Sofra.kam, t0 = performance.now(), A = Gorsel.ayar; kam.clearViewOffset(); kam.fov = k.fov; kam.aspect = BOY.w / BOY.h; kam.updateProjectionMatrix(); kam.position.set(...k.yer); kam.up.set(0, 1, 0); kam.lookAt(...k.bak); if (k.egik) kam.rotateZ(k.egik); kam.updateMatrixWorld(); A.odakUz = k.odak; A.odakGuc = k.odakGuc; A.poz = k.poz; A.toz = k.toz; Gorsel.kesme();
    for (let i = 0; i < k.once; i++) { kare(1 / 30, kam); if (i % 4 === 3) await bekle(0); } for (let i = 0; i < k.son; i++) { kare(1e-5, kam); if (i % 4 === 3 && i < k.son - 1) await bekle(0); }
    const c = document.getElementById('goster'), W = BOY.w, B = BOY.h; c.width = W; c.height = B; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(Gorsel.ren.domElement, 0, 0, W, B);
    const D = x.getImageData(0, 0, W, B), d = D.data; for (let y = 0, q = 0; y < B; y++) for (let u = 0; u < W; u++, q += 4) { const p = (d[q] * 0.3 + d[q + 1] * 0.59 + d[q + 2] * 0.11) / 255, kx = u / W * 2 - 1, ky = y / B * 2 - 1, kr = 1 - k.kenar * max(0, kx * kx * 0.8 + ky * ky * 0.8 - 0.4); for (let j = 0; j < 3; j++) { let v = p + (d[q + j] / 255 - p) * k.canli; v = min(1, max(0, v)); v += (v * v * (3 - 2 * v) - v) * k.zit; d[q + j] = v * kr * 255 + 0.5; } } x.putImageData(D, 0, 0); return Math.round(performance.now() - t0) + ' ms';
  }
  return { ac, basla, ekle, golgeli, hayvan, isik, mum, levha, ayak, mumYazi, yelpaze, tabancaYat, duman, plaka, mallar, cek, kare, KAM, Y, FONT, V3, get G() { return G; }, get H() { return H; }, get kareIs() { return kareIs; }, get pirinc() { mallar(); return pirinc; }, get ceviz() { mallar(); return ceviz; } };
})();
const cek = Studyo.cek;
