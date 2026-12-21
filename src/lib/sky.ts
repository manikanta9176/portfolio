import type { Climate } from "@/lib/weather";
import type { Soundscape } from "./audio";

const { cos, sin, floor, PI } = Math;
const fract = (x: number) => x - floor(x);
const rand = (i: number) => fract(sin(i * 4.154 + 17) * 43381);
type Context = CanvasRenderingContext2D;

// Draw irregular, scalloped cumulus sprites once. The camera and wind move
// the three depth planes independently.
export function clouds() {
  return Array.from({ length: 6 }, (_, i) => {
    const canvas = document.createElement("canvas");
    canvas.width = 132;
    canvas.height = 42;
    const c = canvas.getContext("2d")!;
    for (let j = 0; j < 28; j++) {
      const x = 10 + rand(j + 37 * i) * 110;
      const r = Math.round((1 - Math.abs(x - 66) / 80) * (10 + rand(j + i * 51) * 10));
      const y = 38 - r;
      for (let dx = -r; dx <= r; dx++) {
        const height = Math.round(Math.sqrt(r * r - dx * dx));
        c.fillStyle = "#fffef3";
        c.fillRect(floor(x + dx), y - height, 1, 2 * height);
        c.fillStyle = "#deeaff";
        c.fillRect(floor(x + dx), y + floor(height * 0.4), 1, Math.ceil(height * 0.6));
      }
    }
    c.fillStyle = "#fdfdff";
    c.fillRect(0, 37, 132, 2);
    c.fillRect(18, 41, 57, 1);
    return canvas;
  });
}

function bird(c: Context, x: number, y: number, scale: number, beat: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const flap = Math.round(sin(beat) * 4);
  c.fillRect(-2, 0, 5, 2);
  c.fillRect(-3, 1, 2, 1);
  c.fillRect(2, -1, 2, 2);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const h = Math.round((i / 6) ** 0.8 * flap - Math.sin((i / 6) * PI) * 1.8);
      c.fillRect(i * side, h, side * 1.2, i < 4 ? 2.4 : 1.7);
    }
  }
  c.restore();
}

export function makeSky() {
  const tiles = clouds();
  let lastCall = -100,
    lastStorm = -100;
  let drift = 0;
  return function paint(
    c: Context,
    w: number,
    h: number,
    t: number,
    dt: number,
    climate: Climate,
    offset: number,
    audio: Soundscape | null,
    moving: boolean,
  ) {
    c.clearRect(0, 0, w, h);
    const { sky, wind, phase, cloud } = climate;
    const night = phase === "night";
    const wet = sky === "rain" || sky === "storm";
    drift += wind * dt * (1 + 0.26 * sin(1.7 * t));
    if (night) {
      for (let i = 1; i < 125; i++) {
        c.globalAlpha = (0.5 + 0.4 * sin(t * 1.5 + i * 42)) * (1 - cloud * 0.5);
        c.fillStyle = i % 3 === 0 ? "#fff2ac" : "#eef6ff";
        const x = rand(i) * w,
          y = rand(i + 159) * h * 0.86;
        c.fillRect(x, y, 2, 2);
        if (i % 11 === 0) {
          c.fillRect(x - 3, y, 8, 2);
          c.fillRect(x, y - 3, 2, 8);
        }
      }
      const u = fract(t / 13);
      if (u < 0.09) {
        c.globalAlpha = sin((u / 0.09) * PI);
        for (let j = 0; j < 16; j++)
          c.fillRect(w * (0.74 - u * 3) + j * 4, h * (0.14 + u * 2) - j * 2, 4, 2);
      }
    }
    c.globalAlpha = 1;
    const radius = Math.min(w * 0.04, h * 0.055);
    const x = w * (w < h ? 0.894 : 0.49) + offset * 0.15,
      y = h * (w < h ? 0.128 : 0.128);
    const sun = c.createRadialGradient(x, y, 0, x, y, 3 * radius);
    sun.addColorStop(0, night ? "#e5eeffbf" : "#ffe893aa");
    sun.addColorStop(1, night ? "#e5eeff00" : "#ffe89300");
    c.globalAlpha = wet ? 0.06 : 1 - cloud * 0.45;
    c.fillStyle = sun;
    c.fillRect(x - 3 * radius, y - 3 * radius, 6 * radius, 6 * radius);
    c.fillStyle = night ? "#fffad6" : "#ffffd9";
    for (let j = -15; j < 15; j++) {
      const a = Math.sqrt(225 - j * j);
      const b = night ? Math.min(a, 6 - Math.sqrt(Math.max(0, 196 - (j + 5) ** 2))) : a;
      c.fillRect(
        Math.round(x - (a * radius) / 15),
        Math.round(y + (j * radius) / 15),
        Math.max(0, Math.round(((a + b) * radius) / 15)),
        Math.round(y + ((j + 1) * radius) / 15) - Math.round(y + (j * radius) / 15),
      );
    }
    c.imageSmoothingEnabled = false;
    for (let i = 0; i < 6 + Math.round(cloud * 7); i++) {
      const depth = 0.45 + (i % 3) * 0.33;
      const size = Math.min(w, h) * (0.26 + rand(i) * 0.22) * depth;
      const cx =
        fract(i * 0.381 + drift * depth * 0.016 + (offset * depth) / w) * (w + 2 * size) - size;
      const cy = h * (0.08 + rand(i + 21) * 0.64);
      c.globalAlpha = (night ? 0.19 : wet ? 0.33 : 0.55) * depth;
      c.drawImage(tiles[i % tiles.length], cx, cy, size, size * 0.31);
    }
    c.globalAlpha = 1;
    if (!wet && !night && sky !== "snow") {
      const travel = fract(0.45 + t / 24);
      const px = wind > 0 ? travel : 1 - travel;
      const scale = Math.max(1, Math.min(w / 570, 2.1));
      c.fillStyle = "#222942";
      for (let i = 0; i < 5; i++) {
        const bx = w * (px * 1.35 - 0.15) - Math.sign(wind) * i * 22 * scale;
        const by =
          h *
            (w < h
              ? 0.109 + 0.01 * sin(t * 0.49) + rand(i + 50) * 0.022
              : 0.166 + 0.028 * sin(t * 0.49) + rand(i + 50) * 0.044) +
          cos(t * 2 + i * 3) * 5;
        bird(c, bx, by, scale * (0.68 + rand(i) * 0.5), t * 10 + i * 3);
      }
      if (moving && audio?.audible && t - lastCall > 10 && px > 0.18 && px < 0.9) {
        lastCall = t;
        void audio.cue("birds", px * 2 - 1, 0, 0.91 + 0.19 * rand(floor(t)));
      }
    }
    if (sky !== "storm") lastStorm = -100;
    if (sky === "storm") {
      if (moving && t - lastStorm > 17) {
        lastStorm = t;
        void audio?.cue("thunder", 0.3, 0.75);
      }
      const age = t - lastStorm;
      if (age < 0.6) {
        c.fillStyle = "rgba(212,213,255," + 0.23 * (1 - age / 0.6) + ")";
        c.fillRect(0, 0, w, h);
        c.strokeStyle = "rgba(255,255,255," + (1 - age / 0.6) + ")";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(w * 0.75, 0);
        for (let j = 1; j < 20; j++)
          c.lineTo(w * (0.75 - j * 0.008 + rand(j + lastStorm) * 0.024), j * h * 0.024);
        c.stroke();
      }
    }
  };
}

export function foreground(
  c: Context,
  w: number,
  h: number,
  t: number,
  climate: Climate,
  drift: number,
  island: number,
) {
  c.clearRect(0, 0, w, h);
  const { wind, sky, intensity } = climate;
  const snow = sky === "snow",
    rain = sky === "rain" || sky === "storm";
  const count = rain ? Math.floor(w * 0.32 * intensity) : snow ? 150 : 25;
  for (let i = 0; i < count; i++) {
    const depth = 0.5 + rand(i + 39);
    const x = fract(rand(i) + drift * depth * (rain ? 0.12 : 0.048)) * (w + 80) - 40;
    const y = fract(rand(i + 789) + (rain ? t * 1.1 : snow ? t * 0.1 : t * 0.056) * depth) * h;
    if (rain) {
      c.strokeStyle = "#e0faff82";
      c.lineWidth = depth;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + wind * 3 * depth, y + 17 * depth);
      c.stroke();
    } else if (snow) {
      c.fillStyle = "#ffffffce";
      c.fillRect(x + sin(i + t) * 14, y, depth * 3, depth * 3);
    } else {
      c.save();
      c.translate(x, y + sin(t * 1.8 + i) * 20);
      c.rotate(cos(t * 2 + i));
      c.fillStyle = island === 2 ? "#ff94c6cf" : i % 2 ? "#8cb627bc" : "#fffcdcbd";
      c.fillRect(0, 0, depth * 7, 2 + 2 * cos(i + t * 4));
      c.fillRect(2, -2, depth * 4, 2);
      c.restore();
    }
  }
  if (sky === "fog") {
    for (let i = 0; i < 3; i++) {
      const x = fract(i * 0.34 + drift * 0.021) * w;
      const y = h * (0.57 + 0.08 * cos(i + t * 0.38));
      const mist = c.createRadialGradient(x, y, 0, x, y, w * 0.43);
      mist.addColorStop(0, "#fffefa59");
      mist.addColorStop(1, "#fffefa00");
      c.fillStyle = mist;
      c.fillRect(0, 0, w, h);
    }
  }
  if (!rain && !snow) {
    c.strokeStyle = "#ffffff8f";
    c.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const u = fract(drift * 0.14 + i * 0.253);
      c.globalAlpha = Math.max(0, sin(u * 4 * PI)) * 0.65;
      c.beginPath();
      for (let n = 0; n < 30; n++)
        c.lineTo(w * u + n * 5, h * (0.24 + 0.17 * i) + sin(u * 12 + n * 0.1) * 8);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
}

export function burst(
  c: Context,
  w: number,
  h: number,
  t: number,
  x: number,
  y: number,
  final: boolean,
) {
  for (let j = 0; j < (final ? 10 : 1); j++) {
    const age = t - j * 0.35;
    if (age < 0 || age > 1.35) continue;
    c.globalAlpha = 1 - age / 1.35;
    for (let i = 0; i < 48; i++) {
      const a = (PI * 2 * i) / 48;
      const r = (final ? 220 : 130) * age * (0.4 + rand(i));
      c.fillStyle = ["#ffbe19", "#fff4a2", "#ff8364", "#ffffff", "#78ffe6"][i % 5];
      c.fillRect(
        (j ? w * (0.1 + 0.8 * rand(j)) : x) + r * sin(a),
        (j ? h * (0.1 + 0.5 * rand(j + 24)) : y) + r * cos(a) + age * age * 112,
        6,
        6,
      );
    }
  }
  c.globalAlpha = 1;
}
