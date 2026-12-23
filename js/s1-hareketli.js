// 2. bölüm: Canlı Nakış — hayal perdesi sahnesi.
// Haliç için ekibin yapay zekâ ile hareketlendirdiği video. Diğer üçünde figürleri kodla hareketlendirilmiş video (assets/video/<ad>.mp4)
// tuvale çizilir; kamera, ışık ve dokunma efektleri üstüne eklenir. Yeni video gelince aynı adla değiştirmek yeterlidir (sayfanın tamamını göstermeli).
import audio from './audio.js';
import { inkWrite, inkCancel, reduced } from './fx.js';

const SIRA = ['merdiven', 'halic', 'fil', 'kale'];
const VARSAYILAN_MUZIK = { halic: 'halic', kale: 'gece', fil: 'gece', mehter: 'mehter', merdiven: 'saray' };

// Kamera yolu (odak x,y oran; z yakınlaşma) ve efekt kaynakları (görsel oranıyla)
const SAHNE = {
  kale: { cam: [{ x: .5, y: .45, z: 1.04 }, { x: .32, y: .52, z: 1.4 }, { x: .72, y: .42, z: 1.32 }, { x: .45, y: .78, z: 1.3 }] },
  fil: { cam: [{ x: .5, y: .42, z: 1.04 }, { x: .28, y: .3, z: 1.42 }, { x: .5, y: .12, z: 1.35 }, { x: .66, y: .76, z: 1.32 }] },
  mehter: { cam: [{ x: .5, y: .5, z: 1.04 }, { x: .32, y: .7, z: 1.42 }, { x: .42, y: .2, z: 1.35 }, { x: .78, y: .68, z: 1.35 }] },
  merdiven: { cam: [{ x: .5, y: .5, z: 1.04 }, { x: .24, y: .72, z: 1.45 }, { x: .66, y: .2, z: 1.32 }, { x: .62, y: .72, z: 1.3 }] },
};
// hikâyenin her cümlesi resimde bir yere bakar (yerler data/sahneler.json'daki işaretlerden)
const BAK = {
  merdiven: [[.71, .15, 1.45], [.33, .5, 1.5], [.14, .72, 1.75], [.43, .6, 1.7], [.5, .5, 1.04]],
  fil: [[.46, .08, 1.5], [.63, .79, 1.7], [.2, .37, 1.7], [.69, .5, 1.8], [.5, .5, 1.04]],
  kale: [[.5, .12, 1.35], [.2, .57, 1.7], [.78, .3, 1.5], [.36, .85, 1.7], [.3, .31, 1.7]],
};
const DOKUN = { merdiven: 'Resme dokun, altın saç', fil: 'Göğe dokun, fişek at', kale: 'Göğe dokun, fişek at' };
let bakis = null, bakisSon = 0, kam = null;
const SEG = 9; // kamera durakları arası saniye

let kok, veri, liste = [], secili = 0, gorunur = false, raf = 0, img = null, cnv, g, video, sesAnahtar, hikayeEl, adEl, kunyeEl, etiketEl, anlatimEl, seritBtn = [];
let tamBtn, ekranEl, birim = 1, videoSesi = false, yaziJeton = 0, yazildi = {}, parca = [], sonFisek = 0, t0 = 0, sonT = 0;
const resimler = {}, canli = {};
const CANLI = new Set(['fil', 'kale', 'merdiven']);
const telefon = matchMedia('(pointer: coarse)').matches; // telefonda tuval daha düşük çözünürlükte ve saniyede 30 karede çizilir
let sonCizim = 0;
const ilerle = (ad, n, top) => { try { window.dispatchEvent(new CustomEvent('ni:ilerleme', { detail: { ad, n, top } })); } catch (e) {} };


export function mount(el, v) {
  kok = el; veri = v || {};
  const mins = (veri.sahneler && veri.sahneler.minyaturler) || [];
  liste = SIRA.map(id => mins.find(m => m.id === id) || { id, ad: id, hikaye: [], muzik: VARSAYILAN_MUZIK[id] });
  el.innerHTML = `
  <div class="s1">
    <div class="s1-sahne">
      <div class="s1-sacak" aria-hidden="true"></div>
      <div class="s1-ekran">
        <canvas aria-hidden="true"></canvas>
        <video playsinline loop muted preload="none" poster="assets/video/halic-poster.jpg" aria-label="Haliç minyatürünün hareketlendirilmiş videosu" hidden></video>
        <button type="button" class="s1-tam" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 6V1.5H6M10 1.5h4.5V6M14.5 10v4.5H10M6 14.5H1.5V10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>Tam ekran izle</span></button>
        <p class="s1-dokun" aria-hidden="true"></p>
        <div class="s1-ilerleme" aria-hidden="true"><i></i></div>
      </div>
    </div>
    <div class="s1-metin">
      <p class="s1-etiket"></p>
      <h3 class="s1-ad"></h3>
      <p class="s1-kunye"></p>
      <div class="s1-kontrol">
        <button type="button" class="anahtar" aria-pressed="false" hidden><span class="yuva" aria-hidden="true"></span>Videonun kendi sesi</button>
      </div>
      <div class="s1-hikaye" aria-live="polite"></div>
      <details class="s1-anlatim" hidden><summary>Videonun anlatım metni</summary><p></p></details>
    </div>
    <div class="s1-serit" role="tablist" aria-label="Minyatür seç"></div>
  </div>
  <nav class="alt-gez s1-gez" aria-label="Gezinme"><button type="button" data-yon="-1" aria-label="Önceki minyatür"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2L4 8l6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Önceki</span></button><span class="alt-say" aria-live="polite"></span><button type="button" class="ileri" data-yon="1" aria-label="Sonraki minyatür"><span>Sonraki</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button></nav>`;
  cnv = el.querySelector('canvas'); g = cnv.getContext('2d');
  video = el.querySelector('video'); video.src = 'assets/video/halic.mp4';
  hikayeEl = el.querySelector('.s1-hikaye'); adEl = el.querySelector('.s1-ad'); kunyeEl = el.querySelector('.s1-kunye'); etiketEl = el.querySelector('.s1-etiket');
  anlatimEl = el.querySelector('.s1-anlatim'); sesAnahtar = el.querySelector('.anahtar');
  const serit = el.querySelector('.s1-serit');
  liste.forEach((m, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 's1-kucuk'; b.setAttribute('role', 'tab');
    b.innerHTML = `<img src="assets/kart/kucuk-${m.id}.webp" alt="" loading="lazy" width="112" height="150"><span></span>`;
    b.querySelector('span').textContent = m.ad;
    b.addEventListener('click', () => sec(i, true));
    serit.append(b); seritBtn.push(b);
  });
  serit.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault(); const n = (secili + (e.key === 'ArrowRight' ? 1 : -1) + liste.length) % liste.length; sec(n, true); seritBtn[n].focus();
  });
  el.querySelectorAll('.s1-gez button').forEach(b => b.addEventListener('click', () => sec((secili + +b.dataset.yon + liste.length) % liste.length, true)));
  // bölüm görünürken sol/sağ ok tuşları (bir alan yazılmıyorsa)
  addEventListener('keydown', e => {
    if (!gorunur || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) || (t && t.closest && t.closest('.s1-serit'))) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sec((secili + (e.key === 'ArrowRight' ? 1 : -1) + liste.length) % liste.length, true); }
  });
  sesAnahtar.addEventListener('click', () => { audio.sfx('tik', { gain: 0.1 }); videoSesiAyarla(!videoSesi); });
  cnv.addEventListener('pointerdown', dokun);
  hikayeEl.addEventListener('click', e => { const p = e.target.closest('p[data-n]'); if (p && !e.target.closest('.lugat')) cumleyeBak(+p.dataset.n, 9000); });
  tamBtn = el.querySelector('.s1-tam'); ekranEl = el.querySelector('.s1-ekran');
  tamBtn.addEventListener('click', tamEkran);
  const ilerleme = el.querySelector('.s1-ilerleme i');
  let enCok = 0, izlendi = false;
  video.addEventListener('timeupdate', () => { if (!video.duration) return; ilerleme.style.transform = `scaleX(${video.currentTime / video.duration})`;
    if (izlendi) return; const t = video.currentTime;
    if (t < enCok - 1) { enCok = t; return; } // başa sarıldı ya da atlandı
    if (t - enCok < 1.5) enCok = t;
    if (enCok >= video.duration - 0.6) { izlendi = true; ilerle('hareketli', 1, 1); } });
  video.addEventListener('click', () => { if (!(document.fullscreenElement || document.webkitFullscreenElement)) tamEkran(); });
  const fsDegisti = () => {
    const acik = (document.fullscreenElement || document.webkitFullscreenElement) === ekranEl;
    video.controls = acik && !video.hidden; boyutla();
    tamBtn.querySelector('span').textContent = acik ? 'Küçült' : 'Tam ekran';
  };
  document.addEventListener('fullscreenchange', fsDegisti);
  document.addEventListener('webkitfullscreenchange', fsDegisti);
  video.addEventListener('volumechange', () => { if (video.muted === !videoSesi) return; videoSesi = !video.muted; sesAnahtar.setAttribute('aria-pressed', videoSesi ? 'true' : 'false'); if (videoSesi) { audio.unlock(); audio.music('sessiz'); } else if (gorunur) audio.music(muzik()); });
  addEventListener('ni:ses', e => { if (e.detail.muted && videoSesi) videoSesiAyarla(false); });
  new ResizeObserver(boyutla).observe(cnv.parentElement);
  sec(0, false);
}

function tamEkran() {
  audio.sfx('tik', { gain: 0.1 });
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  if (ekranEl.classList.contains('sahte-tam')) { ekranEl.classList.remove('sahte-tam'); document.documentElement.classList.remove('gz-kilit'); return; }
  if (fsEl) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  const sahte = () => { ekranEl.classList.add('sahte-tam'); document.documentElement.classList.add('gz-kilit'); };
  const yedek = () => (!video.hidden && video.webkitEnterFullscreen ? video.webkitEnterFullscreen() : sahte());
  const iste = ekranEl.requestFullscreen || ekranEl.webkitRequestFullscreen;
  if (iste) {
    const p = iste.call(ekranEl);
    const dik = () => { try { const o = screen.orientation; if (o && o.lock && matchMedia('(pointer:coarse)').matches) o.lock('portrait').catch(() => {}); } catch (e) {} };
    if (p && p.then) p.then(dik, yedek); else dik();
  } else yedek();
  if (!video.hidden) video.play().catch(() => {});
}

function videoSesiAyarla(acik) {
  videoSesi = acik;
  sesAnahtar.setAttribute('aria-pressed', acik ? 'true' : 'false');
  video.muted = !acik;
  if (acik) { audio.unlock(); audio.music('sessiz'); video.volume = 1; video.play().catch(() => {}); }
  else if (gorunur) audio.music(muzik());
}
const muzik = () => liste[secili].muzik || VARSAYILAN_MUZIK[liste[secili].id] || 'gece';

function sec(i, kullanici) {
  const degisti = i !== secili || !adEl.textContent;
  secili = i;
  const m = liste[i];
  kok.querySelector('.s1-gez .alt-say').textContent = `${i + 1} / ${liste.length}`;
  seritBtn.forEach((b, k) => { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
  adEl.textContent = m.ad;
  const kunye = [m.yaprak && `Sûrnâme-i Vehbî, yaprak ${m.yaprak}`, m.sayfa && `tıpkıbasım sayfa ${m.sayfa}`].filter(Boolean).join(', ');
  kunyeEl.textContent = kunye || (m.id === 'mehter' ? 'Ekibimizin verdiği renkli baskı' : '');
  const vid = m.id === 'halic';
  etiketEl.textContent = vid ? 'Ekibimizin yapay zekâ ile hareketlendirdiği video' : 'Kodla hareketlendirilmiş video';
  etiketEl.classList.toggle('yz', vid);
  sesAnahtar.hidden = !vid; sesAnahtar.parentElement.hidden = !vid;
  const anl = veri.sahneler && veri.sahneler.anlatim_halic;
  anlatimEl.hidden = !(vid && anl);
  if (vid && anl) anlatimEl.querySelector('p').textContent = anl;
  video.hidden = !vid; cnv.hidden = vid;
  ekranEl.classList.toggle('vid', vid); tamBtn.hidden = false;
  if (!vid) { if (videoSesi) videoSesiAyarla(false); video.pause(); resimYukle(m.id); }
  else if (gorunur) video.play().catch(() => {});
  if (degisti) canliDur(); if (!vid) canliBaslat(m.id);
  parca = []; t0 = performance.now(); bakis = null; kam = null;
  const dk = ekranEl.querySelector('.s1-dokun'); dk.textContent = DOKUN[m.id] || ''; dk.hidden = vid; dk.classList.remove('sondu');
  if (kullanici && degisti) { audio.sfx('tik'); if (gorunur && !videoSesi) audio.music(muzik()); }
  if (gorunur || kullanici) hikayeYaz();
}

async function hikayeYaz() {
  const jeton = ++yaziJeton;
  hikayeEl.querySelectorAll('p').forEach(p => inkCancel(p));
  hikayeEl.innerHTML = '';
  const cumleler = liste[secili].hikaye || [];
  for (let n = 0; n < cumleler.length; n++) {
    if (jeton !== yaziJeton) return;
    const p = document.createElement('p'); hikayeEl.append(p);
    if (BAK[liste[secili].id]) p.dataset.n = n;
    cumleyeBak(n, 1e6);
    await inkWrite(p, cumleler[n], { speed: 30 });
  }
  if (jeton === yaziJeton) bakisSon = performance.now() + 5000;
}

// kamera cümlenin anlattığı ayrıntıya kayar
function cumleyeBak(n, sure) {
  const b = BAK[liste[secili].id]; if (!b || !b[n]) return;
  bakis = { x: b[n][0], y: b[n][1], z: b[n][2] }; bakisSon = performance.now() + sure;
  hikayeEl.querySelectorAll('p').forEach(p => p.classList.toggle('bakilan', +p.dataset.n === n));
}
// resme dokununca o noktaya altın saçılır ya da fişek atılır
let donusum = null, sonDokun = 0;
function dokun(e) {
  if (!img || !donusum || reduced() || performance.now() - sonDokun < 140) return; sonDokun = performance.now();
  const r = cnv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width * cnv.width - donusum[1]) / donusum[0], y = ((e.clientY - r.top) / r.height * cnv.height - donusum[2]) / donusum[0];
  const iw = img.naturalWidth, ih = img.naturalHeight, id = liste[secili].id;
  ekranEl.querySelector('.s1-dokun').classList.add('sondu');
  if (id === 'merdiven') {
    for (let i = 0; i < 16; i++) parca.push({ t: 'para', x: x + R(-14, 14), y: y + R(-14, 14), vx: R(-150, 150), vy: R(-260, -40), g: 520, zemin: Math.min(ih * .95, y + ih * R(.06, .2)), life: 0, max: R(2.6, 4), d: R(0, 6), r: R(8, 13) });
    audio.sfx('zil', { gain: 0.05 }); audio.sfx('selam', { gain: 0.08 });
  } else roket(x + R(-.06, .06) * iw, Math.min(ih, y + ih * .4), x, y, ['255,215,130', '255,150,110', '255,240,200', '150,220,210'][Math.floor(R(0, 4))], true);
}

function canliBaslat(id) {
  if (!CANLI.has(id) || reduced()) return;
  let v = canli[id];
  if (!v) { v = canli[id] = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = `assets/video/${id}.mp4`; }
  if (gorunur) v.play().catch(() => {});
}
const canliDur = () => Object.values(canli).forEach(v => v.pause());
function resimYukle(id) {
  if (resimler[id]) { canliBaslat(id); img = resimler[id].complete ? resimler[id] : null; if (img) ciz(performance.now()); return; }
  canliBaslat(id);
  const im = new Image(); im.decoding = 'async'; im.src = `assets/min/${id}.jpg`;
  resimler[id] = im; img = null;
  im.onload = () => { if (liste[secili].id === id) { img = im; ciz(performance.now()); } };
}

function boyutla() {
  const r = cnv.parentElement.getBoundingClientRect();
  const dpr = Math.min(telefon ? 1.5 : 2, devicePixelRatio || 1); birim = dpr;
  cnv.width = Math.max(1, Math.round(r.width * dpr)); cnv.height = Math.max(1, Math.round(r.height * dpr));
  if (img) ciz(performance.now());
}

export function enter() {
  gorunur = true;
  if (!videoSesi) audio.music(muzik());
  if (liste[secili].id === 'halic') video.play().catch(() => {}); else canliBaslat(liste[secili].id);
  if (!yazildi[secili] || !hikayeEl.textContent) { yazildi[secili] = 1; hikayeYaz(); }
  if (!raf) { sonT = performance.now(); raf = requestAnimationFrame(dongu); }
}
export function leave() {
  gorunur = false;
  cancelAnimationFrame(raf); raf = 0;
  video.pause(); canliDur();
  if (videoSesi) videoSesiAyarla(false);
}

/* ---------------- Canvas canlandırma ---------------- */
function dongu(now) {
  raf = 0;
  if (!gorunur) return;
  if (!telefon || now - sonCizim > 30) { sonCizim = now; ciz(now); }
  raf = requestAnimationFrame(dongu);
}
const ease = t => 0.5 - Math.cos(Math.PI * t) / 2;
function kamera(id, sn) {
  const c = SAHNE[id].cam, n = c.length;
  const k = sn / SEG, i = Math.floor(k) % n, j = (i + 1) % n, t = ease(k - Math.floor(k));
  return { x: c[i].x + (c[j].x - c[i].x) * t, y: c[i].y + (c[j].y - c[i].y) * t, z: c[i].z + (c[j].z - c[i].z) * t };
}
function ciz(now) {
  const id = liste[secili].id;
  if (!img || id === 'halic' || !SAHNE[id]) return;
  const W = cnv.width, H = cnv.height, iw = img.naturalWidth, ih = img.naturalHeight;
  const az = reduced();
  const sn = (now - t0) / 1000, dt = Math.min(0.05, (now - sonT) / 1000 || 0.016); sonT = now;
  let cam = { x: .5, y: .5, z: 1 };
  if (!az) { // durak durak gezer; cümle okunurken anlatılan yere yumuşakça kayar
    if (bakis && now > bakisSon) { bakis = null; hikayeEl.querySelectorAll('.bakilan').forEach(p => p.classList.remove('bakilan')); }
    const h = bakis || kamera(id, sn), k = 1 - Math.exp(-dt * (bakis ? 1.5 : .9)); if (!kam) kam = { ...h, z: 1.04 };
    kam.x += (h.x - kam.x) * k; kam.y += (h.y - kam.y) * k; kam.z += (h.z - kam.z) * k; cam = kam;
  }
  const sigdir = W / H > 1; // yatay tam ekranda sayfanın tamamı görünür
  let s = sigdir ? Math.min(W / iw, H / ih) * (1 + (cam.z - 1) * .5) : Math.max(W / iw, H / ih) * cam.z;
  // mehter: davul vuruşuna göre hafif nabız (92 bpm, yarım ölçü)
  let nabiz = 0;
  if (id === 'mehter' && !az) { const ph = (sn % 1.304) / 1.304; nabiz = Math.exp(-ph * 7); s *= 1 + nabiz * 0.007; }
  // görselin kendi kenar çerçevesi görünmesin: her yandan %3 pay
  const P = 0.03; if (!sigdir) s = Math.max(s, W / (iw * (1 - 2 * P)), H / (ih * (1 - 2 * P)));
  const hx = W / (2 * iw * s), hy = H / (2 * ih * s);
  const kis = (h, c) => (h >= .5 - P ? .5 : Math.min(1 - P - h, Math.max(P + h, c))), fx = kis(hx, cam.x), fy = kis(hy, cam.y);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.setTransform(s, 0, 0, s, W / 2 - fx * iw * s, H / 2 - fy * ih * s); donusum = [s, W / 2 - fx * iw * s, H / 2 - fy * ih * s];
  const cv = canli[id]; if (cv && cv.readyState >= 2 && !az) g.drawImage(cv, 0, 0, iw, ih); else g.drawImage(img, 0, 0);
  if (az) return;
  efekt(id, sn, dt, iw, ih, s, nabiz);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

const R = (a, b) => a + Math.random() * (b - a);
function kivilcim(x, y, o = {}) {
  parca.push({ t: 'k', x, y, vx: o.vx ?? R(-30, 30), vy: o.vy ?? R(-160, -60), g: o.g ?? 60, life: 0, max: o.max ?? R(.8, 1.8), r: o.r ?? R(1.5, 3.5), c: o.c ?? (Math.random() < .5 ? '255,214,120' : '255,170,80') });
}
function patlat(x, y, renk) {
  const n = 46;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + R(0, .1), v = R(120, 260); parca.push({ t: 'k', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 70, life: 0, max: R(1, 1.7), r: R(1.8, 3.2), c: renk, iz: 1 }); }
  parca.push({ t: 'hale', x, y, life: 0, max: .5 });
}
function roket(x0, y0, x1, y1, renk, ses) {
  parca.push({ t: 'roket', x: x0, y: y0, x1, y1, life: 0, max: R(.9, 1.3), c: renk, ses });
}
function efekt(id, sn, dt, iw, ih, s, nabiz) {
  const W = iw, H = ih;
  if (id === 'kale') {
    // piramit iskeleden ve kale toplarından kıvılcım
    if (Math.random() < 0.55) kivilcim(W * R(.18, .5), H * R(.58, .68), { vy: R(-140, -50), max: R(.6, 1.4) });
    if (Math.random() < 0.25) kivilcim(W * .33, H * .55, { vy: R(-220, -120), r: R(2, 4) });
    if (Math.random() < 0.12) { const p = [[.6, .46], [.9, .46], [.62, .61], [.95, .61], [.3, .48]][Math.floor(R(0, 5))]; for (let k = 0; k < 6; k++) kivilcim(W * p[0], H * p[1], { vx: R(-80, 80), vy: R(-80, 10), max: R(.3, .7), c: '255,240,200' }); }
    if (sn - sonFisek > R(3.5, 6)) { sonFisek = sn; roket(W * R(.25, .75), H * .55, W * R(.2, .8), H * R(.05, .18), Math.random() < .5 ? '255,215,130' : '255,150,110', true); }
  } else if (id === 'fil') {
    // yıldız ışıltısı (sabit tohumlu)
    for (let i = 0; i < 40; i++) {
      const x = ((i * 7919) % 997) / 997, y = ((i * 104729) % 991) / 991 * .2;
      const a = Math.max(0, Math.sin(sn * (1.2 + (i % 5) * .3) + i * 1.7));
      if (a > .6) yildiz(W * x, H * y, (a - .6) * 2.5, s);
    }
    // gökte fişek çizgileri
    if (sn - sonFisek > R(2.6, 4.5)) { sonFisek = sn; roket(W * R(.1, .9), H * .32, W * R(.1, .9), H * R(.02, .14), '255,240,200', Math.random() < .5); }
    // kandil parıltısı: köşk ve fişek çerçevesi
    parilti(W * .25, H * .32, W * .16, '255,210,120', .18 + .1 * Math.sin(sn * 2.3));
    parilti(W * .25, H * .73, W * .14, '255,200,110', .14 + .1 * Math.sin(sn * 3.1 + 1));
    if (Math.random() < .3) kivilcim(W * R(.12, .38), H * R(.6, .84), { vx: R(-60, 60), vy: R(-60, 20), max: R(.4, .9), g: 20 });
  } else if (id === 'mehter') {
    // kemerli çerçeveden fişek fıskiyeleri
    [.17, .36, .52].forEach((x, k) => { if (Math.random() < .5) kivilcim(W * x, H * .4, { vx: R(-50, 50), vy: R(-200, -110), g: 220, max: R(.9, 1.4), c: k === 1 ? '255,235,170' : '255,200,110' }); });
    if (Math.random() < .3) kivilcim(W * R(.74, .95), H * R(.6, .8), { vx: R(-40, 40), vy: R(-90, -30), max: R(.5, 1) });
    parilti(W * .35, H * .45, W * .3, '255,210,130', .06 + nabiz * .12);
  } else if (id === 'merdiven') {
    // yukarıdan dökülen altın paralar (saçı)
    if (Math.random() < .35) parca.push({ t: 'para', x: W * R(.06, .42), y: H * R(.5, .58), vx: R(-20, 20), vy: R(10, 60), g: 260, zemin: H * R(.68, .84), life: 0, max: 4, d: R(0, 6), r: R(7, 11) });
    parilti(W * .25, H * .74, W * .2, '255,220,140', .06 + .04 * Math.sin(sn * 1.7));
  }
  ciziParca(dt, s);
}
function parilti(x, y, r, c, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${c},${Math.max(0, a)})`); gr.addColorStop(1, `rgba(${c},0)`);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over';
}
function yildiz(x, y, a, s) {
  const u = birim / s, r = (3 + 5 * a) * u;
  g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(255,246,215,${Math.min(1, a)})`); gr.addColorStop(.35, `rgba(255,230,170,${a * .35})`); gr.addColorStop(1, 'rgba(255,230,170,0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = 'source-over';
}
const isikOnbellek = new Map();
function isik(c) { // ışık lekesi: parlak çekirdek + yumuşak hale (önceden çizilir)
  let o = isikOnbellek.get(c); if (o) return o;
  o = document.createElement('canvas'); o.width = o.height = 48; const x = o.getContext('2d'), gr = x.createRadialGradient(24, 24, 0, 24, 24, 24);
  gr.addColorStop(0, 'rgba(255,252,235,1)'); gr.addColorStop(.18, `rgba(${c},1)`); gr.addColorStop(.45, `rgba(${c},.35)`); gr.addColorStop(1, `rgba(${c},0)`);
  x.fillStyle = gr; x.fillRect(0, 0, 48, 48); isikOnbellek.set(c, o); return o;
}
function ciziParca(dt, s) {
  const u = birim / s, hiz = Math.max(1, .35 / s);
  g.globalCompositeOperation = 'lighter';
  const yeni = [];
  for (const p of parca) {
    p.life += dt;
    if (p.life > p.max) {
      if (p.t === 'roket') { patlat(p.x1, p.y1, p.c); if (p.ses) audio.sfx('fisek', { gain: .12, pan: (p.x1 / img.naturalWidth - .5) * 1.4 }); }
      continue;
    }
    const k = p.life / p.max;
    if (p.t === 'k') {
      p.vy += p.g * dt; p.x += p.vx * dt * hiz; p.y += p.vy * dt * hiz; p.vx *= .99;
      const a = (1 - k) * (p.iz ? 1 : .9), r = p.r * (1 - k * .4) * u * 3.2;
      g.globalAlpha = a; g.drawImage(isik(p.c), p.x - r, p.y - r, r * 2, r * 2);
      if (p.iz) { g.globalAlpha = a * .4; g.drawImage(isik(p.c), p.x - p.vx * .04 - r * .7, p.y - p.vy * .04 - r * .7, r * 1.4, r * 1.4); }
      g.globalAlpha = 1;
    } else if (p.t === 'roket') {
      const e = 1 - Math.pow(1 - k, 2), x = p.x + (p.x1 - p.x) * e, y = p.y + (p.y1 - p.y) * e;
      const px = p.x + (p.x1 - p.x) * Math.max(0, e - .08), py = p.y + (p.y1 - p.y) * Math.max(0, e - .08);
      const gr = g.createLinearGradient(px, py, x, y); gr.addColorStop(0, `rgba(${p.c},0)`); gr.addColorStop(1, `rgba(${p.c},.95)`);
      g.strokeStyle = gr; g.lineWidth = 2.2 * u; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
    } else if (p.t === 'hale') {
      const HR = 70 * u; const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, HR);
      gr.addColorStop(0, `rgba(255,240,200,${.5 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr; g.fillRect(p.x - HR, p.y - HR, HR * 2, HR * 2);
    } else if (p.t === 'para') {
      g.globalCompositeOperation = 'source-over';
      if (p.y < p.zemin) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.d += dt * 14; }
      else { p.y = p.zemin; p.d += dt * 1.5; }
      const a = k > .8 ? (1 - k) * 5 : 1, sx = Math.abs(Math.cos(p.d)) * .85 + .15;
      g.save(); g.translate(p.x, p.y); g.scale(sx * u * .8, u * .8);
      g.fillStyle = `rgba(214,170,64,${a})`; g.beginPath(); g.arc(0, 0, p.r, 0, 7); g.fill();
      g.strokeStyle = `rgba(120,86,20,${a * .9})`; g.lineWidth = 1.2; g.stroke();
      g.fillStyle = `rgba(255,236,170,${a * .9})`; g.beginPath(); g.arc(-p.r * .3, -p.r * .3, p.r * .35, 0, 7); g.fill();
      g.restore();
      if (Math.sin(p.d * 3) > .97) { g.globalCompositeOperation = 'lighter'; yildiz(p.x, p.y, 1, s * .6); }
      g.globalCompositeOperation = 'lighter';
    }
    yeni.push(p);
  }
  parca = yeni.length > 600 ? yeni.slice(-600) : yeni;
  g.globalCompositeOperation = 'source-over';
}
