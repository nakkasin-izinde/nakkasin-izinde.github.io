// Nakkaşın İzinde — 5. bölüm: minyatür atölyesi
// Sözleşme: mount(el), enter(), leave(). Kullanıcı ana planı, figüranları, müziği ve günün vaktini seçer;
// tuvalde minyatürlerden kesilmiş figüranlarla bir şenlik sahnesi kurar; sonra o sahneyi yazar ve üstüne çizer.
import audio from './audio.js';
import { yorumKur } from './yorum.js';
import { VAR, KATEGORI, ESKI } from './atolye-figur.js';
import { ZEMIN, ZEMIN_GORSEL } from './atolye-zemin.js';

const W = 1200, H = 900;                       // tuvalin iç çözünürlüğü (4:3)
const KAYIT = 'ni-atolye-v1';
const asset = n => new URL('../assets/atolye/' + (VAR[n] ? 'f/' : '') + n + '.webp', import.meta.url).href;
const azHareket = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- veriler
// ufuk: göğün bittiği yer; yer: figürlerin ayak bastığı aralık; su: suyun aralığı (hepsi tuval yüksekliğine oran)
const PLAN = {
  deniz: { ad: 'Deniz', yer: 'Haliç', cumle: 'Kayıklar, gemiler, karşı kıyı.', ufuk: .2, bas: [.45, .97], su: [.335, 1] },
  kara: { ad: 'Meydan', yer: 'Servili tepe', cumle: 'Alaylar ve halk için geniş çimen.', ufuk: .42, bas: [.55, .97] },
  hava: { ad: 'Hava', yer: 'Gök', cumle: 'Geniş gök, alçak tepe.', ufuk: .88, bas: [.96, .99] },
  avlu: { ad: 'Avlu', yer: 'Saray duvarının önü', cumle: 'Tuğla duvar, evler, taş döşeme.', ufuk: .4, bas: [.6, .97] },
  bahce: { ad: 'Bahçe', yer: 'Havuzlu bahçe', cumle: 'Serviler, laleler, ortada havuz.', ufuk: .4, bas: [.58, .97] },
  otag: { ad: 'Çadırlar', yer: 'Otağ meydanı', cumle: 'Sıra sıra çadır, açık kum zemin.', ufuk: .36, bas: [.66, .97] },
  rihtim: { ad: 'Rıhtım', yer: 'Su kıyısı', cumle: 'Üstte su, altta ahşap iskele.', ufuk: .24, bas: [.78, .98], su: [.36, .68] },
  salon: { ad: 'Köşk', yer: 'Kemerli oda', cumle: 'Kemerler, çini duvar, halı.', ufuk: .52, bas: [.74, .98] },
};
const VAKIT = {
  sabah: { ad: 'Sabah', ifade: 'sabah vakti', kelime: [['seher', 'tan vakti']] },
  gunduz: { ad: 'Gündüz', ifade: 'gündüz vakti', kelime: [['rûz', 'gün'], ['hurşîd', 'güneş']] },
  aksam: { ad: 'Akşam', ifade: 'akşam vakti', kelime: [['şâm', 'akşam'], ['şafak', 'akşam kızıllığı']] },
  gece: { ad: 'Gece', ifade: 'gece vakti', kelime: [['şeb', 'gece'], ['mâh', 'ay'], ['kevkeb', 'yıldız']] },
};
const MUZIK = {
  'o-nakkas': { ad: 'Şenlik, oynak', not: 'Saz ve orkestra, düyek.', kulak: 'sazın başını çektiği oynak bir ezgi', kelime: [['sâz', 'çalgı'], ['mutrib', 'çalgıcı']] },
  'o-kart': { ad: 'Şenlik, semâî', not: 'Saz ve orkestra, yürük semâî.', kulak: 'semâî usulünde bir şenlik ezgisi', kelime: [['sûr', 'şenlik'], ['nağme', 'ezgi']] },
  'o-giris': { ad: 'Şenlik, aksak', not: 'Saz ve orkestra, on zamanlı.', kulak: 'aksak bir şenlik ezgisi', kelime: [['sâz', 'çalgı'], ['mutrib', 'çalgıcı']] },
  'o-minyatur': { ad: 'Alay geçiyor', not: 'Saz ve orkestra, dokuz zamanlı.', kulak: 'alayla yürüyen bir ezgi', kelime: [['sûr', 'şenlik'], ['nağme', 'ezgi']] },
  'o-rehber': { ad: 'Meydan', not: 'Saz ve orkestra, iki dörtlük.', kulak: 'meydandan gelen saz sesi', kelime: [['sâz', 'çalgı'], ['mutrib', 'çalgıcı']] },
  mesk: { ad: 'Meşk', not: 'Kanun, tanbur, rebap ve bendir.', kulak: 'bir meşk', kelime: [['sâz', 'çalgı'], ['mutrib', 'çalgıcı']] },
  plak: { ad: 'Eski plak', not: 'Hüseynî saz semâîsi, kemençe ve ud.', kulak: 'hüseynî bir saz semâîsi', kelime: [['nağme', 'ezgi']] },
  kanun: { ad: 'Kanun', not: 'Ruhi Ayangil çalıyor.', kulak: 'kanunun sesi', kelime: [['bezm', 'meclis']] },
  ney: { ad: 'Ney', not: 'Hüseynî saz semâîsi, Lavtacı Andon.', kulak: 'neyin sesi', kelime: [['nây', 'ney'], ['nâle', 'inilti']] },
  girizgah: { ad: 'Ney, yavaş', not: 'Neyzen Yavuz Akalın çalıyor.', kulak: 'yavaş bir ney', kelime: [['nây', 'ney'], ['nâle', 'inilti']] },
  gece: { ad: 'Tanbur', not: 'Tek başına tanbur.', kulak: 'tanburun sesi', kelime: [['şeb', 'gece']] },
  halic: { ad: 'Haliç', not: 'Kanun ve su sesi.', kulak: 'Haliç’in su sesi', kelime: [['mevc', 'dalga']] },
  mehter: { ad: 'Mehter', not: 'Mahur peşrev, Gazi Giray Han. Notadan, bilgisayarla.', kulak: 'mehterin kösü', kelime: [['nağme', 'ezgi']] },
  sessiz: { ad: 'Sessiz', not: 'Yalnız sahne.', kulak: '', kelime: [['sükût', 'sessizlik']] },
};
// Türler: yorum ve siparişler türe bakar; düğmeler ise tek tek figürlerdir (js/atolye-figur.js).
const FIG = {
  ip: { ad: 'İp', tekil: 'ip' }, cambaz: { ad: 'Cambaz', tekil: 'cambaz' }, araba: { ad: 'İpteki araba', tekil: 'at arabası' },
  hokkabaz: { ad: 'Hokkabaz', tekil: 'hokkabaz' }, kocek: { ad: 'Köçek', tekil: 'köçek' }, sazende: { ad: 'Sazende', tekil: 'sazende' },
  padisah: { ad: 'Padişah', tekil: 'padişah', sayisiz: 1 }, vezir: { ad: 'Vezir', tekil: 'vezir' }, devletli: { ad: 'Devletli', tekil: 'devletli' }, icoglani: { ad: 'Saray görevlisi', tekil: 'saray görevlisi' },
  mehter: { ad: 'Mehter takımı', tekil: 'mehter takımı' }, yeniceri: { ad: 'Yeniçeri', tekil: 'yeniçeri' }, cavus: { ad: 'Çavuş', tekil: 'çavuş' },
  esnaf: { ad: 'Esnaf', tekil: 'esnaf' }, hamal: { ad: 'Yük taşıyan', tekil: 'yük taşıyan' }, halk: { ad: 'Seyirciler', tekil: 'seyirci topluluğu' },
  atesci: { ad: 'Ateşçi', tekil: 'ateşçi' }, fisek: { ad: 'Fişek', tekil: 'fişek' }, ejderha: { ad: 'Ejderha maketi', tekil: 'ejderha maketi' }, dev: { ad: 'Dev kuklalar', tekil: 'dev kukla' },
  kayik: { ad: 'Kayık', tekil: 'kayık' }, gemi: { ad: 'Gemi', tekil: 'gemi' }, gosteri: { ad: 'Eğlence salı', tekil: 'eğlence salı' },
  fil: { ad: 'Fil ve köşkü', tekil: 'fil' }, okuz: { ad: 'Öküzler', tekil: 'çift öküz' }, deve: { ad: 'Deveci', tekil: 'deveci' }, koc: { ad: 'Koç', tekil: 'koç' }, leylek: { ad: 'Leylek', tekil: 'leylek' },
  kosk: { ad: 'Köşk', tekil: 'köşk' }, kale: { ad: 'Kale maketi', tekil: 'kale maketi' }, cadir: { ad: 'Çadır', tekil: 'çadır' },
  servi: { ad: 'Servi', tekil: 'servi' }, bayrak: { ad: 'Bayrak', tekil: 'bayrak' }, ay: { ad: 'Hilal', tekil: 'hilal', sayisiz: 1 },
};
for (const t in FIG) FIG[t].v = { _: [] };
for (const v in VAR) FIG[VAR[v].t].v._.push(v);
// Her zemin için ilk açılan "Önerilen" bölümü
const ONERI = {
  deniz: ['ip-1', 'cambaz-1', 'cambaz-4', 'araba-1', 'kayik-1', 'kayik-3', 'gemi-2', 'kadirga', 'sal-1', 'halk-1', 'bayrak-1', 'servi-1'],
  kara: ['fil-1', 'mehter-1', 'padisah-2', 'vezir-1', 'yeniceri-1', 'kocek-2', 'sazende-1', 'halk-2', 'esnaf-2', 'cadir-4', 'okuz', 'servi-1'],
  hava: ['kale-1', 'ejderha-1', 'fisek-1', 'fisek-3', 'fisek-5', 'atesci-1', 'atesci-2', 'ip-1', 'cambaz-3', 'leylek-1', 'halk-1', 'ay-1'],
  avlu: ['padisah-1', 'kasir', 'vezir-1', 'erkan', 'devletli-2', 'devletli-3', 'icoglani-1', 'peyk', 'cavus-1', 'yeniceri-1', 'kosk-3', 'mehter-1'],
  bahce: ['kocek-1', 'kocek-3', 'kocek-5', 'sazende-1', 'sazende-2', 'kosk-4', 'padisah-2', 'devletli-4', 'servi-2', 'leylek-1', 'koc-1', 'kosk-5'],
  otag: ['otag', 'cadir-4', 'cadir-2', 'padisah-2', 'erkan', 'deveci', 'okuz', 'ciftci-2', 'tufekci', 'yeniceri-2', 'bayrak-1', 'hamal-2'],
  rihtim: ['kayik-1', 'kayik-2', 'kadirga', 'sal-1', 'ip-1', 'cambaz-2', 'dev-1', 'fisek-7', 'fisek-8', 'atesci-1', 'hamal-1', 'halk-1'],
  salon: ['padisah-1', 'vezir-2', 'vezir-3', 'vezir-4', 'devletli-3', 'icoglani-1', 'icoglani-4', 'sazende-1', 'sazende-2', 'kocek-4', 'hokkabaz-2', 'peyk'],
};
// Bazı türlerin her zemindeki doğal yeri: [x, ayak hizası y] (0..1). Yazmayanlar zeminin ayak basılan aralığına dizilir.
const SUDA = [[.26, .56], [.72, .62], [.4, .8], [.8, .9], [.16, .88]], ARKA = [[.8, 0], [.2, 0], [.5, 0]];
const YER = {
  deniz: { kayik: SUDA, gemi: [[.66, .72], [.3, .9]], gosteri: [[.5, .92], [.24, .92]], ip: [[.5, .74], [.5, .95]], halk: [[.3, .97], [.75, .92]], servi: [[.05, .44], [.95, .44], [.32, .43]], leylek: [[.88, .24], [.12, .26]] },
  kara: { servi: [[.05, .45], [.95, .45], [.14, .47], [.86, .47]], halk: [[.27, .52], [.74, .53]], kosk: [[.78, .56], [.24, .57]], leylek: [[.85, .3], [.16, .32]] },
  hava: { leylek: [[.62, .3], [.3, .26]], bayrak: [[.07, .9], [.93, .9]], kale: [[.76, .985], [.24, .985]] },
  rihtim: { kayik: [[.25, .5], [.72, .56], [.45, .64]], gemi: [[.72, .62], [.26, .64]], gosteri: [[.3, .72]], leylek: [[.88, .24], [.12, .26]] },
};
const ADIMLAR = [['plan', 'Ana plan'], ['fig', 'Figüranlar'], ['muzik', 'Müzik'], ['vakit', 'Vakit'], ['yorum', 'Minyatürü oku']];
const SON = ADIMLAR.length - 1;

// Nakkaşbaşının siparişi (oyun için yazıldı): dört sipariş, sitedeki dört minyatürün düzenine göre
const SIPARIS = [
  { id: 'halic', soz: 'Haliç’i isterim: gündüz vakti, bir ip, ipte cambaz, suda kayık, bir de gemi.', plan: 'deniz', vakit: 'gunduz', fig: ['ip', 'cambaz', 'kayik', 'gemi'], son: 'Levnî de Haliç sayfasında cambazları kayıkların üstünden geçirir.' },
  { id: 'fil', soz: 'Gece alayını isterim: meydanda fil, yanında fişek, tepede seyirci.', plan: 'kara', vakit: 'gece', fig: ['fil', 'fisek', 'halk'], son: 'Levnî de köşk taşıyan fili fişeklerin arasında yürütür.' },
  { id: 'kale', soz: 'Gökyüzü geniş olsun: gece vakti kale, önünde ejderha, bir ateşçi, kalenin tepesinde leylek.', plan: 'hava', vakit: 'gece', fig: ['kale', 'ejderha', 'atesci', 'leylek'], son: 'Levnî de kalenin tepesine bir leylek kondurur.' },
  { id: 'merdiven', soz: 'Sarayı isterim: gündüz vakti kubbeli köşk, önünde padişah ve vezir.', plan: 'kara', vakit: 'gunduz', fig: ['kosk', 'padisah', 'vezir'], son: 'Levnî de saçı töreninde köşkü sayfanın yarısına yayar.' },
];
// ---------------------------------------------------------------- durum
let S = { plan: null, vakit: null, muzik: null, fig: [], adim: 0 };
try { const k = JSON.parse(localStorage.getItem(KAYIT) || 'null'); if (k && typeof k === 'object') S = Object.assign(S, k); S.muzik = { fasil: 'plak', saray: 'ney', kartlar: 'kanun' }[S.muzik] || S.muzik; } catch (e) {}
if (!Array.isArray(S.fig)) S.fig = [];
// eski kayıtlar: değişen görseller yenisine geçer, ipteki figürün altına ayrı bir ip konur
S.fig = S.fig.filter(f => { if (!f) return false; if (S.k !== 2 && ESKI[f.v]) f.v = ESKI[f.v]; if (!VAR[f.v]) return false; f.t = VAR[f.v].t; return true; });
if (S.k !== 2) { for (const f of S.fig.slice()) if (VAR[f.v].ip) S.fig.push({ id: 'ip' + f.id, t: 'ip', v: 'ip-2', x: f.x, y: f.y + .012, s: .8, f: 0, p: 0 }); S.k = 2; }
if (!PLAN[S.plan]) S.plan = null;
let kayitZaman = 0;
function kaydet() { siparisBak(); clearTimeout(kayitZaman); kayitZaman = setTimeout(() => { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch (e) {} }, 250); }

let kok, tuval, c, L, Lc, G, Gc, zeminOnbellek = null, zeminAnahtar = '';
const RES = {}; let secili = null, aktif = false, raf = 0, sonKare = 0;
let parcacik = [], roket = [], isik = [], sonrakiFisek = 0, sonFisekSes = 0, zaman0 = performance.now() / 1000;
const $ = (s, r = kok) => r.querySelector(s);
const $$ = (s, r = kok) => Array.from(r.querySelectorAll(s));
const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }
  for (const k of kids) if (k != null) e.append(k);
  return e;
};
// tohumlu rastgele (sahne süsleri her çizimde aynı kalsın)
function tohum(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// ---------------------------------------------------------------- görseller
let cizBekle = 0;
const istenen = {}; let dokuSay = 0;
function gorselAl(n) { // yalnız gereken görsel iner
  if (istenen[n] || (VAR[n] && VAR[n].ciz)) return; istenen[n] = 1;
  const im = new Image(); im.decoding = 'async';
  im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => {
    RES[n] = im; if (VAR[n]) VAR[n].alfa = alfaHarita(im);
    if (ZEMIN_GORSEL.includes(n)) dokuSay++;
    if (!cizBekle) cizBekle = requestAnimationFrame(() => { cizBekle = 0; ciz(); });
  });
  im.onerror = () => { delete istenen[n]; };
  im.src = asset(n);
}
function yukle() { ZEMIN_GORSEL.forEach(gorselAl); S.fig.forEach(f => gorselAl(f.v)); }
function alfaHarita(im) { // tıklama denetimi için küçük alfa haritası
  try {
    const k = 64, sc = k / Math.max(im.naturalWidth, im.naturalHeight), w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc));
    const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'); x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3];
    return { w, h, a };
  } catch (e) { return null; }
}

// ---------------------------------------------------------------- figür yerleşimi
function figurEkle(ad) { // figür adı ya da tür adı
  const tur = VAR[ad] ? null : FIG[ad].v._, v = tur ? tur[S.fig.filter(f => f.t === ad).length % tur.length] : ad, V = VAR[v], t = V.t;
  gorselAl(v);
  const plan = S.plan || 'kara', P = PLAN[plan], ipler = V.ip ? S.fig.filter(f => f.t === 'ip') : [];
  let x, y, bin = null;
  if (ipler.length) { // sahnede ip varsa en boş ipin üstüne
    const [ip, n] = ipler.map(i => [i, binenler(i).length]).sort((a, b) => a[1] - b[1])[0], b = kutu(ip);
    x = (b.x + b.w * [.5, .3, .7, .4, .6, .2, .8][n % 7]) / W; y = ipY(ip, x); bin = ip;
  } else {
    // en boş yeri seç: yeni figürün kutusu mevcut figürlerin kutularıyla en az çakışan yer
    const [y0, y1] = P.bas, orta = (y0 + y1) / 2;
    let yerler = (YER[plan] || {})[t];
    if (!yerler) {
      if (V.gok) yerler = [[.8, .2], [.2, .18]];
      else if (V.yuzer && !P.su) yerler = [[.5, .98], [.25, .96], [.75, .96]];
      else if (t === 'ip') yerler = [[.5, Math.min(.97, orta + .08)], [.5, y1]];
      else if (['kosk', 'cadir', 'kale', 'servi', 'bayrak'].includes(t)) yerler = ARKA.map(([a]) => [a, y0]).concat([[.94, y0 + .02], [.06, y0 + .02]]);
      else yerler = [[.5, orta], [.28, orta], [.72, orta], [.4, y1 - .02], [.62, y1 - .02], [.16, y1 - .04], [.86, y1 - .04], [.38, y0 + .02], [.62, y0 + .02], [.12, y0 + .04], [.9, y0 + .04]];
    }
    let en = Infinity;
    const kutular = S.fig.filter(f => f.t !== 'ip').map(kutu);
    for (const [px, py] of yerler) {
      const b = kutu({ v, x: px, y: py, s: 1, f: 0 }); let ort = 0, d = 9;
      for (const k of kutular) { const ox = Math.max(0, Math.min(b.x + b.w, k.x + k.w) - Math.max(b.x, k.x)), oy = Math.max(0, Math.min(b.y + b.h, k.y + k.h) - Math.max(b.y, k.y)); ort += ox * oy / Math.min(b.w * b.h, k.w * k.h); }
      for (const f of S.fig) d = Math.min(d, Math.hypot(f.x - px, (f.y - py) * 1.6));
      const puan = ort - d * .05;
      if (puan < en) { en = puan; x = px; y = py; }
    }
    if (en > .5) { x += (Math.random() - .5) * .18; y += (Math.random() - .5) * .04; }
  }
  const f = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e4), t, v, x: sinir(x, .03, .97), y: sinir(y, .08, 1), s: 1, f: 0, p: Math.random() * 6.28 };
  if (V.bayrak) f.f = (V.bayrak === 'l') === (x > .5) ? 1 : 0;
  if (t === 'leylek') { const sayi = S.fig.filter(f => f.t === t).length, k = S.fig.filter(g => g.t === 'kale')[sayi]; if (k) { const b = kutu(k); f.x = (b.x + b.w * .5) / W; let ust = .04; const A = VAR[k.v].alfa; if (A) { const cx = Math.floor(A.w / 2); for (let r = 0; r < A.h; r++) { let on = 0; for (let c = Math.max(0, cx - 2); c <= Math.min(A.w - 1, cx + 2); c++) on = Math.max(on, A.a[r * A.w + c]); if (on > 120) { ust = r / A.h; break; } } } f.y = sinir((b.y + b.h * ust) / H + .035, .08, 1); } }
  S.fig.push(f); secili = f.id; kaydet();
  if (V.ip && !bin) ipucu('Cambaza bir ip ekle, sonra onu ipin üstüne bırak.');
  return f;
}
// ---------------------------------------------------------------- ipler: ayrı figür, kodla çizilir
function ipUclari(f) { // tuval birimiyle: [x0, y0, x1, y1, sarkma]
  const b = kutu(f), c = VAR[f.v].ciz;
  if (c === 'direk') return [b.x + 8, b.y + b.h * .1, b.x + b.w - 8, b.y + b.h * .1, b.h * .1];
  if (c === 'duz') return [b.x, b.y + b.h * .1, b.x + b.w, b.y + b.h * .1, b.h * .8];
  return f.f ? [b.x + 8, b.y + b.h * .08, b.x + b.w, b.y + b.h, b.h * .06] : [b.x, b.y + b.h, b.x + b.w - 8, b.y + b.h * .08, b.h * .06];
}
function ipY(f, x) { const [x0, y0, x1, y1, sag] = ipUclari(f), u = (x * W - x0) / (x1 - x0); return u < 0 || u > 1 ? null : (y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)) / H; }
function binenler(ip) { return S.fig.filter(f => { if (!VAR[f.v].ip) return false; const y = ipY(ip, f.x); return y != null && Math.abs(y - f.y) < .008; }); }
function altindakiIp(f) { return VAR[f.v].ip ? S.fig.find(i => i.t === 'ip' && binenler(i).includes(f)) : null; }
function degistir(f, is) { // ip oynayınca üstündekiler de onunla gider
  if (f.t !== 'ip') { is(); return; }
  const o = kutu(f), b = binenler(f).map(g => [g, (g.x * W - o.x) / o.w]); is();
  const n = kutu(f); for (const [g, u] of b) { g.x = (n.x + n.w * u) / W; const y = ipY(f, g.x); if (y != null) g.y = y; }
}
function ipCiz(x, f, kalin = 1) {
  const [x0, y0, x1, y1, sag] = ipUclari(f), b = kutu(f), c = VAR[f.v].ciz, gece = S.vakit === 'gece';
  const direk = (dx, ust) => {
    x.strokeStyle = '#4a3320'; x.lineWidth = Math.max(4, 7 * f.s) * kalin; x.beginPath(); x.moveTo(dx, b.y + b.h); x.lineTo(dx, ust); x.stroke();
    x.strokeStyle = 'rgba(232,207,134,.55)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(dx - 2, b.y + b.h); x.lineTo(dx - 2, ust); x.stroke();
    x.fillStyle = '#c9a24a'; x.beginPath(); x.arc(dx, ust - 5, 5 + 3 * f.s, 0, 7); x.fill();
  };
  x.save(); x.lineCap = 'round';
  if (c === 'direk') { direk(x0, b.y + 12); direk(x1, b.y + 12); } else if (c === 'egik') f.f ? direk(x0, b.y + 12) : direk(x1, b.y + 12);
  x.strokeStyle = gece ? 'rgba(232,207,134,.95)' : 'rgba(60,38,20,.92)'; x.lineWidth = 2.6 * kalin;
  x.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; x.lineTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)); } x.stroke();
  x.restore();
}
let ipResim = {};
function kucukResim(v) { // düğmedeki küçük resim
  if (!VAR[v].ciz) return asset(v);
  if (!ipResim[v]) {
    const k = document.createElement('canvas'), a = VAR[v]; k.width = 220; k.height = 110; const x = k.getContext('2d'), s = Math.min(200 / (a.h * a.a * H), 96 / (a.h * H));
    x.translate(110, 104); x.scale(s, s); x.translate(-W / 2, -H / 2); const v0 = S.vakit; S.vakit = null; ipCiz(x, { v, x: .5, y: .5, s: 1, f: 0 }, 3); S.vakit = v0;
    ipResim[v] = k.toDataURL();
  }
  return ipResim[v];
}
const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
function kutu(f) { // tuvaldeki dikdörtgen (döndürmesiz)
  const V = VAR[f.v], h = V.h * f.s * H, w = h * V.a;
  if (V.bayrak) { const ph = h * 2.6 + 12, sag = (V.bayrak === 'l') !== !!f.f; return { x: f.x * W - (sag ? 8 : w + 4), y: f.y * H - ph, w: w + 12, h: ph }; }
  return { x: f.x * W - w / 2, y: f.y * H - h, w, h };
}
// arkadan öne: ipteki figür ipin hemen önünde durur
function siraliFig() { return S.fig.map(f => { const i = altindakiIp(f); return [f, i ? i.y + .001 : f.y]; }).sort((a, b) => a[1] - b[1]).map(o => o[0]); }
const suda = f => { const s = PLAN[S.plan] && PLAN[S.plan].su; return !!(s && VAR[f.v].yuzer && f.y > s[0] && f.y <= s[1] + .06); };
function isabet(px, py) {
  const hepsi = siraliFig(), sirali = [...hepsi.filter(f => f.t === 'ip'), ...hepsi.filter(f => f.t !== 'ip')]; // figür ipten önce seçilir
  for (let i = sirali.length - 1; i >= 0; i--) {
    const f = sirali[i], b = kutu(f);
    if (VAR[f.v].ciz) { // ip: ipin ya da direğin yakınına dokunmak yeter
      const y = ipY(f, px / W), [x0, , x1] = ipUclari(f), c = VAR[f.v].ciz, dik = py > b.y - 14 && py < b.y + b.h + 14;
      if ((y != null && Math.abs(y * H - py) < 20) || (dik && c !== 'duz' && ((Math.abs(px - x0) < 20 && (c === 'direk' || f.f)) || (Math.abs(px - x1) < 20 && (c === 'direk' || !f.f))))) return f;
      continue;
    }
    if (px < b.x || py < b.y || px > b.x + b.w || py > b.y + b.h) continue;
    const V = VAR[f.v];
    if (V.bayrak || !V.alfa) return f;
    let u = (px - b.x) / b.w; if (f.f) u = 1 - u; const v = (py - b.y) / b.h, A = V.alfa;
    const ix = Math.min(A.w - 1, Math.floor(u * A.w)), iy = Math.min(A.h - 1, Math.floor(v * A.h));
    // biraz cömert davran: komşu piksellere de bak
    let ok = false; for (let dy = -1; dy <= 1 && !ok; dy++) for (let dx = -1; dx <= 1 && !ok; dx++) { const xx = ix + dx, yy = iy + dy; if (xx >= 0 && yy >= 0 && xx < A.w && yy < A.h && A.a[yy * A.w + xx] > 40) ok = true; }
    if (ok) return f;
  }
  return null;
}

// ---------------------------------------------------------------- çizim: gök
let gokDesen = null, varakBenek = null, yildizlar = null, hilal = null;
function hazirlaSusler() {
  const r = tohum(11);
  yildizlar = Array.from({ length: 240 }, () => ({ x: r() * W, y: r() * H * .9, r: r() < .12 ? 2.5 + r() * 2 : .6 + r() * 1.1, p: r() * 6.28, h: r() * 1.5 + .6, altin: r() < .25 }));
  varakBenek = document.createElement('canvas'); varakBenek.width = 256; varakBenek.height = 256;
  const v = varakBenek.getContext('2d');
  for (let i = 0; i < 900; i++) { v.fillStyle = r() < .5 ? 'rgba(255,240,190,.22)' : 'rgba(120,80,20,.10)'; v.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  hilal = document.createElement('canvas'); hilal.width = hilal.height = 120;
  const h = hilal.getContext('2d'); h.fillStyle = '#ecd590'; h.beginPath(); h.arc(60, 60, 40, 0, 7); h.fill();
  h.globalCompositeOperation = 'destination-out'; h.beginPath(); h.arc(76, 50, 36, 0, 7); h.fill();
  h.globalCompositeOperation = 'destination-over'; h.shadowColor = 'rgba(236,213,144,.55)'; h.shadowBlur = 18; h.fillStyle = 'rgba(236,213,144,.01)'; h.beginPath(); h.arc(60, 60, 40, 0, 7); h.fill();
}
const GOK = {
  sabah: [[0, '#d7b98a'], [.45, '#ecd3a8'], [1, '#f6e4c4']],
  gunduz: [[0, '#c9a24a'], [.55, '#dcbd6e'], [1, '#ecd597']],
  aksam: [[0, '#26375e'], [.45, '#8c4b3f'], [.8, '#c9683a'], [1, '#e7a35c']],
};
function cizGok(x, t, ufuk) {
  const v = S.vakit || 'gunduz';
  if (v === 'gece') {
    // sade gece göğü: lacivertten aydınlığa iner; fişek yalnızca kullanıcı eklerse görünür
    const a = x.createLinearGradient(0, 0, 0, Math.max(260, ufuk)); a.addColorStop(0, '#12142a'); a.addColorStop(.6, '#1b2445'); a.addColorStop(1, '#2b3a63'); x.fillStyle = a; x.fillRect(0, 0, W, H);
    const hareket = !azHareket();
    for (const s of yildizlar) {
      if (s.y > ufuk) continue;
      const a = hareket ? .45 + .55 * Math.abs(Math.sin(t * s.h + s.p)) : .8;
      x.globalAlpha = a;
      if (s.r > 2) yildiz(x, s.x, s.y, s.r * 1.6, s.altin ? '#e8cf86' : '#fff4d6'); else { x.fillStyle = s.altin ? '#e8cf86' : '#fff8e6'; x.fillRect(s.x, s.y, s.r * 1.4, s.r * 1.4); }
    }
    x.globalAlpha = 1;
    if (hilal && !S.fig.some(f => f.t === 'ay')) x.drawImage(hilal, W * .74, H * .03, 110, 110);
    return;
  }
  const g = x.createLinearGradient(0, 0, 0, Math.max(200, ufuk)); for (const [o, k] of GOK[v]) g.addColorStop(o, k);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (v === 'gunduz' && varakBenek) { x.save(); x.fillStyle = x.createPattern(varakBenek, 'repeat'); x.fillRect(0, 0, W, ufuk); x.restore(); }
  // Çin bulutları: minyatür göklerinin kıvrık bulutları
  const kayma = azHareket() ? 0 : t * 5;
  const r = tohum(5);
  for (let i = 0; i < 4; i++) {
    const by = 40 + r() * Math.max(60, ufuk * .55), bx = ((r() * (W + 300) + kayma * (0.6 + i * .2)) % (W + 300)) - 150;
    cinBulutu(x, bx, by, 70 + r() * 60, v);
  }
}
function yildiz(x, cx, cy, r, renk) {
  x.fillStyle = renk; x.beginPath();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, rr = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath(); x.fill();
}
function cinBulutu(x, cx, cy, s, v) { // çintemani bulutu: yassı, kıvrık uçlu şerit
  x.save(); x.translate(cx, cy);
  x.fillStyle = v === 'aksam' ? 'rgba(240,190,150,.42)' : v === 'sabah' ? 'rgba(255,250,240,.5)' : 'rgba(255,248,225,.45)';
  x.strokeStyle = v === 'aksam' ? 'rgba(110,45,35,.55)' : 'rgba(150,110,40,.7)'; x.lineWidth = 1.4; x.lineJoin = 'round';
  const n = 4, adim = 2 * s / n;
  x.beginPath(); x.moveTo(-s, 0);
  for (let i = 0; i < n; i++) { const a = -s + i * adim; x.bezierCurveTo(a + adim * .1, -s * .26, a + adim * .9, -s * .26, a + adim, -s * .02); }
  x.bezierCurveTo(s * .55, s * .1, -s * .55, s * .1, -s, 0); x.closePath(); x.fill(); x.stroke();
  // iki uçta kıvrım
  x.beginPath(); x.moveTo(s, -s * .02); x.bezierCurveTo(s * 1.25, -s * .02, s * 1.28, -s * .2, s * 1.12, -s * .22); x.bezierCurveTo(s * 1.02, -s * .23, s * 1.02, -s * .12, s * 1.1, -s * .12);
  x.moveTo(-s, 0); x.bezierCurveTo(-s * 1.22, s * .02, -s * 1.25, s * .18, -s * 1.1, s * .2); x.bezierCurveTo(-s * 1.0, s * .21, -s * .98, s * .12, -s * 1.06, s * .1);
  x.stroke();
  x.restore();
}

// ---------------------------------------------------------------- çizim: zemin
function zemin() { // plana göre sabit zemin katmanı (önbellek); çizimler js/atolye-zemin.js'te
  const ana = S.plan + ':' + dokuSay;
  if (zeminOnbellek && zeminAnahtar === ana) return zeminOnbellek;
  zeminAnahtar = ana;
  const k = zeminOnbellek || document.createElement('canvas'); k.width = W; k.height = H;
  ZEMIN[S.plan](k.getContext('2d'), { W, H, RES, r: tohum(23) });
  zeminOnbellek = k; return k;
}
function dalgalar(x, t, [y0, y1]) { // Haliç suyunun kıvrık çizgileri; yavaşça kayar
  const k = azHareket() ? 0 : t;
  x.save(); x.beginPath(); x.rect(0, H * y0, W, H * (y1 - y0)); x.clip(); x.lineWidth = 1.6;
  for (let row = 0, y = H * (y0 + .035); y < H * y1 + 20; row++, y += 30 + row * 1.5) {
    const ad = 64 + row * 3, kay = ((k * (8 + row) * (row % 2 ? 1 : -1)) % ad + ad) % ad;
    x.strokeStyle = row % 3 === 0 ? 'rgba(255,255,245,.38)' : 'rgba(40,110,100,.28)';
    x.beginPath();
    for (let xx = -ad + kay + (row % 2) * ad / 2; xx < W + ad; xx += ad) { x.moveTo(xx, y); x.quadraticCurveTo(xx + ad * .18, y - 5, xx + ad * .36, y); }
    x.stroke();
  }
  x.restore();
}
// ---------------------------------------------------------------- çizim: figürler
function cizFigur(x, f, t) {
  if (VAR[f.v].ciz) { ipCiz(x, f); return; }
  const im = RES[f.v]; if (!im) return;
  const V = VAR[f.v], h = V.h * f.s * H, w = h * V.a, yuz = suda(f);
  const hareket = !azHareket();
  x.save(); x.translate(f.x * W, f.y * H);
  if (yuz && hareket) { x.translate(0, Math.sin(t * 1.3 + f.p) * 3.5 * f.s); x.rotate(Math.sin(t * 1.05 + f.p) * .016); }
  if (V.bayrak) { bayrakCiz(x, f, im, w, h, t, hareket); x.restore(); return; }
  if (f.f) x.scale(-1, 1);
  x.drawImage(im, -w / 2, -h, w, h);
  if (yuz) { // su çizgisi
    x.strokeStyle = 'rgba(255,255,245,.5)'; x.lineWidth = 1.6; x.beginPath();
    for (let i = -2; i <= 2; i++) { const xx = i * w * .18; x.moveTo(xx - w * .07, 3); x.quadraticCurveTo(xx, -2, xx + w * .07, 3); }
    x.stroke();
  }
  x.restore();
}
function bayrakCiz(x, f, im, w, h, t, hareket) {
  const ph = h * 2.6, sol = VAR[f.v].bayrak === 'l'; // görselde direğe bağlı yan
  x.strokeStyle = '#4a3320'; x.lineWidth = Math.max(3, 5 * f.s); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -ph); x.stroke();
  x.fillStyle = '#c9a24a'; x.beginPath(); x.arc(0, -ph - 5, 6 * f.s + 2, 0, 7); x.fill();
  if (f.f) x.scale(-1, 1);
  const n = Math.max(8, Math.round(w / 4)), sw = im.naturalWidth / n, dw = w / n, top = -ph + 4, x0 = sol ? 0 : -w;
  for (let i = 0; i < n; i++) {
    const uz = sol ? i / n : 1 - (i + 1) / n; // direkten uzaklık
    const dy = hareket ? Math.sin(t * 3.2 - uz * 5 + f.p) * h * .09 * uz : 0;
    x.drawImage(im, i * sw, 0, sw + .6, im.naturalHeight, x0 + i * dw, top + dy, dw + .6, h);
  }
}

// ---------------------------------------------------------------- vakit tonu, ışıklar, fişekler
const TON = { sabah: ['#f4dcc6', 'rgba(255,214,170,.10)'], gunduz: ['#fff6e4', null], aksam: ['#e7a983', 'rgba(150,60,70,.10)'], gece: ['#5b6894', null] };
function tonla(kaynak) {
  const [carp, ekran] = TON[S.vakit || 'gunduz'];
  Gc.globalCompositeOperation = 'copy'; Gc.drawImage(kaynak, 0, 0);
  Gc.globalCompositeOperation = 'multiply'; Gc.fillStyle = carp; Gc.fillRect(0, 0, W, H);
  if (ekran) { Gc.globalCompositeOperation = 'screen'; Gc.fillStyle = ekran; Gc.fillRect(0, 0, W, H); }
  Gc.globalCompositeOperation = 'destination-in'; Gc.drawImage(kaynak, 0, 0);
  Gc.globalCompositeOperation = 'source-over';
  return G;
}
function fisekKaynaklari() { return S.fig.filter(f => VAR[f.v].fisek).map(f => { const b = kutu(f); return [b.x + b.w * (.3 + Math.random() * .4), b.y + b.h * .15]; }); }
function fisekZamanla(t) {
  const kaynak = fisekKaynaklari(), gece = S.vakit === 'gece';
  if (!kaynak.length) return; // fişek yalnızca kullanıcı sahneye fişek koyduysa atılır
  if (t < sonrakiFisek) return;
  sonrakiFisek = t + (gece ? 1.4 : 2.6) + Math.random() * (gece ? 2.4 : 3.5);
  const [sx, sy] = kaynak[Math.floor(Math.random() * kaynak.length)];
  const hedefY = H * (.08 + Math.random() * .22), sure = .95;
  roket.push({ x: sx, y: sy, sx, sy, tx: sx + (Math.random() - .5) * 160, ty: hedefY, t0: t, sure });
  if (aktif && t - sonFisekSes > 4.5) { sonFisekSes = t; audio.sfx('fisek', { pan: (sx / W * 2 - 1) * .8, gain: .14 }); }
}
function patlat(x0, y0, t) {
  const renk = [['#fff1c2', '#e8cf86'], ['#ffd2a6', '#c43d2a'], ['#d8fff6', '#3aa5a0'], ['#fff8e8', '#ffffff']][Math.floor(Math.random() * 4)];
  const n = 42 + Math.floor(Math.random() * 20);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.random() * .1, hz = 120 + Math.random() * 110; parcacik.push({ x: x0, y: y0, vx: Math.cos(a) * hz, vy: Math.sin(a) * hz, t0: t, omur: 1.2 + Math.random() * .7, r: renk }); }
  isik.push({ x: x0, y: y0, t0: t });
}
function cizIsiklar(x, t, dt) {
  x.save(); x.globalCompositeOperation = 'lighter';
  for (let i = roket.length - 1; i >= 0; i--) {
    const r = roket[i], u = (t - r.t0) / r.sure;
    if (u >= 1) { patlat(r.tx, r.ty, t); roket.splice(i, 1); continue; }
    const e = 1 - Math.pow(1 - u, 2), px = r.sx + (r.tx - r.sx) * e, py = r.sy + (r.ty - r.sy) * e;
    const g = x.createLinearGradient(px, py, r.x, r.y); g.addColorStop(0, 'rgba(255,240,200,.95)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(r.x, r.y + 30); x.lineTo(px, py); x.stroke();
    r.x = px; r.y = py; x.fillStyle = '#fff4d0'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill();
  }
  for (let i = parcacik.length - 1; i >= 0; i--) {
    const p = parcacik[i], a = (t - p.t0) / p.omur;
    if (a >= 1) { parcacik.splice(i, 1); continue; }
    p.vx *= .985; p.vy = p.vy * .985 + 70 * dt; const ox = p.x, oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
    x.globalAlpha = (1 - a) * (a < .1 ? a * 10 : 1);
    x.strokeStyle = p.r[1]; x.lineWidth = 2; x.beginPath(); x.moveTo(ox - p.vx * .04, oy - p.vy * .04); x.lineTo(p.x, p.y); x.stroke();
    x.fillStyle = p.r[0]; x.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
  }
  x.globalAlpha = 1; x.globalCompositeOperation = S.vakit === 'gece' ? 'screen' : 'soft-light';
  for (let i = isik.length - 1; i >= 0; i--) {
    const l = isik[i], a = (t - l.t0) / 1.4; if (a >= 1) { isik.splice(i, 1); continue; }
    const g = x.createRadialGradient(l.x, l.y, 0, l.x, l.y, 520); g.addColorStop(0, `rgba(255,214,150,${.32 * (1 - a)})`); g.addColorStop(1, 'rgba(255,214,150,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  x.restore();
}
function durgunFisek(x) { // hareket azaltıldığında: donmuş birkaç patlama
  if (!S.fig.some(f => VAR[f.v].fisek)) return;
  x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(232,207,134,.8)'; x.lineWidth = 1.6;
  for (const [cx, cy] of [[W * .25, H * .14], [W * .58, H * .22]]) { x.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; x.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14); x.lineTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60); } x.stroke(); }
  x.restore();
}

// ---------------------------------------------------------------- kare
let sonT = 0;
function ciz(tAbs) {
  if (!c) return;
  const t = (tAbs != null ? tAbs : performance.now() / 1000) - zaman0, dt = Math.min(.05, Math.max(0, t - sonT)); sonT = t;
  if (!S.plan) { bosSayfa(); return; }
  const P = PLAN[S.plan], ufuk = H * P.ufuk;
  cizGok(c, t, ufuk); c.globalAlpha = 1;
  Lc.clearRect(0, 0, W, H);
  Lc.drawImage(zemin(), 0, 0);
  if (P.su) dalgalar(Lc, t, P.su);
  if (S.vakit === 'gece') { // gecede yalnız gök ve deniz kararır; kıyı ve figürler kendi renginde kalır
    c.drawImage(L, 0, 0);
    if (P.su) { const g = tonla(L); c.save(); c.beginPath(); c.rect(0, H * P.su[0], W, H * (P.su[1] - P.su[0])); c.clip(); c.drawImage(g, 0, 0); c.restore(); }
    Lc.clearRect(0, 0, W, H);
  }
  for (const f of siraliFig()) cizFigur(Lc, f, t);
  c.drawImage(S.vakit && S.vakit !== 'gunduz' && S.vakit !== 'gece' ? tonla(L) : L, 0, 0);
  if (!azHareket()) { if (aktif) fisekZamanla(t); cizIsiklar(c, t, dt); } else durgunFisek(c);
  if (secili && S.adim < 4) seciliCiz(c);
}
function seciliCiz(x) {
  const f = S.fig.find(f => f.id === secili); if (!f) return;
  const b = kutu(f); x.save();
  x.strokeStyle = 'rgba(241,230,200,.95)'; x.lineWidth = 3; x.setLineDash([10, 6]); x.strokeRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
  x.setLineDash([]); x.strokeStyle = '#c43d2a'; x.lineWidth = 4;
  for (const [cx, cy, sx, sy] of [[b.x - 6, b.y - 6, 1, 1], [b.x + b.w + 6, b.y - 6, -1, 1], [b.x - 6, b.y + b.h + 6, 1, -1], [b.x + b.w + 6, b.y + b.h + 6, -1, -1]]) {
    x.beginPath(); x.moveTo(cx, cy + sy * 18); x.lineTo(cx, cy); x.lineTo(cx + sx * 18, cy); x.stroke();
  }
  x.restore();
}
function bosSayfa() {
  c.fillStyle = '#efe3c3'; c.fillRect(0, 0, W, H);
  if (varakBenek) { c.save(); c.globalAlpha = .5; c.fillStyle = c.createPattern(varakBenek, 'repeat'); c.fillRect(0, 0, W, H); c.restore(); }
  c.strokeStyle = 'rgba(201,162,74,.55)'; c.lineWidth = 1.5; c.strokeRect(70, 60, W - 140, H - 120); c.strokeRect(80, 70, W - 160, H - 140);
  if (arguments[0]) return;
  c.fillStyle = 'rgba(29,23,18,.62)'; c.textAlign = 'center';
  c.font = 'italic 500 46px Alegreya, Georgia, serif'; c.fillText('Nakkaşın masasında boş bir sayfa', W / 2, H / 2 - 10);
  c.font = '400 30px "Alegreya Sans", sans-serif'; c.fillStyle = 'rgba(29,23,18,.5)'; c.fillText('Bir zemin seç.', W / 2, H / 2 + 44);
}
function dongu(ts) {
  raf = requestAnimationFrame(dongu);
  if (ts - sonKare < 32) return; sonKare = ts; ciz(ts / 1000);
}
function baslat() { if (raf || azHareket()) { ciz(); return; } raf = requestAnimationFrame(dongu); }
function durdur() { if (raf) cancelAnimationFrame(raf); raf = 0; }

// ---------------------------------------------------------------- tuval etkileşimi
let surukle = null; const isaretler = new Map(); let kiskac = null;
function tuvalNoktasi(e) { const r = tuval.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
function tuvalBagla() {
  tuval.addEventListener('pointerdown', e => {
    if (S.adim >= 4 || !S.plan) return;
    isaretler.set(e.pointerId, tuvalNoktasi(e));
    if (isaretler.size === 2 && secili) { const [a, b] = [...isaretler.values()]; const f = S.fig.find(f => f.id === secili); if (f) kiskac = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: f.s }; surukle = null; return; }
    const [px, py] = tuvalNoktasi(e), f = isabet(px, py);
    if (f) { secili = f.id; surukle = { id: f.id, dx: px - f.x * W, dy: py - f.y * H, oynadi: false }; try { tuval.setPointerCapture(e.pointerId); } catch (_) {} audio.sfx('tik', { gain: .1 }); }
    else secili = null;
    seciliGuncelle(); ciz();
  });
  tuval.addEventListener('pointermove', e => {
    if (!isaretler.has(e.pointerId)) { tuval.style.cursor = S.adim < 4 && S.plan && isabet(...tuvalNoktasi(e)) ? 'grab' : 'default'; return; }
    isaretler.set(e.pointerId, tuvalNoktasi(e));
    if (kiskac && isaretler.size === 2) { const [a, b] = [...isaretler.values()]; const f = S.fig.find(f => f.id === secili); if (f) { degistir(f, () => { f.s = sinir(kiskac.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(10, kiskac.d), .35, 2.6); }); ciz(); } return; }
    if (!surukle) return;
    const f = S.fig.find(f => f.id === surukle.id); if (!f) return;
    const [px, py] = tuvalNoktasi(e); degistir(f, () => { f.x = sinir((px - surukle.dx) / W, .02, .98); f.y = sinir((py - surukle.dy) / H, .06, 1.02); }); surukle.oynadi = true;
    tuval.style.cursor = 'grabbing'; if (!raf) ciz();
  });
  const birak = e => {
    isaretler.delete(e.pointerId); if (isaretler.size < 2) kiskac = null;
    if (surukle && surukle.oynadi) { const f = S.fig.find(f => f.id === surukle.id); if (f && VAR[f.v].ip) ipeOturt(f); kaydet(); }
    if (surukle) kaydet(); surukle = null; tuval.style.cursor = 'default'; ciz();
  };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
  tuval.addEventListener('wheel', e => {
    if (S.adim >= 4 || !S.plan) return;
    const [px, py] = tuvalNoktasi(e), f = isabet(px, py); if (!f) return;
    e.preventDefault(); secili = f.id; degistir(f, () => { f.s = sinir(f.s * (e.deltaY < 0 ? 1.08 : 1 / 1.08), .35, 2.6); }); kaydet(); seciliGuncelle(); ciz();
  }, { passive: false });
  tuval.addEventListener('keydown', e => {
    const f = S.fig.find(f => f.id === secili); if (!f || S.adim >= 4) return;
    const k = e.key, adim = e.shiftKey ? .05 : .012; let ok = true;
    degistir(f, () => {
    if (k === 'ArrowLeft') f.x = sinir(f.x - adim, .02, .98); else if (k === 'ArrowRight') f.x = sinir(f.x + adim, .02, .98);
    else if (k === 'ArrowUp') f.y = sinir(f.y - adim, .06, 1.02); else if (k === 'ArrowDown') f.y = sinir(f.y + adim, .06, 1.02);
    else if (k === '+' || k === '=') f.s = sinir(f.s * 1.1, .35, 2.6); else if (k === '-') f.s = sinir(f.s / 1.1, .35, 2.6);
    else if (k === 'Delete' || k === 'Backspace') { cikar(f.id); } else if (k === 'f' || k === 'F') f.f = f.f ? 0 : 1;
    else if (k === 'Escape') { secili = null; seciliGuncelle(); } else ok = false;
    });
    if (ok) { e.preventDefault(); kaydet(); ciz(); }
  });
}
function ipeOturt(f) { // ipin yakınına bırakılan cambaz ipe oturur
  let en = null, ed = .07;
  for (const i of S.fig) if (i.t === 'ip') { const y = ipY(i, f.x); if (y != null && Math.abs(y - f.y) < ed) { ed = Math.abs(y - f.y); en = y; } }
  if (en != null) { f.y = en; audio.sfx('tik', { gain: .08 }); }
}
function cikar(id) { S.fig = S.fig.filter(f => f.id !== id); if (secili === id) secili = null; kaydet(); figurPaneliGuncelle(); seciliGuncelle(); ciz(); }

// ---------------------------------------------------------------- arayüz
function mountHTML() {
  const duraklar = el('ol', { class: 'at-duraklar', 'aria-label': 'Atölye adımları' });
  ADIMLAR.forEach(([id, ad], i) => {
    duraklar.append(el('li', {}, el('button', { type: 'button', class: 'at-durak', 'data-adim': i, onclick: () => adimaGit(i) },
      el('span', { class: 'at-gul', 'aria-hidden': 'true' }, i < 4 ? String(i + 1) : ''), el('span', { class: 'at-durak-ad', text: ad }))));
  });
  const sahne = el('figure', { class: 'at-sahne' },
    el('div', { class: 'at-sayfa' },
      el('div', { class: 'at-tuval-kutu' },
        el('canvas', { class: 'at-tuval', width: W, height: H, tabindex: '0', role: 'img', 'aria-label': 'Kurduğun şenlik sahnesi. Bir figürü seçince ok tuşlarıyla taşı, artı ve eksiyle büyüt ya da küçült, F ile aynala, Delete ile çıkar.' }))),
    el('div', { class: 'at-secili', hidden: '' },
      el('span', { class: 'at-secili-ad' }),
      el('button', { type: 'button', class: 'at-ufak', 'data-is': 'kucult', 'aria-label': 'Seçili figürü küçült' }, 'Küçült'),
      el('button', { type: 'button', class: 'at-ufak', 'data-is': 'buyut', 'aria-label': 'Seçili figürü büyüt' }, 'Büyüt'),
      el('button', { type: 'button', class: 'at-ufak', 'data-is': 'aynala', 'aria-label': 'Seçili figürü aynala' }, 'Aynala'),
      el('button', { type: 'button', class: 'at-ufak at-ufak-al', 'data-is': 'cikar', 'aria-label': 'Seçili figürü sahneden çıkar' }, 'Çıkar')),
    el('figcaption', { class: 'at-ipucu', 'aria-live': 'polite' }));

  const p1 = el('section', { class: 'at-adim', 'data-adim': '0', 'aria-labelledby': 'at-b0' },
    el('h3', { id: 'at-b0', text: 'Ana plan' }),
    el('p', { class: 'at-yon', text: 'Zemini seç:' }),
    el('div', { class: 'at-planlar' }, ...Object.entries(PLAN).map(([k, p]) => el('button', { type: 'button', class: 'at-plan at-plan-' + k, 'data-plan': k, 'aria-pressed': 'false', onclick: () => planSec(k) },
      el('span', { class: 'at-plan-resim', 'aria-hidden': 'true' }), el('span', { class: 'at-plan-ad' }, el('b', { text: p.ad }), ' ', el('span', { text: p.yer })), el('span', { class: 'at-plan-cumle', text: p.cumle })))));
  const p2 = el('section', { class: 'at-adim', 'data-adim': '1', 'aria-labelledby': 'at-b1' },
    el('h3', { id: 'at-b1', text: 'Figüranlar' }), el('p', { class: 'at-yon', text: 'Dokun, gelsin. Sürükle, iki parmakla büyüt.' }),
    el('div', { class: 'at-katlar', role: 'group', 'aria-label': 'Figür bölümleri' }, ...Object.entries({ oneri: 'Önerilen', ...KATEGORI }).map(([k, a]) => el('button', { type: 'button', class: 'at-kat', 'data-kat': k, 'aria-pressed': 'false', onclick: () => katSec(k) }, a))),
    el('div', { class: 'at-figler' }),
    el('div', { class: 'at-sahnedekiler' }, el('h4', { class: 'at-grup-ad', text: 'Sahnedekiler' }), el('ul', { class: 'at-liste' }),
      el('button', { type: 'button', class: 'at-ufak', 'data-is': 'temizle-sahne', onclick: () => { S.fig = []; secili = null; kaydet(); figurPaneliGuncelle(); seciliGuncelle(); ciz(); audio.sfx('sayfa'); } }, 'Sahneyi boşalt')));
  const p3 = el('section', { class: 'at-adim', 'data-adim': '2', 'aria-labelledby': 'at-b2' },
    el('h3', { id: 'at-b2', text: 'Müzik' }), el('p', { class: 'at-yon', text: 'Seçtiğin ezgi hemen çalar.' }),
    el('div', { class: 'at-muzikler' }, ...Object.entries(MUZIK).map(([k, m]) => el('button', { type: 'button', class: 'at-muzik', 'data-muzik': k, 'aria-pressed': 'false', onclick: () => muzikSec(k) },
      el('span', { class: 'at-muzik-ad', text: m.ad }), el('span', { class: 'at-muzik-not', text: m.not })))));
  const p4 = el('section', { class: 'at-adim', 'data-adim': '3', 'aria-labelledby': 'at-b3' },
    el('h3', { id: 'at-b3', text: 'Vakit' }), el('p', { class: 'at-yon', text: 'Günün ışığını seç. Fişek istersen figürlerden ekle.' }),
    el('div', { class: 'at-vakitler' }, ...Object.entries(VAKIT).map(([k, v]) => el('button', { type: 'button', class: 'at-vakit at-vakit-' + k, 'data-vakit': k, 'aria-pressed': 'false', onclick: () => vakitSec(k) },
      el('span', { class: 'at-vakit-gok', 'aria-hidden': 'true' }), el('span', { text: v.ad })))));
  const p6 = el('section', { class: 'at-adim at-yorum', 'data-adim': '4', 'aria-labelledby': 'at-b4' },
    el('h3', { id: 'at-b4', text: 'Minyatürünü oku' }),
    el('p', { class: 'at-yon', text: 'Bir nakkaş gözüyle: düzen, renk, ses ve motifler.' }),
    el('div', { class: 'at-pano' }, el('button', { type: 'button', class: 'at-ana at-indir', onclick: () => indir() }, 'Minyatürümü indir'), el('p', { class: 'at-pano-not', 'aria-live': 'polite' })),
    el('div', { class: 'at-yorum-ic', 'aria-live': 'polite' }));
  const yol = el('nav', { class: 'at-yol', 'aria-label': 'Adımlar arasında geçiş' },
    el('button', { type: 'button', class: 'at-geri', onclick: () => adimaGit(S.adim - 1) }, 'Geri'),
    el('button', { type: 'button', class: 'at-ileri at-ana', onclick: () => ileri() }, 'Devam'));
  const panel = el('div', { class: 'at-panel' }, el('div', { class: 'at-panel-ic' }, p1, p2, p3, p4, p6), yol);
  return el('div', { class: 'atolye' },
    el('header', { class: 'at-bas' },
      el('p', { class: 'at-giris', text: 'Levnî’nin nakkaşhanesinde bir masa senin.' })),
    duraklar, el('div', { class: 'at-siparis', 'aria-live': 'polite' }), el('div', { class: 'at-masa' }, sahne, panel));
}
// sipariş satırı: istenenler tek tek işaretlenir, hepsi olunca Levnî'nin sayfası açılır
function siparisYaz() {
  const k = $('.at-siparis'); if (!k) return; const sp = SIPARIS[S.sip];
  k.textContent = ''; k.classList.toggle('acik', !!sp);
  if (!sp) { k.append(el('button', { type: 'button', class: 'at-ufak at-sip-al', onclick: () => { S.sip = S.sipN = ((S.sipN ?? -1) + 1) % SIPARIS.length; S.sipOk = false; audio.sfx('zil', { gain: .06 }); siparisYaz(); kaydet(); } }, 'Nakkaşbaşından sipariş al'), el('span', { class: 'at-sip-not', text: 'ya da gönlünce çiz' })); return; }
  const sart = [[PLAN[sp.plan].ad, S.plan === sp.plan], [VAKIT[sp.vakit].ad, S.vakit === sp.vakit], ...sp.fig.map(t => [FIG[t].ad, S.fig.some(f => f.t === t)])];
  const bitti = sart.every(x => x[1]);
  k.append(el('p', { class: 'at-sip-soz', text: bitti ? 'Sipariş tamam, eline sağlık! ' + sp.son : '“' + sp.soz + '”' }));
  const alt = el('div', { class: 'at-sip-alt' }); k.append(alt);
  if (!bitti) alt.append(el('ul', { class: 'at-sip-liste' }, ...sart.map(([a, ok]) => el('li', { class: ok ? 'ok' : '' }, a))));
  else alt.append(el('button', { type: 'button', class: 'at-ufak', onclick: () => { dispatchEvent(new CustomEvent('ni:minyatur', { detail: { id: sp.id } })); location.hash = '#sahneler'; } }, 'Levnî’nin sayfasını gör'));
  alt.append(el('button', { type: 'button', class: 'at-ufak at-sip-birak', onclick: () => { S.sip = null; siparisYaz(); kaydet(); } }, bitti ? 'Yeni sipariş' : 'Bırak'));
  k.classList.toggle('bitti', bitti);
  if (bitti && !S.sipOk) { S.sipOk = true; audio.sfx('ding', { gain: .22 }); }
}
let sipT = 0;
function siparisBak() { clearTimeout(sipT); sipT = setTimeout(siparisYaz, 60); }

let kat = 'oneri', panelAnahtar = ''; const dugmeler = {};
function katSec(k) { kat = k; audio.sfx('tik', { gain: .08 }); figurPaneliGuncelle(); const f = $('.at-figler').getBoundingClientRect().top - $('.at-katlar').getBoundingClientRect().bottom; if (f < 0) ($('.at-panel-ic').scrollHeight > $('.at-panel-ic').clientHeight + 2 ? $('.at-panel-ic') : window).scrollBy(0, f - 10); }
function figurDugmesi(v) {
  if (dugmeler[v]) return dugmeler[v];
  const V = VAR[v];
  const b = el('button', { type: 'button', class: 'at-fig', 'data-fig': v, onclick: () => { if (!S.plan) return; figurEkle(v); audio.sfx('tik', { pan: Math.random() - .5 }); figurPaneliGuncelle(); seciliGuncelle(); ciz(); } },
    el('img', { src: kucukResim(v), alt: '', loading: 'lazy', decoding: 'async' }), el('span', { class: 'at-fig-ad', text: V.ad }), el('span', { class: 'at-say', 'aria-hidden': 'true' }));
  const eksi = el('button', { type: 'button', class: 'at-eksi', 'aria-label': V.ad + ': sonuncuyu çıkar', onclick: () => { const son = S.fig.filter(f => f.v === v).pop(); if (son) { cikar(son.id); audio.sfx('tik', { gain: .08 }); } } }, '−');
  return dugmeler[v] = el('div', { class: 'at-fig-kutu' }, b, eksi);
}
function figurPaneliGuncelle() {
  const kap = $('.at-figler'); if (!kap || S.adim !== 1) return;
  const adlar = kat === 'oneri' ? ONERI[S.plan || 'kara'] : Object.keys(VAR).filter(v => VAR[v].k === kat);
  const ana = kat + ':' + (kat === 'oneri' ? S.plan : '');
  if (panelAnahtar !== ana) { panelAnahtar = ana; kap.replaceChildren(...adlar.map(figurDugmesi)); }
  $$('.at-kat').forEach(b => b.setAttribute('aria-pressed', b.dataset.kat === kat ? 'true' : 'false'));
  for (const v of adlar) {
    const n = S.fig.filter(f => f.v === v).length, [k, eksi] = dugmeler[v].children;
    k.setAttribute('aria-pressed', n ? 'true' : 'false'); k.querySelector('.at-say').textContent = n ? String(n) : '';
    k.setAttribute('aria-label', VAR[v].ad + (n ? `, sahnede ${n}` : '') + ': bir tane ekle');
    k.disabled = !S.plan; eksi.hidden = !n;
  }
  const ul = $('.at-liste'); ul.textContent = '';
  const sayac = {};
  S.fig.forEach(f => {
    sayac[f.v] = (sayac[f.v] || 0) + 1; const ad = VAR[f.v].ad + (S.fig.filter(g => g.v === f.v).length > 1 ? ' ' + sayac[f.v] : '');
    ul.append(el('li', {}, el('button', { type: 'button', class: 'at-liste-ogesi' + (f.id === secili ? ' secik' : ''), 'aria-pressed': f.id === secili ? 'true' : 'false', onclick: () => { secili = f.id; seciliGuncelle(); ciz(); tuval.focus({ preventScroll: true }); } }, ad)));
  });
  $('.at-sahnedekiler').hidden = !S.fig.length;
}
function seciliGuncelle() {
  const kutu = $('.at-secili'), f = S.fig.find(f => f.id === secili);
  if (!f || S.adim >= 4) { kutu.hidden = true; } else { kutu.hidden = false; $('.at-secili-ad').textContent = 'Seçili: ' + VAR[f.v].ad; }
  $$('.at-liste-ogesi').forEach((b, i) => { const on = S.fig[i] && S.fig[i].id === secili; b.classList.toggle('secik', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
}
function seciliIs(is) {
  const f = S.fig.find(f => f.id === secili); if (!f) return;
  if (is === 'cikar') { cikar(f.id); audio.sfx('tik', { gain: .08 }); return; }
  degistir(f, () => {
  if (is === 'kucult') f.s = sinir(f.s / 1.12, .35, 2.6); else if (is === 'buyut') f.s = sinir(f.s * 1.12, .35, 2.6);
  else if (is === 'aynala') f.f = f.f ? 0 : 1;
  });
  audio.sfx('tik', { gain: .08 }); kaydet(); ciz();
}

function planSec(k) {
  const ilk = S.plan !== k; S.plan = k; zeminAnahtar = '';
  if (ilk) audio.sfx(PLAN[k].su ? 'su' : 'sayfa', { gain: .22 });
  audio.sfx('tik'); kaydet(); arayuzGuncelle(); ciz();
}
function muzikSec(k) { S.muzik = k; audio.music(k); audio.sfx('tik'); kaydet(); arayuzGuncelle(); }
function vakitSec(k) { S.vakit = k; sonrakiFisek = 0; audio.sfx('tik'); if (k === 'gece') audio.sfx('su', { gain: .04 }); kaydet(); arayuzGuncelle(); ciz(); }
function ileri() {
  if (S.adim === 0 && !S.plan) { ipucu('Önce bir zemin seç.'); return; }
  if (S.adim === 3 && !S.vakit) S.vakit = 'gunduz';
  if (S.adim === 2 && !S.muzik) { S.muzik = 'o-nakkas'; }
  if (S.adim < SON) { audio.sfx(S.adim >= 3 ? 'ding' : 'zil'); adimaGit(S.adim + 1, true); }
}
function adimaGit(i, sessiz) {
  i = sinir(i, 0, SON);
  if (i > 0 && !S.plan) { ipucu('Önce bir ana plan seç.'); i = 0; }
  if (i >= 4 && !S.vakit) S.vakit = 'gunduz';
  const onceki = S.adim; S.adim = i; kaydet();
  if (i >= 4) { try { window.dispatchEvent(new CustomEvent('ni:ilerleme', { detail: { ad: 'atolye', n: 1, top: 1 } })); } catch (e) {} }
  if (!sessiz && i !== onceki) audio.sfx(i >= 4 ? 'ding' : 'sayfa', { gain: .18 });
  arayuzGuncelle(); ciz();
  const baslik = $(`.at-adim[data-adim="${i}"] h3`); if (baslik && onceki !== i) { baslik.setAttribute('tabindex', '-1'); baslik.focus({ preventScroll: true }); }
  if (window.innerWidth < 860 && onceki !== i && !document.documentElement.classList.contains('tek-ekran')) { const p = $('.at-panel'); const r = p.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .7) p.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' }); }
}
let ipucuZaman = 0;
function ipucu(m) { const p = $('.at-ipucu'); p.textContent = m; clearTimeout(ipucuZaman); ipucuZaman = setTimeout(() => { p.textContent = varsayilanIpucu(); }, 4200); }
function varsayilanIpucu() {
  if (!S.plan) return 'Bir zemin seç.';
  if (S.adim === 4) return 'Geri dönüp figür ekleyince yorum da değişir.';
  if (!S.fig.length) return PLAN[S.plan].yer + ' hazır. Figüran ekle.';
  return 'Sürükle, iki parmakla büyüt.';
}

function arayuzGuncelle() {
  if (!kok) return;
  $$('.at-durak').forEach((b, i) => {
    b.toggleAttribute('aria-current', i === S.adim); if (i === S.adim) b.setAttribute('aria-current', 'step');
    const tamam = [!!S.plan, S.fig.length > 0, !!S.muzik, !!S.vakit, !!S.okundu][i];
    b.classList.toggle('tamam', tamam && i !== S.adim); b.disabled = i > 0 && !S.plan;
  });
  $$('.at-adim').forEach(s => { s.hidden = +s.dataset.adim !== S.adim; });
  $$('.at-plan').forEach(b => b.setAttribute('aria-pressed', b.dataset.plan === S.plan ? 'true' : 'false'));
  $$('.at-muzik').forEach(b => b.setAttribute('aria-pressed', b.dataset.muzik === (S.muzik || '') ? 'true' : 'false'));
  $$('.at-vakit').forEach(b => b.setAttribute('aria-pressed', b.dataset.vakit === (S.vakit || '') ? 'true' : 'false'));
  $('.at-geri').disabled = S.adim === 0; $('.at-ileri').hidden = S.adim === SON;
  $('.at-ileri').textContent = S.adim === 3 ? 'Minyatürümü yorumla' : 'Devam';
  kok.dataset.adim = S.adim; kok.dataset.vakit = S.vakit || 'gunduz';
  figurPaneliGuncelle(); seciliGuncelle();
  if (S.adim === 4) { S.okundu = true; kaydet(); yorumGoster(); }
  $('.at-ipucu').textContent = varsayilanIpucu();
  tuval.setAttribute('tabindex', S.adim >= 4 ? '-1' : '0');
}

// ---------------------------------------------------------------- sonuç: yönerge, yazı
function liste(ogeler) { return ogeler.length < 2 ? ogeler.join('') : ogeler.slice(0, -1).join(', ') + ' ve ' + ogeler[ogeler.length - 1]; }
function yorumGoster() {
  const kap = $('.at-yorum-ic'); if (!kap) return;
  yorumKur(kap, { S, FIG, W, H, kutu, alan: f => { const b = kutu(f); return b.w * b.h; }, ust: f => kutu(f).y, gorsel: v => kucukResim(v) })
    .then(liste => { if (liste && liste.length) dispatchEvent(new CustomEvent('ni:kaynak', { detail: liste })); })
    .catch(() => { kap.textContent = 'Yorum verisi yüklenemedi; sayfayı yenileyip tekrar dene.'; });
}
async function indir() { // sahneyi varak çerçeveli bir PNG olarak verir
  const not = $('.at-pano-not'), p = 60;
  const k = document.createElement('canvas'); k.width = W + p * 2; k.height = H + p * 2; const x = k.getContext('2d');
  ciz();
  x.fillStyle = '#efe3c3'; x.fillRect(0, 0, k.width, k.height);
  if (varakBenek) { x.fillStyle = x.createPattern(varakBenek, 'repeat'); x.fillRect(0, 0, k.width, k.height); }
  x.strokeStyle = '#1f2f5c'; x.lineWidth = 3; x.strokeRect(22, 22, k.width - 44, k.height - 44);
  x.strokeStyle = '#c9a24a'; x.lineWidth = 9; x.strokeRect(p - 9, p - 9, W + 18, H + 18);
  x.drawImage(tuval, p, p);
  x.strokeStyle = '#4a3320'; x.lineWidth = 2; x.strokeRect(p, p, W, H);
  const ad = 'nakkasin-izinde-minyaturum.png';
  try {
    const blob = await new Promise((ok, ret) => k.toBlob(b => b ? ok(b) : ret(new Error('bos')), 'image/png'));
    const ios = /iP(ad|hone|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && navigator.canShare) { // iPhone ve iPad: paylaş penceresinden "Görüntüyü Kaydet"
      const dosya = new File([blob], ad, { type: 'image/png' });
      if (navigator.canShare({ files: [dosya] })) {
        try { await navigator.share({ files: [dosya] }); not.textContent = 'Minyatürün hazır.'; return; } catch (e) { if (e.name === 'AbortError') { not.textContent = 'Kaydetmek için açılan pencerede “Görüntüyü Kaydet”i seç.'; return; } }
      }
    }
    const u = URL.createObjectURL(blob), a = el('a', { href: u, download: ad }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
    not.textContent = 'Minyatürün indirildi: ' + ad; audio.sfx('ding');
  } catch (e) { not.textContent = 'Görsel hazırlanamadı; bir kez daha dene.'; }
}

// ---------------------------------------------------------------- sözleşme
export function mount(hedef) {
  try {
    if (!document.querySelector('link[data-atolye]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/atolye.css', import.meta.url).href; l.dataset.atolye = '1'; document.head.append(l);
    }
    kok = mountHTML(); hedef.append(kok); siparisYaz();
    tuval = $('.at-tuval'); c = tuval.getContext('2d');
    L = document.createElement('canvas'); L.width = W; L.height = H; Lc = L.getContext('2d');
    G = document.createElement('canvas'); G.width = W; G.height = H; Gc = G.getContext('2d');
    hazirlaSusler(); yukle(); tuvalBagla();
    $('.at-secili').addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b) seciliIs(b.dataset.is); });
    if (S.adim > SON) S.adim = SON; if (S.adim >= 4 && !S.plan) S.adim = 0;
    arayuzGuncelle(); ciz();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ciz());
  } catch (e) { console.warn('atolye mount', e); }
}
export function enter() {
  try { aktif = true; zaman0 = performance.now() / 1000 - sonT; audio.music(S.muzik || 'o-nakkas'); baslat(); } catch (e) { console.warn('atolye enter', e); }
}
export function leave() {
  try { aktif = false; durdur(); roket = []; parcacik = []; isik = []; } catch (e) {}
}
// Test için: sahne durumunu dışarıdan kurmak (kabuk kullanmaz)
export const _test = {
  kur(o) { Object.assign(S, o); if (o.fig) S.fig = []; zeminAnahtar = ''; if (o.figler) for (const t of o.figler) figurEkle(t); secili = null; arayuzGuncelle(); ciz(); },
  durum: () => JSON.parse(JSON.stringify(S)),
};
