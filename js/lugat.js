// Lügat katmanı: sitedeki metinlerde geçen Divan/Osmanlıca kelimeleri işaretler;
// üstüne gelince, odaklanınca ya da dokununca âhar kâğıdı küçük bir lügat notu açar.
// Sayfa sonundaki "Lügatçe" listesini de buradan kurar. Veri: data/lugat.json
import audio from './audio.js';

const KOKLER = [
  '[data-mount="girizgah"]', '[data-mount="hareketli"]', '[data-mount="sahneler"]', '[data-mount="kartlar"]', '[data-mount="mazmun"]',
  '.bolum-bas p', '.giris-sunus', '.hk-ana', '.hk-yan',
];
// bu öğelerin içindeki metne dokunulmaz
const DISLA = 'a,button,.s2-kitap-kunye,.sn-kunye,.gr-kagit,.gr-alinti,.gr-karsi,.anket,h1,h2,h3,h4,label,input,textarea,select,script,style,svg,canvas,video,figcaption,.gizli,.murekkep,.lugat,.kunye,.kaynakca,.s2-balon,.s2-sekme,.s1-serit,.s3-suzgec,.s4-sekme,.s4-bag,.s4-sayi,.s4-gez,.aruz-beyit,.aruz-kalip,.aruz-kunye,.aruz-dinle,.sn-etiket,.sn-kunye,.teyit,[data-lugat-yok]';
const BLOK = '.gr-yaprak,.kart-arka,.beyit,.s4-yaka,.s4-giris,.s2-sayfa,.sn-kutu,.bolum-bas,.aruz-giris,.aruz-alt,.s1-hikaye,.hk-ana,.hk-yan,.giris-sunus,[data-mount]';
const HARF = 'A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîûāīūḥṣẓżḳṭẕṡġḫ';

let sozluk = [], bul = null, formHarita = new Map(), kaynakAd = {}, not = null, acik = null, sabit = false, gosterT = 0, gizleT = 0, sonTik = 0, sayac = 0;
const kucuk = s => s.toLocaleLowerCase('tr');

export async function kur() {
  let veri;
  try { const r = await fetch('data/lugat.json', { cache: 'no-cache' }); if (!r.ok) throw 0; veri = await r.json(); }
  catch (e) { return null; }
  sozluk = veri.kelimeler || [];
  (veri.kaynaklar || []).forEach(k => { kaynakAd[k.id] = k.kisa || k.kunye; });
  const formlar = [];
  sozluk.forEach((k, i) => {
    k._i = i;
    [k.kelime, ...(k.varyantlar || [])].forEach(f => { const n = kucuk(f); if (!formHarita.has(n)) { formHarita.set(n, k); formlar.push(f); } });
  });
  formlar.sort((a, b) => b.length - a.length);
  const kac = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  bul = new RegExp(`(?<![${HARF}])(${formlar.map(kac).join('|')})(?![${HARF}])`, 'giu');
  notKur();
  KOKLER.forEach(s => document.querySelectorAll(s).forEach(gozle));
  lugatce(veri);
  return veri;
}

/* ---------------- metni tarama ---------------- */
const gozlenen = new WeakSet();
function gozle(kok) {
  if (gozlenen.has(kok)) return; gozlenen.add(kok);
  isle(kok);
  let t = 0;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => isle(kok), 90); }).observe(kok, { childList: true, subtree: true, characterData: true });
}
function isle(kok) {
  if (!bul) return;
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (!n.nodeValue || n.nodeValue.trim().length < 3) return NodeFilter.FILTER_REJECT;
      const e = n.parentElement;
      if (!e || e.closest(DISLA)) return NodeFilter.FILTER_REJECT;
      const gizli = e.closest('[aria-hidden="true"]');
      if (gizli && !gizli.classList.contains('kart-arka')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const dugumler = []; while (w.nextNode()) dugumler.push(w.currentNode);
  dugumler.forEach(sar);
}
function sar(n) {
  const metin = n.nodeValue; bul.lastIndex = 0;
  const blok = n.parentElement.closest(BLOK) || n.parentElement;
  const set = new Set([...blok.querySelectorAll('.lugat')].map(b => +b.dataset.lugat));
  // sık geçen kelimeler (minyatür, Divan, mazmun...) bölüm başına bir kez işaretlenir
  const bolum = n.parentElement.closest('.bolum') || blok;
  const sikSet = new Set([...bolum.querySelectorAll('.lugat')].map(b => +b.dataset.lugat).filter(i => sozluk[i] && sozluk[i].sik));
  const parca = []; let son = 0, m;
  while ((m = bul.exec(metin))) {
    const k = formHarita.get(kucuk(m[1]));
    if (!k || set.has(k._i) || (k.sik && sikSet.has(k._i))) continue; // her blokta yalnız ilk geçiş
    set.add(k._i); if (k.sik) sikSet.add(k._i);
    parca.push([m.index, m[1], k]);
  }
  if (!parca.length) return;
  const frag = document.createDocumentFragment();
  parca.forEach(([i, s, k]) => {
    if (i > son) frag.append(metin.slice(son, i));
    frag.append(tetik(s, k, n.parentElement));
    son = i + s.length;
  });
  if (son < metin.length) frag.append(metin.slice(son));
  n.replaceWith(frag);
}
function tetik(s, k, ebeveyn) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'lugat'; b.textContent = s;
  b.dataset.lugat = k._i;
  b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'lugat-not');
  // dönen kartın arka yüzü kapalıyken odaklanılmasın (kart çevrilince s3 tabIndex'i ayarlar)
  const gizli = ebeveyn.closest('[aria-hidden="true"]'); if (gizli) b.tabIndex = -1;
  b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); if (acik === b && sabit) gizle(true); else goster(b, true); });
  b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || sabit) return; clearTimeout(gizleT); clearTimeout(gosterT); gosterT = setTimeout(() => goster(b, false), 140); });
  b.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; clearTimeout(gosterT); if (!sabit) { clearTimeout(gizleT); gizleT = setTimeout(() => gizle(), 160); } });
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) goster(b, false); });
  b.addEventListener('blur', () => { if (!sabit) gizle(); });
  b.addEventListener('keydown', e => { if (e.key === 'Escape' && acik === b) { e.stopPropagation(); gizle(true); } });
  return b;
}

/* ---------------- lügat notu (tek, paylaşılan) ---------------- */
function notKur() {
  not = document.createElement('div');
  not.id = 'lugat-not'; not.className = 'lugat-not'; not.setAttribute('role', 'tooltip'); not.hidden = true;
  not.innerHTML = '<p class="ln-bas"><span class="ln-kelime"></span><span class="ln-koken"></span></p><p class="ln-anlam"></p><p class="ln-kaynak"></p>';
  document.body.append(not);
  not.addEventListener('pointerenter', () => clearTimeout(gizleT));
  not.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !sabit) gizleT = setTimeout(() => gizle(), 160); });
  document.addEventListener('pointerdown', e => { if (acik && !e.target.closest('.lugat, .lugat-not')) gizle(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && acik) gizle(true); });
  addEventListener('scroll', () => { if (acik) { if (sabit) konumla(acik); else gizle(); } }, { passive: true });
  addEventListener('resize', () => { if (acik) gizle(); });
}
function goster(b, tiklandi) {
  const k = sozluk[+b.dataset.lugat]; if (!k) return;
  clearTimeout(gizleT);
  if (acik && acik !== b) { acik.setAttribute('aria-expanded', 'false'); acik.removeAttribute('aria-describedby'); }
  const yeni = acik !== b || not.hidden;
  acik = b; sabit = !!tiklandi;
  not.querySelector('.ln-kelime').textContent = k.kelime;
  not.querySelector('.ln-koken').textContent = k.koken || '';
  not.querySelector('.ln-anlam').textContent = k.anlam;
  not.querySelector('.ln-kaynak').textContent = '';
  not.hidden = false; not.classList.remove('acik');
  b.setAttribute('aria-expanded', 'true'); b.setAttribute('aria-describedby', 'lugat-not');
  konumla(b);
  requestAnimationFrame(() => not.classList.add('acik'));
  const simdi = performance.now();
  if (yeni && simdi - sonTik > 220) { sonTik = simdi; audio.sfx('tik', { gain: 0.06 }); }
}
function konumla(b) {
  const r = b.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const w = Math.min(300, W - 24);
  not.style.width = w + 'px';
  let x = r.left + r.width / 2 - w / 2; x = Math.max(12, Math.min(W - w - 12, x));
  const h = not.offsetHeight;
  let y = r.bottom + 10, ust = false;
  if (y + h > H - 10 && r.top - h - 10 > 10) { y = r.top - h - 10; ust = true; }
  not.style.left = x + 'px'; not.style.top = y + 'px';
  not.classList.toggle('ustte', ust);
  not.style.setProperty('--ok', Math.max(14, Math.min(w - 14, r.left + r.width / 2 - x)) + 'px');
}
function gizle(odakGeri) {
  clearTimeout(gosterT); clearTimeout(gizleT);
  if (!acik) return;
  const b = acik; acik = null; sabit = false;
  b.setAttribute('aria-expanded', 'false'); b.removeAttribute('aria-describedby');
  not.classList.remove('acik'); not.hidden = true;
  if (odakGeri && document.activeElement !== b && b.isConnected) b.focus({ preventScroll: true });
}

/* ---------------- Lügatçe: sayfa sonundaki tam liste ---------------- */
function lugatce(veri) {
  const yer = document.getElementById('lugatce'); if (!yer) return;
  const sirali = [...sozluk].sort((a, b) => a.kelime.localeCompare(b.kelime, 'tr'));
  const det = yer.querySelector('details'); const ozet = det.querySelector('summary .lc-sayi');
  if (ozet) ozet.textContent = `${sirali.length} kelime`;
  const liste = yer.querySelector('.lc-liste'); liste.innerHTML = '';
  let harf = '';
  sirali.forEach(k => {
    const h = k.kelime.charAt(0).toLocaleUpperCase('tr').normalize('NFD').charAt(0);
    const bas = { 'Ç': 'Ç', 'Ş': 'Ş', 'Ö': 'Ö', 'Ü': 'Ü', 'İ': 'İ' }[k.kelime.charAt(0).toLocaleUpperCase('tr')] || h;
    if (bas !== harf) { harf = bas; const dt = document.createElement('dt'); dt.className = 'lc-harf'; dt.textContent = harf; dt.setAttribute('aria-hidden', 'true'); liste.append(dt); }
    const dt = document.createElement('dt'); dt.id = 'lc-' + k._i;
    dt.innerHTML = '<span class="lc-kelime"></span> <span class="lc-koken"></span>';
    dt.querySelector('.lc-kelime').textContent = k.kelime;
    dt.querySelector('.lc-koken').textContent = k.koken || '';
    const dd = document.createElement('dd');
    dd.textContent = k.anlam + ' ';
    const kn = document.createElement('span'); kn.className = 'lc-kaynak'; kn.textContent = (k.kaynak || []).map(id => kaynakAd[id] || id).join('; ');
    dd.append(kn);
    liste.append(dt, dd);
  });
  const acY = det.querySelector('.lc-ac');
  det.addEventListener('toggle', () => { if (acY) acY.textContent = det.open ? 'Listeyi kapat' : 'Bütün kelimeleri göster'; });
  det.addEventListener('toggle', () => audio.sfx(det.open ? 'sayfa' : 'tik', { gain: det.open ? 0.14 : 0.07 }));
}

export function yeniKok(el) { if (bul && el) gozle(el); }
