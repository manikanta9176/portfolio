import type { Climate } from "@/lib/weather";
import type { Soundscape } from "./audio";

const { cos, sin, floor, PI } = Math;
const fract = (x: number) => x - floor(x);
const rand = (i: number) => fract(sin(i * 4.154 + 17) * 43381);
type Context = CanvasRenderingContext2D;

// Cache soft cloud banks, then move them at different depths in the wind.
export function clouds() {
  return Array.from({ length: 5 }, (_, i) => {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 160;
    const c = canvas.getContext("2d")!;
    for (let j = 0; j < 85; j++) {
      const x = 66 + rand(j + i * 83) * 348;
      const r = 15 + rand(j + 53 * i) * 48 * (1 - Math.abs(x - 240) / 245);
      const y = 127 - r * (0.55 + rand(j * 3) * 0.7);
      const puff = c.createRadialGradient(x, y, 0, x, y, r);
      puff.addColorStop(0, "#fffdf658");
      puff.addColorStop(0.5, "#fffaf328");
      puff.addColorStop(1, "#fffffd00");
      c.fillStyle = puff;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return canvas;
  });
}

function bird(c: Context, x: number, y: number, scale: number, beat: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const flap = sin(beat) * 5;
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.beginPath();
    c.moveTo(0, 1);
    c.quadraticCurveTo(3, flap - 3, 9, flap);
    c.quadraticCurveTo(5, flap - 3, 0, -1);
    c.fill();
    c.restore();
  }
  c.beginPath();
  c.ellipse(0, 0, 1.35, 1.95, 0, 0, PI * 2);
  c.fill();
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
    if (night && !wet) {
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
    if (night && !wet) {
      const x = w * (w <= h ? 0.085 : 0.446) + offset * 0.1,
        y = h * (w <= h ? 0.475 : 0.148);
      const r = Math.min(w * 0.037, h * 0.031);
      const halo = c.createRadialGradient(x, y, r, x, y, r * 5);
      halo.addColorStop(0, "#fffeeb59");
      halo.addColorStop(1, "#fffeeb00");
      c.fillStyle = halo;
      c.fillRect(x - 5 * r, y - 5 * r, 10 * r, 10 * r);
      c.fillStyle = "#fffae2";
      c.beginPath();
      c.arc(x, y, r, 0, 2 * PI);
      c.fill();
    }
    for (let i = 0; i < 6 + Math.round(cloud * 7); i++) {
      const depth = 0.45 + (i % 3) * 0.33;
      const size = Math.min(w, h) * (0.26 + rand(i) * 0.22) * depth;
      const cx =
        fract(i * 0.381 + drift * depth * 0.016 + (offset * depth) / w) * (w + 2 * size) - size;
      const cy = h * (0.08 + rand(i + 21) * 0.64);
      c.globalAlpha = (night ? 0.1 : wet ? 0.29 : 0.44) * depth;
      c.drawImage(tiles[i % tiles.length], cx, cy, size, size * 0.31);
    }
    c.globalAlpha = 1;
    if (!wet && !night && sky !== "snow") {
      const travel = fract(0.45 + t / 24);
      const px = wind > 0 ? travel : 1 - travel;
      const scale = Math.max(0.85, Math.min(w / 640, 1.75));
      c.fillStyle = "#222942";
      for (let i = 0; i < 5; i++) {
        const bx = w * (px * 1.35 - 0.15) - Math.sign(wind) * i * 22 * scale;
        const by =
          h *
            (w <= h
              ? 0.489 + 0.015 * sin(t * 0.49) + rand(i + 50) * 0.022
              : 0.132 + 0.019 * sin(t * 0.49) + rand(i + 50) * 0.044) +
          cos(t * 2 + i * 3) * 5;
        bird(c, bx, by, scale * (0.68 + rand(i) * 0.5), t * 7 + i * 3);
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
      c.beginPath();
      c.ellipse(0, 0, depth * 3.6, 1.1 + cos(i + t * 4), 0, 0, PI * 2);
      c.fill();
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
}
