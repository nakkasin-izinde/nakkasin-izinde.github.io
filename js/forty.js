/* Nakkaşın İzinde, Forty sürümü: açılır menü ve "Dört minyatür" bağlantıları.
   Forty'nin menü davranışı sıfırdan yazıldı; şablonun jQuery betikleri kullanılmadı. */
(function () {
  var body = document.body, menu = document.getElementById('menu'), ac = document.querySelector('.menu-ac');
  if (!menu || !ac) return;
  var kapat = menu.querySelector('.menu-kapat'), oncekiOdak = null;
  function goster(v) {
    body.classList.toggle('menu-acik', v);
    menu.setAttribute('aria-hidden', v ? 'false' : 'true');
    ac.setAttribute('aria-expanded', v ? 'true' : 'false');
    if (v) {
      oncekiOdak = document.activeElement;
      var ilk = menu.querySelector('a[aria-current="page"]') || menu.querySelector('a');
      setTimeout(function () { ilk && ilk.focus({ preventScroll: true }); }, 60);
    } else if (oncekiOdak && oncekiOdak.focus) { oncekiOdak.focus({ preventScroll: true }); }
  }
  // kapalıyken menüdeki bağlantılar sekmeyle seçilmesin
  function sekme(v) { menu.querySelectorAll('a,button').forEach(function (e) { e.tabIndex = v ? 0 : -1; }); }
  sekme(false);
  ac.addEventListener('click', function () { var v = !body.classList.contains('menu-acik'); sekme(v); goster(v); });
  kapat.addEventListener('click', function () { sekme(false); goster(false); });
  menu.addEventListener('click', function (e) {
    if (e.target === menu || e.target.closest('a')) { sekme(false); oncekiOdak = null; goster(false); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('menu-acik')) { sekme(false); goster(false); }
  });

  // Dört minyatür: "Sahneyi oku" Nakış Rehberi sayfasını o minyatürde açar (kapı kilitliyse açmaz)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-min]'); if (!a) return;
    var id = a.getAttribute('data-min');
    setTimeout(function () {
      if (location.hash === '#sahneler') window.dispatchEvent(new CustomEvent('ni:minyatur', { detail: { id: id } }));
    }, 160);
  });
})();
