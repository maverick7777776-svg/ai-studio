// 像素角色／物件：最近鄰取樣、輪廓法線鼓起、面光側邊緣光（rim）、極輕呼吸。
shader_type spatial;
render_mode cull_disabled, depth_draw_opaque;

uniform sampler2D albedo_tex : source_color, filter_nearest, repeat_disable;
uniform sampler2D normal_tex : hint_normal, filter_nearest, repeat_disable;
uniform bool use_normal = false;
uniform vec2 tex_size = vec2(20.0, 30.0);
uniform vec2 rim_dir = vec2(-1.0, -1.0);   // 貼圖空間中光源方向（左上 = 夕陽在左）
uniform vec4 rim_color : source_color = vec4(1.0, 0.75, 0.45, 1.0);
uniform float rim_strength = 1.4;
uniform float breathe = 0.0;               // 呼吸幅度
uniform float half_height = 0.625;
uniform float sway = 0.0;                  // 衣角／葉子輕擺

void vertex() {
	float b = sin(TIME * 2.1) * breathe;
	float hf = (VERTEX.y + half_height) / (2.0 * half_height);
	VERTEX.y += hf * b * half_height;
	VERTEX.x += hf * hf * sin(TIME * 1.6 + MODEL_MATRIX[3].x) * sway;
}

float a_at(vec2 uv) {
	if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return 0.0;
	return texture(albedo_tex, uv).a;
}

void fragment() {
	vec2 texel = 1.0 / tex_size;
	vec2 uvq = (floor(UV * tex_size) + 0.5) * texel;
	vec4 c = texture(albedo_tex, uvq);
	if (c.a < 0.5) discard;
	ALBEDO = c.rgb;
	if (use_normal) NORMAL_MAP = texture(normal_tex, uvq).rgb;
	ROUGHNESS = 0.8;
	SPECULAR = 0.25;
	// 面光側的邊緣：往光源方向看 1~2 個像素是透明的就是 rim
	vec2 d = normalize(rim_dir);
	vec2 sx = vec2(sign(d.x), 0.0) * texel;
	vec2 sy = vec2(0.0, sign(d.y)) * texel;
	float e1 = (1.0 - a_at(uvq + sx)) * abs(d.x) + (1.0 - a_at(uvq + sy)) * abs(d.y);
	float e2 = (1.0 - a_at(uvq + sx * 2.0)) * abs(d.x) * 0.5;
	float rim = clamp(e1 + e2, 0.0, 1.0);
	EMISSION = rim_color.rgb * rim * rim_strength * (0.4 + 0.6 * dot(c.rgb, vec3(0.33)));
	BACKLIGHT = c.rgb * 0.15;
}
