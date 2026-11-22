// 共用陣風：一道沿 +x 前進的波（約 4 m/s），草、樹冠、晾衣、風鈴都讀同一個函式，
// 所以一陣風會從左往右依序吹過。main.gd 的 _gust() 用同一條公式算風鈴。
float gust(vec3 p, float t) {
	float base = 0.35 + 0.15 * sin(t * 0.37 + p.z * 0.1);
	float x = p.x - t * 4.0;
	// 每 32 m 一道波前（約每 8 秒一陣）
	float w = fract(x / 32.0);
	float front = smoothstep(0.0, 0.08, w) * (1.0 - smoothstep(0.08, 0.35, w));
	return base + front * 1.4;
}
