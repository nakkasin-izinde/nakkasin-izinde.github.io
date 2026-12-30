// İki gezinti biçimi: anahtarla (kapılar sırayla açılır) ve serbest (hepsi açık).
// Her iki biçimde de etkinlik bitince anahtar kazanılır, sıradaki kapı ışıkla açılır;
// tek fark, anahtarla gezide kilitli kapıdan içeri girilemez.
import audio from './audio.js';

const SIRA = ['girizgah', 'hareketli', 'sahneler', 'kartlar', 'atolye', 'gezinti'];
const AD = { girizgah: 'Girizgâh', hareketli: 'Canlı Nakış', sahneler: 'Nakış Rehberi', kartlar: 'Kavram Sandığı', atolye: 'Nakkaş Sensin', gezinti: '3B Oyun' };
const GOREV = {
  girizgah: 'Beş yaprağı oku, sonda resmi aç',
  hareketli: 'Bir videoyu sonuna kadar izle',
  sahneler: 'Beş minyatürün sayfasını da aç',
  kartlar: 'Altı kavram kartını çevir',
  atolye: 'Sahneni kur, yorum adımına gel',
  gezinti: 'Ejderhayı ney ezgisiyle sakinleştir, ışıktan geçip eve dön',
};
// Hikâye: ziyaretçi Levnî'nin sayfasına düşmüştür; her kapı bir şey öğretir ve bir anahtar verir,
// altıncı kapının sonunda sayfadan çıkılır.
export const HIKAYE = {
  girizgah: { no: 'Birinci kapı', yer: 'Kitabın ilk yaprağı', anahtar: 'Artık hangi kitabın içinde olduğunu biliyorsun. Sayfa seni fark etti; ikinci kapı Haliç kıyısına açılıyor.' },
  hareketli: { no: 'İkinci kapı', yer: 'Haliç kıyısı', anahtar: 'Haliç’in sesi artık yabancı değil. Üçüncü kapı sarayın merdivenine açılıyor.' },
  sahneler: { no: 'Üçüncü kapı', yer: 'Sarayın merdiveni', anahtar: 'Sayfayı okumayı öğrendin. Mumlar sönüyor, gece çöküyor; dördüncü kapı yıldızlara açılıyor.' },
  kartlar: { no: 'Dördüncü kapı', yer: 'Yıldızlı gece', anahtar: 'Bu dünyanın kelimeleri artık sende. Beşinci kapının ardında nakkaşın boş masası bekliyor.' },
  atolye: { no: 'Beşinci kapı', yer: 'Nakkaşhane', anahtar: 'Kendi sahneni çizdin ve sayfa seni tanıdı. Son kapı minyatürün içine, çıkışa açılıyor.' },
  gezinti: { no: 'Altıncı kapı', yer: 'Minyatürün içi', anahtar: 'Ejderha ezginle sakinleşti, sayfanın kenarı aralandı ve ışıktan geçtin.' },
};
const DEFTER = [
  'Sayfanın içindesin. Kapılar kilitli.',
  'Bir anahtar. Sayfa seni fark etti.',
  'İki anahtar. Şenliğin sesi yakında.',
  'Üç anahtar. Gece yaklaşıyor.',
  'Dört anahtar. Bu dünyanın kelimeleri sende.',
  'Beş anahtar. Son kapı aralandı.',
  'Altı anahtar. Eve döndün.',
];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let mod = store.get('ni-mod') === 'serbest' ? 'serbest' : 'kilit';
let kazanilan = new Set();
try { (JSON.parse(store.get('ni-anahtar') || '[]') || []).forEach(a => SIRA.includes(a) && kazanilan.add(a)); } catch (e) {}
const ilerleme = {};
let bekleyen = null; // kapılara dönünce açılacak kapı

export const sira = SIRA;
export function modu() { return mod; }
export function acikMi(ad) {
  const i = SIRA.indexOf(ad);
  return i <= 0 || mod === 'serbest' || kazanilan.has(ad) || kazanilan.has(SIRA[i - 1]);
}
function kaydet() { store.set('ni-anahtar', JSON.stringify([...kazanilan])); }

/* ---------- çizimler ---------- */
const KILIT_SVG = `<svg class="kk-asma" viewBox="0 0 60 76" aria-hidden="true">
  <path class="kk-halka" d="M16 34V22a14 14 0 0 1 28 0v12" fill="none" stroke="#6b4f1a" stroke-width="7" stroke-linecap="round"/>
  <path class="kk-halka" d="M16 34V22a14 14 0 0 1 28 0v12" fill="none" stroke="#e8cf86" stroke-width="2.6" stroke-linecap="round"/>
  <rect x="5" y="32" width="50" height="40" rx="7" fill="#b38a34" stroke="#5a3b12" stroke-width="2"/>
  <rect x="9" y="36" width="42" height="32" rx="5" fill="none" stroke="#f0d68e" stroke-width="1.2"/>
  <path d="M30 40c5 3 8 6 8 10s-3 7-8 10c-5-3-8-6-8-10s3-7 8-10z" fill="#8d2016" opacity=".85"/>
  <circle cx="30" cy="49" r="3.4" fill="#2a1a0e"/><path d="M28.6 51h2.8l1.2 8h-5.2z" fill="#2a1a0e"/>
</svg>`;
const ANAHTAR_SVG = (sinif = '') => `<svg class="${sinif}" viewBox="0 0 120 44" aria-hidden="true">
  <g fill="none" stroke-linecap="round">
    <circle cx="20" cy="22" r="15" stroke="#6b4f1a" stroke-width="6"/><circle cx="20" cy="22" r="15" stroke="#e8c66e" stroke-width="3"/>
    <circle cx="20" cy="22" r="7" stroke="#e8c66e" stroke-width="1.4"/>
    <path d="M20 9v26M7 22h26" stroke="#b5452c" stroke-width="1.4"/>
    <path d="M36 22h76" stroke="#6b4f1a" stroke-width="6"/><path d="M36 22h76" stroke="#e8c66e" stroke-width="3"/>
    <path d="M44 19v6M50 18v8" stroke="#6b4f1a" stroke-width="2"/>
    <path d="M92 22v14M104 22v10M112 22v14" stroke="#6b4f1a" stroke-width="6"/><path d="M92 22v14M104 22v10M112 22v14" stroke="#e8c66e" stroke-width="3"/>
  </g></svg>`;

function kilitKat(kart) {
  const resim = $('.kapi-resim', kart); if (!resim) return null;
  let k = $('.kilit-kat', resim);
  if (!k) {
    k = document.createElement('span'); k.className = 'kilit-kat'; k.setAttribute('aria-hidden', 'true');
    k.innerHTML = '<span class="kk-kanat sol"><i></i></span><span class="kk-kanat sag"><i></i></span><span class="kk-kilit">' + KILIT_SVG + '</span>';
    resim.append(k);
  }
  return k;
}

/* ---------- kapılar sayfasını duruma göre çiz ---------- */
function kapilariCiz() {
  SIRA.forEach((ad, i) => {
    const kart = $(`.kapi-kart[href="#${ad}"]`); if (!kart) return;
    const kilitli = !acikMi(ad);
    kart.classList.toggle('kilitli', kilitli);
    kart.classList.toggle('anahtarli', kazanilan.has(ad));
    if (kilitli) { kilitKat(kart); kart.setAttribute('aria-disabled', 'true'); }
    else { const k = $('.kilit-kat', kart); if (k && !k.classList.contains('aciliyor')) k.remove(); kart.removeAttribute('aria-disabled'); }
    const not = $('.kapi-not', kart);
    if (not) { if (!not.dataset.asil) not.dataset.asil = not.textContent; not.textContent = kilitli ? `Anahtarı ${AD[SIRA[i - 1]]} kapısında.` : not.dataset.asil; }
    const nav = $(`.ust-nav a[href="#${ad}"]`); if (nav) nav.classList.toggle('kilitli', kilitli);
  });
  $$('.mod-secim button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mod === mod ? 'true' : 'false'));
  const yuz = $('.anahtarlik'); if (yuz) {
    $$('.anahtarlik i', document).forEach((k, i) => { k.classList.toggle('dolu', kazanilan.has(SIRA[i])); k.title = AD[SIRA[i]] + (kazanilan.has(SIRA[i]) ? ': anahtar alındı' : ''); });
    const say = $('.anahtarlik-say'); if (say) say.textContent = `${kazanilan.size} / ${SIRA.length} anahtar · ${DEFTER[kazanilan.size]}`;
  }
}

/* ---------- kilitli kapıya dokunma ---------- */
let uyariT = 0;
export function kilitliUyar(ad) {
  const kart = $(`.kapi-kart[href="#${ad}"]`);
  try { audio.unlock(); audio.sfx('tik', { gain: 0.2 }); } catch (e) {}
  if (kart) {
    kart.classList.remove('sars'); void kart.offsetWidth; kart.classList.add('sars');
    setTimeout(() => kart.classList.remove('sars'), 600);
  }
  const i = SIRA.indexOf(ad), m = $('.mod-uyari');
  if (m) { m.textContent = `${AD[ad]} henüz kilitli. Anahtarı ${AD[SIRA[i - 1]]} kapısında.`; clearTimeout(uyariT); m.classList.add('gor'); uyariT = setTimeout(() => m.classList.remove('gor'), 3600); }
}

/* ---------- etkinlik sayfasındaki küçük görev şeridi ---------- */
function seritKur() {
  SIRA.forEach(ad => {
    const bas = $(`#${ad} .bolum-bas`); if (!bas || $('.anahtar-serit', bas)) return;
    const s = document.createElement('div'); s.className = 'anahtar-serit'; s.dataset.ad = ad;
    s.innerHTML = ANAHTAR_SVG('as-anahtar') + '<span class="as-metin"></span><span class="as-say"></span>';
    bas.append(s);
  });
  seritleriGuncelle();
}
function seritleriGuncelle() {
  $$('.anahtar-serit').forEach(s => {
    const ad = s.dataset.ad, il = ilerleme[ad], var_ = kazanilan.has(ad);
    s.classList.toggle('tamam', var_);
    $('.as-metin', s).textContent = var_ ? 'Anahtar alındı' : GOREV[ad];
    $('.as-say', s).textContent = !var_ && il && il.top > 1 ? `${il.n}/${il.top}` : '';
  });
}

/* ---------- anahtar kazanma ---------- */
function kazan(ad) {
  if (kazanilan.has(ad)) return;
  kazanilan.add(ad); kaydet();
  const i = SIRA.indexOf(ad), sonraki = SIRA[i + 1];
  bekleyen = sonraki || (kazanilan.size === SIRA.length ? 'hepsi' : null);
  seritleriGuncelle(); kapilariCiz();
  // son kapı: önce tam ekrandan çıkılır ki eve dönüş ekranı görünsün
  if (ad === 'gezinti') oyunSonu(() => anahtarGoster(ad, sonraki)); else anahtarGoster(ad, sonraki);
}
function oyunSonu(devam) {
  const fs = document.fullscreenElement && document.exitFullscreen ? document.exitFullscreen() : null;
  if (fs && fs.then) fs.then(devam, devam); else devam();
}
function anahtarGoster(ad, sonraki) {
  const eski = $('.anahtar-perde'); if (eski) eski.remove();
  const p = document.createElement('div');
  p.className = 'anahtar-perde ap-' + ad; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'ap-baslik');
  const son = !sonraki, hepsi = kazanilan.size === SIRA.length, eksik = SIRA.length - kazanilan.size;
  const h = HIKAYE[ad] || {};
  let baslik, metin, alt = `${h.yer ? h.yer + ' · ' : ''}${kazanilan.size} / ${SIRA.length} anahtar`;
  if (hepsi) {
    // dönüşün sonu: sayfadan çıkış
    p.classList.add('ap-son');
    baslik = 'Eve döndün';
    metin = 'Işık söndüğünde masandaydın. Kitap hâlâ açıktı ve Levnî’nin şenliği sayfada duruyordu. Ama artık o sayfada neler olduğunu biliyorsun: Haliç’te ipteki cambazları, alayda yürüyen fili, merdivende bekleyen erkânı, gece uyanan ejderhayı.';
    alt = '1720 İstanbul’undan dönüş · altı anahtar';
  } else if (ad === 'gezinti') {
    baslik = 'Işık seni geri bıraktı';
    metin = `Çıkışı buldun ama ${eksik} anahtar eksik. Eksik kapılara dön; altı anahtar tamamlanınca ışık seni eve götürür.`;
  } else {
    baslik = `${h.no || 'Bir kapı'}: anahtar senin`;
    metin = h.anahtar || `${AD[ad]} tamam.`;
    if (son) metin += ` ${eksik} anahtar daha var.`;
  }
  p.innerHTML = `<div class="ap-isik" aria-hidden="true"></div>
    <div class="ap-kutu">
      ${ANAHTAR_SVG('ap-anahtar')}
      <p class="ap-ust">${alt}</p>
      <h2 id="ap-baslik">${baslik}</h2>
      <p>${metin}</p>
      <div class="ap-dugmeler">
        <button type="button" class="dugme altin ap-git">${hepsi ? 'Kitabı kapat' : son ? 'Kapılara dön' : 'Kapıyı aç'}</button>
        <button type="button" class="dugme ap-kal">Burada kal</button>
      </div>
    </div>`;
  (document.fullscreenElement || document.body).append(p);
  const kapat = () => { p.classList.add('kapan'); setTimeout(() => p.remove(), 420); document.removeEventListener('keydown', tus); };
  const tus = e => { if (e.key === 'Escape') kapat(); };
  document.addEventListener('keydown', tus);
  $('.ap-kal', p).addEventListener('click', kapat);
  $('.ap-git', p).addEventListener('click', () => {
    kapat();
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    setTimeout(() => { location.hash = 'kapilar'; if (hepsi) window.dispatchEvent(new CustomEvent('ni:bitti')); }, reduced() ? 0 : 260);
  });
  try { audio.unlock(); audio.sfx('zil', { gain: 0.14 }); setTimeout(() => audio.sfx('ding', { gain: 0.2 }), 380); } catch (e) {}
  requestAnimationFrame(() => p.classList.add('acik'));
  setTimeout(() => { const b = $('.ap-git', p); b && b.focus({ preventScroll: true }); }, 500);
}

/* ---------- kapılarda açılış: önceki kapıdan altın iz, kilit düşer, kanatlar açılır ---------- */
function acilisOyna() {
  if (!bekleyen) return;
  const hedef = bekleyen; bekleyen = null;
  if (hedef === 'hepsi') { hepsiParlasin(); return; }
  const i = SIRA.indexOf(hedef), kart = $(`.kapi-kart[href="#${hedef}"]`), onceki = $(`.kapi-kart[href="#${SIRA[i - 1]}"]`);
  if (!kart) return;
  // serbest gezide kapı zaten açık: aynı açılış için geçici kanatlar kurulur
  const kat = kilitKat(kart); kart.classList.add('kilitli');
  if (mod === 'serbest') kat.classList.add('gecici');
  kart.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
  const bekle = reduced() ? 50 : 650;
  setTimeout(() => {
    if (onceki && !reduced()) altinIz(onceki, kart);
    setTimeout(() => {
      kat.classList.add('aciliyor');
      try { audio.sfx('esik', { kapi: hedef }); setTimeout(() => audio.sfx('zil', { gain: 0.1 }), 500); } catch (e) {}
      setTimeout(() => {
        kart.classList.remove('kilitli'); kart.classList.add('yeni-acik');
        setTimeout(() => { kat.remove(); kapilariCiz(); }, 900);
        setTimeout(() => kart.classList.remove('yeni-acik'), 2600);
      }, reduced() ? 10 : 1300);
    }, reduced() ? 10 : 1000);
  }, bekle);
}
function altinIz(a, b) {
  const liste = $('.kapi-listesi'); if (!liste) return;
  const r0 = liste.getBoundingClientRect(), ra = $('.kapi-cerceve', a).getBoundingClientRect(), rb = $('.kapi-cerceve', b).getBoundingClientRect();
  const x1 = ra.left + ra.width / 2 - r0.left, y1 = ra.top + ra.height * 0.55 - r0.top, x2 = rb.left + rb.width / 2 - r0.left, y2 = rb.top + rb.height * 0.55 - r0.top;
  const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - Math.max(60, Math.abs(x2 - x1) * 0.22);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'altin-iz'); svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`);
  const d = `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  svg.innerHTML = `<path class="ai-hale" d="${d}"/><path class="ai-cizgi" d="${d}" pathLength="100"/><circle class="ai-kivilcim" r="5"><animateMotion dur="0.95s" fill="freeze" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".4 0 .2 1"/></circle>`;
  liste.append(svg);
  setTimeout(() => svg.classList.add('sondur'), 1500);
  setTimeout(() => svg.remove(), 2300);
}
function hepsiParlasin() {
  $$('.kapi-kart').forEach((k, i) => setTimeout(() => { k.classList.add('yeni-acik'); setTimeout(() => k.classList.remove('yeni-acik'), 2200); }, i * 180));
  try { audio.sfx('zil', { gain: 0.14 }); } catch (e) {}
}

/* ---------- kurulum ---------- */
export function kur() {
  // açılış kapısındaki iki düğme biçimi seçer (tıklamayı app.js de dinler, kapıyı o açar)
  $$('#kapi [data-mod]').forEach(b => b.addEventListener('click', () => modSec(b.dataset.mod, true)));
  // kapılar sayfasındaki seçici ve anahtarlık
  const bas = $('#kapilar .bolum-bas');
  if (bas && !$('.mod-cubuk', bas)) {
    const c = document.createElement('div'); c.className = 'mod-cubuk';
    c.innerHTML = `<div class="mod-secim" role="group" aria-label="Gezi biçimi">
        <button type="button" data-mod="kilit" aria-pressed="false">Hikâye</button><button type="button" data-mod="serbest" aria-pressed="false">Serbest</button>
      </div>
      <div class="anahtarlik" aria-label="Kazanılan anahtarlar">${SIRA.map(() => '<i>' + ANAHTAR_SVG() + '</i>').join('')}<span class="anahtarlik-say"></span></div>
      <button type="button" class="anahtar-sifir">Anahtarları sıfırla</button>
      <p class="mod-uyari" aria-live="polite"></p>`;
    bas.append(c);
    $$('.mod-secim button', c).forEach(b => b.addEventListener('click', () => modSec(b.dataset.mod)));
    $('.anahtar-sifir', c).addEventListener('click', () => {
      kazanilan = new Set(); kaydet(); bekleyen = null; kapilariCiz(); seritleriGuncelle();
      const m = $('.mod-uyari'); if (m) { m.textContent = 'Anahtarlar sıfırlandı.'; m.classList.add('gor'); clearTimeout(uyariT); uyariT = setTimeout(() => m.classList.remove('gor'), 2400); }
      try { audio.sfx('tik'); } catch (e) {}
    });
  }
  seritKur();
  kapilariCiz();
  addEventListener('ni:ilerleme', e => {
    const { ad, n, top } = e.detail || {}; if (!SIRA.includes(ad)) return;
    ilerleme[ad] = { n, top }; seritleriGuncelle();
    if (n >= top) kazan(ad);
  });
  addEventListener('hashchange', () => { if (location.hash === '#kapilar' || location.hash === '' || location.hash === '#giris') setTimeout(acilisOyna, 120); });
}
function modSec(m, sessiz) {
  if (m !== 'kilit' && m !== 'serbest') return;
  mod = m; store.set('ni-mod', m); kapilariCiz();
  if (!sessiz) {
    try { audio.sfx('tik', { gain: 0.16 }); } catch (e) {}
    const u = $('.mod-uyari'); if (u) { u.textContent = m === 'kilit' ? 'Kapılar birer birer açılır. Her kapı bir anahtar verir.' : 'Bütün kapılar açık. Eve dönmek yine altı anahtar ister.'; u.classList.add('gor'); clearTimeout(uyariT); uyariT = setTimeout(() => u.classList.remove('gor'), 3200); }
  }
}
export function _anahtarTest() { return { mod, kazanilan: [...kazanilan], acikMi, kazan, bekleyen }; }
