import assert from "node:assert/strict";
import test from "node:test";
import { HOOKED_CARD_PATTERN, getHookedDeckChoices } from "../lib/gameDeckOrder.mjs";

test("the learning deck follows one fair, repeatable story arc", () => {
  assert.deepEqual(HOOKED_CARD_PATTERN, ["P", "P", "P", "G", "P", "M", "P", "P"]);
  assert.equal(HOOKED_CARD_PATTERN.filter((card) => card === "P").length, 6);
  assert.equal(HOOKED_CARD_PATTERN.filter((card) => card === "G").length, 1);
  assert.equal(HOOKED_CARD_PATTERN.filter((card) => card === "M").length, 1);
});

test("a country receives the same guardian and minion on every restart", () => {
  assert.deepEqual(
    getHookedDeckChoices("SPAIN", 4, 3),
    getHookedDeckChoices("SPAIN", 4, 3),
  );
});
