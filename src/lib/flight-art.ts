import { radius, type Flight } from "./courier";

type Brush = CanvasRenderingContext2D;
const tau = 2 * Math.PI;
function plane(c: Brush, time: number, art: HTMLImageElement) {
  if (art.naturalWidth) c.drawImage(art, -49, -24, 96, 47.4);
  else envelope(c, 0, 0, 1.4);
  c.fillStyle = "#fffdf48a";
  c.beginPath();
  c.ellipse(43, 1, 3, 8 + 17 * Math.abs(Math.sin(time * 48)), 0, 0, tau);
  c.fill();
}

function envelope(c: Brush, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.fillStyle = "#fffae3";
  c.strokeStyle = "#703712";
  c.lineWidth = 1.7;
  c.fillRect(-12, -8, 24, 16);
  c.strokeRect(-12, -8, 24, 16);
  c.stroke(new Path2D("M-12 -8L0 1L12 -8"));
  c.fillStyle = "#d44321";
  c.beginPath();
  c.arc(0, 0, 3, 0, tau);
  c.fill();
  c.restore();
}

export function flightArt(
  c: Brush,
  w: number,
  h: number,
  f: Flight,
  art: HTMLImageElement,
  islands: HTMLImageElement[],
  clouds: HTMLCanvasElement[],
  stamp: number,
) {
  const t = f.time,
    px = w * 0.22,
    py = f.y * h;
  const unit = Math.min(w / 440, h / 335, 1.35);
  c.clearRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) {
    const x = (1 - ((t * 0.066 + i * 0.382) % 1)) * 1.5 * w - 0.5 * w;
    c.drawImage(clouds[i % 5], x, (0.12 + i * 0.135) * h, w * 0.45, w * 0.14);
  }
  for (const [i, img] of islands.entries()) {
    if (!img.naturalWidth) continue;
    const size = Math.min(w * 0.32, h * 0.47);
    const x = w * (0.57 - (t - i * 11.5 - 5) * 0.085);
    c.globalAlpha = 0.52;
    c.drawImage(img, x, h * 0.76 - size * 0.5, size, size);
  }
  c.globalAlpha = 1;
  const r = h * radius;
  for (const stop of f.stops) {
    const x = px + (stop.time - t) * w * 0.32,
      y = stop.y * h;
    if (x < -r || x > w + r) continue;
    c.save();
    c.translate(x, y);
    if (t > stop.time) c.globalAlpha = Math.max(0, 1 - (t - stop.time) * 3);
    if (stop.storm) {
      const cloud = c.createLinearGradient(0, -r, 0, r);
      cloud.addColorStop(0, "#69778c");
      cloud.addColorStop(1, "#191e37");
      c.fillStyle = cloud;
      for (const [dx, dy, s] of [
        [-0.45, 0.18, 0.53],
        [0.4, 0.12, 0.6],
        [0, -0.24, 0.72],
      ]) {
        c.beginPath();
        c.ellipse(dx * r, dy * r, s * r * 0.82, s * r, 0, 0, tau);
        c.fill();
      }
      c.scale(r / 50, r / 50);
      c.fillStyle = "#ffe991";
      c.fill(new Path2D("M4 -22L-16 6H-3L-9 30L16 -3H3L10 -22Z"));
    } else {
      c.shadowColor = "#db762d";
      c.shadowBlur = 7;
      const hoop = c.createLinearGradient(0, -r, 0, r);
      hoop.addColorStop(0, "#fffa9b");
      hoop.addColorStop(0.5, "#ffc22d");
      hoop.addColorStop(1, "#d96d12");
      c.beginPath();
      c.ellipse(0, 0, Math.min(r * 0.51, w * 0.066), r, 0, 0, tau);
      c.lineWidth = 8;
      c.strokeStyle = "#8c4615";
      c.stroke();
      c.lineWidth = 5;
      c.strokeStyle = hoop;
      c.stroke();
      c.shadowBlur = 0;
      envelope(c, 0, 0, Math.min(1.2, w / 420, h / 250));
    }
    c.restore();
  }
  c.save();
  c.translate(px, py);
  c.scale(unit, unit);
  c.rotate(f.velocity * 0.59);
  plane(c, t, art);
  c.restore();
  const age = t - stamp;
  if (age >= 0 && age < 1) {
    c.globalAlpha = 1 - age;
    envelope(c, px + w * age * 0.24, py + age * age * h * 0.6, 1);
    c.globalAlpha = 1;
  }
}
