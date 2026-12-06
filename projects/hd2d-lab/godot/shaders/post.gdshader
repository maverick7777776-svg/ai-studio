// 後製：暗部去紅加藍（冷色暗部）、亮部輕微暖、暗角、外圈 15% 才有色差、只在中間調加顆粒。
shader_type canvas_item;
uniform sampler2D screen_tex : hint_screen_texture, filter_linear;
uniform float vignette = 0.34;
uniform float aberration = 0.0015;
uniform float grain = 0.015;
uniform vec4 shadow_tint : source_color = vec4(0.78, 0.85, 1.15, 1.0); // 乘在暗部的係數（<1 去紅、>1 加藍）
uniform vec4 highlight_tint : source_color = vec4(1.0, 0.9, 0.78, 1.0);
uniform float split_amount = 0.1;
uniform float shadow_lift = 0.012; // 最暗處補一點藍紫，讓暗部不是死黑也不是褐色
uniform float s_curve = 0.0; // 第 3 輪：亮度 S 曲線（中間調往兩端推，光束與暗縫分得開）
uniform vec3 dark_lift = vec3(0.0); // 第 3 輪：最暗 ~15% 直接加一層藍（夜景 (8,10,22) 而不是 (1,1,3)）

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void fragment() {
	vec2 uv = SCREEN_UV;
	vec2 dc = uv - 0.5;
	float r = length(dc * vec2(1.0, 0.8)) * 2.0;
	float ring = smoothstep(0.85, 1.15, r); // 外圈約 15%
	vec2 off = dc * aberration * ring;
	vec3 c;
	c.r = texture(screen_tex, uv + off).r;
	c.g = texture(screen_tex, uv).g;
	c.b = texture(screen_tex, uv - off).b;
	float l0 = dot(c, vec3(0.299, 0.587, 0.114));
	float lc = clamp(l0, 0.0, 1.0);
	float ls = mix(lc, lc * lc * (3.0 - 2.0 * lc), s_curve);
	c *= ls / max(l0, 1e-4);
	float l = dot(c, vec3(0.299, 0.587, 0.114));
	// 暗部：減紅加藍（不整體提亮）
	c = mix(c, c * shadow_tint.rgb, 1.0 - smoothstep(0.0, 0.4, l));
	// 深暗部：先去飽和再染藍紫（避免紅磚、木頭的暗面變褐色）
	float ll = dot(c, vec3(0.299, 0.587, 0.114));
	c = mix(c, vec3(ll) * vec3(0.8, 0.88, 1.35), (1.0 - smoothstep(0.0, 0.3, ll)) * 0.75);
	c += vec3(0.35, 0.4, 1.0) * shadow_lift * (1.0 - smoothstep(0.0, 0.22, l));
	c += dark_lift * (1.0 - smoothstep(0.0, 0.16, l));
	// 亮部：輕微暖
	c = mix(c, c * highlight_tint.rgb, smoothstep(0.55, 1.0, l) * split_amount * 4.0);
	float v = smoothstep(1.25, 0.35, r);
	c *= mix(1.0 - vignette, 1.0, v);
	float g = hash(floor(FRAGCOORD.xy / 2.0) + fract(TIME * 7.0) * 100.0) - 0.5;
	float mid = smoothstep(0.05, 0.3, l) * (1.0 - smoothstep(0.6, 0.9, l));
	c += g * grain * mid;
	COLOR = vec4(c, 1.0);
}
