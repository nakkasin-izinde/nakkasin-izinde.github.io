// 4. bölüm: Kavram Sandığı, dönen kavram kartları — ekibin tasarımı: lacivert zemin, âhar kart, varak çerçeve.
import audio from './audio.js';
import { lobedPath, RUMI, reduced } from './fx.js';

const GORSELLI = new Set([1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17]);
// dört minyatürün dışından gelen görseller: nahıl (Sûrnâme'nin başka bir yaprağı), tulumlu figürler (21b) ve esnaf kesiti
const BASKA = { 9: ['assets/atolye/esnaf-2.webp', ''] };
const gorselYol = no => GORSELLI.has(no) ? `assets/kart/kart-${iki(no)}.webp` : BASKA[no] && BASKA[no][0];
const iki = n => String(n).padStart(2, '0');
let kok, kartlar = [], minler = [], kartEl = {}, suzgecBtn = [];

const suslu = `<svg class="suslu" viewBox="0 0 70 14" aria-hidden="true"><path d="M2 7h22M46 7h22" stroke="currentColor" stroke-width="1"/><path d="M35 1c4 3 8 4 10 6-2 2-6 3-10 6-4-3-8-4-10-6 2-2 6-3 10-6z" fill="currentColor"/><circle cx="24" cy="7" r="1.6" fill="currentColor"/><circle cx="46" cy="7" r="1.6" fill="currentColor"/></svg>`;
const tezhipOn = () => {
  let r = ''; for (let i = 0; i < 8; i++) r += `<path d="${RUMI}" transform="rotate(${i * 45}) translate(18 0) scale(.62)"/>`;
  return `<svg viewBox="-80 -80 160 160" aria-hidden="true"><path d="${lobedPath(74, 74, 16, .06)}" fill="url(#varakG)"/><path d="${lobedPath(62, 62, 16, .06)}" fill="#0c1830"/><g fill="url(#varakG)">${r}</g><circle r="9" fill="url(#varakG)"/></svg>`;
};

export function mount(el, v) {
  kok = el;
  kartlar = (v && v.kartlar) || [];
  minler = ((v && v.sahneler && v.sahneler.minyaturler) || []);
  el.innerHTML = `
    <div class="s3-ust">
      <div class="s3-suzgec" role="group" aria-label="Minyatüre göre süz"></div>
      <p class="s3-ipucu" aria-hidden="true"><svg viewBox="0 0 58 40"><path d="M4 14C16 2 38 2 52 12" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="3 3"/><path d="M48 7l5 5-7 2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M26 38v-9c-3-2-6-5-5-7 1-1 3 0 5 2v-11c0-2 3-2 3 0v8c0-2 3-2 3 0v1c0-2 3-2 3 0v1c0-2 3-2 3 0v7c0 4-2 6-3 8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>Dokunulduğunda kart çevrilir</p>
    </div>
    <div class="s3-izgara"></div>
    <div class="s3-av" hidden></div>
    <nav class="alt-gez s3-gez" aria-label="Gezinme"><button type="button" data-yon="-1" aria-label="Önceki kartlar"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2L4 8l6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Önceki</span></button><span class="alt-say" aria-live="polite"></span><button type="button" class="ileri" data-yon="1" aria-label="Sonraki kartlar"><span>Sonraki</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button></nav>`;
  const ab = document.createElement('button'); ab.type = 'button'; ab.className = 's3-av-ac'; ab.textContent = 'Kavram avı';
  ab.addEventListener('click', () => (avAcik() ? avKapat() : avBasla())); el.querySelector('.s3-ust').append(ab);
  const sz = el.querySelector('.s3-suzgec');
  const secenek = [{ id: '', ad: 'Tümü' }, ...minler.filter(m => (m.kartlar || []).length)];
  secenek.forEach(m => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = m.ad; b.dataset.id = m.id;
    b.setAttribute('aria-pressed', m.id === '' ? 'true' : 'false');
    b.addEventListener('click', () => suz(m.id));
    sz.append(b); suzgecBtn.push(b);
  });
  const iz = el.querySelector('.s3-izgara');
  kartlar.forEach(k => iz.append(kartYap(k)));
  // alttaki düğmeler: bir karta kadar kaydırır; sayaç en soldaki (telefonda ortadaki) kartı söyler
  const gez = el.querySelector('.s3-gez'), say = gez.querySelector('.alt-say'), [gb, ib] = gez.querySelectorAll('button');
  const gorunen = () => [...iz.querySelectorAll('.kart')].filter(k => !k.hidden);
  const guncel = () => { const L = gorunen(); if (!L.length || !iz.clientWidth) return; const r = iz.getBoundingClientRect(), T = L.map(k => k.getBoundingClientRect());
    const a = T.findIndex(q => (q.left + q.right) / 2 > r.left), b = T.length - 1 - [...T].reverse().findIndex(q => (q.left + q.right) / 2 < r.right);
    say.textContent = a === b ? `${a + 1} / ${L.length}` : `${a + 1}-${b + 1} / ${L.length}`; gb.disabled = iz.scrollLeft < 4; ib.disabled = iz.scrollLeft > iz.scrollWidth - iz.clientWidth - 4; };
  gez.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const L = gorunen(); if (!L.length) return; const adim = L.length > 1 ? L[1].offsetLeft - L[0].offsetLeft : iz.clientWidth;
    audio.sfx('tik', { gain: .1 }); iz.scrollBy({ left: +b.dataset.yon * adim * Math.max(1, Math.floor(iz.clientWidth / adim)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
  iz.addEventListener('scroll', guncel, { passive: true }); new ResizeObserver(guncel).observe(iz); new MutationObserver(guncel).observe(iz, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  // kartlar yan yana tek sırada: fare tekerleği sırayı yana kaydırır
  iz.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || iz.scrollWidth <= iz.clientWidth || e.target.closest('.kart-arka .icerik')) return;
    e.preventDefault(); iz.scrollBy({ left: e.deltaY * 1.2 });
  }, { passive: false });
  addEventListener('ni:kart', e => { const b = kok.closest('.bolum'); if (!b || !b.hidden) kartiAc(+e.detail.no); });
}

function gorulduguMinler(no) { return minler.filter(m => (m.kartlar || []).includes(no)); }

function kartYap(k) {
  const d = document.createElement('article');
  d.className = 'kart'; d.id = 'kart-' + k.no;
  d.setAttribute('aria-label', k.ad);
  const gorsel = GORSELLI.has(k.no)
    ? `<span class="gorsel"><img src="assets/kart/kart-${iki(k.no)}.webp" alt="" loading="lazy" width="400" height="500"></span>`
    : BASKA[k.no] ? `<span class="gorsel${k.no === 9 ? ' kesit' : ''}"><img src="${BASKA[k.no][0]}" alt="" loading="lazy" width="400" height="500">${BASKA[k.no][1] ? `<small>${BASKA[k.no][1]}</small>` : ''}</span>`
    : `<span class="gorsel tezhip">${tezhipOn()}</span>`;
  d.innerHTML = `
    <div class="kart-ic">
      <div class="kart-yuz kart-on-yuz">
        <button type="button" class="kart-on" aria-expanded="false">${gorsel}<span class="kart-cerceve" aria-hidden="true"></span><span class="serit"></span><span class="gizli">: kartı çevir</span></button>
      </div>
      <div class="kart-yuz kart-arka" aria-hidden="true">
        <span class="kart-cerceve" aria-hidden="true"></span>
        <button type="button" class="geri" aria-label="Kartı geri çevir" tabindex="-1"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.5M3 2v3h3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
        <div class="icerik">
          ${suslu}<h3></h3>
          <h4>Nedir?</h4><p data-a="kavram"></p>
          <h4>Minyatürde</h4><p data-a="analiz"></p>
          <h4>Edebiyatta</h4><p data-a="bag"></p>
          <p class="gorulen"></p>
        </div>
      </div>
    </div>`;
  d.querySelector('.serit').textContent = k.ad;
  d.querySelector('.kart-arka h3').textContent = k.ad;
  d.querySelectorAll('[data-a]').forEach(p => { p.textContent = k[p.dataset.a] || ''; });
  const gm = gorulduguMinler(k.no), gp = d.querySelector('.gorulen');
  if (gm.length) {
    gp.append('Görüldüğü minyatürler: ');
    gm.forEach((m, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = m.ad; b.tabIndex = -1;
      b.addEventListener('click', e => { e.stopPropagation(); minyatureGit(m.id); });
      gp.append(b); if (i < gm.length - 1) gp.append(', ');
    });
  } else gp.remove();
  const on = d.querySelector('.kart-on'), arka = d.querySelector('.kart-arka');
  on.addEventListener('click', () => cevir(d, true, true));
  arka.addEventListener('click', e => { if (e.target.closest('.gorulen button')) return; if (e.target.closest('.icerik') && getSelection && String(getSelection()).length) return; cevir(d, false, true); });
  arka.addEventListener('keydown', e => { if (e.key === 'Escape') cevir(d, false, true); });
  return d;
}

const ilerle = (ad, n, top) => { try { window.dispatchEvent(new CustomEvent('ni:ilerleme', { detail: { ad, n, top } })); } catch (e) {} };
const cevrilen = new Set(); const KART_HEDEF = 6;
function cevir(d, acik, odak) {
  if (d.classList.contains('cevrik') === acik) return;
  d.classList.toggle('cevrik', acik);
  if (acik) { cevrilen.add(d); ilerle('kartlar', Math.min(cevrilen.size, KART_HEDEF), KART_HEDEF); }
  audio.sfx('cevir');
  const on = d.querySelector('.kart-on'), arka = d.querySelector('.kart-arka');
  on.setAttribute('aria-expanded', acik ? 'true' : 'false');
  arka.setAttribute('aria-hidden', acik ? 'false' : 'true');
  on.tabIndex = acik ? -1 : 0;
  arka.querySelectorAll('button').forEach(b => { b.tabIndex = acik ? 0 : -1; });
  if (odak) setTimeout(() => (acik ? arka.querySelector('.geri') : on).focus({ preventScroll: true }), reduced() ? 0 : 420);
}

function suz(id) {
  suzgecBtn.forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'));
  const m = minler.find(x => x.id === id);
  const izin = m ? new Set(m.kartlar || []) : null;
  kartlar.forEach(k => { const d = document.getElementById('kart-' + k.no); if (d) d.hidden = !!izin && !izin.has(k.no); });
  audio.sfx('tik');
  dagit();
}

// ---- kavram avı: tanımı oku, doğru kartı seç ----
let av = null;
const avAcik = () => !!av, karis = L => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// tanımda kartın adı geçiyorsa yerine boşluk konur
function ortulu(k) {
  const kok4 = k.ad.toLocaleLowerCase('tr').split(/[^a-zçğıöşüâîû]+/).filter(x => x.length > 3).map(x => x.slice(0, 4));
  return k.kavram.replace(/[A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]+/g, w => (kok4.includes(w.toLocaleLowerCase('tr').slice(0, 4)) ? '………' : w));
}
function avBasla() {
  const p = kok.querySelector('.s3-av'); kok.classList.add('avda'); p.hidden = false; kok.querySelector('.s3-av-ac').textContent = 'Kartlara dön';
  av = { sira: karis(kartlar).slice(0, 6), n: 0, dogru: 0 }; audio.sfx('zil', { gain: .06 }); avSor();
}
function avKapat() { av = null; kok.classList.remove('avda'); kok.querySelector('.s3-av').hidden = true; kok.querySelector('.s3-av-ac').textContent = 'Kavram avı'; audio.sfx('sayfa', { gain: .12 }); dagit(); }
function avSor() {
  const p = kok.querySelector('.s3-av'), k = av.sira[av.n], S = karis([k, ...karis(kartlar.filter(x => x !== k)).slice(0, 2)]);
  p.innerHTML = `<p class="s3-av-ust"><span>${av.n + 1} / ${av.sira.length}</span><span class="s3-av-isaret" aria-hidden="true">${av.sira.map((_, i) => `<i class="${i < av.n ? (av.sonuc[i] ? 'dolu' : 'bos') : ''}"></i>`).join('')}</span></p>
    <p class="s3-av-tanim" tabindex="-1"></p>
    <div class="s3-av-sec">${S.map(x => `<button type="button" data-no="${x.no}"><img src="${gorselYol(x.no)}" alt="" width="400" height="500"><span></span></button>`).join('')}</div>
    <p class="s3-av-soz" aria-live="polite">Bu tanım hangi kartın?</p>`;
  av.sonuc ||= []; const t = p.querySelector('.s3-av-tanim'); t.textContent = ortulu(k); t.focus({ preventScroll: true });
  let ilk = true;
  p.querySelectorAll('.s3-av-sec button').forEach((b, i) => { b.querySelector('span').textContent = S[i].ad;
    b.addEventListener('click', () => {
      if (av.bekle) return; const soz = p.querySelector('.s3-av-soz');
      if (S[i] !== k) { ilk = false; b.classList.add('yanlis'); b.disabled = true; audio.sfx('tik', { gain: .1 }); soz.textContent = `${S[i].ad}: ${S[i].kavram}`; return; }
      b.classList.add('dogru'); av.sonuc[av.n] = ilk; if (ilk) av.dogru++; t.textContent = k.kavram; audio.sfx('selam', { gain: .16 });
      soz.textContent = ''; const d = document.createElement('button'); d.type = 'button'; d.className = 'dugme altin'; d.textContent = av.n < av.sira.length - 1 ? 'Sıradaki tanım' : 'Sonucu gör';
      av.bekle = true; d.addEventListener('click', () => { av.bekle = false; av.n++; audio.sfx('cevir'); if (av.n < av.sira.length) avSor(); else avBitir(); }); soz.append(d); d.focus({ preventScroll: true });
    }); });
}
function avBitir() {
  const p = kok.querySelector('.s3-av'), hepsi = av.dogru === av.sira.length; audio.sfx('ding', { gain: .2 });
  p.innerHTML = `<div class="s3-av-son">${tezhipOn()}<p class="s3-av-tanim"></p><p class="s3-av-soz"></p><div class="s3-av-dugme"><button type="button" class="dugme altin" data-is="yine">Yeniden oyna</button><button type="button" class="dugme" data-is="don">Kartlara dön</button></div></div>`;
  p.querySelector('.s3-av-tanim').textContent = `${av.sira.length} tanımın ${av.dogru} tanesini ilk seferde bildin.`;
  p.querySelector('.s3-av-soz').textContent = hepsi ? 'Sandıktaki kavramlar artık senin.' : 'Kartları çevirip bir daha bak, sonra yeniden dene.';
  p.querySelector('[data-is="yine"]').addEventListener('click', avBasla); p.querySelector('[data-is="don"]').addEventListener('click', avKapat);
}

function minyatureGit(id) {
  const hedef = document.getElementById('sahneler');
  window.dispatchEvent(new CustomEvent('ni:minyatur', { detail: { id } }));
  hedef && hedef.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
}

function kartiAc(no) {
  const d = document.getElementById('kart-' + no);
  if (!d) return;
  if (avAcik()) avKapat();
  if (d.hidden) suz('');
  d.classList.remove('dagit'); d.classList.add('dagildi');
  d.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center', inline: 'center' });
  d.classList.remove('vurgu'); void d.offsetWidth; d.classList.add('vurgu');
  setTimeout(() => d.classList.remove('vurgu'), 3800);
  setTimeout(() => cevir(d, true, true), reduced() ? 0 : 750);
}

/* Kartlar sayfaya girince sırayla, görünür oldukça dağıtılır */
let gozcu = null, kuyruk = [], kuyrukT = 0;
function sirayaKoy(d) {
  kuyruk.push(d);
  if (!kuyrukT) isle();
}
function isle() {
  const d = kuyruk.shift();
  if (!d) { kuyrukT = 0; return; }
  d.classList.remove('dagit'); d.classList.add('dagildi');
  audio.sfx('sayfa', { gain: 0.12 });
  kuyrukT = setTimeout(isle, 130);
}
function dagit() {
  if (!kok) return;
  if (gozcu) gozcu.disconnect();
  clearTimeout(kuyrukT); kuyrukT = 0; kuyruk = [];
  const hepsi = [...kok.querySelectorAll('.kart')];
  if (reduced() || !('IntersectionObserver' in window)) { hepsi.forEach(d => d.classList.remove('dagit', 'dagildi')); return; }
  hepsi.forEach(d => { d.classList.remove('dagildi'); if (!d.classList.contains('cevrik')) d.classList.add('dagit'); });
  gozcu = new IntersectionObserver(gs => {
    gs.filter(g => g.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach(g => { gozcu.unobserve(g.target); if (g.target.classList.contains('dagit')) sirayaKoy(g.target); });
  }, { threshold: 0.12 });
  hepsi.forEach(d => { if (!d.hidden && d.classList.contains('dagit')) gozcu.observe(d); });
}

export function enter() { requestAnimationFrame(() => setTimeout(dagit, 250)); }
export function leave() { if (gozcu) gozcu.disconnect(); clearTimeout(kuyrukT); kuyrukT = 0; kuyruk = []; }
