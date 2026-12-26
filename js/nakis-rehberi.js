// Yalnızca Nakış Rehberi: nakis-rehberi/ adresindeki tek bölümlük sayfa. Bölümün kendisi ana siteyle ortaktır (s2-sahneler.js).
import audio from './audio.js';
import * as rehber from './s2-sahneler.js';
import { kur as lugatKur } from './lugat.js';

const kok = document.documentElement, vv = window.visualViewport;
const olc = () => {
  if (vv && vv.scale > 1.01) return;
  kok.style.setProperty('--gv', Math.floor(Math.min(innerHeight, vv ? vv.height : innerHeight)) + 'px');
};
olc(); addEventListener('resize', olc); if (vv) vv.addEventListener('resize', olc);
addEventListener('orientationchange', () => setTimeout(olc, 300));
addEventListener('scroll', e => {
  const k = e.target;
  if (k === document) { if (scrollY || scrollX) scrollTo(0, 0); }
  else if (k.matches && k.matches('main,main>.bolum,.bolum-ic,[data-mount],.s2-kitap') && getComputedStyle(k).overflowY === 'hidden' && (k.scrollTop || k.scrollLeft)) { k.scrollTop = 0; k.scrollLeft = 0; }
}, true);

const b = document.getElementById('ses-dugme');
const sesYaz = () => { b.setAttribute('aria-pressed', audio.muted ? 'true' : 'false'); b.setAttribute('aria-label', audio.muted ? 'Sesi aç' : 'Sesi kapat'); };
sesYaz();
b.addEventListener('click', () => { audio.unlock(); audio.setMuted(!audio.muted); sesYaz(); if (!audio.muted) audio.sfx('tik'); });
// tarayıcılar sesi ancak ilk dokunuştan sonra açar
addEventListener('click', () => { audio.unlock(); audio.music('o-rehber'); }, { once: true });

const al = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
const yer = document.querySelector('[data-mount="sahneler"]');
Promise.all([al('data/sahneler.json'), al('data/surname-alinti.json').catch(() => null)]).then(([sahneler, surname]) => {
  // kavram kartları bu sayfada yok: altın işaretler yalnızca açıklamayı gösterir
  const minyaturler = sahneler.minyaturler.map(m => ({ ...m, noktalar: (m.noktalar || []).map(({ kart, ...n }) => n) }));
  rehber.mount(yer, { sahneler: { ...sahneler, minyaturler }, surname, kartlar: [] });
  lugatKur().catch(() => {});
}).catch(() => { yer.innerHTML = '<div class="hazirlaniyor"><p>Sayfa yüklenemedi. İnternetini denetleyip yenile.</p></div>'; });
