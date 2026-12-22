// Nakkaşın İzinde — 6. bölüm: minyatür figürlerinin üç boyutlu hâlleri.
// Levnî'nin düz boyalı, ince mürekkep çizgili figürleri: her biri basit geometrilerden kurulur,
// renkleri köşelere boyanır, çevresine koyu bir kontur çekilir. Tıklanınca her figür kendi hareketini yapar.
import { detayKur } from './insan-detay.js';
let T, C, DET;
const sat = t => Math.max(0, Math.min(1, t));
const yum = t => { t = sat(t); return t * t * (3 - 2 * t); };
const icCik = t => { t = sat(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const PI = Math.PI;

// Levnî paleti (resimden alınmış tonlar)
const P = {
  ten: 0xecc9a0, sakal: 0x3b2a1e, beyaz: 0xf2ebd9, krem: 0xeee0b8, kirmizi: 0xc4372b, lal: 0x9f2629, yesil: 0x5f8a4f,
  kyesil: 0x2f5a3b, firuze: 0x3f9a92, sari: 0xe2bb4c, hardal: 0xc89a3a, kahve: 0x7a5232, lacivert: 0x2d4079, pembe: 0xd8727c,
  turuncu: 0xdd6a3a, mor: 0x6d4b7b, siyah: 0x2a2622, altin: 0xd9b25b, gumus: 0xc9cdd2, fil: 0x7e8189, ejder: 0x79ad74,
  ejder2: 0x5f9363, zeytin: 0x8c8a3c, cimen: 0x7c8b47, mavi: 0x8fb3c9,
};
const renk = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];

// ---------------------------------------------------------------- geometri
let ME, MC, MK; // matris yardımcıları için geçici nesneler
function mt(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
}
const Kur = (r, w = 12, h = 9) => new T.SphereGeometry(r, w, h);
const Sil = (rt, rb, h, s = 12, acik = false, t0, tl) => new T.CylinderGeometry(rt, rb, h, s, 1, acik, t0, tl);
const Tor = (R, r, a = 6, b = 16) => new T.TorusGeometry(R, r, a, b);
const Kut = (w, h, d) => new T.BoxGeometry(w, h, d);
const Tor2 = (pr, s = 14) => new T.LatheGeometry(pr.map(([r, y]) => new T.Vector2(r, y)), s);
// parçaları tek geometride birleştir: her parçanın rengi, deseni, tohumu köşelere yazılır
function birlestir(list) {
  let n = 0;
  const gs = list.map(p => { let g = p.g.index ? p.g.toNonIndexed() : p.g; if (p.m) g.applyMatrix4(p.m); n += g.attributes.position.count; return g; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), des = new Float32Array(n), faz = new Float32Array(n);
  let o = 0;
  gs.forEach((g, i) => {
    const p = list[i], c = renk(p.r), cnt = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    for (let k = 0; k < cnt; k++) { col[(o + k) * 3] = c[0]; col[(o + k) * 3 + 1] = c[1]; col[(o + k) * 3 + 2] = c[2]; des[o + k] = p.d || 0; faz[o + k] = p.f || 0; }
    o += cnt; g.dispose();
  });
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3));
  G.setAttribute('aRenk', new T.BufferAttribute(col, 3)); G.setAttribute('aDesen', new T.BufferAttribute(des, 1)); G.setAttribute('aFaz', new T.BufferAttribute(faz, 1));
  G.computeBoundingSphere();
  return G;
}

// ---------------------------------------------------------------- malzeme
// desen: 1 çintemani benekli kumaş, 2 altın ızgara (fişek iskelesi), 3 akkor uç, 4 ejder pulu, 5 çimenli tepe, 6 alkışlayan el
// rüzgâr: aDesen.z ne kadar sallanacağını söyler (0 = hiç); 15 numaralı desen dalgalanan bez
const RUZGAR = `vec3 ruzgar(vec3 p, vec4 ds, vec2 yer){
  if(abs(ds.x-20.)<0.5){ float h=max(p.y-0.25,0.), k=dot(yer,vec2(0.7,1.3))+dot(floor(p.xz*0.9+0.5),vec2(1.7,2.9)); p.x+=sin(uZaman*0.9+k)*0.028*h; p.z+=sin(uZaman*0.63+k*1.7)*0.022*h; return p; }
  float s=ds.z; if(s<0.004) return p; float t=uZaman, f=dot(yer,vec2(0.13,0.17));
  if(abs(ds.x-15.)<0.5){ p.x+=sin(p.z*2.7-t*4.6+f)*0.26*s+sin(p.z*5.1-t*7.3+f)*0.05*s; p.y+=sin(p.z*1.8-t*3.1+f)*0.07*s; return p; }
  float e=sin(t*0.55+f*0.6)*0.5+0.7;
  p.x+=s*e*(sin(t*1.25+f)+0.4*sin(t*3.1+f*2.3+p.y*1.7+p.z*2.))*0.15; p.z+=s*e*(cos(t*1.05+f*1.3)+0.4*sin(t*2.7+p.x*2.3))*0.1; return p; }`;
// yakındaki ayrıntılı modeller: aDesen.w-1 kumaşın salınma payı; 25 kırpılan göz, 24 ve 26 konuşunca kıpırdayan sakal ve dudak
const CANLI = `uniform vec4 uKonus;
vec3 canli(vec3 p, vec4 ds, float faz, vec2 yer){
  if(ds.w>1.001){ float k=ds.w-1., f=dot(yer,vec2(1.3,2.1)); p.x+=(sin(uZaman*1.7+f+p.y*3.6+p.z*3.)+0.45*sin(uZaman*3.3+f*1.7+p.y*7.))*0.017*k; p.z+=(cos(uZaman*1.35+f*1.2+p.x*4.)+0.4*sin(uZaman*2.9+p.y*6.))*0.018*k; }
  if(abs(ds.x-25.)<0.5){ float x=fract(uZaman*0.21+dot(yer,vec2(0.37,0.61))); float b=max(1.-smoothstep(0.008,0.02,abs(x-0.3)),1.-smoothstep(0.008,0.02,abs(x-0.36))*1.); p.y=mix(p.y,faz-0.004,b*0.94); }
  else if(faz>0.01&&(abs(ds.x-26.)<0.5||abs(ds.x-24.)<0.5)){ vec2 d=yer-uKonus.xy; if(dot(d,d)<1.4) p.y-=uKonus.w*faz*0.019*(0.55+0.45*sin(uZaman*17.))*abs(sin(uZaman*6.3)+0.35); }
  return p; }`;
const VS = `attribute vec3 aRenk; attribute vec4 aDesen; attribute float aFaz; uniform float uZaman, uCosku;
varying vec3 vR, vW, vN, vO; varying float vD, vDs, vOc, vSal;
${RUZGAR}
${CANLI}
void main(){ vR=aRenk; vDs=aDesen.x; vOc=aDesen.y; vSal=aDesen.z; vO=position; vec3 p=position;
#ifdef USE_INSTANCING
  p=ruzgar(p,aDesen,instanceMatrix[3].xz);
#else
  p=canli(ruzgar(p,aDesen,modelMatrix[3].xz),aDesen,aFaz,modelMatrix[3].xz);
#endif
#ifdef KALABALIK
  float zp=abs(sin(uZaman*7.5+aFaz*6.2831));
  p.y+=uCosku*zp*0.16+sin(uZaman*1.2+aFaz*6.2831)*0.012;
  p.x+=sin(uZaman*0.7+aFaz*31.)*0.05*max(p.y-1.,0.)*0.3;
  if(abs(aDesen.x-6.)<0.5) p.y+=max(uCosku*(0.42+zp*0.1),smoothstep(0.9,1.,sin(uZaman*0.45+aFaz*47.))*(0.5+0.05*sin(uZaman*9.)));
#endif
#ifdef USE_INSTANCING
  vec4 w=modelMatrix*instanceMatrix*vec4(p,1.); vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
  #ifdef USE_INSTANCING_COLOR
  vR=aRenk*instanceColor;
  #endif
#else
  vec4 w=modelMatrix*vec4(p,1.); vN=normalize(mat3(modelMatrix)*normal);
#endif
  vW=w.xyz; vec4 mv=viewMatrix*w; vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`;
const FS = GL => `uniform float uAmb, uZaman; varying vec3 vR, vW, vN, vO; varying float vD, vDs, vOc, vSal;
${GL}
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec3 n=normalize(vN); if(!gl_FrontFacing&&vSal<0.004) n=-n;
  vec3 c=vR;
  if(vDs>0.5&&vDs<1.5){
    vec2 q=vec2(atan(vO.z,vO.x)*1.75, vO.y*6.); q.x+=0.5*mod(floor(q.y),2.); vec2 f=fract(q)-0.5;
    float d=min(min(length(f-vec2(-0.13,0.09)),length(f-vec2(0.13,0.09))),length(f-vec2(0.,-0.13)));
    c=mix(c,vec3(0.9,0.76,0.42),smoothstep(0.08,0.05,d)*0.85);
  } else if(vDs>1.5&&vDs<2.5){
    vec2 q=fract(vec2(vO.x+vO.z,vO.y)*vec2(2.6,3.2)); float g=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
    c=mix(c,vec3(0.86,0.68,0.3),smoothstep(0.07,0.025,g)*0.85);
  } else if(vDs>2.5&&vDs<3.5){
    float f=0.78+0.22*sin(uZaman*23.+vO.y*40.+vO.x*31.);
    gl_FragColor=vec4(sis(vec3(1.,0.62,0.24)*1.7*f,vD),1.); return;
  } else if(vDs>3.5&&vDs<4.5){
    vec2 q=fract(vec2(vO.x*5.2+vO.y*1.3, vO.y*5.2-vO.z*4.)); float d=length(q-0.5);
    c*=0.82+0.22*smoothstep(0.5,0.18,d); c=mix(c,vec3(0.2,0.33,0.22),smoothstep(0.1,0.04,d)*0.7);
  } else if(vDs>4.5&&vDs<5.5){
    vec2 g=floor(vO.xz*6.); float k=h2(g); c*=0.84+0.28*k;
    vec2 f=fract(vO.xz*6.)-0.5; c=mix(c,c*0.62,step(0.82,k)*smoothstep(0.22,0.1,length(f)));
  } else if(vDs>6.5&&vDs<7.5){ // servi: minyatürdeki gibi yukarı bakan ince yaprak tarama çizgileri (balıksırtı)
    float a=atan(vO.z,vO.x); vec2 q=vec2(a*2.6, vO.y*6.5); q.x+=0.5*mod(floor(q.y),2.); vec2 f=fract(q)-0.5;
    float v=abs(f.y+abs(f.x)*0.9-0.12);
    c*=0.84; c=mix(c,c*vec3(1.45,1.5,1.15),smoothstep(0.07,0.015,v)*step(abs(f.x),0.42)*0.75);
  } else if(vDs>7.5&&vDs<8.5){ // yaprak öbekleri: tek tek çizilmiş badem yapraklar, ortası damarlı, aralar koyu
    vec2 q=vec2(vO.x*0.8+vO.z*0.6, vO.y+vO.z*0.25)*5.2; vec2 id=floor(q); vec2 f=fract(q)-0.5; float r=h2(id);
    float an=r*6.283; vec2 g=mat2(cos(an),-sin(an),sin(an),cos(an))*(f+(vec2(h2(id+3.1),h2(id+7.7))-0.5)*0.2);
    float yp=length(g*vec2(1.,2.3))-0.38;
    vec3 ac=c*vec3(1.2,1.22,1.)+0.03; c*=0.74;
    c=mix(c,ac,smoothstep(0.03,-0.02,yp)); c=mix(c,c*0.66,smoothstep(0.03,0.0,abs(g.y))*step(yp,-0.04)*0.55);
  } else if(vDs>8.5&&vDs<9.5){ // taş sıraları: her taşın kendi tonu, ışık alan üst kenarı, uzakta silinen derz
    vec2 q=vec2(vO.x+vO.z,vO.y)*vec2(1.5,3.0); q.x+=0.5*mod(floor(q.y),2.)+0.13*h2(vec2(floor(q.y),3.)); vec2 id=floor(q), f=fract(q);
    float uz=1.-smoothstep(0.12,0.45,max(fwidth(q.x),fwidth(q.y))); float g=min(min(f.x,1.-f.x)*0.55,min(f.y,1.-f.y)); float r=h2(id);
    c*=mix(1.,0.9+0.17*r,uz); c=mix(c,c*vec3(1.03,0.97,0.88),step(0.72,h2(id+7.))*0.8*uz);
    c*=mix(1.,mix(0.7,1.,smoothstep(0.01,0.06,g)),uz); c*=1.+0.07*smoothstep(0.7,0.95,f.y)*uz;
  } else if(vDs>9.5&&vDs<10.5){ // kiremit / kurşun çatı şeritleri
    c*=0.86+0.16*step(0.5,fract(vO.y*5.+0.25*sin(atan(vO.z,vO.x)*8.)));
  } else if(vDs>10.5&&vDs<11.5){ // otağ duvarı: dikine şeritler, üstte zikzak kuşak, altta altın benekli bordür
    float a=atan(vO.z,vO.x)/6.2832+0.5; float st=step(0.5,fract(a*24.));
    c=mix(c,c*vec3(0.93,0.88,0.8),st*0.6);
    float ys=vO.y; float ust=step(1.55,ys)*step(ys,1.95), alt=step(0.05,ys)*step(ys,0.35);
    float zz=abs(fract(a*48.)-0.5)*0.36; float zig=smoothstep(0.045,0.015,abs(ys-1.75-(zz-0.09)));
    c=mix(c,vec3(0.6,0.16,0.13),ust*0.9); c=mix(c,vec3(0.88,0.72,0.36),zig*ust);
    vec2 fb=vec2(fract(a*48.)-0.5,(ys-0.2)*3.); c=mix(c,vec3(0.2,0.3,0.5),alt*0.85); c=mix(c,vec3(0.9,0.75,0.38),alt*smoothstep(0.22,0.12,length(fb)));
  } else if(vDs>11.5&&vDs<12.5){ // otağ damı: altın kaburgalar ve saçakta dilimli kenar
    float a=atan(vO.z,vO.x)/6.2832+0.5; float kb=abs(fract(a*12.)-0.5);
    c=mix(c,vec3(0.88,0.72,0.36),smoothstep(0.03,0.012,kb)*0.9);
    float r=length(vO.xz); c=mix(c,c*0.7,smoothstep(0.03,0.0,abs(fract(r*1.6)-0.5)-0.46)*0.6);
  } else if(vDs>12.5&&vDs<13.5){ // badem pencere / kapı: lâcivert ve kafes
    vec2 qq=vec2(vO.x+vO.z,vO.y)*7.5; vec2 q=fract(qq)-0.5; float uz=1.-smoothstep(0.1,0.4,fwidth(qq.y));
    c=mix(c,vec3(0.86,0.7,0.36),mix(0.16,smoothstep(0.1,0.04,min(abs(q.x),abs(q.y)))*0.75,uz));
  } else if(vDs>15.5&&vDs<16.5){ // çini: hatayî çiçekler ve onları saran sivri şemseler
    vec2 qq=vec2(vO.x+vO.z,vO.y)*1.9; float uz=1.-smoothstep(0.1,0.42,fwidth(qq.y));
    vec2 q=qq; q.x+=0.5*mod(floor(q.y),2.); vec2 f=fract(q)-0.5; float r=length(f), an=atan(f.y,f.x);
    float ta=r-0.2*(0.72+0.28*abs(cos(an*4.))); vec3 k=c;
    float sem=abs(abs(f.x)+abs(f.y)*0.9-0.44+0.03*cos(an*4.)); k=mix(k,vec3(0.93,0.9,0.82),smoothstep(0.03,0.012,sem)*0.85);
    k=mix(k,vec3(0.95,0.92,0.85),smoothstep(0.015,-0.01,ta)); k=mix(k,vec3(0.72,0.2,0.15),smoothstep(0.015,-0.01,ta+0.055)); k=mix(k,vec3(0.88,0.7,0.32),smoothstep(0.05,0.035,r));
    vec2 kf=abs(f)-0.5; k=mix(k,vec3(0.45,0.78,0.7),smoothstep(0.13,0.1,length(kf))); c=mix(mix(c,vec3(0.75,0.76,0.7),0.25),k,uz);
  } else if(vDs>16.5&&vDs<17.5){ // akan, parlayan su
    float dl=sin(vO.y*9.+uZaman*9.+vO.x*7.)*0.5+0.5; float hk=sin(length(vO.xz)*11.-uZaman*4.)*0.5+0.5;
    c*=0.92+0.12*dl; c=mix(c,vec3(0.97,1.,0.98),smoothstep(0.86,1.,mix(hk,dl,step(0.5,abs(n.y)<0.8?1.:0.)))*0.6);
  }
  else if(vDs>20.5&&vDs<21.5){ // işlemeli kumaş: kıvrık dallar üstünde altın hatayîler
    vec2 q=vec2(atan(vO.x,vO.z)*1.9,vO.y*5.4); q.x+=0.5*mod(floor(q.y),2.); vec2 f=fract(q)-0.5; float r=length(f), an=atan(f.y,f.x), uz=1.-smoothstep(0.12,0.45,fwidth(q.y));
    float cc=r-0.19*(0.72+0.28*cos(an*6.)), dal=abs(abs(f.x)-0.36-0.1*sin(f.y*6.283)); vec3 al=vec3(0.93,0.76,0.4), k=c*(0.95+0.07*sin(vO.y*190.)*uz);
    k=mix(k,al*0.92,smoothstep(0.035,0.015,dal)*0.8); k=mix(k,al,smoothstep(0.02,-0.005,cc)); k=mix(k,c*0.55,smoothstep(0.012,0.,abs(cc+0.045))); k=mix(k,vec3(0.98,0.93,0.8),smoothstep(0.05,0.035,r)); c=mix(mix(c,al,0.2),k,uz);
  } else if(vDs>21.5&&vDs<22.5){ // kuşak: ince enine çizgiler
    float y=vO.y*46.+sin(atan(vO.x,vO.z)*1.)*1.4, uz=1.-smoothstep(0.2,0.7,fwidth(y)); float f=fract(y); c*=1.+uz*(0.16*step(0.62,f)-0.1*step(f,0.16)); c=mix(c,vec3(0.72,0.2,0.16),uz*0.45*step(0.86,fract(y*0.25)));
  } else if(vDs>22.5&&vDs<23.5){ // düz kumaş ve deri: ince doku
    vec2 q=vec2(vO.x+vO.z,vO.y)*150.; float uz=1.-smoothstep(0.25,0.9,fwidth(q.y)); c*=1.+0.022*uz*sin(q.x+q.y)+0.022*uz*sin(q.y*0.5+sin(q.x*0.11)*2.);
  } else if(vDs>23.5&&vDs<24.5){ float y=vO.x*240.+vO.y*40.; c*=1.+0.2*(1.-smoothstep(0.3,1.,fwidth(y)))*sin(y);
  } else if(vDs>26.5&&vDs<27.5){ // sırma bordür: küçük baklavalar
    vec2 q=vec2(atan(vO.x,vO.z)*7.+vO.y*3.,vO.y*22.+vO.x*3.); vec2 f=abs(fract(q)-0.5); float uz=1.-smoothstep(0.15,0.5,max(fwidth(q.x),fwidth(q.y))); float d=f.x+f.y; c=mix(c,c*0.62,uz*smoothstep(0.05,0.02,abs(d-0.36))); c=mix(c,vec3(0.72,0.2,0.16),uz*step(d,0.17)*0.8);
  }
  // boyalı ışık: sıcak güneş, serin gök, yerden seken ışık; ağaç ve yapıların gerçek gölgesi, modele işlenmiş köşe koyuluğu
  float nl=dot(n,GUNES), oc=clamp(vOc,0.,1.), yap=step(0.004,vSal)*step(abs(vDs-15.),0.4)*0.; yap=vSal>0.004?1.:0.;
  float g=smoothstep(-0.02,0.3,nl)*0.72+smoothstep(0.45,0.62,nl)*0.28; g=mix(g,max(g,0.62*smoothstep(-0.75,0.4,nl)),yap);
  g*=max(golgeIsik(vW,n),yap*0.38); g*=1.-0.35*oc;
  vec3 gok=mix(vec3(0.69,0.67,0.66),vec3(0.72,0.77,0.89),n.y*0.5+0.5);
  vec3 gun=gok+vec3(0.43,0.36,0.22)*g; vec3 gec=vec3(0.66,0.74,0.95)*uAmb*(0.86+0.26*g);
  vec3 V=normalize(cameraPosition-vW); float rim=pow(1.-max(dot(n,V),0.),3.); vec3 isk=havuz(vW);
  c*=mix(vec3(1.),vec3(0.36,0.3,0.36),oc*0.9);
  c=c*(mix(gun,gec,uGece)+isk*1.15)+c*isk*rim*0.7;
  c+=vec3(1.,0.9,0.66)*rim*0.12*(1.-uGece)*g;
  // varak: altın yerler güneşi (gece kandili) yansıtır
  float varak=smoothstep(0.4,0.52,vR.r-vR.b)*smoothstep(0.28,0.36,vR.g-vR.b);
  if(varak>0.01){ float pr=pow(max(dot(n,normalize(GUNES+V)),0.),26.); c+=vec3(1.,0.88,0.58)*varak*(pr*0.6*mix(g,0.35,uGece)+rim*0.16)*(1.+dot(isk,vec3(0.5))); }
  gl_FragColor=vec4(sis(c,vD),1.);
}`;
const VS_CIZGI = `attribute vec4 aRenk; attribute vec4 aDesen; attribute float aFaz; uniform float uKalin, uZaman; varying float vD; varying vec3 vR;
${RUZGAR}
${CANLI}
void main(){ vR=aRenk.rgb; vec3 p=position;
#ifdef USE_INSTANCING
  mat4 mm=modelViewMatrix*instanceMatrix; p=ruzgar(p,aDesen,instanceMatrix[3].xz);
#else
  mat4 mm=modelViewMatrix; p=canli(ruzgar(p,aDesen,modelMatrix[3].xz),aDesen,aFaz,modelMatrix[3].xz);
#endif
  vec4 m0=mm*vec4(p,1.); float k=uKalin*clamp(-m0.z/10.,1.,3.2);
#ifdef PAY
  k*=aRenk.a;
#endif

  vec4 mv=mm*vec4(p+normal*k,1.); vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`;
const FS_CIZGI = GL => `varying float vD; varying vec3 vR; ${GL} void main(){ gl_FragColor=vec4(sis(mix(vec3(0.13,0.085,0.06),vR*0.3,0.55)*mix(1.,0.6,uGece),vD),1.); }`;

// telefon ve yavaş cihaz: uzaktaki modeller sade çizilir, arkada kalanlar hiç çizilmez
const HAFIF = matchMedia('(pointer: coarse)').matches || document.documentElement.classList.contains('yavas');
let MAT, CIZ, CIZ_INCE, CIZ_DET;
const geoOn = new Map(), sadeOn = new Map();
// çoğaltılmış (ve renkli) çizimler kendi malzemesini kullanır: ortak malzemede three her geçişte programı yeniden arıyor
const cogul = new Map();
function cok(m, renkli) { const k = m.uuid + (renkli ? 1 : 0); let c = cogul.get(k); if (!c) { c = new T.ShaderMaterial({ uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side }); c.uniforms = m.uniforms; c.userData.boya = m === MAT; cogul.set(k, c); } return c; }
function malzemeler() {
  MAT = new T.ShaderMaterial({ uniforms: { ...C.ortak, uAmb: { value: 0.8 } }, vertexShader: VS, fragmentShader: FS(C.GL), side: T.DoubleSide });
  CIZ = new T.ShaderMaterial({ uniforms: { ...C.ortak, uKalin: { value: 0.016 } }, vertexShader: VS_CIZGI, fragmentShader: FS_CIZGI(C.GL), side: T.BackSide });
  CIZ_INCE = new T.ShaderMaterial({ uniforms: { ...C.ortak, uKalin: { value: 0.01 } }, vertexShader: VS_CIZGI, fragmentShader: FS_CIZGI(C.GL), side: T.BackSide });
  CIZ_DET = new T.ShaderMaterial({ defines: { PAY: 1 }, uniforms: { ...C.ortak, uKalin: { value: 0.0062 } }, vertexShader: VS_CIZGI, fragmentShader: FS_CIZGI(C.GL), side: T.BackSide });
}
function parca(geo, cizgi = 1) {
  const m = new T.Mesh(geo, MAT);
  if (cizgi) { const c = new T.Mesh(geo, cizgi === 2 ? CIZ_INCE : CIZ); c.renderOrder = 0.5; m.add(c); }
  return m;
}

// ---------------------------------------------------------------- insan
// o: kaftan, ic (şalvar / entari), kol, kusak, pabuc, bas ('sarik'|'kavuk'|'bork'|'kulah'|'takke'), sakal, etek ('uzun'|'kisa'|'dans'), desen
function insan(o = {}) {
  const kaftan = o.kaftan ?? P.kirmizi, ic = o.ic ?? P.lacivert, kol = o.kol ?? kaftan, des = o.desen ? 1 : 0;
  const kenar = o.kenar ?? P.krem;
  const L = [];
  const Z = 0.72; // gövde önden arkaya basık (minyatürdeki gibi yassı)
  const lat = (pr, s = 16, f0 = 0, fl = PI * 2) => new T.LatheGeometry(pr.map(([r, y]) => new T.Vector2(r, y)), s, f0, fl);
  if (o.etek === 'kisa') {
    // diz boyu entari, bol şalvar
    L.push({ g: Tor2([[0, 0.6], [0.29, 0.6], [0.3, 0.66], [0.26, 0.86], [0.215, 1.04], [0, 1.06]], 16), r: kaftan, d: des, m: mt(0, 0, 0, 0, 0, 0, 1, 1, Z) });
    L.push({ u: 1, g: Tor2([[0, 0.93], [0.212, 0.95], [0.217, 1.06], [0.24, 1.27], [0.205, 1.41], [0.1, 1.49], [0, 1.51]], 16), r: kaftan, d: des, m: mt(0, 0, 0, 0, 0, 0, 1, 1, Z) });
    L.push({ g: Tor(0.285, 0.018, 4, 18), r: kenar, m: mt(0, 0.61, 0, PI / 2, 0, 0, 1, Z, 1) });
  } else if (o.etek === 'dans') {
    L.push({ g: Tor2([[0, 0.07], [0.37, 0.07], [0.34, 0.3], [0.28, 0.6], [0.22, 0.88], [0, 0.9]]), r: ic, d: des, m: mt(0, 0, 0, 0, 0, 0, 1, 1, 0.85) });
    L.push({ g: Tor2([[0.23, 0.76], [0.31, 0.9], [0.27, 0.98], [0.2, 1.0]]), r: o.firfir ?? P.sari, m: mt(0, 0, 0, 0, 0, 0, 1, 1, 0.85) });
    L.push({ u: 1, g: Tor2([[0, 0.95], [0.2, 0.95], [0.19, 1.15], [0.21, 1.32], [0.17, 1.42], [0.08, 1.5], [0, 1.52]]), r: kaftan, m: mt(0, 0, 0, 0, 0, 0, 1, 1, Z) });
  } else {
    // içte entari, üstte önü açık, eteği çan gibi açılan kaftan
    L.push({ g: Tor2([[0, 0.06], [0.27, 0.06], [0.255, 0.4], [0.22, 0.8], [0.2, 1.0], [0, 1.02]], 14), r: ic, m: mt(0, 0, 0, 0, 0, 0, 1, 1, Z * 0.97) });
    L.push({ g: lat([[0.345, 0.045], [0.33, 0.16], [0.3, 0.42], [0.262, 0.7], [0.232, 0.92], [0.222, 1.04]], 18, 0.36, PI * 2 - 0.72), r: kaftan, d: des, m: mt(0, 0, 0, 0, 0, 0, 1, 1, Z) });
    L.push({ g: lat([[0.352, 0.035], [0.35, 0.085]], 18, 0.36, PI * 2 - 0.72), r: kenar, m: mt(0, 0, 0, 0, 0, 0, 1, 1, Z) });
    // önden açılan kaftan kenarları
    [-1, 1].forEach(s => L.push({ g: Kut(0.035, 0.98, 0.02), r: kenar, m: mt(s * 0.112, 0.53, 0.235, -0.11, 0, s * 0.055) }));
    L.push({ u: 1, g: Tor2([[0, 0.92], [0.222, 0.94], [0.232, 1.16], [0.255, 1.3], [0.222, 1.41], [0.115, 1.49], [0, 1.51]], 16), r: kaftan, d: des, m: mt(0, 0, 0, 0, 0, 0, 1, 1, Z) });
    L.push({ u: 1, g: Kut(0.085, 0.44, 0.02), r: ic, m: mt(0, 1.2, 0.172, -0.06, 0, 0) });
  }
  if (o.yelek) L.push({ u: 1, g: Tor2([[0.24, 1.0], [0.255, 1.2], [0.265, 1.33], [0.21, 1.43], [0.12, 1.48]]), r: o.yelek, m: mt(0, 0, 0, 0, 0, 0, 1, 1, Z * 1.02) });
  const by = o.etek === 'dans' ? 1.03 : 1.02;
  L.push({ g: Tor(0.232, 0.045, 5, 18), r: o.kusak ?? P.sari, m: mt(0, by, 0, PI / 2, 0, 0, 1, Z, 1) });
  L.push({ g: Kut(0.07, 0.22, 0.025), r: o.kusak ?? P.sari, m: mt(0.07, by - 0.13, 0.17, -0.12, 0, 0.12) });
  L.push({ u: 1, g: Tor(0.085, 0.03, 5, 12), r: ic, m: mt(0, 1.47, 0, PI / 2, 0, 0, 1, 0.9, 1) });
  // uçları kalkık pabuçlar
  const HB = 0.62, bacakG = birlestir([
    ...(o.etek === 'kisa' ? [{ g: Tor2([[0, 0.05], [0.07, 0.05], [0.1, 0.13], [0.155, 0.34], [0.16, 0.52], [0.13, 0.66], [0, 0.7]], 10), r: ic, m: mt(0, -HB, 0) }] : [{ g: Sil(0.05, 0.055, 0.3, 6), r: ic, m: mt(0, 0.2 - HB, 0) }]),
    { g: Kur(0.075, 8, 6), r: o.pabuc ?? P.kirmizi, m: mt(0, 0.045 - HB, 0.08, 0, 0, 0, 0.95, 0.6, 1.75) },
    { g: Sil(0, 0.035, 0.09, 5), r: o.pabuc ?? P.kirmizi, m: mt(0, 0.07 - HB, 0.21, -1.2, 0, 0) },
  ]);
  // gövde belden ikiye ayrılır: eğilince etek ve ayaklar yerinde durur, yalnızca bel üstü bükülür
  const govde = birlestir(L.filter(p => !p.u)), govdeUst = birlestir(L.filter(p => p.u));

  // baş: boyun üstünde, ayrı (eğilip doğrulabilsin)
  const B = [];
  B.push({ g: Sil(0.058, 0.07, 0.12, 8), r: P.ten, m: mt(0, 0.04, 0) });
  B.push({ g: Kur(0.15, 14, 10), r: P.ten, m: mt(0, 0.185, 0, 0, 0, 0, 0.94, 1.14, 1.0) });
  B.push({ g: Sil(0.0, 0.03, 0.085, 6), r: P.ten, m: mt(0, 0.175, 0.15, 1.35, 0, 0) });
  [-1, 1].forEach(s => {
    B.push({ g: Kur(0.04, 6, 5), r: P.ten, m: mt(s * 0.142, 0.18, -0.01, 0, 0, 0, 0.5, 0.9, 0.7) });
    B.push({ g: Kur(0.021, 8, 5), r: P.siyah, m: mt(s * 0.055, 0.21, 0.132, 0, 0, s * 0.18, 1.7, 0.7, 0.6) });
    B.push({ g: Kut(0.07, 0.013, 0.02), r: P.siyah, m: mt(s * 0.058, 0.245, 0.132, 0, 0, s * -0.2) });
  });
  B.push({ g: Kur(0.022, 6, 4), r: P.lal, m: mt(0, 0.1, 0.14, 0, 0, 0, 1.3, 0.5, 0.6) });
  if (o.sakal) {
    B.push({ g: Kur(0.12, 10, 7), r: P.sakal, m: mt(0, 0.06, 0.07, 0, 0, 0, 0.9, 1.1, 0.72) });
    [-1, 1].forEach(s => B.push({ g: Kur(0.04, 6, 4), r: P.sakal, m: mt(s * 0.042, 0.122, 0.145, 0, 0, s * 0.5, 1.5, 0.5, 0.6) }));
  } else if (o.biyik !== false) {
    [-1, 1].forEach(s => B.push({ g: Kur(0.035, 6, 4), r: P.sakal, m: mt(s * 0.042, 0.122, 0.145, 0, 0, s * 0.45, 1.5, 0.45, 0.6) }));
  }
  const bas = o.bas || 'sarik', br = o.basRenk;
  if (bas === 'sarik') {
    // sarılı sarık: kat kat dolanan bez, tepede renkli tac
    B.push({ g: Tor2([[0, 0.22], [0.168, 0.22], [0.205, 0.29], [0.21, 0.35], [0.185, 0.43], [0.12, 0.49], [0, 0.5]], 16), r: P.beyaz, m: mt(0, 0, 0) });
    B.push({ g: Tor(0.19, 0.03, 5, 18), r: P.krem, m: mt(0, 0.31, 0, PI / 2 + 0.35, 0, 0.2) });
    B.push({ g: Tor(0.17, 0.025, 5, 18), r: P.krem, m: mt(0, 0.38, 0, PI / 2 - 0.3, 0, -0.15) });
    B.push({ g: Sil(0.05, 0.072, 0.14, 10), r: br ?? P.kirmizi, m: mt(0, 0.53, 0) });
  } else if (bas === 'kavuk') {
    B.push({ g: Tor2([[0, 0.24], [0.15, 0.24], [0.19, 0.38], [0.21, 0.56], [0.2, 0.7], [0.13, 0.77], [0, 0.78]], 16), r: br ?? P.beyaz, m: mt(0, 0, 0) });
    B.push({ g: Tor(0.162, 0.05, 6, 16), r: P.krem, m: mt(0, 0.27, 0, PI / 2, 0, 0) });
    B.push({ g: Tor(0.205, 0.018, 4, 16), r: P.krem, m: mt(0, 0.52, 0, PI / 2 + 0.4, 0, 0) });
  } else if (bas === 'kallavi') {
    // uzun, tepesi genişleyen erkân başlığı; çapraz altın şerit
    B.push({ g: Tor2([[0, 0.24], [0.15, 0.24], [0.165, 0.45], [0.19, 0.72], [0.205, 0.92], [0.18, 1.0], [0.1, 1.03], [0, 1.04]], 16), r: br ?? P.beyaz, m: mt(0, 0, 0) });
    B.push({ g: Tor(0.18, 0.022, 4, 18), r: P.altin, m: mt(0, 0.66, 0, PI / 2 + 0.55, 0, 0) });
    B.push({ g: Tor(0.162, 0.05, 6, 16), r: P.krem, m: mt(0, 0.27, 0, PI / 2, 0, 0) });
  } else if (bas === 'bork') {
    B.push({ g: Sil(0.13, 0.15, 0.4, 12), r: P.beyaz, m: mt(0, 0.44, 0) });
    B.push({ g: Kut(0.22, 0.55, 0.03), r: P.beyaz, m: mt(0, 0.42, -0.15, 0.28, 0, 0) });
    B.push({ g: Sil(0.028, 0.04, 0.16, 8), r: P.altin, m: mt(0, 0.33, 0.15) });
    B.push({ g: Tor(0.14, 0.035, 6, 14), r: P.altin, m: mt(0, 0.26, 0, PI / 2, 0, 0) });
  } else if (bas === 'kulah') {
    B.push({ g: Tor2([[0, 0.24], [0.155, 0.24], [0.15, 0.36], [0.11, 0.46], [0.05, 0.53], [0, 0.55]]), r: br ?? P.kirmizi, m: mt(0, 0, 0) });
    B.push({ g: Tor(0.152, 0.025, 4, 14), r: P.altin, m: mt(0, 0.25, 0, PI / 2, 0, 0) });
  } else {
    B.push({ g: Sil(0.14, 0.158, 0.1, 12), r: br ?? P.yesil, m: mt(0, 0.29, 0) });
    B.push({ g: Kur(0.14, 10, 5), r: br ?? P.yesil, m: mt(0, 0.33, 0, 0, 0, 0, 1, 0.4, 1) });
  }
  const basG = birlestir(B);

  const kok = new T.Group(), gov = new T.Group(), icG = new T.Group(), ust = new T.Group(), ustIc = new T.Group();
  gov.position.y = 0.9; icG.position.y = -0.9; kok.add(gov); gov.add(icG);
  icG.add(parca(govde));
  const bacak = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * 0.108, HB, 0); b.add(parca(bacakG, 2)); icG.add(b); return b; });
  ust.position.y = 1; ustIc.position.y = -1; ust.add(ustIc); ustIc.add(parca(govdeUst)); icG.add(ust);
  const basGrup = new T.Group(); basGrup.position.y = 1.48; basGrup.add(parca(basG)); ustIc.add(basGrup);
  // kol: omuzdan bileğe genişleyen yen, kol ağzı şeridi, el ve başparmak
  const DY = 0.3, KU = birlestir([
    { g: Tor2([[0, -0.34], [0.05, -0.335], [0.077, -0.3], [0.082, -0.1], [0.07, 0.03]], 9), r: kol, m: mt(0, 0, 0) },
  ]), KA = [
    { g: Tor2([[0, DY - 0.555], [0.105, DY - 0.55], [0.088, DY - 0.46], [0.077, 0], [0.055, 0.05], [0, 0.07]], 9), r: kol, m: mt(0, 0, 0) },
    { g: Tor(0.098, 0.02, 4, 10), r: o.kolAgzi ?? kenar, m: mt(0, DY - 0.545, 0, PI / 2, 0, 0) },
    { g: Kur(0.052, 8, 6), r: P.ten, m: mt(0, DY - 0.615, 0.008, 0, 0, 0, 0.78, 1.2, 0.6) },
    { g: Kur(0.022, 6, 4), r: P.ten, m: mt(0.0, DY - 0.59, 0.045, 0, 0, 0, 0.8, 1.4, 0.8) },
  ];
  if (o.yen) KA.push({ g: Kut(0.13, 0.4, 0.02), r: o.yen, m: mt(0, DY - 0.46, -0.08, 0.12, 0, 0) });
  const onKol = birlestir(KA);
  const kollar = [-1, 1].map(s => {
    const g = new T.Group(); g.position.set(s * 0.245, 1.37, 0); g.add(parca(KU, 2));
    const d = new T.Group(); d.position.y = -DY; d.add(parca(onKol, 2)); g.add(d);
    const el = new T.Group(); el.position.y = DY - 0.62; d.add(el); ustIc.add(g); return { g, el, d };
  });
  const lod = [['govde', icG], ['ust', ustIc], ['bas', basGrup], ['bacak', bacak[0]], ['bacak', bacak[1]], ['kolU', kollar[0].g], ['kolU', kollar[1].g], ['sol', kollar[0].d], ['sag', kollar[1].d]].map(([ad, g]) => { const m = g.children.find(x => x.isMesh), c = m.children[0]; return { ad, m, c, g0: m.geometry, mat0: c.material }; });
  return { o, lod, kok, gov, ust, ic: ustIc, bas: basGrup, sol: kollar[0].g, sag: kollar[1].g, solEl: kollar[0].el, sagEl: kollar[1].el, solD: kollar[0].d, sagD: kollar[1].d, bacak };
}

// el aletleri
const alet = {
  cubuk() { // fişek çubuğu: elde öne doğru, ucu akkor
    return birlestir([{ g: Sil(0.022, 0.03, 1.9, 6), r: P.krem, m: mt(0, 0, 0.6, PI / 2, 0, 0) }, { g: Kur(0.06, 8, 6), r: 0xff9944, d: 3, m: mt(0, 0, 1.56) }]);
  },
  davul() { return birlestir([{ g: Sil(0.31, 0.31, 0.3, 16), r: P.kirmizi, d: 1, m: mt(0, 0, 0, 0, 0, PI / 2) }, ...[-1, 1].map(s => ({ g: Sil(0.315, 0.315, 0.02, 16), r: P.krem, m: mt(s * 0.16, 0, 0, 0, 0, PI / 2) })), { g: Tor(0.31, 0.02, 4, 16), r: P.altin, m: mt(0.15, 0, 0, 0, PI / 2, 0) }, { g: Tor(0.31, 0.02, 4, 16), r: P.altin, m: mt(-0.15, 0, 0, 0, PI / 2, 0) }]); },
  tokmak() { return birlestir([{ g: Sil(0.018, 0.022, 0.42, 6), r: P.kahve, m: mt(0, 0, 0.18, PI / 2, 0, 0) }, { g: Kur(0.055, 8, 6), r: P.krem, m: mt(0, 0, 0.4) }]); },
  zurna() { return birlestir([{ g: Tor2([[0.018, 0], [0.025, 0.25], [0.04, 0.42], [0.1, 0.52], [0.11, 0.54]], 10), r: P.kahve, m: mt(0, 0, 0) }, { g: Tor(0.1, 0.014, 4, 12), r: P.altin, m: mt(0, 0.53, 0, PI / 2, 0, 0) }]); },
  zil() { return birlestir([{ g: Sil(0.16, 0.16, 0.02, 16), r: P.altin, m: mt(0, 0, 0, 0, 0, PI / 2) }, { g: Kur(0.04, 6, 4), r: P.altin, m: mt(0, 0, 0) }]); },
  nakkare() { return birlestir([-1, 1].map(s => ({ g: new T.SphereGeometry(0.15, 12, 6, 0, PI * 2, 0, PI / 2), r: P.kahve, m: mt(s * 0.17, 0, 0, PI, 0, 0, 1, 0.8, 1) })).concat([-1, 1].map(s => ({ g: Sil(0.15, 0.15, 0.015, 12), r: P.krem, m: mt(s * 0.17, 0.005, 0) })))); },
  kilic(sol) { // eğri kılıç
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new T.Vector3(0, 0.08 + t * 1.0 + t * t * 0.1, 0.05 + t * t * 0.42)); }
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.04, 4, false);
    return birlestir([{ g, r: P.gumus, m: mt(0, 0, 0, 0, sol ? PI : 0, 0, 0.35, 1, 1) }, { g: Kut(0.2, 0.035, 0.05), r: P.altin, m: mt(0, 0.06, 0) }, { g: Sil(0.025, 0.025, 0.14, 6), r: P.lal, m: mt(0, -0.02, 0) }]);
  },
  ney() { // boğumlu kamış, perde delikleri, koyu başpâre
    return birlestir([{ g: Sil(0.02, 0.022, 0.92, 9), r: P.hardal, m: mt(0, 0.46, 0) }, { g: Tor2([[0.012, 0], [0.036, 0.0], [0.03, 0.035], [0.022, 0.06]], 9), r: P.siyah, m: mt(0, -0.05, 0) }, ...[0.03, 0.17, 0.31, 0.45, 0.59, 0.73, 0.9].map(y => ({ g: Tor(0.021, 0.006, 4, 9), r: P.kahve, m: mt(0, y, 0, PI / 2, 0, 0) })), ...[0.38, 0.45, 0.52, 0.62, 0.69, 0.76].map(y => ({ g: Kur(0.008, 5, 4), r: P.siyah, m: mt(0, y, 0.02) }))]);
  },
  carpare() { return birlestir([{ g: Kur(0.045, 8, 5), r: P.kahve, m: mt(0, -0.02, 0.03, 0, 0, 0, 1, 0.5, 1) }]); },
  cuval() { return birlestir([{ g: Kur(0.27, 12, 9), r: P.krem, m: mt(0, 0, 0, 0, 0, 0, 0.85, 1.15, 0.75) }, { g: Sil(0.06, 0.09, 0.12, 8), r: P.krem, m: mt(0, 0.33, 0) }, { g: Tor(0.06, 0.02, 4, 10), r: P.kahve, m: mt(0, 0.3, 0, PI / 2, 0, 0) }]); },
};
function gorunurZincir(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function tak(grup, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = parca(geo, 0); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); grup.add(m); return m; }

// ---------------------------------------------------------------- figür kaydı
const liste = [];
let simdi = 0;
function kayit(f) {
  f.faz = f.faz ?? Math.random() * 10; f.eylem = null; f.olcek = 1; f.yawSimdi = f.yaw0 ?? 0;
  liste.push(f); return f;
}
function yer(f, x, z, y = 0, yaw = 0, boy = 1) {
  f.x = x; f.z = z; f.y0 = y; f.yaw0 = yaw; f.yawSimdi = yaw; f.boy = boy;
  f.kok.position.set(x, y, z); f.kok.rotation.y = yaw; f.kok.scale.setScalar(boy);
  C.dunya.add(f.kok);
}
const yuzeYaw = (x, z, hx, hz) => Math.atan2(hx - x, hz - z);

// konturlar: uzaktaki kişide çizilmez (yarı yarıya az çizim)
function kok_cizgi(f) { f.cizgi = []; f.kok.traverse(m => { if (m.isMesh && (m.material === CIZ || m.material === CIZ_INCE || m.material === CIZ_DET)) f.cizgi.push(m); }); f.cizgiAcik = true; }
// yaklaşınca ayrıntılı hâl, uzaklaşınca sade hâl; ayrıntılı parçalar kare başına bir tane kurulur
let kurulan = 0, inceSay = 0;
function ayrinti(f, d, R) {
  if (!f.lod || !R) return; const git = d < (f.ince ? R * 1.18 : R);
  if (d < R * 1.7) { f.det = f.det || DET.insanAdim(f.o); if (!f.det.tamam) { if (!kurulan) { kurulan = 1; f.det.adim(); } return; } }
  if (git && !f.ince && inceSay >= (HAFIF ? 6 : 18)) return; // aynı anda en çok bu kadar kişi ayrıntılı
  if (!!f.ince === git || (git && !(f.det && f.det.tamam))) return;
  f.ince = git; inceSay += git ? 1 : -1; for (const p of f.lod) { p.m.geometry = p.c.geometry = git ? f.det[p.ad] : p.g0; p.c.material = git ? CIZ_DET : p.mat0; }
}
// insan figürü + poz
function kisi(o, poz) {
  const p = insan(o);
  const f = { tur: 'insan', ...p, poz: { solX: 0.04, solZ: 0.12, sagX: 0.04, sagZ: -0.12, solD: poz ? 0 : -0.22, sagD: poz ? 0 : -0.22, solI: 0, sagI: 0, ...poz } };
  kok_cizgi(f);
  return f;
}

// ---------------------------------------------------------------- sahneler
function atescilerKur(n) {
  const g = new T.Group();
  const ates = { tur: 'grup', kok: g, uyeler: [], not: 'atesci', w: 3.4, eylemAd: 'ates', ses: 'ates' };
  // fişek iskelesi: altın ızgaralı yeşil piramit
  const H = 1.5, r = 1.1 * Math.SQRT2;
  const PL = [{ g: Sil(0.1, r, H, 4), r: P.kyesil, d: 2, m: mt(0, H / 2, 0, 0, PI / 4, 0) }, { g: Kur(0.12, 8, 6), r: P.altin, m: mt(0, H + 0.02, 0) }];
  [0.25, 0.6, 0.95, 1.25].forEach(y => PL.push({ g: Tor(r * (1 - y / H) + 0.1 * y / H + 0.03, 0.025, 3, 4), r: P.altin, m: mt(0, y, 0, PI / 2, 0, PI / 4) }));
  // yüzeylerden taşan fişek uçları (kırmızı-beyaz)
  for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) {
    const y = 0.32 + j * 0.36, rr = (r * (1 - y / H)) * 0.72, a0 = k * PI / 2 + (j % 2 ? 0.35 : -0.35);
    PL.push({ g: Sil(0.035, 0.035, 0.34, 5), r: (k + j) % 2 ? P.kirmizi : P.beyaz, m: mt(Math.cos(a0) * rr, y + 0.05, Math.sin(a0) * rr, Math.sin(a0) * 1.1, 0, -Math.cos(a0) * 1.1) });
  }
  const pir = parca(birlestir(PL));
  pir.position.x = 0.35; g.add(pir);
  // yerdeki ateşçi: kahverengi kaftan, mavi şalvar, kırmızı takke + sarık
  const a = kisi({ kaftan: P.kahve, ic: P.mavi, etek: 'kisa', kusak: P.hardal, bas: 'sarik', basRenk: P.kirmizi, pabuc: P.kirmizi }, { sagX: -0.95, sagZ: -0.25, solX: -0.7, solZ: 0.32 });
  a.kok.position.set(-1.1, 0, 0.25); a.kok.rotation.y = 0.35; a.kok.scale.setScalar(0.82); g.add(a.kok);
  tak(a.sagEl, alet.cubuk(), 0, 0, 0, 0.35, 0, 0);
  a.uc = a.sagEl.children[a.sagEl.children.length - 1];
  // tepedeki ateşçi: sarı yelek, kırmızı şalvar, sakallı
  const b = kisi({ kaftan: P.krem, yelek: P.sari, ic: P.kirmizi, etek: 'kisa', kusak: P.kahve, bas: 'sarik', sakal: true, pabuc: P.sari }, { sagX: -0.9, sagZ: -0.2, solX: -0.55, solZ: 0.4 });
  b.kok.position.set(0.35, H, 0); b.kok.rotation.y = -0.25; b.kok.scale.setScalar(0.76); g.add(b.kok);
  tak(b.sagEl, alet.cubuk(), 0, 0, 0, 0.5, 0, 0);
  b.uc = b.sagEl.children[b.sagEl.children.length - 1];
  [a, b].forEach(k => { kayit(k); k.ic_ = true; k.rol = 'ates'; ates.uyeler.push(k); });
  ates.pir = pir;
  return ates;
}

function cuvalcilarKur() {
  const g = new T.Group();
  const grup = { tur: 'grup', kok: g, uyeler: [], w: 1.2, eylemAd: 'zipla', ses: 'savrul', doner: true };
  const a = kisi({ kaftan: P.kirmizi, ic: P.lal, etek: 'kisa', kusak: P.yesil, bas: 'takke', basRenk: P.yesil, sakal: true }, { solX: -2.6, solZ: 0.25, sagX: -0.5, sagZ: -0.3 });
  a.kok.position.set(-0.32, 0, 0); a.kok.rotation.y = 0.2; tak(a.solEl, alet.cuval(), 0, -0.05, -0.05); g.add(a.kok);
  const b = kisi({ kaftan: P.lal, ic: P.kahve, etek: 'kisa', kusak: P.krem, bas: 'sarik', basRenk: P.yesil }, { solX: -1.0, solZ: 0.45, sagX: -1.0, sagZ: -0.45 });
  b.kok.position.set(0.38, 0, 0.1); b.kok.rotation.y = -0.25; tak(b.sagEl, alet.cuval(), -0.12, -0.15, 0.12); g.add(b.kok);
  [a, b].forEach(k => { kayit(k); k.rol = 'cuval'; grup.uyeler.push(k); });
  return grup;
}

function erkanKur() {
  const g = new T.Group();
  const grup = { tur: 'grup', kok: g, uyeler: [], not: 'erkan', w: 2.2, eylemAd: 'selam', ses: 'selam', doner: true };
  const el = { solX: -0.12, solZ: -0.1, solD: -1.35, solI: 0.75, sagX: -0.08, sagZ: 0.1, sagD: -1.42, sagI: -0.7 }; // el kavuşturmuş, huzurda bekler
  const a = kisi({ kaftan: P.yesil, ic: P.kyesil, kusak: P.siyah, bas: 'kallavi', pabuc: P.sari, kolAgzi: P.yesil, yen: P.kyesil }, el);
  a.kok.position.set(-0.55, 0, 0);
  const b = kisi({ kaftan: P.turuncu, ic: P.kirmizi, kusak: P.siyah, bas: 'kavuk', desen: true, sakal: true, pabuc: P.sari, kolAgzi: P.turuncu, yen: P.lal }, el);
  b.kok.position.set(0.55, 0, -0.1);
  [a, b].forEach((k, i) => { g.add(k.kok); kayit(k); k.gecik = i * 0.35; k.rol = 'erkan'; k.yan = i ? -1 : 1; grup.uyeler.push(k); });
  return grup;
}

function mehterKur() {
  const g = new T.Group();
  const grup = { tur: 'grup', kok: g, uyeler: [], not: 'mehter', w: 4.2, eylemAd: 'calgi', ses: 'mehter' };
  // çardak: dört direk, sekiz köşeli çatı, halı
  const C2 = [];
  [[-1.85, -1.3], [1.85, -1.3], [-1.85, 1.3], [1.85, 1.3]].forEach(([x, z]) => {
    C2.push({ g: Sil(0.07, 0.09, 3.3, 8), r: P.kirmizi, m: mt(x, 1.65, z) });
    C2.push({ g: Kur(0.1, 8, 6), r: P.altin, m: mt(x, 3.3, z) });
  });
  C2.push({ g: Sil(0.25, 2.7, 1.15, 8), r: P.lacivert, d: 1, m: mt(0, 3.86, 0, 0, PI / 8, 0, 1, 1, 0.78) });
  C2.push({ g: Tor(2.55, 0.06, 4, 8), r: P.altin, m: mt(0, 3.3, 0, PI / 2, 0, PI / 8, 1, 0.78, 1) });
  C2.push({ g: Kur(0.16, 8, 6), r: P.altin, m: mt(0, 4.5, 0) });
  C2.push({ g: Sil(0.02, 0.05, 0.4, 6), r: P.altin, m: mt(0, 4.78, 0) });
  C2.push({ g: Kut(3.9, 0.04, 2.8), r: P.lal, d: 1, m: mt(0, 0.02, 0) });
  g.add(parca(birlestir(C2)));
  const ekle = (o, poz, x, z, yaw, calgi, kur) => {
    const k = kisi({ etek: 'uzun', bas: 'bork', ...o }, poz); k.kok.position.set(x, 0, z); k.kok.rotation.y = yaw; k.kok.scale.setScalar(0.88);
    k.calgi = calgi; kur && kur(k); g.add(k.kok); kayit(k); grup.uyeler.push(k);
  };
  ekle({ kaftan: P.kirmizi, ic: P.sari, kusak: P.yesil, sakal: true }, { solX: -0.6, solZ: 0.45, sagX: -0.7, sagZ: -0.2 }, -1.15, 0.35, 0.15, 'davul', k => {
    const d = parca(alet.davul(), 2); d.position.set(0, 1.0, 0.36); k.ic.add(d); tak(k.sagEl, alet.tokmak(), 0, 0, 0, -0.6, 0, 0);
  });
  ekle({ kaftan: P.lacivert, ic: P.kirmizi, kusak: P.sari }, { solX: -0.6, solZ: 0.45, sagX: -0.7, sagZ: -0.2 }, 1.15, 0.35, -0.15, 'davul', k => {
    const d = parca(alet.davul(), 2); d.position.set(0, 1.0, 0.36); k.ic.add(d); tak(k.sagEl, alet.tokmak(), 0, 0, 0, -0.6, 0, 0);
  });
  ekle({ kaftan: P.yesil, ic: P.krem, kusak: P.kirmizi, sakal: true }, { solX: -1.35, solZ: 0.4, sagX: -1.25, sagZ: -0.42 }, -0.45, -0.55, 0.1, 'zurna', k => {
    const z = parca(alet.zurna(), 0); z.position.set(0, 0.1, 0.16); z.rotation.x = 1.95; k.bas.add(z);
  });
  ekle({ kaftan: P.kirmizi, ic: P.lacivert, kusak: P.sari }, { solX: -1.0, solZ: 0.38, sagX: -1.0, sagZ: -0.38 }, 0.5, -0.55, -0.1, 'zil', k => {
    tak(k.solEl, alet.zil(), 0.03, -0.02, 0); tak(k.sagEl, alet.zil(), -0.03, -0.02, 0);
  });
  ekle({ kaftan: P.turuncu, ic: P.yesil, kusak: P.lacivert }, { solX: -0.9, solZ: 0.3, sagX: -0.9, sagZ: -0.3 }, 0, 0.85, 0, 'nakkare', k => {
    const n = parca(alet.nakkare(), 2); n.position.set(0, 0.92, 0.42); k.ic.add(n);
    tak(k.solEl, alet.tokmak(), 0, 0, 0, -0.9, 0, 0); tak(k.sagEl, alet.tokmak(), 0, 0, 0, -0.9, 0, 0);
  });
  grup.hit = [{ dx: 0, dz: 0, r: 2.2, y0: 0, y1: 4.6 }];
  return grup;
}

function filKur() {
  const g = new T.Group(), G = DET.fil(HAFIF ? 0.62 : 1), ek = (gr, geo) => { const m = new T.Mesh(geo, MAT), c = new T.Mesh(geo, CIZ_INCE); c.renderOrder = 0.5; m.add(c); gr.add(m); return m; };
  const bacak = [[-0.5, 0.75], [0.5, 0.75], [-0.5, -0.95], [0.5, -0.95]].map(([x, z]) => { const b = new T.Group(); b.position.set(x, 1.5, z); g.add(b); ek(b, G.bacak); return b; });
  const kuyruk = new T.Group(); kuyruk.position.set(0, 1.98, -1.58); kuyruk.rotation.x = 0.25; g.add(kuyruk); ek(kuyruk, G.kuyruk);
  const gov = ek(g, G.gov);
  const kulaklar = [-1, 1].map((s, i) => { const k = new T.Group(); k.position.set(s * 0.46, 2.45, 1.3); ek(k, G.kulak[i]); k.rotation.y = s * 0.5; g.add(k); return k; });
  let ust = g; const hortum = [];
  for (let i = 0; i < 6; i++) { const s = new T.Group(); s.position.set(0, i ? -0.3 : 2.02, i ? 0 : 1.99); ek(s, G.hortum[i]); ust.add(s); ust = s; hortum.push(s); }
  return { tur: 'fil', kok: g, kulaklar, hortum, gov, bacak, kuyruk, adimFaz: 0, not: 'fil', w: 4.2, eylemAd: 'fil', ses: 'fil', hit: [{ dx: 0, dz: 0, r: 1.5, y0: 0, y1: 5.3 }] };
}

// ejderha (yk. 46a): gövde, kanat ve başlar Blender'da; yedi boyun her karede eğriden kurulur, başlar oyuncuya döner
// uç: boynun gövdeye göre ulaştığı yer, k: kalınlık, b: baş ölçüsü
const BOYUN = [[1.0, 1.95, -0.5, 0.9, 0.95], [1.62, 1.55, 0.55, 0.92, 1], [1.95, 0.98, -0.85, 0.95, 1.02], [2.75, 0.5, 0.05, 1.2, 1.38], [2.05, 0.02, 0.9, 0.95, 1.02], [1.95, -0.5, -0.6, 0.92, 1], [1.45, -0.98, 0.6, 0.9, 0.95]];
const BHAL = 18, BKEN = 10; // boyundaki halka ve kenar sayısı
function ejderKur(model, modelGeo) {
  const g = new T.Group(), govde = model('ejgovde'), kanat = model('ejkanat', 2); g.add(govde, kanat);
  const n = 7 * (BHAL + 1) * BKEN, geo = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(n * 3), 3), nor = new T.BufferAttribute(new Float32Array(n * 3), 3), ren = new Float32Array(n * 3), des = new Float32Array(n * 4), ix = [];
  pos.setUsage(T.DynamicDrawUsage); nor.setUsage(T.DynamicDrawUsage);
  const c = new T.Color(), sirt = new T.Color().setRGB(0.2, 0.44, 0.31), yan = new T.Color().setRGB(0.42, 0.66, 0.48), kr = new T.Color().setRGB(0.89, 0.92, 0.77), ko = new T.Color().setRGB(0.62, 0.72, 0.54);
  for (let b = 0; b < 7; b++) for (let i = 0; i <= BHAL; i++) for (let j = 0; j < BKEN; j++) {
    const q = (b * (BHAL + 1) + i) * BKEN + j, a = j / BKEN * PI * 2, ca = Math.cos(a);
    if (ca < -0.55) c.copy(i % 2 ? kr : ko); else { c.copy(yan).lerp(sirt, Math.max(0, ca) ** 1.3); if ((i * 7 + j * 5 + b * 3) % 11 < 2) c.multiplyScalar(0.82); }
    ren.set([c.r, c.g, c.b], q * 3); des[q * 4 + 1] = i < 2 ? 0.5 : 0; des[q * 4 + 3] = 1;
    if (i < BHAL) { const r = (b * (BHAL + 1) + i) * BKEN + (j + 1) % BKEN; ix.push(q, r, q + BKEN, r, r + BKEN, q + BKEN); }
  }
  geo.setAttribute('position', pos); geo.setAttribute('normal', nor); geo.setAttribute('aRenk', new T.BufferAttribute(ren, 3)); geo.setAttribute('aDesen', new T.BufferAttribute(des, 4)); geo.setIndex(ix);
  const boy = parca(geo); boy.traverse(m => { m.frustumCulled = false; }); g.add(boy);
  // başlar: yedişer örnek, tek çizim
  const cokla = (ad, ciz) => { const k = modelGeo(ad), m = new T.InstancedMesh(k.g, cok(MAT), 7); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(m); if (ciz) { const o = new T.InstancedMesh(k.c, cok(CIZ_INCE), 7); o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; o.renderOrder = 0.5; g.add(o); } return m; };
  const bas = cokla('ejbas', 1), cene = cokla('ejcene', 1), goz = cokla('ejgoz', 0);
  const boyunlar = BOYUN.map((v, i) => ({ v, faz: i * 1.37, sakin: 0, sakinH: 0, agiz: new T.Vector3(), yon: new T.Vector3(1, 0, 0) }));
  return { tur: 'ejder', kok: g, govde, kanat, geo, bas, cene, goz, boyunlar, not: 'ejder', eylemAd: 'ejder', ses: 'savrul', bak: 0 };
}

// seyirci tepeciği: yeşil tepe, üstünde ortaya bakan kalabalık
function kalabalikKur(Rx, Rz, H, sayi, tohum = 1) {
  const g = new T.Group();
  const tepe = parca(birlestir([{ g: new T.SphereGeometry(1, 24, 8, 0, PI * 2, 0, PI / 2), r: P.cimen, d: 5, m: mt(0, 0, 0, 0, 0, 0, Rx, H, Rz) }]), 2);
  g.add(tepe);
  const renkler = [P.kirmizi, P.yesil, P.lacivert, P.turuncu, P.mor, P.kahve, P.pembe, P.firuze, P.lal, P.hardal];
  const L = []; let s = tohum * 9301;
  const r01 = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  // ortaya bakan sıralar: arkada daha uzun sıralar, önde kısa; herkes tepenin yüzeyine oturur
  const yerler = [], det = [];
  for (let row = 0; row < 4; row++) {
    const z = lerp(-0.66, 0.5, row / 3) * Rz, gen = Rx * Math.sqrt(Math.max(0, 1 - (z / Rz) ** 2)) * 0.86, ad = 0.5;
    for (let x = -gen + ((row % 2) * ad) / 2; x <= gen; x += ad) yerler.push([x + (r01() - 0.5) * 0.12, z + (r01() - 0.5) * 0.12]);
  }
  for (let i = 0; i < yerler.length && i < sayi; i++) {
    const [x, z] = yerler[i];
    const q = 1 - (x / Rx) ** 2 - (z / Rz) ** 2; if (q < 0.05) continue;
    const y = H * Math.sqrt(q) - 0.06, b = 0.66 + r01() * 0.12, f = r01(), k = renkler[Math.floor(r01() * renkler.length)];
    if (!HAFIF) { det.push([mt(x, y, z, 0, (r01() - 0.5) * 0.6, 0, b), { r: k, sap: r01(), sakal: r01() < 0.45, ks: renkler[Math.floor(r01() * renkler.length)], faz: f }]); continue; }
    const m = (px, py, pz, sx = 1, sy = sx, sz = sx) => mt(x + px * b, y + py * b, z + pz * b, 0, 0, 0, sx * b, sy * b, sz * b);
    L.push({ g: Tor2([[0, 0], [0.3, 0], [0.27, 0.5], [0.24, 1.0], [0.21, 1.3], [0.1, 1.45], [0, 1.47]], 8), r: k, f, m: m(0, 0, 0, 1, 1, 0.75) });
    L.push({ g: Kur(0.155, 8, 6), r: P.ten, f, m: m(0, 1.62, 0, 1, 1.1, 1) });
    const sap = r01();
    if (sap < 0.55) L.push({ g: Kur(0.17, 8, 5), r: P.beyaz, f, m: m(0, 1.78, 0, 1, 0.72, 1) });
    else if (sap < 0.8) L.push({ g: Tor2([[0, 0], [0.15, 0], [0.19, 0.2], [0.16, 0.42], [0, 0.46]], 8), r: P.beyaz, f, m: m(0, 1.68, 0) });
    else L.push({ g: Sil(0.12, 0.155, 0.2, 8), r: P.kirmizi, f, m: m(0, 1.8, 0) });
    [-1, 1].forEach(sx => L.push({ g: Kur(0.06, 6, 4), r: P.ten, f, d: 6, m: m(sx * 0.3, 1.05, 0.12) }));
  }
  const mat = MAT.clone(); mat.uniforms = { ...C.ortak, uAmb: { value: 0.8 }, uCosku: { value: 0 } }; mat.defines = { KALABALIK: 1 };
  let kg; if (det.length) { const D2 = new DET.Parca(); det.forEach(([m, s2]) => DET.seyirci(D2, m, s2)); kg = D2.bitir(); } else kg = birlestir(L);
  const kalab = new T.Mesh(kg, mat); g.add(kalab);
  return { tur: 'kalabalik', kok: g, mat, not: 'seyirci', eylemAd: 'alkis', ses: 'alkis', hit: [{ dx: 0, dz: 0, r: Math.max(Rx, Rz) * 0.9, y0: 0, y1: H + 2 }], Rx, Rz, w: Rx * 1.6 };
}

// ---------------------------------------------------------------- hareketler
function eylemBaslat(f, ad, sure) { f.eylem = { ad, t: -(f.gecik || 0), sure }; }
const SURE = { pompa: 2.4, selam: 2.4, temenna: 2.6, dans: 2.6, takla: 1.6, zipla: 1.4, ates: 2.6, calgi: 3.2, fil: 2.8, ejder: 3.0, alkis: 2.6, ic: 3.4, al: 2.2, ver: 2.0, silkin: 1.8, sac: 3.2, sevin: 2.6, sallan: 2.4, anlat: 3.0, ufler: 5.0 };

// Kendiliğinden küçük hareketler: herkes işine göre. [ad, süre]
const JEST = {
  erkan: [['sakal', 3.6], ['konus', 3.2], ['tesbih', 4.2], ['bak', 3], ['onayla', 2.4], ['kavuk', 2.8]],
  halk: [['onayla', 2.4], ['elbel', 4.2], ['kavuk', 2.8], ['kahkaha', 2.6], ['uzan', 3.2], ['isaret', 2.8], ['alkisla', 2.6], ['konus', 3], ['bak', 3], ['siper', 3]],
  misafir: [['onayla', 2.4], ['elbel', 4.2], ['kahkaha', 2.6], ['bak', 3], ['terle', 2.6], ['konus', 3], ['siper', 3]],
  ates: [['ufle', 2.4], ['siper', 3], ['bak', 2.6]],
  cuval: [['omuzla', 1.8], ['terle', 2.6], ['bak', 2.6]],
  tulumba: [['terle', 2.6], ['siper', 3], ['bak', 2.6]],
  kocek: [['salin', 3.2]], kilic: [['cevir', 2.6]],
};
// düyek usulünün vuruşları (sekizlik): düm tek - tek düm - tek -; çalgıcılar aynı saate uyar
const DUYEK = [[0, 1], [1, 0.6], [3, 0.8], [4, 0.9], [6, 0.8]];
const vurus = t => { const p = (t * 3.45) % 8; let v = 0; for (const [q, g] of DUYEK) { let d = p - q; if (d < -4) d += 8; if (d >= -0.35 && d < 0.8) v = Math.max(v, g * (d < 0 ? 1 + d / 0.35 : 1 - d / 0.8)); } return v; };

function insanGuncelle(f, dt, t) {
  const p = f.poz, ph = f.faz;
  // gx, gz: bütün gövde (takla, ip dengesi); ex, ez: yalnızca bel üstü; sd, rd: dirsek; si, ri: ön kolun içe dönüşü; lb, rb: bacaklar
  let gx = 0, gz = 0, ex = Math.sin(t * 1.25 + ph) * 0.012, ez = Math.sin(t * 0.8 + ph) * 0.02, y = 0, yawE = 0, ey = Math.sin(t * 0.33 + ph) * 0.05;
  let sx = p.solX + Math.sin(t * 1.2 + ph) * 0.03, sz = p.solZ, rx = p.sagX + Math.sin(t * 1.1 + ph + 1) * 0.03, rz = p.sagZ;
  let sd = p.solD, rd = p.sagD, si = p.solI, ri = p.sagI, lb = 0, rb = 0;
  let bx = Math.sin(t * 0.6 + ph) * 0.04, by = Math.sin(t * 0.37 + ph) * 0.14, bz = 0;
  const kork = f.korku || 0;
  if (f.ipte) {
    gz += Math.sin(t * 1.6 + ph) * 0.05 + kork * (Math.sin(t * 3.1 + ph) * 0.15 + Math.sin(t * 7.3 + ph) * 0.04);
    if (kork > 0.02) { const d = Math.sin(t * 5.2 + ph); sx = lerp(sx, 0, kork); rx = lerp(rx, 0, kork); sz = lerp(sz, -1.5 + d * 0.35, kork); rz = lerp(rz, 1.5 + d * 0.35, kork); ex += Math.sin(t * 2.7 + ph) * 0.12 * kork; bx += 0.25 * kork; lb += d * 0.14 * kork; rb -= d * 0.14 * kork; }
  }
  const w = f.yurur || 0;
  if (w) {
    const a = Math.sin(t * 6.4 + ph); lb += a * 0.55 * w; rb -= a * 0.55 * w; y += Math.abs(Math.cos(t * 6.4 + ph)) * 0.035 * w; ez += a * 0.05 * w; ey += a * 0.09 * w;
    if (!f.ipte) { sx -= a * 0.5 * w; rx += a * 0.5 * w; sd -= 0.3 * w; rd -= 0.3 * w; } else { sz += a * 0.16 * w; rz += a * 0.16 * w; }
  }
  // iş başındaki süreklilik: mehter çalar, köçek çalpare vurur
  if (f.calgi) {
    const v = vurus(t), k = 0.6;
    if (f.calgi === 'davul') { rx += (0.35 - v * 0.75) * k; rd -= (1 - v) * 0.5 * k; y += v * 0.015; bx += v * 0.06; }
    else if (f.calgi === 'nakkare') { sx -= v * 0.35 * k; rx -= vurus(t + 0.145) * 0.35 * k; }
    else if (f.calgi === 'zil') { sz += (v - 0.4) * 0.35 * k; rz -= (v - 0.4) * 0.35 * k; }
    else { ez += Math.sin(t * 1.7) * 0.05; bx -= 0.06; }
  } else if (f.rol === 'kocek' && !kork) { const v = vurus(t); sd -= v * 0.35; rd -= vurus(t + 0.2) * 0.35; ez += Math.sin(t * 1.72 + ph) * 0.06; }
  // küçük hareketler
  const e = f.eylem, tab = JEST[f.rol];
  if (tab && !e && !kork && !w) {
    if (f.jestBek === undefined) f.jestBek = rnd(0.5, 6);
    if (!f.jest) { f.jestBek -= dt; if (f.jestBek <= 0) { const j = tab[Math.floor(Math.random() * tab.length)]; f.jest = { ad: j[0], t: 0, sure: j[1] * rnd(0.9, 1.15) }; } }
  } else if (f.jest && (e || kork)) { f.jest = null; f.jestBek = rnd(1.5, 4); }
  if (f.jest) {
    const j = f.jest; j.t += dt; const u = sat(j.t / j.sure), k = yum(u / 0.22) * (1 - yum((u - 0.78) / 0.22)), c = j.t;
    switch (j.ad) {
      case 'sakal': rx = lerp(rx, -0.62, k); rz = lerp(rz, 0.06, k); rd = lerp(rd, -2.05 + Math.sin(c * 4.2) * 0.1, k); ri = lerp(ri, -0.42, k); bx += (0.06 + Math.sin(c * 4.2) * 0.03) * k; break;
      case 'konus': by = lerp(by, (f.yan || (Math.sin(ph * 7) > 0 ? 1 : -1)) * 0.95, k); bx += Math.sin(c * 5.5) * 0.09 * k; ey += (f.yan || 1) * 0.12 * k; rx = lerp(rx, -0.45 + Math.sin(c * 4) * 0.12, k); rd = lerp(rd, -1.15 + Math.sin(c * 4 + 1) * 0.25, k); ri = lerp(ri, 0.1, k); break;
      case 'tesbih': rd = lerp(rd, -1.5 + Math.abs(Math.sin(c * 5)) * 0.12, k); bx += 0.22 * k; break;
      case 'bak': by = lerp(by, Math.sin(c * 1.6) * 0.85, k); ey += Math.sin(c * 1.6) * 0.15 * k; break;
      case 'isaret': { rx = lerp(rx, -1.55 + Math.sin(c * 6) * 0.05, k); rz = lerp(rz, -0.25, k); rd = lerp(rd, -0.08, k); by = lerp(by, 0.25, k); bx -= 0.1 * k; break; }
      case 'alkisla': { const a = Math.abs(Math.sin(c * 9)); sx = lerp(sx, -0.75, k); rx = lerp(rx, -0.75, k); sd = lerp(sd, -1.1, k); rd = lerp(rd, -1.1, k); si = lerp(si, 0.32 + a * 0.3, k); ri = lerp(ri, -0.32 - a * 0.3, k); y += a * 0.02 * k; break; }
      case 'siper': rx = lerp(rx, -1.5, k); rz = lerp(rz, -0.35, k); rd = lerp(rd, -2.15, k); ri = lerp(ri, -0.55, k); bx -= 0.28 * k; by = lerp(by, Math.sin(c * 1.2) * 0.4, k); break;
      case 'terle': rx = lerp(rx, -1.25, k); rd = lerp(rd, -2.2, k); ri = lerp(ri, -0.75 + Math.sin(c * 5) * 0.3, k); bx += 0.2 * k; ex += 0.08 * k; break;
      case 'ufle': ex += 0.22 * k; bx += 0.25 * k; rd = lerp(rd, -0.35, k); break;
      case 'omuzla': { const a = Math.sin(PI * u); y -= Math.sin(PI * 2 * u) * 0.05; ex += 0.16 * a; sx -= 0.12 * a; lb -= 0.12 * a; break; }
      case 'salin': ez += Math.sin(c * 3.4) * 0.16 * k; sz -= 0.8 * k; rz += 0.8 * k; sd -= 0.5 * k; rd -= 0.5 * k; by += Math.sin(c * 3.4) * 0.3 * k; break;
      case 'onayla': bx += (0.14 + Math.sin(c * 6) * 0.14) * k; rx = lerp(rx, -0.5, k); rd = lerp(rd, -1.75, k); ri = lerp(ri, -0.55, k); break;
      case 'elbel': rz = lerp(rz, 0.85, k); rd = lerp(rd, -0.35, k); ri = lerp(ri, -1.75, k); rx = lerp(rx, 0.12, k); ez += 0.05 * k; by = lerp(by, Math.sin(c * 1.1) * 0.5, k); break;
      case 'kavuk': rx = lerp(rx, -2.15, k); sx = lerp(sx, -2.15, k); rd = lerp(rd, -1.2, k); sd = lerp(sd, -1.2, k); ri = lerp(ri, -0.3, k); si = lerp(si, 0.3, k); bz += Math.sin(c * 5) * 0.06 * k; bx += 0.08 * k; break;
      case 'kahkaha': { const h = Math.abs(Math.sin(c * 8.5)); bx -= (0.2 + h * 0.08) * k; ex -= (0.05 + h * 0.05) * k; y += h * 0.012 * k; rx = lerp(rx, -0.42, k); rd = lerp(rd, -1.7, k); ri = lerp(ri, -0.6, k); break; }
      case 'uzan': y += 0.05 * k; bx -= 0.12 * k; ex += 0.07 * k; by = lerp(by, Math.sin(c * 1.9) * 0.55, k); sz -= 0.15 * k; rz += 0.15 * k; break;
      case 'cevir': sd = -Math.abs(Math.sin(c * 3)) * 1.1 * k; rd = -Math.abs(Math.cos(c * 3)) * 1.1 * k; ez += Math.sin(c * 3) * 0.08 * k; break;
    }
    if (u >= 1) { f.jest = null; f.jestBek = rnd(2.5, 8); }
  }
  if (e) {
    e.t += dt;
    const u = sat(e.t / e.sure), b = Math.sin(PI * u), k = yum(u / 0.2) * (1 - yum((u - 0.8) / 0.2));
    if (e.t > 0) switch (e.ad) {
      case 'selam': ex += 0.6 * k; bx = lerp(bx, 0.32, k); by *= 1 - k; rx = lerp(p.sagX, -0.72, k); rz = lerp(p.sagZ, 0.1, k); rd = lerp(rd, -1.75, k); ri = lerp(ri, -0.72, k); sx = lerp(p.solX, -0.25, k); sz = lerp(p.solZ, 0.14, k); sd = lerp(sd, -0.15, k); si = lerp(si, 0, k); break;
      // temenna: el önce göğse, sonra alna gider, hafif eğilinir
      case 'temenna': { const g = yum(u / 0.22), h = yum((u - 0.3) / 0.2), c = 1 - yum((u - 0.74) / 0.26); rx = lerp(p.sagX, lerp(-0.6, -1.28, h), g * c); rz = lerp(p.sagZ, lerp(0.1, -0.22, h), g * c); rd = lerp(rd, lerp(-1.95, -2.25, h), g * c); ri = lerp(ri, -0.62, g * c); ex += (0.16 + 0.12 * h) * g * c; bx = lerp(bx, 0.24, g * c); by *= 1 - g * c * 0.6; break; }
      case 'dans': yawE = PI * 2 * icCik(u); sz = lerp(p.solZ, -2.5, b) + Math.sin(t * 20) * 0.1 * b; rz = lerp(p.sagZ, 2.5, b) - Math.sin(t * 20 + 1) * 0.1 * b; sx = lerp(p.solX, 0, b); rx = lerp(p.sagX, 0, b); sd = -0.55 * b; rd = -0.55 * b; y = Math.abs(Math.sin(u * PI * 3)) * 0.12 * b; by = 0; lb = Math.sin(u * PI * 6) * 0.35 * b; rb = -lb; break;
      case 'takla': { const z = Math.sin(PI * u); y = 1.5 * z; gx = -PI * 2 * icCik((u - 0.12) / 0.76); sz = lerp(p.solZ, -2.9, b); rz = lerp(p.sagZ, 2.9, b); lb = rb = -1.1 * b; break; }
      case 'zipla': { const z = Math.abs(Math.sin(u * PI * 2)); y = z * 0.38; sz = lerp(p.solZ, -2.6, z); rz = lerp(p.sagZ, 2.6, z); sx = lerp(p.solX, -0.3, z); rx = lerp(p.sagX, -0.3, z); lb = -0.4 * z; rb = 0.4 * z; break; }
      case 'ates': {
        const q = yum(u / 0.25) * (1 - yum((u - 0.82) / 0.18));
        rx = lerp(p.sagX, -2.35, q); sx = lerp(p.solX, -2.0, q); ex = -0.12 * q; bx = lerp(bx, -0.4, q);
        if (f.uc && u > 0.2 && u < 0.85) { f.uc.getWorldPosition(_v); for (let i = 0; i < 3; i++) C.kivilcim(_v.x, _v.y, _v.z, rnd(-1.2, 1.2), rnd(0.5, 3.5), rnd(-1.2, 1.2), Math.random() < 0.6 ? 'altin' : 'kizil'); }
        if (f.uc && !e.atildi && u > 0.55) { e.atildi = true; f.uc.getWorldPosition(_v); C.fisekAt(_v.x, _v.y, _v.z); }
        break;
      }
      case 'pompa': { const q = yum(u / 0.1) * (1 - yum((u - 0.9) / 0.1)), h = Math.sin(t * 9); if (f.pompa) { rx = lerp(p.sagX, -1.25 + h * 0.4, q); sx = lerp(p.solX, -1.25 + h * 0.4, q); rd = sd = (-0.35 + h * 0.3) * q; ex = 0.16 * q + h * 0.14 * q; lb = -0.22 * q; rb = 0.22 * q; } else { rx = lerp(p.sagX, -1.45, q); sx = lerp(p.solX, -1.2, q); ex = -0.08 * q; lb = -0.25 * q; rb = 0.25 * q; } break; }
      case 'calgi': {
        const q = yum(u / 0.12) * (1 - yum((u - 0.88) / 0.12));
        if (f.calgi === 'davul') { rx = lerp(rx, -0.55 + Math.sin(t * 13 + ph) * 0.65, q); y = Math.abs(Math.sin(t * 6.5)) * 0.04 * q; }
        else if (f.calgi === 'zurna') { ez += Math.sin(t * 3) * 0.08 * q; ex = Math.sin(t * 1.5) * 0.06 * q; bx -= 0.1 * q; }
        else if (f.calgi === 'zil') { const c = Math.sin(t * 12 + ph); sz = p.solZ + c * 0.4 * q; rz = p.sagZ - c * 0.4 * q; }
        else if (f.calgi === 'nakkare') { sx = p.solX + Math.sin(t * 16) * 0.4 * q; rx = p.sagX + Math.sin(t * 16 + PI) * 0.4 * q; }
        break;
      }
      // şerbeti alır, içer, elini göğsüne koyup teşekkür eder
      case 'ic': { const al = yum(u / 0.16), ag = yum((u - 0.2) / 0.16) * (1 - yum((u - 0.62) / 0.12)), so = 1 - yum((u - 0.86) / 0.14); rx = lerp(p.sagX, lerp(-0.7, -1.12, ag), al * so); rz = lerp(p.sagZ, 0.02, al * so); rd = lerp(rd, lerp(-0.75, -1.95, ag), al * so); ri = lerp(ri, -0.42 * ag, al * so); bx = lerp(bx, lerp(0.1, -0.42, ag), al * so); by *= 1 - al * so; const g = yum((u - 0.68) / 0.1) * so; sx = lerp(sx, -0.55, g); sd = lerp(sd, -1.9, g); si = lerp(si, 0.6, g); ex += 0.25 * g; break; }
      case 'al': rx = lerp(p.sagX, -0.85, k); sx = lerp(p.solX, -0.85, k); rz = lerp(p.sagZ, 0.02, k); sz = lerp(p.solZ, -0.02, k); rd = lerp(rd, -0.7, k); sd = lerp(sd, -0.7, k); ri = lerp(ri, -0.12, k); si = lerp(si, 0.12, k); ex += 0.2 * k; bx = lerp(bx, 0.3, k); by *= 1 - k; break;
      case 'ver': rx = lerp(p.sagX, -1.15, k); rd = lerp(rd, -0.35, k); ri = lerp(ri, 0, k); rz = lerp(p.sagZ, 0, k); ex += 0.22 * k; bx = lerp(bx, 0.1, k); by *= 1 - k; break;
      case 'silkin': { const c = 1 - yum((u - 0.6) / 0.4), h = Math.sin(t * 32) * c; ey += h * 0.22; by = h * 0.4; sz = -0.45 * c + h * 0.2; rz = 0.45 * c + h * 0.2; sd = rd = -0.8 * c; if (u < 0.65 && f.kok.visible) { f.kok.getWorldPosition(_v); for (let i = 0; i < 2; i++) C.kivilcim(_v.x + rnd(-0.5, 0.5), _v.y + rnd(0.8, 3), _v.z + rnd(-0.5, 0.5), rnd(-2.6, 2.6), rnd(0.5, 2.2), rnd(-2.6, 2.6), 'beyaz', 0.16); } break; }
      // altın saçısı: avuç avuç altın havaya
      case 'sac': { const v = Math.abs(Math.sin(u * PI * 3)); rx = lerp(p.sagX, lerp(-0.5, -2.3, v), k); rd = lerp(rd, lerp(-1.4, -0.2, v), k); ri = lerp(ri, 0, k); rz = lerp(p.sagZ, -0.2, k); sx = lerp(sx, -0.55, k); sd = lerp(sd, -1.2, k); si = lerp(si, 0.3, k); bx = lerp(bx, -0.12, k); if (v > 0.8 && k > 0.6) { f.sagEl.getWorldPosition(_v); for (let i = 0; i < 4; i++) C.kivilcim(_v.x, _v.y, _v.z, rnd(-3.4, 3.4), rnd(2.4, 5), rnd(0.6, 4.4), 'altin', 0.42); } break; }
      case 'sevin': { const z = Math.abs(Math.sin(t * 7 + ph)); y = z * 0.14 * k; sx = lerp(sx, -2.75, k); rx = lerp(rx, -2.75, k); sz = lerp(sz, -0.3, k); rz = lerp(rz, 0.3, k); sd = lerp(sd, -0.35 - z * 0.4, k); rd = lerp(rd, -0.35 - z * 0.4, k); si *= 1 - k; ri *= 1 - k; bx = lerp(bx, -0.2, k); break; }
      // konuşurken iki eliyle anlatır
      case 'anlat': { const a = Math.sin(t * 3.6 + ph), b2 = Math.sin(t * 2.9 + ph + 1.4); rx = lerp(rx, -0.55 + a * 0.2, k); sx = lerp(sx, -0.45 + b2 * 0.2, k); rd = lerp(rd, -1.15 + b2 * 0.3, k); sd = lerp(sd, -1.05 - a * 0.3, k); ri = lerp(ri, 0.25 + a * 0.25, k); si = lerp(si, -0.2 + b2 * 0.25, k); bx += Math.sin(t * 4.4) * 0.05 * k; ey += a * 0.06 * k; break; }
      case 'ufler': rx = lerp(rx, -1.0, k); sx = lerp(sx, -0.72, k); rd = lerp(rd, -1.55, k); sd = lerp(sd, -1.35, k); ri = lerp(ri, -0.35, k); si = lerp(si, 0.55, k); ez += Math.sin(t * 1.5) * 0.07 * k; bx = lerp(bx, 0.1, k); by = lerp(by, -0.25, k); break;
      case 'sallan': rx = lerp(rx, -2.7, k); rz = lerp(rz, 0.1, k); rd = lerp(rd, -0.3, k); ri = lerp(ri, Math.sin(t * 9) * 0.5, k); bx = lerp(bx, -0.1, k); break;
    }
    if (e.t >= e.sure) { const s2 = e.sonra; f.eylem = null; if (s2) { const [ilk, ...ard] = s2; eylemBaslat(f, ilk, SURE[ilk]); if (ard.length) f.eylem.sonra = ard; } }
  }
  // yanına gelene bakar; ilk karşılaşmada başıyla ve eliyle selam verir
  const yakin = f.gozD !== undefined && f.gozD < 13 && Math.abs(f.gozA) < 2 && !kork && !(f.ipte && w) && !(e && e.ad !== 'temenna'), hk = yakin ? sat((13 - f.gozD) / 5) : 0;
  f.bakis = (f.bakis || 0) + (hk - (f.bakis || 0)) * Math.min(1, dt * 3.5);
  if (f.bakis > 0.01) { by = lerp(by, Math.max(-1.05, Math.min(1.05, f.gozA)), f.bakis); bx = lerp(bx, Math.max(-0.4, Math.min(0.35, -(f.gozY || 0) / Math.max(2.5, f.gozD || 9))), f.bakis * 0.8); ey += Math.max(-0.3, Math.min(0.3, f.gozA * 0.25)) * f.bakis; }
  if ((f.rol === 'erkan' || f.rol === 'misafir' || f.rol === 'halk') && yakin && f.gozD < 7.5 && !e && t > (f.selamT || 0)) { f.selamT = t + 45; eylemBaslat(f, 'temenna', SURE.temenna); }
  // ağırlık bir ayaktan ötekine geçer; eklemler hedefe yumuşakça varır
  if (!w && !e && !f.ipte) { const a = Math.sin(t * 0.42 + ph * 2); gz += a * 0.018; ez -= a * 0.03; lb += Math.max(0, a) * 0.1; rb += Math.max(0, -a) * 0.1; }
  const hz = 1 - Math.exp(-dt * 20), don = (n, x, y2, z) => { const r = n.rotation; r.set(lerp(r.x, x, hz), lerp(r.y, y2, hz), lerp(r.z, z, hz)); };
  f.gov.rotation.set(gx, yawE, gz); f.gov.position.y = 0.9 + y; don(f.ust, ex, ey, ez);
  don(f.sol, sx, 0, sz); don(f.sag, rx, 0, rz); don(f.solD, sd, 0, si); don(f.sagD, rd, 0, ri);
  don(f.bacak[0], lb, 0, 0); don(f.bacak[1], rb, 0, 0); don(f.bas, bx, by, bz);
  const nf = 1 + Math.sin(t * 1.25 + ph) * 0.011; f.ic.scale.set(nf, 1, nf);
}
let _v;

function filGuncelle(f, dt, t) {
  let kul = Math.sin(t * 1.3) * 0.12, hort = -0.1, sal = Math.sin(t * 0.9) * 0.06, sall = Math.sin(t * 0.55) * 0.012, yurK = 0;
  const e = f.eylem;
  if (e) {
    e.t += dt; const u = sat(e.t / e.sure), b = Math.sin(PI * u);
    kul = Math.sin(t * 9) * 0.35 * b + kul * (1 - b); hort = lerp(-0.1, -0.52, yum(u / 0.3) * (1 - yum((u - 0.75) / 0.25))); sall = Math.sin(t * 4) * 0.04 * b;
    if (e.t >= e.sure) f.eylem = null;
  }
  if (f.yol) {
    const Y = f.yol; Y.t += dt; const k = sat(Y.t / Y.sure), e = yum(k), yur = Math.sin(PI * k);
    f.x = lerp(Y.ax, Y.bx, e); f.z = lerp(Y.az, Y.bz, e);
    f.kok.position.set(f.x, (f.y0 || 0) + Math.abs(Math.sin(f.adimFaz * 2)) * 0.05 * yur * f.boy, f.z);
    yurK = yur; f.adimFaz += dt * 2.6 * yur; sall += Math.sin(f.adimFaz) * 0.04 * yur; kul += Math.sin(f.adimFaz * 2) * 0.2 * yur; sal += Math.sin(f.adimFaz) * 0.1 * yur;
    if (f.carpRef) { f.carpRef.x = f.x; f.carpRef.z = f.z; }
    if (k >= 1) f.yol = null;
  }
  f.kulaklar.forEach((k, i) => { k.rotation.y = (i ? 1 : -1) * (0.5 + kul); });
  f.hortum.forEach((s, i) => { s.rotation.x = hort * (i ? 1 : 0.6) + Math.sin(t * 1.1 - i * 0.6) * 0.05; s.rotation.z = sal * (i ? 1 : 0); });
  f.gov.rotation.z = sall; f.gov.rotation.x = Math.sin(f.adimFaz * 2) * 0.015 * yurK;
  // ağır fil yürüyüşü: önce arka ayak, ardından aynı yanın ön ayağı; dururken ara sıra bir ön ayağını kaldırır
  const kald = yurK ? 0 : Math.max(0, Math.sin(t * 0.31) - 0.93) / 0.07;
  f.bacak.forEach((b, i) => { const fz = f.adimFaz + [0.25, 0.75, 0, 0.5][i] * PI * 2, a = Math.sin(fz); b.rotation.x = a * 0.3 * yurK - (i === 0 ? kald * 0.35 : 0); b.position.y = 1.5 + Math.max(0, Math.cos(fz)) * 0.12 * yurK + (i === 0 ? kald * 0.12 : 0); });
  f.kuyruk.rotation.z = Math.sin(t * 1.9) * 0.22 + Math.sin(t * 0.7) * 0.12;
}

const _E = { a: null };
function ejderGuncelle(f, dt, t, kam) {
  if (!_E.a) { for (const k of ['p0', 'p1', 'p2', 'p3', 'd', 't', 'n', 'b', 'x', 'y', 'z', 'c']) _E[k] = new T.Vector3(); _E.a = 1; _E.m = new T.Matrix4(); _E.m2 = new T.Matrix4(); _E.r = new T.Matrix4(); }
  const E = _E, P1 = f.geo.attributes.position.array, N1 = f.geo.attributes.normal.array, e = f.eylem; let kalk = 0;
  if (e) { e.t += dt; const u = sat(e.t / e.sure); kalk = yum(u / 0.25) * (1 - yum((u - 0.8) / 0.2)); if (e.t >= e.sure) f.eylem = null; }
  // oyuncunun gövdeye göre yönü: başlar yaklaşana döner
  let hed = 0, yak = 0;
  if (kam) { const dx = kam.x - f.x, dz = kam.z - f.z, d = Math.hypot(dx, dz), a = Math.atan2(-dz, dx) - f.kok.rotation.y; hed = Math.max(-0.75, Math.min(0.75, Math.atan2(Math.sin(a), Math.cos(a)))); yak = sat((46 - d) / 20); }
  f.bak += (hed * yak - f.bak) * Math.min(1, dt * 1.8);
  let top = 0;
  f.boyunlar.forEach((b, i) => {
    b.sakin += (b.sakinH - b.sakin) * Math.min(1, dt * 1.1); const s = b.sakin, h = 1 - s, [ux, uy, uz, kal, bo] = b.v, w = b.faz; top += s;
    // huzursuzken her baş ayrı ayrı savrulur; ezgiyle durulunca hepsi aynı ağır salınıma girer
    const sal = Math.sin(t * 0.85 + i * 0.32);
    E.p0.set(1.86, 1.76 + (3 - i) * 0.055, uz * 0.26);
    const yaw = f.bak * (0.75 + 0.25 * s) + h * Math.sin(t * 1.15 + w) * 0.22 + s * sal * 0.16, cy = Math.cos(yaw), sy = -Math.sin(yaw);
    const x = ux + h * Math.sin(t * 1.9 + w) * 0.14, y = uy * (1 - 0.34 * s) - 0.12 * s + h * (0.12 + Math.sin(t * 1.5 + w * 1.7) * 0.2) + kalk * (0.3 + 0.1 * Math.sin(t * 6 + i)) * h + s * (sal * 0.07 + kalk * 0.18), z = uz + h * Math.sin(t * 1.3 + w * 0.8) * 0.2;
    E.p3.set(E.p0.x + x * cy - z * sy, E.p0.y + Math.max(-1.35, y), E.p0.z * 0.5 + x * sy + z * cy);
    const egim = lerp(0.42 + 0.25 * Math.sin(t * 1.7 + w) + kalk * 0.35, -0.2 + sal * 0.05 - ux * 0.02, s), yw2 = yaw * 1.25;
    E.d.set(Math.cos(yw2) * Math.cos(egim), Math.sin(egim), -Math.sin(yw2) * Math.cos(egim));
    E.p1.copy(E.p0); E.p1.x += 0.85; E.p1.y += uy * 0.12; E.p1.z += uz * 0.35; E.p2.copy(E.p3).addScaledVector(E.d, -0.72 - ux * 0.08); E.p2.y -= 0.12;
    for (let k = 0; k <= BHAL; k++) {
      const u = k / BHAL, v = 1 - u, a0 = v * v * v, a1 = 3 * v * v * u, a2 = 3 * v * u * u, a3 = u * u * u, d0 = 3 * v * v, d1 = 6 * v * u, d2 = 3 * u * u;
      for (const q of ['x', 'y', 'z']) { E.c[q] = a0 * E.p0[q] + a1 * E.p1[q] + a2 * E.p2[q] + a3 * E.p3[q]; E.t[q] = d0 * (E.p1[q] - E.p0[q]) + d1 * (E.p2[q] - E.p1[q]) + d2 * (E.p3[q] - E.p2[q]); }
      E.t.normalize(); E.b.set(-E.t.z, 0, E.t.x).normalize(); E.n.crossVectors(E.b, E.t); // b: yan, n: sırt yönü
      const r = kal * (lerp(0.3, 0.135, Math.sqrt(u)) + (k % 2 ? 0.006 : 0)) * (k === BHAL ? 0.97 : 1);
      for (let j = 0; j < BKEN; j++) { const a = j / BKEN * PI * 2, ca = Math.cos(a), sa = Math.sin(a), o = ((i * (BHAL + 1) + k) * BKEN + j) * 3; for (let q = 0; q < 3; q++) { const nn = E.n.getComponent(q) * ca + E.b.getComponent(q) * sa; N1[o + q] = nn; P1[o + q] = E.c.getComponent(q) + nn * r; } }
    }
    // baş: boynun ucunda, bakış yönünde
    E.x.copy(E.d); E.z.set(-E.x.z, 0, E.x.x).normalize(); E.y.crossVectors(E.z, E.x);
    E.m.makeBasis(E.x, E.y, E.z).scale(E.c.setScalar(bo)).setPosition(E.p3.x, E.p3.y - 0.03 * bo, E.p3.z); f.bas.setMatrixAt(i, E.m);
    const ac = lerp(0.3 + 0.16 * Math.sin(t * 2.3 + w) + kalk * 0.3, 0, s);
    E.m2.multiplyMatrices(E.m, E.r.makeRotationZ(-ac)); f.cene.setMatrixAt(i, E.m2);
    // sakinleşen başın gözleri kısılır
    const kir = Math.sin(t * 0.7 + w * 3) > 0.985 ? 0.1 : lerp(1, 0.42, s); E.r.makeScale(1, kir, 1); E.r.elements[13] = 0.14 * (1 - kir); E.m2.multiplyMatrices(E.m, E.r); f.goz.setMatrixAt(i, E.m2);
    b.agiz.copy(E.p3).addScaledVector(E.d, 0.95 * bo); b.yon.copy(E.d);
    // maketin fişekleri: huzursuzken ağızlardan altın kıvılcım dökülür, kimseye değmez
    if (kalk > 0.5 && s < 0.3 && (i + Math.floor(t * 20)) % 3 === 0) { E.c.copy(b.agiz); f.kok.localToWorld(E.c); C.kivilcim(E.c.x, E.c.y, E.c.z, rnd(-0.8, 0.8), rnd(0.2, 1.6), rnd(-0.8, 0.8), 'altin', 0.24); }
  });
  f.geo.attributes.position.needsUpdate = f.geo.attributes.normal.needsUpdate = true;
  for (const m of [f.bas, f.cene, f.goz]) m.instanceMatrix.needsUpdate = true;
  const sk = top / 7; f.sakinlik = sk; // nefes: huzursuzken sık, sakinken derin
  const nf = Math.sin(t * lerp(2.6, 1.2, sk)); f.govde.scale.set(1, 1 + nf * lerp(0.008, 0.014, sk), 1 + nf * 0.012); f.kanat.rotation.x = Math.sin(t * lerp(2.2, 0.8, sk)) * 0.02;
}
// kaç baş sakinleşti (0–7); hemen: bekletmeden
const EJ_SIRA = [3, 1, 5, 0, 6, 2, 4];
function ejderSakin(f, n, hemen) { f.boyunlar.forEach((b, i) => { b.sakinH = EJ_SIRA.indexOf(i) < n ? 1 : 0; if (hemen) b.sakin = b.sakinH; }); }

// omuzda taşınan nahıl: sırıkların altında taşıyıcılar; yol açılınca alayla yürür
function alayKur(model) {
  const g = new T.Group(), S = 0.68, nah = new T.Group(), n = model('nahil'); n.scale.setScalar(S); nah.add(n); nah.position.y = 1.16; g.add(nah);
  const kol = model('nahilkol'); kol.position.y = 2.5; g.add(kol);
  const f = { tur: 'alay', kok: g, nah, kol, uyeler: [], not: 'nahil', w: 5, eylemAd: null, hit: [{ dx: 0, dz: 0, r: 1.7, y0: 0, y1: 15 }] };
  const G = [[P.kirmizi, P.krem, P.sari], [P.firuze, P.kirmizi, P.krem], [P.hardal, P.lacivert, P.kirmizi], [P.yesil, P.krem, P.sari]];
  [2.7, 4.5, -2.7, -4.5].forEach((z, i) => [-1, 1].forEach(s => {
    if (HAFIF && i % 2 === (s > 0 ? 0 : 1)) return;
    const [k, ic, ku] = G[(i + (s > 0 ? 2 : 0)) % 4], u = kisi({ kaftan: k, ic, kusak: ku, etek: 'kisa', bas: i % 2 ? 'sarik' : 'takke', basRenk: ku, sakal: (i + s) % 3 === 0, pabuc: P.kirmizi }, s > 0 ? { solX: 0.05, solZ: 0.12, sagX: -2.75, sagZ: 0.34, sagD: -0.5 } : { sagX: 0.05, sagZ: -0.12, solX: -2.75, solZ: -0.34, solD: -0.5 });
    u.kok.position.set(s * 1.52, 0, z); u.kok.scale.setScalar(1.62); g.add(u.kok); kayit(u); u.rol = 'tasiyan'; f.uyeler.push(u);
  }));
  return f;
}
function alayGuncelle(f, dt, t) {
  let v = 0;
  if (f.yol) { const Y = f.yol; Y.t += dt; const k = sat(Y.t / Y.sure); v = Math.min(1, Math.sin(PI * k) * 1.6); f.z = lerp(Y.az, Y.bz, yum(k)); f.kok.position.z = f.z; if (f.carpRef) f.carpRef.z = f.z; if (k >= 1) f.yol = null; }
  f.uyeler.forEach(u => { u.yurur = v * 0.75; });
  const a = Math.sin(t * 3.2) * v; f.nah.rotation.z = Math.sin(t * 0.7) * 0.006 + a * 0.012; f.nah.rotation.x = Math.sin(t * 2.6) * 0.01 * v; f.nah.position.y = 1.16 + Math.abs(Math.sin(t * 6.4)) * 0.03 * v; f.kol.position.y = 2.5 + Math.abs(Math.sin(t * 6.4)) * 0.03 * v;
}


// ---------------------------------------------------------------- oyun için eklenenler (bu minyatürlerde yok)
function tulumbacilarKur() {
  const g = new T.Group();
  const L = [];
  L.push({ g: Kut(1.1, 0.6, 0.62), r: P.kahve, m: mt(0, 0.6, 0) });
  [0.9, 0.31].forEach(y => L.push({ g: Kut(1.16, 0.06, 0.68), r: P.altin, m: mt(0, y, 0) }));
  L.push({ g: Sil(0.12, 0.12, 0.5, 10), r: P.altin, m: mt(0, 1.15, 0) });
  L.push({ g: Kur(0.13, 8, 6), r: P.altin, m: mt(0, 1.42, 0) });
  [-1, 1].forEach(s => L.push({ g: Sil(0.035, 0.035, 2.7, 6), r: P.krem, m: mt(0, 0.45, s * 0.37, 0, 0, PI / 2) }));
  [[-0.45, -0.24], [0.45, -0.24], [-0.45, 0.24], [0.45, 0.24]].forEach(([x, z]) => L.push({ g: Kut(0.08, 0.3, 0.08), r: P.kahve, m: mt(x, 0.15, z) }));
  // hortum: sandıktan lüleciye
  const hor = new T.CatmullRomCurve3([[0.5, 0.5, 0.3], [0.9, 0.12, 0.9], [0.75, 0.5, 1.5], [0.72, 1.05, 1.62]].map(v => new T.Vector3(...v)));
  L.push({ g: new T.TubeGeometry(hor, 20, 0.045, 6, false), r: P.siyah });
  g.add(parca(birlestir(L)));
  const kol = new T.Group(); kol.position.set(0, 1.45, 0);
  kol.add(parca(birlestir([{ g: Sil(0.03, 0.03, 1.7, 6), r: P.kahve, m: mt(0, 0, 0, 0, 0, PI / 2) }]), 2)); g.add(kol);
  const grup = { tur: 'grup', kok: g, uyeler: [], not: 'tulumba', w: 3.2, eylemAd: 'pompa', ses: 'su', kol };
  const pz = { sagX: -1.05, sagZ: -0.25, solX: -1.05, solZ: 0.25 };
  const a = kisi({ etek: 'kisa', kaftan: P.beyaz, ic: P.kirmizi, kusak: P.kirmizi, bas: 'takke', basRenk: P.kirmizi }, pz);
  a.kok.position.set(-1.05, 0, 0); a.kok.rotation.y = PI / 2;
  const b = kisi({ etek: 'kisa', kaftan: P.kirmizi, ic: P.beyaz, kusak: P.lacivert, bas: 'takke', basRenk: P.kirmizi, sakal: true }, pz);
  b.kok.position.set(1.05, 0, 0); b.kok.rotation.y = -PI / 2;
  const c = kisi({ etek: 'kisa', kaftan: P.beyaz, ic: P.lacivert, kusak: P.kirmizi, bas: 'takke', basRenk: P.kirmizi }, { sagX: -1.2, sagZ: -0.1, solX: -1.0, solZ: 0.3 });
  c.kok.position.set(0.85, 0, 1.55);
  c.lule = tak(c.sagEl, birlestir([{ g: Sil(0.025, 0.055, 0.55, 8), r: P.altin, m: mt(0, 0, 0.22, PI / 2, 0, 0) }]), 0, 0, 0, 0.3, 0, 0);
  a.pompa = b.pompa = true;
  [a, b, c].forEach(k => { g.add(k.kok); kayit(k); k.rol = 'tulumba'; grup.uyeler.push(k); });
  grup.luleci = c;
  grup.hit = [{ dx: 0, dz: 0.5, r: 1.6, y0: 0, y1: 2.4 }];
  return grup;
}
function leylekKur() {
  const g = new T.Group(), L = [];
  L.push({ g: Kur(0.32, 12, 8), r: P.beyaz, m: mt(0, 1.05, 0, 0, 0, 0, 0.8, 0.75, 1.35) });
  L.push({ g: Kur(0.2, 8, 6), r: P.siyah, m: mt(0, 1.0, -0.42, 0, 0, 0, 0.9, 0.5, 1) });
  [-1, 1].forEach(s => L.push({ g: Sil(0.018, 0.018, 0.86, 5), r: P.kirmizi, m: mt(s * 0.08, 0.43, 0.02) }));
  L.push({ g: Sil(0.05, 0.075, 0.55, 8), r: P.beyaz, m: mt(0, 1.43, 0.33, 0.5, 0, 0) });
  L.push({ g: Kur(0.09, 8, 6), r: P.beyaz, m: mt(0, 1.68, 0.46) });
  L.push({ g: Sil(0.0, 0.035, 0.44, 6), r: P.kirmizi, m: mt(0, 1.64, 0.74, PI / 2 + 0.25, 0, 0) });
  [-1, 1].forEach(s => L.push({ g: Kur(0.022, 6, 4), r: P.siyah, m: mt(s * 0.065, 1.71, 0.5) }));
  g.add(parca(birlestir(L)));
  const kanat = [-1, 1].map(s => {
    const k = new T.Group(); k.position.set(s * 0.2, 1.15, 0);
    k.add(parca(birlestir([{ g: Kur(0.3, 10, 6), r: P.beyaz, m: mt(s * 0.32, 0, 0.08, 0, 0, 0, 1.2, 0.12, 1.0) }, { g: Kur(0.26, 10, 6), r: P.siyah, m: mt(s * 0.5, -0.01, -0.12, 0, 0, 0, 1.1, 0.1, 0.9) }]), 2));
    g.add(k); return k;
  });
  return { tur: 'leylek', kok: g, kanat, not: 'leylek', w: 1.2, hit: [{ dx: 0, dz: 0, r: 0.65, y0: 0, y1: 2.0 }], ses: 'savrul', ucus: null };
}
function leylekGuncelle(f, dt, t) {
  f.kok.position.set(f.x, f.y0 || 0, f.z);
  f.kanat.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.max(0, Math.sin(t * 0.7 + f.faz) - 0.9) * 2; });
  f.kok.rotation.x = Math.sin(t * 1.3 + f.faz) * 0.03;
}

// ---------------------------------------------------------------- dışa açılan
// ctx.yer(ad) -> { x, z, y?, yaw, boy }: figürün minyatürdeki yerinin dünyadaki karşılığı
const B0 = 1.75;
export async function figurlerKur(ctx) {
  T = ctx.T; C = ctx; _v = new T.Vector3();
  malzemeler(); DET = detayKur(T, P, HAFIF ? 0.62 : 1); inceSay = 0;
  const tiklanan = [], tumu = [];
  const ana = (f, ad, carpR) => {
    const y = C.yer(ad);
    yer(f, y.x, y.z, y.y || 0, y.yaw || 0, y.boy);
    if (carpR) f.carpRef = C.carp(y.x, y.z, carpR * y.boy);
    if (y.yol) f.yolUzun = y.yol;
    if (!f.hit) f.hit = [{ dx: 0, dz: 0, r: (f.w || 1.4) * 0.5, y0: 0, y1: 2.6 }];
    tiklanan.push(f); tumu.push(f); return f;
  };
  const ates = ana(atescilerKur(), 'atesci', 0.9); ates.hit = [{ dx: 0, dz: 0, r: 1.5, y0: 0, y1: 3.4 }];
  const ates2 = C.yer('atesci2') ? ana(atescilerKur(), 'atesci2', 0.9) : null; if (ates2) ates2.hit = ates.hit;
  await C.nefes();
  const ej = ana(ejderKur(model, modelGeo), 'ejder'); ej.hit = [{ dx: -0.8, dz: 0, r: 2, y0: 0, y1: 3.4 }, { dx: 3.4, dz: 0, r: 1.7, y0: 0.5, y1: 4 }]; ej.w = 6.6;
  { const y = C.yer('ejder'), c = Math.cos(y.yaw || 0), s = Math.sin(y.yaw || 0); [-2.4, -0.6, 1.3].forEach(dx => C.carp(y.x + dx * y.boy * c, y.z - dx * y.boy * s, 1.15 * y.boy)); }
  await C.nefes();
  const cv = ana(cuvalcilarKur(), 'cuval', 0.5); cv.hit = [{ dx: 0, dz: 0, r: 0.95, y0: 0, y1: 2.8 }];
  if (C.yer('cuval2')) { const c2 = ana(cuvalcilarKur(), 'cuval2', 0.5); c2.hit = cv.hit; }
  for (const [i, ad] of ['kalabalik', 'kalabalik2'].entries()) { await C.nefes(); const y = C.yer(ad); if (!y) continue; const f = kalabalikKur(y.rx, y.rz, y.h, 70, 3 + i * 4); ana(f, ad); C.carp(y.x, y.z, y.rx * y.boy * 0.8); }
  await C.nefes();
  ana(filKur(), 'fil', 1.5);
  const alay = ana(alayKur(model), 'nahilAlay', 1.9); alay.hit = [{ dx: 0, dz: 0, r: 1.7, y0: 0, y1: 15 }];
  await C.nefes();
  const meh = ana(mehterKur(), 'mehter');
  { const y = C.yer('mehter'), c = Math.cos(y.yaw), s = Math.sin(y.yaw);
    [[-1.85, -1.3], [1.85, -1.3], [-1.85, 1.3], [1.85, 1.3]].forEach(([a, b]) => C.carp(y.x + (a * c + b * s) * y.boy, y.z + (-a * s + b * c) * y.boy, 0.3 * y.boy));
    C.carp(y.x, y.z, 1.3 * y.boy); }
  await C.nefes();
  ana(erkanKur(), 'erkan', 0.9);
  if (C.yer('erkan2')) ana(erkanKur(), 'erkan2', 0.9);
  await C.nefes();
  // ip cambazları (Haliç): yerde, resimdeki yerlerinde
  { const d1 = kisi({ kaftan: P.pembe, ic: P.kirmizi, firfir: P.sari, etek: 'dans', kusak: P.yesil, bas: 'kulah', biyik: false, pabuc: P.kirmizi, kolAgzi: P.kirmizi }, { solX: -0.3, solZ: -1.15, sagX: -0.3, sagZ: 1.15 });
    const d2 = kisi({ kaftan: P.kahve, ic: P.yesil, firfir: P.sari, etek: 'dans', kusak: P.kirmizi, bas: 'kulah', biyik: false, pabuc: P.kirmizi, kolAgzi: P.kirmizi }, { solX: -0.4, solZ: -1.3, sagX: 0.2, sagZ: 1.0 });
    [d1, d2].forEach(k => { tak(k.solEl, alet.carpare()); tak(k.sagEl, alet.carpare()); });
    const g = new T.Group(); d1.kok.position.set(-0.55, 0, 0.25); d2.kok.position.set(0.55, 0, -0.25); g.add(d1.kok, d2.kok);
    [d1, d2].forEach((k, i) => { kayit(k); k.gecik = i * 0.25; k.rol = 'kocek'; });
    const kc = ana({ tur: 'grup', kok: g, uyeler: [d1, d2], not: 'ipcambaz', w: 2.2, eylemAd: 'dans', ses: 'cingene', hit: [{ dx: 0, dz: 0, r: 1.2, y0: 0, y1: 2.2 }] }, 'kocek'); kc.ipYuru = { genlik: 5.5, faz: 0 }; d1.ipte = d2.ipte = true; }
  { const c = kisi({ kaftan: P.kirmizi, ic: P.siyah, etek: 'kisa', kusak: P.krem, bas: 'takke', basRenk: P.kirmizi, sakal: true, pabuc: P.krem }, { solX: 0, solZ: -2.05, sagX: 0, sagZ: 2.05 });
    tak(c.solEl, alet.kilic(true), 0, 0, 0, 0, 0, PI); tak(c.sagEl, alet.kilic(false), 0, 0, 0, 0, 0, PI); kayit(c); c.rol = 'kilic';
    const g = new T.Group(); g.add(c.kok);
    const kl = ana({ tur: 'grup', kok: g, uyeler: [c], not: 'kilic', w: 1.6, eylemAd: 'takla', ses: 'savrul', hit: [{ dx: 0, dz: 0, r: 0.7, y0: 0, y1: 2.3 }] }, 'kilic'); kl.ipYuru = { genlik: 5.5, faz: PI }; c.ipte = true; }
  await C.nefes();
  // oyun için eklenenler
  const tulumba = ana(tulumbacilarKur(), 'tulumba', 1.1);
  const leylek = leylekKur(); { const y = C.yer('leylek'); kayit(leylek); yer(leylek, y.x, y.z, y.y || 0, y.yaw || 0, y.boy); tiklanan.push(leylek); tumu.push(leylek); }

  let donusum = 1, ipDurur = false;
  function donustur(k) {
    k = sat(k); if (Math.abs(k - donusum) < 1e-4) return;
    donusum = k; const s = yum(k);
    for (const f of tumu) {
      f.kok.visible = k > 0.002 && !f.gizli && !f.yok_;
      f.kok.scale.setScalar(Math.max(0.0001, s) * f.boy);
    }
  }

  // canlı meydan: kimse dokunmasa da figürler ara ara kendi hareketini yapar (sessiz, söz yok)
  const OTO_YOK = { ates: 1, pompa: 1, zipla: 1 }; // çuval taşıyanlar durup dururken zıplamasın
  function kendiliginden(f, dt) {
    if (!f.kok.visible || f.gizli || OTO_YOK[f.eylemAd] || !SURE[f.eylemAd]) return;
    if (f.tur === 'leylek' || f.tur === 'ejder' || f.tur === 'alay' || (ipDurur && f.ipYuru)) return;
    const mesgul = f.tur === 'grup' ? f.uyeler.some(u => u.eylem) : !!f.eylem;
    if (f.oto === undefined) f.oto = rnd(1.5, 7);
    if (mesgul) return;
    f.oto -= dt; if (f.oto > 0) return;
    f.oto = f.ipYuru ? rnd(5, 9) : rnd(6, 13);
    const sure = SURE[f.eylemAd];
    if (f.tur === 'grup') f.uyeler.forEach(u => eylemBaslat(u, f.eylemAd, sure + (f.eylemAd === 'calgi' ? 0.6 : 0)));
    else eylemBaslat(f, f.eylemAd, sure);
  }
  // ip cambazları ip boyunca gidip gelir; gösteri sırasında durup seyirciye döner
  function ipteYuru(f, dt) {
    const p = f.ipYuru; if (p.x0 === undefined) p.x0 = f.x;
    const aktif = f.uyeler.some(u => u.eylem);
    if (ipDurur) { f.uyeler.forEach(u => { u.yurur = 0; }); return; } // ip gevşek: cambazlar yerinde bekler
    if (!aktif) p.faz += dt * 0.32;
    const v = Math.cos(p.faz), x = p.x0 + Math.sin(p.faz) * p.genlik * 2.2;
    f.x = x; f.kok.position.x = x;
    const hedef = aktif ? f.yaw0 : f.yaw0 + (v >= 0 ? PI / 2 : -PI / 2);
    let d = (hedef - f.kok.rotation.y) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2;
    f.kok.rotation.y += d * Math.min(1, dt * 3);
    const hiz = aktif ? 0 : Math.min(1, Math.abs(v) * 1.3);
    f.uyeler.forEach(u => { u.yurur = hiz * 0.7; });
  }

  let kareNo = 0;
  // goz: oyuncunun yeri ve bakışı. Yakındakiler ona bakar; uzaktakiler ve arkadakiler seyrek güncellenir.
  function guncelle(dt, t, goz) {
    simdi = t; kareNo++; kurulan = 0;
    for (const f of tiklanan) {
      kendiliginden(f, dt);
      if (f.ipYuru) ipteYuru(f, dt);
      if (f.tur === 'grup') {
        if (f.doner && f.yawHedef !== undefined) {
          const h = f.aktif ? f.yawHedef : f.yaw0; let d = (h - f.yawSimdi) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2;
          f.yawSimdi += d * Math.min(1, dt * 4); f.kok.rotation.y = f.yawSimdi;
        }
        f.aktif = f.uyeler.some(u => u.eylem);
        if (f.kol) { const e = f.uyeler[0].eylem; f.kol.rotation.z = e && e.t > 0 ? Math.sin(t * 9) * 0.3 : Math.sin(t * 0.8) * 0.03; }
      }
      else if (f.tur === 'fil') filGuncelle(f, dt, t);
      else if (f.tur === 'ejder') { if (f.kok.visible) ejderGuncelle(f, dt, t, goz); }
      else if (f.tur === 'alay') { if (f.kok.visible) alayGuncelle(f, dt, t); }
      else if (f.tur === 'leylek') { if (!f.gizli) leylekGuncelle(f, dt, t); }
      else if (f.tur === 'kalabalik') {
        const e = f.eylem; let c = 0;
        if (e) { e.t += dt; const u = sat(e.t / e.sure); c = yum(u / 0.12) * (1 - yum((u - 0.7) / 0.3)); if (e.t >= e.sure) f.eylem = null; }
        f.mat.uniforms.uCosku.value = c;
      }
    }
    // görünmeyen sayfalardaki insanların duruşunu her karede hesaplama (en büyük kazanç telefonda)
    for (let i = 0; i < liste.length; i++) {
      const f = liste[i]; if (f.tur !== 'insan') continue; if (!gorunurZincir(f.kok)) { if (f.ince) ayrinti(f, 1e9, 1); continue; }
      f.bekD = (f.bekD || 0) + dt;
      let d = 0, onde = true;
      if (goz) {
        f.kok.getWorldPosition(_v); const dx = goz.x - _v.x, dz = goz.z - _v.z; d = Math.hypot(dx, dz);
        onde = d < 9 || -(dx * -Math.sin(goz.yaw) + dz * -Math.cos(goz.yaw)) > d * 0.35;
        const w = f.kok.parent && f.kok.parent !== C.dunya ? f.kok.parent.rotation.y : 0; f.gozD = d;
        let a = (Math.atan2(dx, dz) - w - f.kok.rotation.y) % (PI * 2); if (a > PI) a -= PI * 2; if (a < -PI) a += PI * 2; f.gozA = a; f.gozY = (goz.y - _v.y) / (f.boy || (f.kok.parent && f.kok.parent.scale.y) || 1) - 1.65;
        ayrinti(f, d, onde || d < 9 ? goz.ince : 0);
        const ac = d < (goz.cizgi || 62); if (ac !== f.cizgiAcik) { f.cizgiAcik = ac; f.cizgi.forEach(m => { m.visible = ac; }); }
      }
      const ara = !onde ? 8 : d > 75 ? 4 : d > 38 ? 2 : 1;
      if (ara > 1 && !(f.eylem && onde) && (kareNo + i) % ara) continue;
      insanGuncelle(f, Math.min(f.bekD, 0.25), t); f.bekD = 0;
    }
  }

  // ışın ile figür seçimi: her figürün çevresinde dikey silindirler (yerel ölçüde, boy ile büyütülür)
  function sec(o, d, enUzak = 80) {
    let en = null, enT = enUzak;
    for (const f of tiklanan) {
      if (!f.kok.visible) continue;
      const c = Math.cos(f.kok.rotation.y), s = Math.sin(f.kok.rotation.y), b = f.boy || 1, y0 = f.kok.position.y;
      for (const h of f.hit) {
        const cx = f.x + (h.dx * c + h.dz * s) * b, cz = f.z + (-h.dx * s + h.dz * c) * b, r = h.r * b;
        const ox = o.x - cx, oz = o.z - cz, a = d.x * d.x + d.z * d.z, bb = 2 * (ox * d.x + oz * d.z), q = ox * ox + oz * oz - r * r;
        if (a < 1e-6) { if (q < 0 && d.y < 0) { const tt = (o.y - (y0 + h.y1 * b)) / -d.y; if (tt > 0.2 && tt < enT) { en = f; enT = tt; } } continue; }
        const D = bb * bb - 4 * a * q; if (D < 0) continue;
        const sq = Math.sqrt(D);
        for (const tt of [(-bb - sq) / (2 * a), (-bb + sq) / (2 * a)]) {
          if (tt <= 0.2 || tt >= enT) continue;
          const y = o.y + d.y * tt; if (y < y0 + h.y0 * b || y > y0 + h.y1 * b) continue;
          en = f; enT = tt; break;
        }
      }
    }
    return en;
  }

  function tikla(f, kam) {
    if (!f) return;
    if (f.tur === 'leylek' || f.tur === 'alay') return;
    const sure = SURE[f.eylemAd] || 2.4;
    if (f.tur === 'grup') {
      if (f.uyeler.some(u => u.eylem && u.eylem.t < u.eylem.sure * 0.7)) return;
      f.uyeler.forEach(u => eylemBaslat(u, f.eylemAd, sure + (f.eylemAd === 'calgi' ? 0.6 : 0)));
      if (f.doner && kam) f.yawHedef = yuzeYaw(f.x, f.z, kam.x, kam.z);
    } else {
      if (f.eylem && f.eylem.t < f.eylem.sure * 0.7) return; eylemBaslat(f, f.eylemAd, sure);
      if (f.tur === 'fil') filYuru();
    }
    if (f.ses === 'mehter') { C.ses('davul', f.x, f.z, 0.45); C.ses('zurna', f.x, f.z, 0.3, 0.05); C.ses('nakkare', f.x, f.z, 0.3, 0.4); C.ses('zil', f.x, f.z, 0.12, 0.9); }
    else if (f.ses === 'savrul' && f.eylemAd === 'zipla') { C.ses('savrul', f.x, f.z, 0.3); C.ses('alkis', f.x, f.z, 0.12, 0.7); }
    else C.ses(f.ses, f.x, f.z);
    const hy = f.hit[0].y1 * (f.boy || 1) * 0.6;
    for (let i = 0; i < 14; i++) C.kivilcim(f.x + rnd(-0.4, 0.4), hy + rnd(-0.3, 0.6), f.z + rnd(-0.4, 0.4), rnd(-1.2, 1.2), rnd(0.5, 2.4), rnd(-1.2, 1.2), 'altin', 0.22);
  }

  function filYuru() {
    const f = tiklanan.find(o => o.tur === 'fil'); if (!f.yolUzun || f.yurudu || f.yolKapali) return;
    f.yurudu = true; const d = f.yolUzun; f.yol = { ax: f.x, az: f.z, bx: f.x + Math.sin(f.yaw0) * d, bz: f.z + Math.cos(f.yaw0) * d, t: 0, sure: Math.max(4, d / 1.6) };
    alay.yol = { az: alay.z, bz: alay.z - d, t: -0.8, sure: Math.max(4, d / 1.6) + 1 };
  }
  let ipGergin = 0;
  function ipDur(v) { ipDurur = v; if (!v) ipGergin = 1; else ipGergin = 0; tiklanan.forEach(f => { if (f.ipYuru) f.uyeler.forEach(u => { u.korku = v ? 1 : 0; }); }); }
  // her çakılan kazıkta ip biraz gerilir, cambazların sallantısı azalır
  function ipGer(k) { ipGergin = k; tiklanan.forEach(f => { if (f.ipYuru) f.uyeler.forEach(u => { u.korku = 1 - k; }); }); }
  // sahneye tek başına duran canlı kişi (misafir, kurtarılan seyirci)
  function canli(o, poz, { x, z, y = 0, yaw = 0, boy = B0, lv, rol = 'halk', not = 'seyirci', gizli = false }) {
    const f = kisi(o, poz); f.rol = rol; f.not = not; f.lv = lv; f.w = 1.1; f.ses = 'selam'; f.eylemAd = 'temenna'; f.hit = [{ dx: 0, dz: 0, r: 0.55, y0: 0, y1: 2.3 }];
    kayit(f); yer(f, x, z, y, yaw, boy); f.yok_ = gizli; if (gizli) f.kok.visible = false; tiklanan.push(f); tumu.push(f); return f;
  }
  // art arda hareketler: eylem(f, 'al', 'sac', 'temenna')
  const eylem = (f, ad, ...sonra) => { if (!f) return; (f.uyeler || [f]).forEach(u => { u.jest = null; eylemBaslat(u, ad, SURE[ad] || 2.4); if (sonra.length) u.eylem.sonra = sonra; }); };
  const cosku = sn => { for (const f of tumu) if (f.tur === 'kalabalik') f.eylem = { t: 0, sure: sn }; };
  // yol kapalıyken fil yürümez; baştan başlanınca eski yerine döner
  function filDur(v) { const f = tiklanan.find(o => o.tur === 'fil'); f.yolKapali = v; if (v && f.yurudu) { const y = C.yer('fil'); f.yurudu = false; f.yol = null; f.x = y.x; f.z = y.z; f.kok.position.set(y.x, y.y || 0, y.z); if (f.carpRef) { f.carpRef.x = y.x; f.carpRef.z = y.z; } const a = C.yer('nahilAlay'); alay.yol = null; alay.z = a.z; alay.kok.position.z = a.z; if (alay.carpRef) alay.carpRef.z = a.z; } }
  function ateseVer() { [ates, ates2].forEach(a => a && a.uyeler.forEach(u => eylemBaslat(u, 'ates', 2.6))); C.ses('ates', ates.x, ates.z); }
  // aynı boyalı malzemeyle çoğaltılmış nesneler (ağaçlar, direkler): tek çizim çağrısı + kontur
  function coklu(L, matrisler, renkler, cizgi = 1) {
    const g = birlestir(L), n = matrisler.length, grp = new T.Group();
    if (HAFIF && g.attributes.position.count > 1800) return serpme({ g, c: g }, null, matrisler, renkler, 22, 1e9, cizgi || 3);
    const m = new T.InstancedMesh(g, cok(MAT, !!renkler), n); matrisler.forEach((M, i) => m.setMatrixAt(i, M));
    if (renkler) { const c = new T.Color(); renkler.forEach((r, i) => m.setColorAt(i, c.setRGB(r[0], r[1], r[2]))); }
    m.computeBoundingSphere(); grp.add(m);
    if (cizgi) { const o = new T.InstancedMesh(g, cok(cizgi === 2 ? CIZ_INCE : CIZ), n); o.instanceMatrix = m.instanceMatrix; o.boundingSphere = m.boundingSphere; o.renderOrder = 0.5; grp.add(o); }
    return grp;
  }
  // ---- Blender modelleri: 'ad' ya da 'ad@renk' (renk, modelin boyanabilir yerlerine sürülür)
  function modelGeo(adR) {
    let k = geoOn.get(adR); if (k) return k;
    const [ad, rk] = adR.split('@'), v = C.modeller[ad]; if (!v) throw new Error('model yok: ' + ad);
    if (rk) {
      const t = modelGeo(ad), c = renk(parseInt(rk, 16)), r = v.renk.slice();
      for (let i = 0; i < v.n; i++) if (v.des[i * 4 + 3]) for (let j = 0; j < 3; j++) r[i * 4 + j] = Math.round(v.renk[i * 4 + j] * c[j]);
      const ar = new T.BufferAttribute(r, 4, true); k = { g: t.g.clone(), c: t.c.clone() };
      for (const x of [k.g, k.c]) { for (const a in t.g.attributes) if (a !== 'normal') x.setAttribute(a, t.g.attributes[a]); x.setIndex(t.g.index); x.setAttribute('aRenk', ar); }
      k.g.setAttribute('normal', t.g.attributes.normal); k.c.setAttribute('normal', t.c.attributes.normal);
    } else {
      const d = new Float32Array(v.n * 4); for (let i = 0; i < v.n; i++) { d[i * 4] = v.des[i * 4]; d[i * 4 + 1] = v.des[i * 4 + 1] / 255; d[i * 4 + 2] = v.des[i * 4 + 2] / 255; d[i * 4 + 3] = 1; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(v.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(v.nor, 4, true));
      g.setAttribute('aRenk', new T.BufferAttribute(v.renk, 4, true)); g.setAttribute('aDesen', new T.BufferAttribute(d, 4)); g.setIndex(new T.BufferAttribute(v.idx, 1)); g.computeBoundingSphere();
      const c = new T.BufferGeometry(); for (const a of ['position', 'aRenk', 'aDesen']) c.setAttribute(a, g.attributes[a]); c.setAttribute('normal', new T.BufferAttribute(v.yum, 4, true)); c.setIndex(g.index); c.boundingSphere = g.boundingSphere;
      k = { g, c };
    }
    geoOn.set(adR, k); return k;
  }
  // sade hâl: yakın köşeler tek köşede toplanır (k: modelin yarı boyundaki kutu sayısı); renk ve yüzey yönü ayrı tutulur
  function sadeGeo(adR, k) {
    const an = adR + '|' + k; if (sadeOn.has(an)) return sadeOn.get(an);
    const s = sadelestir(modelGeo(adR), k); sadeOn.set(an, s); return s;
  }
  function sadelestir({ g, c }, k) {
    const P0 = g.attributes.position, N0 = g.attributes.normal, Y0 = c.attributes.normal, R0 = g.attributes.aRenk, D0 = g.attributes.aDesen, ix = g.index ? g.index.array : null, nx3 = ix ? ix.length : P0.count, I = ix ? i => ix[i] : i => i, ds = D0.itemSize;
    g.computeBoundingBox(); const bb = g.boundingBox, bk = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) / 2 / k, n = P0.count;
    const kutu = new Map(), kno = new Int32Array(n), top = [];
    for (let i = 0; i < n; i++) { const x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i), a = (Math.round(x / bk) + 512) * 1048576 + (Math.round(y / bk) + 512) * 1024 + Math.round(z / bk) + 512; let q = kutu.get(a); if (q === undefined) { kutu.set(a, q = top.length); top.push([0, 0, 0, 0]); } const t = top[q]; t[0] += x; t[1] += y; t[2] += z; t[3]++; kno[i] = q; }
    const yeni = new Map(), pos = [], nor = [], yum = [], ren = [], des = [], idx = [], gor = new Set();
    const uc = (A, i) => [A.getX(i), A.getY(i), A.getZ(i)];
    const kose = i => { const N = uc(N0, i), Y = uc(Y0, i), r = uc(R0, i), a = (((((((kno[i] * 5 + Math.round(N[0] * 1.8) + 2) * 5 + Math.round(N[1] * 1.8) + 2) * 5 + Math.round(N[2] * 1.8) + 2) * 8 + (r[0] * 7.99 | 0)) * 8 + (r[1] * 7.99 | 0)) * 8 + (r[2] * 7.99 | 0)) * 32 + Math.round(D0.getX(i))); let q = yeni.get(a);
      if (q === undefined) { yeni.set(a, q = pos.length / 3); const t = top[kno[i]]; pos.push(t[0] / t[3], t[1] / t[3], t[2] / t[3]); nor.push(...N.map(v => Math.round(v * 127)), 0); yum.push(...Y.map(v => Math.round(v * 127)), 0); ren.push(...r.map(v => Math.round(v * 255)), 255); for (let j = 0; j < ds; j++) des.push(D0.array[i * ds + j]); } return q; };
    for (let i = 0; i < nx3; i += 3) { const a = kno[I(i)], b = kno[I(i + 1)], d = kno[I(i + 2)]; if (a === b || b === d || a === d) continue; const e1 = Math.min(a, b, d), e3 = Math.max(a, b, d), s = (e1 * 65536 + a + b + d - e1 - e3) * 65536 + e3; if (gor.has(s)) continue; gor.add(s); idx.push(kose(I(i)), kose(I(i + 1)), kose(I(i + 2))); }
    const G = new T.BufferGeometry(), C2 = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(new Int8Array(nor), 4, true)); G.setAttribute('aRenk', new T.BufferAttribute(new Uint8Array(ren), 4, true)); G.setAttribute('aDesen', new T.Float32BufferAttribute(des, ds)); G.setIndex(idx); G.computeBoundingSphere();
    for (const a of ['position', 'aRenk', 'aDesen']) C2.setAttribute(a, G.attributes[a]); C2.setAttribute('normal', new T.BufferAttribute(new Int8Array(yum), 4, true)); C2.setIndex(G.index); C2.boundingSphere = G.boundingSphere;
    return { g: G, c: C2 };
  }
  // tek model (gemi, kale...)
  function model(ad, cizgi = 1) { const k = HAFIF && modelGeo(ad).g.index.count > 15000 ? sadeGeo(ad, 84) : modelGeo(ad), m = new T.Mesh(k.g, MAT); if (cizgi) { const c = new T.Mesh(k.c, cizgi === 2 ? CIZ_INCE : CIZ); c.renderOrder = 0.5; m.add(c); } return m; }
  // aynı modelden çok sayıda
  function modelCok(ad, M, renkler, cizgi = 1) {
    if (HAFIF && ad !== 'ot' && modelGeo(ad).g.index.count > 1500) return serpme(ad, null, M, renkler, 46, 1e9, cizgi || 3);
    const k = modelGeo(ad), grp = new T.Group(), m = new T.InstancedMesh(k.g, cok(MAT, !!renkler), M.length); M.forEach((x, i) => m.setMatrixAt(i, x));
    if (renkler) { const c = new T.Color(); renkler.forEach((r, i) => m.setColorAt(i, c.setRGB(r[0], r[1], r[2]))); }
    m.computeBoundingSphere(); grp.add(m);
    if (cizgi) { const o = new T.InstancedMesh(k.c, cok(cizgi === 2 ? CIZ_INCE : CIZ), M.length); o.instanceMatrix = m.instanceMatrix; o.boundingSphere = m.boundingSphere; o.renderOrder = 0.5; grp.add(o); }
    return grp;
  }
  // doğa: yakındakiler ayrıntılı, uzaktakiler sade çizilir ya da hiç çizilmez; liste oyuncu yürüdükçe yenilenir
  const serpmeler = [];
  // cizgi verilirse (1, 2: konturlu, 3: kontursuz) uzak hâl modelin kendisinden sadeleştirilir
  function serpme(ad, uzakAd, M, renkler, r1, r2 = 1e9, cizgi = 0) {
    const hazir = typeof ad === 'object' ? ad : null, yakin = hazir || (cizgi ? (modelGeo(ad).g.index.count > 15000 ? sadeGeo(ad, 84) : modelGeo(ad)) : modelGeo(ad));
    const n = M.length, grp = new T.Group(), yap = G => { const m = new T.InstancedMesh(G, cok(MAT, true), n); m.setColorAt(0, new T.Color(1, 1, 1)); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; grp.add(m); return m; };
    const mat = new Float32Array(n * 16), ren = new Float32Array(n * 3).fill(1); M.forEach((x, i) => { mat.set(x.elements, i * 16); if (renkler) ren.set(renkler[i], i * 3); });
    const s = { grp, mat, ren, n, r1, r2, y: yap(yakin.g), u: cizgi ? yap(hazir ? sadelestir(hazir, 26).g : sadeGeo(ad, 28).g) : uzakAd ? yap(modelGeo(uzakAd).g) : null, x: 1e9, z: 1e9, yaw: 9, sabit: !!cizgi, R: 0 };
    M.forEach(x => { s.R = Math.max(s.R, x.getMaxScaleOnAxis()); }); s.R *= yakin.g.boundingSphere.radius + yakin.g.boundingSphere.center.length();
    if (cizgi === 1 || cizgi === 2) { const o = s.o = new T.InstancedMesh(yakin.c, cok(cizgi === 2 ? CIZ_INCE : CIZ), n); o.instanceMatrix = s.y.instanceMatrix; o.frustumCulled = false; o.count = 0; o.renderOrder = 0.5; grp.add(o); }
    serpmeler.push(s); return grp;
  }
  function serpmeDoldur(s, x, z, olc, hepsi, yaw) {
    if (s.sabit) olc = Math.min(1, olc * 1.6); const arka = yaw !== undefined && !hepsi, fx = arka ? -Math.sin(yaw) : 0, fz = arka ? -Math.cos(yaw) : 0, sade = hepsi && HAFIF && s.u;
    const a = (s.r1 * olc) ** 2, b = (s.r2 * olc) ** 2; let i1 = 0, i2 = 0; const ym = s.y.instanceMatrix.array, yr = s.y.instanceColor.array, um = s.u && s.u.instanceMatrix.array, ur = s.u && s.u.instanceColor.array;
    for (let i = 0; i < s.n; i++) {
      const o = i * 16, dx = s.mat[o + 12] - x, dz = s.mat[o + 14] - z, d = dx * dx + dz * dz;
      if (arka && d > 100 && dx * fx + dz * fz < 0.42 * Math.sqrt(d) - s.R - 4) continue; // arkada ya da görüşün çok dışında
      if (!sade && (hepsi || d < a)) { for (let j = 0; j < 16; j++) ym[i1 * 16 + j] = s.mat[o + j]; for (let j = 0; j < 3; j++) yr[i1 * 3 + j] = s.ren[i * 3 + j]; i1++; }
      else if (s.u && (sade || d < b)) { for (let j = 0; j < 16; j++) um[i2 * 16 + j] = s.mat[o + j]; for (let j = 0; j < 3; j++) ur[i2 * 3 + j] = s.ren[i * 3 + j]; i2++; }
    }
    for (const [m, c] of [[s.y, i1], [s.u, i2]]) if (m) { m.count = c; m.visible = c > 0; if (c) { for (const at of [m.instanceMatrix, m.instanceColor]) { at.clearUpdateRanges(); at.addUpdateRange(0, c * at.itemSize); at.needsUpdate = true; } } }
    if (s.o) { s.o.count = i1; s.o.visible = i1 > 0; }
    s.x = x; s.z = z; s.yaw = yaw ?? 9;
  }
  const gorunurMu = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  let sonOlc = 0;
  // kare başına en çok birkaç liste yenilenir; hepsi: gölge haritası çizilirken tamamı
  function serpmeGuncelle(x, z, olc = 1, hepsi = false, yaw) {
    if (olc !== sonOlc) { sonOlc = olc; serpmeler.forEach(s => { s.x = 1e9; }); }
    for (const s of serpmeler) { if (!hepsi && Math.hypot(s.x - x, s.z - z) < 3 && (yaw === undefined ? s.yaw === 9 : s.yaw !== 9 && Math.cos(s.yaw - yaw) > 0.955)) continue; if (!gorunurMu(s.grp)) { s.x = 1e9; continue; } serpmeDoldur(s, x, z, olc, hepsi, yaw); if (hepsi) s.x = 1e9; }
  }
  const yapi = { MAT, HAFIF, boyaMi: m => m === MAT || !!(m.userData && m.userData.boya), model, modelCok, serpme, serpmeGuncelle, P, mt, Kur, Sil, Tor, Kut, Tor2, birlestir, parca: (L, c = 1) => parca(birlestir(L), c), parcaG: parca, coklu };

  return { liste: tiklanan, tumu, donustur, guncelle, sec, tikla, leylek, ejder: ej, ejderSakin: (n, hemen) => ejderSakin(ej, n, hemen), alay, ipDur, ipGer, canli, eylem, cosku, alet: () => alet, tak, P, filDur, filYuru, get ipDuruyor() { return ipDurur; }, ateseVer, yapi, ates2, tulumba, mehter: meh, cuval: cv, ates, get donusum() { return donusum; } };
}
