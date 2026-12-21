// Nakkaşın İzinde (Forty) — imleç ve harf hareketleri. Ayrıntı: css/hareket.css başı.
(function () {
  var az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ince = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var html = document.documentElement, body = document.body;

  /* ---------- 3) harf harf ---------- */
  function harfle(el) {
    if (!el || el.dataset.harfli) return;
    var metin = el.textContent.replace(/\s+/g, ' ').trim(); if (!metin) return;
    el.dataset.harfli = '1';
    var ic = document.createElement('span'); ic.className = 'harfli'; ic.setAttribute('aria-hidden', 'true');
    var i = 0;
    metin.split(' ').forEach(function (soz, s) {
      if (s) ic.appendChild(document.createTextNode(' '));
      var kel = document.createElement('span'); kel.className = 'hk'; // kelime bölünmesin
      Array.from(soz).forEach(function (h) {
        var hf = document.createElement('span'); hf.className = 'hf'; hf.style.setProperty('--i', i++);
        var hr = document.createElement('span'); hr.className = 'hr';
        var hh = document.createElement('span'); hh.className = 'hh'; hh.textContent = h; hh.dataset.h = h;
        hr.appendChild(hh); hf.appendChild(hr); kel.appendChild(hf);
      });
      ic.appendChild(kel);
    });
    var gizli = document.createElement('span'); gizli.className = 'gizli-yazi'; gizli.textContent = metin;
    el.textContent = ''; el.appendChild(gizli); el.appendChild(ic);
  }
  document.querySelectorAll('.kapi-listesi .kapi-baslik, .menu-linkler a, #kapilar-baslik').forEach(harfle);

  // görünür olunca harfler aşağıdan yükselir
  if (!az && 'IntersectionObserver' in window) {
    var yuksel = document.querySelectorAll('.kapi-listesi .kapi-baslik, #kapilar-baslik');
    yuksel.forEach(function (el) { el.classList.add('harf-bekle'); });
    var io = new IntersectionObserver(function (gs) {
      gs.forEach(function (g) { if (g.isIntersecting) { g.target.classList.remove('harf-bekle'); io.unobserve(g.target); } });
    }, { threshold: 0.4 });
    yuksel.forEach(function (el) { io.observe(el); });
    // menü açılınca bağlantılar sırayla yükselir
    var menuLink = document.querySelectorAll('.menu-linkler a');
    menuLink.forEach(function (a) { a.classList.add('harf-bekle'); });
    new MutationObserver(function () {
      var acik = body.classList.contains('menu-acik');
      menuLink.forEach(function (a, k) {
        if (acik) setTimeout(function () { a.classList.remove('harf-bekle'); }, 120 + k * 60); else a.classList.add('harf-bekle');
      });
    }).observe(body, { attributes: true, attributeFilter: ['class'] });
  }
  if (az) return;

  /* ---------- 2) kapı rozeti ---------- */
  var SEMSE = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><g fill="none" stroke="#c9a24a" stroke-width="1">' +
    '<circle r="46" stroke-dasharray="1.5 4"/><circle r="41"/>' +
    Array.from({ length: 12 }, function (_, i) { return '<path transform="rotate(' + i * 30 + ')" d="M0-41c3-3 3-6 0-8-3 2-3 5 0 8z" fill="#c9a24a" fill-opacity=".5"/>'; }).join('') +
    '</g></svg>';
  if (ince) document.querySelectorAll('.kapi-listesi > li.karo').forEach(function (li) {
    var m = document.createElement('span'); m.className = 'karo-muhur'; m.setAttribute('aria-hidden', 'true');
    li.appendChild(m);
    var x = 0, y = 0, hx = 0, hy = 0, raf = 0;
    function yaz() {
      var kilitli = li.querySelector('.kapi-kart.kilitli');
      m.innerHTML = SEMSE + (kilitli ? '<b>Kilitli<i>anahtar gerek</i></b>' : '<b>Kapıdan<i>gir</i></b>');
    }
    function adim() {
      raf = 0; x += (hx - x) * 0.22; y += (hy - y) * 0.22;
      m.style.setProperty('--mx', x.toFixed(1) + 'px'); m.style.setProperty('--my', y.toFixed(1) + 'px');
      if (Math.abs(hx - x) > 0.3 || Math.abs(hy - y) > 0.3) raf = requestAnimationFrame(adim);
    }
    li.addEventListener('pointerenter', function (e) {
      var r = li.getBoundingClientRect(); x = hx = e.clientX - r.left; y = hy = e.clientY - r.top;
      yaz(); adim(); li.classList.add('muhurlu');
    });
    li.addEventListener('pointermove', function (e) {
      var r = li.getBoundingClientRect(); hx = e.clientX - r.left; hy = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(adim);
    });
    li.addEventListener('pointerleave', function () { li.classList.remove('muhurlu'); });
  });

  /* ---------- 1) nakış izi (yalnız fareyle; dokunmatikte ve tıklamada şekil çıkmaz) ---------- */
  if (!ince) return;
  var tuval = document.createElement('canvas'); tuval.className = 'nakis-izi'; tuval.setAttribute('aria-hidden', 'true');
  tuval.style.display = 'none'; body.appendChild(tuval);
  var c = tuval.getContext('2d'), W = 0, H = 0, dpr = 1, parca = [], raf2 = 0, sonX = null, sonY = null;
  function boyut() { if (W && W === innerWidth && Math.abs(H - innerHeight) < 120) return; // adres çubuğu oynayınca yeniden kurma
    dpr = Math.min(ince ? 2 : 1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; tuval.width = W * dpr; tuval.height = H * dpr; }
  boyut(); addEventListener('resize', boyut);
  var RENK = ['#e0b456', '#e8cf86', '#c9a24a', '#b5452c', '#3aa5a0', '#f3e3c0'];
  var SEKIL = ['yildiz', 'karo', 'lale', 'damla', 'nokta', 'yildiz', 'karo'];
  function izinli(el) {
    if (!el || !el.closest || html.classList.contains('tek-ekran') || body.classList.contains('menu-acik') || body.classList.contains('kapali')) return false;
    if (document.getElementById('tahrir')) return false;
    if (el.closest('#giris')) return true;
    return !!(el.closest('#kapilar') && !el.closest('.karo'));
  }
  function ekle(x, y, guc) {
    if (parca.length > 90) parca.shift();
    var a = Math.random() * Math.PI * 2, h = (0.3 + Math.random() * 0.9) * guc;
    parca.push({ x: x, y: y, vx: Math.cos(a) * h, vy: Math.sin(a) * h + 0.25, r: 5 + Math.random() * 7, don: (Math.random() - .5) * 0.06,
      aci: Math.random() * Math.PI, t: 0, omur: 55 + Math.random() * 35, renk: RENK[(Math.random() * RENK.length) | 0], sekil: SEKIL[(Math.random() * SEKIL.length) | 0] });
    tuval.style.display = '';
    if (!raf2) raf2 = requestAnimationFrame(ciz);
  }
  function sekil(p) {
    var r = p.r; c.beginPath();
    if (p.sekil === 'yildiz') { // sekiz köşeli çini yıldızı: iki iç içe kare
      for (var k = 0; k < 16; k++) { var a = k * Math.PI / 8, rr = k % 2 ? r * 0.55 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      c.closePath(); c.fill();
    } else if (p.sekil === 'karo') { // küçük çini karosu, içinde göbek
      c.rect(-r * .7, -r * .7, r * 1.4, r * 1.4); c.fill();
      c.fillStyle = 'rgba(12,24,48,.85)'; c.beginPath(); c.arc(0, 0, r * .3, 0, 7); c.fill();
    } else if (p.sekil === 'lale') { // lale: üç taçyaprak
      c.moveTo(0, r); c.bezierCurveTo(-r, r * .4, -r * .9, -r * .5, -r * .45, -r); c.lineTo(-r * .2, -r * .35); c.lineTo(0, -r * 1.05);
      c.lineTo(r * .2, -r * .35); c.lineTo(r * .45, -r); c.bezierCurveTo(r * .9, -r * .5, r, r * .4, 0, r); c.fill();
    } else if (p.sekil === 'damla') { // rumi damlası
      c.moveTo(0, -r); c.bezierCurveTo(r * .9, -r * .2, r * .6, r, 0, r); c.bezierCurveTo(-r * .6, r, -r * .9, -r * .2, 0, -r); c.fill();
    } else { c.arc(0, 0, r * .32, 0, 7); c.fill(); }
  }
  function ciz() {
    raf2 = 0; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    for (var i = parca.length - 1; i >= 0; i--) {
      var p = parca[i]; p.t++; if (p.t > p.omur) { parca.splice(i, 1); continue; }
      var k = p.t / p.omur, olc = k < .18 ? k / .18 : 1 - (k - .18) * 0.35;
      p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.02; p.aci += p.don;
      c.save(); c.translate(p.x, p.y); c.rotate(p.aci); c.scale(olc, olc);
      c.globalAlpha = k < .5 ? 0.95 : 0.95 * (1 - (k - .5) / .5); c.fillStyle = p.renk; sekil(p); c.restore();
    }
    if (parca.length) raf2 = requestAnimationFrame(ciz); else { c.clearRect(0, 0, W, H); tuval.style.display = 'none'; } // boşken katman çizilmez
  }
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (!izinli(e.target)) { sonX = null; return; }
    if (sonX === null) { sonX = e.clientX; sonY = e.clientY; return; }
    var dx = e.clientX - sonX, dy = e.clientY - sonY, d = Math.hypot(dx, dy);
    if (d < 22) return;
    var n = Math.min(3, Math.floor(d / 22));
    for (var j = 1; j <= n; j++) ekle(sonX + dx * j / n, sonY + dy * j / n, 1);
    sonX = e.clientX; sonY = e.clientY;
  }, { passive: true });
})();
