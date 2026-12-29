import type { Climate } from "./weather";

const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
const approach = (x: number, to: number, k: number, dt: number) =>
  x + (to - x) * (1 - Math.exp(-k * dt));
export const pond = { x: -6.7, z: 10.34 };
export const grove = { x: -10.7, z: 9.4 };
export function perch(i: number) {
  const angle = i * 2.4;
  return {
    x: grove.x + Math.sin(angle) * 1.09,
    y: 2.28 + i * 0.193,
    z: grove.z + Math.cos(angle) * 1.09,
  };
}
export const trees = [
  { ...grove, s: 1 },
  { x: 7.67, z: 10.6, s: 1.27 },
  { x: -12.4, z: 2.1, s: 0.95 },
  { x: 13, z: 0.8, s: 1.04 },
  { x: -33, z: 10.3, s: 0.85 },
  { x: 43, z: 10, s: 0.96 },
  { x: -5.5, z: 41, s: 0.76 },
];
type Leaf = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  turn: number;
  size: number;
  fade: number;
  landed: boolean;
  petal: boolean;
};
type Point = { x: number; z: number };
type Bird = Point & {
  y: number;
  vx: number;
  vy: number;
  vz: number;
  flap: number;
  bank: number;
  glide: number;
  fold: number;
};
type Water = { level: number; snow: number; wet: number; ice: number };

// A small catchment with accelerated drainage. Levels are relative to the
// banks of the garden pond, not measurements of a real body of water.
function baseline(c: Climate): Water {
  const snow = c.sky === "snow";
  const rain = c.sky === "rain" || c.sky === "storm";
  return {
    level: rain ? 0.64 : snow ? 0.29 : c.temperature > 32 ? 0.16 : 0.4,
    snow: snow ? 0.72 : 0,
    ice: snow ? 0.58 : 0,
    wet: rain ? 0.82 : 0,
  };
}
export function runoff(w: Water, c: Climate, dt: number) {
  const freezing = c.sky === "snow" || c.temperature < 0;
  const precipitation = clamp(c.precipitation / 3);
  const melt = Math.min(w.snow, Math.max(0, c.temperature) * 0.007 * dt);
  w.snow = clamp(w.snow - melt + dt * (freezing ? precipitation * 0.25 : 0));
  w.ice = approach(
    w.ice,
    c.temperature < 0 ? clamp(-c.temperature / 6) : 0,
    c.temperature < 0 ? 0.13 : 0.47,
    dt,
  );
  const rain = freezing ? 0 : precipitation;
  const sun = c.phase === "night" ? 0 : 1 - c.cloud;
  const evaporation = clamp(c.temperature / 38) * (0.012 + 0.052 * sun + 0.001 * c.speed);
  const spring = 0.026 * (1 - 0.8 * clamp((c.temperature - 30) / 9));
  const drain = 0.045 * w.level + 0.1 * w.level ** 3;
  w.level = clamp(
    w.level + dt * (spring + rain * 0.18 - drain - evaporation * w.level) + 0.48 * melt,
    0.055,
    1,
  );
  w.wet = clamp(w.wet + dt * (rain * 0.65 - (0.024 + evaporation) * w.wet) + melt);
}

// Both renderers advance the same world. Fixed integration steps make gusts,
// takeoffs and drainage independent of the device's refresh rate.
export class Habitat {
  private source = "";
  private lastWeather = "";
  private live?: { source: string; water: Water };
  private carry = 0;
  private turbulence = 0;
  private charge = 0;
  private threshold = 1;
  private callReady = 0;
  private aim = { x: 0, z: 0 };
  private roost = false;
  private visitReady = 0;
  private random: () => number;
  water: Water = { level: 0.4, snow: 0, wet: 0, ice: 0 };
  birds: Bird[] = [];
  leaves: Leaf[] = [];
  wind = 0;
  depthWind = 0;
  spin = 0;
  gust = 0;
  drift = 0;
  time = 0;
  autumn = 0;
  blossom = 0;
  flash = 0;
  strike = 0;
  thunder = 0;
  call: Bird | null = null;
  outing = -1;
  crossing = false;
  meteor = -1;
  get flow() {
    return clamp((this.water.level ** 1.4 * 1.8 + 0.04) * (1 - 0.91 * this.water.ice), 0.02, 1.65);
  }
  constructor(random: () => number = Math.random) {
    this.random = random;
  }
  step(dt: number, c: Climate, visitor?: Point, still = false) {
    this.call = null;
    this.thunder = 0;
    if (this.source !== c.source) {
      if (this.source && c.preview) this.live = { source: this.source, water: this.water };
      this.water = this.live?.source === c.source ? this.live.water : baseline(c);
      this.source = c.source;
      this.wind = c.wind;
      this.depthWind = c.depthWind;
      this.gust = c.speed;
      this.autumn = c.autumn;
      this.blossom = c.blossom;
      this.outing = -1;
    }
    const key = c.source + c.sky + c.temperature + "/" + c.autumn + "/" + c.blossom;
    const changed = key !== this.lastWeather;
    this.lastWeather = key;
    if (still) {
      if (changed) {
        this.water = baseline(c);
        this.autumn = c.autumn;
        this.blossom = c.blossom;
        this.wind = c.wind;
        this.depthWind = c.depthWind;
        this.gust = c.speed;
      }
      this.flash = 0;
      return;
    }

    this.carry += Math.min(dt, 0.25);
    while (this.carry >= 1 / 30 - 1e-9) {
      this.tick(1 / 30, c, visitor);
      this.carry -= 1 / 30;
    }
  }
  private tick(dt: number, c: Climate, visitor?: Point) {
    this.time += dt;
    runoff(this.water, c, dt);
    this.autumn = approach(this.autumn, c.autumn, 1.85, dt);
    this.blossom = approach(this.blossom, c.blossom, 1.85, dt);
    // Correlated perturbations decay back toward the measured wind speed.
    this.turbulence = clamp(
      this.turbulence * (1 - 0.68 * dt) + (this.random() - 0.5) * Math.sqrt(dt) * 1.24,
      -0.73,
      1.1,
    );
    this.gust = approach(this.gust, c.speed * (1 + this.turbulence), 3, dt);
    this.wind = approach(this.wind, c.wind * (1 + this.turbulence), 3, dt);
    this.depthWind = approach(this.depthWind, c.depthWind * (1 + this.turbulence), 3, dt);
    this.drift += this.wind * dt;
    this.spin += dt * Math.min(2.4, Math.sqrt(this.gust) * 0.58);
    this.flash = Math.max(0, this.flash - dt * 2.7);
    if (c.sky === "storm") {
      this.charge += dt * (0.026 + c.intensity * 0.044 + 0.003 * this.gust);
      if (this.charge >= this.threshold) {
        this.threshold = 0.53 + this.random() * 1.4;
        this.charge = 0;
        this.strike = this.random();
        const range = 0.25 + this.random() * 0.74;
        this.flash = 1 - range * 0.59;
        this.thunder = 0.4 + range * 3;
      }
    } else {
      this.charge = 0;
      this.flash = 0;
    }
    const fair = c.sky === "clear" || c.sky === "cloudy";
    if (this.meteor >= 0) {
      this.meteor += dt * 0.9;
      if (this.meteor > 1) this.meteor = -1;
    } else if (c.phase === "night" && this.random() < dt * 0.074 * (1 - c.cloud)) this.meteor = 0;
    const comfortable =
      fair && c.phase !== "night" && this.gust < 8 && c.temperature < 35 && c.temperature > 2;
    if (this.outing >= 0) {
      this.outing += dt;
      if (!comfortable && this.outing < 9) this.outing = 18 - this.outing;
      if (this.outing >= 18) {
        this.outing = -1;
        this.visitReady = this.time + 10;
      }
    } else if (
      comfortable &&
      this.time > this.visitReady &&
      this.random() < dt * (c.phase === "day" ? 0.038 : 0.016)
    )
      this.outing = 0;
    if (this.random() < dt * (this.crossing ? 0.06 : 0.032)) this.crossing = !this.crossing;
    this.flock(dt, c, visitor);
    this.shed(dt);
  }
  private shed(dt: number) {
    // Detachment becomes more likely under gusts. Once detached, each leaf
    // has inertia and can settle on the ground or float on the pond.
    const rate = (this.autumn + this.blossom) * (1 - this.water.snow) * (2 + this.gust * 3.1);
    if (this.leaves.length < 110 && this.random() < rate * dt) {
      const tree = trees[Math.floor(this.random() * trees.length)];
      const angle = this.random() * Math.PI * 2;
      this.leaves.push({
        x: tree.x + Math.sin(angle) * tree.s * 1.3,
        y: tree.s * (2.6 + this.random() * 1.8),
        z: tree.z + Math.cos(angle) * tree.s * 1.3,
        vx: this.wind,
        vz: this.depthWind,
        turn: angle,
        size: 0.65 + this.random() * 0.67,
        fade: 1,
        landed: false,
        petal: this.blossom > this.autumn,
      });
    }
    for (let i = this.leaves.length - 1; i >= 0; i--) {
      const a = this.leaves[i];
      const afloat = Math.hypot(a.x - pond.x, a.z - pond.z) < 2.24;
      const ground = afloat ? 0.093 + this.water.level * 0.48 : 0.028;
      if (a.landed) {
        a.y = ground;
        a.fade -= dt * (0.13 + this.water.wet * 0.22);
        if (a.fade <= 0) this.leaves.splice(i, 1);
        continue;
      }
      a.turn += dt * (a.size * 3 + 0.22 * this.gust);
      a.vx = approach(a.vx, this.wind + 0.78 * Math.sin(a.turn), 3, dt);
      a.vz = approach(a.vz, this.depthWind + 0.49 * Math.cos(a.turn), 3, dt);
      a.x += a.vx * dt;
      a.z += a.vz * dt;
      a.y -= dt * (0.68 * a.size + 0.29 * Math.cos(a.turn * 1.2));
      if (a.y <= ground) a.landed = true;
    }
  }
  private flock(dt: number, c: Climate, visitor?: Point) {
    const shelter =
      c.phase === "night" ||
      c.sky === "storm" ||
      c.sky === "snow" ||
      c.precipitation > 0.65 ||
      this.gust > 11;
    const nearby = visitor && Math.hypot(visitor.x - pond.x, visitor.z - pond.z) < 5.5;
    if (!this.birds.length) {
      this.aim = { x: 9, z: 9 };
      const count = 4 + Math.floor(this.random() * 4);
      for (let i = 0; i < count; i++)
        this.birds.push({
          x: -6 - i * 0.9,
          y: 4.5 + this.random() * 1.5,
          z: 6 + this.random() * 4,
          vx: 3,
          vy: 0,
          vz: 0,
          flap: i * 2,
          bank: 0,
          glide: 0,
          fold: 0,
        });
    }
    const lead = this.birds[0];
    if (nearby && this.roost) {
      this.roost = false;
      this.aim = { x: 9, z: 5 };
    }
    if (
      !shelter &&
      (Math.hypot(lead.x - this.aim.x, lead.z - this.aim.z) < 2 || this.random() < dt * 0.074)
    ) {
      this.roost = !nearby && !this.roost && this.random() < 0.44 * this.water.level;
      this.aim = this.roost
        ? pond
        : { x: (lead.x < 0 ? 1 : -1) * (5 + this.random() * 10), z: 3 + this.random() * 12 };
    }
    const startled = visitor && Math.hypot(visitor.x - grove.x, visitor.z - grove.z) < 2.25;
    const settle = shelter && !startled;
    for (const [i, a] of this.birds.entries()) {
      let sx = 0,
        sz = 0,
        sy = 0,
        vx = 0,
        vz = 0,
        n = 0;
      for (const b of this.birds) {
        if (a === b) continue;
        const dx = b.x - a.x,
          dz = b.z - a.z,
          dy = b.y - a.y;
        const d = dx * dx + dz * dz + dy * dy;
        if (d > 36) continue;
        const k = d < 2 ? -3 / (0.1 + d) : 0.089;
        sx += dx * k;
        sz += dz * k;
        sy += dy * k;
        vx += b.vx;
        vz += b.vz;
        n++;
      }
      const branch = perch(i);
      const goal = settle ? branch : this.aim;
      const dx = goal.x - a.x,
        dz = goal.z - a.z;
      const nearGoal = Math.hypot(dx, dz) < 4;
      const low = nearGoal && (settle || this.roost);
      const landing = settle && nearGoal;
      if (landing) {
        sx = sz = sy = vx = vz = 0;
      }
      const height = low
        ? settle
          ? branch.y
          : 1.45
        : 4.4 + this.random() * 0.4 + Math.min(2, this.gust * 0.15) + i * 0.18;
      const alarm =
        startled || (!settle && visitor && Math.hypot(visitor.x - a.x, visitor.z - a.z) < 3.2);
      const gain = Math.min(1.6, 4.6 / Math.max(0.25, Math.hypot(dx, dz)));
      const speedX = dx * gain + sx + (landing ? 0 : 0.47 * this.wind) + (n ? (0.32 * vx) / n : 0);
      const speedZ =
        dz * gain + sz + (landing ? 0 : 0.47 * this.depthWind) + (n ? (0.32 * vz) / n : 0);
      a.bank = approach(a.bank, clamp((speedX * a.vz - speedZ * a.vx) * 0.042, -0.68, 0.68), 4, dt);
      a.vx = approach(a.vx, clamp(speedX, -6, 6), 2, dt);
      a.vz = approach(a.vz, clamp(speedZ, -5, 5), 2, dt);
      a.vy = approach(a.vy, clamp((alarm ? 8 : height) - a.y + sy, -2, 3), 2.7, dt);
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.z += a.vz * dt;
      const landed = landing && Math.hypot(dx, dz, branch.y - a.y) < 0.22;
      a.fold = approach(a.fold, landed ? 1 : 0, 9, dt);
      if (landed && a.fold > 0.96) {
        a.x = branch.x;
        a.y = branch.y;
        a.z = branch.z;
        a.vx = a.vy = a.vz = 0;
      }
      a.flap += dt * (19 + i * 0.63 + Math.max(0, a.vy) * 3);
      a.glide = approach(a.glide, a.vy < -0.22 || Math.abs(a.bank) > 0.34 ? 1 : 0, 5, dt);
    }
    if (
      !shelter &&
      this.time > this.callReady &&
      this.random() < dt * (c.phase === "dawn" ? 0.51 : 0.19) * clamp(1 - this.gust / 12)
    ) {
      this.call = this.birds[Math.floor(this.random() * this.birds.length)];
      this.callReady = this.time + 4;
    }
  }
}
