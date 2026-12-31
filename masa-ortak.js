// =============================================================
// SALOON OYUNLARI - ORTAK EKRAN PARÇALARI
// Yükleme çubuğu, menüde karşında oturan hayvan, gerçek hayvan portreleri, giydirme, zamanlayıcılar,
// domates kuralı (bekleme + koruma + ayar) ve görüntü kalitesi ayarı. Dört oyun da bunu kullanır.
// oyun.js'teki ui, $, guvenli, mesaj… adlarını kullanır.
// =============================================================
const Ortak = (() => {
  const $ = id => document.getElementById(id);   // bu dosya oyun.js'ten önce yüklenir
  const oku = (a, v) => { try { return localStorage.getItem(a) ?? v; } catch (e) { return v; } };
  const yaz = (a, v) => { try { localStorage.setItem(a, v); } catch (e) { /* kayıt kapalı */ } };

  // ---------- Zamanlayıcılar: oyun değişince ya da menüye dönünce hepsi silinir ----------
  const bekleyen = new Set();
  function sonra(ms, f) {
    const id = setTimeout(() => { bekleyen.delete(id); f(); }, ms);
    bekleyen.add(id);
    return id;
  }
  function zamanlariSil() {
    bekleyen.forEach(clearTimeout);
    bekleyen.clear();
  }

  // ---------- Portreler: tek resimde on hayvan (ikonlar/hayvanlar.jpg) ----------
  const SIRA = ['horoz', 'rakun', 'keci', 'kurbaga', 'akbaba', 'kunduz', 'cakal', 'at', 'ayi', 'kaplumbaga'];
  const yuz = (tur, sinif = '') => `<i class="yuz ${sinif}" style="--i:${Math.max(0, SIRA.indexOf(tur))}"></i>`;

  // ---------- Yükleme ----------
  let yukle = null, bekleyenIs = [];
  function yukleKur() {
    if (yukle) return;
    yukle = document.createElement('div');
    yukle.id = 'yukle';
    yukle.innerHTML = '<div class="yukleIc"><div class="yukleMum"><span class="alevCiz"></span></div><b>Salon hazırlanıyor…</b><div class="yukleCubuk"><i></i></div><small></small></div>';
    document.body.append(yukle);
  }
  function ilerle(u) {
    yukleKur();
    if (u < 0) {
      yukle.classList.add('hata');
      yukle.querySelector('b').textContent = '3D görüntü açılamadı';
      yukle.querySelector('small').textContent = 'Tarayıcını kapatıp yeniden aç ya da başka bir tarayıcıyla dene.';
      return;
    }
    yukle.querySelector('i').style.transform = `scaleX(${u})`;
    yukle.querySelector('small').textContent = `%${Math.round(u * 100)}`;
    if (u >= 1) {
      $('sahne').classList.add('acik');
      setTimeout(() => yukle.classList.add('bitti'), 120);
    }
  }
  // Salon hazırsa hemen, değilse yükleme bitince yap (bu arada tam ekran yükleme görünür)
  function hazirOlunca(f) {
    if (Sahne.hazir) { f(); return; }
    yukleKur();
    yukle.classList.add('tam');
    bekleyenIs = [f];   // art arda basılırsa yalnız sonuncusu
  }
  function basla() {
    yukleKur();
    ilerle(0.02);
    Sahne.baslat($('sahne'), { ilerle, camKirildi: () => Ses.camKir(), adimSesi: (g, pan) => Ses.muzikAcik && Ses.adim(g, pan), kapiSesi: () => Ses.muzikAcik && Ses.kapi() }).then(() => {
      Sahne.calan = () => Ses.muzikCaliyor;
      const L = bekleyenIs;
      bekleyenIs = [];
      L.forEach(f => f());
      menuSahnesi();
    }, () => { /* ilerle(-1) yazdı */ });
  }

  // ---------- Menü: seçilen hayvan masanın karşısında oturur ----------
  let menuImza = '';
  function menuSahnesi(yeniden) {
    if (!Sahne.hazir || $('menu').hidden) return;
    const kiyafet = typeof Giydir !== 'undefined' ? Giydir.kiyafet(ui.karakter) : {};
    const imza = ui.karakter + JSON.stringify(kiyafet);
    if (imza === menuImza && !yeniden) return;
    const baskaHayvan = yeniden || imza.split('{')[0] !== menuImza.split('{')[0];
    menuImza = imza;
    Sahne.kur([{ no: 0, karakter: ui.karakter, ad: '', koltuk: 2, kiyafet }], -1);
    if (baskaHayvan) Sofra.sonra(0.45, () => Sofra.tepki(0, 'salla', 1.8));
  }
  // Boş yere basıp sürükleyince kamera hayvanın çevresinde döner
  let cevir = null;
  ['menu', 'giydirPaneli'].forEach(id => $(id).addEventListener('pointerdown', e => {
    if (e.target.id === id || e.target.id === 'giydirOnizleme') cevir = e.clientX;
  }));
  addEventListener('pointermove', e => {
    if (cevir === null) return;
    Sofra.menuA.hedefDon -= (e.clientX - cevir) * 0.011;
    cevir = e.clientX;
  });
  ['pointerup', 'pointercancel'].forEach(o => addEventListener(o, () => { cevir = null; }));
  function giydirAc(acik) {
    $('menu').classList.toggle('giyiniyor', acik);
    Sofra.menuA.hedefYakin = acik ? 1 : 0;
    Sofra.menuA.hedefDon = 0;
    if (Sahne.hazir) Sofra.boyutla();
  }
  // Oyun açılırken: menü sahnesi unutulur, eski zamanlayıcılar silinir
  function oyunaGec() {
    zamanlariSil();
    menuImza = '';
    domatesSifirla();
  }

  // ---------- Masa levhası: dikey telefonda aşağıya, kartlarımın yanına iner (yukarısı konuşma balonlarına kalır) ----------
  const dikey = matchMedia('(max-aspect-ratio: 4/5)'), levha = $('masaKarti') || $('sonIddia');
  const levhaKoy = () => { if (!levha) return; if (dikey.matches) $('benimBilgi').before(levha); else $('menuBtn').after(levha); };
  dikey.onchange = levhaKoy;
  levhaKoy();

  // ---------- Eldeki kartların tam üstüne oturan görünmez düğmeler ----------
  function elYerlestir(kap) {
    const L = kap.children;
    for (let i = 0; i < L.length; i++) {
      const k = Sahne.elKutusu(i), s = L[i].style;
      s.visibility = k ? '' : 'hidden';
      if (!k) continue;
      s.width = `${k.w.toFixed(1)}px`;
      s.height = `${k.h.toFixed(1)}px`;
      s.transform = `translate(${(k.x - k.w / 2).toFixed(1)}px, ${(k.y - k.h / 2).toFixed(1)}px) rotate(${k.a.toFixed(3)}rad)`;
    }
  }

  // ---------- Domates: bekleme süresi, vurulanın korunması, oda sahibinin ayarı ----------
  // <html data-domates="kimAtar|ayarınSaklandığıAd|ilkAyar"> ile oyuna göre değişir
  const [KIM, DOM_ANAHTAR, DOM_ILK] = (document.documentElement.dataset.domates || 'Mumu sönen|saloon.domates|normal').split('|');
  const DOMATES = {
    sik: { ad: 'Sık', bekle: 2, koru: 0, bot: 0.14, yazi: `${KIM} 2 saniyede bir domates atabilir.` },
    normal: { ad: 'Normal', bekle: 8, koru: 6, bot: 0.08, yazi: `${KIM} 8 saniyede bir atabilir. Domates yiyene 6 saniye kimse atamaz.` },
    seyrek: { ad: 'Seyrek', bekle: 20, koru: 12, bot: 0.04, yazi: `${KIM} 20 saniyede bir atabilir. Domates yiyene 12 saniye kimse atamaz.` },
    kapali: { ad: 'Kapalı', bekle: 1e9, koru: 0, bot: 0, yazi: 'Bu oyunda domates yok.' },
  };
  let atis = {}, vurus = {}, domatesHakki = (d, ben) => !ben.canli, domatesHedefi = (d, p) => p.canli;
  const simdi = () => Date.now() / 1000;
  const kural = () => DOMATES[ui.durum?.domatesAyar] || DOMATES.normal;
  const kalanBekleme = no => Math.max(0, (atis[no] || 0) + kural().bekle - simdi());
  const kalanKoruma = no => Math.max(0, (vurus[no] || 0) + kural().koru - simdi());
  const domatesSifirla = () => { atis = {}; vurus = {}; $('domatesCubugu').dataset.imza = ''; };
  // Oda sahibi sorar: bu domates atılabilir mi? (internet gecikmesi kadar hoşgörü var)
  const domatesOlur = (no, hedef) => kural().bekle < 1e8 && kalanBekleme(no) < 0.7 && kalanKoruma(hedef) < 0.7;
  function domatesOldu(no, hedef) {
    atis[no] = vurus[hedef] = simdi();
    domatesCiz();
  }
  function domatesCiz() {
    const kap = $('domatesCubugu'), d = ui.durum, ben = d?.oyuncular[ui.benimNo];
    const gorunur = !!ben && domatesHakki(d, ben) && d.asama !== 'bitti' && kural().bekle < 1e8 && !$('oyun').hidden && !Sofra.dusuyorum;
    kap.hidden = !gorunur;
    document.documentElement.style.setProperty('--domY', gorunur ? `${kap.offsetHeight + 6}px` : '0px');   // ölüm penceresi bunun üstünde durur
    if (!gorunur) return;
    const L = d.oyuncular.filter(p => domatesHedefi(d, p) && p.no !== ui.benimNo), imza = L.map(p => p.no + p.ad).join('|');
    if (kap.dataset.imza !== imza) {
      kap.dataset.imza = imza;
      kap.innerHTML = '<span></span>' + L.map(p => `<button data-no="${p.no}">${yuz(p.karakter)} ${guvenli(p.ad)}</button>`).join('');
    }
    const b = kalanBekleme(ui.benimNo);
    kap.firstElementChild.textContent = b > 0 ? `🍅 Yeni domates: ${Math.ceil(b)} sn` : '🍅 Domates at:';
    kap.querySelectorAll('button').forEach(e => {
      const k = kalanKoruma(+e.dataset.no);
      e.disabled = b > 0 || k > 0;
      e.classList.toggle('korunuyor', k > 0);
    });
  }
  setInterval(domatesCiz, 300);
  let sonBasis = 0;
  function domatesFirlat(hedef) {
    if (Date.now() - sonBasis < 700 || kalanBekleme(ui.benimNo) > 0 || kalanKoruma(hedef) > 0) return;
    sonBasis = Date.now();
    Ag.domatesGonder(hedef);
    if (Istatistik.domatesAtildi) Istatistik.domatesAtildi().forEach(r => sonra(900, () => mesaj(`🏅 Yeni rozet: ${r.emoji} ${r.ad}`, 'iri', 3000)));
  }
  function domatesGoster(kimden, hedef) {
    const d = ui.durum;
    if (!d || !d.oyuncular[kimden] || !d.oyuncular[hedef]) return;
    const bana = hedef === ui.benimNo;
    domatesOldu(kimden, hedef);
    Sahne.domatesAt(kimden, hedef, bana);
    Ses.domates(bana);
    if (bana) sonra(900, () => mesaj(`🍅 ${d.oyuncular[kimden].ad} sana domates attı!`, '', 2000));
  }
  // Mumu sönmüş botlar ara sıra atar (tek başına oynarken ya da oda sahibiyken)
  setInterval(() => {
    const d = ui.durum;
    if (!d || d.asama === 'bitti' || $('oyun').hidden || Masa !== Motor) return;
    d.oyuncular.filter(p => p.bot && domatesHakki(d, p)).forEach(p => {
      if (Math.random() >= kural().bot) return;
      const L = d.oyuncular.filter(x => domatesHedefi(d, x) && x.no !== p.no && domatesOlur(p.no, x.no));
      if (L.length) Ag.domatesDagit(p.no, L[Math.floor(Math.random() * L.length)].no);
    });
  }, 4000);
  $('domatesCubugu').addEventListener('click', e => {
    const b = e.target.closest('button[data-no]');
    if (b && !b.disabled) domatesFirlat(+b.dataset.no);
  });

  // ---------- Ayarlar: domates sıklığı (oda sahibi seçer) ve görüntü (yalnız bu cihaz) ----------
  const domatesAyari = () => (DOMATES[oku(DOM_ANAHTAR, DOM_ILK)] ? oku(DOM_ANAHTAR, DOM_ILK) : DOM_ILK);
  const serit = (id, baslik, L) => `<div class="seritAyar" id="${id}"><b>${baslik}</b><div class="serit">${L.map(([a, ad]) => `<button type="button" data-deger="${a}">${ad}</button>`).join('')}</div><small></small></div>`;
  const KALITE = [['oto', 'Kendi seçsin'], ['dusuk', 'Hızlı'], ['orta', 'Orta'], ['yuksek', 'Güzel'], ['ultra', 'En güzel']];
  function seritCiz(id, deger, yazi, kilitli) {
    const s = $(id);
    s.querySelectorAll('button').forEach(b => { b.classList.toggle('secili', b.dataset.deger === deger); b.disabled = !!kilitli; });
    s.querySelector('small').textContent = yazi;
  }
  function domatesAyarCiz(kilitli, disaridan) {
    const a = DOMATES[disaridan] ? disaridan : domatesAyari();
    seritCiz('domatesAyar', a, DOMATES[a].yazi, kilitli);
  }
  function kaliteCiz() {
    const a = oku('saloon.grafik', 'oto');
    seritCiz('kaliteAyar', KALITE.some(k => k[0] === a) ? a : 'oto', a === 'oto' || !a ? 'Oyun takılırsa görüntüyü kendisi hafifletir.' : 'Takılırsa “Hızlı” ya da “Kendi seçsin” dene.');
  }
  $('ayarNotu').insertAdjacentHTML('beforebegin', serit('domatesAyar', '🍅 Domates', Object.entries(DOMATES).map(([a, k]) => [a, k.ad])) + serit('kaliteAyar', '🖥️ Görüntü', KALITE));
  $('domatesAyar').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    yaz(DOM_ANAHTAR, b.dataset.deger);
    domatesAyarCiz();
    Ses.sec();
    if (typeof Ag !== 'undefined') Ag.lobiGuncelle();
  });
  $('kaliteAyar').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    Ses.sec();
    if (Sahne.hazir) { Gorsel.kaliteAyarla(b.dataset.deger); Sofra.boyutla(); } else yaz('saloon.grafik', b.dataset.deger);
    kaliteCiz();
  });
  domatesAyarCiz();
  kaliteCiz();

  return {
    sonra, gec: (f, ms) => sonra(ms, f), zamanlariSil, yuz, SIRA, basla, hazirOlunca, menuSahnesi, giydirAc, oyunaGec, elYerlestir,
    domatesOlur, domatesGoster, domatesFirlat, domatesCiz, domatesAyari, domatesAyarCiz, DOMATES, set domatesHakki(f) { domatesHakki = f; }, set domatesHedefi(f) { domatesHedefi = f; },
  };
})();
