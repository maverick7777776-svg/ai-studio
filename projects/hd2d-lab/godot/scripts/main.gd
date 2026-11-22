extends Node3D
## 鷺汀坡 HD-2D 場景：整個場景由程式組出來（低模＋像素材質＋真 3D 光影）。
## 座標：x 向右、y 向上、z 朝鏡頭；1 單位 = 1 公尺；像素密度 24 texel/m。
##
## 命令列：--t=dusk|day|night  --rain  --shot=路徑.png  --shot-frame=N  --hide-ui
##   （Godot 會把不認得的參數留給遊戲；也可放在 `--` 之後）

const PX := 24.0                 # texel / 公尺
const TEX := "res://assets/tex/"

var rng := RandomNumberGenerator.new()
var tex_cache := {}

# 場景節點
var env: Environment
var cam: Camera3D
var cam_attr: CameraAttributesPractical
var sun: DirectionalLight3D
var sky_mat: ShaderMaterial
var ground_mat: ShaderMaterial
var water_mat: ShaderMaterial
var post_mat: ShaderMaterial
var char_mat: ShaderMaterial
var window_mats: Array = []
var window_lights: Array = []
var lamp_light: SpotLight3D
var lamp_omni: OmniLight3D
var lamp_head_mat: StandardMaterial3D
var rain_fx: GPUParticles3D
var splash_fx: GPUParticles3D
var dust_fx: GPUParticles3D
var butterfly_fx: GPUParticles3D
var chime: Node3D
var foliage_mats: Array = []
var fog_tree: FogVolume
var fog_water: FogVolume
var ui: Control
var ui_timer := 0.0

# 時段與天氣
var time_mode := "auto"   # auto / day / dusk / night
var rain_forced := false
var rain_auto := true
var state := {}
var target := {}
var frame := 0
var shot_path := ""
var shot_frame := 120
var hide_ui := false
var cam_base_pos := Vector3.ZERO
var cam_target := Vector3.ZERO
var portrait := false


func _ready() -> void:
	rng.seed = 7
	_parse_args()
	_build_environment()
	_build_camera()
	_build_ground_and_water()
	_build_house()
	_build_annex()
	_build_steps_and_hill()
	_build_banyan()
	_build_background()
	_build_props()
	_build_character()
	_build_vegetation()
	_build_particles()
	_build_fog_volumes()
	_build_post_and_ui()
	target = _preset(_resolve_time(), _resolve_rain())
	state = target.duplicate()
	_apply_state(state)
	_update_camera(0.0)


# ---------------------------------------------------------------- 參數
func _parse_args() -> void:
	var args := OS.get_cmdline_args() + OS.get_cmdline_user_args()
	for a in args:
		if a.begins_with("--t="):
			time_mode = a.substr(4)
		elif a == "--rain":
			rain_forced = true
		elif a == "--no-rain":
			rain_auto = false
		elif a.begins_with("--shot="):
			shot_path = a.substr(7)
		elif a.begins_with("--shot-frame="):
			shot_frame = int(a.substr(13))
		elif a == "--hide-ui":
			hide_ui = true
	if shot_path != "":
		rain_auto = false


func _taiwan_hour() -> float:
	var t := Time.get_unix_time_from_system() + 8.0 * 3600.0
	return fmod(t / 3600.0, 24.0)


func _resolve_time() -> String:
	if time_mode in ["day", "dusk", "night"]:
		return time_mode
	var h := _taiwan_hour()
	if h >= 6.5 and h < 15.5:
		return "day"
	if (h >= 15.5 and h < 18.6) or (h >= 5.0 and h < 6.5):
		return "dusk"
	return "night"


func _resolve_rain() -> float:
	if rain_forced:
		return 1.0
	if not rain_auto:
		return 0.0
	# 自動天氣：每 4 分鐘裡下 50 秒細雨
	var t := fmod(Time.get_ticks_msec() / 1000.0, 240.0)
	return 1.0 if (t > 150.0 and t < 200.0) else 0.0


# ---------------------------------------------------------------- 工具
func tex(name: String) -> Texture2D:
	if not tex_cache.has(name):
		tex_cache[name] = load(TEX + name + ".png")
	return tex_cache[name]


func pixel_mat(name: String, tint := Color.WHITE, rough := 0.8, triplanar := true) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	var t := tex(name)
	m.albedo_texture = t
	m.albedo_color = tint
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST_WITH_MIPMAPS
	m.roughness = rough
	if triplanar:
		m.uv1_triplanar = true
		m.uv1_world_triplanar = true
		m.uv1_triplanar_sharpness = 8.0
		# 讓 1 公尺 = 24 texel
		m.uv1_scale = Vector3(PX / t.get_width(), PX / t.get_height(), PX / t.get_width())
	return m


func box(size: Vector3, pos: Vector3, mat: Material, rot := Vector3.ZERO, parent: Node = null) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	mi.mesh = bm
	mi.material_override = mat
	mi.position = pos
	mi.rotation_degrees = rot
	(parent if parent else self).add_child(mi)
	return mi


func cyl(r_top: float, r_bot: float, h: float, pos: Vector3, mat: Material, rot := Vector3.ZERO, seg := 10) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = r_top
	cm.bottom_radius = r_bot
	cm.height = h
	cm.radial_segments = seg
	cm.rings = 1
	mi.mesh = cm
	mi.material_override = mat
	mi.position = pos
	mi.rotation_degrees = rot
	add_child(mi)
	return mi


## 貼一張像素平面（例如窗、門）：size 由貼圖像素/24 決定
func decal_quad(name: String, pos: Vector3, rot := Vector3.ZERO, mat: Material = null, scale_px := 1.0) -> MeshInstance3D:
	var t := tex(name)
	var q := QuadMesh.new()
	q.size = Vector2(t.get_width(), t.get_height()) / PX * scale_px
	var mi := MeshInstance3D.new()
	mi.mesh = q
	if mat == null:
		var m := StandardMaterial3D.new()
		m.albedo_texture = t
		m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
		m.roughness = 0.75
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
		m.alpha_scissor_threshold = 0.5
		m.cull_mode = BaseMaterial3D.CULL_DISABLED
		mat = m
	mi.material_override = mat
	mi.position = pos
	mi.rotation_degrees = rot
	add_child(mi)
	return mi


## 立在地上的像素物件（Sprite3D）＋朝太陽的投影專用片，讓扁平的像素物也有完整影子
func pixel_sprite(name: String, foot: Vector3, extra := {}) -> Sprite3D:
	var t := tex(name)
	var s := Sprite3D.new()
	s.texture = t
	s.pixel_size = 1.0 / PX
	s.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	s.shaded = true
	s.alpha_cut = SpriteBase3D.ALPHA_CUT_DISCARD
	s.double_sided = true
	var h := t.get_height() / PX
	var m := ShaderMaterial.new()
	m.shader = preload("res://shaders/pixel_sprite.gdshader")
	m.set_shader_parameter("albedo_tex", t)
	m.set_shader_parameter("tex_size", Vector2(t.get_width(), t.get_height()))
	m.set_shader_parameter("half_height", h * 0.5)
	m.set_shader_parameter("rim_strength", extra.get("rim", 0.9))
	m.set_shader_parameter("breathe", extra.get("breathe", 0.0))
	m.set_shader_parameter("sway", extra.get("sway", 0.0))
	if extra.has("normal"):
		m.set_shader_parameter("normal_tex", tex(extra["normal"]))
		m.set_shader_parameter("use_normal", true)
	s.material_override = m
	s.position = foot + Vector3(0, h * 0.5, 0)
	s.rotation_degrees.y = extra.get("yaw", 0.0)
	s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(s)
	# 投影片：只投影，轉向太陽水平方向
	var sh := Sprite3D.new()
	sh.texture = t
	sh.pixel_size = 1.0 / PX
	sh.alpha_cut = SpriteBase3D.ALPHA_CUT_DISCARD
	sh.material_override = m
	sh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
	sh.position = s.position
	sh.rotation_degrees.y = 62.0
	add_child(sh)
	sprite_shadow_casters.append(sh)
	all_sprite_mats.append(m)
	return s

var sprite_shadow_casters: Array = []
var all_sprite_mats: Array = []


func foliage_material(name: String, wind: float, anchor: int, extra := {}) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = preload("res://shaders/foliage.gdshader")
	m.set_shader_parameter("albedo_tex", tex(name))
	m.set_shader_parameter("wind_strength", wind)
	m.set_shader_parameter("anchor_mode", anchor)
	m.set_shader_parameter("translucency", extra.get("trans", 0.35))
	m.set_shader_parameter("up_normal", extra.get("up", 0.6))
	m.set_shader_parameter("tint", extra.get("tint", Color.WHITE))
	foliage_mats.append(m)
	return m


## 用 MultiMesh 一次種很多片植物卡；xforms 為 Transform3D 陣列，colors 為每片色調（a = 相位）
func multimesh_cards(name: String, size: Vector2, xforms: Array, colors: Array, mat: Material, center_bottom := true, shadows := true) -> MultiMeshInstance3D:
	var q := QuadMesh.new()
	q.size = size
	if center_bottom:
		q.center_offset = Vector3(0, size.y * 0.5, 0)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = q
	mm.instance_count = xforms.size()
	for i in xforms.size():
		mm.set_instance_transform(i, xforms[i])
		mm.set_instance_color(i, colors[i])
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.material_override = mat
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if shadows else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mmi)
	return mmi


# ---------------------------------------------------------------- 環境
func _build_environment() -> void:
	var we := WorldEnvironment.new()
	env = Environment.new()
	sky_mat = ShaderMaterial.new()
	sky_mat.shader = preload("res://shaders/sky.gdshader")
	sky_mat.set_shader_parameter("noise_a", tex("noise_a"))
	sky_mat.set_shader_parameter("noise_b", tex("noise_b"))
	var sky := Sky.new()
	sky.sky_material = sky_mat
	sky.radiance_size = Sky.RADIANCE_SIZE_256
	sky.process_mode = Sky.PROCESS_MODE_REALTIME
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_white = 8.0
	# SSR
	env.ssr_enabled = true
	env.ssr_max_steps = 128
	env.ssr_fade_in = 0.1
	env.ssr_fade_out = 1.5
	env.ssr_depth_tolerance = 0.4
	# SSAO / SSIL
	env.ssao_enabled = true
	env.ssao_radius = 1.4
	env.ssao_intensity = 2.6
	env.ssao_power = 1.6
	env.ssao_detail = 0.6
	env.ssao_light_affect = 0.15
	env.ssil_enabled = true
	env.ssil_radius = 4.0
	env.ssil_intensity = 0.8
	# 泛光（只給亮部）
	env.glow_enabled = true
	env.glow_normalized = true
	for i in 7:
		env.set_glow_level(i, [0.0, 0.0, 0.6, 1.0, 1.0, 0.6, 0.2][i])
	env.glow_intensity = 0.9
	env.glow_strength = 1.0
	env.glow_bloom = 0.02
	env.glow_hdr_threshold = 0.9
	env.glow_hdr_scale = 2.0
	env.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN
	# 深度霧（遠景空氣透視）
	env.fog_enabled = true
	env.fog_mode = Environment.FOG_MODE_EXPONENTIAL
	env.fog_density = 0.006
	env.fog_sun_scatter = 0.35
	env.fog_aerial_perspective = 0.35
	env.fog_sky_affect = 0.05
	env.fog_height = 2.0
	env.fog_height_density = 0.004
	# 體積霧
	env.volumetric_fog_enabled = true
	env.volumetric_fog_density = 0.012
	env.volumetric_fog_anisotropy = 0.55
	env.volumetric_fog_length = 48.0
	env.volumetric_fog_detail_spread = 1.6
	env.volumetric_fog_gi_inject = 0.0
	env.volumetric_fog_ambient_inject = 0.12
	env.volumetric_fog_sky_affect = 0.0
	env.volumetric_fog_temporal_reprojection_enabled = true
	# 色彩
	env.adjustment_enabled = true
	env.adjustment_contrast = 1.06
	env.adjustment_saturation = 1.12
	we.environment = env
	add_child(we)

	sun = DirectionalLight3D.new()
	sun.shadow_enabled = true
	sun.shadow_blur = 1.4
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_max_distance = 80.0
	sun.directional_shadow_blend_splits = true
	sun.shadow_bias = 0.04
	sun.shadow_normal_bias = 1.2
	sun.light_angular_distance = 1.2
	add_child(sun)


func _build_camera() -> void:
	cam = Camera3D.new()
	cam.fov = 26.0
	cam.near = 0.5
	cam.far = 900.0
	cam_attr = CameraAttributesPractical.new()
	cam_attr.dof_blur_far_enabled = true
	cam_attr.dof_blur_near_enabled = true
	cam_attr.dof_blur_amount = 0.13
	cam_attr.auto_exposure_enabled = false
	cam.attributes = cam_attr
	add_child(cam)
	cam.make_current()


func _update_camera(t: float) -> void:
	var vs := get_viewport().get_visible_rect().size
	portrait = vs.y > vs.x
	if portrait:
		# 直向手機：鏡頭往角色與老屋靠，水平視角固定，垂直多看天空與前景
		cam.keep_aspect = Camera3D.KEEP_WIDTH
		cam.fov = 21.0
		cam_target = Vector3(-0.9, 3.4, -2.0)
		var pitch := deg_to_rad(10.5)
		cam_base_pos = cam_target + Vector3(0, sin(pitch), cos(pitch)) * 22.0
	else:
		cam.keep_aspect = Camera3D.KEEP_HEIGHT
		cam.fov = 28.0
		cam_target = Vector3(0.9, 3.0, -2.0)
		var pitch2 := deg_to_rad(6.0)
		cam_base_pos = cam_target + Vector3(0, sin(pitch2), cos(pitch2)) * 27.0
	# 極慢的鏡頭呼吸／推軌
	var drift := Vector3(sin(t * 0.07) * 0.6, sin(t * 0.11) * 0.12, sin(t * 0.05) * 0.4)
	cam.position = cam_base_pos + drift
	cam.look_at(cam_target + drift * 0.6, Vector3.UP)
	var focus := cam.position.distance_to(Vector3(-2.6, 0.7, 0.6))
	cam_attr.dof_blur_far_distance = focus + 3.0
	cam_attr.dof_blur_far_transition = 10.0
	cam_attr.dof_blur_near_distance = focus - 3.5
	cam_attr.dof_blur_near_transition = 5.0


# ---------------------------------------------------------------- 地面與水圳
func _build_ground_and_water() -> void:
	ground_mat = ShaderMaterial.new()
	ground_mat.shader = preload("res://shaders/ground.gdshader")
	ground_mat.set_shader_parameter("stone_tex", tex("stone_path"))
	ground_mat.set_shader_parameter("mask_tex", tex("stone_path_mask"))
	ground_mat.set_shader_parameter("grass_tex", tex("grass_ground"))
	ground_mat.set_shader_parameter("noise_tex", tex("noise_b"))
	ground_mat.set_shader_parameter("grass_edge_x", -6.2)
	var g := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(52, 40)
	pm.subdivide_width = 8
	pm.subdivide_depth = 8
	g.mesh = pm
	g.position = Vector3(6.65 - 26.0, 0, 12.0)
	g.material_override = ground_mat
	add_child(g)
	# 右岸（草地為主）
	var gm2 := ground_mat.duplicate() as ShaderMaterial
	gm2.set_shader_parameter("grass_edge_x", -99.0)
	gm2.set_shader_parameter("grass_right_x", 11.2)
	gm2.set_shader_parameter("puddle_amount", 0.4)
	var g2 := MeshInstance3D.new()
	var pm2 := PlaneMesh.new()
	pm2.size = Vector2(40, 100)
	g2.mesh = pm2
	g2.position = Vector3(10.25 + 20.0, 0, -18.0)
	g2.material_override = gm2
	add_child(g2)
	extra_ground_mats.append(gm2)
	# 水圳：石砌岸＋水面
	var stone := pixel_mat("stone_block", Color(0.85, 0.85, 0.85), 0.6)
	box(Vector3(0.3, 1.2, 100), Vector3(6.8, -0.55, -18), stone)
	box(Vector3(0.3, 1.2, 100), Vector3(10.1, -0.55, -18), stone)
	box(Vector3(3.4, 0.2, 100), Vector3(8.45, -1.1, -18), stone)
	water_mat = ShaderMaterial.new()
	water_mat.shader = preload("res://shaders/water.gdshader")
	water_mat.set_shader_parameter("noise_a", tex("noise_a"))
	water_mat.set_shader_parameter("noise_b", tex("noise_b"))
	var w := MeshInstance3D.new()
	var wm := PlaneMesh.new()
	wm.size = Vector2(3.1, 100)
	wm.subdivide_width = 8
	wm.subdivide_depth = 300
	w.mesh = wm
	w.position = Vector3(8.45, -0.14, -18)
	w.material_override = water_mat
	w.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(w)
	# 小石板橋
	box(Vector3(3.9, 0.18, 1.1), Vector3(8.45, 0.05, -3.6), pixel_mat("stone_block", Color(0.95, 0.92, 0.9), 0.7))

var extra_ground_mats: Array = []


func _flat(c: Color, rough := 0.9, emissive := Color.BLACK, e_energy := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	if e_energy > 0.0:
		m.emission_enabled = true
		m.emission = emissive
		m.emission_energy_multiplier = e_energy
	return m


# ---------------------------------------------------------------- 紅磚老屋
func _build_house() -> void:
	var brick := pixel_mat("brick", Color.WHITE, 0.85)
	var roof := pixel_mat("roof_tile", Color(0.95, 0.95, 1.0), 0.55)
	var wood := pixel_mat("wood", Color.WHITE, 0.8)
	var plaster := pixel_mat("plaster", Color(0.92, 0.9, 0.86), 0.9)
	# 主體
	box(Vector3(6, 6.2, 5), Vector3(0, 3.1, -5.0), brick)
	# 一、二樓間的水泥腰帶與基座
	box(Vector3(6.2, 0.16, 5.2), Vector3(0, 3.08, -5.0), plaster)
	box(Vector3(6.1, 0.4, 5.1), Vector3(0, 0.2, -5.0), pixel_mat("stone_block", Color(0.8, 0.78, 0.76), 0.8))
	# 山牆（三角）與屋頂兩坡
	var prism := MeshInstance3D.new()
	var pr := PrismMesh.new()
	pr.size = Vector3(5.0, 1.8, 6.0)
	prism.mesh = pr
	prism.material_override = brick
	prism.position = Vector3(0, 6.2 + 0.9, -5.0)
	prism.rotation_degrees = Vector3(0, 90, 0)
	add_child(prism)
	var slope := rad_to_deg(atan2(1.8, 3.1))
	var slen := sqrt(1.8 * 1.8 + 3.1 * 3.1) + 0.5
	box(Vector3(6.8, 0.14, slen), Vector3(0, 7.05, -3.35), roof, Vector3(slope, 0, 0))
	box(Vector3(6.8, 0.14, slen), Vector3(0, 7.05, -6.65), roof, Vector3(-slope, 0, 0))
	box(Vector3(6.9, 0.22, 0.3), Vector3(0, 8.05, -5.0), pixel_mat("roof_tile", Color(0.7, 0.7, 0.75), 0.5))
	# 屋簷下的木封簷板
	box(Vector3(6.8, 0.18, 0.06), Vector3(0, 6.12, -1.98), wood, Vector3(slope, 0, 0))
	# 煙囪
	box(Vector3(0.6, 1.9, 0.6), Vector3(-1.9, 7.9, -4.4), brick)
	box(Vector3(0.75, 0.12, 0.75), Vector3(-1.9, 8.86, -4.4), plaster)
	chimney_top = Vector3(-1.9, 9.0, -4.4)
	# 門與門口台階
	decal_quad("door", Vector3(-0.6, 0.4 + 56.0 / PX * 0.5, -2.49))
	box(Vector3(1.9, 0.16, 0.5), Vector3(-0.6, 0.08, -2.25), pixel_mat("stone_block", Color(0.9, 0.88, 0.86), 0.7))
	decal_quad("sign", Vector3(-1.75, 2.2, -2.48))
	# 窗戶：二樓兩扇（亮），一樓一扇
	_window(Vector3(-1.55, 4.55, -2.48), true, 1.0)
	_window(Vector3(1.55, 4.55, -2.48), true, 1.0, true)
	_window(Vector3(1.7, 1.75, -2.48), true, 0.6)
	# 一樓窗上的鐵皮雨遮（角落那片）
	box(Vector3(1.9, 0.05, 0.9), Vector3(1.7, 2.6, -2.1), pixel_mat("metal", Color(0.95, 0.95, 0.95), 0.45), Vector3(18, 0, 0))
	box(Vector3(0.05, 0.6, 0.05), Vector3(0.8, 2.35, -1.7), _flat(Color(0.3, 0.3, 0.32)))
	box(Vector3(0.05, 0.6, 0.05), Vector3(2.6, 2.35, -1.7), _flat(Color(0.3, 0.3, 0.32)))
	# 電錶箱、排水管、冷氣機
	box(Vector3(0.45, 0.6, 0.18), Vector3(2.6, 2.0, -2.4), _flat(Color(0.55, 0.58, 0.56), 0.5))
	cyl(0.06, 0.06, 6.0, Vector3(2.9, 3.0, -2.42), _flat(Color(0.4, 0.42, 0.44), 0.5))
	box(Vector3(0.9, 0.6, 0.5), Vector3(-1.6, 3.6, -2.2), _flat(Color(0.82, 0.82, 0.78), 0.6))

var chimney_top := Vector3.ZERO


func _window(pos: Vector3, lit: bool, strength: float, open_shutter := false) -> void:
	var m := StandardMaterial3D.new()
	m.albedo_texture = tex("window_lit" if lit else "window_dark")
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	m.roughness = 0.3
	m.emission_enabled = true
	m.emission_texture = tex("window_emit")
	m.emission = Color(1.0, 0.72, 0.4)
	m.emission_energy_multiplier = 1.0
	var q := decal_quad("window_lit", pos, Vector3.ZERO, m, 1.15)
	window_mats.append({"mat": m, "k": strength})
	# 窗框（突出）
	var wd := pixel_mat("wood_dark", Color.WHITE, 0.8)
	box(Vector3(1.35, 0.1, 0.2), pos + Vector3(0, -0.66, 0.06), wd)
	box(Vector3(1.35, 0.08, 0.12), pos + Vector3(0, 0.66, 0.04), wd)
	if open_shutter:
		# 半開的木窗扇
		var sh := box(Vector3(0.55, 1.2, 0.05), pos + Vector3(0.95, 0, 0.3), pixel_mat("wood", Color.WHITE, 0.8), Vector3(0, -60, 0))
	# 窗內暖燈（點光源，有陰影、有體積霧）
	var l := OmniLight3D.new()
	l.position = pos + Vector3(0, 0.1, 0.45)
	l.light_color = Color(1.0, 0.68, 0.36)
	l.omni_range = 5.5
	l.omni_attenuation = 1.4
	l.light_volumetric_fog_energy = 2.5
	l.shadow_enabled = strength > 0.9
	add_child(l)
	window_lights.append({"light": l, "k": strength})


# ---------------------------------------------------------------- 木造騎樓
func _build_annex() -> void:
	var wood := pixel_mat("wood", Color.WHITE, 0.8)
	var wd := pixel_mat("wood_dark", Color.WHITE, 0.8)
	var metal := pixel_mat("metal", Color.WHITE, 0.4)
	box(Vector3(3.6, 3.1, 2.0), Vector3(4.8, 1.55, -6.5), wood)       # 後面的木屋室
	box(Vector3(3.6, 0.12, 4.0), Vector3(4.8, 0.06, -3.5), pixel_mat("stone_block", Color(0.75, 0.72, 0.7), 0.6))
	for p in [Vector3(6.45, 1.5, -1.7), Vector3(6.45, 1.5, -5.4), Vector3(3.15, 1.5, -1.7)]:
		box(Vector3(0.18, 3.0, 0.18), p, wd)
	box(Vector3(3.6, 0.16, 0.2), Vector3(4.8, 3.0, -1.7), wd)            # 樑
	# 鐵皮斜屋頂（往前排水）
	var ang := rad_to_deg(atan2(0.6, 6.0))
	box(Vector3(4.0, 0.05, 6.4), Vector3(4.85, 3.35, -4.3), metal, Vector3(ang, 0, 0))
	# 木屋室的門窗
	_window(Vector3(5.6, 1.7, -5.48), true, 0.8)
	decal_quad("door", Vector3(3.9, 0.12 + 56.0 / PX * 0.5, -5.48))
	# 晾衣竿＋衣服（布料用頂部固定的風擺）
	cyl(0.025, 0.025, 3.3, Vector3(4.8, 2.55, -1.85), _flat(Color(0.75, 0.75, 0.72), 0.4), Vector3(0, 0, 90), 6)
	var xs := [3.55, 4.25, 5.0, 5.75]
	var names := ["cloth_shirt", "cloth_towel", "cloth_pants", "cloth_dress"]
	for i in 4:
		var m := foliage_material(names[i], 0.18, 1, {"trans": 0.5, "up": 0.0})
		var q := QuadMesh.new()
		q.size = Vector2(16, 20) / PX
		var mi := MeshInstance3D.new()
		mi.mesh = q
		mi.material_override = m
		mi.position = Vector3(xs[i], 2.55 - q.size.y * 0.5, -1.85)
		add_child(mi)
	# 風鈴
	chime = Node3D.new()
	chime.position = Vector3(6.3, 2.92, -1.62)
	add_child(chime)
	var cs := Sprite3D.new()
	cs.texture = tex("chime")
	cs.pixel_size = 1.0 / PX
	cs.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	cs.alpha_cut = SpriteBase3D.ALPHA_CUT_DISCARD
	cs.shaded = true
	cs.position = Vector3(0, -8.0 / PX, 0)
	chime.add_child(cs)
	# 板凳與木箱
	box(Vector3(1.0, 0.08, 0.35), Vector3(5.7, 0.5, -4.9), wood)
	box(Vector3(0.06, 0.4, 0.3), Vector3(5.25, 0.28, -4.9), wd)
	box(Vector3(0.06, 0.4, 0.3), Vector3(6.15, 0.28, -4.9), wd)
	box(Vector3(0.6, 0.45, 0.45), Vector3(3.6, 0.35, -5.1), wd, Vector3(0, 12, 0))


# ---------------------------------------------------------------- 石階、擋土牆、坡頂
func _build_steps_and_hill() -> void:
	var stone := pixel_mat("stone_block", Color(0.92, 0.9, 0.88), 0.75)
	var n := 12
	for i in n:
		var top := (i + 1) * 0.25
		var z0 := -0.9 - 0.6 * i
		box(Vector3(2.0, top, 0.62), Vector3(-4.35, top * 0.5, z0 - 0.3), stone)
	# 擋土牆（坡頂高 3m）
	var wall := pixel_mat("stone_block", Color(0.78, 0.8, 0.74), 0.85)
	box(Vector3(36.0, 3.0, 0.6), Vector3(-23.35 + 0.0, 1.5, -8.3), wall)
	box(Vector3(10.15, 3.0, 0.6), Vector3(-3.35 + 5.075, 1.5, -8.3), wall)
	# 坡頂平台（草地）
	var top_mat := pixel_mat("grass_ground", Color(0.9, 0.95, 0.85), 0.9)
	box(Vector3(66.8, 0.4, 80), Vector3(6.65 - 33.4, 2.8, -48.6), top_mat)
	# 坡的東側邊坡（沿水圳）
	box(Vector3(0.5, 3.0, 80), Vector3(6.4, 1.5, -48.6), wall)
	# 石階兩側的矮石欄
	box(Vector3(0.2, 0.5, 7.2), Vector3(-5.45, 0.25, -4.5), stone, Vector3(-22, 0, 0))


# ---------------------------------------------------------------- 大榕樹
func _build_banyan() -> void:
	var bark := pixel_mat("bark", Color(0.95, 0.9, 0.85), 0.9)
	var base := Vector3(-8.2, 0, -4.6)
	cyl(0.75, 1.15, 5.2, base + Vector3(0, 2.6, 0), bark, Vector3.ZERO, 12)
	cyl(1.6, 1.9, 0.5, base + Vector3(0, 0.25, 0), bark, Vector3.ZERO, 12)
	# 粗枝
	cyl(0.3, 0.55, 4.6, base + Vector3(1.6, 5.6, 0.4), bark, Vector3(10, 0, -48))
	cyl(0.28, 0.5, 4.2, base + Vector3(-1.6, 5.7, -0.3), bark, Vector3(-8, 0, 44))
	cyl(0.25, 0.45, 3.6, base + Vector3(0.4, 6.4, 1.2), bark, Vector3(40, 0, -8))
	cyl(0.25, 0.4, 3.6, base + Vector3(3.2, 6.5, 0.9), bark, Vector3(10, 0, -70))
	# 板根
	for a in 6:
		var ang := a * TAU / 6.0 + 0.3
		cyl(0.08, 0.35, 1.6, base + Vector3(cos(ang) * 1.1, 0.4, sin(ang) * 1.1), bark, Vector3(sin(ang) * 50, 0, -cos(ang) * 50))
	# 樹冠：好幾千片像素葉叢卡，殼層比較密，光照側比較亮
	var center := Vector3(-7.4, 7.4, -4.0)
	var radii := Vector3(6.2, 2.9, 4.6)
	var sun_side := Vector3(-0.9, 0.4, 0.15).normalized()
	for k in 3:
		var xf: Array = []
		var cols: Array = []
		for i in 520:
			var d := Vector3(rng.randf_range(-1, 1), rng.randf_range(-1, 1), rng.randf_range(-1, 1))
			if d.length() > 1.0 or d.length() < 0.001:
				continue
			d = d.normalized() * pow(rng.randf(), 0.35)
			var p := center + d * radii
			# 下緣切平一點
			if p.y < center.y - radii.y * 0.7:
				p.y = center.y - radii.y * 0.7 + rng.randf() * 0.3
			var b := Basis()
			b = b.rotated(Vector3.UP, rng.randf() * TAU)
			b = b.rotated(Vector3.RIGHT, rng.randf_range(-0.9, 0.9))
			var s := rng.randf_range(1.6, 2.6)
			b = b.scaled(Vector3(s, s, s))
			xf.append(Transform3D(b, p))
			var light := clampf(0.75 + 0.5 * d.normalized().dot(sun_side) + d.y * 0.3, 0.45, 1.4)
			var c := Color(light, light, light * 0.95, rng.randf())
			cols.append(c)
		var m := foliage_material("leaf_clump%d" % k, 0.35, 2, {"trans": 0.9, "up": 0.5, "tint": Color(1.15, 1.2, 1.05)})
		multimesh_cards("leaf_clump%d" % k, Vector2(1, 1), xf, cols, m, false)
	# 氣根
	var rxf: Array = []
	var rcol: Array = []
	for i in 46:
		var a := rng.randf() * TAU
		var r := sqrt(rng.randf())
		var p := center + Vector3(cos(a) * radii.x * r * 0.85, -radii.y * 0.62, sin(a) * radii.z * r * 0.8)
		var L := rng.randf_range(1.8, 4.2)
		var b := Basis().rotated(Vector3.UP, rng.randf_range(-0.5, 0.5)).scaled(Vector3(1, L / 3.0, 1))
		rxf.append(Transform3D(b, p - Vector3(0, L * 0.5 + 0.0, 0)))
		rcol.append(Color(1, 1, 1, rng.randf()))
	var rm := foliage_material("roots", 0.12, 1, {"trans": 0.1, "up": 0.0})
	multimesh_cards("roots", Vector2(16, 72) / PX, rxf, rcol, rm, false)
	tree_center = center


var tree_center := Vector3.ZERO


# ---------------------------------------------------------------- 遠景
func _build_background() -> void:
	# 坡頂一排房子（灰泥牆＋黑瓦或鐵皮）
	var walls := ["plaster", "plaster_b", "plaster_c"]
	var x := -34.0
	var idx := 0
	while x < 40.0:
		var w := rng.randf_range(4.0, 6.5)
		var h := rng.randf_range(2.6, 4.0)
		var z := rng.randf_range(-30.0, -24.0)
		var d := rng.randf_range(4.0, 6.0)
		if x + w > 5.8 and x < 11.5:
			x = 11.5
			continue
		var by := _base_y(x)
		if by < 1.0:
			z -= 6.0
		var wall := pixel_mat(walls[idx % 3], Color(0.95, 0.93, 0.9), 0.9)
		box(Vector3(w, h, d), Vector3(x + w * 0.5, by + h * 0.5, z), wall)
		var roofm := pixel_mat("roof_tile" if rng.randf() < 0.6 else "metal", Color(0.85, 0.85, 0.9), 0.6)
		var rr := MeshInstance3D.new()
		var pr := PrismMesh.new()
		pr.size = Vector3(d + 0.6, rng.randf_range(1.0, 1.8), w + 0.5)
		rr.mesh = pr
		rr.material_override = roofm
		rr.position = Vector3(x + w * 0.5, by + h + pr.size.y * 0.5, z)
		rr.rotation_degrees.y = 90
		add_child(rr)
		# 窗（一半亮）
		for wy in [by + 1.6, by + h - 1.4]:
			if wy > by + h - 0.9:
				continue
			var lit := rng.randf() < 0.55
			var m := StandardMaterial3D.new()
			m.albedo_texture = tex("window_lit" if lit else "window_dark")
			m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST_WITH_MIPMAPS
			if lit:
				m.emission_enabled = true
				m.emission_texture = tex("window_emit")
				m.emission = Color(1.0, 0.7, 0.38)
				window_mats.append({"mat": m, "k": 0.7})
			decal_quad("window_lit", Vector3(x + w * rng.randf_range(0.3, 0.7), wy, z + d * 0.5 + 0.01), Vector3.ZERO, m, 0.9)
		x += w + rng.randf_range(0.6, 2.5)
		idx += 1
	# 背景小樹叢
	for tcx in [-30.0, -18.0, 11.5, 24.0, 38.0]:
		var xf: Array = []
		var cols: Array = []
		var c0 := Vector3(tcx, _base_y(tcx) + rng.randf_range(3.5, 5.0), rng.randf_range(-40.0, -31.0))
		for i in 90:
			var d2 := Vector3(rng.randf_range(-1, 1), rng.randf_range(-1, 1), rng.randf_range(-1, 1)).normalized() * pow(rng.randf(), 0.4)
			var b := Basis().rotated(Vector3.UP, rng.randf() * TAU).rotated(Vector3.RIGHT, rng.randf_range(-0.8, 0.8)).scaled(Vector3.ONE * rng.randf_range(1.6, 2.4))
			xf.append(Transform3D(b, c0 + d2 * Vector3(3.2, 2.6, 2.6)))
			var l := 0.6 + d2.y * 0.3
			cols.append(Color(l, l, l, rng.randf()))
		multimesh_cards("leaf_clump2", Vector2(1, 1), xf, cols, foliage_material("leaf_clump2", 0.2, 2, {"trans": 0.4, "up": 0.4}), false)
		cyl(0.25, 0.35, 5.0, Vector3(tcx, _base_y(tcx) + 2.5, c0.z), pixel_mat("bark", Color.WHITE, 0.9))
	# 電線桿與電線
	var pole_mat := _flat(Color(0.42, 0.4, 0.4), 0.8)
	var poles := [Vector3(-16, 3.0, -10.5), Vector3(-1.5, 3.0, -10.5), Vector3(13.5, 3.0, -10.5), Vector3(28, 3.0, -10.5)]
	for i in poles.size():
		poles[i].y = _base_y(poles[i].x)
	for p in poles:
		var ph: float = 12.0 - p.y
		cyl(0.12, 0.16, ph, p + Vector3(0, ph * 0.5, 0), pole_mat)
		p.y = 3.0
		box(Vector3(1.8, 0.12, 0.12), p + Vector3(0, 8.4, 0), pole_mat)
		box(Vector3(1.2, 0.1, 0.1), p + Vector3(0, 7.7, 0), pole_mat)
	box(Vector3(0.5, 0.7, 0.5), Vector3(poles[1].x, 3.0, poles[1].z) + Vector3(0.35, 6.8, 0), _flat(Color(0.5, 0.52, 0.5), 0.5))
	var wire_mat := _flat(Color(0.08, 0.08, 0.1), 0.9)
	for i in poles.size() - 1:
		for off in [-0.8, 0.8, -0.5, 0.5]:
			var y := 8.4 if abs(off) > 0.6 else 7.7
			var a: Vector3 = poles[i]
			var b: Vector3 = poles[i + 1]
			a.y = 3.0
			b.y = 3.0
			_wire(a + Vector3(off, y + 0.06, 0), b + Vector3(off, y + 0.06, 0), 0.9 if abs(off) > 0.6 else 1.2, wire_mat)
	# 從電線桿拉到老屋的電線
	_wire(Vector3(poles[1].x, 3.0, poles[1].z) + Vector3(0.8, 7.76, 0), Vector3(2.8, 5.8, -2.5), 0.5, wire_mat)
	# 檳榔樹
	for p in [Vector3(-3.5, 3.0, -16.0), Vector3(5.2, 3.0, -15.5), Vector3(17.0, 3.0, -19.5), Vector3(-21.0, 3.0, -18.0), Vector3(7.4, 3.0, -21.0), Vector3(24.0, 3.0, -22.0)]:
		p.y = _base_y(p.x)
		var hgt: float = rng.randf_range(8.0, 10.5) + (3.0 - p.y) * 0.6
		cyl(0.1, 0.13, hgt, p + Vector3(0, hgt * 0.5, 0), pixel_mat("plaster_b", Color(0.7, 0.72, 0.62), 0.9), Vector3(0, 0, rng.randf_range(-3, 3)), 6)
		for r in 2:
			var s := Sprite3D.new()
			s.texture = tex("palm_crown")
			s.pixel_size = 1.6 / PX
			s.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
			s.alpha_cut = SpriteBase3D.ALPHA_CUT_DISCARD
			s.shaded = true
			s.double_sided = true
			s.position = p + Vector3(0, hgt + 0.1, 0)
			s.rotation_degrees.y = r * 90.0 + 20.0
			add_child(s)
	# 遠山兩層＋地平線
	_mountain("mtn_near", Vector3(-30, -2.0, -150), Vector2(330, 16))
	_mountain("mtn_far", Vector3(20, -2.0, -240), Vector2(560, 46))


func _base_y(x: float) -> float:
	return 3.0 if x < 6.6 else 0.0


func _mountain(name: String, pos: Vector3, size: Vector2) -> void:
	var m := StandardMaterial3D.new()
	m.albedo_texture = tex(name)
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST_WITH_MIPMAPS
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
	m.alpha_scissor_threshold = 0.5
	m.roughness = 1.0
	var q := QuadMesh.new()
	q.size = size
	var mi := MeshInstance3D.new()
	mi.mesh = q
	mi.material_override = m
	mi.position = pos + Vector3(0, size.y * 0.5, 0)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)


func _wire(a: Vector3, b: Vector3, sag: float, mat: Material) -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var seg := 16
	var w := 0.035
	for i in seg:
		var t0 := float(i) / seg
		var t1 := float(i + 1) / seg
		var p0 := a.lerp(b, t0) - Vector3(0, sag * 4.0 * t0 * (1.0 - t0), 0)
		var p1 := a.lerp(b, t1) - Vector3(0, sag * 4.0 * t1 * (1.0 - t1), 0)
		var up := Vector3(0, w, 0)
		st.add_vertex(p0 - up); st.add_vertex(p1 - up); st.add_vertex(p1 + up)
		st.add_vertex(p0 - up); st.add_vertex(p1 + up); st.add_vertex(p0 + up)
	st.generate_normals()
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	var m := mat.duplicate() as StandardMaterial3D
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	mi.material_override = m
	add_child(mi)


# ---------------------------------------------------------------- 小物
func _build_props() -> void:
	pixel_sprite("pot_basil", Vector3(-2.55, 0, -2.15), {"sway": 0.01})
	pixel_sprite("pot_orchid", Vector3(-2.05, 0, -2.2), {"sway": 0.01})
	pixel_sprite("pot_chili", Vector3(0.75, 0, -2.15), {"sway": 0.01})
	pixel_sprite("pot_basil", Vector3(2.55, 0, -2.2), {"sway": 0.01})
	pixel_sprite("pot_chili", Vector3(-1.85, 0.4, -6.6), {})
	pixel_sprite("bicycle", Vector3(4.6, 0.12, -3.6), {"yaw": -8.0})
	pixel_sprite("cat", Vector3(-4.0, 0.75, -2.9), {"breathe": 0.02})
	# 拖鞋平貼地面
	var m := StandardMaterial3D.new()
	m.albedo_texture = tex("slippers")
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
	decal_quad("slippers", Vector3(-0.2, 0.17, -2.2), Vector3(-90, 8, 0), m)
	# 路燈（水圳邊）
	var pole := _flat(Color(0.28, 0.3, 0.3), 0.6)
	cyl(0.07, 0.09, 4.6, Vector3(10.75, 2.3, -1.2), pole)
	box(Vector3(1.2, 0.07, 0.07), Vector3(10.2, 4.55, -1.2), pole)
	lamp_head_mat = _flat(Color(0.9, 0.9, 0.85), 0.4, Color(1.0, 0.82, 0.55), 0.0)
	box(Vector3(0.45, 0.14, 0.3), Vector3(9.65, 4.48, -1.2), lamp_head_mat)
	lamp_light = SpotLight3D.new()
	lamp_light.position = Vector3(9.65, 4.35, -1.2)
	lamp_light.rotation_degrees = Vector3(-90, 0, 0)
	lamp_light.spot_angle = 48.0
	lamp_light.spot_range = 9.0
	lamp_light.light_color = Color(1.0, 0.8, 0.55)
	lamp_light.shadow_enabled = true
	lamp_light.light_volumetric_fog_energy = 3.0
	add_child(lamp_light)
	lamp_omni = OmniLight3D.new()
	lamp_omni.position = Vector3(9.65, 4.2, -1.2)
	lamp_omni.omni_range = 4.0
	lamp_omni.light_color = Color(1.0, 0.8, 0.55)
	add_child(lamp_omni)
	# 落葉堆＋苔
	var lxf: Array = []
	var lcol: Array = []
	for i in 140:
		var p := Vector3(rng.randf_range(-11, 6.5), 0.02, rng.randf_range(-7.5, 5))
		if p.x > -3.2 and p.x < 3.2 and p.z < -2.4:
			continue
		var b := Basis().rotated(Vector3.RIGHT, -PI * 0.5).rotated(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * 0.33)
		lxf.append(Transform3D(b, p))
		var v := rng.randf_range(0.7, 1.0)
		lcol.append(Color(v, v, v, rng.randf()))
	var lm := StandardMaterial3D.new()
	lm.albedo_texture = tex("p_leaf")
	lm.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	lm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
	lm.vertex_color_use_as_albedo = true
	lm.roughness = 0.6
	multimesh_cards("p_leaf", Vector2(1, 1), lxf, lcol, lm, false, false)


# ---------------------------------------------------------------- 角色
func _build_character() -> void:
	var s := pixel_sprite("character", Vector3(-2.6, 0, 0.6), {"normal": "character_n", "breathe": 0.012, "rim": 1.6})
	char_mat = s.material_override


# ---------------------------------------------------------------- 植物
func _build_vegetation() -> void:
	# 草叢：樹下、坡頂邊、右岸、牆腳、石縫
	var xf: Array = []
	var cols: Array = []
	var spots := []
	for i in 260: spots.append(Vector3(rng.randf_range(-16, -5.6), 0, rng.randf_range(-7.8, 6)))
	for i in 160: spots.append(Vector3(rng.randf_range(10.4, 20), 0, rng.randf_range(-7.8, 9)))
	for i in 24: spots.append(Vector3(rng.randf_range(-3.0, 3.0), 0, rng.randf_range(-2.45, -2.3)))
	for i in 120: spots.append(Vector3(rng.randf_range(-30, 30), 3.0, rng.randf_range(-9.0, -8.2)))
	for i in 40: spots.append(Vector3(rng.randf_range(6.2, 6.6), 0, rng.randf_range(-7.8, 8)))
	for p in spots:
		for k in 2:
			var b := Basis().rotated(Vector3.UP, rng.randf() * PI + k * PI * 0.5).scaled(Vector3.ONE * rng.randf_range(0.8, 1.4))
			xf.append(Transform3D(b, p))
			var v := rng.randf_range(0.75, 1.1)
			cols.append(Color(v, v, v, rng.randf()))
	multimesh_cards("grass_tuft", Vector2(24, 14) / PX, xf, cols, foliage_material("grass_tuft", 0.28, 0, {"trans": 0.45}), true, false)
	# 樹下野花
	var fxf: Array = []
	var fcol: Array = []
	for i in 80:
		var p := Vector3(rng.randf_range(-12, -5.2), 0, rng.randf_range(-7, 3))
		fxf.append(Transform3D(Basis().rotated(Vector3.UP, rng.randf() * PI), p))
		fcol.append(Color(1, 1, 1, rng.randf()))
	for i in 30:
		var p := Vector3(rng.randf_range(-3, 3), 0, rng.randf_range(-2.4, -2.0))
		fxf.append(Transform3D(Basis().rotated(Vector3.UP, rng.randf() * 0.4), p))
		fcol.append(Color(1, 1, 1, rng.randf()))
	multimesh_cards("flowers", Vector2(16, 16) / PX, fxf, fcol, foliage_material("flowers", 0.2, 0, {"trans": 0.4}), true, false)
	# 前景（失焦）：芒草、野薑花、竹籬
	var pxf: Array = []
	var pcol: Array = []
	for i in 46:
		var p := Vector3(rng.randf_range(-14.0, -7.0), 0, rng.randf_range(3.5, 9.0))
		pxf.append(Transform3D(Basis().rotated(Vector3.UP, rng.randf_range(-0.4, 0.4)).scaled(Vector3.ONE * rng.randf_range(1.1, 1.7)), p))
		pcol.append(Color(1, 1, 1, rng.randf()))
	for i in 50:
		var p := Vector3(rng.randf_range(10.6, 19), 0, rng.randf_range(-7, 7))
		pxf.append(Transform3D(Basis().rotated(Vector3.UP, rng.randf_range(-0.4, 0.4)).scaled(Vector3.ONE * rng.randf_range(1.0, 1.6)), p))
		pcol.append(Color(1, 1, 1, rng.randf()))
	multimesh_cards("pampas", Vector2(24, 48) / PX, pxf, pcol, foliage_material("pampas", 0.5, 0, {"trans": 0.6}), true, true)
	var gxf: Array = []
	var gcol: Array = []
	for i in 34:
		var p := Vector3(rng.randf_range(-9.5, -5.2), 0, rng.randf_range(5.0, 8.5))
		gxf.append(Transform3D(Basis().rotated(Vector3.UP, rng.randf_range(-0.3, 0.3)).scaled(Vector3.ONE * rng.randf_range(1.2, 1.6)), p))
		gcol.append(Color(1, 1, 1, rng.randf()))
	for i in 10:
		var p := Vector3(rng.randf_range(-5.5, -3.5), 0, rng.randf_range(-1.2, 0.6))
		gxf.append(Transform3D(Basis().rotated(Vector3.UP, rng.randf_range(-0.3, 0.3)), p))
		gcol.append(Color(1, 1, 1, rng.randf()))
	multimesh_cards("ginger_lily", Vector2(24, 40) / PX, gxf, gcol, foliage_material("ginger_lily", 0.35, 0, {"trans": 0.5}), true, true)
	# 竹籬（右前景）
	var bam := pixel_mat("wood", Color(0.85, 0.8, 0.55), 0.7)
	for i in 12:
		var x := 10.9 + i * 0.34
		var h := rng.randf_range(1.1, 1.4)
		cyl(0.06, 0.06, h, Vector3(x, h * 0.5, 4.2 + i * 0.12), bam, Vector3(0, 0, rng.randf_range(-3, 3)), 6)
	box(Vector3(4.2, 0.06, 0.06), Vector3(12.8, 0.85, 4.9), bam, Vector3(0, -19.0, 0))
	box(Vector3(4.2, 0.06, 0.06), Vector3(12.8, 0.42, 4.9), bam, Vector3(0, -19.0, 0))


# ---------------------------------------------------------------- 粒子
func _particle_mat(name: String, hf := 1, vf := 1, shaded := true, alpha_blend := false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_texture = tex(name)
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.particles_anim_h_frames = hf
	m.particles_anim_v_frames = vf
	m.particles_anim_loop = true
	m.vertex_color_use_as_albedo = true
	if alpha_blend:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	else:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
		m.alpha_scissor_threshold = 0.5
	if not shaded:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return m


func _particles(amount: int, lifetime: float, pos: Vector3, extents: Vector3, quad: Vector2, mat: Material) -> GPUParticles3D:
	var p := GPUParticles3D.new()
	p.amount = amount
	p.lifetime = lifetime
	p.preprocess = lifetime
	p.position = pos
	p.visibility_aabb = AABB(Vector3(-60, -30, -60), Vector3(120, 60, 120))
	var pm := ParticleProcessMaterial.new()
	pm.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
	pm.emission_box_extents = extents
	p.process_material = pm
	var q := QuadMesh.new()
	q.size = quad
	q.material = mat
	p.draw_pass_1 = q
	add_child(p)
	return p


func _build_particles() -> void:
	# 1. 落葉（黃綠榕葉）
	var leaves := _particles(46, 11.0, tree_center + Vector3(0.5, -0.5, 0.5), Vector3(5.5, 1.4, 3.5), Vector2(0.3, 0.3), _particle_mat("p_leaf", 2, 2))
	var lm := leaves.process_material as ParticleProcessMaterial
	lm.gravity = Vector3(0.55, -0.55, 0.15)
	lm.initial_velocity_min = 0.1
	lm.initial_velocity_max = 0.4
	lm.turbulence_enabled = true
	lm.turbulence_noise_strength = 1.6
	lm.turbulence_noise_scale = 3.0
	lm.turbulence_influence_min = 0.1
	lm.turbulence_influence_max = 0.25
	lm.angle_min = -180
	lm.angle_max = 180
	lm.angular_velocity_min = -160
	lm.angular_velocity_max = 160
	lm.anim_offset_max = 1.0
	leaves.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	# 2. 光束裡的塵埃（受光才亮）
	var dm := _particle_mat("p_dust")
	dm.emission_enabled = true
	dm.emission = Color(1.0, 0.85, 0.6)
	dm.emission_energy_multiplier = 0.4
	dust_fx = _particles(260, 9.0, Vector3(-3.5, 3.2, -1.5), Vector3(6.0, 3.0, 3.5), Vector2(0.05, 0.05), dm)
	var dpm := dust_fx.process_material as ParticleProcessMaterial
	dpm.gravity = Vector3(0.05, -0.02, 0)
	dpm.initial_velocity_max = 0.08
	dpm.turbulence_enabled = true
	dpm.turbulence_noise_strength = 0.4
	dpm.turbulence_noise_scale = 1.5
	dpm.scale_min = 0.6
	dpm.scale_max = 1.4
	dust_fx.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# 3. 雨（定期輪替或 --rain）
	var rmat := StandardMaterial3D.new()
	rmat.albedo_texture = tex("p_rain")
	rmat.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
	rmat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	rmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	rmat.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y
	rmat.billboard_keep_scale = true
	rmat.albedo_color = Color(0.75, 0.8, 0.95, 0.55)
	rain_fx = _particles(2600, 1.1, Vector3(0, 13, -1), Vector3(17, 0.5, 13), Vector2(0.03, 0.55), rmat)
	var rpm := rain_fx.process_material as ParticleProcessMaterial
	rpm.direction = Vector3(0.12, -1, 0)
	rpm.spread = 2.0
	rpm.initial_velocity_min = 13.0
	rpm.initial_velocity_max = 16.0
	rpm.gravity = Vector3(0, -4, 0)
	rain_fx.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# 雨滴水花
	var smat := _particle_mat("p_splash", 1, 1, false)
	smat.albedo_color = Color(0.55, 0.6, 0.7)
	splash_fx = _particles(260, 0.25, Vector3(-1, 0.04, 1), Vector3(12, 0.0, 9), Vector2(0.09, 0.06), smat)
	var spm := splash_fx.process_material as ParticleProcessMaterial
	spm.gravity = Vector3.ZERO
	spm.scale_min = 0.6
	spm.scale_max = 1.2
	splash_fx.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# 4. 蝴蝶（花叢附近，拍翅）
	butterfly_fx = _particles(4, 18.0, Vector3(-3.6, 1.0, 0.0), Vector3(2.5, 0.5, 2.5), Vector2(0.22, 0.22), _particle_mat("p_butterfly", 2, 1))
	var bpm := butterfly_fx.process_material as ParticleProcessMaterial
	bpm.gravity = Vector3.ZERO
	bpm.initial_velocity_min = 0.2
	bpm.initial_velocity_max = 0.5
	bpm.direction = Vector3(1, 0.2, 0)
	bpm.spread = 180
	bpm.turbulence_enabled = true
	bpm.turbulence_noise_strength = 2.5
	bpm.turbulence_noise_scale = 1.2
	bpm.turbulence_noise_speed = Vector3(0.2, 0.3, 0.1)
	bpm.turbulence_influence_min = 0.3
	bpm.turbulence_influence_max = 0.5
	bpm.anim_speed_min = 18.0 * 7.0
	bpm.anim_speed_max = 18.0 * 9.0
	# 5. 白鷺飛過遠景
	var egret := _particles(3, 20.0, Vector3(-38, 11.0, -46), Vector3(0.5, 1.2, 4.0), Vector2(1.6, 1.0), _particle_mat("p_egret", 2, 1))
	var epm := egret.process_material as ParticleProcessMaterial
	epm.direction = Vector3(1, 0.04, 0.06)
	epm.spread = 3
	epm.initial_velocity_min = 4.2
	epm.initial_velocity_max = 4.8
	epm.gravity = Vector3.ZERO
	epm.anim_speed_min = 20.0 * 1.4
	epm.anim_speed_max = 20.0 * 1.8
	egret.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# 6. 炊煙（煙囪）
	var sm := _particle_mat("p_smoke", 1, 1, true, true)
	sm.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR
	sm.albedo_color = Color(0.85, 0.82, 0.86, 0.35)
	var smoke := _particles(40, 7.0, chimney_top, Vector3(0.15, 0.05, 0.15), Vector2(0.9, 0.9), sm)
	var smm := smoke.process_material as ParticleProcessMaterial
	smm.direction = Vector3(0, 1, 0)
	smm.spread = 12
	smm.initial_velocity_min = 0.5
	smm.initial_velocity_max = 0.8
	smm.gravity = Vector3(0.35, 0.05, 0.05)
	smm.scale_min = 0.6
	smm.scale_max = 1.0
	var curve := Curve.new()
	curve.add_point(Vector2(0, 0.4))
	curve.add_point(Vector2(1, 2.6))
	var ct := CurveTexture.new()
	ct.curve = curve
	smm.scale_curve = ct
	var grad := Gradient.new()
	grad.set_color(0, Color(1, 1, 1, 0.0))
	grad.set_color(1, Color(1, 1, 1, 0.0))
	grad.add_point(0.15, Color(1, 1, 1, 0.8))
	var gt := GradientTexture1D.new()
	gt.gradient = grad
	smm.color_ramp = gt
	smoke.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


# ---------------------------------------------------------------- 局部霧
func _build_fog_volumes() -> void:
	fog_tree = FogVolume.new()
	fog_tree.shape = RenderingServer.FOG_VOLUME_SHAPE_ELLIPSOID
	fog_tree.size = Vector3(16, 9, 12)
	fog_tree.position = Vector3(-5.5, 3.0, -3.0)
	var fm := FogMaterial.new()
	fm.density = 0.05
	fm.albedo = Color(1.0, 0.92, 0.82)
	fm.height_falloff = 0.15
	fm.edge_fade = 0.8
	fog_tree.material = fm
	add_child(fog_tree)
	fog_water = FogVolume.new()
	fog_water.shape = RenderingServer.FOG_VOLUME_SHAPE_BOX
	fog_water.size = Vector3(5, 1.2, 30)
	fog_water.position = Vector3(8.45, 0.1, 5)
	var fw := FogMaterial.new()
	fw.density = 0.12
	fw.albedo = Color(0.85, 0.9, 1.0)
	fw.height_falloff = 1.6
	fw.edge_fade = 1.0
	fog_water.material = fw
	add_child(fog_water)


# ---------------------------------------------------------------- 後製與輕點控制
func _build_post_and_ui() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 1
	add_child(layer)
	var cr := ColorRect.new()
	cr.set_anchors_preset(Control.PRESET_FULL_RECT)
	cr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	post_mat = ShaderMaterial.new()
	post_mat.shader = preload("res://shaders/post.gdshader")
	cr.material = post_mat
	layer.add_child(cr)

	var ul := CanvasLayer.new()
	ul.layer = 10
	add_child(ul)
	ui = HBoxContainer.new()
	ui.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	ui.position = Vector2(-10, -10)
	ui.add_theme_constant_override("separation", 6)
	ui.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	ui.modulate.a = 0.0
	ui.visible = false
	ul.add_child(ui)
	for item in [["ui_auto", "auto"], ["ui_day", "day"], ["ui_dusk", "dusk"], ["ui_night", "night"], ["ui_rain", "rain"]]:
		var b := TextureButton.new()
		b.texture_normal = tex(item[0])
		b.ignore_texture_size = true
		b.stretch_mode = TextureButton.STRETCH_KEEP_ASPECT_CENTERED
		b.custom_minimum_size = Vector2(30, 30)
		b.self_modulate = Color(1, 1, 1, 0.85)
		var key: String = item[1]
		b.pressed.connect(func(): _on_ui(key))
		ui.add_child(b)
	_layout_ui()


func _layout_ui() -> void:
	var vs := get_viewport().get_visible_rect().size
	ui.size = ui.get_combined_minimum_size()
	ui.position = vs - ui.size - Vector2(14, 14)


func _on_ui(key: String) -> void:
	ui_timer = 3.0
	if key == "rain":
		rain_forced = not rain_forced
		rain_auto = false
	else:
		time_mode = key
	target = _preset(_resolve_time(), _resolve_rain())


func _unhandled_input(event: InputEvent) -> void:
	var pressed: bool = (event is InputEventMouseButton and event.pressed) or (event is InputEventScreenTouch and event.pressed)
	if pressed and not hide_ui:
		ui.visible = true
		ui_timer = 3.0
		_layout_ui()


# ---------------------------------------------------------------- 時段預設
func _preset(mode: String, rain: float) -> Dictionary:
	var p := {}
	match mode:
		"day":
			p = {
				"sun_dir": Vector3(-38, -50, 0), "sun_col": Color(1.0, 0.95, 0.86), "sun_e": 2.4,
				"top": Color(0.25, 0.47, 0.82), "mid": Color(0.5, 0.7, 0.92), "hor": Color(0.86, 0.9, 0.92), "gnd": Color(0.4, 0.42, 0.4),
				"cl": Color(1.0, 0.98, 0.95), "cd": Color(0.62, 0.68, 0.78), "skysun": Color(1.0, 0.95, 0.85), "cover": 0.42, "stars": 0.0, "sky_e": 1.0,
				"amb": 0.9, "fog_col": Color(0.72, 0.8, 0.9), "fog_d": 0.004, "vol_d": 0.006, "vol_alb": Color(0.95, 0.97, 1.0),
				"win": 0.25, "winl": 0.0, "lamp": 0.0, "exposure": 1.0, "rim": Color(1.0, 0.95, 0.85), "rim_s": 0.6,
				"shadow_tint": Color(0.4, 0.42, 0.58), "hi_tint": Color(1.0, 0.96, 0.9), "split": 0.12, "glow": 0.5, "fogtree": 0.03,
			}
		"night":
			p = {
				"sun_dir": Vector3(-35, -40, 0), "sun_col": Color(0.55, 0.65, 1.0), "sun_e": 0.7,
				"top": Color(0.02, 0.03, 0.08), "mid": Color(0.05, 0.07, 0.16), "hor": Color(0.16, 0.14, 0.26), "gnd": Color(0.03, 0.03, 0.05),
				"cl": Color(0.22, 0.24, 0.36), "cd": Color(0.05, 0.06, 0.12), "skysun": Color(0.7, 0.75, 1.0), "cover": 0.38, "stars": 1.2, "sky_e": 1.0,
				"amb": 0.55, "fog_col": Color(0.08, 0.1, 0.18), "fog_d": 0.008, "vol_d": 0.018, "vol_alb": Color(0.8, 0.85, 1.0),
				"win": 1.3, "winl": 2.2, "lamp": 1.0, "exposure": 1.25, "rim": Color(0.6, 0.7, 1.0), "rim_s": 0.6,
				"shadow_tint": Color(0.25, 0.3, 0.6), "hi_tint": Color(1.0, 0.8, 0.6), "split": 0.3, "glow": 0.6, "fogtree": 0.02,
			}
		_:  # dusk 約 16:30–17:30，低角度斜陽從左前方
			p = {
				"sun_dir": Vector3(-29, -50, 0), "sun_col": Color(1.0, 0.64, 0.36), "sun_e": 3.8,
				"top": Color(0.2, 0.22, 0.45), "mid": Color(0.78, 0.5, 0.55), "hor": Color(1.0, 0.72, 0.45), "gnd": Color(0.2, 0.16, 0.2),
				"cl": Color(1.35, 0.86, 0.6), "cd": Color(0.42, 0.28, 0.44), "skysun": Color(1.0, 0.72, 0.4), "cover": 0.5, "stars": 0.0, "sky_e": 1.0,
				"amb": 0.42, "fog_col": Color(0.95, 0.66, 0.5), "fog_d": 0.003, "vol_d": 0.0035, "vol_alb": Color(1.0, 0.86, 0.72),
				"win": 0.9, "winl": 1.0, "lamp": 0.25, "exposure": 1.0, "rim": Color(1.0, 0.72, 0.42), "rim_s": 1.6,
				"shadow_tint": Color(0.34, 0.28, 0.56), "hi_tint": Color(1.0, 0.84, 0.64), "split": 0.25, "glow": 0.7, "fogtree": 0.07,
			}
	p["rain"] = rain
	if rain > 0.5:
		# 雨：天空變灰、陽光減弱、霧變濃
		p["sun_e"] *= 0.35
		p["cover"] = 0.85
		p["cl"] = p["cl"].lerp(Color(0.6, 0.6, 0.66), 0.6)
		p["cd"] = p["cd"].lerp(Color(0.3, 0.3, 0.36), 0.6)
		p["top"] = p["top"].lerp(Color(0.3, 0.32, 0.38), 0.5)
		p["mid"] = p["mid"].lerp(Color(0.45, 0.45, 0.5), 0.5)
		p["hor"] = p["hor"].lerp(Color(0.6, 0.58, 0.6), 0.5)
		p["fog_d"] *= 2.2
		p["vol_d"] *= 1.8
		p["amb"] *= 0.85
		p["win"] *= 1.15
		p["winl"] *= 1.2
	p["wet"] = 0.62 + rain * 0.38
	return p


func _apply_state(s: Dictionary) -> void:
	sun.rotation_degrees = s["sun_dir"]
	sun.light_color = s["sun_col"]
	sun.light_energy = s["sun_e"]
	sun.light_volumetric_fog_energy = 3.0
	sky_mat.set_shader_parameter("top_color", s["top"])
	sky_mat.set_shader_parameter("mid_color", s["mid"])
	sky_mat.set_shader_parameter("horizon_color", s["hor"])
	sky_mat.set_shader_parameter("ground_color", s["gnd"])
	sky_mat.set_shader_parameter("cloud_light", s["cl"])
	sky_mat.set_shader_parameter("cloud_dark", s["cd"])
	sky_mat.set_shader_parameter("sun_color", s["skysun"])
	sky_mat.set_shader_parameter("cloud_cover", s["cover"])
	sky_mat.set_shader_parameter("stars", s["stars"])
	sky_mat.set_shader_parameter("energy", s["sky_e"])
	env.ambient_light_energy = s["amb"]
	env.fog_light_color = s["fog_col"]
	env.fog_density = s["fog_d"]
	env.volumetric_fog_density = s["vol_d"]
	env.volumetric_fog_albedo = s["vol_alb"]
	env.tonemap_exposure = s["exposure"]
	env.glow_intensity = s["glow"]
	(fog_tree.material as FogMaterial).density = s["fogtree"]
	for w in window_mats:
		(w["mat"] as StandardMaterial3D).emission_energy_multiplier = s["win"] * w["k"]
	for wl in window_lights:
		(wl["light"] as OmniLight3D).light_energy = s["winl"] * wl["k"]
		(wl["light"] as OmniLight3D).visible = s["winl"] > 0.05
	lamp_light.light_energy = s["lamp"] * 6.0
	lamp_light.visible = s["lamp"] > 0.05
	lamp_omni.light_energy = s["lamp"] * 1.0
	lamp_head_mat.emission_enabled = true
	lamp_head_mat.emission_energy_multiplier = s["lamp"] * 8.0
	for m in all_sprite_mats:
		(m as ShaderMaterial).set_shader_parameter("rim_color", s["rim"])
	char_mat.set_shader_parameter("rim_strength", s["rim_s"])
	post_mat.set_shader_parameter("shadow_tint", s["shadow_tint"])
	post_mat.set_shader_parameter("highlight_tint", s["hi_tint"])
	post_mat.set_shader_parameter("split_amount", s["split"])
	var r: float = s["rain"]
	ground_mat.set_shader_parameter("wetness", s["wet"])
	ground_mat.set_shader_parameter("rain", r)
	for gm in extra_ground_mats:
		gm.set_shader_parameter("wetness", s["wet"])
		gm.set_shader_parameter("rain", r)
	water_mat.set_shader_parameter("rain", r)
	rain_fx.amount_ratio = clamp(r, 0.0, 1.0)
	rain_fx.emitting = r > 0.02
	splash_fx.emitting = r > 0.3
	splash_fx.amount_ratio = clamp(r, 0.0, 1.0)
	var windk := 1.0 + r * 0.6
	for fm in foliage_mats:
		(fm as ShaderMaterial).set_shader_parameter("speed", windk)


# ---------------------------------------------------------------- 每幀
func _process(delta: float) -> void:
	frame += 1
	var t := Time.get_ticks_msec() / 1000.0
	if shot_path != "" or Engine.get_write_movie_path() != "":
		t = frame / float(Engine.physics_ticks_per_second if Engine.get_write_movie_path() == "" else 24)
	# 天氣與時段（auto 模式每幀重算目標）
	if frame % 30 == 0 and shot_path == "":
		target = _preset(_resolve_time(), _resolve_rain())
	var k := 1.0 - exp(-delta * 0.8)
	for key in target.keys():
		var a = state[key]
		var b = target[key]
		if a is float or a is Color or a is Vector3:
			state[key] = a.lerp(b, k) if not (a is float) else lerpf(a, b, k)
	_apply_state(state)
	_update_camera(t)
	# 風鈴擺動
	chime.rotation.z = sin(t * 2.3) * 0.18 + sin(t * 5.1) * 0.05
	chime.rotation.x = sin(t * 1.7) * 0.1
	# 輕點控制 3 秒自動收
	if ui.visible:
		ui_timer -= delta
		ui.modulate.a = clamp(ui_timer * 2.0, 0.0, 1.0) if ui_timer < 0.5 else min(1.0, ui.modulate.a + delta * 6.0)
		if ui_timer <= 0.0:
			ui.visible = false
	# 截圖模式
	if shot_path != "" and frame == shot_frame:
		var img := get_viewport().get_texture().get_image()
		img.save_png(shot_path)
		print("SHOT ", shot_path, " ", img.get_size())
		get_tree().quit()
