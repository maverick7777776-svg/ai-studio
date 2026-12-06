// 水圳水面：不透明鏡面（讓 SSR 反射窗燈與天空）＋流動法線＋漣漪，法線用像素格量化。
shader_type spatial;
render_mode depth_draw_opaque;

uniform sampler2D noise_a : filter_linear_mipmap, repeat_enable;
uniform sampler2D noise_b : filter_linear_mipmap, repeat_enable;
uniform vec4 deep_color : source_color = vec4(0.05, 0.08, 0.1, 1.0);
uniform vec4 sky_tint : source_color = vec4(1.0, 0.76, 0.55, 1.0);
uniform vec4 sky_mid : source_color = vec4(0.6, 0.48, 0.62, 1.0); // 第 3 輪：天頂反射色
uniform vec4 shallow_color : source_color = vec4(0.08, 0.12, 0.12, 1.0);
uniform float flow_speed = 0.35;
uniform float rain = 0.0;
uniform float wave = 0.6;

varying vec3 wpos;

vec2 hash2(vec2 p) {
	p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
	return fract(sin(p) * 43758.5453);
}

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	VERTEX.y += sin(wpos.z * 1.7 + TIME * 1.5) * 0.015 + sin(wpos.x * 3.0 + TIME) * 0.008;
}

float h(vec2 p, float t) {
	vec2 f = vec2(0.0, -1.0) * t * flow_speed; // 往鏡頭流（+z）
	float a = texture(noise_a, p * 0.18 - f * 0.18).r;
	float b = texture(noise_b, p * 0.11 + vec2(0.3, 0.1) - f * 0.12).r;
	float c = texture(noise_a, p * 0.45 + vec2(0.5) - f * 0.4).r;
	float r = 0.0;
	// 漣漪圈（雨大時變多）
	for (int i = 0; i < 2; i++) {
		vec2 q = p * (0.9 + float(i) * 0.8) + float(i) * 1.7;
		vec2 cell = floor(q);
		vec2 hh = hash2(cell);
		float life = fract(t * (0.35 + rain * 0.8) + hh.y);
		float d = length(fract(q) - (0.25 + 0.5 * hh));
		float on = step(1.0 - (0.35 + rain * 0.65), hh.x);
		r += sin((d - life * 0.5) * 34.0) * smoothstep(0.08, 0.0, abs(d - life * 0.5)) * (1.0 - life) * on;
	}
	return (a * 0.5 + b * 0.35 + c * 0.15) * wave + r * 0.18;
}

void fragment() {
	vec2 p = floor(wpos.xz * 24.0) / 24.0; // 像素格
	float e = 1.0 / 24.0;
	float t = TIME;
	float h0 = h(p, t);
	float hx = h(p + vec2(e, 0.0), t);
	float hz = h(p + vec2(0.0, e), t);
	vec3 n = normalize(vec3((h0 - hx) * 7.0, 1.0, (h0 - hz) * 7.0));
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 4.0);
	ALBEDO = mix(deep_color.rgb, shallow_color.rgb, clamp(h0, 0.0, 1.0) * 0.5);
	ROUGHNESS = 0.03 + rain * 0.03;
	// 自加菲涅耳權重：越遠越亮（SSR／反射探針之外，再補一點天空色，避免水面讀成暗石板）
	ALBEDO *= (1.0 - fres);
	// 第 3 輪：俯角 22° 時真實菲涅耳只有 ~6%，水圳會讀成暗石板。補一層「天空倒影」：
	// 平滑處映天頂色、波峰的像素亮點映地平線暖色 → 一眼看得出是水。
	float glint = step(0.62, h0 + (texture(noise_b, p * 0.6 - vec2(0.0, -t * flow_speed * 0.5)).r - 0.5) * 0.5);
	EMISSION = mix(sky_mid.rgb * 0.16, sky_tint.rgb * 0.55, glint) + sky_tint.rgb * fres * 0.18;
	METALLIC = 0.0;
	SPECULAR = 0.8;
	// 一點點像素泡沫（白點）沿岸
	float edge = min(abs(wpos.x - 7.45), abs(wpos.x - 9.55));
	float foam = step(0.93, texture(noise_a, p * 0.9 - vec2(0.0, -t * flow_speed * 0.9)).r) * step(edge, 0.25);
	ALBEDO = mix(ALBEDO, vec3(0.75, 0.78, 0.75), foam * 0.6);
}
