type Brush = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;
const fract = (n: number) => n - Math.floor(n);

// Use the source illustration's 1402 × 1122 coordinate system. A parcel
// travels along the river, curls over the lip, then free falls under gravity.
function point(lane: number, age: number, t: number, wind: number) {
  const phase = lane * 12;
  const lip = 277 + lane * 65;
  if (age < 0) {
    const u = -age / 0.72;
    return [
      lip + u * u * (117 - 24 * lane) + 4 * u,
      758 - 45 * u + 6 * lane + sin(phase + 5 * t) * 1.5,
    ];
  }
  const y = age * 128 + age * age * 290;
  const shear = Math.min(1, y / 90);
  const x =
    lip -
    4 * shear +
    wind * age ** 3 * 13 +
    shear * (sin(phase * 1.4 + 5 * (t - age)) * 3 + cos(phase + 12 * (t - age)) * 1.8) +
    (lane - 0.5) * Math.max(0, y - 140) * 0.16;
  return [x, 758 + y + lane * 6 + sin(phase + 5 * t) * 1.5];
}

function water(c: Brush, t: number, wind: number) {
  c.save();
  c.lineCap = "round";
  function ribbon(u: number, start: number, end: number, width: number, color: string) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.beginPath();
    const steps = Math.ceil(Math.abs(end - start) * 38);
    for (let j = 0; j <= steps; j++) {
      const [x, y] = point(u, start + ((end - start) * j) / steps, t, wind);
      c.lineTo(x, y);
    }
    c.stroke();
  }
  // Overlapping channels undulate independently. Foamy highlights stretch
  // as a parcel accelerates, then break away into a spray of smaller drops.
  for (let i = 0; i < 21; i++) {
    const u = i / 20;
    const finish =
      0.63 + 0.043 * sin(i * 0.78 + 5 * t) + 0.031 * sin(11 * t - i) + 0.054 * sin(u * PI);
    const teal = 175 + Math.round(20 * sin(0.67 * i + sin(4 * t + i * 0.7)) + 15 * cos(6 * u));
    ribbon(u, -0.71, finish, 8, `rgb(0 ${teal} ${Math.min(255, teal + 43)})`);
  }
  // Reflections move as wave fronts across the surface. The fronts at
  // adjacent positions stay correlated but drift out of phase downstream.
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    const pace = t + 0.06 * sin(9 * u + 2 * t) + 0.025 * sin(25 * u + 3 * t);
    ribbon(
      u,
      -0.18 - 0.08 * sin(10 * u + t * 6),
      0.04 + 0.054 * (1 + sin(i * 1.4 + t * 8)),
      6,
      "#9fffff",
    );
    ribbon(u, -0.055, 0.045, 6.8, "#ffffff");
    for (let j = 0; j < 5; j++) {
      const age = fract(pace * 0.73 + j * 0.2) * 1.37 - 0.72;
      const length = 0.033 + 0.07 * (1 + sin(j + u * 9 + t * 6));
      const strength = 0.5 + 0.45 * cos(j * 7 + u * 18 - t * 3);
      c.globalAlpha = strength;
      ribbon(u, age, Math.min(age + length, 0.69), 5.8, j % 2 ? "#b7ffff" : "#48f4ff");
      if (strength > 0.68) ribbon(u, age, Math.min(0.69, age + 0.046), 4.4, "#fff");
    }
    c.globalAlpha = 1;
  }
  for (let i = 0; i < 76; i++) {
    const a = fract(i * 0.618 + t * (1.5 + 0.5 * sin(i)));
    const u = fract(i * 0.312);
    const age = 0.51 + a * 0.39;
    const [x, y] = point(u, age, t, wind);
    c.globalAlpha = 1 - a;
    c.fillStyle = i % 3 ? "#7dffff" : "#00acd7";
    const w = 2 + 5 * (1 - a);
    const drop = x + sin(i * 421) * a * 60;
    c.beginPath();
    c.ellipse(drop, y, w * 0.48, w * (1.4 + a), -0.06 * wind, 0, 2 * PI);
    c.fill();
  }
  c.restore();
}

function steam(c: Brush, t: number, wind: number, x: number, y: number) {
  c.save();
  for (let i = 0; i < 18; i++) {
    const a = fract(t * 0.28 + i / 18);
    const size = 12 + a * 61 + sin(23 * a - t * 4) * a * 17;
    c.globalAlpha = 0.42 * (1 - a);
    c.fillStyle = "#fff6e1";
    const dx = wind * a * a * 134 + sin(10 * a - 2 * t) * a * 33;
    c.fillRect(x + dx - size / 2, y - a * 208 - size * 0.7, size, size * 0.7);
    c.fillRect(x + dx - size * 0.3, y - a * 208 - size, size * 0.57, size);
  }
  c.restore();
}

function flag(c: Brush, t: number) {
  // Strips are attached to a fixed pole. A traveling wave ripples toward the fly.
  for (let i = 0; i < 31; i++) {
    const a = i / 31;
    const y = 17 + a * 34 + a * (11 * sin(10 * a - t * 7) + 7 * sin(5 * a - t * 4));
    const h = 56 - 31 * a;
    const x = 751 + i * 3.8 + 6 * a * sin(7 * a - t * 6);
    c.fillStyle = "#631e22";
    c.fillRect(x, y - 2, 5, h + 5);
    c.fillStyle = sin(10 * a - t * 7) > 0 ? "#ff922c" : "#fc511f";
    c.fillRect(x, y + 1, 5, h - 1);
    c.fillStyle = "#ffbe47";
    c.fillRect(x, y + 2, 5, 4);
  }
}

function glow(c: Brush, x: number, y: number, r: number, color: string) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = gradient;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

export function drawIsland(c: Brush, id: number, t: number, wind: number, dark: boolean) {
  c.clearRect(0, -140, 1402, 1262);
  if (id === 0) {
    steam(c, t, wind, 387, 140);
    water(c, t, wind);
    flag(c, t * (0.7 + Math.abs(wind) * 0.36));
    glow(c, 540, 554, 68 + 8 * sin(t * 5), "#ffca4399");
    glow(c, 730, 362, 100 + 14 * sin(t * 3), "#ffd67555");
  } else if (id === 1) {
    c.save();
    c.clip(
      new Path2D("M480 228 L740 216 Q784 217 760 409 Q757 470 702 466 L469 464 Q443 463 480 228Z"),
    );
    for (let i = 216; i < 470; i += 10) {
      c.fillStyle = "#03264a20";
      c.fillRect(440, i, 340, 3);
    }
    const y = 200 + ((t * 91) % 300);
    c.fillStyle = "#c4fff994";
    c.fillRect(440, y, 340, 7);
    c.fillStyle = "#bcfff934";
    c.fillRect(440, y - 30, 340, 28);
    c.restore();
    glow(c, 1037, 596, 80 + sin(t * 4) * 30, "#ffba38aa");
  } else if (id === 2) {
    glow(c, 226, 94, 68 + sin(4 * t) * 25, "#36adff9e");
    glow(c, 438, 482, 180 + sin(t * 2) * 35, "#ffb03066");
  } else {
    steam(c, t, wind, 702, 292);
    glow(c, 402, 192, 118 + sin(3 * t) * 20, "#ffc120cf");
    c.save();
    c.translate(402, 192);
    c.scale(cos(1.6 * t), 1);
    const beam = c.createLinearGradient(0, 0, 950, 0);
    beam.addColorStop(0, dark ? "#fff0a080" : "#fff6ad5e");
    beam.addColorStop(1, "transparent");
    c.fillStyle = beam;
    c.fill(new Path2D("M0 -14 L970 -160 L970 184 L0 16Z"));
    c.restore();
  }
  // Leaves start in the canopy and tumble downwind. Blossom petals
  // belong to the observatory, and there is no tree above the plane.
  if (id !== 3) {
    c.save();
    for (let i = 0; i < 10; i++) {
      const a = fract(t * (0.18 + 0.025 * sin(i)) + i * 0.618);
      const x = 1040 + 165 * sin(i * 23) + a * wind * 360 + 48 * cos(a * 12 + i);
      const y = 310 + 75 * cos(i) + a * 450 + sin(a * 18 + i) * 38;
      c.save();
      c.globalAlpha = 0.95 * Math.min(1, 7 * a, 5 * (1 - a));
      c.translate(x, y);
      c.rotate(a * 21);
      c.fillStyle = id === 2 ? "#ffaccf" : "#addc37";
      c.fillRect(-9, -3, 18, 6);
      c.fillRect(-5, -6, 11, 12);
      c.fillStyle = id === 2 ? "#ff7d9e" : "#69aa20";
      c.fillRect(-5, 0, 12, 4);
      c.restore();
    }
    c.restore();
  }
  if (dark) {
    for (let i = 0; i < 20; i++) {
      const x = 160 + fract(0.618 * i) * 1060 + cos(t + i) * 50,
        y = 470 + sin(t * 0.62 + i * 19) * 148;
      c.globalAlpha = 0.54 + 0.45 * sin(i * 25 + 2 * t);
      glow(c, x, y, 22, "#ffe75c");
      c.fillStyle = "#fffbaa";
      c.fillRect(x - 3, y - 3, 6, 6);
    }
    c.globalAlpha = 1;
  }
}
