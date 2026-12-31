// Nakkaşın İzinde — 6. bölüm: 3B Oyun.
// Dört minyatür, bir murakka sayfası gibi yere serilir; resimlerdeki figürler ve nesneler resimde durdukları
// noktada ayağa kalkar (açılır kitap gibi). Tepeden bakınca minyatürün kendisi görülür, yere inince içinde yürünür.
// Dünyanın kenarı tezhipli bir cetvel; gece ile gündüz seçilir; uçulur; bölgelerde kısa görevler açılır.
// Sözleşme: mount(el), enter(), leave(). three.js yalnızca "içine gir" yaklaşınca/basılınca yüklenir.
import { KONUS, KIM } from './konusma.js';
import audio from './audio.js';
import { figurlerKur } from './figurler.js';
import { canlilikKur } from './canlilik.js';

const varlik = n => new URL('../assets/gezinti/' + n, import.meta.url).href;
const THREE_URL = new URL('../vendor/three.module.min.js', import.meta.url).href;
const MODEL_URL = new URL('../assets/gezinti/modeller.bin.gz', import.meta.url).href;
const CSS_URL = new URL('../css/gezinti.css', import.meta.url).href;

// ---------- WebGL yoksa kullanılan katmanlı yedek görünüm için kale kesmeleri (kale.jpg üzerindeki kutular) ----------
const M = { kale_kale: [465, 971, 757.3, 270.3, 1378.7, 1568.3], kale_ejder: [975, 623, 19.8, 1506.9, 1105.2, 2200.1], kale_atesci: [788, 768, 14.0, 763.0, 802.0, 1531.0], kale_seyirci: [915, 394, 14.8, 554.8, 949.1, 957.2], kale_cuval: [202, 613, 1126.5, 1466.6, 1377.5, 2223.6], kale_tepe: [710, 407, 11.1, 664.1, 989.9, 1224.9] };
const KW = 1411, KH = 2215;

// ---------- leveller: her minyatür kendi dünyası. Minyatürün boyu (px), içindeki ayakta bir insanın boyu (px) ----------
// Her level kendi merkezinde (cx) durur; oyuncu +z'den girer, -z'ye bakar. Yerleşim eksene göre simetrik.
const INSAN = 3.3, GOZ = 2.4;
const SAYFA = {
  halic: { W: 1413, H: 2217, ins: 420, muzik: 'd-halic', cx: -540, tip: 0 },
  fil: { W: 1413, H: 2216, ins: 370, muzik: 'd-fil', cx: -180, tip: 1 },
  merdiven: { W: 1411, H: 2217, ins: 720, muzik: 'd-merdiven', cx: 180, tip: 2 },
  kale: { W: 1411, H: 2215, ins: 460, muzik: 'd-kale', cx: 540, tip: 3 },
};
// OL: harita tasarım koordinatlarından OL kat yayılır; öğeler büyümez, araları açılır
const OL = 2.2;
const HALI_H = 17 * OL, HALI_Z = 26 * OL, BAS_Z = 42 * OL, LV_X = 50, LV_Z0 = -57, LV_Z1 = 54;
const yayX = x => { const c = SAYFA[lvAdi(x)].cx; return c + (x - c) * OL; };
let SINIR = { dx0: 0, dx1: 0, dz0: 0, dz1: 0 }, MEYDAN_K = { x: 0, z: 0, r: 10 };

// ---------- kâğıt kesmeler: [webp gen, yük, kaynak x0,y0,x1,y1, sayfa] (boyları minyatürdeki insan boyuna göre) ----------
const KESME = {"kale_kale":[426,892,759,269,1379,1568,"kale"],"fil_kosk":[622,695,99,335,721,1030,"fil"],"fil_cerceve":[327,712,164,1168,505,1911,"fil"],"merdiven_kosk":[800,918,181,-12,1408,1396,"merdiven"],"halic_kayik":[635,429,32,1728,667,2157,"halic"],"halic_gemi2":[708,601,701,1472,1409,2073,"halic"],"halic_araba":[816,389,24,1107,873,1512,"halic"],"halic_bayrak":[235,169,833,873,1068,1042,"halic"],"fil_ikili":[262,355,655,634,917,989,"fil"],"fil_tasiyan":[246,307,1146,686,1392,993,"fil"],"fil_kostum":[246,452,814,872,1060,1324,"fil"],"fil_yesil":[246,385,567,991,813,1376,"fil"],"fil_cuvalsag":[258,324,1126,1029,1384,1353,"fil"],"fil_altsag":[206,236,1134,1970,1340,2206,"fil"],"fil_altorta":[100,250,801,1949,901,2199,"fil"],"fil_alt_b":[110,309,114,1880,224,2189,"fil"],"fil_alt_d":[113,250,453,1946,566,2196,"fil"],"md_kirmizi":[153,612,102,667,294,1431,"merdiven"],"md_b":[166,511,523,1183,711,1761,"merdiven"],"md_c":[154,509,291,970,492,1630,"merdiven"],"md_saci1":[307,267,374,1534,681,1801,"merdiven"],"md_saci3":[407,172,144,1534,551,1706,"merdiven"],"hl_buyukgemi":[599,526,793,301,1392,827,"halic"],"hl_kayik2":[209,217,1138,967,1347,1184,"halic"]};
// kesmelerin bilgi notu, hareketi ve çarpışması
const KESME_O = {
  kale_kale: { not: 'kale', duvar: 1 }, fil_kosk: { not: 'yildiz', duvar: 1 }, fil_cerceve: { not: 'cerceve', duvar: 1 }, merdiven_kosk: { not: 'saray', duvar: 1 },
  halic_kayik: { not: 'kayik', yuz: 1 }, halic_gemi2: { not: 'gemi', yuz: 1 }, halic_araba: { not: 'araba' }, halic_bayrak: { not: 'bayrak', mod: 2, cizme: 1 },
  hl_buyukgemi: { not: 'gemi', yuz: 1 }, hl_kayik2: { not: 'kayik', yuz: 1 }, md_saci1: { not: 'saci', mod: 3, gen: 0.4 }, md_saci3: { not: 'saci', mod: 3, gen: 0.4 },
  md_kirmizi: { not: 'erkan', mod: 3, gen: 0.25 }, md_b: { not: 'erkan', mod: 3, gen: 0.25 }, md_c: { not: 'erkan', mod: 3, gen: 0.25 },
};
// yerleşim: [kesme, level, lx (eksenden), lz, ölçek, ayna (1: eksenin öbür yanına simetrik kopya), y (zeminden ya da 'mutlak' ile sudan bağımsız)]
const KYER = [
  // Haliç: geniş su yolu, iki kıyıda karşılıklı gemiler ve kayıklar; ipler direkler arasında
  ['hl_buyukgemi', 'halic', -7.4, 7.5, 1.3, 1], ['hl_kayik2', 'halic', -3.6, 12.5, 1.4, 1], ['halic_kayik', 'halic', -6.4, -9, 1.05, 1],
  ['halic_gemi2', 'halic', -6.6, -27, 1.3, 1], ['halic_kayik', 'halic', -7, -43, 1.1, 1], ['hl_buyukgemi', 'halic', -6.8, -58, 1.3, 1],
  ['halic_araba', 'halic', 0, -16, 1.05, 0, { mutlak: 5.15 }],
  // Fil: alay yolu; köşk yolun sonunda, fişek çerçeveleri girişte karşılıklı; alaydakiler iki yanda aralıklı
  ['fil_kosk', 'fil', 0, -49, 1.45, 0], ['fil_cerceve', 'fil', -10, 12, 1.2, 1],
  ['fil_ikili', 'fil', -8.6, 20, 1.1, 1], ['fil_kostum', 'fil', -8.6, 4, 1.0, 1], ['fil_yesil', 'fil', -8.6, -6, 1.0, 1],
  ['fil_tasiyan', 'fil', -14, -14, 1.05, 1], ['fil_cuvalsag', 'fil', -13, 26, 1.05, 1], ['fil_altsag', 'fil', -12, -36, 1.1, 1],
  ['fil_altorta', 'fil', -5.5, -38, 1.05, 1], ['fil_alt_b', 'fil', -16, -26, 1.0, 1], ['fil_alt_d', 'fil', -17, 6, 1.0, 1],
  // Merdiven: köşk teras üstünde, merdivenin iki yanında erkân, önde saçı toplayanlar
  ['merdiven_kosk', 'merdiven', 0, -27.6, 2.45, 0, { y: 0 }],
  ['md_kirmizi', 'merdiven', -11.5, -11, 1.0, 1], ['md_c', 'merdiven', -14.8, -11.4, 1.0, 1], ['md_b', 'merdiven', -18.2, -11.8, 1.05, 1],
  ['md_kirmizi', 'merdiven', -22, -5, 1.0, 1], ['md_c', 'merdiven', -22.6, 3, 1.0, 1],
  ['md_saci1', 'merdiven', -5.5, -1.5, 1.25, 1], ['md_saci3', 'merdiven', -11, 6, 1.25, 1], ['md_saci1', 'merdiven', -4.5, 12, 1.15, 1],
  // Kale: tepede kale maketi
  ['kale_kale', 'kale', 0, -33, 1.5, 0],
];
const DOKULAR = [...Object.keys(KESME).map(a => 'k_' + a), ...Object.keys(SAYFA).flatMap(a => ['p_' + a, 'b_' + a]), 'zemin', 'su'];
// giriş resmi: hangi level açıksa onun minyatürü
const LV_RESIM = {
  halic: { alt: 'Levnî üslubunda Haliç sahnesi: gemi direkleri arasına gerilmiş iplerde cambazlar, ipte ilerleyen at arabası, kayıklarda ve gemilerde seyirciler.', cap: 'Sûrnâme-i Vehbî, yk. 92b: Haliç’te ip cambazları', p: 'Haliç’te gemi direkleri arasına ipler gerilmiş; cambazlar ipte, seyirciler kayıklarda.', h: 'Haliç’te ip cambazları' },
  fil: { alt: 'Levnî üslubunda gece sahnesi: hilal ve yıldızlar, altı köşeli yıldızlı köşk maketi, sırtında köşk taşıyan fil, fişekli oval çerçeve ve alaydaki görevliler.', cap: 'Sûrnâme-i Vehbî, yk. 101a: fil, köşk ve fişekler', p: 'Gece alayında sırtında köşk taşıyan bir fil, yıldızlı bir köşk maketi ve fişekli bir çerçeve var.', h: 'Fil, köşk ve fişekler' },
  merdiven: { alt: 'Levnî üslubunda saray sahnesi: kubbeli köşk, merdiven önünde ayakta bekleyen uzun kaftanlı erkân, yerde eğilip saçılan paraları toplayanlar.', cap: 'Sûrnâme-i Vehbî, yk. 174b: köşkte altın saçısı', p: 'Kubbeli köşkün önünde erkân ayakta bekliyor; yerdekiler saçılan paraları topluyor.', h: 'Köşkte altın saçısı' },
  kale: { alt: 'Levnî üslubunda gece sahnesi: tepede seyirciler, ortada piramit biçimli fişek iskelesini ateşleyen iki ateşçi, sağda tepesinde leylek olan beyaz kale maketi, altta çok başlı yeşil ejderha ve çuval taşıyan iki kişi.', cap: 'Sûrnâme-i Vehbî, yk. 46a: gece şenliğinde kale maketi ve ejderha', p: 'Bu gece sahnesinde iki ateşçi fişek iskelesini yakıyor; yanda kale, önde ejderha, tepede seyirciler.', h: 'Kale maketi ve ejderha' },
};

// ---------- bilgi notları (yalnızca resimde görülenler) ----------
const NOT = {
  kale: { ad: 'Kale maketi', metin: 'İçi fişekle dolu bir kale maketidir. Gece gösterisinde fişekleri yakılır. Kulesinde bir leylek vardır.' },
  ejder: { ad: 'Ejderha maketi', metin: 'Şenlik için yapılmış çok başlı bir ejderha maketidir. Minyatürde benekli yeşil gövdesi ve alev biçimli kanatlarıyla kalenin önünde durur.' },
  atesci: { ad: 'Ateşçiler', metin: 'Fişek iskelesini uzun çubuklarla yakan ustalardır. Gecenin gösterisini onlar başlatır.' },
  seyirci: { ad: 'Seyirciler', metin: 'Gösteriyi tepeden izleyen halktır. Şenlik herkese açıktır.' },
  fil: { ad: 'Fil ve köşkü', metin: 'Sırtında köşk taşıyan bir fildir. Gücü ve ihtişamı simgeler, alayla birlikte yürür.' },
  yildiz: { ad: 'Yıldızlı köşk', metin: 'Altı köşeli yıldızla süslenmiş bir köşk maketidir. Alayda süs olarak taşınır.' },
  cerceve: { ad: 'Fişek çerçevesi', metin: 'İki direk arasına kurulmuş fişekli bir çerçevedir. Yanınca ışıktan bir panoya dönüşür; tepesinde bir hilal vardır.' },
  mehter: { ad: 'Mehter takımı', metin: 'Davul ve zurnayla çalan Osmanlı askerî bandosudur. Şenliğe tempo verir.' },
  padisah: { ad: 'Padişah köşkü', metin: 'III. Ahmed ve devlet büyükleri şenliği bu köşkten izler. Şenliğin sahibi padişahtır.' },
  kale2: { ad: 'İkinci kale maketi', metin: 'Mehterin yanında duran fişekli ikinci bir kale maketidir. Gösteri sırasını bekler.' },
  saray: { ad: 'Saray köşkü', metin: 'Kubbeli ve perdeli bir köşktür. Padişah törene buradan katılır.' },
  erkan: { ad: 'Erkân', metin: 'Devletin ileri gelenleridir. Uzun kaftanları ve yüksek başlıklarıyla törende ayakta beklerler.' },
  saci: { ad: 'Saçı toplayanlar', metin: 'Sultan’ın saçtığı altınları toplayan enderunlulardır. Saçı, cömertliğin ve bereketin işaretidir.' },
  kayik: { ad: 'Kayıklar', metin: 'Gösteriyi Haliç’te sudan izleyen halkla dolu kayıklardır.' },
  gemi: { ad: 'Gemi', metin: 'Direklerine cambaz ipleri gerilmiş bir gemidir. Kırmızı flamalarla süslüdür ve seyirciyle doludur.' },
  ipcambaz: { ad: 'İpte dans edenler', metin: 'İp üstünde çalgı çalıp dans eden cambazlardır. Seyirciyi eğlendirirler.' },
  araba: { ad: 'İpte at arabası', metin: 'İp üstünde ilerleyen bir at arabasıdır. Arabacı, atın sırtında dengede durur.' },
  kilic: { ad: 'Kılıçlı cambaz', metin: 'İpte iki kılıçla denge gösterisi yapan bir cambazdır. Minyatürde de böyle çizilmiştir.' },
  bayrak: { ad: 'Flamalar', metin: 'Direklerde dalgalanan kırmızı flamalardır. Şenlik havasını taşırlar.' },
  tulumba: { ad: 'Tulumbacılar', metin: 'Yangına su taşıyan tulumbacılardır. Minyatürde yoklar, oyun için eklendi.' },
  leylek: { ad: 'Leylek', metin: 'Kalenin kulesinde duran leylektir. Minyatürde de aynı yerdedir.' },
  nahil: { ad: 'Nahıl', metin: 'Balmumu, tel ve kâğıttan yapılan tören ağacıdır. Levnî onu insanlardan kat kat yüksek çizer. Balmumu telleri, küreleri ve meyveleri minyatürlere ve günümüzde yeniden yapılan nahıllara bakılarak modellendi.' },
};

// ---------- görevler: dört bölüm, her bölüm bitince sonraki açılır ----------
const BOLUM = [
  { ad: 'Haliç’te gösteri', sayfa: ['halic'], metin: 'Sayfaya ilk düştüğün yer. Cambazların ipi gevşemiş, gösteri durmuş. Kıyıdaki Cambazbaşı’yla konuş.' },
  { ad: 'Nahıl ve fil alayı', sayfa: ['fil', 'meydan'], metin: 'Fil önde, koca nahıl omuzlarda; ama alayın yolu kapanmış. Alay çavuşu seni bekliyor.' },
  { ad: 'Saray merdiveni', sayfa: ['merdiven'], metin: 'Törende saçı yapılacak, altın keseleri ise kayıp. Merdivenin önündeki erkânla konuş.' },
  { ad: 'Fişek gecesi ve ejderha', sayfa: ['kale'], metin: 'Son sayfa. Fişekler yanınca ejderha huzursuzlanacak. Onu bir ney ezgisi sakinleştirir; sonra eve giden ışık görünür.' },
];
// beş ana görev; 'kacis' sayılmaz, hikâyenin kapanışıdır
const GOREV = [
  { id: 'ip', b: 0, tip: 'is', r: 12, ad: 'Gevşeyen ip', metin: 'Cambazların ipi gevşedi, gösteri durdu. Kıyıdaki dört gergi kazığını usulle çak: düm, tek, tek. İp gerilsin, cambazlar yeniden yürüsün.', ek: 'Oyun için eklendi; minyatürde cambazlar ipte gösteri yapıyor.', nerede: 'İki kazık sol kıyıda, iki kazık sağ kıyıda; iplerin yere bağlandığı yerde.' },
  { id: 'yol', b: 1, tip: 'is', r: 13, ad: 'Nahıla yol aç', metin: 'Arabadan düşen sandık ve çuvallar yolu kapattı. Beş yükü kenara it; önde fil, ardında omuzlarda nahıl yürüsün.', ek: 'Yoldaki yükler oyun için eklendi.', nerede: 'Geniş yolun ortasında, filin hemen önünde.' },
  { id: 'kese', b: 2, tip: 'is', r: 9, ad: 'Kayıp saçı keseleri', metin: 'Saçılacak altınların keseleri avluya dağıldı. Beş keseyi topla, merdivenin önündeki erkâna teslim et.', ek: 'Keseler oyun için eklendi; altın saçısı ise minyatürde var.', nerede: 'Keseler avluda, erkân merdivenin önünde.' },
  { id: 'fisek', b: 3, tip: 'ozel', ad: 'Göğü aydınlat', metin: 'Gece gösterisi başlasın. Çuval taşıyanlardan fişek al, ateşçilere götür.', yer: 'cuval', r: 5, nerede: 'Çuvallar yolun iki yanında, ateşçiler kalenin önünde.' },
  { id: 'ejder', b: 3, son: true, tip: 'is', r: 7, ad: 'Ejderhanın ezgisi', metin: 'Fişeklerin gürültüsü ejderhayı huzursuz etti. Neyzenin kayıp neyini bul, ejderhanın önünde çal; ezgiyle sakinleşsin.', ek: 'Oyun için eklendi; minyatürdeki ejderha bir şenlik maketidir.', nerede: 'Neyzen yolun solunda bekliyor. Fişek görevi bitince açılır.' },
  { id: 'kacis', b: 3, sonra: 'ejder', tip: 'ozel', ad: 'Eve dönüş', metin: 'Sayfanın kenarı aralandı. Tezhipli çerçevedeki ışığa yürü; içinden geçen kendi dünyasına döner.', ek: 'Hikâye için eklendi; minyatürde böyle bir kapı yok.', yer: 'cikis', r: 16, nerede: 'Ejderhanın önünde, yolun ortasında.' },
];
const ANA = GOREV.filter(g => !g.sonra);

// görev bitince kartta: yapılan işin Sûrnâme'deki ya da minyatürdeki karşılığı. Alıntılar data/surname-alinti.json'dan, ötekiler sitenin kendi metinlerinden.
const BAG = {
  ip: ['Minyatürde', 'Gemi direkleri arasına gerilen iplerde cambazlar yürür, dans eder, kılıçla denge kurar.'],
  yol: ['Sûrnâme, s. 256, M. Tulum aktarımı', 'Yapma bir fil kaleyi hortumuna bağlanmış olan urganla sözüm ona çekiyor ve kale de filin ardınca yürüyerek çekilip gidiyordu.'],
  kese: ['Minyatürde', 'Perdelerin ardından saçılan sikkeler, yere yağmur taneleri gibi dökülür. Şenlikte cömertlik de bir gösteridir.'],
  fisek: ['Vehbî, Sûrnâme, s. 198, kısaca', 'Bin fişekle donatılmış, kubbeli bir türbeye benzeyen bir yapı ile iki çarkıfelek ateşlendi; ardından yüzlerce fişek göğe atıldı.'],
  ejder: ['Minyatürde', 'Çok başlı ejderha maketi, alev biçimli altın kanatlarıyla kalenin önünde durur.'],
};
// sahnedekilerin sözleri: oyun için yazıldı, alıntı değildir
const SOZ = {
  ip0: 'İp gevşedi, tutunacak yerimiz kalmadı!', ip1: 'İp gerildi. Elin dert görmesin!',
  kese1: 'Keseler tamam. Şimdi saçı vakti!', yol1: 'Destur! Nahıl geçiyor!',
  fisek0: 'Fişekler burada. Ateşe tutma!', fisek1: 'Geri dur, iskele yanıyor!', ejder: 'Bak, yedi başı birden dinliyor!', ney: 'Neyim! Ejderhanın önüne geç, birlikte çalalım.',
};
// iş görevleri (tip 'is'): sırayla yapılan adımlar; her adımda yapılacak işlerin yerleri [lx, lz] (tasarım koordinatı)
// tur: kazik çakılır, yuk kenara itilir, topla ve ney alınır, konus konuşunca, yer varılınca biter
const IS = {
  ip: { lv: 'halic', adim: [{ tur: 'kazik', yer: [[-21, -2], [-21, -16], [21, -2], [21, -16]], soz: 'Çakılan kazık' }], bitis: 'İp gerildi, cambazlar yeniden yürüyor.' },
  yol: { lv: 'fil', adim: [{ tur: 'yuk', yer: [[-1.3, 5.2], [1.1, 4.6], [0, 3.1], [-1.5, 1.7], [1.6, 1.2]], soz: 'Kenara itilen yük' }], bitis: 'Yol açıldı, fil ve nahıl yürüyor.' },
  kese: { lv: 'merdiven', adim: [{ tur: 'topla', yer: [[-8, 10.5], [8.5, 2], [-16.5, -3], [13.5, -7], [18.5, 5]], soz: 'Bulunan kese' }, { tur: 'yer', fig: 'erkan', yer: [[-5.6, -10.2]], soz: '', git: 'Beş kese tamam. Merdivenin solundaki erkâna götür.' }], bitis: 'Erkân keseleri teslim aldı, seni selamlıyor.' },
  ejder: { lv: 'kale', adim: [{ tur: 'konus', kim: 'neyzen', yer: [[-4.6, 25]], soz: '', git: 'Neyzenle konuş.' }, { tur: 'ney', yer: [[14, 31.5]], soz: '', git: 'Neyi bul: fişek iskelesinin yanında, çimenin üstünde.' }, { tur: 'yer', not: 'ejder', yer: [[4.6, -1.2]], soz: '', git: 'Ney sende. Ejderhanın önüne geç.' }], bitis: 'Dinle, sonra tekrarla.' },
};
const ind = matchMedia('(prefers-reduced-motion: reduce)');
const kaba = matchMedia('(pointer: coarse)');
const lerp = (a, b, t) => a + (b - a) * t;
const sat = t => Math.max(0, Math.min(1, t));
const yumusak = t => { t = sat(t); return t * t * (3 - 2 * t); };
const cikis = t => 1 - Math.pow(1 - sat(t), 3);
const icCikis = t => { t = sat(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const aciFark = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- durum ----------
let kok, el = {}, T = null, durum = 'duz', gorunur = false, ekranda = true;
let yukleme = null, doku = {}, dunyaKuruldu = false;
let R, sahne, kamera, dunya, gokGrubu, ortak, saat = 0, sonZaman = 0, raf = 0;
let kesmeler = [], isaretler = [], carpisma = [], havaiFisek, kandiller, yildizlar, hilal;
let gecisT = 0, gecisHiz = 1, mercek = { zoom: 1, sx: 0, sy: 0 }, mercek0 = { zoom: 1, sx: 0, sy: 0 }, pencereGenis = false, muzikBasladi = false, ustH = 20, kivilcimSacildi = false;
const kam = { x: 0, y: GOZ, z: 0, yaw: 0, pitch: -0.1, fov: 56, vx: 0, vz: 0, vy: 0 };
const girdi = { joyX: 0, joyY: 0, yuk: 0, tuslar: new Set(), yuksel: false, alcal: false };
// uçuş: görev yokken serbest; bölüme kuş bakışı, havada girilir
let ucmak = false, irtifa = 0, inis = false;
// ayak: ayakların mutlak yüksekliği; yerde değilken yerçekimiyle düşer, dam ve sur üstlerine basılır
let ayak = 0, ayakVy = 0, yerde = true, sonBosluk = 0, sonZiplaDok = 0;
const UC_H = 58, UC_Z = 6, UC_PITCH = -0.5, UC_MAX = 90;
let fig = null, hedef = null, hedefIsaret = null, dprCarpan = 1, kareOrt = 16, kareSay = 0;
let tur = null, notAcik = null, notZaman = 0, bolge = '', bolgeAday = '', bolgeSure = 0, ilkHareket = false, ucus = false, anim = null, pop = 1;
let gece = 0, geceHedef = 0, aa = false, ambiyansSaat = 12, tumGorunsun = false;
// varsayılan gündüz; geceyi yalnızca oyuncu kendisi seçtiyse gece açılır
try { if (localStorage.getItem('ni-gezinti-gun') === '0') gece = geceHedef = 1; } catch (e) {}

// ============================================================ mount / enter / leave
export function mount(hedefEl) {
  try {
    if (!document.querySelector('link[data-gezinti-css]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CSS_URL; l.dataset.gezintiCss = '1'; document.head.appendChild(l);
    }
    kok = document.createElement('div'); kok.className = 'gezinti gz-kok'; kok.dataset.durum = 'duz';
    kok.innerHTML = `
      <div class="gz-sahne" tabindex="-1" aria-label="Minyatürün içi: üç boyutlu şenlik dünyası">
        <canvas class="gz-tuval" aria-hidden="true"></canvas>
        <div class="gz-pencere"></div>
      </div>
      <div class="gz-giris">
        <div class="gz-yazi">
          <h2 class="gz-baslik">3B Oyun</h2>
          <p>Son kapı buraya açılıyor. Bu gece sahnesinde iki ateşçi fişek iskelesini yakıyor; yanda bir kale, önde bir ejderha, tepede seyirciler var.</p>
          <p class="gz-ozet">Levnî’nin dört minyatüründe gez, şenliktekilerle konuş, beş görevi tamamla ve ejderhayı ney ezgisiyle sakinleştir.</p>
          <p>Levnî’nin dört minyatüründe gezer, şenliktekilerle konuşur ve beş görev yaparsın: cambazların ipini ger, nahıla yol aç, saçı keselerini bul, göğü fişeklerle aydınlat, ejderhayı ney çalarak sakinleştir. Sonunda eve giden ışık açılır.</p>
          <button class="gz-dugme gz-gir" type="button">Minyatürün içine gir</button>
          <details class="gz-tanit"><summary>Oyun hakkında</summary><dl>
            <dt>Oyunun amacı</dt><dd>Sûrnâme-i Vehbî’nin anlattığı 1720 şenliğini, Levnî’nin dört minyatürünün içinde gezerek tanımak.</dd>
            <dt>Ne yapacaksın?</dt><dd>Cambaz, nahılcı, neyzen gibi şenliktekilerle konuşacak, beş görevi sırayla tamamlayacaksın. Süre sınırı ve kaybetmek yok.</dd>
            <dt>Ne öğreneceksin?</dt><dd>Nahıl, saçı, fişek, maket ejderha ve ip cambazlığı gibi kavramların şenlikte ne işe yaradığını yerinde göreceksin.</dd>
            <dt>Bilgisayarda</dt><dd>W, A, S, D ya da ok tuşlarıyla yürü, fareyi sürükleyerek bak, E ile konuş, T ile görev kartını aç ya da kapat.</dd>
            <dt>Telefonda</dt><dd>Telefonu yan çevir. Sol alttan sürükleyerek yürü, ekranın kalanını sürükleyerek bak, “Konuş” düğmesine dokun.</dd>
          </dl></details>
          <p class="gz-not-kucuk"><b>Bu oyunda şiddet içeriği bulunmaz.</b> O dönemin atmosferini yansıtmak ve şenliği daha iyi anlatmak için Three.js ve Blender kullanıldı. Konuşmalar oyun için yazıldı.</p>
        </div>
        <figure class="gz-tablo">
          <div class="gz-cerceve">
            <img src="${varlik('p_kale.webp')}" alt="Levnî üslubunda gece sahnesi: tepede seyirciler, ortada piramit biçimli fişek iskelesini ateşleyen iki ateşçi, sağda tepesinde leylek olan beyaz kale maketi, altta çok başlı yeşil ejderha ve çuval taşıyan iki kişi." width="815" height="1280" decoding="async">
            <div class="gz-yedek" aria-hidden="true"></div>
            <div class="gz-ilerleme" aria-live="polite"><span>Sayfa seni içine çekiyor…</span><i></i></div>
            <p class="gz-yedek-not" hidden></p>
          </div>
          <figcaption>Sûrnâme-i Vehbî, yk. 46a: gece şenliğinde kale maketi ve ejderha</figcaption>
        </figure>
        <button class="gz-dugme gz-yedek-cik" type="button">Resme dön</button>
      </div>
      <div class="gz-hud">
        <div class="gz-ust">
          <button class="gz-dugme gz-cik" type="button">Resme dön</button>
          <span class="gz-ara"></span>
          <button class="gz-dugme gz-gece" type="button" aria-pressed="true" title="Kısayol: G">Gündüze geç</button>
          <button class="gz-dugme gz-gorevler" type="button" aria-expanded="false">Görevler <span class="gz-sayac">0/${ANA.length}</span></button>
          <button class="gz-dugme gz-tur" type="button" aria-pressed="false">Rehberli tur</button>
          <button class="gz-dugme gz-fare" type="button" title="Kısayol: M; bırakmak için Esc">Fareyle bak</button>
          <button class="gz-dugme gz-tam" type="button">Tam ekran</button>
        </div>
        <p class="gz-ipucu"></p>
        <div class="gz-pusula" hidden aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 3l9 26-9-6-9 6z"/></svg><span></span></div>
        <div class="gz-sozler" aria-live="polite"></div>
        <aside class="gz-not" hidden aria-live="polite">
          <h3></h3><p class="gz-not-metin"></p>
        </aside>
        <aside class="gz-gorev" hidden aria-live="polite">
          <button class="gz-g-bas" type="button" aria-expanded="true" title="Aç ya da kapat (T)"><h3></h3><span class="gz-g-ozet"></span><i aria-hidden="true"></i></button>
          <div class="gz-g-ic"><p class="gz-g-metin"></p><p class="gz-g-ek"></p><p class="gz-g-durum"></p><div class="gz-g-adimlar" aria-hidden="true"></div><p class="gz-g-bag" hidden></p><p class="gz-g-ipucu-yazi" role="status" hidden></p>
          <div class="gz-g-dugmeler"><button class="gz-g-evet" type="button">Başla</button><button class="gz-g-ipucu" type="button" title="Kısayol: H">İpucu</button><button class="gz-g-hayir" type="button">Sonra</button></div></div>
        </aside>
        <button class="gz-yap" type="button" hidden><kbd>E</kbd><span></span></button>
        <div class="gz-konus" hidden role="dialog" aria-label="Konuşma"><h3></h3><p class="gz-k-metin"></p><div class="gz-k-sec"></div></div>
        <div class="gz-ney" hidden role="group" aria-label="Ney çal"><p class="gz-n-durum" aria-live="polite"></p><div class="gz-n-bas" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
          <div class="gz-n-perde">${['Rast', 'Dügâh', 'Segâh', 'Nevâ'].map((a, i) => `<button type="button" data-p="${i}"><kbd>${i + 1}</kbd>${a}</button>`).join('')}</div><button class="gz-n-birak" type="button">Bırak</button></div>
        <i class="gz-nisan" aria-hidden="true"></i>
        <p class="gz-gecis-yazi" aria-live="polite"></p>
        <div class="gz-perde" aria-hidden="true"><p class="gz-perde-soz"></p></div>
        <div class="gz-bolum" hidden aria-live="polite"><p class="gz-b-no"></p><h3></h3><p class="gz-b-metin"></p></div>
        <div class="gz-liste" hidden role="dialog" aria-label="Görev listesi">
          <h3>Görevler</h3><ol></ol>
          <button class="gz-liste-kapat" type="button">Kapat</button>
        </div>
        <div class="gz-joy-alan" aria-hidden="true"></div><div class="gz-joy" aria-hidden="true"><b></b></div>
        <button class="gz-zipla" type="button">Zıpla</button>
        <button class="gz-alcal" type="button" hidden>Alçal</button>
        <p class="gz-cevir" aria-live="polite">Telefonu yan çevir; oyun yatayda tam ekran oynanır.</p>
      </div>`;
    hedefEl.appendChild(kok);
    const q = s => kok.querySelector(s);
    try {
      const bolum = hedefEl.closest('section');
      const disBaslik = bolum && [...bolum.querySelectorAll('h1,h2')].some(h => !kok.contains(h));
      if (disBaslik) {
        const h = q('.gz-baslik'), h3 = document.createElement('h3');
        h3.className = 'gz-baslik gz-baslik-alt'; h3.textContent = 'Kale maketi ve ejderha'; h.replaceWith(h3);
      }
    } catch (e) {}
    el = {
      gecYazi: q('.gz-gecis-yazi'),
      sahne: q('.gz-sahne'), tuval: q('.gz-tuval'), pencere: q('.gz-pencere'), giris: q('.gz-giris'), tablo: q('.gz-tablo'),
      cerceve: q('.gz-cerceve'), img: q('.gz-cerceve img'), gir: q('.gz-gir'), ilerleme: q('.gz-ilerleme'), ilerlemeYazi: q('.gz-ilerleme span'),
      yedek: q('.gz-yedek'), yedekNot: q('.gz-yedek-not'), yedekCik: q('.gz-yedek-cik'),
      hud: q('.gz-hud'), cik: q('.gz-cik'), tur: q('.gz-tur'), tam: q('.gz-tam'), ipucu: q('.gz-ipucu'), gece: q('.gz-gece'), cevir: q('.gz-cevir'),
      gorevler: q('.gz-gorevler'), sayac: q('.gz-sayac'),
      not: q('.gz-not'), notAd: q('.gz-not h3'), notMetin: q('.gz-not-metin'),
      gorev: q('.gz-gorev'), gAd: q('.gz-gorev h3'), gMetin: q('.gz-g-metin'), gEk: q('.gz-g-ek'), gDurum: q('.gz-g-durum'), gBag: q('.gz-g-bag'), gAdimlar: q('.gz-g-adimlar'), pusula: q('.gz-pusula'), pusulaOk: q('.gz-pusula svg'), pusulaYazi: q('.gz-pusula span'), sozler: q('.gz-sozler'), gDugmeler: q('.gz-g-dugmeler'), gEvet: q('.gz-g-evet'), gIpucu: q('.gz-g-ipucu'), gIpucuYazi: q('.gz-g-ipucu-yazi'), gHayir: q('.gz-g-hayir'),
      bolum: q('.gz-bolum'), bNo: q('.gz-b-no'), bAd: q('.gz-bolum h3'), bMetin: q('.gz-b-metin'),
      liste: q('.gz-liste'), listeOl: q('.gz-liste ol'), listeKapat: q('.gz-liste-kapat'),
      gBas: q('.gz-g-bas'), gOzet: q('.gz-g-ozet'), yap: q('.gz-yap'), yapYazi: q('.gz-yap span'), konus: q('.gz-konus'), kAd: q('.gz-konus h3'), kMetin: q('.gz-k-metin'), kSec: q('.gz-k-sec'), ney: q('.gz-ney'), nDurum: q('.gz-n-durum'), nBas: [...kok.querySelectorAll('.gz-n-bas i')], nPerde: [...kok.querySelectorAll('.gz-n-perde button')], nBirak: q('.gz-n-birak'), fare: q('.gz-fare'), perde: q('.gz-perde'),
      joy: q('.gz-joy'), joyAlan: q('.gz-joy-alan'), joyTop: q('.gz-joy b'), zipla: q('.gz-zipla'), alcal: q('.gz-alcal'),
    };
    if (kaba.matches) kok.classList.add('dokunmatik');
    el.gir.addEventListener('click', gir);
    el.cik.addEventListener('click', cik);
    el.yedekCik.addEventListener('click', cik);
    el.tur.addEventListener('click', () => (tur ? turuBitir() : turuBaslat()));
    el.tam.addEventListener('click', tamEkran);
    el.gece.addEventListener('click', geceDegis);
    el.gorevler.addEventListener('click', () => listeAc(el.liste.hidden));
    el.listeKapat.addEventListener('click', () => listeAc(false));
    el.gEvet.addEventListener('click', gorevEvet);
    el.gIpucu.addEventListener('click', ipucuAl);
    el.tur.hidden = true;
    el.gBas.addEventListener('click', () => kartKapa(!el.gorev.classList.contains('kapali'), true));
    el.yap.addEventListener('click', () => { yakinYap(); try { el.sahne.focus({ preventScroll: true }); } catch (e) {} });
    el.nPerde.forEach((b, i) => { b.addEventListener('pointerdown', e => { e.preventDefault(); neyBas(i); }); b.addEventListener('click', e => { if (e.detail === 0) neyBas(i); }); });
    el.nBirak.addEventListener('click', () => neyBitir(false));
    el.kMetin.addEventListener('click', konusTamamla);
    el.fare.addEventListener('click', fareKilit); el.fare.hidden = kaba.matches || !el.sahne.requestPointerLock;
    document.addEventListener('pointerlockchange', () => kok.classList.toggle('kilitli', document.pointerLockElement === el.sahne));
    el.gHayir.addEventListener('click', gorevHayir);
    geceDugme();
    document.addEventListener('fullscreenchange', () => {
      const tam = document.fullscreenElement === kok;
      el.tam.textContent = tam ? 'Tam ekrandan çık' : 'Tam ekran';
      setTimeout(boyutla, 60);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) dur(); else basla(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { ekranda = es[0].isIntersecting; if (ekranda) basla(); else dur(); }, { threshold: 0.02 }).observe(kok);
    }
    if ('ResizeObserver' in window) new ResizeObserver(() => boyutla()).observe(kok);
    kontrolleriKur(); resimGuncelle();
  } catch (e) { console.warn('gezinti mount', e); }
}

export function enter() {
  try {
    gorunur = true;
    audio.music(durum === 'dunya' ? muzikAdi(lvSayfa[0]) : 'd-halic');
    // bilgisayarda dokular önceden, boşta yüklenir; telefonda sayfa kasmasın diye yalnızca "içine gir"e basınca
    if (!kaba.matches) setTimeout(() => { const y = () => { if (gorunur && !yukleme && webgl2Var()) hazirla().catch(() => {}); }; if (window.requestIdleCallback) requestIdleCallback(y, { timeout: 2500 }); else y(); }, 900);
    basla();
  } catch (e) { console.warn('gezinti enter', e); }
}

export function leave() {
  try { gorunur = false; dur(); girdi.tuslar.clear(); girdi.yuk = 0; } catch (e) {}
}

// ============================================================ yükleme
// her çağrıda yeni bir WebGL bağlamı açmasın: sonuç bir kez bulunur
let _gl2 = null;
function webgl2Var() {
  if (_gl2 !== null) return _gl2;
  try { const c = document.createElement('canvas'); const g = window.WebGL2RenderingContext && c.getContext('webgl2'); _gl2 = !!g; if (g) { const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) { _gl2 = false; }
  return _gl2;
}
// yükleme sözleri: "yükleniyor" yerine şenliğin hazırlığı
const YUK_SOZ = ['Sayfa seni içine çekiyor…', 'Şenlik kuruluyor…', 'Nakkaş hazırlanıyor…', 'Fişekler iskeleye diziliyor…', 'Mehter yerini alıyor…', 'Kandiller yakılıyor…', 'Nahıllar meydana taşınıyor…', 'Kayıklar Haliç’e iniyor…'];
let yukSozSira = 0, yukSozT = 0;
const yukSoz = () => YUK_SOZ[(yukSozSira++) % YUK_SOZ.length];
function ilerlemeGoster(n, top) {
  const simdi = performance.now();
  if (n >= top) el.ilerlemeYazi.textContent = 'Nakkaş son dokunuşları yapıyor…';
  else if (n === 0 || simdi - yukSozT > 900) { el.ilerlemeYazi.textContent = yukSoz(); yukSozT = simdi; }
  el.ilerleme.style.setProperty('--p', (n / top).toFixed(3));
}
// Blender'da yapılan modeller (modeller/ klasöründeki betikle üretilir): sıkıştırılmış tek dosya
let modeller = null;
async function modellerYukle() {
  const y = await fetch(typeof DecompressionStream === 'function' ? MODEL_URL : MODEL_URL.replace('.gz', '')); if (!y.ok) throw new Error('modeller');
  let b = await y.arrayBuffer(); const im = new Uint8Array(b, 0, 2);
  if (im[0] === 31 && im[1] === 139) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true), bas = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), M = {};
  for (const h of bas) {
    let o = 4 + n + h.b; const al = (K, k) => { const a = new K(b, o, k); o += a.byteLength; return a; };
    const p = al(Int16Array, h.n * 4), pos = new Float32Array(h.n * 3); for (let i = 0; i < h.n; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = h.m[j] + p[i * 4 + j] / 32767 * h.o;
    M[h.ad] = { n: h.n, pos, nor: al(Int8Array, h.n * 4), yum: al(Int8Array, h.n * 4), renk: al(Uint8Array, h.n * 4), des: al(Uint8Array, h.n * 4), idx: al(Uint16Array, h.i) };
  }
  modeller = M;
}
function hazirla() {
  if (yukleme) return yukleme;
  const top = DOKULAR.length + 2; let n = 0;
  const adim = () => { n++; ilerlemeGoster(n, top); };
  ilerlemeGoster(0, top);
  yukleme = import(THREE_URL).then(mod => {
    T = mod; adim();
    const yukleyici = new T.TextureLoader();
    return Promise.all([modellerYukle().then(adim), ...DOKULAR.map(ad => new Promise((ok, red) => {
      yukleyici.load(varlik(ad + '.webp'), t => { doku[ad] = t; adim(); ok(); }, undefined, () => red(new Error(ad)));
    }))]);
  });
  yukleme.catch(() => { yukleme = null; });
  return yukleme;
}

// ============================================================ giriş: resim yere serilir
async function gir() {
  try { audio.unlock(); } catch (e) {}
  if (durum !== 'duz') return;
  tamEkranGir();
  try { const r = kok.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight + 2) kok.scrollIntoView({ block: 'end', behavior: ind.matches ? 'auto' : 'smooth' }); } catch (e) {}
  if (!webgl2Var()) { yedekAc(); return; }
  el.gir.disabled = true;
  const bekle = setTimeout(() => el.ilerleme.classList.add('gorunur'), 120);
  try {
    await hazirla();
    if (!dunyaKuruldu) await dunyaKur();
  } catch (e) {
    console.warn('gezinti: 3B görünüm açılamadı', e);
    clearTimeout(bekle); el.ilerleme.classList.remove('gorunur'); el.gir.disabled = false;
    yedekAc(); return;
  }
  clearTimeout(bekle);
  el.ilerleme.classList.remove('gorunur');
  await ekranOturdu();
  if (durum !== 'duz') return;
  el.gir.disabled = false;
  gecisiBaslat();
}

// tam ekrana geçerken telefon yan döner: ölçü durulmadan resim yere serilmez
async function ekranOturdu() {
  let o = '', n = 0;
  for (let i = 0; i < 24 && n < 4; i++) { const y = el.sahne.clientWidth + 'x' + el.sahne.clientHeight; n = y === o ? n + 1 : 0; o = y; await new Promise(r => setTimeout(r, 60)); }
}
function tabloKutusu() {
  const s = kok.getBoundingClientRect(), r = el.img.getBoundingClientRect();
  return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height, W: s.width, H: s.height };
}
const FOV_UST = 36;
function ustKamera() {
  // kamera açık levelin yere serili minyatürünün tam üstünde; halı, düz resmin kutusuna oturur
  const k = tabloKutusu(), s = SAYFA[lvResim()], tan = Math.tan(FOV_UST / 2 * Math.PI / 180);
  ustH = s.hh * k.H / (2 * k.h * tan);
  mercek = { zoom: 1, sx: 2 * (k.x + k.w / 2) / k.W - 1, sy: 1 - 2 * (k.y + k.h / 2) / k.H };
  mercek0 = { ...mercek };
  return k;
}
const lvNo = () => lvAktif >= 0 ? lvAktif : seviye();
const BAS_LV = { halic: 31, fil: 40, merdiven: 34, kale: 38 };
function baslangic() { const ad = BOLUM[lvNo()].sayfa[0], s = SAYFA[ad]; return { x: s.cx, z: (BAS_LV[ad] || 42) * OL, yaw: 0, pitch: -0.1 }; }
const lvResim = () => BOLUM[lvNo()].sayfa[0];
function resimGuncelle() {
  if (!el.img) return;
  if (el.gecYazi.parentNode !== kok) kok.append(el.gecYazi); // ekran düğmeleri gizliyken de görünsün
  const ad = lvResim(), r = LV_RESIM[ad];
  if (el.img.dataset.ad === ad) return;
  el.img.dataset.ad = ad; el.img.src = varlik('p_' + ad + '.webp'); el.img.alt = r.alt;
  if (el.gecYazi) el.gecYazi.textContent = r.cap;
  const cap = kok.querySelector('.gz-tablo figcaption'); if (cap) cap.textContent = r.cap;
  const ilk = kok.querySelector('.gz-yazi p'); if (ilk) ilk.textContent = r.p;
  const alt = kok.querySelector('.gz-baslik-alt'); if (alt) alt.textContent = r.h;
}

// bölüm değişince: ilk girişteki gibi önce o dünyanın minyatürü görünür, sonra içine inilir
let lvAfis = -1;
function lvResminiGoster(b) {
  boyutla(); seviyeUygula(b);
  const s = SAYFA[lvResim()], y0 = zeminY(s.hx, s.hz), tn = Math.tan(FOV_UST / 2 * Math.PI / 180);
  ustH = Math.min(120, Math.max(s.hh, s.hw / kamera.aspect) / (2 * tn * 0.7));
  mercek = { zoom: 1, sx: 0, sy: 0 }; mercek0 = { ...mercek };
  Object.assign(kam, { x: s.hx, y: y0 + ustH, z: s.hz, yaw: 0, pitch: -Math.PI / 2 + 1e-4, fov: FOV_UST, vx: 0, vz: 0, vy: 0 });
  ucus = false; anim = null; hedef = null; kivilcimSacildi = false; girdi.yuk = 0; girdi.tuslar.clear();
  gecisT = 0; gecisIyi = 0; gecisBek = 0; gecisHiz = ind.matches ? 3 : 1; pencereGenis = true; muzikBasladi = false; lvAfis = b;
  haliGoster(true); durumYap('gecis'); popGuncelle(); kamerayiUygula(); R.render(sahne, kamera);
  sonZaman = performance.now(); basla();
}
function gecisiBaslat() {
  boyutla(); seviyeUygula(seviye());
  const k = ustKamera(), s = SAYFA[lvResim()], y0 = zeminY(s.hx, s.hz);
  Object.assign(kam, { x: s.hx, y: y0 + ustH, z: s.hz, yaw: 0, pitch: -Math.PI / 2 + 1e-4, fov: FOV_UST, vx: 0, vz: 0, vy: 0 });
  ucus = false; anim = null; hedef = null; kivilcimSacildi = false;
  gecisT = 0; gecisIyi = 0; gecisBek = 0; gecisHiz = ind.matches ? 3 : 1; pencereGenis = false; muzikBasladi = false;
  Object.assign(el.pencere.style, { left: k.x + 'px', top: k.y + 'px', width: k.w + 'px', height: k.h + 'px', opacity: 1, transitionDuration: '', transitionDelay: '' });
  el.pencere.classList.remove('genis'); el.pencere.classList.add('acik');
  haliGoster(true); durumYap('gecis'); popGuncelle(); kamerayiUygula(); R.render(sahne, kamera);
  el.tablo.classList.add('gizli'); el.img.style.visibility = 'hidden';
  try { audio.sfx('gecis'); } catch (e) {}
  sonZaman = performance.now(); basla();
}

// resim yerdeyken beklenir: kareler düzene girmeden iniş başlamaz, takılma resmi yutmaz
const RESIM_SN = 2.0; // yere serili minyatür inişten önce bu kadar daha görünür
let gecisIyi = 0, gecisBek = 0;
function gecisBekle(ham) {
  if (gecisT < 0.25 && gecisBek < 2.5) { gecisBek += ham; gecisIyi = ham < 0.07 ? gecisIyi + 1 : 0; if (gecisIyi < 4) return; gecisBek = 9; }
  gecisAdim(Math.min(0.05, ham));
}
function gecisAdim(dt) {
  gecisT += dt * gecisHiz;
  const t = gecisT < 1.35 ? gecisT : Math.max(1.35, gecisT - RESIM_SN), s = SAYFA[lvResim()], y0 = zeminY(s.hx, s.hz);
  if (t > 0.25 && !pencereGenis) {
    pencereGenis = true;
    el.pencere.classList.add('genis');
    requestAnimationFrame(() => Object.assign(el.pencere.style, { left: '-8px', top: '-8px', width: 'calc(100% + 16px)', height: 'calc(100% + 16px)', opacity: 0 }));
  }
  if (t > 1.0 && !muzikBasladi) { muzikBasladi = true; if (gorunur) audio.music(muzikAdi(lvResim())); }
  const m = cikis((t - 0.25) / 1.6);
  mercek.sx = lerp(mercek0.sx, 0, m); mercek.sy = lerp(mercek0.sy, 0, m);
  // iniş: tepeden sayfanın önüne, figürler yükseldikçe ayağa kalkar
  const u = icCikis((t - 1.4) / 3.4), q = baslangic();
  const kb = kusBakisi(q);
  // önce resme yaklaşılır (yan tutulan telefonda düz resim küçücük kalıyor), minyatür ekranı doldurur; sonra dünya açılır
  const tn = Math.tan(FOV_UST / 2 * Math.PI / 180), yak = Math.min(ustH, Math.max(s.hh, s.hw / kamera.aspect) / (2 * tn * 0.86)), H = lerp(ustH, yak, icCikis((gecisT - 0.25) / 1.3));
  const P0 = [s.hx, y0 + H, s.hz], C1 = [s.hx, y0 + H * 0.75, s.hz + s.hh * 0.25], C2 = [kb.x, kb.y + 8, kb.z - 6], P3 = [kb.x, kb.y, kb.z];
  const b = i => { const w = 1 - u; return w * w * w * P0[i] + 3 * w * w * u * C1[i] + 3 * w * u * u * C2[i] + u * u * u * P3[i]; };
  kam.x = b(0); kam.y = b(1); kam.z = b(2);
  kam.yaw = 0; kam.pitch = lerp(-Math.PI / 2 + 1e-4, kb.pitch, icCikis((t - 1.9) / 2.9));
  kam.fov = lerp(FOV_UST, yuruFov(), u);
  if (!kivilcimSacildi && pop > 0.55) { kivilcimSacildi = true; for (let i = 0; i < 50; i++) havaiFisek.kivilcim(s.hx + rnd(-s.hw / 2, s.hw / 2), y0 + rnd(0.2, 1.5), s.hz + rnd(-s.hh / 2, s.hh / 2), rnd(-0.8, 0.8), rnd(0.6, 2.4), rnd(-0.8, 0.8), 'altin', 0.25); }
  if (t > 4.9) gecisiBitir();
}
function gecisiHizlandir() { gecisHiz = 5; el.pencere.style.transitionDuration = '0.35s'; el.pencere.style.transitionDelay = '0s'; }
function gecisiBitir() {
  mercek = { zoom: 1, sx: 0, sy: 0 };
  const q = baslangic();
  havadaDog(q); kam.fov = yuruFov();
  ucus = false;
  el.pencere.classList.remove('acik', 'genis');
  durumYap('dunya'); haliGoster(false); seviyeUygula(lvAfis >= 0 ? lvAfis : seviye());
  if (lvAfis >= 0) { const b = lvAfis; lvAfis = -1; bolge = muzikAdi(lvSayfa[0]); bolumAfis(b); } else ipucuGoster();
  listeYaz();
  try { el.sahne.focus({ preventScroll: true }); } catch (e) {}
}

function cik() {
  if (durum === 'yedek') { yedekKapat(); return; }
  turuBitir(); notKapat(); listeAc(false); gorevKartKapat();
  neyBitir(false); konusKapat(); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} tamEkranCik();
  try { audio.sfx('sayfa', { gain: 0.18 }); } catch (e) {}
  durumYap('duz');
  el.tablo.classList.remove('gizli'); el.img.style.visibility = '';
  el.pencere.classList.remove('acik', 'genis');
  if (gorunur) audio.music('d-halic');
  bolge = ''; girdi.yuk = 0; girdi.tuslar.clear(); resimGuncelle();
  dur();
  setTimeout(() => { try { el.gir.focus({ preventScroll: true }); } catch (e) {} }, 50);
}
function durumYap(d) { durum = d; kok.dataset.durum = d; el.sahne.tabIndex = d === 'dunya' ? 0 : -1; document.documentElement.classList.toggle('gz-kilit', d === 'dunya' || d === 'gecis'); }

// ============================================================ dünya
function yerlesim() {
  Object.values(SAYFA).forEach(s => {
    s.S = INSAN / s.ins; s.cz = 0;
    s.x0 = s.cx - LV_X * OL; s.x1 = s.cx + LV_X * OL; s.z0 = LV_Z0 * OL; s.z1 = LV_Z1 * OL;
    // yere serili minyatür (halı): girişin önünde
    s.hk = HALI_H / s.H; s.hw = s.W * s.hk; s.hh = HALI_H; s.hx = s.cx; s.hz = HALI_Z;
  });
  MEYDAN_K = { x: SAYFA.fil.cx, z: -25 * OL, r: 10 };
  Object.assign(MEYDAN_K, { x0: MEYDAN_K.x - 8, x1: MEYDAN_K.x + 8, z0: MEYDAN_K.z - 8, z1: MEYDAN_K.z + 8 });
}
const LV_AD = ['halic', 'fil', 'merdiven', 'kale'];
function lvAdi(x) { let en = 'halic', d0 = 1e9; for (const ad of LV_AD) { const d = Math.abs(SAYFA[ad].cx - x); if (d < d0) { d0 = d; en = ad; } } return en; }
function sayfaAdi(x, z) { const ad = lvAdi(x), s = SAYFA[ad]; return x >= s.x0 - 40 && x <= s.x1 + 40 ? ad : ''; }
function enYakinSayfa(x, z, lv) { return lv ? lvSayfa[0] : lvAdi(x); }
const yum2 = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// zeminin yüksekliği: kenarlarda alçak tepeler (sınır görünmesin), levele özgü su yolu, teras, tepe
function zeminY0(x, z) {
  const ad = lvAdi(x), s = SAYFA[ad], lx = x - s.cx, ax = Math.abs(lx);
  const e = Math.max(ax - (LV_X - 3), z - (LV_Z1 - 1), (LV_Z0 + 1) - z);
  let y = 0;
  if (e > 0) y += (1 - Math.exp(-e / 13)) * (8.5 + 3.5 * Math.sin(ax * 0.11 + z * 0.05) * Math.sin(z * 0.083 + 1.3)) + Math.sin(ax * 0.31) * Math.sin(z * 0.27) * 0.6 * yum2(0, 8, e);
  if (s.tip === 0) {
    const d = Math.max(yum2(12, 14.2, ax), yum2(16.2, 17.6, z)); y = lerp(-1.7, y, d);
    if (ax < 14.2 && z < LV_Z0 + 2) y = Math.min(y, lerp(-1.7, 0, yum2(12, 14.2, ax)));
  } else if (s.tip === 1) {
    for (const sx of [-1, 1]) { const r = Math.hypot(lx - sx * 33, z + 28); y += 2.6 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(r / 15, 1))); }
  } else if (s.tip === 2) {
    if (z < -22 && ax < LV_X - 4) y = Math.max(y, 2.6);
    else if (z < -14 && ax < 8.6) y = Math.max(y, 2.6 * sat((-14 - z) / 8));
  } else if (s.tip === 3) {
    const r = Math.hypot(lx, (z + 34) * 0.95); y += 4.4 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(r / 21, 1)));
  }
  return y;
}
function zeminY(x, z) { const c = SAYFA[lvAdi(x)].cx; return zeminY0(c + (x - c) / OL, z / OL); }
const kamH = () => kam.y - tabanY(kam.x, kam.z, kam.y - GOZ + 0.3);
const zeminDunya = (x, z) => zeminY(x, z);

// figürlerin dünyadaki yerleri (figurler.js bunları sorar)
const B = 1.65;
function figurYeri(ad) {
  const L = (lv, lx, lz, o = {}) => { const x = SAYFA[lv].cx + lx * OL, z = lz * OL; return { x, z, y: o.mutlak ?? zeminY(x, z) + (o.y || 0), yaw: o.yaw || 0, boy: o.boy || B, ...(o.ek || {}) }; };
  switch (ad) {
    case 'atesci': return L('kale', -13.5, -13, { yaw: 0.45 });
    case 'atesci2': return L('kale', 13.5, -13, { yaw: -0.45 });
    case 'ejder': return L('kale', 0, -9, { yaw: -Math.PI / 2 + 0.8, boy: 2.2 });
    case 'cuval': return L('kale', -11, 18, { yaw: 0.35, boy: 1.45 });
    case 'cuval2': return L('kale', 11, 18, { yaw: -0.35, boy: 1.45 });
    case 'kalabalik': { const b = 2.2; return L('kale', -19, -44, { yaw: 0.55, boy: b, ek: { rx: 6.6 / b, rz: 2.1 / b, h: 1.05 / b } }); }
    case 'kalabalik2': { const b = 2.2; return L('kale', 19, -44, { yaw: -0.55, boy: b, ek: { rx: 6.6 / b, rz: 2.1 / b, h: 1.05 / b } }); }
    case 'fil': return L('fil', 0, 9, { yaw: Math.PI, boy: 1.75, ek: { yol: 9 } });
    case 'mehter': return { x: 0, z: 4000, y: 0, yaw: 0, boy: B }; // mehter minyatürü çıkarıldı; figür gizli
    case 'erkan': return L('merdiven', -5.6, -10.2, { yaw: 0.2 });
    case 'erkan2': return L('merdiven', 5.6, -10.2, { yaw: -0.2 });
    case 'kocek': return L('halic', -4.6, -2, { mutlak: IP_Y, boy: 1.5 });
    case 'kilic': return L('halic', 4.6, -2, { mutlak: IP_Y, boy: 1.5 });
    case 'tulumba': return { x: MEYDAN_K.x - 9.5, z: MEYDAN_K.z, y: 0, yaw: Math.PI / 2, boy: B };
    case 'nahilAlay': return L('fil', 0, 17, { yaw: Math.PI, boy: 1 });
    case 'leylek': return { ...figurYeri('leylekKule'), yaw: 0.4 };
    case 'leylekKule': { const s = SAYFA.kale, k = KESME.kale_kale, olc = 1.5, w = (k[4] - k[2]) * s.S * olc, h = (k[5] - k[3]) * s.S * olc, z = -33 * OL;
      return { x: s.cx + (0.87 - 0.5) * w, z: z - 0.15, y: zeminY(s.cx, z) + 0.513 * h, boy: 1.4 }; }
    case 'kaleOn': return L('kale', 5, -21, { boy: 1 });
    // ney çalınan yer: ejderha minyatürdeki gibi yandan görünür
    case 'neyYeri': case 'neyBak': { const e = figurYeri('ejder'), a = e.yaw + 0.98, d = ad === 'neyBak' ? 0 : 19.5, o = 3.6; const x = e.x + Math.cos(e.yaw) * o + Math.cos(a) * d, z = e.z - Math.sin(e.yaw) * o - Math.sin(a) * d; return { ...e, x, z, y: zeminDunya(x, z) }; }
    case 'cikis': return L('kale', 0, 6, { boy: 1 });
  }
  return null;
}
const IP_Y = 6.2, SU_Y = -0.38;

let lvGrup = {};
let kurulum = null;
const nefes = () => new Promise(r => { let bitti = false; const git = () => { if (!bitti) { bitti = true; setTimeout(r, 0); } }; requestAnimationFrame(git); setTimeout(git, 50); });
let canli = null;
async function dunyaKurIc() {
  yerlesim();
  // telefonda kenar yumuşatma kapalı: yüksek çözünürlüklü küçük ekranda fark görünmez, kare hızı belirgin artar
  R = new T.WebGLRenderer({ canvas: el.tuval, antialias: !document.documentElement.classList.contains('yavas'), powerPreference: 'high-performance' });
  R.outputColorSpace = T.LinearSRGBColorSpace;   // renkler minyatürdeki gibi, dönüşümsüz
  R.setPixelRatio(1);
  aa = !!(R.getContext().getContextAttributes() || {}).antialias;
  sahne = new T.Scene();
  kamera = new T.PerspectiveCamera(56, 1, 0.25, 700);
  kamera.rotation.order = 'YXZ';
  dunya = new T.Group(); sahne.add(dunya);
  const gizliyseGec = function (z) { if (this.visible) T.Object3D.prototype.updateMatrixWorld.call(this, z); }; // görünmeyen sayfanın düğümleri her karede dolaşılmasın
  LV_AD.forEach(ad => { lvGrup[ad] = new T.Group(); lvGrup[ad].updateMatrixWorld = gizliyseGec; dunya.add(lvGrup[ad]); sayfaObje[ad] = [lvGrup[ad]]; });
  const v4 = () => new T.Vector4(0, -999, 0, 1), v3 = () => new T.Vector3(0, 0, 0);
  ortak = {
    uZaman: { value: 0 }, uL: { value: Array.from({ length: 8 }, v4) }, uLc: { value: Array.from({ length: 8 }, v3) },
    uSis: { value: new T.Vector3(0.12, 0.18, 0.31) }, uSisD: { value: new T.Vector2(70, 300) }, uOlcek: { value: 500 }, uGece: { value: gece },
    uGur: { value: gurultuDoku() }, uDpr: { value: 1 }, uFlas: { value: 0 }, uPop: { value: 1 }, uKonus: { value: new T.Vector4(1e6, 1e6, 0, 0) },
    uGunesH: { value: null }, uGunesM: { value: new T.Matrix4() }, uGunesA: { value: 0 },
  };
  Object.values(doku).forEach(t => { t.anisotropy = document.documentElement.classList.contains('yavas') ? 2 : 8; }); // keskin doku; yavaş cihazda hafif
  ['zemin', 'su'].forEach(a => { if (doku[a]) { doku[a].wrapS = doku[a].wrapT = T.RepeatWrapping; doku[a].needsUpdate = true; } });

  // dünya tek seferde kurulunca sayfa 1-2,5 sn donuyordu: adımlar arasında tarayıcıya nefes aldırılır, yükleme çubuğu akar
  gokKur(); await nefes(); await zeminKur(); await nefes(); sayfalarKur(); await nefes(); kesmelerKur(); await nefes(); kandilKur();
  havaiFisek = fisekSistemi();
  if (!document.documentElement.classList.contains('yavas')) havaTozuKur(); // süzülen toz: yavaş cihazda yok
  await nefes();
  fig = await figurlerKur({ T, modeller, nefes, dunya, ortak, GL: GL_ORTAK, carp: carpFigur, yer: figurYeri,
    kivilcim: havaiFisek.kivilcim, fisekAt: havaiFisek.fisekAt, suAt: havaiFisek.suAt, ses: sesCal });
  await nefes();
  await yapilarKur(fig.yapi);
  fig.tumu.forEach(f => { f.kok.updateMatrixWorld = gizliyseGec; });
  canli = canlilikKur({ T, R, sahne, gokGrubu, ortak, GL: GL_ORTAK, hafif: HAFIF, zeminY }); await nefes();
  hedefIsaretKur(); await nefes();
  golgeKur(); gunesKur(); await nefes();
  // dokular ekran kartına önceden, birer birer gönderilir (ilk karede hepsi birden gitmesin)
  for (const t of Object.values(doku)) { try { R.initTexture(t); } catch (e) {} await nefes(); }
  geceUygula(true);
  boyutla();
  // gölgelendiriciler arka planda derlenir (ilk karede topluca derlenip ekranı dondurmasın)
  try { if (R.compileAsync) await Promise.race([R.compileAsync(sahne, kamera), new Promise(r => setTimeout(r, 4000))]); } catch (e) {}
  await isit();
  dunyaKuruldu = true;
}
// ilk kareler yükleme çubuğunun arkasında çizilir: gölgelendirici ve tamponlar girişte değil burada hazırlanır
async function isit() {
  const eski = { ...kam }, s = SAYFA[lvResim()], gor = dunya.visible, on = Object.values(lvGrup).map(g => g.visible), ek = pop, q = baslangic(), px = new Uint8Array(4), gl = R.getContext();
  try {
    for (const ad in lvGrup) lvGrup[ad].visible = ad === lvResim();
    lvSayfa = BOLUM[lvNo()].sayfa; gunesCiz();
    if (fig) fig.donustur(1); fig && fig.yapi.serpmeGuncelle(q.x, q.z, 0.5);
    for (const [x, y, z, yaw, pitch] of [[s.hx, zeminY(s.hx, s.hz) + 14, s.hz, 0, -1.57], [q.x, zeminY(q.x, q.z) + 14, q.z, 0, -0.5], [q.x, zeminY(q.x, q.z) + GOZ, q.z, 0, -0.1], [q.x, zeminY(q.x, q.z) + GOZ, q.z, 1.6, -0.1], [q.x, zeminY(q.x, q.z) + GOZ, q.z, -1.6, -0.1]]) {
      Object.assign(kam, { x, y, z, yaw, pitch, fov: 52 }); kamerayiUygula(); R.render(sahne, kamera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); await nefes();
    }
  } catch (e) { console.warn('gezinti ısınma', e); }
  Object.assign(kam, eski); dunya.visible = gor; Object.values(lvGrup).forEach((g, i) => { g.visible = on[i]; }); if (fig) fig.donustur(ek);
}
function dunyaKur() { return kurulum || (kurulum = dunyaKurIc().catch(e => { kurulum = null; throw e; })); }

// ---------- temas gölgeleri: minyatür gibi ışıksız kalsın diye gölge haritası yok; dipte yumuşak, sıcak bir koyuluk ----------
const golgeU = { value: null };
let golgeFig = null, golgeA = null;
function golgeKur() {
  // duran yapılar: çarpışma daireleri ve duvarlar 2048x1024 bir dokuya bir kez çizilir (dünya: x -720..720, z -363..363)
  const W = 1024, H = W / 2, sx = W / 1440, sz = H / 726, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), kx = x => (x + 720) * sx, kz = z => (z + 363) * sz, ox = 0.3, oz = -0.48;
  for (const c of carpisma) {
    if (c.ax !== undefined) {
      const w = Math.max(0.6, c.r * 2) * sx, m = 1.6 * sx;
      g.lineCap = 'round'; g.strokeStyle = '#000';
      [[2.2, 0.18], [1.4, 0.22], [0.7, 0.26], [0.2, 0.3]].forEach(([k, a]) => { g.globalAlpha = a; g.lineWidth = w + m * k;
        g.beginPath(); g.moveTo(kx(c.ax + ox * c.r * 0.4), kz(c.az + oz * c.r * 0.4)); g.lineTo(kx(c.bx + ox * c.r * 0.4), kz(c.bz + oz * c.r * 0.4)); g.stroke(); });
    } else if (c.r > 0.2 && c.r < 12) {
      const x = kx(c.x + ox * c.r * 0.35), z = kz(c.z + oz * c.r * 0.35), r = (c.r * 1.1 + 1.9) * sx, ic = Math.min(0.8, c.r * sx / r);
      const gr = g.createRadialGradient(x, z, 0, x, z, r); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(ic, 'rgba(0,0,0,.72)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.ellipse(x, z, r, r * sz / sx, 0, 0, Math.PI * 2); g.fill();
    }
  }
  const d = g.getImageData(0, 0, W, H).data, v = new Uint8Array(W * H);
  for (let i = 0; i < v.length; i++) v[i] = d[i * 4 + 3];
  const t = new T.DataTexture(v, W, H, T.RedFormat, T.UnsignedByteType);
  t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; golgeU.value = t;
  // figürler: her figürün altında, onunla yürüyen yumuşak bir leke (tek çizim)
  if (!fig) return;
  const n = fig.tumu.length, geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  golgeA = new T.InstancedBufferAttribute(new Float32Array(n), 1); golgeA.setUsage(T.DynamicDrawUsage); geo.setAttribute('aA', golgeA);
  golgeFig = new T.InstancedMesh(geo, new T.ShaderMaterial({
    uniforms: { uGece: ortak.uGece },
    vertexShader: `attribute float aA; varying vec2 vUv; varying float vA, vD;
      void main(){ vUv=uv; vA=aA; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vec4 mv=viewMatrix*w; vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uGece; varying vec2 vUv; varying float vA, vD;
      void main(){ float d=length(vUv-0.5)*2.; float a=smoothstep(1.,0.2,d)*vA*mix(0.5,0.26,uGece)*(1.-clamp((vD-70.)/90.,0.,1.));
        if(a<0.004) discard; gl_FragColor=vec4(0.2,0.13,0.08,a); }`,
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }), n);
  golgeFig.instanceMatrix.setUsage(T.DynamicDrawUsage); golgeFig.frustumCulled = false; golgeFig.renderOrder = -1;
  dunya.add(golgeFig);
}
// ---------- güneş gölgesi: her sayfada duran nesneler bir kez derinlik dokusuna çizilir; karede ek yük bindirmez ----------
let gunesRT = null, gunesK = null, gunesMat = null, gunesSay = 0;
const golgeVer = o => o.traverse(m => { if (m.isMesh && fig.yapi.boyaMi(m.material)) m.layers.enable(3); });
function gunesKur() {
  const n = kaba.matches || document.documentElement.classList.contains('yavas') ? 2048 : Math.min(4096, R.capabilities.maxTextureSize);
  gunesRT = new T.WebGLRenderTarget(n, n, { depthBuffer: true, generateMipmaps: false });
  const d = gunesRT.depthTexture = new T.DepthTexture(n, n, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter;
  gunesK = new T.OrthographicCamera(-150, 150, 118, -118, 10, 520); gunesK.layers.set(3);
  gunesMat = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 });
}
function gunesCiz() {
  if (!gunesRT || !fig) return;
  const c = SAYFA[lvSayfa[0]].cx, z = lvSayfa[0] === 'halic' ? -14 : -4;
  gunesK.position.set(c - 0.5085 * 260, 0.6918 * 260, z + 0.5127 * 260); gunesK.lookAt(c, 0, z); gunesK.updateMatrixWorld();
  fig.yapi.serpmeGuncelle(c, z, 1, true);
  const on = R.getRenderTarget(), ov = sahne.overrideMaterial, gz = dunya.visible; ortak.uGunesH.value = null; dunya.visible = true;
  sahne.overrideMaterial = gunesMat; R.setRenderTarget(gunesRT); R.clear(); R.render(sahne, gunesK); R.setRenderTarget(on); sahne.overrideMaterial = ov; dunya.visible = gz;
  ortak.uGunesM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(gunesK.projectionMatrix).multiply(gunesK.matrixWorldInverse);
  ortak.uGunesH.value = gunesRT.depthTexture; ortak.uGunesA.value = 1; gunesSay++;
}
let _gm, _gp, _gs, _gq;
function golgeGuncelle() {
  if (!golgeFig) return;
  if (!_gm) { _gm = new T.Matrix4(); _gp = new T.Vector3(); _gs = new T.Vector3(); _gq = new T.Quaternion(); }
  golgeFig.visible = pop > 0.6;
  if (!golgeFig.visible) return;
  const tum = fig.tumu;
  for (let i = 0; i < tum.length; i++) {
    const f = tum[i]; let a = 0, gor = f.kok.visible && !f.gizli;
    for (let o = f.kok.parent; gor && o && o !== dunya; o = o.parent) gor = o.visible;
    if (gor) {
      f.kok.getWorldPosition(_gp); f.kok.getWorldScale(_gs);
      let y = _gp.y; const z0 = zeminY(_gp.x, _gp.z);
      if (f.ucus || y - z0 > 0.4) y = Math.max(z0, ustBul(_gp.x, _gp.z, y + 0.2));
      const h = _gp.y - y; a = Math.max(0, 1 - h / 7) * pop;
      const k = (f.w || 1.4) * _gs.x * (1 + h * 0.08);
      const ex = f.Rx ? f.Rx * 2.3 * _gs.x : k, ez = f.Rz ? f.Rz * 2.3 * _gs.x : k * 0.85;
      _gq.setFromAxisAngle(_gs.set(0, 1, 0), f.kok.rotation.y);
      _gm.compose(_gp.set(_gp.x + 0.22, y + 0.04, _gp.z - 0.24), _gq, _gs.set(ex, 1, ez));
    } else _gm.makeScale(0, 0, 0);
    golgeFig.setMatrixAt(i, _gm); golgeA.array[i] = a;
  }
  golgeFig.instanceMatrix.needsUpdate = true; golgeA.needsUpdate = true;
}

// ---------- gölgelendiriciler ----------
const GL_ORTAK = `
uniform highp sampler2DShadow uGunesH; uniform mat4 uGunesM; uniform float uGunesA;
const vec3 GUNES=vec3(-0.5085,0.6918,0.5127);
uniform vec4 uL[8]; uniform vec3 uLc[8]; uniform vec3 uSis; uniform vec2 uSisD; uniform float uGece;
vec3 havuz(vec3 p){ if(uGece<0.01) return vec3(0.); vec3 s=vec3(0.); for(int i=0;i<8;i++){ float d=distance(p.xz,uL[i].xz)+abs(p.y-uL[i].y)*0.25; float k=clamp(1.-d/uL[i].w,0.,1.); s+=uLc[i]*k*k; } return s*uGece; }
// güneşi görüyor mu: 1 ışık, 0 gölge (kenarı yumuşak)
float golgeIsik(vec3 w, vec3 n){ if(uGunesA<0.01) return 1.; vec3 q=(uGunesM*vec4(w+n*0.16+GUNES*0.12,1.)).xyz; if(q.x<0.01||q.x>0.99||q.y<0.01||q.y>0.99||q.z>1.) return 1.;
  ${matchMedia('(pointer: coarse)').matches || document.documentElement.classList.contains('yavas') ? 'return mix(1.,texture(uGunesH,q),uGunesA);' : ''}
  float r=0.00042; float g=texture(uGunesH,q)*0.28;
  g+=(texture(uGunesH,q+vec3(r,r*0.4,0.))+texture(uGunesH,q+vec3(-r*0.4,r,0.))+texture(uGunesH,q+vec3(-r,-r*0.4,0.))+texture(uGunesH,q+vec3(r*0.4,-r,0.)))*0.18;
  return mix(1.,g,uGunesA); }
vec3 sis(vec3 c,float d){ c=max(mix(vec3(dot(c,vec3(0.3,0.59,0.11))),c,1.12),0.); vec3 k=min(c,1.); c=mix(c,k*k*(3.-2.*k)+(c-k),0.2); return mix(c,uSis,clamp((d-uSisD.x)/(uSisD.y-uSisD.x),0.,1.)*0.92); }`;
const VS_DUZ = `varying vec3 vW; varying float vD; varying vec2 vUv;
void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mv=viewMatrix*w; vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`;
const VS_KESME = `uniform float uZaman,uMod,uGen,uTohum; uniform vec2 uBoy;
varying vec2 vUv; varying vec3 vW; varying float vD;
void main(){
  vUv=uv; vec3 p=position; float u=uv.x, v=uv.y;
  if(uMod>1.5&&uMod<2.5){ float k=1.0-u;
    p.z+=sin(uZaman*5.0-u*7.0+uTohum)*0.16*uBoy.x*k*uGen; p.y+=sin(uZaman*3.0-u*5.0+uTohum)*0.03*uBoy.y*k; }
  else if(uMod>2.5){ float k=v*v;
    p.x+=sin(uZaman*1.3+uTohum)*0.014*uBoy.y*k*uGen; p.y*=1.0+0.007*sin(uZaman*2.1+uTohum*1.7)*uGen; }
  vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vec4 mv=viewMatrix*w; vD=length(mv.xyz); gl_Position=projectionMatrix*mv;
}`;
const FS_KESME = `uniform sampler2D map; uniform float uAmb;
varying vec2 vUv; varying vec3 vW; varying float vD;
${GL_ORTAK}
void main(){
  vec4 t=texture2D(map,vUv);
#ifdef A2C
  if(t.a<0.06) discard; float a=smoothstep(0.25,0.6,t.a);
#else
  if(t.a<0.45) discard; float a=1.0;
#endif
  vec3 c=t.rgb;
  if(!gl_FrontFacing){ c=mix(vec3(0.86,0.8,0.66),c*0.7,0.3); } // arka yüz: boyası sızmış âhar kâğıt
  c*=mix(1.0,uAmb,uGece)+havuz(vW);
  gl_FragColor=vec4(sis(c,vD),a);
}`;

function kesmeMat(tex, w, h, o = {}) {
  const m = new T.ShaderMaterial({
    uniforms: { ...ortak, map: { value: tex }, uMod: { value: o.mod || 0 }, uGen: { value: o.gen ?? 1 }, uTohum: { value: Math.random() * 10 },
      uBoy: { value: new T.Vector2(w, h) }, uAmb: { value: o.amb ?? 0.82 } },
    vertexShader: VS_KESME, fragmentShader: FS_KESME, side: T.DoubleSide,
  });
  if (aa) { m.defines = { A2C: 1 }; m.alphaToCoverage = true; }
  return m;
}
// çarpışma: daireler ızgaraya (hücre başına liste), doğrular ve hareketli figürler ayrı listelerde
const IZ = 10, IZ_PAY = 2.6, izgara = new Map(), carpDog = [], carpDin = [];
const izHucre = (x, z) => izgara.get(Math.floor(x / IZ) * 100003 + Math.floor(z / IZ));
function carp(x, z, r) {
  const c = { x, z, r, s: lvAdi(x) }; carpisma.push(c);
  const m = r + IZ_PAY;
  for (let ix = Math.floor((x - m) / IZ); ix <= Math.floor((x + m) / IZ); ix++)
    for (let iz = Math.floor((z - m) / IZ); iz <= Math.floor((z + m) / IZ); iz++) { const k = ix * 100003 + iz; let a = izgara.get(k); if (!a) izgara.set(k, a = []); a.push(c); }
  return c;
}
function carpDogru(ax, az, bx, bz, r) { const c = { ax, az, bx, bz, r, s: lvAdi((ax + bx) / 2) }; carpisma.push(c); carpDog.push(c); return c; }
// figürler (yürüyen fil dahil) her karede yerinden okunur
function carpFigur(x, z, r) { const c = { x, z, r, s: lvAdi(x) }; carpDin.push(c); return c; }
// üstüne çıkılabilen yüzeyler (dünya koordinatı): k düz kutu, d düz daire, p piramit dam, c koni dam, h kubbe
const ustler = [];
function ustEkle(p) { p.s = lvAdi(p.x ?? (p.x0 + p.x1) / 2); ustler.push(p); return p; }
function ustYuk(p, x, z) {
  if (p.t === 'k') return x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 ? p.y : -1e9;
  const dx = x - p.x, dz = z - p.z;
  if (p.t === 'p') { const u = Math.max(Math.abs(dx) / p.hx, Math.abs(dz) / p.hz); return u <= 1 ? p.y1 - (p.y1 - p.y0) * u : -1e9; }
  const d2 = dx * dx + dz * dz; if (d2 > p.r * p.r) return -1e9;
  if (p.t === 'd') return p.y;
  if (p.t === 'c') return p.y1 - (p.y1 - p.y0) * Math.sqrt(d2) / p.r;
  return p.y + Math.sqrt(p.r * p.r - d2);
}
// (x,z) üstündeki, maxY'yi aşmayan en yüksek yüzey
function ustBul(x, z, maxY) { let en = -1e9; for (const p of ustler) { if (!lvSayfa.includes(p.s)) continue; const h = ustYuk(p, x, z); if (h > en && h <= maxY) en = h; } return en; }
function tabanY(x, z, maxY) { return Math.max(zeminY(x, z), ustBul(x, z, maxY)); }

// ---------- hazır dokular: gürültü ve bulutlar her karede yeniden hesaplanmasın ----------
const HAFIF = kaba.matches || document.documentElement.classList.contains('yavas');
function gurultuDoku() {
  const v = new Uint8Array(65536); let t = 9176; for (let i = 0; i < v.length; i++) { t = (t * 16807) % 2147483647; v[i] = (t >> 8) & 255; }
  const d = new T.DataTexture(v, 256, 256, T.RedFormat, T.UnsignedByteType); d.wrapS = d.wrapT = T.RepeatWrapping; d.minFilter = d.magFilter = T.LinearFilter; d.generateMipmaps = false; d.needsUpdate = true; return d;
}
const GL_BULUT = `// çin bulutu: yatay şerit hâlinde dizilen loblar, ince lâcivert kontur, içte kıvrım halkaları
      void bulut(vec2 p, vec2 c, float k, float tohum, inout float emin, inout float kivrim){
        for(int j=0;j<5;j++){
          float fj=float(j), orta=1.-abs(fj-2.)*0.5;
          vec2 m=c+vec2((fj-2.)*1.05*k, (orta*0.3+sin(fj*2.3+tohum)*0.06)*k);
          float r=(0.5+0.1*h21(vec2(fj,tohum))+0.2*orta)*k;
          vec2 d=p-m; d.x=mod(d.x+31.4159,62.8318)-31.4159;
          vec2 dq=d*vec2(0.55,1.); float rr=length(dq), e=rr-r;
          emin=min(emin,e);
          // lobun tepesinde kıvrılan tek çizgi (sarmal)
          float an=atan(dq.y,dq.x), sp=rr-(0.18+0.07*an)*k;
          kivrim=max(kivrim,smoothstep(0.035,0.0,abs(sp-0.12*k))*step(0.,dq.y)*step(rr,r*0.72));
        }
      }`;
const GL_OBEK = `        bulut(bp,vec2(-27.,2.2),0.68,1.,emin,kivrim); bulut(bp,vec2(-19.,3.4),0.58,2.,emin,kivrim);
        bulut(bp,vec2(-11.,1.9),0.76,3.,emin,kivrim); bulut(bp,vec2(-3.,3.1),0.61,4.,emin,kivrim);
        bulut(bp,vec2(5.,2.1),0.72,5.,emin,kivrim);   bulut(bp,vec2(13.,3.5),0.58,6.,emin,kivrim);
        bulut(bp,vec2(21.,2.3),0.68,7.,emin,kivrim); bulut(bp,vec2(28.5,3.3),0.54,8.,emin,kivrim);`;
// telefonda gökteki 40 lobluk bulut şeridi bir kez çizilir, sonra yalnızca okunur
function bulutDoku() {
  const rt = new T.WebGLRenderTarget(Math.min(4096, R.capabilities.maxTextureSize), 288, { depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping });
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 vUv; float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      ${GL_BULUT}
      void main(){ vec2 bp=vec2(vUv.x*62.8318,vUv.y*4.3+0.6); float emin=9., kivrim=0.;
      ${GL_OBEK}
      gl_FragColor=vec4(clamp((emin+0.35)*2.,0.,1.),kivrim,0.,1.); }` }));
  m.frustumCulled = false; const s = new T.Scene(); s.add(m); R.setRenderTarget(rt); R.render(s, new T.Camera()); R.setRenderTarget(null); m.geometry.dispose(); m.material.dispose(); return rt.texture;
}

// ---------- gök: Levnî minyatürlerindeki gibi düz boyalı kubbe (gündüz âhar ve çin bulutları, gece lacivert ve altın yıldızlar) ----------
function gokKur() {
  gokGrubu = new T.Group(); sahne.add(gokGrubu);
  const gok = new T.Mesh(new T.SphereGeometry(500, 48, 24), new T.ShaderMaterial({
    uniforms: { uFlas: ortak.uFlas, uGece: ortak.uGece, uZaman: ortak.uZaman, uGur: ortak.uGur, uBulut: { value: HAFIF ? bulutDoku() : null } }, defines: HAFIF ? { BULUT_DOKU: 1 } : {},
    vertexShader: `varying vec3 vY; void main(){ vY=position; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: `uniform float uFlas,uGece,uZaman; varying vec3 vY;
      // Levnî minyatürlerindeki gibi düz boyalı gök: gündüz âhar kâğıdı rengi ve çin bulutları; gece koyu lacivert, altın noktalı yıldızlar, ince hilal
      float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      uniform highp sampler2D uGur; float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return textureLod(uGur,(i+f+0.5)/256.,0.).r; }
      const float PI=3.14159265;
${GL_BULUT}
      uniform highp sampler2D uBulut;
      void main(){
        vec3 d=normalize(vY); float h=d.y, t=uZaman, az=atan(d.z,d.x), el=asin(clamp(h,-1.,1.));
        float hh=max(h,0.);
        // kâğıt lifi ve fırça izi (çok hafif)
        vec2 kp=vec2(az*80.,el*80.); float lif=vn(kp*vec2(1.,6.))*0.5+vn(kp*0.35)*0.5;
        // ---- gündüz: ufukta açık âhar, yukarı doğru altın sarısı ve soluk lâcivert şerit
        vec3 ahar=vec3(0.97,0.91,0.76), altin=vec3(0.95,0.84,0.58), mavi=vec3(0.45,0.68,0.74);
        vec3 gun=mix(ahar,altin,smoothstep(0.02,0.2,hh));
        gun=mix(gun,vec3(0.78,0.83,0.72),smoothstep(0.14,0.42,hh)); gun=mix(gun,mavi,smoothstep(0.34,0.95,hh)*0.85);
        float gs=max(dot(d,vec3(-0.5085,0.6918,0.5127)),0.); gun+=vec3(0.22,0.17,0.07)*pow(gs,6.)+vec3(0.5,0.4,0.2)*pow(gs,220.);
        gun*=0.965+0.05*lif;
        // altın varak serpintisi
        vec2 vq=vec2(az*60./PI,el*60./PI*1.6); vec2 vi=floor(vq), vf=fract(vq)-0.5; float vh=h21(vi);
        gun=mix(gun,vec3(0.98,0.85,0.48),step(0.93,vh)*smoothstep(0.12,0.04,length(vf-(vec2(h21(vi+3.),h21(vi+7.))-0.5)*0.6))*0.7*smoothstep(0.08,0.3,hh));
        // çin bulutları: altı öbek, ufka yakın yüksekliklerde, yavaşça kayar
        vec2 bp=vec2(az*10.+t*0.02, el*10.);
        float emin=9., kivrim=0.;
        // bulutlar yalnız ufka yakın bir şeritte: şeridin dışındaki gökte 40 lob hesabını atla (telefonda büyük kazanç)
        if(bp.y>0.6&&bp.y<4.9){
#ifdef BULUT_DOKU
        vec2 bt=textureLod(uBulut,vec2(bp.x/62.8318,(bp.y-0.6)/4.3),0.).rg; emin=bt.r*0.5-0.35; kivrim=bt.g;
#else
${GL_OBEK}
#endif
        }
        vec3 bR=vec3(0.97,0.96,0.92);
        float dolu=smoothstep(0.025,-0.025,emin), kontur=smoothstep(0.034,0.012,abs(emin+0.012));
        vec3 gunB=mix(gun,mix(vec3(0.9,0.89,0.87),vec3(1.,0.985,0.95),smoothstep(-0.02,-0.3,emin)),dolu);
        gunB=mix(gunB,vec3(0.45,0.58,0.76),kivrim*dolu*0.6);
        gunB=mix(gunB,vec3(0.3,0.44,0.62),kontur*0.75);
        // ---- gece: düz koyu lacivert, ufka doğru hafif yeşilimsi kurşuni (kale minyatüründeki gibi)
        vec3 gece=mix(vec3(0.1,0.14,0.2),vec3(0.035,0.045,0.11),smoothstep(0.,0.45,hh));
        gece*=0.92+0.14*lif;
        gece+=vec3(0.26,0.13,0.05)*smoothstep(0.,0.05,hh)*smoothstep(0.2,0.05,hh)*0.5; // ufukta şenliğin kandil ve meşale ışığı
        if(uGece>0.001){ // gündüzken yıldız ve hilal hesabı yok
        // yıldızlar: sık altın noktalar ve seyrek altı köşeli yıldızlar
        vec2 sq=vec2(az*90./PI,el*90./PI*1.0); vec2 si=floor(sq), sf=fract(sq)-0.5; float sh=h21(si);
        vec2 so=(vec2(h21(si+1.7),h21(si+9.1))-0.5)*0.6;
        float nokta=step(0.55,sh)*smoothstep(0.09,0.03,length(sf-so))*(0.55+0.45*sin(t*1.3+sh*40.));
        vec2 yq=vec2(az*14./PI,el*14./PI); vec2 yi=floor(yq), yf=fract(yq)-0.5; float yh=h21(yi+31.);
        vec2 yd=yf-(vec2(h21(yi+5.),h21(yi+8.))-0.5)*0.5; float ya=atan(yd.y,yd.x), yr=length(yd);
        float yildiz=step(0.6,yh)*smoothstep(0.012,0.0,yr-0.085*(0.45+0.55*pow(abs(cos(ya*3.)),3.)));
        vec3 yR=vec3(1.,0.86,0.45);
        gece=mix(gece,yR,(nokta*0.85+yildiz)*smoothstep(0.05,0.18,h));
        // ince hilal: altın, halesiz
        vec3 ayY=normalize(vec3(-0.55,0.42,-0.72)); vec3 ayS=normalize(cross(ayY,vec3(0.,1.,0.))), ayU=cross(ayS,ayY);
        vec2 ap=vec2(dot(d,ayS),dot(d,ayU))/max(dot(d,ayY),0.01);
        float ra=length(ap), rb=length(ap-vec2(0.028,0.016));
        float hil=smoothstep(0.072,0.066,ra)*smoothstep(0.06,0.066,rb)*step(0.,dot(d,ayY));
        gece=mix(gece,vec3(1.,0.88,0.5),hil);
        }
        vec3 c=mix(gunB,gece,uGece);
        c+=vec3(1.,0.78,0.48)*uFlas*(0.25+0.75*(1.-max(h,0.)));
        gl_FragColor=vec4(c,1.); }`,
    side: T.BackSide, depthWrite: false,
  }));
  gok.renderOrder = 1.5;   // gök en son: yapıların, ağaçların örttüğü yer boyanmaz
  gokGrubu.add(gok);
}

// ---------- zemin: her levelin kendi doğal toprağı; kenarlarda tepeler ----------
const FS_ZEMIN = `uniform sampler2D zemin, uGolge; uniform float uTip, uMx, uZaman; varying vec3 vW, vN; varying float vD; ${'${GL_ORTAK}'}
  float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  uniform highp sampler2D uGur; float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return textureLod(uGur,(i+f+0.5)/256.,0.).r; }
  float fbm(vec2 p){ return vn(p)*0.55+vn(p*2.3+7.)*0.3+vn(p*5.1+3.)*0.15; }
  vec3 dose(vec2 p, vec3 a, vec3 b){ vec2 q=p/2.2; q.x+=0.5*mod(floor(q.y),2.); vec2 id=floor(q); vec2 f=fract(q); float uz=1.-smoothstep(0.1,0.4,max(fwidth(q.x),fwidth(q.y)));
    float g=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); vec3 c=mix(a,b,h2(id)*0.55); c*=0.94+0.1*vn(p*3.); return mix(c,mix(c*0.7,c,smoothstep(0.012,0.05,g)),uz); }
  // toprak yol: ince kum, tekerlek izi, gömülü çakıllar
  vec3 yolR(vec2 p, vec3 a){ float b=fbm(p*0.22), ince=vn(p*7.); vec3 c=a*(0.86+0.26*b)*(0.95+0.09*ince); c=mix(c,a*vec3(0.86,0.84,0.8),smoothstep(0.56,0.74,vn(p*vec2(0.9,0.12)+4.))*0.4);
    vec2 q=p*1.9; vec2 id=floor(q); float r=h2(id); vec2 m=fract(q)-0.5-(vec2(r,fract(r*7.3))-0.5)*0.5; float bo=0.07+0.13*fract(r*31.), d=length(m*vec2(1.,1.25)), uz=(1.-smoothstep(0.12,0.4,max(fwidth(q.x),fwidth(q.y))))*step(0.66,r);
    c*=1.-0.22*uz*smoothstep(bo+0.06,bo,length(m*vec2(1.,1.25)+vec2(-0.03,0.035))); return mix(c,mix(vec3(0.8,0.74,0.62),vec3(0.62,0.58,0.52),fract(r*13.))*(1.05-0.9*m.y),uz*smoothstep(bo,bo-0.03,d)); }
  void main(){
    vec2 Lw=vec2(vW.x-uMx, vW.z); vec2 L=Lw/OLG; float ax=abs(L.x);
    // elle çizilmiş gibi oynak kenarlar
    float oy=(fbm(vW.xz*0.55)-0.5)*0.62+(vn(vW.xz*3.1)-0.5)*0.16; float axo=ax+oy; vec2 Lo=L+oy;
    vec3 t=texture2D(zemin,vW.xz/7.).rgb; float doku=dot(t,vec3(0.4,0.45,0.15));
    float gen=fbm(vW.xz*0.035), orta=fbm(vW.xz*0.16+11.), ince=vn(vW.xz*vec2(5.,2.2));
    vec3 koyuY,acikY,kuruY; // çimenin üç tonu
    if(uTip<0.5){ koyuY=vec3(0.31,0.47,0.22); acikY=vec3(0.55,0.68,0.32); kuruY=vec3(0.72,0.71,0.4); }
    else if(uTip<1.5){ koyuY=vec3(0.31,0.48,0.3); acikY=vec3(0.52,0.67,0.41); kuruY=vec3(0.68,0.72,0.47); }
    else if(uTip<2.5){ koyuY=vec3(0.33,0.49,0.23); acikY=vec3(0.58,0.7,0.33); kuruY=vec3(0.74,0.73,0.42); }
    else { koyuY=vec3(0.3,0.45,0.22); acikY=vec3(0.53,0.65,0.31); kuruY=vec3(0.7,0.68,0.38); }
    vec3 c=mix(koyuY,acikY,smoothstep(0.25,0.75,orta*0.6+gen*0.4)); c=mix(c,kuruY,smoothstep(0.52,0.78,gen)*0.55);
    float uzk=1.-smoothstep(25.,90.,vD); c*=mix(1.,0.84+0.32*ince,uzk*0.75)*(0.82+0.42*doku);
    float fir=vn(vec2(vW.x*0.35+vW.z*0.6, vW.z*0.35-vW.x*0.6)*vec2(1.,5.)); float yy=vW.y; float cim=1.;
    c=mix(c,c*vec3(1.12,1.1,0.98),smoothstep(1.,7.,yy)*0.6);
    vec3 toprak=vec3(0.78,0.65,0.43), tas=vec3(0.86,0.8,0.66);
    if(uTip<0.5){
      float yol=max(smoothstep(4.65,4.35,axo)*step(23.,L.y),smoothstep(18.65,18.35,axo)*step(L.y,16.8)); c=mix(c,yolR(Lw,toprak),yol); cim-=yol;
      float ds=smoothstep(16.1,16.25,L.y)*smoothstep(23.6,23.4,L.y)*smoothstep(40.1,39.9,ax); c=mix(c,dose(Lw,tas,vec3(0.76,0.68,0.55)),ds); cim-=ds;
      if(ax<14.5&&yy<-0.2){ c=mix(c,vec3(0.35,0.55,0.5),0.6); cim=0.; }
    } else if(uTip<1.5){
      float md=length(Lw-vec2(0.,-25.*OLG)); float yol=smoothstep(6.15,5.85,axo)*step(L.y,54.)*smoothstep(-49.3,-48.9,Lo.y); float mey=smoothstep(10.65,10.5,md); float my=max(yol,mey);
      c=mix(c,yolR(Lw,toprak),yol); vec2 mp=vec2(atan(Lw.x,Lw.y+25.*OLG)*3.8197,md*0.55); // meydan: halka halka taş
      vec2 mid=floor(mp+vec2(0.5*mod(floor(mp.y),2.),0.)), mf=fract(mp+vec2(0.5*mod(floor(mp.y),2.),0.)); vec3 mt=mix(tas,vec3(0.76,0.68,0.54),h2(mid)*0.7)*(0.94+0.1*ince); mt*=mix(0.72,1.,smoothstep(0.02,0.07,min(min(mf.x,1.-mf.x),min(mf.y,1.-mf.y)))); mt=mix(mt,vec3(0.72,0.3,0.22),smoothstep(0.25,0.15,abs(md-9.4))*0.75);
      c=mix(c,mt,mey); c=mix(c,vec3(0.45,0.36,0.24),smoothstep(0.35,0.,abs(axo-6.1))*yol*(1.-mey)*0.5); cim-=my;
    } else if(uTip<2.5){
      float avlu=step(ax,30.)*step(L.y,16.)*step(-22.,L.y), teras=step(L.y,-22.)*step(ax,LV_X_G-4.);
      // mermer avlu: sekiz köşeli yıldız ve haç geçmesi
      vec2 q=Lw/3.6; vec2 id=floor(q); vec2 f=abs(fract(q)-0.5); float uz=1.-smoothstep(0.08,0.35,max(fwidth(q.x),fwidth(q.y)));
      float yil=min(max(f.x,f.y),(f.x+f.y)*0.7071)-0.3, cz=smoothstep(0.022,0.008,abs(yil)); float cz2=smoothstep(0.014,0.004,min(abs(f.x-f.y),min(f.x,f.y)))*step(0.,yil);
      vec3 p=mix(vec3(0.79,0.75,0.66),vec3(0.86,0.83,0.75),h2(id+0.5)); p=mix(p,mix(vec3(0.8,0.71,0.58),vec3(0.72,0.79,0.75),step(0.5,h2(id+9.))),step(yil,0.)*0.55*mix(0.6,1.,uz));
      p=mix(p,vec3(0.5,0.4,0.3),max(cz,cz2*0.6)*0.62*uz); p*=0.93+0.12*fbm(vW.xz*0.9);
      c=mix(c,p,max(avlu,teras)); cim-=max(avlu,teras); c=mix(c,vec3(0.76,0.66,0.5),avlu*max(step(29.55,ax),step(15.55,L.y)));
      // halı yol: kenar suyu ve ortada sıra sıra şemse
      float hl=step(ax,2.5)*step(-22.,L.y)*step(L.y,16.); vec2 hq=vec2(L.x*0.9,Lw.y*0.22); vec2 hf=vec2(hq.x,fract(hq.y)-0.5); float sm=abs(hf.x)*0.62+abs(hf.y)-0.4+0.03*cos(atan(hf.y,hf.x)*8.);
      vec3 h=vec3(0.68,0.17,0.15); h=mix(h,vec3(0.2,0.27,0.46),smoothstep(0.01,-0.01,sm)); h=mix(h,vec3(0.88,0.7,0.36),smoothstep(0.035,0.015,abs(sm))); h=mix(h,vec3(0.88,0.7,0.36),smoothstep(0.1,0.07,length(hf*vec2(1.,1.6))));
      h=mix(h,vec3(0.16,0.24,0.42),step(1.75,ax)); h=mix(h,vec3(0.88,0.7,0.36),step(2.25,ax)+smoothstep(0.05,0.03,abs(ax-1.75))); h=mix(h,vec3(0.9,0.74,0.42),step(1.8,ax)*step(ax,2.2)*smoothstep(0.32,0.22,length(vec2((ax-2.)*4.4,fract(Lw.y*0.9)-0.5)))); h*=0.92+0.12*vn(vW.xz*vec2(14.,5.));
      c=mix(c,h,clamp(hl,0.,1.));
    } else {
      float ar=length(L-vec2(0.,-9.));
      float alan=min(1.,smoothstep(14.1,13.9,ar+oy*0.4)+smoothstep(3.3,3.05,axo)*step(-9.,L.y)*step(L.y,54.)); c=mix(c,yolR(Lw,toprak*mix(0.97,0.76,uGece)),alan); cim-=alan;
      // yanık izli fişek alanı, kireçle çizilmiş halka
      c*=1.-0.3*smoothstep(8.,0.,ar)*fbm(vW.xz*0.4); c=mix(c,vec3(0.93,0.88,0.76),smoothstep(0.12,0.05,abs(ar-13.1))*(0.35+0.5*ince));
    }
    // çimende noktalı kır çiçekleri
    vec2 cq=vW.xz*1.7; float r=h2(floor(cq)); float cicek=step(0.95,r)*smoothstep(0.17,0.09,length(fract(cq)-0.5+(vec2(fract(r*91.),fract(r*57.))-0.5)*0.5))*uzk*step(0.9,cim);
    c=mix(c,mix(vec3(0.98,0.9,0.55),mix(vec3(0.93,0.42,0.38),vec3(0.97,0.95,0.92),step(0.983,r)),step(0.965,r)),cicek*0.85);
    // ışık: güneş, serin gölge ve yapı diplerinde yumuşak koyuluk
    float gs=smoothstep(0.,0.75,texture2D(uGolge,vec2((vW.x+720.)/1440.,(vW.z+363.)/726.)).r);
    vec3 n=normalize(vN+vec3(vn(vW.xz*1.3)-0.5,0.,vn(vW.xz*1.3+9.)-0.5)*0.3*uzk*clamp(cim,0.15,1.));
    float g=smoothstep(0.1,0.75,dot(n,GUNES))*golgeIsik(vW,vec3(0.,1.,0.));
    vec3 isikG=vec3(0.66,0.7,0.8)+vec3(0.46,0.4,0.25)*g; c*=mix(isikG,vec3(0.5,0.55,0.66)*(0.8+0.25*g),uGece); c*=mix(vec3(1.),vec3(0.6,0.56,0.6),gs*0.55);
    c+=havuz(vW)*0.9;
    gl_FragColor=vec4(sis(c,vD),1.); }`;
async function zeminKur() {
  for (const ad of LV_AD) {
    // Haliç'te kara, kanalın suyu bitene kadar uzar (su -z yönünde 693 birime gider; kıyılar onu izlesin)
    const s = SAYFA[ad], W = 356, ek = s.tip === 0 ? 360 : 0, D = 330 * OL + ek, nx = kaba.matches ? 110 : 160, nz = Math.round((kaba.matches ? 200 : 300) * D / (330 * OL));
    const g = new T.PlaneGeometry(W, D, nx, nz); g.rotateX(-Math.PI / 2); g.translate(0, 0, -ek / 2);
    const p = g.attributes.position;
    await nefes();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + s.cx, z = p.getZ(i); p.setXYZ(i, x, zeminY(x, z), z); if (i % 12000 === 11999) await nefes(); }
    await nefes(); g.computeVertexNormals(); g.computeBoundingSphere(); await nefes();
    const m = new T.Mesh(g, new T.ShaderMaterial({
      uniforms: { ...ortak, zemin: { value: doku.zemin }, uGolge: golgeU, uTip: { value: s.tip }, uMx: { value: s.cx } }, vertexShader: VS_DUZ.replace('varying vec3 vW;', 'varying vec3 vW, vN;').replace('{ vUv=uv;', '{ vUv=uv; vN=normal;'),
      fragmentShader: FS_ZEMIN.replace('${GL_ORTAK}', GL_ORTAK).replace('LV_X_G', LV_X.toFixed(1)).replace(/OLG/g, OL.toFixed(2)),
    }));
    m.renderOrder = 1; lvGrup[ad].add(m); // zemin yapılardan sonra çizilir: altta kalan yerin rengi hesaplanmaz
  }
  // Haliç suyu: minyatürdeki gibi düz soluk firuze, ince fırça çizgileri ve balıklar
  const su = new T.Mesh(new T.PlaneGeometry(30 * OL, 334 * OL, 1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    uniforms: { ...ortak, su: { value: doku.su } }, vertexShader: VS_DUZ,
    fragmentShader: `uniform sampler2D su; uniform float uZaman; varying vec3 vW; varying float vD; varying vec2 vUv; ${GL_ORTAK}
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      uniform highp sampler2D uGur; float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return textureLod(uGur,(i+f+0.5)/256.,0.).r; }
      // balık: minyatürün alt köşesindeki gibi koyu gri, uzun gövdeli, çatal kuyruklu
      float balik(vec2 p){ float g=length(p*vec2(1.,2.6))-0.5; vec2 q=p-vec2(-0.62,0.); float k=max(abs(q.y)-abs(q.x+0.05)*0.9, -q.x-0.25);
        return max(smoothstep(0.04,0.,g), smoothstep(0.03,0.,k)*step(q.x,0.05)); }
      void main(){ vec2 p=vW.xz/9.; vec3 a=texture2D(su,p+vec2(uZaman*0.012,uZaman*0.02)).rgb;
        // Levnî'nin firuzesi: kıyıda açık, ortada derin; üstünde ince fırça dalgaları
        float kiyi=abs(vW.x-(${SAYFA.halic.cx.toFixed(1)})), ky=(12.95*2.2-kiyi)+(vn(vW.xz*0.5+uZaman*0.12)-0.5)*0.8, der=smoothstep(0.,15.,ky);
        vec2 d1=vec2(vn(vW.xz*vec2(0.55,0.9)+vec2(uZaman*0.22,uZaman*0.35)),vn(vW.xz*vec2(0.6,0.85)+vec2(31.-uZaman*0.28,uZaman*0.2)))-0.5, d2=vec2(vn(vW.xz*2.1+uZaman*0.7),vn(vW.xz*2.1+17.-uZaman*0.6))-0.5;
        float uzk=1./(1.+vD*0.018); vec3 n=normalize(vec3((d1.x*0.34+d2.x*0.2)*uzk,1.,(d1.y*0.34+d2.y*0.2)*uzk));
        vec3 c=mix(vec3(0.56,0.82,0.74),vec3(0.2,0.56,0.58),der); c*=0.93+0.14*vn(vW.xz*0.12+3.); c+=(a-0.5)*0.05;
        float cz=abs(fract(vW.z*0.4+sin(vW.x*0.3+uZaman*0.35)*0.5+vn(vW.xz*0.2)*1.4)-0.5);
        c=mix(c,vec3(0.86,0.96,0.9),smoothstep(0.03,0.0,cz-0.004)*0.42*smoothstep(0.35,0.75,vn(vW.xz*vec2(0.2,0.33)+uZaman*0.07))*(1.-smoothstep(60.,170.,vD)));
        float kop=smoothstep(0.75,0.1,abs(ky-0.55-0.35*sin(uZaman*0.7+vW.z*0.12)))*smoothstep(0.32,0.62,vn(vW.xz*1.6+uZaman*0.2)); c=mix(c,vec3(0.97,0.99,0.95),kop*0.8);
        // yavaşça yüzen balıklar
        for(int i=0;i<6;i++){ float fi=float(i); vec2 m=vec2(${SAYFA.halic.cx.toFixed(1)}+(h2(vec2(fi,1.))-0.5)*44., -40.-fi*95.+mod(uZaman*(0.7+0.3*h2(vec2(fi,2.)))+fi*31.,60.)-30.);
          vec2 dm=vW.xz-m; if(dot(dm,dm)>2.6) continue; // balığa uzak pikselde balık çizme hesabı yok
          float yon=h2(vec2(fi,3.))<0.5?1.:-1.; vec2 q=dm/1.1; q=vec2(-q.y*yon,q.x); c=mix(c,vec3(0.32,0.36,0.37),balik(q)*0.85); }
        // yatık bakışta gök yansır; güneş dalgalarda kırılır; gemilerin gölgesi suya düşer
        vec3 V=normalize(cameraPosition-vW); float fr=pow(1.-clamp(dot(n,V),0.,1.),4.); vec3 Rf=reflect(-V,n); float yk=clamp(Rf.y,0.,1.);
        vec3 gk=mix(mix(vec3(0.97,0.9,0.74),vec3(0.62,0.79,0.77),smoothstep(0.05,0.5,yk)),mix(vec3(0.2,0.24,0.36),vec3(0.07,0.09,0.2),smoothstep(0.,0.5,yk)),uGece);
        float gg=golgeIsik(vW,vec3(0.,1.,0.)); c*=mix(mix(vec3(0.62,0.7,0.8),vec3(1.05,1.03,0.98),gg),vec3(0.42,0.5,0.62),uGece); c=mix(c,gk,fr*0.72+0.05);
        vec3 H=normalize(V+GUNES); float pr=pow(max(dot(n,H),0.),260.)*1.3+smoothstep(0.93,0.99,vn(vW.xz*2.6+vec2(uZaman*0.8,-uZaman*0.6)))*0.3*smoothstep(0.55,0.85,vn(vW.xz*0.6-uZaman*0.2));
        c+=vec3(1.,0.94,0.76)*pr*mix(gg,0.45,uGece); c+=havuz(vW)*0.8; gl_FragColor=vec4(sis(c,vD),1.); }`,
  }));
  su.renderOrder = 1.2; su.position.set(SAYFA.halic.cx, SU_Y, -148 * OL); lvGrup.halic.add(su);
}

// ---------- yere serili minyatür (halı): figürler kalktıkça altları boşalır ----------
const sayfaObje = { meydan: [] };
function sayfalarKur() {
  for (const ad of LV_AD) {
    const s = SAYFA[ad], y0 = zeminY(s.hx, s.hz) + 0.03;
    const c = 0.34, cer = new T.Mesh(new T.PlaneGeometry(s.hw + 2 * c, s.hh + 2 * c), new T.ShaderMaterial({
      uniforms: { ...ortak, uBoy: { value: new T.Vector2(s.hw + 2 * c, s.hh + 2 * c) } }, vertexShader: VS_DUZ, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
      fragmentShader: `uniform vec2 uBoy; varying vec3 vW; varying float vD; varying vec2 vUv; ${GL_ORTAK}
        void main(){ vec2 p=vUv*uBoy; float d=min(min(p.x,uBoy.x-p.x),min(p.y,uBoy.y-p.y));
          vec3 c=vec3(0.84,0.66,0.3); c=mix(c,vec3(0.1,0.16,0.32),step(0.08,d)*step(d,0.2)); c=mix(c,vec3(0.75,0.22,0.16),step(0.26,d));
          c*=mix(1.0,0.8,uGece); c+=havuz(vW)*0.7; gl_FragColor=vec4(sis(c,vD),1.); }`,
    }));
    cer.rotation.x = -Math.PI / 2; cer.position.set(s.hx, y0, s.hz); lvGrup[ad].add(cer); haliObje.push(cer);
    const m = new T.Mesh(new T.PlaneGeometry(s.hw, s.hh), new T.ShaderMaterial({
      uniforms: { ...ortak, map: { value: doku['p_' + ad] }, bos: { value: doku['b_' + ad] }, uPop: ortak.uPop },
      vertexShader: VS_DUZ, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      fragmentShader: `uniform sampler2D map, bos; uniform float uPop; varying vec3 vW; varying float vD; varying vec2 vUv; ${GL_ORTAK}
        void main(){ vec3 c=texture2D(map,vUv).rgb; vec4 b=texture2D(bos,vUv); c=mix(c,b.rgb,b.a*uPop*0.85);
          c*=mix(1.0,0.82,uGece); c+=havuz(vW)*c*0.9; gl_FragColor=vec4(sis(c,vD),1.); }`,
    }));
    m.rotation.x = -Math.PI / 2; m.position.set(s.hx, y0 + 0.01, s.hz); lvGrup[ad].add(m); haliObje.push(m);
  }
}
const haliObje = [];
const haliGoster = v => haliObje.forEach(m => { m.visible = v; });

// ---------- ayağa kalkan kesmeler: yerleşime göre, simetrik kopyalarıyla ----------
function kesmelerKur() {
  const geoOrtak = {};
  for (const [ad, lv, lx, lz, olc = 1, ayna = 0, ek = {}] of KYER) {
    const [, , x0, y0, x1, y1, sayfa] = KESME[ad], s = SAYFA[sayfa], o = KESME_O[ad] || { mod: 3, gen: 0.35 };
    const w = (x1 - x0) * s.S * olc, h = (y1 - y0) * s.S * olc;
    for (const yon of ayna && lx ? [1, -1] : [1]) {
      const bol = o.mod === 2 ? [14, 3] : o.mod === 3 ? [2, 6] : [1, 1];
      const anahtar = ad + '|' + olc + '|' + yon;
      let g = geoOrtak[anahtar];
      if (!g) {
        g = new T.PlaneGeometry(w, h, bol[0], bol[1]); g.translate(0, h / 2, 0);
        if (yon < 0) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
        geoOrtak[anahtar] = g;
      }
      const mesh = new T.Mesh(g, kesmeMat(doku['k_' + ad], w, h, o));
      const x = SAYFA[lv].cx + lx * yon * OL, z = lz * OL, yb = ek.mutlak ?? zeminY(x, z) + (ek.y || 0);
      mesh.position.set(x, yb + 0.02, z);
      lvGrup[lv].add(mesh);
      const n = { ad, mesh, w, h, x, z, y0: yb, not: o.not, sayfa: lv, yuz: o.yuz, faz: Math.random() * 6 };
      kesmeler.push(n);
      if (ek.mutlak === undefined && !o.yuz) {
        if (o.duvar) { if (ad !== 'kale_kale' && ad !== 'merdiven_kosk') carpDogru(x - w * 0.42, z - 0.2, x + w * 0.42, z - 0.2, 0.5); }
        else if (!o.cizme) carp(x, z - 0.15, Math.min(0.9, w * 0.3));
      }
    }
  }
}

// ---------- yapılar ve doğa: ağaçlar, direkler, ipler, köşk, teras, çadırlar (oyun için düzenlenmiş, simetrik) ----------
let ipCizgi = [], cimenYap = null;
async function yapilarKur(Y) {
  const { P, mt: mt0, Kur, Sil, Tor, Kut, Tor2 } = Y;
  // tasarım koordinatı -> dünya: konum yayılır, boy aynı kalır; mtR: bir öbek bütün halinde taşınır
  const zeminY = zeminY0;
  const mt = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => mt0(yayX(x), y, z * OL, rx, ry, rz, sx, sy, sz);
  const mtR = (ax, az, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => mt0(yayX(ax) + (x - ax), y, az * OL + (z - az), rx, ry, rz, sx, sy, sz);
  const carpY = (x, z, r) => carp(yayX(x), z * OL, r);
  const carpDY = (ax, az, bx, bz, r) => carpDogru(yayX(ax), az * OL, yayX(bx), bz * OL, r);
  const PI = Math.PI;
  // doğa modelleri Blender'dan: [yakın hâli, uzak hâli, ayrıntının görüldüğü uzaklık, görünme uzaklığı, boy]
  const DOGA = { servi: ['servi', 'servi_u', 62], kucukServi: ['servi', 'servi_u', 40, 1e9, 0.52], agac: ['cinar', 'cinar_u', 70], bahar: ['bahar', 'bahar_u', 60], cali: ['cali', null, 95], ot: ['ot', null, 46], kaya: ['kaya', null, 130], lale: ['lale', null, 58] };
  const servi = 'servi', agac = 'agac', bahar = 'bahar', cali = 'cali', ot = 'ot', tas = 'kaya', kucukServi = 'kucukServi';
  const dogaKur = (ad, M, C) => { const [t, rk] = ad.split('@'), [y, u, r1, r2, k] = DOGA[t]; if (k) M.forEach(m => m.scale(new T.Vector3(k, k, k))); return Y.serpme(rk ? y + '@' + rk : y, u, M, C, r1, r2); };
  // dört köşeli kırma dam: önce eksene çevrilir, sonra derinliği daraltılır (tersi yapılınca dam çarpılıyordu)
  const Dam = (rt, rb, h, zk = 1) => { const g = Sil(rt, rb, h, 4); g.rotateY(PI / 4); g.scale(1, 1, zk); return g; };
  const yerlestir = (lv, liste, govde, renk0, carpR, olcAral = [0.85, 1.2]) => {
    const s = SAYFA[lv], M = [], C = [];
    for (const [lx, lz, sk] of liste) for (const sx of lx ? [1, -1] : [1]) {
      const x = s.cx + lx * sx, y = zeminY(x, lz), k = sk || lerp(olcAral[0], olcAral[1], (Math.sin(lx * 12.9 + lz * 78.2) * 0.5 + 0.5));
      M.push(mt(x, y - 0.05, lz, 0, (lx * 3.1 + lz) % 6.28, 0, k, k * (0.92 + 0.16 * Math.abs(Math.sin(lz * 1.7))), k));
      const v = 0.85 + 0.3 * Math.abs(Math.sin(lz * 2.3 + lx)); C.push([renk0[0] * v, renk0[1] * v, renk0[2] * v]);
      if (carpR) carpY(x, lz, carpR * k);
    }
    if (M.length) lvGrup[lv].add(dogaKur(govde, M, C));
  };
  const sira = (lx, z0, z1, ad, kayma = 0) => { const a = []; for (let z = z0; z >= z1; z -= ad / 1.7) a.push([lx + (kayma ? Math.sin(z) * kayma : 0), z]); return a; };
  const disTepe = (n, tohum) => { const a = []; for (let i = 0; i < n; i++) { const t = i / n; const lx = LV_X + 6 + (Math.sin(i * 7.7 + tohum) * 0.5 + 0.5) * 22; const lz = lerp(LV_Z1 + 4, LV_Z0 - 8, t); a.push([lx, lz]); } for (let i = 0; i < n / 2; i++) a.push([lerp(-LV_X, LV_X, i / (n / 2)) * 0.9, LV_Z0 - 8 - (Math.sin(i * 3.3 + tohum) * 0.5 + 0.5) * 14]); return a; };

  // ---- Haliç
  {
    const lv = 'halic', s = SAYFA[lv];
    yerlestir(lv, [...sira(22, 44, -52, 6.5), ...sira(27.5, 41, -52, 8.5), ...disTepe(50, 1), [40, 30], [40, -8]].filter(p => !(Math.abs(p[0]) < 15) && !(p[0] < 30 && (Math.abs(p[1] + 2) < 3.4 || Math.abs(p[1] + 16) < 3.4))), servi, [1, 1, 1], 0.55);
    yerlestir(lv, [[34, 22], [36, -18], [33, -40], [45, 5]], agac, [1, 1, 1], 1.0);
    // uzayan kıyılar boyunca da servi sıraları (karşı kıyı evlerinin ardından başlar)
    yerlestir(lv, [...sira(22, -68, -140, 6.5), ...sira(27.5, -70, -140, 8.5)], servi, [1, 1, 1], 0);
    // ip direkleri ve ipler; kıyıda flamalı direkler
    const L = [], direk = (lx, lz, h, flama) => {
      for (const sx of [1, -1]) {
        const x = s.cx + lx * sx, y = zeminY(x, lz);
        L.push({ g: Sil(0.13, 0.2, h, 8), r: P.kahve, m: mt(x, y + h / 2, lz) });
        L.push({ g: Kur(0.24, 8, 6), r: P.altin, m: mt(x, y + h + 0.1, lz) });
        // flama direğe bitişik: kayma dünya biriminde (mt z'yi OL ile çarptığı için mt0 ile)
        if (flama) L.push({ g: Kut(0.05, 1.1, 1.6), r: P.kirmizi, m: mt0(yayX(x), y + h - 0.7, lz * OL + 0.9) });
        carpY(x, lz, 0.45);
      }
    };
    direk(15.6, -2, 10, false); direk(15.6, -16, 9.2, false);
    direk(11, 18.5, 6, true); direk(30, 17, 6, true);
    // ipler: direkten direğe, ve iki yandan yere gergi
    const ip = (z, y, sarkma) => {
      const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new T.Vector3(s.cx + lerp(-15.6, 15.6, t) * OL, y - Math.sin(PI * t) * sarkma, z * OL)); }
      L.push({ g: new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.05, 5, false), r: P.krem });
      for (const sx of [1, -1]) { const a = new T.Vector3(s.cx + sx * 15.6 * OL, y + 0.4, z * OL), b = new T.Vector3(s.cx + sx * 21 * OL, zeminY(s.cx + sx * 21, z) + 0.95, z * OL); L.push({ g: new T.TubeGeometry(new T.LineCurve3(a, b), 2, 0.04, 4, false), r: P.krem }); }
      ipCizgi.push({ z: z * OL, y, sarkma });
    };
    ip(-2, IP_Y + 0.02, 0.0); ip(-16, 5.15, 0.0);
    // taş rıhtım: su boyunca, aralarda bağlama babaları
    for (const sx of [1, -1]) { const x = s.cx + sx * 13.75 * OL; L.push({ g: new T.BoxGeometry(1.7, 2.6, 350, 1, 1, 60), r: P.krem, d: 9, m: mt0(x, -1.16, -139) }, ...Array.from({ length: 88 }, (_, i) => ({ g: Kut(1.95, 0.18, 3.92), r: [0xcbbd9c, 0xc2b28f, 0xd2c5a6, 0xc8b999][(i * 7 + (sx > 0 ? 1 : 0)) % 4], m: mt0(x, 0.16, 34 - i * 4) })));
      for (let i = 0; i < 18; i++) L.push({ g: Tor2([[0, 0], [0.2, 0], [0.17, 0.4], [0.27, 0.5], [0.24, 0.66], [0, 0.72]], 10), r: 0x8a8475, m: mt0(x, 0.22, 26 - i * 14) }); }
    const evM = [], evC = [], kuM = [];
    // karşı kıyıda sur ve evler (minyatürün üst kenarındaki gibi), iki yanda simetrik
    for (const sx of [1, -1]) {
      for (let i = 0; i < 4; i++) {
        const lx = 19 + i * 7.5, lz = -50 - (i % 2) * 2.5, x = s.cx + lx * sx, y = zeminY(x, lz);
        evM.push(mt(x, y - 0.02, lz)); { const t = [[1, 1, 1], [0.96, 1.03, 1.05], [1.06, 0.97, 0.9], [0.93, 1.02, 0.96]][i]; evC.push(t); }
        // evin gövdesi katı, damına çıkılır
        const wx = yayX(x), wz = lz * OL;
        carpDogru(wx - 0.75, wz, wx + 0.75, wz, 2.05).ust = y + 3.4;
        ustEkle({ t: 'p', x: wx, z: wz, hx: 2.76, hz: 2.07, y0: y + 3.4, y1: y + 4.95 });
      }
      // sur kulesi: düz tepe, dört köşe ve dört kenarda mazgal dişleri, tepesine çıkılır
      const x = s.cx + 16 * sx, y = zeminY(x, -46), wx = yayX(x), wz = -46 * OL;
      kuM.push(mt0(wx, y, wz));
      carp(wx, wz, 1.9).ust = y + 6.68;
      ustEkle({ t: 'k', x0: wx - 1.7, x1: wx + 1.7, z0: wz - 1.7, z1: wz + 1.7, y: y + 6.68 });
    }
    lvGrup[lv].add(Y.parca(L), Y.modelCok('ev2', evM, evC), Y.modelCok('surkule', kuM));
  }
  await nefes();
  // ---- Fil: alay yolu, iki yanda servi sıraları, tepelerde çadırlar ve fişek direkleri
  {
    const lv = 'fil', s = SAYFA[lv];
    yerlestir(lv, [...sira(19, 46, -46, 6), ...sira(24.5, 43, -46, 7.5), ...disTepe(50, 2)], servi, [0.9, 1, 0.95], 0.55);
    yerlestir(lv, [[38, 40], [42, 10], [40, -46]], agac, [0.85, 0.95, 0.9], 1.0);
    const L = [];
    for (const sx of [1, -1]) {
      const x = s.cx + 33 * sx, z = -28, y = zeminY(x, z);
      { const c = Y.model('cadir@9fbf7a'); c.position.set(yayX(x), y - 0.05, z * OL); c.scale.setScalar(1.18); lvGrup[lv].add(c); }
      carpY(x, z, 3.0).ust = y + 2.2;
      ustEkle({ t: 'c', x: yayX(x), z: z * OL, r: 3.4, y0: y + 2.2, y1: y + 5.0 });
      // tepede sıra sıra fişek direkleri (minyatürdeki uzun çubuklar)
      for (let i = 0; i < 5; i++) {
        const px = s.cx + sx * (24 + i * 3.2), pz = -38 + (i % 2) * 3, py = zeminY(px, pz);
        L.push({ g: Sil(0.05, 0.07, 6.5, 5), r: P.siyah, m: mt(px, py + 3.25, pz) });
        L.push({ g: Sil(0, 0.16, 0.7, 5), r: P.beyaz, m: mt(px, py + 6.8, pz) });
      }
      // meydanın çevresinde alçak korkuluk direkleri
    }
    for (let i = 0; i < 18; i++) {
      const a = (i + 0.5) / 18 * PI * 2; if (Math.abs(Math.sin(a)) > 0.93) continue;
      const x = MEYDAN_K.x + Math.cos(a) * 10.8, z = MEYDAN_K.z + Math.sin(a) * 10.8;
      L.push({ g: Sil(0.09, 0.12, 1.1, 6), r: P.kirmizi, m: mt0(x, 0.55, z) }); L.push({ g: Kur(0.14, 6, 5), r: P.altin, m: mt0(x, 1.15, z) });
    }
    lvGrup[lv].add(Y.parca(L));
  }
  await nefes();
  // ---- Merdiven: teras, geniş merdiven, köşkün arkası, kafesler, servi sıraları
  {
    const lv = 'merdiven', s = SAYFA[lv], L = [];
    yerlestir(lv, [...sira(33, 46, -16, 6), ...sira(38.5, 43, -16, 7.5), ...sira(14, -30, -50, 5), ...sira(41, -26, -50, 6), ...disTepe(46, 3)], servi, [1, 1, 1], 0.55);
    yerlestir(lv, [[26, 12], [26, -16], [44, 30]], agac, [1, 1, 1], 1.0);
    yerlestir(lv, [[31, -4], [31, 4], [30, 20], [9.6, -13]], cali, [1, 1, 1], 0.6);
    const H = 2.6;
    // teras duvarı (önü), basamaklar, korkuluklar
    for (const sx of [1, -1]) {
      const w = LV_X - 4 - 8.6, x = s.cx + sx * (8.6 + w / 2);
      // duvar kalın: zemin ağının terasa çıkan eğimi duvarın içinde kalır, önünden toprak rampa görünmez
      const on = -22 * OL + 2.9;
      L.push({ g: Kut(w * OL, H + 0.03, 5.4), r: P.krem, d: 9, m: mt0(yayX(x), (H + 0.03) / 2, on - 2.7) });
      L.push({ g: Kut(w * OL, 0.03, 5.4), r: 0xe6dcc6, m: mt0(yayX(x), H + 0.04, on - 2.7) });
      L.push({ g: Kut(w * OL + 0.1, 0.25, 0.8), r: P.altin, m: mt0(yayX(x), H + 0.12, on - 0.3) });
      L.push({ g: Kut(w * OL, 0.42, 0.12), r: 0x3f7f86, d: 13, m: mt0(yayX(x), H - 0.4, on + 0.02) });
      carpDogru(yayX(s.cx + sx * 8.9), on - 0.4, yayX(s.cx + sx * (LV_X - 4)), on - 0.4, 0.5);
      { const xa = yayX(x) - w * OL / 2, xb = yayX(x) + w * OL / 2; ustEkle({ t: 'k', x0: xa, x1: xb, z0: on - 5.4, z1: on, y: H }); }
      // merdiven korkuluğu: yerden başlayıp basamaklarla birlikte yükselen dolu duvar, üstünde altın küpeşte, başında ve sonunda baba
      const kx0 = s.cx + sx * (8.6 * OL + 0.5), za = -14 * OL + 0.3, zb = -22 * OL - 0.4, ya = 0.95, yb = H + 0.95;
      const yan = new T.Shape(); yan.moveTo(za, 0); yan.lineTo(za, ya); yan.lineTo(zb, yb); yan.lineTo(zb, 0); yan.lineTo(za, 0);
      L.push({ g: new T.ExtrudeGeometry(yan, { depth: 0.9, bevelEnabled: false }), r: P.krem, d: 9, m: mt0(kx0 + 0.45, 0, 0, 0, -PI / 2, 0) });
      L.push({ g: Kut(1.1, 0.16, Math.hypot(zb - za, yb - ya)), r: P.altin, m: mt0(kx0, (ya + yb) / 2 + 0.06, (za + zb) / 2, Math.atan2(yb - ya, za - zb), 0, 0) });
      for (const [bz, by] of [[za, 1.35], [zb, H + 1.35]]) {
        L.push({ g: Kut(1.2, by, 1.2), r: P.krem, d: 9, m: mt0(kx0, by / 2, bz) }, { g: Kut(1.4, 0.18, 1.4), r: P.altin, m: mt0(kx0, by + 0.09, bz) }, { g: Kur(0.38, 12, 9), r: P.altin, m: mt0(kx0, by + 0.5, bz) });
      }
      carpDY(s.cx + sx * 8.9, -14, s.cx + sx * 8.9, -22.3, 0.45);
    }
    for (let i = 0; i < 10; i++) {
      const z0 = -14 - i * 0.8, top = H * (i + 1) / 10;
      L.push({ g: Kut(17.2, top, 0.82), r: i % 2 ? P.krem : 0xe6dcc6, m: mt(s.cx, top / 2, z0 - 0.4, 0, 0, 0, OL, 1, OL) });
    }
    // kırmızı halı yolu basamakları da örter (eskiden basamakların altında kalıyordu)
    for (let i = 0; i < 10; i++) {
      const on = (-14 - i * 0.8 + 0.01) * OL, top = H * (i + 1) / 10, dr = H / 10;
      for (const [en, renk, kal] of [[5 * OL, P.altin, 0.03], [4.4 * OL, 0xb8473f, 0.05]]) {
        L.push({ g: Kut(en, kal, 0.8 * OL + kal), r: renk, m: mt0(s.cx, top + kal / 2, on - 0.4 * OL + kal / 2) });
        L.push({ g: Kut(en, dr + kal, kal), r: renk, m: mt0(s.cx, top - dr / 2 + kal / 2, on + kal / 2) });
      }
    }
    // köşkün arkası (kesme ön yüzdür): yan duvarlar, çatı, kubbeler
    const kz = -27.6, kx = s.cx;
    const KUBBE = [[-4.0, 1.55, 10.25], [0, 2.3, 10.95], [4.0, 1.55, 10.25]]; // eksenden kayma, yarıçap, kubbenin oturduğu kasnağın üstü
    { const k = Y.model('saray'); k.position.set(kx, H, kz * OL); lvGrup[lv].add(k); }
    { // köşkün gövdesi katı; saçağına, damına ve kubbelerine çıkılır
      const bx = yayX(kx), bz = kz * OL - 4.7, ust = H + 8.69;
      for (const [ax, az, cx2, cz2] of [[-6.1, -4.5, 6.1, -4.5], [-6.1, 4.5, 6.1, 4.5], [-6.1, -4.5, -6.1, 4.5], [6.1, -4.5, 6.1, 4.5]]) carpDogru(bx + ax, bz + az, bx + cx2, bz + cz2, 0.4).ust = ust;
      ustEkle({ t: 'k', x0: bx - 6.6, x1: bx + 6.6, z0: bz - 5, z1: bz + 5, y: ust });
      ustEkle({ t: 'p', x: bx, z: bz + 0.4, hx: 6.75, hz: 5.55, y0: H + 8.78, y1: H + 10.9 });
      KUBBE.forEach(([dx, r, y]) => ustEkle({ t: 'h', x: bx + dx, z: bz + 0.4, r, y: H + y }));
    }
    { const X = kx, Z = kz * OL; carpDogru(X - 6.4, Z - 1, X - 6.4, Z - 9.4, 0.6); carpDogru(X + 6.4, Z - 1, X + 6.4, Z - 9.4, 0.6); carpDogru(X - 6.4, Z - 9.4, X + 6.4, Z - 9.4, 0.6); }
    // gül kafesleri (minyatürün sol üstündeki bahçe kafesi gibi), iki yanda
    for (const sx of [1, -1]) {
      const x0 = s.cx + sx * 16, z = -30;
      for (let i = 0; i < 7; i++) L.push({ g: Kut(0.08, 3, 0.08), r: P.kahve, m: mtR(x0, z, x0 + sx * i * 1.3, H + 1.5, z) });
      for (let j = 0; j < 5; j++) L.push({ g: Kut(8, 0.07, 0.07), r: P.kahve, m: mtR(x0, z, x0 + sx * 3.9, H + 0.3 + j * 0.65, z) });
      for (let i = 0; i < 12; i++) L.push({ g: Kur(0.2, 6, 5), r: i % 3 ? P.kirmizi : P.pembe, m: mtR(x0, z, x0 + sx * (0.4 + i * 0.66), H + 0.8 + (i * 7 % 5) * 0.45, z + 0.12) });
      carpDogru(yayX(x0), z * OL, yayX(x0) + sx * 8, z * OL, 0.4);
    }
    lvGrup[lv].add(Y.parca(L));
    // yerde saçılmış altın paralar
    const M = []; for (let i = 0; i < 70; i++) { const a = i * 2.399, r = 3 + (i * 37 % 19) * 0.9; const x = s.cx + Math.cos(a) * r * 1.2, z = -2 + Math.sin(a) * r * 0.7; M.push(mt(x, 0.03, z, 0, a, 0)); }
    lvGrup[lv].add(Y.coklu([{ g: Sil(0.12, 0.12, 0.03, 8), r: P.altin }], M, null, 0));
  }
  await nefes();
  // ---- Kale: tepe, arena çevresi, servi sıraları
  {
    const lv = 'kale', s = SAYFA[lv], L = [];
    yerlestir(lv, [...sira(25, 46, -50, 6.5), ...sira(31, 43, -50, 8), ...disTepe(50, 4)].filter(p => Math.hypot(p[0], p[1] + 34) > 17), servi, [0.8, 0.9, 0.85], 0.55);
    yerlestir(lv, [[40, 30], [42, -10]], agac, [0.8, 0.85, 0.8], 1.0);
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * PI * 2; if (Math.sin(a) > 0.9) continue;
      const x = s.cx + Math.cos(a) * 14.6, z = -9 + Math.sin(a) * 14.6;
      L.push({ g: Kur(0.38, 7, 5), r: 0x8a8475, d: 9, m: mt(x, zeminY(x, z) + 0.15, z, 0, a, 0, 1, 0.6, 1) });
    }
    lvGrup[lv].add(Y.parca(L));
  }
  await nefes();
  // ---- doğa serpintisi: dünya koordinatında, eksene göre aynalı; yollar, su, meydan ve yapılar boş kalır
  const zW = zeminDunya;
  const bos = (lv, lx, z) => {
    const dx = Math.abs(lx) / OL, dz = z / OL, x = SAYFA[lv].cx + lx;
    if (dz > LV_Z1 + 30 || dz < LV_Z0 - 26 || dx > LV_X + 32) return false;
    if (lv === 'halic' && ((dx < 19 && dz < 24) || (dx < 6 && dz > 15) || (dz > 15.5 && dz < 24.5 && dx < 42))) return false;
    if (lv === 'fil' && (dx < 8 || Math.hypot(x - MEYDAN_K.x, z - MEYDAN_K.z) < 14 || (dz < -40 && dx < 14))) return false;
    if (lv === 'merdiven' && ((dx < 31 && dz > -24 && dz < 17) || (dx < 12 && dz < -12) || (dx < 3 && dz > 16))) return false;
    if (lv === 'kale' && (Math.hypot(dx, dz + 9) < 16.5 || (dx < 4.5 && dz > -9) || Math.hypot(dx, dz + 34) < 13)) return false;
    for (const c of carpDog) { const vx = c.bx - c.ax, vz = c.bz - c.az, t = sat(((x - c.ax) * vx + (z - c.az) * vz) / (vx * vx + vz * vz + 1e-6)); if (Math.hypot(x - c.ax - vx * t, z - c.az - vz * t) < c.r + 1.6) return false; }
    for (const c of carpDin) if (Math.abs(c.x - x) < c.r + 2 && Math.abs(c.z - z) < c.r + 2) return false;
    const hc = izHucre(x, z); if (hc) for (const c of hc) if (Math.abs(c.x - x) < c.r + 2 && Math.abs(c.z - z) < c.r + 2) return false;
    for (const n of kesmeler) if (n.sayfa === lv && Math.abs(n.x - x) < n.w * 0.6 + 1.5 && Math.abs(n.z - z) < 3) return false;
    for (const n of isler) if (n.lv === lv && Math.hypot(n.x - x, n.z - z) < 4) return false;
    return true;
  };
  let tohumS = 7;
  const rs = () => { tohumS = (tohumS * 16807) % 2147483647; return tohumS / 2147483647; };
  const serp = (lv, n, govde, renk, olc, cizgi = 0, ek = 0.22, carpR = 0) => {
    const s = SAYFA[lv], M = [], C = [];
    for (let i = 0, deneme = 0; i < n && deneme < n * 12; deneme++) {
      const lx = (rs() * (LV_X + 30)) * OL, z = lerp((LV_Z0 - 24) * OL, (LV_Z1 + 28) * OL, rs());
      if (!bos(lv, lx, z)) continue;
      const k = olc[0] + (olc[1] - olc[0]) * rs(), ry = rs() * 6.28, v = 1 - ek / 2 + rs() * ek;
      for (const sx of [1, -1]) { const x = s.cx + lx * sx; M.push(mt0(x, zW(x, z) - 0.04, z, 0, sx > 0 ? ry : -ry, 0, k)); C.push([renk[0] * v, renk[1] * v, renk[2] * v]); if (carpR) carp(x, z, carpR * k); }
      i++;
    }
    if (M.length) lvGrup[lv].add(dogaKur(govde, M, C));
  };
  // Levnî manzaralarındaki gibi: çiçekli bahar ağaçları, ot öbekleri, çiçek tutamları, taşlar

  // ---- şenlik ayrıntıları (oyun için eklendi; minyatürlerin dünyasından esinli): dünya koordinatında, aynalı
  // yerW: [lx, z] çiftleri (dünya, eksenden), aynalı kopyalarıyla; yaw kopyada ters çevrilir
  const koy = (lv, govde, noktalar, carpR = 0, renkler = null, cizgi = 1, ustF = null) => {
    const s = SAYFA[lv], M = [], C = [];
    noktalar.forEach(([lx, z, yaw = 0, k = 1, yer = null], i) => {
      for (const sx of lx ? [1, -1] : [1]) {
        const x = s.cx + lx * sx, c = carpR ? carp(x, z, carpR * k) : null, y = yer ?? zW(x, z); M.push(mt0(x, y - 0.02, z, 0, sx > 0 ? yaw : -yaw, 0, k));
        if (ustF) ustF(x, z, y, k, c);
        if (renkler) C.push(renkler[i % renkler.length]);
      }
    });
    if (M.length) for (const g of Array.isArray(govde) && typeof govde[0] !== 'string' ? [govde] : [].concat(govde)) lvGrup[lv].add(typeof g === 'string' ? Y.modelCok(g, M, renkler ? C : null, cizgi) : Y.coklu(g, M, renkler ? C : null, cizgi));
  };
  const rgb = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  // oturan seyirciler halı üstünde (dördü bir öbek)
  const KAFTAN = [P.kirmizi, P.yesil, P.lacivert, P.hardal, P.mor, P.firuze, P.turuncu, P.lal];
  // küçük seyirci: yüz (göz, kaş, bıyık), kat kat sarık ve renkli tac, kollar, kuşak (oyun için ayrıntılandırıldı)
  const _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _p = new T.Vector3(), _s = new T.Vector3();
  const mtY = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz));
  const bas = (ofs, y, yaw, i, h = 1) => {
    const [hx, hz] = ofs(0, 0), q = (dx, dy, dz) => { const [a, b] = ofs(dx * h, dz * h); return [a, y + dy * h, b]; };
    const sar = i % 4 === 3 ? P.krem : P.beyaz, tac = [P.kirmizi, P.yesil, P.lal, P.lacivert][i % 4];
    const L = [
      { g: Kur(0.15, 10, 8), r: P.ten, m: mtY(hx, y, hz, 0, yaw, 0, 0.95 * h, 1.1 * h, h) },
      { g: Tor2([[0, 0.06], [0.165, 0.06], [0.2, 0.13], [0.205, 0.2], [0.18, 0.27], [0.11, 0.32], [0, 0.33]], 10), r: sar, m: mtY(...q(0, 0, 0), 0, yaw, 0, h) },
      { g: Tor(0.185, 0.028, 4, 12), r: P.krem, m: mtY(...q(0, 0.16, 0), Math.PI / 2 + 0.3, yaw, 0, h) },
      { g: Sil(0.045, 0.065, 0.12, 8), r: tac, m: mtY(...q(0, 0.37, 0), 0, yaw, 0, h) },
      { g: Sil(0.0, 0.025, 0.07, 4), r: P.ten, m: mtY(...q(0, -0.01, 0.145), 1.35, yaw, 0, h) },
    ];
    for (const sx of [-1, 1]) {
      L.push({ g: Kur(0.02, 5, 4), r: P.siyah, m: mtY(...q(sx * 0.052, 0.025, 0.128), 0, yaw, 0, h * 1.4, h * 0.8, h * 0.6) });
      L.push({ g: Kut(0.06, 0.012, 0.015), r: P.siyah, m: mtY(...q(sx * 0.055, 0.06, 0.13), 0, yaw, sx * -0.2, h) });
      L.push({ g: Kur(0.034, 5, 4), r: P.sakal, m: mtY(...q(sx * 0.04, -0.06, 0.135), 0, yaw, sx * 0.45, h * 1.5, h * 0.45, h * 0.6) });
    }
    if (i % 3 === 1) L.push({ g: Kur(0.1, 8, 6), r: P.sakal, m: mtY(...q(0, -0.12, 0.07), 0, yaw, 0, h * 0.85, h * 1.05, h * 0.7) });
    return L;
  };
  const oturan = (i, x, z, yaw) => {
    const c = Math.cos(yaw), s2 = Math.sin(yaw), X = x * c + z * s2, Z = -x * s2 + z * c, k = KAFTAN[i % KAFTAN.length], ic = KAFTAN[(i + 4) % KAFTAN.length];
    const ofs = (dx, dz) => [X + dx * c + dz * s2, Z - dx * s2 + dz * c];
    const L = [
      { g: Tor2([[0, 0.05], [0.34, 0.05], [0.33, 0.2], [0.24, 0.45], [0.2, 0.62], [0.12, 0.7], [0, 0.71]], 10), r: k, m: mtY(X, 0, Z, 0, yaw, 0, 1, 1, 0.82) },
      { g: Kut(0.5, 0.16, 0.42), r: k, m: mtY(...(([a, b]) => [a, 0.12, b])(ofs(0, 0.12)), 0, yaw, 0) },
      { g: Kut(0.07, 0.36, 0.02), r: ic, m: mtY(...(([a, b]) => [a, 0.42, b])(ofs(0, 0.2)), -0.25, yaw, 0) },
      { g: Tor(0.22, 0.03, 4, 12), r: P.altin, m: mtY(X, 0.47, Z, Math.PI / 2, 0, 0, 1, 0.82, 1) },
      { g: Sil(0.05, 0.06, 0.07, 6), r: P.ten, m: mtY(X, 0.74, Z) },
    ];
    for (const sx of [-1, 1]) {
      const [ax, az] = ofs(sx * 0.2, 0.12), [ex, ez] = ofs(sx * 0.12, 0.3);
      L.push({ g: Sil(0.05, 0.075, 0.36, 6), r: k, m: mtY(ax, 0.5, az, -0.9, yaw, sx * 0.25) });
      L.push({ g: Kur(0.045, 6, 4), r: P.ten, m: mtY(ex, 0.36, ez) });
      const [px, pz] = ofs(sx * 0.13, 0.34); L.push({ g: Kur(0.06, 6, 4), r: i % 2 ? P.kirmizi : P.hardal, m: mtY(px, 0.06, pz, 0, yaw, 0, 0.9, 0.6, 1.5) });
    }
    return [...L, ...bas(ofs, 0.9, yaw, i)];
  };
  const seyirciHali = [
    { g: Kut(3.3, 0.05, 2.3), r: P.altin, m: mt0(0, 0.03, 0) },
    { g: Kut(3.0, 0.06, 2.0), r: P.lal, m: mt0(0, 0.04, 0) },
    { g: Kut(1.6, 0.07, 0.9), r: P.lacivert, m: mt0(0, 0.045, 0) },
    ...oturan(0, -1.0, 0.45, 0), ...oturan(1, 0.0, 0.6, 0.1), ...oturan(2, 1.0, 0.4, -0.15), ...oturan(5, -0.5, -0.5, 0.2), ...oturan(6, 0.6, -0.45, -0.1),
  ];
  // ayakta bekleyen küçük öbek: çan etekli kaftan, kuşak, yenli kollar, pabuç
  const ayakta = (i, x, z, h = 1) => {
    const k = KAFTAN[i % 8], ic = KAFTAN[(i + 3) % 8], ofs = (dx, dz) => [x + dx, z + dz];
    const L = [
      { g: Tor2([[0, 0.04], [0.31, 0.04], [0.29, 0.3], [0.24, 0.7], [0.205, 1.0], [0.22, 1.18], [0.17, 1.28], [0.08, 1.33], [0, 1.34]], 12), r: k, m: mtY(x, 0, z, 0, 0, 0, h, h, h * 0.8) },
      { g: Kut(0.1, 0.95 * h, 0.02), r: ic, m: mtY(x, 0.55 * h, z + 0.21 * h, -0.08, 0, 0) },
      { g: Tor(0.215, 0.04, 4, 14), r: i % 2 ? P.altin : P.yesil, m: mtY(x, 0.98 * h, z, Math.PI / 2, 0, 0, h, h * 0.8, h) },
      { g: Sil(0.055, 0.065, 0.1, 6), r: P.ten, m: mtY(x, 1.37 * h, z) },
    ];
    for (const sx of [-1, 1]) {
      L.push({ g: Tor2([[0, -0.55], [0.095, -0.54], [0.07, -0.3], [0.075, -0.05], [0.06, 0.03]], 7), r: k, m: mtY(x + sx * 0.24 * h, 1.24 * h, z, 0.08, 0, sx * 0.1, h) });
      L.push({ g: Kur(0.045, 6, 4), r: P.ten, m: mtY(x + sx * 0.3 * h, 0.66 * h, z + 0.05 * h) });
      L.push({ g: Kur(0.065, 6, 4), r: P.kirmizi, m: mtY(x + sx * 0.1 * h, 0.04, z + 0.07 * h, 0, 0, 0, h * 0.9, h * 0.55, h * 1.6) });
    }
    return [...L, ...bas(ofs, 1.52 * h, 0, i, h)];
  };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  // iki nokta arasında kol, sap, dal
  const cubukG = (a, b, r1, r2, renk, n = 7) => { const d = b.clone().sub(a), l = d.length();
    return { g: Sil(r2, r1, l, n), r: renk, m: new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)) }; };
  const tasiG = (L, M) => L.map(p => ({ ...p, m: p.m ? p.m.clone().premultiply(M) : M.clone() }));
  // yerden altın toplayan: dizlerinin üstünde, belden öne eğik, bir eli yerdeki altında, öbürü dizinde
  const toplayan = (i, x, z, yaw, k = 1) => {
    const kf = KAFTAN[i % 8], ic = KAFTAN[(i + 3) % 8], y1 = i % 2 ? 1 : -1, G = mt0(0, 0.4, -0.02).multiply(new T.Matrix4().makeRotationX(0.55));
    const L = [
      { g: Tor2([[0, 0.02], [0.33, 0.02], [0.345, 0.12], [0.3, 0.28], [0.225, 0.46], [0, 0.48]], 14), r: kf, m: mt0(0, 0, -0.04, 0, 0, 0, 1, 1, 1.15) },
      { g: Tor(0.34, 0.02, 4, 18), r: P.krem, m: mt0(0, 0.04, -0.04, PI / 2, 0, 0, 1, 1.15, 1) },
      ...tasiG([
        { g: Tor2([[0, -0.06], [0.215, -0.02], [0.215, 0.2], [0.24, 0.42], [0.205, 0.54], [0.09, 0.62], [0, 0.63]], 14), r: kf, m: mt0(0, 0, 0, 0, 0, 0, 1, 1, 0.78) },
        { g: Tor(0.215, 0.04, 5, 16), r: i % 2 ? P.altin : P.yesil, m: mt0(0, 0.03, 0, PI / 2, 0, 0, 1, 0.8, 1) },
        { g: Kut(0.08, 0.32, 0.02), r: ic, m: mt0(0, 0.24, 0.175, 0.08, 0, 0) },
        { g: Sil(0.055, 0.065, 0.12, 7), r: P.ten, m: mt0(0, 0.66, 0) },
      ], G),
      ...tasiG(bas((dx, dz) => [dx, dz], 0, 0, i), mt0(0, 1.09, 0.46, 0.42, 0, 0)),
      cubukG(V(y1 * 0.22, 0.83, 0.26), V(y1 * 0.27, 0.45, 0.46), 0.075, 0.08, kf), cubukG(V(y1 * 0.27, 0.45, 0.46), V(y1 * 0.17, 0.14, 0.66), 0.08, 0.06, kf),
      { g: Kur(0.052, 7, 5), r: P.ten, m: mt0(y1 * 0.16, 0.09, 0.68) }, { g: Sil(0.07, 0.07, 0.02, 8), r: P.altin, m: mt0(y1 * 0.15, 0.05, 0.74, 0.5, 0, 0) },
      cubukG(V(-y1 * 0.22, 0.83, 0.26), V(-y1 * 0.33, 0.52, 0.3), 0.075, 0.08, kf), cubukG(V(-y1 * 0.33, 0.52, 0.3), V(-y1 * 0.19, 0.3, 0.38), 0.08, 0.06, kf),
      { g: Kur(0.052, 7, 5), r: P.ten, m: mt0(-y1 * 0.17, 0.28, 0.4) },
    ];
    for (const sx of [-1, 1]) L.push({ g: Kur(0.14, 8, 6), r: kf, m: mt0(sx * 0.14, 0.13, 0.24) }, { g: Kur(0.065, 6, 4), r: P.kirmizi, m: mt0(sx * 0.12, 0.05, -0.42, 0, 0, 0, 0.9, 0.6, 1.5) });
    return tasiG(L, mt0(x, 0, z, 0, yaw, 0, k));
  };
  const oBek = [...ayakta(0, -0.8, 0), ...ayakta(3, 0.1, 0.35, 1.06), ...ayakta(6, 0.9, -0.1, 0.96)];
  // kayık: tekne ve içinde oturan seyirciler
  const kayikG = [
    ...oturan(1, 0, -1.2, 0).map(p => ({ ...p, m: p.m.clone().premultiply(mt0(0, 0.12, 0)) })),
    ...oturan(4, 0, 0.0, 0).map(p => ({ ...p, m: p.m.clone().premultiply(mt0(0, 0.12, 0)) })),
    ...oturan(2, 0, 1.2, 0).map(p => ({ ...p, m: p.m.clone().premultiply(mt0(0, 0.12, 0)) })),
  ];
  const Z = OL;
  await nefes();
  // Haliç: kanalda kayıklar, kıyıda seyirci halıları, çadırlar, flamalar, karşı kıyıda ikinci sıra evler
  koy('halic', ['kayik', kayikG], [[22, 24, 0.08], [9, 4, -0.1], [24, -26, 0.05], [9, -52, 0.12], [24, -84, -0.06], [10, -112, 0.1], [23, -150, 0], [10, -190, -0.08]].map(p => [...p, 1, SU_Y + 0.1]));
  const canlandir = L => L.map(p => ({ ...p, d: p.d || 20 }));
  const seyirciHaliC = canlandir(seyirciHali), oBekC = canlandir(oBek);
  koy('halic', seyirciHaliC, [[40, 30, -1.45], [40, -10, -1.5], [40, -50, -1.55], [40, -90, -1.5], [72, 10, -1.5], [72, -70, -1.5]], 1.5);
  koy('halic', oBekC, [[38, 56, -1.4], [40, -30, -1.6], [40, -110, -1.5]], 1);
  koy('halic', 'cadir@c4372b', [[88, 36, -1.57], [88, -50, -1.57], [88, -120, -1.57]], 2.4);
  koy('halic', 'cadir@35508f', [[102, -6, -1.57], [102, -84, -1.57]], 2.4);
  // flamalar dokunulabilir (Sudan izleyenler görevi)
  koy('halic', 'flama@c4372b', [[33, 62], [33, 20], [33, -24], [33, -68], [33, -112]], 0.3, null, 1, (x, z, y) => isaretler.push({ not: 'bayrak', x, z: z + 1.3, y0: y, w: 3.2, h: 6.6, sayfa: 'halic' }));
  koy('halic', 'ev',
    [[36, -136], [50, -128], [64, -137], [78, -130], [92, -138]], 2.8, null, 1, (x, z, y, k, c) => {
      // saçağa ve kiremit dama çıkılır
      if (c) c.ust = y + 3.9;
      ustEkle({ t: 'k', x0: x - 2.95, x1: x + 2.95, z0: z - 2.45, z1: z + 2.45, y: y + 3.95 });
      ustEkle({ t: 'p', x, z, hx: 2.79, hz: 2.23, y0: y + 3.95, y1: y + 5.42 });
    });
  await nefes();
  // Fil: yolun iki yanında seyirci halıları, çadırlar ve flamalar; köşke yakın fişek iskeleleri
  koy('fil', seyirciHaliC, [[64, 100, -1.57], [64, 70, -1.57], [64, 40, -1.57], [64, 10, -1.57], [64, -20, -1.57]], 1.5);
  koy('fil', oBekC, [[34, 90, -1.5], [34, -100, -1.5]], 1);
  koy('fil', 'cadir@9fbf7a', [[86, 90, -1.57], [86, 30, -1.57], [86, -110, -1.57]], 2.4);
  koy('fil', 'cadir@c4372b', [[98, 60, -1.57], [98, -10, -1.57]], 2.4);
  koy('fil', 'flama@c4372b', [[17, 110], [17, 80], [17, -40], [17, -80]], 0.3);
  koy('fil', 'iskele', [[34, -112], [48, -104]], 1.3);
  await nefes();
  // Merdiven: avluda iki şadırvan, çimende çiçek tarhları, terasta seyirci halıları
  koy('merdiven', 'sadirvan', [[36, 26]], 3.4);
  {
    const yerT = [[98, 50, 1.57], [98, 20, 1.57], [98, -10, 1.57]], T2 = { c4372b: [], f0c24e: [], f4eddc: [], 'd8628c': [] }, ad = Object.keys(T2); koy('merdiven', 'tarh', yerT, 3);
    // tarhlarda sıra sıra lale (Lâle Devri)
    for (const [lx, z, yw] of yerT) for (const sx of [1, -1]) for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) { const a = (i - 4.5) * 0.62, b = (j - 2.5) * 0.66; if (Math.hypot(a, b) < 1.05) continue;
      const ca = Math.cos(yw * sx), sa = Math.sin(yw * sx), x = SAYFA.merdiven.cx + lx * sx + a * ca + b * sa, zz = z - a * sa + b * ca; T2[ad[(j + (i / 5 | 0)) % 4]].push(mt0(x, zW(x, zz) + 0.1, zz, 0, i * 2.3 + j, 0, 0.95)); }
    for (const r of ad) lvGrup.merdiven.add(dogaKur('lale@' + r, T2[r], null));
    koy('merdiven', 'servi', yerT.map(p => [p[0], p[1], 0, 0.42]));
  }
  koy('merdiven', seyirciHaliC, [[50, -78, 0], [78, -78, 0], [62, -104, 0]].map(([x, z, y]) => [x, z, y, 1, zW(SAYFA.merdiven.cx + x, z)]), 1.5);
  koy('merdiven', 'cadir@3f9a92', [[78, -110, 0]].map(([x, z]) => [x, z, 0, 1, zW(SAYFA.merdiven.cx + x, z)]), 2.4);
  koy('merdiven', 'flama@3f8a55', [[20, 60], [20, 30], [20, 0], [36, 60], [36, 0]], 0.3);
  await nefes();
  // Kale: yamaçlarda seyirciler, fişek iskeleleri, toplar, arkada çadırlar
  koy('kale', seyirciHaliC, [[44, 40, -1.2], [52, 0, -1.4], [56, -40, -1.7], [76, 20, -1.5], [80, -30, -1.6]], 1.5);
  koy('kale', oBekC, [[40, 70, -1.3], [62, -60, -1.8]], 1);
  koy('kale', 'iskele', [[24, 72], [40, -82], [70, -6]], 1.3);
  koy('kale', 'cadir@c4372b', [[90, -80, -1.2], [100, -40, -1.4]], 2.4);
  koy('kale', 'cadir@35508f', [[96, 30, -1.6]], 2.4);
  koy('kale', 'flama@c4372b', [[10, 100], [10, 70], [10, 40], [10, 10]], 0.3);
  await nefes();
  // nahıl: insandan kat kat yüksek; her sayfanın girişinde bir çift
  const nahilNot = lv => (x, z, y) => isaretler.push({ not: 'nahil', x, z, y0: y, w: 3.4, h: 21, sayfa: lv });
  koy('halic', 'nahil', [[24, 31 * Z - 22]], 1.9, null, 1, nahilNot('halic')); koy('halic', 'nahilip', [[24, 31 * Z - 22]]);
  koy('fil', 'nahil', [[24, 40 * Z - 24]], 1.9, null, 1, nahilNot('fil')); koy('fil', 'nahilip', [[24, 40 * Z - 24]]);
  koy('merdiven', 'nahil', [[22, 34 * Z - 26]], 1.9, null, 1, nahilNot('merdiven')); koy('merdiven', 'nahilip', [[22, 34 * Z - 26]]);
  koy('kale', 'nahil', [[22, 38 * Z - 30]], 1.9, null, 1, nahilNot('kale')); koy('kale', 'nahilip', [[22, 38 * Z - 30]]);
  // yolun üstünde flama direkleri arasına gerilen kandil ve kâğıt süs dizileri
  const susDizi = (lv, g, zler, y0 = 5.6) => {
    const L = [], cx = SAYFA[lv].cx, R2 = [P.kirmizi, P.sari, P.firuze, P.krem, P.lal, P.yesil];
    for (const z of zler) {
      const n = Math.round(g * 1.1), nk = i => { const u = i / n * 2 - 1; return V(cx + u * g, zW(cx + g, z) + y0 - 1.5 * (1 - u * u), z); };
      for (let i = 0; i < n; i++) {
        const a = nk(i); L.push(cubukG(a, nk(i + 1), 0.018, 0.018, P.krem, 3)); if (!i) continue;
        if (i % 4 === 2) L.push({ g: Kur(0.17, 8, 6), r: P.altin, m: mt0(a.x, a.y - 0.3, a.z, 0, 0, 0, 1, 1.15, 1) }, { g: Sil(0.09, 0.06, 0.09, 7), r: P.lal, m: mt0(a.x, a.y - 0.08, a.z) });
        else L.push({ g: Sil(0.2, 0, 0.5, 3), r: R2[i % 6], d: 20, m: mt0(a.x, a.y - 0.25, a.z, 0, PI / 2, 0, 0.3, 1, 1) });
      }
    }
    lvGrup[lv].add(Y.parca(L, 0));
  };
  susDizi('fil', 17, [110, 80, -40, -80]); susDizi('merdiven', 20, [60, 30]); susDizi('kale', 10, [100, 70, 40]);
  await nefes();
  // ---- kâğıt kesmelerin yerine gerçek 3B modeller (minyatürdeki biçimlerine göre; yerleri, notları ve çarpışmaları aynı)
  {
    const V3 = (x, y, z) => new T.Vector3(x, y, z);
    const ipG = (a, b, kal = 0.02, r = P.krem) => { const d = b.clone().sub(a), l = d.length();
      return { g: Sil(kal, kal, l, 4), r, m: new T.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(1, 1, 1)) }; };
    const tasi = (L, M) => L.map(p => ({ ...p, g: p.g.clone(), m: p.m ? p.m.clone().premultiply(M) : M.clone() }));
    // ayakta kişi + eli ya da başındaki eşya; topla: diz çöküp yerden altın toplayan (dönüşü)
    const kisiG = (i, x, z, k, ek = '', topla = null) => {
      if (topla !== null) return toplayan(i, x, z, topla, k);
      let L = canlandir(ayakta(i, 0, 0, 1));
      if (ek === 'tepsi') L.push({ g: Kut(0.62, 0.1, 0.48), r: P.altin, m: mt0(0, 2.02, 0) }, ...[-0.18, 0, 0.18].map((dx, j) => ({ g: Kur(0.11, 7, 5), r: [P.kirmizi, P.sari, P.yesil][j], m: mt0(dx, 2.14, 0.04 * j) })));
      if (ek === 'cuval') L.push({ g: Kur(0.34, 10, 8), r: P.krem, m: mt0(0, 1.3, -0.32, 0.2, 0, 0, 1, 1.15, 0.85) }, { g: Tor(0.07, 0.025, 4, 8), r: P.kahve, m: mt0(0, 1.7, -0.36, PI / 2, 0, 0) });
      if (ek === 'kulah') L.push({ g: Sil(0.02, 0.19, 0.95, 12), r: P.kirmizi, m: mt0(0, 2.3, 0) }, { g: Tor(0.18, 0.035, 4, 14), r: P.altin, m: mt0(0, 1.86, 0, PI / 2, 0, 0) }, { g: Kur(0.06, 6, 4), r: P.altin, m: mt0(0, 2.8, 0) });
      if (ek === 'sopa') L.push({ g: Sil(0.025, 0.03, 2.3, 5), r: P.kahve, m: mt0(0.33, 1.05, 0.08) }, { g: Kur(0.06, 6, 4), r: P.altin, m: mt0(0.33, 2.22, 0.08) });
      if (ek === 'fener') L.push({ g: Sil(0.02, 0.02, 1.9, 4), r: P.kahve, m: mt0(0.33, 1.2, 0.1, 0.2, 0, 0) }, { g: Sil(0.12, 0.09, 0.3, 6), r: P.sari, m: mt0(0.33, 2.15, 0.3) });
      return tasi(L, mt0(x, 0, z, 0, 0, 0, k));
    };
    const MODEL = {
      gemi(w, h) {
        w *= 1.6; h *= 1.45;
        const Ln = w * 1.05, B = Ln * 0.27, yd = h * 0.11, L = [];
        // güvertede oturan seyirciler
        [[-0.25, 0.26], [0.25, 0.3], [0, 0.02], [-0.25, -0.18], [0.25, -0.15]].forEach(([fx, fz], j) => L.push(...tasi(oturan(j + 2, 0, 0, fx > 0 ? -1.2 : fx < 0 ? 1.2 : 0), mt0(fx * B, yd, fz * Ln, 0, 0, 0, 1.4))));
        return L;
      },
      kayik(w) { const k = Math.max(0.9, w / 4.0); return tasi(kayikG, mt0(0, 0.05, 0, 0, 0, 0, k)); },
      araba(w, h) {
        const L = [], bx = -w * 0.14, by = h * 0.21;
        L.push(...tasi(oturan(4, 0, 0, -PI / 2), mt0(bx + w * 0.1, by + h * 0.3, 0)));
        return L;
      },
    };
    // figür kesmeleri: kaç kişi, rengi, eşyası
    const KISI = {
      fil_ikili: [[1, -0.42, 0, ''], [6, 0.42, -0.1, 'sopa']], fil_kostum: [[7, 0, 0, 'kulah']], fil_yesil: [[1, 0, 0, 'fener']],
      fil_tasiyan: [[3, 0, 0, 'tepsi']], fil_cuvalsag: [[5, 0, 0, 'cuval']], fil_altsag: [[2, -0.4, 0, ''], [4, 0.45, -0.15, 'sopa']],
      fil_altorta: [[0, 0, 0, 'sopa']], fil_alt_b: [[6, 0, 0, 'fener']], fil_alt_d: [[2, 0, 0, 'sopa']],
      md_kirmizi: [[0, 0, 0, '']], md_b: [[1, 0, 0, '']], md_c: [[2, 0, 0, '']],
      md_saci1: [[3, -0.62, 0, '', 0.5], [5, 0.62, -0.1, '', -0.45]], md_saci3: [[1, -0.95, 0.15, '', 0.7], [7, 0, -0.35, '', 0], [2, 0.95, 0.15, '', -0.7]],
    };
    const MODELI = { hl_buyukgemi: 'gemi', halic_gemi2: 'gemi', halic_kayik: 'kayik', hl_kayik2: 'kayik', halic_araba: 'araba', fil_kosk: 'yildizkosk', fil_cerceve: 'cerceve', kale_kale: 'kale' };
    // Blender modeli bu boyda yapıldı: [genişlik, yükseklik]
    const MBOY = { gemi: [6.12, 5.37], araba: [7, 3.34], yildizkosk: [8.04, 8.99], cerceve: [3.65, 7.95], kale: [6.67, 13.98] };
    let parcaSay = 0;
    for (const n of kesmeler) {
      if (++parcaSay % 4 === 0) await nefes();
      let L = null;
      const yon = n.x > SAYFA[n.sayfa].cx + 0.01 ? -1 : 1;
      if (MODELI[n.ad]) L = MODEL[MODELI[n.ad]] ? MODEL[MODELI[n.ad]](n.w, n.h) : [];
      else if (KISI[n.ad]) { const k = n.ad.startsWith('md_') ? 1.65 : 1.6; L = KISI[n.ad].flatMap(([i, fx, fz, ek, eg]) => kisiG(i, fx * k * 1.1, fz * k, k, ek, eg ?? null));
        if (n.ad.startsWith('md_saci')) for (let j = 0; j < 9; j++) L.push({ g: Sil(0.12, 0.12, 0.03, 8), r: P.altin, m: mt0(Math.cos(j * 2.4) * (0.4 + j * 0.12), 0.03, 1.25 + Math.sin(j * 2.4) * 0.5) }); }
      else if (n.ad === 'merdiven_kosk') { n.d3 = true; continue; }
      if (!L) continue;
      const m = L.length ? Y.parca(L) : new T.Group(), md = MODELI[n.ad];
      if (md) { const g = Y.model(md + (md === 'gemi' ? '@' + (yon > 0 ? 'c4372b' : '3f8a55') : md === 'kale' ? '@c4372b' : '')), b = MBOY[md], k = Math.max(0.9, n.w / 4); if (b) g.scale.set(n.w / b[0], n.h / b[1], n.w / b[0]); else { g.scale.setScalar(k); g.position.y = 0.05; } m.add(g); }
      if (n.yuz) n.y0 = SU_Y;
      m.position.set(n.x, n.y0, n.z);
      if (n.ad === 'hl_buyukgemi' || n.ad === 'halic_gemi2') m.rotation.y = yon * 0.06;
      lvGrup[n.sayfa].add(m);
      n.d3 = m;
      if (n.ad === 'fil_kosk') carp(n.x, n.z - 0.3, n.w * 0.4);
      if (n.ad === 'kale_kale') {
        // sur gövdesi dört yandan katı; surun, leylek kulesinin tepesine çıkılır; sivri külahlı kuleler ve iç hisar engel
        const w = n.w, h = n.h, ww = w * 0.92, dd = w * 0.62, wh = h * 0.34, top = n.y0 + wh, z0 = n.z + 0.3 - dd, z1 = n.z + 0.3, xa = n.x - ww / 2, xb = n.x + ww / 2, r0 = w * 0.1;
        for (const [ax, az, bx, bz] of [[xa, z0, xb, z0], [xa, z1, xb, z1], [xa, z0, xa, z1], [xb, z0, xb, z1]]) carpDogru(ax, az, bx, bz, 0.5).ust = top;
        ustEkle({ t: 'k', x0: xa - 0.25, x1: xb + 0.25, z0: z0 - 0.25, z1: z1 + 0.25, y: top });
        for (const [x, z] of [[xa, z1], [xa, z0], [xb, z0]]) carp(x, z, r0 * 1.15).ust = n.y0 + wh * 1.35 + 0.3 + r0 * 2.2;
        const lx = n.x + 0.37 * w, lz = n.z + 0.15, ltop = n.y0 + 0.513 * h - 0.25 + 0.3;
        carp(lx, lz, r0 * 1.2).ust = ltop; ustEkle({ t: 'd', x: lx, z: lz, r: r0 * 1.3, y: ltop });
        carp(n.x - w * 0.08, n.z - dd * 0.5, w * 0.2).ust = n.y0 + h * 0.66 + 0.25 + h * 0.22;
      }
    }
  }
  await nefes();
  // güneş gölgesi veren duran nesneler (yürüyen araba ve görev nesneleri değil)
  Object.values(lvGrup).forEach(golgeVer); kesmeler.forEach(n => { if (n.ad === 'halic_araba' && n.d3 && n.d3.traverse) n.d3.traverse(m => m.layers.disable(3)); });
  // ---- iş görevlerinin nesneleri
  {
    isler = [];
    const ekle = (lv, L) => { const m = Y.parca(L); lvGrup[lv].add(m); return m; };
    const kaziG = [{ g: Sil(0.15, 0.09, 1.5, 8), r: P.kahve, m: mt0(0, 0.6, 0) }, { g: Sil(0.2, 0.17, 0.16, 8), r: P.altin, m: mt0(0, 1.36, 0) }, { g: Tor(0.17, 0.05, 5, 12), r: P.krem, m: mt0(0, 0.85, 0, PI / 2, 0, 0) }, { g: Tor(0.17, 0.05, 5, 12), r: P.krem, m: mt0(0, 0.95, 0, PI / 2 + 0.2, 0, 0) }];
    const keseG = [{ g: Kur(0.42, 12, 9), r: P.lal, m: mt0(0, 0.36, 0, 0, 0, 0, 1, 0.88, 1) }, { g: Sil(0.24, 0.13, 0.26, 10), r: P.lal, m: mt0(0, 0.8, 0) }, { g: Tor(0.15, 0.045, 5, 12), r: P.altin, m: mt0(0, 0.7, 0, PI / 2, 0, 0) }, ...[0, 1, 2, 3, 4].map(i => ({ g: Sil(0.13, 0.13, 0.035, 9), r: P.altin, m: mt0(Math.cos(i * 1.4) * 0.62, 0.03 + (i % 2) * 0.03, Math.sin(i * 1.4) * 0.62) }))];
    const neyG = fig.alet().ney;
    const yukG = i => i % 2 ? [{ g: Kur(0.72, 12, 9), r: P.krem, m: mt0(0, 0.6, 0, 0, 0, 0, 1, 0.9, 0.85) }, { g: Sil(0.24, 0.14, 0.3, 9), r: P.krem, m: mt0(0, 1.28, 0) }, { g: Tor(0.16, 0.05, 5, 12), r: P.kirmizi, m: mt0(0, 1.16, 0, PI / 2, 0, 0) }]
      : [{ g: Kut(1.7, 1.05, 1.1), r: P.kahve, m: mt0(0, 0.53, 0) }, ...[-0.55, 0.55].map(x => ({ g: Kut(0.14, 1.1, 1.16), r: P.altin, m: mt0(x, 0.54, 0) })), { g: Kut(1.8, 0.1, 1.2), r: P.lal, m: mt0(0, 1.09, 0) }, { g: Kut(0.24, 0.28, 0.06), r: P.altin, m: mt0(0, 0.82, 0.57) }];
    const K2 = fig.P, MISAFIR = [{ kaftan: K2.firuze, ic: K2.krem, kusak: K2.kirmizi, bas: 'kavuk', sakal: true, pabuc: K2.sari }, { kaftan: K2.lal, ic: K2.sari, kusak: K2.lacivert, bas: 'sarik', basRenk: K2.yesil, desen: true, pabuc: K2.sari }, { kaftan: K2.mor, ic: K2.krem, kusak: K2.sari, bas: 'kavuk', pabuc: K2.kirmizi }, { kaftan: K2.yesil, ic: K2.turuncu, kusak: K2.kirmizi, bas: 'sarik', basRenk: K2.kirmizi, sakal: true, pabuc: K2.sari }];
    // yol boyunda şenliği seyreden canlı halk: gösterir, alkışlar, konuşur, gelene selam verir (telefonda daha az)
    const HALK = [{ etek: 'kisa', kaftan: K2.turuncu, ic: K2.lacivert, kusak: K2.yesil, bas: 'sarik', basRenk: K2.kirmizi }, { kaftan: K2.lacivert, ic: K2.krem, kusak: K2.kirmizi, bas: 'sarik', basRenk: K2.yesil, sakal: true }, { etek: 'kisa', kaftan: K2.pembe, ic: K2.kahve, kusak: K2.sari, bas: 'takke', basRenk: K2.yesil }, { kaftan: K2.hardal, ic: K2.lal, kusak: K2.yesil, bas: 'kavuk', desen: true }];
    const YERLER = { halic: [[-19.5, 7, 1.4], [-20.6, 8.4, 1.9], [19.6, 4, -1.5], [20.4, 5.6, -1.9]], fil: [[-11.5, 14, 1.2], [-12.4, 12.4, 1.7], [12, 10, -1.4], [12.8, 8.4, -1.7]], kale: [[-15, 7, 2.2], [-16.2, 5.6, 2.0], [15, 6, -2.2], [16.2, 4.6, -2.0]] };
    for (const lv in YERLER) { YERLER[lv].forEach(([lx, lz, yaw], i) => { if (kaba.matches && i % 2) return; const x = SAYFA[lv].cx + lx * OL, z = lz * OL; const f = fig.canli(HALK[(i + lv.length) % 4], undefined, { x, z, y: zeminDunya(x, z), yaw, lv, rol: 'halk' }); f.yan = i % 2 ? -1 : 1; f.kim = 'seyirci_' + lv; carp(x, z, 0.5); }); await nefes(); }
    // konuşulan kişiler: cambazbaşı, çavuş, nahıl ustası, misafir, neyzen
    const KISILER = [
      ['cambaz', 'halic', 3.4, 23.6, 0.1, { kaftan: K2.lal, ic: K2.sari, kusak: K2.yesil, bas: 'kulah', basRenk: K2.kirmizi, sakal: true, pabuc: K2.sari, desen: true }],
      ['cavus', 'fil', 4.4, 31, -0.25, { kaftan: K2.yesil, ic: K2.kirmizi, kusak: K2.sari, bas: 'bork', pabuc: K2.sari }],
      ['nahilci', 'fil', -7.4, 29.6, 0.5, { etek: 'kisa', kaftan: K2.firuze, ic: K2.lal, kusak: K2.sari, bas: 'sarik', basRenk: K2.yesil, sakal: true, pabuc: K2.kirmizi }],
      ['misafir', 'merdiven', 6.5, 14, 0.2, MISAFIR[1]],
      ['neyzen', 'kale', -4.6, 25, 0.35, { kaftan: K2.lacivert, ic: K2.krem, kusak: K2.krem, bas: 'kulah', basRenk: K2.hardal, sakal: true, pabuc: K2.sari }],
    ];
    for (const [kim, lv, lx, lz, yaw, o] of KISILER) { const x = SAYFA[lv].cx + lx * OL, z = lz * OL, f = fig.canli(o, undefined, { x, z, y: zeminDunya(x, z), yaw, lv, rol: 'misafir', not: null }); f.kim = kim; carp(x, z, 0.55); }
    fig.liste.forEach(f => { if (!f.kim && KIM[f.not]) f.kim = KIM[f.not]; if (f.tur === 'grup' && f.eylemAd === 'zipla') f.kim = 'cuval'; });
    // ipucu sütunu da burada kurulur ki ilk ipucunda takılma olmasın
    ipucuKur();
    for (const id in IS) { await nefes(); IS[id].adim.forEach((ad, a) => {
      const lv = IS[id].lv, yerler = ad.yer;
      yerler.forEach((p, i) => {
        const s = SAYFA[lv], x = s.cx + p[0] * OL, z = p[1] * OL;
        const n = { is: id, a, tur: ad.tur, lv, x, z, y0: zeminDunya(x, z), w: 2.2, h: 1.5, tamam: false, t: 0, oynar: false, faz: i * 1.7, fig: ad.fig, not: ad.not, kim: ad.kim };
        if (ad.tur === 'kazik') n.m = ekle(lv, kaziG);
        else if (ad.tur === 'topla') { n.m = ekle(lv, keseG); n.h = 1.1; }
        else if (ad.tur === 'ney') { n.m = new T.Group(); const c = Y.parcaG(neyG()); c.rotation.z = 1.32; c.position.set(0.85, 0.12, 0); c.scale.setScalar(1.9); n.m.add(c); lvGrup[lv].add(n.m); n.h = 0.7; }
        else if (ad.tur === 'yuk') { n.m = ekle(lv, yukG(i)); n.don = i * 0.7; n.yan = s.cx + (p[0] < 0 || (p[0] === 0 && i % 2) ? -1 : 1) * (7.2 * OL - (i % 2) * 1.6); }
        else n.h = 4;
        isler.push(n);
      });
    }); }
    await nefes();
    const okMat = new T.MeshBasicMaterial({ color: new T.Color().setRGB(0.95, 0.76, 0.32, T.LinearSRGBColorSpace) }), okG = new T.OctahedronGeometry(0.34).scale(1, 1.5, 1);
    isOk = Array.from({ length: 5 }, () => { const o = new T.Mesh(okG, okMat); o.visible = false; dunya.add(o); return o; });
    isTokmak = Y.parca([{ g: Sil(0.045, 0.055, 1.5, 7), r: P.kahve, m: mt0(0, 0, 0.75, PI / 2, 0, 0) }, { g: Sil(0.2, 0.2, 0.52, 12), r: 0x9a7a4a, m: mt0(0, 0, 0) }, { g: Tor(0.2, 0.03, 5, 14), r: P.altin, m: mt0(0, 0.18, 0, PI / 2, 0, 0) }, { g: Tor(0.2, 0.03, 5, 14), r: P.altin, m: mt0(0, -0.18, 0, PI / 2, 0, 0) }], 2); isTokmak.visible = false; dunya.add(isTokmak);
    neyEl = new T.Group(); { const c = Y.parcaG(neyG(), 2); c.position.y = -0.45; neyEl.add(c); } neyEl.visible = false; dunya.add(neyEl);
    { const h = figurYeri('leylekKule'); isYuva = ekle('kale', [{ g: Tor(0.55, 0.2, 6, 14), r: 0x8a6a3e, m: mt0(0, 0.12, 0, PI / 2, 0, 0) }, { g: Sil(0.5, 0.4, 0.12, 12), r: 0x9a7a4a, m: mt0(0, 0.04, 0) }, ...Array.from({ length: 10 }, (_, i) => cubukG(V(Math.cos(i * 0.7) * 0.35, 0.05, Math.sin(i * 0.7) * 0.35), V(Math.cos(i * 0.7 + 0.5) * 0.85, 0.22 + (i % 3) * 0.06, Math.sin(i * 0.7 + 0.5) * 0.85), 0.035, 0.02, P.kahve, 4))]); isYuva.position.set(h.x, h.y, h.z); }
    for (const id in IS) { isler.filter(n => n.is === id).forEach(isPoz); }
  }
  await nefes();
  {
    const ARA = kaba.matches ? 1.5 : 1.15, YR = kaba.matches || document.documentElement.classList.contains('yavas') ? 17 : 30, N = Math.ceil((2 * YR / ARA + 2) ** 2), on = new Map();
    const cim = Y.modelCok('ot', Array.from({ length: N }, () => mt0(0, -50, 0)), Array.from({ length: N }, () => [1, 1, 1]), 0), m = cim.children[0], M = m.instanceMatrix.array, C = m.instanceColor.array; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage); dunya.add(cim);
    const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }; let sx = 1e9, sz = 1e9, slv = '';
    cimenYap = (x, z) => {
      const lv = lvSayfa[0]; cim.visible = kamH() < 24 && pop > 0.6; if (!cim.visible || (slv === lv && Math.hypot(x - sx, z - sz) < 2)) return;
      if (slv !== lv || on.size > 40000) on.clear(); slv = lv; sx = x; sz = z; let n = 0; const cx = SAYFA[lv].cx, i0 = Math.round(x / ARA), j0 = Math.round(z / ARA), k = Math.ceil(YR / ARA);
      for (let i = i0 - k; i <= i0 + k; i++) for (let j = j0 - k; j <= j0 + k; j++) {
        const an = i * 65537 + j; let v = on.get(an);
        if (v === undefined) { const px = (i + (h(i, j) - 0.5) * 0.95) * ARA, pz = (j + (h(j, i + 7) - 0.5) * 0.95) * ARA; v = h(i + 3, j) > 0.12 && bos(lv, px - cx, pz) ? [px, zW(px, pz) - 0.05, pz, 0.5 + 0.55 * h(i, j + 5), h(j, i) * 6.28, 0.82 + 0.3 * h(i + 9, j)] : null; on.set(an, v); }
        if (!v || n >= N || (kademe > 1 && (i + j) & 1) || (kademe > 2 && i & 1)) continue; const dd = Math.hypot(v[0] - x, v[2] - z) / YR; if (dd > 1) continue;
        const o = n * 16, s1 = v[3] * Math.min(1, (1 - dd) * 5), c = Math.cos(v[4]) * s1 * 1.25, s2 = Math.sin(v[4]) * s1 * 1.25; M[o] = c; M[o + 1] = 0; M[o + 2] = -s2; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = s1; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = s2; M[o + 9] = 0; M[o + 10] = c; M[o + 11] = 0; M[o + 12] = v[0]; M[o + 13] = v[1]; M[o + 14] = v[2]; M[o + 15] = 1;
        C[n * 3] = C[n * 3 + 1] = C[n * 3 + 2] = v[5]; n++;
      }
      m.count = n; for (const a of [m.instanceMatrix, m.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }
    };
  }
  const TEM = { halic: [1, 1, 1], fil: [0.95, 1, 0.95], merdiven: [1, 1, 1], kale: [0.8, 0.86, 0.82] };
  for (const lv of LV_AD) {
    const t = TEM[lv];
    serp(lv, 60, bahar, t, [0.95, 1.45], 1, 0.1, 0.55);
    serp(lv, 70, kucukServi, [t[0] * 0.95, t[1], t[2]], [0.9, 1.4], 1, 0.22, 0.42);
    serp(lv, 150, cali, t, [0.7, 1.4], 1, 0.22, 0.5);
    serp(lv, 14, agac, t, [0.95, 1.4], 1, 0.12, 1.0);
    lvGrup[lv].children.slice(-4).forEach(golgeVer);
    serp(lv, kaba.matches ? 1300 : 2600, ot, t, [0.7, 1.35], 0, 0.35);
    await nefes();
    ['c4372b', 'f0c24e', 'f4eddc', 'd8628c', '8a4f9e'].forEach((r, i) => serp(lv, [150, 110, 80, 90, 50][i], 'lale@' + r, t, [0.85, 1.35], 0, 0.1));
    serp(lv, 80, tas, [1, 1, 1], [0.6, 1.8], 1, 0.15, 0.5); lvGrup[lv].children.slice(-1).forEach(golgeVer);
    await nefes();
  }
}

// ---------- kandiller: yolların kenarında, gece yanar ----------
function kandilKur() {
  kandiller = new T.Group();
  let mat = null;
  const ekle = (ad, noktalar) => {
    const poz = [], toh = [];
    noktalar.forEach(([lx, lz, y]) => { const x = SAYFA[ad].cx + lx * OL, z = lz * OL; poz.push(x, (y ?? zeminY(x, z)) + 0.45, z); toh.push(Math.random()); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(poz, 3)); g.setAttribute('aTohum', new T.Float32BufferAttribute(toh, 1));
    mat = mat || new T.ShaderMaterial({
      uniforms: { ...ortak },
      vertexShader: `attribute float aTohum; uniform float uZaman,uOlcek; varying float vI,vD;
        void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; vD=length(mv.xyz);
          float f=0.82+0.18*sin(uZaman*11.+aTohum*30.)*sin(uZaman*5.3+aTohum*17.); vI=f;
          gl_PointSize=clamp(0.55*uOlcek/(-mv.z)*f,2.,48.); }`,
      fragmentShader: `uniform float uGece; varying float vI,vD; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p);
        float cekirdek=smoothstep(0.26,0.0,r), hale=smoothstep(1.,0.,r); hale*=hale;
        vec3 c=vec3(1.,0.94,0.72)*cekirdek*1.15+vec3(1.,0.52,0.16)*hale*0.6;
        gl_FragColor=vec4(c*vI*uGece*(1.-smoothstep(110.,260.,vD)),1.); }`,
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    });
    const k = new T.Points(g, mat); k.renderOrder = 5; k.frustumCulled = false; lvGrup[ad].add(k); kandiller.add(k);
  };
  const ikiYan = (lx, z0, z1, ad, y) => { const a = []; for (let z = z0; z >= z1; z -= ad) a.push([lx, z, y], [-lx, z, y]); return a; };
  const halka = (cx, cz, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * r, cz + Math.sin(i / n * Math.PI * 2) * r]);
  ekle('halic', [...ikiYan(13.4, 15, -44, 3.2, 0), ...Array.from({ length: 10 }, (_, i) => [-12 + i * 2.67, 16.6, 0]), ...ikiYan(15.6, -2, -2, 1, IP_Y + 0.15)]);
  ekle('fil', [...ikiYan(6.6, 52, -14, 3.6), ...ikiYan(6.6, -36, -47, 3.6), ...halka(0, -25, 11.3 / OL, 22)]);
  ekle('merdiven', [...ikiYan(8.9, -14.4, -14.4, 1, 1.25), ...ikiYan(29.5, 14, -20, 4), ...ikiYan(8.9, -22.6, -22.6, 1, 3.1)]);
  ekle('kale', [...ikiYan(3.6, 50, -22, 3.4), ...halka(0, -9, 15.2, 26)]);
}
// her levelde gece ışık havuzları (kandil ve meşale ışığının yere sızması)
const LV_ISIK = {
  halic: [[0, 16, 22], [-14, -6, 16], [14, -6, 16], [0, -30, 18]], fil: [[0, 30, 18], [0, 0, 18], [0, -25, 16], [0, -46, 16]],
  merdiven: [[0, 4, 20], [0, -18, 14], [-18, -8, 14], [18, -8, 14]], kale: [[0, 26, 16], [0, -9, 20], [-13, -13, 11], [13, -13, 11]],
};

// ---------- havada süzülen altın toz: minyatürün içinde olma hissi (tek çizim, hesap gölgelendiricide) ----------
let havaTozu = null, golgeSay = 0;
function havaTozuKur() {
  const N = kaba.matches ? 70 : 150, K = 36; // kameranın çevresinde K birimlik kutu
  const poz = new Float32Array(N * 3), tohum = new Float32Array(N);
  for (let i = 0; i < N; i++) { poz[i * 3] = Math.random() * K; poz[i * 3 + 1] = Math.random() * K * 0.45; poz[i * 3 + 2] = Math.random() * K; tohum[i] = Math.random(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(poz, 3)); g.setAttribute('aTohum', new T.BufferAttribute(tohum, 1));
  const mat = new T.ShaderMaterial({
    uniforms: { uZaman: ortak.uZaman, uOlcek: ortak.uOlcek, uGece: ortak.uGece, uPop: ortak.uPop, uKam: { value: new T.Vector3() }, uRenk: { value: new T.Vector3(1, 0.9, 0.62) }, uIri: { value: 1 } },
    vertexShader: `attribute float aTohum; uniform float uZaman,uOlcek,uPop,uIri; uniform vec3 uKam; varying float vA,vT;
      void main(){ vec3 p=position+vec3(sin(uZaman*0.21+aTohum*40.)*1.5+uZaman*0.35, sin(uZaman*0.17+aTohum*23.)*0.8+uZaman*0.12, cos(uZaman*0.19+aTohum*31.)*1.5);
        vec3 k=vec3(${K}.0, ${(K * 0.45).toFixed(1)}, ${K}.0);
        p=mod(p-uKam+k*0.5, k)-k*0.5+uKam; p.y+=0.4;
        vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; float d=-mv.z;
        vA=smoothstep(1.2,4.,d)*(1.-smoothstep(10.,17.,d))*uPop; vT=aTohum;
        gl_PointSize=clamp((0.05+0.05*aTohum)*uIri*uOlcek/d,1.,14.); }`,
    fragmentShader: `uniform float uGece,uZaman; uniform vec3 uRenk; varying float vA,vT;
      void main(){ float r=length(gl_PointCoord*2.-1.); float a=smoothstep(1.,0.,r); a*=a;
        float yanip=0.55+0.45*sin(uZaman*1.3+vT*50.);
        vec3 c=mix(uRenk,vec3(1.,0.62,0.3),uGece);
        gl_FragColor=vec4(c*a*vA*yanip*mix(0.5,0.9,uGece),1.); }`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  });
  havaTozu = new T.Points(g, mat); havaTozu.frustumCulled = false; havaTozu.renderOrder = 7; sahne.add(havaTozu);
}

// ---------- görev bitince ayağının dibinden yayılan altın halka (tek ağ, yeniden kullanılır) ----------
let dalgaHalka = null;
function halkaDalga(x, z) {
  if (!dunyaKuruldu) return;
  if (!dalgaHalka) {
    const m = new T.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
    dalgaHalka = new T.Mesh(new T.RingGeometry(0.86, 1, 64), m); dalgaHalka.rotation.x = -Math.PI / 2; dalgaHalka.renderOrder = 4; dalgaHalka.visible = false; sahne.add(dalgaHalka);
  }
  dalgaHalka.position.set(x, zeminY(x, z) + 0.08, z); dalgaHalka.userData.t = 0; dalgaHalka.visible = true;
}
function halkaDalgaAdim(dt) {
  if (!dalgaHalka || !dalgaHalka.visible) return;
  const u = dalgaHalka.userData; u.t += dt;
  const k = Math.min(1, u.t / 1.4), s = 0.5 + 11 * (1 - Math.pow(1 - k, 3));
  dalgaHalka.scale.set(s, s, s); dalgaHalka.material.opacity = 0.75 * (1 - k);
  if (k >= 1) dalgaHalka.visible = false;
}

// ---------- havai fişekler ----------
function fisekSistemi() {
  const N = kaba.matches ? 1300 : 2200; // telefonda daha az kıvılcım yuvası
  const poz = new Float32Array(N * 3), renk = new Float32Array(N * 3), boy = new Float32Array(N), alfa = new Float32Array(N), aci = new Float32Array(N), uzun = new Float32Array(N);
  const P = Array.from({ length: N }, () => ({ on: false }));
  const g = new T.BufferGeometry();
  const at = (ad, a, n) => { const b = new T.BufferAttribute(a, n); b.setUsage(T.DynamicDrawUsage); g.setAttribute(ad, b); return b; };
  const bP = at('position', poz, 3), bR = at('aRenk', renk, 3), bB = at('aBoy', boy, 1), bA = at('aAlfa', alfa, 1), bC = at('aAci', aci, 1), bU = at('aUzun', uzun, 1);
  const pts = new T.Points(g, new T.ShaderMaterial({
    uniforms: { uOlcek: ortak.uOlcek },
    vertexShader: `attribute vec3 aRenk; attribute float aBoy,aAlfa,aAci,aUzun; uniform float uOlcek; varying vec3 vR; varying float vA,vC,vU;
      void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; vR=aRenk; vA=aAlfa; vC=aAci; vU=aUzun;
        gl_PointSize=clamp(aBoy*(1.+aUzun*2.2)*uOlcek/(-mv.z),1.5,110.); }`,
    fragmentShader: `varying vec3 vR; varying float vA,vC,vU;
      void main(){ vec2 p=gl_PointCoord*2.-1.; p.y=-p.y; float c=cos(vC), s=sin(vC); vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y); float a;
        if(vU>0.05){ float t=(q.x+1.)*0.5; float w=mix(0.025,0.2,t*t); a=smoothstep(w,w*0.25,abs(q.y))*smoothstep(1.,0.8,q.x)*smoothstep(-1.,-0.5,q.x); }
        else if(vR.b>vR.r){ float r=length(p); a=smoothstep(1.,0.,r); a*=a; }
        else { float r=length(p), an=atan(p.y,p.x); float yr=0.28+0.5*pow(abs(cos(an*3.+vC)),4.);   // minyatürdeki gibi altı köşeli kıvılcım
          a=smoothstep(yr,yr-0.18,r)+smoothstep(0.5,0.,r)*0.4; }
        gl_FragColor=vec4(vR*a*vA,1.); }`,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  }));
  pts.frustumCulled = false; pts.renderOrder = 6; sahne.add(pts);
  let bos = 0, sonCanli = 1;
  const yeni = (o) => { for (let k = 0; k < N; k++) { const i = (bos + k) % N; if (!P[i].on) { bos = i + 1; Object.assign(P[i], { on: true, yas: 0, gec: 0, surt: 0, yer: 0, uz: 0, boy: 0.3, iz: 0 }, o); return P[i]; } } return null; };
  const RENK = { altin: [1, 0.8, 0.42], kizil: [1, 0.36, 0.2], beyaz: [1, 0.95, 0.84], firuze: [0.55, 0.95, 0.85], su: [0.5, 0.78, 1.0] };
  // kendiliğinden fişek yalnızca kale levelinde, gece, iskelelerden ve seyrek
  const yerler = [
    () => { const a = fig && fig.ates; return a ? [a.x + 0.35 * a.boy, a.kok.position.y + 2.6 * a.boy, a.z] : [0, 3, 0]; },
    () => { const a = fig && (fig.ates2 || fig.ates); return a ? [a.x + 0.35 * a.boy, a.kok.position.y + 2.6 * a.boy, a.z] : [0, 3, 0]; },
  ];
  let sonSes = 0, flas = 0;
  const v = new T.Vector3(), w2 = new T.Vector3();
  function patla(p) {
    const tur = Math.random(), cx = p.x, cy = p.y, cz = p.z;
    let r1, r2, n, hiz, uzunluk;
    // Fil sahnesindeki gibi: çoğu beyaz uçlu sivri fişek, yanında seyrek altın ve kızıl yıldız kıvılcımları
    if (tur < 0.55) { r1 = RENK.beyaz; r2 = RENK.altin; n = 26; hiz = 12; uzunluk = 1; }
    else if (tur < 0.85) { r1 = RENK.altin; r2 = RENK.beyaz; n = 34; hiz = 7.5; uzunluk = 0; }
    else { r1 = RENK.kizil; r2 = RENK.altin; n = 30; hiz = 8; uzunluk = 0; }
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), s = hiz * rnd(0.75, 1.05);
      yeni({ x: cx, y: cy, z: cz, vx: Math.cos(a) * r * s, vy: u * s + 1, vz: Math.sin(a) * r * s, omur: rnd(1.6, 2.6), renk: Math.random() < 0.75 ? r1 : r2,
        boy: uzunluk ? 0.5 : 0.42, uz: uzunluk ? 1.4 : 0, aci: Math.random() * 6.28, surt: uzunluk ? 1.4 : 1.1, yer: uzunluk ? 2 : 2.6 });
      if (uzunluk && i % 2) yeni({ x: cx, y: cy, z: cz, vx: Math.cos(a) * r * s * 0.5, vy: u * s * 0.5, vz: Math.sin(a) * r * s * 0.5, omur: rnd(1.2, 2), renk: RENK.altin, boy: 0.2, surt: 1.2, yer: 2.4 });
    }
    // ışık havuzu (slot 6) ve göğün aydınlanması
    ortak.uL.value[6].set(cx, cy * 0.4, cz, 34); const k = 0.55; ortak.uLc.value[6].set(r1[0] * k, r1[1] * k, r1[2] * k); flas = 1;
  }
  function firlat(t) {
    const s = yerler[Math.floor(Math.random() * yerler.length)]();
    const kac = Math.random() < 0.2 ? 3 : 1;
    for (let k = 0; k < kac; k++) {
      setTimeout(() => { try {
        const vx = rnd(-1.8, 1.8), vz = rnd(-1.8, 1.8);
        yeni({ x: s[0] + rnd(-0.3, 0.3), y: s[1], z: s[2] + rnd(-0.3, 0.3), vx, vy: rnd(19, 23), vz, omur: 0.95, roket: true, renk: RENK.beyaz, boy: 0.42, uz: 1.1, yer: 4, iz: 1 });
        // ses: yönü kameraya göre; patlama sesi fişek sesinin içinde ~0.95 sn sonra gelir
        const simdi = performance.now() / 1000;
        if (simdi - sonSes > 0.32 && durum === 'dunya') {
          sonSes = simdi;
          const bx = s[0] + vx * 0.95 - kam.x, bz = s[2] + vz * 0.95 - kam.z, mesafe = Math.hypot(bx, bz, s[1] + 19 - kam.y);
          const sagX = Math.cos(kam.yaw), sagZ = -Math.sin(kam.yaw);
          const pan = Math.max(-1, Math.min(1, (bx * sagX + bz * sagZ) / Math.max(1, Math.hypot(bx, bz)))) * 0.85;
          try { audio.sfx('fisek', { pan, gain: 0.3 * Math.max(0.2, Math.min(1, 26 / mesafe)) }); } catch (e) {}
        }
      } catch (e) {} }, k * 260);
    }
  }
  return {
    kivilcim(x, y, z, vx, vy, vz, renk = 'altin', boy = 0.3) {
      yeni({ x, y, z, vx, vy, vz, omur: rnd(0.45, 1.0), renk: RENK[renk] || RENK.altin, boy, surt: 1.6, yer: 3 });
    },
    fisekAt(x, y, z) {
      yeni({ x, y, z, vx: rnd(-1.2, 1.2), vy: rnd(17, 21), vz: rnd(-1.2, 1.2), omur: 0.95, roket: true, renk: RENK.beyaz, boy: 0.42, uz: 1.1, yer: 4, iz: 1 });
      sesCal('fisek', x, z, 0.3);
    },
    // ballistik su: (x,y,z) lüleden (tx,ty,tz) hedefe; sonunda sıçrama
    suAt(x, y, z, tx, ty, tz, bitti) {
      const tau = 0.62, g = 9;
      for (let i = 0; i < 60; i++) {
        const gec = i / 60 * 0.45, tt = tau * rnd(0.92, 1.08), hx = tx + rnd(-0.25, 0.25), hz = tz + rnd(-0.25, 0.25);
        yeni({ x, y, z, vx: (hx - x) / tt, vy: (ty - y + 0.5 * g * tt * tt) / tt, vz: (hz - z) / tt, omur: tt, gec, renk: RENK.su, boy: rnd(0.22, 0.34), surt: 0, yer: g });
      }
      for (let i = 0; i < 40; i++) yeni({ x: tx, y: ty, z: tz, vx: rnd(-2.5, 2.5), vy: rnd(0.5, 3.5), vz: rnd(-2.5, 2.5), omur: rnd(0.4, 0.8), gec: tau + rnd(0, 0.4), renk: Math.random() < 0.7 ? RENK.su : RENK.beyaz, boy: 0.2, surt: 1.2, yer: 9 });
      sesCal('su', x, z, 0.35);
      setTimeout(() => { sesCal('su', tx, tz, 0.3); bitti && bitti(); }, (tau + 0.15) * 1000);
    },
    adim(dt, t) {
      if (gece > 0.5 && durum === 'dunya' && lvSayfa[0] === 'kale' && !ney && saat > ambiyansSaat) {
        firlat(t); ambiyansSaat = saat + rnd(20, 30);
      }
      flas = Math.max(0, flas - dt * 2.2); ortak.uFlas.value = flas * 0.22;
      const k = flas * flas; const c = ortak.uLc.value[6]; c.multiplyScalar(k > 0.001 ? Math.pow(0.02, dt) : 0);
      if (k <= 0.001) ortak.uL.value[6].y = -999;
      const en = R.domElement.width / R.domElement.height;
      let canli = 0;
      for (let i = 0; i < N; i++) {
        const p = P[i];
        if (!p.on) { alfa[i] = 0; continue; }
        canli++;
        if (p.gec > 0) { p.gec -= dt; alfa[i] = 0; continue; }
        p.yas += dt;
        if (p.yas > p.omur) { p.on = false; alfa[i] = 0; if (p.roket) patla(p); continue; }
        const sur = Math.exp(-p.surt * dt); p.vx *= sur; p.vy *= sur; p.vz *= sur; p.vy -= p.yer * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.iz && Math.random() < 0.8) yeni({ x: p.x, y: p.y - 0.2, z: p.z, vx: rnd(-0.4, 0.4), vy: rnd(-1, 0), vz: rnd(-0.4, 0.4), omur: rnd(0.3, 0.6), renk: RENK.altin, boy: 0.14, surt: 2, yer: 2 });
        poz[i * 3] = p.x; poz[i * 3 + 1] = p.y; poz[i * 3 + 2] = p.z;
        const yasO = p.yas / p.omur;
        renk[i * 3] = p.renk[0]; renk[i * 3 + 1] = p.renk[1]; renk[i * 3 + 2] = p.renk[2];
        alfa[i] = p.roket ? 1 : (1 - yasO) * (1 - yasO) * (0.75 + 0.25 * Math.sin(p.yas * 40 + i));
        boy[i] = p.boy; uzun[i] = p.uz;
        if (p.uz > 0) {
          v.set(p.x, p.y, p.z).project(kamera); w2.set(p.x + p.vx * 0.03, p.y + p.vy * 0.03, p.z + p.vz * 0.03).project(kamera);
          aci[i] = Math.atan2(w2.y - v.y, (w2.x - v.x) * en);
        } else aci[i] = (p.aci || 0) + p.yas * 1.5;
      }
      // hiç kıvılcım yokken (gündüzün çoğu) her karede altı tamponu ekran kartına yeniden gönderme
      pts.visible = canli > 0 || sonCanli > 0;
      if (canli > 0 || sonCanli > 0) bP.needsUpdate = bR.needsUpdate = bB.needsUpdate = bA.needsUpdate = bC.needsUpdate = bU.needsUpdate = true;
      sonCanli = canli;
    },
  };
}


// ============================================================ döngü
function basla() {
  if (raf || !dunyaKuruldu) return;
  if (!(durum === 'gecis' || durum === 'dunya')) return;
  if (!gorunur && durum === 'dunya') return;
  if (!ekranda || document.hidden) return;
  sonZaman = performance.now();
  raf = requestAnimationFrame(kare);
}
function dur() { if (raf) cancelAnimationFrame(raf); raf = 0; }
let kareHatasi = false;
function kare(now) {
  raf = 0;
  try { kareIc(now); } catch (e) { if (!kareHatasi) { kareHatasi = true; console.warn('gezinti kare', e); } }
  if (durum === 'gecis' || (durum === 'dunya' && gorunur)) raf = requestAnimationFrame(kare);
}
// kare hızı düşerse sırayla: çözünürlük (720p altına inmeden), uzaktaki konturlar ve toz, sonra ot yoğunluğu azalır
let kademe = 0, iyiSay = 0, geriSay = 0;
function kareIc(now) {
  const ham = Math.max(0, (now - sonZaman) / 1000), dt = Math.min(0.05, ham); sonZaman = now; saat += dt;
  if (durum === 'dunya' && ham < 0.4) {
    kareOrt = lerp(kareOrt, ham * 1000, 0.08);
    // 40 karede bir bakılır: önce çözünürlük (gerçekten iniyorsa), sonra kontur ve süs, sonra ot ve ağaç ayrıntısı
    if (++kareSay > (kareOrt > 34 ? 24 : 40)) { kareSay = 0; iyiSay = kareOrt < 17.5 ? iyiSay + 1 : 0;
      if (kareOrt > 21) { const once = R.getPixelRatio(); if (dprCarpan > 0.6) { dprCarpan = Math.max(0.55, dprCarpan - (kareOrt > 34 ? 0.45 : 0.15)); boyutla(); } if (R.getPixelRatio() > once - 0.02 && kademe < 3) kademe++; kareOrt = 18; }
      else if (iyiSay > 24 && geriSay < 2 && (kademe || dprCarpan < 1)) { iyiSay = 0; geriSay++; if (kademe) kademe--; else { dprCarpan = Math.min(1, dprCarpan + 0.15); boyutla(); } } /* geçici yavaşlık geçince geri açılır; çözünürlük yine de 720p altına inmez (boyutla) */ }
  }
  ortak.uZaman.value = saat;
  geceAdim(dt);
  if (durum === 'gecis') gecisBekle(ham);
  else if (durum === 'dunya') {
    if (tumGorunsun) {} else if (anim) animAdim(dt); else if (tur) turAdim(dt); else if (!ney) yuru(dt); if (!anim) bakisAdim(dt);
    bolgeKontrol(dt); notKontrol(); gorevKontrol(dt); if (ney) neyAdim(dt); konusAdim(dt);
  }
  popGuncelle();
  nesneleriGuncelle(dt);
  havaiFisek.adim(dt, saat);
  if (canli) canli.adim(dt, kam, kademe, fig && fig.tumu, durum === 'dunya' && pop > 0.9);
  kamerayiUygula();
  if (canli && durum === 'dunya') canli.ciz(kamera, kademe); else R.render(sahne, kamera);
}
// yükseldikçe figürler yatar (sayfa düzleşir), alçaldıkça ayağa kalkar
function popGuncelle() {
  pop = durum === 'gecis' && gecisT < 1.4 + RESIM_SN ? 0 : durum === 'gecis' && !tumGorunsun ? 1 - yumusak((kamH() - 7) / 6) : 1;
  ortak.uPop.value = yumusak(pop);
  // resim yerdeyken ağaç ve çalılar minyatürün üstüne binmesin
  { const ust = durum === 'gecis' && pop < 0.02; haliObje.forEach((m, i) => { m.material.depthTest = !ust; m.renderOrder = ust ? 60 + (i & 1) : 0; }); }
  const a = (1 - yumusak(pop)) * Math.PI / 2;
  for (const n of kesmeler) { n.mesh.visible = pop > 0.015 && !n.gizli && !n.d3; n.mesh.rotation.x = -a; n.mesh.position.y = 0.02 + (1 - pop) * 0.03; }
  if (fig) fig.donustur(pop);
}
function nesneleriGuncelle(dt) {
  kam.cizgi = [HAFIF ? 32 : 62, 24, 16, 10][kademe]; kam.ince = HAFIF ? [12, 9, 7, 5][kademe] : [30, 20, 13, 8][kademe]; if (fig) fig.guncelle(dt, saat, kam); sozAdim();
  if (!kaba.matches || (++golgeSay & 1)) golgeGuncelle(); // telefonda figür gölgeleri iki karede bir
  for (const n of kesmeler) if (n.ad === 'halic_araba' && n.d3 && n.d3.isObject3D && !n.gizli) {
    if (n.x0 === undefined) n.x0 = n.x;
    if (gorevDurum.ip === 'bitti' || !fig.ipDuruyor) n.sure = (n.sure ?? 0.5) + dt * 0.07; else n.sure ??= 0.5;
    const c = n.sure % 2, ileri = c < 1, k = icCikis(ileri ? c : c - 1), dx = ileri ? lerp(-14, 14, k) : lerp(14, -14, k);
    n.x = n.x0 + dx; n.d3.position.x = n.x; n.mesh.position.x = n.x;
    n.d3.rotation.y = ileri ? 0 : Math.PI; n.d3.position.y = n.y0 + (fig.ipDuruyor ? 0 : Math.abs(Math.sin(saat * 5)) * 0.04);
  }
  for (const n of kesmeler) if (n.yuz && !n.gizli && pop > 0.9) { n.mesh.position.y = n.y0 + 0.02 + Math.sin(saat * 1.1 + n.faz) * 0.09; n.mesh.rotation.z = Math.sin(saat * 0.8 + n.faz) * 0.025;
    if (n.d3 && n.d3.isObject3D) { n.d3.position.y = n.y0 + Math.sin(saat * 1.1 + n.faz) * 0.09; n.d3.rotation.z = Math.sin(saat * 0.8 + n.faz) * 0.03; n.d3.rotation.x = Math.sin(saat * 0.6 + n.faz) * 0.015; } }
  if (cimenYap) cimenYap(kam.x, kam.z);
  if (fig) fig.yapi.serpmeGuncelle(kam.x, kam.z, (kaba.matches || document.documentElement.classList.contains('yavas') ? 0.5 : 1) * (!HAFIF && dprCarpan < 0.8 ? 0.7 : 1) * [1, 0.85, 0.7, 0.55][kademe], false, HAFIF && durum === 'dunya' && kam.pitch > -0.55 && kamH() < 14 ? kam.yaw : undefined);
  isGuncelle(dt); ipucuAdim(dt);
  if (hedefIsaret) hedefIsaretAdim(dt);
  if (isikKapi) cikisAdim(dt);
  halkaDalgaAdim(dt); neyElAdim();
}
function kamerayiUygula() {
  kamera.position.set(kam.x, kam.y, kam.z);
  kamera.rotation.set(kam.pitch, kam.yaw, 0);
  kamera.fov = kam.fov; kamera.updateProjectionMatrix();
  const e = kamera.projectionMatrix.elements;
  e[0] *= mercek.zoom; e[5] *= mercek.zoom; e[8] = -mercek.sx; e[9] = -mercek.sy;
  kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert();
  gokGrubu.position.copy(kamera.position);
  if (havaTozu) { havaTozu.material.uniforms.uKam.value.copy(kamera.position); havaTozu.visible = durum === 'dunya' && !kademe; }
  { const h = Math.max(0, kamH()); ortak.uSisD.value.set(70 + h * 2.5, 300 + h * 5); }
  ortak.uOlcek.value = e[5] * R.domElement.height / 2;
}
function yuruFov() {
  const a = kamera ? kamera.aspect : 1.6;
  if (a >= 1) return 52;
  return Math.min(84, 2 * Math.atan(Math.tan(33 * Math.PI / 180) / a) * 180 / Math.PI);
}
function boyutla() {
  if (!R || !kok) return;
  const w = Math.max(1, el.sahne.clientWidth), h = Math.max(1, el.sahne.clientHeight);
  // görüntü en az 720p: kısa kenar en az 720 piksel çizilir; hızlı cihazda ekranın kendi keskinliği (en çok 2x).
  // kare hızı düşerse dprCarpan iner ama 720p tabanının altına inmez; yavaş cihazda tavan 1,5x, ama taban orada da 720p
  const dpr = window.devicePixelRatio || 1, yavas = document.documentElement.classList.contains('yavas');
  const taban = Math.min(Math.max(1, dpr), Math.max(0.75, 720 / Math.min(w, h))), tavan = Math.max(1, taban, Math.min(dpr, yavas ? 1.5 : kaba.matches ? taban : 2)); // telefonda 720p: küçük ekranda fark görünmez, kare hızı artar
  R.setPixelRatio(Math.max(taban, Math.min(tavan, tavan * dprCarpan)));
  R.setSize(w, h, false);
  kamera.aspect = w / h;
  ortak.uDpr.value = R.getPixelRatio();
  if (durum === 'dunya' && !anim) kam.fov = yuruFov();
  if (durum === 'gecis' && gecisT < 0.25 && lvAfis < 0) { ustKamera(); const s = SAYFA[lvResim()]; kam.y = zeminY(s.hx, s.hz) + ustH; }
  if (durum === 'gecis' || durum === 'dunya') { kamerayiUygula(); if (!raf) R.render(sahne, kamera); }
}

// ============================================================ gece / gündüz
function geceDegis() {
  geceHedef = geceHedef > 0.5 ? 0 : 1;
  try { localStorage.setItem('ni-gezinti-gun', geceHedef ? '0' : '1'); } catch (e) {}
  if (ind.matches) gece = geceHedef;
  geceDugme();
  try { audio.sfx('zil', { gain: 0.12 }); } catch (e) {}
  if (durum === 'dunya' && gorunur) { bolge = ''; }
  if (aktif === 'cerceve' && el.gDurum) el.gDurum.textContent = geceHedef > 0.5 ? 'Gece oldu. Şimdi çerçeveye dokun.' : 'Önce geceye geç.';
}
function geceDugme() {
  if (!el.gece) return;
  el.gece.textContent = geceHedef > 0.5 ? 'Gündüze geç' : 'Geceye geç';
  el.gece.setAttribute('aria-pressed', String(geceHedef > 0.5));
  el.gece.setAttribute('aria-label', geceHedef > 0.5 ? 'Şu an gece; gündüze geç' : 'Şu an gündüz; geceye geç');
  if (kok) kok.classList.toggle('gunduz', geceHedef < 0.5);
}
function geceAdim(dt) {
  if (gece !== geceHedef) { const d = geceHedef - gece, s = dt / 1.6; gece = Math.abs(d) < s ? geceHedef : gece + Math.sign(d) * s; geceUygula(); }
}
function geceUygula() {
  const g = yumusak(gece);
  ortak.uGece.value = g;
  const sis = [lerp(0.9, 0.1, g), lerp(0.85, 0.14, g), lerp(0.7, 0.2, g)];
  ortak.uSis.value.set(...sis);
  R.setClearColor(new T.Color().setRGB(sis[0] * 0.9, sis[1] * 0.9, sis[2] * 0.9, T.LinearSRGBColorSpace));
  if (ortak.disMat) ortak.disMat.color.setRGB(lerp(0.36, 0.05, g), lerp(0.3, 0.07, g), lerp(0.24, 0.12, g), T.LinearSRGBColorSpace);
  kandiller.visible = g > 0.02;
}

// ============================================================ hareket ve kontroller
const TUSLAR = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyQ', 'KeyC'];
let isin = null, ndc = null, sonUzerinde = 0;
function kontrolleriKur() {
  const s = el.sahne; dokunusKilidi();
  const yazilabilir = t => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  window.addEventListener('keydown', e => {
    if (!gorunur || !ekranda || e.ctrlKey || e.metaKey || e.altKey || yazilabilir(e.target)) return;
    if (durum === 'gecis') { if (TUSLAR.includes(e.code) || e.code === 'Enter') { e.preventDefault(); gecisiHizlandir(); } return; }
    if (durum !== 'dunya') return;
    const k = e.code;
    if (k === 'Space' && e.target && e.target.tagName === 'BUTTON' && e.target !== el.sahne) return; // düğmeye basma
    if (TUSLAR.includes(k)) { e.preventDefault(); girdi.tuslar.add(k); hedef = null; anim = null; elleKontrol(); if (k === 'Space' && !e.repeat) bosluk(); }
    else if (/^(PageUp|PageDown|Home|End)$/.test(k)) e.preventDefault();
    if (e.repeat) return;
    if (/^(Digit|Numpad)[1-4]$/.test(k)) { const i = +k.slice(-1) - 1; if (ney) { e.preventDefault(); neyBas(i); } else if (konusan) { e.preventDefault(); konusSec(i); } return; }
    if (k === 'KeyT' && !el.gorev.hidden) kartKapa(!el.gorev.classList.contains('kapali'), true);
    if (k === 'KeyM' && !kaba.matches) fareKilit();
    if (k === 'KeyH') ipucuAl();
    if (k === 'KeyG') geceDegis();
    if (k === 'KeyV') ucusYap(!ucmak || inis);
    if (k === 'KeyE') { e.preventDefault(); elleKontrol(); if (konusan) konusIlerle(); else if (!ney) etkiles(); }
    if (k === 'Escape' && document.fullscreenElement !== kok) { if (konusan) konusKapat(); else if (ney) neyBitir(false); else if (!el.liste.hidden) listeAc(false); else if (notAcik) notKapat(); else cik(); }
  });
  window.addEventListener('keyup', e => girdi.tuslar.delete(e.code));
  s.addEventListener('wheel', e => { if (durum === 'dunya') e.preventDefault(); }, { passive: false });
  s.addEventListener('touchmove', e => { if (durum === 'dunya') e.preventDefault(); }, { passive: false });
  window.addEventListener('blur', () => { girdi.tuslar.clear(); girdi.yuk = 0; });
  document.addEventListener('visibilitychange', () => { girdi.tuslar.clear(); girdi.yuk = 0; });
  let bak = null;
  s.addEventListener('pointerdown', e => {
    if (durum === 'gecis') { gecisiHizlandir(); return; }
    if (durum !== 'dunya' || e.target !== el.tuval && e.target !== s) return;
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
    if (document.pointerLockElement === s) { elleKontrol(); if (konusan) konusIlerle(); else if (!ney) etkiles(); return; }
    if (bak) return;
    if (e.pointerType === 'touch' && !kok.classList.contains('dokunmatik')) { kok.classList.add('dokunmatik'); ipucuGoster(); }
    bak = { id: e.pointerId, x: e.clientX, y: e.clientY, t0: performance.now(), yol: 0, tip: e.pointerType };
    try { s.setPointerCapture(e.pointerId); } catch (er) {}
    if (e.pointerType === 'mouse') s.focus({ preventScroll: true });
  });
  s.addEventListener('pointermove', e => {
    if (document.pointerLockElement === s) { bakisEkle(e.movementX * 0.0026, e.movementY * 0.0023); return; }
    if (!bak) { if (e.pointerType === 'mouse' && durum === 'dunya') uzerinde(e.clientX, e.clientY); return; }
    if (e.pointerId !== bak.id) return;
    const dx = e.clientX - bak.x, dy = e.clientY - bak.y; bak.x = e.clientX; bak.y = e.clientY;
    bak.yol += Math.abs(dx) + Math.abs(dy);
    if (bak.yol < 4) return;
    s.classList.add('surukle');
    const k = bak.tip === 'touch' ? 0.0062 : 0.0042;
    bakisEkle(dx * k, dy * k * 0.85);
    if (bak.yol > 10) elleKontrol();
  });
  const birak = e => {
    if (!bak || e.pointerId !== bak.id) return;
    const dokunus = e.type === 'pointerup' && bak.yol < (bak.tip === 'touch' ? 18 : 12) && performance.now() - bak.t0 < 700;
    bak = null; s.classList.remove('surukle');
    if (dokunus && durum === 'dunya') dokun(e.clientX, e.clientY);
  };
  s.addEventListener('pointerup', birak); s.addEventListener('pointercancel', birak);
  s.addEventListener('pointerleave', () => s.classList.remove('isaret')); s.addEventListener('contextmenu', e => { if (durum === 'dunya') e.preventDefault(); });
  // sanal kumanda
  // ekranın sol altında nereye basılırsa halka oraya gelir; kısa dokunuş yine dünyaya dokunur
  const j = el.joy, alan = el.joyAlan; let jid = null, jx = 0, jy = 0, jt = 0, jyol = 0;
  const joyAyar = e => {
    const R0 = j.offsetWidth * 0.4; let dx = e.clientX - jx, dy = e.clientY - jy; const l = Math.hypot(dx, dy); jyol = Math.max(jyol, l);
    if (l > R0) { dx *= R0 / l; dy *= R0 / l; }
    const m = Math.min(1, l / R0), olu = 0.12, g = m < olu ? 0 : (m - olu) / (1 - olu), b = Math.max(1, Math.min(l, R0)); // ortada küçük ölü bölge
    girdi.joyX = dx / b * g; girdi.joyY = dy / b * g; el.joyTop.style.transform = `translate(${dx}px,${dy}px)`; j.classList.toggle('kosuyor', g > 0.92);
  };
  alan.addEventListener('pointerdown', e => {
    e.stopPropagation(); e.preventDefault(); if (jid !== null) return; jid = e.pointerId; jt = performance.now(); jyol = 0; try { alan.setPointerCapture(jid); } catch (er) {}
    const h = el.hud.getBoundingClientRect(), y = j.offsetWidth / 2 + 6; jx = Math.max(h.left + y, e.clientX); jy = Math.min(h.bottom - y, e.clientY);
    Object.assign(j.style, { left: jx - h.left - j.offsetWidth / 2 + 'px', top: jy - h.top - j.offsetHeight / 2 + 'px', bottom: 'auto' }); j.classList.add('aktif');
    jx = e.clientX; jy = e.clientY; joyAyar(e);
  });
  alan.addEventListener('pointermove', e => { if (e.pointerId !== jid) return; joyAyar(e); if (jyol > 8) { hedef = null; if (!ney) anim = null; elleKontrol(); } });
  const jb = e => {
    if (e.pointerId !== jid) return; jid = null; girdi.joyX = girdi.joyY = 0; el.joyTop.style.transform = ''; j.classList.remove('aktif', 'kosuyor'); Object.assign(j.style, { left: '', top: '', bottom: '' });
    if (e.type === 'pointerup' && jyol < 10 && performance.now() - jt < 350 && durum === 'dunya') dokun(e.clientX, e.clientY);
  };
  alan.addEventListener('pointerup', jb); alan.addEventListener('pointercancel', jb); alan.addEventListener('lostpointercapture', jb);
  // zıpla düğmesi (dokunmatik)
  el.zipla.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const t = ikiBasis(sonZiplaDok); if (!t) { sonZiplaDok = 0; ucusYap(!ucmak || inis); } else { sonZiplaDok = t; if (ucmak) { girdi.yuksel = true; inis = false; } else zipla(); } elleKontrol(); el.zipla.classList.add('basili'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.zipla.addEventListener(t, () => { girdi.yuksel = false; el.zipla.classList.remove('basili'); }));
  el.alcal.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); girdi.alcal = true; elleKontrol(); el.alcal.classList.add('basili'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => el.alcal.addEventListener(t, () => { girdi.alcal = false; el.alcal.classList.remove('basili'); }));
  el.alcal.addEventListener('contextmenu', e => e.preventDefault());
  el.zipla.addEventListener('click', e => { if (e.detail === 0 && !ucmak) zipla(); });
  el.zipla.addEventListener('contextmenu', e => e.preventDefault());
}
// bakış: hareket birikir, birkaç karede yumuşayarak uygulanır
let bakX = 0, bakY = 0;
function bakisEkle(dx, dy) { if (ney && anim) return; bakX += dx; bakY += dy; anim = null; ipucuDon = 0; konusKam = 0; }
function bakisAdim(dt) {
  if (Math.abs(bakX) + Math.abs(bakY) < 1e-5) return;
  const k = 1 - Math.exp(-dt * 24), x = bakX * k, y = bakY * k; bakX -= x; bakY -= y;
  kam.yaw -= x; kam.pitch = Math.max(ucmak ? -1.45 : -0.85, Math.min(0.65, kam.pitch - y));
}
// fareyle serbest bakış: imleç gizlenir, tıklamak ortadaki şeye dokunur, Esc bırakır
function fareKilit() {
  if (document.pointerLockElement === el.sahne) { document.exitPointerLock(); return; }
  try { const p = el.sahne.requestPointerLock(); if (p && p.catch) p.catch(() => {}); el.sahne.focus({ preventScroll: true }); } catch (e) {}
}
function isinAt(cx, cy) {
  if (!isin) { isin = new T.Raycaster(); ndc = new T.Vector2(); }
  const r = el.tuval.getBoundingClientRect();
  ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
  kamera.updateMatrixWorld(); isin.setFromCamera(ndc, kamera);
  return isin.ray;
}
// ışın, ayakta duran bir kesmeye ya da yerine konan 3B modele çarpıyor mu
const _kutu = { b: null, r: null };
function kesmeSec(o, d, enUzak) {
  let en = null, enT = enUzak;
  if (pop < 0.5) return null;
  if (!_kutu.b) { _kutu.b = new T.Box3(); _kutu.r = new T.Ray(); _kutu.v = new T.Vector3(); }
  _kutu.r.origin.copy(o); _kutu.r.direction.copy(d);
  for (const n of kesmeler) {
    if (!n.not || n.gizli) continue;
    if (n.d3 && n.d3.isObject3D) {
      // modelin kutusu (hareket eden araba ve sallanan tekneler için her seferinde yeniden)
      if (!n.kutu || n.ad === 'halic_araba' || n.yuz) { n.kutu = (n.kutu || new T.Box3()).setFromObject(n.d3).expandByScalar(0.35); }
      const p = _kutu.r.intersectBox(n.kutu, _kutu.v); if (!p) continue;
      const t = p.distanceTo(o); if (t > 0.2 && t < enT) { en = n; enT = t; }
      continue;
    }
    if (Math.abs(d.z) < 1e-4) continue;
    const t = (n.z - o.z) / d.z; if (t <= 0.2 || t >= enT) continue;
    const x = o.x + d.x * t, y = o.y + d.y * t;
    const y0 = n.mesh.position.y; if (Math.abs(x - n.x) < n.w * 0.52 && y > y0 - 0.3 && y < y0 + n.h) { en = n; enT = t; }
  }
  // flamalar: direk boyunca dik silindir
  for (const n of isaretler) {
    if (n.gizli) continue;
    const t = isinNokta(o, d, n); if (t && t.puan < 1 && t.t < enT) { en = n; enT = t.t; }
  }
  return en ? { n: en, t: enT } : null;
}
// ışının bir nesnenin dik eksenine en yakın geçişi: puan < 1 ise yakın sayılır (uzaktakilere daha geniş pay)
function isinNokta(o, d, n, pay = 0) {
  const b = n.boy || 1, r = Math.min(4, (n.w || 2) * b * 0.5), y0 = n.kok ? n.kok.position.y : (n.y0 ?? 0), y1 = y0 + (n.h || 2.4 * b);
  let en = null;
  for (const u of [0.15, 0.5, 0.85]) {
    const px = n.x - o.x, py = y0 + (y1 - y0) * u - o.y, pz = n.z - o.z;
    const t = px * d.x + py * d.y + pz * d.z; if (t < 0.5 || t > 95) continue;
    const ex = px - d.x * t, ey = py - d.y * t, ez = pz - d.z * t, dist = Math.hypot(ex, ez, ey * 0.7);
    const puan = dist / (r + 0.4 + pay + t * (pay ? 0.03 : 0.012));
    if (!en || puan < en.puan) en = { t, puan };
  }
  return en;
}
// hiçbir şeye tam denk gelmeyen dokunuşta en yakındaki notlu nesneyi seç (küçük ve uzak hedefler için)
function yakinSec(o, d) {
  let en = null, enP = 1;
  for (const n of notluNesneler()) {
    if (!n.not || n.gizli || (n.kok && !n.kok.visible)) continue;
    const p = isinNokta(o, d, n, 0.5); if (!p) continue;
    const puan = p.puan + p.t * 0.002; if (puan < enP) { enP = puan; en = n; }
  }
  return en;
}
// ışının seçtiği şey: { f } figür, { n } kesme ya da flama, yoksa null
function isinSec(o, d, yakin = true) {
  const f = fig && pop > 0.4 ? fig.sec(o, d) : null, k = kesmeSec(o, d, 90);
  const is = pop > 0.4 ? isSec(o, d, 90) : null;
  if (is && (!f || is.t < figurMesafe(f, o) + 0.5)) return { i: is.i };
  if (f && (!k || figurMesafe(f, o) <= k.t + 0.5)) return { f };
  if (k) return { n: k.n };
  if (!yakin || pop < 0.4) return null;
  const y = yakinSec(o, d);
  return y ? (y.kok ? { f: y } : { n: y }) : null;
}
function figurMesafe(f, o) { return f ? Math.hypot(f.x - o.x, f.z - o.z) : 1e9; }
function uzerinde(cx, cy) {
  const t = performance.now(); if (t - sonUzerinde < 90 || !fig) return; sonUzerinde = t;
  const r = isinAt(cx, cy);
  el.sahne.classList.toggle('isaret', !!isinSec(r.origin, r.direction, false));
}
let notKilit = 0;
function secilenTikla(h) {
  if (h.i) { elleKontrol(); isYap(h.i); return; }
  if (isTeslim(h.f ? h.f.not : h.n.not)) return;
  if (h.f) {
    const f = h.f;
    const oz = ozelDokun(f);
    if (!oz && f.kim && konusUygun(f) && Math.hypot(f.x - kam.x, f.z - kam.z) < konusMenzil(f) + 5) { elleKontrol(); konusAc(f); return; }
    fig.tikla(f, kam); elleKontrol();
    if (oz) return;
    if (f === fig.mehter) gorevOlay('mehter');
    if (f.not) gorevNot(f.not);
    if (f.not) { if (notAcik !== f.not) notGoster(f.not); notKilit = saat + 5; }
    return;
  }
  const n = h.n;
  gorevNot(n.not); if (notAcik !== n.not) notGoster(n.not); notKilit = saat + 5;
  try { audio.sfx('tik', { gain: 0.1 }); } catch (e) {}
}
function dokun(cx, cy) {
  if (ney) return;
  const r = isinAt(cx, cy), o = r.origin, d = r.direction;
  const h = isinSec(o, d); if (h) { secilenTikla(h); return; }
  if (d.y < -0.02) {
    let t = (o.y - zeminY(o.x, o.z)) / -d.y; for (let i = 0; i < 3; i++) { const px = o.x + d.x * t, pz = o.z + d.z * t; t = Math.max(0, (o.y - zeminY(px, pz)) / -d.y); }
    const x = o.x + d.x * t, z = o.z + d.z * t;
    if (x < SINIR.dx0 || x > SINIR.dx1 || z < SINIR.dz0 || z > SINIR.dz1) return;
    if (tur) turuBitir();
    hedef = { x, z, sure: 0, son: 1e9, takili: 0 };
    try { audio.sfx('tik', { gain: 0.08 }); } catch (e) {}
  }
}
// E tuşu: ekranın ortasındaki şey, yoksa önünüzdeki en yakın notlu nesne
function etkiles() {
  if (durum !== 'dunya' || !el.tuval) return;
  if (yakinSey) { yakinYap(); return; }
  const rc = el.tuval.getBoundingClientRect(), r = isinAt(rc.left + rc.width / 2, rc.top + rc.height / 2);
  let h = isinSec(r.origin, r.direction);
  if (!h) {
    const fx = -Math.sin(kam.yaw), fz = -Math.cos(kam.yaw); let en = null, enP = 1e9;
    for (const n of notluNesneler()) {
      if (!n.not || n.gizli || (n.kok && !n.kok.visible)) continue;
      const dx = n.x - kam.x, dz = n.z - kam.z, dd = Math.hypot(dx, dz), menzil = 7 + (n.w || 2) * (n.boy || 1) * 0.6;
      if (dd > menzil) continue;
      const yon = (dx * fx + dz * fz) / Math.max(dd, 0.01); if (yon < 0.2) continue;
      const p = dd * (1.8 - yon); if (p < enP) { enP = p; en = n; }
    }
    // yakındaki iş (kazık, kese, dal...) nottan önce gelir
    let is = null, isD = 7; for (const n of isler) if (n.tur !== 'yer' && n.tur !== 'konus' && isAcik(n)) { const d = Math.hypot(n.x - kam.x, n.z - kam.z); if (d < isD) { isD = d; is = n; } }
    if (is) h = { i: is };
    else if (en) h = en.kok ? { f: en } : { n: en };
  }
  if (h) secilenTikla(h);
  else { el.ipucu.textContent = 'Yakında dokunulacak bir şey yok; bir figüre ya da yapıya yaklaşıp E’ye bas.'; el.ipucu.classList.remove('sondu'); }
}
function hedefIsaretKur() {
  hedefIsaret = new T.Mesh(new T.RingGeometry(0.4, 0.58, 32), new T.MeshBasicMaterial({ color: 0xc9a24a, transparent: true, opacity: 0, depthWrite: false }));
  hedefIsaret.rotation.x = -Math.PI / 2; hedefIsaret.renderOrder = 2; dunya.add(hedefIsaret);
}
function hedefIsaretAdim(dt) {
  const m = hedefIsaret.material;
  if (hedef) {
    hedefIsaret.position.set(hedef.x, zeminY(hedef.x, hedef.z) + 0.07, hedef.z);
    m.opacity = Math.min(0.9, m.opacity + dt * 4); hedefIsaret.scale.setScalar(1 + Math.sin(saat * 6) * 0.12);
  } else m.opacity = Math.max(0, m.opacity - dt * 3);
  hedefIsaret.visible = m.opacity > 0.01;
}
function sesCal(ad, x, z, gain, gecikme = 0) {
  if (durum !== 'dunya' && durum !== 'gecis') return;
  const bx = x - kam.x, bz = z - kam.z, d = Math.hypot(bx, bz);
  const sagX = Math.cos(kam.yaw), sagZ = -Math.sin(kam.yaw);
  const o = { pan: Math.max(-1, Math.min(1, (bx * sagX + bz * sagZ) / Math.max(1, d))) * 0.8 };
  if (gain !== undefined) o.gain = gain * Math.max(0.3, Math.min(1, 20 / Math.max(d, 1)));
  const cal = () => { try { audio.sfx(ad, o); } catch (e) {} };
  if (gecikme) setTimeout(cal, gecikme * 1000); else cal();
}
function elleKontrol() {
  if (tur) turuBitir();
  if (!ilkHareket) { ilkHareket = true; setTimeout(() => el.ipucu.classList.add('sondu'), 6000); }
}
let ipucuT = 0;
function ipucuGoster() {
  const dok = kok.classList.contains('dokunmatik');
  el.ipucu.textContent = dok ? 'Sol altta parmağını sürükleyip yürü, sağda kaydırıp bak. Birine yaklaşınca Konuş düğmesi çıkar. Zıpla’ya iki kez dokununca uçarsın.'
    : 'WASD ile yürü, Shift ile koş, fareyi sürükleyip bak (M: fareyle serbest bakış). E ile konuş. Space zıplatır, iki kez basınca uçarsın. T görev kartını açıp kapatır.';
  el.ipucu.classList.remove('sondu'); ilkHareket = false; clearTimeout(ipucuT); ipucuT = setTimeout(() => el.ipucu.classList.add('sondu'), 12000);
}
const YURU = 12, KOS = 2.1;
function ucabilir() { return !ney; }
function ucArayuz() {
  if (!el || !el.zipla) return;
  el.zipla.textContent = ucmak ? 'Yüksel' : 'Zıpla'; el.alcal.hidden = !ucmak;
  kok.classList.toggle('ucuyor', ucmak);
}
// uçuş açılınca olduğu yerde asılı kalır; kapanınca yerçekimiyle düşer, dama ya da yere konar
function ucusYap(ac) {
  if (durum !== 'dunya') return;
  if (ac) {
    if (!ucabilir()) { el.ipucu.textContent = 'Ney çalarken uçulmaz; ezgi bitince yeniden uçabilirsin.'; el.ipucu.classList.remove('sondu'); return; }
    ucmak = true; inis = false; yerde = false; ayakVy = 0; girdi.yuksel = false;
    irtifa = Math.max(0, ayak - zeminY(kam.x, kam.z));
  } else if (ucmak) { ucmak = false; inis = false; yerde = false; ayakVy = 0; irtifa = 0; girdi.yuksel = girdi.alcal = false; }
  anim = null; hedef = null; ucArayuz();
}
// Space ya da Zıpla: tek basış zıplar (uçarken yükseltir), art arda iki basış uçuşu açar ya da kapatır
function ikiBasis(son) { const t = performance.now(); return t - son < 330 ? 0 : t; }
function bosluk() {
  const t = ikiBasis(sonBosluk);
  if (!t) { sonBosluk = 0; ucusYap(!ucmak || inis); return; }
  sonBosluk = t; if (!ucmak) zipla();
}
// kuş bakışı doğuş: bölümün ön kenarında, havada, minyatür karşıdaymış gibi tüm haritaya bakarak
function kusBakisi(q) { return { x: q.x, z: q.z + UC_Z, y: zeminY(q.x, q.z + UC_Z) + GOZ + UC_H, yaw: 0, pitch: UC_PITCH }; }
function havadaDog(q) {
  const k = kusBakisi(q);
  Object.assign(kam, { x: k.x, y: k.y, z: k.z, yaw: k.yaw, pitch: k.pitch, vx: 0, vz: 0, vy: 0 });
  ucmak = true; inis = false; irtifa = UC_H; ayak = k.y - GOZ; ayakVy = 0; yerde = false; ucArayuz();
}
// kamera dışarıdan konunca (ışınlanma, tur, test) ayaklar kameraya uyar
function ayakEsitle(yerdeMi) { ayak = kam.y - GOZ; ayakVy = 0; yerde = yerdeMi; }
function zipla() { if (durum !== 'dunya' || anim || ucmak || !yerde) return; ayakVy = 6.2; yerde = false; }
function yuru(dt) {
  const t = girdi.tuslar;
  if (!anim && Math.abs(kam.y - GOZ - ayak) > 1.5) ayakEsitle(ucmak ? false : Math.abs(kam.y - GOZ - zeminY(kam.x, kam.z)) < 0.2);
  let ileri = (t.has('KeyW') || t.has('ArrowUp') ? 1 : 0) - (t.has('KeyS') || t.has('ArrowDown') ? 1 : 0) - girdi.joyY;
  let yan = (t.has('KeyD') ? 1 : 0) - (t.has('KeyA') ? 1 : 0) + girdi.joyX;
  const don = (t.has('ArrowLeft') ? 1 : 0) - (t.has('ArrowRight') ? 1 : 0);
  const joy = Math.hypot(girdi.joyX, girdi.joyY);
  const shift = t.has('ShiftLeft') || t.has('ShiftRight');
  const hizli = (shift && !ucmak) || joy > 0.92;
  kam.yaw += don * dt * 2.1;
  const l = Math.hypot(ileri, yan); if (l > 1) { ileri /= l; yan /= l; }
  if (l > 0.05 || don) hedef = null;
  const hiz = YURU * (ucmak ? (1.15 + Math.min(irtifa, 40) / 60) * (joy > 0.92 ? 1.2 : 1) : (hizli ? KOS : 1));
  const fx = -Math.sin(kam.yaw), fz = -Math.cos(kam.yaw), rx = Math.cos(kam.yaw), rz = -Math.sin(kam.yaw);
  let hx = (fx * ileri + rx * yan) * hiz, hz = (fz * ileri + rz * yan) * hiz;
  if (hedef) {
    const dx = hedef.x - kam.x, dz = hedef.z - kam.z, d = Math.hypot(dx, dz);
    hedef.sure += dt;
    if (d < 0.6) hedef = null;
    else {
      const v = Math.min(YURU, 3 + d * 2.4); hx = dx / d * v; hz = dz / d * v;
      if (hedef.sure > 0.6) { if (d > hedef.son - 0.05) hedef.takili += dt; else hedef.takili = 0; hedef.son = d; hedef.sure = 0.5; }
      if (hedef.takili > 0.7) hedef = null;
    }
  }
  const a = 1 - Math.exp(-dt * (l > 0.05 || hedef ? 8 : 13)); // yumuşak kalkış, çabuk duruş
  kam.vx += (hx - kam.vx) * a; kam.vz += (hz - kam.vz) * a;
  kam.x += kam.vx * dt; kam.z += kam.vz * dt;
  sinirla();
  const zem = zeminY(kam.x, kam.z);
  if (ucmak) {
    const yuk = (t.has('Space') || girdi.yuksel ? 1 : 0) - (shift || t.has('KeyC') || t.has('KeyQ') || girdi.alcal ? 1 : 0);
    if (yuk > 0 && inis) inis = false;
    const h0 = Math.max(0, ayak - zem), v = inis ? -Math.max(8, h0 * 0.9) : yuk * (7 + Math.min(h0, UC_MAX) * 0.2);
    const once = ayak, taban = Math.max(zem, ustBul(kam.x, kam.z, once + 0.7));
    ayak = Math.min(zem + UC_MAX, Math.max(ayak + v * dt, taban));
    // alçalırken yere ya da bir dama değince uçuş biter
    if (ayak <= taban + 0.01 && (v < 0 || inis)) { ayak = taban; ucmak = false; inis = false; yerde = true; ayakVy = 0; girdi.yuksel = girdi.alcal = false; ucArayuz(); }
    irtifa = Math.max(0, ayak - zem);
  } else {
    if (yerde) {
      const taban = Math.max(zem, ustBul(kam.x, kam.z, ayak + 0.7));
      if (taban < ayak - 0.6) { yerde = false; ayakVy = 0; } else ayak = taban;
    }
    if (!yerde) {
      ayakVy = Math.max(-45, ayakVy - 18 * dt);
      const once = ayak; ayak += ayakVy * dt;
      const taban = Math.max(zem, ustBul(kam.x, kam.z, Math.max(once, ayak) + 0.05));
      if (ayak <= taban && ayakVy <= 0) { ayak = taban; ayakVy = 0; yerde = true; }
    }
    irtifa = 0;
  }
  const adim = Math.hypot(kam.vx, kam.vz);
  { const f = yuruFov() + (kaba.matches || ind.matches ? 0 : 5 * sat((adim - YURU * 1.1) / (YURU * 0.9))); kam.fov = lerp(kam.fov, f, 1 - Math.exp(-dt * 6)); } // koşarken görüş hafifçe açılır
  const sallan = ind.matches || !yerde || ucmak ? 0 : Math.sin(saat * (hizli ? 11 : 8.5)) * 0.035 * Math.min(1, adim / 8);
  // merdiven ve tepelerde yumuşak çıkış; havada doğrudan
  const hedefY = ayak + GOZ + sallan, fark = hedefY - kam.y;
  kam.y = ucmak || !yerde || Math.abs(fark) > 0.8 ? hedefY : lerp(kam.y, hedefY, 1 - Math.exp(-dt * 18));
  if (!ucmak && yerde && kam.pitch < -0.85) kam.pitch = lerp(kam.pitch, -0.3, 1 - Math.exp(-dt * 4));
}
function sinirla() {
  const r = 0.45, zem = zeminY(kam.x, kam.z), yuksek = ayak - zem;
  // damı olan engel: ayaklar damın hizasına gelince üstünden geçilir; damsız engel (ağaç, direk) yalnızca uçarken aşılır
  const atla = c => (c.ust !== undefined ? ayak >= c.ust - 0.35 : ucmak && yuksek >= 2.5);
  const it = (c, px, pz, rr) => {
    const dx = kam.x - px, dz = kam.z - pz, d = Math.hypot(dx, dz);
    if (d < rr) { const k = d > 1e-4 ? rr / d : 1; kam.x = px + dx * k; kam.z = pz + (d > 1e-4 ? dz * k : rr); }
  };
  const daire = c => { const rr = c.r + r; if (Math.abs(c.x - kam.x) < rr && Math.abs(c.z - kam.z) < rr && lvSayfa.includes(c.s) && !atla(c)) it(c, c.x, c.z, rr); };
  for (let gec = 0; gec < 2; gec++) {
    const hc = izHucre(kam.x, kam.z); if (hc) for (const c of hc) daire(c);
    for (const c of carpDin) daire(c);
    for (const c of carpDog) {
      if (!lvSayfa.includes(c.s) || atla(c)) continue;
      const vx = c.bx - c.ax, vz = c.bz - c.az, t = sat(((kam.x - c.ax) * vx + (kam.z - c.az) * vz) / (vx * vx + vz * vz));
      it(c, c.ax + vx * t, c.az + vz * t, c.r + r);
    }
  }
  // Haliç: suya girilmez, kıyıya itilir (uçarken su üstünden geçilir)
  if (lvSayfa[0] === 'halic' && !ucmak && yuksek < 1.5) {
    const cx = SAYFA.halic.cx, lx = kam.x - cx, ax = Math.abs(lx), KY = 14 * OL, KZ = 16.9 * OL;
    if (ax < KY && kam.z < KZ) { if (KY - ax < KZ - kam.z) kam.x = cx + Math.sign(lx || 1) * KY; else kam.z = KZ; }
  }
  sinirKenar(ucmak && yuksek >= 2.5);
}
// harita sınırı: yürürken biraz geniş, uçarken daha da geniş (kenarı tepeler ve sis yutar)
function sinirKenar(havada) {
  const p = havada ? 30 : 0;
  kam.x = Math.max(SINIR.dx0 - p, Math.min(SINIR.dx1 + p, kam.x));
  kam.z = Math.max(SINIR.dz0 - p, Math.min(SINIR.dz1 + p, kam.z));
}

// ---------- yumuşak kamera uçuşları (kuşbakışı, oraya uç) ----------
function animYap(b, sure, bitti) {
  return { a: { x: kam.x, y: kam.y, z: kam.z, yaw: kam.yaw, pitch: kam.pitch }, b, t: 0, sure: ind.matches ? 0.01 : sure, bitti };
}
function animAdim(dt) {
  const A = anim; A.t += dt; const u = icCikis(A.t / A.sure);
  kam.x = lerp(A.a.x, A.b.x, u); kam.z = lerp(A.a.z, A.b.z, u);
  const tepe = A.b.tepe || 0;
  kam.y = lerp(A.a.y, A.b.y, u) + Math.sin(Math.PI * u) * tepe;
  kam.yaw = A.a.yaw + aciFark(A.a.yaw, A.b.yaw) * u; kam.pitch = lerp(A.a.pitch, A.b.pitch, u);
  kam.vx = kam.vz = kam.vy = 0;
  if (A.t >= A.sure) { anim = null; A.bitti && A.bitti(); }
}
function orayaGit(x, z) {
  if (durum !== 'dunya') return;
  turuBitir(); hedef = null; anim = null;
  // hedefin önünde, ona bakan bir nokta (yürünebilir alanın içinde)
  let px = x, pz = z + 6;
  const kx = x - SAYFA.halic.cx;
  if (lvSayfa[0] === 'halic' && Math.abs(kx) > 5 * OL && Math.abs(kx) < 15 * OL && z < 16 * OL) { px = SAYFA.halic.cx + Math.sign(kx) * 15 * OL; pz = z; } // sudaki hedefe en yakın kıyıdan bakılır
  else if (lvSayfa[0] === 'halic' && Math.abs(px - SAYFA.halic.cx) < 15 * OL && pz < 17 * OL) pz = 19 * OL;
  el.perde.classList.add('acik'); lvGecis = true;
  setTimeout(() => {
    lvGecis = false;
    kam.x = px; kam.z = pz; sinirla();
    const dx = x - kam.x, dz = z - kam.z;
    Object.assign(kam, { y: zeminY(kam.x, kam.z) + GOZ, yaw: Math.atan2(-dx, -dz), pitch: -0.12, vx: 0, vz: 0, vy: 0 }); ucmak = false; inis = false; irtifa = 0; ayakEsitle(true); ucArayuz();
    el.perde.classList.remove('acik');
  }, ind.matches ? 50 : 420);
}

// ---------- bölge müziği ----------
// her dünyanın kendi müziği var; ejderha sakinleşince eve dönüş yolunda mehter çalar
function muzikAdi(b) { if (lvSayfa[0] === 'kale' && gorevDurum.ejder === 'bitti' && gorevDurum.kacis !== 'bitti') return 'mehter'; const s = SAYFA[b] || SAYFA[lvSayfa[0]]; return s && s.muzik || 'd-halic'; }
function bolgeKontrol(dt) {
  const ad = Math.hypot(kam.x - MEYDAN_K.x, kam.z - MEYDAN_K.z) < 11 ? 'meydan' : lvAdi(kam.x);
  const yeni = muzikAdi(ad || 'kale');
  if (yeni !== bolge) {
    if (yeni === bolgeAday) bolgeSure += dt; else { bolgeAday = yeni; bolgeSure = 0; }
    if (bolgeSure > 1.0 || !bolge) { bolge = yeni; bolgeSure = 0; if (gorunur) audio.music(yeni); }
  } else { bolgeAday = bolge; bolgeSure = 0; }
}

// ---------- bilgi notları ----------
function notluNesneler() { return fig ? kesmeler.concat(isaretler, fig.liste) : kesmeler.concat(isaretler); }
function notKontrol() {
  notZaman -= 1; if (notZaman > 0) return; notZaman = 8;
  if (tur && tur.durak) return;
  if (konusan || ney) { if (notAcik) notKapat(); return; }
  if (saat < notKilit) return;
  if (kamH() > 8 || pop < 0.6) { if (notAcik) notKapat(); return; }
  const fx = -Math.sin(kam.yaw), fz = -Math.cos(kam.yaw);
  let en = null, enD = 1e9;
  for (const n of notluNesneler()) {
    if (!n.not || n.gizli || (n.kok && !n.kok.visible)) continue;
    const dx = n.x - kam.x, dz = n.z - kam.z, d = Math.hypot(dx, dz);
    const menzil = 4 + (n.w || 2) * (n.boy || 1) * 0.6;
    if (d > menzil) continue;
    const yon = (dx * fx + dz * fz) / Math.max(d, 0.01);
    if (yon < 0.55) continue;
    const puan = d * (1.6 - yon);
    if (puan < enD) { enD = puan; en = n.not; }
  }
  if (en !== notAcik) en ? notGoster(en) : notKapat();
}
function notGoster(anahtar) {
  const n = NOT[anahtar]; if (!n) return;
  notAcik = anahtar;
  el.notAd.textContent = n.ad; el.notMetin.textContent = n.metin;
  el.not.hidden = false; el.not.classList.remove('acik'); void el.not.offsetWidth; el.not.classList.add('acik');
  try { audio.sfx('sayfa', { gain: 0.1 }); } catch (e) {}
}
function notKapat() { notAcik = null; el.not.classList.remove('acik'); setTimeout(() => { if (!notAcik) el.not.hidden = true; }, 300); }

// ---------- rehberli tur: notu olan her şeyin önünde durur ----------
const TUR_SIRA = ['kale', 'atesci', 'seyirci', 'ejder', 'nahil', 'fil', 'yildiz', 'cerceve', 'saray', 'erkan', 'saci', 'gemi', 'ipcambaz', 'araba', 'kilic', 'kayik'];
function duraklar() {
  const l = notluNesneler();
  return TUR_SIRA.map(a => l.find(n => n.not === a)).filter(Boolean).map(n => {
    const b = n.boy || 1, w = (n.w || 2) * b, h = n.h || 2.6 * b;
    const uz = Math.max(4.5, Math.max(w, h) * 0.85);
    return { x: n.x, z: Math.min(n.z + uz, SINIR.dz1), bx: n.x, by: Math.min(h * 0.45, 4), bz: n.z, not: n.not };
  });
}
function turuBaslat() {
  if (durum !== 'dunya') return;
  anim = null; hedef = null;
  tur = { i: 0, liste: duraklar() };
  el.tur.setAttribute('aria-pressed', 'true'); el.tur.textContent = 'Turu durdur';
  turHazirla();
}
function turuBitir() {
  if (!tur) return; tur = null;
  el.tur.setAttribute('aria-pressed', 'false'); el.tur.textContent = 'Rehberli tur';
  kam.vx = kam.vz = 0;
}
function turHazirla() {
  const d = tur.liste[tur.i];
  const dx = d.bx - d.x, dz = d.bz - d.z;
  const yaw = Math.atan2(-dx, -dz), pitch = Math.max(-0.5, Math.min(0.4, Math.atan2(d.by - GOZ, Math.hypot(dx, dz))));
  const uz = Math.hypot(d.x - kam.x, d.z - kam.z);
  tur.durak = false;
  anim = animYap({ x: d.x, y: zeminY(d.x, d.z) + GOZ, z: d.z, yaw: kam.yaw + aciFark(kam.yaw, yaw), pitch }, Math.max(2, Math.min(4, uz / 6)), () => {
    ucus = false; if (!tur) return; tur.durak = true; tur.t = 0; notGoster(d.not);
  });
}
function turAdim(dt) {
  if (!tur.durak) return;
  tur.t += dt;
  if (tur.t > 6) { tur.i = (tur.i + 1) % tur.liste.length; turHazirla(); }
}

// ============================================================ görevler
const KAYIT = 'ni-gezinti-lv6';
const gorevDurum = {}; GOREV.forEach(g => { gorevDurum[g.id] = 'yeni'; });
const bulunan = {}; GOREV.forEach(g => { bulunan[g.id] = new Set(); });
try { (JSON.parse(localStorage.getItem(KAYIT) || localStorage.getItem('ni-gezinti-lv5') || '[]') || []).forEach(id => { if (gorevDurum[id]) gorevDurum[id] = 'bitti'; }); } catch (e) {}
let aktif = null, teklif = null, ertele = {}, gorevZaman = 0, kartSaat = 0, bolumGosterildi = -1, bolumSaat = 0, yukluHazir = false;
const gorevBul = id => GOREV.find(g => g.id === id);
const hedefYeri = key => { const n = notluNesneler().find(o => o.not === key && !o.gizli); return n ? { x: n.x, z: n.z } : { x: kam.x, z: kam.z }; };
const gorevYeri = g => g.tip === 'is' ? isYeri(g.id) : g.yer ? figurYeri(g.yer) : hedefYeri(g.hedef.find(h => !bulunan[g.id].has(h)) || g.hedef[0]);
const simdikiBolum = () => { for (let b = 0; b < BOLUM.length; b++) if (GOREV.some(g => g.b === b && gorevDurum[g.id] !== 'bitti')) return b; return BOLUM.length; };
const acikMi = g => g.b === simdikiBolum() && (!g.son || GOREV.every(o => o.b !== g.b || o === g || o.sonra || gorevDurum[o.id] === 'bitti')) && (!g.sonra || gorevDurum[g.sonra] === 'bitti');
const seviye = () => Math.min(simdikiBolum(), BOLUM.length - 1);
const gv = { fisekAdim: 0 };
function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(GOREV.filter(g => gorevDurum[g.id] === 'bitti').map(g => g.id))); } catch (e) {} }
function yukluDurumuUygula() {
  if (yukluHazir || !fig) return; yukluHazir = true;
  for (const id in IS) isDurumYaz(id, gorevDurum[id] === 'bitti');
  seviyeUygula(seviye());
  if (gorevDurum.ejder === 'bitti' && gorevDurum.kacis !== 'bitti') cikisGoster(true);
}
function bolumAfis(b) {
  bolumGosterildi = b;
  const son = b >= BOLUM.length;
  el.bNo.textContent = son ? 'Sayfadan çıktın' : `Sayfa ${b + 1} / ${BOLUM.length}`;
  el.bAd.textContent = son ? 'Eve dönüş' : BOLUM[b].ad;
  el.bMetin.textContent = son ? 'Işıktan geçtin. Şenlik arkanda kaldı; yine de istersen sayfada dolaşmaya devam edebilirsin.' : BOLUM[b].metin;
  el.bolum.hidden = false; el.bolum.classList.remove('acik'); void el.bolum.offsetWidth; el.bolum.classList.add('acik');
  bolumSaat = performance.now() + (son ? 6500 : 4500);
  if (son) setTimeout(() => { try { window.dispatchEvent(new CustomEvent('ni:ilerleme', { detail: { ad: 'gezinti', n: 1, top: 1 } })); } catch (e) {} }, 2500);
  try { audio.sfx(son ? 'zil' : 'gecis', { gain: 0.25 }); } catch (e) {}
}
function bolumAfisKapat() { el.bolum.classList.remove('acik'); setTimeout(() => { if (!el.bolum.classList.contains('acik')) el.bolum.hidden = true; }, 400); }
function gorevKontrol(dt) {
  if (++gorevZaman < 6) return; gorevZaman = 0; pusulaYaz(); yakinYaz();
  yukluDurumuUygula();
  if (bolumSaat && performance.now() > bolumSaat) { bolumSaat = 0; bolumAfisKapat(); }
  if (pop > 0.6 && kamH() < 9 && bolumGosterildi < 0 && el.liste.hidden && simdikiBolum() < BOLUM.length) bolumAfis(simdikiBolum());
  if (kartSaat && performance.now() > kartSaat) {
    kartSaat = 0; gorevKartKapat();
    const b = simdikiBolum(); if (b >= BOLUM.length && b > bolumGosterildi) setTimeout(() => bolumAfis(b), 500);
  }
  if (!kartSaat && !lvGecis && seviye() !== lvAktif) seviyeGec(seviye());
  if (isikKapi && isikKapi.visible && !kacisBasladi && pop > 0.6 && gorevDurum.ejder === 'bitti' && gorevDurum.kacis !== 'bitti') {
    const c = figurYeri('cikis'); if (Math.hypot(c.x - kam.x, c.z - kam.z) < 2.6) kacisBitir();
  }
  if (aktif === 'fisek' && pop > 0.6) {
    if (gv.fisekAdim === 0 && figurMesafe(fig.cuval, kam) < 4.5) fisekAl();
    else if (gv.fisekAdim === 1 && figurMesafe(fig.ates, kam) < 5.5) fisekVer();
  }
  isYakinlik();
  if (aktif || teklif || konusan || yakinSey || pop < 0.6 || kamH() > 6 || !el.bolum.hidden) return;
  const b = simdikiBolum();
  for (const g of GOREV) {
    if (g.b !== b || gorevDurum[g.id] !== 'yeni' || (ertele[g.id] || 0) > saat) continue;
    const y = gorevYeri(g);
    if (Math.hypot(y.x - kam.x, y.z - kam.z) < (g.r || 6)) { gorevTeklif(g.id); break; }
  }
}
function fisekAl() {
  ipucuKapat(); gv.fisekAdim = 1; try { audio.sfx('ding', { gain: 0.3 }); } catch (e) {}
  el.gDurum.textContent = 'Fişek alındı. Şimdi ateşçilere götür.'; adimlarYaz();
  fig.eylem(fig.cuval, 'ver', 'temenna'); soz(fig.cuval, SOZ.fisek0);
}
function fisekVer() {
  gv.fisekAdim = 2; el.gDurum.textContent = 'Ateşçiler iskeleyi yakıyor.';
  fig.ateseVer(); adimlarYaz(); soz(fig.ates, SOZ.fisek1); setTimeout(() => fig.cosku(5), 1400); setTimeout(halkSevin, 1600);
  const a = fig.ates;
  for (let i = 0; i < 6; i++) setTimeout(() => { try { havaiFisek.fisekAt(a.x + 0.35 * a.boy + rnd(-0.4, 0.4), a.kok.position.y + 2.6 * a.boy, a.z + rnd(-0.3, 0.3)); } catch (e) {} }, 900 + i * 330);
  setTimeout(() => gorevBitir('fisek'), 3200);
}
// özel görevlerin figürüne dokununca: görev açıksa başlar, adımı sayılır
function ozelDokun(f) {
  if (ney || !fig) return false;
  const ac = id => { const g = gorevBul(id); return g && gorevDurum[id] !== 'bitti' && acikMi(g); };
  if ((f === fig.cuval || f === fig.ates) && ac('fisek')) {
    if (aktif !== 'fisek') return false; // iş konuşarak alınır
    if (f === fig.cuval && gv.fisekAdim === 0) fisekAl();
    else if (f === fig.ates && gv.fisekAdim === 1) fisekVer();
    else if (f === fig.ates && gv.fisekAdim === 0) el.gDurum.textContent = 'Önce çuval taşıyanlardan fişek al.';
    return true;
  }
  return false;
}
function gorevKart(g, kip) {
  kartSaat = 0;
  el.gAd.textContent = g.ad; el.gMetin.textContent = g.metin;
  el.gEk.textContent = g.ek || ''; el.gEk.hidden = !g.ek;
  el.gorev.dataset.kip = kip; el.gBag.hidden = true; el.gMetin.hidden = kip === 'bitti'; if (kip === 'bitti') el.gEk.hidden = true;
  if (kip === 'bitti' && BAG[g.id]) { el.gBag.hidden = false; el.gBag.textContent = BAG[g.id][1]; const k = document.createElement('cite'); k.textContent = BAG[g.id][0]; el.gBag.append(k); }
  adimlarYaz();
  el.gDugmeler.hidden = kip === 'bitti';
  el.gEvet.hidden = kip !== 'teklif'; el.gIpucu.hidden = kip !== 'aktif'; ipucuKapat();
  el.gHayir.textContent = kip === 'teklif' ? 'Sonra' : 'Bırak';
  kartKapa(false); kartOto = kip === 'aktif' ? performance.now() + (kartTercih === 'kapali' ? 3500 : kaba.matches ? 6000 : 11000) : 0;
  el.gorev.hidden = false; el.gorev.classList.remove('acik'); void el.gorev.offsetWidth; el.gorev.classList.add('acik');
}
// görev kartı küçük bir şerit hâline gelir; sürerken biraz sonra kendiliğinden kapanır, tercih hatırlanır
let kartOto = 0, kartTercih = null; try { kartTercih = localStorage.getItem('ni-gezinti-kart'); } catch (e) {}
function kartKapa(v, elle) {
  el.gorev.classList.toggle('kapali', !!v); el.gBas.setAttribute('aria-expanded', String(!v)); kartOto = 0;
  if (elle) { kartTercih = v ? 'kapali' : 'acik'; try { localStorage.setItem('ni-gezinti-kart', kartTercih); } catch (e) {} }
}
function kartOzet() {
  if (kartOto && performance.now() > kartOto) { kartOto = 0; if (aktif && kartTercih !== 'acik') kartKapa(true); }
  const n = el.gAdimlar.childElementCount, y = n ? `${el.gAdimlar.querySelectorAll('.dolu').length}/${n}` : ''; if (el.gOzet.textContent !== y) el.gOzet.textContent = y;
}
// yapılan işler nokta nokta: dolu olan biten
function adimlarYaz() {
  let n = 0, top = 0; if (aktif === 'ejder') { top = 3; n = isler.filter(o => o.is === 'ejder' && o.tamam).length; } else if (aktif && IS[aktif]) { const l = isListe(aktif); top = l.length > 1 ? l.length : 0; n = l.filter(o => o.tamam).length; } else if (aktif === 'fisek') { top = 2; n = gv.fisekAdim; }
  if (el.gAdimlar.childElementCount !== top) el.gAdimlar.innerHTML = '<i></i>'.repeat(top);
  [...el.gAdimlar.children].forEach((x, i) => x.classList.toggle('dolu', i < n));
}
function halkSevin() { if (fig) fig.tumu.forEach(f => { if ((f.rol === 'halk' || f.rol === 'misafir') && !f.gizli && !f.yok_ && !f.eylem) setTimeout(() => fig.eylem(f, 'sevin'), Math.random() * 500); }); }
// sahnedekinin başının üstünde kısa söz
let sozL = [];
function soz(f, metin, sn = 3.4) {
  if (!f || !el || durum !== 'dunya' || f.gizli) return;
  sozL.filter(o => o.f === f).forEach(o => o.p.remove()); sozL = sozL.filter(o => o.f !== f);
  const p = document.createElement('p'); p.className = 'gz-soz'; p.textContent = metin; el.sozler.append(p);
  sozL.push({ f, p, son: saat + sn }); while (sozL.length > 3) sozL.shift().p.remove(); sozAdim();
}
let _sv = null;
function sozAdim() {
  if (!sozL.length) return; _sv ||= new T.Vector3(); const w = el.sahne.clientWidth, h = el.sahne.clientHeight;
  sozL = sozL.filter(o => {
    if (saat > o.son || o.f.gizli) { o.p.remove(); return false; }
    o.f.kok.getWorldPosition(_sv); _sv.y += 2.45 * (o.f.boy || 1); _sv.project(kamera);
    const on = _sv.z < 1 && Math.abs(_sv.x) < 1.15 && Math.abs(_sv.y) < 1.3, yari = o.p.offsetWidth / 2 + 10;
    o.p.style.opacity = on ? Math.min(1, (o.son - saat) * 3) : 0;
    if (on) o.p.style.transform = `translate(${Math.max(yari, Math.min(w - yari, (_sv.x + 1) / 2 * w)).toFixed(1)}px,${Math.max(96, Math.min(h - 40, (1 - _sv.y) / 2 * h)).toFixed(1)}px) translate(-50%,-100%)`;
    return true;
  });
}
// pusula: süren görevin sıradaki yerini gösterir
function pusulaYaz() {
  kartOzet(); const h = aktif && !ney && !konusan && durum === 'dunya' && !lvGecis ? ipucuBul() : null, n = h && h.n;
  el.pusula.hidden = !n; if (!n) return;
  const dx = n.x - kam.x, dz = n.z - kam.z, d = Math.hypot(dx, dz);
  el.pusulaOk.style.transform = `rotate(${(-aciFark(kam.yaw, Math.atan2(-dx, -dz)) * 180 / Math.PI).toFixed(0)}deg)`; const y = d < 4 ? 'Burada' : `${Math.round(d)} adım`; if (el.pusulaYazi.textContent !== y) el.pusulaYazi.textContent = y;
}
function gorevKartKapat() { teklif = null; el.gorev.classList.remove('acik'); setTimeout(() => { if (!el.gorev.classList.contains('acik')) el.gorev.hidden = true; }, 300); }
function gorevTeklif(id) {
  const g = gorevBul(id);
  if (aktif || !g || gorevDurum[id] === 'bitti' || !acikMi(g)) return;
  teklif = id;
  gorevKart(g, 'teklif'); el.gDurum.textContent = '';
  try { audio.sfx('sayfa', { gain: 0.16 }); } catch (e) {}
}
function gorevEvet() { if (teklif) gorevBaslat(teklif); }
function gorevHayir() {
  if (el.gorev.dataset.kip === 'teklif' && teklif) { ertele[teklif] = saat + 30; gorevKartKapat(); return; }
  if (aktif) {
    const id = aktif; aktif = null; gorevDurum[id] = 'yeni'; ertele[id] = saat + 30;
    gorevKartKapat(); listeYaz();
  }
}
function bulDurum(g) { return g.hedef.length > 1 ? `Bulunan: ${bulunan[g.id].size}/${g.hedef.length}` : ''; }
function gorevBaslat(id) {
  const g = gorevBul(id); if (!g || !acikMi(g) || gorevDurum[id] === 'bitti') return;
  if (aktif && aktif !== id) { gorevDurum[aktif] = 'yeni'; }
  teklif = null; aktif = id; gorevDurum[id] = 'aktif';
  gorevKart(g, 'aktif');
  try { audio.sfx('zil', { gain: 0.18 }); } catch (e) {}
  if (id === 'fisek') { gv.fisekAdim = 0; el.gDurum.textContent = 'Çuval taşıyanlara git.'; if (geceHedef < 0.5) { geceHedef = 1; if (ind.matches) gece = 1; geceDugme(); } } // gece gösterisi: hava kararır
  else if (g.tip === 'is') el.gDurum.textContent = isSoz(id);
  else if (id === 'kacis') { cikisGoster(true); el.gDurum.textContent = 'Işığın içine yürü.'; }
  else { el.gDurum.textContent = g.kosul === 'gece' && geceHedef < 0.5 ? 'Önce geceye geç.' : bulDurum(g); }
  adimlarYaz(); listeYaz();
  const kim = not => fig.liste.find(f => f.not === not);
  if (id === 'ip') soz(kim('ipcambaz'), SOZ.ip0, 4);
}
function gorevNot(key) {
  let g = aktif ? gorevBul(aktif) : null;
  if (!g || !g.hedef || !g.hedef.includes(key)) {
    // başka bir görevin hedefine dokunuldu: o görev açıksa hemen başlar ve bu dokunuş sayılır 
    const y = GOREV.find(o => o.hedef && o.hedef.includes(key) && gorevDurum[o.id] !== 'bitti' && acikMi(o));
    if (!y) return;
    gorevBaslat(y.id); g = y;
  }
  if (g.kosul === 'gece' && geceHedef < 0.5) { el.gDurum.textContent = 'Önce geceye geç; çerçeve gece yanar.'; return; }
  if (bulunan[g.id].has(key)) return;
  bulunan[g.id].add(key);
  try { audio.sfx('ding', { gain: 0.22 }); } catch (e) {}
  if (bulunan[g.id].size >= g.hedef.length) {
    if (g.id === 'kapanis') finalFisek();
    setTimeout(() => gorevBitir(g.id), g.id === 'kapanis' ? 1800 : 500);
  } else el.gDurum.textContent = bulDurum(g);
}
function finalFisek() {
  const p = hedefYeri('kale');
  for (let i = 0; i < 14; i++) setTimeout(() => { try { havaiFisek.fisekAt(p.x + rnd(-6, 6), zeminY(p.x, p.z) + 1, p.z + rnd(-3, 1)); } catch (e) {} }, i * 260);
  bolge = ''; // bir sonraki adımda mehter başlar
}
function gorevBitir(id) {
  if (gorevDurum[id] === 'bitti') return;
  gorevDurum[id] = 'bitti'; if (aktif === id) aktif = null;
  const g = gorevBul(id);
  gorevKart(g, 'bitti');
  const b = simdikiBolum();
  el.gDurum.textContent = id === 'ejder' ? 'Ejderha sakinleşti. Sayfanın kenarında bir ışık aralandı.' : b > g.b ? (b >= BOLUM.length ? 'Eve döndün.' : `Tamamlandı. Sayfa ${b + 1} açıldı.`) : 'Tamamlandı.';
  if (id === 'ejder') { cikisGoster(true); setTimeout(() => { if (!aktif && !konusan && !ney && gorevDurum.ejder === 'bitti' && gorevDurum.kacis !== 'bitti') gorevTeklif('kacis'); }, 8200); }
  kartSaat = performance.now() + (BAG[id] ? 7000 : 4000);
  try { audio.sfx('zil', { gain: 0.3 }); audio.sfx('ding', { gain: 0.25 }); } catch (e) {}
  try { halkaDalga(kam.x, kam.z); } catch (e) {}
  // ödül: önünüzde küçük bir fişek
  const fx = kam.x - Math.sin(kam.yaw) * 7, fz = kam.z - Math.cos(kam.yaw) * 7;
  const fy = zeminY(fx, fz);
  if (id !== 'ejder') for (let i = 0; i < 3; i++) setTimeout(() => { try { havaiFisek.fisekAt(fx + rnd(-2, 2), fy + 0.5, fz + rnd(-2, 2)); } catch (e) {} }, i * 380);
  for (let i = 0; i < 30; i++) havaiFisek.kivilcim(fx + rnd(-1, 1), fy + rnd(1, 3), fz + rnd(-1, 1), rnd(-2, 2), rnd(1, 4), rnd(-2, 2), 'altin', 0.3);
  kaydet(); listeYaz();
}
function gorevOlay(tip) {
  if (tip === 'mehter') {
    if (aktif === 'mehter') { el.gDurum.textContent = 'Nevbet başladı.'; if (gorunur) audio.music('mehter'); setTimeout(() => gorevBitir('mehter'), 2600); }
    else if (gorevDurum.mehter === 'yeni' && !aktif) gorevTeklif('mehter');
  }
}

// ---------- ipucu: sıradaki hedefi söyler, bakışı ona çevirir, üstüne kısa süre ışık sütunu diker ----------
let ipucuSutun = null, ipucuSure = 0, ipucuHedef = null, ipucuDon = 0;
const IPUCU = {
  kazik: 'Gevşek kazık, ipin yere indiği yerde. Yanına git; dokun ya da E’ye bas, üç vuruşta çakılır.',
  yuk: 'Yolun ortasındaki yükün yanına git, kenara itilir.',
  topla: 'Kırmızı kese yerde duruyor. Üstüne yürü, alırsın.',
};
function ipucuBul() {
  const g = aktif && gorevBul(aktif); if (!g || !fig) return null;
  if (g.tip === 'is') { const n = isYeri(aktif); return n.is ? { n, soz: IS[aktif].adim[n.a].git || IPUCU[n.tur] } : null; }
  if (aktif === 'fisek') return gv.fisekAdim === 0 ? { n: fig.cuval, soz: 'Çuval taşıyan iki kişinin yanına git, fişeği al.' } : gv.fisekAdim === 1 ? { n: fig.ates, soz: 'Ucu yanan çubuklu ateşçilere git, fişeği ver.' } : null;
  if (aktif === 'kacis') return { n: figurYeri('cikis'), soz: 'Işık sütununun altındaki altın kapıya yürü, içinden geç.' };
  return null;
}
function ipucuKur() {
  ipucuSutun = new T.Mesh(new T.CylinderGeometry(0.55, 0.9, 40, 18, 1, true), new T.MeshBasicMaterial({ color: new T.Color().setRGB(1, 0.8, 0.3, T.LinearSRGBColorSpace), transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
  ipucuSutun.renderOrder = 5; ipucuSutun.visible = false; dunya.add(ipucuSutun);
}
function ipucuAl() {
  if (durum !== 'dunya' || anim || lvGecis || ney || konusan) return;
  const h = ipucuBul(); if (!h || !h.n) return;
  const dx = h.n.x - kam.x, dz = h.n.z - kam.z, d = Math.hypot(dx, dz), f = aciFark(kam.yaw, Math.atan2(-dx, -dz)), a = Math.abs(f);
  const yon = a < 0.45 ? 'Tam önünde' : a > 2.5 ? 'Arkanda' : f > 0 ? 'Solunda' : 'Sağında';
  el.gIpucuYazi.textContent = `${yon}, ${d < 4 ? 'hemen yanında' : `yaklaşık ${Math.max(5, Math.round(d / 5) * 5)} adım ötede`}. ${h.soz}`;
  el.gIpucuYazi.hidden = false; kartKapa(false); kartOto = performance.now() + 9000;
  ipucuHedef = h.n; ipucuSure = 8; ipucuDon = 1.4;
  hedef = null; try { audio.sfx('ding', { gain: 0.16 }); } catch (e) {}
  try { el.sahne.focus({ preventScroll: true }); } catch (e) {}
}
function ipucuKapat() { ipucuSure = 0; ipucuHedef = null; ipucuDon = 0; if (el.gIpucuYazi) el.gIpucuYazi.hidden = true; }
function ipucuAdim(dt) {
  if (!ipucuSutun) return;
  // hedef yapıldıysa ipucu da biter
  if (ipucuHedef && (ipucuHedef.tamam || ipucuHedef.isaretli)) ipucuKapat();
  if (ipucuHedef) {
    ipucuSure -= dt;
    ipucuSutun.position.set(ipucuHedef.x, (ipucuHedef.y0 ?? ipucuHedef.y ?? 0) + 20, ipucuHedef.z);
    if (ipucuDon > 0) { ipucuDon -= dt; const k = ind.matches ? 1 : 1 - Math.exp(-dt * 5);
      kam.yaw += aciFark(kam.yaw, Math.atan2(kam.x - ipucuHedef.x, kam.z - ipucuHedef.z)) * k; }
    if (ipucuSure <= 0) ipucuKapat();
  }
  const m = ipucuSutun.material, h = ipucuHedef ? 0.34 + 0.1 * Math.sin(saat * 4) : 0;
  m.opacity += (h - m.opacity) * Math.min(1, dt * 5); ipucuSutun.visible = m.opacity > 0.01;
}

// ---------- iş görevleri: nesneler yapilarKur sonunda isKur ile kurulur ----------
let isler = [], isOk = null, isYuva = null, isTokmak = null, neyEl = null;
const isAdim = {}; for (const id in IS) isAdim[id] = 0;
const isListe = id => isler.filter(n => n.is === id && n.a === isAdim[id]);
const isAcik = n => n.a === isAdim[n.is] && !n.tamam && lvSayfa.includes(n.lv) && gorevDurum[n.is] !== 'bitti';
function isYeri(id) {
  const l = isListe(id).filter(n => !n.tamam); if (!l.length) return { x: kam.x, z: kam.z };
  return l.reduce((en, n) => Math.hypot(n.x - kam.x, n.z - kam.z) < Math.hypot(en.x - kam.x, en.z - kam.z) ? n : en);
}
function isSoz(id) {
  const ad = IS[id].adim[isAdim[id]], l = isListe(id);
  return ad.git || `${ad.soz}: ${l.filter(n => n.tamam).length}/${l.length}`;
}
// görevin dünyadaki hâli: başlamamış (ya da yarım) veya bitmiş
function isDurumYaz(id, bitti) {
  if (!isler.length) return;
  isAdim[id] = 0;
  isler.filter(n => n.is === id).forEach(n => { n.tamam = bitti; n.t = bitti ? 9 : 0; n.oynar = false; n.vur = bitti ? 3 : 0; n.k = bitti ? 1 : 0; isPoz(n); });
  if (id === 'ip') fig.ipDur(!bitti);
  if (id === 'yol') fig.filDur(!bitti);
  if (id === 'ejder') fig.ejderSakin(bitti ? 7 : 0, true);
}
// dokunuş ya da yanına varış: işi yapar
function isYap(n) {
  if (!isAcik(n) || ney) return false;
  if (aktif !== n.is) { if (!acikMi(gorevBul(n.is))) return false; gorevBaslat(n.is); }
  const d = Math.hypot(n.x - kam.x, n.z - kam.z), pay = 11;
  if (d > pay) { // uzaktaysa önce oraya yürünür
    hedef = { x: n.x, z: n.z, sure: 0, son: 1e9, takili: 0 };
    return true;
  }
  if (n.tur === 'konus') { const f = kisiBul(n.kim); if (f && !konusan) konusAc(f); return true; }
  return isTamam(n);
}
function isTamam(n) {
  if (n.tur === 'kazik') { // düm tek tek: üç vuruşta çakılır
    if (saat - (n.sonVur ?? -9) < 0.22) return true;
    n.vur = (n.vur || 0) + 1; n.sonVur = saat; n.t = 0; n.oynar = true;
    try { audio.sfx(n.vur === 1 ? 'davul' : 'nakkare', { gain: n.vur === 1 ? 0.5 : 0.34 }); audio.sfx('tik', { gain: 0.3 }); } catch (e) {}
    for (let i = 0; i < 8; i++) havaiFisek.kivilcim(n.x, n.y0 + 1.4, n.z, rnd(-1.6, 1.6), rnd(0.6, 2.2), rnd(-1.6, 1.6), 'altin', 0.2);
    const l = isListe('ip'); fig.ipGer(l.reduce((a, o) => a + Math.min(3, o.vur || 0), 0) / (l.length * 3) * 0.92);
    if (n.vur < 3) { el.gDurum.textContent = ['', 'Düm…', 'Düm, tek…'][n.vur]; return true; }
  }
  n.tamam = true; n.t = 0; n.oynar = true; n.bas = { x: kam.x, y: kam.y - 0.8, z: kam.z };
  const ses = { kazik: ['ding', 0.25], konus: ['zil', 0.12], ney: ['neyses', 0.2], yuk: ['savrul', 0.35], topla: ['ding', 0.3], yer: ['zil', 0.25] }[n.tur];
  try { audio.sfx(ses[0], { gain: ses[1] }); } catch (e) {}
  if (n.tur !== 'konus') for (let i = 0; i < 12; i++) havaiFisek.kivilcim(n.x + rnd(-0.4, 0.4), n.y0 + rnd(0.3, 1.2), n.z + rnd(-0.4, 0.4), rnd(-1.2, 1.2), rnd(0.6, 2.4), rnd(-1.2, 1.2), 'altin', 0.22);
  const id = n.is;
  if (n.tur === 'ney') { const f = kisiBul('neyzen'); setTimeout(() => { fig.eylem(f, 'sevin', 'temenna'); soz(f, SOZ.ney, 5); }, 500); }
  if (id === 'yol' && isListe(id).filter(o => o.tamam).length === 3) { const f = fig.liste.find(o => o.tur === 'fil'); if (f && !f.eylem) fig.tikla(f, kam); }
  adimlarYaz();
  if (isListe(id).every(o => o.tamam)) {
    if (isAdim[id] < IS[id].adim.length - 1) { isAdim[id]++; el.gDurum.textContent = isSoz(id); }
    else isBitis(id);
  } else el.gDurum.textContent = isSoz(id);
  return true;
}
function isBitis(id) {
  el.gDurum.textContent = IS[id].bitis;
  const bul = not => fig.liste.find(f => f.not === not);
  let sure = 1500;
  if (id === 'ip') { fig.ipDur(false); sesCal('alkis', kam.x, kam.z, 0.3, 0.6); soz(bul('ipcambaz'), SOZ.ip1, 3.6); halkSevin(); sure = 2600; }
  else if (id === 'yol') { fig.filDur(false); setTimeout(() => { fig.tikla(bul('fil'), kam); fig.filYuru(); halkSevin(); soz(kisiBul('cavus'), SOZ.yol1, 4); sesCal('alkis', kam.x, kam.z, 0.25, 0.5); }, 900); sure = 6400; }
  else if (id === 'kese') { // erkân keseleri alır, altın saçar, sonra selamlar
    const er = fig.liste.filter(f => f.not === 'erkan'); fig.eylem(er[0], 'al', 'sac', 'temenna'); if (er[1]) setTimeout(() => fig.eylem(er[1], 'sac', 'temenna'), 2300);
    soz(er[0], SOZ.kese1, 3.4); sesCal('zil', er[0].x, er[0].z, 0.2, 2.6); setTimeout(halkSevin, 3000); sure = 5600; }
  else if (id === 'ejder') { neyBasla(); return; }
  setTimeout(() => { if (aktif === id) gorevBitir(id); }, sure);
}
// yanına varınca kendiliğinden yapılır (konuşma dışında); yalnızca görev sürerken
function isYakinlik() {
  if (!aktif || !IS[aktif] || ney || konusan || pop < 0.6 || kamH() > 6) return;
  for (const n of isListe(aktif)) if (!n.tamam && n.tur !== 'konus' && Math.hypot(n.x - kam.x, n.z - kam.z) < (n.tur === 'yer' ? 7 : n.tur === 'kazik' ? 3.4 : 2.8)) { if (n.tur === 'kazik' && saat - (n.sonVur ?? -9) < (n.vur === 1 ? 0.55 : 0.36)) return; isYap(n); return; }
}
// ışının seçtiği iş nesnesi
function isSec(o, d, enUzak) {
  let en = null, enT = enUzak;
  for (const n of isler) { if (n.tur === 'yer' || n.tur === 'konus' || !isAcik(n)) continue; const p = isinNokta(o, d, n); if (p && p.puan < 1 && p.t < enT) { en = n; enT = p.t; } }
  return en ? { i: en, t: enT } : null;
}
// teslim yeri bir figür ya da yapıysa ona dokunmak da sayılır
const isTeslim = not => { const n = aktif && IS[aktif] && isListe(aktif).find(o => o.tur === 'yer' && !o.tamam && (o.fig === not || o.not === not)); return n ? isYap(n) : false; };
// nesnenin duruşu: n.t yapıldıktan sonra geçen süre
function isPoz(n) {
  const m = n.m, t = n.t, y = n.y0;
  if (!m) return;
  if (n.tur === 'kazik') { const k = n.k || 0; m.position.set(n.x, y + lerp(0.42, 0, k), n.z); m.rotation.z = Math.sign(n.x - SAYFA.halic.cx) * lerp(0.6, 0.12, k); }
  else if (n.tur === 'yuk') { const k = n.tamam ? yumusak(t / 1.1) : 0; m.position.set(lerp(n.x, n.yan, k), y + Math.sin(Math.PI * k) * 0.35, n.z); m.rotation.y = n.don + k * 2.4; }
  else if (n.tur === 'topla' || n.tur === 'ney') {
    m.visible = !n.tamam || t < 0.45;
    if (n.tamam && n.bas) { const k = sat(t / 0.45); m.position.set(lerp(n.x, n.bas.x, k), lerp(y, n.bas.y, k), lerp(n.z, n.bas.z, k)); m.scale.setScalar(1 - 0.7 * k); }
    else { m.position.set(n.x, y, n.z); m.scale.setScalar(1); }
  }
}
function isGuncelle(dt) {
  if (!isler.length) return;
  let i = 0; const g = aktif && IS[aktif] ? aktif : null;
  for (const n of isler) {
    if (!lvSayfa.includes(n.lv)) continue;
    if (n.tur === 'kazik' && n.oynar) n.k = lerp(n.k || 0, (n.vur || 0) / 3, 1 - Math.exp(-dt * 20));
    if (n.oynar) { n.t += dt; if (n.t > 3) n.oynar = false; isPoz(n); }
    // sıradaki işlerin üstünde inip çıkan altın işaret
    if (n.is === g && isAcik(n) && i < isOk.length) {
      const o = isOk[i++]; o.visible = true; o.position.set(n.x, n.y0 + n.h + 0.9 + Math.sin(saat * 3 + n.faz) * 0.18, n.z); o.rotation.y = saat * 1.6;
    }
  }
  for (; i < isOk.length; i++) isOk[i].visible = false;
  // tokmak: çakılacak kazığın yanına gelince havada bekler, her vuruşta iner
  if (isTokmak) {
    let n = null; if (g === 'ip') for (const o of isler) if (o.tur === 'kazik' && (!o.tamam || saat - (o.sonVur ?? -9) < 0.4) && Math.hypot(o.x - kam.x, o.z - kam.z) < 9) { n = o; break; }
    isTokmak.visible = !!n;
    if (n) { const e = saat - (n.sonVur ?? -9), in_ = e < 0.3 ? 1 - e / 0.3 : 0, yon = Math.atan2(kam.x - n.x, kam.z - n.z); isTokmak.position.set(n.x + n.m.rotation.z * -1.4, n.y0 + 1.75 + lerp(0.42, 0, n.k || 0) + (1 - in_) * 0.75, n.z); isTokmak.rotation.set(-0.55 * (1 - in_), yon, 0, 'YXZ'); }
  }
}
function listeAc(ac) {
  el.liste.hidden = !ac; el.gorevler.setAttribute('aria-expanded', String(!!ac));
  if (ac) { if (notAcik) notKapat(); if (!el.bolum.hidden) { bolumSaat = 0; bolumAfisKapat(); } if (bolumGosterildi < 0) bolumGosterildi = simdikiBolum(); listeYaz(); try { el.liste.querySelector('button').focus({ preventScroll: true }); } catch (e) {} }
}
function bastan() {
  neyBitir(false); konusKapat(); cikisGoster(false);
  aktif = null; teklif = null; ertele = {}; bolumGosterildi = -1;
  GOREV.forEach(g => { gorevDurum[g.id] = 'yeni'; bulunan[g.id].clear(); });
  try { for (const id in IS) isDurumYaz(id, false); } catch (e) {}
  kaydet(); gorevKartKapat(); listeAc(false); seviyeGec(0);
}
function listeYaz() {
  const biten = ANA.filter(g => gorevDurum[g.id] === 'bitti').length, sb = simdikiBolum();
  el.sayac.textContent = `${biten}/${ANA.length}`;
  el.listeOl.innerHTML = '';
  BOLUM.forEach((bo, bi) => {
    const bas = document.createElement('li'); bas.className = 'gz-l-bolum';
    bas.dataset.durum = bi < sb ? 'bitti' : bi === sb ? 'acik' : 'kilitli';
    const h = document.createElement('h4'); h.textContent = `Sayfa ${bi + 1}: ${bo.ad}`;
    const s = document.createElement('span'); s.className = 'gz-l-durum'; s.textContent = bi < sb ? 'Bitti' : bi === sb ? `${ANA.filter(g => g.b === bi && gorevDurum[g.id] === 'bitti').length}/${ANA.filter(g => g.b === bi).length}` : 'Kilitli';
    bas.append(h, s); el.listeOl.append(bas);
    if (bi !== sb) return;
    GOREV.filter(g => g.b === bi && (!g.sonra || gorevDurum[g.sonra] === 'bitti')).forEach(g => {
      const li = document.createElement('li'), d = gorevDurum[g.id];
      li.dataset.durum = d;
      const b = document.createElement('b'); b.textContent = g.ad;
      const sp = document.createElement('span'); sp.className = 'gz-l-durum'; sp.textContent = d === 'bitti' ? 'Tamamlandı' : d === 'aktif' ? 'Sürüyor' : acikMi(g) ? 'Açık' : 'Sırada';
      const p = document.createElement('p'); p.textContent = g.nerede;
      li.append(b, sp, p);
      if (d !== 'bitti') {
        const sat2 = document.createElement('div'); sat2.className = 'gz-l-dugmeler';
        if (d !== 'aktif' && acikMi(g)) {
          const bb = document.createElement('button'); bb.type = 'button'; bb.textContent = 'Başla';
          bb.addEventListener('click', () => { listeAc(false); gorevBaslat(g.id); });
          sat2.append(bb);
        }
        const u = document.createElement('button'); u.type = 'button'; u.textContent = 'Oraya git';
        u.addEventListener('click', () => { listeAc(false); const y = gorevYeri(g); orayaGit(y.x, y.z); try { el.sahne.focus({ preventScroll: true }); } catch (e) {} });
        sat2.append(u); li.append(sat2);
      }
      el.listeOl.append(li);
    });
  });
  if (biten) {
    const li = document.createElement('li'); li.className = 'gz-l-sifirla';
    const r = document.createElement('button'); r.type = 'button'; r.textContent = 'Baştan başla';
    r.addEventListener('click', bastan); li.append(r); el.listeOl.append(li);
  }
}

// ---------- level: her minyatür ayrı harita ----------
let lvSayfa = ['halic'], lvAktif = -1, lvGecis = false;
function figSayfa(f) { if (!f.lv) f.lv = f === fig.mehter ? 'yok' : f === fig.tulumba ? 'meydan' : lvAdi(f.x); return f.lv; }
function seviyeUygula(b) {
  if (!dunyaKuruldu) return;
  const lv = BOLUM[b].sayfa, gor = lv; lvSayfa = lv; lvAktif = b;
  for (const ad in sayfaObje) sayfaObje[ad].forEach(m => { m.visible = gor.includes(ad); });
  kesmeler.forEach(n => { n.gizli = !gor.includes(n.sayfa); n.mesh.visible = !n.gizli && pop > 0.015 && !n.d3; });
  isaretler.forEach(n => { n.gizli = !gor.includes(n.sayfa); });
  if (fig) fig.tumu.forEach(f => {
    f.gizli = !gor.includes(figSayfa(f));
    f.kok.visible = !f.gizli && !f.yok_ && fig.donusum > 0.002;
  });
  // sınır: yürünebilir alan; dışında alçak tepeler ve sis kenarı yutar
  const s = SAYFA[lv[0]];
  Object.assign(SINIR, { dx0: s.cx - (LV_X + 14) * OL, dx1: s.cx + (LV_X + 14) * OL, dz0: (LV_Z0 - 12) * OL, dz1: (LV_Z1 + 12) * OL });
  // havada süzülen şey her sayfada o minyatürün havasına göre: Haliç'te pembe çiçek yaprağı, alayda altın varak, sarayda beyaz yaprak, kalede kıvılcım
  if (havaTozu) { const HR = { halic: [1, 0.72, 0.74, 1.5], fil: [1, 0.86, 0.5, 1], merdiven: [1, 0.97, 0.9, 1.3], kale: [1, 0.66, 0.36, 0.9] }[lv[0]] || [1, 0.9, 0.62, 1];
    havaTozu.material.uniforms.uRenk.value.set(HR[0], HR[1], HR[2]); havaTozu.material.uniforms.uIri.value = HR[3]; }
  // gece ışık havuzları bu levelin kandillerine
  (LV_ISIK[lv[0]] || []).forEach(([lx, lz, r], i) => { const x = s.cx + lx * OL, z = lz * OL; ortak.uL.value[i].set(x, zeminY(x, z) + 2, z, r * 1.7); ortak.uLc.value[i].set(0.34, 0.24, 0.13); });
  ortak.uL.value[5].set(MEYDAN_K.x, 2, MEYDAN_K.z, lv.includes('meydan') ? 11 : 0.001); ortak.uLc.value[5].set(0.3, 0.21, 0.12);
  ambiyansSaat = saat + rnd(8, 14);
  sozL.forEach(o => o.p.remove()); sozL = [];
  if (fig) fig.ejderSakin(gorevDurum.ejder === 'bitti' ? 7 : 0, true);
  gunesCiz();
  resimGuncelle();
}
function seviyeGec(b) {
  if (!dunyaKuruldu || durum !== 'dunya') { if (dunyaKuruldu) seviyeUygula(Math.min(b, BOLUM.length - 1)); return; }
  yukluDurumuUygula(); yukluHazir = true;
  try { const ps = el.perde.querySelector('.gz-perde-soz'); if (ps) ps.textContent = b < BOLUM.length ? `Sayfa çevriliyor: ${BOLUM[b].ad}` : YUK_SOZ[(b + 1) % YUK_SOZ.length]; } catch (e) {}
  el.perde.classList.add('acik'); hedef = null; anim = null; ucus = false; lvGecis = true;
  setTimeout(() => {
    lvGecis = false;
    notKapat();
    if (b < BOLUM.length) lvResminiGoster(b);
    else { seviyeUygula(BOLUM.length - 1); havadaDog(baslangic()); bolge = ''; }
    el.perde.classList.remove('acik');
  }, ind.matches ? 50 : 650);
}

// ---------- eve dönüş kapısı: ejderha sakinleşince sayfanın kenarı aralanır ----------
// Tezhipli bir kemer, içinde âhar renginde parlayan ışık ve göğe uzanan bir ışık sütunu. İçinden geçen sayfadan çıkar.
let isikKapi = null, kacisBasladi = false;
function cikisKur() {
  if (isikKapi || !dunyaKuruldu) return isikKapi;
  const g = new T.Group(), altin = new T.MeshBasicMaterial({ color: 0xe0b456 }), koyu = new T.MeshBasicMaterial({ color: 0x8a6a24 });
  for (const sx of [-1, 1]) {
    const d = new T.Mesh(new T.CylinderGeometry(0.22, 0.28, 4.6, 10), altin); d.position.set(sx * 1.9, 2.3, 0); g.add(d);
    const k = new T.Mesh(new T.SphereGeometry(0.34, 12, 8), altin); k.position.set(sx * 1.9, 4.75, 0); g.add(k);
  }
  const kemer = new T.Mesh(new T.TorusGeometry(1.9, 0.2, 8, 32, Math.PI), altin); kemer.position.y = 4.6; g.add(kemer);
  const kemer2 = new T.Mesh(new T.TorusGeometry(1.62, 0.07, 6, 32, Math.PI), koyu); kemer2.position.y = 4.6; g.add(kemer2);
  // kemerin içindeki ışık: ortası açık âhar, kenara doğru altın; yavaşça dalgalanır
  const isikMat = new T.ShaderMaterial({
    uniforms: { uZaman: ortak.uZaman, uGuc: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uZaman, uGuc; varying vec2 vUv;
      void main(){ vec2 p=vUv-vec2(0.5,0.38); float r=length(p*vec2(1.,0.8));
        float dalga=0.5+0.5*sin(r*26.-uZaman*3.);
        vec3 c=mix(vec3(1.,0.97,0.86),vec3(0.91,0.72,0.33),smoothstep(0.,0.6,r));
        float a=(1.-smoothstep(0.35,0.62,r))*(0.75+0.25*dalga)*uGuc;
        gl_FragColor=vec4(c*(1.+0.25*dalga),a); }`,
  });
  // kemer biçimli ışık yüzeyi: dikdörtgen + yarım daire
  const sekil = new T.Shape(); sekil.moveTo(-1.7, 0); sekil.lineTo(-1.7, 4.6); sekil.absarc(0, 4.6, 1.7, Math.PI, 0, true); sekil.lineTo(1.7, 0); sekil.lineTo(-1.7, 0);
  const yg = new T.ShapeGeometry(sekil, 24); yg.computeBoundingBox();
  { const uv = yg.attributes.uv, p = yg.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1.7) / 3.4, p.getY(i) / 6.3); }
  const isik = new T.Mesh(yg, isikMat); isik.renderOrder = 4; g.add(isik);
  const sutunMat = new T.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  const sutun = new T.Mesh(new T.CylinderGeometry(1.1, 1.7, 60, 20, 1, true), sutunMat); sutun.position.y = 30; sutun.renderOrder = 5; g.add(sutun);
  // yerdeki ışık halkası: kapının önüne yayılan sıcak parıltı
  const halkaMat = new T.ShaderMaterial({
    uniforms: { uZaman: ortak.uZaman, uGuc: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uZaman, uGuc; varying vec2 vUv;
      void main(){ float r=length(vUv-0.5)*2.; float halka=smoothstep(0.08,0.,abs(r-0.55-0.08*sin(uZaman*1.6)));
        float a=((1.-smoothstep(0.,1.,r))*0.5+halka*0.6)*uGuc; gl_FragColor=vec4(vec3(1.,0.86,0.5)*a,a); }`,
  });
  const halka = new T.Mesh(new T.PlaneGeometry(9, 9), halkaMat); halka.rotation.x = -Math.PI / 2; halka.position.y = 0.06; halka.renderOrder = 3; g.add(halka);
  // ışığın içinden yükselen altın zerreler
  const ZN = kaba.matches ? 28 : 56, zp = new Float32Array(ZN * 3), zh = new Float32Array(ZN);
  for (let i = 0; i < ZN; i++) { zp[i * 3] = rnd(-1.5, 1.5); zp[i * 3 + 1] = rnd(0, 6); zp[i * 3 + 2] = rnd(-0.4, 0.4); zh[i] = rnd(0.5, 1.4); }
  const zg = new T.BufferGeometry(); zg.setAttribute('position', new T.BufferAttribute(zp, 3));
  const zMat = new T.PointsMaterial({ color: 0xffe6a0, size: 0.14, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
  const zerre = new T.Points(zg, zMat); zerre.renderOrder = 6; g.add(zerre);
  const c = figurYeri('cikis'); g.position.set(c.x, c.y, c.z);
  g.visible = false; g.userData = { isikMat, sutunMat, halkaMat, zMat, zp, zh, zg, altin, altin0: altin.color.clone(), guc: 0, hedef: 0 };
  dunya.add(g); isikKapi = g;
  return g;
}
function cikisGoster(v) {
  if (!dunyaKuruldu) return;
  if (v) cikisKur();
  if (!isikKapi) return;
  isikKapi.userData.hedef = v ? 1 : 0;
  if (v) isikKapi.visible = lvSayfa.includes('kale');
  if (!v) kacisBasladi = false;
}
function cikisAdim(dt) {
  const u = isikKapi.userData;
  u.guc += (u.hedef - u.guc) * Math.min(1, dt * 1.5);
  if (u.hedef === 0 && u.guc < 0.01) isikKapi.visible = false;
  else isikKapi.visible = lvSayfa.includes('kale');
  // kapının ışığı geceleyin çevresindeki toprağa da vurur (boştaki 8. ışık yuvası)
  const p = isikKapi.position, gorunsun = isikKapi.visible && u.guc > 0.01;
  ortak.uL.value[7].set(p.x, p.y + 2, p.z, gorunsun ? 2 + 13 * u.guc : 0.001);
  ortak.uLc.value[7].set(0.55, 0.45, 0.24);
  u.sutunMat.opacity = u.guc * (0.16 + 0.05 * Math.sin(saat * 2.2));
  // yaklaştıkça ışık güçlenir: oyuncu yolu gözüyle de bulsun
  const yakin = 1 - sat((Math.hypot(kam.x - isikKapi.position.x, kam.z - isikKapi.position.z) - 3) / 18);
  u.halkaMat.uniforms.uGuc.value = u.guc * (0.6 + 0.5 * yakin);
  u.isikMat.uniforms.uGuc.value = u.guc * (1 + 0.35 * yakin);
  u.zMat.opacity = u.guc * 0.85;
  // yaklaştıkça altın sütunlar da nabız gibi parlar
  u.altin.color.copy(u.altin0).multiplyScalar(1 + 0.3 * yakin * (0.5 + 0.5 * Math.sin(saat * 3)));
  if (u.guc > 0.02) {
    for (let i = 0; i < u.zh.length; i++) {
      u.zp[i * 3 + 1] += u.zh[i] * dt * (1 + yakin);
      if (u.zp[i * 3 + 1] > 6.4) { u.zp[i * 3 + 1] = 0; u.zp[i * 3] = rnd(-1.5, 1.5); }
    }
    u.zg.attributes.position.needsUpdate = true;
  }
  // oyuncu kapıya döndükçe kemer hafifçe ona yönelir
  isikKapi.rotation.y = Math.atan2(kam.x - isikKapi.position.x, kam.z - isikKapi.position.z) * 0.15;
}
function kacisBitir() {
  if (kacisBasladi) return; kacisBasladi = true;
  if (aktif !== 'kacis') { aktif = 'kacis'; gorevDurum.kacis = 'aktif'; }
  gorevKartKapat(); notKapat();
  hedef = null; anim = null;
  try { audio.sfx('esik', { kapi: 'gezinti' }); setTimeout(() => audio.sfx('zil', { gain: 0.3 }), 600); } catch (e) {}
  const ps = el.perde.querySelector('.gz-perde-soz');
  if (ps) ps.textContent = 'Işık seni sayfanın dışına çekiyor…';
  el.perde.classList.add('kacis', 'acik');
  setTimeout(() => {
    gorevBitir('kacis'); gorevKartKapat();
    if (ps) ps.textContent = 'Sayfa kapanıyor.';
    el.perde.classList.add('beyaz');
  }, ind.matches ? 200 : 2600);
  setTimeout(() => {
    if (isikKapi) isikKapi.userData.hedef = 0; // geçilen kapı söner; dünyaya dönülürse orada durmaz
    try { cik(); } catch (e) {}
    try { audio.music('o-giris'); } catch (e) {} // eve dönüş: girişteki müzik
    el.perde.classList.remove('acik', 'kacis', 'beyaz');
    // sitedeki son anahtar: dönüşün sonu orada anlatılır
    try { window.dispatchEvent(new CustomEvent('ni:ilerleme', { detail: { ad: 'gezinti', n: 1, top: 1 } })); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('ni:kacis')); } catch (e) {}
  }, ind.matches ? 400 : 4400);
}

// ---------- konuşma ----------
let konusan = null, konusYaw = 0, yakinSey = null, konusTam = '', konusHarf = 0, konusDug = [], konusSoruldu = new Set(), konusKam = 0;
const kisiBul = kim => fig && fig.liste.find(f => f.kim === kim);
const konusMenzil = f => f.tur === 'ejder' ? 17 : 4.6 + (f.w || 1) * (f.boy || 1) * 0.45;
const konusUygun = f => !f.gizli && f.kok.visible && KONUS[f.kim] && (f.tur !== 'ejder' || gorevDurum.ejder === 'bitti');
const gorevAcik = id => { const g = gorevBul(id); return g && gorevDurum[id] !== 'bitti' && acikMi(g); };
// önündeki kişi: ekranda "Konuş" düğmesi çıkar
function yakinBul() {
  if (!fig || pop < 0.6 || kamH() > 5 || konusan || ney || lvGecis || !el.liste.hidden) return null;
  const fx = -Math.sin(kam.yaw), fz = -Math.cos(kam.yaw); let en = null, enP = 1e9;
  for (const f of fig.liste) {
    if (!f.kim || !konusUygun(f)) continue;
    const dx = f.x - kam.x, dz = f.z - kam.z, d = Math.hypot(dx, dz); if (d > konusMenzil(f)) continue;
    const yon = (dx * fx + dz * fz) / Math.max(d, 0.01); if (yon < 0.35) continue;
    const p = d * (1.7 - yon); if (p < enP) { enP = p; en = f; }
  }
  return en;
}
function yakinYaz() {
  yakinSey = yakinBul(); el.yap.hidden = !yakinSey; if (!yakinSey) return;
  const K = KONUS[yakinSey.kim], y = yakinSey.kim === 'ejder' ? 'Ejderhaya yaklaş' : `Konuş: ${K.ad}`; if (el.yapYazi.textContent !== y) el.yapYazi.textContent = y;
  el.yap.classList.toggle('is', !!(K.gorev && gorevAcik(K.gorev)));
}
function yakinYap() { const f = yakinSey || yakinBul(); if (f) konusAc(f); }
function konusAc(f) {
  if (konusan === f || ney) return; const K = KONUS[f.kim]; if (!K) return;
  if (konusan) konusKapat();
  konusan = f; konusYaw = f.kok.rotation.y; konusKam = 1.1; konusSoruldu = new Set(); hedef = null; anim = null; ipucuKapat(); notKapat();
  sozL.forEach(o => o.p.remove()); sozL = []; el.yap.hidden = true; yakinSey = null; kok.classList.add('konusuyor');
  el.kAd.textContent = K.ad; el.konus.hidden = false; el.konus.classList.remove('acik'); void el.konus.offsetWidth; el.konus.classList.add('acik');
  const d = K.gorev && gorevDurum[K.gorev]; let m = K.selam;
  if (d === 'bitti') m = K.bitti;
  else if (d === 'aktif') { m = K.suruyor; if (Array.isArray(m)) m = m[Math.min(m.length - 1, isAdim[K.gorev] || 0)]; if (K.gorev === 'ejder' && isAdim.ejder === 0) m = K.oner; }
  else if (K.gorev && gorevAcik(K.gorev)) m = K.oner;
  konusYaz(m); try { audio.sfx('sayfa', { gain: 0.12 }); } catch (e) {}
}
function konusYaz(m) {
  konusTam = m; konusHarf = ind.matches ? m.length : 0; el.kMetin.textContent = ind.matches ? m : '';
  if (konusan.tur === 'ejder') fig.tikla(konusan, kam); else fig.eylem(konusan, 'anlat');
  const K = KONUS[konusan.kim], L = [];
  if (K.gorev === 'ejder' && gorevDurum.ejder === 'aktif' && isAdim.ejder === 0) L.push(['Neyi bulurum', () => { konusKapat(); neyzenTamam(); }, 1]);
  else if (K.gorev && gorevAcik(K.gorev) && gorevDurum[K.gorev] !== 'aktif') L.push(['Yardım ederim', () => { const id = K.gorev; konusKapat(); gorevBaslat(id); if (id === 'ejder') neyzenTamam(); }, 1]);
  if (K.ezgi) L.push(['Bir ezgi daha çal', () => { konusKapat(); neyBasla(true); }, 1]);
  K.sor.forEach(([s, c]) => { if (!konusSoruldu.has(s)) L.push([s, () => { konusSoruldu.add(s); konusYaz(c); }]); });
  L.push(['Hoşça kal', konusKapat]);
  konusDug = L.map(q => q[1]);
  el.kSec.replaceChildren(...L.map(([s, f, ana], i) => {
    const b = document.createElement('button'), k = document.createElement('kbd'); b.type = 'button'; k.textContent = i + 1; b.append(k, s); if (ana) b.className = 'ana';
    b.addEventListener('click', () => { f(); if (!konusan) try { el.sahne.focus({ preventScroll: true }); } catch (e) {} }); return b;
  }));
}
function neyzenTamam() { const n = isler.find(o => o.is === 'ejder' && o.tur === 'konus' && !o.tamam); if (n && aktif === 'ejder') isTamam(n); }
function konusTamamla() { konusHarf = konusTam.length; el.kMetin.textContent = konusTam; }
function konusSec(i) { if (konusDug[i]) konusDug[i](); }
// E: önce yazı tamamlanır, sonra ilk seçenek
function konusIlerle() { if (konusHarf < konusTam.length) konusTamamla(); else konusSec(0); }
function konusKapat() {
  if (!konusan) return; const f = konusan; konusan = null; kok.classList.remove('konusuyor'); el.konus.classList.remove('acik'); el.konus.hidden = true;
  if (f.tur === 'insan') f.donYaw = { y: konusYaw, t: -1 }; // biraz sonra eski yönüne döner
}
function konusAdim(dt) {
  if (fig) for (const f of fig.liste) if (f.donYaw && f !== konusan) { const d = f.donYaw; d.t += dt; if (d.t > 0) { f.kok.rotation.y += aciFark(f.kok.rotation.y, d.y) * (1 - Math.exp(-dt * 3)); if (d.t > 3) { f.kok.rotation.y = d.y; f.donYaw = null; } } }
  { const u = ortak.uKonus.value, sy = konusan && !konusan.gizli && konusHarf < konusTam.length ? 1 : 0; if (sy) u.set(konusan.x, konusan.z, 0, u.w); u.w += (sy - u.w) * (1 - Math.exp(-dt * 10)); }
  const f = konusan; if (!f) return; if (f.donYaw) { konusYaw = f.donYaw.y; f.donYaw = null; }
  if (konusHarf < konusTam.length) { konusHarf = Math.min(konusTam.length, konusHarf + dt * 58); el.kMetin.textContent = konusTam.slice(0, konusHarf | 0); }
  if (f.gizli || Math.hypot(f.x - kam.x, f.z - kam.z) > konusMenzil(f) + 8) { konusKapat(); return; }
  if (f.tur === 'insan') f.kok.rotation.y += aciFark(f.kok.rotation.y, Math.atan2(kam.x - f.x, kam.z - f.z)) * (1 - Math.exp(-dt * 5));
  // ilk anda bakış konuşana döner, sonra oyuncunundur
  if (konusKam > 0) {
    konusKam -= dt; const k = 1 - Math.exp(-dt * 5), d = Math.hypot(f.x - kam.x, f.z - kam.z), hy = (f.kok.position.y || 0) + (f.tur === 'ejder' ? 4 : 1.55 * (f.boy || 1));
    kam.yaw += aciFark(kam.yaw, Math.atan2(kam.x - f.x, kam.z - f.z)) * k; kam.pitch += (Math.max(-0.3, Math.min(0.35, Math.atan2(hy - kam.y, d) - 0.1)) - kam.pitch) * k;
  }
}

// ---------- ney: dinle ve tekrarla; her ezgide birkaç baş sakinleşir. Kaybetmek yok ----------
let ney = null; const PERDE = [0, 1, 2, 4], EZGI = [[0, 1, 2], [2, 1, 3, 2], [3, 2, 1, 2, 0]], SAKIN = [2, 5, 7];
const ejder = () => fig && fig.ejder;
function neyBasla(serbest) {
  const e = ejder(); if (!e || ney) return;
  konusKapat(); notKapat(); ipucuKapat(); girdi.tuslar.clear(); girdi.joyX = girdi.joyY = 0; hedef = null;
  ney = { serbest: !!serbest, tur: serbest ? 2 : 0, faz: 'dinle', i: 0, t: 1.8, yanlis: 0, son: -9 };
  if (ucmak) { ucmak = false; ucArayuz(); }
  kok.classList.add('neycaliyor'); el.ney.hidden = false; el.yap.hidden = true; el.gDurum.textContent = 'Ezgiyi dinle, sonra tekrarla.'; kartKapa(true);
  const y = figurYeri('neyYeri'), b = figurYeri('neyBak'); kam.vx = kam.vz = 0; ayak = y.y; ayakVy = 0; yerde = true;
  anim = animYap({ x: y.x, z: y.z, y: y.y + GOZ, yaw: kam.yaw + aciFark(kam.yaw, Math.atan2(y.x - b.x, y.z - b.z)), pitch: 0.06 }, 1.5);
  try { if (gorunur) audio.music('sessiz'); } catch (x) {}
  neyYaz('Neyzen mırıldanıyor, dinle…');
}
function neyYaz(m) {
  el.nDurum.textContent = m; const n = ney.serbest ? 7 : ney.tur ? SAKIN[ney.tur - 1] : 0; el.nBas.forEach((x, i) => x.classList.toggle('dolu', i < n));
  el.ney.dataset.faz = ney.faz;
}
function perdeYak(i, sn = 0.42) { const b = el.nPerde[i]; b.classList.remove('yan'); void b.offsetWidth; b.classList.add('yan'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('yan'), sn * 1000); }
// bir kez şaşırınca sıradaki perde hafifçe parlar
function neyIsaret() { const g = ney && ney.faz === 'cal' && ney.yanlis > 0 ? EZGI[ney.tur][ney.i] : -1; el.nPerde.forEach((b, i) => b.classList.toggle('sira', i === g)); }
function neyAdim(dt) {
  const N = ney; N.t -= dt;
  if (N.faz === 'dinle' && N.t <= 0) {
    const E = EZGI[N.tur];
    if (N.i < E.length) {
      const son = N.i === E.length - 1; perdeYak(E[N.i], 0.5); try { audio.sfx('neyses', { d: PERDE[E[N.i]], gain: 0.1, sure: son ? 1.1 : 0.66 }); } catch (e) {}
      N.i++; N.t = son ? 1.15 : 0.62;
    } else { N.faz = 'cal'; N.i = 0; neyYaz(kaba.matches ? 'Sıra sende: perdelere dokun.' : 'Sıra sende: 1, 2, 3, 4 ya da tıkla.'); neyIsaret(); }
  } else if (N.faz === 'ara' && N.t <= 0) { N.faz = 'dinle'; N.i = 0; N.t = 0.5; neyYaz(N.yanlis ? 'Bir daha dinle…' : 'Bir ezgi daha, dinle…'); }
  else if (N.faz === 'son' && N.t <= 0) neyBitir(true);
}
function neyBas(i) {
  if (!ney || !el.nPerde[i] || ney.faz === 'dinle' || ney.faz === 'ara') return;
  const N = ney, E = EZGI[N.tur] || []; perdeYak(i); N.son = saat;
  try { audio.sfx('neyses', { d: PERDE[i], gain: 0.17, sure: N.faz === 'cal' && N.i === E.length - 1 ? 1.3 : 0.75 }); } catch (e) {}
  // ses ejderhaya doğru altın zerreler olarak süzülür
  const b = figurYeri('neyBak'), l = Math.hypot(b.x - kam.x, b.z - kam.z) || 1, ux = (b.x - kam.x) / l, uz = (b.z - kam.z) / l;
  for (let k = 0; k < 9; k++) { const h = rnd(4, 8); havaiFisek.kivilcim(kam.x + ux * 1.6 + rnd(-0.2, 0.2), kam.y - 0.25 + rnd(-0.1, 0.2), kam.z + uz * 1.6, ux * h + rnd(-0.6, 0.6), rnd(1.2, 2.6), uz * h + rnd(-0.6, 0.6), k % 3 ? 'altin' : 'beyaz', 0.16); }
  if (N.faz !== 'cal') return;
  if (i !== E[N.i]) { N.yanlis++; N.faz = 'ara'; N.t = 1.0; neyYaz('Ezgi biraz kaydı, bir daha dinle.'); neyIsaret(); return; }
  N.i++; neyIsaret(); if (N.i < E.length) return;
  N.tur++; N.yanlis = 0; const n = SAKIN[N.tur - 1]; if (!N.serbest) fig.ejderSakin(n);
  setTimeout(() => { try { audio.sfx('zil', { gain: 0.08 }); } catch (e) {} }, 500);
  if (N.tur >= EZGI.length) { N.faz = 'son'; N.t = N.serbest ? 1.8 : 3.2; neyYaz(N.serbest ? 'Ejderha ezginle salınıyor.' : 'Yedi baş da duruldu.'); fig.tikla(ejder(), kam); }
  else { N.faz = 'ara'; N.t = 1.7; neyYaz(n === 2 ? 'İki baş seni dinliyor.' : 'Beş baş sakinleşti.'); }
}
function neyBitir(tamam) {
  if (!ney) return; const N = ney; ney = null; anim = null; el.ney.hidden = true; kok.classList.remove('neycaliyor'); neyIsaret(); bolge = '';
  if (neyEl) neyEl.visible = false; if (N.serbest) return;
  if (tamam) {
    const e = ejder(), nz = kisiBul('neyzen');
    for (let i = 0; i < 60; i++) setTimeout(() => { try { havaiFisek.kivilcim(e.x + rnd(-8, 9), zeminY(e.x, e.z) + rnd(3, 9), e.z + rnd(-6, 9), rnd(-0.5, 0.5), rnd(-0.4, 0.5), rnd(-0.5, 0.5), Math.random() < 0.5 ? 'beyaz' : 'altin', 0.24); } catch (x) {} }, i * 45);
    gorevBitir('ejder'); fig.cosku(7); halkSevin(); sesCal('alkis', e.x, e.z, 0.25, 0.4); fig.eylem(nz, 'temenna'); soz(nz, SOZ.ejder, 5);
  } else { // yarıda bırakıldı: ney elde kalır, ejderhanın önüne gelince yeniden başlanır
    fig.ejderSakin(0); const n = isler.find(o => o.is === 'ejder' && o.tur === 'yer'); if (n) n.tamam = false;
    if (aktif === 'ejder') { aktif = null; gorevDurum.ejder = 'yeni'; ertele.ejder = saat + 12; gorevKartKapat(); listeYaz(); }
  }
}
// elde tutulan ney: çalarken görüşün altında
function neyElAdim() {
  if (!neyEl) return; neyEl.visible = !!ney && !anim && durum === 'dunya'; if (!neyEl.visible) return;
  const b = saat - ney.son < 0.7 ? 1 : 0; kamera.rotation.set(kam.pitch, kam.yaw, 0);
  if (kamera.aspect < 1) { neyEl.visible = false; return; } // dik ekranda düğmelere yer kalsın
  neyEl.position.set(Math.tan(kam.fov * Math.PI / 360) * kamera.aspect * 0.72 * 0.8, -0.2 + Math.sin(saat * 1.6) * 0.006, -0.72).applyEuler(kamera.rotation); neyEl.position.x += kam.x; neyEl.position.y += kam.y; neyEl.position.z += kam.z;
  neyEl.rotation.set(kam.pitch, kam.yaw, 0, 'YXZ'); neyEl.rotateZ(0.5 + b * 0.03 * Math.sin(saat * 9)); neyEl.rotateX(0.5); neyEl.scale.setScalar(0.62);
}

// ---------- tam ekran ----------
// iPad ve iPhone'da Safari, tarayıcının kendi tam ekranını arka arkaya dokununca kapatır.
// Orada oyun sayfanın tamamını kaplayan kendi katmanında açılır; dokunuşlar onu kapatamaz.
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || navigator.userAgent) && navigator.maxTouchPoints > 1);
function dokunusKilidi() {
  const oyunda = () => durum === 'dunya' || durum === 'gecis', dugme = e => e.target && e.target.closest && e.target.closest('button,a,input,select,textarea,label,[role=button],.gz-gorev,.gz-liste,.gz-konus');
  const dur = e => { if (oyunda() && e.cancelable) e.preventDefault(); };
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, dur, { passive: false }));
  kok.addEventListener('dblclick', dur);
  // boş yere dokunuş: çift dokunma yakınlaştırması, seçim ve büyüteç çıkmaz (oyun pointer olaylarını kullanır)
  ['touchstart', 'touchend'].forEach(t => kok.addEventListener(t, e => { if (!dugme(e)) dur(e); }, { passive: false }));
  kok.addEventListener('touchmove', e => { if (e.touches.length > 1 || !dugme(e)) dur(e); }, { passive: false });
}
function tamEkran() { if (document.fullscreenElement === kok || kok.classList.contains('sahte-tam')) tamEkranCik(); else tamEkranGir(); }
function tamEkranGir() {
  const sahte = () => { kok.classList.add('sahte-tam'); el.tam.textContent = 'Tam ekrandan çık'; setTimeout(boyutla, 60); };
  try {
    if (IOS) { sahte(); return; }
    const iste = kok.requestFullscreen || kok.webkitRequestFullscreen;
    if (!iste) { sahte(); return; }
    const p = iste.call(kok);
    if (p && p.catch) p.catch(sahte);
    try { const o = screen.orientation; if (o && o.lock && kaba.matches) o.lock('landscape').catch(() => {}); } catch (e) {}
  } catch (e) { sahte(); }
}
function tamEkranCik() {
  kok.classList.remove('sahte-tam'); el.tam.textContent = 'Tam ekran';
  const fs = document.fullscreenElement || document.webkitFullscreenElement;
  if (fs === kok) try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {}
  setTimeout(boyutla, 60);
}

// ============================================================ WebGL yoksa: katmanlı yedek görünüm
let yedekKuruldu = false, yedekKatman = [];
function yedekAc() {
  durumYap('yedek');
  if (!yedekKuruldu) {
    yedekKuruldu = true;
    const ekle = (ad, src, derinlik) => {
      const im = document.createElement('img'); im.src = varlik(ad + '.webp'); im.alt = ''; im.decoding = 'async';
      Object.assign(im.style, { left: src[0] / KW * 100 + '%', top: src[1] / KH * 100 + '%', width: (src[2] - src[0]) / KW * 100 + '%', height: (src[3] - src[1]) / KH * 100 + '%' });
      el.yedek.appendChild(im); yedekKatman.push({ im, d: derinlik });
    };
    ekle('kale_bg', [-40, -60, KW + 40, KH + 60], -0.35);
    ['kale_seyirci', 'kale_tepe', 'kale_kale', 'kale_atesci', 'kale_cuval', 'kale_ejder'].forEach((ad, i) => ekle(ad, M[ad].slice(2), [0.05, 0.12, 0.3, 0.32, 0.6, 0.75][i]));
    const oynat = (nx, ny) => yedekKatman.forEach(k => { k.im.style.transform = `translate(${(nx * 26 * k.d).toFixed(1)}px,${(ny * 18 * k.d).toFixed(1)}px)`; });
    kok.addEventListener('pointermove', e => {
      if (durum !== 'yedek') return; const r = el.cerceve.getBoundingClientRect();
      oynat(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    });
    window.addEventListener('deviceorientation', e => { if (durum === 'yedek' && e.gamma != null) oynat(Math.max(-1, Math.min(1, e.gamma / 25)), Math.max(-1, Math.min(1, (e.beta - 40) / 25))); });
  }
  try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {}); } catch (e) {}
  el.yedekNot.hidden = false;
  el.yedekNot.textContent = 'Üç boyutlu görünüm açılamadı; katmanlar fareyle ya da telefonu eğince kıpırdar.';
  try { audio.sfx('gecis', { gain: 0.2 }); } catch (e) {}
}
function yedekKapat() { el.yedekNot.hidden = true; yedekKatman.forEach(k => { k.im.style.transform = ''; }); durumYap('duz'); }

// test sayfası için küçük kapı
export function _test() {
  return {
    get golge() { const t = golgeU.value; if (!t) return null; let n = 0, m = 0; for (const v of t.image.data) { if (v) n++; if (v > m) m = v; } return { n, m, c: carpisma.length, fig: golgeFig ? golgeFig.count : -1 }; },
    bak(x, z, yaw, pitch, y) { if (durum === 'gecis') gecisiBitir(); anim = null; tumGorunsun = false; hedef = null; Object.assign(kam, { x, z, yaw, pitch: pitch ?? -0.1, y: zeminY(x, z) + (y || GOZ), vx: 0, vz: 0 }); kam.fov = yuruFov(); ucmak = (y || GOZ) > GOZ + 0.5; irtifa = ucmak ? (y - GOZ) : 0; inis = false; ayakEsitle(!ucmak); ucArayuz(); },
    get ucmak() { return ucmak; }, get irtifa() { return irtifa; }, get inis() { return inis; }, get girdi() { return { a: girdi.alcal, y: girdi.yuksel, t: [...girdi.tuslar] }; }, ucusYap, tus(k, v) { if (v) girdi.tuslar.add(k); else girdi.tuslar.delete(k); },
    // kamerayı yerden bağımsız yüksekliğe koyar (yalnızca test görüntüsü için; oyunda uçuş yok)
    gozle(x, z, y, yaw, pitch) { anim = null; hedef = null; tumGorunsun = true; Object.assign(kam, { x, z, y, yaw, pitch, vx: 0, vz: 0 }); },
    get gunesSay() { return gunesSay; }, get zeminY() { return zeminY; }, get kesmeler() { return kesmeler; }, ziplama: () => zipla(), bosluk, orayaGit, get ayak() { return ayak; }, get yerde() { return yerde; }, ustBul, tabanY, etkiles, secTest(cx, cy) { const r = isinAt(cx, cy), h = isinSec(r.origin, r.direction); return h ? (h.i ? 'i:' + h.i.is : h.f ? 'f:' + h.f.not : 'n:' + h.n.not) : null; }, get isler() { return isler; }, isYap, isYeri, kesmeTest(cx, cy) { const r = isinAt(cx, cy); const k = kesmeSec(r.origin, r.direction, 90); const f = fig.sec(r.origin, r.direction); return { k: k && k.n.not, kt: k && k.t, f: f && f.not, ft: f && figurMesafe(f, r.origin) }; }, adim(n = 1, dt = 1 / 30) { for (let i = 0; i < n; i++) yuru(dt); }, get isaretler() { return isaretler; }, get aktif() { return aktif; }, get teklif() { return teklif; }, get bulunan() { return Object.fromEntries(Object.entries(bulunan).map(([k, v]) => [k, [...v]])); }, get SAYFA() { return SAYFA; },
    get gecisT() { return gecisT; }, geceAnlik() { gece = geceHedef; geceUygula(); }, get lvAktif() { return lvAktif; }, get sahne() { return sahne; }, get R() { return R; }, get kamera() { return kamera; }, get durum() { return durum; }, get ney() { return ney; }, neyBas, neyBasla, get konusan() { return konusan; }, konusAc, konusSec, konusKapat, kisiBul, yakinBul, kartKapa, EZGI, seviyeGec, get lv() { return lvSayfa; }, gir, geceDegis, ipucuAl, turuBaslat, notGoster, dokun, gorevTeklif, gorevBaslat, gorevBitir, listeAc,
    get fig() { return fig; }, get kam() { return kam; }, get hedef() { return hedef; }, get anim() { return anim; }, get pop() { return pop; }, get gece() { return gece; },
    get sayfa() { return SAYFA; }, get gorev() { return { ...gorevDurum, aktif, bolum: simdikiBolum() }; }, gorevNot, bastan, figurYeri,
    get bilgi() { return R ? { ...R.info.render, dpr: R.getPixelRatio(), cizim: R.info.render.calls, geo: R.info.memory.geometries, doku: R.info.memory.textures } : null; },
  };
}
