# Ağaçlar, çalı, ot, lale, kaya. "_u" ile bitenler uzaktan görünen sade hâlleridir.
from arac import *
class Demet:  # çok sayıda küçük yaprağı tek parçada toplar
    def __init__(s): s.V, s.F, s.C, s.N, s.S, s.O = [], [], [], [], [], []
    def ek(s, V, F, C, N, S, O): o = len(s.V); s.V += V; s.F += [tuple(i + o for i in f) for f in F]; s.C += C; s.N += N; s.S += S; s.O += O
    def bas(s, M, **k):
        c, q, o = iter(s.C), iter(s.S), iter(s.O); M.ekle(s.V, s.F, lambda v: next(c), sal=lambda v: next(q), oc=lambda v: next(o), N=s.N, aci=180, **k)

# ---- servi: gövdeden göğe kıvrılan alev öbekleri
def alev(taban, y, boy, en, r0, r1, N, sal, oc):
    y = Vector(y).normalized(); t = Vector(taban); dis = Vector((t.x, 0, t.z)).normalized(); s = y.cross(dis).normalized(); p1 = t + y * boy * .45 + dis * boy * .16
    V = [t, p1 - s * en, p1 + s * en, t + y * boy - dis * boy * .09, p1 + dis * en * .55]
    return V, [(0, 4, 1), (0, 2, 4), (1, 4, 3), (4, 2, 3)], [r0, kar(r0, r1, .5), kar(r0, r1, .5), r1, kar(r0, r1, .75)], [Vector(N).normalized()] * 5, [sal * .6, sal, sal, sal * 1.2, sal], [oc, oc * .5, oc * .5, 0, oc * .3]
def servi_r(t): return .74 * (sin(min(1, t * 1.9 + .16) * pi / 2) ** 1.1) * max(0, 1 - t ** 2.1) ** .78 + .02
for ad, nk in (('servi', 24), ('servi_u', 0)):
    M = Model(ad, yaprak=True); rn = random.Random(11)
    M.tor2([(.2, -.1), (.14, .15), (.1, .5), (.08, .9)], lambda v: kar(0x4a3322, 0x7a5a3a, max(0, v.y)), 7 if nk else 5, oc=lambda v: .15 + .5 * max(0, min(1, v.y)))
    n, h = (11, 11) if nk else (8, 6); pr = [(0, .42)] + [(servi_r(j / h) * (.86 if nk else 1.0), .48 + 6.0 * j / h) for j in range(h)] + [(0, 6.6)]
    M.tor2(pr, lambda v: kar(0x1c3a26, 0x3d6a3a, min(1, v.y / 6.6 * .7 + (0 if nk else .35))), n, sal=lambda v: (v.y / 6.6) ** 2 * .5, oc=lambda v: .45 if nk else .12, aci=180)
    if nk:
        D = Demet()
        for j in range(nk):
            t = (j + .3) / nk * .97; R = servi_r(t); m = max(4, round(17 * R / .74)); y = .42 + 6.0 * t
            for i in range(m):
                a = (i + .5 * (j % 2) + rn.uniform(-.22, .22)) / m * 2 * pi; rr = R * rn.uniform(.86, 1.02); k = rn.random()
                D.ek(*alev((cos(a) * rr, y + rn.uniform(-.1, .1), sin(a) * rr), (cos(a) * .3, 1, sin(a) * .3), rn.uniform(.5, .78) * (.75 + .4 * (1 - t)), rn.uniform(.1, .15) * (.7 + .5 * R),
                    kar(0x20442b, 0x2d5a33, k), kar(0x4f8246, 0x7fa655, k * .8 + .1 * t), (cos(a), .35 + t * .5, sin(a)), (y / 6.6) ** 2 * .5, .62))
        D.bas(M)

# ---- yaprak kümeleri: çınar, bahar ağacı, çalı
def kume(M, D, c, r, n, r0, r1, rn, boy=.34, en=.15, yas=.82, alt=0x20301c, sal=.35, oc0=.55):
    M.tor2([(0, -r * .8 * yas)] + [(r * .82 * sin(pi * j / 6), -r * .82 * yas * cos(pi * j / 6)) for j in range(1, 6)] + [(0, r * .8 * yas)], lambda v: kar(kar(r0, alt, .35), r1, max(0, v.y / r) * .5), 9, x=c[0], y=c[1], z=c[2], sal=sal * .7, oc=lambda v: oc0 * (1 - .6 * max(0, v.y / r)), aci=180)
    for i in range(n):
        u = 1 - 2 * (i + .5) / n; f = i * 2.39996; q = sqrt(1 - u * u); d = Vector((q * cos(f), u, q * sin(f)))
        if u < -.72: continue
        p = Vector(c) + Vector((d.x, d.y * yas, d.z)) * r * rn.uniform(.78, .95); t1 = d.cross(Vector((0, 1, .01))).normalized()
        y = (d * .55 + Vector((0, .35 + .3 * rn.random(), 0)) + t1 * rn.uniform(-.8, .8)).normalized(); s = y.cross(d).normalized()
        b, e = boy * rn.uniform(.75, 1.25), en * rn.uniform(.8, 1.2); o = p + y * b * .5 + d * b * .12; k = rn.random()
        i0 = kar(r0, r1, .25 + .35 * k); i1 = kar(r0, r1, min(1, .6 + .4 * max(0, d.y) + .25 * (k - .5))); N = (d + Vector((0, .25, 0))).normalized(); oo = oc0 * .8 * (1 - max(-.2, d.y) * .5)
        D.ek([p, o - s * e, o + s * e, p + y * b], [(0, 2, 1), (1, 2, 3)], [i0, i1, i1, i1], [N] * 4, [sal * .7, sal, sal, sal * 1.2], [oo, oo * .35, oo * .35, 0])
def govde(M, L, n=7, renk=(0x5a4029, 0x8a6a48)):
    for yol, R in L: M.boru(yol, R, lambda v: kar(renk[0], renk[1], .5 + .5 * noise.noise(Vector((v.x * 6, v.y * 1.5, v.z * 6)))), n, oc=lambda v: max(0, .35 - v.y * .5) + max(0, min(.5, (v.y - 1.7) * .4)), sal=lambda v: max(0, v.y - 1.2) * .06)
CIN = [((0, 3.75, 0), 1.25), ((-1.15, 3.1, .35), .95), ((1.15, 3.2, -.25), 1.0), ((.35, 3.0, 1.05), .85), ((-.3, 3.05, -1.1), .9), ((.55, 4.35, .3), .75), ((-.6, 4.25, -.2), .72)]
BAH = [((0, 2.95, 0), .72), ((.85, 2.55, .2), .6), ((-.85, 2.5, -.15), .58), ((.1, 3.45, .35), .48), ((-.25, 2.75, -.75), .52), ((.35, 2.5, .8), .48), ((-.55, 3.1, .45), .42)]
M = Model('cinar', yaprak=True); rn = random.Random(4); D = Demet()
govde(M, [([(0, -.15, 0), (.03, .3, 0), (-.04, 1.1, .03), (.05, 2.0, 0), (0, 3.1, 0)], [.42, .25, .2, .17, .09]), ([(0, 1.5, 0), (-.55, 2.2, .15), (-1.1, 2.8, .3)], [.13, .09, .05]), ([(0, 1.65, 0), (.5, 2.3, -.1), (1.1, 2.9, -.25)], [.13, .09, .05]),
    ([(0, 1.8, 0), (.2, 2.4, .5), (.35, 2.8, 1.0)], [.1, .07, .04]), ([(0, 1.8, 0), (-.15, 2.4, -.5), (-.3, 2.8, -1.0)], [.1, .07, .04])] + [([(cos(a) * .15, .16, sin(a) * .15), (cos(a) * .5, -.06, sin(a) * .5)], [.12, .04]) for a in (0.3, 1.7, 3.0, 4.4, 5.4)])
for c, r in CIN: kume(M, D, c, r, int(95 * r), 0x3a6633, 0x9cb858, rn, boy=.42, en=.17)
D.bas(M)
M = Model('bahar', yaprak=True); rn = random.Random(8); D = Demet()
govde(M, [([(0, -.1, 0), (.06, .3, 0), (-.1, .9, .05), (.08, 1.6, 0), (0, 2.7, 0)], [.28, .16, .13, .11, .05]), ([(-.05, 1.1, 0), (.4, 1.7, .1), (.85, 2.4, .2)], [.09, .06, .03]), ([(0, 1.25, 0), (-.45, 1.8, -.05), (-.85, 2.4, -.15)], [.09, .06, .03]),
    ([(0, 1.5, 0), (-.1, 2.1, -.4), (-.25, 2.7, -.75)], [.07, .05, .03]), ([(0, 1.5, 0), (.2, 2.0, .45), (.35, 2.45, .8)], [.07, .05, .03])], 6, (0x4a3426, 0x7d5d46))
for c, r in BAH: kume(M, D, c, r, int(120 * r), 0xe79bb0, 0xfff2f0, rn, boy=.25, en=.12, alt=0x8a4a58, oc0=.32)
for i in range(26):  # açmış çiçekler
    c, r = BAH[i % 7]; a, b = rn.uniform(0, 6.28), rn.uniform(-.2, 1.2); q = Vector((cos(a) * cos(b), sin(b), sin(a) * cos(b))); p = Vector(c) + Vector((q.x, q.y * .85, q.z)) * r * 1.02; e1 = q.orthogonal().normalized(); e2 = q.cross(e1)
    D.ek([p + (e1 * cos(k * 1.2566) + e2 * sin(k * 1.2566)) * .075 for k in range(5)], [(0, 1, 2), (0, 2, 3), (0, 3, 4)], [rgb(0xd2546e)] * 5, [q] * 5, [.35] * 5, [0] * 5)
D.bas(M)
for ad, L, k, r0, r1, g, oc in (('cinar_u', CIN[:5], 1.08, 0x42703a, 0x8fb055, (.12, .22, 2.6), .25), ('bahar_u', BAH[:5], 1.1, 0xe6a3b4, 0xfdeceb, (.07, .15, 2.4), .15)):
    M = Model(ad, yaprak=True); M.sil(*g, 0x6e5238, 5, y=1.15, oc=lambda v: .2)
    for c, r in L: M.kur(r * k, lambda v: kar(r0, r1, max(0, min(1, .45 + v.y / r * .55))), 7, 5, x=c[0], y=c[1], z=c[2], sy=.85, sal=.3, aci=180, oc=lambda v: oc * (1 - max(0, v.y / r)))
M = Model('cali', yaprak=True); rn = random.Random(2); D = Demet()
for c, r in [((0, .34, 0), .48), ((.42, .26, .1), .34), ((-.4, .27, .14), .36), ((.05, .26, .4), .32), ((-.08, .3, -.38), .34)]: kume(M, D, c, r, int(75 * r) + 14, 0x35602f, 0x8db15a, rn, boy=.24, en=.1, sal=.12)
D.bas(M)

# ---- ot: ince, bükülen ayrı yapraklar
M = Model('ot', yaprak=True); rn = random.Random(6); D = Demet()
for i in range(9):
    a = i * 2.4; r = .05 + .035 * i; h = rn.uniform(.42, .85); eg = rn.uniform(.12, .32); s = Vector((-sin(a), 0, cos(a))) * .035; d = Vector((cos(a), 0, sin(a))) * eg; b = Vector((cos(a) * r, -.04, sin(a) * r)); o = b + d * .35 + Vector((0, h * .6, 0))
    D.ek([b - s, b + s, o - s * .7, o + s * .7, b + d + Vector((0, h, 0))], [(0, 1, 3), (0, 3, 2), (2, 3, 4)], [rgb(0x4d7a38)] * 2 + [rgb(0x7fa84c)] * 2 + [rgb(0xb9c96a)], [Vector((cos(a) * .3, 1, sin(a) * .3)).normalized()] * 5, [0, 0, .45, .45, 1], [.45, .45, .1, .1, 0])
D.bas(M)

# ---- lale: Lâle Devri'nin badem biçimli, uçları hançer gibi sivri laleleri (rengi oyunda verilir)
def lale(M, x, z, h, eg, k, rn):
    ust = Vector((x + eg[0], h, z + eg[1])); M.boru([(x, -.03, z), (x + eg[0] * .3, h * .5, z + eg[1] * .3), ust], [.018, .015, .013], lambda v: kar(0x3f6a33, 0x7ba04e, max(0, v.y / h)), 4, sal=lambda v: (v.y / h) ** 2 * .7, oc=lambda v: .3 * (1 - v.y / h), aci=180)
    D, L = Demet(), Demet()
    for i in range(6):
        a = i * pi / 3; d = Vector((cos(a), 0, sin(a))); s = Vector((-sin(a), 0, cos(a))) * k; q = k * (1.0 if i % 2 else .86); bo = .34 * k * (1.0 if i % 2 else 1.1); b1 = ust + d * .078 * q + Vector((0, bo * .34, 0)); b2 = ust + d * .066 * q + Vector((0, bo * .66, 0))
        D.ek([ust, b1 - s * .058, b1 + s * .058, b2 - s * .03, b2 + s * .03, ust + d * .1 * k + Vector((0, bo, 0))], [(0, 2, 1), (1, 2, 4), (1, 4, 3), (3, 4, 5)], [(.62,) * 3, (.86,) * 3, (.86,) * 3, (1.,) * 3, (1.,) * 3, (1.,) * 3], [(d + Vector((0, .5, 0))).normalized()] * 6, [.7] * 6, [.25, 0, 0, 0, 0, 0])
    D.bas(M, boya=1)
    for i in range(3):
        a = i * 2.1 + x * 9; d = Vector((cos(a), 0, sin(a))); s = Vector((-sin(a), 0, cos(a))) * .035; b = Vector((x, -.02, z)); hh = h * rn.uniform(.6, .85); o = b + d * .07 + Vector((0, hh * .45, 0))
        L.ek([b, o - s, o + s, b + d * .2 + Vector((0, hh, 0))], [(0, 2, 1), (1, 2, 3)], [rgb(0x3b6638), rgb(0x6f9a58), rgb(0x6f9a58), rgb(0x9dbb72)], [(d * .5 + Vector((0, 1, 0))).normalized()] * 4, [0, .2, .2, .5], [.4, .1, .1, 0])
    L.bas(M)
M = Model('lale', yaprak=True); rn = random.Random(9)
for a in ((0, 0, .62, (.03, .02), 1.0), (.2, .1, .5, (.05, .03), .9), (-.13, .17, .54, (-.05, .04), .95), (.05, -.19, .46, (.02, -.05), .88)): lale(M, *a, rn)

# ---- kaya: kırık yüzlü, yer yer yosunlu
M = Model('kaya', ao=.8)
for (x, z, r) in ((0, 0, .5), (.58, .2, .3), (-.42, .34, .2)):
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=r)
    for v in b.verts: v.co *= 1 + .32 * noise.noise(v.co * 1.6 / r + Vector((x * 7, 3, z * 5))); v.co.y *= .62 if v.co.y > 0 else .3
    M.bm(b, lambda v: kar(kar(0x8f8672, 0xd8ccb0, max(0, min(1, .5 + v.y / r * .8))), 0x7d9a55, max(0, .35 * noise.noise(v * 4 + Vector((2, 2, 2))) + .1)), m=MT(x, r * .12, z), aci=28)
