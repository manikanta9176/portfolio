import type { Habitat } from "./habitat";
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

function bird(c: Context, x: number, y: number, scale: number, flap: number, bank: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(bank);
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
  return function paint(
    c: Context,
    w: number,
    h: number,
    t: number,
    climate: Climate,
    offset: number,
    audio: Soundscape | null,
    habitat: Habitat,
  ) {
    c.clearRect(0, 0, w, h);
    const { sky, phase, cloud } = climate;
    const night = phase === "night";
    const wet = sky === "rain" || sky === "storm";
    const { drift, flash, strike } = habitat;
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
      const u = habitat.meteor * 0.09;
      if (u >= 0 && u < 0.09) {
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
    const scale = Math.max(0.84, Math.min(w / 670, 1.67));
    c.fillStyle = night ? "#111934" : "#242939";
    for (const a of habitat.birds) {
      const x = w * (0.5 + a.x / 32) + offset * 0.45;
      const y = h * ((w <= h ? 0.49 : 0.17) + (5.6 - a.y) * 0.028) + a.z * 1.3;
      c.globalAlpha = Math.min(1, Math.max(0, ((1 - a.fold) * (a.y - 1.9)) / 1.5));
      bird(c, x, y, scale * (0.57 + a.z * 0.043), 5 * sin(a.flap) * (1 - a.glide), a.bank);
    }
    c.globalAlpha = 1;
    if (habitat.call)
      void audio?.cue("birds", habitat.call.x / 16, 0, 0.93 + habitat.call.y * 0.018);
    if (habitat.thunder) void audio?.cue("thunder", strike * 2 - 1, habitat.thunder);
    if (flash > 0) {
      c.save();
      c.globalAlpha = flash;
      c.fillStyle = "#d4d5ff40";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#f9fcff";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(w * strike, 0);
      for (let j = 1; j < 20; j++)
        c.lineTo(w * (strike - j * 0.005 + rand(j + strike) * 0.027), j * h * 0.024);
      c.stroke();
      c.restore();
    }
  };
}

export function foreground(
  c: Context,
  w: number,
  h: number,
  t: number,
  climate: Climate,
  habitat: Habitat,
  island: number,
) {
  c.clearRect(0, 0, w, h);
  const { sky, intensity } = climate;
  const { drift, wind, autumn, blossom, gust } = habitat;
  const snow = sky === "snow",
    rain = sky === "rain" || sky === "storm";
  const count = rain
    ? Math.floor(w * 0.32 * intensity)
    : snow
      ? 160 * intensity
      : climate.phase === "night"
        ? 0
        : (5 + 52 * autumn + 32 * blossom) * Math.min(1.6, gust * 0.23);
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
      c.beginPath();
      c.arc(x + sin(i + t) * 14, y, depth * 1.6, 0, 2 * PI);
      c.fill();
    } else {
      c.save();
      if (w < h ? y < h * 0.42 : x < w * 0.49) c.globalAlpha = 0.35;
      c.translate(x, y + sin(t * 1.8 + i) * 20);
      c.rotate(cos(t * 2 + i));
      c.fillStyle =
        autumn > 0.23
          ? ["#bc4223", "#ed8922", "#b45e19"][i % 3]
          : blossom > 0.25 || island === 2
            ? "#ffb0cbe3"
            : i % 2
              ? "#8cb627bc"
              : "#fffcdcbd";
      c.beginPath();
      c.ellipse(0, 0, depth * (3.6 + autumn * 2.4), 1.1 + autumn + cos(i + t * 4), 0, 0, PI * 2);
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
