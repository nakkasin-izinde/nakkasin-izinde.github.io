// Nakkaşın İzinde — açılış: şemse ve site adı önce ince altınla çizilir (tahrir), sonra boyanır.
// Bitince açılış kapısına geçer. Tıklama ya da Esc/Enter/boşluk animasyonu atlar.
// Her ziyarette baştan sona oynar. Süre, sayfa gerçekten çizildikçe ilerler: sayfa
// görünmezken (sekme arkadayken, pencere yüklenirken) bekler, gizlice bitip kaybolmaz.
(function () {
  const perde = document.getElementById('tahrir');
  if (!perde) return;
  perde.classList.add('calisiyor'); // betik çalıştı: CSS'teki yedek kapanış gerekmez
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { perde.remove(); return; }

  // Şemse: 16 dilimli güneş madalyonu, çizgiler sırayla çekilir
  const NS = 'http://www.w3.org/2000/svg';
  const semse = perde.querySelector('.tahrir-semse');
  const ekle = (ad, nit, gecik) => {
    const el = document.createElementNS(NS, ad);
    for (const k in nit) el.setAttribute(k, nit[k]);
    if (gecik != null) el.style.setProperty('--g', gecik.toFixed(2) + 's');
    semse.appendChild(el); return el;
  };
  const cizgi = (d, tr, g, dolgu) => {
    if (dolgu) ekle('path', { d, transform: tr, class: 'dol ' + dolgu }, (g - 0.3) * 0.5);
    ekle('path', { d, transform: tr, class: 'ciz', pathLength: 1 }, g);
  };
  ekle('circle', { r: 112, class: 'ciz', pathLength: 1 }, 0);
  ekle('circle', { r: 104, class: 'ciz', pathLength: 1 }, 0.15);
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5, g = 0.3 + i * 0.07;
    cizgi('M0-118C16-140 14-166 0-186C-14-166-16-140 0-118z', `rotate(${a})`, g, 'altin');
    cizgi('M0-112c9-14 26-16 34-6-12 2-22 8-26 20', `rotate(${a + 11.25})`, g + 0.1);
    ekle('circle', { cx: 0, cy: -150, r: 3, transform: `rotate(${a + 11.25})`, class: 'dol al' }, 0.3 + i * 0.04);
  }
  for (let i = 0; i < 8; i++) cizgi('M0-96C22-70 22-40 0-22C-22-40-22-70 0-96z', `rotate(${i * 45})`, 0.5 + i * 0.08, 'lacivert');
  ekle('circle', { r: 190, class: 'ciz', pathLength: 1 }, 1.2);

  // Zaman çizelgesi (ms, yalnızca çizilen karelerde ilerler)
  const ADIM = [[0, 'basla'], [700, 'yaz'], [2500, 'boya'], [3500, 'soz'], [5300, 'icine'], [6100, 'bitir']];
  let gecen = 0, son = 0, sira = 0, bitti = false;
  function bitir() {
    if (bitti) return; bitti = true;
    perde.classList.add('basla', 'yaz', 'boya', 'bitti');
    removeEventListener('keydown', tus, true);
    setTimeout(() => perde.remove(), 900);
  }
  function kare(t) {
    if (bitti) return;
    if (son) gecen += Math.min(50, t - son); // uzun duraklamalar zamanı sıçratmasın
    son = t;
    while (sira < ADIM.length && gecen >= ADIM[sira][0]) {
      const ad = ADIM[sira++][1];
      if (ad === 'bitir') { bitir(); return; }
      perde.classList.add(ad);
    }
    requestAnimationFrame(kare);
  }
  function tus(e) {
    if (e.key === 'Escape') e.stopImmediatePropagation();
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bitir(); }
  }
  perde.addEventListener('click', bitir);
  addEventListener('keydown', tus, true);

  // Yazı tipinin küçük boy i harfi noktasız çiziliyor; Türkçede i ile ı ayrı harf olduğu için nokta elle konur
  function nokta() {
    const y = perde.querySelectorAll('.tahrir-ad text')[1]; if (!y || !y.getExtentOfChar) return;
    try { const k = y.getExtentOfChar(2), c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', k.x + k.width / 2 - 1); c.setAttribute('cy', 252 - 76); c.setAttribute('r', 6.5); c.setAttribute('class', 'i-nokta'); y.after(c); } catch (e) {}
  }
  function oynat() {
    if (bitti) return;
    nokta();
    perde.offsetWidth; // ilk hâli çizdir, sonra geçişler başlasın
    requestAnimationFrame(() => requestAnimationFrame(kare));
  }
  // Yazı tipi gelmeden harfleri çizmeye başlama (en çok 1,5 sn bekle)
  const yazi = document.fonts && document.fonts.load ? document.fonts.load("700 96px 'Cinzel Decorative'") : Promise.resolve();
  Promise.race([yazi, new Promise(r => setTimeout(r, 1500))]).then(oynat, oynat);
})();
