// 體素葉團：每顆方塊一個顏色（= 一個像素），整團隨陣風輕擺；方塊天生有自陰影。
shader_type spatial;
render_mode world_vertex_coords;

uniform float wind_strength = 1.0;
uniform float speed = 1.0;
uniform float translucency = 0.55;

#include "res://shaders/wind.gdshaderinc"

void vertex() {
	vec3 o = MODEL_MATRIX[3].xyz;
	float t = TIME * speed;
	float g = gust(o, TIME);
	// 以 0.5m 為單位一起動，維持塊狀而不是每顆亂抖
	vec3 cell = floor(o * 2.0);
	float ph = dot(cell, vec3(0.37, 0.11, 0.53));
	vec3 off = vec3(0.05 * g + 0.02 * sin(t * 1.3 + ph), 0.012 * sin(t * 1.7 + ph * 1.3), 0.015 * sin(t * 1.1 + ph));
	VERTEX += off * wind_strength;
}

void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 0.85;
	SPECULAR = 0.25;
	BACKLIGHT = COLOR.rgb * translucency;
}
