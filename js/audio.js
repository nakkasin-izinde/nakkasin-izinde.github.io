// Nakkaşın İzinde — ses motoru. Tüm müzik ve efektler Web Audio ile burada sentezlenir;
// hiçbir ses dosyası kullanılmaz (telif sorunu yok). Ezgiler bu proje için yazıldı (makam dizileri üzerine).
// Kullanım:
//   import audio from './audio.js'  (ya da window.NI.audio)
//   audio.unlock()            -> ilk tıklamada çağır (tarayıcı kuralı)
//   audio.music('mehter')     -> 'ney' 'girizgah' 'mehter' 'fasil' 'gece' 'halic' 'kartlar' 'saray' 'sessiz'
//   audio.sfx('cevir')        -> 'tik' 'zil' 'cevir' 'sayfa' 'kalem' 'fisek' 'patlama' 'kos' 'gecis' 'su' 'ding' 'esik'(kapi)
//                                'davul' 'zurna' 'alkis' 'fil' 'savrul' 'ates' 'selam' 'nakkare' 'cingene'
//   audio.sfx('fisek',{pan:-.4,gain:.6})
//   audio.setMuted(true|false), audio.muted, audio.onchange = fn
const A = {};
let ctx = null, master, musicBus, sfxBus, verb, comp;
let muted = false;
try { muted = localStorage.getItem('ni-sessiz') === '1'; } catch (e) {}
const cents = (f, c) => f * Math.pow(2, c / 1200);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

// Oda yankısı: erken yansımalar + giderek koyulaşan kuyruk (eski bir taş salon gibi; tiz cızırtı yok)
function impulse(sec, decay) {
  const sr = ctx.sampleRate, n = Math.floor(sr * sec), b = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let lp = 0;
    for (let i = 0; i < n; i++) {
      const x = i / n, k = 0.18 + 0.78 * x;           // ilerledikçe daha boğuk
      lp += (1 - k) * ((Math.random() * 2 - 1) - lp);
      d[i] = lp * Math.pow(1 - x, decay) * 1.6;
    }
    [0.011, 0.019, 0.027, 0.041, 0.053].forEach((t, j) => { const i = Math.floor(t * sr * (1 + c * 0.07)); if (i < n) d[i] += (j % 2 ? -0.5 : 0.6) / (j + 1); });
  }
  return b;
}
let noiseBuf;
function noise() { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.loopStart = Math.random(); return s; }
const waves = {};
function wave(name, harm) {
  if (waves[name]) return waves[name];
  const re = new Float32Array(harm.length + 1), im = new Float32Array(harm.length + 1);
  harm.forEach((h, i) => { im[i + 1] = h; });
  return (waves[name] = ctx.createPeriodicWave(re, im, { disableNormalization: false }));
}

function init() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  hatKur(new AC({ latencyHint: 'interactive' }));
}
function hatKur(c) {
  ctx = c; for (const k in waves) delete waves[k];
  comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 2.6; comp.attack.value = 0.006; comp.release.value = 0.25;
  // ton: alçak uğultuyu ve sert tizleri al, sesi sıcak tut
  const lowcut = ctx.createBiquadFilter(); lowcut.type = 'highpass'; lowcut.frequency.value = 38;
  const shelf = ctx.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 6500; shelf.gain.value = -5;
  const warm = ctx.createBiquadFilter(); warm.type = 'peaking'; warm.frequency.value = 240; warm.Q.value = 0.8; warm.gain.value = 1.5;
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.85;
  musicBus = ctx.createGain(); musicBus.gain.value = 0.5;
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.75;
  verb = ctx.createConvolver(); verb.buffer = impulse(2.6, 2.4);
  const verbGain = ctx.createGain(); verbGain.gain.value = 0.28;
  verb.connect(verbGain).connect(master);
  musicBus.connect(master); sfxBus.connect(master);
  master.connect(lowcut).connect(warm).connect(shelf).connect(comp).connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function out(bus, pan = 0, wet = 0.3) {
  const g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(bus); } else g.connect(bus);
  if (wet > 0) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
  return g;
}
function env(g, t, a, peak, dec, sus = 0) {
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sus || 0.0001), t + a + dec);
}
function bitir(nodes, t) { nodes.forEach(n => { try { n.stop(t); } catch (e) {} }); }

// ---------- Çalgılar ----------
// Telli (ud, kanun): Karplus-Strong tel + gövde rezonansı
const pluckCache = new Map();
function pluckBuffer(f, bright = 0.5, dur = 2.4) {
  const key = Math.round(f * 4) + ':' + bright;
  if (pluckCache.has(key)) return pluckCache.get(key);
  const sr = ctx.sampleRate, n = Math.floor(sr * dur), N = Math.max(2, Math.round(sr / f));
  const b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), ring = new Float32Array(N);
  // tezene vuruşu: yumuşatılmış gürültü (parlaklığa göre)
  let s = 0; for (let i = 0; i < N; i++) { s += (0.35 + bright * 0.6) * ((Math.random() * 2 - 1) - s); ring[i] = s; }
  let idx = 0, last = 0; const k = 0.9965 - (1 - bright) * 0.004;
  for (let i = 0; i < n; i++) {
    const v = ring[idx], nx = ring[(idx + 1) % N];
    ring[idx] = k * (v * (0.5 + bright * 0.25) + nx * (0.5 - bright * 0.25));
    d[i] = v * 0.7 + last * 0.3; last = v; idx = (idx + 1) % N;
  }
  // baş ve son: tık sesi olmasın
  for (let i = 0; i < 64; i++) d[i] *= i / 64;
  for (let i = 0; i < 2000; i++) d[n - 1 - i] *= i / 2000;
  pluckCache.set(key, b); return b;
}
function pluck(t, f, { gain = 0.3, pan = 0, bright = 0.5, bus = musicBus, wet = 0.32, govde = 'ud', sure = 0 } = {}) {
  const s = ctx.createBufferSource(); s.buffer = pluckBuffer(f, bright);
  // telin boyu tam örnek sayısına yuvarlanır, süzgeç de onu biraz uzatır: tiz seslerde perde kayıyordu; hız ile düzeltilir
  const sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / f)); s.playbackRate.value = f * (N + 0.5 - bright * 0.25) / sr;
  const g = out(bus, pan, wet); g.gain.value = gain;
  if (sure) { g.gain.setValueAtTime(gain, t); g.gain.setTargetAtTime(0.0001, t + sure, 0.09); } // sonraki ses gelince tel susar, sesler birbirine karışmaz
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800 + bright * 4200; lp.Q.value = 0.5;
  if (govde === 'ud') {
    const b1 = ctx.createBiquadFilter(); b1.type = 'peaking'; b1.frequency.value = 140; b1.Q.value = 1.4; b1.gain.value = 5;
    const b2 = ctx.createBiquadFilter(); b2.type = 'peaking'; b2.frequency.value = 520; b2.Q.value = 1.6; b2.gain.value = 3;
    s.connect(b1).connect(b2).connect(lp).connect(g);
  } else if (govde === 'tanbur') {
    const b1 = ctx.createBiquadFilter(); b1.type = 'peaking'; b1.frequency.value = 850; b1.Q.value = 1.1; b1.gain.value = 5;
    const b2 = ctx.createBiquadFilter(); b2.type = 'peaking'; b2.frequency.value = 2100; b2.Q.value = 1.6; b2.gain.value = 3;
    s.connect(b1).connect(b2).connect(lp).connect(g);
  } else s.connect(lp).connect(g);
  s.start(t); s.stop(t + (sure ? Math.min(2.4, sure + 0.6) : 2.4));
}
const kanun = (t, f, o = {}) => pluck(t, f, { bright: 0.8, govde: 'kanun', gain: 0.16, ...o });

// Ney: üflemeli; nefes, ataktaki "çuf", gecikmeli vibrato, alttan kayarak giriş
function ney(t, f, dur, { gain = 0.15, pan = 0, bus = musicBus, kayma = true } = {}) {
  const g = out(bus, pan, 0.55), o = ctx.createOscillator();
  o.setPeriodicWave(wave('ney', [1, 0.28, 0.42, 0.1, 0.12, 0.04, 0.05]));
  if (kayma) { o.frequency.setValueAtTime(f * 0.972, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.16); } else o.frequency.value = f;
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = rnd(4.6, 5.4);
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.0065, t + Math.min(dur * 0.6, 0.7));
  lfo.connect(lg).connect(o.frequency);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(5200, f * 9); lp.Q.value = 0.3;
  o.connect(lp).connect(g);
  // nefes: notanın üstünde sürekli hava
  const br = noise(), bf = ctx.createBiquadFilter(), bg = ctx.createGain();
  bf.type = 'bandpass'; bf.frequency.value = f * 2.1; bf.Q.value = 1.6; bg.gain.value = 0.09;
  br.connect(bf).connect(bg).connect(g);
  // atakta kısa hava patlaması
  const ch = noise(), cf = ctx.createBiquadFilter(), cg = out(bus, pan, 0.3);
  cf.type = 'bandpass'; cf.frequency.value = 1800; cf.Q.value = 0.8; ch.connect(cf).connect(cg); env(cg, t, 0.01, gain * 0.35, 0.12);
  const a = Math.min(0.28, dur * 0.3);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + a);
  g.gain.setValueAtTime(gain, t + dur * 0.72); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  [o, lfo, br, ch].forEach(n => n.start(t)); bitir([o, lfo, br], t + dur + 0.05); bitir([ch], t + 0.2);
}
// Zurna: genizden, parlak ama yumuşatılmış (iki biçimlendirici tepe)
function zurna(t, f, dur, { gain = 0.06, pan = 0.15, bus = musicBus } = {}) {
  const g = out(bus, pan, 0.22), o = ctx.createOscillator();
  o.setPeriodicWave(wave('zurna', [1, 0.8, 0.7, 0.55, 0.42, 0.3, 0.22, 0.15, 0.1, 0.06]));
  o.frequency.setValueAtTime(f * 0.985, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
  const f1 = ctx.createBiquadFilter(); f1.type = 'peaking'; f1.frequency.value = 1150; f1.Q.value = 2; f1.gain.value = 7;
  const f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 2600; f2.Q.value = 2.5; f2.gain.value = 4;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; lp.Q.value = 0.4;
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.8; lg.gain.value = f * 0.005; lfo.connect(lg).connect(o.frequency);
  o.connect(f1).connect(f2).connect(lp).connect(g);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.025);
  g.gain.setValueAtTime(gain, t + dur * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  [o, lfo].forEach(n => n.start(t)); bitir([o, lfo], t + dur + 0.05);
}
// Vurmalı: gövde (perde düşen sinüs) + deri (süzülmüş gürültü)
function drum(t, { f0 = 110, f1 = 45, dec = 0.35, gain = 0.6, nz = 0.25, pan = 0, bus = musicBus, wet = 0.2, nf = 1600 } = {}) {
  const g = out(bus, pan, wet), o = ctx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dec * 0.55);
  env(g, t, 0.003, gain, dec); o.connect(g); o.start(t); o.stop(t + dec + 0.05);
  if (nz > 0) {
    const n = noise(), lp = ctx.createBiquadFilter(), ng = out(bus, pan, wet);
    lp.type = 'lowpass'; lp.frequency.value = nf; n.connect(lp).connect(ng);
    env(ng, t, 0.002, gain * nz, Math.min(0.12, dec * 0.4)); n.start(t); n.stop(t + 0.16);
  }
}
const davul = (t, o = {}) => drum(t, { f0: 115, f1: 58, dec: 0.36, gain: 0.5, nz: 0.32, nf: 1200, ...o });
const tek = (t, o = {}) => drum(t, { f0: 300, f1: 190, dec: 0.08, gain: 0.2, nz: 0.7, nf: 3200, ...o });
const kos = (t, o = {}) => drum(t, { f0: 66, f1: 34, dec: 1.5, gain: 0.75, nz: 0.18, wet: 0.45, nf: 700, ...o });
const nakkare = (t, o = {}) => drum(t, { f0: 420, f1: 300, dec: 0.1, gain: 0.16, nz: 0.5, nf: 4000, ...o });
const def = (t, o = {}) => { drum(t, { f0: 160, f1: 90, dec: 0.18, gain: 0.25, nz: 0.6, nf: 2600, ...o }); zil(t + 0.004, { gain: 0.012, dec: 0.18, small: true, bus: o.bus || musicBus }); };
// Zil: çan gibi uyumsuz kısmi sesler (sinüs), sert kare dalga yok
function zil(t, { gain = 0.08, dec = 1.2, pan = 0, bus = musicBus, small = false } = {}) {
  const base = small ? 1900 : 1150;
  [1, 2.76, 5.4, 8.93].forEach((r, i) => {
    const o = ctx.createOscillator(), og = out(bus, pan, 0.4); o.type = 'sine';
    o.frequency.value = base * r * rnd(0.995, 1.005); env(og, t, 0.002, gain * [0.5, 0.32, 0.18, 0.1][i], dec * [1, 0.7, 0.45, 0.3][i]);
    o.connect(og); o.start(t); o.stop(t + dec + 0.05);
  });
  const n = noise(), hp = ctx.createBiquadFilter(), g = out(bus, pan, 0.3);
  hp.type = 'highpass'; hp.frequency.value = small ? 6000 : 4500; n.connect(hp).connect(g);
  env(g, t, 0.002, gain * 0.25, dec * 0.25); n.start(t); n.stop(t + dec * 0.3 + 0.05);
}

// ---------- Makamlar (yaklaşık, cent sapmalarıyla) ----------
const D = 146.83;
const HICAZ = [0, 113, 384, 498, 702, 792, 996, 1200].map(c => cents(D, c));          // Re hicaz
const RAST = [0, 204, 384, 498, 702, 906, 1086, 1200].map(c => cents(196, c));        // Sol rast (segâh ve eviç biraz pes)
const SEGAH = [0, 158, 362, 498, 702, 862, 1018, 1200].map(c => cents(164.8, c));
const oct = (sc, i) => sc[((i % 7) + 7) % 7] * Math.pow(2, Math.floor(i / 7));

// ---------- Parçalar ----------
// Her parça tek makamda, tek usulde yazılmıştır: usul (düm-tek kalıbı) hiç bozulmaz, ezgi A-A-B-A' gibi
// tekrar eden cümlelerle ilerler ve durakta biter, bas ve eşlik ezginin altındaki kök sesi çalar.
// Ezgi yazımı: "derece:süre" (süre sekizlik; 0 = durak, 7 = üst durak, -1 = durağın altı, + = yeden, r = sus), "|" ölçü çizgisi.
const DIZI = {
  ussak: [220, [0, 145, 294, 498, 702, 792, 996]],
  segah: [246.2, [0, 114, 318, 500, 702, 816, 1020]],
  rast: [196, [0, 204, 384, 498, 702, 906, 1086]],
  huseyni: [220, [0, 165, 294, 498, 702, 880, 996]],
};
// usuller: [sekizlik, vuruş, kuvvet]; d düm, t tek, k ke (hafif)
const USUL = {
  sofyan: [8, [[0, 'd', 1], [4, 't', .8], [6, 't', .65]]],
  duyek: [8, [[0, 'd', 1], [1, 't', .55], [3, 't', .8], [4, 'd', .85], [6, 't', .8], [7, 'k', .4]]],
  semai: [6, [[0, 'd', 1], [1, 't', .5], [2, 't', .6], [3, 'd', .8], [4, 't', .75]]],
  aksak: [9, [[0, 'd', 1], [2, 't', .7], [4, 'd', .85], [6, 't', .85], [7, 'k', .4], [8, 'k', .5]]],
  hindi: [7, [[0, 'd', 1], [1, 't', .5], [2, 't', .65], [3, 'd', .85], [5, 't', .8], [6, 'k', .4]]],
};
// dem: divan musikisi tek seslidir; tanbur yalnızca kök sesi, beşlisini ya da sekizlisini seyrek vurur. 0 kök, 1 beşli, 2 sekizli
const ESLIK = { 8: [[0, 0], [4, 2]], 6: [[0, 0], [3, 2]], 9: [[0, 0], [4, 2], [6, 1]], 7: [[0, 0], [3, 2]] };
const perde = ([d, c], n, art = 0) => { const o = Math.floor(n / 7); return d * Math.pow(2, o + (c[n - o * 7] + art) / 1200); };
function oku(metin) { // -> [[başlangıç, derece, süre, yeden], …] ve toplam süre
  const L = []; let p = 0;
  metin.split(/[\s|]+/).filter(Boolean).forEach(x => { const [a, u] = x.split(':'), s = +u; if (a !== 'r') L.push([p, parseInt(a, 10), s, a.endsWith('+') ? 90 : 0]); p += s; });
  return [L, p];
}
// ezgiyi çalan sesler; v kuvvet, ilk cümle başı
const SES = {
  ney: (t, f, s, v, ilk) => ney(t, f, s * 1.03, { gain: 0.125 * v, kayma: ilk, pan: -0.08 }),
  ud: (t, f, s, v) => pluck(t, f, { gain: 0.34 * v, bright: 0.42, pan: -0.2, sure: s * 1.25 }),
  // tanbur: uzun saplı, tınısı madenî ve uzayan telli çalgı
  tanbur: (t, f, s, v) => pluck(t, f, { gain: 0.3 * v, bright: 0.66, pan: -0.22, govde: 'tanbur', sure: s * 1.5, wet: 0.42 }),
  // kanunda uzun ses titretilerek tutulur
  kanun: (t, f, s, v) => { const n = s > 0.75 ? Math.round(s / 0.14) : 1; for (let k = 0; k < n; k++) kanun(t + k * s / n, f, { gain: (k ? 0.075 : 0.17) * v, pan: 0.28, sure: n > 1 ? 0.3 : s * 1.3 }); },
  zurna: (t, f, s, v) => { zurna(t, f, s * 0.93, { gain: 0.06 * v, pan: 0.18 }); zurna(t + 0.012, f * 1.004, s * 0.9, { gain: 0.034 * v, pan: -0.32 }); },
};
function parcaKur({ dizi, usul, hiz, ezgi, kok, duzen, vur = 'kudum', eslik = 'tanbur', kat = 1, basla, dur, ek }) {
  const D2 = DIZI[dizi], [olcu, vurus] = USUL[usul], olay = []; // olay[sekizlik] = [işlev(t), …]
  const sek = 60 / hiz / 2, koy = (n, f) => (olay[n] = olay[n] || []).push(f);
  let n0 = 0;
  // Parça peşrev gibi kurulur: usulsüz kısa bir taksim, sonra haneler ve her hanenin ardından dönen teslim (C).
  duzen.forEach(({ b, cal, guc = 1, v = 1, sus, taksim }) => { v *= kat; guc *= kat;
    const [L, uz] = oku(ezgi[b]), son = uz / olcu;
    if (taksim) { // serbest: uzun ses beklenir, kısa sesler ona doğru toplanır; altta yalnızca kök ses durur
      L.forEach(([p, d, s, art], i) => { const [ad, okt] = cal[0], kay = i && s < 2 ? 0.22 * Math.sin(i * 2.4) + 0.12 : 0, f = perde(D2, d + okt * 7, art), g = v * (0.74 + 0.26 * Math.sin(Math.PI * Math.min(1, p / uz + 0.12)));
        koy(n0 + p, t => { const t1 = t + kay * sek; if (s >= 3 && i % 2) SES[ad](t1, perde(D2, d + 1 + okt * 7), sek * 0.3, g * 0.45, false); SES[ad](t1 + (s >= 3 && i % 2 ? sek * 0.26 : 0), f, s * sek * 1.06, g, !i || s >= 3); }); });
      for (let m = 0; m < son; m += 2) { const f0 = perde(D2, kok[b][m % kok[b].length]) / 2; koy(n0 + m * olcu, t => { pluck(t, f0, { gain: 0.13 * v, bright: 0.3, pan: 0.14, govde: 'tanbur', sure: sek * olcu * 1.5 }); }); }
      n0 += uz; return;
    }
    L.forEach(([p, d, s, art], i) => {
      const bas = p % olcu === 0, kuv = v * (bas ? 1.08 : p % 2 ? 0.86 : 0.95) * (0.88 + 0.16 * Math.sin(Math.PI * (p % (olcu * 2)) / (olcu * 2))), komsu = s >= 3 && !bas && i % 2 === 0;
      cal.forEach(([ad, okt], k) => {
        // ikinci saz aynı ezgiyi birebir değil, kendi ağzıyla söyler: zayıf kısa sesleri atlar, uzun seste komşu perdeye değer
        if (k && ad !== 'zurna' && s === 1 && p % 2 && i % 3 !== 1) return;
        const f = perde(D2, d + okt * 7, art), gec = k ? 0.014 + (i % 3) * 0.006 : 0;
        if (k && s >= 4 && ad !== 'zurna') koy(n0 + p + 2, t => { SES[ad](t, perde(D2, d + 1 + okt * 7), sek * 0.5, kuv * 0.34); SES[ad](t + sek * 0.5, f, sek * (s - 2.5), kuv * 0.42); });
        koy(n0 + p, t => { if (komsu && ad !== 'zurna' && k === 0) SES[ad === 'ney' ? 'ney' : ad](t, perde(D2, d + 1 + okt * 7), sek * 0.35, kuv * 0.5, false); SES[ad](komsu && ad !== 'zurna' && k === 0 ? t + sek * 0.3 : t + gec, f, (k && s >= 4 && ad !== 'zurna' ? 2 : s) * sek, kuv * (k ? 0.62 : 1), i === 0); });
      });
    });
    for (let m = 0; m < son; m++) {
      const kd = kok[b][m % kok[b].length], a0 = n0 + m * olcu, sonOlcu = m === son - 1;
      // eşlik: kök, beşli, sekizli (beşlisi tam olmayan kökte yalnızca sekizli)
      if (!sus) {
        const f0 = perde(D2, kd), f5 = perde(D2, kd + 4), oran = 1200 * Math.log2(f5 / f0), bes = oran > 670 && oran < 730 ? f5 : f0 * 2;
        ESLIK[olcu].forEach(([p, w], q) => koy(a0 + p, t => { const f = [f0, bes, f0 * 2][w] / 2; pluck(t, f, { gain: (q ? 0.1 : 0.2) * v, bright: q ? 0.5 : 0.42, pan: 0.12, govde: eslik, sure: sek * (q ? 2.2 : 4) }); }));
      }
      if (guc) {
        const liste = sonOlcu ? [...vurus, [olcu - 2.5, 'k', .5], [olcu - 1.5, 'k', .55]] : vurus; // cümle sonunda küçük geçiş
        liste.forEach(([p, h, kv]) => koy(a0 + Math.floor(p), t0 => { const t = t0 + (p % 1) * sek, g = kv * guc; VUR[vur](t, h, g, m); }));
      }
    }
    n0 += uz;
  });
  return { bpm: hiz, start: basla, stop: dur, uzun: n0, olcu, step(t, n) { if (n % 2) return; const k = (n / 2) % n0; ek && ek(t, k); const o = olay[k]; if (o) for (const f of o) f(t); } };
}
const VUR = {
  // kudüm: iki küçük bakır davul; düm pes, tek tiz, ikisi de yumuşak tokmakla
  kudum: (t, h, g) => { if (h === 'd') drum(t, { f0: 138, f1: 92, dec: 0.34, gain: 0.3 * g, nz: 0.12, nf: 700, wet: 0.4, pan: -0.06 }); else drum(t, { f0: 214, f1: 168, dec: h === 'k' ? 0.12 : 0.2, gain: (h === 'k' ? 0.06 : 0.13) * g, nz: 0.16, nf: 1100, wet: 0.4, pan: 0.12 }); },
  mehter: (t, h, g, m) => {
    if (h === 'd') { davul(t, { gain: 0.5 * g }); if (g > 0.95) { kos(t, { gain: 0.55 * g }); if (m % 2 === 0) zil(t, { gain: 0.05, dec: 1.5 }); } }
    else { tek(t, { gain: (h === 'k' ? 0.1 : 0.2) * g }); nakkare(t, { gain: 0.13 * g, pan: -0.35 }); nakkare(t + 0.09, { gain: 0.07 * g, pan: -0.25 }); }
  },
};
const TEKRAR = (...d) => d;
const PIECES = {
  sessiz: null,
  // ana sayfa: uşşak, ağır düyek; ney söyler, tanbur aynı ezgiyi altından izler
  ney: () => parcaKur({ kat: 1.15, dizi: 'ussak', usul: 'duyek', hiz: 64,
    ezgi: {
      T: '0:3 1:1 2:1 1:1 0:2 | -1:1 0:1 1:1 2:1 3:4 | 4:1 3:1 2:1 3:1 2:1 1:1 2:2 | 1:1 0:1 -1:1 0:5',
      A: '0:2 1:1 0:1 2:2 3:2 | 3:3 4:1 3:2 2:2 | 2:2 3:1 2:1 1:2 2:2 | 1:3 2:1 1:2 -1:2',
      C: '0:2 1:1 0:1 2:2 3:2 | 3:3 4:1 3:2 2:2 | 2:1 1:1 2:1 3:1 2:2 1:2 | 0:6 r:2',
      B: '4:3 5:1 4:2 3:2 | 3:1 4:1 5:1 4:1 3:4 | 6:2 5:1 4:1 5:2 4:2 | 3:3 2:1 3:4' },
    kok: { T: [0, 0], A: [0, 3, 0, 6], C: [0, 3, 0, 0], B: [0, 3, 3, 3] },
    duzen: TEKRAR({ b: 'T', cal: [['ney', 0]], taksim: true }, { b: 'A', cal: [['ney', 0]], guc: 0 }, { b: 'C', cal: [['ney', 0]], guc: .5 }, { b: 'B', cal: [['ney', 0], ['tanbur', 0]], guc: .65 }, { b: 'C', cal: [['ney', 0], ['tanbur', 0]], guc: .65 },
      { b: 'A', cal: [['tanbur', 0]], guc: .5 }, { b: 'B', cal: [['ney', 0], ['kanun', 0]], guc: .7 }, { b: 'C', cal: [['ney', 0], ['tanbur', 0]], guc: .6 }) }),
  // Girizgâh: segâh, sofyan; tanbur kendi kendine okur gibi, ney cevap verir
  girizgah: () => parcaKur({ kat: 1.3, dizi: 'segah', usul: 'sofyan', hiz: 66,
    ezgi: {
      T: '0:3 -1:1 0:4 | 1:1 2:1 3:1 2:1 2:4 | 4:3 3:1 2:1 1:1 2:2 | 1:1 0:1 -1:1 0:5',
      A: '0:2 1:1 2:1 2:4 | 2:1 3:1 4:2 3:2 2:2 | 2:2 3:1 2:1 1:2 2:2 | 1:2 0:1 1:1 0:4',
      C: '4:2 3:1 2:1 3:2 2:2 | 1:2 2:1 3:1 2:4 | 2:1 1:1 2:1 3:1 2:2 1:2 | 0:2 -1:2 0:4',
      B: '4:3 5:1 4:4 | 6:2 5:1 4:1 5:2 4:2 | 4:1 3:1 2:1 3:1 4:2 3:2 | 2:3 3:1 2:4' },
    kok: { T: [0, 0], A: [0, 2, 0, 0], C: [2, 1, 2, 0], B: [2, 2, 0, 2] },
    duzen: TEKRAR({ b: 'T', cal: [['tanbur', 0]], taksim: true }, { b: 'A', cal: [['tanbur', 0]], guc: 0 }, { b: 'C', cal: [['tanbur', 0]], guc: .45 }, { b: 'B', cal: [['ney', 0]], guc: .6 }, { b: 'C', cal: [['ney', 0], ['tanbur', 0]], guc: .65 }, { b: 'B', cal: [['ney', 0], ['kanun', 0]], guc: .65 }, { b: 'A', cal: [['tanbur', 0], ['kanun', 0]], guc: .55 }) }),
  // Haliç: rast, yürük semai; kürek gibi sallanan altılı
  halic: () => { let su; return parcaKur({ dizi: 'rast', usul: 'semai', hiz: 86, basla() { su = waterLoop(); }, dur() { su && su(); },
    ezgi: {
      T: '4:4 3:1 2:1 | 3:1 4:1 5:1 4:3 | 3:1 2:1 1:1 2:1 1:2 | 0:6',
      A: '4:2 5:1 4:2 3:1 | 2:2 3:1 4:3 | 3:2 4:1 3:2 2:1 | 1:5 r:1',
      C: '4:2 5:1 4:2 3:1 | 2:2 3:1 4:3 | 3:1 2:1 1:1 2:2 1:1 | 0:5 r:1',
      B: '7:3 6:2 5:1 | 4:2 5:1 6:3 | 5:2 6:1 5:2 4:1 | 3:3 2:3' },
    kok: { T: [0, 0], A: [0, 0, 3, 4], C: [0, 0, 4, 0], B: [0, 4, 3, 0] },
    duzen: TEKRAR({ b: 'T', cal: [['ney', 1]], taksim: true }, { b: 'A', cal: [['tanbur', 0]], guc: .5 }, { b: 'C', cal: [['tanbur', 0]], guc: .6 }, { b: 'A', cal: [['ney', 1], ['tanbur', 0]], guc: .7 }, { b: 'C', cal: [['ney', 1], ['tanbur', 0]], guc: .7 },
      { b: 'B', cal: [['kanun', 1]], guc: .8 }, { b: 'C', cal: [['kanun', 1]], guc: .8 }, { b: 'B', cal: [['ney', 1], ['kanun', 1]], guc: .9 }, { b: 'C', cal: [['ney', 1], ['tanbur', 0]], guc: .8 }) }); },
  // Saray: hüseynî, ağır düyek; tören yürüyüşü
  saray: () => parcaKur({ dizi: 'huseyni', usul: 'duyek', hiz: 68,
    ezgi: {
      T: '4:4 5:1 4:1 3:1 4:1 | 5:1 6:1 7:3 6:1 5:2 | 4:3 3:1 2:1 3:1 2:1 1:1 | 0:7 r:1',
      A: '4:3 5:1 7:2 6:2 | 5:2 6:1 5:1 4:4 | 3:2 4:1 5:1 4:2 3:2 | 2:2 3:1 2:1 1:4',
      C: '4:3 5:1 7:2 6:2 | 5:2 6:1 5:1 4:4 | 3:1 4:1 3:1 2:1 3:2 2:2 | 1:2 2:1 1:1 0:4',
      B: '0:2 1:1 2:1 3:4 | 2:1 3:1 4:2 3:2 2:2 | 4:2 5:1 6:1 7:4 | 6:2 5:1 6:1 4:4' },
    kok: { T: [0, 0], A: [0, 3, 3, 6], C: [0, 3, 3, 0], B: [0, 0, 3, 0] },
    duzen: TEKRAR({ b: 'T', cal: [['tanbur', 0]], taksim: true }, { b: 'A', cal: [['ney', 0]], guc: .55 }, { b: 'C', cal: [['ney', 0]], guc: .65 }, { b: 'B', cal: [['kanun', 1]], guc: .7 }, { b: 'C', cal: [['ney', 0], ['kanun', 1]], guc: .75 }, { b: 'B', cal: [['ney', 0], ['tanbur', 0]], guc: .7 }, { b: 'C', cal: [['ney', 0], ['kanun', 1]], guc: .8 }) }),
  // Kavram Sandığı: rast, sofyan; kanun önde, ney arkasında
  kartlar: () => parcaKur({ kat: 1.7, dizi: 'rast', usul: 'sofyan', hiz: 74,
    ezgi: {
      T: '4:3 3:1 2:3 1:1 | 2:1 3:1 4:4 5:1 4:1 | 3:1 2:1 1:1 0:1 1:2 -1:2 | 0:7 r:1',
      A: '4:2 3:1 2:1 4:2 3:2 | 2:2 1:1 0:1 2:2 1:2 | 0:1 1:1 2:1 3:1 4:2 5:2 | 4:6 r:2',
      C: '4:2 3:1 2:1 4:2 3:2 | 2:2 1:1 0:1 2:2 1:2 | 3:1 2:1 1:1 2:1 1:2 -1:2 | 0:6 r:2',
      B: '7:2 6:1 5:1 7:2 6:2 | 5:2 4:1 3:1 5:2 4:2 | 3:1 4:1 5:1 4:1 3:2 2:2 | 1:3 2:1 1:4' },
    kok: { T: [0, 0], A: [0, 2, 3, 4], C: [0, 2, 4, 0], B: [2, 5, 3, 4] },
    duzen: TEKRAR({ b: 'T', cal: [['kanun', 1]], taksim: true }, { b: 'A', cal: [['kanun', 1]], guc: 0 }, { b: 'C', cal: [['kanun', 1]], guc: .45 }, { b: 'B', cal: [['kanun', 1]], guc: .55 }, { b: 'C', cal: [['kanun', 1], ['ney', 1]], guc: .6 }, { b: 'B', cal: [['ney', 1], ['kanun', 1]], guc: .65 }, { b: 'C', cal: [['kanun', 1]], guc: .5 }) }),
  // Nakkaş Sensin ve alay: hüseynî, aksak (9/8)
  fasil: () => parcaKur({ dizi: 'huseyni', usul: 'aksak', hiz: 104,
    ezgi: {
      T: '4:4 3:1 4:1 5:3 | 6:1 5:1 4:1 3:1 4:5 | 3:1 2:1 3:1 2:1 1:2 2:3 | 1:1 0:1 -1:1 0:6',
      A: '4:2 4:1 5:1 4:2 3:3 | 2:2 3:1 4:1 3:2 2:3 | 3:2 3:1 4:1 3:2 2:3 | 1:2 2:1 1:1 0:5',
      B: '7:2 7:1 6:1 5:2 4:3 | 5:2 6:1 5:1 4:2 3:3 | 4:2 5:1 4:1 3:2 2:3 | 1:2 2:1 1:1 0:5',
      C: '0:1 1:1 2:1 3:1 4:2 4:3 | 5:1 4:1 3:1 4:1 2:2 2:3 | 3:1 2:1 1:1 2:1 3:2 2:1 1:2 | 1:2 2:1 1:1 0:5' },
    kok: { T: [0, 0], A: [0, 0, 3, 0], B: [0, 3, 0, 0], C: [0, 0, 3, 0] },
    duzen: TEKRAR({ b: 'T', cal: [['ney', 0]], taksim: true }, { b: 'A', cal: [['tanbur', 0]], guc: .7 }, { b: 'A', cal: [['tanbur', 0], ['kanun', 1]], guc: .85 }, { b: 'B', cal: [['kanun', 0], ['tanbur', 0]], guc: .9 }, { b: 'B', cal: [['ney', 0], ['kanun', 0]], guc: .9 }, { b: 'C', cal: [['tanbur', 0], ['kanun', 1]], guc: .85 }, { b: 'C', cal: [['ney', 0], ['tanbur', 0]], guc: .9 }, { b: 'A', cal: [['ney', 0], ['kanun', 0]], guc: 1 }) }),
  // Gece şenliği ve kale: hüseynî, devr-i hindî (7/8)
  gece: () => parcaKur({ kat: 1.15, dizi: 'huseyni', usul: 'hindi', hiz: 82, ek(t, k) { if (k % 23 === 11) cricket(t); },
    ezgi: {
      T: '0:2 2:1 3:1 4:3 | 5:1 4:1 3:1 4:4 | 3:1 2:1 1:1 2:2 1:2 | 0:7',
      A: '0:1 2:1 3:1 4:2 4:2 | 5:1 4:1 3:1 4:4 | 4:1 5:1 4:1 3:2 2:2 | 3:1 2:1 1:1 2:4',
      C: '0:1 2:1 3:1 4:2 4:2 | 5:1 4:1 3:1 4:4 | 4:1 3:1 2:1 3:1 2:1 1:2 | 0:6 r:1',
      B: '7:3 6:2 5:2 | 6:1 5:1 4:1 5:4 | 5:1 4:1 3:1 4:2 3:2 | 2:1 3:1 2:1 1:4' },
    kok: { T: [0, 0], A: [0, 3, 3, 0], C: [0, 3, 1, 0], B: [0, 3, 3, 1] },
    duzen: TEKRAR({ b: 'T', cal: [['ney', 0]], taksim: true }, { b: 'A', cal: [['tanbur', 0]], guc: .5 }, { b: 'C', cal: [['tanbur', 0]], guc: .65 }, { b: 'A', cal: [['kanun', 1], ['tanbur', 0]], guc: .75 }, { b: 'C', cal: [['kanun', 1], ['tanbur', 0]], guc: .8 }, { b: 'B', cal: [['ney', 1]], guc: .85 }, { b: 'C', cal: [['ney', 1], ['kanun', 1]], guc: .9 }) }),
  // Mehter: hüseynî, düyek; davul, kös, nakkare, zil ve çift zurna
  mehter: () => parcaKur({ dizi: 'huseyni', usul: 'duyek', hiz: 104, vur: 'mehter',
    ezgi: {
      A: '4:2 4:1 3:1 4:2 5:2 | 4:2 3:1 2:1 3:4 | 3:2 3:1 2:1 3:2 4:2 | 3:2 2:1 1:1 2:4',
      C: '4:2 4:1 3:1 4:2 5:2 | 4:2 3:1 2:1 3:4 | 2:2 3:1 4:1 3:2 2:2 | 1:2 2:1 1:1 0:4',
      B: '7:2 7:1 6:1 7:4 | 6:2 5:1 6:1 4:4 | 5:2 6:1 5:1 4:2 3:2 | 2:2 3:1 2:1 4:4' },
    kok: { A: [0, 3, 3, 0], C: [0, 3, 0, 0], B: [0, 0, 3, 0] },
    duzen: TEKRAR({ b: 'A', cal: [['zurna', 0]], sus: true }, { b: 'C', cal: [['zurna', 0]], sus: true }, { b: 'B', cal: [['zurna', 0]], sus: true }, { b: 'C', cal: [['zurna', 0]], sus: true }) }),
};
function cricket(t) {
  const f = rnd(4200, 4800), p = rnd(-1, 1);
  for (let k = 0; k < 3; k++) { const o = ctx.createOscillator(), g = out(musicBus, p, 0.2); o.frequency.value = f; env(g, t + k * 0.055, 0.005, 0.01, 0.035); o.connect(g); o.start(t + k * 0.055); o.stop(t + k * 0.055 + 0.05); }
}
function waterLoop() {
  const n = noise(), lp = ctx.createBiquadFilter(), g = out(musicBus, 0, 0.2), lfo = ctx.createOscillator(), lg = ctx.createGain();
  lp.type = 'lowpass'; lp.frequency.value = 520; lfo.frequency.value = 0.16; lg.gain.value = 260; lfo.connect(lg).connect(lp.frequency);
  g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 2);
  n.connect(lp).connect(g); n.start(); lfo.start();
  return () => { g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5); n.stop(ctx.currentTime + 1.6); lfo.stop(ctx.currentTime + 1.6); };
}

// ---------- Sıralayıcı ----------
let cur = null, curName = 'sessiz', timer = null, nextT = 0, stepN = 0;
function tick() {
  if (!cur || !ctx || ctx.state !== 'running') return;
  const spb = 60 / cur.bpm / 4;
  if (nextT < ctx.currentTime - 0.3) nextT = ctx.currentTime + 0.05; // sekme arkadayken birikmesin
  while (nextT < ctx.currentTime + 0.2) { try { cur.step(nextT, stepN); } catch (e) { A.hata = e.message; } nextT += spb; stepN++; }
}
A.music = name => {
  const yeni = name in PIECES ? name : 'sessiz';
  if (!ctx) { curName = yeni; return; }
  if (yeni === curName && cur) return; // aynı parça baştan başlamasın
  curName = yeni;
  const old = cur, oldBus = musicBus;
  if (old) { oldBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4); old.stop && old.stop(); setTimeout(() => oldBus.disconnect(), 2500); }
  musicBus = ctx.createGain(); musicBus.gain.value = 0.0001; musicBus.connect(master);
  musicBus.gain.setTargetAtTime(0.5, ctx.currentTime + 0.3, 0.6);
  cur = PIECES[curName] ? PIECES[curName]() : null;
  if (cur) { cur.start && cur.start(); nextT = ctx.currentTime + 0.2; stepN = 0; }
  if (!timer) timer = setInterval(tick, 50);
};
A.current = () => curName;

// ---------- Efektler ----------
function hisirti(t, { f0 = 600, f1 = 3800, dur = 0.3, gain = 0.2, pan = 0, q = 1, wet = 0.1, tip = 'bandpass' } = {}) {
  const n = noise(), bp = ctx.createBiquadFilter(), g = out(sfxBus, pan, wet);
  bp.type = tip; bp.Q.value = q; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(bp).connect(g); n.start(t); n.stop(t + dur + 0.05);
}
// içeri çeken nefes: kısılmış gürültü açılırken yükselir, altta pes bir dem kayar
function cekim(t, gain, f) {
  hisirti(t, { f0: 180, f1: 2600, dur: 0.75, gain: gain * 0.55, q: 0.9, wet: 0.5, tip: 'lowpass' });
  const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = out(sfxBus, 0, 0.6);
  o.setPeriodicWave(wave('dem', [1, 0.35, 0.12, 0.05]));
  o.frequency.setValueAtTime(f * 0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.6);
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(220, t); lp.frequency.exponentialRampToValueAtTime(1100, t + 0.62);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain * 0.5, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
  o.connect(lp).connect(g); o.start(t); o.stop(t + 1.65);
}
const SFX = {
  // tahta tık: kısa, yumuşak (tiz değil)
  tik: (t, { gain = 0.16, pan = 0 } = {}) => {
    drum(t, { f0: 900, f1: 600, dec: 0.035, gain: gain * 0.7, nz: 0.9, nf: 3000, bus: sfxBus, wet: 0.08, pan });
    pluck(t, 660 * pick([1, 1.125, 1.333]), { gain: gain * 0.45, bright: 0.6, bus: sfxBus, wet: 0.12, govde: 'kanun', pan });
  },
  zil: (t, o) => zil(t, { gain: 0.08, dec: 1.4, small: true, bus: sfxBus, ...o }),
  ding: (t, { gain = 0.22 } = {}) => { kanun(t, 587, { gain, bus: sfxBus }); kanun(t + 0.09, 880, { gain: gain * 0.8, bus: sfxBus }); zil(t + 0.05, { gain: 0.035, small: true, bus: sfxBus }); },
  cevir: (t, { pan = 0, gain = 0.22 } = {}) => {
    hisirti(t, { f0: 700, f1: 3200, dur: 0.3, gain, pan, q: 1.1 });
    drum(t + 0.27, { f0: 240, f1: 150, dec: 0.06, gain: gain * 0.45, nz: 0.6, bus: sfxBus, wet: 0.05, nf: 2500 });
  },
  sayfa: (t, { gain = 0.2, pan = 0 } = {}) => { // kâğıt hışırtısı: iki dalga + kırışma taneleri
    hisirti(t, { f0: 2400, f1: 1000, dur: 0.55, gain, pan, q: 0.7, wet: 0.12 });
    for (let k = 0; k < 7; k++) { const tt = t + 0.05 + Math.random() * 0.4; const n = noise(), hp = ctx.createBiquadFilter(), g = out(sfxBus, pan + rnd(-0.2, 0.2), 0.05); hp.type = 'bandpass'; hp.frequency.value = rnd(2500, 5000); hp.Q.value = 2; env(g, tt, 0.001, gain * 0.25, 0.02); n.connect(hp).connect(g); n.start(tt); n.stop(tt + 0.04); }
  },
  kalem: (t, { gain = 0.05 } = {}) => {
    const n = noise(), hp = ctx.createBiquadFilter(), g = out(sfxBus, rnd(-0.2, 0.2), 0);
    hp.type = 'bandpass'; hp.frequency.value = rnd(2600, 4200); hp.Q.value = 3; env(g, t, 0.002, gain, 0.03);
    n.connect(hp).connect(g); n.start(t); n.stop(t + 0.05);
  },
  fisek: (t, { pan = 0, gain = 0.2 } = {}) => { // yükselen ıslık + kuyruk + patlama
    const o = ctx.createOscillator(), g = out(sfxBus, pan, 0.3); o.type = 'triangle';
    o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(2300, t + 0.85);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain * 0.18, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g); o.start(t); o.stop(t + 0.95);
    hisirti(t, { f0: 1800, f1: 4000, dur: 0.9, gain: gain * 0.2, pan, q: 0.6, tip: 'highpass' });
    SFX.patlama(t + 0.92, { pan, gain: gain * 1.5 });
  },
  patlama: (t, { pan = 0, gain = 0.35 } = {}) => {
    drum(t, { f0: 85, f1: 32, dec: 0.9, gain, nz: 1, bus: sfxBus, pan, wet: 0.6, nf: 900 });
    for (let k = 0; k < 16; k++) { const tt = t + 0.12 + Math.random() * 1.1; const n = noise(), hp = ctx.createBiquadFilter(), g = out(sfxBus, pan + rnd(-0.4, 0.4), 0.35); hp.type = 'bandpass'; hp.frequency.value = rnd(2000, 4500); hp.Q.value = 1.5; env(g, tt, 0.001, gain * 0.18, 0.03); n.connect(hp).connect(g); n.start(tt); n.stop(tt + 0.05); }
  },
  kos: (t, o) => kos(t, { bus: sfxBus, ...o }),
  su: (t, { pan = 0, gain = 0.18 } = {}) => { // kürek suya girer: şıpırtı
    hisirti(t, { f0: 2200, f1: 350, dur: 0.6, gain, pan, q: 0.8, wet: 0.3, tip: 'lowpass' });
    for (let k = 0; k < 4; k++) { const tt = t + 0.08 + k * rnd(0.05, 0.1); const o = ctx.createOscillator(), g = out(sfxBus, pan, 0.3); o.frequency.setValueAtTime(rnd(500, 900), tt); o.frequency.exponentialRampToValueAtTime(rnd(1200, 1800), tt + 0.04); env(g, tt, 0.003, gain * 0.15, 0.05); o.connect(g); o.start(tt); o.stop(tt + 0.07); }
  },
  gecis: (t, { gain = 0.22 } = {}) => { // bölüm geçişi: yumuşak nefes + uzak zil (her seferinde kös yok)
    hisirti(t, { f0: 300, f1: 1600, dur: 0.9, gain: gain * 0.45, q: 1.4, wet: 0.6 });
    zil(t + 0.35, { gain: gain * 0.18, dec: 2, bus: sfxBus });
    drum(t + 0.3, { f0: 80, f1: 45, dec: 0.8, gain: gain * 0.5, nz: 0.1, bus: sfxBus, wet: 0.5, nf: 500 });
  },
  // ---- kapı eşiği: içeri çeken nefes + her kapının kendi sesi ----
  esik: (t, { kapi = '', gain = 0.24 } = {}) => {
    cekim(t, gain, kapi === 'gezinti' ? 55 : kapi === 'kartlar' ? 98 : 73.4);
    const v = t + 0.62; // kemerin eşiği geçildiği an
    if (kapi === 'hareketli') { // kadife perde savrulur, Haliç'e kürek iner
      hisirti(t + 0.1, { f0: 300, f1: 900, dur: 0.7, gain: gain * 0.5, q: 0.6, tip: 'lowpass', wet: 0.2 });
      SFX.su(v, { gain: gain * 0.8, pan: -0.2 }); SFX.su(v + 0.32, { gain: gain * 0.5, pan: 0.3 });
      zil(v + 0.05, { gain: gain * 0.12, dec: 2.2, bus: sfxBus });
    } else if (kapi === 'sahneler') { // kitap açılır, ney rast perdesinden üfler
      SFX.sayfa(t + 0.35, { gain: gain * 0.9 });
      ney(v, oct(RAST, 4), 1.4, { gain: gain * 0.5, bus: sfxBus });
    } else if (kapi === 'kartlar') { // varak tozu: kanunda segâh inişi
      [11, 10, 9, 7, 6, 4].forEach((d, k) => kanun(v - 0.2 + k * 0.075, oct(SEGAH, d), { gain: gain * (0.55 - k * 0.05), bus: sfxBus, pan: (k % 2 ? 0.35 : -0.35) }));
      zil(v + 0.25, { gain: gain * 0.1, dec: 2.4, small: true, bus: sfxBus });
    } else if (kapi === 'mazmun') { // mürekkep damlası düşer, ney hicazda iner
      const o = ctx.createOscillator(), g = out(sfxBus, 0, 0.5); o.type = 'sine';
      o.frequency.setValueAtTime(1400, v); o.frequency.exponentialRampToValueAtTime(380, v + 0.12);
      env(g, v, 0.003, gain * 0.5, 0.18); o.connect(g); o.start(v); o.stop(v + 0.3);
      ney(v + 0.15, oct(HICAZ, 4), 1.5, { gain: gain * 0.45, bus: sfxBus });
    } else if (kapi === 'atolye') { // kalem kâğıtta, ud rast dizisinde çıkar
      for (let k = 0; k < 9; k++) SFX.kalem(t + 0.2 + k * 0.05, { gain: 0.05 });
      [0, 2, 4].forEach((d, k) => pluck(v + k * 0.12, oct(RAST, d + 7), { gain: gain * 0.6, bus: sfxBus, bright: 0.45 }));
    } else if (kapi === 'gezinti') { // gece meydanında kös, uzakta fişek
      kos(v, { bus: sfxBus, gain: gain * 1.4 });
      SFX.fisek(v + 0.2, { pan: 0.45, gain: gain * 0.5 });
    } else zil(v, { gain: gain * 0.15, dec: 2, bus: sfxBus });
  },
  // ---- karakterler (6. bölüm) ----
  davul: (t, { pan = 0, gain = 0.4 } = {}) => { davul(t, { bus: sfxBus, pan, gain }); davul(t + 0.32, { bus: sfxBus, pan, gain: gain * 0.6 }); tek(t + 0.48, { bus: sfxBus, pan, gain: gain * 0.4 }); davul(t + 0.64, { bus: sfxBus, pan, gain }); },
  nakkare: (t, { pan = 0, gain = 0.3 } = {}) => { for (let k = 0; k < 6; k++) nakkare(t + k * 0.11, { bus: sfxBus, pan: pan + (k % 2 ? 0.1 : -0.1), gain: gain * (k % 2 ? 0.6 : 1) }); },
  zurna: (t, { pan = 0, gain = 0.08 } = {}) => { [4, 5, 4, 3, 4].forEach((d, k) => zurna(t + k * 0.22, oct(HICAZ, d + 7), 0.24, { bus: sfxBus, pan, gain })); },
  cingene: (t, { pan = 0, gain = 0.06 } = {}) => { for (let k = 0; k < 8; k++) zil(t + k * 0.14, { gain: gain * (k % 2 ? 0.6 : 1), dec: 0.25, small: true, bus: sfxBus, pan }); def(t, { bus: sfxBus, pan, gain: 0.2 }); def(t + 0.56, { bus: sfxBus, pan, gain: 0.2 }); },
  alkis: (t, { pan = 0, gain = 0.16 } = {}) => {
    for (let k = 0; k < 22; k++) { const tt = t + Math.random() * 1.3; const n = noise(), bp = ctx.createBiquadFilter(), g = out(sfxBus, pan + rnd(-0.5, 0.5), 0.3); bp.type = 'bandpass'; bp.frequency.value = rnd(900, 2200); bp.Q.value = 1.2; env(g, tt, 0.001, gain * rnd(0.4, 1), 0.04); n.connect(bp).connect(g); n.start(tt); n.stop(tt + 0.06); }
  },
  fil: (t, { pan = 0, gain = 0.12 } = {}) => { // fil boru sesi: kayan, genizden
    const o = ctx.createOscillator(), g = out(sfxBus, pan, 0.4); o.setPeriodicWave(wave('zurna', [1, 0.8, 0.7, 0.55, 0.42, 0.3, 0.22, 0.15, 0.1, 0.06]));
    o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.25); o.frequency.setValueAtTime(520, t + 0.6); o.frequency.exponentialRampToValueAtTime(380, t + 1.1);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 900; f1.Q.value = 1.2;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 18; lg.gain.value = 14; lfo.connect(lg).connect(o.frequency);
    o.connect(f1).connect(g); env(g, t, 0.08, gain, 1.1); [o, lfo].forEach(n => n.start(t)); bitir([o, lfo], t + 1.3);
  },
  savrul: (t, { pan = 0, gain = 0.18 } = {}) => hisirti(t, { f0: 400, f1: 2400, dur: 0.45, gain, pan, q: 1.6, wet: 0.2 }),
  ates: (t, { pan = 0, gain = 0.2 } = {}) => {
    hisirti(t, { f0: 500, f1: 1500, dur: 1.2, gain: gain * 0.5, pan, q: 0.5, tip: 'lowpass', wet: 0.2 });
    for (let k = 0; k < 14; k++) { const tt = t + Math.random() * 1.1; const n = noise(), hp = ctx.createBiquadFilter(), g = out(sfxBus, pan, 0.1); hp.type = 'highpass'; hp.frequency.value = 2200; env(g, tt, 0.001, gain * rnd(0.2, 0.6), 0.015); n.connect(hp).connect(g); n.start(tt); n.stop(tt + 0.03); }
  },
  // ney perdesi (rast dizisi): d derece, sure saniye
  neyses: (t, { d = 0, gain = 0.15, sure = 0.75, pan = 0 } = {}) => ney(t, oct(RAST, d + 7), sure, { gain, pan, bus: sfxBus }),
  selam: (t, { pan = 0, gain = 0.16 } = {}) => { kanun(t, oct(RAST, 7), { gain, bus: sfxBus, pan }); kanun(t + 0.12, oct(RAST, 9), { gain: gain * 0.8, bus: sfxBus, pan }); kanun(t + 0.24, oct(RAST, 11), { gain: gain * 0.7, bus: sfxBus, pan }); },
};
let lastKalem = 0;
const sonCalma = {};
A.sfx = (name, o = {}) => {
  if (!ctx || muted || !SFX[name] || ctx.state !== 'running') return;
  if (name === 'kalem') { if (ctx.currentTime - lastKalem < 0.045) return; lastKalem = ctx.currentTime; }
  // aynı sesin üst üste yığılmasını önle
  if (name !== 'kalem' && name !== 'tik' && sonCalma[name] && ctx.currentTime - sonCalma[name] < 0.06) return;
  sonCalma[name] = ctx.currentTime;
  try { SFX[name](ctx.currentTime + 0.01, o); } catch (e) { A.hata = name + ': ' + e.message; }
};
A.unlock = () => {
  init(); if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  if (!cur && curName !== 'sessiz') { const n = curName; curName = 'sessiz'; A.music(n); }
};
Object.defineProperty(A, 'muted', { get: () => muted });
A.setMuted = m => {
  muted = !!m; try { localStorage.setItem('ni-sessiz', muted ? '1' : '0'); } catch (e) {}
  if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.15);
  A.onchange && A.onchange(muted);
};
A.ctx = () => ctx;
// yalnızca denemede: parçayı hoparlörsüz işleyip ses örneklerini verir (canlı çalma bozulmaz)
A._ciz = async (ad, sn = 30, sr = 44100) => {
  const eski = [ctx, master, musicBus, sfxBus, verb, comp, noiseBuf, muted], c = new OfflineAudioContext(2, sr * sn, sr);
  muted = false; hatKur(c); const p = PIECES[ad](), adim = 60 / p.bpm / 4;
  for (let n = 0, t = 0.05; t < sn - 0.1; n++, t += adim) p.step(t, n);
  [ctx, master, musicBus, sfxBus, verb, comp, noiseBuf, muted] = eski; for (const k in waves) delete waves[k];
  return { ses: await c.startRendering(), bpm: p.bpm, olcu: p.olcu, uzun: p.uzun };
};
window.NI = window.NI || {}; window.NI.audio = A;
A._oku = oku; A._USUL = USUL;
export default A;
