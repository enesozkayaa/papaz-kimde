// =============================================================
// Papaz Kimde - ekran: menü, elim (yem / karıştır), yanımdakinin kapalı kartları (çekme),
// ceza tablosu, mesajlar, tepkiler. Motor'dan (ya da online'da oda sahibinden) gelen olaylara göre
// sahneyi oynatır.
// =============================================================

const $ = id => document.getElementById(id);
const ANAHTAR_AD = 'papazKimde.ad';
const ANAHTAR_KARAKTER = 'papazKimde.karakter';
const kayitOku = (a, v) => { try { return localStorage.getItem(a) ?? v; } catch (e) { return v; } };
const kayitYaz = (a, v) => { try { localStorage.setItem(a, v); } catch (e) { /* yok */ } };
const guvenli = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let Masa = Motor;
const ui = {
  benimNo: 0,
  durum: null,
  karakter: kayitOku(ANAHTAR_KARAKTER, 'horoz'),
  etiketler: {},
  bakisSayac: { no: -1, sure: 0 },
  ozelBakis: {},
  sonGezin: null,      // çekerken hangi kartın üstündeyim
  dagitiliyor: false,  // kartlar dağıtılırken elimde yalnız gelenler görünür
  gorunenKart: 0,
};
const online = () => typeof Ag !== 'undefined' && Ag.mod !== 'yerel';
const kartAdi = k => `${Motor.AD[k.r] || k.r} ${k.s}`;
const PAPAZ = { r: 'K', s: '♠' };
const kartImg = (k, sinif = '') => `<img class="kartResim ${sinif}" src="${Sahne.kartResmi(k)}" alt="">`;

// ---------- Botların lafları ----------
const SOZLER = {
  cekti: ['Hmm… bu olsun.', 'Şansıma güveniyorum!', 'Gözlerin seni ele veriyor…', 'Bunu alıyorum!'],
  papazAldi: ['Ah hayır… 😱', 'Olamaz!', 'Neyse… kimse görmedi.', 'Hiç bir şey olmadı… 😅'],
  papazVerdi: ['Hehe… 😏', 'Güle güle!', 'Yolun açık olsun.'],
  kurtuldu: ['Kurtuldum! 🎉', 'Bana bu kadar!', 'Hadi kolay gelsin 😎'],
  kaybetti: ['Yine mi ben!', 'Bu papaz beni seviyor…', 'Hile var bu işte!'],
};
const sec = (liste, r) => liste[Math.floor((r ?? Math.random()) * liste.length) % liste.length];

// ---------- Menü ----------
function menuKur() {
  $('adim').value = kayitOku(ANAHTAR_AD, '');
  const kap = $('karakterler');
  Karakterler.TURLER.forEach(t => {
    const b = document.createElement('button');
    b.className = 'karakterBtn';
    b.dataset.tur = t;
    const bilgi = Karakterler.BILGI[t];
    b.innerHTML = `${Ortak.yuz(t)}<span>${bilgi.ad}</span>`;
    b.addEventListener('click', () => {
      if (b.classList.contains('alindi')) return;
      ui.karakter = t;
      kayitYaz(ANAHTAR_KARAKTER, t);
      karakterGoster();
      Ses.sec();
      if (online()) Ag.karakterSec(t);
    });
    kap.appendChild(b);
  });
  if (!Karakterler.BILGI[ui.karakter]) ui.karakter = 'horoz';
  karakterGoster();
  $('botlaBtn').addEventListener('click', botlaBasla);
}
function karakterGoster() {
  document.querySelectorAll('.karakterBtn').forEach(b => b.classList.toggle('secili', b.dataset.tur === ui.karakter));
  $('karakterAciklama').textContent = Karakterler.BILGI[ui.karakter].aciklama;
  Ortak.menuSahnesi();   // seçilen hayvan masanın karşısına oturur
}

function botlaBasla() {
  Ses.hazirla();
  Ortak.hazirOlunca(botlariOturt);   // salon hâlâ yükleniyorsa bitmesini bekler
}
function botlariOturt() {
  const ad = $('adim').value.trim() || 'Sen';
  kayitYaz(ANAHTAR_AD, $('adim').value.trim());
  const kalan = Karakterler.TURLER.filter(t => t !== ui.karakter).sort(() => Math.random() - 0.5);
  const oyuncular = [{ ad, karakter: ui.karakter, bot: false, kiyafet: Giydir.kiyafet(ui.karakter) }];
  for (let i = 0; i < 3; i++) oyuncular.push({ ad: Karakterler.BILGI[kalan[i]].ad, karakter: kalan[i], bot: true });
  ui.son = oyuncular;
  ui.sonAyar = Giydir.motorAyari();
  Masa = Motor;
  Motor.yeni(oyuncular, olayGeldi, ui.sonAyar);
  oyunEkraniniKur(Motor.gorunum(0), 0);
}

function oyunEkraniniKur(d, benimNo) {
  Ortak.oyunaGec();
  ui.benimNo = benimNo;
  ui.durum = d;
  ui.dagitiliyor = false;
  ui.sonGezin = null;
  Masa = online() && Ag.mod === 'misafir' ? Uzak : Motor;
  $('menu').hidden = true;
  $('oyun').hidden = false;
  $('sonEkran').hidden = true;
  $('acilan').hidden = true;
  sahneyiKur();
  etiketleriKur();
  ciz();
  Ses.muzikBaslat();
  const des = Motor.DESTELER[d.ayar.deste];
  if (d.elNo < 2) mesaj(`🃏 ${des.ad} deste · ${d.ayar.el} el · Papaz elinde kalana 1 ceza`, '', 2800);
}
// 3D sahneyi son duruma göre kur. Salon hâlâ yükleniyorsa (odaya yeni giren) yükleme bitince kurulur.
function sahneyiKur() {
  if (!Sahne.hazir) {
    Ortak.hazirOlunca(() => {
      if ($('oyun').hidden) return;
      sahneyiKur();
      ciz();
    });
    return;
  }
  const d = ui.durum;
  ui.dagitiliyor = false;
  Sahne.kur(d.oyuncular, ui.benimNo, d.ayar.deste);
  Sahne.saat(gununSaati(d), true);
  Sahne.durumUygula(d);
}
// Eller ilerledikçe akşam olur; son el gece oynanır
const gununSaati = d => Math.min(1, Math.max(0, d.elNo - 1) / Math.max(1, d.ayar.el - 1));

function menuyeDon() {
  if (online()) {
    Ag.ayril();
    return;
  }
  Motor.temizle();
  Ortak.oyunaGec();
  Ses.gerilimDurdur(true);
  $('oyun').hidden = true;
  $('menu').hidden = false;
  Ortak.menuSahnesi(true);
}

// ---------- Olaylar ----------
const adi = no => ui.durum.oyuncular[no]?.ad ?? '';

function olayGeldi(tip, v, d) {
  ui.durum = d || Motor.gorunum(ui.benimNo);
  d = ui.durum;
  const p = no => d.oyuncular[no];
  if (tip === 'el') {
    Sahne.saat(gununSaati(d));
    $('acilan').hidden = true;
    ui.dagitiliyor = Sahne.hazir;
    ui.gorunenKart = 0;
    if (v.elNo > 1) mesaj(`${v.elNo}. EL${v.elNo === d.ayar.el ? ' · SON EL' : ''}`, 'iri orta', 1600);
    const top = v.sayilar.reduce((a, b) => a + b, 0);
    Ses.dagitim(top, Math.min(0.062, 1.12 / top), 0.86);
    Sahne.dagit({
      sayilar: v.sayilar,
      bas: v.bas ?? d.sira,
      kartGeldi: n => { ui.gorunenKart = n; elimCiz(); },
      bitti: () => {
        if (!ui.dagitiliyor) return;
        ui.dagitiliyor = false;
        elimCiz();
        Sahne.kartSayilari(ui.durum.oyuncular);
      },
    });
  } else if (tip === 'ciftAtti') {
    Sahne.ciftAt(v.no, v.ciftler);
    Ses.kartAt(Math.min(6, v.ciftler.length * 2));
    if (v.no === ui.benimNo) mesaj(`✨ ${v.ciftler.length} çift attın: ${v.ciftler.map(c => Motor.AD[c[0].r] || c[0].r).join(', ')}`, '', 1800);
  } else if (tip === 'sira') {
    ui.sonGezin = null;
    Sahne.siraBaslat(v.no, v.hedef);
    if (v.no === ui.benimNo) Ses.siraSende();
    else if (v.hedef === ui.benimNo) mesaj(`😬 ${adi(v.no)} senden kart çekecek`, '', 1500);
    bakislar();
  } else if (tip === 'gezindi') {
    gezinGoster(v.no, v.hedef, v.i);   // bot bir kartın üstünde geziniyor
  } else if (tip === 'cekti') {
    ui.sonGezin = null;
    Sahne.kartCek(v);
    Ses.kartCek(v.no === ui.benimNo ? 0.1 : v.hedef === ui.benimNo ? -0.1 : 0.3);
    // Kartı sadece çeken ve çekilen görür
    if (v.no === ui.benimNo && v.kart) {
      if (v.papaz) {
        Ortak.sonra(740, () => {
          Ses.kahkaha();
          mesaj('😱 PAPAZI ÇEKTİN!', 'iri kirmizi', 2300);
        });
      } else Ortak.sonra(560, () => mesaj(`🃏 ${kartAdi(v.kart)} çektin`, '', 1500));
    } else if (v.hedef === ui.benimNo && v.kart) {
      if (v.papaz) {
        Ortak.sonra(300, () => Ses.dogruCikti());
        mesaj(`😎 ${adi(v.no)} papazı senden aldı!`, 'iri', 2400);
      } else mesaj(`${adi(v.no)} senden ${kartAdi(v.kart)} aldı`, '', 1600);
    }
    if (p(v.no).bot && v.r < 0.45) Ortak.sonra(500, () => balon(v.no, sec(SOZLER.cekti, v.r * 2)));
    // Botun tepkisi: papaz aldıysa (çoğu zaman) belli eder
    if (Masa === Motor && p(v.no).bot) {
      Ortak.sonra(1050, () => {
        if (v.papaz && Math.random() < 0.65) Ag.ifadeDagit(v.no, 'ter');
        else if (Math.random() < 0.25) Ag.ifadeDagit(v.no, 'mutlu');
      });
    }
  } else if (tip === 'karistirdi') {
    Ses.karistirma();
    if (v.no !== ui.benimNo) balon(v.no, '🔀 Karıştırıyorum…');
    Sahne.karistir(v.no);
  } else if (tip === 'yem') {
    if (v.no !== ui.benimNo) Ses.gezin();
    if (v.no !== ui.benimNo && v.i !== null) balon(v.no, '👀 Hadi, şunu al…');
  } else if (tip === 'kurtuldu') {
    Sahne.tepki(v.no, 'gul', 1.6);
    Ses.dogruCikti();
    if (v.no === ui.benimNo) mesaj(`🎉 Kartların bitti, bu eli kurtardın! (${v.sira}. bitiren)`, 'iri', 2400);
    else balon(v.no, sec(SOZLER.kurtuldu, Math.random()));
  } else if (tip === 'elSonu' && v.kaybeden !== null) {
    // Papaz kaybedenin elinden fırlar, kahkaha atar, suratına iner; sonra ceza levhası açılır
    const kim = v.kaybeden === ui.benimNo ? 'Papazla sen kaldın' : `${guvenli(adi(v.kaybeden))} papazla kaldı`;
    mesaj(v.kaybeden === ui.benimNo ? 'Papazla SEN kaldın!' : `${adi(v.kaybeden)} papazla kaldı!`, 'iri kirmizi orta', 1900);
    Ses.yalanCikti();
    Ses.kahkaha(1, 0.5);
    d.oyuncular.forEach(x => x.bot && Sahne.bak(x.no, x.no === v.kaybeden ? 'masa' : v.kaybeden));
    Sahne.papazGoster(v.kaybeden, p(v.kaybeden).ceza, () => {
      Ses.saplak(v.kaybeden === ui.benimNo);
      d.oyuncular.forEach(x => x.no !== v.kaybeden && Math.random() < 0.75 && Ortak.sonra(300 + Math.random() * 400, () => Sahne.tepki(x.no, 'gul', 1.8)));
      if (p(v.kaybeden).bot) Ortak.sonra(1300, () => balon(v.kaybeden, sec(SOZLER.kaybetti, v.r)));
    });
    Ortak.sonra(2500, () => {
      $('acilan').innerHTML = `<div class="papazGoster">${kartImg(PAPAZ, 'iriKart')}<div><h3>${kim}: +1 ceza</h3>`
        + `<div class="cezalar">${d.oyuncular.map(x => `<span class="${x.no === v.kaybeden ? 'yeni' : ''}">${Ortak.yuz(x.karakter)}${guvenli(x.no === ui.benimNo ? 'Sen' : x.ad)} <b>${x.ceza}</b></span>`).join('')}</div>`
        + `<small>${v.sonEl ? 'Son eldi!' : `${v.elNo + 1}. el başlıyor…`}</small></div></div>`;
      $('acilan').hidden = false;
    });
  } else if (tip === 'bitti') {
    $('acilan').hidden = true;
    v.kazananlar.forEach(no => { Sahne.tacTak(no); Sahne.tepki(no, 'gul', 3); });
    Sahne.odak(v.kazananlar[0], 0.6);
    Ses.tacIn();
    Ortak.sonra(2300, () => sonuGoster(v.kazananlar, v.istat));
  }
  ciz();
}

// Botların bakışları: sıradakine bakarlar, sıradaki bot kartlarına bakar.
// Ben bir bota bir süre bakarsam o da bana bakar. (İnsan oyuncuların kafası kendi ekranlarından gelir.)
function bakislar() {
  const d = ui.durum;
  if (!d || !['oyun', 'cekildi'].includes(d.asama)) return;
  const simdi = performance.now();
  d.oyuncular.forEach(p => {
    if (!p.bot || !p.kartSayisi) return;
    if (ui.ozelBakis[p.no] > simdi) Sahne.bak(p.no, ui.benimNo);
    else if (p.no === d.sira) Sahne.bak(p.no, d.hedef);
    else if (p.no === d.hedef) Sahne.bak(p.no, Math.random() < 0.5 ? 'kart' : d.sira);
    else Sahne.bak(p.no, d.sira);
  });
}
setInterval(() => {
  if ($('oyun').hidden || !ui.durum) return;
  const no = Sahne.baktigim();
  const p = ui.durum.oyuncular[no];
  if (no === ui.bakisSayac.no && no >= 0 && p?.bot) {
    ui.bakisSayac.sure += 0.3;
    if (ui.bakisSayac.sure > 1 && !(ui.ozelBakis[no] > performance.now())) {
      ui.ozelBakis[no] = performance.now() + 2000;
      Sahne.bak(no, ui.benimNo);
      Sahne.ifade(no, Math.random() < 0.5 ? 'supheli' : 'kizgin', 2);
      if (Math.random() < 0.35) Sahne.tepki(no, Math.random() < 0.5 ? 'dusun' : 'gul', 1.2);
    }
  } else ui.bakisSayac = { no, sure: 0 };
  bakislar();
}, 300);
// Kendi bakışımı (kafamın yönünü) odadakilere yolla
setInterval(() => {
  if (online() && !$('oyun').hidden) Ag.bakisGonder(Sahne.bakis.yaw, Sahne.bakis.pitch);
}, 150);


// ---------- Çizim ----------
function ciz() {
  const d = ui.durum;
  if (!d) return;
  const des = Motor.DESTELER[d.ayar.deste];
  const ben = d.oyuncular[ui.benimNo];
  $('masaKarti').innerHTML = `${kartImg(PAPAZ)}<div><b>${Math.max(1, d.elNo)}. el / ${d.ayar.el}</b><small>${des.ad} deste · Cezan: ${ben.ceza}</small></div>`;
  Sahne.kartSayilari(d.oyuncular, elBitti(d));
  d.oyuncular.forEach(p => {
    const e = ui.etiketler[p.no];
    if (!e) return;
    e.el.classList.toggle('sirada', d.asama === 'oyun' && d.sira === p.no);
    e.el.classList.toggle('hedefte', d.asama === 'oyun' && d.hedef === p.no);
    const ses = online() && Ag.sesteMi(p.no) ? ' 🎙️' : '';
    const bot = p.yedekBot ? ' · 🤖' : '';
    e.bilgi.textContent = p.bitirdi ? `✅ kurtuldu · ⚠️ ${p.ceza}${ses}` : `🃏 ${p.kartSayisi} · ⚠️ ${p.ceza} ceza${bot}${ses}`;
    e.gen = 0;
  });
  const gecerli = no => Number.isInteger(no) && no >= 0 && d.oyuncular[no];
  const sirada = d.asama === 'oyun' && d.sira === ui.benimNo && gecerli(d.hedef);
  const hedefim = d.asama === 'oyun' && d.hedef === ui.benimNo && gecerli(d.sira);
  $('benimBilgi').classList.toggle('sirada', !!sirada);
  $('benimBilgi').innerHTML = `${Ortak.yuz(ben.karakter)}<span><b>${guvenli(ben.ad)}</b> · ⚠️ ${ben.ceza} ceza${sirada ? ' · <b class="sira">Sıra sende!</b>' : ''}`
    + `<small>${ben.bitirdi ? '✅ Bu eli kurtardın' : sirada ? `${guvenli(adi(d.hedef))} elinden bir kart çek` : hedefim ? 'Kartına dokun: yem olur, yukarı kalkar' : 'Çiftler kendiliğinden atılır'}</small></span>`;
  elimCiz();
  cekmePaneliCiz(!!sirada);
  Ortak.domatesCiz();
  duzenle();
}
// Dik telefonda elim alttaki levhaların üstünde dursun
function duzenle() {
  if (!$('oyun').hidden) Sahne.ekranDuzeni(null, innerWidth / innerHeight < 0.8 ? Math.max(0.5, 1 - 276 / innerHeight) : null);
}
addEventListener('resize', () => setTimeout(duzenle, 60));

// Benim elim: kartlarım 3D sahnede elimde durur; tam üstlerine görünmez düğmeler oturur.
// Bir karta dokununca yem olur (yukarı kalkar, herkes görür).
const elBitti = d => ['elSonu', 'bitti'].includes(d.asama);   // papaz elden fırladı: eller boş
function elimCiz() {
  const d = ui.durum, ben = d?.oyuncular[ui.benimNo], kap = $('el');
  if (!ben) return;
  const el = elBitti(d) ? [] : ui.dagitiliyor ? (ben.el || []).slice(0, ui.gorunenKart) : ben.el || [];
  Sahne.elimAyarla(el, new Set(ben.yem !== null && el[ben.yem] ? [el[ben.yem].id] : []));
  if (kap.children.length !== el.length) kap.innerHTML = el.map((k, i) => `<button class="elKart" data-i="${i}"></button>`).join('');
  [...kap.children].forEach((b, i) => {
    b.setAttribute('aria-label', kartAdi(el[i]));
    b.setAttribute('aria-pressed', ben.yem === i);
  });
  $('karistirBtn').hidden = el.length < 2 || !['oyun', 'cekildi'].includes(d.asama) || (d.sira === ui.benimNo && d.asama === 'oyun');
}
$('el').addEventListener('click', e => {
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  Ses.sec();
  Masa.yemYap(ui.benimNo, +b.dataset.i);
});
$('karistirBtn').addEventListener('click', () => Masa.karistirEl(ui.benimNo));

// ---------- Sıra bende: yanımdaki yelpazesini bana uzatır ----------
// Kartların üstünde gezinince o kart hafifçe kalkar, sahibi (ve herkes) görür; bot ise yüzüyle belli eder.
// Fareyle tıklayınca, telefonda parmağı kaldırınca parmağın altındaki kart çekilir.
function cekmePaneliCiz(sirada) {
  const d = ui.durum, pan = $('cekmePaneli'), kap = $('cekmeKartlar');
  pan.hidden = !sirada;
  $('oyun').classList.toggle('sirabende', sirada);
  if (!sirada) { basili = false; return; }
  const h = d.oyuncular[d.hedef], n = h.kartSayisi;
  $('cekmeYazi').innerHTML = `${Ortak.yuz(h.karakter)}<span><b>${guvenli(h.ad)}</b> elinden bir kart çek<small>Kartların üstünde gezin, yüzüne dikkat et 👀</small></span>`;
  // bana en yakın duran kart (0. kart) en üstte olsun diye tersten dizilir
  if (kap.children.length !== n) kap.innerHTML = [...Array(n)].map((_, i) => `<button class="kapali" data-i="${n - 1 - i}" aria-label="${n - i}. kart"></button>`).join('');
}
function cekmeYerlestir() {
  if ($('cekmePaneli').hidden) return;
  for (const b of $('cekmeKartlar').children) {
    const k = Sahne.hedefKutusu(+b.dataset.i), s = b.style;
    s.visibility = k ? '' : 'hidden';
    if (!k) continue;
    s.width = `${k.w.toFixed(1)}px`;
    s.height = `${k.h.toFixed(1)}px`;
    s.transform = `translate(${(k.x - k.w / 2).toFixed(1)}px, ${(k.y - k.h / 2).toFixed(1)}px) rotate(${k.a.toFixed(3)}rad)`;
  }
}
let basili = false;
const alttakiKart = e => {
  const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('#cekmeKartlar button');
  return b ? +b.dataset.i : -1;
};
function uzerinde(i) {
  const d = ui.durum;
  if (ui.sonGezin === i || !d || d.asama !== 'oyun' || d.sira !== ui.benimNo) return;
  ui.sonGezin = i;
  Sahne.gezin(d.hedef, i);
  if (i < 0) return;
  Ses.gezin();
  Ag.gezinGonder(i);
}
$('cekmeKartlar').addEventListener('pointerdown', e => {
  basili = true;
  try { e.target.releasePointerCapture(e.pointerId); } catch (x) { /* yakalanmamış */ }
  uzerinde(alttakiKart(e));
});
addEventListener('pointermove', e => {
  if (!$('cekmePaneli').hidden && (basili || e.pointerType === 'mouse')) uzerinde(alttakiKart(e));
});
addEventListener('pointerup', e => {
  if (!basili) return;
  basili = false;
  const i = alttakiKart(e);
  if (i < 0) { uzerinde(-1); return; }
  uzerinde(i);
  Masa.cek(ui.benimNo, i);
});
addEventListener('pointercancel', () => { basili = false; uzerinde(-1); });
$('cekmeKartlar').addEventListener('click', e => {      // klavyeyle seçen
  const b = e.target.closest('button[data-i]');
  if (b && e.detail === 0) Masa.cek(ui.benimNo, +b.dataset.i);
});

// Birisi bir kartın üstünde geziniyor (online ya da bot)
function gezinGoster(no, hedef, i) {
  if (!ui.durum || ui.durum.sira !== no || no === ui.benimNo) return;
  Sahne.gezin(hedef, i);
  Ses.gezin();
}

// Bu el kartları biten, oda sahibi açtıysa hâlâ oynayanlara domates atabilir
Ortak.domatesHakki = (d, p) => !!p.bitirdi && ['oyun', 'cekildi'].includes(d.asama);
Ortak.domatesHedefi = (d, p) => !p.bitirdi;
const domatesGoster = Ortak.domatesGoster;

// Ceza tablosu
function tabloCiz() {
  const d = ui.durum;
  if (!d) return;
  $('tabloIcerik').innerHTML = `<table><tr><th>El</th>${d.oyuncular.map(p => `<th>${Ortak.yuz(p.karakter)}<br><small>${guvenli(p.no === ui.benimNo ? 'Sen' : p.ad)}</small></th>`).join('')}</tr>`
    + (d.gecmis || []).map((k, i) => `<tr><td>${i + 1}</td>${d.oyuncular.map(p => `<td>${p.no === k ? '🃏 +1' : '–'}</td>`).join('')}</tr>`).join('')
    + `<tr class="toplam"><td>Ceza</td>${d.oyuncular.map(p => `<td>${p.ceza}</td>`).join('')}</tr></table>`;
}
$('puanBtn').addEventListener('click', () => {
  tabloCiz();
  $('tabloPaneli').hidden = false;
});
$('tabloKapat').addEventListener('click', () => ($('tabloPaneli').hidden = true));

function etiketleriKur() {
  const kap = $('etiketler');
  kap.innerHTML = '';
  ui.etiketler = {};
  ui.durum.oyuncular.forEach(p => {
    if (p.no === ui.benimNo) return;
    const el = document.createElement('div');
    el.className = 'etiket';
    el.innerHTML = `<div class="balon"></div><div class="kutu"><div class="ad">${Ortak.yuz(p.karakter)}${guvenli(p.ad)}</div><div class="bilgi"></div></div>`;
    kap.appendChild(el);
    ui.etiketler[p.no] = { el, bilgi: el.querySelector('.bilgi'), balon: el.querySelector('.balon') };
  });
  Sahne.etiketGuncelle = () => {
    Ortak.elYerlestir($('el'));
    cekmeYerlestir();
    for (const no in ui.etiketler) {
      const e = ui.etiketler[no];
      const k = Sahne.ekranKonumu(+no);
      e.el.style.display = k ? '' : 'none';
      if (!k) continue;
      e.gen ||= e.el.offsetWidth;   // levha ekranın kenarından taşmasın
      e.x = Math.max(e.gen / 2 + 5, Math.min(innerWidth - e.gen / 2 - 5, k.x));
      const disarida = Math.max(-k.x, k.x - innerWidth);   // başı görünmeyenin levhası solar (konuşuyorsa kalır)
      e.el.style.opacity = e.balon.className === 'balon' ? Math.max(0, Math.min(1, 1 - disarida / 30)) : 1;
      e.el.style.transform = `translate(${e.x}px, ${Math.max(k.y, innerHeight < 480 ? 84 : 118)}px) translate(-50%, -100%)`;
      if (e.yari) {   // konuşma balonu da ekranın içinde kalsın
        const kay = Math.round(Math.max(e.yari, Math.min(innerWidth - e.yari, e.x)) - e.x);
        if (kay !== e.kay) e.balon.style.setProperty('--kay', `${(e.kay = kay)}px`);
      }
    }
  };
}

function balon(no, yazi, kirmizi, sohbet) {
  if (no === ui.benimNo) {
    mesaj(`Sen: “${yazi}”`, kirmizi ? 'kirmizi' : '', sohbet ? 2500 : 1400);
    return;
  }
  const e = ui.etiketler[no];
  if (!e) return;
  e.balon.textContent = yazi;
  e.balon.className = 'balon goster' + (kirmizi ? ' kirmizi' : '');
  e.yari = e.balon.offsetWidth / 2 + 6;
  if (ui.durum?.oyuncular[no]?.bot) Sahne.konus(no, Math.min(2, 0.4 + yazi.length * 0.05));
  clearTimeout(e.zaman);
  e.zaman = setTimeout(() => (e.balon.className = 'balon'), sohbet ? 3500 : 2200);
}

const TEPKI_HAREKET = { '😂': 'gul', '😡': 'bagir', '😱': 'zipla', '🤠': 'salla', '👍': 'salla', '🤥': 'dusun' };
function tepkiGoster(no, e) {
  if (!ui.durum || !Object.keys(TEPKI_HAREKET).includes(e)) return;
  if (no === ui.benimNo) {
    mesaj(`Sen: ${e}`, 'iri', 1200);
    return;
  }
  balon(no, e);
  Sahne.tepki(no, TEPKI_HAREKET[e], 1.4);
}
// Botun yüz ifadesi (gezinmeye tepki): oda sahibinden gelir
function ifadeGoster(no, tur) {
  if (tur === 'ter') {
    Sahne.terle(no, 1.2);
    Sahne.ifade(no, 'korkmus', 1.6);
  } else Sahne.ifade(no, tur, 1.6);
}

let mesajZamani = null;
function mesaj(yazi, sinif = '', sure = 2000) {
  const m = $('mesaj');
  m.textContent = yazi;
  m.className = 'goster ' + sinif;
  clearTimeout(mesajZamani);
  mesajZamani = setTimeout(() => (m.className = sinif), sure);
}

function sonuGoster(kazananlar, istat) {
  const d = ui.durum;
  $('acilan').hidden = true;
  $('sonEkran').hidden = false;
  if (istat) {
    const oduller = Istatistik.oduller(istat);
    $('oduller').innerHTML = oduller.map(o => `<div class="odul"><span>${o.emoji}</span><div><b>${o.ad}: ${guvenli(o.kim)}</b><small>${o.aciklama}</small></div></div>`).join('');
    const yeni = Istatistik.oyunBitti(istat.find(p => p.no === ui.benimNo), kazananlar.includes(ui.benimNo));
    $('yeniRozet').innerHTML = yeni.map(r => `<div class="rozet var"><span>${r.emoji}</span><b>Yeni rozet: ${r.ad}</b><small>${r.aciklama}</small></div>`).join('');
  }
  const misafir = online() && Ag.mod === 'misafir';
  $('tekrarBtn').hidden = misafir;
  $('sonBekle').hidden = !misafir;
  const sirali = [...d.oyuncular].sort((a, b) => a.ceza - b.ceza);
  $('sonYazi').innerHTML = sirali.map((p, i) => `<span class="sirali">${i + 1}. ${Ortak.yuz(p.karakter)} ${guvenli(p.no === ui.benimNo ? 'Sen' : p.ad)}: ${p.ceza} ceza</span>`).join('');
  if (kazananlar.includes(ui.benimNo)) {
    Ses.kazandin();
    $('sonBaslik').textContent = kazananlar.length > 1 ? '🏆 Berabere kazandın!' : '🏆 Kazandın!';
  } else {
    $('sonBaslik').innerHTML = `🏆 ${kazananlar.map(no => `${Ortak.yuz(d.oyuncular[no].karakter)} ${guvenli(d.oyuncular[no].ad)}`).join(', ')} kazandı`;
  }
}

// Süre çubuğu (sıra bende iken)
setInterval(() => {
  const d = ui.durum;
  const c = $('sureCubugu').firstElementChild;
  if (!d || d.asama !== 'oyun' || d.sira !== ui.benimNo) { c.style.width = '0'; return; }
  const kalan = Math.max(0, (d.bitis - Date.now()) / (Motor.SURE * 1000));
  c.style.width = `${kalan * 100}%`;
  if (kalan < 0.2 && Math.round(Date.now() / 250) % 4 === 0) Ses.tikTak();
}, 250);

// ---------- Düğmeler ----------
$('menuBtn').addEventListener('click', () => {
  const soru = online() ? (Ag.mod === 'ev' ? 'Odayı kapatıp ana menüye dönülsün mü? (Arkadaşlarının oyunu da biter)' : 'Odadan çıkılsın mı? (Yerine bot oynar, aynı adla geri girebilirsin)') : 'Oyundan çıkıp ana menüye dönülsün mü?';
  if ((!Motor.aktif && !online()) || confirm(soru)) menuyeDon();
});
$('sonMenuBtn').addEventListener('click', menuyeDon);
$('tekrarBtn').addEventListener('click', () => {
  if (online()) Ag.oyunuBaslat();
  else {
    Motor.yeni(ui.son, olayGeldi, ui.sonAyar);
    oyunEkraniniKur(Motor.gorunum(0), 0);
  }
});
document.querySelectorAll('#tepkiler button').forEach(b => b.addEventListener('click', () => {
  Ses.sec();
  Ag.tepkiGonder(b.textContent);
}));
function sesDugmesi() {
  $('sesBtn').textContent = Ses.acik ? '🔊' : '🔇';
  $('muzikBtn').classList.toggle('kapali', !Ses.muzikAcik);
}
$('sesBtn').addEventListener('click', () => { Ses.ac(!Ses.acik); sesDugmesi(); });
$('muzikBtn').addEventListener('click', () => { Ses.muzikAc(!Ses.muzikAcik); sesDugmesi(); });
sesDugmesi();

menuKur();
Ortak.basla();
// Menüdeki simge: gülen maça papazı (salon yüklenince)
Ortak.hazirOlunca(() => { document.querySelector('.baslikPapaz').innerHTML = kartImg(PAPAZ); });
