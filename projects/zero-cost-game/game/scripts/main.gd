extends Node3D
## 螢火小島：在黃昏的小島上收集 8 隻螢火蟲。
## 整個場景由程式組出來，素材全部來自 0 元工具組：
##   島嶼模型 Blender（art/blender/build_island.py）、貼圖與天空 Poly Haven、機器人 Kenney、
##   螢火蟲像素動畫 LibreSprite、音效 sfxr（Bfxr 同款）、配樂 LMMS。
##
## 指令列參數（放在 -- 後面）：
##   --autotest            自動駕駛把 8 隻都撿完，印出 AUTOTEST 結果後關閉（給測試用）
##   --shot=路徑.png        第 --shot-frame 格（預設 90）存一張截圖後關閉
##   --cam=overview         鏡頭改成空拍全島

const FIREFLY_COUNT := 8
const TIME_LIMIT := 120.0

var player: CharacterBody3D
var fireflies: Array[Area3D] = []
var collected := 0
var elapsed := 0.0
var finished := false
var hud_label: Label
var hud_time: Label
var banner: Label
var sfx := {}
var args := {}
var frame := 0
var cam_mode := "follow"
var falls := 0


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.trim_prefix("--").split("=", true, 1)
		args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	cam_mode = args.get("cam", "follow")
	_build_environment()
	_build_island()
	_build_water()
	_load_audio()
	player = preload("res://scripts/player.gd").new()
	player.name = "Player"
	add_child(player)
	player.global_position = _pier_point(3.0) + Vector3(0, 0.6, 0)
	player.rotation.y = atan2(-_pier_dir().x, -_pier_dir().z) + PI
	player.jumped.connect(func(): _play("jump"))
	_build_camera()
	_build_hud()
	await get_tree().physics_frame
	await get_tree().physics_frame
	_spawn_fireflies()
	if args.has("autotest"):
		player.autopilot = true


# ---------- 世界 ----------

func _build_environment() -> void:
	var env := Environment.new()
	var sky := Sky.new()
	var mat := PanoramaSkyMaterial.new()
	mat.panorama = load("res://assets/polyhaven/belfast_sunset_puresky/belfast_sunset_puresky_1k.hdr")
	mat.energy_multiplier = 0.65
	sky.sky_material = mat
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.7
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 0.9
	env.glow_enabled = true
	env.glow_intensity = 0.9
	env.glow_bloom = 0.15
	env.glow_hdr_threshold = 1.1
	env.fog_enabled = true
	env.fog_light_color = Color(0.95, 0.62, 0.45)
	env.fog_density = 0.0025
	env.fog_sky_affect = 0.15
	env.ssao_enabled = true
	env.adjustment_enabled = true
	env.adjustment_saturation = 1.08
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.light_color = Color(1.0, 0.72, 0.5)
	sun.light_energy = 1.6
	sun.rotation_degrees = Vector3(-14, -118, 0)  # 低角度夕陽，從西邊打過來
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 60.0
	add_child(sun)


func _build_island() -> void:
	var island: Node3D = load("res://assets/models/island.glb").instantiate()
	island.name = "Island"
	add_child(island)
	# Blender 的 -col 物件匯入後是三角網格碰撞（單面）；開雙面，角色才不會從接縫掉到地面底下
	for c in island.find_children("*", "CollisionShape3D", true, false):
		if c.shape is ConcavePolygonShape3D:
			c.shape.backface_collision = true
	# 每顆燈罩補一盞真正的暖色點光源
	for n in island.find_children("*Globe*", "MeshInstance3D", true, false):
		var l := OmniLight3D.new()
		l.light_color = Color(1.0, 0.68, 0.36)
		l.light_energy = 2.2
		l.omni_range = 6.0
		l.shadow_enabled = false
		n.add_child(l)


func _build_water() -> void:
	var plane := PlaneMesh.new()
	plane.size = Vector2(400, 400)
	plane.subdivide_width = 200
	plane.subdivide_depth = 200
	var water := MeshInstance3D.new()
	water.mesh = plane
	var sm := ShaderMaterial.new()
	sm.shader = load("res://shaders/water.gdshader")
	water.material_override = sm
	water.position.y = -1.0
	water.name = "Sea"
	add_child(water)


# 碼頭位置由 Blender 建島時寫進 island.json（已換成 Godot 的 y 朝上座標）
var layout: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/models/island.json"))


func _pier_dir() -> Vector3:
	var d: Array = layout.pier.dir
	return Vector3(d[0], d[1], d[2])


## 碼頭上的一點：dist 從岸邊算起（負的是島上）
func _pier_point(dist: float) -> Vector3:
	return _pier_dir() * (float(layout.shore_at_pier) + dist) + Vector3(0, float(layout.pier.deck_y), 0)


func _ground_y(x: float, z: float) -> float:
	var q := PhysicsRayQueryParameters3D.create(Vector3(x, 30, z), Vector3(x, -30, z))
	var hit := get_world_3d().direct_space_state.intersect_ray(q)
	return hit.position.y if hit else 0.0


func _spawn_fireflies() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261227
	var sheet: Texture2D = load("res://assets/sprites/firefly_sheet.png")
	var frames := SpriteFrames.new()
	frames.set_animation_speed("default", 10)
	for i in 6:
		var at := AtlasTexture.new()
		at.atlas = sheet
		at.region = Rect2(i * 32, 0, 32, 32)
		frames.add_frame("default", at)
	var spots: Array[Vector3] = []
	while spots.size() < FIREFLY_COUNT:
		var ang := rng.randf() * TAU
		var r := rng.randf_range(2.5, 8.8)
		var p := Vector3(cos(ang) * r, 0, sin(ang) * r)
		var ok := true
		for s in spots:
			if s.distance_to(p) < 3.2:
				ok = false
		if ok:
			p.y = _ground_y(p.x, p.z) + 1.0
			spots.append(p)
	spots[FIREFLY_COUNT - 1] = _pier_point(float(layout.pier.length) - (float(layout.shore_at_pier) - float(layout.pier.start)) - 1.0) + Vector3(0, 1.0, 0)  # 最後一隻在碼頭盡頭
	for p in spots:
		var a := Area3D.new()
		var cs := CollisionShape3D.new()
		var sphere := SphereShape3D.new()
		sphere.radius = 0.75
		cs.shape = sphere
		a.add_child(cs)
		var spr := AnimatedSprite3D.new()
		spr.sprite_frames = frames
		spr.pixel_size = 0.045
		spr.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		spr.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
		spr.shaded = false
		spr.modulate = Color(1.4, 1.4, 1.2)
		spr.frame = rng.randi_range(0, 5)
		spr.play("default")
		a.add_child(spr)
		var l := OmniLight3D.new()
		l.light_color = Color(0.75, 1.0, 0.45)
		l.light_energy = 1.4
		l.omni_range = 3.0
		a.add_child(l)
		a.position = p
		a.set_meta("base_y", p.y)
		a.set_meta("phase", rng.randf() * TAU)
		a.body_entered.connect(_on_firefly_body.bind(a))
		add_child(a)
		fireflies.append(a)
	player.targets = fireflies
	player.waypoint_for = _route
	player.fell.connect(func(): falls += 1)


## 自動駕駛的路線：碼頭伸進海裡，目標在碼頭上而自己還在島上時，先走到碼頭入口，不直線穿過海面。
func _route(from: Vector3, goal: Vector3) -> Vector3:
	var on_pier := func(p: Vector3) -> bool:
		var along := Vector2(p.x, p.z).dot(Vector2(_pier_dir().x, _pier_dir().z))
		var across := absf(Vector2(p.x, p.z).cross(Vector2(_pier_dir().x, _pier_dir().z)))
		return along > float(layout.shore_at_pier) - 0.5 and across < 1.3
	var goal_far := Vector2(goal.x, goal.z).length() > float(layout.shore_at_pier) - 0.3
	if goal_far and not on_pier.call(from):
		return _pier_point(0.3)
	if on_pier.call(from) and not goal_far:
		return _pier_point(-2.0)
	return goal


func _on_firefly_body(body: Node, ff: Area3D) -> void:
	if body != player or not is_instance_valid(ff) or ff.get_meta("taken", false):
		return
	ff.set_meta("taken", true)
	collected += 1
	if args.has("autotest"):
		print("  撿到第 %d 隻 @ %.1f 秒 %s" % [collected, elapsed, ff.global_position.snapped(Vector3.ONE * 0.1)])
	_play("pickup")
	_burst(ff.global_position)
	fireflies.erase(ff)
	ff.queue_free()
	_update_hud()
	if collected == FIREFLY_COUNT:
		_finish(true)


func _burst(at: Vector3) -> void:
	var p := CPUParticles3D.new()
	p.one_shot = true
	p.amount = 40
	p.lifetime = 0.9
	p.explosiveness = 0.95
	p.direction = Vector3.UP
	p.spread = 180
	p.initial_velocity_min = 1.5
	p.initial_velocity_max = 3.5
	p.gravity = Vector3(0, -2, 0)
	var m := SphereMesh.new()
	m.radius = 0.035
	m.height = 0.07
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.albedo_color = Color(0.85, 1.0, 0.5)
	mat.emission_enabled = true
	mat.emission = Color(0.8, 1.0, 0.4)
	mat.emission_energy_multiplier = 4.0
	m.material = mat
	p.mesh = m
	p.position = at
	add_child(p)
	p.emitting = true
	get_tree().create_timer(1.5).timeout.connect(p.queue_free)


func _finish(win: bool) -> void:
	finished = true
	player.autopilot = false
	_play("win" if win else "hurt")
	banner.text = "全部收集完成！用時 %.1f 秒" % elapsed if win else "時間到！收集了 %d / %d" % [collected, FIREFLY_COUNT]
	banner.visible = true
	if args.has("autotest"):
		print("AUTOTEST %s collected=%d/%d time=%.1f falls=%d" % ["PASS" if win else "FAIL", collected, FIREFLY_COUNT, elapsed, falls])
		get_tree().quit(0 if win else 1)


# ---------- 鏡頭、介面、聲音 ----------

var cam: Camera3D

func _build_camera() -> void:
	cam = Camera3D.new()
	cam.fov = 60
	cam.far = 500
	add_child(cam)
	cam.current = true
	_update_camera(1.0)


func _update_camera(t: float) -> void:
	if cam_mode == "overview":
		cam.global_position = Vector3(19, 15, 17)
		cam.look_at(Vector3(0, -0.5, 0))
		return
	var back := -player.global_transform.basis.z
	var want := player.global_position - back * 6.0 + Vector3(0, 3.4, 0)
	cam.global_position = cam.global_position.lerp(want, clamp(t, 0.0, 1.0))
	cam.look_at(player.global_position + Vector3(0, 1.0, 0))


func _build_hud() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	var font: Font = load("res://assets/fonts/hud.otf")
	var box := HBoxContainer.new()
	box.position = Vector2(24, 18)
	box.add_theme_constant_override("separation", 10)
	layer.add_child(box)
	var icon := TextureRect.new()
	var at := AtlasTexture.new()
	at.atlas = load("res://assets/sprites/firefly_sheet.png")
	at.region = Rect2(64, 0, 32, 32)
	icon.texture = at
	icon.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	icon.custom_minimum_size = Vector2(56, 56)
	icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	box.add_child(icon)
	hud_label = _label(font, 34)
	box.add_child(hud_label)
	hud_time = _label(font, 26)
	hud_time.position = Vector2(26, 82)
	layer.add_child(hud_time)
	var help := _label(font, 20)
	help.text = "WASD／方向鍵移動　空白鍵跳　手機點地面走過去"
	help.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	help.position = Vector2(24, -44)
	help.modulate = Color(1, 1, 1, 0.75)
	layer.add_child(help)
	banner = _label(font, 52)
	banner.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
	banner.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	banner.grow_horizontal = Control.GROW_DIRECTION_BOTH
	banner.visible = false
	layer.add_child(banner)
	if args.has("hide-ui"):
		layer.visible = false
	_update_hud()


func _label(font: Font, size: int) -> Label:
	var l := Label.new()
	l.add_theme_font_override("font", font)
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", Color(1.0, 0.97, 0.88))
	l.add_theme_color_override("font_outline_color", Color(0.12, 0.08, 0.16, 0.9))
	l.add_theme_constant_override("outline_size", 8)
	return l


func _update_hud() -> void:
	hud_label.text = "螢火 %d / %d" % [collected, FIREFLY_COUNT]


func _load_audio() -> void:
	var music := AudioStreamPlayer.new()
	var ogg: AudioStreamOggVorbis = load("res://assets/audio/theme.ogg")
	ogg.loop = true
	music.stream = ogg
	music.volume_db = -6.0
	music.autoplay = not args.has("autotest")
	add_child(music)
	for n in ["pickup", "jump", "win", "hurt"]:
		var pl := AudioStreamPlayer.new()
		pl.stream = load("res://assets/audio/%s.wav" % n)
		pl.volume_db = -8.0 if n == "jump" else -3.0
		add_child(pl)
		sfx[n] = pl


func _play(n: String) -> void:
	if sfx.has(n):
		sfx[n].play()


func _process(delta: float) -> void:
	frame += 1
	if not finished:
		elapsed += delta
		if elapsed >= TIME_LIMIT and not args.has("autotest"):
			_finish(false)
		if args.has("autotest") and elapsed > 90.0:
			print("AUTOTEST FAIL timeout collected=%d/%d falls=%d player=%s" % [collected, FIREFLY_COUNT, falls, player.global_position])
			get_tree().quit(1)
		hud_time.text = "剩 %d 秒" % max(0, int(TIME_LIMIT - elapsed))
	var t := Time.get_ticks_msec() / 1000.0
	for ff in fireflies:
		ff.position.y = ff.get_meta("base_y") + 0.25 * sin(t * 2.0 + ff.get_meta("phase"))
	_update_camera(delta * 4.0)
	if args.has("shot") and frame == int(args.get("shot-frame", "90")):
		var img := get_viewport().get_texture().get_image()
		img.save_png(args["shot"])
		print("SHOT ", args["shot"], " ", img.get_size())
		get_tree().quit()


func _unhandled_input(event: InputEvent) -> void:
	# 點地面（滑鼠或手機觸控）就走過去
	var pos := Vector2.ZERO
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		pos = event.position
	elif event is InputEventScreenTouch and event.pressed:
		pos = event.position
	else:
		return
	var from := cam.project_ray_origin(pos)
	var q := PhysicsRayQueryParameters3D.create(from, from + cam.project_ray_normal(pos) * 200.0)
	var hit := get_world_3d().direct_space_state.intersect_ray(q)
	if hit:
		player.walk_to = hit.position
