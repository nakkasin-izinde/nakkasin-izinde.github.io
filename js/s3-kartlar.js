// 4. bölüm: Kavram Sandığı, dönen kavram kartları — ekibin tasarımı: lacivert zemin, âhar kart, varak çerçeve.
import audio from './audio.js';
import { lobedPath, RUMI, reduced } from './fx.js';

const GORSELLI = new Set([2, 3, 4, 6, 7, 8, 10, 11, 12, 13, 14]);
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
    <div class="s3-izgara"></div>`;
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
    : `<span class="gorsel tezhip">${tezhipOn()}<small>Bu kavram için minyatür detayı eklenmedi.</small></span>`;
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

function minyatureGit(id) {
  const hedef = document.getElementById('sahneler');
  window.dispatchEvent(new CustomEvent('ni:minyatur', { detail: { id } }));
  hedef && hedef.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
}

function kartiAc(no) {
  const d = document.getElementById('kart-' + no);
  if (!d) return;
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
