// 植物／布料／氣根卡片：像素材質（最近鄰）＋世界座標風擺（含陣風）＋背光透射。
shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, world_vertex_coords;

uniform sampler2D albedo_tex : source_color, filter_nearest_mipmap, repeat_disable;
uniform vec4 tint : source_color = vec4(1.0);
uniform float wind_strength = 0.25;
// 0 = 底部固定（草、花）；1 = 頂部固定（衣服、氣根）；2 = 整片擺（樹冠）
uniform int anchor_mode = 0;
uniform float translucency = 0.35;
uniform float roughness = 0.85;
uniform float speed = 1.0;
uniform float up_normal = 0.6; // 法線往上彎，讓卡片受光像一叢而不是一片紙
uniform vec4 emission_color : source_color = vec4(0.0);

varying float v_shade;

float gust(vec3 p, float t) {
	// 陣風：慢速大尺度起伏＋偶發尖峰，往 +x 推進（風從左吹來）
	float g = 0.5 + 0.5 * sin(t * 0.45 - p.x * 0.06 + sin(t * 0.17) * 1.5);
	float pulse = pow(max(0.0, sin(t * 0.31 - p.x * 0.05 + 0.7)), 8.0);
	return g * 0.6 + pulse * 1.2;
}

void vertex() {
	vec3 wp = VERTEX;
	vec3 origin = MODEL_MATRIX[3].xyz;
	float t = TIME * speed;
	float h;
	if (anchor_mode == 0) h = pow(clamp(1.0 - UV.y, 0.0, 1.0), 1.6);
	else if (anchor_mode == 1) h = pow(clamp(UV.y, 0.0, 1.0), 1.3);
	else h = 1.0;
	float phase = origin.x * 0.37 + origin.z * 0.53 + COLOR.a * 6.28;
	float g = gust(wp, TIME);
	float sway = sin(t * 1.7 + phase) * 0.55 + sin(t * 2.9 + phase * 1.9) * 0.25;
	float k = wind_strength * h;
	vec3 off = vec3((sway * 0.45 + g) * k, 0.0, (sin(t * 1.3 + phase * 0.7) * 0.3) * k);
	if (anchor_mode == 2) {
		off *= 0.35;
		off.y = sin(t * 1.1 + phase) * 0.04 * wind_strength * 4.0;
	}
	if (anchor_mode == 0) off.y = -abs(off.x) * 0.25; // 彎下去
	VERTEX = wp + off;
	NORMAL = normalize(mix(NORMAL, vec3(0.0, 1.0, 0.0), up_normal));
	v_shade = COLOR.r;
}

void fragment() {
	vec4 c = texture(albedo_tex, UV);
	ALBEDO = c.rgb * tint.rgb * mix(vec3(1.0), COLOR.rgb, 1.0);
	ALPHA = c.a;
	ALPHA_SCISSOR_THRESHOLD = 0.5;
	ROUGHNESS = roughness;
	SPECULAR = 0.2;
	BACKLIGHT = ALBEDO * translucency;
	EMISSION = emission_color.rgb * c.rgb * emission_color.a;
}
