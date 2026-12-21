# Yapılar ve şenlik eşyası. Ölçüler oyundaki çarpışma kutularıyla aynıdır.
from arac import *
TAS = lambda v: kar('tas', 'mermer', .45 + .35 * noise.noise(v * 1.3))
def sove(M, w, h, y, z, r='krem', **k): M.kut(w, h, .1, r, y=y, z=z, **k)
def konsol(M, x, y, z, ry=0, r='kahve', b=.5): M.it(MT(x, y, z, ry=ry)); M.pano([(0, 0), (b, 0), (b, -.1), (b * .45, -.22), (.08, -b * 1.1), (0, -b * 1.1)], .12, r, ry=-pi / 2); M.cek()

# ---- ev: taş zemin kat, cumbalı ahşap üst kat, kafesli pencereler, sıra sıra kiremit
def ev(ad, w, dz, h1, h2, dam, boya_r, cumba):
    M = Model(ad, ao=1.8); W2, D2 = w + .4, dz + .5
    M.kut(w, h1, dz, TAS, y=h1 / 2, d=9, bev=.04)
    for sx in (-1, 1):
        for j in range(int(h1 / .36)): M.kut(.3 if j % 2 else .42, .3, .42 if j % 2 else .3, 'mermer', x=sx * (w / 2 - .1), y=.2 + j * .36, z=dz / 2 - .1, bev=.025, bol=9)
    M.kut(W2 + .1, .14, D2 + .1, 'kkahve', y=h1 + .05, bev=.02)
    M.kut(W2, h2, D2, boya_r, y=h1 + .1 + h2 / 2, bev=.02)
    if cumba:  # öne taşan orta oda
        M.kut(w * .42, h2, .7, boya_r, y=h1 + .1 + h2 / 2, z=D2 / 2 + .3, bev=.02); M.kut(w * .44, .12, .8, 'kkahve', y=h1 + .06, z=D2 / 2 + .32, bev=.02)
        for sx in (-1, 0, 1): konsol(M, sx * w * .18, h1, D2 / 2 - .02, b=.62)
    zc = D2 / 2 + (.65 if cumba else 0)
    for x in [-W2 / 2 + .06, W2 / 2 - .06] + ([-w * .21, w * .21] if cumba else []): M.kut(.1, h2, .07, 'ahsap', x=x, y=h1 + .1 + h2 / 2, z=(zc if abs(x) < w * .3 else D2 / 2) + .02, bev=.01, bol=9)
    M.kut(W2 + .02, .09, D2 + .06, 'ahsap', y=h1 + h2 - .02, bev=.01)
    ph = h2 * .56
    for x in ((-w * .36, w * .36) if cumba else (-w * .3, 0, w * .3)): pencere(M, .56, ph, x, h1 + .42, D2 / 2 + .01, kepenk='yesil' if ad == 'ev' else 'firuze')
    if cumba:
        for x in (-.52, .52): pencere(M, .62, ph, x, h1 + .42, zc + .01)
    for sx in (-1, 1):
        for z in (-dz * .24, dz * .24): pencere(M, .5, ph, sx * (W2 / 2 + .01), h1 + .42, z, ry=sx * pi / 2)
    for x in (-w * .32, w * .32): pencere(M, .46, .72, x, h1 * .42, dz / 2 + .01, cerc='mermer')
    M.pano(nis(.92, 1.0, .5), .06, 'kahve', d=13, z=dz / 2 + .02); M.pano(kemerli(1.3, 1.72, .92, 1.0, .5), .14, 'mermer', z=dz / 2 + .05); M.kut(1.5, .14, .5, 'tas', y=.07, z=dz / 2 + .25, bev=.03)
    y = h1 + h2 + .1; M.kut(W2 + .5, .09, D2 + .5, 'ahsap', y=y + .02, bev=.02); kirma_dam(M, W2 + .66, D2 + .66, dam, y + .08)
    M.kut(.42, 1.15, .42, TAS, x=w * .27, y=y + dam * .72, z=-dz * .14, d=9, bev=.03); M.kut(.56, .1, .56, 'tas', x=w * .27, y=y + dam * .72 + .6, z=-dz * .14, bev=.02); M.sil(.02, .34, .26, 'kiremit', 4, x=w * .27, y=y + dam * .72 + .78, z=-dz * .14, t0=pi / 4, aci=10)
ev('ev', 5.2, 4, 2.2, 1.6, 1.35, 0xf0dcb4, True)
ev('ev2', 5.0, 3.6, 1.75, 1.5, 1.5, 0xd98f6a, False)

# ---- sur kulesi
M = Model('surkule', ao=2)
M.kut(3.3, .5, 3.3, TAS, y=.2, d=9, bev=.08); M.tor2([(0, .4), (1.62 * sqrt(2), .4), (1.5 * sqrt(2), 1.4), (1.47 * sqrt(2), 6.1), (0, 6.1)], TAS, 4, t0=pi / 4, d=9, aci=20)
for yy in (2.2, 4.4):
    for ry in (0, pi / 2, pi, -pi / 2): pencere(M, .34, .95, sin(ry) * 1.5, yy - .4, cos(ry) * 1.5, ry=ry, cerc='mermer')
M.kut(3.06, .1, 3.06, 'kiremit', y=3.55, bev=.02); M.kut(3.06, .1, 3.06, 'kiremit', y=1.62, bev=.02)
for ry in (0, pi / 2, pi, -pi / 2):
    for t in (-1.2, -.6, 0, .6, 1.2): M.it(MT(ry=ry)); konsol(M, t, 6.42, 1.46, r='tas', b=.24); M.cek()
M.kut(3.45, .26, 3.45, TAS, y=6.55, d=9, bev=.04)
for e in (-1, 1): dis_(M, -1.5, 1.5, 6.68, e * 1.52, TAS); dis_(M, -.9, .9, 6.68, e * 1.52, TAS, eks=1)

# ---- otağ
M = Model('cadir', ao=1.8); boya = lambda v: (.92 + .08 * cos(atan2(v.z, v.x) * 12),) * 3
M.tor2([(2.18, 0), (2.14, 1.0), (2.1, 1.98)], 'krem', 48, d=11, dil=lambda a, y: 1 + .012 * cos(a * 24), aci=60)
dam = [(2.62, 1.96), (2.3, 2.16), (1.72, 2.62), (1.12, 3.2), (.6, 3.85), (.24, 4.4), (.07, 4.72)]
M.tor2(dam, boya, 48, d=12, boya=1, dil=lambda a, y: 1 - .035 * (1 - abs(cos(a * 6))) * min(1, (4.8 - y) / 2), aci=60)
M.tor(2.6, .05, 'altin', 36, 5, y=1.97)
V, F = [], []
for i in range(24):  # dilimli saçak
    a0, a1 = i / 24 * 2 * pi, (i + 1) / 24 * 2 * pi; o = len(V)
    for k in range(5): a = a0 + (a1 - a0) * k / 4; q = [.0, .2, .3, .2, .0][k]; V += [(sin(a) * 2.61, 1.96, cos(a) * 2.61), (sin(a) * 2.66, 1.8 - q, cos(a) * 2.66)]
    F += [(o + 2 * k, o + 2 * k + 1, o + 2 * k + 3, o + 2 * k + 2) for k in range(4)]
M.ekle(V, F, (.95,) * 3, boya=1, sal=lambda v: .12 if v.y < 1.9 else 0);
for i in range(24): a = (i + .5) / 24 * 2 * pi; M.kur(.045, 'altin', 6, 4, x=sin(a) * 2.68, y=1.47, z=cos(a) * 2.68)
alem(M, 0, 4.68, 0, .75)
M.pano(nis(1.0, 1.1, .7), .04, 'lal', d=13, z=2.13); M.pano(kemerli(1.36, 1.98, 1.0, 1.1, .7), .08, 'altin', z=2.17)
for sx in (-1, 1): M.boru([(sx * .3, 1.62, 2.24), (sx * .52, 1.0, 2.26), (sx * .56, .02, 2.3)], [.05, .1, .15], 'lal', 6)
for i in range(8): a = (i + .5) / 8 * 2 * pi; M.cubuk((sin(a) * 2.6, 1.95, cos(a) * 2.6), (sin(a) * 3.6, .05, cos(a) * 3.6), .014, 'krem', n=4); M.cubuk((sin(a) * 3.63, .28, cos(a) * 3.63), (sin(a) * 3.55, -.05, cos(a) * 3.55), .035, 'kahve', n=5)

# ---- flama: dalgalanan çatal uçlu bayrak
M = Model('flama', ao=1)
M.tor2([(0, 0), (.24, 0), (.24, .1), (.14, .2), (.085, .4), (.07, 5.95), (0, 5.95)], lambda v: kar('kkahve', 'ahsap', v.y / 6), 9); alem(M, 0, 5.92, 0, .8, False)
for y in (4.86, 5.88): M.tor(.085, .025, 'altin', 10, 5, y=y)
def bez(M, L, h, y, x=0, z=0, nu=14, nv=4, d=15, sx=0):
    def f(u, v):
        kes = .32 * (1 - abs(v - .5) * 2) * max(0, (u - .7) / .3); zz = L * u * (1 - (kes if u > .7 else 0)); return (x, y + h * (v - .5) * (1 - .22 * u), z + zz)
    M.izgara(f, nu, nv, lambda v: (1, 1, 1) if .2 < (v.y - y) / h + .5 < .8 else (.72, .72, .72), d=d, boya=1, sal=lambda v: (v.z - z) / L, aci=180)
bez(M, 2.7, .95, 5.38, z=.07)

# ---- tekne gövdesi: kesitler boyunca döşenen kaplama tahtaları
def tekne(M, Ln, Bm, D, yd, bas, kic, renk, kalk=(1.0, 1.0), dolu=2.4, sira=9, nz=19):
    H = [];
    for i in range(nz):
        t = -1 + 2 * i / (nz - 1); b = Bm / 2 * max(.03, 1 - abs(t) ** (dolu if t > 0 else dolu * 1.7)) ** .72; ust = yd + (bas * max(0, t) ** 2.6 if t > 0 else kic * (-t) ** 2.6); alt = yd - D * (1 - abs(t) ** 4 * .8)
        z = t * Ln / 2; K = []
        for j in range(2 * sira + 1):
            q = j / sira - 1; w = abs(q); K.append((math.copysign(b * min(1, sin(pi / 2 * w) ** .62), q) if w else 0, alt + (ust - alt) * (1 - cos(pi / 2 * w)) ** .9, z + (max(0, t) ** 6 * (w * .1 * Ln * .5))))
        H.append(K)
    M.loft(H, renk, aci=30); return H
def kenar(M, H, r, kal):
    for e in (0, -1): M.boru([h[e] for h in H], kal, r, 5)
M = Model('kayik', zemin=False, ao=1); H = tekne(M, 5.6, 1.62, .44, .42, .62, .4, lambda v: kar('kkahve', 'ahsap', .3 + .35 * (int((v.y + 1) * 9) % 2) + .2 * noise.noise(v * 3)), dolu=2.0, sira=5, nz=17)
H2 = [[(x * .9, y + .03 if abs(j - 5) == 5 else max(y + .06, .08), z * .97) for j, (x, y, z) in enumerate(h)] for h in H]; M.loft([h[::-1] for h in H2], lambda v: kar('ahsap', 0xc99b62, .4 + .3 * (int((v.x + 2) * 9) % 2)), aci=40)
kenar(M, H, 'altin', .035);
for e in (0, -1): M.boru([(h[e][0] * 1.0, h[e][1] - .1, h[e][2]) for h in H[1:-1]], .03, 'kirmizi', 4)
for z in (-1.9, -.6, .6, 1.85): M.kut(1.35 if abs(z) < 1 else .95, .05, .24, 0xb98650, y=.36, z=z, bev=.012, bol=9)
M.kut(1.0, .03, 3.0, 'lal', y=.115, bev=.01); M.tor2([(0, 0), (.05, .02), (.06, .16), (0, .3)], 'altin', 6, y=1.02, z=3.02)
for z in (-.55, .65):
    for sx in (-1, 1): M.cubuk((sx * .5, .62, z), (sx * 2.05, -.12, z - .5), .024, 0xc99b62, n=5); M.pano([(-.075, 0), (.075, 0), (.1, .5), (0, .58), (-.1, .5)], .02, 0xc99b62, x=sx * 1.95, y=-.08, z=z - .47, rz=-sx * 2.02, ry=0)

# ---- kalyon (Ln 10.28, güverte 0.856): oymalı kıç köşkü, şişkin yelkenler, top lombarları
M = Model('gemi', zemin=False, ao=1.6); Ln, Bm, D, yd, hh = 10.28, 2.776, 1.557, .856, 7.79
hr = lambda v: ('firuze' and kar('firuze', 'cini', .4)) if .28 < v.y < .5 else kar('kkahve', 'ahsap', .35 + .3 * (int((v.y + 3) * 5) % 2) + .2 * noise.noise(v * 2))
H = tekne(M, Ln, Bm, D, yd + .3, 1.0, 1.15, hr, sira=10, nz=25); kenar(M, H, 'altin', .06)
M.izgara(lambda u, v: ((v - .5) * 2 * abs(H[int(round(u * 20)) + 2][0][0]) * .97, yd, H[int(round(u * 20)) + 2][0][2]), 20, 6, lambda v: kar(0xb98650, 0xd2a46c, .5 + .5 * sin(v.x * 14)), aci=60)
for e in (0, -1): M.boru([(h[e][0] * 1.015, h[e][1] - .34, h[e][2]) for h in H[1:-1]], .035, 'altin', 4); M.boru([(h[e][0] * .985, h[e][1] - .62, h[e][2]) for h in H[2:-2]], .03, 'kirmizi', 4)
for i in range(7, 18, 2):
    for s in (-1, 1):
        x, y, z = H[i][0 if s < 0 else -1]; M.kut(.07, .3, .34, 'kirmizi', x=x * 1.0, y=y - .47, z=z, bev=.02); M.kut(.08, .2, .22, 'siyah', x=x * 1.012, y=y - .47, z=z, bev=.01); M.sil(.05, .065, .34, 0x5b5a52, 8, x=x * 1.05, y=y - .47, z=z, rz=-s * pi / 2)
kz, kh = -Ln * .37, hh * .2; kb = Bm * .86; kl = Ln * .2
M.kut(kb, kh, kl, 'kirmizi', y=yd + kh / 2, z=kz, bev=.04)
for s in (-1, 1):
    for dz in (-.6, 0, .6): pencere(M, .34, .74, s * (kb / 2 + .005), yd + .55, kz + dz, ry=s * pi / 2, cerc='altin', der=.05)
for x in (-.72, 0, .72): pencere(M, .42, .8, x, yd + .55, kz - kl / 2 - .005, ry=pi, cerc='altin', der=.05);
M.pano(nis(.62, .8, .42), .05, 'kahve', d=13, y=yd, z=kz + kl / 2 + .02); M.pano(kemerli(.9, 1.34, .62, .8, .42), .08, 'altin', y=yd, z=kz + kl / 2 + .03)
for yy in (.06, .42, kh): M.kut(kb + .1, .07, kl + .1, 'altin', y=yd + yy, z=kz, bev=.02)
for s in (-1, 1):  # kıç köşkü parmaklığı
    for i in range(7): M.sil(.028, .035, .34, 'krem', 6, x=s * kb * .48, y=yd + kh + .2, z=kz - kl / 2 + .1 + i * (kl - .2) / 6)
    M.kut(.07, .06, kl, 'altin', x=s * kb * .48, y=yd + kh + .4, z=kz, bev=.015)
for i in range(6): M.sil(.028, .035, .34, 'krem', 6, x=-kb * .45 + i * kb * .18, y=yd + kh + .2, z=kz - kl / 2)
M.kut(kb, .06, .07, 'altin', y=yd + kh + .4, z=kz - kl / 2, bev=.015)
for x in (-.75, 0, .75): M.cubuk((x, yd + kh, kz - kl / 2 - .05), (x, yd + kh + .7, kz - kl / 2 - .2), .025, 'kahve'); M.tor2([(0, 0), (.1, .04), (.15, .3), (.17, .34), (.05, .46), (0, .56)], lambda v: kar('sari', 'altin', 1 if v.y > .32 or v.y < .05 else 0), 6, x=x, y=yd + kh + .7, z=kz - kl / 2 - .2, aci=20)
M.boru([(0, yd + .9, Ln * .42), (0, yd + 1.7, Ln * .58), (0, yd + 2.15, Ln * .7)], [.12, .09, .05], 'kahve', 7); M.boru([(0, yd + 1.05, Ln * .5), (0, yd + 1.5, Ln * .545), (0, yd + 1.62, Ln * .57), (0, yd + 1.42, Ln * .585)], [.13, .12, .1, .03], 'altin', 7)
for no, (z, dh) in enumerate(((Ln * .15, hh * .95), (-Ln * .1, hh * .78))):
    M.boru([(0, yd - .1, z), (0, yd + dh, z)], [.12, .06], lambda v: kar('kkahve', 'ahsap', .5 + .2 * sin(v.y * 9)), 8)
    M.tor2([(.08, 0), (.26, .06), (.34, .36), (.36, .4), (.3, .4), (.22, .08)], 'kahve', 12, y=yd + dh * .8, z=z, aci=25); alem(M, 0, yd + dh - .05, z, .5, False)
    for yy, en, by, sis in ((.72, 2.0, .36, .55), (1.0 if False else .97, 1.35, .2, .3)):
        sy = yd + dh * yy; b = Bm * en / 2; M.boru([(-b * 1.12, sy, z + .13), (0, sy + .04, z + .13), (b * 1.12, sy, z + .13)], [.025, .055, .025], 'kkahve', 6)
        M.izgara(lambda u, v: ((u - .5) * 2 * b * (1 + .08 * v), sy - .05 - dh * by * v + .06 * sin(pi * u) * v, z + .16 + sis * sin(pi * min(1, v * .9 + .05)) * (.35 + .65 * sin(pi * u))), 12, 8, lambda v: kar('beyaz', 0xe9d6ae, .5 + .5 * math.copysign(1, sin((v.x) * 5.2))) if abs(v.x) < b * .96 else rgb('kirmizi'), sal=lambda v: .1, aci=180)
        for u in (-1, 1): M.cubuk((u * b * 1.08, sy - .05 - dh * by, z + .2), (u * Bm * .48, yd + .35, z - .4), .012, 'krem', n=3)
    for s in (-1, 1):
        for dz in (-.75, -.25, .25): M.cubuk((s * .08, yd + dh * .8, z), (s * Bm * .49, yd + .3, z + dz - .2), .016, 'kkahve', n=3)
        for q in range(1, 7): t = q / 7; M.cubuk((s * (Bm * .49 * (1 - t) + .08 * t), yd + .3 + (dh * .8 - .3) * t, z - .95 * (1 - t)), (s * (Bm * .49 * (1 - t) + .08 * t), yd + .3 + (dh * .8 - .3) * t, z + .05 * (1 - t)), .01, 'kkahve', n=3)
    M.it(MT(0, yd + dh - .22, z - .06, ry=pi)); bez(M, 1.6 - no * .3, .42, 0, nu=9, nv=2); M.cek()
M.cubuk((0, yd + hh * .92, Ln * .15), (0, yd + 2.1, Ln * .69), .016, 'kkahve', n=3); M.cubuk((0, yd + hh * .75, -Ln * .1), (0, yd + kh + .5, -Ln * .46), .016, 'kkahve', n=3); M.cubuk((0, yd + hh * .9, Ln * .15), (0, yd + hh * .72, -Ln * .1), .014, 'kkahve', n=3)

# ---- at arabası (w 7, h 3.34): ipte yürüyen araba
def tekerlek(M, r, x, y, z, kol=10, r1='kahve'):
    M.it(MT(x, y, z, rx=pi / 2)); M.tor(r, .06, r1, 26, 6); M.tor(r - .08, .025, 'altin', 24, 4); M.tor2([(0, -.13), (.09, -.12), (.12, 0), (.09, .12), (0, .13)], 'altin', 10)
    for i in range(kol): a = i / kol * 2 * pi; M.cubuk((cos(a) * .08, 0, sin(a) * .08), (cos(a) * r, 0, sin(a) * r), .028, r1, .02, 5)
    M.cek()
M = Model('araba', zemin=False, ao=1.2); r = .668; bx = -.98; by = .7
for s in (-1, 1): tekerlek(M, r, bx - .75, r, s * .62); tekerlek(M, r * .8, bx + .95, r * .8, s * .62, 8)
M.kut(2.7, .12, .95, 'kkahve', x=bx, y=by, bev=.03); M.kut(2.45, .85, .96, 'kirmizi', x=bx, y=by + .5, bev=.05); M.kut(2.55, .08, 1.04, 'altin', x=bx, y=by + .95, bev=.02); M.kut(2.55, .06, 1.02, 'altin', x=bx, y=by + .14, bev=.02)
for s in (-1, 1):
    for dx in (-.8, 0, .8): pencere(M, .46, .52, bx + dx, by + .28, s * .485, ry=0 if s > 0 else pi, cerc='altin', der=.04)
M.izgara(lambda u, v: (bx + (u - .5) * 2.5, by + 1.0 + .62 * sin(pi * v) * (1 + .02 * cos(u * 10 * pi)), -.54 * cos(pi * v)), 20, 10, lambda v: kar('lal', 'kirmizi', .5 + .5 * cos((v.x - bx) / 2.5 * 20 * pi)), aci=60)
for sx in (-1, 1): M.pano([(.54 * cos(pi * i / 10), .62 * sin(pi * i / 10)) for i in range(11)], .04, 'lal', x=bx + sx * 1.24, y=by + 1.0, ry=pi / 2)
for i in range(5): M.boru([(bx - 1.25 + i * .625, by + 1.0 + .64 * sin(pi * j / 8), -.56 * cos(pi * j / 8)) for j in range(9)], .022, 'altin', 4)
for dx in (-1.2, 0, 1.2): M.kur(.07, 'altin', 8, 6, x=bx + dx, y=by + 1.68)
for s in (-1, 1): M.boru([(bx + 1.3, by + .05, s * .3), (bx + 2.4, by + .25, s * .36), (bx + 3.6, by + .55, s * .3)], .035, 'kahve', 5)
def at(M, x, y0, B='beyaz'):
    b = lambda v: kar(B, 0xcfc6b4, max(0, min(1, .5 - v.y * .3))); M.it(MT(x, y0))
    M.boru([(-.95, 1.18, 0), (-.8, 1.25, 0), (-.45, 1.22, 0), (0, 1.16, 0), (.4, 1.22, 0), (.72, 1.36, 0), (.92, 1.62, 0), (1.05, 1.95, 0), (1.16, 2.14, 0)], [.1, .33, .37, .35, .37, .33, .24, .17, .13], b, 12, aci=180)
    M.boru([(1.08, 2.18, 0), (1.25, 2.16, 0), (1.45, 1.98, 0), (1.62, 1.8, 0), (1.68, 1.74, 0)], [.1, .165, .13, .095, .05], b, 9, aci=180)
    for s in (-1, 1): M.sil(.01, .05, .2, b, 5, x=1.13, y=2.36, z=s * .08, rx=s * .15); M.kur(.025, 'siyah', 6, 4, x=1.36, y=2.1, z=s * .11)
    for (dx, s, a) in ((.55, 1, .35), (.5, -1, -.12), (-.7, 1, -.25), (-.66, -1, .15)):
        dz = s * .19; M.boru([(dx, 1.12, dz), (dx + a * .5, .68, dz), (dx + a * .6 - .06, .32, dz), (dx + a * .7, .1, dz)], [.17, .095, .055, .06], b, 7, aci=180); M.sil(.06, .085, .11, 'siyah', 8, x=dx + a * .7 + .02, y=.055, z=dz)
    M.boru([(-.98, 1.3, 0), (-1.2, 1.2, 0), (-1.3, .8, 0), (-1.26, .45, 0)], [.06, .11, .1, .02], 0xb9ad98, 6, aci=180)
    M.izgara(lambda u, v: (.62 + .5 * u - .06 * v * (1 - u) - .1 * v, 1.62 + .74 * u - .32 * v + .03 * sin(u * 30), .1 + .15 * v - .08 * u), 10, 3, 0xa79a84, aci=180)
    M.izgara(lambda u, v: (-.5 + .85 * u, 1.2 + .39 * sin(pi * (.06 + .88 * v)), -.4 * cos(pi * (.06 + .88 * v))), 6, 10, 'kirmizi', d=13, aci=180);
    for x in (-.5, .35): M.boru([(x, 1.2 + .41 * sin(pi * (.04 + .92 * j / 10)), -.42 * cos(pi * (.04 + .92 * j / 10))) for j in range(11)], .025, 'altin', 4)
    M.tor(.33, .03, 'lal', 16, 5, x=.7, y=1.4, rz=-.7); M.cek()
at(M, 2.15, 0)

# ---- yıldızlı köşk (w 8.04, h 8.99): altıgen, sivri kemer nişli, altı köşeli yıldızlı
M = Model('yildizkosk', ao=2); R, Hb, y0 = 2.894, 3.776, .5; fr = R * cos(pi / 6)
M.kut(7.64, .3, 5.63, 'tas', y=.15, d=9, bev=.05); M.kut(7.1, .2, 5.2, 'mermer', y=.4, bev=.05); M.tor2([(0, 0), (R * 1.12, 0), (R * 1.12, .14), (R * 1.05, .2), (0, .2)], 'altin', 6, y=y0 - .02, aci=20)
M.tor2([(R, 0), (R, Hb)], 'beyaz', 6, y=y0, aci=20, d=9)
def yildiz(M, r, kal, renk, n=6, ic=.577, **k): M.pano([((r if i % 2 == 0 else r * ic) * sin(i * pi / n), (r if i % 2 == 0 else r * ic) * cos(i * pi / n)) for i in range(2 * n)], kal, renk, **k)
for i in range(6):
    a = (i + .5) * pi / 3; M.it(MT(sin(a) * fr, y0, cos(a) * fr, ry=a)); L = R * .94
    M.pano(kemerli(L, Hb - .1, L * .74, 1.75, 1.35), .24, 'mermer', z=.12, bev=.015); M.pano(nis(L * .74, 1.75, 1.35), .02, 'cini' if i % 2 else 'lacivert', d=16, z=.02)
    M.kut(L * .74, .5, .12, 'mermer', y=.5, z=.14, bev=.02);
    for q in range(6): M.sil(.045, .055, .42, 'krem', 6, x=-L * .3 + q * L * .12, y=.27, z=.16)
    yildiz(M, .72, .1, 'altin', y=2.0, z=.1, bev=.02); yildiz(M, .56, .1, 'kirmizi' if i % 2 else 'firuze', y=2.0, z=.14); yildiz(M, .22, .12, 'altin', y=2.0, z=.17)
    if i == 0 or i == 5: pass
    M.cek(); v = i * pi / 3; M.tor2([(.2, 0), (.2, .16), (.12, .24), (.105, Hb - .5), (.14, Hb - .42), (.22, Hb - .16), (.22, Hb)], lambda v: rgb('altin') if v.y < .22 or v.y > Hb - .46 else rgb('mermer'), 10, x=sin(v) * (R + .06), y=y0, z=cos(v) * (R + .06), aci=30)
M.tor2([(R * 1.02, 0), (R * 1.12, .12), (R * 1.34, .3), (R * 1.36, .42), (0, .46)], 'firuze', 6, y=y0 + Hb, aci=15); M.tor(R * 1.37, .05, 'altin', 6, 5, y=y0 + Hb + .36, ry=pi / 6)
pr = []; ch = 3.35
for j in range(10):
    for t, e in ((j / 10, .05), ((j + 1) / 10, 0)): pr.append((max(.05, R * 1.3 * (1 - t) ** 1.35 + e), .44 + ch * t))
M.tor2(pr, lambda v: kar('kursun', 'cini', .35 + .3 * (int(v.y * 6) % 2)), 24, y=y0 + Hb, aci=25, dil=lambda a, y: 1 + .05 * (abs(cos(a * 3)) - .6) * max(0, 1 - y / ch)); alem(M, 0, y0 + Hb + .4 + ch, 0, 1.5)

# ---- fişek çerçevesi (w 3.65, h 7.95)
M = Model('cerceve', ao=1.2); w, h = 3.65, 7.95; Rr = w * .36; cy = h * .56; el = lambda q, a: (cos(a) * Rr * q, cy + sin(a) * Rr * 1.75 * q, 0)
for s in (-1, 1): M.tor2([(0, 0), (.36, 0), (.36, .2), (.2, .34), (.12, .5), (.085, h * .9), (0, h * .9)], lambda v: rgb('tas') if v.y < .33 else kar('kkahve', 'kirmizi', .5 + .5 * math.copysign(1, sin(v.y * 7))), 10, x=s * w * .46); alem(M, s * w * .46, h * .89, 0, .8, False)
M.boru([(-w * .5, h * .88, 0), (0, h * .91, 0), (w * .5, h * .88, 0)], .06, 'kkahve', 7)
for q, k, r in ((1, .075, 'altin'), (.84, .03, 'kirmizi'), (.7, .045, 'altin'), (.3, .04, 'altin')): M.boru([el(q, i / 36 * 2 * pi) for i in range(37)], k, r, 6)
for i in range(24):
    a = i / 24 * 2 * pi; p, q = Vector(el(1.03, a)), Vector(el(1.2, a)); M.cubuk(p, q, .045, ('kirmizi', 'beyaz', 'lacivert')[i % 3], n=6); M.cubuk(q, q + (q - p) * .35, .045, 'altin', .004, 6)
    if i % 2 == 0: M.cubuk(el(.3, a), el(.7, a), .02, 'kahve', n=4)
    if i % 2: M.pano([(0, -.2), (.09, 0), (0, .2), (-.09, 0)], .04, 'firuze', x=el(.77, a)[0], y=el(.77, a)[1], rz=a - pi / 2)
yildiz(M, .34, .1, 'altin', y=cy, bev=.015); yildiz(M, .2, .14, 'kirmizi', y=cy); hilal(M, .36, 0, h * .97 + .3, 0); M.cubuk((0, h * .9, 0), (0, h * .97, 0), .03, 'altin')

# ---- kale maketi (w 6.67, h 13.98)
M = Model('kale', ao=2.6); w, h = 6.67, 13.98; ww, dd, wh = w * .92, w * .62, h * .34; r0 = w * .1; zo, za = .3, .3 - dd
M.kut(ww, wh, dd, TAS, y=wh / 2, z=(zo + za) / 2, d=9, bev=.03, bol=.9); M.kut(ww + .5, .35, dd + .5, 'tas', y=.1, z=(zo + za) / 2, d=9, bev=.08)
M.kut(ww + .16, .16, dd + .16, 'mermer', y=wh - .1, z=(zo + za) / 2, bev=.03); M.kut(ww + .06, .14, dd + .06, 'kiremit', y=wh * .5, z=(zo + za) / 2, bev=.02)
for z in (zo, za): dis_(M, -ww / 2 + .7, ww / 2 - .7, wh, z, TAS)
for x in (-ww / 2, ww / 2): dis_(M, za + .7, zo - .7, wh, x, TAS, eks=1)
M.pano(kemerli(2.1, 3.1, 1.2, 1.35, .95), .3, 'mermer', z=zo + .12, bev=.03); M.pano(nis(1.2, 1.35, .95), .08, 'lal', d=13, z=zo + .04); M.pano(nis(1.42, 1.38, 1.05) , .02, 'altin', z=zo + .1) if False else None
yildiz(M, .24, .08, 'altin', y=2.72, z=zo + .3); M.kut(2.3, .16, .5, 'mermer', y=3.16, z=zo + .14, bev=.03)
for s in (-1, 1):
    pencere(M, .42, 1.0, s * 1.55, wh * .62, zo + .01, cerc='mermer'); M.tor2([(0, 0), (.17, .02), (.19, .15), (.15, .3), (.12, 1.1), (.16, 1.18), (.16, 1.28), (.09, 1.28), (.08, .9)], 0x4b4a46, 12, x=s * 1.55, y=wh * .4, z=zo - .1, rx=pi / 2 - .08, aci=30); M.tor(.17, .03, 'altin', 12, 5, x=s * 1.55, y=wh * .4 + .1, z=zo + 1.12, rx=pi / 2 - .08)
def kule(M, x, z, r, top, kul=True):
    M.tor2([(r * 1.22, 0), (r * 1.2, .4), (r * 1.06, .7), (r, 1.2), (r * .98, top - .35), (r * 1.2, top), (r * 1.26, top + .06), (r * 1.26, top + .3), (0, top + .3)], TAS, 20, x=x, z=z, d=9, aci=30)
    for yy in (.42, .72): M.tor(r * 1.0, .04, 'kiremit' if yy < .5 else 'mermer', 20, 5, x=x, y=top * yy, z=z)
    for k in range(3): a = (k - 1) * 1.1 if z > 0 else pi + (k - 1) * 1.1; pencere(M, .24, .62, x + sin(a) * r * .985, top * (.52 + .1 * (k % 2)), z + cos(a) * r * .985, ry=a, cerc='mermer', der=.05)
    for i in range(10): a = i / 10 * 2 * pi; M.kut(.27, .36, .2, TAS, x=x + sin(a) * r * 1.15, y=top + .46, z=z + cos(a) * r * 1.15, ry=a, bev=.025, bol=9)
    if kul: kulah(M, r * 1.12, r * 2.3, top + .32, x=x, z=z); alem(M, x, top + .3 + r * 2.3, z, .62)
for x, z in ((-ww / 2, zo), (-ww / 2, za), (ww / 2, za)): kule(M, x, z, r0, wh * 1.35)
ltop = .513 * h - .25; kule(M, .37 * w, .15, r0 * 1.1, ltop, False)
ih = h * .66; ix, iz, iw = -w * .08, -dd * .5, w * .3
M.kut(iw, ih, iw, TAS, x=ix, y=ih / 2, z=iz, d=9, bev=.05, bol=1)
for sx in (-1, 1):
    for sz in (-1, 1): M.sil(.13, .13, ih - .2, 'mermer', 8, x=ix + sx * iw / 2, y=ih / 2, z=iz + sz * iw / 2)
for ry in (0, pi / 2, pi, -pi / 2):
    M.it(MT(ix, 0, iz, ry=ry))
    for yy, ph in ((ih * .56, .9), (ih * .78, 1.05)):
        for x in (-.42, .42): pencere(M, .38, ph, x, yy, iw / 2 + .01, cerc='mermer')
    for x in (-.8, -.4, 0, .4, .8): konsol(M, x, ih + .02, iw / 2 - .02, r='mermer', b=.2)
    M.cek()
M.kut(iw + .06, .12, iw + .06, 'kiremit', x=ix, y=ih * .73, z=iz, bev=.02); M.kut(w * .36, .25, w * .36, 'mermer', x=ix, y=ih + .12, z=iz, bev=.05)
kulah(M, w * .245, h * .22, ih + .26, n=8, sira=10, x=ix, z=iz); alem(M, ix, ih + .22 + h * .22, iz, .9, False); M.cubuk((ix, ih + h * .22 + .6, iz), (ix, ih + h * .22 + 1.75, iz), .03, 'kahve')
V0 = len(M.parca); M.it(MT(ix, 0, iz)); bez(M, 1.35, .55, ih + h * .22 + 1.42, nu=9, nv=3); M.cek()

# ---- saray köşkü: başlangıç noktası ön cephenin zemini; gövde -z yönünde
M = Model('saray', ao=2.4)
bz, dz2 = -4.7, -4.3
M.kut(12.2, 8.6, 9, 'mermer', y=4.3, z=bz, d=9, bev=.05, bol=1.1); M.kut(12.8, .5, 9.6, 'tas', y=.22, z=bz, d=9, bev=.08)
for y, r in ((4.45, 'altin'), (7.62, 'altin')): M.kut(12.34, .1, 9.14, r, y=y, z=bz, bev=.02)
M.kut(12.4, .62, 9.2, 'cini', y=8.05, z=bz, d=16, bev=.02)
for s in (-1, 1):  # yan cepheler
    for z in (-3.2, -1.07, 1.07, 3.2):
        M.it(MT(s * 6.1, 0, bz + z, ry=s * pi / 2)); M.pano(kemerli(1.9, 3.5, 1.3, 1.9, 1.0), .16, 'krem', y=.7, z=.06, bev=.02); pencere(M, .95, 1.75, 0, 1.0, .03, cerc='altin'); pencere(M, .85, 1.5, 0, 5.4, .02, cerc='mermer', kepenk='yesil'); M.pano(nis(1.0, .05, .52), .03, 'cini', d=16, y=7.05, z=.03); M.cek()
for x in (-4.4, -2.2, 0, 2.2, 4.4): pencere(M, .95, 1.75, x, 1.0, bz - 4.52, ry=pi, cerc='altin'); pencere(M, .85, 1.5, x, 5.4, bz - 4.52, ry=pi, cerc='mermer')
# ön revak: beş sütun, dört sivri kemer, perdeli açıklıklar
fz = -.05; M.kut(13.0, .4, 1.9, 'mermer', y=.2, z=fz + .55, bev=.06); M.kut(13.3, .2, 2.3, 'tas', y=.08, z=fz + .6, bev=.05)
for j, x in enumerate((-4.5, -1.5, 1.5, 4.5)):
    r = ('lal', 'lacivert', 'lacivert', 'lal')[j]
    M.pano(kemerli(3.0, 3.1, 2.3, .55, 1.75, 9), .5, 'mermer', x=x, y=3.35 + .02, z=fz + .42, bev=.03); M.pano(kemerli(2.56, 2.5, 2.36, .55, 1.8, 9), .05, 'cini', x=x, y=3.37, z=fz + .685, d=16); M.boru([(x + a, 3.37 + b, fz + .7) for a, b in kemer(2.32, .55, 1.77, 9)], .045, 'altin', 5); M.kut(2.7, .07, .08, 'altin', x=x, y=5.86, z=fz + .69, bev=.01)
    M.pano(nis(2.3, 3.4, 1.7), .04, kar(r, 'siyah', .25), x=x, y=.42, z=fz - .22, d=16)
    for s in (-1, 1):  # yana toplanmış perdeler
        def f(u, v, s=s):
            q = 1.12 * (1 - .62 * sin(pi * min(1, v * 1.25)) * (1 if v < .8 else .9)); return (x + s * (1.15 - q * u), 5.35 - 4.85 * v, fz + .1 + .09 * sin(u * 5 * pi) * (.4 + .6 * v))
        M.izgara(f, 14, 12, lambda v, r=r: kar(r, 'siyah', .12 + .12 * sin((v.x - x) * 24)), aci=180, sal=lambda v: .05 * (5.3 - v.y) / 5); M.tor(.17, .045, 'altin', 12, 5, x=x + s * .9, y=2.9, z=fz + .14, sx=1.3); M.boru([(x + s * .9, 2.85, fz + .28), (x + s * .88, 2.35, fz + .3)], [.03, .06], 'altin', 6)
for x in (-6, -3, 0, 3, 6):
    M.tor2([(0, 0), (.42, 0), (.42, .16), (.32, .26), (.33, .34), (.25, .44), (.225, 2.6), (.21, 2.75), (.24, 2.8), (.24, 2.88), (.22, 2.92), (.42, 3.3), (.46, 3.34), (.46, 3.44), (0, 3.44)], lambda v: rgb('altin') if .24 < v.y < .38 or v.y > 2.76 else kar('mermer', 0xb9d2c9, .35 + .35 * noise.noise(v * 2.2)), 16, x=x, y=.4, z=fz + .42, aci=35)
    for i in range(8): a = i / 8 * 2 * pi; M.kut(.13, .22, .06, 'mermer', x=x + sin(a) * .34, y=3.62, z=fz + .42 + cos(a) * .34, ry=a, rx=.0, bev=.015, bol=9)  # mukarnas dizisi
M.kut(12.6, 1.95, .5, 'mermer', y=7.2, z=fz + .18, d=9, bev=.02, bol=1); M.kut(12.8, .14, .75, 'altin', y=6.42, z=fz + .3, bev=.03); M.kut(12.9, .62, .24, 'cini', y=8.06, z=fz + .38, d=16, bev=.02)
for x in (-4.5, -1.5, 1.5, 4.5):
    for s in (-.62, .62): pencere(M, .72, 1.15, x + s, 6.55, fz + .44, cerc='altin')
for x in (-6, -3, 0, 3, 6): M.kut(.24, 1.25, .1, 'krem', x=x, y=7.1, z=fz + .47, bev=.025)
# saçak: payandalı geniş ahşap; kurşun kaplı dam ve kubbeler
M.kut(14, .2, 11.7, 'kkahve', y=8.68, z=dz2, bev=.05); M.kut(13.7, .06, 11.4, 'altin', y=8.56, z=dz2, bev=.01); M.kut(14.06, .08, 11.76, 'altin', y=8.76, z=dz2, bev=.02)
for i in range(13): konsol(M, -6 + i, 8.58, fz + .3, r='ahsap', b=.8)
for s in (-1, 1):
    for i in range(9): konsol(M, s * 6.1, 8.58, bz - 4 + i, ry=s * pi / 2, r='ahsap', b=.7)
def f_dam(a, b, c, d0, h0, h1):
    V = [(-a, h0, b), (a, h0, b), (c, h1, d0), (-c, h1, d0)]; return V
for ry, a, b in ((0, 6.75, 5.55), (pi, 6.75, 5.55), (pi / 2, 5.55, 6.75), (-pi / 2, 5.55, 6.75)):
    n = 14; M.izgara(lambda u, v, a=a, b=b: ((u - .5) * 2 * a * (1 - .92 * v), 8.78 + 2.12 * v ** .92 + (.05 if round(u * 2 * n) % 2 == 0 else 0), b * (1 - .92 * v)), 2 * n, 5, lambda v: kar('kursun', 'cini', .15 + .2 * noise.noise(v * 1.7)), m=MT(0, 0, dz2, ry=ry), aci=20)
for (x, rr, y) in ((-4.0, 1.55, 10.25), (0, 2.3, 10.95), (4.0, 1.55, 10.25)):
    alt = 8.85; M.tor2([(rr * 1.02, alt - .3), (rr * 1.02, y - .16), (rr * 1.1, y - .06), (rr * 1.1, y + .02), (0, y + .02)], 'mermer', 32, x=x, z=dz2, aci=30); n = 12 if rr > 2 else 9
    M.tor(rr * 1.08, .05, 'altin', 32, 5, x=x, y=y - .02, z=dz2)
    for i in range(n): a = (i + .5) / n * 2 * pi; pencere(M, .32, .72, x + sin(a) * rr * 1.02, y - 1.02, dz2 + cos(a) * rr * 1.02, ry=a, cerc='altin', der=.05)
    kubbe(M, rr, x, y, dz2)
for x in (-6.3, 6.3):  # köşelerde ince külahlı baca/kuleler
    for z in (fz + 1.0, bz - 4.9): M.sil(.24, .28, 1.2, 'mermer', 10, x=x, y=9.4, z=z); kulah(M, .36, 1.0, 10.0, 'kursun', 10, 5, x=x, z=z); alem(M, x, 11.0, z, .5, False)

# ---- şadırvan (r 3.2): sekizgen mermer havuz, kademeli çanaklar, su
M = Model('sadirvan', ao=1.4); S8 = dict(n=8, t0=pi / 8, aci=25)
M.tor2([(0, 0), (3.6, 0), (3.6, .14), (3.35, .16), (3.35, .62), (3.5, .68), (3.5, .8), (2.98, .8), (2.98, .3), (0, .3)], TAS, **S8)
for i in range(8):
    a = i * pi / 4; M.it(MT(sin(a) * 3.35 * cos(pi / 8), .16, cos(a) * 3.35 * cos(pi / 8), ry=a)); M.kut(2.1, .34, .05, 'cini', y=.24, z=.01, d=16, bev=.01)
    for x in (-1.2, 1.2): M.kut(.16, .5, .1, 'mermer', x=x, y=.23, z=.02, bev=.02)
    M.cek()
M.tor2([(0, .6), (2.98, .6)], 0x6fc0bb, d=17, **S8)
M.tor2([(.62, .3), (.55, .7), (.3, .95), (.24, 1.5), (.34, 1.62), (.3, 1.7), (1.25, 1.98), (1.35, 2.1), (1.25, 2.12), (1.1, 2.02), (.25, 1.9), (.16, 2.05), (.13, 2.5), (.2, 2.58), (.62, 2.74), (.68, 2.82), (.6, 2.83), (.1, 2.72), (.08, 2.95), (0, 3.0)], 'mermer', 20, dil=lambda a, y: 1 + (.05 * cos(a * 10) if 1.7 < y < 2.12 or y > 2.58 else 0), aci=40)
M.sil(1.12, 1.12, .02, 0x8fd2cc, 20, y=2.06, d=17); M.sil(.58, .58, .02, 0x8fd2cc, 16, y=2.79, d=17); alem(M, 0, 2.95, 0, .7, False)
su = lambda v: kar(0xbfe6e2, 'beyaz', .6)
for i in range(8): a = i * pi / 4 + .39; M.boru([(sin(a) * q, y, cos(a) * q) for q, y in ((1.3, 2.1), (1.5, 2.08), (1.68, 1.8), (1.82, 1.25), (1.9, .62))], [.035, .04, .04, .035, .05], su, 5, d=17, aci=180)
for i in range(6): a = i * pi / 3; M.boru([(sin(a) * q, y, cos(a) * q) for q, y in ((.66, 2.82), (.8, 2.76), (.9, 2.5), (.95, 2.1))], [.022, .025, .025, .03], su, 4, d=17, aci=180)

# ---- lale tarhı: şimşir çit, toprak, ortada servicik (laleleri oyunda dikilir)
M = Model('tarh', ao=.8); rn = random.Random(5); yr = lambda v: kar(0x2f5a30, 0x7da552, max(0, min(1, v.y * 1.5 + .25 * noise.noise(v * 9))))
for w, d, x, z in ((7, .42, 0, 2.3), (7, .42, 0, -2.3), (.42, 4.9, 3.35, 0), (.42, 4.9, -3.35, 0)):
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if abs((e.verts[0].co - e.verts[1].co)[0 if w > d else 2]) > .5], cuts=16)
    for v in b.verts: v.co = Vector((v.co.x * w, (v.co.y + .5) * .52, v.co.z * d)); v.co += Vector((0, 1, 0)) * .07 * noise.noise(v.co * 3) + Vector((v.co.x / w * .1, 0, v.co.z / d * .1)) * noise.noise(v.co * 4 + Vector((5, 5, 5)))
    M.bm(b, yr, m=MT(x, 0, z), aci=60)
for sx in (-1, 1):
    for sz in (-1, 1): M.kur(.42, yr, 10, 7, x=sx * 3.35, y=.62, z=sz * 2.3)
M.kut(6.4, .14, 4.3, 0x6a4a30, y=.06, bev=.02); M.tor(.8, .1, 'tas', 16, 5, y=.14)

# ---- nahıl: balmumu çiçekli, kat kat şenlik ağacı
M = Model('nahil', ao=1.4); M.kut(2.2, .4, 2.2, 'mermer', y=.2, bev=.05); M.kut(2.4, .14, 2.4, 'altin', y=.46, bev=.04); M.kut(1.9, .3, 1.9, 'lal', y=.66, d=16, bev=.03); M.tor2([(.24, .8), (.16, 1.0), (.14, 10.4), (0, 10.4)], 'altin', 10)
for i in range(6):
    y = 2.0 + i * 1.42; r = 1.95 - i * .28; c = ('yesil', 'kirmizi', 'kyesil', 'lal', 'firuze', 'kirmizi')[i]
    M.tor2([(r * .98, 0), (r * 1.02, .05), (r * .74, .3), (r * .4, .72), (.16, 1.22)], lambda v: kar(c, 'beyaz', .1 + .12 * max(0, v.y)), 32, y=y, aci=60, dil=lambda a, yy: 1 + .06 * abs(cos(a * 8)) * (1 - min(1, yy))); M.tor(r * 1.0, .05, 'altin', 32, 5, y=y + .02)
    n = max(6, round(r * 7))
    for j in range(n):
        a = (j + .5 * (i % 2)) / n * 2 * pi; q = r * 1.03; k = ('sari', 'beyaz', 'pembe', 'turuncu')[(i + j) % 4]; M.it(MT(sin(a) * q, y - .02, cos(a) * q, ry=a, rx=.5))
        for t in range(5): u = t * 2 * pi / 5; M.kur(.08, k, 5, 3, x=cos(u) * .085, y=sin(u) * .085, sz=.45)
        M.kur(.05, 'altin', 6, 4, z=.03); M.cek(); M.cubuk((sin(a) * q, y, cos(a) * q), (sin(a) * q, y - .28, cos(a) * q), .012, 'altin', n=3); M.kur(.045, 'altin', 6, 4, x=sin(a) * q, y=y - .32, z=cos(a) * q, sy=1.5)
    for j in range(n // 2): a = j / (n // 2) * 2 * pi + .4; q = r * .64; M.kur(.1, ('krem', 'sari')[j % 2], 6, 5, x=sin(a) * q, y=y + .47, z=cos(a) * q)
M.kur(.34, 'altin', 14, 9, y=10.65); hilal(M, .46, 0, 11.45, 0)

# ---- fişek iskelesi, top
M = Model('iskele', ao=1)
for i in range(4):
    a = i * pi / 2 + pi / 4; ta, tp = Vector((cos(a) * 2.0, 0, sin(a) * 2.0)), Vector((cos(a) * .22, 6.2, sin(a) * .22)); M.cubuk(ta, tp, .1, 'kahve', .06, 7); b = a + pi / 2; ua, up = Vector((cos(b) * 2.0, 0, sin(b) * 2.0)), Vector((cos(b) * .22, 6.2, sin(b) * .22))
    for j, t in enumerate((.08, .3, .52, .74, .94)):
        p, q = ta.lerp(tp, t), ua.lerp(up, t); M.cubuk(p, q, .055, 'ahsap', n=5); M.tor(.12, .035, 'krem', 8, 4, x=p.x, y=p.y, z=p.z)
        if j < 4: t2 = (.3, .52, .74, .94)[j]; M.cubuk(p, ua.lerp(up, t2), .035, 'kahve', n=4); M.cubuk(q, ta.lerp(tp, t2), .035, 'kahve', n=4)
        for k in range(4 - j if j < 4 else 1):
            m = p.lerp(q, (k + .5) / max(1, 4 - j)); o = Vector((m.x, 0, m.z)).normalized() * .1; M.cubuk(m + o + Vector((0, -.12, 0)), m + o + Vector((0, .42, 0)), .055, ('kirmizi', 'beyaz', 'lacivert')[(k + j) % 3], n=7); M.cubuk(m + o + Vector((0, .42, 0)), m + o + Vector((0, .62, 0)), .075, 'altin', .005, 7)
alem(M, 0, 6.15, 0, 1.1)
M = Model('top', ao=.8)
for s in (-1, 1): tekerlek(M, .52, s * .62, .52, 0, 8); M.pano([(-1.5, .0), (-1.3, .22), (-.2, .62), (.55, .74), (.6, .5), (-.2, .36), (-1.2, 0)], .12, 'kahve', x=s * .3, ry=-pi / 2, bev=.02)
M.cubuk((-.7, .52, 0), (.7, .52, 0), .06, 'kkahve', n=7)
for z in (-.9, -.2): M.kut(.6, .1, .14, 'kkahve', y=.3 + (z + .9) * .3, z=z, bev=.02)
M.tor2([(0, -.72), (.07, -.7), (.09, -.62), (.05, -.55), (.24, -.48), (.27, -.4), (.24, -.3), (.22, .2), (.24, .24), (.24, .32), (.2, .36), (.165, 1.35), (.2, 1.42), (.22, 1.52), (.19, 1.6), (.11, 1.6), (.1, 1.0)], 0x6d6248, 16, y=.82, rx=pi / 2 - .16, aci=30)
for z in (-.36, .28, 1.4): M.tor(.24 if z < 1 else .2, .02, 'altin', 16, 4, y=.82 + z * .16, z=z * .99, rx=pi / 2 - .16)
for i, (x, z) in enumerate(((.95, .8), (1.2, .8), (1.075, 1.02), (1.08, .87))): M.kur(.125, 0x3e3c38, 9, 7, x=x, y=.12 + (.2 if i == 3 else 0), z=z)
