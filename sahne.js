// =============================================================
// Papaz Kimde - 3D sahne: eldeki yelpazeler, dağıtma, çiftlerin ortaya atılması, yanındakinin elinden pençeyle kart çekme,
// kartın üstünde yaşayan papaz, el sonunda surata inen kart ve yüzde kalan is damgası.
// Oda, hayvanlar, mumlar, kamera ve domates ortak dosyadan gelir (sofra.js).
// =============================================================
const Sahne = (() => {
  const T = THREE, S = Sofra, K = Karakterler, { sin, cos, PI, min, max, abs, exp, sqrt, random, hypot, floor, atan2 } = Math, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), { yum, kar, yak, kis } = S, arasi = (a, b) => a + random() * (b - a);
  const Y = Salon.MASA_Y, KALIN = 0.00055, { EN, BOY } = Kart, PAPAZ = 'P♠', XE = V3(1, 0, 0), YE = V3(0, 1, 0), _q1 = new T.Quaternion(), _q2 = new T.Quaternion(), _q3 = new T.Quaternion(), _e = new T.Euler(), _v = V3(), _v2 = V3(), _v3 = V3(), resimler = {};
  // motorun harfleri → kartın üstündeki Türkçe harfler (papaz, kız, vale); tek papaz hep maça papazıdır
  const anahtar = k => (k.r === 'K' ? PAPAZ : (({ Q: 'K', J: 'V' })[k.r] || k.r) + k.s);
  // masada yatan kart: Ry(yön) · Rx(-90°) · Ry(180° kapalıyken)
  const yatik = (yaw, acik, q = new T.Quaternion()) => q.setFromAxisAngle(YE, yaw).multiply(_q1.setFromAxisAngle(XE, -PI / 2)).multiply(_q2.setFromAxisAngle(YE, PI * (1 - acik)));
  const yer = m => { m.updateWorldMatrix(true, false); const p = V3(), q = new T.Quaternion(), s = V3(); m.matrixWorld.decompose(p, q, s); return { p, q, b: s.x }; };
  const yakV = (v, h, yari, dt) => v.lerp(h, 1 - exp(-dt * 0.6931 / yari)), kam = () => S.kam, kamYon = (x, y, z) => V3(x, y, z).applyQuaternion(kam().quaternion);
  let yel = [], yigin = [], dag = null, cek = null, gosteri = null, deste = null, sonOyuncular = [];
  const dur = { N: -1, H: -1, gez: -1 };      // N çekiyor, H'nin elinden; gez: üstünde gezinilen kart

  // ================= Yelpazeler (öteki oyuncular) =================
  const yelAl = no => (yel[no] ??= { L: [], ac: 0, hac: 0, yem: null, gez: -1, kar: 0 }), sayiYaz = no => { const p = S.kisiler[no]; if (p) p.k.kartSayisi = yelAl(no).L.length; };
  function yelEkle(no, nereden) {      // nereden: kartın dünyadaki yeri; oradan yerine kayar
    const p = S.kisiler[no], y = yelAl(no), g = p.k.elKartlari, m = Kart.mesh('sirt'); g.add(m); const c = { m, k: 0, ilk: !nereden }; if (nereden) { g.updateWorldMatrix(true, false); m.position.copy(g.worldToLocal(_v.copy(nereden.p))); m.quaternion.copy(g.getWorldQuaternion(_q1).invert().multiply(nereden.q)); } y.L.push(c); sayiYaz(no); return c;
  }
  function yelCikar(no, i) { const y = yelAl(no), [c] = y.L.splice(i, 1), w = yer(c.m); c.m.removeFromParent(); sayiYaz(no); return w; }
  function yelKare(no, dt) {
    const y = yel[no], n = y?.L.length; if (!n) return; y.ac = yak(y.ac, y.hac, 0.14, dt); if (y.kar > 0) y.kar = max(0, y.kar - dt / 0.62); const w = 1 - y.kar, kap = y.kar > 0 ? yum(0, 0.22, w) * (1 - yum(0.76, 1, w)) : 0, ac = kar(min(0.17, 1.15 / max(1, n - 1)), min(0.21, 1.70 / max(1, n - 1)), y.ac) * (1 - 0.90 * kap), R = kar(0.115, 0.150, y.ac), e = 1 - exp(-dt * 14);
    y.L.forEach((c, i) => { const a = (i - (n - 1) / 2) * ac, h = (y.yem === i ? 0.030 : 0) + (y.gez === i ? 0.017 : 0) + kap * 0.050 * max(0, sin(w * PI * 7 + i * 2.4)); c.k = yak(c.k, h, 0.05, dt); _v.set(sin(a) * (R + c.k), cos(a) * (R + c.k) - R + 0.050, i * 0.0009); _q3.setFromEuler(_e.set(0, 0.05, -a)); if (c.ilk) { c.ilk = false; c.m.position.copy(_v); c.m.quaternion.copy(_q3); } else { c.m.position.lerp(_v, e); c.m.quaternion.slerp(_q3, e); } });
  }
  function karistir(no) { if (no !== S.ben) yelAl(no).kar = 1; else S.elim.kart.forEach((q, i) => S.canlan(0.45, u => { q.vur = 0.045 * sin(u * PI) * (i % 2 ? 1 : 0.35); }, () => { q.vur = 0; }, i * 0.02)); }
  // sahnedeki kart sayıları oyundakiyle aynı olsun (yeni bağlanan, atlanan animasyon)
  function kartSayilari(oyuncular, bos) {
    sonOyuncular = oyuncular || []; if (dag) return; sonOyuncular.forEach(o => { const p = S.kisiler[o.no]; if (!p || o.no === S.ben) return; const y = yelAl(o.no); y.yem = o.yem; let f = (bos ? 0 : o.kartSayisi) - y.L.length; if (gosteri?.no === o.no) f = 0; while (f-- > 0) yelEkle(o.no); while (++f < 0) yelCikar(o.no, y.L.length - 1); });
  }

  // ================= Ortadaki yığın =================
  const tabanY = (x, z, kendi) => yigin.reduce((h, c) => (c !== kendi && hypot(c.x - x, c.z - z) < 0.078 ? max(h, c.y + KALIN) : h), Y + 0.0012);
  function yiginaKoy(m, x, z, yaw, acik = 1) { const c = { m, x, z, yaw, y: 0 }; c.y = tabanY(x, z, c); yigin.push(c); return c; }
  function yiginYeri(a) { const r = 0.155 * sqrt(random()), q = random() * PI * 2; return [sin(q) * r * 1.2 + sin(a) * 0.050, cos(q) * r + cos(a) * 0.050 - 0.02]; }
  // çiftler: eldeki yerlerinden kalkar, açılarak ortaya düşer
  function ciftAt(no, ciftler) {
    dagitimBitir(); if (cek?.no === no) cekBitir(); const p = S.kisiler[no], ben = no === S.ben; if (!p) return; const a = S.aci(p.s), g = p.k.elKartlari;
    ciftler.forEach((cift, j) => {
      const w = ben ? cift.map(k => { const q = S.elim.kart.find(o => o.id === k.id); return q && yer(q.m); }) : cift.map((_, i) => { const n = yelAl(no).L.length; return n ? yelCikar(no, i ? floor(random() * n) : n - 1) : null; }), [x, z] = yiginYeri(a), yaw = a + arasi(-0.55, 0.55);
      cift.forEach((k, i) => {
        const m = Kart.mesh(anahtar(k), false), s = i ? 1 : -1, b = w[i] || { p: V3(sin(a) * 0.6, 1.0, cos(a) * 0.6), q: yatik(a, 0), b: 1 }; S.sahne.add(m); m.position.copy(b.p); m.quaternion.copy(b.q); m.scale.setScalar(b.b); g.updateWorldMatrix(true, false); g.attach(m);
        const c = yiginaKoy(m, x + cos(yaw) * s * 0.019, z - sin(yaw) * s * 0.019, yaw + s * -0.13 + arasi(-0.05, 0.05)); let p0 = null, q0 = null; const q1 = yatik(c.yaw, 1), don = arasi(-0.5, 0.5);
        c.is = S.canlan(0.50, u => { if (!p0) { S.sahne.attach(m); p0 = m.position.clone(); q0 = m.quaternion.clone(); m.castShadow = true; } const e = 1 - (1 - u) ** 2.2; m.position.set(kar(p0.x, c.x, e), kar(p0.y, c.y, e * e) + 0.10 * sin(e * PI), kar(p0.z, c.z, e)); m.quaternion.copy(q0).slerp(q1, yum(0.05, 0.85, u)); if (u < 0.9) m.rotateZ(don * sin(u * PI)); m.scale.setScalar(kar(b.b, 1, e)); }, () => { m.position.set(c.x, c.y, c.z); m.quaternion.copy(q1); m.castShadow = false; }, j * 0.12 + i * 0.035);
      });
    });
    if (!p.k.tut?.sag) K.uzan(p.k, V3(sin(a) * 0.28, Y + 0.03, cos(a) * 0.28), 0.62 + ciftler.length * 0.06);
  }

  // ================= Dağıtma: toplanır, kesilir, tek tek uçar =================
  function kurulum() { if (deste) return; const yap = () => { const g = new T.Group(), d = Esya.deste(), u = Kart.mesh('sirt', false); u.rotation.x = -PI / 2; u.castShadow = false; g.add(d, u); g.userData = { d, u }; g.visible = false; S.sahne.add(g); return g; }; deste = [yap(), yap()]; }
  const boy = (g, n) => { const h = max(0.5, n) * KALIN * 1.6; g.userData.d.scale.y = h; g.userData.u.position.y = h + 0.0004; g.visible = n > 0; return h; };
  // o: { sayilar, bas, kartGeldi(benimKacinci), bitti }
  function dagit(o) {
    kurulum(); dagitimBitir(); gosteriBitir(); yuzYak = null; if (cek) cekBitir(); siraSil(); yel.forEach((y, no) => { if (S.kisiler[no]) { while (y.L.length) yelCikar(no, 0); y.yem = null; } }); S.odak(-1); const n = o.sayilar.length, top = o.sayilar.reduce((a, b) => a + b, 0), eski = yigin; yigin = [];
    eski.forEach((c, i) => { c.is && (c.is.dur = true); S.sahne.attach(c.m); const p0 = c.m.position.clone(), q0 = c.m.quaternion.clone(), q1 = yatik(arasi(-0.05, 0.05), 0); S.canlan(0.34, u => { const e = yum(0, 1, u); c.m.position.set(kar(p0.x, 0, e), kar(p0.y, Y + 0.002 + i * KALIN, e) + 0.05 * sin(e * PI), kar(p0.z, 0.02, e)); c.m.quaternion.copy(q0).slerp(q1, e); }, () => c.m.removeFromParent(), min(0.12, i * 0.004)); });
    dag = { ...o, t: 0, top, kalan: top, geldi: o.sayilar.map(() => 0), L: Array.from({ length: top }, (_, i) => ({ no: (o.bas + i) % n, t0: 0.86 + i * min(0.062, 1.12 / top), m: null })) };
  }
  function dagitimBitir() { if (!dag) return; const d = dag; dag = null; d.L.forEach(w => w.m?.removeFromParent()); deste.forEach(g => { g.visible = false; }); d.sayilar.forEach((n, no) => { if (no === S.ben || !S.kisiler[no]) return; const y = yelAl(no); while (y.L.length < n) yelEkle(no); }); d.bitti?.(); }
  const elYeri = (no, v) => { const p = S.kisiler[no]; if (!p) return v.set(0, Y + 0.2, 0); if (no === S.ben) return v.set(0.02, 1.16, 0.70); const g = p.k.elKartlari; if (p.k.kartSayisi > 1) { g.updateWorldMatrix(true, false); return v.set(0, 0.05, 0).applyMatrix4(g.matrixWorld); } return v.copy(p.k.kok.position).multiplyScalar(0.66).setY(1.0 * p.k.olcek); };
  function dagKare(g) {
    const d = dag; d.t += g; const [A, B] = deste, u = kis((d.t - 0.34) / 0.44, 0, 1), alt = floor(d.top * 0.45), ust = d.top - alt;
    if (d.t > 0.26) { if (u < 1) { const hA = boy(A, alt), hB = boy(B, ust), k = 0.082 * yum(0.72, 1, u); B.position.set(0.082 * yum(0, 0.38, u) - k, Y + hA * (1 - yum(0.24, 0.42, u)) + 0.035 * sin(yum(0, 0.42, u) * PI), 0.02); A.position.set(0.082 * yum(0.46, 0.84, u) - k, Y + hB * yum(0.46, 0.70, u) + 0.030 * sin(yum(0.46, 0.84, u) * PI), 0.02); B.rotation.y = 0.10 * sin(u * PI); A.rotation.y = -0.08 * sin(u * PI); } else { A.visible = false; B.position.set(0, Y, 0.02); B.rotation.y = 0; boy(B, d.kalan); } }
    for (const w of d.L) {
      if (w.bit) continue; const q = (d.t - w.t0) / 0.30; if (q < 0) break; if (!w.m) { w.m = Kart.mesh('sirt', false); w.m.castShadow = false; S.sahne.add(w.m); d.kalan--; w.y = arasi(-0.4, 0.4); w.h = elYeri(w.no, V3()); w.a = S.aci(S.kisiler[w.no]?.s ?? 0); w.s = w.no % 2 ? 1 : -1; }
      const e = min(1, q), k = 1 - (1 - e) ** 1.6; w.m.position.set(0, Y + 0.02, 0.02).lerp(w.h, k); w.m.position.y += 0.05 * sin(k * PI); yatik(w.a + w.y + e * 4.5 * w.s, 0, w.m.quaternion); if (e > 0.6) w.m.quaternion.slerp(_q3.setFromAxisAngle(YE, w.a), (e - 0.6) * 1.6);
      if (q >= 1) { w.bit = true; const son = yer(w.m); w.m.removeFromParent(); w.m = null; d.geldi[w.no]++; if (w.no === S.ben) d.kartGeldi?.(d.geldi[w.no]); else if (S.kisiler[w.no]) yelEkle(w.no, son); if (dag !== d) return; }
    }
    if (d.L.every(w => w.bit)) dagitimBitir();
  }

  // ================= Sıra: hedef yelpazesini uzatır, çeken eğilip pençesini uzatır =================
  function siraBaslat(no, hedef) {
    dagitimBitir(); if (cek && (cek.no !== S.ben || no === S.ben || hedef === S.ben)) cekBitir(); dur.N = no; dur.H = hedef; dur.gez = -1; yel.forEach(y => { if (y) y.gez = -1; }); const b = S.ben, e = S.elim; e.ek = no === b ? 0.42 : 0; const p = S.kisiler[no]; e.ileri = hedef === b ? 0.085 + (p ? 0.11 * uzaklik(p, S.kisiler[b]) : 0) : 0;
    e.yan = hedef === b && p ? kis(atan2(-p.k.kok.position.x, S.KM.z - p.k.kok.position.z), -0.7, 0.7) * 0.30 : 0; S.odak(no === b ? -1 : no, hedef === b ? 0.30 : 0);
  }
  function siraSil() { dur.N = dur.H = dur.gez = -1; S.elim.ek = S.elim.ileri = S.elim.yan = 0; yel.forEach(y => { if (y) y.gez = -1; }); }
  function gezin(hedef, i) { if (hedef !== dur.H || cek) return; dur.gez = i; if (hedef !== S.ben) yelAl(hedef).gez = i; }
  // hedefin yelpazesinin duracağı yer (dünya): çekene doğru yarı yolda
  // iki koltuk karşılıklıysa (0-1) ikisi de biraz daha uzanır
  const uzaklik = (A, B) => { const k = p => (p.no === S.ben ? [0, 1.0] : [sin(S.aci(p.s)) * 0.95, cos(S.aci(p.s)) * 0.95]), [a, b] = k(A), [c, d] = k(B); return kis((hypot(a - c, b - d) - 1.36) / 0.5, 0, 1); };
  function uzatYeri(H, N, v) { const a = S.aci(H.s), o = H.k.olcek; _v2.set(sin(a) * 0.80, 1.08 * o, cos(a) * 0.80); if (N.no === S.ben) _v3.set(0, S.KM.y - 0.14, S.KM.z); else { const b = S.aci(N.s); _v3.set(sin(b) * 0.80, 1.16, cos(b) * 0.80); } _v3.sub(_v2); const d = _v3.length(); return v.copy(_v2).addScaledVector(_v3, min(0.47 + 0.13 * (N.no === S.ben ? 0 : uzaklik(H, N)), d * 0.46) / d); }
  // çekilecek kartın üst kenarı (gezinilen yoksa yelpazenin önü)
  function tutYeri(i, v) { const L = dur.H === S.ben ? S.elim.kart : yel[dur.H]?.L, m = i >= 0 ? L?.[i]?.m : null; if (m) { m.updateWorldMatrix(true, false); return v.set(0, BOY / 2 - 0.004, 0).applyMatrix4(m.matrixWorld); } const o = L?.[floor((L.length - 1) / 2)]?.m; if (!o) return null; o.updateWorldMatrix(true, false); return v.set(0, BOY / 2 + 0.040, -0.075).applyMatrix4(o.matrixWorld); }
  const aciF = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };
  function govdeler(t, dt) {
    S.kisiler.forEach(p => {
      if (!p || p.no === S.ben) return; const k = p.k, N = p.no === dur.N, H = p.no === dur.H, y = yelAl(p.no), kars = S.kisiler[N ? dur.H : dur.N], cekiyor = N && !(cek?.no === p.no && cek.t > cek.T1 + 0.06); y.hac = H && !(cek && cek.t > cek.T1) ? 1 : 0;
      k.kartU = yak(k.kartU || 0, y.hac, 0.15, dt); if (H && kars) { k.ic.updateWorldMatrix(true, false); (k.kartH ??= V3()).copy(k.ic.worldToLocal(uzatYeri(p, kars, _v))).multiplyScalar(k.olcek); }
      p.uz = yak(p.uz || 0, (cekiyor && dur.H >= 0) || (y.hac && kars && kars.no !== S.ben) ? 1 : 0, 0.16, dt); let yon = 0, x = 0, z = 0, eg = 0; const far = kars ? uzaklik(p, kars) : 0; const a = S.aci(p.s), bx = sin(a) * 0.95, bz = cos(a) * 0.95;
      if ((N || H) && kars) { const h = N && tutYeri(dur.gez, _v3) ? _v3 : kars.no === S.ben ? _v3.set(0, 1.2, S.KM.z) : _v3.copy(kars.k.kok.position); const dx = h.x - bx, dz = h.z - bz, l = hypot(dx, dz) || 1; yon = kis(aciF(atan2(dx, dz) - (a + PI)), -1.15, 1.15) * (N ? 0.72 : 0.30); if (N) { const uz = kis((l - 0.52) * 1.0, 0, 0.62), it = uz * (0.30 + 0.26 * far); x = dx / l * it; z = dz / l * it; eg = 0.10 + uz * 0.72 + 0.12 * far; } else { x = dx / l * 0.13 * far; z = dz / l * 0.13 * far; eg = 0.26 * far; } p.sx = x; p.sz = z; p.eg = eg; }
      p.yon = yak(p.yon || 0, N ? (cekiyor ? yon : 0) : H ? yon : 0, 0.18, dt); const u = p.uz; k.kok.position.x = bx + (p.sx || 0) * u; k.kok.position.z = bz + (p.sz || 0) * u; k.kok.rotation.y = a + PI + p.yon; k.uzat = (p.eg || 0) * u;
      // pençe: gezinirken kartın üstünde, çekerken kartla birlikte
      if (N && !cek && dur.H >= 0) { const h = tutYeri(dur.gez, _v); if (h) { h.x += 0.004 * sin(t * 4.1); h.y += 0.005 * sin(t * 5.3) + (dur.gez >= 0 ? 0.006 : 0); if (!p.el) p.el = h.clone(); yakV(p.el, h, 0.075, dt); pence(p, p.el, dur.gez >= 0 ? 0.6 : 0); } }
      else if (!(cek?.no === p.no)) { p.el = null; if (k.tut) k.tut = null; }
    });
  }
  // p: tutulan nokta (dünya) · s: sıkma 0-1
  function pence(p, nokta, s, geri = 0) {
    const k = p.k, f = V3(nokta.x - k.kok.position.x, 0, nokta.z - k.kok.position.z).normalize(), n = V3(f.x * 0.30, -0.95, f.z * 0.30).normalize(); f.y = kar(-0.42, 0.10, geri); f.normalize(); k.tut ??= {}; k.tut.sag ??= { p: V3(), f: V3(), n: V3(), R: 0.002, el: [], ad: '' }; const h = k.tut.sag; h.p.copy(nokta); h.f.copy(f); h.n.copy(n); h.el = [kar(0.10, -0.05, s), kar(0.16, 0.44, s), kar(0.08, 0.34, s), kar(0.14, 0.42, s), 0.03 * (1 - geri)];
  }

  // ================= Çekme =================
  // v: { no, hedef, i, kart?, papaz? } · bitti: kart çekenin eline yerleşince
  function kartCek(v, bitti) {
    dagitimBitir(); if (cek) cekBitir(); const N = S.kisiler[v.no], H = S.kisiler[v.hedef]; if (!N || !H) return; if (dur.N !== v.no) siraBaslat(v.no, v.hedef); const benCek = v.no === S.ben, bende = v.hedef === S.ben; let w = null;
    if (bende) { const q = S.elim.kart.find(o => o.id === v.kart?.id) || S.elim.kart[v.i]; if (q) w = yer(q.m); } else { const n = yelAl(v.hedef).L.length; if (n) w = yelCikar(v.hedef, min(n - 1, v.i)); yelAl(v.hedef).gez = -1; }
    if (!w) return; const m = Kart.mesh((benCek || bende) && v.kart ? anahtar(v.kart) : 'sirt'); S.sahne.add(m); m.position.copy(w.p); m.quaternion.copy(w.q); m.scale.setScalar(w.b);
    const papaz = benCek && !!v.papaz; cek = { no: v.no, hedef: v.hedef, id: v.kart?.id, m, w, t: 0, papaz, bitti, T0: benCek ? 0.24 : 0.14, T1: benCek ? 0.46 : 0.40, T2: benCek ? 0.80 : 0.92, T3: papaz ? 1.62 : 1.18, yuv: benCek ? null : yelEkle(v.no, w), el0: null }; if (cek.yuv) cek.yuv.m.visible = false; if (papaz) { S.sonra(0.74, () => { kral.gul = 1.05; S.sarsinti(0.42); }); }
  }
  function cekBitir() { if (!cek) return; const c = cek; cek = null; c.m.removeFromParent(); if (c.yuv) c.yuv.m.visible = true; const q = S.elim.kart.find(o => o.id === c.id); if (q) q.m.visible = true; const p = S.kisiler[c.no]; if (p?.k.tut) p.k.tut = null; if (p) p.el = null; Gorsel.ayar.odakGuc = 0; c.bitti?.(); }
  function cekKare(t, dt) {
    const c = cek; c.t += dt; const N = S.kisiler[c.no], m = c.m, q = c.t, cekP = yum(c.T0, c.T1, q); _v.set(0, 1, 0).applyQuaternion(c.w.q); const p1 = c.w.p.clone().addScaledVector(_v, 0.105 * cekP);
    if (c.no === S.ben) {
      const yn = V3().setFromMatrixPosition(kam().matrixWorld), g = yn.clone().addScaledVector(kamYon(0, 0, -1), S.dar ? 0.255 : 0.285).addScaledVector(kamYon(0, 1, 0), S.dar ? 0.034 : 0.028), u = yum(c.T1 - 0.06, c.T2, q), son = c.T2 + (c.T3 - c.T2), v = yum(son, son + 0.28, q), sal = c.papaz ? 0.05 * sin(q * 21) * (1 - v) * u : 0; p1.addScaledVector(yn.clone().sub(c.w.p).normalize(), 0.05 * cekP);
      m.position.copy(p1).lerp(g, u); _q3.copy(kam().quaternion).multiply(_q2.setFromEuler(_e.set(-0.04, 0.10 * sin(q * 2), -0.05 + sal))); m.quaternion.copy(c.w.q).slerp(_q3, yum(c.T1, c.T2, q)); m.scale.setScalar(kar(c.w.b, 1.12, u)); const slot = S.elim.kart.find(o => o.id === c.id); if (slot) slot.m.visible = false;
      if (v > 0 && slot) { const s = yer(slot.m); m.position.lerp(s.p, v); m.quaternion.slerp(s.q, v); }
      // kendi pençem: kartın sağ kenarını parmaklarla başparmak arasında tutar
      const k = N.k, tut = m.position.clone().addScaledVector(kamYon(1, 0, 0), kar(0.024, 0.016, u)).addScaledVector(kamYon(0, 1, 0), kar(0.016, -0.047, u)).addScaledVector(kamYon(0, 0, -1), 0.012 * u); c.el0 ??= yn.clone().addScaledVector(kamYon(0.26, -0.24, -0.30), 1); const uz = yum(0, c.T0, q); if (v < 0.75) { k.tut ??= {}; k.tut.sag = { p: c.el0.clone().lerp(tut, uz), f: kamYon(kar(-0.45, -0.12, u), kar(0.55, 0.97, u), kar(-0.70, -0.16, u)).normalize(), n: kamYon(kar(0.30, 0.12, u), kar(0.10, 0.10, u), 0.97).normalize(), R: 0.002, el: [kar(0.05, 1.12, u), kar(kar(0.10, 0.34, uz), 0.03, u), kar(kar(0.05, 0.16, uz), 0, u), kar(kar(0.10, 0.46, uz), 0.80, u), 0], ad: '' }; Gorsel.nokta(yn.x + kamYon(0.10, 0.16, 0.02).x, yn.y + 0.15, yn.z - 0.02, 0.10 * u * (1 - v), SICAK); } else if (k.tut) k.tut = null;
      const A = Gorsel.ayar; A.odakUz = max(0.2, m.position.distanceTo(yn)); A.odakGuc = 0.85 * u * (1 - v); if (q > son + 0.29) { if (dur.N === S.ben) siraSil(); cekBitir(); } return;
    }
    const s = yer(c.yuv.m), u = yum(c.T1, c.T2, q); if (N.k.kok.position) _v2.set(N.k.kok.position.x - c.w.p.x, 0, N.k.kok.position.z - c.w.p.z).normalize(); p1.addScaledVector(_v2, 0.05 * cekP); m.position.copy(p1).lerp(s.p, u); m.position.y += 0.06 * sin(u * PI); m.quaternion.copy(c.w.q).slerp(s.q, yum(c.T1 - 0.05, c.T2 - 0.08, q)); m.scale.setScalar(kar(c.w.b, s.b, u)); m.updateMatrixWorld(); const h = V3(0, BOY / 2 - 0.004, 0).applyMatrix4(m.matrixWorld); if (!N.el) N.el = h.clone(); yakV(N.el, h, q < c.T0 ? 0.035 : 0.012, dt); pence(N, N.el, q < c.T0 ? 0.7 : 1, u); if (q > c.T2 + 0.03) { siraSil(); cekBitir(); }
  }

  // ================= Yaşayan papaz: başını çevirir, göz kırpar; pençe üstüne gelince sırıtır =================
  const kral = { t: 0, ad: 'orta', gul: 0, fare: null }; addEventListener('pointermove', e => { kral.fare = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  function kralKare(dt) {
    const k = kral; if (k.gul > 0) { k.gul -= dt; Kart.kare(floor(k.gul / 0.11) % 2 ? 'gul' : 'sirit'); k.t = 0.3; return; } const i = S.elim.kart.findIndex(q => q.yuz === PAPAZ); if (i < 0) { if (k.ad !== 'orta') Kart.kare(k.ad = 'orta'); return; }
    if (dur.H === S.ben && dur.gez >= 0 && !cek) { k.ad = dur.gez === i ? 'sirit' : dur.gez < i ? 'sol' : 'sag'; k.t = 0.5; } else if ((k.t -= dt) < 0) { if (k.ad === 'kirp') { k.ad = k.once || 'orta'; k.t = arasi(0.8, 2.2); } else if (random() < 0.42) { k.once = k.ad; k.ad = 'kirp'; k.t = 0.13; } else { const f = k.fare && performance.now() - k.fare.t < 1500 ? S.elKutusu(i) : null; k.ad = f ? (k.fare.x < f.x - f.w * 0.7 ? 'sol' : k.fare.x > f.x + f.w * 0.7 ? 'sag' : 'orta') : ['sol', 'orta', 'sag', 'orta'][floor(random() * 4)]; k.t = f ? 0.4 : arasi(0.9, 2.6); } } Kart.kare(k.ad);
  }

  // ================= El sonu: papaz elden fırlar, kahkaha atar, kaybedenin suratına iner =================
  // ceza: kaybedenin yeni ceza sayısı · vurdu: suratına inince
  function papazGoster(no, ceza, vurdu) {
    if (cek) cekBitir(); siraSil(); gosteriBitir(); const p = S.kisiler[no]; if (!p) return; const ben = no === S.ben, q = ben ? S.elim.kart[0] : null, w = q ? yer(q.m) : !ben && yelAl(no).L.length ? yelCikar(no, 0) : { p: S.kafaYer(p).multiplyScalar(0.8), q: new T.Quaternion(), b: 1 }, m = Kart.mesh(PAPAZ); S.sahne.add(m); m.position.copy(w.p); m.quaternion.copy(w.q); gosteri = { no, m, w, t: 0, ceza, vurdu, id: q?.id, toz: 0 }; S.odak(-1); S.sonra(0.42, () => { if (gosteri) kral.gul = 1.35; });
  }
  function gosteriBitir() { if (!gosteri) return; const g = gosteri; gosteri = null; if (!g.vurdum) { damgala(g.no, g.ceza); g.vurdu?.(); } if (!g.yatti) g.m.removeFromParent(); kral.gul = 0; }
  const G_A = 0.55, G_B = 1.74, G_C = 1.90; function gosteriKare(t, dt) {
    const g = gosteri; g.t += dt; const q = g.t, m = g.m, p = S.kisiler[g.no], ben = g.no === S.ben, yn = V3().setFromMatrixPosition(kam().matrixWorld); if (g.id !== undefined) { const s = S.elim.kart.find(o => o.id === g.id); if (s) s.m.visible = false; }
    if (q < G_C) {
      const u = yum(0, G_A, q), v = q < G_B ? 0 : ((q - G_B) / (G_C - G_B)) ** 1.6, orta = V3(0.02 * sin(q * 9), (S.dar ? 1.17 : 1.16) + 0.012 * sin(q * 13), S.dar ? 0.20 : 0.36), gul = q > G_A * 0.8 ? 1 : 0, geri = 0.05 * yum(G_B - 0.22, G_B, q); m.position.copy(g.w.p).lerp(orta, u); m.position.y += 0.22 * sin(u * PI) + geri; const bak = new T.Matrix4().lookAt(yn, m.position, YE); _q3.setFromRotationMatrix(bak).multiply(_q2.setFromEuler(_e.set(-0.06, (1 - u) * PI * 4 + 0.16 * sin(q * 5) * gul, 0.07 * sin(q * 17) * gul))); m.quaternion.copy(g.w.q).slerp(_q3, yum(0, 0.3, u)); if (u > 0.3) m.quaternion.copy(_q3); let b = kar(1, S.dar ? 3.1 : 3.4, u);
      if (v > 0) { const h = ben ? yn.clone().addScaledVector(kamYon(0, 0, -1), 0.105) : S.yuzYer(p).addScaledVector(V3(-p.k.kok.position.x, 0, -p.k.kok.position.z).normalize(), 0.055); m.position.lerp(h, v); b = kar(b, ben ? 2.6 : 1.9, v); if (!ben) { _q2.setFromRotationMatrix(new T.Matrix4().lookAt(h, S.yuzYer(p), YE)).multiply(_q1.setFromAxisAngle(YE, PI)); m.quaternion.slerp(_q2, v); } } m.scale.setScalar(b);
      Gorsel.nokta(m.position.x, m.position.y + 0.05, m.position.z + 0.30, 0.17 * u * (0.8 + 0.2 * sin(q * 31)), KIZIL); S.kisiler.forEach(o => { if (o?.mum && q > 0.2) o.mum.userData.ruz = max(o.mum.userData.ruz || 0, 0.55); }); if ((g.toz -= dt) < 0 && q < G_B) { g.toz = 0.045; const a = random() * 6.3; Esya.puf({ p: [m.position.x + cos(a) * 0.12, m.position.y - 0.10 + random() * 0.12, m.position.z - 0.03], v: [cos(a) * 0.10, 0.18, -0.04], boy: 0.05, buyu: 0.16, omur: arasi(0.7, 1.3), alfa: 0.42, renk: [0.30, 0.13, 0.09], yk: 0.10, kiv: 0.10 }); }
      return;
    }
    if (!g.vurdum) {
      g.vurdum = true; damgala(g.no, g.ceza); g.vurdu?.(); S.sarsinti(ben ? 1.0 : 0.30); if (!ben) yuzYak = { no: g.no, t: 0, k: 0 }; const y = ben ? null : S.yuzYer(p), d = ben ? null : V3(-p.k.kok.position.x, 0.2, -p.k.kok.position.z).normalize();
      if (ben) { isPerde(); m.removeFromParent(); } else { K.vurul(p.k, 1.25); K.tepki(p.k, 'zipla', 0.8); S.sonra(0.8, () => { K.ifade(p.k, 'kizgin', 3); K.tepki(p.k, 'bagir', 1.3); }); for (let i = 0; i < 20; i++) { const h = arasi(0.2, 0.9); Esya.puf({ p: [y.x, y.y, y.z], v: [(d.x + arasi(-0.9, 0.9)) * h, arasi(-0.2, 0.7) * h + 0.05, (d.z + arasi(-0.9, 0.9)) * h], boy: 0.035, buyu: 0.16, omur: arasi(0.7, 1.7), alfa: 0.55, renk: [0.035, 0.032, 0.03], yk: 0.03, sur: 3.2 }); } dusenKart(m, p); g.yatti = true; }
    }
    if (q > G_C + 0.9) { gosteri = null; }
  }
  const KIZIL = new T.Color(1, 0.46, 0.22);
  function dusenKart(m, p) { const p0 = m.position.clone(), q0 = m.quaternion.clone(), b0 = m.scale.x, a = S.aci(p.s), c = yiginaKoy(m, sin(a) * 0.36 + arasi(-0.03, 0.03), cos(a) * 0.36 + arasi(-0.03, 0.03), a + arasi(-0.6, 0.6)), q1 = yatik(c.yaw, 1); c.is = S.canlan(0.62, u => { const e = u; m.position.set(kar(p0.x, c.x, e), kar(p0.y, c.y, e * e) + 0.05 * sin(u * PI), kar(p0.z, c.z, e)); m.quaternion.copy(q0).slerp(q1, yum(0.1, 0.9, u)); if (u < 0.95) m.rotateX(5 * sin(u * PI) * (1 - u)); m.scale.setScalar(kar(b0, 1, yum(0, 0.8, u))); }, () => { m.position.set(c.x, c.y, c.z); m.quaternion.copy(q1); m.scale.setScalar(1); }, 0.14); }

  // ---------- İs damgası: papazın tacı surata çıkar, oyun boyunca kalır ----------
  const DAMGA = [[0.000, -0.010, 0.10, 0.037], [0.046, -0.034, -0.35, 0.031], [-0.046, -0.030, 0.40, 0.031], [0.000, 0.042, -0.12, 0.031], [0.004, -0.074, -0.12, 0.028], [0.044, 0.044, -0.30, 0.026], [-0.044, 0.046, 0.35, 0.026]], damgaG = {}; let damgaM = null;
  const tacYolu = x => { x.beginPath(); [[-84, 52], [-94, -34], [-50, 4], [-33, -58], [0, -4], [33, -58], [50, 4], [94, -34], [84, 52]].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); [[-94, -42], [-33, -67], [33, -67], [94, -42]].forEach(([a, b]) => { x.moveTo(a + 10, b); x.arc(a, b, 10, 0, 7); }); };
  function isCiz(x, r, n = 520) { x.strokeStyle = x.shadowColor = '#c9bdb0'; x.lineJoin = 'round'; x.lineWidth = 9; x.shadowBlur = 9; x.globalAlpha = 0.42; tacYolu(x); x.stroke(); x.fillStyle = x.shadowColor = '#0b0908'; for (const [b, a] of [[26, 0.35], [10, 0.55], [3, 0.85]]) { x.shadowBlur = b; x.globalAlpha = a; tacYolu(x); x.fill(); } x.shadowBlur = 0; x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 0.8; x.fillRect(-74, 30, 148, 5); for (let i = 0; i < n; i++) { x.globalAlpha = r() * 0.6; x.beginPath(); x.arc((r() - 0.5) * 230, (r() - 0.5) * 190, 0.6 + r() * r() * 5.5, 0, 7); x.fill(); } x.lineWidth = 1.4; for (let i = 0; i < 40; i++) { x.globalAlpha = 0.25 * r(); x.beginPath(); const a = (r() - 0.5) * 220, b = (r() - 0.5) * 180; x.moveTo(a, b); x.lineTo(a + 26 + r() * 30, b - 6 + r() * 12); x.stroke(); } x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
  function damgaGeo(tur, j) {
    const ad = tur + j; if (damgaG[ad]) return damgaG[ad]; const [cx, cy, a, s] = DAMGA[j], n = 8, P = [], U = [], I = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) { const u = x / n * 2 - 1, v = y / n * 2 - 1, X = cx + (u * cos(a) - v * sin(a)) * s, Y2 = cy + (u * sin(a) + v * cos(a)) * s * 0.9, h = K.yuzNokta(tur, X, Y2); P.push(h.p.x + h.n.x * 0.0052, h.p.y + h.n.y * 0.0052, h.p.z + h.n.z * 0.0052); U.push(x / n, y / n); if (x < n && y < n) { const q = y * (n + 1) + x; I.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); g.userData.paylasimli = true; return (damgaG[ad] = g);
  }
  function damgala(no, sayi) {
    const p = S.kisiler[no]; if (!p) return; p.damga ??= 0; if (!damgaM) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 132); isCiz(x, Sekil.rastgele(5)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; damgaM = new T.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }); damgaM.userData.paylasimli = true; }
    while (p.damga < min(sayi, DAMGA.length)) { const m = new T.Mesh(damgaGeo(p.tur, p.damga++), damgaM); m.renderOrder = 3; m.receiveShadow = true; p.k.kafa.add(m); }
  }
  // bana inince: gözümün önü is olur, yavaş yavaş silinir
  let perde = null, yuzYak = null, altinM = null; function isPerde() {
    if (!perde) { perde = document.createElement('canvas'); perde.width = 640; perde.height = 400; perde.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;filter:blur(5px)'; document.getElementById('sahne').append(perde); } const x = perde.getContext('2d'), r = Sekil.rastgele(floor(random() * 1e6)); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 640, 400); x.save(); x.translate(320, 206); x.rotate(arasi(-0.2, 0.2)); x.scale(2.15, 1.75); isCiz(x, r, 300); x.restore();
    for (let i = 0; i < 46; i++) { const a = r() * 6.3, R = 0.55 + r() * 0.6, X = 320 + cos(a) * R * 330, Y2 = 200 + sin(a) * R * 210, s = 30 + r() * 80, g = x.createRadialGradient(X, Y2, 0, X, Y2, s); g.addColorStop(0, `rgba(10,8,7,${ 0.30 + r() * 0.35 })`); g.addColorStop(1, 'rgba(10,8,7,0)'); x.fillStyle = g; x.fillRect(X - s, Y2 - s, s * 2, s * 2); }
    S.canlan(3.4, u => { const q = u * 3.4; perde.style.opacity = q < 0.05 ? 1 : 1 - yum(0.7, 3.3, q); perde.style.transform = `translateY(${ (6 * q * q * 0.25).toFixed(1) }px) scale(${ (1 + 0.02 * q).toFixed(3) })`; }, () => { perde.style.opacity = 0; });
  }

  // ---------- Kazanana papazın tacı ----------
  function tacTak(no) { const p = S.kisiler[no]; if (!p || p.tac || no === S.ben) return; const s = p.k.b.sapka, g = p.tac = Kart.tac(false), y = s.y + 0.020; g.scale.setScalar(s.o * 0.98); g.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; if (o.material.metalness > 0.2) o.material = (altinM ??= new T.MeshStandardMaterial({ color: 0xffb23c, metalness: 0.62, roughness: 0.27, side: T.DoubleSide })); }); g.rotation.x = s.egim - 0.10; p.k.kafa.add(g); const sap = p.k.sapka; S.canlan(0.9, u => { const e = u < 0.62 ? (u / 0.62) ** 2 : 1 - 0.05 * sin((u - 0.62) / 0.38 * PI); g.position.set(0, y + 0.42 * (1 - e), s.z - 0.012); g.rotation.y = (1 - u) * 3; if (sap && u > 0.45) sap.visible = false; }, () => { const b = g.getWorldPosition(V3()); for (let i = 0; i < 26; i++) { const a = random() * 6.3, h = arasi(0.3, 1.1); Esya.kivilcim({ p: [b.x, b.y + 0.03, b.z], v: [cos(a) * h, arasi(0.3, 1.2), sin(a) * h], omur: arasi(0.3, 0.8), renk: [6, 4, 1], g: 4 }); } }); }

  // ================= Kamera: çekerken karşındakinin kartlarına yaklaşırsın =================
  // el sonu: surata inen kartın izi yakından görünür, ağzından is çıkar
  function yuzeYaklas(o) {
    const y = yuzYak, p = S.kisiler[y.no]; y.t += o.dt; y.k = yak(y.k, y.t < 1.75 ? 1 : 0, y.t < 1.75 ? 0.10 : 0.16, o.dt); if (!p || (y.t > 1.75 && y.k < 0.004)) { yuzYak = null; return null; } const h = S.yuzYer(p), d = _v2.set(-p.k.kok.position.x, 0, -p.k.kok.position.z).normalize(), uz = S.dar ? 0.95 : 0.78, e = yum(0, 1, y.k); if (!y.h) { y.h = h.clone(); } yakV(y.h, h, 0.09, o.dt); isikY.copy(y.h).addScaledVector(d, 0.34); isikY.y += 0.16;
    if (y.t > 0.75 && !y.is) { y.is = 1; for (let i = 0; i < 9; i++) Esya.puf({ p: [h.x + d.x * 0.07, h.y - 0.055, h.z + d.z * 0.07], v: [d.x * arasi(0.1, 0.4) + arasi(-0.06, 0.06), arasi(0.02, 0.12), d.z * arasi(0.1, 0.4) + arasi(-0.06, 0.06)], boy: 0.018, buyu: 0.10, omur: arasi(0.6, 1.2), alfa: 0.5, renk: [0.05, 0.045, 0.042], yk: 0.08, sur: 2.4, gec: i * 0.03 }); }
    const x = y.h.x + d.x * uz, z = y.h.z + d.z * uz, Y2 = y.h.y + 0.05; o.x = kar(o.x, x, e); o.y = kar(o.y, Y2, e); o.z = kar(o.z, z, e); o.yaw += aciF(atan2(d.x, d.z) - o.yaw) * e; o.pitch = kar(o.pitch, -0.07, e); o.fov = kar(o.fov, S.dar ? 50 : 40, e); return o;
  }
  let yakin = 0; const isikY = V3(), SICAK = new T.Color(1, 0.62, 0.34), _f = V3(), _c = V3(), _y = V3(); S.kamEk = o => {
    if (yuzYak) return yuzeYaklas(o);
    const H = S.kisiler[dur.H], ac = dur.N === S.ben && H && !(cek && cek.t > 0.40) ? 1 : 0; yakin = yak(yakin, ac, ac ? 0.17 : 0.12, o.dt); if (yakin < 0.003) { yakin = ac ? yakin : 0; return null; }
    if (ac) {
      const L = yelAl(dur.H).L, n = L.length, h = S.yuzYer(H); _v.set(0, 0, 0); L.forEach(q => _v.add(_v2.setFromMatrixPosition(q.m.matrixWorld))); if (n) _v.multiplyScalar(1 / n); else uzatYeri(H, S.kisiler[dur.N], _v);
      const t0 = Math.tan((S.dar ? 58 : 44) * PI / 360) * S.kam.aspect, gen = EN * 1.25 + min(n - 1, 8) * 0.036 + 0.05, uz = kis(gen / 2 / t0, S.dar ? 0.44 : 0.50, 0.80); _v2.set(0, 0, S.KM.z).sub(_v).setY(0).normalize(); const c = _v3.copy(_v).addScaledVector(_v2, uz); c.y = max(_v.y + uz * 0.30, h.y - 0.02); const b = V3().copy(_v).lerp(h, S.dar ? 0.36 : 0.42); isikY.copy(_v).lerp(h, 0.35); isikY.y = max(_v.y, h.y) + 0.10; if (!_f.dolu) { _f.copy(b); _c.copy(c); _f.dolu = 1; } yakV(_f, b, 0.10, o.dt); yakV(_c, c, 0.10, o.dt); } else if (yakin < 0.02) _f.dolu = 0;
    const e = yum(0, 1, yakin), dx = _f.x - _c.x, dy = _f.y - _c.y, dz = _f.z - _c.z, B = S.bakis; o.x = kar(o.x, _c.x, e); o.y = kar(o.y, _c.y, e); o.z = kar(o.z, _c.z, e); o.yaw = kar(o.yaw, atan2(-dx, -dz) + B.yaw * 0.12, e); o.pitch = kar(o.pitch, atan2(dy, hypot(dx, dz)) + B.pitch * 0.12, e); o.fov = kar(o.fov, S.dar ? 58 : 44, e); return o;
  };

  // ================= Her kare =================
  S.kareF.push((t, dt, g) => { if (dag) dagKare(g); if (yakin > 0.02 || yuzYak) Gorsel.nokta(isikY.x, isikY.y, isikY.z, 0.085 * max(yakin, yuzYak ? yuzYak.k : 0), SICAK); govdeler(t, dt); if (cek) cekKare(t, dt); if (gosteri) gosteriKare(t, dt); S.kisiler.forEach(p => p && p.no !== S.ben && yelKare(p.no, dt)); S.elim.kart.forEach((q, i) => { const h = dur.H === S.ben && dur.gez === i && !cek ? 0.016 : 0; q.g2 = yak(q.g2 || 0, h, 0.05, dt); if (!q.vur || q.vur === q.g3) q.vur = q.g3 = q.g2; }); kralKare(dt); });
  // yelpazedeki i. kartın ekrandaki yeri: seçme düğmesi tam üstüne oturur
  const KOSE = [[-0.5, 0], [0.5, 0], [0, 0.5], [0, -0.5]].map(([a, b]) => V3(a * EN, b * BOY, 0)); function hedefKutusu(i) { const m = yel[dur.H]?.L[i]?.m; if (!m || dur.N !== S.ben || yakin < 0.55) return null; m.updateWorldMatrix(true, false); const k = KOSE.map(v => S.ekran(_v.copy(v).applyMatrix4(m.matrixWorld))); if (k.some(v => !v)) return null; return { x: (k[0].x + k[1].x) / 2, y: (k[2].y + k[3].y) / 2, w: hypot(k[1].x - k[0].x, k[1].y - k[0].y), h: hypot(k[2].x - k[3].x, k[2].y - k[3].y), a: atan2(k[1].y - k[0].y, k[1].x - k[0].x) }; }

  function kur(oyuncular, ben, des = 'kisa') { Kart.kucult = ({ kisa: [1, 1.4], orta: [0.8, 1.2], tam: [0.7, 1] })[des][Gorsel.dokun ? 1 : 0]; if (dag) { dag.L.forEach(w => w.m?.removeFromParent()); dag = null; deste.forEach(g => { g.visible = false; }); } if (cek) { cek.m.removeFromParent(); cek = null; } if (gosteri) { gosteri.m.removeFromParent(); gosteri = null; } yigin.forEach(c => c.m.removeFromParent()); yigin = []; yel = []; siraSil(); yakin = 0; yuzYak = null; _f.dolu = 0; kral.gul = 0; if (perde) perde.style.opacity = 0; S.kur(oyuncular, ben); if (ben >= 0) { kurulum(); oyuncular.forEach((o, i) => S.sonra(1.5 + i * 0.6, () => { damgaGeo(o.karakter, 0); })); } }
  // Oyuna ortasından girene: yığın, yelpazeler ve damgalar hazır durur
  function durumUygula(d) {
    kurulum(); d.oyuncular.forEach(p => damgala(p.no, p.ceza)); if (d.asama === 'dagit' || d.asama === 'bitti') return; const L = (d.masada || '').split(',').filter(Boolean); for (let i = 0; i + 1 < L.length; i += 2) { const [x, z] = yiginYeri(random() * 6.3), yaw = arasi(-3, 3); [0, 1].forEach(j => { const k = L[i + j], s = j ? 1 : -1, m = Kart.mesh(anahtar({ r: k.slice(0, -1), s: k.slice(-1) }), false); m.castShadow = false; S.sahne.add(m); const c = yiginaKoy(m, x + cos(yaw) * s * 0.019, z - sin(yaw) * s * 0.019, yaw - s * 0.13); m.position.set(c.x, c.y, c.z); yatik(c.yaw, 1, m.quaternion); }); }
    kartSayilari(d.oyuncular); if (d.asama === 'oyun') siraBaslat(d.sira, d.hedef);
  }

  // Salon yüklenmeden gelen çağrılar atlanır: hazır olunca oyun.js son durumu baştan kurar
  const sar = f => (...a) => (S.hazir ? f(...a) : undefined), RENK = ['♠', '♥', '♦', '♣']; let baslatildi = null;
  return {
    baslat: (kap, o = {}) => { Kart.kucult = matchMedia('(pointer: coarse)').matches ? 1.4 : 1; return (baslatildi ??= S.baslat(kap, { tabela: 'PAPAZ KİMDE', tabanca: false, kartlar: [PAPAZ, ...RENK.map(r => 'K' + r), ...RENK.map(r => 'V' + r), 'sirt'], ...o }).then(() => Kart.canlandir(PAPAZ)).then(() => { delete resimler[PAPAZ]; })); },
    kur: sar(kur), durumUygula: sar(durumUygula), kartSayilari: sar(kartSayilari), dagit: sar(dagit), dagitimBitir: sar(dagitimBitir), ciftAt: sar(ciftAt), siraBaslat: sar(siraBaslat), siraSil: sar(siraSil), gezin: sar(gezin), karistir: sar(karistir), kartCek: sar(kartCek), papazGoster: sar(papazGoster), damgala: sar(damgala), tacTak: sar(tacTak), hedefKutusu,
    domatesAt: sar(S.domatesAt), terle: sar(S.terle), efektleriTemizle: sar(S.efektleriTemizle), bak: sar(S.bak), tepki: sar(S.tepki), ifade: sar(S.ifade), konus: sar(S.konus), konusmaSeviyesi: S.konusmaSeviyesi, bakisUygula: S.bakisUygula, baktigim: () => (S.hazir ? S.baktigim() : -1), ekranKonumu: S.ekranKonumu, odak: sar(S.odak), saat: sar(S.saatAyarla),
    elimAyarla: sar((el, secili) => S.elimAyarla(el.map(k => ({ id: k.id, yuz: anahtar(k) })), secili)), elKutusu: S.elKutusu, ekranDuzeni: S.ekranDuzeni, kartResmi: k => (S.hazir ? (resimler[k ? anahtar(k) : 'sirt'] ??= Kart.url(k ? anahtar(k) : 'sirt', 256)) : 'data:,'),
    set etiketGuncelle(f) { S.etiket = f; }, set calan(f) { S.calan = f; }, get bakis() { return S.bakis; }, get hazir() { return S.hazir; }, hazirOlunca: S.hazirOlunca, get cekiliyor() { return !!cek; }, get _ic() { return { S, dur, yel, yigin, kral, get dag() { return dag; }, get cek() { return cek; }, get gosteri() { return gosteri; }, get yakin() { return yakin; } }; },
  };
})();
