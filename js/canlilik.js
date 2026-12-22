// Nakkaşın İzinde — 6. bölüm: çevrenin canlılığı ve son görüntü katmanı.
// Kelebekler, uçuşan yapraklar, güvercin sürüsü, ateş böcekleri, ufuktaki şehir, ayak tozu ve parıltı.
// Hareketlerin tamamı ekran kartında hesaplanır; yavaşlayan cihazda (kademe) kendiliğinden azalır.
export function canlilikKur({ T, R, sahne, gokGrubu, ortak, GL, hafif, zeminY }) {
  const { PI, sin, cos, abs, max, min, floor } = Math, rs = i => { const x = sin(i * 127.1 + 11.7) * 43758.5453; return x - floor(x); };
  const uKam = { value: new T.Vector3() }, uYer = { value: 0 }, uVar = { value: 1 };
  const ort = { uZaman: ortak.uZaman, uGece: ortak.uGece, uKam, uYer, uVar };
  const kopya = (kose, ix, n, mat, sira) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(kose, 3)); g.setIndex(ix); const t = new Float32Array(n * 4); for (let i = 0; i < t.length; i++) t[i] = rs(i + n * 3.3); g.setAttribute('aT', new T.InstancedBufferAttribute(t, 4)); g.instanceCount = n; const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = sira; sahne.add(m); return m; };

  // ---------- kelebekler: iki kanat, gövde; oyuncunun çevresindeki kutuda dolaşır
  const kelK = [], kelI = []; [-1, 1].forEach(s => { const b = kelK.length / 3; [[0, .1], [.32, .34], [.5, .2], [.4, 0], [.26, -.06], [.34, -.26], [.16, -.34], [0, -.12]].forEach(([x, z]) => kelK.push(x * s, 0, -z)); for (let i = 1; i < 7; i++) kelI.push(b, b + i, b + i + 1); });
  const kelebek = kopya(kelK, kelI, hafif ? 9 : 22, new T.ShaderMaterial({ uniforms: ort, side: T.DoubleSide,
    vertexShader: `attribute vec4 aT; uniform float uZaman,uYer,uVar,uGece; uniform vec3 uKam; varying vec3 vC; varying vec2 vP;
      vec3 yol(float t){ return vec3(sin(t*0.31+aT.x*40.)*5.+sin(t*0.83+aT.y*9.)*1.6, 0.9+aT.z*1.3+sin(t*1.7+aT.w*20.)*0.35, cos(t*0.27+aT.y*31.)*5.+cos(t*0.71+aT.z*7.)*1.6); }
      void main(){ float t=uZaman*(0.8+aT.w*0.5)+aT.x*90.; vec3 k=vec3(30.,0.,30.), m=vec3(aT.x*30.,0.,aT.y*30.), p=yol(t), q=yol(t+0.08);
        vec2 yn=normalize(q.xz-p.xz+1e-4); vec3 a=m+p; a.xz=mod(a.xz-uKam.xz+15.,30.)-15.+uKam.xz; a.y=uYer+p.y;
        float c=sin(uZaman*(13.+aT.z*7.)+aT.x*30.)*0.95+0.25; vec3 v=position*(0.2+0.09*aT.y); vP=position.xz; v.y+=abs(v.x)*tan(clamp(c,-1.1,1.1)); v.x*=cos(c);
        vec3 w=vec3(v.x*-yn.y+-v.z*yn.x, v.y, v.x*yn.x+-v.z*yn.y); float d=distance(a,uKam);
        w*=smoothstep(1.2,2.4,d)*(1.-smoothstep(12.,15.,d))*uVar*(1.-uGece); gl_Position=projectionMatrix*viewMatrix*vec4(a+w,1.);
        vC=aT.z<0.3?vec3(0.95,0.72,0.2):aT.z<0.55?vec3(0.87,0.32,0.2):aT.z<0.8?vec3(0.98,0.95,0.86):vec3(0.3,0.62,0.68); }`,
    fragmentShader: `varying vec3 vC; varying vec2 vP; void main(){ float r=length(vP); vec3 c=mix(vC,vC*0.55,smoothstep(0.34,0.37,r)); c=mix(c,vec3(0.16,0.1,0.07),smoothstep(0.045,0.03,abs(vP.x))+smoothstep(0.44,0.47,r)); c=mix(c,vec3(1.,0.95,0.8),smoothstep(0.045,0.03,length(vec2(abs(vP.x)-0.27,vP.y+0.12)))); gl_FragColor=vec4(c,1.); }` }), 2);

  // ---------- bahar ağaçlarından kopan yapraklar: döne döne süzülür, yere varınca kaybolur
  const yaprak = kopya([-.5, 0, 0, 0, .12, .36, .5, 0, 0, 0, .12, -.36], [0, 1, 2, 0, 2, 3], hafif ? 26 : 80, new T.ShaderMaterial({ uniforms: ort, side: T.DoubleSide,
    vertexShader: `attribute vec4 aT; uniform float uZaman,uYer,uVar,uGece; uniform vec3 uKam; varying vec3 vC;
      void main(){ float y=mod(aT.y*7.-uZaman*(0.34+aT.w*0.3),7.), t=uZaman+aT.x*60.; vec3 a=vec3(aT.x*36.+uZaman*0.55+sin(t*0.9+aT.z*8.)*0.7,uYer+y,aT.z*36.+cos(t*0.7+aT.w*8.)*0.7); a.xz=mod(a.xz-uKam.xz+18.,36.)-18.+uKam.xz;
        vec3 p=position*(0.075+0.055*aT.w); float b=t*(1.3+aT.w*1.6), e=sin(t*1.9+aT.y*20.)*1.1; p.yz=mat2(cos(e),sin(e),-sin(e),cos(e))*p.yz; p.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xz; p.xy=mat2(cos(e*.8),sin(e*.8),-sin(e*.8),cos(e*.8))*p.xy;
        float d=distance(a,uKam); p*=smoothstep(0.8,2.,d)*(1.-smoothstep(14.,18.,d))*smoothstep(0.,0.5,y)*smoothstep(7.,6.,y)*uVar; gl_Position=projectionMatrix*viewMatrix*vec4(a+p,1.);
        vC=mix(aT.w<0.55?vec3(0.96,0.72,0.76):aT.w<0.8?vec3(0.99,0.92,0.9):vec3(0.72,0.76,0.36),vec3(0.3,0.33,0.5),uGece*0.75); }`,
    fragmentShader: `varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }` }), 2);

  // ---------- güvercin sürüsü: gökte geniş halkalar çizer; kanat çırpar, süzülür
  const kus = kopya([0, 0, .62, -.09, 0, .1, .09, 0, .1, 0, 0, -.5, -.2, 0, -.8, .2, 0, -.8, -.5, 0, .22, -1.15, 0, -.16, -.45, 0, -.2, .5, 0, .22, 1.15, 0, -.16, .45, 0, -.2], [0, 1, 2, 1, 3, 2, 3, 4, 5, 1, 6, 8, 6, 7, 8, 1, 8, 3, 2, 11, 9, 9, 11, 10, 2, 3, 11], hafif ? 16 : 42, new T.ShaderMaterial({ uniforms: ort, side: T.DoubleSide,
    vertexShader: `attribute vec4 aT; uniform float uZaman,uVar; uniform vec3 uKam; varying float vK;
      void main(){ float s=floor(aT.w*3.), t=uZaman*(0.085+0.018*s)+s*2.1+aT.x*0.34, R=34.+s*17.; vec3 m=vec3(uKam.x*0.0+floor(uKam.x/160.+0.5)*160.,24.+s*8.,floor(uKam.z/160.+0.5)*160.);
        vec3 a=m+vec3(cos(t)*R*1.35,sin(t*2.3+s)*3.,sin(t)*R)+vec3(sin(uZaman*0.5+aT.y*30.)*2.+(aT.y-0.5)*13.,(aT.z-0.5)*6.+sin(uZaman*0.8+aT.z*20.),cos(uZaman*0.43+aT.x*30.)*2.+(aT.x-0.5)*9.);
        vec2 yn=normalize(vec2(-sin(t)*1.35,cos(t))); float suz=smoothstep(0.1,0.5,sin(uZaman*0.6+aT.y*12.)+0.35), c=sin(uZaman*(9.+aT.z*3.)+aT.x*40.)*0.75*suz+0.16;
        vec3 p=position*0.62; p.y+=abs(position.x)*c*0.62; vec3 w=vec3(-p.x*yn.y+p.z*yn.x,p.y-p.x*0.3,p.x*yn.x+p.z*yn.y); vK=abs(position.x)*0.35+(position.z<-0.6?0.35:0.); gl_Position=projectionMatrix*viewMatrix*vec4(a+w*step(0.5,uVar+0.4),1.); }`,
    fragmentShader: `uniform float uGece; varying float vK; void main(){ gl_FragColor=vec4(mix(mix(vec3(0.97,0.95,0.9),vec3(0.42,0.46,0.52),vK),vec3(0.13,0.17,0.28),uGece*0.85),1.); }` }), 1);

  // ---------- gece ateş böcekleri
  const bocek = kopya([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], [0, 1, 2, 0, 2, 3], hafif ? 16 : 46, new T.ShaderMaterial({ uniforms: ort, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute vec4 aT; uniform float uZaman,uYer,uVar,uGece; uniform vec3 uKam; varying vec2 vP; varying float vA;
      void main(){ float t=uZaman*0.5+aT.x*70.; vec3 a=vec3(aT.x*32.+sin(t*0.9+aT.y*9.)*2.2,uYer+0.35+aT.y*1.9+sin(t*1.3)*0.35,aT.z*32.+cos(t*0.7+aT.w*9.)*2.2); a.xz=mod(a.xz-uKam.xz+16.,32.)-16.+uKam.xz; float d=distance(a,uKam);
        vA=pow(max(0.,sin(uZaman*(1.1+aT.w)+aT.z*50.)),3.)*smoothstep(1.,2.5,d)*(1.-smoothstep(12.,16.,d))*uGece*uVar; vP=position.xy; vec4 mv=viewMatrix*vec4(a,1.); mv.xy+=position.xy*0.15; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec2 vP; varying float vA; void main(){ float r=length(vP); if(r>1.) discard; float a=pow(1.-r,2.5)*0.8+smoothstep(0.2,0.08,r); gl_FragColor=vec4(vec3(0.86,1.,0.36)*a*vA,1.); }` }), 7);

  // ---------- ufukta şehir: tepeler, kubbeler, minareler, serviler; üç kat, uzaklaştıkça solar
  (() => {
    const W = hafif ? 2048 : 4096, H = W / 16, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), k = H / 256;
    const tepe = (x, s, b) => { const a = x / W * PI * 2; return (sin(a * 3 + s) * .5 + sin(a * 7 + s * 2.3) * .28 + sin(a * 13 + s * 4.1) * .14 + sin(a * 29 + s) * .06) * b; };
    const kat = (s, y0, b, renk, koyu, is) => { const Y = x => H - (y0 + tepe(x, s, b)) * k; g.fillStyle = renk; is(Y); g.fillStyle = renk; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, Y(x)); g.lineTo(W, H); g.fill(); g.strokeStyle = koyu; g.lineWidth = 1.6 * k; g.beginPath(); for (let x = 0; x <= W; x += 4) g[x ? 'lineTo' : 'moveTo'](x, Y(x)); g.stroke(); };
    const kub = (x, y, r) => { g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r, y - r * .8, x - r * .45, y - r * 1.08, x, y - r * 1.22); g.bezierCurveTo(x + r * .45, y - r * 1.08, x + r, y - r * .8, x + r, y); g.fill(); g.fillRect(x - .7 * k, y - r * 1.22 - 6 * k, 1.4 * k, 7 * k); };
    const minare = (x, y, h) => { g.fillRect(x - 1.7 * k, y - h, 3.4 * k, h + 8 * k); g.fillRect(x - 3 * k, y - h * .72, 6 * k, 2.4 * k); g.beginPath(); g.moveTo(x - 2.4 * k, y - h); g.lineTo(x, y - h - 13 * k); g.lineTo(x + 2.4 * k, y - h); g.fill(); };
    const cami = (x, y, r, n) => { g.fillRect(x - r * 1.5, y - r * .55, r * 3, r * .55 + 12 * k); kub(x, y - r * .5, r); kub(x - r * 1.15, y - r * .3, r * .5); kub(x + r * 1.15, y - r * .3, r * .5); [-1.8, 1.8, -2.35, 2.35].slice(0, n).forEach(q => minare(x + q * r, y, r * (n > 2 && abs(q) > 2 ? 2.1 : 2.7))); };
    kat(1.1, 92, 30, 'rgb(188,196,176)', 'rgb(150,160,146)', Y => { for (let i = 0; i < 9; i++) { const x = (i + .5 + (rs(i) - .5) * .6) / 9 * W; cami(x, Y(x) + 4 * k, (15 + rs(i + 9) * 10) * k, i % 3 ? 2 : 4); } });
    kat(3.7, 66, 20, 'rgb(176,190,158)', 'rgb(146,162,134)', Y => { for (let i = 0; i < 260; i++) { const x = rs(i * 1.7) * W, y = Y(x) + 3 * k, h = (7 + rs(i + 5) * 8) * k, w = (6 + rs(i + 8) * 7) * k; if (rs(i + 30) < .5) { g.fillStyle = 'rgb(214,203,172)'; g.fillRect(x, y - h, w, h + 4 * k); g.fillStyle = 'rgb(196,146,118)'; g.beginPath(); g.moveTo(x - 1.5 * k, y - h); g.lineTo(x + w / 2, y - h - 5 * k); g.lineTo(x + w + 1.5 * k, y - h); g.fill(); } else { g.fillStyle = 'rgb(139,160,132)'; g.beginPath(); g.ellipse(x, y - h, 2.6 * k, h * 1.3, 0, 0, 7); g.fill(); } } });
    kat(6.2, 42, 14, 'rgb(158,178,132)', 'rgb(128,149,108)', Y => { g.fillStyle = 'rgb(112,138,100)'; for (let i = 0; i < 300; i++) { const x = rs(i * 2.9 + 3) * W, y = Y(x) + 3 * k, h = (6 + rs(i + 77) * 9) * k; g.beginPath(); if (i % 3) g.ellipse(x, y - h, 2.8 * k, h * 1.35, 0, 0, 7); else g.arc(x, y - 4 * k, 6 * k, 0, 7); g.fill(); } });
    const t = new T.CanvasTexture(cv); t.wrapS = T.RepeatWrapping; t.anisotropy = 4; t.colorSpace = T.NoColorSpace;
    const m = new T.Mesh(new T.CylinderGeometry(470, 470, 144, 72, 1, true), new T.ShaderMaterial({ uniforms: { uDoku: { value: t }, uGece: ortak.uGece, uSis: ortak.uSis, uFlas: ortak.uFlas }, side: T.BackSide, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D uDoku; uniform vec3 uSis; uniform float uGece,uFlas; varying vec2 vU; void main(){ vec4 c=texture2D(uDoku,vU); if(c.a<0.02) discard; c.rgb=mix(c.rgb,uSis,mix(0.42*(1.-vU.y),0.,uGece)); vec3 g=mix(vec3(0.1,0.14,0.26),vec3(0.055,0.08,0.17),1.-vU.y)*(0.75+0.5*c.r)+vec3(0.3,0.2,0.1)*uFlas*0.2; gl_FragColor=vec4(mix(c.rgb,g,uGece),c.a); }` }));
    m.position.y = 40; m.renderOrder = 0.2; m.frustumCulled = false; gokGrubu.add(m);
  })();

  // ---------- ayak tozu: filin, alayın ve oyuncunun bastığı yerden kalkar
  const N = hafif ? 36 : 90, tp = new Float32Array(N * 3), ta = new Float32Array(N * 2), toz = Array.from({ length: N }, () => ({ y: 9 })), tg = new T.BufferGeometry(); let ti = 0;
  tg.setAttribute('position', new T.BufferAttribute(tp, 3).setUsage(T.DynamicDrawUsage)); tg.setAttribute('aO', new T.BufferAttribute(ta, 2).setUsage(T.DynamicDrawUsage));
  const tozlar = new T.Points(tg, new T.ShaderMaterial({ uniforms: { uOlcek: ortak.uOlcek, uGece: ortak.uGece }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec2 aO; uniform float uOlcek; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vA=aO.y*smoothstep(0.6,2.,-mv.z); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(aO.x*uOlcek/max(0.1,-mv.z),0.,140.)*step(0.01,vA); }`,
    fragmentShader: `uniform float uGece; varying float vA; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); float a=smoothstep(1.,0.1,r); gl_FragColor=vec4(mix(vec3(0.9,0.8,0.58),vec3(0.25,0.27,0.36),uGece),a*vA); }` }));
  tozlar.frustumCulled = false; tozlar.renderOrder = 5; sahne.add(tozlar);
  const tozAt = (x, y, z, n, b) => { for (let i = 0; i < n; i++) { const o = toz[ti = (ti + 1) % N], a = Math.random() * PI * 2, h = 0.3 + Math.random() * 0.5; Object.assign(o, { x: x + cos(a) * 0.15 * b, py: y + 0.06, z: z + sin(a) * 0.15 * b, vx: cos(a) * h * b, vz: sin(a) * h * b, vy: 0.25 + Math.random() * 0.35, y: 0, s: 0.9 + Math.random() * 0.6, b }); } };

  // ---------- son katman: çok örnekli çizim, parıltı ve hafif kenar karartması (yalnız güçlü cihazda)
  let post = null;
  const postKur = () => {
    const rt = (n, o) => new T.WebGLRenderTarget(4, 4, { depthBuffer: !!n, samples: n || 0, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o }), kam2 = new T.Camera(), sh = new T.Scene(), dik = new T.Mesh(new T.PlaneGeometry(2, 2)); dik.frustumCulled = false; sh.add(dik);
    const mat = (u, f) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: `varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }`, fragmentShader: f });
    const P = { a: rt(4), b: rt(0), c: rt(0), w: 0, h: 0 };
    P.sec = mat({ t: { value: null }, p: { value: new T.Vector2() }, uGece: ortak.uGece }, `uniform sampler2D t; uniform vec2 p; uniform float uGece; varying vec2 vU; void main(){ vec3 c=(texture2D(t,vU+p*vec2(1.,1.)).rgb+texture2D(t,vU+p*vec2(-1.,1.)).rgb+texture2D(t,vU+p*vec2(1.,-1.)).rgb+texture2D(t,vU+p*vec2(-1.,-1.)).rgb)*0.25; float m=max(c.r,max(c.g,c.b)), e=mix(0.93,0.62,uGece); gl_FragColor=vec4(c*smoothstep(e,e+0.22,m),1.); }`);
    P.bul = mat({ t: { value: null }, p: { value: new T.Vector2() } }, `uniform sampler2D t; uniform vec2 p; varying vec2 vU; void main(){ vec3 c=texture2D(t,vU).rgb*0.227; c+=(texture2D(t,vU+p*1.385).rgb+texture2D(t,vU-p*1.385).rgb)*0.316; c+=(texture2D(t,vU+p*3.231).rgb+texture2D(t,vU-p*3.231).rgb)*0.0705; gl_FragColor=vec4(c,1.); }`);
    P.son = mat({ t: { value: null }, u: { value: null }, uGece: ortak.uGece }, `uniform sampler2D t,u; uniform float uGece; varying vec2 vU; void main(){ vec3 c=texture2D(t,vU).rgb, b=texture2D(u,vU).rgb; c=1.-(1.-min(c,1.))*(1.-b*mix(0.2,0.75,uGece)); vec2 q=vU-0.5; float v=smoothstep(0.35,0.95,length(q*vec2(1.05,1.))*1.28); c*=1.-v*vec3(0.06,0.09,0.13); gl_FragColor=vec4(c,1.); }`);
    P.ciz = (m, h) => { dik.material = m; R.setRenderTarget(h); R.render(sh, kam2); }; return P;
  };
  function ciz(kamera, kademe) {
    if (hafif || kademe > 0) { if (post) { post.a.dispose(); post.b.dispose(); post.c.dispose(); post = null; } R.setRenderTarget(null); R.render(sahne, kamera); return; }
    const P = post || (post = postKur()), d = R.domElement, w = d.width, h = d.height;
    if (P.w !== w || P.h !== h) { P.w = w; P.h = h; P.a.setSize(w, h); const a = max(2, w >> 2), b = max(2, h >> 2); P.b.setSize(a, b); P.c.setSize(a, b); P.sec.uniforms.p.value.set(1 / w, 1 / h); }
    R.setRenderTarget(P.a); R.clear(); R.render(sahne, kamera); const say = { ...R.info.render }; const px = 4 / w, py = 4 / h;
    P.sec.uniforms.t.value = P.a.texture; P.ciz(P.sec, P.b);
    for (const k of [1, 2.2]) { P.bul.uniforms.t.value = P.b.texture; P.bul.uniforms.p.value.set(px * k, 0); P.ciz(P.bul, P.c); P.bul.uniforms.t.value = P.c.texture; P.bul.uniforms.p.value.set(0, py * k); P.ciz(P.bul, P.b); }
    P.son.uniforms.t.value = P.a.texture; P.son.uniforms.u.value = P.b.texture; P.ciz(P.son, null); Object.assign(R.info.render, { calls: say.calls, triangles: say.triangles });
  }
  const iz = new WeakMap();
  function adim(dt, kam, kademe, figur, acik) {
    uKam.value.set(kam.x, kam.y, kam.z); const y = zeminY(kam.x, kam.z); uYer.value += (y - uYer.value) * min(1, dt * 3); const yakin = acik && kam.y - y < 12, g = ortak.uGece.value;
    uVar.value = yakin ? 1 : 0; const pay = [1, .7, .4, 0][kademe]; for (const [m, v] of [[kelebek, g < .95], [yaprak, true], [bocek, g > .05]]) { m.visible = yakin && v && pay > 0; m.geometry.instanceCount = max(1, Math.round(m.geometry.attributes.aT.count * pay)); }
    kus.visible = acik && kademe < 3;
    if (yakin && kademe < 2 && figur) for (const f of figur) { if (f.gizli || !f.kok.visible || f.ucus || !(f.tur === 'fil' || f.tur === 'alay' || f.tur === 'insan')) continue; const p = f.kok.position; if (Math.hypot(p.x - kam.x, p.z - kam.z) > 34) continue; const s = iz.get(f); if (!s) { iz.set(f, { x: p.x, z: p.z }); continue; } const u = Math.hypot(p.x - s.x, p.z - s.z), ad = f.tur === 'insan' ? .7 : .85; if (u > ad) { if (u < 3 && abs(p.y - zeminY(p.x, p.z)) < 0.4) { const b = f.tur === 'insan' ? .6 : 1.5, a = f.kok.rotation.y; if (f.tur === 'insan') tozAt(p.x, p.y, p.z, 2, b); else for (const q of [-1, 1]) tozAt(p.x + cos(a) * q * (f.tur === 'alay' ? 1.8 : .5), p.y, p.z - sin(a) * q * (f.tur === 'alay' ? 1.8 : .5), 3, b); } s.x = p.x; s.z = p.z; } }
    let v = 0; for (let i = 0; i < N; i++) { const o = toz[i]; if (o.y < o.s) { o.y += dt; const c = Math.exp(-dt * 2.4); o.vx *= c; o.vz *= c; o.vy *= c; o.x += o.vx * dt; o.z += o.vz * dt; o.py += o.vy * dt; const q = o.y / o.s; tp[i * 3] = o.x; tp[i * 3 + 1] = o.py; tp[i * 3 + 2] = o.z; ta[i * 2] = (0.22 + q * 0.5) * o.b; ta[i * 2 + 1] = max(0, 0.42 * (1 - q) * min(1, q * 8)); v = 1; } else ta[i * 2 + 1] = 0; }
    tozlar.visible = !!v; if (v) { tg.attributes.position.needsUpdate = true; tg.attributes.aO.needsUpdate = true; }
  }
  return { ciz, adim, tozAt };
}
