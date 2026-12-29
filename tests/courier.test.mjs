import test from "node:test";
import assert from "node:assert/strict";
import { advance, newFlight } from "../src/lib/courier.ts";

test("the plane accelerates and stays in the playfield", () => {
  const f = newFlight();
  for (let i = 0; i < 80; i++) advance(f, 1 / 60, true);
  assert.equal(f.y, 0.075);
  for (let i = 0; i < 120; i++) advance(f, 1 / 60, false);
  assert.equal(f.y, 0.925);
});
test("all routes can be flown with just the throttle", () => {
  for (const random of [() => 0, () => 1, () => 0.5, () => 0.78]) {
    const f = newFlight(random);
    while (!f.complete && f.time < 60) {
      const next = f.stops.slice(f.next).find((s) => !s.storm);
      const storm = f.stops[f.next];
      const aim = storm?.storm ? (storm.y > 0.5 ? 0.38 : 0.62) : (next?.y ?? 0.5);
      advance(f, 1 / 60, f.y + f.velocity * 0.14 > aim);
    }
    assert.equal(f.delivered, 12);
    assert.equal(f.lives, 3);
    assert.equal(f.complete, true);
    assert.equal(f.combo, 12);
  }
});
test("storms cost a heart and misses break the streak", () => {
  for (const altitude of [0, 0.5, 1]) {
    const f = newFlight(() => altitude);
    for (const stop of f.stops) {
      f.time = stop.time;
      // The top edge still overlaps high hoops. Aim at the opposite edge.
      f.y = stop.storm ? stop.y : stop.y < 0.5 ? 0.925 : 0.075;
      f.combo = 3;
      assert.equal(advance(f, 0.01, false), stop.storm ? "hit" : "miss");
      assert.equal(f.combo, 0);
      if (f.complete) break;
    }
    assert.equal(f.lives, 0);
    assert.equal(f.delivered, 0);
  }
});
