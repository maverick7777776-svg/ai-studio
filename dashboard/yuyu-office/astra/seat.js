// Distances in actor-local metres. The stool follows the knees during the
// transfer. A positive gap under the jacket closes exactly at full support.
export function seating(u) {
  const seat = 0.36 - 0.008 * Math.sin(Math.PI * u);
  const theta = (u * Math.PI) / 2;
  const hip = seat + 0.14 + 0.16 * (1 - u);
  const knee = 0.04 + 0.32 * Math.sin(theta);
  // Bottom extent of the rotated thigh is hip-.32*cos(theta)-.106*sin(theta).
  // Keep the cushion behind the leg until its entire swept section clears.
  const drop = 0.32 * Math.cos(theta) + 0.106 * Math.sin(theta);
  const support = Math.min(1, Math.max(0, (hip - drop - seat - 0.001) / 0.029));
  const front = Math.min(knee - 0.119, -0.09 + support * 0.292);
  return { seat, hip, knee, theta, front, drop };
}
