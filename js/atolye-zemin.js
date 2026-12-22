// Nakkaşın İzinde — atölyenin zeminleri. Her biri 1200×900 tuvale bir kez çizilir, sonra önbellekten gelir.
// Dokular, kıyı, evler, serviler ve çadırlar Levnî'nin minyatürlerinden kesildi; kalanı kodla çizilir. Gök boş bırakılır.
export const ZEMIN_GORSEL = ['doku-su', 'doku-cimen', 'doku-tepe', 'kiyi', 'evler', 'serviler', 'cadir-2', 'cadir-3', 'cadir-4'];
function desen(x, im, sc) { const p = x.createPattern(im, 'repeat'); if (p && p.setTransform && window.DOMMatrix) p.setTransform(new DOMMatrix().scale(sc)); return p; }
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
const boya = (x, im, sc, yedek) => im ? desen(x, im, sc) : yedek;
// dalgalı sırt çizgisi: y ortalama yükseklik (oran), g dalga boyu
function sirt(x, W, H, y, g, n, a) { x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * y); for (let i = 0; i <= n; i++) x.quadraticCurveTo(W * (i - .5) / n, H * (y - g + g * .6 * Math.sin(i * a)), W * i / n, H * (y + g * .4 * Math.cos(i * 1.3))); x.lineTo(W, H); x.closePath(); }
function serviSirasi(x, { W, RES, r }, taban, boy) { // minyatürden kesilmiş servi kümesi, yan yana
  const im = RES['serviler']; if (!im) { for (let i = 0; i < 26; i++) servi(x, r() * W, taban, 24 + r() * 12, boy * (.6 + r() * .4)); return; }
  const w = boy * im.naturalWidth / im.naturalHeight;
  for (let xx = -w * .3, i = 0; xx < W; xx += w * .86, i++) { x.save(); x.translate(xx + w / 2, taban + (i % 3) * 5); if (i % 2) x.scale(-1, 1); x.drawImage(im, -w / 2, -boy, w, boy); x.restore(); }
}
function tugla(x, W, y0, y1, renk = '#f0dccb', cizgi = 'rgba(178,84,66,.55)') {
  x.fillStyle = renk; x.fillRect(0, y0, W, y1 - y0); x.strokeStyle = cizgi; x.lineWidth = 1.5; x.beginPath();
  for (let y = y0, i = 0; y <= y1; y += 16, i++) { x.moveTo(0, y); x.lineTo(W, y); for (let xx = i % 2 ? 0 : 19; xx < W; xx += 38) if (y + 16 <= y1 + 1) { x.moveTo(xx, y); x.lineTo(xx, y + 16); } }
  x.stroke();
}
function lale(x, cx, cy, s, renk) {
  x.strokeStyle = '#4c6b34'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + 2, cy - s * .6, cx, cy - s); x.moveTo(cx, cy - 2); x.quadraticCurveTo(cx - s * .35, cy - s * .3, cx - s * .3, cy - s * .7); x.moveTo(cx, cy - 2); x.quadraticCurveTo(cx + s * .35, cy - s * .3, cx + s * .28, cy - s * .62); x.stroke();
  x.fillStyle = renk; x.strokeStyle = 'rgba(60,20,20,.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, cy - s * .85); x.bezierCurveTo(cx - s * .3, cy - s * .95, cx - s * .16, cy - s * 1.3, cx - s * .14, cy - s * 1.55); x.lineTo(cx, cy - s * 1.3); x.lineTo(cx + s * .14, cy - s * 1.55); x.bezierCurveTo(cx + s * .16, cy - s * 1.3, cx + s * .3, cy - s * .95, cx, cy - s * .85); x.fill(); x.stroke();
}
function tahta(x, W, H, y0, r) { // ahşap iskele
  x.fillStyle = '#d99b72'; x.fillRect(0, y0, W, H - y0);
  for (let y = y0, i = 0; y < H; i++) { const h = 20 + i * 2.2; x.fillStyle = `rgba(${i % 2 ? '160,84,50' : '240,190,150'},${.12 + r() * .14})`; x.fillRect(0, y, W, h); x.strokeStyle = 'rgba(90,42,24,.7)'; x.lineWidth = 1.8; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); for (let k = 0; k < 4; k++) { const xx = r() * W; x.moveTo(xx, y); x.lineTo(xx, y + h); } x.stroke(); y += h; }
}

export const ZEMIN = {
  deniz(x, { W, H, RES }) {
    const kiyi = RES['kiyi'];
    x.fillStyle = boya(x, RES['doku-su'], 1.3, '#8fc9b0'); x.fillRect(0, H * .32, W, H * .68);
    if (kiyi) { const hh = H * .31, sc = hh / kiyi.naturalHeight, ww = kiyi.naturalWidth * sc; for (let xx = -60; xx < W; xx += ww - 1) x.drawImage(kiyi, xx, H * .035, ww, hh); }
    x.strokeStyle = 'rgba(40,70,60,.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, H * .343); x.lineTo(W, H * .343); x.stroke();
  },
  kara(x, { W, H, RES, r }) {
    for (let i = 0; i < 16; i++) { const sx = r() * W; servi(x, sx, H * (.33 + .03 * Math.sin(sx / W * 12)) + 30, 18 + r() * 14, 70 + r() * 60); }
    sirt(x, W, H, .34, .05, 12, 1.7); x.fillStyle = boya(x, RES['doku-tepe'], 1.6, '#4e5746'); x.fill(); x.fillStyle = 'rgba(122,150,82,.42)'; x.fill(); x.strokeStyle = 'rgba(25,30,20,.5)'; x.lineWidth = 2; x.stroke();
    sirt(x, W, H, .43, .035, 6, 2.1); x.fillStyle = boya(x, RES['doku-cimen'], 1.4, '#cfe0a8'); x.fill(); x.strokeStyle = 'rgba(80,95,45,.6)'; x.lineWidth = 2.4; x.stroke();
    for (let i = 0; i < 110; i++) tutam(x, r() * W, H * (.47 + r() * .53), 6 + r() * 9, r);
  },
  hava(x, { W, H, RES, r }) {
    for (let i = 0; i < 10; i++) { const sx = r() * W; servi(x, sx, H * (.87 + .01 * Math.sin(sx)) + 16, 14 + r() * 10, 50 + r() * 40); }
    sirt(x, W, H, .87, .04, 8, 2.3); x.fillStyle = boya(x, RES['doku-tepe'], 1.4, '#4e5746'); x.fill(); x.strokeStyle = 'rgba(25,30,20,.6)'; x.lineWidth = 2; x.stroke();
    for (let i = 0; i < 30; i++) tutam(x, r() * W, H * (.9 + r() * .1), 5 + r() * 6, r, 'rgba(160,140,70,.6)');
  },
  avlu(x, o) {
    const { W, H, RES, r } = o, ev = RES['evler'], d0 = H * .4, d1 = H * .56;
    serviSirasi(x, o, d0 + 20, H * .3);
    if (ev) { const h = 92, w = h * ev.naturalWidth / ev.naturalHeight; for (const [xx, f] of [[-40, 1], [W * .36, -1], [W * .72, 1]]) { x.save(); x.translate(xx + w / 2, d0 + 6); x.scale(f, 1); x.drawImage(ev, -w / 2, -h, w, h); x.restore(); } }
    tugla(x, W, d0, d1); x.fillStyle = '#e9d9bd'; x.fillRect(0, d0 - 9, W, 12); x.strokeStyle = 'rgba(90,60,40,.7)'; x.lineWidth = 2; x.strokeRect(-3, d0 - 9, W + 6, 12);
    // kapı
    x.fillStyle = '#b9634a'; x.beginPath(); x.moveTo(W * .44, d1); x.lineTo(W * .44, d0 + 62); x.quadraticCurveTo(W * .5, d0 - 26, W * .56, d0 + 62); x.lineTo(W * .56, d1); x.fill(); x.stroke();
    x.fillStyle = '#2f6f73'; x.beginPath(); x.moveTo(W * .455, d1); x.lineTo(W * .455, d0 + 66); x.quadraticCurveTo(W * .5, d0 - 6, W * .545, d0 + 66); x.lineTo(W * .545, d1); x.fill(); x.stroke(); x.beginPath(); x.moveTo(W * .5, d0 + 28); x.lineTo(W * .5, d1); x.stroke();
    // taş döşeme
    x.fillStyle = '#e6dcb6'; x.fillRect(0, d1, W, H - d1); x.strokeStyle = 'rgba(120,104,66,.42)'; x.lineWidth = 1.6; x.beginPath();
    for (let y = d1, i = 0; y < H; i++) { const h = 20 + i * 7; x.moveTo(0, y); x.lineTo(W, y); y += h; }
    for (let i = -14; i <= 14; i++) { x.moveTo(W / 2 + i * 58, d1); x.lineTo(W / 2 + i * 118, H); } x.stroke();
    for (let i = 0; i < 60; i++) { x.fillStyle = r() < .5 ? 'rgba(170,150,100,.18)' : 'rgba(255,250,225,.3)'; x.beginPath(); x.ellipse(r() * W, d1 + r() * (H - d1), 14 + r() * 26, 4 + r() * 7, 0, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(70,45,30,.8)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, d1); x.lineTo(W, d1); x.stroke();
  },
  bahce(x, o) {
    const { W, H, RES, r } = o, u = H * .44;
    serviSirasi(x, o, u + 14, H * .33);
    x.fillStyle = boya(x, RES['doku-cimen'], 1.4, '#cfe0a8'); x.fillRect(0, u, W, H - u);
    // alçak çit
    x.strokeStyle = '#b5482f'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, u + 4); x.lineTo(W, u + 4); x.moveTo(0, u + 34); x.lineTo(W, u + 34); for (let a = 0; a < W + 30; a += 30) { x.moveTo(a, u + 4); x.lineTo(a + 30, u + 34); x.moveTo(a + 30, u + 4); x.lineTo(a, u + 34); } x.stroke();
    x.fillStyle = '#c9a24a'; for (let a = 0; a <= W; a += 150) { x.fillRect(a - 4, u - 8, 8, 46); x.beginPath(); x.arc(a, u - 12, 6, 0, 7); x.fill(); }
    // yollar ve havuz
    x.fillStyle = '#ead9a8'; x.beginPath(); x.moveTo(W * .46, u + 38); x.lineTo(W * .54, u + 38); x.lineTo(W * .62, H); x.lineTo(W * .38, H); x.fill();
    const hy = H * .68; x.beginPath(); x.ellipse(W / 2, hy, 268, 84, 0, 0, 7); x.fill();
    x.fillStyle = '#f4ead2'; x.strokeStyle = 'rgba(80,60,40,.8)'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(W / 2, hy, 222, 64, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = boya(x, RES['doku-su'], 1, '#7fc3bd'); x.beginPath(); x.ellipse(W / 2, hy, 200, 52, 0, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,245,.6)'; x.lineWidth = 1.6; for (const k of [.35, .6, .82]) { x.beginPath(); x.ellipse(W / 2, hy, 200 * k, 52 * k, 0, .2, 2.7); x.stroke(); }
    x.fillStyle = '#f4ead2'; x.strokeStyle = 'rgba(80,60,40,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - 9, hy + 6); x.lineTo(W / 2 - 5, hy - 44); x.lineTo(W / 2 + 5, hy - 44); x.lineTo(W / 2 + 9, hy + 6); x.fill(); x.stroke(); x.beginPath(); x.ellipse(W / 2, hy - 46, 34, 9, 0, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(240,252,255,.95)'; x.lineWidth = 2.4; for (const k of [-1, -.55, .55, 1]) { x.beginPath(); x.moveTo(W / 2, hy - 48); x.quadraticCurveTo(W / 2 + k * 30, hy - 100, W / 2 + k * 62, hy - 6); x.stroke(); }
    // lale tarhları
    const renk = ['#c43d2a', '#e8b23c', '#d9739a', '#f3e6d0', '#8b3f7a'];
    for (const [cx, cy, w, h] of [[W * .14, H * .62, 250, 52], [W * .86, H * .62, 250, 52], [W * .14, H * .9, 290, 64], [W * .86, H * .9, 290, 64]]) {
      x.fillStyle = '#8a6a45'; x.strokeStyle = 'rgba(60,40,25,.7)'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); x.fill(); x.stroke();
      const l = Array.from({ length: 26 }, () => { const a = r() * 6.283, q = Math.sqrt(r()) * .86; return [cx + Math.cos(a) * w / 2 * q, cy + Math.sin(a) * h / 2 * q]; }).sort((a, b) => a[1] - b[1]);
      l.forEach(([a, b], i) => lale(x, a, b, 19 + r() * 6, renk[(i + Math.floor(cx)) % 5]));
    }
    for (let i = 0; i < 60; i++) { const a = r() * W; if (Math.abs(a - W / 2) > 300) tutam(x, a, H * (.52 + r() * .48), 5 + r() * 7, r); }
  },
  otag(x, { W, H, RES, r }) {
    for (let i = 0; i < 9; i++) { const sx = r() * W; servi(x, sx, H * .38, 14 + r() * 8, 46 + r() * 34); }
    sirt(x, W, H, .37, .05, 7, 1.9); x.fillStyle = boya(x, RES['doku-tepe'], 1.6, '#6d7550'); x.fill(); x.fillStyle = 'rgba(150,160,90,.5)'; x.fill(); x.strokeStyle = 'rgba(50,45,25,.55)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = '#e2c98f'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * .43); x.quadraticCurveTo(W * .3, H * .39, W * .55, H * .42); x.quadraticCurveTo(W * .8, H * .45, W, H * .41); x.lineTo(W, H); x.fill(); x.strokeStyle = 'rgba(120,85,40,.6)'; x.stroke();
    for (let i = 0; i < 240; i++) { x.fillStyle = r() < .5 ? 'rgba(150,105,50,.22)' : 'rgba(255,240,200,.35)'; x.fillRect(r() * W, H * (.46 + r() * .54), 3 + r() * 9, 1.6); }
    const tur = ['cadir-2', 'cadir-3', 'cadir-4'];
    [[.46, 62, 9, 0], [.53, 82, 7, .5], [.615, 108, 6, 0]].forEach(([y, h, n, k], s) => { for (let i = 0; i < n + (k ? 1 : 0); i++) { const ad = tur[(i + s) % 3], im = RES[ad]; if (!im) continue; const hh = h * (ad === 'cadir-2' ? 1.25 : .85), w = hh * im.naturalWidth / im.naturalHeight, cx = W * (i + .5 - k) / n + (r() - .5) * 16, by = H * y; x.fillStyle = 'rgba(110,75,35,.22)'; x.beginPath(); x.ellipse(cx, by, w * .46, 7, 0, 0, 7); x.fill(); x.drawImage(im, cx - w / 2, by - hh + 4, w, hh); } });
    for (let i = 0; i < 46; i++) tutam(x, r() * W, H * (.64 + r() * .36), 5 + r() * 7, r, 'rgba(130,120,55,.6)');
  },
  rihtim(x, o) {
    const { W, H, RES, r } = o, ev = RES['evler'], k0 = H * .285, k1 = H * .37;
    serviSirasi(x, o, k0 + 10, H * .22);
    if (ev) { const h = 74, w = h * ev.naturalWidth / ev.naturalHeight; for (const [a, f] of [[W * .06, 1], [W * .62, -1]]) { x.save(); x.translate(a + w / 2, k0 + 4); x.scale(f, 1); x.drawImage(ev, -w / 2, -h, w, h); x.restore(); } }
    tugla(x, W, k0, k1); x.strokeStyle = 'rgba(90,60,40,.75)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(0, k0); x.lineTo(W, k0); x.stroke();
    x.fillStyle = boya(x, RES['doku-su'], 1.3, '#8fc9b0'); x.fillRect(0, k1, W, H * .7 - k1); x.beginPath(); x.moveTo(0, k1); x.lineTo(W, k1); x.stroke();
    const t = H * .69; x.fillStyle = '#7a4a2c'; for (let a = 40; a < W; a += 160) { x.fillRect(a - 7, t - 34, 14, 40); x.fillStyle = '#c9a24a'; x.beginPath(); x.arc(a, t - 38, 9, 0, 7); x.fill(); x.fillStyle = '#7a4a2c'; }
    x.strokeStyle = '#4a3320'; x.lineWidth = 3; for (let a = 40; a < W; a += 160) { x.beginPath(); x.moveTo(a, t - 28); x.quadraticCurveTo(a + 80, t - 6, a + 160, t - 28); x.stroke(); }
    tahta(x, W, H, t, r); x.strokeStyle = 'rgba(70,35,20,.9)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, t); x.lineTo(W, t); x.stroke();
  },
  salon(x, { W, H, RES, r }) {
    const z = H * .66, kemer = [[.2, 150], [.5, 170], [.8, 150]];
    // duvar: kemerlerin içi boş kalır, gök oradan görünür
    x.fillStyle = '#f2e6c8'; x.beginPath(); x.rect(0, 0, W, z);
    for (const [c, g] of kemer) { const cx = W * c, y0 = H * .53, y1 = H * .3, y2 = H * .12; x.moveTo(cx - g, y0); x.lineTo(cx - g, y1); x.bezierCurveTo(cx - g, y2 + 40, cx - 40, y2 + 34, cx, y2); x.bezierCurveTo(cx + 40, y2 + 34, cx + g, y2 + 40, cx + g, y1); x.lineTo(cx + g, y0); x.closePath(); }
    x.fill('evenodd');
    // kemer içinde bahçe
    x.save(); x.beginPath(); for (const [c, g] of kemer) x.rect(W * c - g, H * .38, g * 2, H * .15); x.clip(); x.globalCompositeOperation = 'destination-over';
    x.fillStyle = boya(x, RES['doku-cimen'], 1.2, '#cfe0a8'); x.fillRect(0, H * .47, W, H * .06); x.restore();
    x.save(); x.globalCompositeOperation = 'destination-over'; for (const [c, g] of kemer) for (const d of [-.7, -.35, .4, .75]) servi(x, W * c + g * d, H * .49, 26, 130 + r() * 50); x.restore();
    for (const [c, g] of kemer) for (const [d, renk, k] of [[10, '#b5482f', 12], [0, '#c9a24a', 4]]) { const cx = W * c, y0 = H * .53, y1 = H * .3, y2 = H * .12, q = g + d; x.strokeStyle = renk; x.lineWidth = k; x.beginPath(); x.moveTo(cx - q, y0); x.lineTo(cx - q, y1); x.bezierCurveTo(cx - q, y2 + 40 - d, cx - 40, y2 + 34 - d, cx, y2 - d); x.bezierCurveTo(cx + 40, y2 + 34 - d, cx + q, y2 + 40 - d, cx + q, y1); x.lineTo(cx + q, y0); x.stroke(); }
    // üst kuşak ve çini etek
    x.fillStyle = '#1f3a6b'; x.fillRect(0, 0, W, 46); x.fillStyle = '#c9a24a'; x.fillRect(0, 46, W, 6); for (let a = 24; a < W; a += 48) { x.fillStyle = '#e8cf86'; x.beginPath(); for (let i = 0; i < 16; i++) { const q = i * Math.PI / 8, rr = i % 2 ? 7 : 15; x.lineTo(a + Math.cos(q) * rr, 23 + Math.sin(q) * rr); } x.fill(); }
    const c0 = H * .53; x.fillStyle = '#3f9aa0'; x.fillRect(0, c0, W, z - c0);
    for (let y = c0 + 19, i = 0; y < z; y += 38, i++) for (let a = (i % 2) * 19 + 19; a < W + 19; a += 38) { x.strokeStyle = 'rgba(244,236,210,.85)'; x.lineWidth = 2; x.strokeRect(a - 19, y - 19, 38, 38); x.fillStyle = '#f4ecd2'; x.beginPath(); for (let k = 0; k < 6; k++) { const q = k * Math.PI / 3; x.ellipse(a + Math.cos(q) * 7, y + Math.sin(q) * 7, 5, 3, q, 0, 7); } x.fill(); x.fillStyle = '#c43d2a'; x.beginPath(); x.arc(a, y, 3.4, 0, 7); x.fill(); }
    x.fillStyle = '#c9a24a'; x.fillRect(0, c0 - 5, W, 7); x.fillRect(0, z - 5, W, 7);
    // zemin ve halı
    tahta(x, W, H, z, r);
    x.save(); x.beginPath(); x.moveTo(W * .12, z + 34); x.lineTo(W * .88, z + 34); x.lineTo(W * .98, H - 18); x.lineTo(W * .02, H - 18); x.closePath(); x.fillStyle = '#a8302a'; x.fill(); x.strokeStyle = '#e8cf86'; x.lineWidth = 12; x.stroke(); x.strokeStyle = '#1f3a6b'; x.lineWidth = 5; x.stroke(); x.clip();
    for (let i = 0; i < 5; i++) for (let a = -9; a <= 9; a++) { const y = z + 72 + i * 48, cx = W / 2 + (a + (i % 2) * .5) * (62 + i * 6), s = 11 + i * 1.6; x.strokeStyle = 'rgba(232,207,134,.85)'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, y, s, s * .55, 0, 0, 7); x.stroke(); x.fillStyle = i % 2 ? '#e8cf86' : '#2c5a8a'; x.beginPath(); x.ellipse(cx, y, s * .42, s * .26, 0, 0, 7); x.fill(); }
    x.restore();
  },
};
