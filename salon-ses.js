// =============================================================
// SALOON OYUNLARI - ORTAK SESLER (ses dosyası yok, hepsi bilgisayarda o an hesaplanır)
// Silah, horoz, top, cam, kart, mum, domates, ayak sesi, kapı; duvarlardan yankı; piyanistin çaldığı piyano.
// Kullanım: const Ses = Object.assign(SalonSes('oyunAdi'), { kendiSesim })  (oyunAdi: ayarların saklandığı ad)
// =============================================================
const SalonSes = onek => {
  const { sin, PI, exp, random, min, max, floor, tanh, pow, abs } = Math, ar = (a, b) => a + random() * (b - a), oku = (a, v) => { try { return localStorage.getItem(onek + a) ?? v; } catch (e) { return v; } }, yaz = (a, v) => { try { localStorage.setItem(onek + a, v); } catch (e) { /* yok */ } };
  let ctx = null, ana = null, boguk = null, oda = null, acik = oku('.ses', '1') !== '0', muzikAcik = oku('.muzik', '1') !== '0'; const SES = 0.85, depo = {};

  // ================= Hazırlık =================
  function motor() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); ana = ctx.createGain(); ana.gain.value = acik ? SES : 0; boguk = ctx.createBiquadFilter(); boguk.type = 'lowpass'; boguk.frequency.value = 19000; const sik = ctx.createDynamicsCompressor(); sik.threshold.value = -9; sik.ratio.value = 9; sik.attack.value = 0.002; sik.release.value = 0.14; ana.connect(boguk).connect(sik).connect(ctx.destination);
      // salonun yankısı: tahta duvarlar, perdeler; arkasından sokaktan dönen zayıf ses
      const n = floor(ctx.sampleRate * 1.7), y = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const v = y.getChannelData(k); let s = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate, c = 0.10 + 0.55 * exp(-t / 0.12); s += c * (random() * 2 - 1 - s); v[i] = s * (exp(-t / 0.16) + 0.10 * exp(-abs(t - 0.42) / 0.10) + 0.05 * exp(-t / 0.5)) * (t < 0.006 ? t / 0.006 : 1); } for (const [t, g] of [[0.0113, 0.5], [0.0187, -0.42], [0.0271, 0.34], [0.0349, -0.26], [0.0492, 0.2]]) v[floor((t + k * 0.0031) * ctx.sampleRate)] += g; }
      const yan = ctx.createConvolver(); yan.buffer = y; oda = ctx.createGain(); const yg = ctx.createGain(); yg.gain.value = 0.85; oda.connect(yan).connect(yg).connect(ana);
    }
    if (ctx.state === 'suspended') ctx.resume(); return ctx;
  }
  // bir sesi bir kez hesapla, sonra hep onu çal
  function tampon(ad, sure, f) { if (depo[ad]) return depo[ad]; const b = ctx.createBuffer(1, max(1, floor(sure * ctx.sampleRate)), ctx.sampleRate), v = b.getChannelData(0); f(v, ctx.sampleRate); let e = 0; for (let i = 0; i < v.length; i++) e = max(e, abs(v[i])); if (e > 0) for (let i = 0; i < v.length; i++) v[i] *= 0.95 / e; for (let i = 0, n = min(200, v.length); i < n; i++) v[v.length - 1 - i] *= i / n; return (depo[ad] = b); }
  function cal(ad, o = {}) { motor(); const b = typeof ad === 'string' ? (depo[ad] || tampon(ad, ...TARIF[ad])) : ad, k = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + max(0, o.gec || 0); k.buffer = b; k.playbackRate.value = o.hiz || 1; g.gain.value = o.g ?? 0.5; let u = k; if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; u.connect(f); u = f; } u.connect(g); let c = g; if (o.pan && ctx.createStereoPanner) { c = ctx.createStereoPanner(); c.pan.value = o.pan; g.connect(c); } c.connect(o.hedef || ana); const y = ctx.createGain(); y.gain.value = o.oda ?? 0.25; c.connect(y).connect(oda); k.start(t); return { k, g, t }; }
  // sönen tınılar: [frekans, sönme süresi, güç]
  const tini = (v, sr, t0, L) => { const b = floor(t0 * sr); for (const [f, d, a] of L) { const w = 2 * PI * f / sr, k = exp(-1 / (d * sr)), n = min(v.length - b, floor(d * sr * 7)); let e = a; for (let i = 0; i < n; i++) { v[b + i] += e * sin(w * i); e *= k; } } };
  // süzülmüş gürültü: al = giriş süresi, d = sönme, lp/hp = Hz
  const his = (v, sr, t0, sure, { al = 0.001, d = 0.05, a = 1, lp = 12000, hp = 0, lp2 }) => { const b = floor(t0 * sr), n = min(v.length - b, floor(sure * sr)); let y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / sr, f = lp2 ? lp2 + (lp - lp2) * exp(-t / d) : lp, x = random() * 2 - 1; y += (1 - exp(-2 * PI * f / sr)) * (x - y); z += (1 - exp(-2 * PI * hp / sr)) * (y - z); v[b + i] += (hp ? y - z : y) * a * min(1, t / al) * exp(-max(0, t - al) / d); } };
  const tikir = (v, sr, t, a, f = 1) => { his(v, sr, t, 0.012, { d: 0.0016, a: a * 0.9, lp: 9000, hp: 1500 }); tini(v, sr, t, [[2150 * f, 0.010, a * 0.5], [3480 * f, 0.007, a * 0.45], [5230 * f, 0.005, a * 0.35], [310 * f, 0.008, a * 0.5]]); };

  const TARIF = {
    silah: [1.3, (v, sr) => { let y1 = 0, y2 = 0; for (let i = 0; i < v.length; i++) { const t = i / sr, n = random() * 2 - 1; y1 += (1 - exp(-2 * PI * (700 + 10500 * exp(-t / 0.022)) / sr)) * (n - y1); y2 += (1 - exp(-2 * PI * 380 / sr)) * (n - y2); v[i] = tanh((n * exp(-t / 0.0014) * 1.4 + tanh(y1 * 7 * exp(-t / 0.032)) + sin(2 * PI * (44 * t + 6.2 * (1 - exp(-t / 0.05)))) * exp(-t / 0.095) * 1.1 + y2 * exp(-t / 0.26) * 2.2) * 1.5); } }],
    horoz: [0.35, (v, sr) => { tikir(v, sr, 0, 0.45, 1.15); tikir(v, sr, 0.055, 0.35, 1.3); tikir(v, sr, 0.135, 1, 0.92); tini(v, sr, 0.135, [[640, 0.02, 0.3], [1180, 0.03, 0.2]]); }],
    top: [1.25, (v, sr) => { let t = 0, a = 0.024; while (t < 1.12) { tikir(v, sr, t, 0.55 + 0.4 * random(), 1.2 + 0.12 * random()); t += a; a *= 1.055; } his(v, sr, 0, 1.0, { al: 0.05, d: 0.45, a: 0.06, lp: 5200, hp: 2400 }); }],
    tik: [0.3, (v, sr) => { tikir(v, sr, 0, 1, 0.85); tini(v, sr, 0, [[225, 0.018, 0.9], [980, 0.03, 0.35], [2650, 0.045, 0.22], [4100, 0.03, 0.14]]); }],
    kayma: [0.24, (v, sr) => { his(v, sr, 0, 0.2, { al: 0.018, d: 0.050, a: 0.8, lp: 7200, hp: 2300 }); his(v, sr, 0.13, 0.08, { d: 0.014, a: 0.8, lp: 700 }); }],
    cevir: [0.16, (v, sr) => { his(v, sr, 0, 0.10, { al: 0.014, d: 0.022, a: 0.6, lp: 8800, hp: 3200 }); his(v, sr, 0.055, 0.05, { d: 0.004, a: 1, lp: 6000, hp: 900 }); tini(v, sr, 0.055, [[820, 0.006, 0.4]]); }],
    kagit: [0.09, (v, sr) => { his(v, sr, 0, 0.08, { al: 0.004, d: 0.012, a: 1, lp: 7000, hp: 1700 }); }],
    cam: [1.1, (v, sr) => { his(v, sr, 0, 0.15, { d: 0.018, a: 0.9, lp: 14000, hp: 2600 }); tini(v, sr, 0, [[1750, 0.05, 0.5], [2900, 0.07, 0.4], [4300, 0.05, 0.35]]); for (let i = 0; i < 26; i++) { const t = 0.015 + pow(random(), 2.2) * 0.75, f = ar(2300, 8800), a = (1 - t) * ar(0.10, 0.42); tini(v, sr, t, [[f, ar(0.02, 0.10), a], [f * 1.51, ar(0.01, 0.05), a * 0.6], [f * 2.32, 0.012, a * 0.4]]); } }],
    gumle: [0.7, (v, sr) => { his(v, sr, 0, 0.2, { d: 0.030, a: 1.2, lp: 520 }); tini(v, sr, 0, [[62, 0.11, 1.2], [118, 0.07, 0.8], [204, 0.05, 0.5], [331, 0.03, 0.3]]); for (let i = 0; i < 6; i++) tini(v, sr, ar(0.04, 0.30), [[ar(1500, 4200), 0.03, ar(0.03, 0.10)]]); }],
    puf: [0.7, (v, sr) => { his(v, sr, 0, 0.5, { al: 0.035, d: 0.085, a: 1, lp: 1500, hp: 260 }); his(v, sr, 0.10, 0.55, { al: 0.03, d: 0.16, a: 0.16, lp: 9000, hp: 4200 }); }],
    firlat: [0.8, (v, sr) => { let y = 0, z = 0; for (let i = 0; i < v.length; i++) { const t = i / sr, p = t / 0.72, f = 500 + 1500 * sin(min(1, p) * PI); y += (1 - exp(-2 * PI * f / sr)) * (random() * 2 - 1 - y); z += (1 - exp(-2 * PI * f * 0.45 / sr)) * (y - z); v[i] = (y - z) * pow(sin(min(1, p) * PI), 2); } }],
    sap: [0.7, (v, sr) => { his(v, sr, 0, 0.2, { d: 0.026, a: 1.3, lp: 1900 }); his(v, sr, 0.004, 0.4, { al: 0.01, d: 0.075, a: 0.5, lp: 3600, lp2: 500, hp: 200 }); tini(v, sr, 0, [[92, 0.05, 0.9], [168, 0.03, 0.5]]); for (let i = 0; i < 15; i++) { const b = floor(ar(0.02, 0.36) * sr), f0 = ar(260, 900), n = floor(ar(0.010, 0.030) * sr), a = ar(0.06, 0.24); let w = 0; for (let j = 0; j < n && b + j < v.length; j++) { w += 2 * PI * f0 * (1 + 1.4 * j / n) / sr; v[b + j] += sin(w) * a * sin(PI * j / n); } } }],
    saat: [0.12, (v, sr) => { his(v, sr, 0, 0.02, { d: 0.0018, a: 0.6, lp: 6500, hp: 900 }); tini(v, sr, 0, [[1870, 0.012, 0.6], [3120, 0.008, 0.4], [420, 0.02, 0.5]]); }],
    kalp: [0.5, (v, sr) => { for (const [t0, a] of [[0, 1], [0.17, 0.7]]) { const b = floor(t0 * sr); for (let i = 0; b + i < v.length; i++) { const t = i / sr; v[b + i] += a * sin(2 * PI * (38 * t + 1.1 * (1 - exp(-t / 0.03)))) * exp(-t / 0.055) * min(1, t / 0.004); } } }],
    adim: [0.35, (v, sr) => { his(v, sr, 0, 0.06, { d: 0.010, a: 0.7, lp: 900 }); tini(v, sr, 0, [[104, 0.035, 1], [182, 0.025, 0.6], [297, 0.016, 0.35]]); for (const t of [0.05, 0.085, 0.13]) tini(v, sr, t, [[ar(4300, 5200), 0.05, 0.05], [ar(6500, 7800), 0.04, 0.035]]); }],
    gicir: [0.8, (v, sr) => { let f = 0, y = 0, y1 = 0, y2 = 0; for (let i = 0; i < v.length; i++) { const t = i / sr, p = t / 0.75; f += (34 + 46 * sin(p * PI) + 9 * sin(t * 31)) / sr; const x = f >= 1 ? (f -= 1, 1) : 0, w = 2 * PI * (780 + 260 * sin(p * 2.6)) / sr, r = 0.990; y = x + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = y; v[i] = y * pow(max(0, sin(min(1, p) * PI)), 0.8) * (0.7 + 0.3 * random()); } }],
    yudum: [0.3, (v, sr) => { let w = 0; for (let i = 0; i < v.length; i++) { const t = i / sr, p = min(1, t / 0.16); w += 2 * PI * (210 + 330 * p * p) / sr; v[i] = sin(w) * sin(p * PI) * 0.8; } his(v, sr, 0.02, 0.15, { al: 0.03, d: 0.04, a: 0.2, lp: 1300, hp: 300 }); }],
    zar: [0.14, (v, sr) => { his(v, sr, 0, 0.02, { d: 0.0022, a: 0.8, lp: 7000, hp: 700 }); tini(v, sr, 0, [[ar(1500, 1800), 0.010, 0.8], [ar(2700, 3200), 0.007, 0.5], [640, 0.012, 0.5]]); }],
    tahta: [0.25, (v, sr) => { his(v, sr, 0, 0.03, { d: 0.005, a: 0.7, lp: 2600 }); tini(v, sr, 0, [[176, 0.035, 1], [342, 0.022, 0.6], [610, 0.014, 0.4]]); }],
    kadeh: [0.9, (v, sr) => { tini(v, sr, 0, [[2240, 0.22, 0.6], [4730, 0.12, 0.35], [7180, 0.06, 0.2], [310, 0.012, 0.6]]); }],
  };

  // yumuşak nota: sıra zili, sonuç ezgileri (küçük bir pirinç zil gibi)
  function zil(gec, f, g = 0.16, sure = 0.7) { motor(); const ad = 'zil' + Math.round(f) + '_' + sure; tampon(ad, sure, (v, sr) => tini(v, sr, 0, [[f, sure * 0.26, 1], [f * 2.004, sure * 0.17, 0.32], [f * 2.76, sure * 0.09, 0.22], [f * 5.4, 0.03, 0.10]])); cal(ad, { gec, g, oda: 0.3 }); }

  // ================= Piyano: biraz akordu kaçmış salon piyanosu =================
  let muzikBus = null, saatId = null, adimNo = 0, sonraki = 0, caliyor = false, gerilimde = false, sustu = 0;
  const NOTA = { C: 0, Cs: 1, D: 2, Ds: 3, E: 4, F: 5, Fs: 6, G: 7, Gs: 8, A: 9, As: 10, B: 11 }, midi = a => typeof a === 'number' ? a : NOTA[a.slice(0, -1)] + 12 * (+a.slice(-1) + 1), SEKIZ = 60 / 100 / 2;
  function tus(m) { const ad = 'tus' + m; if (depo[ad]) return ad; tampon(ad, 1.5, (v, sr) => { const f0 = 440 * pow(2, (m - 69) / 12), N = min(13, floor(8200 / f0)), T0 = min(1.6, 0.62 * pow(261 / f0, 0.45)); for (const [dt, fz] of [[-0.0021, 0], [0.0024, 1.3]]) for (let n = 1; n <= N; n++) { const f = f0 * (1 + dt) * n * Math.sqrt(1 + 0.00035 * n * n), a = pow(n, -1.05) * abs(sin(PI * n / 7.3)) * exp(-n * 0.05), w = 2 * PI * f / sr, d1 = T0 / (1 + 0.30 * n), k1 = exp(-1 / (d1 * 0.35 * sr)), k2 = exp(-1 / (d1 * 1.6 * sr)); let e1 = a * 0.7, e2 = a * 0.3; for (let i = 0; i < v.length; i++) { v[i] += (e1 + e2) * sin(w * i + fz); e1 *= k1; e2 *= k2; } } his(v, sr, 0, 0.03, { d: 0.005, a: 0.35, lp: 2400 }); tini(v, sr, 0, [[128, 0.02, 0.35]]); for (let i = 0, n = floor(0.0025 * sr); i < n; i++) v[i] *= i / n; }); return ad; }
  // A bölümü: la minör kovboy ezgisi · B bölümü: neşeli salon havası (do majör)
  const A = { bas: [['A2', 'E2'], ['G2', 'D2'], ['F2', 'C3'], ['E2', 'B2']], akor: [['A3', 'C4', 'E4'], ['G3', 'B3', 'D4'], ['F3', 'A3', 'C4'], ['E3', 'Gs3', 'B3']], ez: [['E5', 0, 'A4', 0, 'C5', 'B4', 'A4', 0], ['G4', 0, 'B4', 'D5', 0, 'C5', 'B4', 0], ['A4', 0, 'F4', 0, 'A4', 'C5', 0, 0], ['B4', 0, 'Gs4', 0, 'E4', 0, 0, 0], ['A4', 'C5', 'E5', 0, 'E5', 'D5', 'C5', 0], ['B4', 0, 'D5', 0, 'B4', 'G4', 0, 0], ['C5', 0, 'A4', 0, 'F4', 'A4', 'C5', 0], ['B4', 0, 0, 'Gs4', 'A4', 0, 0, 0]] },
    B = { bas: [['C3', 'G2'], ['A2', 'E3'], ['D3', 'A2'], ['G2', 'D3'], ['C3', 'G2'], ['F2', 'C3'], ['C3', 'G2'], ['C3', 'G2']], akor: [['E3', 'G3', 'C4'], ['Cs4', 'E4', 'G4'], ['Fs3', 'A3', 'C4'], ['F3', 'G3', 'B3'], ['E3', 'G3', 'C4'], ['A3', 'C4', 'F4'], ['F3', 'G3', 'B3'], ['E3', 'G3', 'C4']], ez: [['E5', 'G5', 0, 'E5', 'C5', 0, 'D5', 'E5'], ['Cs5', 'E5', 0, 'G5', 'E5', 0, 'Cs5', 0], ['Fs5', 'A5', 0, 'Fs5', 'D5', 0, 'E5', 'Fs5'], ['F5', 'D5', 0, 'B4', 'G4', 0, 'A4', 'B4'], ['C5', 'E5', 0, 'G5', 'A5', 0, 'G5', 'E5'], ['A5', 0, 'F5', 0, 'Gs5', 0, 'F5', 0], ['G5', 'E5', 0, 'C5', 'D5', 0, 'B4', 0], ['C5', 0, 'E5', 0, 'C5', 0, 0, 0]] }, SIRA = [A, A, B, B];
  function planla() {
    if (!caliyor || !ctx) return; if (gerilimde || ctx.currentTime < sustu) { sonraki = max(ctx.currentTime, sustu) + 0.12; adimNo -= adimNo % 8; return; }
    while (sonraki < ctx.currentTime + 0.28) {
      const t = max(sonraki, ctx.currentTime), b = SIRA[floor(adimNo / 64) % SIRA.length], br = floor(adimNo / 8) % 8, s = adimNo % 8, g0 = t - ctx.currentTime + (s % 2 ? SEKIZ * 0.16 : 0), c = (n, g, d = 0) => { const q = cal(tus(midi(n)), { gec: g0 + d + ar(0, 0.007), g: g * ar(0.85, 1.12), pan: 0.42, oda: 0.10, hedef: muzikBus }); q.g.gain.setTargetAtTime(0.0001, q.t + 1.15, 0.08); };
      const L = b.bas[br % b.bas.length], K = b.akor[br % b.akor.length]; if (s === 0) { c(L[0], 0.42); c(midi(L[0]) - 12, 0.26); } if (s === 4) c(L[1], 0.38); if (s === 2 || s === 6) K.forEach((n, i) => c(n, 0.17, i * 0.004)); const e = b.ez[br][s]; if (e) { c(e, 0.40); if (adimNo % 128 >= 64 && s % 4 === 0) c(midi(e) + 12, 0.20, 0.004); if (s === 0 && br % 4 === 2) c(midi(e) - 1, 0.16, -0.035); }
      adimNo = (adimNo + 1) % (64 * SIRA.length); sonraki = t + SEKIZ;
    }
  }
  function muzikBaslat() { if (!muzikAcik || caliyor) return; motor(); if (!muzikBus) { muzikBus = ctx.createGain(); muzikBus.connect(ana); } muzikBus.gain.cancelScheduledValues(ctx.currentTime); muzikBus.gain.setValueAtTime(0.0001, ctx.currentTime); muzikBus.gain.exponentialRampToValueAtTime(0.30, ctx.currentTime + 1.5); caliyor = true; sonraki = ctx.currentTime + 0.15; clearInterval(saatId); saatId = setInterval(planla, 60); }
  function muzikDurdur() { caliyor = false; clearInterval(saatId); if (muzikBus) muzikBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15); }

  // ================= Gerilim: piyano susar; saat, kalp atışı ve derinden gelen uğultu =================
  let gerNod = null, gerSes = [];
  function gerilimBaslat(sure = 4) {
    motor(); gerilimDurdur(true); gerilimde = true; const t = ctx.currentTime, bus = ctx.createGain(), f = ctx.createBiquadFilter(); if (muzikBus && caliyor) muzikBus.gain.setTargetAtTime(0.0001, t, 0.10); bus.gain.setValueAtTime(0.0001, t); bus.gain.exponentialRampToValueAtTime(0.42, t + sure * 0.92); f.type = 'lowpass'; f.frequency.setValueAtTime(160, t); f.frequency.exponentialRampToValueAtTime(900, t + sure); f.connect(bus); bus.connect(ana);
    const os = [[55, 'sawtooth', 0.22], [58.3, 'sawtooth', 0.20], [82.4, 'triangle', 0.25], [110.9, 'triangle', 0.10]].map(([fr, tip, g]) => { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = tip; o.frequency.setValueAtTime(fr, t); o.frequency.linearRampToValueAtTime(fr * 1.03, t + sure); q.gain.value = g; o.connect(q).connect(f); o.start(t); return o; }); gerNod = [bus, os];
    gerSes = []; for (let i = 0; i * 0.5 < sure + 0.5; i++) gerSes.push(cal('saat', { gec: i * 0.5, g: 0.26 + 0.02 * i, pan: 0.6, hiz: i % 2 ? 0.86 : 1, oda: 0.35 })); let k = 0.25, a = 0.80; while (k < sure) { gerSes.push(cal('kalp', { gec: k, g: 0.55 + 0.35 * k / sure, oda: 0.02 })); k += a; a = max(0.46, a * 0.90); }
  }
  function gerilimDurdur(hemen) { gerilimde = false; if (!gerNod) return; const t = ctx.currentTime, [bus, os] = gerNod; gerNod = null; bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0.0001, t, hemen ? 0.01 : 0.06); os.forEach(o => o.stop(t + (hemen ? 0.06 : 0.5))); gerSes.forEach(q => { if (q.t > t) try { q.k.stop(); } catch (e) { /* bitmiş */ } }); gerSes = []; if (muzikBus && caliyor) muzikBus.gain.setTargetAtTime(0.30, t + 1.2, 0.3); }
  const sus = sn => { motor(); sustu = ctx.currentTime + sn; if (muzikBus && caliyor) { muzikBus.gain.cancelScheduledValues(ctx.currentTime); muzikBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03); muzikBus.gain.setTargetAtTime(0.30, sustu, 0.4); } };
  // yakında patlayan silahtan sonra kulak çınlar, sesler boğuklaşır
  function sagirlas(sn, guc = 1) { const t = ctx.currentTime, f = boguk.frequency; f.cancelScheduledValues(t); f.setValueAtTime(19000, t); f.exponentialRampToValueAtTime(420 + 2400 * (1 - guc), t + 0.12); f.setValueAtTime(420 + 2400 * (1 - guc), t + sn * 0.45); f.exponentialRampToValueAtTime(19000, t + sn); tampon('cin', 3, (v, sr) => { for (let i = 0; i < v.length; i++) { const q = i / sr; v[i] = (sin(2 * PI * 4120 * q) + 0.6 * sin(2 * PI * 4171 * q)) * exp(-q / 0.8) * min(1, q / 0.05); } }); const k = ctx.createBufferSource(), g = ctx.createGain(); k.buffer = depo.cin; g.gain.value = 0.045 * guc; k.connect(g).connect(ctx.destination); if (acik) k.start(t + 0.05); }

  const ses = {
    muzikBaslat, muzikDurdur, gerilimBaslat, gerilimDurdur, sus, sagirlas, cal, zil, tampon, tini, his, tikir, tus, TARIF, baglam: () => motor(), hazirla: () => motor(),
    get muzikCaliyor() { return caliyor && !gerilimde && !!ctx && ctx.currentTime >= sustu; }, get muzikAcik() { return muzikAcik; }, muzikAc(d) { muzikAcik = d; yaz('.muzik', d ? '1' : '0'); d ? muzikBaslat() : muzikDurdur(); },
    get acik() { return acik; }, ac(d) { acik = d; yaz('.ses', d ? '1' : '0'); if (ana) ana.gain.value = d ? SES : 0; },
    sec: () => cal('kagit', { g: 0.30, hiz: ar(0.9, 1.15), oda: 0.05 }),
    kartAt: (adet = 1) => { for (let i = 0; i < adet; i++) cal('kayma', { gec: 0.34 + i * 0.05, g: 0.50, hiz: ar(0.88, 1.12) }); },
    kartAc: (adet = 1) => { for (let i = 0; i < adet; i++) cal('cevir', { gec: 0.12 + i * 0.15, g: 0.60, hiz: ar(0.9, 1.1) }); },
    dagit: () => { for (let i = 0; i < 9; i++) cal('kagit', { gec: i * 0.042, g: 0.22, hiz: ar(0.8, 1.2) }); },
    tekKart: () => cal('kayma', { g: 0.30, hiz: ar(1.05, 1.35) }),
    yalanci: () => { cal('gumle', { g: 0.75, oda: 0.45 }); [[57, 0.42], [60, 0.36], [63, 0.36], [66, 0.40], [45, 0.5]].forEach(([m, g]) => { motor(); cal(tus(m), { gec: 0.02, g: g * 0.8, pan: 0.42, oda: 0.5 }); }); },
    dogruCikti: () => [72, 76, 79, 84].forEach((m, i) => { motor(); cal(tus(m), { gec: i * 0.085, g: 0.34, pan: 0.42, oda: 0.3 }); }), yalanCikti: () => [67, 64, 61, 58].forEach((m, i) => { motor(); cal(tus(m), { gec: i * 0.13, g: 0.38, pan: 0.42, oda: 0.3 }); }),
    topDon: () => cal('top', { gec: 0.95, g: 0.42, oda: 0.3 }), horoz: gec => cal('horoz', { gec: gec || 0, g: 0.65, oda: 0.35 }), gerilim: () => {}, tik: () => cal('tik', { g: 0.80, oda: 0.4 }),
    // ben: tetiği çeken bensem ya da çok yakınımdaysa kulak çınlaması güçlü olur
    bam: ben => { cal('silah', { g: 1, oda: 0.75 }); cal('gumle', { gec: 0.42, g: ben ? 0.95 : 0.6, oda: 0.3 }); sus(4.2); sagirlas(ben ? 4.5 : 2.4, ben ? 1 : 0.62); }, camKir: () => cal('cam', { gec: 0.05, g: 0.42, pan: -0.45, oda: 0.5 }), gumle: () => cal('gumle', { g: 0.6 }),
    domates: bana => { cal('firlat', { g: 0.34 }); cal('sap', { gec: 0.88, g: bana ? 0.85 : 0.45, oda: 0.2 }); }, mum: () => cal('puf', { g: 0.32 }), adim: (g, pan) => cal('adim', { g, pan, hiz: ar(0.92, 1.08), oda: 0.5 }), kapi: () => cal('gicir', { g: 0.07, oda: 0.6, hiz: ar(0.9, 1.2) }), yudum: () => { for (let i = 0; i < 3; i++) cal('yudum', { gec: i * 0.34, g: 0.4, hiz: ar(0.85, 1.05), oda: 0.1 }); },
    siraSende: () => { zil(0, 1318.5, 0.20); zil(0.11, 1760, 0.22, 0.9); }, kazandin: () => [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => { motor(); cal(tus(m), { gec: i * 0.095, g: 0.42, pan: 0.42, oda: 0.35 }); }), tikTak: () => cal('saat', { g: 0.34, pan: 0.5, oda: 0.3 }),
  };
  return ses;
};
