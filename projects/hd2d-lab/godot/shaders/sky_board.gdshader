// 第 4 輪：坡後像素天空看板（舞台布景）。立在目標後方約 20 m、坡頂稜線後，
// 讓 22° 俯角的畫面上緣也露出一條晚霞。顏色 uniform 與 sky.gdshader 同名，_apply_state() 同步更新，
// 時段、天氣自動跟著變。UV 量化成像素格（約 16 texel/m，螢幕上與焦點面同顆粒）。
shader_type spatial;
render_mode unshaded, fog_disabled, cull_disabled, shadows_disabled;

uniform vec4 top_color : source_color = vec4(0.22, 0.24, 0.45, 1.0);
uniform vec4 mid_color : source_color = vec4(0.78, 0.48, 0.52, 1.0);
uniform vec4 horizon_color : source_color = vec4(1.0, 0.75, 0.5, 1.0);
uniform vec4 cloud_light : source_color = vec4(1.0, 0.72, 0.55, 1.0);
uniform vec4 cloud_dark : source_color = vec4(0.5, 0.35, 0.48, 1.0);
uniform vec4 sun_color : source_color = vec4(1.0, 0.8, 0.5, 1.0);
uniform float cloud_cover = 0.5;
uniform float cloud_speed = 0.004;
uniform float stars = 0.0;
uniform float energy = 1.0;
uniform sampler2D noise_a : filter_linear_mipmap, repeat_enable;
uniform sampler2D noise_b : filter_linear_mipmap, repeat_enable;
uniform vec2 board_size = vec2(120.0, 28.0);
uniform float base_y = -1.0;      // 看板底邊的世界高度
uniform float texel = 16.0;       // texel / m
uniform float horizon_y = 3.3;    // 地平線（遠山腳）的世界高度
uniform float sun_x = -38.0;      // 夕陽在看板上的位置（光從畫面左方來）

float fbm(float x, float s) {
	return texture(noise_b, vec2(x * 0.011, s)).r * 0.55 + texture(noise_a, vec2(x * 0.027, s + 0.4)).r * 0.3 + texture(noise_a, vec2(x * 0.08, s + 0.7)).r * 0.15;
}

void fragment() {
	vec2 cells = board_size * texel;
	vec2 q = (floor(UV * cells) + 0.5) / cells;
	float x = (q.x - 0.5) * board_size.x;
	float y = base_y + (1.0 - q.y) * board_size.y;   // 世界高度
	float t = TIME * cloud_speed * 60.0;
	// 天空漸層（以高度計，壓縮在地平線上方 ~9 m 內，桌機只看得到最下面 2–3 m）
	float h = clamp((y - horizon_y) / 12.0, 0.0, 1.0);
	vec3 hor = horizon_color.rgb * vec3(1.0, 0.86, 0.72); // 地平線再暖一點（AgX 會把亮部洗淡）
	vec3 col = mix(hor, mid_color.rgb, smoothstep(0.08, 0.45, h));
	col = mix(col, top_color.rgb, smoothstep(0.4, 1.0, h));
	// 夕陽光暈（左方，貼地平線）
	float sg = exp(-pow((x - sun_x) / 22.0, 2.0)) * exp(-max(y - horizon_y, 0.0) / 2.2);
	col += sun_color.rgb * sg * 0.55;
	// 兩條雲帶：下緣受光（暖）、本體帶紫；邊緣量化成像素格
	for (int i = 0; i < 2; i++) {
		float cy = horizon_y + (i == 0 ? 1.7 : 4.6);
		float th = (i == 0 ? 0.9 : 1.6) * (0.6 + cloud_cover);
		float n = fbm(x + t * (i == 0 ? 1.0 : 0.6) + float(i) * 37.0, 0.13 + float(i) * 0.31);
		float top = cy + th * (n - 0.35) * 1.6;
		float bot = cy - th * 0.35 - (n - 0.5) * 0.6;
		float on = step(bot, y) * step(y, top) * step(1.0 - cloud_cover * 1.15, n + 0.15);
		float rim = 1.0 - smoothstep(0.0, 0.35, y - bot);
		vec3 cc = mix(cloud_dark.rgb, cloud_light.rgb, rim * 0.85 + 0.1);
		col = mix(col, cc, on);
	}
	// 星點（夜）
	vec2 sc = floor(vec2(x, y) * 4.0);
	float st = step(0.996, fract(sin(dot(sc, vec2(12.9898, 78.233))) * 43758.5453)) * smoothstep(horizon_y + 1.0, horizon_y + 4.0, y);
	col += vec3(0.9, 0.92, 1.0) * st * stars;
	// 遠山兩層剪影（空氣透視：遠層偏地平線色，近層偏雲暗色）
	float far_m = horizon_y - 0.2 + fbm(x * 0.6, 0.57) * 1.0;
	float near_m = horizon_y - 0.7 + fbm(x * 1.3 + 50.0, 0.83) * 0.8;
	vec3 far_c = mix(horizon_color.rgb, mid_color.rgb, 0.6) * 0.72;
	vec3 near_c = mix(far_c, cloud_dark.rgb, 0.5) * 0.78;
	col = mix(col, far_c, step(y, far_m));
	col = mix(col, near_c, step(y, near_m));
	ALBEDO = col * energy * 0.78;
}
