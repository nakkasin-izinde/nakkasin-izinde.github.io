# blender -b --factory-startup -P kur.py -- <cikti.bin> <cikti.blend> <onizleme.png>
import sys, os, json, struct, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.world = bpy.data.worlds.new('Gok')
from arac import *
import doga, yapi
cik, blend, png = sys.argv[sys.argv.index('--') + 1:][:3]; bas, govde, t0 = [], [], time.time(); of = 0; obs = []
for M in HEPSI:
    ob, h, v = aktar(M); h['b'] = of; of += len(v); bas.append(h); govde.append(v); obs.append(ob); print('%-12s ucgen %6d nokta %6d' % (M.ad, h['i'] // 3, h['n']), flush=True)
j = json.dumps(bas, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(cik, 'wb').write(struct.pack('<I', len(j)) + j + b''.join(govde)); print('toplam KB', (of + len(j)) // 1024, 'sure', round(time.time() - t0, 1))
# sergi düzeni ve önizleme
x = 0; z = 0; sat = 0
for ob in obs:
    d = ob.dimensions
    if x + d.x > 62: x = 0; z += sat + 2.5; sat = 0
    c = [sum(q[i] for q in ob.bound_box) / 8 for i in range(3)]; ob.location = (x + d.x / 2 - c[0], z + d.y / 2 - c[1], 0); x += d.x + 1.8; sat = max(sat, d.y)
sc = bpy.context.scene; w = sc.world; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (.75, .72, .62, 1)
me = bpy.data.meshes.new('yer'); me.from_pydata([(-20, -20, 0), (90, -20, 0), (90, z + 60, 0), (-20, z + 60, 0)], [], [(0, 1, 2, 3)]); yer = bpy.data.objects.new('yer', me); sc.collection.objects.link(yer)
g = bpy.data.materials.new('yer'); g.use_nodes = True; next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.32, .4, .2, 1); me.materials.append(g)
s = bpy.data.lights.new('gunes', 'SUN'); s.energy = 3.2; s.angle = .03; so = bpy.data.objects.new('gunes', s); so.rotation_euler = (.75, .15, -.6); sc.collection.objects.link(so)
k = bpy.data.cameras.new('k'); k.type = 'ORTHO'; k.ortho_scale = 68; ko = bpy.data.objects.new('k', k); sc.collection.objects.link(ko); hed = Vector((31, z / 2 + 4, 3)); ko.location = hed + Vector((0, -60, 48)); ko.rotation_euler = (hed - ko.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = ko
bpy.ops.wm.save_as_mainfile(filepath=blend)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x, sc.render.resolution_y = 1900, 1350; sc.render.filepath = png
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('gpu yok', e)
bpy.ops.render.render(write_still=True)
