import assert from "node:assert/strict";
import test from "node:test";
import { condition, home, sunlight } from "../src/lib/weather.ts";

test("weather symbols give thunder precedence over precipitation", () => {
  for (const [symbol, sky] of Object.entries({
    heavyrainandthunder: "storm",
    lightsnowshowers_day: "snow",
    lightrainshowers_night: "rain",
    fog: "fog",
    partlycloudy_day: "cloudy",
    clearsky_night: "clear",
  }))
    assert.equal(condition(symbol), sky);
});

test("Hyderabad winter light follows the sun regardless of the server time zone", () => {
  for (const [utc, phase] of Object.entries({
    "01:15": "dawn",
    "07:00": "day",
    "12:00": "sunset",
    "18:00": "night",
  })) {
    assert.equal(sunlight(new Date("2026-12-20T" + utc + ":00Z"), home), phase);
  }
});

test("location and season also work across the date line and polar circle", () => {
  const solstice = new Date("2026-06-21T00:00:00Z");
  assert.equal(sunlight(solstice, { lat: 0, lon: 179 }), "day");
  assert.equal(sunlight(solstice, { lat: 0, lon: -179 }), "day");
  assert.equal(sunlight(solstice, { lat: 85, lon: 0 }), "day");
  assert.equal(sunlight(solstice, { lat: -85, lon: 0 }), "night");
});
