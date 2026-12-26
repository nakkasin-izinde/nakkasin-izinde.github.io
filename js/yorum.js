// Nakkaşın İzinde — 5. bölüm, son adım: kurulan minyatürü bir nakkaş gözüyle okur.
// Dört sekme: genel okuma, düzen ve renk, motifler, Levnî'nin dört minyatürüyle karşılaştırma.
// Veri: data/motifler.json (motif, tema, plan ve vakit okumaları)
// + data/sahneler.json (sitedeki dört minyatürün adları).
// Beyit ve şiir yorumu yoktur (17 Aralık 2026'da çıkarıldı); yalnızca sahne okuması ve kelime anlamı gösterilir.
// Düzen, renk ve ses okumaları sahnenin kendisinden hesaplanan yorumlardır; kaynak iddiası taşımaz.
import audio from './audio.js';

let veriSozu = null;
function veriYukle() {
  if (!veriSozu) {
    const al = n => fetch(new URL('../data/' + n + '.json', import.meta.url), { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(n); return r.json(); });
    veriSozu = Promise.all([al('motifler'), al('sahneler').catch(() => ({ minyaturler: [] }))]).then(([m, sh]) => {
      const kaynak = {}; (m.kaynaklar || []).forEach(k => { kaynak[k.id] = k; });
      const minAd = {}; (sh.minyaturler || []).forEach(x => { minAd[x.id] = x.ad; });
      return { m, kaynak, minAd };
    }).catch(e => { veriSozu = null; throw e; });
  }
  return veriSozu;
}

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
  for (const k of kids) if (k != null) e.append(k);
  return e;
};
const buyukHarf = s => s ? s[0].toLocaleUpperCase('tr') + s.slice(1) : s;
const liste = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1];
const SAYI = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'];

// Sitedeki dört minyatürde görülen motifler (yalnızca resimde olanlar)
const LEVNI = [
  { id: 'merdiven', motif: ['kosk', 'halk'], not: 'Kubbeli köşk ve perdenin ardından bakanlar.' },
  { id: 'halic', motif: ['ip', 'cambaz', 'kayik', 'gemi', 'bayrak', 'araba', 'halk'], not: 'İpte cambazlar, at arabası; kayıklarda seyirci.' },
  { id: 'fil', motif: ['fil', 'kosk', 'fisek'], not: 'Köşk taşıyan fil, yıldızlı köşk maketi, fişek çerçevesi.' },
  { id: 'kale', motif: ['kale', 'ejderha', 'fisek', 'atesci', 'hamal', 'halk', 'leylek'], not: 'Kale ve ejderha maketi, ateşçiler, tepede seyirci, kulede leylek.' },
];

// Seçilen ezginin sahnedeki etkisi (yorum)
const SES = {
  'o-nakkas': 'Oynak ezgi sahneyi şenliğin ortasına taşır; hüner gösteren figürler öne çıkar.',
  'o-kart': 'Semâî usulü sahneye dönen bir hareket verir; göz figürden figüre dolaşır.',
  'o-giris': 'Aksak usul adımları düzensizleştirir; sahne kalabalık ve canlı okunur.',
  'o-minyatur': 'Dokuz zamanlı ezgi yürüyüş gibi ilerler; göz alayın gittiği yöne kayar.',
  'o-rehber': 'Sazın yürüyüşü meydanı doldurur; sahne şenliğin tam içinden izlenir.',
  mehter: 'Mehter sahneye törenin sesini getirir; göz, alayın önüne ve büyük figürlere gider.',
  plak: 'Eski plağın cızırtısı araya zaman koyar; sahne uzak bir hatıra gibi okunur.',
  girizgah: 'Yavaş çalan ney sahneyi ağırlaştırır; göz tek tek figürlerde durur.',
  ney: 'Ney, kalabalığın ortasında içe dönük bir ses açar; şenlik biraz uzaktan izlenir.',
  gece: 'Tek bir tanbur sahneyi sakinleştirir; şenlik geceye yaklaşır gibi okunur.',
  halic: 'Su sesi, sahneyi Haliç kıyısına bağlar; kayık ve gemi daha canlı okunur.',
  kanun: 'Tek bir kanun, sahneye sakin bir saray havası verir; göz figürlerde yavaş gezinir.',
  mesk: 'Kanun, tanbur, rebap ve bendir birlikte çalar; sahne bir meclis gibi okunur.',
  sessiz: 'Sessizlik bakışı yalnızca resme bırakır; figürlerin duruşu öne çıkar.',
};
const RENK = {
  sabah: 'Sabahın soluk sarısı figürlerin renklerini yumuşatır; şenlik daha yeni başlıyor gibidir.',
  gunduz: 'Gündüz ışığında her renk tam görünür. Levnî’de de gölge yoktur; al, firuze ve yeşil yan yana parlar.',
  aksam: 'Akşam kızıllığı sahneyi tek bir sıcak tona bağlar; gündüzden gece ateşlerine geçilir.',
  gece: 'Gece laciverdi göğü kapatır; göz açık renkli, ışıklı figürlere gider.',
};

// Kaynağın kısa adı: "Erdem 2023" gibi; künyenin ilk soyadı ve yılı
function kisaAd(k) {
  if (!k) return '';
  const yil = (k.kunye.match(/(19|20)\d\d/) || [''])[0];
  const yazar = k.kunye.split(/[,.]/)[0].trim().split(/\s+/).pop();
  return (yazar + ' ' + yil).trim();
}
// küçük bir terazi: yüzde çubuğu
function cubuk(ad, oran) {
  const d = el('div', { class: 'yr-cubuk' }, el('span', { class: 'yr-cubuk-ad', text: ad }), el('span', { class: 'yr-cubuk-yol' }, el('i', {})), el('span', { class: 'yr-cubuk-oran', text: '%' + Math.round(oran * 100) }));
  d.querySelector('i').style.width = Math.max(4, oran * 100) + '%';
  return d;
}
function baslikli(baslik, ...ic) { return el('section', { class: 'yr-blok' }, el('h4', { text: baslik }), ...ic); }

let sonSekme = 'genel';
export async function yorumKur(kap, ctx) {
  const V = await veriYukle();
  const { S, FIG } = ctx, M = V.m;
  const kullanilan = new Set();
  kap.textContent = '';

  const say = {}; for (const f of S.fig) say[f.t] = (say[f.t] || 0) + 1;
  const turler = Object.keys(FIG).filter(t => say[t]);
  const alanTur = {}; for (const f of S.fig) alanTur[f.t] = (alanTur[f.t] || 0) + ctx.alan(f);
  turler.sort((a, b) => alanTur[b] - alanTur[a]);

  if (!turler.length) {
    kap.append(el('p', { class: 'yr-bos', text: 'Sahnende figüran yok. Birkaç motif ekle, yorum onlardan çıkar.' }));
    return [];
  }
  const var_ = t => !!say[t];
  const ad = t => FIG[t].tekil;
  const toplam = S.fig.length;

  // ---------- temalar ----------
  const puan = {};
  for (const f of S.fig) { const mo = M.motifler[f.t]; if (!mo) continue; mo.tema.forEach((tm, i) => { puan[tm] = (puan[tm] || 0) + (i === 0 ? 1 : .5); }); }
  const temalar = Object.keys(puan).sort((a, b) => puan[b] - puan[a]);
  const puanTop = temalar.reduce((s, t) => s + puan[t], 0) || 1;
  const t1 = temalar[0], t2 = temalar[1] && puan[temalar[1]] >= puan[t1] * .5 ? temalar[1] : null;
  const temaAdi = t2 ? `${M.temalar[t1].ad.toLocaleLowerCase('tr')} ile ${M.temalar[t2].ad.toLocaleLowerCase('tr')}` : M.temalar[t1].ad.toLocaleLowerCase('tr');

  // ---------- konum hesapları (tuval birimi) ----------
  const K = S.fig.map(f => ({ f, b: ctx.kutu(f) }));
  const odak = K.reduce((a, k) => (!a || k.b.w * k.b.h > a.b.w * a.b.h) ? k : a, null);
  const ortaX = k => (k.b.x + k.b.w / 2) / ctx.W;
  const sol = K.filter(k => ortaX(k) < .42).length, sag = K.filter(k => ortaX(k) > .58).length, orta = toplam - sol - sag;
  const ust = K.filter(k => k.f.y < .62), alt = K.filter(k => k.f.y >= .62);
  const ortS = a => a.length ? a.reduce((s, k) => s + k.f.s, 0) / a.length : 0;
  const yerDegeri = x => x < .34 ? 'solunda' : x > .66 ? 'sağında' : 'ortasında';
  const yukseklik = k => (k.b.y + k.b.h / 2) / ctx.H < .45 ? 'üst' : (k.b.y + k.b.h / 2) / ctx.H > .7 ? 'alt' : 'orta';

  // ================= 1) Genel okuma =================
  const bag = [];
  if (var_('padisah') && (var_('halk') || var_('ziyafet'))) bag.push('Padişah ile halk aynı sayfada; şenlik herkesindir.');
  if (var_('kale') && var_('ejderha')) bag.push('Kale ve ejderha, 1720 gecelerinde ateşe verilen şenlik maketlerini anar.');
  if (var_('cadir') && (var_('padisah') || var_('vezir'))) bag.push('Otağ sahnenin merkezini kurar; erkân onun çevresinde yer alır.');
  if (var_('servi') && (var_('fisek') || S.vakit === 'gece')) bag.push('Ateşler arasında dimdik servi, geçici şenliğe karşı kalıcı olanı hatırlatır.');
  if ((var_('kayik') || var_('gemi')) && var_('cambaz')) bag.push('Su gemiyi, ip cambazı taşır; ikisinde de denge gerekir.');
  if (var_('leylek') && var_('kale')) bag.push('Kaledeki leylek, aşağıdaki telaşın sessiz tanığı.');
  if (var_('fil') && var_('halk')) bag.push('Fil seyircinin arasından geçerken alay bir gösteriye döner.');
  if (var_('mehter') && (var_('esnaf') || var_('cavus'))) bag.push('Mehter önde, alay arkada: sahne bir yürüyüş gibi soldan sağa akar.');
  const yogunluk = toplam <= 3 ? 'sade' : toplam <= 8 ? 'dengeli' : 'kalabalık';
  const yogunMetin = {
    sade: 'Az figürle kurulmuş, sade bir sayfa. Göz her figürde uzun süre kalır.',
    dengeli: 'Figür sayısı dengeli; göz sahnede dolaşır ama kaybolmaz.',
    kalabalık: 'Kalabalık bir sayfa. Levnî’nin şenlik sahneleri de böyle dolu; her köşede ayrı bir olay var.',
  }[yogunluk];
  const sayilar = turler.map(t => FIG[t].sayisiz ? ad(t) : (SAYI[say[t]] || say[t]) + ' ' + ad(t));
  const genel = el('div', { class: 'yr-pano', 'data-pano': 'genel' },
    el('p', { class: 'yr-ozet', text: `Senin minyatürün bir ${temaAdi} sahnesi.` }),
    el('p', { text: M.temalar[t1].cumle }),
    baslikli('Sahnede ne var', el('p', { text: `${buyukHarf(liste(sayilar))}. ${yogunMetin}` })),
    baslikli('Tema terazisi', ...temalar.slice(0, 4).map(t => cubuk(M.temalar[t].ad, puan[t] / puanTop))),
    baslikli('Yer ve vakit', el('p', { text: [M.planlar[S.plan], M.vakitler[S.vakit || 'gunduz']].filter(Boolean).join(' ') })),
    bag.length ? baslikli('Motifler birbirine ne söylüyor', ...bag.map(c => el('p', { text: c }))) : null);

  // ================= 2) Düzen, renk ve ses =================
  const duzen = [];
  duzen.push(`Gözün ilk durduğu yer ${ad(odak.f.t)}: sahnenin en büyük figürü, sayfanın ${yerDegeri(ortaX(odak))} ve ${yukseklik(odak)} kısmında.`);
  if (sol && sag && Math.abs(sol - sag) <= 1) duzen.push(`Sol ve sağ dengede (${sol} ile ${sag} figür); sayfa simetriğe yakın.`);
  else if (sol > sag) duzen.push(`Figürlerin çoğu solda (${sol}, sağda ${sag}). Göz soldan girip sağa doğru ilerler; alay sahnelerinde bu bir yürüyüş hissi verir.`);
  else if (sag > sol) duzen.push(`Figürlerin çoğu sağda (${sag}, solda ${sol}). Sol taraf boş kalınca sahne sağa ağar; boşluğa bir figür eklemek dengeyi kurar.`);
  else if (orta) duzen.push('Figürler ortada toplanmış; kenarlar boş kalınca sahne bir merkez etrafında döner.');
  if (ust.length && alt.length) {
    const su = ortS(ust), sa = ortS(alt);
    if (su < sa * .85) duzen.push('Yukarıdaki figürleri küçük çizmişsin; uzaklık böyle gösterilir. Levnî ise uzaktakini çoğu zaman küçültmez, sayfanın üstüne dizer.');
    else duzen.push('Yukarıdakiler de aşağıdakiler kadar büyük: Levnî’deki gibi derinlik, figürleri sayfada üst üste dizerek kurulmuş.');
  } else if (!ust.length) duzen.push('Bütün figürler sayfanın alt yarısında; üst taraf göğe ve boşluğa kalmış.');
  else duzen.push('Figürler sayfanın üst yarısında; alt taraf zemin olarak açık kalmış.');
  const gokte = K.filter(k => ['ay', 'fisek', 'leylek', 'bayrak'].includes(k.f.t)).length;
  if (gokte) duzen.push(`Gökte ${gokte} öge var; sahnenin yukarısı da boş değil.`);
  const renkSes = [RENK[S.vakit || 'gunduz'], SES[S.muzik || 'mesk'] || ''].filter(Boolean);
  const duzenPano = el('div', { class: 'yr-pano', 'data-pano': 'duzen', hidden: '' },
    baslikli('Düzen', ...duzen.map(c => el('p', { text: c }))),
    baslikli('Renk', el('p', { text: renkSes[0] })),
    renkSes[1] ? baslikli('Ses', el('p', { text: renkSes[1] })) : null,
    el('p', { class: 'yr-not', text: 'Bu okumalar senin sahnenin yerleşiminden çıkarıldı; bir yorumdur.' }));

  // ================= 3) Motif motif =================
  const motifler = el('div', { class: 'yr-pano yr-motifler', 'data-pano': 'motif', hidden: '' });
  for (const t of turler) {
    const mo = M.motifler[t]; if (!mo) continue;
    const n = say[t], F = FIG[t];
    const bas = el('h5', { class: 'yr-ad' }, buyukHarf(F.tekil), n > 1 && !F.sayisiz ? el('span', { class: 'yr-sayi', text: ' × ' + n }) : null);
    const temaEt = el('p', { class: 'yr-etiketler' }, ...mo.tema.map(tm => el('span', { text: M.temalar[tm] ? M.temalar[tm].ad : tm })));
    const kart = el('article', { class: 'yr-kart', 'data-tur': t },
      el('img', { class: 'yr-resim', src: ctx.gorsel(F.v._[0]), alt: '', loading: 'lazy', decoding: 'async' }),
      el('div', { class: 'yr-metin' }, bas, temaEt,
        el('p', { class: 'yr-satir' }, el('b', { text: 'Minyatürde: ' }), mo.minyatur),
        mo.kelime ? el('p', { class: 'yr-satir' }, el('b', { text: 'Kelime anlamı: ' }), mo.kelime) : null));
    motifler.append(kart);
  }

  // ================= 4) Levnî'nin minyatürleriyle =================
  const levni = el('div', { class: 'yr-pano', 'data-pano': 'levni', hidden: '' });
  const eslesen = LEVNI.map(L => ({ ...L, ortak: L.motif.filter(t => var_(t)) })).filter(L => L.ortak.length && V.minAd[L.id]).sort((a, b) => b.ortak.length - a.ortak.length);
  if (eslesen.length) {
    levni.append(el('p', { class: 'yr-ozet', text: `Sahnen en çok “${V.minAd[eslesen[0].id]}” minyatürüne benziyor.` }));
    eslesen.forEach(L => {
      const git = el('button', { type: 'button', class: 'yr-git' }, 'Minyatüre git');
      git.addEventListener('click', () => dispatchEvent(new CustomEvent('ni:minyatur', { detail: { id: L.id } })));
      levni.append(el('article', { class: 'yr-levni' },
        el('img', { src: `assets/kart/kucuk-${L.id}.webp`, alt: '', loading: 'lazy', width: '60', height: '80' }),
        el('div', {}, el('h5', { text: V.minAd[L.id] }),
          el('p', {}, el('b', { text: 'Ortak motifler: ' }), liste(L.ortak.map(ad))),
          el('p', { class: 'yr-levni-not', text: L.not }), git)));
    });
  } else levni.append(el('p', { text: 'Sahnendeki motifler sitedeki dört minyatürde yok; bu sahne Levnî’nin başka sayfalarına daha yakın.' }));
  const eksik = [...new Set(LEVNI.flatMap(L => L.motif))].filter(t => !var_(t) && FIG[t]).slice(0, 5);
  if (eksik.length) levni.append(baslikli('Levnî’den ekleyebileceklerin', el('p', { text: buyukHarf(liste(eksik.map(ad))) + '. Bunlar dört minyatürde de görülüyor.' })));

  // ---------- sekmeler ----------
  const SEKME = [['genel', 'Genel'], ['duzen', 'Düzen ve renk'], ['motif', 'Motifler'], ['levni', 'Levnî’de']];
  const panolar = [genel, duzenPano, motifler, levni];
  const sekme = el('div', { class: 'yr-sekme', role: 'tablist', 'aria-label': 'Yorumun bölümleri' });
  const sec = id => {
    sonSekme = id;
    sekme.querySelectorAll('button').forEach(b => { const a = b.dataset.id === id; b.setAttribute('aria-selected', a ? 'true' : 'false'); b.tabIndex = a ? 0 : -1; });
    panolar.forEach(p => { p.hidden = p.dataset.pano !== id; });
    const kayan = kap.closest('.at-panel-ic'); if (kayan) kayan.scrollTop = 0;
  };
  SEKME.forEach(([id, ad2]) => {
    const b = el('button', { type: 'button', role: 'tab', 'data-id': id }, ad2);
    b.addEventListener('click', () => { try { audio.sfx('sayfa', { gain: .12 }); } catch (e) {} sec(id); });
    sekme.append(b);
  });

  // ---------- kaynaklar ----------
  const kaynaklar = [...kullanilan].map(id => V.kaynak[id]).filter(Boolean);
  const not = el('p', { class: 'yr-not', text: 'Bu yorum bir okumadır, tek doğru cevap değildir. Kaynaklar Hakkımızda bölümündeki kaynakçada.' });

  kap.append(sekme, ...panolar, not);
  sec(SEKME.some(([id]) => id === sonSekme) ? sonSekme : 'genel');
  try { audio.sfx('kalem', { gain: .12 }); } catch (e) {}
  return kaynaklar;
}
