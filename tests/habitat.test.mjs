import assert from "node:assert/strict";
import test from "node:test";
import { Habitat, perch, grove } from "../src/lib/habitat.ts";
import { foliage } from "../src/lib/weather.ts";
import { pondStop, locationAt, route, stops } from "../src/keep/map.ts";

const sun = {
  source: "live",
  preview: false,
  phase: "day",
  sky: "clear",
  temperature: 22,
  precipitation: 0,
  speed: 3,
  wind: 1,
  depthWind: 0,
  cloud: 0.1,
  intensity: 0.2,
  autumn: 0,
  blossom: 0,
};
const rain = { ...sun, sky: "rain", precipitation: 3, cloud: 0.9, intensity: 1 };
const snow = { ...rain, sky: "snow", temperature: -5 };
function simulation() {
  let seed = 401;
  return new Habitat(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
}
function advance(h, c, seconds, fps = 30, visitor) {
  for (let n = 0; n < seconds * fps; n++) h.step(1 / fps, c, visitor);
}

test("latitude reverses autumn and spring and the tropics stay green", () => {
  const oct = new Date("2026-10-15T12:00Z"),
    apr = new Date("2026-04-15T12:00Z");
  assert.ok(foliage(oct, 51, 12).autumn > 0.97);
  assert.ok(foliage(apr, -48, 12).autumn > 0.97);
  assert.ok(foliage(oct, -48, 12).blossom > 0.97);
  assert.equal(foliage(oct, 5, 12).autumn, 0);
  assert.equal(foliage(oct, 51, 34).autumn, 0);
});

test("rain raises the waterline and runoff, drought lowers both", () => {
  const h = simulation();
  advance(h, sun, 2);
  const dry = h.flow;
  advance(h, rain, 12);
  assert.ok(h.flow > dry * 2 && h.water.level > 0.9);
  advance(h, { ...sun, temperature: 39 }, 35);
  assert.ok(h.flow < dry && h.water.level < 0.15);
});

test("winter stores precipitation, then thaw feeds the pond", () => {
  const h = simulation();
  advance(h, snow, 25);
  const frozen = { ...h.water };
  assert.ok(frozen.ice > 0.7 && frozen.snow > 0.95);
  advance(h, sun, 6);
  assert.ok(h.water.level > frozen.level && h.water.ice < 0.1 && h.water.snow < 0.2);
});

test("weather previews preserve the live water state", () => {
  const h = simulation();
  advance(h, rain, 7);
  const live = { ...h.water };
  advance(h, { ...snow, source: "preview", preview: true }, 14);
  assert.ok(h.water.snow > 0.8);
  h.step(0, rain);
  assert.deepEqual(h.water, live);
});

test("the simulation agrees at 15, 30, 60 and 120 frames per second", () => {
  const states = [15, 30, 60, 120].map((fps) => {
    const h = simulation();
    advance(h, sun, 15, fps);
    advance(h, rain, 3, fps);
    return [h.wind, h.time, h.water, h.birds];
  });
  for (const state of states) assert.deepEqual(state, states[0]);
});

test("a flock shelters on branches, startles at a visitor and takes flight", () => {
  const h = simulation();
  advance(h, sun, 10);
  advance(h, rain, 25);
  for (const [i, a] of h.birds.entries()) {
    const p = perch(i);
    assert.ok(a.fold > 0.92 && Math.hypot(a.x - p.x, a.z - p.z, a.y - p.y) < 0.05);
  }
  advance(h, rain, 2, 30, grove);
  assert.ok(h.birds.every((a) => a.fold < 0.1 && a.y > 4));
  advance(h, sun, 5);
  assert.ok(h.birds.some((a) => a.x > grove.x + 3));
});

test("thunder follows irregular strikes, and calm weather resets the charge", () => {
  const h = simulation();
  const strikes = [];
  for (let frame = 0; frame < 3600; frame++) {
    h.step(1 / 30, { ...rain, sky: "storm" });
    if (h.thunder) {
      assert.ok(h.flash > 0 && h.thunder > 0.4);
      strikes.push(frame);
    }
  }
  assert.ok(strikes.length > 3);
  assert.notEqual(strikes[2] - strikes[1], strikes[1] - strikes[0]);
  advance(h, sun, 2);
  assert.equal(h.flash, 0);
  assert.equal(h.thunder, 0);
});

test("the pond viewpoint is walkable without stepping into the basin", () => {
  const walk = route(stops[0], pondStop, [[-6.7, 10.34, 5, 5]], false);
  assert.equal(locationAt(walk.at(-1)), pondStop.name);
});

test("gusts shed foliage and fallen leaves come to rest before fading", () => {
  const h = simulation();
  advance(h, { ...sun, autumn: 1, speed: 6 }, 14);
  assert.ok(h.leaves.some((a) => a.landed) && h.leaves.some((a) => !a.landed));
  assert.ok(h.leaves.length <= 110);
  advance(h, sun, 40);
  assert.equal(h.leaves.length, 0);
});
test("reduced motion stops the flock, wind, water and storm events", () => {
  const h = simulation();
  advance(h, sun, 3);
  const before = structuredClone([h.birds, h.time, h.wind, h.water, h.drift]);
  h.step(0.2, sun, undefined, true);
  assert.deepEqual([h.birds, h.time, h.wind, h.water, h.drift], before);
  assert.equal(h.call, null);
  assert.equal(h.thunder, 0);
});
