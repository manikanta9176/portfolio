import type { Habitat } from "./habitat";
import type { Soundscape } from "./audio";
import type { Climate } from "./weather";

type Brush = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;
const fract = (n: number) => n - Math.floor(n);
const clamp = (n: number) => Math.min(1, Math.max(0, n));
function ramp(n: number) {
  const a = clamp(n);
  return a * a * (3 - 2 * a);
}

function glow(c: Brush, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function smoke(c: Brush, t: number, wind: number, x: number, y: number) {
  c.save();
  for (let i = 0; i < 44; i++) {
    const a = fract(t * 0.19 + i / 44);
    c.globalAlpha = 0.36 * (1 - a);
    glow(
      c,
      x + wind * a * a * 200 + sin(12 * a - t * 2) * a * 44,
      y - a * 248,
      12 + 76 * a,
      "#fff9ea99",
    );
  }
  c.restore();
}

// Trace bundles of falling water. Successive sections of a filament share
// the same release time, with gravity stretching the foam as it falls.
function brook(c: Brush, t: number, wind: number, flow: number) {
  const width = 30 + flow * 60;
  c.save();
  c.lineCap = "round";
  for (let i = 0; i < 65 + 165 * flow; i++) {
    const u = fract(i * 0.618);
    const age = fract(t * (0.92 + 0.14 * u) + i * 0.754);
    c.beginPath();
    for (let j = 0; j <= 12; j++) {
      const a = age + j * 0.009;
      const y = 750 + 168 * a + 410 * a * a;
      const x =
        245 +
        width * (u - 0.5) -
        41 * (1 - Math.exp(-a * 7)) +
        wind * 11 * a * a +
        (u - 0.5) * 25 * a +
        3 * sin(43 * u + 9 * (t - a)) +
        1.4 * cos(37 * a + 17 * i);
      c.lineTo(x, y);
    }
    c.lineWidth = 1 + (2 + 3 * flow) * fract(i * 0.19);
    c.globalAlpha = (0.13 + 0.18 * flow) * sin(PI * age) ** 0.4;
    c.strokeStyle = i % 6 ? "#f6feff" : "#5585a6";
    c.stroke();
  }
  for (let i = 0; i < 20 + flow * 38; i++) {
    const a = fract(i * 0.618 + t * 0.73);
    c.globalAlpha = (0.15 + 0.26 * flow) * sin(PI * a);
    c.fillStyle = "#ddfcff";
    c.beginPath();
    c.ellipse(
      140 + 105 * a + 29 * sin(i),
      703 + 52 * a * a + 6 * cos(i),
      5 + 6 * sin(PI * a),
      1.8,
      0.25,
      0,
      PI * 2,
    );
    c.fill();
  }
  c.restore();
}

function rotor(c: Brush, drift: number) {
  c.save();
  c.translate(655, 246);
  c.scale(0.86, 0.86);
  c.rotate(0.78 + drift * 0.46);
  const sail = c.createLinearGradient(0, -35, 0, 37);
  sail.addColorStop(0, "#a87746");
  sail.addColorStop(0.35, "#ffe6ba");
  sail.addColorStop(1, "#d6ab70");
  c.lineWidth = 5;
  c.strokeStyle = "#58311c";
  for (let i = 0; i < 4; i++) {
    c.rotate(PI / 2);
    c.fillStyle = sail;
    c.fillRect(95, -35, 245, 71);
    c.strokeRect(95, -35, 245, 71);
    c.fillStyle = "#593319";
    c.fillRect(0, -7, 351, 14);
    c.fillStyle = "#bf8649";
    c.fillRect(0, -6, 350, 4);
    for (let j = 0; j < 7; j++) {
      c.fillStyle = "#704522";
      c.fillRect(95 + 40 * j, -38, 5, 78);
      c.fillStyle = "#d7a368";
      c.fillRect(96 + 40 * j, -38, 2, 75);
    }
  }
  glow(c, 0, 0, 50, "#160800ee");
  c.fillStyle = "#bf8449";
  c.beginPath();
  c.arc(0, 0, 24, 0, 2 * PI);
  c.fill();
  c.stroke();
  c.fillStyle = "#50321f";
  c.fillRect(-7, -7, 14, 14);
  c.restore();
}

// Swing each oak panel inward around its own hinge, preserving the forged
// hardware from the castle. The inner edge recedes into the hall.
function doors(c: Brush, img: HTMLImageElement, open: number) {
  if (open <= 0 || !img.naturalWidth) return;
  c.save();
  c.clip(new Path2D("M561 643V551Q561 512 603 495Q646 513 646 551V643Z"));
  c.fillStyle = "#27130f";
  c.fillRect(558, 490, 94, 156);
  glow(c, 606, 600, 76, "#f49937");
  for (let i = 0; i < 3; i++) {
    c.fillStyle = "#6a3319";
    c.fillRect(577 + i * 19, 528, 4, 92);
    c.fillStyle = "#cf7e36";
    c.fillRect(563, 618 + i * 10, 86, 3);
  }
  for (const side of [-1, 1]) {
    c.save();
    const hinge = side < 0 ? 561 : 646;
    c.translate(hinge, 643);
    c.transform(cos(open * 1.42), side * open * 0.32, 0, 1, 0, 0);
    const offset = side < 0 ? 0 : -43;
    c.drawImage(img, hinge + offset, 490, 43, 153, offset, -153, 43, 153);
    c.fillStyle = "#180b0766";
    c.fillRect(offset, -153, 43, 153);
    c.restore();
  }
  c.restore();
  c.save();
  c.globalAlpha = open * 0.45;
  c.fillStyle = "#ffd078";
  c.fill(new Path2D("M569 643H639L714 677L546 674Z"));
  c.restore();
}

function keeper(
  c: Brush,
  t: number,
  dt: number,
  sound: Soundscape | null,
  img: HTMLImageElement,
  dark: boolean,
) {
  const phase = t;
  const back = phase > 9;
  const clock = back ? 18 - phase : phase;
  const open = ramp((clock - 0.7) / 0.84) - ramp((clock - 2.28) / 0.65);
  doors(c, img, open);
  const crossing = (at: number) => phase >= at && phase - dt < at;
  if (crossing(0.7) || crossing(15.07)) void sound?.cue("door", 0.28);
  if (crossing(2.89) || crossing(17.24)) void sound?.cue("shut", 0.28);
  if (clock < 1.33) return;

  const stride = (clock - 1.5) / 0.43;
  const progress = clamp(stride / 10);
  const walking = ramp(stride * 2) * ramp(10 - stride);
  const x = 603 + 292 * clamp((progress - 0.15) / 0.85);
  const y = 643 + 34 * ramp(progress * 4) + 18 * progress;
  const wave = ramp((phase - 6.2) * 2) * ramp((9 - phase) * 2);
  for (let i = 0; i <= 10; i++) {
    const at = 1.5 + 0.43 * i;
    if (crossing(back ? 18 - at : at))
      void sound?.cue(
        i % 2 ? "step1" : "step2",
        0.24 + 0.29 * progress,
        0,
        0.97 + 0.05 * sin(i * 81),
      );
  }
  c.save();
  c.translate(x, y);
  const scale = 0.78 + progress * 0.27;
  c.scale(back ? -scale : scale, scale);
  c.globalAlpha = ramp((clock - 1.33) * 3);
  function oval(x: number, y: number, rx: number, ry: number, fill: string) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  oval(back ? -13 : 13, 0, 38, 6, "#321e1670");
  c.lineCap = "round";
  function limb(x: number, y: number, x2: number, y2: number, size: number, color: string) {
    c.lineWidth = size;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
  }
  const bob = walking * 2.5 * cos(stride * 2 * PI) + sin(t * 3) * 0.8;
  // Feet alternate between planted and lifted. Bend knees to keep a
  // constant shin and thigh length while the hips follow the path.
  for (const side of [-1, 1]) {
    const beat = PI * stride + (side === 1 ? PI : 0);
    const fx = side * 6 * (1 - walking) + walking * 17 * cos(beat);
    const fy = -5 - walking * 11 * Math.max(0, -sin(beat));
    const dy = fy + 47 - bob;
    const length = Math.hypot(fx, dy);
    const bend = Math.sqrt(Math.max(0, 23 ** 2 - (length * length) / 4)) / length;
    const kx = fx * 0.5 + dy * bend,
      ky = fy - dy * 0.5 - fx * bend;
    const color = side === 1 ? "#313643" : "#191d29";
    limb(0, -47 + bob, kx, ky, 12, color);
    limb(kx, ky, fx, fy, 9, color);
    limb(fx, fy, fx + 7, fy + 1, 8, "#391e16");
  }
  c.translate(0, bob);
  const swing = sin(PI * stride + 1.1) * walking;
  limb(1, -74, 9 + 13 * swing, -47, 9, "#73321a");
  const coat = c.createLinearGradient(-15, 0, 15, 0);
  coat.addColorStop(0, "#ffb446");
  coat.addColorStop(0.46, "#c44717");
  coat.addColorStop(1, "#74240d");
  c.fillStyle = coat;
  c.fill(new Path2D("M-10 -78Q1 -85 12 -77L11 -57L16 -39Q0 -34 -17 -39L-12 -56Z"));
  limb(-11, -54, 11, -54, 4, "#492213");
  limb(10, -76, -11, -53, 3, "#e8bf76");
  oval(-11, -50, 8, 7, "#47281b");
  oval(2, -89, 10, 12, "#c77849");
  oval(6, -89, 6, 8, "#eb9e60");
  oval(10, -89, 1.2, 1.5, "#171017");
  oval(0, -96, 11, 7, "#241513");
  oval(-5, -91, 6, 9, "#301d16");
  c.fillStyle = "#185158";
  c.beginPath();
  c.moveTo(-8, -82);
  c.quadraticCurveTo(-22, -89 + 5 * sin(t * 6), -37, -75 + 4 * cos(t * 6));
  c.quadraticCurveTo(-16, -77 + 5 * sin(t * 6), -8, -76);
  c.fill();
  limb(-8, -80, 9, -79, 6, "#173742");
  const elbow = -10 - 9 * swing + 24 * wave;
  const hand = elbow - 7 * swing + wave * (10 + 6 * sin(t * 12));
  const wrist = -43 - 48 * wave;
  limb(-8, -72, elbow, -57 - wave * 17, 11, "#9b3217");
  limb(elbow, -57 - wave * 17, hand, wrist, 9, "#da5b1c");
  oval(hand, wrist, 4, 5, "#efad71");
  if (dark) {
    c.fillStyle = "#542c13";
    c.fillRect(hand - 6, wrist + 5, 12, 16);
    c.fillStyle = "#ffef8e";
    c.fillRect(hand - 4, wrist + 7, 8, 11);
    glow(c, hand, wrist + 12, 47, "#ffad35c9");
  }
  c.restore();
}

const windows = [
  [
    [531, 523],
    [695, 523],
    [606, 425],
    [358, 444],
    [800, 455],
    [893, 583],
    [454, 426],
  ],
  [
    [585, 642],
    [738, 642],
    [486, 753],
    [759, 753],
    [399, 638],
    [650, 106],
    [1030, 504],
  ],
  [
    [502, 542],
    [680, 542],
    [297, 652],
    [814, 651],
    [442, 374],
    [817, 426],
  ],
  [
    [472, 564],
    [610, 564],
    [388, 576],
    [967, 617],
    [1106, 527],
    [468, 708],
  ],
];

export function drawIsland(
  c: Brush,
  id: number,
  t: number,
  climate: Climate,
  habitat: Habitat,
  dt: number,
  sound: Soundscape | null,
  img: HTMLImageElement | null,
) {
  c.clearRect(0, -160, 1254, 1414);
  const { phase } = climate;
  const { wind, autumn, blossom, gust, water } = habitat;
  const colour = Math.max(autumn, 0.43 * clamp((climate.temperature - 30) / 9) * (1 - water.wet));
  if (img?.naturalWidth && (colour > 0.01 || blossom > 0.01 || water.snow > 0.01)) {
    const masks = seasonMasks(img);
    c.save();
    for (const [mask, strength] of [
      [masks.gold, colour],
      [masks.pink, blossom * 0.8],
      [masks.frost, water.snow],
    ] as const) {
      if (strength < 0.01) continue;
      c.globalAlpha = strength * (phase === "night" ? 0.62 : 1);
      c.drawImage(mask, 0, 0, 1254, 1254);
    }
    c.restore();
  }
  const dark = phase === "night";
  if (id === 0) {
    smoke(c, t, wind, 803, 254);
    brook(c, habitat.time, wind, habitat.flow);
    if (img && habitat.outing >= 0) keeper(c, habitat.outing, dt, sound, img, phase === "sunset");
  } else if (id === 1) {
    smoke(c, t, wind, 184, 348);
    rotor(c, habitat.spin);
  } else if (id === 2) {
    glow(c, 155, 65, 32 + 12 * cos(2 * t), "#b9efffac");
  } else {
    smoke(c, t, wind, 629, 284);
    glow(c, 355, 124, 125 + 35 * sin(t * 2), "#ffca53dd");
    c.save();
    c.translate(355, 124);
    c.scale(cos(t * 1.12), 1);
    const beam = c.createLinearGradient(0, 0, 898, 0);
    beam.addColorStop(0, dark ? "#ffea9ec9" : "#ffecad66");
    beam.addColorStop(1, "#ffedac00");
    c.fillStyle = beam;
    c.fill(new Path2D("M0 -24 L898 -165 L898 168 L0 20Z"));
    c.restore();
  }
  windows[id].forEach(([x, y], i) => {
    glow(
      c,
      x,
      y,
      (dark ? 82 : 58) * (1 + 0.084 * sin(t * 5 + i) + 0.04 * cos(19 * t + i)),
      dark ? "#ffb43672" : "#ffb43660",
    );
    if (dark) glow(c, x, y, 17, "#ffdf82cb");
  });
  const insects =
    dark && climate.temperature > 14 && gust < 6 && !water.snow && climate.precipitation === 0;
  const count = insects
    ? 16
    : dark || water.snow > 0.25
      ? 0
      : (2 + 28 * autumn + 18 * blossom) * Math.min(gust * 0.28, 1.85);
  for (let i = 0; i < count; i++) {
    const a = fract(0.135 * t + i * 0.618);
    c.save();
    c.translate(
      1000 + 149 * sin(i * 57) + a * wind * 384 + 54 * cos(a * 11 + i),
      349 + 96 * sin(i) + 485 * a + 27 * sin(21 * a + i),
    );
    c.rotate(21 * a);
    c.globalAlpha = insects ? 0 : 0.86 * sin(PI * a);
    c.fillStyle =
      autumn > 0.25
        ? ["#ec7723", "#cb4522", "#efb631"][i % 3]
        : blossom > 0.2 || id === 2
          ? "#ffc9dc"
          : i % 2
            ? "#afb438"
            : "#758030";
    c.beginPath();
    c.ellipse(0, 0, 8, 1 + 3 * Math.abs(cos(15 * a)), 0, 0, 2 * PI);
    c.fill();
    c.restore();
    if (insects) {
      glow(
        c,
        130 + fract(0.618 * i) * 987 + cos(t + i) * 54,
        547 + sin(t * 0.62 + i * 19) * 163,
        9 + 6 * cos(t * 2 + i),
        "#ffeb70",
      );
    }
  }
}

// Cache masks from the island silhouette once. Only vegetation changes
// colour, and snow collects most on bright, upward-facing edges.
type Masks = { gold: HTMLCanvasElement; pink: HTMLCanvasElement; frost: HTMLCanvasElement };
const cache = new WeakMap<HTMLImageElement, Masks>();
function seasonMasks(img: HTMLImageElement) {
  const cached = cache.get(img);
  if (cached) return cached;
  const n = 640;
  const layer = () => {
    const c = document.createElement("canvas");
    c.width = c.height = n;
    return c;
  };
  const gold = layer(),
    pink = layer(),
    frost = layer();
  const ctx = gold.getContext("2d")!;
  ctx.drawImage(img, 0, 0, n, n);
  const pixels = ctx.getImageData(0, 0, n, n);
  const fall = ctx.createImageData(n, n),
    spring = ctx.createImageData(n, n),
    snow = ctx.createImageData(n, n);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2];
    const plant = ramp((g - b - 5) / 21) * ramp((g - r + 18) / 21);
    const light = clamp((r + g * 2 + b) / 540);
    const edge = data[i - 4 * n + 3] === 0 ? 1 : 0;
    const warm = clamp(0.5 + 0.23 * sin((i % 2560) * 0.021) + 0.23 * cos((i / (4 * n)) * 0.057));
    fall.data[i] = g * 1.48 + 25;
    fall.data[i + 1] = g * (0.36 + warm * 0.54);
    fall.data[i + 2] = b * 0.64;
    fall.data[i + 3] = plant * data[i + 3];
    spring.data[i] = g * 1.32 + 70;
    spring.data[i + 1] = g + 22;
    spring.data[i + 2] = g * 0.93 + 62;
    spring.data[i + 3] = plant * data[i + 3] * ramp((g - 69) / 84) * warm;
    snow.data[i] = 143 + light * 149;
    snow.data[i + 1] = 167 + light * 119;
    snow.data[i + 2] = 196 + light * 91;
    snow.data[i + 3] = data[i + 3] * clamp(edge + 0.91 * plant + 0.52 * light ** 2);
  }
  ctx.putImageData(fall, 0, 0);
  pink.getContext("2d")!.putImageData(spring, 0, 0);
  frost.getContext("2d")!.putImageData(snow, 0, 0);
  const masks = { gold, pink, frost };
  cache.set(img, masks);
  return masks;
}
