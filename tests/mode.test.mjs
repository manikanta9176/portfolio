import test from "node:test";
import assert from "node:assert/strict";
import { portfolioMode } from "../src/lib/mode.ts";

test("each portfolio can be selected, including the professional portfolio", () => {
  for (const name of ["professional", "islands", "train", "computer", "apartment", "day"]) {
    assert.equal(portfolioMode(name), name);
    assert.equal(portfolioMode("  " + name.toUpperCase() + " "), name);
  }
});
test("missing or invalid settings show the professional portfolio", () => {
  for (const value of [undefined, "", "   ", "unknown", "constructor", "train,day"])
    assert.equal(portfolioMode(value), "professional");
});
