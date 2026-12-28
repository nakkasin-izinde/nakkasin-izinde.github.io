// Öğrenci görüş anketi: giriş (siteye girmeden önce) ve çıkış (siteyi gezdikten sonra).
// İfadeler onaylanan "Veri Toplama Aracı" belgesindekiyle aynıdır; değiştirilirse belge de değişmelidir.
// Ad, numara, e-posta ya da eşleştirme kodu istenmez. Puanlar: Katılmıyorum 0 … Katılıyorum 3.
import audio from './audio.js';
import { kosebentSVG, ayracSVG } from './fx.js';

// Google E-Tablo'ya yazan Apps Script adresi (https://script.google.com/macros/s/…/exec).
// Cevaplar yalnızca katılımcı karekoduyla (?uygulama=KOD) girenlerden kaydedilir; kodu tablo doğrular, burada yazmaz.
// Giriş anketi "Hikâyeyle gez"e basılınca, çıkış anketi 3B oyun bitince açılır. Karekodsuz ziyaretçide deneme kipindedir, cevapları hiçbir yere gitmez.
const KAYIT_URL = 'https://script.google.com/macros/s/AKfycbwzW0F4gtxM2i1jDc0c43c4M3zJVIWXSW4GGQQbHdl-TOuMgO3hFWMDFjgqkpoiF7Ae/exec';

const SECENEK = ['Katılmıyorum', 'Pek katılmıyorum', 'Kısmen katılıyorum', 'Katılıyorum'];
const DIVAN = [
  'Divan edebiyatı anlaşılır bir edebiyattır.',
  'Divan edebiyatı, dönemin gündelik hayatını ve somut şeyleri de anlatır.',
  'Divan edebiyatının halkın yaşayışıyla ilgisi vardır.',
  'Divan edebiyatı bugünkü hayatımız için de anlamlıdır.',
  'Divan edebiyatıyla ilgili daha fazla şey öğrenmek isterim.',
];
const ANKET = {
  giris: {
    ad: 'Giriş anketi', alt: 'Siteye girmeden önce', basla: 'Ankete başla', gec: 'Anketi atla, siteye gir', bitir: 'Siteye gir',
    acilis: 'Bu anket bir okul araştırma projesi içindir; sınav değildir, notunuzu etkilemez ve adınız sorulmaz. Katılmak isteğinize bağlıdır. Her ifade için size uyan kutuyu işaretleyiniz.',
    son: 'Giriş anketi bitti. Şimdi siteyi gezebilirsiniz; sonunda kısa bir çıkış anketi var.',
    bolum: ['Yapay zekâ destekli öğretime bakışınız', 'Divan edebiyatına bakışınız'],
    ifade: [
      'Yapay zekâ destekli öğretim, dersleri daha anlaşılır hâle getirebilir.',
      'Yapay zekâyla canlandırılmış tarihî görseller, konuyu daha iyi hatırlamamı sağlayabilir.',
      'Yapay zekâ destekli bir web sitesinde kendi hızımda öğrenebileceğimi düşünüyorum.',
      'Divan nesrinin günümüz Türkçesine aktarılarak anlatılması, bu metinleri anlamamı kolaylaştırır.',
      'Canlandırılmış minyatürler, eski metinlerde anlatılanları hayal etmemi kolaylaştırır.',
      'Oyun gibi görevler içeren bir ortam, edebiyat dersine ilgimi artırır.',
      '3 boyutlu bir ortamda gezerek öğrenmek, kitaptan okumaktan daha ilgi çekici olur.',
      'Yapay zekâ destekli öğretim, öğretmenin anlatımını tamamlayabilir.',
      'Öğretmen kontrolünde, yapay zekâyla hazırlanan içerikler derste kullanılabilir.',
      'Edebiyat derslerinde dijital araçların daha çok kullanılmasını isterim.',
      ...DIVAN,
    ],
  },
  cikis: {
    ad: 'Çıkış anketi', alt: 'Siteyi gezdikten sonra', basla: 'Ankete başla', gec: 'Şimdi değil', bitir: 'Kapat',
    acilis: 'Siteyi gezdiğiniz için teşekkür ederiz. Katılmak isteğinize bağlıdır. Her ifade için size uyan kutuyu işaretleyiniz.',
    son: 'Çıkış anketi bitti. Katıldığınız için teşekkür ederiz.',
    bolum: ['Web sitesinin öğrenmenize katkısı', 'Divan edebiyatına bakışınız'],
    ifade: [
      'Web sitesi divan edebiyatını öğrenmemi kolaylaştırdı.',
      'Sitede, ders kitabından okumaya göre daha kolay öğrendim.',
      'Hareketlendirilmiş minyatür videoları, sahnede ne olduğunu anlamamı kolaylaştırdı.',
      'Divan nesrinin günümüz Türkçesine aktarılarak anlatılması, bu metinleri anlamama yardımcı oldu.',
      'Kavram kartları, kavramları anlamamı kolaylaştırdı.',
      'Minyatürün içindeki 3 boyutlu gezinti, resimde neler olduğunu görmemi sağladı.',
      'Minyatür atölyesinde kendi sahnemi kurmak, öğrendiklerimi pekiştirdi.',
      'Sitede gezinmek kolaydı.',
      'Öğretmen kontrolünde, bu tür yapay zekâ destekli siteler başka derslerde de kullanılmalı.',
      'Bu siteyi bir arkadaşıma öneririm.',
      ...DIVAN,
    ],
  },
};
const SURE = ['10 dk’dan az', '10–20 dk', '20–40 dk', '40 dk’dan çok'];
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, sil(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const ses = (ad, o) => { try { audio.sfx(ad, o); } catch (e) {} };

/* ---------- karekoddaki kod: herkes için aynıdır, öğrenciyi tanıtmaz; bu cihazda 12 saat tutulur ---------- */
const KOD = 'ni-anket-kod';
const kodOku = () => { try { const o = JSON.parse(store.get(KOD)); return o && Date.now() - o.t < 432e5 ? o.kod : ''; } catch (e) { return ''; } };
let kapali = false, kontrol = Promise.resolve();
const kayitAcik = () => !!KAYIT_URL && !kapali && !!kodOku();
async function yolla(o) {
  // düz metin gövde: Apps Script ön istek (CORS preflight) kabul etmez
  const y = await fetch(KAYIT_URL, { method: 'POST', body: JSON.stringify(o), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined });
  return await y.json();
}
// kod yanlışsa silinir; anket tabloda kapalıysa deneme kipi açılır; bağlantı yoksa cevap sırada bekler
async function koduDogrula() {
  const kod = kodOku(); if (!KAYIT_URL || !kod) return;
  try { const c = await yolla({ tur: 'kontrol', kod }); if (c && c.hata === 'kod' && kodOku() === kod) store.sil(KOD); if (c && c.hata === 'kapali') kapali = true; } catch (e) {}
}

/* ---------- kayıt: önce sıraya alınır, gönderilince sıradan düşer ---------- */
const SIRA = 'ni-anket-sira';
const siraOku = () => { try { return JSON.parse(store.get(SIRA) || '[]') || []; } catch (e) { return []; } };
let gonderiyor = null;
function gonder() {
  if (!KAYIT_URL) return Promise.resolve(false);
  if (gonderiyor) return gonderiyor;
  const is = (async () => {
    try {
      for (let s = siraOku(); s.length; s = siraOku()) {
        const c = await yolla(s[0]); if (!c || c.tamam !== true) throw new Error((c && c.hata) || 'kayıt reddedildi');
        store.set(SIRA, JSON.stringify(siraOku().filter(o => o.no !== s[0].no)));
      }
      return true;
    } catch (e) { console.info('anket gönderilemedi:', e && e.message); return false; }
  })();
  // sıra boşken iş hemen biter: işaret, atandıktan sonra silinmeli (yoksa sonraki cevaplar hiç gönderilmez)
  gonderiyor = is; is.then(() => { if (gonderiyor === is) gonderiyor = null; });
  return is;
}

/* ---------- pencere ---------- */
let kat = null, onceki = null, sonra = null;
const kacis = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const secim = (ad, liste, deger) => liste.map((s, i) => `<label class="ak-sec"><input type="radio" name="${ad}" value="${deger ? deger[i] : i}"><span>${s}</span></label>`).join('');
function satir(i, metin) {
  return `<fieldset class="ak-satir"><legend><b>${i + 1}</b><span>${kacis(metin)}</span></legend><div class="ak-dort">${secim('i' + (i + 1), SECENEK)}</div></fieldset>`;
}
export function goster(tur, bitince) {
  const A = ANKET[tur]; if (!A) return;
  if (kat) kapat(true);
  const kayitli = kayitAcik();
  onceki = document.activeElement; sonra = bitince || null;
  kat = document.createElement('div'); kat.className = 'anket'; kat.dataset.tur = tur;
  kat.setAttribute('role', 'dialog'); kat.setAttribute('aria-modal', 'true'); kat.setAttribute('aria-labelledby', 'ak-ad');
  // 5'er ifadelik üç sayfa; son sayfa Divan edebiyatı ifadeleri
  const sayfa = [0, 5, 10].map((b, s) => `<section class="ak-sayfa" data-s="${s + 1}" hidden><h3 tabindex="-1">${A.bolum[s === 2 ? 1 : 0]}</h3>${A.ifade.slice(b, b + 5).map((m, k) => satir(b + k, m)).join('')}</section>`).join('');
  kat.innerHTML = `<form class="ak-kagit" novalidate>
      <div class="ak-kose" aria-hidden="true">${[1, 2, 3, 4].map(k => `<span class="k${k}">${kosebentSVG()}</span>`).join('')}</div>
      <header><p class="ak-alt">${A.alt}</p><h2 id="ak-ad" tabindex="-1">${A.ad}</h2><div class="ak-iz" role="progressbar" aria-label="Anketin ne kadarı doldu" aria-valuemin="0" aria-valuemax="15" aria-valuenow="0" hidden>${'<i></i>'.repeat(15)}</div></header>
      <div class="ak-govde">
        <section class="ak-sayfa ak-ilk" data-s="0"><figure class="ak-resim" aria-hidden="true"><img src="assets/min/${tur === 'giris' ? 'halic' : 'fil'}.jpg" alt="" decoding="async"></figure><div><p class="ak-acilis">${A.acilis}</p>
          ${kayitli ? '' : `<p class="ak-deneme">${kodOku() ? 'Anket henüz uygulamaya açılmadı.' : 'Bu anket yalnızca uygulamaya katılan öğrenciler içindir.'} Burada deneyebilirsiniz; cevaplar kaydedilmez.</p>`}
          <fieldset class="ak-kisa"><legend>Sınıfınız</legend><div>${secim('sinif', ['9', '10', '11'], ['9', '10', '11'])}</div></fieldset>
          ${tur === 'cikis' ? `<fieldset class="ak-kisa"><legend>Sitede ne kadar zaman geçirdiniz?</legend><div>${secim('sure', SURE, SURE)}</div></fieldset>` : ''}
          <p class="ak-not">15 ifade var, yaklaşık 5 dakika sürer. İstediğiniz an bırakabilirsiniz; bırakırsanız hiçbir cevabınız gönderilmez.${kayitli ? ' Adınız ve anketi doldurduğunuz saat kaydedilmez. Cevaplar yalnızca proje ekibinin gördüğü bir Google E-Tablo’da toplanır; bu tablo Google’ın yurt dışındaki sunucularında tutulabilir. Proje bitince hepsi silinir.' : ''}</p></div></section>
        ${sayfa}
        <section class="ak-sayfa ak-son" data-s="4" hidden><div class="ak-ayrac" aria-hidden="true">${ayracSVG()}</div><h3 tabindex="-1">Teşekkürler</h3><p>${A.son}</p><p class="ak-durum" role="status"></p></section>
      </div>
      <p class="ak-uyari" role="alert"></p>
      <div class="ak-onay" role="group" aria-label="Anketi bırak" hidden><p>Anketi bırakmak istiyor musunuz? İşaretledikleriniz silinir ve gönderilmez.</p><div><button type="button" class="ak-evet">Evet, bırak</button><button type="button" class="ak-hayir">Ankete dön</button></div></div>
      <footer><button type="button" class="ak-geri">${A.gec}</button><button type="button" class="ak-birak" hidden>Anketi bırak</button><button type="submit" class="ak-ileri">${A.basla}</button></footer>
    </form>`;
  document.body.append(kat); document.documentElement.classList.add('anket-acik');
  const f = kat.querySelector('form'), geri = kat.querySelector('.ak-geri'), ileri = kat.querySelector('.ak-ileri'), uyari = kat.querySelector('.ak-uyari'), iz = kat.querySelector('.ak-iz'), birak = kat.querySelector('.ak-birak'), onay = kat.querySelector('.ak-onay');
  const birakSor = v => { onay.hidden = !v; kat.querySelector('footer').hidden = v; (v ? onay.querySelector('.ak-hayir') : birak).focus({ preventScroll: true }); };
  let s = 0, gonderildi = false;
  const dolu = () => { let n = 0; for (let i = 1; i <= 15; i++) if (f.elements['i' + i].value !== '') n++; iz.setAttribute('aria-valuenow', n); [...iz.children].forEach((e, i) => e.classList.toggle('dolu', f.elements['i' + (i + 1)].value !== '')); };
  const git = y => {
    s = y; uyari.textContent = '';
    f.querySelectorAll('.ak-sayfa').forEach(e => { e.hidden = +e.dataset.s !== s; });
    iz.hidden = birak.hidden = s === 0 || s === 4;
    geri.hidden = s === 4; geri.textContent = s === 0 ? A.gec : 'Geri';
    ileri.textContent = s === 0 ? A.basla : s === 3 ? 'Anketi bitir' : s === 4 ? A.bitir : 'Devam';
    f.querySelector('.ak-govde').scrollTop = 0;
    const h = s ? f.querySelector(`.ak-sayfa[data-s="${s}"] h3`) : f.querySelector('#ak-ad'); h && h.focus({ preventScroll: true });
    ses('sayfa', { gain: 0.14 });
  };
  const eksik = () => [...f.querySelectorAll(`.ak-sayfa[data-s="${s}"] fieldset`)].filter(e => { const b = !e.querySelector('input:checked'); e.classList.toggle('eksik', b); return b; });
  f.addEventListener('change', e => { const fs = e.target.closest('fieldset'); fs && fs.classList.remove('eksik'); if (!f.querySelector('.eksik')) uyari.textContent = ''; dolu(); ses('tik', { gain: 0.1 }); });
  geri.addEventListener('click', () => { if (s === 0) { if (tur === 'giris') store.set('ni-anket-giris', 'atla'); kapat(); } else git(s - 1); });
  birak.addEventListener('click', () => birakSor(true));
  onay.querySelector('.ak-hayir').addEventListener('click', () => birakSor(false));
  onay.querySelector('.ak-evet').addEventListener('click', () => { store.set('ni-anket-' + tur, 'atla'); f.reset(); kapat(); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (!onay.hidden) return;
    if (s === 4) { kapat(); return; }
    const e2 = eksik();
    if (e2.length) { uyari.textContent = e2.length === 1 ? 'Bir satır boş kaldı.' : `${e2.length} satır boş kaldı.`; e2[0].scrollIntoView({ block: 'nearest' }); e2[0].querySelector('input').focus({ preventScroll: true }); return; }
    if (s < 3) { git(s + 1); return; }
    if (gonderildi) return; gonderildi = true;
    const kayit = { kod: kodOku(), no: Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8), tur, sinif: f.elements.sinif.value, sure: tur === 'cikis' ? f.elements.sure.value : '', cevap: Array.from({ length: 15 }, (_, i) => +f.elements['i' + (i + 1)].value) };
    store.set('ni-anket-' + tur, 'dolu');
    const durum = f.querySelector('.ak-durum');
    if (kayitli) {
      store.set(SIRA, JSON.stringify([...siraOku(), kayit])); durum.textContent = 'Cevaplarınız gönderiliyor…'; git(4);
      await gonder(); if (siraOku().some(o => o.no === kayit.no)) await gonder();
      const ok = !siraOku().some(o => o.no === kayit.no); durum.textContent = ok ? 'Cevaplarınız kaydedildi.' : 'Bağlantı kurulamadı. Cevaplarınız bu cihazda bekliyor; internet gelince kendiliğinden gönderilecek.';
    } else { durum.textContent = 'Bu bir denemeydi; cevaplarınız kaydedilmedi.'; git(4); }
    ses('ding', { gain: 0.16 });
  });
  kat.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); if (s === 0) geri.click(); else if (s === 4) kapat(); else birakSor(onay.hidden); return; }
    if (e.key !== 'Tab') return;
    const o = [...kat.querySelectorAll('button,input')].filter(x => x.offsetParent && (x.type !== 'radio' || x.checked || !f.querySelector(`input[name="${x.name}"]:checked`)));
    if (!o.length) return;
    if (e.shiftKey && (document.activeElement === o[0] || !o.includes(document.activeElement) && document.activeElement.tabIndex < 0)) { e.preventDefault(); o[o.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === o[o.length - 1]) { e.preventDefault(); o[0].focus(); }
  });
  requestAnimationFrame(() => { if (kat) kat.classList.add('acik'); });
  kat.querySelector('#ak-ad').focus({ preventScroll: true });
}
function kapat(hemen) {
  if (!kat) return;
  const k = kat, cb = sonra; kat = null; sonra = null;
  document.documentElement.classList.remove('anket-acik'); k.classList.remove('acik');
  if (hemen) k.remove(); else { setTimeout(() => k.remove(), 320); if (onceki && onceki.isConnected) onceki.focus({ preventScroll: true }); cb && cb(); }
}

/* ---------- ne zaman açılır ---------- */
const OZEL = () => { const h = location.hash; return h === '#giris-anketi' ? 'giris' : h === '#cikis-anketi' ? 'cikis' : ''; };
export function kur() {
  // ortak bilgisayarda sıradaki öğrenci: ?uygulama ile açılan site baştan başlar (sıradaki gönderilmemiş cevaplar silinmez)
  const p = new URLSearchParams(location.search);
  if (p.has('uygulama')) {
    const IZ = ['ni-anket-giris', 'ni-anket-cikis', 'ni-anahtar', 'ni-gezinti-lv5', 'ni-gezinti-lv6', 'ni-tanitim', 'ni-atolye-v1'], eski = IZ.some(k => store.get(k) !== null);
    [...IZ, KOD].forEach(k => store.sil(k));
    const kod = p.get('uygulama').trim().toLowerCase(); if (kod) store.set(KOD, JSON.stringify({ kod, t: Date.now() }));
    // adresten silinir: sayfa yenilenince ilerleme sıfırlanmaz, adres paylaşılınca kod gitmez
    p.delete('uygulama'); const q = p.toString(); try { history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (e) {}
    if (eski) { location.reload(); return; } // önceki öğrencinin ilerlemesi bellekte de kalmasın
  }
  kontrol = koduDogrula();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-anket]'); if (!b) return; e.preventDefault(); goster(b.dataset.anket); });
  addEventListener('hashchange', () => { const t = OZEL(); if (t && !document.body.classList.contains('kapali')) goster(t); });
  addEventListener('ni:kacis', () => { if (!kat) sonda(); }); // oyun yeniden bitirilirse (anahtar zaten alınmışsa) yine sorulur
  addEventListener('online', gonder); gonder();
}
// 3B oyun bitince: çıkış anketi doğrudan açılır, kapanınca bitince çağrılır; daha önce doldurulduysa hemen geçilir
let sondaBekle = false; // tam ekrandan çıkılırken ikinci kez açılmasın
export function sonda(bitince) {
  if (sondaBekle) return;
  if (store.get('ni-anket-cikis')) { bitince && bitince(); return; }
  const ac = () => { sondaBekle = false; goster('cikis', bitince); }, fs = document.fullscreenElement && document.exitFullscreen ? document.exitFullscreen() : null;
  sondaBekle = true; if (fs && fs.then) fs.then(ac, ac); else ac();
}
export function acilista(bitince, hikaye) { // bitince: anket kapanınca ya da hiç açılmazsa çağrılır
  const t = OZEL();
  // bağlantı yavaşsa öğrenci bekletilmez
  Promise.race([kontrol, new Promise(r => setTimeout(r, 2500))]).then(() => {
    if (kat) return;
    if (t) goster(t, t === 'giris' ? bitince : null);
    else if ((hikaye || kodOku()) && !store.get('ni-anket-giris')) goster('giris', bitince); else bitince && bitince();
  });
}
