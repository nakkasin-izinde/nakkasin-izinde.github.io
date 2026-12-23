// 3. bölüm: Nakış Rehberi — âhar kâğıt üstünde açık kitap; büyüteç, işaretler, sayfa çevirme.
import audio from './audio.js';
import { reduced, kosebentSVG } from './fx.js';

const SIRA = ['merdiven', 'halic', 'fil', 'kale', 'mehter'];
const KITAP_KUNYE = 'Açıklama: M. Tulum, Surname-i Vehbi, Ketebe Yayınları, 2021.'; // metinler kitaptan aynen alınır (data/sahneler.json, "kitap")
const BUYUT = 2.2;

let snAlinti = {}, snKaynak = {};
let kok, liste = [], secili = 0, kitap, solSayfa, sagSayfa, sekmeler = [], kartAd = {}, acikBalon = null, degisiyor = false;

export function mount(el, v) {
  kok = el;
  const mins = [...((v && v.sahneler && v.sahneler.minyaturler) || []), ...((v && v.ek) || [])];
  liste = SIRA.map(id => mins.find(m => m.id === id)).filter(Boolean);
  ((v && v.kartlar) || []).forEach(k => { kartAd[k.no] = k.ad; });
  const sn = (v && v.surname) || {};
  (sn.kaynaklar || []).forEach(k => { snKaynak[k.id] = k; });
  (sn.alintilar || []).forEach(a => { if (a && a.minyatur && a.metin && !snAlinti[a.minyatur]) snAlinti[a.minyatur] = a; });
  if (!liste.length) { el.innerHTML = '<div class="hazirlaniyor"><p>Sahne açıklamaları hazırlanıyor.</p></div>'; return; }
  el.innerHTML = `
    <div class="s2-sekme" role="tablist" aria-label="Minyatür seç"></div>
    <div class="s2-kitap" id="s2-kitap" role="tabpanel">
      <div class="s2-sayfa sol"></div>
      <div class="s2-sayfa sag"></div>
      <div class="s2-yaprak" aria-hidden="true"><div class="yuz"></div><div class="yuz arka"></div></div>
    </div>
    <nav class="alt-gez s2-gez" aria-label="Gezinme"><button type="button" data-yon="-1" aria-label="Önceki minyatürün sayfası"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2L4 8l6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Önceki</span></button><span class="alt-say" aria-live="polite"></span><button type="button" class="ileri" data-yon="1" aria-label="Sonraki minyatürün sayfası"><span>Sonraki</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button></nav>`;
  kitap = el.querySelector('.s2-kitap'); solSayfa = el.querySelector('.s2-sayfa.sol'); sagSayfa = el.querySelector('.s2-sayfa.sag');
  const sk = el.querySelector('.s2-sekme');
  liste.forEach((m, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 's2-kitap');
    b.innerHTML = `<img src="assets/kart/kucuk-${m.id}.webp" alt="" loading="lazy" width="30" height="40"><span></span>`;
    b.querySelector('span').textContent = m.ad;
    b.addEventListener('click', () => git(i));
    sk.append(b); sekmeler.push(b);
  });
  sk.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault(); const n = (secili + (e.key === 'ArrowRight' ? 1 : -1) + liste.length) % liste.length; git(n); sekmeler[n].focus();
  });
  el.querySelectorAll('.s2-gez button').forEach(b => b.addEventListener('click', () => git((secili + +b.dataset.yon + liste.length) % liste.length)));
  document.addEventListener('click', e => { if (acikBalon && !e.target.closest('.s2-balon, .s2-nokta')) balonKapat(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && acikBalon) { const b = acikBalon.nokta; balonKapat(); b.focus(); } });
  addEventListener('ni:minyatur', e => { const i = liste.findIndex(m => m.id === e.detail.id); if (i >= 0) git(i); });
  goster(0);
}

function git(i) {
  if (i === secili || degisiyor) return;
  const ileri = i > secili;
  audio.sfx('sayfa');
  if (reduced()) { goster(i); return; }
  degisiyor = true;
  const yap = kitap.querySelector('.s2-yaprak');
  yap.className = 's2-yaprak ' + (ileri ? 'ileri' : 'geri');
  kitap.classList.add('degisiyor');
  setTimeout(() => goster(i), 330);
  setTimeout(() => { yap.className = 's2-yaprak'; kitap.classList.remove('degisiyor'); degisiyor = false; }, 720);
}

const ilerle = (ad, n, top) => { try { window.dispatchEvent(new CustomEvent('ni:ilerleme', { detail: { ad, n, top } })); } catch (e) {} };
const gorulenS = new Set();
function goster(i) {
  secili = i; balonKapat();
  gorulenS.add(i); ilerle('sahneler', gorulenS.size, liste.length);
  const m = liste[i];
  kok.querySelector('.s2-gez .alt-say').textContent = `${i + 1} / ${liste.length}`;
  sekmeler.forEach((b, k) => { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
  { const b = sekmeler[i], s = b.parentElement; s.scrollLeft = b.offsetLeft - s.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } // telefonda seçili sekme görünür kalsın
  kitap.setAttribute('aria-label', m.ad);
  const kunye = [m.yaprak && `Sûrnâme-i Vehbî, yaprak ${m.yaprak}`, m.sayfa && `tıpkıbasım sayfa ${m.sayfa}`].filter(Boolean).join(', ') || (m.id === 'mehter' ? 'Ekibimizin verdiği renkli baskı' : '');
  solSayfa.innerHTML = `<figure style="margin:0"><div class="s2-resim"><img src="assets/min/${m.id}.jpg" alt="" loading="lazy" width="1411" height="2215"><div class="s2-lup" aria-hidden="true"></div></div><figcaption class="s2-kunye"></figcaption></figure>`;
  const img = solSayfa.querySelector('img');
  img.alt = m.ad + ' minyatürü';
  solSayfa.querySelector('.s2-kunye').textContent = kunye;
  const resim = solSayfa.querySelector('.s2-resim');
  (m.noktalar || []).forEach(n => noktaEkle(resim, n));
  lupKur(resim, img, `assets/min/${m.id}.jpg`);
  sagSayfa.innerHTML = '<h3 class="s2-sag-ad"></h3><div class="s2-acik"></div>';
  sagSayfa.querySelector('.s2-sag-ad').textContent = m.ad;
  kitap.classList.remove('avda'); av = null;
  if ((m.noktalar || []).length > 3) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'dugme s2-av-ac'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg><span></span>';
    b.querySelector('span').textContent = avBiten.has(m.id) ? 'Göz avını yeniden oyna' : 'Göz avı: ayrıntıyı resimde bul';
    b.addEventListener('click', () => avBasla(m)); sagSayfa.querySelector('.s2-sag-ad').after(b);
  }
  const ac = sagSayfa.querySelector('.s2-acik');
  const k = m.kitap || {}, yaz = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; e.textContent = String(yazi).replace(/'/g, '’'); ac.append(e); };
  if (k.gun) yaz('p', 's2-gun', k.gun);
  if (k.baslik) yaz('h4', '', k.baslik);
  (k.giris || []).forEach(p => yaz('p', '', p));
  if (k.giris) yaz('h4', '', `Bu yaprakta (${m.yaprak})`);
  (k.metin || []).forEach(p => yaz('p', '', p));
  if (k.metin) yaz('p', 's2-kitap-kunye', KITAP_KUNYE);
  const al = snAlinti[m.id]; if (al) sagSayfa.append(surnameKutusu(al));
  sagSayfa.scrollTop = 0;
}

// "Sûrnâme'den": minyatürün ilgili olduğu sahneyi Vehbî'nin kendi nesrinden kısa bir parçayla gösterir
const kisaAd = id => { const k = snKaynak[id]; if (!k) return ''; const ad = k.kunye.split(',')[0].trim().split(' ').pop(); const yil = (k.kunye.match(/(19|20)\d\d/) || [''])[0]; return `${ad} ${yil}`.trim(); };
function surnameKutusu(a) {
  const d = document.createElement('aside'); d.className = 'sn-kutu';
  d.setAttribute('aria-labelledby', 'sn-bas-' + a.id);
  const ceviri = a.tur === 'ceviriyazi';
  d.innerHTML = kosebentSVG().replace('class="kosebent"', 'class="kosebent sn-k1"') + kosebentSVG().replace('class="kosebent"', 'class="kosebent sn-k2"') +
    `<h4 class="sn-bas" id="sn-bas-${a.id}">Sûrnâme'den</h4><p class="sn-baglam"></p><blockquote class="sn-metin"><p></p></blockquote><p class="sn-sade"><span class="sn-etiket"></span> <span class="sn-sade-m"></span></p>`;
  d.querySelector('.sn-baglam').textContent = a.baglam || '';
  const bq = d.querySelector('.sn-metin');
  bq.querySelector('p').textContent = a.metin;
  if (!ceviri) bq.setAttribute('aria-label', "Mertol Tulum'un bugünkü Türkçe aktarımı");
  d.querySelector('.sn-etiket').textContent = ceviri ? 'Bugünkü Türkçesiyle:' : 'Kısaca:';
  d.querySelector('.sn-sade-m').textContent = a.sade || '';
  const kaynak = ceviri ? `Seyyid Vehbî, Sûrnâme, çeviriyazı Mertol Tulum (2008), s. ${a.sayfa}` : `Seyyid Vehbî, Sûrnâme, Mertol Tulum'un bugünkü Türkçe aktarımı (2008), s. ${a.sayfa}`;
  const akt = a.aktaran ? `; aktaran: ${kisaAd(a.aktaran)}${a.aktaran_sayfa ? ', s. ' + a.aktaran_sayfa : ''}` : '';
  return d;
}

const oran = v => { v = +v || 0; return v > 1 ? v / 100 : v; };
function noktaEkle(resim, n) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 's2-nokta';
  b.style.left = (oran(n.x) * 100) + '%'; b.style.top = (oran(n.y) * 100) + '%';
  b.setAttribute('aria-label', n.etiket); b.setAttribute('aria-expanded', 'false');
  b.addEventListener('click', e => { e.stopPropagation(); acikBalon && acikBalon.nokta === b ? balonKapat() : balonAc(resim, b, n); });
  resim.append(b);
}
function balonAc(resim, b, n) {
  balonKapat();
  audio.sfx('tik');
  const d = document.createElement('div'); d.className = 's2-balon'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', n.etiket);
  const p = document.createElement('p'); p.textContent = n.etiket; d.append(p);
  if (n.kart) {
    const k = document.createElement('button'); k.type = 'button'; k.className = 'dugme';
    k.textContent = 'Kavram kartını aç' + (kartAd[n.kart] ? `: ${kartAd[n.kart]}` : '');
    k.addEventListener('click', () => { balonKapat(); window.dispatchEvent(new CustomEvent('ni:kart', { detail: { no: n.kart } })); });
    d.append(k);
  }
  resim.append(d);
  // konum: noktanın altında, resim içinde kalacak biçimde
  const x = oran(n.x), y = oran(n.y), W = resim.clientWidth, H = resim.clientHeight;
  const bw = d.offsetWidth, bh = d.offsetHeight;
  let left = x * W - bw / 2; left = Math.max(6, Math.min(W - bw - 6, left));
  let top = y * H + 26; if (top + bh > H - 6) top = y * H - bh - 26;
  d.style.left = left + 'px'; d.style.top = Math.max(6, top) + 'px';
  b.setAttribute('aria-expanded', 'true');
  acikBalon = { d, nokta: b };
  const ilk = d.querySelector('button'); ilk && ilk.focus({ preventScroll: true });
}
function balonKapat() {
  if (!acikBalon) return;
  acikBalon.d.remove(); acikBalon.nokta.setAttribute('aria-expanded', 'false'); acikBalon = null;
}

function lupKur(resim, img, src) {
  const lup = resim.querySelector('.s2-lup');
  lup.style.backgroundImage = `url("${src}")`;
  const yerlestir = (cx, cy) => {
    const r = resim.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, cx - r.left)), y = Math.max(0, Math.min(r.height, cy - r.top));
    lup.style.left = x + 'px'; lup.style.top = y + 'px';
    const bw = r.width * BUYUT, bh = r.height * BUYUT, L = lup.offsetWidth / 2;
    lup.style.backgroundSize = `${bw}px ${bh}px`;
    lup.style.backgroundPosition = `${-(x * BUYUT - L)}px ${-(y * BUYUT - L)}px`;
  };
  resim.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { lup.classList.add('acik'); yerlestir(e.clientX, e.clientY); } });
  resim.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') lup.classList.remove('acik'); });
  // dokunmatik: basılı tut
  let zaman = 0, bas = null, aktif = false;
  resim.addEventListener('touchstart', e => {
    if (e.target.closest('.s2-nokta, .s2-balon')) return;
    const t = e.touches[0]; bas = { x: t.clientX, y: t.clientY };
    clearTimeout(zaman);
    zaman = setTimeout(() => { aktif = true; lup.classList.add('acik'); yerlestir(bas.x, bas.y); }, 280);
  }, { passive: true });
  resim.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (aktif) { e.preventDefault(); yerlestir(t.clientX, t.clientY); }
    else if (bas && Math.hypot(t.clientX - bas.x, t.clientY - bas.y) > 10) clearTimeout(zaman);
  }, { passive: false });
  const bitir = () => { clearTimeout(zaman); aktif = false; bas = null; lup.classList.remove('acik'); };
  resim.addEventListener('touchend', bitir); resim.addEventListener('touchcancel', bitir);
  resim.addEventListener('contextmenu', e => e.preventDefault());
}

// ---- göz avı: adı söylenen ayrıntı resimde aranır ----
let av = null; const avBiten = new Set();
function avBasla(m) {
  balonKapat(); kitap.classList.add('avda'); audio.sfx('zil', { gain: 0.06 });
  const L = [...m.noktalar]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  av = { m, L: L.slice(0, 5), n: 0, yanlis: 0, resim: solSayfa.querySelector('.s2-resim') };
  sagSayfa.innerHTML = `<div class="s2-av"><p class="s2-av-ust"><span class="s2-av-say"></span><span class="s2-av-isaret" aria-hidden="true">${'<i></i>'.repeat(av.L.length)}</span></p>
    <h3 class="s2-av-hedef" tabindex="-1" aria-live="polite"></h3><p class="s2-av-soz" aria-live="polite"></p>
    <div class="s2-av-dugme"><button type="button" class="dugme" data-is="ipucu">İpucu</button><button type="button" class="dugme" data-is="birak">Bırak</button></div></div>`;
  sagSayfa.querySelector('[data-is="birak"]').addEventListener('click', () => { audio.sfx('sayfa', { gain: .12 }); goster(secili); });
  sagSayfa.querySelector('[data-is="ipucu"]').addEventListener('click', () => avIsaret('ipucu'));
  if (!av.resim.dataset.av) { av.resim.dataset.av = '1'; av.resim.addEventListener('click', avTikla); }
  sagSayfa.scrollTop = 0; avSor();
}
function avSor() {
  const n = av.L[av.n], q = s => sagSayfa.querySelector(s);
  q('.s2-av-say').textContent = `Göz avı, ${av.n + 1} / ${av.L.length}`; q('.s2-av-hedef').textContent = n.etiket; q('.s2-av-hedef').focus({ preventScroll: true });
  q('.s2-av-soz').textContent = av.n ? '' : 'Bunu resimde bul ve üstüne dokun.';
}
function avIsaret(tur, x, y) {
  const n = av.L[av.n], i = document.createElement('i'); i.className = 's2-av-halka ' + tur;
  i.style.left = (x ?? oran(n.x)) * 100 + '%'; i.style.top = (y ?? oran(n.y)) * 100 + '%'; av.resim.append(i);
  if (tur !== 'dogru') setTimeout(() => i.remove(), tur === 'ipucu' ? 1800 : 700);
}
function avTikla(e) {
  if (!av || av.bekle || av.n >= av.L.length) return;
  const r = av.resim.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, n = av.L[av.n], O = r.height / r.width;
  const uz = k => Math.hypot(oran(k.x) - x, (oran(k.y) - y) * O), d = uz(n), soz = sagSayfa.querySelector('.s2-av-soz');
  if (d < .15) {
    avIsaret('dogru'); sagSayfa.querySelectorAll('.s2-av-isaret i')[av.n].classList.add('dolu'); audio.sfx(av.n === av.L.length - 1 ? 'ding' : 'selam', { gain: .16 });
    soz.textContent = 'Buldun.'; av.bekle = true; const bu = av;
    setTimeout(() => { if (av !== bu) return; av.bekle = false; av.n++; if (av.n < av.L.length) avSor(); else avBitir(); }, 900);
  } else {
    av.yanlis++; avIsaret('yanlis', x, y); audio.sfx('tik', { gain: .1 });
    const o = av.m.noktalar.filter(k => k !== n).sort((a, b) => uz(a) - uz(b))[0];
    soz.textContent = o && uz(o) < .1 ? `Orası başka: ${o.etiket}.` : d < .3 ? 'Çok yaklaştın.' : 'Burada değil. Büyüteçle gez.';
    if (av.yanlis % 4 === 0) avIsaret('ipucu');
  }
}
function avBitir() {
  avBiten.add(av.m.id);
  sagSayfa.innerHTML = `<div class="s2-av"><h3 class="s2-av-hedef" tabindex="-1">Bir nakkaş gibi baktın.</h3><p class="s2-av-soz"></p><div class="s2-av-dugme"><button type="button" class="dugme">Sayfayı oku</button></div></div>`;
  sagSayfa.querySelector('.s2-av-soz').textContent = `${av.L.length} ayrıntıyı buldun${av.yanlis ? '' : ', hem de hiç şaşmadan'}. Minyatür her köşesinde ayrı bir şey anlatır; şimdi sayfada ne yazdığını oku.`;
  const b = sagSayfa.querySelector('button'); b.addEventListener('click', () => { audio.sfx('sayfa', { gain: .14 }); goster(secili); }); b.focus({ preventScroll: true });
}

export function enter() {}
export function leave() { balonKapat(); }
