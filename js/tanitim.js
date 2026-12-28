// Tanıtım videosu: siteye ilk girişte (varsa giriş anketinden sonra) bir kez açılır; ana sayfadan ve menüden yeniden izlenir.
import audio from './audio.js';

const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
let kat = null, onceki = null, muzigeDon = () => {};

export const acik = () => !!kat;
export function kur(don) {
  muzigeDon = don;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tanitim]'); if (!b) return; e.preventDefault(); setTimeout(ac, 0); });
}
export function acilista() {
  if (store.get('ni-tanitim') || /^#cikis-anketi/.test(location.hash)) return;
  ac();
}
export function ac() {
  if (kat) return;
  onceki = document.activeElement;
  kat = document.createElement('div'); kat.className = 'tanitim'; kat.setAttribute('role', 'dialog'); kat.setAttribute('aria-modal', 'true'); kat.setAttribute('aria-label', 'Tanıtım videosu');
  kat.innerHTML = `<div class="tn-ic">
      <video src="assets/video/tanitim.mp4?m=3" poster="assets/video/tanitim-poster.jpg" playsinline controls controlslist="nodownload noplaybackrate" disablepictureinpicture preload="auto" aria-label="Projenin amacını ve sitedeki altı kapıyı anlatan, yazılı, seslendirmeli ve müzikli tanıtım videosu"></video>
      <div class="tn-alt"><p>Nakkaşın İzinde nedir, sitede neler var?</p><button type="button" class="dugme altin tn-gec">Tanıtımı geç</button></div>
    </div>`;
  document.body.append(kat); document.documentElement.classList.add('tanitim-acik');
  const v = kat.querySelector('video'), g = kat.querySelector('.tn-gec');
  audio.music('sessiz'); v.muted = audio.muted; v.volume = .9;
  v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  v.addEventListener('ended', () => { g.textContent = 'Siteye gir'; g.focus({ preventScroll: true }); });
  g.addEventListener('click', kapat);
  kat.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.fullscreenElement) { e.stopPropagation(); kapat(); }
    if (e.key === 'Tab') { const o = [v, g], i = o.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === 1) { e.preventDefault(); o[e.shiftKey ? 1 : 0].focus(); } }
  });
  requestAnimationFrame(() => kat && kat.classList.add('gorun')); g.focus({ preventScroll: true });
}
function kapat() {
  if (!kat) return;
  const k = kat, v = k.querySelector('video'); kat = null; store.set('ni-tanitim', '1');
  v.pause(); document.documentElement.classList.remove('tanitim-acik'); k.classList.remove('gorun');
  setTimeout(() => { v.removeAttribute('src'); v.load(); k.remove(); }, 320);
  if (onceki && onceki.isConnected) onceki.focus({ preventScroll: true });
  muzigeDon();
}
