# Nakkaşın İzinde — Blender modelleme araçları. Koordinatlar oyundaki gibi: y yukarı, +z ön.
import bpy, bmesh, math, random, struct
from math import pi, sin, cos, hypot, atan2, sqrt
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree
P = dict(ten=0xecc9a0, beyaz=0xf4eddc, krem=0xeee0b8, kirmizi=0xc4372b, lal=0x9f2629, yesil=0x5f8a4f, kyesil=0x2f5a3b, firuze=0x3f9a92, sari=0xe2bb4c,
  hardal=0xc89a3a, kahve=0x7a5232, kkahve=0x54371f, lacivert=0x2d4079, pembe=0xd8727c, turuncu=0xdd6a3a, siyah=0x2a2622, altin=0xe0b254, gumus=0xc9cdd2,
  mermer=0xf3efe6, tas=0xe2d5b8, kiremit=0xc8553a, kursun=0x7fa8a2, cini=0x2f7f8c, ahsap=0x9a6a3c)
def rgb(h):
    if isinstance(h, tuple): return h
    if isinstance(h, str): h = P[h]
    return ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)
def kar(a, b, t): return tuple(x + (y - x) * t for x, y in zip(rgb(a), rgb(b)))
def MT(x=0, y=0, z=0, rx=0, ry=0, rz=0, sx=1, sy=None, sz=None):
    sy = sx if sy is None else sy; sz = sx if sz is None else sz
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Diagonal((sx, sy, sz, 1))
YER = ('x', 'y', 'z', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz')
def yerm(k): return MT(**{q: k.pop(q) for q in YER if q in k})

HEPSI = []
class Model:
    def __init__(s, ad, zemin=True, ao=2.2, aoG=1.0, yaprak=False):
        s.ad, s.zemin, s.ao, s.aoG, s.yaprak = ad, zemin, ao, aoG, yaprak; s.parca = []; HEPSI.append(s); s.yigin = [Matrix()]
    # F: yüzler; r: renk (hex, ad, üçlü ya da f(v)); d: desen; sal: rüzgâr payı; boya: rengi oyunda verilir; N: hazır normal; oc: elle gölge
    def ekle(s, V, F, r, d=0, m=None, sal=None, boya=0, N=None, aci=38, oc=None):
        m = s.yigin[-1] @ m if m is not None else s.yigin[-1]
        V = [Vector(v) for v in V]
        C = [r(v) for v in V] if callable(r) else [rgb(r)] * len(V)
        S = [sal(v) if callable(sal) else (sal or 0) for v in V]; O = [oc(v) for v in V] if oc else None
        n3 = m.to_3x3().inverted_safe().transposed(); ters = m.to_3x3().determinant() < 0
        s.parca.append(dict(V=[m @ v for v in V], F=[tuple(reversed(f)) if ters else tuple(f) for f in F], C=C, d=d, S=S, boya=boya, N=[(n3 @ Vector(n)).normalized() for n in N] if N else None, aci=aci, O=O)); return s
    def it(s, m): s.yigin.append(s.yigin[-1] @ m); return s
    def cek(s): s.yigin.pop(); return s
    def bm(s, b, r, **k):
        b.verts.index_update(); s.ekle([v.co.copy() for v in b.verts], [[v.index for v in f.verts] for f in b.faces], r, **k); b.free(); return s
    def kut(s, w, h, dd, r, bev=None, bol=1.2, seg=1, **k):
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
        for v in b.verts: v.co = Vector((v.co.x * w, v.co.y * h, v.co.z * dd))
        for ek, L in enumerate((w, h, dd)):
            n = min(12, int(L / bol))
            for i in range(1, n + 1):
                c = Vector((0, 0, 0)); c[ek] = -L / 2 + L * i / (n + 1); no = Vector((0, 0, 0)); no[ek] = 1
                bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=c, plane_no=no)
        bev = min(w, h, dd) * 0.12 if bev is None else bev
        if bev > 0.004:
            b.normal_update(); E = [e for e in b.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.7]
            bmesh.ops.bevel(b, geom=E, offset=min(bev, 0.12), segments=seg, affect='EDGES', profile=0.5)
        return s.bm(b, r, m=yerm(k), **k)
    def tor2(s, pr, r, n=16, dil=None, tl=2 * pi, t0=0, **k):  # y ekseni çevresinde döndürme
        V, F = [], []; kap = abs(tl - 2 * pi) < 1e-6; nn = n if kap else n + 1
        for (rr, yy) in pr:
            for i in range(nn):
                a = t0 + tl * i / n; q = rr * (dil(a, yy) if dil else 1); V.append((sin(a) * q, yy, cos(a) * q))
        for j in range(len(pr) - 1):
            for i in range(n):
                a, c = j * nn + i, j * nn + (i + 1) % nn; f = (a, c, c + nn, a + nn)
                if pr[j][0] < 1e-5: f = (a, c + nn, a + nn)
                elif pr[j + 1][0] < 1e-5: f = (a, c, a + nn)
                F.append(f)
        return s.ekle(V, F, r, m=yerm(k), **k)
    def sil(s, rt, rb, h, r, n=12, bev=0.0, **k):  # merkezli silindir
        e = min(bev, rt * .5, rb * .5) if bev else 0; H = h / 2
        pr = [(0, -H), (max(rb, 1e-4), -H), (max(rt, 1e-4), H), (0, H)] if not e else [(0, -H), (rb - e, -H), (rb, -H + e), (rt, H - e), (rt - e, H), (0, H)]
        return s.tor2(pr, r, n, **k)
    def kur(s, rr, r, n=12, h=8, **k): return s.tor2([(0 if j in (0, h) else rr * sin(pi * j / h), -rr * cos(pi * j / h)) for j in range(h + 1)], r, n, **k)
    def tor(s, R, rr, r, n=20, a=6, tl=2 * pi, **k):  # y ekseni çevresinde halka
        V, F = [], []; kap = abs(tl - 2 * pi) < 1e-6; nn = n if kap else n + 1
        for i in range(nn):
            t = tl * i / n
            for j in range(a): q = 2 * pi * j / a; V.append((cos(t) * (R + rr * cos(q)), rr * sin(q), sin(t) * (R + rr * cos(q))))
        for i in range(n):
            for j in range(a): i2 = (i + 1) % nn; F.append((i * a + j, i * a + (j + 1) % a, i2 * a + (j + 1) % a, i2 * a + j))
        return s.ekle(V, F, r, m=yerm(k), **k)
    def boru(s, L, R, r, n=6, **k):  # nokta dizisi boyunca boru
        L = [Vector(p) for p in L]; R = R if isinstance(R, (list, tuple)) else [R] * len(L); V, F = [], []; ek = None
        for i, p in enumerate(L):
            t = (L[min(i + 1, len(L) - 1)] - L[max(i - 1, 0)]).normalized()
            if ek is None: ek = t.orthogonal().normalized()
            ek = (ek - t * ek.dot(t)).normalized(); e2 = t.cross(ek)
            for j in range(n): q = 2 * pi * j / n; V.append(p + (ek * cos(q) + e2 * sin(q)) * R[i])
        for i in range(len(L) - 1):
            for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
        F += [tuple(range(n))[::-1], tuple((len(L) - 1) * n + j for j in range(n))]
        return s.ekle(V, F, r, **k)
    def cubuk(s, a, b, r1, r, r2=None, n=5, **k): return s.boru([a, b], [r1, r1 if r2 is None else r2], r, n, **k)
    def pano(s, poly, kal, r, bev=0.0, **k):  # xy düzleminde çokgen, z'de kalınlık (içbükey olabilir)
        A = sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly)))
        if A < 0: poly = poly[::-1]
        b = bmesh.new(); on = [b.verts.new((x, y, kal / 2)) for x, y in poly]; ar = [b.verts.new((x, y, -kal / 2)) for x, y in poly]; n = len(poly)
        b.faces.new(on); b.faces.new(ar[::-1])
        for i in range(n): b.faces.new((on[(i + 1) % n], on[i], ar[i], ar[(i + 1) % n]))
        b.normal_update()
        if bev: bmesh.ops.bevel(b, geom=[e for e in b.edges if e.calc_face_angle(0) > 0.7], offset=bev, segments=1, affect='EDGES')
        bmesh.ops.triangulate(b, faces=[f for f in b.faces if len(f.verts) > 4])
        return s.bm(b, r, m=yerm(k), **k)
    def izgara(s, f, nu, nv, r, **k):  # f(u,v) -> nokta
        V = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; q = nu + 1
        return s.ekle(V, [(j * q + i, j * q + i + 1, (j + 1) * q + i + 1, (j + 1) * q + i) for j in range(nv) for i in range(nu)], r, **k)
    def loft(s, H, r, **k):  # aynı sayıda noktalı kesitler dizisi
        n = len(H[0]); V = [p for h in H for p in h]
        return s.ekle(V, [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(H) - 1) for j in range(n - 1)], r, **k)

def kemer(w, ys, yuk, n=7):  # sivri kemer: sağ üzengiden sola noktalar (yuk >= w/2)
    yuk = max(yuk, w / 2 + 1e-4); e = (yuk * yuk - (w / 2) ** 2) / w; R = w / 2 + e; t1 = math.acos(min(1, e / R))
    sag = [(R * cos(t1 * i / n) - e, ys + R * sin(t1 * i / n)) for i in range(n + 1)]
    return sag + [(-x, y) for x, y in sag[-2::-1]]
def kemerli(W, H, w, ys, yuk, n=7): return [(-W / 2, 0), (-W / 2, H), (W / 2, H), (W / 2, 0), (w / 2, 0)] + kemer(w, ys, yuk, n) + [(-w / 2, 0)]
def nis(w, ys, yuk, n=7): return [(w / 2, 0)] + kemer(w, ys, yuk, n) + [(-w / 2, 0)]
def hilal(M, r, x=0, y=0, z=0, renk='altin', ry=0):
    A = [(r * cos(t), r * sin(t)) for t in [pi / 2 + .6 + (2 * pi - 1.2) * i / 18 for i in range(19)]]
    c = r * .28; x1, y1 = A[-1]; R2 = hypot(x1, y1 - c); t0 = atan2(y1 - c, x1); t1 = pi - t0
    B = [(R2 * cos(t), c + R2 * sin(t)) for t in [t0 + (t1 - 2 * pi - t0) * i / 14 for i in range(1, 14)]]
    M.pano(A + B, r * .22, renk, x=x, y=y, z=z, ry=ry)
def alem(M, x, y, z, k=1.0, ay=True):
    M.tor2([(0, 0), (.10, 0), (.05, .08), (.13, .2), (.05, .33), (.035, .4), (.085, .5), (.03, .6), (.02, .72), (0, .74)], 'altin', 8, x=x, y=y, z=z, sx=k)
    if ay: hilal(M, .17 * k, x, y + .9 * k, z)
def pencere(M, w, h, x, y, z, ry=0, cerc='kahve', cam='lacivert', kem=True, kepenk=None, der=.08):
    M.it(MT(x, y, z, ry=ry)); yk = w * .62 if kem else 0; c = w * .16
    M.pano(nis(w, h - yk, yk, 4) if kem else [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], .03, cam, d=13)
    if kem: M.pano(kemerli(w + 2 * c, h + c, w, h - yk, yk, 4), der, cerc, z=der / 2)
    else:
        for sx in (-1, 1): M.kut(c, h + c, der, cerc, x=sx * (w / 2 + c / 2), y=h / 2, z=der / 2, bev=.012)
        M.kut(w + 2 * c, c, der, cerc, y=h + c / 2, z=der / 2, bev=.012)
    M.kut(w + 3 * c, c * .8, der * 2.1, cerc, y=-c * .4, z=der, bev=.015)
    if kepenk is not None:
        for sx in (-1, 1): M.kut(w * .46, h * .94, .04, kepenk, x=sx * (w * .5 + c + w * .23), y=h / 2, z=.05, ry=-sx * .22, bev=.012)
    M.cek()
def kirma_dam(M, w, dd, h, y, r='kiremit', tw=.42, sira=7, x=0, z=0, tepe=.04):
    # kırma dam: her yüzde üst üste binen kiremit sıraları
    A, B = w / 2, dd / 2; R0 = rgb(r); rn = random.Random(int(w * 97 + dd)); mah, mahz = max(0, A - B), max(0, B - A)
    for (nx, nz) in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        en, der, mm, md = (A, B, mah, mahz) if nz else (B, A, mahz, mah); n = max(4, round(en * 2 / tw)); V, F, C = [], [], []
        for j in range(sira):
            ton = [.84 + .28 * rn.random() for _ in range(2 * n + 1)]
            for alt in (0, 1):
                t = (j + alt) / sira; kal = .085 if alt == 0 else .012; hw = en + (mm + tepe - en) * t; dk = der + (md + tepe - der) * t
                for i in range(2 * n + 1):
                    u = -1 + i / n; ka = kal + (.05 if i % 2 else 0); V.append((u * hw, y + h * t + ka, dk + ka * .5)); C.append(tuple(c * ton[i] * (1 if alt == 0 else .8) for c in R0))
        q = 2 * n + 1
        for j in range(sira):
            for i in range(2 * n):
                a = 2 * j * q + i; F.append((a, a + 1, a + q + 1, a + q))
                if j: c = (2 * j - 1) * q + i; F.append((c, c + 1, a + 1, a))
        it = iter(C); M.ekle(V, F, lambda v: next(it), m=MT(x, 0, z, ry=atan2(nx, nz)), aci=25)
    mr = kar(r, 0x3a1a10, .25)
    for sx in (-1, 1):
        for sz in (-1, 1): M.boru([(x + sx * A, y + .06, z + sz * B), (x + sx * (mah + .02), y + h + .06, z + sz * (mahz + .02))], .075, mr, 5)
    if mah > .05: M.boru([(x - mah, y + h + .07, z), (x + mah, y + h + .07, z)], .09, mr, 6)
    if mahz > .05: M.boru([(x, y + h + .07, z - mahz), (x, y + h + .07, z + mahz)], .09, mr, 6)
def kulah(M, rr, h, y, r='kiremit', n=16, sira=8, x=0, z=0):  # sivri külah: kiremit sıralı, hafif içbükey
    pr = []; R0 = rgb(r); rn = random.Random(5)
    for j in range(sira):
        for t, e in ((j / sira, .06), ((j + 1) / sira, .0)): pr.append((max(.015, rr * ((1 - t) ** 1.18) + e * (1 - t * .6)), y + h * t))
    M.tor2([(0, y + .02)] + pr + [(0, y + h + .01)], lambda v: tuple(c * (.82 + .3 * rn.random()) for c in R0), n, x=x, z=z, aci=22)
def kubbe(M, rr, x, y, z, r='kursun', n=32, dilim=16, bas=1.06):
    R0 = rgb(r); pr = [(rr * 1.05, 0), (rr * 1.05, .06), (rr, .08)] + [(rr * cos(pi / 2 * t) ** .92, .08 + rr * bas * sin(pi / 2 * t) * (1 + .06 * t ** 4)) for t in [i / 9 for i in range(1, 9)]] + [(0, .08 + rr * bas * 1.06)]
    M.tor2(pr, lambda v: tuple(c * (.86 + .2 * max(0, v.y / rr) + .05 * noise.noise(v * 3)) for c in R0), n, x=x, y=y, z=z, dil=lambda a, yy: 1 + (.028 * abs(cos(a * dilim / 2)) ** 6 if yy > .07 else 0), aci=50)
    alem(M, x, y + rr * bas * 1.06 + .05, z, max(.7, rr * .5))
def dis_(M, x0, x1, y, z, r, d=9, sik=.62, en=.36, yuk=.44, kal=.32, eks=0):  # mazgal dişleri, sivri başlı
    n = max(2, round(abs(x1 - x0) / sik))
    for i in range(n + 1):
        t = x0 + (x1 - x0) * i / n; a = dict(x=z, z=t) if eks else dict(x=t, z=z); w, dd = (kal, en) if eks else (en, kal)
        M.kut(w, yuk, dd, r, y=y + yuk / 2, d=d, bev=.03, **a); M.sil(.02, w * .7, .16, r, 4, y=y + yuk + .075, t0=pi / 4, aci=10, sz=dd / w, **a)

# ---------------------------------------------------------------- Blender nesnesi, köşe gölgesi (AO), dışa aktarma
def kur_nesne(M):
    V, F, C, D, S, O, NN, ada = [], [], [], [], [], [], [], []
    for no, p in enumerate(M.parca):
        o = len(V); V += p['V']; ada += [no] * len(p['V']); S += p['S']; C += p['C']; O += p['O'] or [-1.0] * len(p['V']); NN += p['N'] or [None] * len(p['V'])
        for f in p['F']: F.append(tuple(i + o for i in f)); D.append((p['d'], p['boya'], p['aci']))
    me = bpy.data.meshes.new(M.ad); me.from_pydata([(v.x, -v.z, v.y) for v in V], [], F); me.update()
    b = bmesh.new(); b.from_mesh(me); b.faces.ensure_lookup_table(); lay = b.faces.layers.int.new('yuz')
    for i, f in enumerate(b.faces): f[lay] = i; f.smooth = True
    bmesh.ops.delete(b, geom=[f for f in b.faces if f.calc_area() < 1e-9], context='FACES_ONLY')
    for e in b.edges:
        if len(e.link_faces) == 2: e.smooth = e.calc_face_angle(0) < math.radians(D[e.link_faces[0][lay]][2])
    bmesh.ops.triangulate(b, faces=b.faces[:]); b.to_mesh(me); b.free()
    if any(n is not None for n in NN):
        cn = [tuple(l.vector) for l in me.corner_normals]
        me.normals_split_custom_set([(NN[l.vertex_index].x, -NN[l.vertex_index].z, NN[l.vertex_index].y) if NN[l.vertex_index] is not None else cn[i] for i, l in enumerate(me.loops)])
    ob = bpy.data.objects.new(M.ad, me); bpy.context.scene.collection.objects.link(ob)
    return ob, me, V, C, S, O, D, ada
YON = []
for i in range(48):
    u = (i + .5) / 48; t = i * 2.39996; q = sqrt(u); YON.append(Vector((q * cos(t), q * sin(t), sqrt(1 - u))))
def golge(M, me):
    bv = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(f.vertices) for f in me.polygons]); on = {}; out = []; N = me.corner_normals
    for i, l in enumerate(me.loops):
        n = N[i].vector.copy(); key = (l.vertex_index, round(n.x, 1), round(n.y, 1), round(n.z, 1)); a = on.get(key)
        if a is None:
            p = me.vertices[l.vertex_index].co + n * .025; e1 = n.orthogonal().normalized(); e2 = n.cross(e1); top = 0
            for q in YON:
                dv = e1 * q.x + e2 * q.y + n * q.z; h = bv.ray_cast(p, dv, M.ao); mes = h[3] if h[0] is not None else None
                if M.zemin and dv.z < -.02:
                    t = max(0, -p.z / dv.z)
                    if t < M.ao and (mes is None or t < mes): mes = t
                if mes is not None: top += 1 - mes / M.ao
            a = on[key] = min(1, top / len(YON) * 1.25 * M.aoG)
        out.append(a)
    return out
def aktar(M):
    ob, me, V, C, S, O, D, ada = kur_nesne(M); ao = golge(M, me) if not M.yaprak else [0] * len(me.loops)
    yuz = [a.value for a in me.attributes['yuz'].data]; N = me.corner_normals; yum = {}
    kk = lambda vi: (ada[vi], round(V[vi].x, 3), round(V[vi].y, 3), round(V[vi].z, 3))
    for f in me.polygons:  # kontur için yumuşak normal: aynı yerdeki farklı yüzlerin ortalaması
        for vi in f.vertices: yum.setdefault(kk(vi), {}).setdefault((round(f.normal.x, 1), round(f.normal.y, 1), round(f.normal.z, 1)), f.normal.copy())
    ys = {k: sum(d.values(), Vector((0, 0, 0))) for k, d in yum.items()}; ys = {k: v.normalized() if v.length > 1e-4 else Vector((0, 0, 1)) for k, v in ys.items()}
    lo = Vector([min(v[i] for v in V) for i in range(3)]); hi = Vector([max(v[i] for v in V) for i in range(3)]); mer = (lo + hi) / 2; ol = max(hi - lo) / 2 + 1e-4
    ind, idx, pos, nor, yn, ren, des, vc = {}, [], [], [], [], [], [], []
    b8 = lambda x: max(0, min(255, round(x * 255))); i8 = lambda n: tuple(max(-127, min(127, round(c * 127))) for c in (n.x, n.z, -n.y))
    for f in me.polygons:
        dd, boya, _ = D[yuz[f.index]]
        for li in f.loop_indices:
            vi = me.loops[li].vertex_index; v = V[vi]; oc = O[vi] if O[vi] >= 0 else ao[li]; c = C[vi]
            vc += [max(0, min(1, q * (1 - .7 * oc))) for q in (kar(c, 'kirmizi', .8) if boya else c)] + [1]
            k = (tuple(round((v[i] - mer[i]) / ol * 32767) for i in range(3)), i8(N[li].vector), tuple(b8(q) for q in c), (dd, b8(oc), b8(S[vi]), boya)); j = ind.get(k)
            if j is None: j = ind[k] = len(pos); pos.append(k[0]); nor.append(k[1]); ren.append(k[2]); des.append(k[3]); yn.append(i8(ys[kk(vi)]))
            idx.append(j)
    ca = me.color_attributes.new('Renk', 'BYTE_COLOR', 'CORNER'); ca.data.foreach_set('color_srgb', vc)
    n = len(pos); assert n < 65536, M.ad
    veri = b''.join((struct.pack('<%dh' % (4 * n), *[q for p in pos for q in (*p, 0)]), struct.pack('<%db' % (4 * n), *[q for p in nor for q in (*p, 0)]), struct.pack('<%db' % (4 * n), *[q for p in yn for q in (*p, 0)]),
        struct.pack('<%dB' % (4 * n), *[q for p in ren for q in (*p, 255)]), struct.pack('<%dB' % (4 * n), *[q for p in des for q in p]), struct.pack('<%dH' % len(idx), *idx)))
    if len(veri) % 4: veri += b'\0\0'
    m = bpy.data.materials.get('Boya')
    if not m:
        m = bpy.data.materials.new('Boya'); m.use_nodes = True; nt = m.node_tree; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Renk'; bs = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED')
        nt.links.new(a.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .8
    me.materials.append(m)
    return ob, dict(ad=M.ad, n=n, i=len(idx), m=[round(q, 5) for q in mer], o=round(ol, 6)), veri
