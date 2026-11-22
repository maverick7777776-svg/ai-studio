// 天空：時段漸層＋柔和繪畫感晚霞雲（與像素地面形成對比）＋太陽／月亮＋星星。
shader_type sky;
render_mode use_quarter_res_pass;

uniform vec4 top_color : source_color = vec4(0.22, 0.24, 0.45, 1.0);
uniform vec4 mid_color : source_color = vec4(0.78, 0.48, 0.52, 1.0);
uniform vec4 horizon_color : source_color = vec4(1.0, 0.75, 0.5, 1.0);
uniform vec4 ground_color : source_color = vec4(0.25, 0.2, 0.25, 1.0);
uniform vec4 cloud_light : source_color = vec4(1.0, 0.72, 0.55, 1.0);
uniform vec4 cloud_dark : source_color = vec4(0.5, 0.35, 0.48, 1.0);
uniform vec4 sun_color : source_color = vec4(1.0, 0.8, 0.5, 1.0);
uniform float sun_size = 0.03;
uniform float cloud_cover = 0.5;
uniform float cloud_speed = 0.004;
uniform float stars = 0.0;
uniform float energy = 1.0;
uniform sampler2D noise_a : filter_linear_mipmap, repeat_enable;
uniform sampler2D noise_b : filter_linear_mipmap, repeat_enable;

float fbm(vec2 p) {
	float v = 0.0;
	v += texture(noise_b, p * 0.5).r * 0.5;
	v += texture(noise_a, p * 1.1 + 0.3).r * 0.3;
	v += texture(noise_a, p * 2.7 + 0.7).r * 0.2;
	return v;
}

void sky() {
	vec3 d = EYEDIR;
	float y = d.y;
	vec3 col;
	if (y > 0.0) {
		float t1 = pow(clamp(y / 0.35, 0.0, 1.0), 0.7);
		col = mix(horizon_color.rgb, mid_color.rgb, smoothstep(0.0, 0.45, t1));
		col = mix(col, top_color.rgb, smoothstep(0.35, 1.0, t1));
	} else {
		col = mix(horizon_color.rgb, ground_color.rgb, clamp(-y * 6.0, 0.0, 1.0));
	}
	vec3 sd = LIGHT0_DIRECTION;
	float sdot = dot(d, sd);
	// 太陽周圍的光暈
	col += sun_color.rgb * pow(max(sdot, 0.0), 12.0) * 0.35 * LIGHT0_ENERGY;
	col += sun_color.rgb * pow(max(sdot, 0.0), 120.0) * 0.6 * LIGHT0_ENERGY;
	if (LIGHT0_ENABLED && sdot > 1.0 - sun_size * 0.02) col = mix(col, sun_color.rgb * 4.0, 0.9);
	if (AT_CUBEMAP_PASS == false && y > -0.05) {
		vec2 uv = d.xz / (y + 0.12);
		uv += vec2(TIME * cloud_speed, TIME * cloud_speed * 0.3);
		float n = clamp((fbm(uv * 0.35) - 0.5) * 2.4 + 0.5, 0.0, 1.0);
		float m = smoothstep(1.0 - cloud_cover, 1.0 - cloud_cover + 0.22, n);
		// 雲的受光：朝太陽那側亮
		float lit = clamp((fbm(uv * 0.35 + sd.xz * 0.06) - fbm(uv * 0.35)) * 6.0 + 0.5 + y * 2.0, 0.0, 1.0);
		vec3 cc = mix(cloud_dark.rgb, cloud_light.rgb, lit);
		cc += sun_color.rgb * pow(max(sdot, 0.0), 6.0) * 0.4;
		m *= smoothstep(-0.05, 0.08, y);
		col = mix(col, cc, m * 0.92);
		if (stars > 0.0) {
			vec2 sp = floor(d.xz / (y + 0.3) * 220.0);
			float s = step(0.9975, fract(sin(dot(sp, vec2(12.9898, 78.233))) * 43758.5453));
			col += vec3(s) * stars * (1.0 - m) * smoothstep(0.05, 0.3, y);
		}
	} else if (AT_CUBEMAP_PASS && y > -0.05) {
		// 給反射用的低成本版本：一層雲噪聲，讓 SSR 退回天空反射時也有晚霞
		vec2 uv = d.xz / (y + 0.12) + vec2(TIME * cloud_speed, 0.0);
		float n = clamp((texture(noise_b, uv * 0.175).r - 0.5) * 2.4 + 0.5, 0.0, 1.0);
		float m = smoothstep(1.0 - cloud_cover, 1.0 - cloud_cover + 0.22, n) * smoothstep(-0.05, 0.08, y);
		col = mix(col, mix(cloud_dark.rgb, cloud_light.rgb, 0.6) + sun_color.rgb * pow(max(sdot, 0.0), 6.0) * 0.4, m * 0.9);
	}
	COLOR = col * energy;
}
