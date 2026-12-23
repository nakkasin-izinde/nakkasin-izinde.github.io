// 2. bölüm: Canlı Nakış — hayal perdesi sahnesi. Beş minyatür, her biri 15 saniyelik sessiz video (assets/video/<ad>.mp4).
// Videolarda yalnızca minyatürün kendi pikselleri oynar; resme yeni bir şey eklenmez. Altyazı sayfada yazıdır (data/sahneler.json, "hikaye": üç cümle, beşer saniye).
import audio from './audio.js';
import { inkCancel } from './fx.js';

const SIRA = ['kale', 'halic', 'fil', 'mehter', 'merdiven']; // şenliğin gün sırası
const MUZIK = { halic: 'halic', kale: 'gece', fil: 'gece', mehter: 'mehter', merdiven: 'saray' };
const BOLUM = 5; // her altyazı kaç saniye

let kok, liste = [], secili = 0, gorunur = false, video, ekranEl, tamBtn, yaziEl, hikayeEl, adEl, kunyeEl, tamHikaye, seritBtn = [], cumle = -1, enCok = 0, izlendi = false;
const ilerle = (ad, n, top) => { try { window.dispatchEvent(new CustomEvent('ni:ilerleme', { detail: { ad, n, top } })); } catch (e) {} };
const TAM_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 6V1.5H6M10 1.5h4.5V6M14.5 10v4.5H10M6 14.5H1.5V10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

export function mount(el, v) {
  kok = el;
  const mins = [...((v && v.sahneler && v.sahneler.minyaturler) || []), ...((v && v.ek) || [])];
  liste = SIRA.map(id => mins.find(m => m.id === id)).filter(Boolean);
  if (!liste.length) { el.innerHTML = '<div class="hazirlaniyor"><p>Videolar hazırlanıyor.</p></div>'; return; }
  el.innerHTML = `
  <div class="s1">
    <div class="s1-sahne">
      <div class="s1-sacak" aria-hidden="true"></div>
      <div class="s1-ekran vid">
        <video playsinline webkit-playsinline loop muted preload="none"></video>
        <p class="s1-yazi" aria-hidden="true"><span></span></p>
        <button type="button" class="s1-tam">${TAM_SVG}<span>Tam ekran izle</span></button>
        <button type="button" class="s1-oynat" aria-label="Videoyu durdur"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="dur" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/><path class="bas" d="M8 5l12 7-12 7z"/></svg></button>
        <div class="s1-ilerleme" aria-hidden="true"><i></i></div>
      </div>
    </div>
    <div class="s1-metin">
      <p class="s1-etiket">Kendi çizgileriyle canlandırılmış minyatür</p>
      <h3 class="s1-ad"></h3>
      <p class="s1-kunye"></p>
      <div class="s1-hikaye"></div>
      <details class="s1-anlatim"><summary>Hikâyenin tamamı</summary><p></p></details>
    </div>
    <div class="s1-serit" role="tablist" aria-label="Minyatür seç"></div>
  </div>
  <nav class="alt-gez s1-gez" aria-label="Gezinme"><button type="button" data-yon="-1" aria-label="Önceki minyatür"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2L4 8l6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Önceki</span></button><span class="alt-say" aria-live="polite"></span><button type="button" class="ileri" data-yon="1" aria-label="Sonraki minyatür"><span>Sonraki</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button></nav>`;
  const q = s => el.querySelector(s);
  video = q('video'); ekranEl = q('.s1-ekran'); tamBtn = q('.s1-tam'); yaziEl = q('.s1-yazi span'); hikayeEl = q('.s1-hikaye'); adEl = q('.s1-ad'); kunyeEl = q('.s1-kunye'); tamHikaye = q('.s1-anlatim');
  const serit = q('.s1-serit'), ilerleme = q('.s1-ilerleme i'), oynat = q('.s1-oynat');
  liste.forEach((m, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 's1-kucuk'; b.setAttribute('role', 'tab');
    b.innerHTML = `<img src="assets/kart/kucuk-${m.id}.webp" alt="" loading="lazy" width="112" height="150"><span></span>`;
    b.querySelector('span').textContent = m.ad;
    b.addEventListener('click', () => sec(i, true));
    serit.append(b); seritBtn.push(b);
  });
  const git = yon => sec((secili + yon + liste.length) % liste.length, true);
  serit.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); git(e.key === 'ArrowRight' ? 1 : -1); seritBtn[secili].focus(); });
  el.querySelectorAll('.s1-gez button').forEach(b => b.addEventListener('click', () => git(+b.dataset.yon)));
  addEventListener('keydown', e => {
    if (!gorunur || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) || (t && t.closest && t.closest('.s1-serit'))) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); git(e.key === 'ArrowRight' ? 1 : -1); }
  });
  // cümleye dokununca video o ana gider
  hikayeEl.addEventListener('click', e => { const b = e.target.closest('button[data-n]'); if (!b) return; video.currentTime = +b.dataset.n * BOLUM + .05; yaz(); oyna(); audio.sfx('tik', { gain: .1 }); });
  const durum = () => { ekranEl.classList.toggle('durdu', video.paused); oynat.setAttribute('aria-label', video.paused ? 'Videoyu oynat' : 'Videoyu durdur'); };
  const oynatDurdur = () => { if (video.paused) oyna(); else video.pause(); };
  oynat.addEventListener('click', oynatDurdur); video.addEventListener('click', oynatDurdur);
  video.addEventListener('play', durum); video.addEventListener('pause', durum);
  video.addEventListener('timeupdate', () => {
    if (!video.duration) return; const t = video.currentTime; ilerleme.style.transform = `scaleX(${t / video.duration})`; yaz();
    if (izlendi) return;
    if (t < enCok - 1) { enCok = t; return; } // başa sarıldı ya da atlandı
    if (t - enCok < 1.5) enCok = t;
    if (enCok >= video.duration - 0.6) { izlendi = true; ilerle('hareketli', 1, 1); }
  });
  tamBtn.addEventListener('click', tamEkran);
  const fs = () => { const acik = tamMi(); tamBtn.querySelector('span').textContent = acik ? 'Küçült' : 'Tam ekran izle'; ekranEl.classList.toggle('tam', acik); };
  document.addEventListener('fullscreenchange', fs); document.addEventListener('webkitfullscreenchange', fs);
  addEventListener('keydown', e => { if (e.key === 'Escape' && ekranEl.classList.contains('sahte-tam')) tamEkran(); });
  sec(0, false);
}
const tamMi = () => (document.fullscreenElement || document.webkitFullscreenElement) === ekranEl || ekranEl.classList.contains('sahte-tam');
const oyna = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };

function tamEkran() {
  audio.sfx('tik', { gain: .1 });
  const bitti = () => { ekranEl.classList.toggle('tam', tamMi()); tamBtn.querySelector('span').textContent = tamMi() ? 'Küçült' : 'Tam ekran izle'; };
  if (ekranEl.classList.contains('sahte-tam')) { ekranEl.classList.remove('sahte-tam'); document.documentElement.classList.remove('gz-kilit'); bitti(); return; }
  if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  // tarayıcı tam ekranı yoksa (iPhone) çerçeve ekranı kaplar: altyazı da görünür
  const sahte = () => { ekranEl.classList.add('sahte-tam'); document.documentElement.classList.add('gz-kilit'); bitti(); };
  const iste = ekranEl.requestFullscreen || ekranEl.webkitRequestFullscreen;
  if (iste) { const p = iste.call(ekranEl); if (p && p.catch) p.catch(sahte); } else sahte();
  oyna();
}

// altyazı ile yandaki cümle birlikte ilerler
function yaz() {
  const H = liste[secili].hikaye || [], n = Math.min(H.length - 1, Math.floor(video.currentTime / BOLUM));
  if (n === cumle) return; cumle = n;
  yaziEl.textContent = H[n] || ''; yaziEl.classList.remove('gel'); void yaziEl.offsetWidth; yaziEl.classList.add('gel');
  hikayeEl.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('bakilan', i === n); if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}

function sec(i, kullanici) {
  const degisti = i !== secili || !adEl.textContent; secili = i;
  const m = liste[i];
  kok.querySelector('.s1-gez .alt-say').textContent = `${i + 1} / ${liste.length}`;
  seritBtn.forEach((b, k) => { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
  { const b = seritBtn[i], s = b.parentElement; s.scrollLeft = b.offsetLeft - s.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; }
  if (!degisti) return;
  adEl.textContent = m.ad;
  kunyeEl.textContent = [m.yaprak && `Sûrnâme-i Vehbî, yaprak ${m.yaprak}`, m.sayfa && `tıpkıbasım sayfa ${m.sayfa}`].filter(Boolean).join(', ');
  hikayeEl.querySelectorAll('p').forEach(p => inkCancel(p));
  hikayeEl.innerHTML = '';
  (m.hikaye || []).forEach((c, n) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.textContent = c; hikayeEl.append(b); });
  tamHikaye.open = false; tamHikaye.hidden = !m.hikaye_tam; tamHikaye.querySelector('p').textContent = m.hikaye_tam || '';
  hikayeEl.parentElement.scrollTop = 0;
  video.poster = `assets/video/${m.id}-poster.jpg`; video.src = `assets/video/${m.id}.mp4`; video.setAttribute('aria-label', `${m.ad} minyatürünün canlandırılmış videosu`);
  cumle = -1; enCok = 0; yaz();
  if (kullanici) audio.sfx('tik');
  if (gorunur) { audio.music(MUZIK[m.id] || 'gece'); oyna(); }
}

export function enter() { gorunur = true; if (!liste.length) return; audio.music(MUZIK[liste[secili].id] || 'gece'); oyna(); }
export function leave() { gorunur = false; if (video) video.pause(); }
