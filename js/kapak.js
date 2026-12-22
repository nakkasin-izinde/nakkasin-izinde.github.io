// Nakkaşın İzinde — açılış kapağı: imleçle hafif derinlik, ağaçtan dökülen çiçek yaprakları.
import { reduced } from './fx.js';

export function kapakKur() {
  const kapak = document.querySelector('.kapak'), tuval = kapak && kapak.querySelector('.kp-yaprak');
  if (!kapak) return;
  const giris = document.getElementById('giris');
  let hx = 0, hy = 0, x = 0, y = 0, raf = 0, gorunur = true;

  // imleç: sayfa hafifçe eğilir, figürler sayfadan kalkar gibi kayar
  const kaba = matchMedia('(pointer: coarse)').matches;
  if (!kaba) giris.addEventListener('pointermove', e => {
    if (reduced()) return;
    const r = kapak.getBoundingClientRect();
    hx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)));
    hy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 0.9)));
    if (!raf) raf = requestAnimationFrame(adim);
  });
  giris.addEventListener('pointerleave', () => { hx = hy = 0; if (!raf) raf = requestAnimationFrame(adim); });
  function adim() {
    raf = 0;
    x += (hx - x) * 0.18; y += (hy - y) * 0.18;
    kapak.style.setProperty('--px', x.toFixed(3)); kapak.style.setProperty('--py', y.toFixed(3));
    if (Math.abs(hx - x) > 0.002 || Math.abs(hy - y) > 0.002) raf = requestAnimationFrame(adim);
  }

  // yapraklar: sol üstteki çiçekli ağaçtan (resimde x 0–280, y 520–760 / 1080x1350)
  if (!tuval || reduced()) return;
  const c = tuval.getContext('2d');
  let W = 0, H = 0, dpr = 1, yapraklar = [], son = 0, dongu = 0;
  const RENK = [[248, 236, 232], [244, 214, 210], [252, 246, 240], [236, 190, 186]];
  function boyut() {
    const r = tuval.getBoundingClientRect();
    if (W && Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return; // boyut değişmediyse tuvali yeniden kurma
    dpr = Math.min(devicePixelRatio || 1, kaba ? 1.5 : 2);
    W = r.width; H = r.height; tuval.width = Math.round(W * dpr); tuval.height = Math.round(H * dpr);
  }
  function yeni(bas) {
    const s = W / 1080;
    return { x: (20 + Math.random() * 250) * s, y: (530 + Math.random() * 220) * s + (bas ? Math.random() * 300 * s : 0),
      vx: (14 + Math.random() * 22) * s, vy: (16 + Math.random() * 18) * s, a: Math.random() * 6.28, va: (Math.random() - .5) * 2.4,
      faz: Math.random() * 6.28, r: (4.5 + Math.random() * 3.5) * s, renk: RENK[(Math.random() * RENK.length) | 0], o: 0 };
  }
  function ciz(t) {
    dongu = 0;
    if (!gorunur) return;
    if (document.documentElement.classList.contains('yavas')) { c.clearRect(0, 0, tuval.width, tuval.height); return; } // yavaş cihazda süs yaprakları yok
    if (son && t - son < 32) { dongu = requestAnimationFrame(ciz); return; } // yapraklar için saniyede ~30 kare yeter
    const dt = Math.min(0.05, (t - (son || t)) / 1000); son = t;
    const sinir = (kaba ? 7 : 12);
    while (yapraklar.length < sinir && Math.random() < 0.04) yapraklar.push(yeni(false));
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    yapraklar = yapraklar.filter(p => {
      p.faz += dt * 1.6; p.a += p.va * dt;
      p.x += (p.vx + Math.sin(p.faz) * 18 * (W / 1080)) * dt; p.y += p.vy * dt;
      const kalan = 1 - (p.y - 700 * W / 1080) / (520 * W / 1080);
      p.o = Math.min(1, p.o + dt * 1.5) * Math.max(0, Math.min(1, kalan * 1.4));
      if (p.o <= 0.01 && p.y > 800 * W / 1080 || p.x > W) return false;
      c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.faz)));
      c.globalAlpha = p.o * 0.92;
      c.fillStyle = `rgb(${p.renk[0]},${p.renk[1]},${p.renk[2]})`;
      c.beginPath(); c.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(196,74,58,.55)'; c.beginPath(); c.arc(-p.r * 0.35, 0, p.r * 0.22, 0, 6.28); c.fill();
      c.restore();
      return true;
    });
    dongu = requestAnimationFrame(ciz);
  }
  boyut(); for (let i = 0; i < 4; i++) yapraklar.push(yeni(true));
  addEventListener('resize', boyut);
  new IntersectionObserver(g => {
    gorunur = g[0].isIntersecting && !giris.hidden;
    if (gorunur && !dongu) { son = 0; dongu = requestAnimationFrame(ciz); }
  }).observe(kapak);
  document.addEventListener('visibilitychange', () => { if (document.hidden) gorunur = false; else if (!giris.hidden) { gorunur = true; if (!dongu) { son = 0; dongu = requestAnimationFrame(ciz); } } });
}
