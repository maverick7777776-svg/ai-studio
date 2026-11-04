"""下載萬錨莊園 3D 世界用的 Poly Haven 素材（全部 CC0）到 dashboard/world/assets/。
用法：python3 tools/world/fetch-assets.py   已下載的檔案會略過。"""
import json, os, sys, urllib.request

ROOT = os.environ.get('WORLD_RAW') or os.path.join(os.path.dirname(__file__), '..', '..', 'dashboard', 'world', 'assets')
TEX = {  # 材質：漫射＋法線＋ARM（AO/粗糙/金屬）
  'japanese_stone_wall': '2k', 'grey_roof_tiles': '2k', 'thatch_roof_angled': '1k', 'hinoki_planks': '2k',
  'japanese_cedar_planks': '2k', 'dark_wooden_planks': '2k', 'tatami_mat': '2k', 'marble_01': '2k',
  'granite_tile': '1k', 'leafy_grass': '2k', 'gravel_floor': '2k', 'rock_face': '1k', 'coast_sand_01': '1k',
  'herringbone_pavement': '1k', 'plastered_wall': '2k', 'bamboo_wall': '1k',
}
MODELS = ['island_tree_01', 'island_tree_02', 'shrub_01', 'shrub_02', 'shrub_04',
  'rock_moss_set_01', 'boulder_01', 'coastal_cliff_01', 'wooden_lantern_01', 'street_lamp_02', 'stone_fire_pit',
  'Sofa_01', 'sofa_03', 'ArmChair_01', 'modern_arm_chair_01', 'dining_table', 'dining_chair_02', 'Chandelier_02',
  'chinese_tea_table', 'chinese_armchair', 'chinese_screen_panels', 'chinese_cabinet', 'metal_office_desk',
  'desk_lamp_arm_01', 'potted_plant_02', 'potted_plant_04', 'modern_coffee_table_01', 'outdoor_table_chair_set_01',
  'tea_set_01', 'wooden_bookshelf_worn', 'vintage_grandfather_clock_01', 'brass_vase_01', 'classic_laptop',
  'Television_01', 'modular_wooden_pier', 'seadogs_compass', 'book_encyclopedia_set_01',
  'chess_set', 'decorative_book_set_01', 'marble_bust_01', 'chinese_chandelier', 'standing_picture_frame_01', 'katana_stand_01', 'bronze_whale_statue', 'antique_ceramic_vase_01', 'throw_pillows_01', 'mid_century_lounge_chair', 'ceramic_vase_02', 'hanging_picture_frame_01', 'side_table_01', 'potted_plant_01', 'lantern_chandelier_01', 'standing_chalkboard_01', 'drawer_cabinet', 'painted_wooden_shelves', 'planter_box_01', 'steel_frame_shelves_03', 'circuit_board', 'vintage_radio_transceiver', 'hanging_industrial_lamp', 'projector_screen', 'office_notepads', 'clipboard', 'vintage_cabinet_01', 'binder_notebook', 'stationery_supplies', 'magnifying_glass_01', 'vintage_microscope', 'chinese_sofa', 'ClassicNightstand_01', 'vintage_suitcase', 'vintage_oil_lamp', 'chinese_stool', 'ceramic_pot', 'painted_wooden_bench', 'bronze_shark_statue', 'vintage_binocular', 'modern_ceiling_lamp_01', 'chinese_console_table', 'Ottoman_01', 'tree_small_02', 'island_tree_03',
  # 2026-11-04 室內補全
  'anthurium_botany_01', 'calathea_orbifolia_01', 'pachira_aquatica_01', 'bar_chair_round_01', 'ceiling_fan', 'coffee_table_round_01', 'fancy_picture_frame_01', 'fancy_picture_frame_02', 'hanging_picture_frame_02', 'hanging_picture_frame_03', 'horse_statue_01', 'mantel_clock_01', 'modern_wooden_cabinet', 'ornate_mirror_01', 'sofa_02', 'wine_bottles_01', 'wine_barrel_01', 'wooden_display_shelves_01', 'vintage_day_bed', 'side_table_tall_01', 'brass_candleholders', 'brass_goblets', 'ceramic_vase_01', 'ceramic_vase_03', 'sungka_board', 'carved_wooden_elephant', 'lambis_shell', 'television_02', 'gaming_console', 'retro_multimeter', 'chemistry_set', 'industrial_microscope', 'Rockingchair_01', 'round_wooden_table_01', 'lifebuoy', 'wooden_bowl_01', 'wicker_basket_01', 'wall_clock', 'dutch_ship_medium', 'chinese_commode', 'painted_wooden_sofa', 'small_wooden_table_01', 'industrial_wall_lamp', 'caged_hanging_light', 'metal_stool_02', 'Shelf_01', 'postcard_set_01', 'boombox', 'vintage_video_camera', 'Camera_01', 'GreenChair_01', 'WoodenTable_01', 'brass_pot_01', 'wooden_candlestick', 'pocket_watch', 'modern_coffee_table_02', 'painted_wooden_cabinet']
# 注意：anthurium／calathea／pachira 一個檔案裡排了好幾盆，壓縮前先只留 _b 那一盆（tools/world/variant.mjs 原檔 輸出 _b），否則 optimize 會把整排併成一個網格
# 六個時段各一張天空（同一地點 qwantani 的一天，光線才連得起來）
HDRI = {'sky_midnight': ('qwantani_night_puresky', '2k'), 'sky_sunrise': ('qwantani_sunrise_puresky', '2k'), 'sky_morning': ('qwantani_morning_puresky', '2k'),
        'sky_noon': ('qwantani_noon_puresky', '2k'), 'sky_afternoon': ('qwantani_late_afternoon_puresky', '2k'), 'sky_dusk': ('qwantani_dusk_2_puresky', '2k'),
        'sky_night': ('qwantani_moonrise_puresky', '2k')}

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
        fm = files(m)
        if 'gltf' not in fm: print('沒有 gltf，略過', m); continue
        g = fm['gltf']['1k']['gltf']
        d = os.path.join(ROOT, 'models', m)
        get(g['url'], os.path.join(d, f'{m}.gltf'))
        for p, inc in g.get('include', {}).items(): get(inc['url'], os.path.join(d, p))
        print('模型', m)
    for name, (h, res) in HDRI.items():
        if only and name not in only: continue
        get(files(h)['hdri'][res]['hdr']['url'], os.path.join(ROOT, 'hdri', f'{name}.hdr'))
        print('天空', name, h)

main()
