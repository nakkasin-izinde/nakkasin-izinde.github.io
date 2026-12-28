// Nakkaşın İzinde — 5. bölüm: yazarak sahne kurma.
// Kullanıcının Türkçe betimlemesini (ör. "Gece Haliç'te iki kayık, solda büyük bir kadırga, gökte fişekler")
// plan, vakit, müzik ve figüran listesine çevirir. Ağ yok, yapay zekâ yok: kelime kökleri ve basit kurallar.

const ASCII = { 'ş': 's', 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u', 'İ': 'i', 'ê': 'e', 'ô': 'o' };
export const sade = s => s.toLocaleLowerCase('tr').replace(/[şçğıöüâîûêô]/g, h => ASCII[h] || h).replace(/[’'`´‘]/g, ' ');

// Tür → kökler. "=" ile başlayan kök tam kelime ister (ör. "at" fiilini, "film"i yakalamasın diye).
const KOK = {
  cambaz: ['cambaz', 'resenbaz', 'akrobat', 'ipte yuru'],
  hokkabaz: ['hokkabaz', 'sihirbaz', 'jongl', 'gozbagci', 'hilebaz'],
  kocek: ['kocek', 'dansc', 'dans ed', 'rakkas', 'raks', 'cengi', 'cingene'],
  kayik: ['kayik', 'kayig', 'sandal', 'tekne', 'filika', 'pereme', 'kurek'],
  gemi: ['gemi', 'kadirga', 'yelkenli', 'kalyon', 'gali'],
  gosteri: ['gosteri', 'temasa', 'oyun'],
  esnaf: ['esnaf', 'zanaat', 'lonca', 'usta', 'cirak', 'tuccar', 'pazar'],
  padisah: ['padisah', 'sultan', 'hunkar', 'sehriyar', 'hukumdar', '=kral', 'kralic', 'ahmed', 'ahmet'],
  vezir: ['vezir', 'sadrazam', 'pasa', 'ibrahim'],
  cadir: ['cadir', 'otag', 'hayme'],
  at: ['=at', '=atlar', '=atli', '=atlilar', '=ati', '=atin', '=atlari', 'semend', 'suvari', '=esb'],
  mehter: ['mehter', 'davul', 'zurna', 'nakkare', 'calgici', 'muzisyen', 'kos takimi', 'nevbet'],
  halk: ['halk', 'seyirci', 'kalabalik', 'insanlar', '=insan', 'ahali', 'izleyici', 'cocuk', 'kadin', 'erkek'],
  ziyafet: ['ziyafet', 'sofra', 'yemek', 'solen', 'simat', 'helva', 'sekerleme', 'tepsi'],
  fil: ['=fil', '=filler', '=fili', '=filin', '=file', '=filde', '=fille', 'pil '],
  kale: ['=kale', '=kaleler', '=kaleyi', '=kalenin', '=kalesi', '=kalede', '=kaleye', 'hisar', 'burc', 'kal a'],
  ejderha: ['ejder', 'ejdarha', 'ejderha', 'canavar', 'yilan'],
  fisek: ['fisek', 'havai', 'roket', 'serare', 'kivilcim', '=ates', '=atesler', '=atesi', 'cark'],
  bayrak: ['bayrak', 'sancak', 'flama', 'alem', 'tug'],
  servi: ['servi', 'selvi', 'agac', 'serv'],
  leylek: ['leylek', '=kus', '=kuslar', '=kusu', 'laklak'],
  hamal: ['hamal', 'cuval', 'yuk tas', 'tasiyan', 'hammal', 'torba'],
  cavus: ['cavus', 'muhafiz', 'asker', 'yeniceri', 'bekci', 'gorevli', 'sipahi'],
  atesci: ['atesci', 'atesbaz', 'fitil', 'fisekci'],
  araba: ['araba', 'kupa', 'faytonu', 'fayton', 'kocu'],
  kosk: ['kosk', 'saray', 'kasr', 'balkon', 'seyir yeri'],
  ay: ['=ay', '=aya', '=ayi', '=ayin', 'hilal', 'mehtap', '=mah', 'dolunay'],
};
// Daha uzun ve özel kökler önce denenir (ör. "ateşçi" "ateş"ten, "at arabası" "at"tan önce).
const KOKLER = Object.entries(KOK).flatMap(([t, ks]) => ks.map(k => ({ t, tam: k[0] === '=', k: k[0] === '=' ? k.slice(1) : k })))
  .sort((a, b) => b.k.length - a.k.length);

const PLAN_K = {
  deniz: ['halic', 'deniz', 'derya', '=su', '=suda', '=suyun', '=suya', 'kiyi', 'bogaz', 'liman', 'iskele', 'dalga', 'bahr'],
  kara: ['meydan', '=kara', 'karada', 'bahce', 'cayir', 'tepe', 'ova', 'sokak', 'cimen', 'kir ', 'okmeydan', 'sahra'],
  hava: ['gokyuzu', '=gok', '=gokte', '=goge', '=gogun', '=hava', '=havada', '=havaya', 'sipihr', 'felek'],
};
const VAKIT_K = {
  sabah: ['sabah', 'safak', 'seher', 'tan vakt', 'gun dog'],
  gunduz: ['gunduz', 'ogle', 'gunes', 'aydinlik'],
  aksam: ['aksam', 'gun bat', 'gurub', 'ikindi', 'alacakaranlik'],
  gece: ['gece', 'karanlik', 'yildiz', 'mehtap', 'gece yarisi', '=seb'],
};
const MUZIK_K = {
  'o-giris': ['orkestra'],
  'o-minyatur': ['senlik ezgi', '=saz', '=sazi', 'saz sesi', 'baglama'],
  mehter: ['oynak', 'mehter', 'davul', 'zurna', 'kos ', 'nakkare'],
  girizgah: ['=ney', '=neyi', 'ney tak', 'ney sesi', 'taksim'],
  mesk: ['mesk', 'fasil', '=def', 'bendir', 'rebap'],
  kanun: ['kanun'],
  plak: ['plak', 'huseyni', '=ud', '=udu', 'kemence'],
  halic: ['su sesi', 'kurek sesi', 'dalga sesi'],
  gece: ['tanbur', 'gece muzig'],
  sessiz: ['sessiz', 'sukut', 'muziksiz', 'sus'],
};
const SAYI = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, birkac: 3, cok: 4, coklu: 4, suru: 4, bircok: 4, kalabalik: 4, cift: 2, tek: 1 };
const BUYUK = ['buyuk', 'kocaman', 'dev', 'iri', 'heybetli', 'genis', 'uzun'];
const KUCUK = ['kucuk', 'ufak', 'minik', 'ufacik', 'kucucuk', 'cufcuk'];
const KONUM = [
  ['sol', ['solda', 'sola', '=sol', 'soldan', 'solunda', 'sol yan']],
  ['sag', ['sagda', 'saga', '=sag', 'sagdan', 'saginda', 'sag yan']],
  ['orta', ['ortada', 'ortaya', 'orta', 'merkez']],
  ['ust', ['ustte', 'yukarida', 'yukari', '=ust', 'tepede', 'gokte', 'havada', 'ustunde', 'arkada', 'uzakta', 'geride']],
  ['alt', ['altta', 'asagida', 'asagi', '=alt', 'onde', 'onunde', 'yakinda', 'en onde']],
];

const kelimeleri = s => s.split(/[^a-z0-9]+/).filter(Boolean);
function eslesir(kelimeler, metin, kok) { // kok "=x" ise tam kelime, değilse kelime başı
  if (kok[0] === '=') return kelimeler.includes(kok.slice(1));
  if (kok.includes(' ')) return (' ' + metin + ' ').includes(kok.endsWith(' ') ? ' ' + kok : kok);
  return kelimeler.some(w => w.startsWith(kok));
}
function ilkBulunan(tablo, kelimeler, metin) {
  let en = null, enYer = Infinity;
  for (const [ad, ks] of Object.entries(tablo)) for (const k of ks) if (eslesir(kelimeler, metin, k)) {
    const kk = k.replace(/^=/, '').trim(), yer = metin.indexOf(kk); if (yer < enYer) { enYer = yer; en = ad; }
  }
  return en;
}

// Ana çözümleyici. FIG: atölyenin figür tablosu (planlara uygunluk için).
export function cozumle(metin, FIG) {
  const ham = sade(metin || '');
  const tum = kelimeleri(ham);
  const sonuc = { plan: null, vakit: null, muzik: null, fig: [], bos: !tum.length };
  if (!tum.length) return sonuc;

  // Vakit ve müzik: metnin tamamından
  sonuc.vakit = ilkBulunan(VAKIT_K, tum, ' ' + ham + ' ');
  sonuc.muzik = ilkBulunan(MUZIK_K, tum, ' ' + ham + ' ');

  // Cümle parçaları: konum ve boy sözü yalnızca kendi parçasındaki figürlere uyar
  const parcalar = ham.split(/[,.;:!?\n]+|\bve\b|\bile\b|\bama\b/).map(p => p.trim()).filter(Boolean);
  const say = new Map();
  for (const p of parcalar) {
    const ks = kelimeleri(p); if (!ks.length) continue;
    const konum = (KONUM.find(([, a]) => a.some(k => eslesir(ks, ' ' + p + ' ', k))) || [null])[0];
    const buParca = new Set();
    for (let i = 0; i < ks.length; i++) {
      const w = ks[i];
      // "at arabası": "at"ı atla
      if (w === 'at' && ks[i + 1] && ks[i + 1].startsWith('araba')) continue;
      let bulunan = null;
      for (const { t, tam, k } of KOKLER) {
        if (k.includes(' ')) { const iki = w + ' ' + (ks[i + 1] || ''); if (iki.startsWith(k.trim())) { bulunan = t; break; } continue; }
        if (tam ? w === k : w.startsWith(k)) { bulunan = t; break; }
      }
      if (!bulunan) continue;
      // önündeki iki kelimede sayı ve boy
      let n = 0, s = 1, acik = false;
      for (let j = Math.max(0, i - 3); j < i; j++) {
        const o = ks[j];
        if (/^\d+$/.test(o)) { n = +o; acik = true; } else if (SAYI[o]) { n = SAYI[o]; acik = true; }
        if (BUYUK.some(b => o.startsWith(b))) s = 1.35;
        if (KUCUK.some(b => o.startsWith(b))) s = .72;
      }
      if (buParca.has(bulunan) && !acik) continue; // "hamallar çuval taşısın": aynı şey iki kez sayılmasın
      buParca.add(bulunan);
      if (!n) n = /(lar|ler|lari|leri|lar[ia]|ler[ie])$/.test(w) ? 2 : 1;
      n = Math.max(1, Math.min(6, n));
      const onceki = say.get(bulunan);
      if (onceki) { onceki.n = Math.min(6, onceki.n + n); if (s !== 1) onceki.s = s; if (konum) onceki.yer = konum; }
      else { const o = { t: bulunan, n, s, yer: konum }; say.set(bulunan, o); sonuc.fig.push(o); }
    }
  }

  // Plan: açık söz varsa o; yoksa figürlerin çoğunluğu
  const planSoz = {};
  for (const [ad, ks] of Object.entries(PLAN_K)) for (const k of ks) if (eslesir(tum, ' ' + ham + ' ', k)) planSoz[ad] = (planSoz[ad] || 0) + 1;
  if (planSoz.deniz) sonuc.plan = 'deniz'; else if (planSoz.kara) sonuc.plan = 'kara'; else if (planSoz.hava) sonuc.plan = 'hava';
  if (!sonuc.plan) {
    const oy = { deniz: 0, kara: 0, hava: 0 };
    for (const f of sonuc.fig) { const p = FIG[f.t] && FIG[f.t].plan; if (p) oy[p[0]] += f.n; }
    sonuc.plan = oy.deniz > oy.kara && oy.deniz >= oy.hava ? 'deniz' : oy.hava > oy.kara ? 'hava' : 'kara';
  }
  // Vakit: söylenmediyse ay veya fişek geceyi çağırır
  if (!sonuc.vakit && sonuc.fig.some(f => f.t === 'ay' || f.t === 'fisek' || f.t === 'atesci')) sonuc.vakit = 'gece';
  // Müzik: söylenmediyse sahneye göre
  if (!sonuc.muzik) sonuc.muzik = sonuc.fig.some(f => f.t === 'mehter') ? 'mehter' : sonuc.plan === 'deniz' ? 'halic' : sonuc.vakit === 'gece' ? 'gece' : 'mesk';
  // Toplam figür sınırı: sahne boğulmasın
  let toplam = 0; for (const f of sonuc.fig) { f.n = Math.min(f.n, Math.max(0, 16 - toplam)); toplam += f.n; }
  sonuc.fig = sonuc.fig.filter(f => f.n > 0);
  return sonuc;
}
