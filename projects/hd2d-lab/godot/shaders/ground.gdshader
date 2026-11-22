// 濕石板路＋草地混合：像素材質（世界座標 24 texel/m）、水窪鏡面（交給 SSR）、雨滴漣漪。
shader_type spatial;
render_mode depth_draw_opaque;

uniform sampler2D stone_tex : source_color, filter_nearest_mipmap, repeat_enable;
uniform sampler2D mask_tex : filter_nearest, repeat_enable;        // R=水窪 G=石縫
uniform sampler2D grass_tex : source_color, filter_nearest_mipmap, repeat_enable;
uniform sampler2D noise_tex : filter_linear_mipmap, repeat_enable;
uniform float wetness = 0.7;
uniform float rain = 0.0;
uniform float grass_edge_x = -6.0;  // 左邊（榕樹下）變草地
uniform float grass_right_x = 99.0; // 右岸草地
uniform float puddle_amount = 1.0;
// 5 個形狀清楚的水窪：(x, z, 半徑x, 半徑z)
uniform vec4 puddles[5];

varying vec3 wpos;

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

vec2 hash2(vec2 p) {
	p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
	return fract(sin(p) * 43758.5453);
}

// 雨滴漣漪：每格一個擴散的圓環；座標先量化成像素格，維持像素感
vec2 ripple(vec2 p, float t) {
	vec2 n = vec2(0.0);
	for (int layer = 0; layer < 2; layer++) {
		vec2 q = p * (1.6 + float(layer) * 0.9) + float(layer) * 3.1;
		vec2 cell = floor(q);
		vec2 f = fract(q);
		vec2 h = hash2(cell);
		float life = fract(t * 0.9 + h.x);
		vec2 c = 0.2 + 0.6 * h;
		vec2 d = f - c;
		float r = length(d);
		float ring = sin((r - life * 0.6) * 40.0) * smoothstep(0.0, 0.05, life * 0.6 - r + 0.05) * (1.0 - life) * smoothstep(0.6, 0.0, r);
		n += normalize(d + 1e-4) * ring;
	}
	return n;
}

void fragment() {
	vec2 uv = wpos.xz / 4.0;          // 96px = 4m → 24 texel/m
	vec2 pix = floor(wpos.xz * 24.0) / 24.0;
	vec3 stone = texture(stone_tex, uv).rgb;
	vec4 m = texture(mask_tex, uv);
	vec3 grass = texture(grass_tex, wpos.xz / 2.0).rgb;
	float nz = texture(noise_tex, wpos.xz * 0.07).r;
	float gmask = smoothstep(0.0, 1.2, (grass_edge_x - wpos.x) + (nz - 0.5) * 3.0);
	gmask = max(gmask, smoothstep(0.0, 0.6, (wpos.x - grass_right_x) + (nz - 0.5) * 1.0));
	gmask = floor(gmask * 4.0) / 4.0;
	vec3 base = mix(stone, grass, gmask);
	float pd = 0.0;
	for (int i = 0; i < 5; i++) {
		vec4 P = puddles[i];
		vec2 q = (pix - P.xy) / P.zw;
		float e = length(q) + (texture(noise_tex, pix * 0.35 + float(i)).r - 0.5) * 0.55;
		pd = max(pd, step(e, 1.0));
	}
	float puddle = max(pd, m.r * 0.35) * (1.0 - gmask) * puddle_amount;
	float gap = m.g;
	float wet = wetness;
	// 濕了就變暗、飽和
	vec3 wetcol = base * mix(1.0, 0.72, wet);
	wetcol = mix(wetcol, wetcol * vec3(0.9, 0.92, 1.05), wet * 0.5);
	ALBEDO = mix(wetcol, wetcol * 0.18, puddle * wet);
	float rough = mix(0.75, 0.22, wet);
	rough = mix(rough, 0.9, gap * 0.6);
	rough = mix(rough, 0.6, gmask);
	rough = mix(rough, 0.01, puddle * wet);
	rough = mix(rough, 0.05, step(0.99, wet) * (1.0 - gmask));
	ROUGHNESS = rough;
	SPECULAR = mix(0.5, 0.65, wet);
	vec2 rn = vec2(0.0);
	if (rain > 0.01) rn = ripple(pix, TIME) * rain * (0.25 + puddle);
	// 平時水窪也有一點點微風擾動
	float wob = sin(pix.x * 6.0 + TIME * 1.3) * sin(pix.y * 5.0 - TIME * 1.1) * 0.03 * puddle;
	// 第 3 輪：雨天在濕石板上加一層「沿 z 變化快、沿 x 變化慢」的法線擾動 → 燈的倒影拉成往鏡頭的長條
	float streak = 0.0;
	if (rain > 0.01) {
		vec2 sp = vec2(pix.x * 0.5, pix.y * 4.0);
		streak = (texture(noise_tex, sp).r - 0.5) * rain * (1.0 - gmask) * 0.9;
	}
	NORMAL_MAP = vec3(0.5 + rn.x * 0.35 + wob, 0.5 + rn.y * 0.35 + wob + streak, 1.0);
	NORMAL_MAP_DEPTH = 1.0;
}
