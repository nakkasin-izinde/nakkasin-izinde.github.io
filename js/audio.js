// Nakkaşın İzinde — ses motoru. Tüm müzik ve efektler Web Audio ile burada sentezlenir;
// hiçbir ses dosyası kullanılmaz (telif sorunu yok). Ezgiler bu proje için yazıldı (makam dizileri üzerine).
// Kullanım:
//   import audio from './audio.js'  (ya da window.NI.audio)
//   audio.unlock()            -> ilk tıklamada çağır (tarayıcı kuralı)
//   audio.music('mehter')     -> 'ney' 'mehter' 'fasil' 'gece' 'halic' 'kartlar' 'saray' 'sessiz'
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
  ctx = new AC({ latencyHint: 'interactive' });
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
function pluck(t, f, { gain = 0.3, pan = 0, bright = 0.5, bus = musicBus, wet = 0.32, govde = 'ud' } = {}) {
  const s = ctx.createBufferSource(); s.buffer = pluckBuffer(f, bright);
  const g = out(bus, pan, wet); g.gain.value = gain;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800 + bright * 4200; lp.Q.value = 0.5;
  if (govde === 'ud') {
    const b1 = ctx.createBiquadFilter(); b1.type = 'peaking'; b1.frequency.value = 140; b1.Q.value = 1.4; b1.gain.value = 5;
    const b2 = ctx.createBiquadFilter(); b2.type = 'peaking'; b2.frequency.value = 520; b2.Q.value = 1.6; b2.gain.value = 3;
    s.connect(b1).connect(b2).connect(lp).connect(g);
  } else s.connect(lp).connect(g);
  s.start(t); s.stop(t + 2.4);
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

// Ezgi cümleleri: [derece, süre(adım)] — seyre uygun: durağın çevresinde başlar, yükselir, durağa iner.
// Cümleler sırayla ve arada küçük değişiklikle çalınır; rastgele yürüyüş yok.
function cumleler(list) {
  let ci = 0, ni = 0, kalan = 0, tur = 0;
  return () => { // her adımda çağrılır; yeni nota başlıyorsa [derece, süre] döner
    if (kalan > 1) { kalan--; return null; }
    const c = list[ci]; const [d, s] = c[ni];
    ni++; if (ni >= c.length) { ni = 0; ci = (ci + 1) % list.length; if (ci === 0) tur++; }
    kalan = s; return [d + (tur % 2 && d >= 0 && d < 3 && Math.random() < 0.2 ? 1 : 0), s];
  };
}
const NEY_HICAZ = [
  [[3, 6], [4, 3], [3, 3], [2, 4], [1, 4], [2, 8], [-1, 4]],
  [[0, 4], [1, 2], [2, 2], [3, 4], [4, 6], [5, 2], [4, 4], [3, 8], [-1, 4]],
  [[4, 4], [5, 2], [6, 2], [7, 8], [6, 3], [5, 3], [4, 6], [-1, 4]],
  [[5, 3], [4, 3], [3, 3], [2, 3], [1, 4], [2, 2], [1, 2], [0, 12], [-1, 8]],
];
const MEHTER_HICAZ = [ // yürüyüş: dört ölçülük cümleler (8'lik adımlar)
  [[4, 2], [4, 1], [5, 1], [4, 2], [3, 2], [2, 2], [3, 2], [4, 4]],
  [[5, 2], [6, 1], [5, 1], [4, 2], [3, 2], [2, 2], [1, 2], [2, 4]],
  [[4, 2], [4, 1], [5, 1], [6, 2], [7, 2], [6, 2], [5, 2], [4, 4]],
  [[3, 2], [4, 1], [3, 1], [2, 2], [1, 2], [2, 1], [1, 1], [0, 2], [0, 4]],
];
const UD_RAST = [
  [[0, 2], [1, 1], [2, 1], [3, 2], [4, 2], [3, 1], [2, 1], [1, 2], [2, 4]],
  [[4, 2], [5, 1], [4, 1], [3, 2], [2, 2], [3, 1], [4, 1], [3, 2], [2, 4]],
  [[4, 1], [5, 1], [6, 1], [7, 1], [6, 2], [5, 2], [4, 2], [3, 2], [4, 4]],
  [[3, 2], [2, 1], [1, 1], [2, 2], [1, 1], [0, 1], [-1, 2], [0, 6]],
];
const KANUN_SEGAH = [
  [[2, 1], [4, 1], [7, 1], [4, 1], [2, 2], [3, 1], [2, 1], [1, 4]],
  [[4, 1], [5, 1], [7, 1], [9, 1], [7, 2], [5, 1], [4, 1], [2, 4]],
  [[0, 1], [2, 1], [4, 1], [5, 1], [4, 2], [3, 2], [2, 6]],
];
const SAZ_SEGAH = [
  [[2, 3], [3, 1], [2, 2], [1, 2], [2, 4], [-1, 4]],
  [[4, 3], [5, 1], [4, 2], [3, 2], [2, 4], [-1, 4]],
  [[2, 2], [4, 2], [5, 2], [4, 2], [3, 2], [2, 2], [1, 4], [-1, 4]],
];

// ---------- Parçalar ----------
// Her parça: step(t, n) -> n. adımı t zamanında çalar. bpm ve adım uzunluğu (16'lık).
const PIECES = {
  sessiz: null,
  ney: () => { // ney taksimi (hicaz) + hafif dem
    const z = cumleler(NEY_HICAZ); const spb = 60 / 58 / 4;
    return { bpm: 58, step(t, n) {
      if (n % 32 === 0) ney(t, D / 2, 8.4, { gain: 0.035, kayma: false });
      if (n % 2) return;
      const r = z(); if (!r) return; const [d, s] = r; if (d < 0) return;
      ney(t, oct(HICAZ, d + 3), s * 2 * spb * 1.05, { gain: 0.13 });
    } };
  },
  mehter: () => { // mehter yürüyüşü: kös, davul, nakkare, zil, zurna (hicaz)
    const z = cumleler(MEHTER_HICAZ); const spb = 60 / 96 / 4;
    return { bpm: 96, step(t, n) {
      const s = n % 16;
      if (s === 0) { kos(t, { gain: 0.6 }); zil(t, { gain: 0.05, dec: 1.4 }); }
      if (s === 0 || s === 8) davul(t);
      if (s === 6 || s === 14) davul(t, { gain: 0.32 });
      if (s === 4 || s === 12) tek(t);
      if (s % 2 === 1) nakkare(t, { pan: -0.35 });
      if (s % 2 === 0) { const r = z(); if (r) { const [d, u] = r; zurna(t, oct(HICAZ, d + 7), u * 2 * spb * 0.92); zurna(t, oct(HICAZ, d + 7) * 1.003, u * 2 * spb * 0.92, { gain: 0.035, pan: -0.3 }); } }
    } };
  },
  fasil: () => { // ud + kanun + def, sofyan usulü (rast)
    const z = cumleler(UD_RAST), k = cumleler(KANUN_SEGAH.map(c => c.map(([d, s]) => [d + 1, s])));
    return { bpm: 100, step(t, n) {
      const s = n % 8;
      if (s === 0) def(t);
      if (s === 4 || s === 6) tek(t, { gain: 0.12 });
      if (s % 2 === 0) { const r = z(); if (r) pluck(t, oct(RAST, r[0] + 7), { gain: 0.3, bright: 0.35, pan: -0.25 }); }
      if (n % 16 === 0) pluck(t, RAST[0] / 2, { gain: 0.22, bright: 0.2 });
      if (n % 32 >= 16 && s % 2 === 1) { const r = k(); if (r) kanun(t, oct(RAST, r[0] + 7) * 2, { gain: 0.09, pan: 0.4 }); }
    } };
  },
  gece: () => { // gece şenliği: dem, uzak davul (aksak 9/8), kanun, cırcır böceği
    const z = cumleler(SAZ_SEGAH); const aksak = [0, 4, 6, 10, 14];
    return { bpm: 84, step(t, n) {
      const s = n % 18;
      if (s === 0 && n % 36 === 0) ney(t, SEGAH[0] / 2, 9, { gain: 0.03, kayma: false });
      if (aksak.includes(s)) drum(t, { f0: 90, f1: 52, dec: 0.5, gain: s === 0 ? 0.24 : 0.12, nz: 0.18, wet: 0.6, pan: 0.45, nf: 900 });
      if (s % 2 === 0) { const r = z(); if (r && r[0] >= 0) kanun(t, oct(SEGAH, r[0] + 7), { gain: 0.12, pan: -0.35, wet: 0.55 }); }
      if (Math.random() < 0.04) cricket(t);
    } };
  },
  halic: () => { // Haliç: su sesi + ağır ud (rast) + kürek vuruşu
    const z = cumleler(UD_RAST); let water;
    return { bpm: 68, start() { water = waterLoop(); }, stop() { water && water(); }, step(t, n) {
      if (n % 4 === 0) { const r = z(); if (r && r[0] >= 0) pluck(t, oct(RAST, r[0] + 7), { gain: 0.28, bright: 0.3 }); }
      if (n % 16 === 8) drum(t, { f0: 170, f1: 120, dec: 0.15, gain: 0.08, nz: 0.6, pan: 0.6, nf: 1400 });
      if (n % 64 === 0) ney(t, RAST[4], 4, { gain: 0.045 });
    } };
  },
  kartlar: () => { // kanun cümleleri (segâh) — kavram kartları için sakin
    const z = cumleler(KANUN_SEGAH);
    return { bpm: 72, step(t, n) {
      if (n % 2 === 0) { const r = z(); if (r && r[0] >= 0) kanun(t, oct(SEGAH, r[0] + 7), { gain: 0.13, pan: Math.sin(n / 7) * 0.4, wet: 0.5 }); }
      if (n % 16 === 0) pluck(t, SEGAH[0], { gain: 0.18, bright: 0.25 });
    } };
  },
  saray: () => { // saray: ney + kanun, ağır (hicaz)
    const z = cumleler(NEY_HICAZ), k = cumleler(KANUN_SEGAH); const spb = 60 / 64 / 4;
    return { bpm: 64, step(t, n) {
      if (n % 2 === 0) { const r = z(); if (r && r[0] >= 0) ney(t, oct(HICAZ, r[0] + 3), r[1] * 2 * spb, { gain: 0.1 }); }
      if (n % 4 === 2) { const r = k(); if (r && r[0] >= 0) kanun(t, oct(HICAZ, r[0] + 7), { gain: 0.07, pan: 0.3 }); }
      if (n % 12 === 0) drum(t, { f0: 100, f1: 60, dec: 0.4, gain: 0.14, nz: 0.2, nf: 900 });
    } };
  },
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
window.NI = window.NI || {}; window.NI.audio = A;
export default A;
