// 後製：色彩分級（暗部偏藍紫、亮部偏暖）、暗角、輕微色差、底片顆粒。
shader_type canvas_item;
uniform sampler2D screen_tex : hint_screen_texture, filter_linear;
uniform float vignette = 0.38;
uniform float aberration = 0.0012;
uniform float grain = 0.035;
uniform vec4 shadow_tint : source_color = vec4(0.36, 0.3, 0.55, 1.0);
uniform vec4 highlight_tint : source_color = vec4(1.0, 0.86, 0.68, 1.0);
uniform float split_amount = 0.22;
uniform float lift = 0.006;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void fragment() {
	vec2 uv = SCREEN_UV;
	vec2 dc = uv - 0.5;
	float r2 = dot(dc, dc);
	vec2 off = dc * aberration * (1.0 + r2 * 4.0);
	vec3 c;
	c.r = texture(screen_tex, uv + off).r;
	c.g = texture(screen_tex, uv).g;
	c.b = texture(screen_tex, uv - off).b;
	float l = dot(c, vec3(0.299, 0.587, 0.114));
	vec3 sh = mix(vec3(1.0), shadow_tint.rgb * 1.6, (1.0 - smoothstep(0.0, 0.45, l)) * split_amount);
	vec3 hi = mix(vec3(1.0), highlight_tint.rgb * 1.1, smoothstep(0.45, 1.0, l) * split_amount);
	c = c * sh * hi + shadow_tint.rgb * lift;
	float v = smoothstep(0.85, 0.2, length(dc * vec2(1.0, 0.85)) * 1.15);
	c *= mix(1.0 - vignette, 1.0, v);
	float g = hash(floor(FRAGCOORD.xy / 2.0) + fract(TIME * 7.0) * 100.0) - 0.5;
	c += g * grain * (0.6 + 0.4 * (1.0 - l));
	COLOR = vec4(c, 1.0);
}
