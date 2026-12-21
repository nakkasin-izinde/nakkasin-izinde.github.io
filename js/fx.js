// Nakkaşın İzinde — ortak efektler: mürekkep yazısı, bölüm geçişleri ("boyut"), tezhip süsleri (SVG).
import audio from './audio.js';

export const reduced = () => {
  try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
};

/* ------------------------------------------------------------------
   inkWrite(el, text, {speed, delay, sound}) -> Promise
   Harfler mürekkep gibi belirir: bulanık + varak altın -> keskin + yazı rengi.
   Ekran okuyucu tam metni hemen okur (görünmez kopya), harfler aria-hidden.
------------------------------------------------------------------ */
const inkRuns = new WeakMap();
export function inkWrite(el, text, { speed = 28, delay = 0, sound = true } = {}) {
  if (!el) return Promise.resolve();
  text = text == null ? el.textContent : String(text);
  const prev = inkRuns.get(el); if (prev) prev.cancel();
  el.textContent = '';
  const sr = document.createElement('span'); sr.className = 'gizli'; sr.textContent = text;
  el.appendChild(sr);
  if (reduced() || !text) {
    el.textContent = text;
    el.dispatchEvent(new CustomEvent('ni:yazildi', { bubbles: true }));
    return Promise.resolve();
  }
  const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true'); vis.className = 'murekkep';
  const chars = [];
  // kelimeleri bölünmez tut: satır yalnızca boşlukta kırılır
  text.split(/(\s+)/).forEach(part => {
    if (!part) return;
    if (/^\s+$/.test(part)) { vis.appendChild(document.createTextNode(part)); return; }
    const w = document.createElement('span'); w.className = 'mk';
    for (const ch of part) { const c = document.createElement('span'); c.className = 'mh'; c.textContent = ch; w.appendChild(c); chars.push(c); }
    vis.appendChild(w);
  });
  el.appendChild(vis);
  let cancelled = false, timers = [];
  const run = new Promise(res => {
    chars.forEach((c, i) => {
      const t = delay + i * speed;
      c.style.animationDelay = t + 'ms';
      if (sound && i % 3 === 0) timers.push(setTimeout(() => { if (!cancelled) audio.sfx('kalem'); }, t));
    });
    vis.classList.add('yaz');
    timers.push(setTimeout(() => {
      // yazı bitti: harf harf bölünmüş görüntüyü düz metne çevir (lügat katmanı ve ekran okuyucu için)
      if (!cancelled && vis.parentNode === el) {
        sustur(el);
        el.textContent = text;
        el.dispatchEvent(new CustomEvent('ni:yazildi', { bubbles: true }));
      }
      res();
    }, delay + chars.length * speed + 500));
  });
  const handle = { cancel() { cancelled = true; timers.forEach(clearTimeout); vis.classList.add('bitti'); } };
  inkRuns.set(el, handle);
  return run;
}
// düzleştirme ve lügat sarmalaması canlı bölgede metni ikinci kez okutmasın
const susturT = new WeakMap();
function sustur(el) {
  const lr = el.closest && el.closest('[aria-live]'); if (!lr) return;
  if (!lr.dataset.canli) lr.dataset.canli = lr.getAttribute('aria-live');
  lr.setAttribute('aria-live', 'off');
  clearTimeout(susturT.get(lr));
  susturT.set(lr, setTimeout(() => { lr.setAttribute('aria-live', lr.dataset.canli); delete lr.dataset.canli; }, 600));
}
export function inkCancel(el) { const r = inkRuns.get(el); if (r) r.cancel(); }

/* ------------------------------------------------------------------
   Tezhip: şemse (dilimli madalyon), rumi, çiçekli köşe
------------------------------------------------------------------ */
const f = n => +n.toFixed(1);
// dilimli oval: n dilim, dışa taşan kavisler
export function lobedPath(rx, ry, n = 16, bulge = 0.09, cx = 0, cy = 0) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (i === 0) { d += `M${f(x)} ${f(y)}`; continue; }
    const m = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2;
    const qx = cx + Math.cos(m) * rx * (1 + bulge * 2), qy = cy + Math.sin(m) * ry * (1 + bulge * 2);
    d += `Q${f(qx)} ${f(qy)} ${f(x)} ${f(y)}`;
  }
  return d + 'Z';
}
// tek rumi (çatallı yaprak), 0..60 x -18..18 kutusunda, kökü 0,0
export const RUMI = 'M0 0C8-14 26-20 44-14C52-11 58-6 60 0C54-4 48-5 43-3C50 1 54 6 55 12C47 6 38 5 30 8C20 12 9 10 0 0Z';
export function semseSVG({ w = 640, h = 360, cls = '' } = {}) {
  const rx = w / 2 - 14, ry = h / 2 - 14;
  let rumis = '';
  const k = 14;
  for (let i = 0; i < k; i++) {
    const a = (i / k) * 360;
    const rad = a * Math.PI / 180, x = Math.cos(rad) * rx * 0.74, y = Math.sin(rad) * ry * 0.74;
    rumis += `<path d="${RUMI}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a + 100)}) scale(${f(Math.min(rx, ry) / 150)})"/>`;
  }
  let dots = '';
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; dots += `<circle cx="${f(Math.cos(a) * (rx - 10))}" cy="${f(Math.sin(a) * (ry - 10))}" r="1.6"/>`; }
  return `<svg class="semse ${cls}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" aria-hidden="true" focusable="false">
    <path d="${lobedPath(rx, ry, 20, 0.05)}" fill="url(#varakG)"/>
    <path d="${lobedPath(rx - 8, ry - 8, 20, 0.05)}" fill="none" stroke="#13233f" stroke-width="1.2"/>
    <g fill="#13233f" opacity=".55">${dots}</g>
    <path d="${lobedPath(rx * 0.88, ry * 0.86, 18, 0.05)}" fill="#0c1830"/>
    <path d="${lobedPath(rx * 0.86, ry * 0.84, 18, 0.05)}" fill="none" stroke="#c9a24a" stroke-width="1"/>
    <g fill="url(#varakG)" opacity=".9">${rumis}</g>
    <path d="${lobedPath(rx * 0.6, ry * 0.56, 14, 0.06)}" fill="none" stroke="#c9a24a" stroke-width="1.2" stroke-dasharray="2 4"/>
  </svg>`;
}
// salbek: şemsenin üstündeki/altındaki sarkıt
export function salbekSVG() {
  return `<svg class="salbek" viewBox="-40 0 80 90" aria-hidden="true" focusable="false"><path d="M0 0C10 10 22 14 30 30C36 44 22 56 10 58C14 66 10 76 0 90C-10 76-14 66-10 58C-22 56-36 44-30 30C-22 14-10 10 0 0Z" fill="url(#varakG)"/><path d="M0 12C8 20 18 26 20 34C22 42 14 48 6 48C6 56 4 62 0 70C-4 62-6 56-6 48C-14 48-22 42-20 34C-18 26-8 20 0 12Z" fill="#0c1830"/><circle cx="0" cy="36" r="5" fill="#c9a24a"/></svg>`;
}
// köşebent: çeyrek madalyon (sol üst köşe için; diğer köşelere CSS ile çevrilir)
export function kosebentSVG() {
  return `<svg class="kosebent" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path d="M0 0H112Q104 18 92 26Q90 50 70 70Q50 90 26 92Q18 104 0 112Z" fill="url(#varakG)"/><path d="M8 8H92Q84 20 76 26Q74 44 60 60Q44 74 26 76Q20 84 8 92Z" fill="#0c1830"/><path d="${RUMI}" transform="translate(14 14) rotate(45) scale(.85)" fill="#c9a24a"/></svg>`;
}
// çiçekli tezhip köşesi (kart bölümünün zemin köşeleri; ekibin tasarımındaki açık mavi kıvrım dal)
export function cicekKoseSVG(cls = '') {
  // ana kıvrım dal ve üstündeki yapraklar/çiçekler, 0..300 kutusunda, köşe 300,300'de
  const leaves = [];
  const curve = t => { // kübik bezier: (300,290) (160,300) (60,220) (90,120)
    const p = [[300, 292], [170, 300], [40, 230], [92, 118]], u = 1 - t;
    return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]);
  };
  for (let i = 1; i < 12; i++) {
    const t = i / 12, [x, y] = curve(t), [x2, y2] = curve(Math.min(1, t + 0.01));
    const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + (i % 2 ? -55 : 55);
    leaves.push(`<path d="M0 0Q10-9 24 0Q10 9 0 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${f(1.25 - t * .5)})"/>`);
  }
  const petals = (cx, cy, r, n = 8) => { let s = ''; for (let i = 0; i < n; i++) s += `<ellipse cx="${cx}" cy="${cy - r}" rx="${r * .45}" ry="${r * .8}" transform="rotate(${i * 360 / n} ${cx} ${cy})"/>`; return s + `<circle cx="${cx}" cy="${cy}" r="${r * .45}" class="g"/>`; };
  return `<svg class="cicek-kose ${cls}" viewBox="0 0 300 300" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <path d="M300 292C170 300 40 230 92 118C110 80 150 74 162 102C172 126 146 140 132 126"/>
      <path d="M210 290C200 250 220 222 250 224C270 226 274 250 258 256"/>
      <path d="M128 246C96 250 74 226 86 204"/>
    </g>
    <g fill="currentColor" opacity=".9">${leaves.join('')}</g>
    <g fill="currentColor" opacity=".85">${petals(132, 126, 14)}${petals(258, 256, 11, 6)}${petals(86, 204, 9, 6)}</g>
  </svg>`;
}

/* ------------------------------------------------------------------
   Bölüm geçişleri: her bölüme kendine özgü, ≤900ms, tıklamayı engellemez.
------------------------------------------------------------------ */
let layer;
function getLayer() {
  if (!layer) { layer = document.createElement('div'); layer.className = 'boyut'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
  return layer;
}
const EFEKT = {
  hareketli(el) { // hayal perdesi: ışıklı Karagöz perdesi iki yana açılır
    el.innerHTML = '<div class="perde sol"></div><div class="perde sag"></div><div class="perde-isik"></div>';
  },
  sahneler(el) { // âhar kâğıt süpürmesi: sayfa çevrilir
    el.innerHTML = '<div class="yaprak-cevir"><div class="yaprak-yuz"></div></div>';
    audio.sfx('sayfa');
  },
  kartlar(el) { // altın varak tozu savrulur
    const c = document.createElement('canvas'); el.appendChild(c); varakTozu(c);
  },
  mazmun(el) { // mürekkep damlası yayılır (yalnızca transform: telefonda akıcı)
    el.innerHTML = '<div class="mk-damla"></div><div class="mk-damla kenar"></div>';
  },
  atolye(el) { // cetvel ve pergel çizgileri
    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, r = Math.min(W, H) * 0.34;
    el.innerHTML = `<svg class="pergel" viewBox="0 0 ${W} ${H}"><g fill="none" stroke="#c9a24a" stroke-width="1.2">
      <line pathLength="1" x1="0" y1="${f(H * .22)}" x2="${W}" y2="${f(H * .22)}"/><line pathLength="1" x1="0" y1="${f(H * .78)}" x2="${W}" y2="${f(H * .78)}"/>
      <line pathLength="1" x1="${f(W * .18)}" y1="0" x2="${f(W * .18)}" y2="${H}"/><line pathLength="1" x1="${f(W * .82)}" y1="0" x2="${f(W * .82)}" y2="${H}"/>
      <line pathLength="1" x1="0" y1="0" x2="${W}" y2="${H}" class="ince"/><line pathLength="1" x1="${W}" y1="0" x2="0" y2="${H}" class="ince"/>
      <circle pathLength="1" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * .62)}" class="ince" pathLength="1"/></g>
      <circle cx="${f(cx)}" cy="${f(cy)}" r="3" fill="#c43d2a"/></svg>`;
  },
  gezinti(el) { // tezhipli cilt kapağı kapanır, ortadaki şemse parlar: minyatürün sayfasına girilir
    el.innerHTML = '<div class="ckanat sol"></div><div class="ckanat sag"></div><div class="semse"></div>';
  },
};
let clearT;
export function boyut(name) {
  if (reduced() || !EFEKT[name]) return;
  const el = getLayer();
  clearTimeout(clearT);
  el.innerHTML = ''; el.className = 'boyut b-' + name;
  try { EFEKT[name](el); } catch (e) {}
  void el.offsetWidth; el.classList.add('oynat');
  clearT = setTimeout(() => { el.className = 'boyut'; el.innerHTML = ''; }, 950);
}

function varakTozu(c) {
  const W = c.width = innerWidth, H = c.height = innerHeight, g = c.getContext('2d');
  const P = [];
  for (let i = 0; i < 140; i++) P.push({ x: -Math.random() * W * .6, y: H * (.1 + Math.random() * .85), vx: 10 + Math.random() * 18, vy: -2 - Math.random() * 6, s: 3 + Math.random() * 9, r: Math.random() * 6, vr: (Math.random() - .5) * .5, l: .6 + Math.random() * .4 });
  const t0 = performance.now();
  (function fr(now) {
    const t = (now - t0) / 880; if (t > 1) return;
    g.clearRect(0, 0, W, H);
    for (const p of P) {
      p.x += p.vx * (1 + t * 2); p.y += p.vy + Math.sin(p.x / 60) * 1.5; p.r += p.vr;
      const a = Math.min(1, Math.sin(Math.PI * Math.min(1, t * 1.1)) * 1.3) * p.l;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.abs(Math.cos(p.r * 1.7)) + .15);
      g.fillStyle = `rgba(${Math.min(255, 215 + (p.s * 4 | 0))},${Math.min(235, 170 + (p.s * 6 | 0))},${80 + (p.s * 3 | 0)},${a})`;
      g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .8); g.restore();
    }
    requestAnimationFrame(fr);
  })(t0);
}

/* ------------------------------------------------------------------
   Bölüm ayracı: iki yana incelen çift varak cetvel, ortada küçük dilimli
   madalyon ve ona dönük iki rumi. Yazma eserlerde sûre/bab başlarındaki
   serlevha bandını hatırlatır; hareketsizdir.
------------------------------------------------------------------ */
export function ayracSVG() {
  const rumi = (x, yon) => `<path d="${RUMI}" transform="translate(${x} 0) scale(${yon * 0.42} 0.42)"/>`;
  return `<svg class="ayrac-orta" viewBox="-46 -15 92 30" aria-hidden="true" focusable="false">
    <g fill="url(#varakG)">${rumi(-16, -1)}${rumi(16, 1)}</g>
    <path d="${lobedPath(13, 11, 12, 0.1)}" fill="#0c1830" stroke="#c9a24a" stroke-width="1.2"/>
    <path d="${lobedPath(7, 6, 8, 0.12)}" fill="url(#varakG)"/>
    <circle r="1.8" fill="#c43d2a"/>
  </svg>`;
}
