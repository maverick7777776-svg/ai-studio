"""下載萬錨莊園 3D 世界用的 Poly Haven 素材（全部 CC0）到 dashboard/world/assets/。
用法：python3 tools/world/fetch-assets.py   已下載的檔案會略過。"""
import json, os, sys, urllib.request

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'dashboard', 'world', 'assets')
TEX = {  # 材質：漫射＋法線＋ARM（AO/粗糙/金屬）
  'japanese_stone_wall': '2k', 'grey_roof_tiles': '1k', 'thatch_roof_angled': '1k', 'hinoki_planks': '1k',
  'japanese_cedar_planks': '1k', 'dark_wooden_planks': '1k', 'tatami_mat': '1k', 'marble_01': '1k',
  'granite_tile': '1k', 'leafy_grass': '1k', 'gravel_floor': '1k', 'rock_face': '1k', 'coast_sand_01': '1k',
  'herringbone_pavement': '1k', 'plastered_wall': '1k', 'bamboo_wall': '1k',
}
MODELS = ['pine_tree_01', 'fir_tree_01', 'island_tree_01', 'island_tree_02', 'shrub_01', 'shrub_02', 'shrub_04',
  'rock_moss_set_01', 'boulder_01', 'coastal_cliff_01', 'wooden_lantern_01', 'street_lamp_02', 'stone_fire_pit',
  'Sofa_01', 'sofa_03', 'ArmChair_01', 'modern_arm_chair_01', 'dining_table', 'dining_chair_02', 'Chandelier_02',
  'chinese_tea_table', 'chinese_armchair', 'chinese_screen_panels', 'chinese_cabinet', 'metal_office_desk',
  'desk_lamp_arm_01', 'potted_plant_02', 'potted_plant_04', 'modern_coffee_table_01', 'outdoor_table_chair_set_01',
  'tea_set_01', 'wooden_bookshelf_worn', 'vintage_grandfather_clock_01', 'brass_vase_01', 'classic_laptop',
  'Television_01', 'modular_wooden_pier', 'ship_pinnace', 'seadogs_compass', 'book_encyclopedia_set_01']
HDRI = {'sky_day': ('kloofendal_48d_partly_cloudy_puresky', '2k'), 'sky_dusk': ('belfast_sunset_puresky', '2k'),
        'sky_night': ('kloppenheim_02_puresky', '2k')}

def get(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    req = urllib.request.Request(url, headers={'User-Agent': 'ai-studio-world/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r, open(path, 'wb') as f: f.write(r.read())

def files(i):
    req = urllib.request.Request(f'https://api.polyhaven.com/files/{i}', headers={'User-Agent': 'ai-studio-world/1.0'})
    return json.load(urllib.request.urlopen(req, timeout=60))

def main():
    only = set(sys.argv[1:])
    for t, res in TEX.items():
        if only and t not in only: continue
        f = files(t)
        for key, short in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('arm', 'arm')):
            if key not in f: print('缺', t, key); continue
            get(f[key][res]['jpg']['url'], os.path.join(ROOT, 'tex', f'{t}_{short}.jpg'))
        print('材質', t)
    for m in MODELS:
        if only and m not in only: continue
        g = files(m)['gltf']['1k']['gltf']
        d = os.path.join(ROOT, 'models', m)
        get(g['url'], os.path.join(d, f'{m}.gltf'))
        for p, inc in g.get('include', {}).items(): get(inc['url'], os.path.join(d, p))
        print('模型', m)
    for name, (h, res) in HDRI.items():
        if only and name not in only: continue
        get(files(h)['hdri'][res]['hdr']['url'], os.path.join(ROOT, 'hdri', f'{name}.hdr'))
        print('天空', name, h)

main()
