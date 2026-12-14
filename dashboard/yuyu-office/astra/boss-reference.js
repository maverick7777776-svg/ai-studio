// The office outfit is shared by the portrait, desk and rounds. No source photos shipped.
export const bossReference = Object.freeze({
  suit: '#222e54',
  hair: '#241e26',
  skin: '#ffd7bc',
  eyes: '#45261f',
  hood: '#f6f1ec',
  trim: '#bbcff0',
  medal: '#ffc565',
  device: '#bfc6d1',
  height: 1.04,
  head: 1.08,
  style: 5,
  accessory: 4
});
export const looks = ['深藍棒球外套', '米色連帽衫', '珍奶坐姿'];
export function dress(a, i = 0) {
  a.outfit = i;
  a.appearance = { ...bossReference, suit: [bossReference.suit, '#dfbf92', '#f2e3cd'][i] };
}
export function costume(b, a, waist, head, step, sit) {
  const { ball, box, tube } = b,
    p = a.appearance,
    formal = !a.outfit,
    tea = a.outfit === 2,
    cream = formal ? p.hood : '#f8ebd7',
    ink = '#18233b';
  tube(0, waist + 0.56, 0, 0.234, 0.205, 0.22, p.skin);
  if (formal) box(0, waist + 0.313, 0.174, 0.177, 0.28, 0.082, cream);
  else if (!tea) box(0, waist + 0.18, 0.211, 0.23, 0.093, 0.012, '#d3ae82');
  const cupY = waist + (tea ? 0.31 : 0.09);
  const cupX = tea ? 0 : -0.32;
  for (const side of [-1, 1]) {
    ball(0.145 * side, waist + 0.465, 0.105, 0.335, 0.2, 0.27, formal ? cream : '#b7ccd8');
    const stride = step * side,
      x = side * 0.14;
    if (formal && side > 0) ball(0.379, waist + 0.083, 0.348, 0.146, 0.149, 0.156, p.skin);
    if (!formal && !tea) ball(0.401 * side, waist + 0.089, 0.382, 0.124, 0.125, 0.122, p.skin);
    box(
      x,
      0.161 + Math.max(0, -stride) * 0.095,
      sit * 0.33 + stride * 0.22 + 0.071,
      0.193,
      0.081,
      0.26,
      formal ? p.trim : '#a6c4da'
    );
    box(0.225 * side, 0.441, sit * 0.27, 0.061, 0.135, 0.155, formal ? '#394967' : '#bf946b');
    const left = side < 0;
    const y = left || tea ? cupY : waist + 0.15,
      dx = side * (tea ? 0.156 : 0.339),
      z = tea ? 0.344 : 0.254;
    ball(0.29 * side, waist + 0.272, 0.092, 0.207, 0.365, 0.232, formal && left ? p.suit : cream, 'solid', -0.37);
    ball(
      (dx + 0.32 * side) * 0.5,
      y + 0.01,
      (z + 0.094) * 0.5,
      0.178,
      0.192,
      0.33,
      formal && left ? p.suit : cream,
      'solid',
      -0.24,
      tea ? -0.51 * side : 0
    );
    if (formal) {
      for (const h of [0.049, 0.081]) ball(dx, y + h, z - 0.047, 0.178, 0.019, 0.148, left ? cream : ink);
      box(0.099 * side, waist + 0.234, 0.218, 0.012, 0.403, 0.019, p.trim, 'solid', 0, 0, -side * 0.06);
      box(side * 0.127, waist + 0.016, 0.172, 0.153, 0.02, 0.032, cream);
    }
    for (const h of [0.131, 0.163])
      box(x, h + Math.max(0, -stride) * 0.095, sit * 0.33 + stride * 0.22 + 0.19, 0.132, 0.017, 0.046, cream);
    ball(dx, y, z, 0.153, 0.16, 0.152, p.skin);
    if (!formal) {
      box(0.097 * side, waist + 0.325, 0.214, 0.017, 0.21, 0.018, cream);
      ball(0.099 * side, waist + 0.217, 0.214, 0.03, 0.04, 0.03, ink);
    } else box(0.329 * side, y + 0.045, 0.19, 0.15, 0.051, 0.12, ink);
  }
  ball(0, waist + 0.256, -0.244, 0.589, 0.604, 0.258, ink);
  box(0, waist + 0.24, -0.373, 0.45, 0.32, 0.055, formal ? '#475d7b' : '#392e29');
  for (const side of [-1, 1]) box(0.198 * side, waist + 0.27, -0.403, 0.027, 0.253, 0.02, p.medal);
  box(0, waist + 0.27, -0.411, 0.143, 0.107, 0.017, p.trim);
  chip(b, 0, waist + 0.27, -0.425, -1);
  if (!tea) {
    box(-0.21, waist + 0.196, 0.227, 0.104, 0.096, 0.029, '#1a3341', 'solid', 0, 0, -0.17);
    for (let i = 0; i < 3; i++)
      box(-0.236 + i * 0.024, waist + 0.18 + i * 0.01, 0.246, 0.013, 0.039, 0.01, i === 1 ? '#d15647' : '#6fe8cb');
    ball(-0.21, waist + 0.266, 0.236, 0.033, 0.068, 0.024, p.medal);
  }
  ball(-0.169, waist + 0.355, 0.203, 0.126, 0.126, 0.044, p.medal, 'metal');
  for (let i = 0; i < 4; i++) {
    const x = 0.085 + i * 0.036,
      y = waist + 0.31 + i * 0.024,
      c = i === 1 ? '#fb7e6e' : '#56cb9c';
    box(x, y, 0.208, 0.019, 0.056, 0.025, c);
    box(x, y, 0.21, 0.006, 0.106, 0.016, c);
  }
  if (formal) {
    for (let k = 0; k < 4; k++) ball(0, waist + 0.06 + k * 0.104, 0.224, 0.028, 0.028, 0.019, p.medal, 'metal');
    box(0.254, waist + 0.186, 0.325, 0.392, 0.364, 0.049, p.device, 'metal', -0.09, 0.13, -0.12);
    for (const side of [-1, 1]) ball(0.25 + side * 0.037, waist + 0.227, 0.355, 0.043, 0.055, 0.023, ink);
    ball(0.25, waist + 0.186, 0.356, 0.119, 0.09, 0.029, ink);
    box(0.208, head + 0.144, 0.208, 0.177, 0.166, 0.065, p.trim, 'metal', 0, 0.15, 0.18);
    box(0.208, head + 0.144, 0.245, 0.141, 0.133, 0.034, '#2c5284');
    chip(b, 0.208, head + 0.144, 0.266, 1);
  } else {
    tube(cupX, cupY, 0.364, 0.187, 0.273, 0.187, '#c08c59');
    tube(cupX, cupY + 0.142, 0.364, 0.208, 0.032, 0.208, cream);
    tube(
      cupX + (tea ? 0 : 0.043),
      cupY + 0.237,
      0.365,
      0.029,
      tea ? 0.32 : 0.25,
      0.029,
      '#54362e',
      'solid',
      0,
      0,
      tea ? 0 : -0.25
    );
    for (let i = 0; i < 9; i++)
      ball(
        cupX + 0.091 * Math.sin(i * 0.58 - 2.32),
        cupY - 0.109 + (i % 2) * 0.032,
        0.364 + 0.091 * Math.cos(i * 0.58 - 2.32),
        0.035,
        0.035,
        0.035,
        '#342029'
      );
    if (!tea) {
      box(0.303, waist + 0.18, 0.345, 0.261, 0.346, 0.022, cream, 'solid', 0, 0.21, -0.17);
      for (let i = 0; i < 4; i++) box(0.294, waist + 0.221 - i * 0.033, 0.379, 0.16, 0.01, 0.013, '#77573b');
      ball(0.359, waist + 0.066, 0.37, 0.063, 0.061, 0.021, p.medal);
      for (const side of [-1, 1]) {
        ball(0.124 * side, head + 0.199, 0.237, 0.243, 0.124, 0.085, ink);
        for (let i = 0; i < 4; i++)
          box(
            0.124 * side + (i - 1.5) * 0.036,
            head + 0.182 + i * 0.011,
            0.279,
            0.023,
            0.042,
            0.014,
            i % 2 ? '#eb6766' : '#5bdd99'
          );
      }
      box(0, head + 0.199, 0.251, 0.102, 0.024, 0.041, ink);
    } else {
      for (const side of [-1, 1]) ball(side * 0.054, waist + 0.135, 0.217, 0.08, 0.08, 0.04, '#965e3e');
      ball(0, waist + 0.088, 0.218, 0.164, 0.147, 0.043, '#bb8051');
    }
  }
}
function chip({ box }, x, y, z, dir) {
  for (const sign of [-1, 1])
    box(x - 0.023 * dir + sign * 0.013, y, z, 0.012, 0.062, 0.008, '#ecf9ff', 'glow', 0, 0, 0.37 * sign * dir);
  box(x - 0.023 * dir, y - 0.009, z, 0.027, 0.009, 0.01, '#ecf9ff', 'glow');
  box(x + 0.024 * dir, y, z, 0.013, 0.059, 0.008, '#ecf9ff', 'glow');
}
