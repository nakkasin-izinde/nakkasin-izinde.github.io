// Nakkaşın İzinde — 6. bölüm: yakındaki kişilerin ayrıntılı hâli.
// Her parça (etek, gövde, kol, baş...) figurler.js'teki sade parçayla aynı eklem noktasına oturur;
// oyuncu yaklaşınca sade parçanın yerine bu çizilir. Dosya indirilmez, geometri burada hesaplanır.
const { PI, sin, cos, abs, max, min, exp, hypot, sign } = Math;
const lerp = (a, b, t) => a + (b - a) * t, sat = t => max(0, min(1, t)), yum = t => { t = sat(t); return t * t * (3 - 2 * t); };
const ga = (x, s) => exp(-x * x / (s * s));

export function detayKur(T, P, SIK = 1) { // SIK: yüzey sıklığı (telefon ve tablette düşük)
  let sik = 1;
  const rgb = h => Array.isArray(h) ? h : [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  const kar = (a, b, t) => { a = rgb(a); b = rgb(b); return a.map((v, i) => lerp(v, b[i], t)); };
  const koy = (a, k) => rgb(a).map(v => min(1, v * k));
  // düzgün eğri: [y, r] noktalarından ara değer (Catmull-Rom)
  const egri = N => v => { const n = N.length - 1, q = sat(v) * n, i = min(n - 1, q | 0), t = q - i, g = k => N[max(0, min(n, k))]; const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    return b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); };

  class Parca {
    constructor() { this.p = []; this.i = []; this.n = []; this.c = []; this.d = []; this.f = []; this.k = []; this.cz = 1; }
    // yüzey: f(u,v) -> [x,y,z]; o: r renk ya da r(u,v), d desen, oc gölge payı, w kumaş salınımı, faz, kapali (u dolanır)
    yuz(nu, nv, f, o = {}) {
      if (sik < 1) { if (nu > 6) nu = max(6, Math.round(nu * sik)); if (nv > 5) nv = max(5, Math.round(nv * sik)); }
      const t0 = this.p.length / 3, w1 = nu + 1, pos = [], kap = !!o.kapali;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv, q = f(kap && i === nu ? 0 : u, v); pos.push(q[0], q[1], q[2]);
        const c = rgb(typeof o.r === 'function' ? o.r(u, v, q) : o.r); this.c.push(c[0], c[1], c[2]);
        this.d.push(o.d || 0, o.oc ? sat(typeof o.oc === 'function' ? o.oc(u, v, q) : o.oc) : 0, 0, 1 + (o.w ? (typeof o.w === 'function' ? o.w(u, v, q) : o.w) : 0)); this.f.push(o.faz || 0); this.k.push(o.cz ?? this.cz);
      }
      const nor = new Float32Array(pos.length), ix = [];
      const uc = (a, b, c) => { const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2], e1 = [pos[b * 3] - ax, pos[b * 3 + 1] - ay, pos[b * 3 + 2] - az], e2 = [pos[c * 3] - ax, pos[c * 3 + 1] - ay, pos[c * 3 + 2] - az], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        if (hypot(...n) < 1e-10) return; for (const k of [a, b, c]) for (let j = 0; j < 3; j++) nor[k * 3 + j] += n[j]; ix.push(a, b, c); };
      let yon = 0, ort = [0, 0, 0]; const say = pos.length / 3; if (kap && !o.eksen) { for (let k = 0; k < pos.length; k++) ort[k % 3] += pos[k] / say; }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = (j * w1 + i) * 3, b = a + 3, c = a + w1 * 3; const e = k => pos[b + k] - pos[a + k], f2 = k => pos[c + k] - pos[a + k];
        yon += (e(1) * f2(2) - e(2) * f2(1)) * (pos[a] - ort[0]) + (kap && !o.eksen ? (e(2) * f2(0) - e(0) * f2(2)) * (pos[a + 1] - ort[1]) : 0) + (e(0) * f2(1) - e(1) * f2(0)) * (pos[a + 2] - ort[2]); }
      const cev = (yon < 0) !== !!o.ters;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w1 + i, b = a + 1, c = a + w1, d = c + 1; if (cev) { uc(a, c, b); uc(b, c, d); } else { uc(a, b, c); uc(b, d, c); } }
      if (kap) for (let j = 0; j <= nv; j++) { const a = j * w1 * 3, b = a + nu * 3; for (let k = 0; k < 3; k++) nor[a + k] = nor[b + k] = nor[a + k] + nor[b + k]; }
      for (const j of [0, nv]) { // kutup: tek noktada toplanan kenar
        const a = j * w1; if (hypot(pos[a * 3] - pos[(a + 1) * 3], pos[a * 3 + 1] - pos[(a + 1) * 3 + 1], pos[a * 3 + 2] - pos[(a + 1) * 3 + 2]) > 1e-6) continue;
        const s = [0, 0, 0]; for (let i = 0; i <= nu; i++) for (let k = 0; k < 3; k++) s[k] += nor[(a + i) * 3 + k]; for (let i = 0; i <= nu; i++) for (let k = 0; k < 3; k++) nor[(a + i) * 3 + k] = s[k];
      }
      const M = o.m && o.m.elements, N = o.m && new T.Matrix3().getNormalMatrix(o.m).elements;
      for (let k = 0; k < pos.length; k += 3) {
        let x = pos[k], y = pos[k + 1], z = pos[k + 2], a = nor[k], b = nor[k + 1], c = nor[k + 2];
        if (M) { [x, y, z] = [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]]; [a, b, c] = [N[0] * a + N[3] * b + N[6] * c, N[1] * a + N[4] * b + N[7] * c, N[2] * a + N[5] * b + N[8] * c]; }
        const l = hypot(a, b, c) || 1; this.p.push(x, y, z); this.n.push(a / l, b / l, c / l);
      }
      for (const k of ix) this.i.push(t0 + k); return this;
    }
    // y ekseninde dönen yüzey: K [r, y] listesi, boz(a, v, r) yarıçap çarpanı; önü +z
    don(K, r, o = {}) { const E = egri(K), nu = o.nu || 28, nv = o.nv || max(3, (K.length - 1) * 2), a0 = o.a0 || 0, al = o.al || PI * 2, sz = o.sz ?? 1;
      return this.yuz(nu, nv, (u, v) => { const [R, y] = E(v), a = a0 + u * al, q = max(0, R) * (o.boz ? o.boz(a, v) : 1); return [sin(a) * q, y + (o.dy ? o.dy(a, v) : 0), cos(a) * q * sz]; }, { r, kapali: al > 6.28, ...o }); }
    kure(x, y, z, rx, ry, rz, r, o = {}) { const nu = o.nu || 12, nv = o.nv || 8, m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.ex || 0, o.ey || 0, o.ez || 0)), new T.Vector3(1, 1, 1)); if (o.m) m.premultiply(o.m);
      return this.yuz(nu, nv, (u, v) => { const a = u * PI * 2, b = (v - 0.5) * PI; return [sin(a) * cos(b) * rx, sin(b) * ry, cos(a) * cos(b) * rz]; }, { r, kapali: true, ...o, m }); }
    // eğri boyunca boru: N noktalar, kal(t) kalınlık (sayı ya da işlev), yas: yassılık
    boru(N, kal, r, o = {}) { const E = egri(N), ns0 = o.ns || 10, ns = sik < 1 && ns0 > 5 ? max(5, Math.round(ns0 * sik)) : ns0, nk = o.nk || 6, C = []; for (let i = 0; i <= ns; i++) C.push(E(i / ns));
      const X = []; let y0 = o.yon ? new T.Vector3(...o.yon) : new T.Vector3(0, 0, 1);
      for (let i = 0; i <= ns; i++) { const a = C[max(0, i - 1)], b = C[min(ns, i + 1)], t = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); const s = new T.Vector3().crossVectors(t, y0); if (s.lengthSq() < 1e-6) s.set(1, 0, 0); s.normalize(); const n = new T.Vector3().crossVectors(s, t).normalize(); y0 = n; X.push([s, n]); }
      const K = typeof kal === 'function' ? kal : () => kal, ys = o.yas || 1;
      return this.yuz(nk, ns, (u, v) => { const i = Math.round(v * ns), a = u * PI * 2, k = K(v), [s, n] = X[i], c = C[i], p = cos(a) * k, q = sin(a) * k * ys; return [c[0] + s.x * p + n.x * q, c[1] + s.y * p + n.y * q, c[2] + s.z * p + n.z * q]; }, { r, kapali: true, ...o }); }
    halka(R, k, y, r, o = {}) { const ns = o.nu || 28, sz = o.sz ?? 1, rx = o.ex || 0, rz = o.ez || 0; // yatay halka; ex, ez eğim
      return this.yuz(ns, o.nk || 7, (u, v) => { const a = u * PI * 2, b = v * PI * 2, q = R + cos(b) * k, yy = sin(b) * k * (o.yas || 1), x = sin(a) * q, z = cos(a) * q * sz; return [x, y + yy + x * rz + z * rx, z]; }, { r, kapali: true, ...o }); }
    geo(G, m) { const t0 = this.p.length / 3, p = G.attributes.position, n = G.attributes.normal, c = G.attributes.aRenk, d = G.attributes.aDesen, a = new T.Vector3(), N = new T.Matrix3().getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i).applyMatrix4(m); this.p.push(a.x, a.y, a.z); a.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); this.n.push(a.x, a.y, a.z); this.c.push(c.getX(i), c.getY(i), c.getZ(i)); this.d.push(d.getX(i), d.getY(i), 0, 1); this.f.push(0); this.k.push(c.getW(i)); }
      for (const k of G.index.array) this.i.push(t0 + k); return this; }
    bitir() {
      const G = new T.BufferGeometry(), n = this.p.length / 3, c = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) c[i * 4 + j] = Math.round(this.c[i * 3 + j] * 255); c[i * 4 + 3] = Math.round(this.k[i] * 255); }
      G.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); const nn = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) nn[i * 4 + j] = Math.round(this.n[i * 3 + j] * 127);
      G.setAttribute('normal', new T.BufferAttribute(nn, 4, true)); G.setAttribute('aRenk', new T.BufferAttribute(c, 4, true)); G.setAttribute('aDesen', new T.Float32BufferAttribute(this.d, 4)); G.setAttribute('aFaz', new T.Float32BufferAttribute(this.f, 1));
      G.setIndex(n > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1)); G.computeBoundingSphere(); return G;
    }
    aynala() { const k = new Parca(); k.p = this.p.map((v, i) => i % 3 ? v : -v); k.n = this.n.map((v, i) => i % 3 ? v : -v); k.c = this.c; k.d = this.d; k.f = this.f; k.k = this.k; for (let i = 0; i < this.i.length; i += 3) k.i.push(this.i[i], this.i[i + 2], this.i[i + 1]); return k; }
  }

  // ---------------------------------------------------------------- etek ve gövde
  const D = { ISLEME: 21, KUSAK: 22, KUMAS: 23, GOZ: 25, AGIZ: 26, SAC: 24, BORDUR: 27 };
  const Z = 0.72;
  // kumaş kıvrımı: belden aşağı büyüyen, düzensiz pileler; 1 = tepe, 0 = çukur
  const pile = (a, k, t) => { const q = a * k + sin(a * 3 + t) * 0.55 + t; return 0.5 + 0.5 * cos(q); };
  function etekler(o, kaftan, ic, kenar, des, s) {
    const g = new Parca(), ds = des ? D.ISLEME : D.KUMAS, sal = v => 0.9 * (1 - v) ** 1.4;
    if (o.etek === 'kisa') {
      const K = [[0.315, 0.56], [0.3, 0.66], [0.262, 0.84], [0.226, 1.0], [0.215, 1.06]], bz = (a, v) => 1 + 0.17 * (1 - v) ** 1.3 * (pile(a, 9, s) - 0.45);
      g.don(K, kaftan, { nu: 72, nv: 10, sz: Z, boz: bz, d: ds, oc: (u, v) => (1 - pile(u * PI * 2, 9, s)) * 0.75 * (1 - v) + 0.4 * yum((v - 0.82) / 0.18), w: (u, v) => sal(v) });
      g.don([[0.319, 0.553], [0.312, 0.61]], kenar, { nu: 72, nv: 2, sz: Z, boz: (a, v) => bz(a, v * 0.1) * 1.012, d: D.BORDUR, w: 0.9 });
      g.don([[0.0, 0.6], [0.29, 0.575]], koy(kaftan, 0.45), { nu: 24, nv: 1, sz: Z, oc: 0.8, ters: true });
    } else if (o.etek === 'dans') {
      const bz = (a, v) => 1 + 0.2 * (1 - v) * (pile(a, 13, s) - 0.45);
      g.don([[0.43, 0.06], [0.385, 0.25], [0.3, 0.58], [0.235, 0.86], [0.215, 0.95]], (u, v) => v < 0.09 ? rgb(o.firfir ?? P.sari) : v < 0.14 ? rgb(P.altin) : rgb(ic), { nu: 96, nv: 14, sz: 0.88, boz: bz, d: des ? D.ISLEME : D.KUMAS, oc: (u, v) => (1 - pile(u * PI * 2, 13, s)) * 0.8 * (1 - v), w: (u, v) => 1.7 * sal(v) });
      // iki kat fırfır
      [[0.76, 0.35], [0.88, 0.3]].forEach(([y, R], i) => g.don([[R, y - 0.09], [R * 0.9, y], [0.205, y + 0.1]], i ? kar(o.firfir ?? P.sari, P.beyaz, 0.25) : rgb(o.firfir ?? P.sari), { nu: 84, nv: 5, sz: 0.86, boz: (a, v) => 1 + 0.16 * (1 - v) * cos(a * 17 + i), dy: (a, v) => 0.012 * (1 - v) * cos(a * 17 + i), d: D.KUMAS, oc: (u, v) => (0.5 - 0.5 * cos(u * PI * 34 + i)) * 0.7 * (1 - v), w: (u, v) => 0.8 * (1 - v) }));
    } else {
      g.don([[0.283, 0.045], [0.262, 0.4], [0.225, 0.8], [0.2, 1.0]], (u, v) => v < 0.05 ? kar(ic, P.altin, 0.6) : rgb(ic), { nu: 48, nv: 9, sz: Z * 0.98, boz: (a, v) => 1 + 0.09 * (1 - v) * (pile(a, 8, s + 1) - 0.5), d: D.KUMAS, oc: (u, v) => 0.25 + (1 - pile(u * PI * 2, 8, s + 1)) * 0.5 * (1 - v), w: (u, v) => 0.5 * sal(v) });
      const K = [[0.372, 0.028], [0.345, 0.16], [0.306, 0.42], [0.265, 0.7], [0.235, 0.92], [0.222, 1.04]], a0 = 0.34, al = PI * 2 - 0.68;
      const bz = (a, v) => 1 + 0.2 * (1 - v) ** 1.15 * (pile(a, 8, s) - 0.42) * yum(min(a - a0 + 0.12, PI * 2 - a0 - a + 0.12) / 0.5);
      g.don(K, kaftan, { nu: 84, nv: 14, a0, al, sz: Z, boz: bz, d: ds, oc: (u, v) => (1 - pile(a0 + u * al, 8, s)) * 0.72 * (1 - v) + 0.45 * yum((v - 0.86) / 0.14), w: (u, v) => sal(v) });
      // etek ucu bordürü ve önde açılan kenar şeritleri (aynı yüzeyin üstünde)
      const E = egri(K), nokta = (a, v, k) => { const [R, y] = E(v), q = R * bz(a, v) * k; return [sin(a) * q, y, cos(a) * q * Z]; };
      g.yuz(84, 2, (u, v) => nokta(a0 + u * al, v * 0.085, 1.012), { r: kenar, d: D.BORDUR, w: 0.86 });
      [0, 1].forEach(q => g.yuz(3, 14, (u, v) => nokta(q ? a0 + al - u * 0.17 : a0 + (1 - u) * 0.17, v, 1.014 + 0.012 * sin(u * PI)), { r: kenar, d: D.BORDUR, w: (u, v) => sal(v) }));
    }
    // kuşak: üst üste dolanmış bez, yanda düğüm, saçaklı iki uç
    const by = o.etek === 'dans' ? 1.03 : 1.02, ks = o.kusak ?? P.sari;
    g.don([[0.2, by - 0.075], [0.262, by - 0.06], [0.276, by], [0.262, by + 0.06], [0.2, by + 0.078]], ks, { nu: 44, nv: 14, sz: Z * 1.03, boz: (a, v) => 1 + 0.022 * sin(v * PI * 8 + a * 1.0) , d: D.KUSAK, oc: (u, v) => 0.55 * sat(0.5 - 0.5 * sin(v * PI * 8 + u * PI * 2)) + 0.5 * yum(abs(v - 0.5) * 2 - 0.55) });
    g.kure(0.085, by, 0.195, 0.045, 0.05, 0.035, ks, { nu: 14, nv: 9, d: D.KUSAK, ez: 0.5 });
    [[0.075, 0.3, -0.03], [0.11, 0.24, 0.06]].forEach(([x, L, e], i) => {
      g.yuz(5, 7, (u, v) => { const q = (u - 0.5) * lerp(0.05, 0.085, v), y = by - 0.02 - v * L; return [x + q + e * v, y, 0.2 + 0.055 * v + 0.012 * cos(u * 9 + v * 2) - i * 0.006]; }, { r: (u, v) => v > 0.8 ? kar(ks, P.altin, 0.7) : rgb(ks), d: D.KUSAK, w: (u, v) => 0.5 * v, oc: (u) => 0.4 * (0.5 + 0.5 * sin(u * 9)) });
      for (let k = 0; k < 5; k++) { const a = x + (k / 4 - 0.5) * 0.08 + e; g.boru([[a, by - 0.02 - L, 0.255], [a + 0.004, by - 0.05 - L, 0.258], [a, by - 0.08 - L, 0.256]], t => 0.0055 * (1 - t * 0.5), P.altin, { ns: 2, nk: 4, w: 0.55 }); }
    });
    return g.bitir();
  }
  function govdeUst(o, kaftan, ic, kenar, des, s) {
    const g = new Parca(), ds = des ? D.ISLEME : D.KUMAS;
    const K = [[0.2, 0.95], [0.224, 1.0], [0.232, 1.12], [0.252, 1.26], [0.249, 1.34], [0.212, 1.42], [0.128, 1.475], [0.085, 1.5]];
    // göğüs dolgun, bel hizasında yatay kırışıklar, koltuk altına giden çekmeler
    const bz = (a, v) => 1 + 0.014 * sin(v * 34 + cos(a) * 3 + s) * (1 - yum((v - 0.35) / 0.25)) + 0.018 * abs(sin(a)) * sin(v * 22 + a * 3) * ga(v - 0.55, 0.22), dz = 1;
    g.don(K, kaftan, { nu: 48, nv: 18, sz: Z * dz, boz: bz, d: ds, oc: (u, v) => { const a = u * PI * 2; return 0.5 * ga(v - 0.02, 0.1) + 0.4 * abs(sin(a)) ** 4 * ga(v - 0.55, 0.2) + 0.45 * yum((v - 0.88) / 0.12); } });
    const E = egri(K), nok = (a, v, k) => { const [R, y] = E(v), q = R * bz(a, v) * k; return [sin(a) * q, y, cos(a) * q * Z]; };
    // göğüs açıklığı: içteki gömlek, iki yanda şerit, sıra sıra çaprast ve düğme
    const ac = v => lerp(0.2, 0.52, yum((v - 0.25) / 0.7));
    if (o.etek !== 'dans') {
      g.yuz(8, 12, (u, v) => nok((u - 0.5) * 2 * ac(v), lerp(0.08, 0.97, v), 1.03), { r: ic, d: D.KUMAS, oc: (u) => 0.55 * abs(u - 0.5) * 2 });
      [-1, 1].forEach(q => g.yuz(3, 14, (u, v) => { const vv = lerp(0.05, 0.99, v); return nok(q * (ac(vv) + (q > 0 ? u : 1 - u) * 0.14), vv, 1.036 + 0.014 * sin(u * PI)); }, { r: kenar, d: D.BORDUR }));
      for (let i = 0; i < 5; i++) { const v = lerp(0.16, 0.66, i / 4), a = ac(v);
        [-1, 1].forEach(q => { const N = [0.02, 0.35, 0.7, 1].map(t => nok(q * (a + 0.1 + t * 0.42), v - 0.02 * t, 1.05)); g.boru(N, t => 0.0085 * (1 - 0.35 * t), P.altin, { ns: 5, nk: 5 }); const e = nok(q * (a + 0.54), v - 0.022, 1.052); g.kure(...e, 0.013, 0.013, 0.01, P.altin, { nu: 7, nv: 5 }); });
        const d = nok(0, v, 1.05); g.kure(d[0], d[1], d[2], 0.012, 0.012, 0.01, P.altin, { nu: 8, nv: 6 }); }
    } else {
      g.yuz(8, 10, (u, v) => nok((u - 0.5) * 0.9 * (0.4 + v), lerp(0.4, 0.99, v), 1.03), { r: ic, d: D.KUMAS });
      for (let i = 0; i < 7; i++) { const d = nok(0, lerp(0.12, 0.8, i / 6), 1.045); g.kure(d[0], d[1], d[2], 0.012, 0.012, 0.01, P.altin, { nu: 8, nv: 6 }); }
      g.halka(0.115, 0.012, 1.475, P.altin, { sz: 0.85, ex: -0.35 });
    }
    // yelek: önü açık, kenarı sırmalı
    if (o.yelek) { const a0 = 0.5, al = PI * 2 - 1, vk = v => lerp(0.06, 0.93, v); g.yuz(40, 12, (u, v) => nok(a0 + u * al, vk(v), 1.07), { r: o.yelek, d: D.KUMAS, oc: (u, v) => 0.3 * ga(v, 0.1) });
      [0, 1].forEach(q => g.yuz(2, 12, (u, v) => nok(q ? a0 + al - u * 0.1 : a0 + (1 - u) * 0.1, vk(v), 1.084), { r: P.altin, d: D.BORDUR })); g.yuz(40, 1, (u, v) => nok(a0 + u * al, 0.06 + v * 0.05, 1.082), { r: P.altin, d: D.BORDUR }); }
    // yaka: dik, iki kat; omuz dikişi
    g.don([[0.118, 1.462], [0.094, 1.49], [0.083, 1.535], [0.077, 1.53]], (u, v) => v > 0.55 ? kar(ic, P.beyaz, 0.35) : rgb(kenar), { nu: 28, nv: 6, sz: 0.92, d: D.KUMAS });
    return g.bitir();
  }

  // ---------------------------------------------------------------- baş
  const TEN = [P.ten, 0xe6bd90, 0xdfb185, 0xf0d0aa], SK = [P.sakal, 0x2a1f18, 0x5a4230, 0x8f8778];
  const BUR = egri([[0.008], [0.0105], [0.0135], [0.0165], [0.005]]);
  function basKur(o, s) {
    const g = new Parca(), ti = Math.floor(s * 7) % 4, ten = rgb(o.etek === 'dans' ? TEN[3] : TEN[ti]), sac = rgb(o.kir ? SK[3] : SK[Math.floor(s * 13) % 3]), kiz = kar(ten, 0xc8553f, 0.55), cy = 0.185;
    const dar = 0.96 + 0.08 * ((s * 3.7) % 1);
    // boyun
    g.don([[0.072, -0.05], [0.06, 0.02], [0.062, 0.1]], (u, v) => koy(ten, 0.9), { nu: 18, nv: 4, oc: (u, v) => 0.2 + 0.3 * v });
    // kafa: elmacık, çene, göz çukuru, alın
    const bas = (a, b) => { let x = sin(a) * cos(b), y = sin(b), z = cos(a) * cos(b); const alt = max(0, -y), on = max(0, z);
      let X = x * 0.143 * dar * (1 - 0.3 * alt ** 1.5), Y = y * 0.172, Zz = z * (z > 0 ? 0.146 : 0.152) * (1 - 0.13 * alt ** 2);
      const goz = ga(abs(X) - 0.053, 0.026) * ga(Y - 0.027, 0.02) * on, ya = ga(abs(X) - 0.073, 0.034) * ga(Y + 0.032, 0.036) * on, ce = ga(X, 0.042) * ga(Y + 0.148, 0.032) * on, ka = ga(abs(X) - 0.05, 0.05) * ga(Y - 0.062, 0.014) * on, ag = ga(X, 0.04) * ga(Y + 0.085, 0.03) * on;
      Zz += -0.013 * goz + 0.009 * ya + 0.014 * ce + 0.006 * ka + 0.006 * ag; X += sign(X) * 0.005 * ya; return [X, cy + Y, Zz]; };
    g.yuz(44, 30, (u, v) => bas(u * PI * 2 + PI, (v - 0.5) * PI), { kapali: true, r: (u, v, q) => { const Y = q[1] - cy, on = q[2] > 0 ? 1 : 0, ya = ga(abs(q[0]) - 0.078, 0.03) * ga(Y + 0.032, 0.03) * on, bur = ga(q[0], 0.022) * ga(Y + 0.012, 0.03) * on, tr = !o.sakal && o.biyik !== false ? ga(Y + 0.12, 0.05) * on * 0.18 : 0; return kar(kar(ten, kiz, 0.42 * ya + 0.22 * bur), 0x6a5a50, tr); },
      oc: (u, v, q) => { const Y = q[1] - cy; return q[2] > 0 ? 0.42 * ga(abs(q[0]) - 0.05, 0.026) * ga(Y - 0.034, 0.014) + 0.3 * yum((-Y - 0.14) / 0.04) + 0.3 * yum((Y - 0.075) / 0.04) : 0.3; } });
    g.cz = 0.3; // yüz çizgileri ince
    // burun: sırt, uç, kanatlar
    g.boru([[0, cy + 0.052, 0.13], [0, cy + 0.028, 0.145], [0, cy + 0.002, 0.164], [0, cy - 0.022, 0.172], [0, cy - 0.034, 0.15]], t => BUR(t)[0], (u, v) => kar(ten, kiz, 0.35 * v), { ns: 14, nk: 10, yon: [1, 0, 0] });
    [-1, 1].forEach(q => { g.kure(q * 0.0145, cy - 0.024, 0.153, 0.0105, 0.009, 0.013, kar(ten, kiz, 0.3), { nu: 9, nv: 6 }); g.kure(q * 0.009, cy - 0.0325, 0.158, 0.0045, 0.0025, 0.005, 0x6b3a2c, { nu: 6, nv: 4 }); });
    [-1, 1].forEach(q => {
      const gx = q * 0.0535, gy = cy + 0.0265, gz = 0.1225, G = { d: D.GOZ, faz: gy };
      // göz akı, iris, bebek, ışık; üst kapak çizgisi kırpınca iner
      g.kure(gx, gy, gz, 0.0255, 0.0128, 0.0125, 0xfbf6ea, { nu: 16, nv: 8, ey: q * 0.32, ...G });
      g.kure(gx - q * 0.001, gy, gz + 0.0095, 0.0098, 0.0112, 0.0052, [0x3a2415, 0x4b3018, 0x2c3a2a][Math.floor(s * 5) % 3], { nu: 12, nv: 7, ey: q * 0.2, ...G });
      g.kure(gx - q * 0.001, gy, gz + 0.0132, 0.0052, 0.006, 0.0024, 0x0d0a08, { nu: 9, nv: 5, ...G });
      g.kure(gx + 0.0035, gy + 0.004, gz + 0.0152, 0.0022, 0.0024, 0.0012, 0xffffff, { nu: 6, nv: 4, ...G });
      const kap = (dy, k, h, r) => g.boru([-1, -0.5, 0, 0.5, 1].map(t => [gx + t * 0.0285, gy + dy + h * (1 - t * t) + (t * q > 0 ? 0.0025 * abs(t) : 0), gz + 0.0105 - 0.012 * t * t * (t * q > 0 ? 1.5 : 0.5)]), t => k * (0.35 + sin(t * PI) * 0.75), r, { ns: 8, nk: 6, ...G });
      kap(-0.0005, 0.0046, 0.0125, 0x1d130d); kap(0.0002, 0.002, -0.0125, 0x7a4a35);
      // kaş
      g.boru([[q * 0.02, cy + 0.054, 0.142], [q * 0.045, cy + 0.066, 0.1405], [q * 0.072, cy + 0.0635, 0.124], [q * 0.09, cy + 0.051, 0.104]], t => 0.0068 * (1 - 0.72 * t), sac, { ns: 7, nk: 6, yas: 0.6 });
      // kulak
      g.kure(q * 0.139 * dar, cy - 0.004, -0.008, 0.012, 0.034, 0.02, ten, { nu: 10, nv: 8, ez: q * -0.12 }); g.boru([[q * 0.145 * dar, cy - 0.034, -0.002], [q * 0.153 * dar, cy, -0.024], [q * 0.153 * dar, cy + 0.028, -0.012], [q * 0.146 * dar, cy + 0.026, 0.008]], 0.0055, kar(ten, kiz, 0.25), { ns: 7, nk: 5 });
      // şakak saçı
      g.kure(q * 0.128 * dar, cy + 0.03, 0.03, 0.012, 0.045, 0.03, sac, { nu: 8, nv: 6, d: D.SAC });
    });
    // ağız: içi koyu, üst dudak durur, alt dudak konuşurken iner
    g.kure(0, cy - 0.076, 0.13, 0.021, 0.0075, 0.009, 0x4a1a16, { nu: 12, nv: 6 });
    g.boru([[-0.028, cy - 0.074, 0.126], [-0.011, cy - 0.0675, 0.1395], [0, cy - 0.07, 0.1412], [0.011, cy - 0.0675, 0.1395], [0.028, cy - 0.074, 0.126]], t => 0.0062 * (0.35 + 0.65 * sin(t * PI)), kar(ten, 0xa8392f, 0.62), { ns: 10, nk: 6 });
    g.boru([[-0.026, cy - 0.0765, 0.126], [0, cy - 0.0835, 0.14], [0.026, cy - 0.0765, 0.126]], t => 0.0078 * (0.3 + 0.7 * sin(t * PI)), kar(ten, 0xb8473a, 0.6), { ns: 10, nk: 6, d: D.AGIZ, faz: 0.8 });
    g.cz = 0.7;
    if (o.sakal) { // tel tel sakal: uca doğru sivrilir
      const uz = 0.1 + 0.08 * ((s * 5.3) % 1);
      g.yuz(44, 14, (u, v) => { const a = (u - 0.5) * PI * 1.16, yv = 0.085 * sat((abs(u - 0.5) - 0.32) / 0.18), tel = 1 + 0.045 * cos(u * PI * 26 + v * 3), k = (1 - 0.72 * v ** 1.5); return [sin(a) * 0.138 * dar * k * tel, cy - 0.052 + yv * (1 - v) - 0.028 * ga(u - 0.5, 0.13) * (1 - v) - v * (0.085 + uz * ga(u - 0.5, 0.24)), 0.012 + cos(a) * 0.126 * (1 - 0.35 * v * v) * tel + 0.03 * sin(v * PI * 0.9) * ga(u - 0.5, 0.25)]; }, { r: (u, v) => koy(sac, 0.85 + 0.45 * (0.5 + 0.5 * cos(u * PI * 26 + v * 3))), d: D.SAC, faz: 0.55, w: (u, v) => 0.12 * v });
    }
    if (o.biyik !== false) [-1, 1].forEach(q => g.boru([[q * 0.002, cy - 0.053, 0.153], [q * 0.022, cy - 0.058, 0.152], [q * 0.047, cy - 0.066, 0.136], [q * 0.066, cy - 0.058, 0.121], [q * 0.071, cy - 0.046, 0.117]], t => 0.0115 * (0.55 + 0.6 * sin(min(1, t * 1.5) * PI * 0.62)) * (1 - t * 0.78), (u) => koy(sac, 0.85 + 0.35 * u), { ns: 11, nk: 8, d: D.SAC }));
    g.cz = 1; baslik(g, o, s); return g.bitir();
  }
  function baslik(g, o, s) {
    const b = o.bas || 'sarik', br = o.basRenk, dil = (n, k) => a => 1 + k * (abs(cos(a * n / 2)) - 0.5), dilO = n => u => 0.65 * (1 - abs(cos(u * PI * n))) ** 2;
    // sarım: eğik, yassı bez katları
    const sar = (n, y0, y1, R, k, bez = [P.beyaz, 0xf7f1e2, 0xe9dfc6]) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, q = R(t), e = (i % 2 ? 1 : -1) * (0.2 + 0.1 * ((s * 9 + i) % 1)); g.yuz(40, 8, (u, v) => { const a = u * PI * 2, c = v * PI * 2, rr = q + cos(c) * k * (1 + 0.1 * sin(a * 3 + i * 2)), h = sin(c) * k * 1.12, kiv = 0.004 * sin(c * 4 + a * 2); return [sin(a) * (rr + kiv), lerp(y0, y1, t) + h + sin(a + i * 1.9) * e * q * 0.42, cos(a) * (rr + kiv)]; }, { kapali: true, r: bez[i % 3], d: D.KUMAS, oc: (u, v) => 0.62 * yum((abs(cos(v * PI * 2 - PI / 2 - 0.2)) - 0.55) / 0.45) * (sin(v * PI * 2) < 0 ? 1 : 0.55) }); } };
    if (b === 'sarik') {
      g.don([[0.142, 0.235], [0.185, 0.29], [0.19, 0.37], [0.15, 0.46], [0, 0.49]], P.krem, { nu: 24, nv: 8, oc: 0.4 });
      sar(6, 0.27, 0.45, t => lerp(0.158, 0.105, t ** 1.6) + 0.03 * sin(t * PI), 0.04);
      g.don([[0.082, 0.45], [0.075, 0.53], [0.062, 0.6], [0.03, 0.625], [0, 0.63]], br ?? P.kirmizi, { nu: 32, nv: 8, boz: dil(8, 0.09), d: D.KUMAS, oc: u => dilO(8)(u) }); g.kure(0, 0.637, 0, 0.013, 0.013, 0.013, P.altin, { nu: 8, nv: 6 });
      g.boru([[0.12, 0.42, 0.1], [0.17, 0.34, 0.075], [0.172, 0.22, 0.02], [0.155, 0.1, -0.02]], t => 0.02 * (0.7 + 0.5 * sin(t * PI)), P.beyaz, { ns: 8, nk: 7, yas: 0.45, d: D.KUMAS, w: 0.2 });
    } else if (b === 'kavuk' || b === 'kallavi') {
      const K = b === 'kavuk' ? [[0.146, 0.24], [0.172, 0.34], [0.204, 0.5], [0.212, 0.62], [0.19, 0.72], [0.1, 0.775], [0, 0.785]] : [[0.146, 0.24], [0.156, 0.42], [0.18, 0.66], [0.202, 0.86], [0.2, 0.96], [0.12, 1.025], [0, 1.035]];
      g.don(K, br ?? P.beyaz, { nu: 72, nv: 18, boz: dil(18, 0.055), d: D.KUMAS, oc: u => dilO(18)(u) * 0.8 });
      sar(3, 0.25, 0.32, () => 0.155, 0.034);
      if (b === 'kavuk') g.halka(0.21, 0.011, 0.55, P.altin, { ex: 0.32, d: D.BORDUR, nu: 40 }); else [0.5, -0.5].forEach(e => g.halka(0.186, 0.012, 0.66, P.altin, { ez: e, d: D.BORDUR, nu: 40 }));
      // sorguç: tüy ve taş
      g.kure(0, 0.4, 0.178, 0.02, 0.026, 0.012, P.altin, { nu: 10, nv: 7 }); g.kure(0, 0.4, 0.189, 0.0095, 0.013, 0.007, P.lal, { nu: 8, nv: 6 });
      [-0.35, 0, 0.35].forEach(e => g.boru([[0, 0.42, 0.18], [e * 0.05, 0.52, 0.205], [e * 0.16, 0.63, 0.215], [e * 0.3, 0.69, 0.235]], t => 0.0145 * sin(min(1, t * 1.15 + 0.08) * PI * 0.9) + 0.002, e ? P.beyaz : P.krem, { ns: 9, nk: 6, yas: 0.35, d: D.SAC, w: 0.3 }));
    } else if (b === 'bork') {
      g.don([[0.152, 0.235], [0.147, 0.4], [0.14, 0.6], [0.1, 0.655], [0, 0.66]], P.beyaz, { nu: 28, nv: 8, d: D.KUMAS });
      g.yuz(10, 12, (u, v) => { const x = (u - 0.5) * lerp(0.21, 0.27, v), t = v * 1.0; return [x, 0.655 - 0.5 * t + 0.045 * sin(t * PI), 0.02 - 0.2 * yum(t * 2.4) - 0.035 * sin(t * PI) - 0.25 * x * x + 0.006 * cos(u * 14)]; }, { r: P.beyaz, d: D.KUMAS, w: (u, v) => 0.45 * v, oc: u => 0.3 * (0.5 - 0.5 * cos(u * 14)) });
      g.halka(0.15, 0.03, 0.262, P.altin, { yas: 1.15, d: D.BORDUR }); g.don([[0.03, 0.27], [0.036, 0.35], [0.028, 0.43], [0, 0.445]], P.altin, { nu: 12, nv: 6, m: new T.Matrix4().makeTranslation(0, 0, 0.152) });
      g.kure(0, 0.34, 0.187, 0.012, 0.016, 0.008, P.firuze, { nu: 8, nv: 6 });
    } else if (b === 'kulah') {
      g.don([[0.154, 0.235], [0.156, 0.31], [0.126, 0.42], [0.066, 0.52], [0, 0.565]], br ?? P.kirmizi, { nu: 48, nv: 12, boz: dil(12, 0.06), d: D.KUMAS, oc: u => dilO(12)(u) * 0.8 });
      g.halka(0.157, 0.024, 0.255, P.altin, { yas: 1.2, d: D.BORDUR }); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; g.kure(sin(a) * 0.176, 0.228, cos(a) * 0.176, 0.009, 0.013, 0.009, i % 2 ? P.altin : P.beyaz, { nu: 6, nv: 5 }); }
      g.boru([[0, 0.56, 0], [0.05, 0.585, 0.01], [0.1, 0.52, 0.03], [0.118, 0.42, 0.045]], 0.006, P.altin, { ns: 7, nk: 5, w: 0.3 }); g.don([[0.004, 0.42], [0.017, 0.39], [0.02, 0.33]], P.altin, { nu: 10, nv: 4, m: new T.Matrix4().makeTranslation(0.118, 0, 0.045), w: 0.3 });
    } else {
      g.don([[0.16, 0.235], [0.157, 0.31], [0.128, 0.375], [0.06, 0.41], [0, 0.415]], br ?? P.yesil, { nu: 48, nv: 10, boz: dil(10, 0.05), d: D.KUMAS, oc: u => dilO(10)(u) * 0.7 });
      g.halka(0.158, 0.02, 0.252, kar(br ?? P.yesil, P.beyaz, 0.72), { yas: 1.4, d: D.KUMAS }); g.kure(0, 0.418, 0, 0.014, 0.012, 0.014, P.altin, { nu: 8, nv: 6 });
    }
  }

  // ---------------------------------------------------------------- kol, el, bacak
  function kolUstu(kol, s) { return new Parca().don([[0, -0.345], [0.066, -0.335], [0.084, -0.28], [0.088, -0.16], [0.091, -0.05], [0.083, 0.035], [0.045, 0.085], [0, 0.094]], kol, { nu: 26, nv: 22, d: D.KUMAS, boz: (a, v) => 1 + 0.045 * sin(v * 30 + cos(a) * 1.6 + s) * ga(v - 0.25, 0.28) + 0.02 * sin(a * 5 + v * 9), oc: (u, v) => 0.42 * sat(0.5 - 0.5 * sin(v * 30 + cos(u * PI * 2) * 1.6 + s)) * ga(v - 0.25, 0.28) }).bitir(); }
  function onKolu(o, kol, ic, kenar, s) {
    const DY = 0.3, g = new Parca(), ten = rgb(o.etek === 'dans' ? TEN[3] : TEN[Math.floor(s * 7) % 4]), kiz = kar(ten, 0xc8553f, 0.4);
    // dış yen: ağzı geniş, dirsekte kırışık; içte dar gömlek kolu
    g.don([[0.118, DY - 0.55], [0.105, DY - 0.5], [0.09, DY - 0.4], [0.084, -0.02], [0.074, 0.045], [0.03, 0.082], [0, 0.085]], kol, { nu: 30, nv: 20, d: D.KUMAS, boz: (a, v) => 1 + 0.05 * sin(v * 26 + cos(a) * 1.8 + s) * ga(v - 0.72, 0.24) + 0.05 * (1 - v) * cos(a * 6 + s), oc: (u, v) => 0.45 * sat(0.5 - 0.5 * sin(v * 26 + cos(u * PI * 2) * 1.8 + s)) * ga(v - 0.72, 0.24), w: (u, v) => 0.3 * (1 - v) ** 3 });
    g.don([[0.121, DY - 0.556], [0.112, DY - 0.505]], o.kolAgzi ?? kenar, { nu: 30, nv: 2, d: D.BORDUR, boz: a => 1 + 0.05 * cos(a * 6 + s), w: 0.3 });
    g.don([[0.118, DY - 0.551], [0.06, DY - 0.5]], koy(ic, 0.5), { nu: 24, nv: 2, oc: 0.8, ters: true });
    g.don([[0.046, DY - 0.592], [0.052, DY - 0.56], [0.058, DY - 0.5]], (u, v) => v < 0.3 ? kar(ic, P.beyaz, 0.5) : rgb(ic), { nu: 18, nv: 5, d: D.KUMAS });
    if (o.yen) g.yuz(7, 12, (u, v) => [(u - 0.5) * lerp(0.12, 0.17, v), DY - 0.3 - v * 0.42, -0.085 - 0.04 * sin(v * 2.4) + 0.01 * cos(u * 12)], { r: o.yen, d: D.KUMAS, w: (u, v) => 0.7 * v, oc: u => 0.35 * (0.5 - 0.5 * cos(u * 12)) });
    // el: ayası, dört parmak (iki boğum), başparmak, tırnak
    const y = DY - 0.585, yan = 1;
    g.kure(0, y - 0.036, 0, 0.0195, 0.044, 0.036, ten, { nu: 14, nv: 10 }); g.kure(0, y + 0.002, 0, 0.022, 0.026, 0.025, ten, { nu: 12, nv: 7 });
    [0.027, 0.0095, -0.0085, -0.0255].forEach((z, i) => { const L = [0.05, 0.057, 0.053, 0.042][i], c = 0.013 + i * 0.002; g.boru([[0, y - 0.062, z], [yan * 0.003, y - 0.066 - L * 0.42, z * 1.06], [yan * (c + 0.004), y - 0.064 - L * 0.8, z * 1.04], [yan * (c + 0.019), y - 0.062 - L * 0.93, z]], t => 0.0096 * (1 - 0.3 * t) * (1 + 0.1 * cos(t * PI * 4)), (u, v) => v > 0.86 ? kar(ten, 0xf6dcc6, 0.6) : kar(ten, kiz, 0.35 * abs(cos(v * PI * 2)) ** 6), { ns: 9, nk: 7 }); g.kure(yan * (c + 0.0195), y - 0.062 - L * 0.93, z, 0.0066, 0.0066, 0.0066, ten, { nu: 7, nv: 5 }); });
    g.boru([[0.002, y - 0.018, 0.027], [0.008, y - 0.038, 0.049], [0.017, y - 0.064, 0.053]], t => 0.0118 * (1 - 0.25 * t), ten, { ns: 7, nk: 7 }); g.kure(0.017, y - 0.0645, 0.053, 0.0088, 0.009, 0.0088, ten, { nu: 7, nv: 5 });
    if (!o.yen && (s * 11) % 1 < 0.5) g.halka(0.0118, 0.0028, y - 0.082, P.altin, { nu: 10, nk: 5, m: new T.Matrix4().makeTranslation(0.002, 0, 0.0095) });
    return [g.bitir(), g.aynala().bitir()];
  }
  function bacakKur(o, ic, s) {
    const g = new Parca(), HB = 0.62, pr = o.pabuc ?? P.kirmizi;
    if (o.etek === 'kisa') { // bol şalvar: bilekte büzgülü
      g.don([[0.062, 0.1], [0.082, 0.125], [0.135, 0.19], [0.168, 0.34], [0.166, 0.5], [0.135, 0.66], [0, 0.72]].map(([r, y]) => [r, y - HB]), ic, { nu: 40, nv: 20, d: D.KUMAS, boz: (a, v) => 1 + 0.1 * (pile(a, 10, s) - 0.5) * (1 - 0.6 * v) + 0.03 * sin(v * 16 + a * 2), oc: (u, v) => (1 - pile(u * PI * 2, 10, s)) * 0.6 * (1 - 0.6 * v) + 0.3 * ga(v, 0.12), w: (u, v) => 0.25 * sin(v * PI) });
      g.halka(0.066, 0.012, 0.115 - HB, P.altin, { d: D.BORDUR, nu: 20 }); g.don([[0.052, 0.04 - HB], [0.056, 0.12 - HB]], P.beyaz, { nu: 16, nv: 2, d: D.KUMAS });
    } else g.don([[0.055, 0.03 - HB], [0.058, 0.35 - HB]], ic, { nu: 14, nv: 3, d: D.KUMAS });
    // ucu kalkık pabuç: taban, saya, dikiş, ponpon
    const uz = v => lerp(-0.072, 0.232, v), kal = v => [0.05, 0.068, 0.07, 0.064, 0.07, 0.072, 0.056, 0.03, 0.012], S = egri(kal().map(q => [q])), H = egri([[0.078], [0.098], [0.1], [0.088], [0.068], [0.056], [0.046], [0.03], [0.014]]), Y = egri([[0.012], [0.008], [0.006], [0.008], [0.004], [0.004], [0.018], [0.05], [0.112]]);
    g.yuz(20, 20, (u, v) => { const a = u * PI * 2, w = S(v)[0], h = H(v)[0], ys = cos(a); return [sin(a) * w * (ys < 0 ? 1.02 : 1), -HB + Y(v)[0] + (ys < 0 ? 0.004 * (1 + ys) : h * ys ** 0.9), uz(v) - (v > 0.88 ? (v - 0.88) * 0.32 : 0)]; }, { kapali: true, r: (u, v) => abs(u - 0.5) < 0.21 ? 0x4a3020 : v < 0.12 ? koy(pr, 0.82) : rgb(pr), oc: (u) => 0.4 * ga(abs(u - 0.5) - 0.24, 0.05), d: D.KUMAS });
    g.kure(0, -HB + 0.13, 0.214, 0.014, 0.014, 0.014, P.altin, { nu: 8, nv: 6 }); g.boru([[-0.05, -HB + 0.066, 0.07], [0, -HB + 0.092, 0.086], [0.05, -HB + 0.066, 0.07]], 0.005, P.altin, { ns: 7, nk: 5 });
    return g.bitir();
  }

  // ---------------------------------------------------------------- fil: buruşuk deri, kepçe kulak, işlemeli çul, dilimli tahtırevan
  function fil(q = 1) {
    const N = n => Math.max(6, Math.round(n * q)), F = rgb(P.fil), KF = koy(F, 0.72), PF = kar(F, 0xd8949a, 0.45), bur = (x, y, z) => 0.5 + 0.25 * sin(y * 31 + sin(x * 9 + z * 5) * 2.2) + 0.25 * sin(z * 27 + sin(y * 11) * 2), deri = (u, v, p) => koy(F, 0.97 + 0.1 * bur(...p)), koc = (u, v, p) => 0.2 * (1 - bur(...p));
    const g = new Parca(), YB = egri([[1.72, 0.05, 0.05], [1.88, 0.62, 0.66], [1.96, 0.9, 0.88], [1.92, 0.99, 0.95], [1.93, 0.98, 0.92], [2.02, 0.88, 0.88], [2.15, 0.7, 0.78], [2.22, 0.5, 0.6]]);
    g.yuz(N(56), N(44), (u, v) => { const a = u * PI * 2, [y, rx, ry] = YB(v), z = lerp(-1.62, 1.42, v), al = cos(a) < 0 ? 1.04 : 1, bel = 1 + 0.03 * ga(cos(a) - 0.98, 0.09); return [sin(a) * rx * (1 + 0.008 * bur(a, z, z)), y + cos(a) * ry * al * bel, z]; }, { kapali: true, r: deri, d: 23, oc: (u, v, p) => koc(u, v, p) + 0.5 * yum((1.35 - p[1]) / 0.4) });
    // baş: çift tümsek alın, yanak, çene
    g.yuz(N(48), N(34), (u, v) => { const a = u * PI * 2 + PI, b = (v - 0.5) * PI, x = sin(a) * cos(b), y = sin(b), z = cos(a) * cos(b), t = ga(abs(x) - 0.42, 0.34) * ga(y - 0.75, 0.42), on = max(0, z), al = max(0, -y);
      return [x * 0.6 * (1 - 0.28 * al) * (1 + 0.1 * ga(y + 0.1, 0.4)), 2.3 + y * 0.72 + t * 0.13, 1.5 + z * 0.58 * (1 - 0.1 * ga(y - 0.12, 0.25)) + on * 0.1 * ga(x, 0.4) * al - 0.05 * on * ga(abs(x) - 0.62, 0.2) * ga(y - 0.18, 0.2)]; }, { kapali: true, r: (u, v, p) => kar(koy(F, 0.92 + 0.15 * bur(...p)), PF, 0.3 * ga(p[1] - 2.25, 0.3) * yum((p[2] - 1.8) / 0.2)), d: 23, oc: koc });
    [-1, 1].forEach(s => {
      const ex = s * 0.5, ey = 2.42, ez = 1.835; g.kure(ex, ey, ez, 0.05, 0.075, 0.1, KF, { nu: N(16), nv: N(10), ey: s * 0.5 }); g.kure(ex + s * 0.036, ey, ez + 0.038, 0.036, 0.037, 0.055, 0xf4ead2, { nu: 14, nv: 9, ey: s * 0.5, d: D.GOZ, faz: ey }); g.kure(ex + s * 0.058, ey, ez + 0.052, 0.022, 0.028, 0.034, 0x3a2212, { nu: 12, nv: 8, ey: s * 0.5, d: D.GOZ, faz: ey }); g.kure(ex + s * 0.077, ey + 0.012, ez + 0.066, 0.006, 0.007, 0.007, 0xffffff, { nu: 6, nv: 5, d: D.GOZ, faz: ey });
      for (let i = 0; i < 5; i++) g.boru([[ex + s * 0.03, ey + 0.03 + i * 0.006, ez - 0.02 + i * 0.024], [ex + s * 0.08, ey + 0.046 + i * 0.009, ez - 0.02 + i * 0.03]], t => 0.005 * (1 - t * 0.7), 0x1d1712, { ns: 2, nk: 4, d: D.GOZ, faz: ey + 0.01 });
      // fildişi ve altın bilezikleri
      const DS = [[s * 0.27, 2.08, 1.6], [s * 0.33, 1.72, 2.12], [s * 0.36, 1.6, 2.4], [s * 0.31, 1.66, 2.68], [s * 0.24, 1.82, 2.86]]; g.boru(DS, t => 0.074 * (1 - 0.88 * t ** 1.7), (u, v) => kar(0xe6d6ae, 0xfcf6e6, v), { ns: N(20), nk: N(12) });
      g.boru([[s * 0.25, 2.14, 1.55], [s * 0.285, 1.99, 1.78], [s * 0.315, 1.85, 1.97], [s * 0.325, 1.81, 2.02]], t => 0.13 - 0.03 * t + 0.012 * sin(t * 20), PF, { ns: N(12), nk: N(14), d: 23 }); // dişin çıktığı deri kıvrımı
      [0.36, 0.56].forEach((t, i) => { const e = egri(DS), a = e(t - 0.03), b = e(t + 0.03); g.boru([a, b], 0.082 - i * 0.012, P.altin, { ns: 2, nk: 12, d: D.BORDUR }); });
    });
    // alt dudak
    g.boru([[0, 1.86, 1.72], [0, 1.74, 1.9], [0, 1.7, 2.06]], t => 0.17 * (1 - 0.72 * t), PF, { ns: 6, nk: N(12) });
    // çul: gövdeyi saran işlemeli örtü, bordür, püsküller
    const cul = (a, z, k) => { const v = (z + 1.62) / 3.04, [y, rx, ry] = YB(v); return [sin(a) * rx * k * (1 + 0.012 * sin(z * 9 + a * 2) * abs(sin(a))), y + cos(a) * ry * k, z]; }, A = 1.82, z0 = -1.2, z1 = 0.98;
    g.yuz(N(44), N(26), (u, v) => cul((u - 0.5) * 2 * A, lerp(z0, z1, v), 1.045), { r: P.yesil, d: D.ISLEME, oc: (u, v, p) => 0.3 * sat(0.5 - 0.5 * sin(p[2] * 9)) * abs(u - 0.5) * 2 });
    [[0.05, 1.06, P.altin], [0.22, 1.052, P.kirmizi]].forEach(([w, k, r]) => { [-1, 1].forEach(s => g.yuz(2, N(26), (u, v) => cul(s * (A - w * u), lerp(z0, z1, v), k), { r, d: D.BORDUR })); [0, 1].forEach(e => g.yuz(N(44), 2, (u, v) => cul((u - 0.5) * 2 * A, e ? z1 - w * v : z0 + w * v, k), { r, d: D.BORDUR })); });
    [-1, 1].forEach(s => { for (let i = 0; i < 15; i++) { const e = cul(s * A, lerp(z0 + 0.03, z1 - 0.03, i / 14), 1.06), r = i % 2 ? P.kirmizi : P.altin; g.kure(e[0], e[1] - 0.03, e[2], 0.03, 0.03, 0.03, P.altin, { nu: 8, nv: 5 }); g.don([[0.04, -0.2], [0.032, -0.1], [0.012, 0]], r, { nu: 9, nv: 3, w: 0.6, m: new T.Matrix4().makeTranslation(e[0], e[1] - 0.04, e[2]) }); } });
    // alınlık ve göğüs kayışı
    g.yuz(N(16), N(14), (u, v) => { const w = (1 - v) ** 0.8 * 0.36, x = (u - 0.5) * 2 * w, y = lerp(3.02, 2.22, v); return [x, y - 0.1 * (x / 0.4) ** 2, 1.7 + 0.46 * sat(1 - (v - 1.02) ** 2 * 0.9) - 0.42 * x * x]; }, { r: P.kirmizi, d: D.ISLEME }); g.kure(0, 2.2, 2.07, 0.05, 0.06, 0.03, P.altin, { nu: 10, nv: 7 }); g.don([[0.05, -0.22], [0.04, -0.1], [0.012, 0]], P.altin, { nu: 10, nv: 4, w: 0.5, m: new T.Matrix4().makeTranslation(0, 2.16, 2.09) });
    g.boru([-1, -0.6, 0, 0.6, 1].map(t => [t * 0.84, 2.35 - 0.95 * (1 - t * t), 1.05 + 0.32 * (1 - t * t)]), 0.05, P.kirmizi, { ns: N(22), nk: 8, yas: 0.6, d: D.BORDUR }); for (let i = -3; i <= 3; i++) { const t = i / 3.6, x = t * 0.84, y = 2.3 - 0.95 * (1 - t * t), z = 1.08 + 0.34 * (1 - t * t); g.kure(x, y - 0.07, z, 0.045, 0.05, 0.045, P.altin, { nu: 10, nv: 7 }); }
    // tahtırevan
    const M = (x, y, z, ry = 0) => new T.Matrix4().makeRotationY(ry).setPosition(x, y, z - 0.1), kutu = (w, h, e, x, y, z, r, o = {}) => { for (let k = 0; k < 4; k++) { const a = k * PI / 2, L = k % 2 ? e : w, U = k % 2 ? w : e; g.yuz(1, 1, (u, v) => [(u - 0.5) * L, (v - 0.5) * h, U / 2], { r, ...o, m: new T.Matrix4().makeTranslation(x, y, z - 0.1).multiply(new T.Matrix4().makeRotationY(a)) }); } g.yuz(1, 1, (u, v) => [x + (u - 0.5) * w, y + h / 2, z - 0.1 + (0.5 - v) * e], { r }); };
    kutu(1.62, 0.12, 1.72, 0, 2.93, 0, P.kirmizi, { d: D.BORDUR }); kutu(1.44, 0.46, 1.44, 0, 3.2, 0, P.pembe, { d: D.ISLEME }); kutu(1.54, 0.07, 1.54, 0, 3.455, 0, P.altin, { d: D.BORDUR }); kutu(1.52, 0.05, 1.52, 0, 3.0, 0, P.altin, { d: D.BORDUR });
    for (let k = 0; k < 4; k++) { const a = k * PI / 2; for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * 1.32; g.don([[0.03, 3.48], [0.045, 3.53], [0.02, 3.6], [0.03, 3.66]], P.beyaz, { nu: 8, nv: 5, m: new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(x, 0, 0.7)).premultiply(M(0, 0, 0)) }); }
      g.boru([[-0.72, 3.68, 0.7], [0.72, 3.68, 0.7]], 0.028, P.altin, { ns: 2, nk: 7, m: new T.Matrix4().makeRotationY(a).premultiply(M(0, 0, 0)) });
      // direk: burmalı; köşede toplanmış perde
      g.don([[0.05, 3.46], [0.036, 3.55], [0.034, 4.3], [0.055, 4.42]], P.altin, { nu: 12, nv: 16, boz: (x, v) => 1 + 0.16 * sin(x * 2 + v * 34), m: new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0.68, 0, 0.68)).premultiply(M(0, 0, 0)) });
      g.don([[0.1, 3.7], [0.05, 3.95], [0.13, 4.4]], P.firuze, { nu: 18, nv: 8, boz: x => 1 + 0.2 * cos(x * 7), d: 23, w: (u, v) => 0.6 * (1 - v), oc: u => 0.4 * (0.5 - 0.5 * cos(u * PI * 14)), m: new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0.6, 0, 0.6)).premultiply(M(0, 0, 0)) });
      // saçak ve püskül
      g.yuz(N(28), 3, (u, v) => { const dl = abs(sin(u * PI * 7)); return [(u - 0.5) * 1.66, 4.45 - v * (0.1 + 0.09 * dl), 0.83 + 0.012 * v]; }, { r: (u, v) => v > 0.7 ? rgb(P.altin) : (Math.floor(u * 7) % 2 ? rgb(P.kirmizi) : rgb(P.firuze)), w: (u, v) => 0.4 * v, m: new T.Matrix4().makeRotationY(a).premultiply(M(0, 0, 0)) }); }
    // dilimli kubbe dam
    g.yuz(N(64), N(16), (u, v) => { const a = u * PI * 2, kos = 1 / max(abs(cos(a)), abs(sin(a))), R = egri([[0.86], [0.8], [0.56], [0.42], [0.3], [0.1], [0]])(v)[0], y = egri([[4.44], [4.52], [4.62], [4.82], [5.02], [5.16], [5.2]])(v)[0], q = R * lerp(kos * 0.985, 1, yum(v / 0.4)) * (1 + 0.05 * abs(cos(a * 8)) * yum(v / 0.35)); return [sin(a) * q, y, cos(a) * q - 0.1]; }, { kapali: true, r: (u, v) => v < 0.12 ? rgb(P.altin) : Math.floor(u * 16 + 0.5) % 2 ? rgb(P.kirmizi) : koy(P.kirmizi, 0.84), d: 23, oc: u => 0.5 * (1 - abs(cos(u * PI * 16))) ** 2 });
    g.don([[0.03, 5.18], [0.075, 5.25], [0.03, 5.32], [0.05, 5.38], [0.018, 5.44], [0.014, 5.56], [0, 5.6]], P.altin, { nu: 14, nv: 16, m: M(0, 0, 0) }); g.boru([[0.05, 5.76, -0.1], [-0.045, 5.74, -0.1], [-0.05, 5.62, -0.1], [0.02, 5.58, -0.1], [0.07, 5.63, -0.1]], t => 0.02 * sin(t * PI * 0.94 + 0.09) + 0.003, P.altin, { ns: 14, nk: 7 });
    // yolcular
    [[-0.3, { kaftan: P.yesil, ic: P.krem, sakal: true, bas: 'kavuk', basRenk: P.beyaz }, 0.2], [0.32, { kaftan: P.kirmizi, ic: P.lacivert, bas: 'sarik', desen: 1 }, -0.25]].forEach(([x, o, ry]) => { const m = new T.Matrix4().compose(new T.Vector3(x, 2.72, -0.02), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(0.86, 0.86, 0.86)); g.geo(govdeUst(o, o.kaftan, o.ic, P.altin, o.desen, 1.3 + x), m); g.geo(basKur(o, 2.1 + x * 3), m.clone().multiply(new T.Matrix4().makeTranslation(0, 1.48, 0)).multiply(new T.Matrix4().makeScale(0.88, 0.88, 0.88))); });
    const b = new Parca(); b.don([[0.36, 0], [0.37, 0.07], [0.315, 0.2], [0.285, 0.5], [0.3, 0.78], [0.345, 1.02], [0.42, 1.35], [0.36, 1.66], [0, 1.78]].map(([r, y]) => [r, y - 1.5]), (u, v, p) => koy(F, 0.95 + 0.1 * bur(...p)), { nu: N(32), nv: N(40), d: 23, boz: (a, v) => 1 + 0.02 * sin(v * 70) * ga(v - 0.42, 0.25), oc: (u, v, p) => koc(u, v, p) + 0.3 * sat(sin(v * 70)) * ga(v - 0.42, 0.25) });
    [-1.5, -0.75, 0, 0.75, 1.5].forEach(t => b.kure(sin(t * 0.62) * 0.335, 0.075 - 1.5, cos(t * 0.62) * 0.335, 0.075, 0.075, 0.045, 0xd9cdb4, { nu: 10, nv: 7, ey: t * 0.62 })); b.halka(0.315, 0.032, 0.36 - 1.5, P.altin, { nu: 28, d: D.BORDUR }); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; b.kure(sin(a) * 0.35, 0.3 - 1.5, cos(a) * 0.35, 0.026, 0.032, 0.026, P.altin, { nu: 7, nv: 5 }); }
    const ky = new Parca(); ky.boru([[0, 0.02, 0], [0, -0.4, -0.03], [0, -0.85, 0.02]], t => 0.062 * (1 - 0.55 * t), F, { ns: 12, nk: 9 }); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; ky.boru([[0, -0.82, 0.02], [sin(a) * 0.05, -0.98, 0.02 + cos(a) * 0.05], [sin(a) * 0.035, -1.14, 0.02 + cos(a) * 0.035]], t => 0.017 * (1 - 0.8 * t), P.siyah, { ns: 4, nk: 4 }); }
    // kulak: damarlı, dalgalı kenarlı kepçe; iç yüzü pembe
    const kulak = [-1, 1].map(s => { const k = new Parca(), KN = egri([[0.42, 0.45], [0.62, 0.5], [0.85, 0.3], [0.92, -0.05], [0.8, -0.45], [0.55, -0.86], [0.3, -0.98], [0.14, -0.62], [0.02, -0.3]]); const f = (u, v, d2) => { const [x, y] = KN(u), r = v ** 0.85, dal = 0.05 * sin(u * 17) * r * r, by2 = lerp(0.32, -0.32, u); return [s * lerp(0, x * 0.9, r), lerp(by2, y, r) - 0.05, 0.12 * sin(r * PI * 0.9) + dal - 0.1 * r * r + d2 * (1 - r * 0.75)]; };
      k.yuz(N(34), N(14), (u, v) => f(u, v, -0.035), { r: (u, v, p) => koy(F, 0.9 + 0.13 * bur(...p)), d: 23, oc: (u, v) => 0.35 * (1 - v) }); k.yuz(N(34), N(14), (u, v) => f(u, v, 0.035), { r: (u, v) => kar(F, 0xdc9aa0, 0.62 * yum(v / 0.3) * (1 - 0.35 * v) * (0.8 + 0.2 * abs(sin(u * 22)))), d: 23, oc: (u, v) => 0.45 * (1 - v) }); return k.bitir(); });
    // hortum halkaları: alt alta binen boğumlar
    const hor = []; for (let i = 0; i < 6; i++) { const h = new Parca(), r0 = 0.205 - i * 0.022, r1 = r0 - 0.024; h.don([[r1 * 0.6, -0.36], [r1, -0.33], [r0, 0.02], [r0 * 0.7, 0.1]], (u, v, p) => kar(koy(F, 0.9 + 0.12 * bur(p[0], p[1] + i, p[2])), PF, 0.05 + 0.05 * i), { nu: N(24), nv: N(20), d: 23, boz: (a, v) => 1 + 0.045 * sin(v * 26), oc: (u, v) => 0.5 * sat(-sin(v * 26)) });
      if (i === 5) { h.don([[0.03, -0.34], [0.07, -0.365], [0.075, -0.33]], PF, { nu: 14, nv: 3 }); for (let q2 = 0; q2 < 16; q2++) { const a = q2 * 2.4, r = 0.05 + (q2 % 4) * 0.05, L = 0.5 + (q2 % 3) * 0.14; h.boru([[0, -0.26, 0.02], [sin(a) * r * 0.6, -0.26 - L * 0.5, cos(a) * r * 0.6], [sin(a) * r * 1.7, -0.26 - L, cos(a) * r * 1.7]], t => 0.024 * sin(t * PI * 0.9 + 0.2), q2 % 2 ? P.yesil : P.kyesil, { ns: 6, nk: 4, yas: 0.3, w: 0.5 }); } } hor.push(h.bitir()); }
    return { gov: g.bitir(), bacak: b.bitir(), kuyruk: ky.bitir(), kulak, hortum: hor };
  }

  // seyirci: yüzü, sarığı, sakalı, kuşağı ve kolları olan ama kalabalık için hafif tutulan kişi
  function seyirci(g, m, { r, sap, sakal, ks, faz }) {
    const ek = (o = {}) => ({ m, faz, ...o }), ten = [P.ten, 0xe2b98c, 0xd9a878][Math.floor(faz * 97) % 3], bz = a => 1 + 0.05 * cos(a * 7 + faz * 30);
    g.don([[0.34, 0], [0.3, 0.45], [0.25, 0.92], [0.27, 1.22], [0.2, 1.4], [0.07, 1.5]], r, ek({ nu: 18, nv: 9, sz: 0.76, boz: (a, v) => lerp(bz(a), 1, sat(v * 1.6)), d: D.KUMAS, oc: (u, v) => 0.4 * (0.5 - 0.5 * cos(u * PI * 14 + faz * 30)) * (1 - v) })); g.halka(0.255, 0.04, 0.98, ks, ek({ nu: 14, nk: 5, sz: 0.76, d: D.KUSAK })); g.yuz(2, 4, (u, v) => [(u - 0.5) * 0.12 * (0.3 + v), 1.05 + v * 0.38, 0.215 - 0.1 * v * v], ek({ r: P.krem }));
    g.kure(0, 1.63, 0, 0.135, 0.165, 0.142, ten, ek({ nu: 12, nv: 9 })); g.kure(0, 1.615, 0.142, 0.018, 0.028, 0.024, kar(ten, 0xc8553f, 0.25), ek({ nu: 6, nv: 5 })); [-1, 1].forEach(q => { g.kure(q * 0.05, 1.655, 0.126, 0.02, 0.012, 0.012, 0x1d130d, ek({ nu: 7, nv: 4 })); g.boru([[q * 0.02, 1.685, 0.135], [q * 0.08, 1.685, 0.112]], 0.007, P.sakal, ek({ ns: 2, nk: 4 })); g.boru([[q * 0.24, 1.32, 0], [q * 0.33, 1.1, 0.05], [q * 0.29, 0.98, 0.14]], t => 0.075 - 0.015 * t, r, ek({ ns: 4, nk: 7, d: D.KUMAS })); g.kure(q * 0.3, 1.05, 0.13, 0.05, 0.065, 0.045, ten, ek({ nu: 7, nv: 5, d: 6 })); });
    if (sakal) g.kure(0, 1.53, 0.07, 0.105, 0.12, 0.085, P.sakal, ek({ nu: 10, nv: 6, d: D.SAC })); else g.boru([[-0.06, 1.578, 0.125], [0, 1.592, 0.15], [0.06, 1.578, 0.125]], t => 0.012 * sin(t * PI) + 0.003, P.sakal, ek({ ns: 5, nk: 5 }));
    if (sap < 0.55) { [0, 1, 2].forEach(i => g.halka(0.145 - i * 0.022, 0.045, 1.735 + i * 0.055, i % 2 ? 0xe9dfc6 : P.beyaz, ek({ nu: 14, nk: 5, ex: (i % 2 ? 0.2 : -0.2), d: D.KUMAS }))); g.don([[0.07, 1.86], [0.05, 1.96], [0, 1.98]], ks, ek({ nu: 9, nv: 3 })); }
    else if (sap < 0.8) g.don([[0.15, 1.7], [0.19, 1.9], [0.17, 2.08], [0, 2.14]], P.beyaz, ek({ nu: 20, nv: 6, boz: a => 1 + 0.05 * abs(cos(a * 5)), d: D.KUMAS })); else g.don([[0.15, 1.7], [0.14, 1.88], [0, 1.93]], P.kirmizi, ek({ nu: 14, nv: 4 }));
  }

  const on = new Map();
  // parçalar sırayla (kare başına bir tane) kurulur ki oyun takılmasın
  function insanAdim(o) {
    const an = JSON.stringify(o); let k = on.get(an); if (k) return k;
    const kaftan = o.kaftan ?? P.kirmizi, ic = o.ic ?? P.lacivert, kol = o.kol ?? kaftan, kenar = o.kenar ?? P.altin;
    let h = 7; for (const c of an) h = (h * 31 + c.charCodeAt(0)) % 9973; const s = h / 9973 * 6; // kişiye özel ama hep aynı
    const is = [() => { k.bas = basKur(o, s); }, () => { k.govde = etekler(o, kaftan, ic, kenar, o.desen, s); }, () => { k.ust = govdeUst(o, kaftan, ic, kenar, o.desen, s); }, () => { k.kolU = kolUstu(kol, s); }, () => { [k.sag, k.sol] = onKolu(o, kol, ic, kenar, s); }, () => { k.bacak = bacakKur(o, ic, s); k.tamam = true; }];
    k = { tamam: false, adim() { const f = is.shift(); sik = SIK; if (f) f(); sik = 1; } }; on.set(an, k); return k;
  }
  return { insanAdim, fil, seyirci, Parca, egri, D, kar, koy };
}
