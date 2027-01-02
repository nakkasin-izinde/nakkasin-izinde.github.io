// 1. bölüm: Girizgâh: Nesir ve Sûrnâme — beş yapraklı küçük bir yazma: nazım/nesir, seci, sûrnâme, Vehbî ile Levnî, yazıdan resme.
import audio from './audio.js';
import { reduced } from './fx.js';

const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const ses = (ad, o) => { try { audio.sfx(ad, o); } catch (e) {} };

let kok, no = 0, gorulen = new Set(), acildi = false;

// 1. yaprağın örnekleri: gerçek bir gazelin ilk üç beyti (aa, ba, ca) ve Vehbî'den düz yazı bir parça
const KR = (bas, kaf, redif = 'maz mı') => `${bas}<b class="kaf">${kaf}</b><b class="red">${redif}</b>`;
const SIIR = [
  ['Beni candan usandırdı cefâdan yâr ' + KR('us', 'an'), 'Felekler yandı âhımdan murâdım şem’i ' + KR('y', 'an')],
  ['Kamu bîmârına cânân devâ-yı derd eder ihsân', 'Niçin kılmaz bana dermân beni bîmâr ' + KR('s', 'an')],
  ['Şeb-i hicrân yanar cânım döker kan çeşm-i giryânım', 'Uyarır halkı efgânım kara bahtım ' + KR('uy', 'an')],
].map(([a, b], i) => `<p class="gr-beyit" style="--g:${i * 110}ms"><i aria-hidden="true">${i + 1}</i><span>${a}</span><span>${b}</span></p>`).join('');

const NELER = [
  ['esnaf-2', 'Esnaf alayları', 'Esnaf, hünerini göstererek padişahın önünden alay hâlinde geçer.'],
  ['cambaz-1', 'Cambazlar', 'Gemi direkleri arasına gerilen iplerde yürür, dans eder, kılıçla denge kurarlar.'],
  ['ziyafet-1', 'Ziyafetler', 'Sûrnâme yemekleri de atlamaz; sofraları ayrıntısıyla anlatır.'],
  ['mehter-1', 'Mehter', 'Kös, davul, zurna ve nakkare şenliğe tempo verir.'],
  ['fisek-1', 'Fişekler', 'Geceleri fişeklerle donatılmış kale ve ejderha maketleri ateşlenir.'],
  ['halk-1', 'Halk', 'Seyirciler de sayfanın içindedir; saray ile halk aynı alanda buluşur.'],
];
const SAYI = [
  ['1720', 'Şenliğin yılı', 'Şenlik İstanbul’da, 18 Eylül ile 2 Ekim 1720 arasında yapıldı.'],
  ['15', 'gün', 'On beş gün sürdü. Ana alan Okmeydanı’ydı; gece gösterilerinin çoğu Haliç kıyısındaki Tersane Sarayı’nda yapıldı.'],
  ['4', 'şehzade', 'III. Ahmed’in oğulları Süleyman, Mustafa, Mehmed ve Bayezid’in sünnet düğünüydü.'],
  ['137', 'minyatür', 'Levnî bu şenliği 137 minyatürle resimledi. Sitedeki minyatürleri Mertol Tulum’un günümüz diline aktardığı Sûr-nâme kitabından aldık.'],
];

function yapraklar(alinti) {
  const seci = alinti('kos-nevbet'), fil = alinti('fil-kale'), duz = alinti('carkifelek');
  // sesi birbirine benzeyen sözler: aynı renk, aynı çift
  // cümlenin her kelimesi dokunulabilir; ses eşleri aynı numarayı taşır
  const es = { 'lûle': 1, 'gulgule': 1, 'şâhî': 2, 'pâdişâhî': 2, 'âsmâna': 3, 'Keyvân’a': 3 }, gecen = new Set();
  const isaret = (seci.metin || '').split(/([^\sA-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû’]+|\s+)/).map(k => {
    if (!/[A-Za-zÇĞİÖŞÜÂÎÛçğıöşüâîû]{3}/.test(k)) return k;
    const c = es[k] && !gecen.has(k) ? es[k] : 0; if (c) gecen.add(k);
    return `<button type="button" class="gr-kel" data-c="${c}">${k}</button>`;
  }).join('');
  return [
    { ad: 'Yalnızca şiir mi?',
      sol: `<p>Divan edebiyatı deyince çoğumuzun aklına aruz ve beyit gelir. 164 lise öğrencisiyle yapılan bir araştırmada da en çok verilen cevap bu olmuş: yüzde 32,9.</p>
        <p>Oysa Divan edebiyatının iki kanadı var: <b>nazım</b> ve <b>nesir</b>. Biz bu sitede daha az bilinen kanadın, nesrin peşindeyiz.</p>`,
      sag: `<div class="gr-duzen" data-hal="nazim"><div class="gr-kagit">
          <div class="gr-ornek gr-nazim"><div class="gr-siir">${SIIR}</div><p class="gr-kunye">Fuzûlî, gazelinden üç beyit (16. yüzyıl)</p></div>
          <div class="gr-ornek gr-nesir"><p class="gr-duz">${duz.metin || ''}</p><p class="gr-kunye">Vehbî, Sûrnâme, s. ${duz.sayfa || ''} (bugünkü dile aktarım)</p></div></div>
        <div class="gr-secim" role="group" aria-label="Yazı düzeni"><button type="button" data-hal="nazim" aria-pressed="true">Nazım (şiir)</button><button type="button" data-hal="nesir" aria-pressed="false">Nesir (düz yazı)</button></div>
        <p class="gr-aciklama" aria-live="polite"></p></div>` },
    { ad: 'Nesrin de bir sesi var',
      sol: `<p>Nesir, cümle cümle ilerleyen düz yazıdır; ölçüye bağlı değildir. Bu yüzden bir olayı, kişileri ve yeri uzun uzun anlatabilir.</p>
        <p>Ama sessiz değildir. Vehbî, mehterin gümbürtüsünü anlatırken cümlenin parçalarını birbirine benzeyen seslerle bitirir. Nesirdeki bu ses uyumuna <b>seci</b> denir.</p>`,
      sag: `<div class="gr-seci"><blockquote class="gr-alinti" lang="ota">${isaret}</blockquote><p class="gr-kunye">Vehbî, Sûrnâme, s. ${seci.sayfa || ''}</p>
        <p class="gr-gorev"><b>Ses eşini bul.</b> Sonu aynı sesle biten iki kelimeye art arda dokun. <span class="gr-puan" role="img" aria-label="0 / 3 çift"><i></i><i></i><i></i></span></p>
        <p class="gr-aciklama gr-es-soz" aria-live="polite">Cümlede üç çift saklı.</p>
        <div class="gr-secim"><button type="button" data-is="ipucu">İpucu</button><button type="button" data-is="sade" aria-expanded="false">Bugünkü Türkçesi</button></div>
        <p class="gr-sade" hidden>${seci.sade || ''}</p></div>` },
    { ad: 'Sûrnâme nedir?',
      sol: `<p>Sûrnâme, padişah çocuklarının doğum, sünnet ve düğün törenlerini anlatan eserlerin genel adıdır.</p>
        <p>Bu kitaplar hem devrin tarihini kaydeder hem de sarayla halkın aynı alanda buluştuğu günlük yaşamı gösterir. İçinde neler olduğunu görmek için resimlere dokun.</p>`,
      sag: `<div class="gr-surname"><p class="gr-kelime" aria-label="sûr, düğün ve şenlik; nâme, yazı ve kitap"><span><b>sûr</b><i>düğün, şenlik</i></span><em aria-hidden="true">+</em><span><b>nâme</b><i>yazı, kitap</i></span></p>
        <div class="gr-neler" role="group" aria-label="Sûrnâme’de neler var">${NELER.map((n, i) => `<button type="button" data-n="${i}" aria-pressed="false"><img src="assets/atolye/${n[0]}.webp" alt="" loading="lazy" decoding="async"><span>${n[1]}</span></button>`).join('')}</div>
        <p class="gr-aciklama" aria-live="polite">Bir resme dokun.</p></div>` },
    { ad: 'Bir şenlik, iki usta',
      sol: `<p>Bizim kitabımız <b>Sûrnâme-i Vehbî</b>. Şenliği <b>Seyyid Vehbî</b> nesirle yazdı; araya yer yer manzum parçalar da ekledi.</p>
        <p>Saray nakkaşı <b>Levnî</b> ise aynı şenliği resimledi. Biri kelimeyle, öbürü boyayla anlattı; ikisi aynı kitapta buluştu.</p>`,
      sag: `<div class="gr-sayilar"><div class="gr-madalyon" role="group" aria-label="Rakamlarla şenlik">${SAYI.map((s, i) => `<button type="button" data-s="${i}" aria-pressed="false"><b>${s[0]}</b><span>${s[1]}</span></button>`).join('')}</div>
        <p class="gr-aciklama" aria-live="polite">Bir rakama dokun.</p></div>` },
    { ad: 'Yazıdan resme',
      sol: `<p>Vehbî’nin cümlesini oku, sonra altın çizgiyi sola çek. Yazının altından Levnî’nin fil çizdiği sayfa çıkacak.</p>
        <p>Nesir olayı ayrıntısıyla anlattığı için gözünde canlanır; minyatür de o dünyayı göze gösterir. Bundan sonraki kapılarda bu resimler kıpırdayacak.</p>`,
      sag: `<div class="gr-karsi" style="--k:100%"><img src="assets/min/fil.jpg" alt="Levnî’nin gece sahnesi: sırtında köşk taşıyan fil, yıldızlı köşk maketi ve alaydaki görevliler" decoding="async" loading="lazy">
        <div class="gr-yazi"><blockquote class="gr-alinti">${fil.metin || ''}</blockquote><p class="gr-kunye">Vehbî, Sûrnâme, s. ${fil.sayfa || ''} (bugünkü dile aktarım)</p></div>
        <span class="gr-cizgi" aria-hidden="true"></span><input type="range" min="0" max="100" value="100" aria-label="Yazıyı aç, resmi göster"></div>` },
  ];
}

export function mount(el, v) {
  kok = el;
  const liste = (v && v.surname && v.surname.alintilar) || [];
  const alinti = id => { const a = liste.find(x => x.id === id) || {}; return { ...a, metin: (a.metin || '').replace(/'/g, '’') }; };
  const Y = yapraklar(alinti);
  el.innerHTML = `<div class="gr-kitap">${Y.map((y, i) => `<article class="gr-yaprak" data-i="${i}" aria-labelledby="gr-ad-${i}"${i ? ' hidden' : ''}>
      <div class="gr-sayfa sol"><p class="gr-no">${i + 1}. yaprak</p><h3 id="gr-ad-${i}" tabindex="-1">${y.ad}</h3>${y.sol}</div>
      <div class="gr-sayfa sag">${y.sag}</div></article>`).join('')}</div>
    <nav class="gr-gez" aria-label="Yapraklar"><button type="button" class="gr-ok geri">Önceki</button>
      <ol>${Y.map((y, i) => `<li><button type="button" data-git="${i}" aria-label="${i + 1}. yaprak: ${y.ad}"></button></li>`).join('')}</ol>
      <button type="button" class="gr-ok ileri">Sonraki yaprak</button></nav>`;

  // 1. yaprak: nazım / nesir
  const duzen = $('.gr-duzen', el), soz = { nazim: 'Nazım, yani şiir, dizelerle kurulur. Alt alta iki dize bir beyit eder ve dizelerin ölçüsü aynıdır. Dize sonundaki <b class="kaf">kırmızı</b> sesler kafiye, <b class="red">mavi</b> tekrarlar rediftir.', nesir: 'Nesir, yani düz yazı, cümlelerle akar; satır dolunca alt satıra geçer. Dize, beyit ve ölçü yoktur. Tarihler, seyahatnameler ve bizim Sûrnâme böyle yazılmıştır.' };
  const halYaz = h => { duzen.dataset.hal = h; $$('.gr-secim button', duzen).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.hal === h))); $('.gr-aciklama', duzen).innerHTML = soz[h]; $('.gr-nazim', duzen).setAttribute('aria-hidden', String(h !== 'nazim')); $('.gr-nesir', duzen).setAttribute('aria-hidden', String(h !== 'nesir')); };
  $$('.gr-secim button', duzen).forEach(b => b.addEventListener('click', () => { halYaz(b.dataset.hal); ses('kalem', { gain: 0.1 }); ses('tik', { gain: 0.1 }); })); halYaz('nazim');
  // 2. yaprak: seci
  const seci = $('.gr-seci', el), sd = $('[data-is="sade"]', seci);
  const kel = $$('.gr-kel', seci), esSoz = $('.gr-es-soz', seci), puan = $('.gr-puan', seci); let ilk = null; const bulunan = new Set();
  const ikili = c => kel.filter(k => +k.dataset.c === c), soyle = m => { esSoz.textContent = m; esSoz.classList.remove('yeni'); void esSoz.offsetWidth; esSoz.classList.add('yeni'); };
  const birak = () => { if (ilk) ilk.classList.remove('secili'); ilk = null; };
  kel.forEach(k => k.addEventListener('click', () => {
    const c = +k.dataset.c; if (c && bulunan.has(c)) return;
    if (ilk === k) { birak(); return; }
    if (!ilk) { ilk = k; k.classList.add('secili'); ses('tik', { gain: 0.14 }); soyle(`“${k.textContent}” seçildi. Eşi hangisi?`); return; }
    const o = ilk; birak();
    if (c && c === +o.dataset.c) {
      bulunan.add(c); ikili(c).forEach(x => x.classList.add('bulundu')); [...puan.children].forEach((i, n) => i.classList.toggle('dolu', n < bulunan.size)); puan.setAttribute('aria-label', `${bulunan.size} / 3 çift`);
      ses(bulunan.size === 3 ? 'ding' : 'selam', { gain: 0.18 });
      const [a, b] = ikili(c).map(x => x.textContent);
      soyle(bulunan.size === 3 ? `${a} ile ${b}. Üç çifti de buldun: Vehbî düz yazıyı böyle seslendiriyor. Bunun adı seci.` : `${a} ile ${b} aynı sesle bitiyor.`);
      if (bulunan.size === 3) $('[data-is="ipucu"]', seci).hidden = true;
    } else { [o, k].forEach(x => { x.classList.remove('yanlis'); void x.offsetWidth; x.classList.add('yanlis'); }); ses('tik', { gain: 0.08 }); soyle(`${o.textContent} ile ${k.textContent} aynı sesle bitmiyor. Sonlarını sesli oku.`); }
  }));
  $('[data-is="ipucu"]', seci).addEventListener('click', () => { const c = [1, 2, 3].find(n => !bulunan.has(n)); if (!c) return; const k = ikili(c)[0]; birak(); k.click(); });
  sd.addEventListener('click', () => { const p = $('.gr-sade', seci); p.hidden = !p.hidden; sd.setAttribute('aria-expanded', String(!p.hidden)); ses('sayfa', { gain: 0.12 }); });
  // 3. ve 4. yaprak: dokununca açıklama
  const sec = (kap, liste2) => { const b = $$('button', kap), p = $('.gr-aciklama', kap); b.forEach((x, i) => x.addEventListener('click', () => {
    b.forEach(y => y.setAttribute('aria-pressed', String(y === x))); p.textContent = liste2[i][2]; p.classList.remove('yeni'); void p.offsetWidth; p.classList.add('yeni'); ses('tik', { gain: 0.14 }); })); };
  sec($('.gr-surname', el), NELER); sec($('.gr-sayilar', el), SAYI);
  // 5. yaprak: yazının altından resim
  const karsi = $('.gr-karsi', el), r = $('input', karsi);
  r.addEventListener('input', () => { karsi.style.setProperty('--k', r.value + '%'); if (+r.value <= 35 && !acildi) { acildi = true; gorulen.add(4); ilerle(); ileriYaz(); ses('ding', { gain: 0.16 }); } });
  // sürüklemeden de açılır: düğme çizgiyi kendisi çeker
  resmiAc = () => {
    const bas = performance.now(), ilk = +r.value, sure = reduced() ? 1 : 1100;
    const adim = t => { const k = Math.min(1, Math.max(0, (t - bas) / sure)); r.value = Math.round(ilk * (1 - k)); r.dispatchEvent(new Event('input')); if (k < 1) requestAnimationFrame(adim); };
    requestAnimationFrame(adim);
  };

  $('.ileri', el).addEventListener('click', () => { if (no < 4) git(no + 1); else if (!acildi) resmiAc(); else location.hash = 'kapilar'; }); $('.geri', el).addEventListener('click', () => git(no - 1));
  $$('[data-git]', el).forEach(b => b.addEventListener('click', () => git(+b.dataset.git)));
  document.addEventListener('keydown', e => {
    if (document.body.dataset.sayfa !== 'girizgah' || e.target.matches('input') || document.querySelector('.anket,.anahtar-perde')) return;
    if (e.key === 'ArrowRight') git(no + 1); else if (e.key === 'ArrowLeft') git(no - 1);
  });
  ciz();
}
function git(i) {
  const son = $$('.gr-yaprak', kok).length - 1; if (i < 0 || i > son || i === no) return;
  const yon = i > no ? 1 : -1; no = i;
  ses('sayfa', { gain: 0.2 }); ciz(yon);
  $(`#gr-ad-${i}`, kok).focus({ preventScroll: true });
}
function ciz(yon = 0) {
  $$('.gr-yaprak', kok).forEach((y, i) => { y.hidden = i !== no; y.classList.remove('ileri-gel', 'geri-gel'); if (i === no && yon && !reduced()) y.classList.add(yon > 0 ? 'ileri-gel' : 'geri-gel'); });
  $$('[data-git]', kok).forEach((b, i) => { if (i === no) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  $('.geri', kok).disabled = no === 0; ileriYaz();
  if (document.body.dataset.sayfa === 'girizgah') { if (no < 4) gorulen.add(no); ilerle(); }
}
let resmiAc = () => {};
function ileriYaz() { const b = $('.ileri', kok); b.classList.toggle('son', no === 4); b.textContent = no < 4 ? 'Sonraki yaprak' : acildi ? 'Kapılara dön' : 'Resmi aç'; }
function ilerle() {
  $$('[data-git]', kok).forEach((b, i) => b.classList.toggle('okundu', gorulen.has(i)));
  window.dispatchEvent(new CustomEvent('ni:ilerleme', { detail: { ad: 'girizgah', n: gorulen.size, top: 5 } }));
}
export function enter() { if (kok && kok.firstChild) { if (no < 4) gorulen.add(no); ilerle(); } }
export function leave() {}
