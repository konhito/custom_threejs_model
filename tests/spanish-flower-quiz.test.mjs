import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { buildSpanishFlowerQuiz } from "../lib/spanishFlowerQuiz.mjs";

const spanish = JSON.parse(readFileSync(new URL("../messages/es.json", import.meta.url), "utf8"));

test("every flower has a complete Spanish quiz bank", () => {
  const facts = spanish.gameGuide.flowerFacts;
  for (const countryId of Object.keys(facts)) {
    const quiz = buildSpanishFlowerQuiz(countryId, facts);
    assert.equal(quiz.length, 15, countryId);
    for (const question of quiz) {
      assert.equal(question.options.length, 4, countryId);
      assert.ok(question.options[question.answer], countryId);
      assert.match(question.q, /flor|dato/i, countryId);
      assert.match(question.explanation, /^La respuesta correcta es:/, countryId);
    }
  }
});
