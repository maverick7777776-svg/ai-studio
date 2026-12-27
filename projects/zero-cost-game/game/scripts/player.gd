extends CharacterBody3D
## 玩家：Kenney Mini Characters 的機器人（CC0），內建 idle／walk／jump 動畫。
## 鍵盤依鏡頭方向移動；點地面會走過去；autopilot 開著時自己去撿最近的螢火蟲（給自動測試用）。

signal jumped
signal fell

const SPEED := 4.2
const JUMP := 5.2
const GRAVITY := 14.0
const MODEL_HEIGHT := 1.25

var targets: Array = []
var waypoint_for := Callable()  # 主場景給的：目標在碼頭上時，先走到碼頭入口
var autopilot := false
var walk_to = null
var anim: AnimationPlayer
var stuck_time := 0.0
var last_pos := Vector3.ZERO


func _ready() -> void:
	var shape := CapsuleShape3D.new()
	shape.radius = 0.32
	shape.height = MODEL_HEIGHT
	var cs := CollisionShape3D.new()
	cs.shape = shape
	cs.position.y = MODEL_HEIGHT / 2.0
	add_child(cs)
	var model: Node3D = load("res://assets/kenney/mini-characters/Models/GLB format/character-robot.glb").instantiate()
	add_child(model)
	# Kenney 模型原始尺寸很小，依包圍盒縮放到 MODEL_HEIGHT 公尺
	var aabb := _aabb(model)
	if aabb.size.y > 0.0:
		var s := MODEL_HEIGHT / aabb.size.y
		model.scale = Vector3.ONE * s
		model.position.y = -aabb.position.y * s
	model.rotation.y = PI  # 模型面朝 +Z，轉成面朝 -Z（Godot 的前方）
	anim = model.find_child("AnimationPlayer", true, false)
	_play("idle")
	floor_snap_length = 0.25


func _aabb(n: Node) -> AABB:
	var box := AABB()
	var first := true
	for m in n.find_children("*", "MeshInstance3D", true, false):
		if m.name.begins_with("Icosphere"):
			m.visible = false  # 原檔附的輔助球，不顯示
			continue
		var b: AABB = m.global_transform * m.get_aabb()
		box = b if first else box.merge(b)
		first = false
	return box


func _play(n: String) -> void:
	if anim and anim.has_animation(n) and anim.current_animation != n:
		anim.play(n, 0.15)


func _physics_process(delta: float) -> void:
	var dir := Vector3.ZERO
	var input := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var want_jump := Input.is_action_just_pressed("jump")
	if input.length() > 0.1:
		walk_to = null
		var cam := get_viewport().get_camera_3d()
		var f := -cam.global_transform.basis.z
		f.y = 0
		f = f.normalized()
		var r := Vector3(-f.z, 0, f.x)
		dir = (r * input.x - f * input.y).normalized()
	elif autopilot:
		var t = _nearest()
		if t:
			var goal: Vector3 = t.global_position
			if waypoint_for.is_valid():
				goal = waypoint_for.call(global_position, goal)
			dir = _toward(goal)
			if t.global_position.y - global_position.y > 1.6 and is_on_floor():
				want_jump = true
	elif walk_to != null:
		dir = _toward(walk_to)
		if Vector2(walk_to.x - global_position.x, walk_to.z - global_position.z).length() < 0.4:
			walk_to = null
			dir = Vector3.ZERO
	# 卡住（撞到樹幹、燈柱，或夾在縫裡）就跳一下、側移
	var escape := false
	if dir != Vector3.ZERO:
		if global_position.distance_to(last_pos) < SPEED * delta * 0.25:
			stuck_time += delta
		else:
			stuck_time = 0.0
		if stuck_time > 0.35:
			escape = true
			dir = (dir + Vector3(-dir.z, 0, dir.x)).normalized()
			stuck_time = 0.0
	last_pos = global_position
	velocity.x = dir.x * SPEED
	velocity.z = dir.z * SPEED
	if (is_on_floor() and want_jump) or escape:
		velocity.y = JUMP
		jumped.emit()
	elif not is_on_floor():
		velocity.y = maxf(velocity.y - GRAVITY * delta, -25.0)
	if dir != Vector3.ZERO:
		rotation.y = lerp_angle(rotation.y, atan2(-dir.x, -dir.z), clamp(delta * 12.0, 0.0, 1.0))
	move_and_slide()
	if global_position.y < -6.0:  # 掉進海裡就回島中央
		fell.emit()
		global_position = Vector3(0, 3, 0)
		velocity = Vector3.ZERO
	if not is_on_floor():
		_play("jump")
	elif dir != Vector3.ZERO:
		_play("walk")
	else:
		_play("idle")


func _toward(p: Vector3) -> Vector3:
	var d := p - global_position
	d.y = 0
	return d.normalized() if d.length() > 0.05 else Vector3.ZERO


func _nearest():
	var best = null
	var bd := INF
	for t in targets:
		if is_instance_valid(t) and not t.get_meta("taken", false):
			var d: float = t.global_position.distance_to(global_position)
			if d < bd:
				bd = d
				best = t
	return best
