// =============================================================
// Papaz Kimde - karakter giydirme ve ayarlar
// Giydir: her karakter için şapka / gömlek / yelek rengi ve bir aksesuar seçilir (bu cihazda saklanır).
// Karakter giyinirken karşında oturur, sürükleyince çevresinde dönersin. Online oyunda seçtiğin kıyafet herkeste görünür.
// Ayarlar: özel kartlar var mı, varsa hangileri (oda sahibinin ayarı geçerli).
// =============================================================

const Giydir = (() => {
  const ANAHTAR = 'papazKimde.kiyafet.';
  let aktifTur = null;

  function kiyafet(tur) {
    try {
      const k = JSON.parse(localStorage.getItem(ANAHTAR + tur));
      if (k && typeof k === 'object') return k;
    } catch (e) { /* yok */ }
    return {};
  }
  function kaydet(tur, k) {
    try { localStorage.setItem(ANAHTAR + tur, JSON.stringify(k)); } catch (e) { /* yok */ }
  }

  // Önizleme ayrı bir pencere değil: menüde karşında oturan hayvanın kendisi giyinir (masa-ortak.js)
  const modeliYenile = () => Ortak.menuSahnesi();

  function paneliCiz() {
    const k = kiyafet(aktifTur);
    const bilgi = Karakterler.BILGI[aktifTur];
    $('giydirBaslik').innerHTML = `${Ortak.yuz(aktifTur)} ${bilgi.ad}`;
    const satir = (anahtar, ad) => `<div class="giySatir"><span>${ad}</span><div>`
      + Karakterler.RENKLER[anahtar].map(r => `<button class="renk${k[anahtar] === r ? ' secili' : ''}" style="background:${r}" data-anahtar="${anahtar}" data-deger="${r}"></button>`).join('')
      + '</div></div>';
    $('giydirSecenekler').innerHTML = satir('sapka', 'Şapka') + satir('gomlek', 'Gömlek') + satir('yelek', 'Yelek')
      + `<div class="giySatir"><span>Aksesuar</span><div>${Object.entries(Karakterler.AKSESUARLAR).map(([a, ad]) =>
        `<button class="aks${(k.aksesuar || 'yok') === a ? ' secili' : ''}" data-anahtar="aksesuar" data-deger="${a}">${ad}</button>`).join('')}</div></div>`;
  }

  function ac(tur) {
    aktifTur = tur;
    $('giydirPaneli').hidden = false;
    Ortak.giydirAc(true);
    paneliCiz();
  }

  $('giydirSecenekler').addEventListener('click', e => {
    const b = e.target.closest('button[data-anahtar]');
    if (!b) return;
    const k = kiyafet(aktifTur);
    k[b.dataset.anahtar] = b.dataset.deger;
    kaydet(aktifTur, k);
    Ses.sec();
    modeliYenile();
    paneliCiz();
    degisti();
  });
  $('giydirSifirla').addEventListener('click', () => {
    kaydet(aktifTur, {});
    modeliYenile();
    paneliCiz();
    degisti();
  });
  $('giydirKapat').addEventListener('click', () => { $('giydirPaneli').hidden = true; Ortak.giydirAc(false); });
  $('giydirBtn').addEventListener('click', () => ac(ui.karakter));

  // Odadaysak yeni kıyafeti oda sahibine bildir
  function degisti() {
    if (typeof Ag !== 'undefined' && Ag.mod !== 'yerel' && aktifTur === ui.karakter) Ag.karakterSec(ui.karakter);
  }

  // ---------- Oyun ayarları: deste büyüklüğü ve el sayısı (oda sahibinin ayarı geçerli) ----------
  const AYAR_ANAHTAR = 'papazKimde.ayar';
  function ayar() {
    let a = null;
    try { a = JSON.parse(localStorage.getItem(AYAR_ANAHTAR)); } catch (e) { /* yok */ }
    return { deste: ['kisa', 'orta', 'tam'].includes(a?.deste) ? a.deste : 'kisa', el: [3, 5, 7].includes(+a?.el) ? +a.el : 5 };
  }
  const motorAyari = () => ({ ...ayar(), domates: Ortak.domatesAyari() });
  function ayarlariCiz(kilitli, disaridan) {
    const a = disaridan || ayar();
    document.querySelectorAll('input[name="deste"]').forEach(r => { r.checked = r.value === a.deste; r.disabled = !!kilitli; });
    document.querySelectorAll('input[name="elSayisi"]').forEach(r => { r.checked = +r.value === +a.el; r.disabled = !!kilitli; });
    Ortak.domatesAyarCiz(kilitli, disaridan?.domates);
    $('ayarNotu').textContent = kilitli ? 'Ayarları oda sahibi seçer.' : '';
  }
  document.querySelectorAll('input[name="deste"], input[name="elSayisi"]').forEach(el => el.addEventListener('change', () => {
    const deste = document.querySelector('input[name="deste"]:checked')?.value || 'kisa';
    const el = +(document.querySelector('input[name="elSayisi"]:checked')?.value || 5);
    try { localStorage.setItem(AYAR_ANAHTAR, JSON.stringify({ deste, el })); } catch (e) { /* yok */ }
    Ses.sec();
    if (typeof Ag !== 'undefined') Ag.lobiGuncelle();
  }));
  ayarlariCiz();

  return { kiyafet, ac, motorAyari, ayarlariCiz };
})();
