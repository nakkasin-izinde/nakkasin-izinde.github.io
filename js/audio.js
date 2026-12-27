// Nakkaşın İzinde — ses motoru. Bütün müzikler kayıttır; efektler ve ortam sesleri Web Audio ile burada üretilir.
// Bölümlerin müziği orkestradır (DONGU tablosu, assets/orkestra-*.m4a): öğretmenimizin saz kayıtları + kodla üretilen eşlik; dikişsiz döner.
// Canlı Nakış videolarında aynı kayıtların yalın hâli çalar (assets/saz-*.m4a), üstüne anlatıcı konuşur (assets/ses/*.m4a).
// Her bölümün müziğinin altında kendi ortam sesi vardır (ORTAM tablosu). Kaynak ve lisanslar: index.html, Hakkımızda.
// Kullanım:
//   import audio from './audio.js'  (ya da window.NI.audio)
//   audio.unlock()            -> ilk tıklamada çağır (tarayıcı kuralı)
//   audio.music('mehter')     -> PIECES tablosundaki adlar
//   audio.anlat('halic',[bas,bit]) / audio.sus()  -> anlatıcı; konuşurken müzik kısılır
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
// Müzik: gerçek kayıtlar (kaynak ve lisanslar index.html'deki müzik notunda). Dosya yalnızca o parça çalınacağı zaman iner.
const KAYIT = { mesk: ['mesk-ayangil', .56], girizgah: ['ney-taksim', .7], gece: ['tanbur-sufi', .72], kanun: ['kanun-ayangil', .68], halic: ['kanun-kisa', .66], plak: ['plak-huseyni', .62] };
// iki çalar dönüşümlü kullanılır: biri kısılırken öteki açılır. İkisi de ilk dokunuşta açılır (iPhone sonradan açılanı çaldırmaz).
const calar = [];
let sira = 0, calan = null;
const BOS = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
function calarKur() {
  while (calar.length < 2) { const e = new Audio(); e.loop = true; e.preload = 'auto'; e.src = BOS; calar.push({ e, src: ctx.createMediaElementSource(e), no: 0 }); const p = e.play(); p && p.catch(() => {}); }
}
function calarOynat() { if (calan && !muted && !document.hidden) { const p = calan.e.play(); p && p.catch(() => {}); } }
function kayitKur(ad, ek) {
  const [dosya, guc] = KAYIT[ad]; let c = null, g = null, no = 0, ekDur = null;
  return { bpm: 60, step() {}, start() {
    calarKur(); c = calar[sira = 1 - sira]; no = ++c.no; calan = c;
    try { c.src.disconnect(); } catch (e) {}
    g = ctx.createGain(); g.gain.value = guc; c.src.connect(g).connect(musicBus);
    c.e.src = 'assets/' + dosya + '.m4a'; calarOynat(); ekDur = ek && ek();
  }, stop() {
    ekDur && ekDur(); if (calan === c) calan = null;
    setTimeout(() => { if (c.no === no) { c.e.pause(); try { c.src.disconnect(); } catch (e) {} } }, 1600);
  } };
}
// Dikişsiz dönen kayıtlar: [dosya, döngü süresi (sn), güç]. Dosyanın başında ve sonunda döngünün yarım saniyelik devamı var; başa dönüş boşluksuz.
// Parça bırakıldığı yerden sürer, her girişte aynı ölçüden başlamaz.
const DONGU = {
  giris: ['orkestra-giris', 92.48, .42], rehber: ['orkestra-rehber', 103.04, .3], minyatur: ['orkestra-minyatur', 87.36, .38], kart: ['orkestra-kart', 73.728, .38], mehter: ['orkestra-nakkas', 46.93333, .42],
  's-kale': ['saz-agir', 117.1, .62], 's-halic': ['saz-akici', 97.67, .62], 's-fil': ['saz-canli', 81.01, .62], 's-mehter': ['saz-oynak', 51.63, .66], 's-merdiven': ['saz-giris', 100.14, .62],
};
const PAY = .5, kaldigi = {};
let tampon = { ad: '', soz: null };
function donguYukle(ad) {
  if (tampon.ad === ad && tampon.soz) return tampon.soz;
  const soz = fetch('assets/' + DONGU[ad][0] + '.m4a?k=3').then(r => { if (!r.ok) throw new Error(ad + ' ' + r.status); return r.arrayBuffer(); }).then(v => new Promise((ok, hata) => {
    let c = ctx; try { c = new OfflineAudioContext(2, 1, 32000); } catch (e) {} // 32 kHz: bellek üçte bir azalır
    const p = c.decodeAudioData(v, ok, hata); p && p.catch && p.catch(hata);
  }));
  tampon = { ad, soz }; soz.catch(() => { if (tampon.soz === soz) tampon = { ad: '', soz: null }; });
  return soz;
}
function donguKur(ad, ek) {
  const [, sure, guc] = DONGU[ad]; let s = null, g = null, bitti = false, t0 = 0, bas = 0, ekDur = null;
  return { bpm: 60, step() {}, start() {
    const yol = musicBus; ekDur = ek && ek();
    donguYukle(ad).then(b => {
      if (bitti) return;
      g = ctx.createGain(); g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.setTargetAtTime(guc, ctx.currentTime, 0.35); g.connect(yol);
      s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = PAY; s.loopEnd = PAY + sure; s.connect(g);
      bas = kaldigi[ad] || 0; t0 = ctx.currentTime; s.start(0, PAY + bas); A.calan = () => s && { ad, konum: (bas + ctx.currentTime - t0) % sure };
    }).catch(e => { A.hata = 'müzik: ' + e.message; });
  }, stop() {
    bitti = true; ekDur && ekDur(); if (!s) return;
    kaldigi[ad] = (bas + ctx.currentTime - t0) % sure; s.stop(ctx.currentTime + 1.8);
  } };
}
// giriş müziği ilk dokunuşta hazır olsun diye önceden iner (veri tasarrufunda inmez)
addEventListener('load', () => { if (!(navigator.connection && navigator.connection.saveData) && !/nakis-rehberi/.test(location.pathname)) setTimeout(() => fetch('assets/orkestra-giris.m4a?k=3').then(r => r.arrayBuffer()).catch(() => {}), 1500); });
// sekme arkaya alınınca müzik susar, dönünce kaldığı yerden sürer; bir engel çıkarsa ilk dokunuşta yeniden dener
document.addEventListener('visibilitychange', () => { if (document.hidden) { calar.forEach(c => c.e.pause()); ctx && ctx.suspend(); } else { ctx && ctx.resume(); calarOynat(); } });
document.addEventListener('pointerup', () => { if (ctx && ctx.state !== 'running') ctx.resume(); if (calan && calan.e.paused) calarOynat(); }, { passive: true });
const ESAS = { saray: 'girizgah', ney: 'girizgah', kartlar: 'kanun', fasil: 'plak', 'o-nakkas': 'mehter' }; // eski adlar
const PIECES = {
  sessiz: null,
  'o-giris': () => donguKur('giris', () => ortam('avlu')),
  'o-girizgah': () => donguKur('giris', () => ortam('kitaplik')),
  'o-rehber': () => donguKur('rehber', () => ortam('bahce')),
  'o-kart': () => donguKur('kart', () => ortam('sandik')),
  'o-minyatur': () => donguKur('minyatur', () => ortam('atolye')),
  // 3B oyunun dünyaları: her sayfa ayrı bir yer
  'd-halic': () => donguKur('minyatur', () => ortam('deniz')),
  'd-fil': () => donguKur('kart', () => ortam('alay')),
  'd-merdiven': () => donguKur('giris', () => ortam('saray')),
  'd-kale': () => donguKur('rehber', () => ortam('ates')),
  // Canlı Nakış: yalın saz
  's-halic': () => donguKur('s-halic', () => ortam('deniz')),
  's-kale': () => donguKur('s-kale', () => ortam('ates')),
  's-fil': () => donguKur('s-fil', () => ortam('ates')),
  's-mehter': () => donguKur('s-mehter', () => ortam('deniz')),
  's-merdiven': () => donguKur('s-merdiven', () => ortam('saray')),
  mehter: () => donguKur('mehter'),
  mesk: () => kayitKur('mesk'),
  girizgah: () => kayitKur('girizgah'),
  gece: () => kayitKur('gece'),
  kanun: () => kayitKur('kanun'),
  halic: () => kayitKur('halic', () => ortam('deniz')),
  plak: () => kayitKur('plak'),
};
// ---------- Ortam sesleri: müziğin altında, bulunulan yeri duyuran çok kısık katman ----------
// kat: sürekli akan süzülmüş gürültü [süzgeç, frekans, salınım, güç, salınım hızı]; an: ara sıra duyulan küçük ses, [en az, en çok] saniyede bir
const ORTAM = {
  avlu: { kat: [['lowpass', 340, 160, .03, .07]], an: [[7, 16, (t, p) => kus(t, p, .02)]] },
  kitaplik: { kat: [['lowpass', 210, 60, .022, .05]], an: [[6, 13, (t, p) => hisirti(t, { f0: 900, f1: 3000, dur: .32, gain: .03, pan: p, q: .8, wet: .35 })], [3, 8, (t, p) => cizik(t, p)]] },
  bahce: { kat: [['bandpass', 620, 260, .026, .09]], an: [[4, 10, (t, p) => kus(t, p, .026)]] },
  sandik: { kat: [['lowpass', 180, 50, .024, .05]], an: [[5, 12, (t, p) => zil(t, { gain: .012, dec: 2.6, small: true, bus: sfxBus, pan: p })]] },
  atolye: { kat: [['lowpass', 260, 90, .02, .06]], an: [[2, 5, (t, p) => cizik(t, p)], [9, 18, (t, p) => kus(t, p, .016)]] },
  deniz: { kat: [['lowpass', 520, 260, .075, .16], ['bandpass', 900, 300, .018, .11]], an: [[6, 14, (t, p) => SFX.su(t, { pan: p, gain: .05 })], [9, 20, (t, p) => marti(t, p)]] },
  alay: { kat: [['bandpass', 420, 120, .05, .5], ['bandpass', 760, 160, .02, .8]], an: [[8, 17, (t, p) => def(t, { bus: sfxBus, pan: p, gain: .05 })]] },
  saray: { kat: [['bandpass', 480, 120, .036, .42]], an: [[5, 12, (t, p) => { for (let k = 0; k < 4; k++) zil(t + k * rnd(.05, .12), { gain: .012, dec: .5, small: true, bus: sfxBus, pan: p }); }]] },
  ates: { kat: [['lowpass', 420, 180, .05, .9]], an: [[.25, .9, (t, p) => citir(t, p)], [1.2, 2.6, (t, p) => cirpi(t, p)]] },
};
function kus(t, pan, gain) { const n = 2 + Math.floor(Math.random() * 3), f = rnd(2100, 2900); for (let k = 0; k < n; k++) { const o = ctx.createOscillator(), g = out(sfxBus, pan, .5), tt = t + k * rnd(.12, .2); o.frequency.setValueAtTime(f * rnd(.95, 1.05), tt); o.frequency.exponentialRampToValueAtTime(f * rnd(1.12, 1.3), tt + .07); env(g, tt, .012, gain, .06); o.connect(g); o.start(tt); o.stop(tt + .12); } }
function marti(t, pan) { for (let k = 0; k < 2; k++) { const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = out(sfxBus, pan, .7), tt = t + k * .42; o.type = 'triangle'; lp.type = 'lowpass'; lp.frequency.value = 2400; o.frequency.setValueAtTime(900, tt); o.frequency.exponentialRampToValueAtTime(1350, tt + .1); o.frequency.exponentialRampToValueAtTime(780, tt + .34); env(g, tt, .04, .012, .28); o.connect(lp).connect(g); o.start(tt); o.stop(tt + .4); } }
function cizik(t, pan) { for (let k = 0; k < 5; k++) hisirti(t + k * rnd(.07, .12), { f0: 2400, f1: 4200, dur: .07, gain: .014, pan, q: 1.6, wet: .1 }); }
function citir(t, pan) { const n = noise(), hp = ctx.createBiquadFilter(), g = out(sfxBus, pan, .1); hp.type = 'highpass'; hp.frequency.value = 1900; env(g, t, .001, rnd(.012, .04), .014); n.connect(hp).connect(g); n.start(t); n.stop(t + .03); }
function cirpi(t, pan) { for (let k = 0; k < 3; k++) { const o = ctx.createOscillator(), g = out(sfxBus, pan, .2), tt = t + k * .055; o.frequency.value = 4300; env(g, tt, .006, .006, .03); o.connect(g); o.start(tt); o.stop(tt + .05); } } // cırcır böceği
function ortam(ad) {
  const O = ORTAM[ad], yol = ctx.createGain(), dur = [], saatler = []; let bitti = false;
  yol.gain.setValueAtTime(.0001, ctx.currentTime); yol.gain.setTargetAtTime(1, ctx.currentTime + .4, 1.2); yol.connect(master);
  O.kat.forEach(([tip, f, sal, guc, hiz]) => {
    const n = noise(), b = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), ag = ctx.createGain();
    b.type = tip; b.frequency.value = f; b.Q.value = tip === 'bandpass' ? .7 : .3; l.frequency.value = hiz; lg.gain.value = sal * .6; ag.gain.value = guc * .35; g.gain.value = guc;
    l.connect(lg).connect(b.frequency); l.connect(ag).connect(g.gain); n.connect(b).connect(g).connect(yol); n.start(); l.start(); dur.push(n, l);
  });
  O.an.forEach(([a, b, f], i) => { const kur = () => { saatler[i] = setTimeout(() => { if (bitti) return; if (!muted && ctx.state === 'running' && !document.hidden) try { f(ctx.currentTime + .02, rnd(-.7, .7)); } catch (e) {} kur(); }, rnd(a, b) * 1000); }; kur(); });
  return () => { bitti = true; saatler.forEach(clearTimeout); yol.gain.cancelScheduledValues(ctx.currentTime); yol.gain.setTargetAtTime(.0001, ctx.currentTime, .4); dur.forEach(n => { try { n.stop(ctx.currentTime + 2.4); } catch (e) {} }); setTimeout(() => yol.disconnect(), 2600); };
}

// ---------- Anlatıcı: kayıt cümle cümle çalınır, konuşurken müzik kısılır ----------
const anlatim = {}; let konusma = null;
function anlatimYukle(ad) {
  return anlatim[ad] || (anlatim[ad] = fetch('assets/ses/' + ad + '.m4a').then(r => { if (!r.ok) throw new Error(ad + ' ' + r.status); return r.arrayBuffer(); }).then(v => new Promise((ok, hata) => { const p = ctx.decodeAudioData(v, ok, hata); p && p.catch && p.catch(hata); })).catch(e => { delete anlatim[ad]; throw e; }));
}
const kis = v => { if (musicBus && ctx) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(v, ctx.currentTime, v < .4 ? .12 : .5); } };
A.anlatHazirla = ad => { if (ctx) anlatimYukle(ad).catch(() => {}); };
A.anlat = (ad, [bas, bit]) => {
  if (!ctx || muted) return; A.sus(true);
  const is = konusma = { ad, bas, s: null };
  anlatimYukle(ad).then(b => {
    if (konusma !== is) return;
    const s = is.s = ctx.createBufferSource(), g = is.g = ctx.createGain(); s.buffer = b; g.gain.value = 1.15; s.connect(g).connect(master); s.start(ctx.currentTime + .05, bas, bit - bas);
    kis(.2); s.onended = () => { if (konusma === is) { konusma = null; kis(.5); } };
  }).catch(() => { if (konusma === is) konusma = null; });
};
A.sus = surer => { const k = konusma; konusma = null; if (!k) return; if (k.s) { k.g.gain.setTargetAtTime(.0001, ctx.currentTime, .04); try { k.s.stop(ctx.currentTime + .2); } catch (e) {} } if (!surer) kis(.5); };
A.konusuyor = () => !!konusma;

// ---------- Sıralayıcı ----------
let cur = null, curName = 'sessiz', timer = null, nextT = 0, stepN = 0;
function tick() {
  if (!cur || !ctx || ctx.state !== 'running') return;
  const spb = 60 / cur.bpm / 4;
  if (nextT < ctx.currentTime - 0.3) nextT = ctx.currentTime + 0.05; // sekme arkadayken birikmesin
  while (nextT < ctx.currentTime + 0.2) { try { cur.step(nextT, stepN); } catch (e) { A.hata = e.message; } nextT += spb; stepN++; }
}
A.music = name => {
  name = ESAS[name] || name;
  const yeni = name in PIECES ? name : 'sessiz';
  if (!ctx) { curName = yeni; return; }
  if (yeni === curName && cur) return; // aynı parça baştan başlamasın
  curName = yeni;
  const old = cur, oldBus = musicBus;
  if (old) { oldBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.24); old.stop && old.stop(); setTimeout(() => oldBus.disconnect(), 2500); }
  musicBus = ctx.createGain(); musicBus.gain.value = 0.0001; musicBus.connect(master);
  musicBus.gain.setTargetAtTime(konusma ? 0.2 : 0.5, ctx.currentTime + 0.6, 0.5);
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
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iPhone sessiz tuşundayken de çalsın
  if (ctx.state === 'suspended') ctx.resume();
  calarKur();
  if (!cur && curName !== 'sessiz') { const n = curName; curName = 'sessiz'; A.music(n); }
};
Object.defineProperty(A, 'muted', { get: () => muted });
A.setMuted = m => {
  muted = !!m; try { localStorage.setItem('ni-sessiz', muted ? '1' : '0'); } catch (e) {}
  if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.15);
  if (muted) A.sus();
  if (muted) setTimeout(() => { if (muted) calar.forEach(c => c.e.pause()); }, 700); else calarOynat();
  A.onchange && A.onchange(muted);
};
A.ctx = () => ctx;
window.NI = window.NI || {}; window.NI.audio = A;
export default A;
