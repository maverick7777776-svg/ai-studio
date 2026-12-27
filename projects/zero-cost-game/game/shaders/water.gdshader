shader_type spatial;
// 黃昏海面：多層波浪起伏＋菲涅耳（越斜看越像鏡子，反射天空）＋遠處淡進霧色。
render_mode cull_disabled, shadows_disabled;

uniform vec3 deep : source_color = vec3(0.04, 0.10, 0.18);
uniform vec3 shallow : source_color = vec3(0.10, 0.28, 0.34);
uniform float wave_height = 0.12;

float wave(vec2 p, vec2 dir, float freq, float speed) {
	return sin(dot(p, dir) * freq + TIME * speed);
}

void vertex() {
	vec2 p = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
	float h = wave(p, vec2(1.0, 0.3), 0.45, 1.1) * 0.6 + wave(p, vec2(-0.4, 1.0), 0.8, 1.7) * 0.3 + wave(p, vec2(0.7, -0.7), 1.6, 2.4) * 0.1;
	VERTEX.y += h * wave_height;
	float dx = cos(dot(p, vec2(1.0, 0.3)) * 0.45 + TIME * 1.1) * 0.45 * 0.6 + cos(dot(p, vec2(0.7, -0.7)) * 1.6 + TIME * 2.4) * 1.6 * 0.07;
	float dz = cos(dot(p, vec2(-0.4, 1.0)) * 0.8 + TIME * 1.7) * 0.8 * 0.3;
	NORMAL = normalize(vec3(-dx * wave_height, 1.0, -dz * wave_height));
}

void fragment() {
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 4.0);
	vec2 p = (INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).xz;
	float dist = length(p);
	ALBEDO = mix(shallow, deep, smoothstep(10.0, 30.0, dist));
	METALLIC = 0.0;
	ROUGHNESS = mix(0.08, 0.02, fres);
	SPECULAR = 0.6;
	// 岸邊一圈淺色浪花
	float foam = smoothstep(11.6, 11.0, dist) * (0.5 + 0.5 * sin(dist * 9.0 - TIME * 2.0));
	ALBEDO += vec3(0.5, 0.55, 0.55) * foam * 0.35;
}
