// Nakkaşın İzinde — kabuk: açılış kapısı, gezinme, bölüm geçişleri, veri yükleme, modüller.
import audio from './audio.js';
import { kapakKur } from './kapak.js';
import { inkWrite, boyut, reduced, semseSVG, salbekSVG, kosebentSVG, cicekKoseSVG, ayracSVG } from './fx.js';
import { kur as lugatKur } from './lugat.js';
import * as s0 from './s0-girizgah.js';
import * as s1 from './s1-hareketli.js';
import * as s2 from './s2-sahneler.js';
import * as s3 from './s3-kartlar.js';
import * as anahtar from './anahtar.js';
import * as anket from './anket.js';
import * as tanitim from './tanitim.js';

// Yayın adresi belli olunca buraya yazılır; karekod bu adresten üretilir.
const SITE_URL = /^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : ''; // karekod sitenin kendi adresini gösterir

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};

async function getJSON(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}
// bağlantı anlık koparsa üç kez denenir
async function yukle(yol, bos) {
  for (let i = 0; i < 3; i++) { try { return await getJSON(yol); } catch (e) { await new Promise(r => setTimeout(r, 700 * (i + 1))); } }
  return bos;
}

/* ---------------- Bölümler ve modüller ---------------- */
const SAYFALAR = ['girizgah', 'hareketli', 'sahneler', 'kartlar', 'atolye', 'gezinti', 'hakkimizda'];
const SIRA = ['girizgah', 'hareketli', 'sahneler', 'kartlar', 'atolye', 'gezinti'];
const AD = { girizgah: 'Girizgâh: Nesir ve Sûrnâme', hareketli: 'Canlı Nakış', sahneler: 'Nakış Rehberi', kartlar: 'Kavram Sandığı', atolye: 'Nakkaş Sensin', gezinti: '3B Oyun', hakkimizda: 'Hakkımızda' };
const MUZIK = { giris: 'o-giris', girizgah: 'o-girizgah', sahneler: 'o-rehber', kartlar: 'o-kart', hakkimizda: 'o-giris' };
const MODUL = { girizgah: s0, hareketli: s1, sahneler: s2, kartlar: s3 };
const sonEfekt = {};

function guvenli(fn) { try { fn && fn(); } catch (e) { console.warn(e); } }

const yuklenen = new Set();
let veriBitti; const veriHazir = new Promise(r => { veriBitti = r; });
async function dinamikModul(ad) {
  const yer = $(`[data-mount="${ad}"]`);
  if (!yer || yuklenen.has(ad)) return;
  yuklenen.add(ad);
  try {
    const m = await import(`./${ad}.js`);
    if (typeof m.mount !== 'function') throw new Error('mount yok');
    m.mount(yer);
    MODUL[ad] = m;
    if (aktif === ad) guvenli(() => m.enter && m.enter());
  } catch (e) {
    console.info(`[${ad}] modül yüklenemedi:`, e && e.message);
    yer.innerHTML = '<div class="hazirlaniyor"><p>Bu bölüm hazırlanıyor. Kısa süre sonra burada olacak.</p></div>';
    MODUL[ad] = null;
  }
}

/* ---------------- Açılış kapısı ---------------- */
function kapiyiKur() {
  const lale = (yon) => `<svg class="kanat-lale" viewBox="0 0 60 200" aria-hidden="true"${yon ? ' style="transform:scaleX(-1)"' : ''}><path d="M30 196C30 150 28 110 31 70" stroke="#4f6b3c" stroke-width="3" fill="none"/><path d="M31 150c-16-6-24-22-22-38 14 8 22 22 22 38zM30 118c14-8 22-24 20-40-13 9-20 24-20 40z" fill="#5f7a45"/><path d="M31 72c-12-4-19-16-18-34l9 8 9-20 9 20 9-8c1 18-6 30-18 34z" fill="#b5452c"/><path d="M31 72c-5-3-7-12-6-24l6 6 6-6c1 12-1 21-6 24z" fill="#d9683f"/></svg>`;
  // Şemse: kapının iki kanadına bölünmüş güneş madalyonu; kapı açılınca ortadan ikiye ayrılır.
  let semse = '<svg class="kanat-semse" viewBox="-200 -200 400 400" aria-hidden="true"><g fill="none" stroke="#b08a3e">';
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5;
    semse += `<path transform="rotate(${a})" d="M0-118C16-140 14-166 0-186C-14-166-16-140 0-118z" fill="#c9a24a" fill-opacity=".18" stroke-width="1.2"/>`;
    semse += `<path transform="rotate(${a + 11.25})" d="M0-112c9-14 26-16 34-6-12 2-22 8-26 20" stroke-width="1"/><circle transform="rotate(${a + 11.25})" cx="0" cy="-150" r="3" fill="#b5452c" stroke="none"/>`;
  }
  semse += '<circle r="112" stroke-width="1.6"/><circle r="104" stroke-width=".8"/><circle r="190" stroke-width=".8" stroke-dasharray="2 6"/>';
  for (let i = 0; i < 8; i++) semse += `<path transform="rotate(${i * 45})" d="M0-96C22-70 22-40 0-22C-22-40-22-70 0-96z" fill="#26396a" fill-opacity=".07" stroke-width="1"/>`;
  semse += '</g></svg>';
  const kose = '<svg class="kanat-kose" viewBox="0 0 80 80" aria-hidden="true"><g fill="none" stroke="#b08a3e" stroke-linecap="round"><path d="M4 50c10-2 16-9 16-20 0-8 6-13 13-13 11 0 17-6 18-14" stroke-width="1.4"/><path d="M12 12c13 0 23 8 24 21-12 0-21-8-24-21z" fill="#c9a24a" fill-opacity=".4" stroke-width="1.1"/><path d="M26 46c4-5 10-6 15-3M46 26c-5 4-6 10-3 15" stroke-width="1.1"/></g><circle cx="12" cy="12" r="3.2" fill="#b5452c"/><circle cx="52" cy="6" r="1.8" fill="#c9a24a"/><circle cx="6" cy="52" r="1.8" fill="#c9a24a"/></svg>';
  const cint = yer => `<div class="kanat-serit ${yer}"></div>`;
  document.querySelectorAll('.kanat-suslu').forEach(k => {
    const yon = k.dataset.kanat;
    k.innerHTML = `<div class="kanat-cerceve">${kose}${kose}</div>${semse}${cint('serit-ust')}${cint('serit-alt')}${lale(yon === 'sag')}`;
  });
}

let acildi = false;
function kapiyiAc(sesli, mod) {
  if (acildi) return; acildi = true;
  const kapi = $('#kapi');
  audio.unlock();
  audio.setMuted(!sesli);
  sesDugmesi();
  if (sesli) { audio.music('o-giris'); audio.sfx('gecis'); }
  // giriş anketi düğmeye basılır basılmaz açılır, kapı arkada açılır; tanıtım videosu anketten sonra (cevapları etkilemesin)
  let kapiBitti; const kapiAcik = new Promise(r => { kapiBitti = r; });
  guvenli(() => anket.acilista(() => kapiAcik.then(() => tanitim.acilista()), mod === 'kilit'));
  const hizli = store.get('ni-gordu') === '1' || reduced();
  store.set('ni-gordu', '1');
  if (hizli) kapi.classList.add('hizli');
  kapi.classList.add('aciliyor');
  const sure = reduced() ? 50 : hizli ? 800 : 1750;
  setTimeout(() => {
    kapi.classList.add('bitiyor');
    document.body.classList.remove('kapali');
    setTimeout(() => {
      kapi.hidden = true;
      basla();
      kapiBitti();
    }, reduced() ? 10 : 450);
  }, sure);
}

/* ---------------- Ses düğmesi ---------------- */
function sesDugmesi() {
  const b = $('#ses-dugme');
  b.setAttribute('aria-pressed', audio.muted ? 'true' : 'false');
  b.setAttribute('aria-label', audio.muted ? 'Sesi aç' : 'Sesi kapat');
}

/* ---------------- Bölüm gözlemcisi ---------------- */
let aktif = null, adayT = null;
const gorunur = new Map();
function aktifEt(ad) {
  if (ad === aktif) return;
  const eski = aktif; aktif = ad;
  document.documentElement.classList.toggle('tek-ekran', SIRA.includes(ad));
  document.documentElement.dataset.sayfa = ad;
  if (eski && MODUL[eski]) guvenli(() => MODUL[eski].leave && MODUL[eski].leave());
  // gezinme çubuğu
  $$('.ust-nav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + ad ? 'page' : 'false'));
  const aktifLink = $(`.ust-nav a[href="#${ad}"]`);
  if (aktifLink) { const nav = $('.ust-nav'); nav.scrollTo({ left: aktifLink.offsetLeft - nav.clientWidth / 2 + aktifLink.clientWidth / 2, behavior: reduced() ? 'auto' : 'smooth' }); }
  // boyut geçişi: aynı bölüm için en çok 8 sn'de bir
  const simdi = Date.now();
  if (ad !== 'giris' && ad !== 'hakkimizda' && (!sonEfekt[ad] || simdi - sonEfekt[ad] > 1200)) {
    sonEfekt[ad] = simdi;
    boyut(ad);
    if (simdi - iceriT > 1500) audio.sfx('gecis', { gain: 0.22 });
  }
  if (MUZIK[ad] && !tanitim.acik()) audio.music(MUZIK[ad]);
  // ağır bölümler (atölye, 3D gezinti) yalnızca ilk açılışta yüklenir
  if ((ad === 'atolye' || ad === 'gezinti') && !yuklenen.has(ad)) veriHazir.then(() => dinamikModul(ad));
  if (MODUL[ad]) guvenli(() => MODUL[ad].enter && MODUL[ad].enter());
}
/* ---------------- Sayfalar: ana sayfa + 5 bölüm + Hakkımızda ---------------- */
function hashAd() { return decodeURIComponent(location.hash.slice(1)); }
function gorunurluk(ad) {
  const ev = !SAYFALAR.includes(ad);
  document.body.dataset.sayfa = ev ? 'ev' : ad;
  $$('main > .bolum').forEach(b => { b.hidden = ev ? !(b.id === 'giris' || b.id === 'kapilar') : b.id !== ad; });
  return ev;
}
// kaydırırken her olayda yerleşim ölçmemek için: kare başına bir kez, giriş yüksekliği önbellekte
let ustRaf = 0, girisH = 0;
addEventListener('resize', () => { girisH = 0; }, { passive: true });
function ustDolu() {
  if (ustRaf) return;
  ustRaf = requestAnimationFrame(() => {
    ustRaf = 0;
    const ust = $('#ust'), giris = $('#giris');
    if (!girisH || document.body.dataset.sayfa !== 'ev') girisH = giris.offsetHeight;
    const dolu = document.body.dataset.sayfa !== 'ev' || scrollY > girisH * 0.6;
    if (ust.classList.contains('dolu') !== dolu) ust.classList.toggle('dolu', dolu);
  });
}
function sayfaAc(ad, hedef) {
  const ev = gorunurluk(ad);
  aktifEt(ev ? 'giris' : ad);
  const h = hedef && document.getElementById(hedef);
  if (h && !h.hidden) h.scrollIntoView({ behavior: 'auto', block: hedef === 'kapilar' ? 'start' : 'center' });
  else scrollTo({ top: 0, behavior: 'instant' });
  ustDolu();
}
function hashIsle() {
  const h = hashAd();
  if (!h || h === 'giris') return sayfaAc('giris');
  if (h === 'kapilar') return sayfaAc('giris', 'kapilar');
  if (SIRA.includes(h) && !anahtar.acikMi(h)) { try { history.replaceState(null, '', '#kapilar'); } catch (e) {} sayfaAc('giris', 'kapilar'); setTimeout(() => anahtar.kilitliUyar(h), 300); return; }
  if (SAYFALAR.includes(h)) { if (h !== aktif) sayfaAc(h); return; }
  const el = document.getElementById(h);
  const bolum = el && el.closest('main > .bolum');
  if (bolum) sayfaAc(SAYFALAR.includes(bolum.id) ? bolum.id : 'giris', h);
  else if (!aktif) sayfaAc('giris'); // eski ya da bilinmeyen adres: ana sayfa
}
/* Başka bölüme götüren olaylar (kart, minyatür) önce o sayfayı açar */
function sayfayaGec(ad) {
  if (aktif === ad) return;
  sayfaAc(ad);
  try { history.replaceState(null, '', '#' + ad); } catch (e) {}
}
function sayfaSonlari() {
  // her sayfanın başlığında, solda küçük bir geri oku: kapılara döner
  SAYFALAR.forEach(ad => {
    const bas = document.querySelector(`#${ad} > .bolum-ic > .bolum-bas`); if (!bas || bas.querySelector('.geri-ok')) return;
    const a = document.createElement('a'); a.className = 'geri-ok'; a.href = '#kapilar'; a.setAttribute('aria-label', 'Kapılara dön'); a.title = 'Kapılara dön';
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    bas.prepend(a);
  });
}
function gozle() {
  // başlıklar ilk görünüşte mürekkeple yazılır
  const bio = new IntersectionObserver(gs => gs.forEach(g => {
    if (!g.isIntersecting) return;
    bio.unobserve(g.target);
    g.target.classList.add('ink-hazir');
    inkWrite(g.target, g.target.textContent.trim(), { speed: 42 });
  }), { threshold: 0.6 });
  $$('[data-ink]').forEach(h => bio.observe(h));
}

/* ---------------- Hakkımızda ---------------- */
function el(tag, attrs = {}, text) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
}
function hakkimizda(sahneler, mazmun) {
  const hk = (sahneler && sahneler.hakkimizda) || {};
  ['amac', 'yontem', 'yapay_zeka'].forEach(k => { const p = $(`[data-hk="${k}"]`); if (p) p.textContent = hk[k] || 'Bu metin eklenecek.'; });
  const sur = (sahneler && sahneler.sur) || {};
  $('[data-hk="sur-ozet"]').textContent = sur.ozet || '';
  const dl = $('[data-hk="sur-bilgi"]'); dl.innerHTML = '';
  (sur.bilgiler || []).forEach(b => {
    dl.append(el('dt', {}, b.baslik));
    const dd = el('dd', {}, b.deger);
    dl.append(dd);
  });
  // kullanılan eserler: ad, sahibi, lisansı, bağlantısı
  const es = $('#eserler');
  if (es) { es.innerHTML = ''; ((sahneler && sahneler.eserler) || []).forEach(g => {
    const ul = el('ul', {}); g.satir.forEach(([ad, sahip, lisans, url]) => { const li = el('li', {}); li.append(el('b', {}, ad), el('span', {}, sahip)); const l = el('i', {}, lisans); li.append(l); if (url) li.append(el('a', { href: url, rel: 'noopener', target: '_blank', 'aria-label': `${ad}: kaynağı aç` }, 'Kaynak')); ul.append(li); });
    const k = el('section', {}); k.append(el('h4', {}, g.baslik), ul); es.append(k);
  }); }
  // birleşik kaynakça
  $('#kaynakca').innerHTML = '';
  kaynakEkle([...((sahneler && sahneler.kaynakca) || []), ...((mazmun && mazmun.kaynaklar) || []), ...((veriler.surname && veriler.surname.kaynaklar) || [])]);
  // karekod
  const kk = $('#karekod');
  if (SITE_URL && typeof window.qrcode === 'function') {
    try {
      const q = window.qrcode(0, 'M'); q.addData(SITE_URL); q.make();
      kk.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: 'Site adresinin karekodu' });
      kk.append(el('span', {}, 'Siteyi telefonda açmak için okutun'));
    } catch (e) { kk.textContent = 'Karekod oluşturulamadı.'; }
  } else {
    kk.append(el('span', {}, 'Karekod yayın adresiyle oluşturulacak.'));
  }
}

const gorulenKaynak = new Set(), gorulenId = new Set();
addEventListener('ni:kaynak', e => { try { kaynakEkle(e.detail || []); } catch (er) {} });
// kaynakça tek biçimde: "Ad Soyad, "Başlık"" yerine "Soyad, Ad. "Başlık""
const soyadOnce = s => String(s || '').trim().replace(/^([^\s,"“]+(?: [^\s,"“]+){0,2}) ([^\s,"“]+)((?: - [^,"“]+)?), (?=["“])/, '$2, $1$3. ').replace(/\.\. /, '. ');
// aynı eser iki biçimde gelirse bir kez yazılır: başlık ve yıl karşılaştırılır
const sade = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]/g, '');
const eserAnahtar = kunye => { const b = (kunye.match(/["“]([^"”]+)["”]/) || [])[1]; const y = (kunye.match(/(1[89]|20)\d\d/) || [''])[0]; return b ? sade(b) + y : sade(kunye); };
function kaynakEkle(liste) {
  const ol = $('#kaynakca'); if (!ol) return;
  liste.forEach(k0 => {
    const k = Object.assign({}, k0, { kunye: soyadOnce(k0.kunye) });
    const anahtar = eserAnahtar(k.kunye || ''); if (!anahtar || gorulenKaynak.has(anahtar)) return; gorulenKaynak.add(anahtar);
    const id = 'kaynak-' + k.id; if (gorulenId.has(id)) return; gorulenId.add(id);
    const li = el('li', { id });
    li.append(document.createTextNode(k.kunye + ' '));
    if (k.url) { const a = el('a', { href: k.url, rel: 'noopener', target: '_blank' }, 'Bağlantı'); li.append(a); }
    // alfabetik sıra: yeni gelen kaynak yerine yerleşir
    const once = [...ol.children].find(o => (o.textContent || '').localeCompare(k.kunye, 'tr') > 0);
    ol.insertBefore(li, once || null);
  });
}

/* ---------------- Kapıdan içeri ----------------
   Seçilen kapının kemeri büyüyerek ekranı kaplar: önce kapıya özgü hareket
   (perde açılır, kartlar savrulur, büyüteç yaklaşır…), eşikte kapının kendi
   sesi, ardından bölümün müziği. Yalnızca transform ve opacity kullanılır. */
const KAPI_MUZIK = { girizgah: 'o-girizgah', hareketli: 's-kale', sahneler: 'o-rehber', kartlar: 'o-kart', atolye: 'o-minyatur', gezinti: 'd-halic' };
let iceriT = 0;
function kapidanGir(e) {
  const a = e.target.closest && e.target.closest('.kapi-kart');
  if (!a || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const ad = a.getAttribute('href').slice(1);
  if (!anahtar.acikMi(ad)) { e.preventDefault(); anahtar.kilitliUyar(ad); return; }
  if (reduced() || Date.now() - iceriT < 1300) return;
  e.preventDefault(); iceriT = Date.now();
  const cer = a.querySelector('.kapi-cerceve'), r = cer.getBoundingClientRect();
  const kat = document.createElement('div');
  kat.className = 'kapi-icine i-' + ad + ' k-' + ad; kat.setAttribute('aria-hidden', 'true');
  const kopya = cer.cloneNode(true);
  kopya.classList.add('ic-kapi');
  kopya.querySelectorAll('img').forEach(i => i.removeAttribute('loading'));
  const W = innerWidth, H = innerHeight, oy = 0.6; // kemerin içindeki odak noktası (yükseklik oranı)
  const s = Math.max(W / r.width, H / (r.height * 0.55)) * 1.25;
  Object.assign(kopya.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  kopya.style.setProperty('--dx', (W / 2 - (r.left + r.width / 2)).toFixed(1) + 'px');
  kopya.style.setProperty('--dy', (H / 2 - (r.top + r.height * oy)).toFixed(1) + 'px');
  kopya.style.setProperty('--s', s.toFixed(2));
  kat.appendChild(kopya);
  document.body.appendChild(kat);
  a.classList.add('secildi');
  audio.unlock();
  audio.sfx('esik', { kapi: ad });
  audio.music(KAPI_MUZIK[ad] || 'o-giris');
  void kat.offsetWidth; kat.classList.add('ac');
  setTimeout(() => kat.classList.add('cek'), 260);
  setTimeout(() => {
    location.hash = ad;
    a.classList.remove('secildi');
    kat.classList.add('bit');
    setTimeout(() => kat.remove(), 520);
  }, 1050);
}

/* Ölçülü sesler: bağlantılar ve açılır metinler (6. bölümün kendi sesleri ayrı) */
function sesleriBagla() {
  const disari = e => e.closest('#atolye, #gezinti, #kapi');
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || disari(a) || a.classList.contains('kapi-kart')) return;
    const ic = a.getAttribute('href').startsWith('#');
    audio.sfx(ic ? 'tik' : 'kalem', { gain: ic ? 0.08 : 0.1 });
  });
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement) || disari(d) || d.closest('#lugatce')) return;
    audio.sfx(d.open ? 'sayfa' : 'tik', { gain: d.open ? 0.12 : 0.07 });
  }, true);
}

/* Bölüm başlarında serlevha ayracı: iki rumi arasında küçük bir madalyon */
function ayraclar() {
  ['sahneler', 'hakkimizda'].forEach(id => {
    const b = document.getElementById(id); if (!b || b.querySelector(':scope > .ayrac')) return;
    const d = document.createElement('div'); d.className = 'ayrac'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<span class="ayrac-cizgi"></span>' + ayracSVG() + '<span class="ayrac-cizgi"></span>';
    b.prepend(d);
  });
}

/* ---------------- Başlangıç ---------------- */
let veriler = {};
async function hazirla() {
  document.documentElement.classList.add('js');
  kapiyiKur();
  $('.kose-suslu').innerHTML = cicekKoseSVG('k1') + cicekKoseSVG('k2');
  { const gs = $('.giris-semse'); if (gs) gs.innerHTML = semseSVG({ w: 760, h: 520 }); }
  $$('.giris-kose').forEach(k => { k.innerHTML = kosebentSVG(); });
  try { kapakKur(); } catch (e) { /* kapak süsü olmadan da çalışır */ }
  $$('[data-gir]').forEach(b => b.addEventListener('click', () => kapiyiAc(b.dataset.gir === 'ses', b.dataset.mod)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !acildi && !$('#kapi').hidden) kapiyiAc(true); });
  setTimeout(() => { const b = $('[data-gir="ses"]'); b && b.focus({ preventScroll: true }); }, 50);

  $('#ses-dugme').addEventListener('click', () => {
    audio.unlock();
    audio.setMuted(!audio.muted);
    sesDugmesi();
    window.dispatchEvent(new CustomEvent('ni:ses', { detail: { muted: audio.muted } }));
    if (!audio.muted) {
      if (aktif && MUZIK[aktif]) audio.music(MUZIK[aktif]);
      else if (aktif && MODUL[aktif] && MODUL[aktif].enter) guvenli(() => MODUL[aktif].enter());
      audio.sfx('tik');
    }
  });
  sesDugmesi();

  guvenli(() => anahtar.kur());
  guvenli(() => anket.kur());
  anahtar.oyunSonuBagla(devam => anket.sonda(devam));
  { const h = hashAd(); gorunurluk(SAYFALAR.includes(h) && anahtar.acikMi(h) ? h : 'giris'); }
  addEventListener('ni:kart', e => { if (aktif !== 'kartlar') guvenli(() => yanKartAc(+(e.detail && e.detail.no))); });
  addEventListener('ni:minyatur', () => sayfayaGec('sahneler'));
  guvenli(sayfaSonlari);
  guvenli(ayraclar);
  guvenli(sesleriBagla);
  const [sh, mz, kr, sn] = await Promise.all([
    yukle('data/sahneler.json', { minyaturler: [] }),
    yukle('data/mazmun.json', { mazmunlar: [] }),
    yukle('data/kartlar.json', []),
    yukle('data/surname-alinti.json', null),
  ]);
  // sitede dört asıl minyatür var; mehter baskısı çıkarıldı
  const kale113 = (sh.minyaturler || []).find(m => m.id === 'mehter'); // 113a: Canlı Nakış ve Nakış Rehberi'nde
  if (sh.minyaturler) sh.minyaturler = sh.minyaturler.filter(m => m.id !== 'mehter');
  veriler = { ek: kale113 ? [kale113] : [], sahneler: sh, mazmun: mz, kartlar: kr || [], surname: sn };
  window.NI = window.NI || {}; window.NI.veri = veriler;

  guvenli(() => s0.mount($('[data-mount="girizgah"]'), veriler));
  guvenli(() => s1.mount($('[data-mount="hareketli"]'), veriler));
  guvenli(() => s2.mount($('[data-mount="sahneler"]'), veriler));
  guvenli(() => s3.mount($('[data-mount="kartlar"]'), veriler));
  guvenli(() => hakkimizda(veriler.sahneler, veriler.mazmun));
  lugatKur().then(l => { if (l) guvenli(() => kaynakEkle(l.kaynaklar || [])); }).catch(() => {});
  // atölye ve gezinti açılınca yüklenir; sayfa doğrudan oraya açıldıysa şimdi
  veriBitti();
}

function basla() {
  tanitim.kur(() => audio.music(MUZIK[aktif] || 'o-giris'));
  addEventListener('scroll', ustDolu, { passive: true });
  addEventListener('hashchange', hashIsle);
  // görünen ekran boyu her cihazda ölçülür (tabletin alt hareket çubuğu, adres çubuğu, eski tarayıcı); klavye açıkken ve yakınlaştırınca dokunulmaz
  const vv = window.visualViewport, olc = () => {
    if (vv && vv.scale > 1.01) return; const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName) && !/range|checkbox|radio|button/.test(a.type)) return;
    document.documentElement.style.setProperty('--gv', Math.floor(Math.min(innerHeight, vv ? vv.height : innerHeight)) + 'px'); };
  olc(); addEventListener('resize', olc); if (vv) vv.addEventListener('resize', olc); document.addEventListener('fullscreenchange', () => { olc(); setTimeout(olc, 300); }); addEventListener('orientationchange', () => setTimeout(olc, 300)); addEventListener('focusout', () => setTimeout(olc, 300));
  // tek ekranlık sayfalarda gizli kaydırma birikip alt düğmeleri ekran dışına itmesin
  addEventListener('scroll', e => {
    const k = e.target; if (!document.documentElement.classList.contains('tek-ekran')) return;
    if (k === document) { if (scrollY || scrollX) scrollTo(0, 0); }
    else if (k.matches && k.matches('main,main>.bolum,.bolum-ic,[data-mount],.s1,.s2-kitap,.gr-kitap,.gz-kok') && getComputedStyle(k).overflowY === 'hidden' && (k.scrollTop || k.scrollLeft)) { k.scrollTop = 0; k.scrollLeft = 0; }
  }, true);
  document.addEventListener('click', kapidanGir);
  // Sûr meydanı: imleç duvarda kandil ışığı gezdirir
  const duvar = document.querySelector('.kapi-listesi');
  if (duvar && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let bekle = 0, sx = 0, sy = 0;
    duvar.addEventListener('pointermove', e => {
      const r = duvar.getBoundingClientRect(); sx = e.clientX - r.left; sy = e.clientY - r.top;
      if (!bekle) bekle = requestAnimationFrame(() => { bekle = 0; duvar.style.setProperty('--mx', sx + 'px'); duvar.style.setProperty('--my', sy + 'px'); });
    });
  }
  gozle();
  hashIsle();
  if ((!hashAd() || hashAd() === 'giris') && !$('.anket')) { const b = $('.giris .dugme'); b && b.focus({ preventScroll: true }); }
}

hazirla();

/* ---------------- Yan kart: kavram kartı sayfadan çıkmadan yanda açılır ---------------- */
const KART_GORSELLI = new Set([2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 14]);
let yanKart = null, yanOnceki = null, yanZaman = 0;
function yanKartKur() {
  const a = document.createElement('aside');
  a.className = 'yan-kart'; a.hidden = true;
  a.setAttribute('role', 'dialog'); a.setAttribute('aria-labelledby', 'yk-ad');
  a.innerHTML = `<div class="yk-kagit">
    <button type="button" class="yk-kapat" aria-label="Kartı kapat"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.6"/></svg></button>
    <div class="yk-bas"><div class="yk-gorsel"></div><div><h3 id="yk-ad"></h3><p class="yk-kavram" data-a="kavram"></p></div></div>
    <p data-a="analiz"></p>
    <p class="yk-bag" data-a="bag"></p>
  </div>`;
  document.body.append(a);
  a.querySelector('.yk-kapat').addEventListener('click', yanKartKapat);
  addEventListener('keydown', e => { if (e.key === 'Escape' && yanKart && !yanKart.hidden) { e.stopPropagation(); yanKartKapat(); } }, true);
  document.addEventListener('pointerdown', e => { if (yanKart && !yanKart.hidden && !yanKart.contains(e.target) && !e.target.closest('[data-kart-ac]')) yanKartKapat(); });
  return a;
}
function yanKartAc(no) {
  const k = (veriler.kartlar || []).find(x => x.no === no);
  if (!k) { sayfayaGec('kartlar'); return; }
  yanKart = yanKart || yanKartKur();
  const fs = document.fullscreenElement;
  if (fs && yanKart.parentNode !== fs) fs.append(yanKart); else if (!fs && yanKart.parentNode !== document.body) document.body.append(yanKart);
  clearTimeout(yanZaman); yanKart.classList.remove('kapaniyor');
  yanKart.dataset.no = no;
  yanKart.querySelector('#yk-ad').textContent = k.ad;
  ['kavram', 'analiz', 'bag'].forEach(a => { yanKart.querySelector(`[data-a="${a}"]`).textContent = k[a] || ''; });
  const g = yanKart.querySelector('.yk-gorsel');
  g.innerHTML = KART_GORSELLI.has(no) ? `<img src="assets/kart/kart-${String(no).padStart(2, '0')}.webp" alt="" width="400" height="500">` : '';
  g.hidden = !KART_GORSELLI.has(no);
  const acikti = !yanKart.hidden && !yanKart.classList.contains('kapaniyor');
  yanOnceki = acikti ? yanOnceki : document.activeElement;
  yanKart.hidden = false;
  yanKart.classList.remove('acik'); void yanKart.offsetWidth; yanKart.classList.add('acik');
  try { audio.sfx('cevir', { gain: .7 }); } catch (e) {}
  yanKart.querySelector('.yk-kagit').scrollTop = 0;
  yanKart.querySelector('.yk-kapat').focus({ preventScroll: true });
}
function yanKartKapat() {
  if (!yanKart || yanKart.hidden) return;
  yanKart.classList.remove('acik'); yanKart.classList.add('kapaniyor');
  yanZaman = setTimeout(() => { yanKart.hidden = true; yanKart.classList.remove('kapaniyor'); }, reduced() ? 0 : 260);
  if (yanOnceki && yanOnceki.focus && document.contains(yanOnceki)) yanOnceki.focus({ preventScroll: true });
}
