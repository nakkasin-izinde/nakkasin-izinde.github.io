// Nakkaşın İzinde (Forty) — hikâye katmanı: ziyaretçi Levnî'nin sayfasına düşmüştür ve altı kapıdan geçerek eve dönmeye çalışır.
// Bu dosya her kapıya kendi atmosferini (renk, ışık, uçuşan şeyler) ve kısa bir eşik sahnesini ekler,
// bölüm başlıklarına hikâyenin satırını yazar. İçeriğe dokunmaz; kilit ve anahtarlar anahtar.js'de.
(function () {
  var html = document.documentElement, body = document.body;
  var az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var telefon = matchMedia('(pointer: coarse)').matches;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  var KAPI = {
    girizgah: { no: 'Birinci kapı', yer: 'Kitabın ilk yaprağı', esik: 'Mürekkep kokusu, âharlı kâğıt. Düştüğün yer bir şenlik kitabının ilk yaprağı.',
      satir: 'Sayfaya düştüğün yer burası. Çıkmadan önce hangi kitabın içinde olduğunu öğren: kim yazdı, kim çizdi, neyi anlatıyor.' },
    hareketli: { no: 'İkinci kapı', yer: 'Haliç kıyısı', esik: 'Su kokusu, kürek sesleri. Burası Haliç; şenlik çoktan başlamış.',
      satir: 'Sayfa kıpırdamaya başladı. Şenliği baştan sona izle; neye baktığını bilmeyen çıkış bulamaz.' },
    sahneler: { no: 'Üçüncü kapı', yer: 'Sarayın merdiveni', esik: 'Mermer basamaklar, mum ışığı. Burada her ayrıntı bir şey anlatıyor.',
      satir: 'Mum ışığında dört sayfa açık duruyor. Nakkaş her ayrıntıyı bir sebeple çizdi; büyüteçle bak, sayfanın anlattığını oku.' },
    kartlar: { no: 'Dördüncü kapı', yer: 'Yıldızlı gece', esik: 'Gece çöktü. Gökteki her yıldız bu dünyada bir kelime.',
      satir: 'Her kart bu dünyada bir şeyin adı. Adlarını bilmeyen buradan çıkamaz.' },
    atolye: { no: 'Beşinci kapı', yer: 'Nakkaşhane', esik: 'Boyalar ezilmiş, fırça kurumamış. Nakkaş yok; masası senin.',
      satir: 'Levnî’nin masası boş. Bir sahne kur ve onu bir nakkaş gibi oku; kendi sahnesini çizen, sayfanın içinden geçebilir.' },
    gezinti: { no: 'Altıncı kapı', yer: 'Minyatürün içi', esik: 'Sayfanın en içi. Ejderha sakinleşince kenarda bir ışık açılacak.',
      satir: 'Dört sayfadan geç, ejderhayı ney ezgisiyle sakinleştir ve açılan ışığa yürü. Işıktan geçen eve döner.' },
  };

  /* ---------- bölüm başlıklarına hikâyenin satırı ---------- */
  Object.keys(KAPI).forEach(function (ad) {
    var bas = document.querySelector('#' + ad + ' .bolum-bas'); if (!bas || bas.querySelector('.hikaye-ust')) return;
    var h2 = bas.querySelector('h2');
    var ust = document.createElement('p'); ust.className = 'hikaye-ust'; ust.textContent = KAPI[ad].no + ' · ' + KAPI[ad].yer;
    if (h2) bas.insertBefore(ust, h2); else bas.prepend(ust);
    var satir = document.createElement('p'); satir.className = 'hikaye-satir'; satir.textContent = KAPI[ad].satir;
    var ilkP = bas.querySelector('h2 ~ p:not(.hikaye-ust)');
    if (ilkP) ilkP.after(satir); else bas.append(satir);
  });

  /* ---------- kapı karolarında hikâyedeki yeri ---------- */
  Object.keys(KAPI).forEach(function (ad) {
    var kart = document.querySelector('.kapi-kart[href="#' + ad + '"]'); if (!kart || kart.querySelector('.kapi-hikaye')) return;
    var u = document.createElement('span'); u.className = 'kapi-hikaye'; u.textContent = KAPI[ad].no + ' · ' + KAPI[ad].yer;
    kart.insertBefore(u, kart.querySelector('.kapi-baslik'));
  });

  /* ---------- eve dönüş: altı anahtar alınınca site gün ışığına döner ---------- */
  var kapilarP = document.querySelector('#kapilar .bolum-bas p');
  var kapilarAsil = kapilarP ? kapilarP.textContent : '';
  function anahtarSay() { try { return (JSON.parse(store.get('ni-anahtar') || '[]') || []).length; } catch (e) { return 0; } }
  // üst çubukta küçük anahtarlık: her kapıda eve ne kadar kaldığı görünsün
  // Forty'de sağdaki düğme grubuna, öbür sürümde ses düğmesinin önüne
  var ustSag = document.querySelector('.ust-sag'), sesDugme = document.getElementById('ses-dugme'), ustAnahtar = null;
  if (ustSag || sesDugme) {
    ustAnahtar = document.createElement('a'); ustAnahtar.className = 'ust-anahtar'; ustAnahtar.href = '#kapilar';
    ustAnahtar.innerHTML = '<svg viewBox="0 0 60 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="10" cy="12" r="7" stroke-width="2.4"/><path d="M17 12h38M44 12v7M52 12v8" stroke-width="2.4"/></g></svg><b></b>';
    if (ustSag) ustSag.insertBefore(ustAnahtar, ustSag.firstChild); else sesDugme.parentNode.insertBefore(ustAnahtar, sesDugme);
  }
  function donusDenetle() {
    var n = anahtarSay(), dondu = n >= 6;
    if (ustAnahtar) {
      ustAnahtar.querySelector('b').textContent = n + '/6';
      var et = dondu ? 'Altı anahtar sende: eve döndün' : 'Eve dönüşe ' + (6 - n) + ' anahtar kaldı';
      ustAnahtar.title = et; ustAnahtar.setAttribute('aria-label', et);
    }
    html.classList.toggle('donus', dondu);
    if (kapilarP) kapilarP.textContent = dondu
      ? 'Altı anahtar sende. Kitap masanda açık duruyor; istediğin sayfaya yeniden girebilirsin, artık çıkışı biliyorsun.'
      : kapilarAsil;
  }
  donusDenetle();
  addEventListener('ni:ilerleme', function () { setTimeout(donusDenetle, 50); });
  // anahtarlar sıfırlanınca da (anahtar.js sayacı yeniden yazar) güncelle
  (function sayacBagla(kez) { // sayaç anahtar.js yüklenince oluşur
    var sayac = document.querySelector('.anahtarlik-say');
    if (sayac) { new MutationObserver(donusDenetle).observe(sayac, { childList: true, characterData: true, subtree: true }); donusDenetle(); }
    else if (kez < 30) setTimeout(function () { sayacBagla(kez + 1); }, 300);
  })(0);
  addEventListener('storage', function (e) { if (e.key === 'ni-anahtar') donusDenetle(); });

  /* ---------- atmosfer katmanı: her kapının kendi ışığı ---------- */
  var kat = document.createElement('div'); kat.className = 'atmosfer'; kat.setAttribute('aria-hidden', 'true');
  var tuval = document.createElement('canvas'); kat.appendChild(tuval);
  body.appendChild(kat);
  var c = tuval.getContext('2d'), W = 0, H = 0, dpr = 1, parca = [], tur = '', raf = 0, son = 0;
  function boyut() {
    // telefonda adres çubuğu açılıp kapanınca tuvali yeniden kurma (kaydırırken pahalı)
    if (W && W === innerWidth && Math.abs(H - innerHeight) < 120) return;
    dpr = telefon ? 0.75 : 0.6; /* yumuşak toz zerreleri: düşük çözünürlükte farkı görünmez, her karede taşınan piksel azalır */ W = innerWidth; H = innerHeight; tuval.width = Math.round(W * dpr); tuval.height = Math.round(H * dpr); }
  boyut(); addEventListener('resize', boyut);
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  // her kapıda uçuşan şey
  var TUR = {
    ev: { n: 14, yeni: function () { return { x: rnd(0, W), y: rnd(0, H), vx: rnd(-4, 4), vy: rnd(-10, -3), r: rnd(0.8, 2), f: rnd(0, 6.3), renk: '232,207,134' }; } },
    girizgah: { n: 16, yeni: function () { return { x: rnd(0, W), y: rnd(0, H), vx: rnd(-4, 4), vy: rnd(-7, -2), r: rnd(0.8, 2.2), f: rnd(0, 6.3), renk: rnd(0, 1) < 0.7 ? '236,204,140' : '214,120,84' }; } },
    hareketli: { n: 18, yeni: function () { return { x: rnd(0, W), y: rnd(H * 0.35, H), vx: rnd(6, 16), vy: rnd(-6, -1), r: rnd(1, 2.4), f: rnd(0, 6.3), renk: rnd(0, 1) < 0.6 ? '150,226,214' : '240,250,245', cizgi: rnd(0, 1) < 0.5 }; } },
    sahneler: { n: 22, yeni: function () { return { x: rnd(0, W), y: rnd(0, H), vx: rnd(-3, 3), vy: rnd(-4, 2), r: rnd(0.8, 2.2), f: rnd(0, 6.3), renk: rnd(0, 1) < 0.5 ? '255,196,120' : '240,170,90' }; } },
    kartlar: { n: 26, yeni: function () { return { x: rnd(0, W), y: rnd(0, H * 0.9), vx: 0, vy: 0, r: rnd(0.8, 2), f: rnd(0, 6.3), renk: rnd(0, 1) < 0.7 ? '240,214,142' : '255,255,255', yildiz: true }; } },
    atolye: { n: 16, yeni: function (bas) { return { x: rnd(0, W), y: bas ? rnd(0, H) : -10, vx: rnd(-6, 6), vy: rnd(10, 22), r: rnd(2.5, 5), f: rnd(0, 6.3), a: rnd(0, 6.3), va: rnd(-2, 2), renk: rnd(0, 1) < 0.75 ? '214,170,74' : '181,69,44', varak: true }; } },
    gezinti: { n: 20, yeni: function (bas) { return { x: rnd(0, W), y: bas ? rnd(0, H) : H + 6, vx: rnd(-8, 8), vy: rnd(-40, -18), r: rnd(0.8, 2), f: rnd(0, 6.3), renk: rnd(0, 1) < 0.6 ? '255,170,80' : '255,226,150', omur: rnd(3, 7) }; } },
  };
  function yenile(t) {
    tur = t; parca = [];
    var d = TUR[t]; if (!d) return;
    var n = Math.round(d.n * (telefon ? 0.45 : 1));
    for (var i = 0; i < n; i++) parca.push(d.yeni(true));
  }
  function calisabilir() { return !az && !html.classList.contains('yavas') && !document.hidden && TUR[tur] && !html.classList.contains('gz-kilit') && !body.classList.contains('kapali') && !body.classList.contains('menu-acik'); }
  function ciz(t) {
    raf = 0;
    if (!calisabilir()) { c.clearRect(0, 0, tuval.width, tuval.height); return; }
    if (son && t - son < (telefon ? 50 : 33)) { raf = requestAnimationFrame(ciz); return; } // süs tozu: masaüstünde ~30, telefonda ~20 kare yeter
    var dt = Math.min(0.05, (t - (son || t)) / 1000); son = t;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    var d = TUR[tur];
    for (var i = 0; i < parca.length; i++) {
      var p = parca[i]; p.f += dt;
      p.x += (p.vx + Math.sin(p.f * 0.7) * 4) * dt; p.y += p.vy * dt;
      if (p.ek) { p.omur -= dt; p.vx *= 0.985; p.vy *= 0.985; if (p.omur < 0 || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) { parca.splice(i, 1); i--; continue; } }
      else if (p.omur !== undefined) { p.omur -= dt; if (p.omur < 0) { parca[i] = d.yeni(false); continue; } }
      if (!p.ek && (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20)) { parca[i] = d.yeni(false); if (!p.varak && p.vy < 0) parca[i].y = H + 5; continue; }
      var a = p.ek ? Math.min(1, p.omur) * 0.9 : p.yildiz ? 0.25 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(p.f * 1.7), 3) : 0.35 + 0.35 * Math.sin(p.f * 2.1);
      // ortadaki içeriğin üstünde silik, kenarlara doğru belirgin
      var ex = p.x / W - 0.5, ey = p.y / H - 0.5, kenar = Math.min(1, Math.max(0, (Math.sqrt(ex * ex + ey * ey) * 2 - 0.35) / 0.5));
      if (!p.ek) a *= 0.2 + 0.8 * kenar;
      c.fillStyle = 'rgba(' + p.renk + ',' + a.toFixed(3) + ')';
      if (p.varak) { // varak yaprağı: dönen küçük altın kare
        p.a += p.va * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.abs(Math.cos(p.f * 2))); c.fillRect(-p.r / 2, -p.r / 2, p.r, p.r); c.restore();
      } else if (p.cizgi) { // suyun üstünde ışık çizgisi
        c.fillRect(p.x - p.r * 5, p.y, p.r * 10, p.r * 0.6);
      } else if (p.yildiz && p.r > 1.6) { // dört köşeli yıldız
        c.beginPath(); c.moveTo(p.x, p.y - p.r * 3); c.lineTo(p.x + p.r * 0.6, p.y); c.lineTo(p.x, p.y + p.r * 3); c.lineTo(p.x - p.r * 0.6, p.y); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(p.x - p.r * 3, p.y); c.lineTo(p.x, p.y + p.r * 0.6); c.lineTo(p.x + p.r * 3, p.y); c.lineTo(p.x, p.y - p.r * 0.6); c.closePath(); c.fill();
      } else { c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); }
    }
    raf = requestAnimationFrame(ciz);
  }
  function baslat() { if (!raf && calisabilir()) { son = 0; raf = requestAnimationFrame(ciz); } }

  /* ---------- kapıda ilerleyince sayfa karşılık verir: kenarlardan kapının renginde bir parıltı ---------- */
  var RENK = { girizgah: '236,204,140', hareketli: '150,226,214', sahneler: '255,196,120', kartlar: '255,236,170', atolye: '232,190,100', gezinti: '255,180,90' };
  addEventListener('ni:ilerleme', function (e) {
    var ad = e.detail && e.detail.ad; if (az || ad !== tur || !RENK[ad]) return;
    var n = telefon ? 8 : 16;
    for (var i = 0; i < n; i++) {
      var sol = i % 2 === 0, y = rnd(H * 0.15, H * 0.85);
      parca.push({ x: sol ? rnd(0, 30) : W - rnd(0, 30), y: y, vx: (sol ? 1 : -1) * rnd(40, 110), vy: rnd(-40, 20), r: rnd(1.2, 2.6), f: rnd(0, 6.3), renk: RENK[ad], omur: rnd(1.2, 2.2), ek: true });
    }
    baslat();
  });

  /* ---------- eşik: bir kapıdan ilk girişte kısa bir sahne ---------- */
  var esikEl = null, esikT = 0, esikKapat = null;
  function esikGoster(ad) {
    var k = KAPI[ad]; if (!k) return;
    // bu oturumda bu kapıdan zaten geçildiyse sahne yok; daha önce görülmüşse kısa sürüm
    try { if (sessionStorage.getItem('ni-esik-' + ad) === '1') return; sessionStorage.setItem('ni-esik-' + ad, '1'); } catch (er) {}
    var kisa = store.get('ni-esik-' + ad) === '1';
    store.set('ni-esik-' + ad, '1');
    if (esikEl) esikEl.remove();
    var e = document.createElement('div'); e.className = 'esik esik-' + ad + (kisa ? ' kisa' : ''); e.setAttribute('role', 'status');
    e.innerHTML = '<div class="esik-ic"><p class="esik-no"></p><p class="esik-yer"></p><p class="esik-soz"></p><p class="esik-gorev"></p><p class="esik-gec">Devam etmek için dokun</p></div>';
    e.querySelector('.esik-no').textContent = k.no;
    e.querySelector('.esik-yer').textContent = k.yer;
    e.querySelector('.esik-soz').textContent = k.esik;
    e.querySelector('.esik-gorev').textContent = k.satir;
    (document.fullscreenElement || body).appendChild(e); esikEl = e;
    try { var A = window.NI && window.NI.audio; if (A && !A.muted) A.sfx('sayfa', { gain: 0.22 }); } catch (er) {}
    var kapat = function () { clearTimeout(esikT); e.classList.add('git'); removeEventListener('keydown', tus, true); setTimeout(function () { e.remove(); if (esikEl === e) esikEl = null; }, 700); };
    var tus = function (ev) { if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopImmediatePropagation(); kapat(); } };
    esikKapat = kapat;
    e.addEventListener('click', kapat); addEventListener('keydown', tus, true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { e.classList.add('gor'); }); });
    esikT = setTimeout(kapat, kisa ? 1700 : 5200);
  }

  /* ---------- sayfa değişince atmosfer değişir ---------- */
  var oncekiSayfa = '';
  function sayfaDegisti() {
    var s = body.dataset.sayfa || 'ev';
    if (s !== oncekiSayfa) {
      oncekiSayfa = s;
      if (esikEl && esikKapat) esikKapat(); // başka sayfaya geçildi: eski perde orada asılı kalmasın
      html.dataset.atmosfer = s;
      yenile(TUR[s] ? s : '');
    }
    baslat();
    if (KAPI[s] && !body.classList.contains('kapali') && !html.classList.contains('gz-kilit') && !document.querySelector('.anahtar-perde')) esikGoster(s);
  }
  new MutationObserver(function () { sayfaDegisti(); baslat(); }).observe(body, { attributes: true, attributeFilter: ['data-sayfa', 'class'] });
  new MutationObserver(baslat).observe(html, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', baslat);
  sayfaDegisti();
})();
