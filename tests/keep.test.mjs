import assert from "node:assert/strict";
import test from "node:test";
import { clear, floor, locationAt, route, stops } from "../src/keep/map.ts";
import { greeting } from "../src/keep/dialogue.ts";

test("the entrance blocks passage until it opens, with space between the leaves", () => {
  const walls = [
    [-5.6, 0, 8.8, 0.55],
    [5.6, 0, 8.8, 0.55],
    [0, -10, 20, 0.45],
    [-10, -5, 0.45, 10],
    [10, -5, 0.45, 10],
  ];
  assert.equal(clear(0, 0, walls, false), false);
  assert.equal(clear(0, 0, walls, true), true);
  assert.equal(clear(1.2, -0.6, walls, true), false);
  assert.deepEqual(route(stops[0], stops[1], walls, false), []);
  const walk = route(stops[0], stops[1], walls, true);
  assert.ok(walk.some((p) => p.z === 0 && Math.abs(p.x) < 1));
  assert.equal(locationAt(walk.at(-1)), "Great hall");
});

test("every outlying island is reachable over a walkable bridge", () => {
  for (const dest of stops.slice(4, 7)) {
    const walk = route(stops[0], dest, [], false);
    assert.ok(walk.some((p) => locationAt(p) === "Sky bridge"));
    assert.ok(walk.every((p) => floor(p.x, p.z)));
    assert.equal(locationAt(walk.at(-1)), dest.name);
  }
  assert.ok(!floor(22, 8) && !floor(2, 22));
});
test("visitors walk around obstacles to reach both rooms", () => {
  for (const dest of stops.slice(2, 4)) {
    const furniture = [[dest.x / 2, -4.5, 2, 1.5]];
    const walk = route(stops[1], dest, furniture, true);
    assert.equal(locationAt(walk.at(-1)), dest.name);
    assert.ok(walk.every(({ x, z }) => clear(x, z, furniture, true)));
  }
});
test("the weather takes priority over the time of the greeting", () => {
  for (const phase of ["dawn", "day", "sunset", "night"]) {
    assert.equal(greeting({ phase, sky: "clear" }), phase);
    assert.equal(greeting({ phase, sky: "snow" }), "snow");
    for (const sky of ["rain", "storm"]) assert.equal(greeting({ phase, sky }), "rain");
  }
});
