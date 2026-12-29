export type Point = { x: number; z: number };
export type Rect = [number, number, number, number]; // center x,z and size
export const islands = [
  { name: "Castle", x: 0, z: 0, r: 17 },
  { name: "Workshop", x: -38, z: 6, r: 10 },
  { name: "Observatory", x: 38, z: 6, r: 10 },
  { name: "Lighthouse", x: 0, z: 38, r: 10 },
];
export const pondStop = { name: "Garden pond", x: -6.7, z: 14.45 };
export const stops = [
  { name: "Front door", x: 0, z: 5.85 },
  { name: "Great hall", x: 0, z: -4 },
  { name: "Library", x: -7, z: -5 },
  { name: "Studio", x: 7, z: -5 },
  ...islands.slice(1).map(({ name, x, z }) => ({ name, x, z: z + 4 })),
  pondStop,
];
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export function locationAt(pos: Point) {
  if (Math.abs(pos.x) < 10 && pos.z < 0 && pos.z > -10)
    return pos.x < -4 ? "Library" : pos.x > 4 ? "Studio" : "Great hall";
  if (Math.hypot(pos.x + 6.7, pos.z - 10.34) < 4.75) return pondStop.name;
  const island = islands.find((i) => distance(pos, i) < i.r);
  return island === islands[0] ? "Castle garden" : (island?.name ?? "Sky bridge");
}
export function floor(x: number, z: number) {
  return (
    islands.some((i) => (x - i.x) ** 2 + (z - i.z) ** 2 < (i.r - 0.45) ** 2) ||
    (Math.abs(z - 6) < 1.28 && Math.abs(x) < 38) ||
    (Math.abs(x) < 1.28 && z > 0 && z < 38)
  );
}
export function clear(x: number, z: number, objects: Rect[], open: boolean) {
  // In the open position the two leaves rest against the sides of the passage.
  if (open && Math.abs(Math.abs(x) - 1.2) < 0.31 && z < 0.24 && z > -1.35) return false;
  if (!floor(x, z) || (!open && Math.abs(x) < 1.52 && Math.abs(z) < 0.44)) return false;
  for (const [a, b, w, d] of objects)
    if (Math.abs(x - a) < w / 2 + 0.24 && Math.abs(z - b) < d / 2 + 0.24) return false;
  return true;
}

// A half-metre navigation grid connects the courtyards, doorways and bridges.
// Each walk is solved on demand using the same solids as manual movement.
export function route(from: Point, to: Point, objects: Rect[], open: boolean) {
  const snap = (v: number) => Math.round(v * 2) / 2;
  const first = { x: snap(from.x), z: snap(from.z) };
  const goal = { x: snap(to.x), z: snap(to.z) };
  const queue = [first],
    parent = [-1],
    visited = new Set<number>();
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    if (distance(p, goal) < 0.4) {
      const result: Point[] = [];
      for (let j = i; j > 0; j = parent[j]) result.push(queue[j]);
      return result.reverse();
    }
    for (const [dx, dz] of [
      [0, 0.5],
      [0, -0.5],
      [-0.5, 0],
      [0.5, 0],
      [-0.5, -0.5],
      [-0.5, 0.5],
      [0.5, -0.5],
      [0.5, 0.5],
    ]) {
      const x = p.x + dx,
        z = p.z + dz,
        key = x * 512 + z * 2;
      if (visited.has(key) || !clear(x, z, objects, open)) continue;
      if (dx && dz && (!clear(p.x, z, objects, open) || !clear(x, p.z, objects, open))) continue;
      visited.add(key);
      queue.push({ x, z });
      parent.push(i);
    }
  }
  return [];
}
