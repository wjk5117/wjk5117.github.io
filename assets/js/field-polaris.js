// Schematic reconstruction of the two-tag course in Fig. 22.
// The five magnet locations and one rotated stop symbol follow panel A.
// The path is a Bézier illustration, not one of the recorded trajectories.
window.paintExperiment = function (ctx, t, mode, zh, compact) {
  const { PI, sin, cos } = Math;
  const tau = 2 * PI;
  const degrees = [30, 45, 60][mode];
  const angle = (degrees * PI) / 180;
  const distance = 540;
  const cyan = "#69f9ff";
  const gold = "#ffca79";
  const clamp = (v) => Math.max(0, Math.min(1, v));

  function gradient(g, colors) {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function metal(y, h, ...colors) {
    return gradient(ctx.createLinearGradient(0, y, 0, y + h), colors);
  }
  function finish(fill, stroke, weight = 1) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }
  function box(x, y, w, h, r, ...style) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    finish(...style);
  }
  function circle(x, y, r, ...style) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    finish(...style);
  }
  function line(x, y, a, b, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    finish(null, color, width);
  }
  function glow(x, y, r, color) {
    const light = gradient(ctx.createRadialGradient(x, y, 0, x, y, r), [color, color.slice(0, 7) + "00"]);
    circle(x, y, r, light);
  }
  function caption(text, x, y, color, size = 24) {
    ctx.fillStyle = color;
    ctx.font = "600 " + size + "px Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }

  // Local coordinates on the workbench. The last 139 units bring the
  // sensing bar over the second marker and gently decelerate the car.
  const ahead = 104;
  const end = distance - ahead - 88;
  const reach = [280, 325, 355][mode];
  const bx = reach * cos(angle),
    by = -reach * sin(angle);
  function pose(time) {
    if (time < 0.26) {
      const d = 162 * (time / 0.26 - 1);
      return [d * cos(angle), -d * sin(angle), -angle];
    }
    if (time > 0.8) {
      const u = clamp((time - 0.8) / 0.2);
      return [end + 139 * (u + u * u * (1 - u)), 0, 0];
    }
    const f = (time - 0.26) / 0.54;
    const u = f * (0.44 + f * (1.27 - 0.71 * f)),
      v = 1 - u;
    const x = 3 * v * v * u * bx + 3 * v * u * u * 221 + u * u * u * end;
    const y = 3 * v * v * u * by;
    const dx = v * v * bx + 2 * v * u * (221 - bx) + u * u * (end - 221);
    const dy = v * (v - 2 * u) * by;
    return [x, y, Math.atan2(dy, dx)];
  }

  const [x, y, heading] = pose(t);
  const sensorX = x + ahead * cos(heading);
  const sensorY = y + ahead * sin(heading);
  const field = (pos) => clamp(1 - Math.hypot(sensorX - pos, sensorY) / 70);

  function tag(pos) {
    const energy = field(pos);
    ctx.save();
    ctx.translate(pos, 0);
    const lit = pos ? t > 0.878 : t > 0.095;
    const rim = lit ? cyan : "#8ab1ff";
    glow(0, 0, 90, lit ? "#508fff77" : "#5584ff33");
    if (lit) {
      const phase = clamp((t - (pos ? 0.87 : 0.095)) * 4);
      ctx.globalAlpha = 1 - phase;
      circle(0, 0, 50 + phase * 105, null, cyan, 3);
      ctx.globalAlpha = 1;
    }
    box(-36, -33, 72, 72, 5, "#040d29", "#0b153c", 3);
    box(-36, -36, 72, 72, 5, metal(-36, 72, "#839eea", "#314994", "#596cb5"), rim, 2);
    box(-31, -31, 62, 62, 3, "#264284", "#93b9fd8c");
    for (const i of [-21, 0, 21]) {
      line(-21, i, 21, i, "#839ac6");
      line(i, -21, i, 21, "#839ac6");
    }
    for (const [u, v] of [
      [-21, -21],
      [21, -21],
      [0, 0],
      [0, 21],
      [21, 21],
    ]) {
      ctx.save();
      ctx.translate(u, v);
      if (pos && u === -21) ctx.rotate(PI / 4);
      circle(0, 2, 8, "#704121", "#121732", 2);
      circle(0, 0, 7.3, metal(-7, 14, "#fffdd3", "#ffa431", "#fff3a2"), "#fff2ca");
      line(3, 0, 7, 0, "#92531d", 2.5);
      ctx.restore();
    }
    if (energy > 0)
      glow(
        0,
        0,
        74,
        "#7bffff" +
          Math.round(energy * 130)
            .toString(16)
            .padStart(2, "0")
      );
    ctx.restore();
  }

  // Chassis, rubber treads and brushed metal cover. Body height is
  // projected downwards in scene coordinates, independently of steering.
  function robot() {
    const bright = Math.max(field(0), field(distance));
    const steel = metal(-53, 106, "#8198d7", "#3e5283", "#0b1633", "#6e86b4");
    const shiftX = -sin(heading) * 19,
      shiftY = -cos(heading) * 19;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading);
    ctx.save();
    ctx.scale(1.36, 1);
    glow(-4, 7, 112, "#020619ff");
    ctx.restore();
    box(-93, -62, 187, 137, 26, "#01062377");
    box(-75, -50, 150, 100, 12, steel, "#091535", 3);
    for (const i of [-53, 53])
      for (const j of [-57, 57]) {
        const wy = j - 6;
        box(i - 27, wy - 16, 54, 38, 9, "#05091b", "#000621", 3);
        box(i - 27, wy - 18, 54, 31, 7, metal(wy - 18, 31, "#070b1b", "#404b73", "#141a30", "#0e1429"));
        for (let k = -4; k <= 4; k++) {
          const rib = (k + ((t * 40) % 1)) * 5;
          line(i + rib, wy - 16, i + rib, wy + 11, "#050a1dcc", 2.5);
          line(i + rib + 1.4, wy - 16, i + rib + 1.4, wy - 8, "#7a88a977");
        }
        if (j > 0) box(i - 16, wy + 15, 32, 5, 2, metal(wy + 15, 5, "#9daed6", "#1d2a54"));
      }
    for (const j of [-33, 33]) box(63, j - 4, 44, 8, 3, "#2d4071", "#90b0e6");
    box(ahead - 8, -62, 16, 124, 4, "#0a162e", "#c0d8f5", 1.6);
    // Nine magnetometers on the full-sized platform.
    for (let i = -4; i <= 4; i++) {
      const v = 14 * i;
      box(ahead - 5, v - 5, 10, 10, 1, "#b99867");
      box(ahead - 5, v - 4, 10, 8, 1, "#254975");
      box(ahead + 3, v - 4, 3, 8, 1, "#c5fbff");
    }
    box(
      ahead + 8,
      -58,
      31,
      116,
      4,
      gradient(ctx.createLinearGradient(ahead + 8, 0, ahead + 39, 0), [bright > 0.15 ? "#73ffffb0" : "#58cdff62", "#4aeeff00"])
    );
    if (bright > 0) {
      ctx.globalAlpha = bright;
      glow(ahead, 0, 92, "#54faffb0");
      line(ahead + 9, -61, ahead + 9, 61, "#eeffff", 3);
      ctx.globalAlpha = 1;
    }

    // Extrude the shell along a constant vertical axis.
    for (let i = 0; i <= 4; i++) box(-86 + (shiftX * i) / 4, -49 + (shiftY * i) / 4, 172, 98, 14, steel);
    ctx.translate(shiftX, shiftY);
    box(-86, -49, 172, 98, 14, metal(-49, 98, "#859ef5", "#375ab9", "#284791", "#698bed"), "#bce2ff", 1.8);
    box(-82, -46, 164, 92, 12, gradient(ctx.createLinearGradient(-49, -46, 48, 46), ["#d9efff", "#8bade8", "#d3e6ff", "#7395de"]));
    for (const u of [-71, 72])
      for (const v of [-37, 37]) {
        circle(u, v, 3, "#446198", "#f9ffff", 1);
        line(u - 1, v + 1, u + 1, v - 1, "#8ebfea");
      }
    for (let i = -67; i <= -41; i += 6) box(i, -23, 3, 46, 1, "#223569", "#91a5ca");
    box(-26, -32, 64, 64, 9, "#345292", "#a7cfff");
    for (const m of [-1, 1]) for (const n of [-1, 1]) circle(6 + m * 25, n * 25, 2.1, "#c9eaff");
    circle(6, 1, 25, "#060e2c", "#142351", 2);
    const bezel = metal(-32, 52, "#080f35", "#5872bb", "#3b548e", "#101d49", "#8bb6ff");
    for (let j = 0; j <= 3; j++) circle(6 + (j * shiftX * 0.55) / 3, (j * shiftY * 0.55) / 3, 24, bezel);
    const lx = 6 + shiftX * 0.55,
      ly = shiftY * 0.55;
    circle(lx, ly, 23, "#1a3169", "#c1dfff", 2);
    circle(lx, ly, 17, metal(ly - 17, 34, "#172551", "#070f2f", "#121c45"), "#6f91d6", 1);
    circle(lx + 13 * cos(t * 9 * tau), ly + 13 * sin(t * 9 * tau), 2, cyan);
    for (let i = -2; i <= 2; i++) line(47, i * 6, 57, i * 6, "#425f91", 2);
    box(69, -24, 10, 48, 5, "#132553");
    line(74, -20, 74, 20, "#acffff", 4);
    glow(74, 0, 42, "#82fbffbf");
    ctx.restore();
  }

  ctx.save();
  ctx.fillStyle = gradient(ctx.createRadialGradient(488, 180, 20, 463, 284, 551), ["#354890", "#1b2b62", "#090e2a"]);
  ctx.fillRect(0, 0, 900, 500);
  ctx.transform(1, -0.088, 0.116, 0.775, 241, 282);
  for (let i = -10; i < 16; i++) {
    const q = i * 54;
    line(q, -490, q, 450, i % 5 ? "#86b6fc39" : "#a7c1ff59", 1.2);
    line(-390, q, 790, q, i % 5 ? "#86b6fc39" : "#a7c1ff59", 1.2);
  }
  for (let i = -4; i < 14; i++) for (let j = -6; j < 7; j++) circle(i * 54, j * 54, 1.55, "#b7d9ff8c");
  // Compare the initial heading with the target reference axis.
  ctx.setLineDash([11, 10]);
  const ray = 218 / (0.775 * sin(angle) + 0.088 * cos(angle));
  const tip = ray * cos(angle);
  const rise = -ray * sin(angle);
  line(0, 0, tip, rise, gold, 2.6);
  line(0, 0, distance, 0, "#bcdcff99", 2);
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(tip, rise);
  ctx.rotate(-angle);
  ctx.beginPath();
  ctx.moveTo(-4, -9);
  ctx.lineTo(17, 0);
  ctx.lineTo(-4, 9);
  ctx.closePath();
  finish(gold);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 121, -angle, 0);
  finish("#ffce7522");
  ctx.beginPath();
  ctx.arc(0, 0, 121, -angle, 0);
  finish(null, gold, 2.4);
  ctx.beginPath();
  const last = Math.floor(120 * t);
  for (let i = 0; i <= last; i++) {
    const [u, v] = pose(i / 120);
    ctx.lineTo(u, v);
  }
  ctx.lineTo(x, y);
  finish(null, "#29b5ff33", 18);
  finish(null, "#47eaff66", 9);
  finish(null, cyan, 4);
  for (let i = 0; i < t; i += 0.055) {
    const [u, v] = pose(i);
    circle(u, v, 3.2, "#eeffff");
  }
  tag(0);
  tag(distance);
  // Distance dimension between the two markers.
  for (const p of [0, distance]) {
    line(p, 54, p, 158, "#a1c7fb77", 1.5);
    line(p - 5, 149, p + 5, 135, "#cbe4ff", 2);
  }
  line(0, 142, 220, 142, "#a1c7fbbb", 1.5);
  line(320, 142, distance, 142, "#a1c7fbbb", 1.5);
  ctx.save();
  ctx.scale(1, 1.28);
  const fs = compact ? 32 : 24;
  caption("1 m", 270, 111, "#deebff", fs);
  caption(zh ? "起点" : "Start", 18, 162, t > 0.26 ? cyan : "#deebff", fs);
  caption(zh ? "终点" : "Stop", distance + 18, 162, t > 0.93 ? cyan : "#deebff", fs);
  caption(degrees + "°", tip + 68, (rise + 4) / 1.28, gold, fs + 2);
  ctx.restore();
  robot();
  ctx.restore();
};
