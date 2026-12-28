// Altitudes are fractions of the playfield height. Encounters are scheduled
// in seconds so a phone gives the pilot the same reaction time as a desktop.
export function route(random = Math.random) {
  let time = 2.8;
  const stops = [];
  for (let i = 0; i < 12; i++) {
    const leg = Math.floor(i / 4);
    const y = i === 0 ? 0.55 : 0.22 + random() * 0.56;
    stops.push({ time, y, storm: false, leg });
    if (i % 4 === 3) time += 1.2;
    else if (i >= 2) {
      time += 1.38 - 0.1 * leg;
      stops.push({ time, y: y > 0.5 ? 0.33 : 0.67, storm: true, leg });
      time += 1.38 - 0.1 * leg;
    } else time += 2.35;
  }
  return stops;
}
export function newFlight(random = Math.random) {
  return {
    stops: route(random),
    time: 0,
    y: 0.46,
    velocity: 0,
    score: 0,
    combo: 0,
    lives: 3,
    delivered: 0,
    next: 0,
    leg: 0,
    complete: false,
  };
}
export type Flight = ReturnType<typeof newFlight>;
export const radius = 0.155;
export const target = 8;
export function advance(f: Flight, dt: number, climb: boolean) {
  if (f.complete) return;
  f.time += dt;
  // Terminal speed and a short response lag allow feathering the throttle.
  const speed = climb ? -0.61 : 0.48;
  f.velocity += (speed - f.velocity) * (1 - Math.exp(-dt * 6));
  f.y = Math.max(0.075, Math.min(0.925, f.y + dt * f.velocity));
  if (f.y === 0.075 || f.y === 0.925) f.velocity = 0;
  const stop = f.stops[f.next];
  if (!stop) {
    f.complete = f.time > f.stops.at(-1)!.time + 1.15;
    return;
  }
  f.leg = stop.leg;
  if (f.time < stop.time) return;
  f.next++;
  const distance = Math.abs(f.y - stop.y);
  if (stop.storm) {
    if (distance >= radius) return "clear";
    f.combo = 0;
    f.lives--;
    f.complete = f.lives === 0;
    return "hit";
  }
  if (distance > radius) {
    f.combo = 0;
    return "miss";
  }
  f.delivered++;
  f.combo++;
  const perfect = distance < 0.048;
  f.score += (perfect ? 150 : 100) + Math.min(f.combo - 1, 5) * 20;
  return perfect ? "perfect" : "delivery";
}
