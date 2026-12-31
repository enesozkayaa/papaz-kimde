// =============================================================
// Papaz Kimde - sesler: piyano, domates, ayak sesi, kapı ortak dosyadan gelir (salon-ses.js);
// burada kartların karılması, kesilmesi, çekilmesi, papazın kahkahası ve surata inen şaplak yapılır.
// =============================================================
const Ses = (() => {
  const s = SalonSes('papazKimde'), { cal, his, tini, TARIF } = s, { sin, cos, PI, exp, random, min, max, floor } = Math, ar = (a, b) => a + random() * (b - a);
  Object.assign(TARIF, {
    // desteyi karma: kartlar baş parmaktan art arda düşer
    karma: [0.62, (v, sr) => { let t = 0.02, a = 0.030; while (t < 0.44) { his(v, sr, t, 0.03, { al: 0.001, d: 0.0045, a: ar(0.45, 0.85), lp: ar(5200, 8200), hp: 1500 }); t += a; a = max(0.0105, a * 0.93); } his(v, sr, 0.47, 0.12, { al: 0.01, d: 0.025, a: 0.7, lp: 5200, hp: 1200 }); his(v, sr, 0.55, 0.05, { d: 0.008, a: 0.8, lp: 800 }); }],
    cekme: [0.30, (v, sr) => { his(v, sr, 0, 0.24, { al: 0.05, d: 0.055, a: 0.75, lp: 9000, hp: 2800 }); his(v, sr, 0.17, 0.05, { d: 0.0035, a: 1, lp: 7000, hp: 1200 }); }],
    // surata inen kart: keskin şak + altında tok vuruş
    saplak: [0.5, (v, sr) => { his(v, sr, 0, 0.05, { al: 0.0004, d: 0.0045, a: 1.5, lp: 13000, hp: 900 }); his(v, sr, 0.001, 0.12, { d: 0.018, a: 0.9, lp: 3600, hp: 300 }); tini(v, sr, 0, [[148, 0.030, 0.9], [236, 0.020, 0.6], [905, 0.008, 0.5]]); his(v, sr, 0.03, 0.4, { al: 0.03, d: 0.09, a: 0.10, lp: 1800, hp: 300 }); }],
    // papazın kahkahası: pes ve hırıltılı "ha ha ha" (gırtlak darbesi + üç ağız tınısı)
    kahkaha: [1.55, (v, sr) => {
      const F = [[610, 85, 1], [1060, 110, 0.62], [2350, 170, 0.26]], y1 = [0, 0, 0], y2 = [0, 0, 0], G = [0.75, 1, 0.96, 0.88, 0.74, 0.58, 0.40]; let ph = 0;
      for (let i = 0; i < v.length; i++) { const t = i / sr, k = floor(t / 0.205), q = t - k * 0.205, a = k < 7 ? min(1, q / 0.016) * exp(-max(0, q - 0.06) / 0.048) * G[k] : 0, f0 = (118 - k * 6.5) * (1 + 0.20 * exp(-q / 0.045)) * (1 + 0.035 * sin(t * 2 * PI * 31)); ph += f0 / sr; const g = ph % 1, dar = g < 0.38 ? sin(PI * g / 0.38) ** 2 - 0.19 : -0.19, x = (dar + (random() * 2 - 1) * (q < 0.040 ? 0.75 : 0.10)) * a; let o = 0; for (let j = 0; j < 3; j++) { const [f, bw, gn] = F[j], r = exp(-PI * bw / sr), y = x * (1 - r) * 2 + 2 * r * cos(2 * PI * f * (1 - 0.06 * min(1, q / 0.15)) / sr) * y1[j] - r * r * y2[j]; y2[j] = y1[j]; y1[j] = y; o += y * gn; } v[i] = o; }
    }],
  });
  return Object.assign(s, {
    // toplanır, karılır, tek tek dağıtılır (sahnedeki kartlarla aynı anda)
    dagitim: (adet, ara, bas) => { cal('karma', { gec: 0.34, g: 0.50, oda: 0.2 }); for (let i = 0; i < adet; i++) cal('kagit', { gec: bas + i * ara, g: 0.26, hiz: ar(0.85, 1.25), oda: 0.12, pan: ar(-0.35, 0.35) }); },
    kartCek: pan => { cal('cekme', { gec: 0.16, g: 0.60, pan: pan || 0, hiz: ar(0.92, 1.08), oda: 0.15 }); cal('kayma', { gec: 0.78, g: 0.26, pan: pan || 0, hiz: 1.2 }); },
    gezin: () => cal('kagit', { g: 0.16, hiz: ar(1.1, 1.35), oda: 0.05 }),
    karistirma: () => cal('karma', { g: 0.34, hiz: 1.12, oda: 0.15 }),
    kahkaha: (g = 1, gec = 0) => { cal('kahkaha', { gec, g: 0.80 * g, oda: 0.60 }); cal('kahkaha', { gec: gec + 0.012, g: 0.30 * g, hiz: 0.5, oda: 0.5, lp: 900 }); },
    saplak: ben => { cal('saplak', { g: ben ? 1 : 0.8, oda: 0.45 }); cal('puf', { gec: 0.03, g: 0.22, oda: 0.2 }); if (ben) s.sagirlas(1.6, 0.55); },
    tacIn: () => [79, 83, 86, 91].forEach((m, i) => { s.baglam(); cal(s.tus(m), { gec: 0.4 + i * 0.07, g: 0.30, pan: 0.2, oda: 0.4 }); }),
  });
})();
