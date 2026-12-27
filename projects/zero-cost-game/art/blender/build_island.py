"""螢火小島：用 Blender 程式化建出整座島，匯出 glTF（.glb）給 Godot。

跑法（不用開 Blender 視窗）：
  blender -b -P projects/zero-cost-game/art/blender/build_island.py -- projects/zero-cost-game/game/assets/models/island.glb

- 地形、懸崖、碼頭、路燈、樹全部由這支程式產生，改數字重跑就換一座島（SEED 換種子）。
- 材質貼圖用 Poly Haven（CC0）：草地岩石、懸崖岩壁、舊木板，路徑在 TEX。
- 物件名稱結尾 -col：Godot 匯入時自動長出碰撞（地面、碼頭、樹幹、燈柱都踩得到、撞得到）。
- 同時存 art/blender/island.blend（Quan 或彩圖師可以直接用 Blender 打開手修），
  以及 island.json（碼頭位置、路燈、樹的座標，Godot 讀它來放螢火蟲與規劃自動駕駛路線）。
"""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector, noise

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else os.path.abspath('island.glb')
HERE = os.path.dirname(os.path.abspath(__file__))
PH = os.path.normpath(os.path.join(HERE, '..', '..', 'game', 'assets', 'polyhaven'))
TEX = {
    'grass': ('aerial_grass_rock', 0.22),   # (資料夾, 每公尺重複次數)
    'cliff': ('rock_face_03', 0.35),
    'wood': ('weathered_brown_planks', 0.6),
}
SEED = 7
R = 11.0          # 島半徑（公尺）
random.seed(SEED)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def pbr(name, folder, base_tint=(1, 1, 1, 1)):
    """建一個 PBR 材質：顏色、法線（OpenGL）、粗糙度三張貼圖。"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']

    def img(kind, colorspace):
        path = os.path.join(PH, folder, f'{folder}_{kind}_1k.jpg')
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = bpy.data.images.load(path)
        n.image.colorspace_settings.name = colorspace
        return n

    diff = img('diff', 'sRGB')
    if base_tint != (1, 1, 1, 1):
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        mix.inputs[7].default_value = base_tint
        nt.links.new(diff.outputs['Color'], mix.inputs[6])
        nt.links.new(mix.outputs[2], bsdf.inputs['Base Color'])
    else:
        nt.links.new(diff.outputs['Color'], bsdf.inputs['Base Color'])
    rough = img('rough', 'Non-Color')
    nt.links.new(rough.outputs['Color'], bsdf.inputs['Roughness'])
    nor = img('nor_gl', 'Non-Color')
    nmap = nt.nodes.new('ShaderNodeNormalMap')
    nt.links.new(nor.outputs['Color'], nmap.inputs['Color'])
    nt.links.new(nmap.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def flat(name, rgb, emission=None, strength=0.0, rough=0.6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    if emission:
        b.inputs['Emission Color'].default_value = (*emission, 1)
        b.inputs['Emission Strength'].default_value = strength
    return m


MAT = {k: pbr(k, v[0]) for k, v in TEX.items()}
MAT['leaf'] = flat('leaf', (0.16, 0.36, 0.14), rough=0.8)
MAT['leaf2'] = flat('leaf2', (0.24, 0.44, 0.16), rough=0.8)
MAT['bark'] = flat('bark', (0.24, 0.16, 0.10), rough=0.9)
MAT['iron'] = flat('iron', (0.06, 0.06, 0.07), rough=0.4)
MAT['glow'] = flat('lamp_glow', (1.0, 0.75, 0.4), emission=(1.0, 0.62, 0.25), strength=6.0)


def height(x, y):
    """地表高度：中間微微隆起的小丘＋柔和起伏，邊緣收到 0。"""
    d = math.hypot(x, y) / R
    hill = 1.6 * math.exp(-((x + 2.5) ** 2 + (y - 2.0) ** 2) / 18.0)
    rolling = 0.35 * noise.noise(Vector((x * 0.18, y * 0.18, SEED)))
    edge = max(0.0, 1.0 - d ** 6)
    return (hill + rolling) * edge


def edge_radius(a):
    """海岸線：圓形加一點不規則。"""
    return R * (1.0 + 0.08 * noise.noise(Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, SEED + 3))))


def obj_from_bmesh(name, bm, mat_list):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    for m in mat_list:
        me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = True
    return ob


# ---- 地面（草地）：極座標網格，UV 用平面投影 ----
RINGS, SEGS = 28, 96
bm = bmesh.new()
uv = bm.loops.layers.uv.new('UVMap')
verts = []
center = bm.verts.new((0, 0, height(0, 0)))
for i in range(1, RINGS + 1):
    ring = []
    for j in range(SEGS):
        a = 2 * math.pi * j / SEGS
        r = edge_radius(a) * i / RINGS
        x, y = r * math.cos(a), r * math.sin(a)
        ring.append(bm.verts.new((x, y, height(x, y))))
    verts.append(ring)
for j in range(SEGS):
    bm.faces.new((center, verts[0][j], verts[0][(j + 1) % SEGS]))
for i in range(RINGS - 1):
    for j in range(SEGS):
        a, b = verts[i][j], verts[i][(j + 1) % SEGS]
        c, d = verts[i + 1][(j + 1) % SEGS], verts[i + 1][j]
        bm.faces.new((a, d, c, b))
s = TEX['grass'][1]
for f in bm.faces:
    for loop in f.loops:
        co = loop.vert.co
        loop[uv].uv = (co.x * s, co.y * s)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
ground = obj_from_bmesh('Ground-col', bm, [MAT['grass']])

# ---- 懸崖（島的下半部，往下收成倒圓錐，浮在海面上）----
bm = bmesh.new()
uv = bm.loops.layers.uv.new('UVMap')
LAY = 9
rows = []
for k in range(LAY + 1):
    t = k / LAY
    row = []
    for j in range(SEGS):
        a = 2 * math.pi * j / SEGS
        shrink = 1.0 - 0.85 * t ** 1.4
        jag = 1.0 + 0.10 * noise.noise(Vector((math.cos(a) * 2.5, math.sin(a) * 2.5, t * 3 + SEED)))
        r = edge_radius(a) * shrink * jag
        row.append(bm.verts.new((r * math.cos(a), r * math.sin(a), -t * 7.5)))
    rows.append(row)
tip = bm.verts.new((0, 0, -8.6))
for k in range(LAY):
    for j in range(SEGS):
        a, b = rows[k][j], rows[k][(j + 1) % SEGS]
        c, d = rows[k + 1][(j + 1) % SEGS], rows[k + 1][j]
        bm.faces.new((a, b, c, d))
for j in range(SEGS):
    bm.faces.new((rows[LAY][(j + 1) % SEGS], rows[LAY][j], tip))
s = TEX['cliff'][1]
for f in bm.faces:
    for loop in f.loops:
        co = loop.vert.co
        loop[uv].uv = (math.atan2(co.y, co.x) / (2 * math.pi) * 2 * math.pi * R * s, co.z * s)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
cliff = obj_from_bmesh('Cliff', bm, [MAT['cliff']])
# 法線朝外（recalc 對開口網格可能翻面，這裡確認一次）
me = cliff.data
if sum((p.center.normalized().dot(p.normal)) for p in me.polygons) < 0:
    for p in me.polygons:
        p.flip()


def box(name, size, loc, mat, rot_z=0.0, uv_scale=1.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    uvl = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        n = f.normal
        for loop in f.loops:
            c = loop.vert.co
            if abs(n.z) > 0.5:
                loop[uvl].uv = (c.x * uv_scale, c.y * uv_scale)
            elif abs(n.x) > 0.5:
                loop[uvl].uv = (c.y * uv_scale, c.z * uv_scale)
            else:
                loop[uvl].uv = (c.x * uv_scale, c.z * uv_scale)
    ob = obj_from_bmesh(name, bm, [mat])
    for p in ob.data.polygons:
        p.use_smooth = False
    ob.location = loc
    ob.rotation_euler = (0, 0, rot_z)
    return ob


# ---- 碼頭：從東南岸伸進海裡 ----
pier_angle = math.radians(-35)
dirv = Vector((math.cos(pier_angle), math.sin(pier_angle), 0))
side = Vector((-dirv.y, dirv.x, 0))
PIER_START = edge_radius(pier_angle) - 2.2  # 碼頭頭兩公尺壓在岸上，島和碼頭之間不留縫
start = dirv * PIER_START
PLANKS, PLANK_W, PIER_W = 26, 0.42, 2.4
deck_z = 0.12
for i in range(PLANKS):
    p = start + dirv * (i * (PLANK_W + 0.04))
    box(f'Plank{i:02d}-col', (PLANK_W, PIER_W, 0.09), (p.x, p.y, deck_z - 0.045 + random.uniform(-0.01, 0.01)), MAT['wood'],
        rot_z=pier_angle + random.uniform(-0.015, 0.015), uv_scale=TEX['wood'][1])
pier_len = PLANKS * (PLANK_W + 0.04)
# 碼頭與岸之間的實心底座：從碼頭頭到岸邊外 1 公尺，填滿甲板底下，走過去不會卡進縫裡
base_len = edge_radius(pier_angle) + 1.0 - PIER_START
mid = start + dirv * (base_len / 2)
box('PierBase-col', (base_len, PIER_W, 1.6), (mid.x, mid.y, deck_z - 0.09 - 0.8), MAT['cliff'], rot_z=pier_angle, uv_scale=TEX['cliff'][1])
for i in range(0, PLANKS + 1, 5):
    for sgn in (-1, 1):
        p = start + dirv * (i * (PLANK_W + 0.04)) + side * (sgn * (PIER_W / 2 - 0.12))
        box(f'Post{i:02d}{"L" if sgn < 0 else "R"}-col', (0.22, 0.22, 2.6), (p.x, p.y, -1.15), MAT['wood'], uv_scale=TEX['wood'][1])

# ---- 路燈（碼頭兩側＋島上小路），燈罩自發光，Godot 那邊再補實際光源 ----
lamps = []


def lamp(name, pos):
    base_z = pos.z
    box(f'{name}Pole-col', (0.12, 0.12, 2.3), (pos.x, pos.y, base_z + 1.15), MAT['iron'])
    box(f'{name}Arm', (0.5, 0.06, 0.06), (pos.x + 0.2, pos.y, base_z + 2.28), MAT['iron'])
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.17)
    globe = obj_from_bmesh(f'{name}Globe', bm, [MAT['glow']])
    globe.location = (pos.x + 0.42, pos.y, base_z + 2.12)
    lamps.append(tuple(globe.location))


for i in (6, 16, 25):
    p = start + dirv * (i * (PLANK_W + 0.04)) + side * (PIER_W / 2 + 0.15)
    lamp(f'PierLamp{i}', Vector((p.x, p.y, deck_z)))
for k, a in enumerate((100, 160, 220, 300)):
    rr = R * 0.55
    x, y = rr * math.cos(math.radians(a)), rr * math.sin(math.radians(a))
    lamp(f'PathLamp{k}', Vector((x, y, height(x, y))))


# ---- 樹：樹幹＋三團葉子，每棵大小、角度都不同 ----
def tree(i, x, y):
    z = height(x, y)
    h = random.uniform(2.4, 3.6)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=0.24, radius2=0.12, depth=h)
    trunk = obj_from_bmesh(f'Tree{i}Trunk-col', bm, [MAT['bark']])
    trunk.location = (x, y, z + h / 2)
    for k in range(3):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=random.uniform(0.9, 1.4))
        for v in bm.verts:
            v.co += v.co.normalized() * 0.18 * noise.noise(v.co * 2.0 + Vector((i, k, SEED)))
        leaf = obj_from_bmesh(f'Tree{i}Leaf{k}', bm, [MAT['leaf' if k % 2 == 0 else 'leaf2']])
        leaf.location = (x + random.uniform(-0.6, 0.6), y + random.uniform(-0.6, 0.6), z + h + random.uniform(-0.3, 0.6))
        leaf.scale = (1, 1, random.uniform(0.75, 0.95))


spots = []
while len(spots) < 9:
    a = random.uniform(0, 2 * math.pi)
    rr = random.uniform(2.5, R - 2.0)
    x, y = rr * math.cos(a), rr * math.sin(a)
    if abs(((math.degrees(a) - math.degrees(pier_angle)) + 180) % 360 - 180) < 25:
        continue  # 碼頭入口不種樹
    if all(math.hypot(x - sx, y - sy) > 3.0 for sx, sy in spots):
        spots.append((x, y))
for i, (x, y) in enumerate(spots):
    tree(i, x, y)

# ---- 岩石點綴 ----
for i in range(14):
    a = random.uniform(0, 2 * math.pi)
    rr = random.uniform(R * 0.7, R * 0.98)
    x, y = rr * math.cos(a), rr * math.sin(a)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=random.uniform(0.25, 0.6))
    for v in bm.verts:
        v.co += v.co.normalized() * 0.2 * noise.noise(v.co * 3 + Vector((i, 0, SEED)))
    uvl = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for loop in f.loops:
            loop[uvl].uv = (loop.vert.co.x + loop.vert.co.z, loop.vert.co.y + loop.vert.co.z)
    rock = obj_from_bmesh(f'Rock{i:02d}', bm, [MAT['cliff']])  # 小石頭只裝飾、不擋路（擋路會讓角色卡在石頭和地面的夾縫）
    rock.location = (x, y, height(x, y) + 0.05)
    rock.scale = (1, 1, random.uniform(0.5, 0.8))

# 寫出版面資料（座標已換成 Godot 的 y 朝上：x, z, -y），Godot 用來放碼頭上的螢火蟲、規劃自動駕駛路線
import json
to_godot = lambda v: [round(v[0], 3), round(v[2], 3), round(-v[1], 3)]
layout = {
    'radius': R,
    'pier': {'start': PIER_START, 'length': round(pier_len, 3), 'width': PIER_W, 'deck_y': deck_z,
             'dir': [round(dirv.x, 4), 0.0, round(-dirv.y, 4)]},
    'shore_at_pier': round(edge_radius(pier_angle), 3),
    'lamps': [to_godot(l) for l in lamps],
    'trees': [to_godot((x, y, height(x, y))) for x, y in spots],
}
with open(os.path.splitext(OUT)[0] + '.json', 'w', encoding='utf-8') as f:
    json.dump(layout, f, ensure_ascii=False, indent=1)

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'island.blend'))  # 原始檔留在 art/，不放進 Godot 專案（Godot 會想用 Blender 匯入）
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_extras=True, export_yup=True, export_apply=True)
tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')
print(f'ISLAND_OK {OUT} 物件 {len(bpy.data.objects)}、面 {tris}、路燈 {len(lamps)}、樹 {len(spots)}')
