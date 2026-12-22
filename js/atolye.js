// Nakkaşın İzinde — 5. bölüm: minyatür atölyesi
// Sözleşme: mount(el), enter(), leave(). Kullanıcı ana planı, figüranları, müziği ve günün vaktini seçer;
// tuvalde minyatürlerden kesilmiş figüranlarla bir şenlik sahnesi kurar; sonra o sahneyi yazar ve üstüne çizer.
import audio from './audio.js';
import { yorumKur } from './yorum.js';

const W = 1200, H = 900;                       // tuvalin iç çözünürlüğü (4:3)
const KAYIT = 'ni-atolye-v1';
const asset = n => new URL('../assets/atolye/' + n + '.webp', import.meta.url).href;
const azHareket = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- veriler
const PLAN = {
  deniz: { ad: 'Deniz', yer: 'Haliç', cumle: 'Kayıklar, direkler arası ipler.', sahne: 'Haliç', kelime: [['deryâ', 'deniz'], ['mevc', 'dalga']] },
  kara: { ad: 'Kara', yer: 'Meydan ve tepe', cumle: 'Alaylar, halk, servili tepe.', sahne: 'meydan', kelime: [['meydân', 'meydan'], ['sahrâ', 'kır, ova']] },
  hava: { ad: 'Hava', yer: 'Gök', cumle: 'Fişekler ve ipler; en güzeli gece.', sahne: 'gök', kelime: [['sipihr', 'gök'], ['felek', 'gökyüzü, talih']] },
};
const VAKIT = {
  sabah: { ad: 'Sabah', ifade: 'sabah vakti', kelime: [['seher', 'tan vakti']] },
  gunduz: { ad: 'Gündüz', ifade: 'gündüz vakti', kelime: [['rûz', 'gün'], ['hurşîd', 'güneş']] },
  aksam: { ad: 'Akşam', ifade: 'akşam vakti', kelime: [['şâm', 'akşam'], ['şafak', 'akşam kızıllığı']] },
  gece: { ad: 'Gece', ifade: 'gece vakti', kelime: [['şeb', 'gece'], ['mâh', 'ay'], ['kevkeb', 'yıldız']] },
};
const MUZIK = {
  fasil: { ad: 'Fasıl', not: 'Beyâtî saz semâîsi, Nâyî Osman Dede.', kulak: 'beyâtî bir saz semâîsi', kelime: [['sâz', 'çalgı'], ['mutrib', 'çalgıcı']] },
  ney: { ad: 'Ney', not: 'Uşşâk saz semâîsi, Kantemiroğlu.', kulak: 'uşşâk bir saz semâîsi', kelime: [['nây', 'ney'], ['nâle', 'inilti']] },
  mehter: { ad: 'Mehter', not: 'Mahur peşrev, Gazi Giray Han.', kulak: 'mehterin kösü', kelime: [['nağme', 'ezgi']] },
  saray: { ad: 'Saray', not: 'Nevâ saz semâîsi, Kantemiroğlu.', kulak: 'nevâ bir saz semâîsi', kelime: [['bezm', 'meclis']] },
  kartlar: { ad: 'Itrî', not: 'Segâh yürük semâî, güftesi Nef’î.', kulak: 'Itrî’nin segâh yürük semâîsi', kelime: [['tûtî', 'papağan']] },
  halic: { ad: 'Haliç', not: 'Rast saz semâîsi ve su sesi.', kulak: 'Haliç’in su sesi', kelime: [['mevc', 'dalga']] },
  gece: { ad: 'Gece', not: 'Muhayyer peşrev, Kantemiroğlu.', kulak: 'gecenin muhayyer peşrevi', kelime: [['şeb', 'gece']] },
  plak: { ad: 'Eski plak', not: 'Hüseynî saz semâîsi, gerçek kayıt.', kulak: 'hüseynî bir saz semâîsi', kelime: [['nağme', 'ezgi']] },
  sessiz: { ad: 'Sessiz', not: 'Yalnız sahne.', kulak: '', kelime: [['sükût', 'sessizlik']] },
};
// Figüran varyantları: kaynak minyatürden kesilmiş şeffaf görseller.
// h: s=1'de tuval yüksekliğine oranla boy. yuzer: Haliç'te sallanır. ip: ip üstünde durur. bayrak: dalgalanır (kol: direğe bağlı yan).
const VAR = {
  'cambaz-1': { h: .2, ip: 1, kaynak: 'Haliç (92b)' }, 'cambaz-2': { h: .2, ip: 1, kaynak: 'Haliç (92b)' }, 'cambaz-3': { h: .16, ip: 1, kaynak: 'Haliç (92b)' },
  'kayik-1': { h: .12, yuzer: 1 }, 'kayik-2': { h: .12, yuzer: 1 }, 'kayik-3': { h: .13, yuzer: 1 },
  'gosteri-1': { h: .16, ip: 1 }, 'gosteri-2': { h: .19, yuzer: 1 },
  'esnaf-1': { h: .3 }, 'esnaf-2': { h: .2 }, 'esnaf-3': { h: .19 },
  'padisah-1': { h: .3, yuzer: 1 }, 'padisah-2': { h: .2 }, 'padisah-3': { h: .3 },
  'mehter-1': { h: .27 }, 'halk-1': { h: .14 }, 'halk-2': { h: .27, yuzer: 1 },
  'fil-1': { h: .32 }, 'kale-1': { h: .42 }, 'kale-2': { h: .3 }, 'kale-3': { h: .32 }, 'ejderha-1': { h: .22 },
  'fisek-1': { h: .32, fisek: 1 }, 'fisek-2': { h: .3, fisek: 1 },
  'fisek-3': { h: .16, fisek: 1, kaynak: 'Çarkıfelek (30a)' },
  'cadir-1': { h: .34, kaynak: 'Otağ (27a)' }, 'at-1': { h: .24, kaynak: 'Süslü at (27a)' }, 'vezir-1': { h: .26, kaynak: 'Vezir (27a)' },
  'kocek-1': { h: .2, kaynak: 'Köçek (31a)' }, 'hokkabaz-1': { h: .3, kaynak: 'Hokkabaz (33a)' }, 'hokkabaz-2': { h: .23, kaynak: 'Hokkabaz (33a)' },
  'ziyafet-1': { h: .26, kaynak: 'Ziyafet (58b)' }, 'gemi-1': { h: .24, yuzer: 1, kaynak: 'Kadırga (10b)' }, 'leylek-1': { h: .12, kaynak: 'Leylek (gece sahnesi)' }, 'servi-1': { h: .36 },
  'hamal-1': { h: .17, kaynak: 'Çuval taşıyan (101a)' }, 'cavus-1': { h: .23, kaynak: 'Çavuşlar (101a)' }, 'atesci-1': { h: .3, kaynak: 'Ateşçiler (46a)' },
  'araba-1': { h: .14, ip: 1, kaynak: 'İpteki araba (92b)' }, 'kosk-1': { h: .26, kaynak: 'Seyir köşkü' }, 'kosk-2': { h: .4, kaynak: 'Kubbeli köşk (17b)' },
  'ay-1': { h: .1, gok: 1, kaynak: 'Hilal (101a)' }, 'gemi-2': { h: .28, yuzer: 1, kaynak: 'Kadırga (92b)' },
  'bayrak-1': { h: .1, bayrak: 'r' }, 'bayrak-2': { h: .08, bayrak: 'l' }, 'bayrak-3': { h: .08, bayrak: 'l' },
};
const FIG = {
  cambaz: { ad: 'Cambazlar', tekil: 'cambaz', plan: ['deniz', 'hava'], v: { _: ['cambaz-1', 'cambaz-2', 'cambaz-3'] }, kelime: [['resenbâz', 'ip cambazı'], ['hüner', 'ustalık']] },
  kayik: { ad: 'Kayıklar', tekil: 'kayık', plan: ['deniz'], v: { _: ['kayik-1', 'kayik-2', 'kayik-3'] }, kelime: [['keştî', 'kayık, gemi']] },
  gosteri: { ad: 'Kayıkta gösteri', tekil: 'gösteri', plan: ['deniz'], v: { deniz: ['gosteri-2', 'gosteri-1'], _: ['gosteri-1', 'gosteri-2'] }, kelime: [['temâşâ', 'seyir'], ['hüner', 'ustalık']] },
  esnaf: { ad: 'Esnaf alayı', tekil: 'esnaf alayı', plan: ['kara'], v: { _: ['esnaf-2', 'esnaf-1', 'esnaf-3'] }, kelime: [['esnâf', 'zanaat ehli'], ['alay', 'tören yürüyüşü']] },
  padisah: { ad: 'Padişah ve erkân', tekil: 'padişah ve erkân', sayisiz: 1, plan: ['deniz', 'kara'], v: { deniz: ['padisah-1', 'padisah-3', 'padisah-2'], _: ['padisah-2', 'padisah-3', 'padisah-1'] }, kelime: [['şehriyâr', 'padişah'], ['erkân', 'devletin ileri gelenleri']] },
  mehter: { ad: 'Mehter takımı', tekil: 'mehter takımı', plan: ['kara'], v: { _: ['mehter-1'] }, kelime: [['kûs', 'büyük davul'], ['nevbet', 'mehterin vakit vakit çalması']] },
  halk: { ad: 'Seyirciler', tekil: 'seyirci topluluğu', plan: ['kara', 'deniz', 'hava'], v: { deniz: ['halk-2', 'halk-1'], _: ['halk-1', 'halk-2'] }, kelime: [['temâşâ', 'seyir'], ['nezzâre', 'seyirciler']] },
  fil: { ad: 'Fil ve köşkü', tekil: 'fil ve köşkü', sayisiz: 1, plan: ['kara'], v: { _: ['fil-1'] }, kelime: [['pîl', 'fil']] },
  kale: { ad: 'Kale maketi', tekil: 'kale maketi', plan: ['kara', 'hava'], v: { _: ['kale-1', 'kale-3', 'kale-2'] }, kelime: [['kal‘a', 'kale'], ['hisâr', 'hisar']] },
  ejderha: { ad: 'Ejderha maketi', tekil: 'ejderha maketi', plan: ['kara', 'hava'], v: { _: ['ejderha-1'] }, kelime: [['ejderhâ', 'ejderha']] },
  fisek: { ad: 'Fişekler', tekil: 'fişek iskelesi', plan: ['hava', 'kara'], v: { hava: ['fisek-2', 'fisek-1', 'fisek-3'], _: ['fisek-1', 'fisek-2', 'fisek-3'] }, kelime: [['şerare', 'kıvılcım'], ['âteşbâz', 'fişekçi']] },
  cadir: { ad: 'Otağ', tekil: 'otağ', plan: ['kara', 'deniz'], v: { _: ['cadir-1'] }, kelime: [['otâğ', 'padişah çadırı'], ['hayme', 'çadır']] },
  at: { ad: 'Süslü at', tekil: 'süslü at', plan: ['kara'], v: { _: ['at-1'] }, kelime: [['semend', 'at'], ['esb', 'at']] },
  vezir: { ad: 'Vezir', tekil: 'vezir', plan: ['kara', 'deniz'], v: { _: ['vezir-1'] }, kelime: [['vezîr', 'vezir'], ['erkân', 'devletin ileri gelenleri']] },
  kocek: { ad: 'Köçekler', tekil: 'köçek', plan: ['kara'], v: { _: ['kocek-1'] }, kelime: [['raks', 'dans'], ['çalpara', 'parmak zili']] },
  hokkabaz: { ad: 'Hokkabazlar', tekil: 'hokkabaz', plan: ['kara', 'deniz'], v: { _: ['hokkabaz-1', 'hokkabaz-2'] }, kelime: [['hokkabâz', 'el çabukluğu ustası'], ['hüner', 'ustalık']] },
  ziyafet: { ad: 'Ziyafet sofrası', tekil: 'ziyafet sofrası', plan: ['kara'], v: { _: ['ziyafet-1'] }, kelime: [['ziyâfet', 'şölen'], ['simât', 'büyük sofra']] },
  gemi: { ad: 'Kadırga', tekil: 'kadırga', plan: ['deniz'], v: { _: ['gemi-1', 'gemi-2'] }, kelime: [['keştî', 'gemi'], ['bahr', 'deniz']] },
  servi: { ad: 'Servi', tekil: 'servi', plan: ['kara', 'deniz', 'hava'], v: { _: ['servi-1'] }, kelime: [['serv', 'selvi'], ['kâmet', 'boy']] },
  leylek: { ad: 'Leylek', tekil: 'leylek', plan: ['kara', 'deniz', 'hava'], v: { _: ['leylek-1'] }, kelime: [['laklak', 'leylek']] },
  hamal: { ad: 'Çuval taşıyanlar', tekil: 'çuval taşıyan', plan: ['kara'], v: { _: ['hamal-1'] }, kelime: [['hammâl', 'yük taşıyan']] },
  cavus: { ad: 'Çavuşlar', tekil: 'çavuş takımı', plan: ['kara'], v: { _: ['cavus-1'] }, kelime: [['çavuş', 'tören görevlisi'], ['alay', 'tören yürüyüşü']] },
  atesci: { ad: 'Ateşçiler', tekil: 'ateşçi takımı', plan: ['kara', 'hava'], v: { _: ['atesci-1'] }, kelime: [['âteşbâz', 'fişekçi'], ['şerare', 'kıvılcım']] },
  araba: { ad: 'İpteki araba', tekil: 'at arabası', plan: ['deniz', 'hava'], v: { _: ['araba-1'] }, kelime: [['çarh', 'tekerlek; felek'], ['hüner', 'ustalık']] },
  kosk: { ad: 'Seyir köşkü', tekil: 'seyir köşkü', plan: ['kara', 'deniz'], v: { _: ['kosk-1', 'kosk-2'] }, kelime: [['kasr', 'köşk'], ['temâşâ', 'seyir']] },
  ay: { ad: 'Hilal', tekil: 'hilal', sayisiz: 1, plan: ['hava', 'kara', 'deniz'], v: { _: ['ay-1'] }, kelime: [['hilâl', 'yeni ay'], ['mâh', 'ay']] },
  bayrak: { ad: 'Tören bayrakları', tekil: 'tören bayrağı', plan: ['deniz', 'hava', 'kara'], v: { _: ['bayrak-1', 'bayrak-2', 'bayrak-3'] }, kelime: [['sancak', 'bayrak'], ['alem', 'bayrak tepeliği']] },
};
const SIRA = ['cambaz', 'hokkabaz', 'kocek', 'kayik', 'gemi', 'gosteri', 'araba', 'esnaf', 'padisah', 'vezir', 'cavus', 'kosk', 'cadir', 'at', 'mehter', 'halk', 'hamal', 'ziyafet', 'fil', 'kale', 'ejderha', 'fisek', 'atesci', 'bayrak', 'servi', 'leylek', 'ay'];
// Her planda her tür için mantıklı yerler: [x, ayak hizası y] (0..1)
const YER = {
  deniz: { kayik: [[.24, .6], [.72, .74], [.36, .9], [.82, .95], [.14, .8]], gosteri: [[.5, .66], [.28, .78]], cambaz: [[.3, .48], [.6, .46], [.84, .52]],
    padisah: [[.7, .62], [.32, .68], [.56, .9]], halk: [[.3, .97], [.75, .88]], esnaf: [[.12, .43], [.88, .43], [.5, .43]], mehter: [[.16, .44], [.84, .44]],
    fil: [[.5, .45]], kale: [[.86, .44], [.14, .44]], ejderha: [[.5, .92]], fisek: [[.9, .44], [.08, .44]], bayrak: [[.42, .5], [.62, .42], [.2, .44]],
    gemi: [[.62, .72], [.3, .86]], cadir: [[.2, .44], [.8, .44]], vezir: [[.6, .45], [.4, .45]], hokkabaz: [[.5, .66], [.7, .64]], kocek: [[.5, .64]], at: [[.3, .45]], ziyafet: [[.5, .45]], servi: [[.05, .44], [.95, .44], [.32, .43]], leylek: [[.88, .22], [.12, .24]],
    araba: [[.5, .5], [.3, .52]], kosk: [[.82, .45], [.18, .45]], hamal: [[.15, .44], [.85, .44]], cavus: [[.3, .44], [.7, .44]], atesci: [[.12, .44], [.88, .44]], ay: [[.8, .17], [.2, .15]] },
  kara: { halk: [[.3, .5], [.72, .52]], padisah: [[.5, .5], [.2, .55]], mehter: [[.22, .72], [.78, .74]], esnaf: [[.15, .9], [.42, .94], [.66, .9], [.88, .86]],
    fil: [[.6, .84]], kale: [[.84, .64], [.16, .62]], ejderha: [[.36, .96]], fisek: [[.07, .62], [.93, .68]], cambaz: [[.5, .62], [.3, .64]],
    gosteri: [[.5, .66]], kayik: [[.5, .98]], bayrak: [[.36, .56], [.63, .56], [.5, .58]],
    cadir: [[.5, .44], [.2, .47], [.8, .47]], vezir: [[.62, .56], [.38, .56]], at: [[.3, .82], [.72, .84]], kocek: [[.5, .8], [.34, .82]], hokkabaz: [[.64, .76], [.4, .74]], ziyafet: [[.5, .68], [.28, .72]],
    servi: [[.04, .43], [.96, .43], [.13, .45], [.87, .45]], leylek: [[.85, .3], [.16, .32]], gemi: [[.5, .98]],
    kosk: [[.5, .47], [.21, .48], [.79, .48]], hamal: [[.24, .9], [.72, .92], [.47, .97]], cavus: [[.36, .68], [.66, .7], [.18, .72]], atesci: [[.72, .8], [.3, .82]], araba: [[.5, .9], [.3, .92]], ay: [[.8, .22], [.2, .2]] },
  hava: { fisek: [[.14, .98], [.86, .98]], kale: [[.78, .985], [.22, .985]], halk: [[.5, .99], [.3, .99]], padisah: [[.5, .97]], mehter: [[.3, .98]], esnaf: [[.6, .99], [.4, .99]],
    fil: [[.62, .98]], ejderha: [[.4, .99]], kayik: [[.5, .99]], bayrak: [[.5, .14], [.07, .18], [.93, .18]],
    servi: [[.06, .99], [.94, .99], [.32, .99]], leylek: [[.62, .99]], cadir: [[.5, .99]], kosk: [[.5, .99]], hamal: [[.45, .99], [.56, .99]], cavus: [[.38, .99]], atesci: [[.2, .99], [.8, .99]], araba: [[.5, .99]], ay: [[.8, .24], [.22, .3]], hokkabaz: [[.42, .99]], kocek: [[.58, .99]], vezir: [[.46, .99]], at: [[.36, .99]], ziyafet: [[.5, .99]], gemi: [[.5, .99]] },
};
// Gökteki ipler (hava planı): direkten direğe gerili, sarkık
const IPLER = [[.07, .44, .93, .44, .07], [.07, .64, .93, .62, .045], [.07, .17, .5, .12, .05], [.5, .12, .93, .17, .05]];
const ipY = (r, x) => { const [x0, y0, x1, y1, sag] = IPLER[r], u = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * u + sag * 4 * u * (1 - u); };
const ADIMLAR = [['plan', 'Ana plan'], ['fig', 'Figüranlar'], ['muzik', 'Müzik'], ['vakit', 'Vakit'], ['yorum', 'Minyatürü oku']];
const SON = ADIMLAR.length - 1;

// Nakkaşbaşının siparişi (oyun için yazıldı): dört sipariş, sitedeki dört minyatürün düzenine göre
const SIPARIS = [
  { id: 'halic', soz: 'Haliç’i isterim: gündüz vakti, ipte cambaz, suda kayık, bir de kadırga.', plan: 'deniz', vakit: 'gunduz', fig: ['cambaz', 'kayik', 'gemi'], son: 'Levnî de Haliç sayfasında cambazları kayıkların üstünden geçirir.' },
  { id: 'fil', soz: 'Gece alayını isterim: meydanda fil, yanında fişek, tepede seyirci.', plan: 'kara', vakit: 'gece', fig: ['fil', 'fisek', 'halk'], son: 'Levnî de köşk taşıyan fili fişeklerin arasında yürütür.' },
  { id: 'kale', soz: 'Gökyüzü geniş olsun: gece vakti kale, önünde ejderha, bir ateşçi, kalenin tepesinde leylek.', plan: 'hava', vakit: 'gece', fig: ['kale', 'ejderha', 'atesci', 'leylek'], son: 'Levnî de kalenin tepesine bir leylek kondurur.' },
  { id: 'merdiven', soz: 'Sarayı isterim: gündüz vakti kubbeli köşk, önünde padişah ve vezir.', plan: 'kara', vakit: 'gunduz', fig: ['kosk', 'padisah', 'vezir'], son: 'Levnî de saçı töreninde köşkü sayfanın yarısına yayar.' },
];
// ---------------------------------------------------------------- durum
let S = { plan: null, vakit: null, muzik: null, fig: [], adim: 0 };
try { const k = JSON.parse(localStorage.getItem(KAYIT) || 'null'); if (k && typeof k === 'object') S = Object.assign(S, k); } catch (e) {}
if (!Array.isArray(S.fig)) S.fig = [];
S.fig = S.fig.filter(f => f && VAR[f.v] && FIG[f.t]);
let kayitZaman = 0;
function kaydet() { siparisBak(); clearTimeout(kayitZaman); kayitZaman = setTimeout(() => { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch (e) {} }, 250); }

let kok, tuval, c, L, Lc, G, Gc, zeminOnbellek = null, zeminAnahtar = '';
const RES = {}; let secili = null, aktif = false, raf = 0, sonKare = 0, yuklendi = false;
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
function yukle() {
  const adlar = [...Object.keys(VAR), 'doku-su', 'doku-cimen', 'doku-tepe', 'doku-gece', 'kiyi'];
  let kalan = adlar.length;
  for (const n of adlar) {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { RES[n] = im; if (VAR[n]) Object.defineProperty(VAR[n], 'alfa', { configurable: true, get() { const a = alfaHarita(im); Object.defineProperty(this, 'alfa', { value: a, configurable: true }); return a; } }); if (--kalan === 0) yuklendi = true; if (n.startsWith('doku') || n === 'kiyi' || !kalan) zeminAnahtar = ''; if (!cizBekle) cizBekle = requestAnimationFrame(() => { cizBekle = 0; ciz(); }); });
    im.onerror = () => { if (--kalan === 0) yuklendi = true; };
    im.src = asset(n);
  }
}
function alfaHarita(im) { // tıklama denetimi için küçük alfa haritası
  try {
    const k = 64, sc = k / Math.max(im.naturalWidth, im.naturalHeight), w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc));
    const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'); x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3];
    return { w, h, a };
  } catch (e) { return null; }
}

// ---------------------------------------------------------------- figür yerleşimi
const varyantlar = t => FIG[t].v[S.plan] || FIG[t].v._;
function figurEkle(t) {
  const sayi = S.fig.filter(f => f.t === t).length, vs = varyantlar(t), v = vs[sayi % vs.length];
  const yerler = (YER[S.plan || 'kara'] || {})[t] || [];
  let x, y;
  if (S.plan === 'hava' && VAR[v].ip) { // gökteki iplere yerleştir
    const r = [0, 1, 2, 3][sayi % 4], [x0, , x1] = IPLER[r]; x = x0 + (x1 - x0) * (.3 + ((sayi * .37) % .4)); y = ipY(r, x);
  } else if (yerler.length) {
    // en boş yeri seç: yeni figürün kutusu mevcut figürlerin kutularıyla en az çakışan yer
    let en = Infinity;
    const kutular = S.fig.map(kutu);
    for (const [px, py] of yerler) {
      const b = kutu({ v, x: px, y: py, s: 1, f: 0 }); let ort = 0, d = 9;
      for (const k of kutular) { const ox = Math.max(0, Math.min(b.x + b.w, k.x + k.w) - Math.max(b.x, k.x)), oy = Math.max(0, Math.min(b.y + b.h, k.y + k.h) - Math.max(b.y, k.y)); ort += ox * oy / Math.min(b.w * b.h, k.w * k.h); }
      for (const f of S.fig) d = Math.min(d, Math.hypot(f.x - px, (f.y - py) * 1.6));
      const puan = ort - d * .05;
      if (puan < en) { en = puan; x = px; y = py; }
    }
    if (en > .5) { x += (Math.random() - .5) * .18; y += (Math.random() - .5) * .05; }
  } else { x = .15 + Math.random() * .7; y = .55 + Math.random() * .4; }
  const f = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e4), t, v, x: sinir(x, .03, .97), y: sinir(y, .08, 1), s: 1, f: 0, p: Math.random() * 6.28 };
  if (t === 'bayrak' && S.plan !== 'hava') f.f = x > .5 ? 1 : 0;
  if (t === 'leylek') { const k = S.fig.filter(g => g.t === 'kale')[sayi]; if (k) { const b = kutu(k); f.x = (b.x + b.w * .5) / W; let ust = .04; const A = VAR[k.v].alfa; if (A) { const cx = Math.floor(A.w / 2); for (let r = 0; r < A.h; r++) { let on = 0; for (let c = Math.max(0, cx - 2); c <= Math.min(A.w - 1, cx + 2); c++) on = Math.max(on, A.a[r * A.w + c]); if (on > 120) { ust = r / A.h; break; } } } f.y = sinir((b.y + b.h * ust) / H + .035, .08, 1); } }
  S.fig.push(f); secili = f.id; kaydet();
  return f;
}
const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
function kutu(f) { // tuvaldeki dikdörtgen (döndürmesiz)
  const V = VAR[f.v], im = RES[f.v]; const h = V.h * f.s * H, ar = im ? im.naturalWidth / im.naturalHeight : 1, w = h * ar;
  if (V.bayrak) { const ph = h * 2.6 + 12, sag = (V.bayrak === 'l') !== !!f.f; return { x: f.x * W - (sag ? 8 : w + 4), y: f.y * H - ph, w: w + 12, h: ph }; }
  return { x: f.x * W - w / 2, y: f.y * H - h, w, h };
}
function isabet(px, py) {
  const sirali = S.fig.slice().sort((a, b) => a.y - b.y);
  for (let i = sirali.length - 1; i >= 0; i--) {
    const f = sirali[i], b = kutu(f);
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
  yildizlar = Array.from({ length: 150 }, () => ({ x: r() * W, y: r() * H * .9, r: r() < .12 ? 2.5 + r() * 2 : .6 + r() * 1.1, p: r() * 6.28, h: r() * 1.5 + .6, altin: r() < .25 }));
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
    x.fillStyle = '#16141f'; x.fillRect(0, 0, W, H);
    const im = RES['doku-gece'];
    if (im) { // minyatürdeki gece göğü (fil, 101a): üst bant; altı yumuşakça koyulaşır
      const sc = W / im.naturalWidth * 1.1, hh = im.naturalHeight * sc;
      x.save(); x.globalAlpha = .95; x.drawImage(im, -W * .05, 0, im.naturalWidth * sc, hh);
      const f = x.createLinearGradient(0, hh * .55, 0, hh); f.addColorStop(0, 'rgba(22,20,31,0)'); f.addColorStop(1, 'rgba(22,20,31,1)');
      x.globalAlpha = 1; x.fillStyle = f; x.fillRect(0, hh * .55, W, hh * .45 + 2); x.restore();
      const a = x.createLinearGradient(0, hh, 0, H); a.addColorStop(0, '#16141f'); a.addColorStop(1, '#1d2540'); x.fillStyle = a; x.fillRect(0, hh, W, H - hh);
    }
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
function desen(x, im, sc) { const p = x.createPattern(im, 'repeat'); if (p && p.setTransform && window.DOMMatrix) p.setTransform(new DOMMatrix().scale(sc)); return p; }
function zemin() { // plana göre sabit zemin katmanı (önbellek)
  const ana = S.plan + ':' + yuklendi + ':' + Object.keys(RES).length;
  if (zeminOnbellek && zeminAnahtar === ana) return zeminOnbellek;
  zeminAnahtar = ana;
  const k = zeminOnbellek || document.createElement('canvas'); k.width = W; k.height = H;
  const x = k.getContext('2d'); x.clearRect(0, 0, W, H);
  const r = tohum(23);
  if (S.plan === 'deniz') {
    const su = RES['doku-su'], kiyi = RES['kiyi'];
    x.fillStyle = su ? desen(x, su, 1.3) : '#8fc9b0'; x.fillRect(0, H * .32, W, H * .68);
    if (kiyi) { const hh = H * .31, sc = hh / kiyi.naturalHeight, ww = kiyi.naturalWidth * sc; for (let xx = -60; xx < W; xx += ww - 1) x.drawImage(kiyi, xx, H * .035, ww, hh); }
    x.strokeStyle = 'rgba(40,70,60,.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, H * .343); x.lineTo(W, H * .343); x.stroke();
  } else if (S.plan === 'kara') {
    const tepe = RES['doku-tepe'], cimen = RES['doku-cimen'];
    // uzak tepe
    x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .36);
    for (let i = 0; i <= 12; i++) x.quadraticCurveTo(W * (i - .5) / 12, H * (.28 + .05 * Math.sin(i * 1.7)), W * i / 12, H * (.33 + .03 * Math.cos(i * 1.3)));
    x.lineTo(W, H); x.closePath(); x.fillStyle = tepe ? desen(x, tepe, 1.6) : '#4e5746'; x.fill();
    x.fillStyle = 'rgba(122,150,82,.42)'; x.fill();
    x.strokeStyle = 'rgba(25,30,20,.5)'; x.lineWidth = 2; x.stroke();
    for (let i = 0; i < 16; i++) { const sx = r() * W, sy = H * (.31 + .04 * Math.sin(sx / W * 12)); servi(x, sx, sy + 4, 18 + r() * 14, 70 + r() * 60); }
    // yakın çimen
    x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .45);
    for (let i = 0; i <= 6; i++) x.quadraticCurveTo(W * (i - .5) / 6, H * (.39 + .025 * Math.sin(i * 2.1)), W * i / 6, H * (.43 + .015 * Math.cos(i)));
    x.lineTo(W, H); x.closePath(); x.fillStyle = cimen ? desen(x, cimen, 1.4) : '#cfe0a8'; x.fill();
    x.strokeStyle = 'rgba(80,95,45,.6)'; x.lineWidth = 2.4; x.stroke();
    for (let i = 0; i < 110; i++) tutam(x, r() * W, H * (.47 + r() * .53), 6 + r() * 9, r);
  } else if (S.plan === 'hava') {
    const tepe = RES['doku-tepe'];
    x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .88);
    for (let i = 0; i <= 8; i++) x.quadraticCurveTo(W * (i - .5) / 8, H * (.82 + .02 * Math.sin(i * 2.3)), W * i / 8, H * (.86 + .01 * Math.cos(i)));
    x.lineTo(W, H); x.closePath(); x.fillStyle = tepe ? desen(x, tepe, 1.4) : '#4e5746'; x.fill();
    x.strokeStyle = 'rgba(25,30,20,.6)'; x.lineWidth = 2; x.stroke();
    for (let i = 0; i < 10; i++) { const sx = r() * W; servi(x, sx, H * (.86 + .01 * Math.sin(sx)), 14 + r() * 10, 50 + r() * 40); }
    for (let i = 0; i < 30; i++) tutam(x, r() * W, H * (.88 + r() * .12), 5 + r() * 6, r, 'rgba(160,140,70,.6)');
  }
  zeminOnbellek = k; return k;
}
function servi(x, cx, by, w, h) {
  x.save(); x.fillStyle = '#2d4a2f'; x.strokeStyle = 'rgba(15,30,18,.8)'; x.lineWidth = 1.2;
  x.beginPath(); x.moveTo(cx, by - h); x.bezierCurveTo(cx + w * .75, by - h * .6, cx + w * .55, by - h * .1, cx + w * .2, by);
  x.lineTo(cx - w * .2, by); x.bezierCurveTo(cx - w * .55, by - h * .1, cx - w * .75, by - h * .6, cx, by - h); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(120,160,90,.45)'; x.beginPath(); x.moveTo(cx, by - h * .9); x.quadraticCurveTo(cx + w * .3, by - h * .5, cx + w * .1, by - 4); x.stroke();
  x.restore();
}
function tutam(x, cx, cy, s, r, renk) {
  x.strokeStyle = renk || (r() < .5 ? 'rgba(96,120,50,.75)' : 'rgba(140,120,60,.6)'); x.lineWidth = 1.3; x.beginPath();
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .28; x.moveTo(cx, cy); x.quadraticCurveTo(cx + Math.cos(a) * s * .4, cy + Math.sin(a) * s * .6, cx + Math.cos(a) * s, cy + Math.sin(a) * s); }
  x.stroke();
}
function dalgalar(x, t) { // Haliç suyunun kıvrık çizgileri; yavaşça kayar
  const k = azHareket() ? 0 : t;
  x.save(); x.lineWidth = 1.6;
  for (let row = 0, y = H * .37; y < H + 20; row++, y += 30 + row * 1.5) {
    const ad = 64 + row * 3, kay = ((k * (8 + row) * (row % 2 ? 1 : -1)) % ad + ad) % ad;
    x.strokeStyle = row % 3 === 0 ? 'rgba(255,255,245,.38)' : 'rgba(40,110,100,.28)';
    x.beginPath();
    for (let xx = -ad + kay + (row % 2) * ad / 2; xx < W + ad; xx += ad) { x.moveTo(xx, y); x.quadraticCurveTo(xx + ad * .18, y - 5, xx + ad * .36, y); }
    x.stroke();
  }
  x.restore();
}
function iplerVeDirekler(x) { // hava planı: direkler ve aralarına gerili cambaz ipleri
  x.save();
  for (const [dx, ust] of [[.07, .15], [.5, .1], [.93, .15]]) {
    x.strokeStyle = '#4a3320'; x.lineWidth = 7; x.beginPath(); x.moveTo(W * dx, H * .9); x.lineTo(W * dx, H * ust); x.stroke();
    x.strokeStyle = 'rgba(232,207,134,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(W * dx - 2, H * .9); x.lineTo(W * dx - 2, H * ust); x.stroke();
    x.fillStyle = '#c9a24a'; x.beginPath(); x.arc(W * dx, H * ust - 8, 8, 0, 7); x.fill();
    x.beginPath(); x.moveTo(W * dx, H * ust - 30); x.lineTo(W * dx + 5, H * ust - 14); x.lineTo(W * dx - 5, H * ust - 14); x.fill();
  }
  x.strokeStyle = S.vakit === 'gece' ? 'rgba(232,207,134,.95)' : 'rgba(60,38,20,.9)'; x.lineWidth = 2.2;
  for (let r = 0; r < IPLER.length; r++) { const [x0, , x1] = IPLER[r]; x.beginPath(); for (let i = 0; i <= 30; i++) { const xx = x0 + (x1 - x0) * i / 30; x.lineTo(xx * W, ipY(r, xx) * H); } x.stroke(); }
  x.restore();
}
function tekIp(x, f) { // deniz ve karada her cambaz kendi ipini getirir
  const cx = f.x * W, cy = f.y * H, yay = W * .26 * Math.max(.6, f.s);
  const g = x.createLinearGradient(cx - yay, 0, cx + yay, 0);
  const ip = S.vakit === 'gece' ? '232,207,134' : '60,38,20';
  g.addColorStop(0, `rgba(${ip},0)`); g.addColorStop(.15, `rgba(${ip},.9)`); g.addColorStop(.85, `rgba(${ip},.9)`); g.addColorStop(1, `rgba(${ip},0)`);
  x.strokeStyle = g; x.lineWidth = 2.2; x.beginPath(); x.moveTo(cx - yay, cy - H * .02); x.quadraticCurveTo(cx, cy + H * .02, cx + yay, cy - H * .02); x.stroke();
}

// ---------------------------------------------------------------- çizim: figürler
function cizFigur(x, f, t) {
  const im = RES[f.v]; if (!im) return;
  const V = VAR[f.v], h = V.h * f.s * H, w = h * im.naturalWidth / im.naturalHeight;
  const hareket = !azHareket();
  if (V.ip && !(S.plan === 'hava' && ipteMi(f))) tekIp(x, f);
  x.save(); x.translate(f.x * W, f.y * H);
  if (V.yuzer && S.plan === 'deniz' && hareket) { x.translate(0, Math.sin(t * 1.3 + f.p) * 3.5 * f.s); x.rotate(Math.sin(t * 1.05 + f.p) * .016); }
  if (V.bayrak) { bayrakCiz(x, f, im, w, h, t, hareket); x.restore(); return; }
  if (f.f) x.scale(-1, 1);
  x.drawImage(im, -w / 2, -h, w, h);
  if (V.yuzer && S.plan === 'deniz') { // su çizgisi
    x.strokeStyle = 'rgba(255,255,245,.5)'; x.lineWidth = 1.6; x.beginPath();
    for (let i = -2; i <= 2; i++) { const xx = i * w * .18; x.moveTo(xx - w * .07, 3); x.quadraticCurveTo(xx, -2, xx + w * .07, 3); }
    x.stroke();
  }
  x.restore();
}
function ipteMi(f) { for (let r = 0; r < IPLER.length; r++) { const [x0, , x1] = IPLER[r]; if (f.x >= x0 && f.x <= x1 && Math.abs(ipY(r, f.x) - f.y) < .035) return true; } return false; }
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
  if (!gece && !kaynak.length) return;
  if (t < sonrakiFisek) return;
  sonrakiFisek = t + (kaynak.length ? (gece ? 1.4 : 2.6) : 3) + Math.random() * (gece ? 2.4 : 3.5);
  const [sx, sy] = kaynak.length ? kaynak[Math.floor(Math.random() * kaynak.length)] : [W * (.1 + Math.random() * .8), H * (S.plan === 'hava' ? .86 : S.plan === 'deniz' ? .34 : .45)];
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
  if (S.vakit !== 'gece' && !S.fig.some(f => VAR[f.v].fisek)) return;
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
  const ufuk = S.plan === 'deniz' ? H * .2 : S.plan === 'kara' ? H * .42 : H * .88;
  const zk = 1;
  cizGok(c, t, ufuk); c.globalAlpha = 1;
  Lc.clearRect(0, 0, W, H);
  Lc.globalAlpha = zk; Lc.drawImage(zemin(), 0, 0); Lc.globalAlpha = 1;
  if (S.plan === 'deniz') dalgalar(Lc, t);
  if (S.vakit === 'gece') { // gecede yalnız gök ve deniz kararır; kıyı ve figürler kendi renginde kalır
    c.drawImage(L, 0, 0);
    if (S.plan === 'deniz') { const g = tonla(L); c.save(); c.beginPath(); c.rect(0, H * .335, W, H); c.clip(); c.drawImage(g, 0, 0); c.restore(); }
    Lc.clearRect(0, 0, W, H);
  }
  if (S.plan === 'hava') iplerVeDirekler(Lc);
  const sirali = S.fig.slice().sort((a, b) => a.y - b.y);
  for (const f of sirali) cizFigur(Lc, f, t);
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
  c.font = '400 30px "Alegreya Sans", sans-serif'; c.fillStyle = 'rgba(29,23,18,.5)'; c.fillText('Sahneni anlat ya da bir zemin seç.', W / 2, H / 2 + 44);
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
    if (kiskac && isaretler.size === 2) { const [a, b] = [...isaretler.values()]; const f = S.fig.find(f => f.id === secili); if (f) { f.s = sinir(kiskac.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(10, kiskac.d), .35, 2.6); ciz(); } return; }
    if (!surukle) return;
    const f = S.fig.find(f => f.id === surukle.id); if (!f) return;
    const [px, py] = tuvalNoktasi(e); f.x = sinir((px - surukle.dx) / W, .02, .98); f.y = sinir((py - surukle.dy) / H, .06, 1.02); surukle.oynadi = true;
    tuval.style.cursor = 'grabbing'; if (!raf) ciz();
  });
  const birak = e => {
    isaretler.delete(e.pointerId); if (isaretler.size < 2) kiskac = null;
    if (surukle && surukle.oynadi) { const f = S.fig.find(f => f.id === surukle.id); if (f && S.plan === 'hava' && VAR[f.v].ip) ipeOturt(f); kaydet(); }
    if (surukle) kaydet(); surukle = null; tuval.style.cursor = 'default'; ciz();
  };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
  tuval.addEventListener('wheel', e => {
    if (S.adim >= 4 || !S.plan) return;
    const [px, py] = tuvalNoktasi(e), f = isabet(px, py); if (!f) return;
    e.preventDefault(); secili = f.id; f.s = sinir(f.s * (e.deltaY < 0 ? 1.08 : 1 / 1.08), .35, 2.6); kaydet(); seciliGuncelle(); ciz();
  }, { passive: false });
  tuval.addEventListener('keydown', e => {
    const f = S.fig.find(f => f.id === secili); if (!f || S.adim >= 4) return;
    const k = e.key, adim = e.shiftKey ? .05 : .012; let ok = true;
    if (k === 'ArrowLeft') f.x = sinir(f.x - adim, .02, .98); else if (k === 'ArrowRight') f.x = sinir(f.x + adim, .02, .98);
    else if (k === 'ArrowUp') f.y = sinir(f.y - adim, .06, 1.02); else if (k === 'ArrowDown') f.y = sinir(f.y + adim, .06, 1.02);
    else if (k === '+' || k === '=') f.s = sinir(f.s * 1.1, .35, 2.6); else if (k === '-') f.s = sinir(f.s / 1.1, .35, 2.6);
    else if (k === 'Delete' || k === 'Backspace') { cikar(f.id); } else if (k === 'f' || k === 'F') f.f = f.f ? 0 : 1;
    else if (k === 'Escape') { secili = null; seciliGuncelle(); } else ok = false;
    if (ok) { e.preventDefault(); kaydet(); ciz(); }
  });
}
function ipeOturt(f) {
  let en = null, ed = .06;
  for (let r = 0; r < IPLER.length; r++) { const [x0, , x1] = IPLER[r]; if (f.x < x0 || f.x > x1) continue; const d = Math.abs(ipY(r, f.x) - f.y); if (d < ed) { ed = d; en = r; } }
  if (en != null) f.y = ipY(en, f.x);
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
    el('h4', { class: 'at-grup-ad at-yakisan-ad' }), el('div', { class: 'at-figler at-yakisan' }),
    el('h4', { class: 'at-grup-ad', text: 'Başka sahnelerden' }), el('div', { class: 'at-figler at-diger' }),
    el('div', { class: 'at-sahnedekiler' }, el('h4', { class: 'at-grup-ad', text: 'Sahnedekiler' }), el('ul', { class: 'at-liste' }),
      el('button', { type: 'button', class: 'at-ufak', 'data-is': 'temizle-sahne', onclick: () => { S.fig = []; secili = null; kaydet(); figurPaneliGuncelle(); seciliGuncelle(); ciz(); audio.sfx('sayfa'); } }, 'Sahneyi boşalt')));
  const p3 = el('section', { class: 'at-adim', 'data-adim': '2', 'aria-labelledby': 'at-b2' },
    el('h3', { id: 'at-b2', text: 'Müzik' }), el('p', { class: 'at-yon', text: 'Seçtiğin ezgi hemen çalar.' }),
    el('div', { class: 'at-muzikler' }, ...Object.entries(MUZIK).map(([k, m]) => el('button', { type: 'button', class: 'at-muzik', 'data-muzik': k, 'aria-pressed': 'false', onclick: () => muzikSec(k) },
      el('span', { class: 'at-muzik-ad', text: m.ad }), el('span', { class: 'at-muzik-not', text: m.not })))));
  const p4 = el('section', { class: 'at-adim', 'data-adim': '3', 'aria-labelledby': 'at-b3' },
    el('h3', { id: 'at-b3', text: 'Vakit' }), el('p', { class: 'at-yon', text: 'Gece fişek getirir.' }),
    el('div', { class: 'at-vakitler' }, ...Object.entries(VAKIT).map(([k, v]) => el('button', { type: 'button', class: 'at-vakit at-vakit-' + k, 'data-vakit': k, 'aria-pressed': 'false', onclick: () => vakitSec(k) },
      el('span', { class: 'at-vakit-gok', 'aria-hidden': 'true' }), el('span', { text: v.ad })))));
  const p6 = el('section', { class: 'at-adim at-yorum', 'data-adim': '4', 'aria-labelledby': 'at-b4' },
    el('h3', { id: 'at-b4', text: 'Minyatürünü oku' }),
    el('p', { class: 'at-yon', text: 'Bir nakkaş gözüyle: düzen, renk, ses ve motifler.' }),
    el('div', { class: 'at-yorum-ic', 'aria-live': 'polite' }),
    el('div', { class: 'at-pano' }, el('button', { type: 'button', class: 'at-ana', onclick: () => panoyaKopyala() }, 'Sahneyi panoya kopyala'), el('p', { class: 'at-pano-not', 'aria-live': 'polite' })));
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

function figurDugmesi(t) {
  const F = FIG[t];
  const say = el('span', { class: 'at-say', 'aria-hidden': 'true' });
  const b = el('button', { type: 'button', class: 'at-fig', 'data-fig': t, onclick: () => { if (!S.plan) return; figurEkle(t); audio.sfx('tik', { pan: Math.random() - .5 }); figurPaneliGuncelle(); seciliGuncelle(); ciz(); } },
    el('img', { src: asset(F.v._[0]), alt: '', loading: 'lazy', decoding: 'async' }), el('span', { class: 'at-fig-ad', text: F.ad }), say);
  const eksi = el('button', { type: 'button', class: 'at-eksi', 'data-eksi': t, 'aria-label': F.ad + ': sonuncuyu çıkar', onclick: () => { const son = S.fig.filter(f => f.t === t).pop(); if (son) { cikar(son.id); audio.sfx('tik', { gain: .08 }); } } }, '−');
  return el('div', { class: 'at-fig-kutu' }, b, eksi);
}
function figurPaneliGuncelle() {
  const yak = $('.at-yakisan'), dig = $('.at-diger'); if (!yak) return;
  const plan = S.plan || 'kara';
  $('.at-yakisan-ad').textContent = S.plan ? PLAN[plan].yer + ' sahnesine yakışanlar' : 'Önce ana planı seç';
  const kutular = {}; $$('.at-fig-kutu').forEach(k => kutular[k.querySelector('.at-fig').dataset.fig] = k);
  for (const t of SIRA) { const k = kutular[t] || figurDugmesi(t); (FIG[t].plan.includes(plan) ? yak : dig).append(k); }
  for (const t of SIRA) {
    const n = S.fig.filter(f => f.t === t).length, k = $(`.at-fig[data-fig="${t}"]`);
    k.setAttribute('aria-pressed', n ? 'true' : 'false'); k.querySelector('.at-say').textContent = n ? String(n) : '';
    k.setAttribute('aria-label', FIG[t].ad + (n ? `, sahnede ${n}` : '') + ': bir tane ekle');
    k.disabled = !S.plan; $(`.at-eksi[data-eksi="${t}"]`).hidden = !n;
  }
  const ul = $('.at-liste'); ul.textContent = '';
  const sayac = {};
  S.fig.forEach(f => {
    sayac[f.t] = (sayac[f.t] || 0) + 1; const tek = FIG[f.t].tekil, ad = tek[0].toLocaleUpperCase('tr') + tek.slice(1) + (S.fig.filter(g => g.t === f.t).length > 1 ? ' ' + sayac[f.t] : '');
    ul.append(el('li', {}, el('button', { type: 'button', class: 'at-liste-ogesi' + (f.id === secili ? ' secik' : ''), 'aria-pressed': f.id === secili ? 'true' : 'false', onclick: () => { secili = f.id; seciliGuncelle(); ciz(); tuval.focus({ preventScroll: true }); } }, ad)));
  });
  $('.at-sahnedekiler').hidden = !S.fig.length;
}
function seciliGuncelle() {
  const kutu = $('.at-secili'), f = S.fig.find(f => f.id === secili);
  if (!f || S.adim >= 4) { kutu.hidden = true; } else { kutu.hidden = false; $('.at-secili-ad').textContent = 'Seçili: ' + FIG[f.t].tekil; }
  $$('.at-liste-ogesi').forEach((b, i) => { const on = S.fig[i] && S.fig[i].id === secili; b.classList.toggle('secik', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
}
function seciliIs(is) {
  const f = S.fig.find(f => f.id === secili); if (!f) return;
  if (is === 'kucult') f.s = sinir(f.s / 1.12, .35, 2.6); else if (is === 'buyut') f.s = sinir(f.s * 1.12, .35, 2.6);
  else if (is === 'aynala') f.f = f.f ? 0 : 1; else if (is === 'cikar') { cikar(f.id); audio.sfx('tik', { gain: .08 }); return; }
  audio.sfx('tik', { gain: .08 }); kaydet(); ciz();
}

function planSec(k) {
  const ilk = S.plan !== k; S.plan = k; zeminAnahtar = '';
  if (ilk) { // planı değişen ip cambazlarını yeni plana göre oturt
    for (const f of S.fig) if (k === 'hava' && VAR[f.v].ip) { f.y = Math.min(f.y, .7); ipeOturt(f); }
    audio.sfx(k === 'deniz' ? 'su' : 'sayfa', { gain: .22 });
  }
  audio.sfx('tik'); kaydet(); arayuzGuncelle(); ciz();
}
function muzikSec(k) { S.muzik = k; audio.music(k); audio.sfx('tik'); kaydet(); arayuzGuncelle(); }
function vakitSec(k) { S.vakit = k; sonrakiFisek = 0; audio.sfx('tik'); if (k === 'gece') audio.sfx('su', { gain: .04 }); kaydet(); arayuzGuncelle(); ciz(); }
function ileri() {
  if (S.adim === 0 && !S.plan) { ipucu('Önce sahneni anlat ya da bir zemin seç.'); return; }
  if (S.adim === 3 && !S.vakit) S.vakit = 'gunduz';
  if (S.adim === 2 && !S.muzik) { S.muzik = 'fasil'; }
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
  if (!S.plan) return 'Sahneni anlat ya da bir zemin seç.';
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
  yorumKur(kap, { S, FIG, W, H, kutu, alan: f => { const b = kutu(f); return b.w * b.h; }, ust: f => kutu(f).y, gorsel: v => asset(v) })
    .then(liste => { if (liste && liste.length) dispatchEvent(new CustomEvent('ni:kaynak', { detail: liste })); })
    .catch(() => { kap.textContent = 'Yorum verisi yüklenemedi; sayfayı yenileyip tekrar dene.'; });
}
async function panoyaKopyala() {
  const not = $('.at-pano-not');
  const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d');
  ciz(); x.drawImage(tuval, 0, 0);
  const blob = new Promise(res => k.toBlob(b => res(b), 'image/png'));
  try {
    if (!navigator.clipboard || !window.ClipboardItem) throw new Error('yok');
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    not.textContent = 'Sahnen panoya kopyalandı; bir belgeye ya da mesaja yapıştırabilirsin.';
    audio.sfx('ding');
  } catch (e) {
    not.textContent = 'Bu tarayıcı görseli panoya almadı. Sahneyi saklamak için ekran görüntüsü alabilirsin; sahnen burada kayıtlı kalır.';
  }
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
  try { aktif = true; zaman0 = performance.now() / 1000 - sonT; audio.music(S.muzik || 'fasil'); baslat(); } catch (e) { console.warn('atolye enter', e); }
}
export function leave() {
  try { aktif = false; durdur(); roket = []; parcacik = []; isik = []; } catch (e) {}
}
// Test için: sahne durumunu dışarıdan kurmak (kabuk kullanmaz)
export const _test = {
  kur(o) { Object.assign(S, o); if (o.fig) S.fig = []; zeminAnahtar = ''; if (o.figler) for (const t of o.figler) figurEkle(t); secili = null; arayuzGuncelle(); ciz(); },
  durum: () => JSON.parse(JSON.stringify(S)),
};
