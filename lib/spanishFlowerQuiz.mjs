const QUESTION_PROMPTS = [
  "¿Cuál de estas afirmaciones describe esta flor?",
  "¿Qué dato has aprendido sobre esta flor?",
  "Elige el dato correcto sobre esta flor.",
];

export function buildSpanishFlowerQuiz(countryId, flowerFacts = {}) {
  const facts = flowerFacts[countryId] || [];
  const otherFacts = Object.entries(flowerFacts)
    .filter(([id]) => id !== countryId)
    .flatMap(([, entries]) => entries);

  if (facts.length < 1 || otherFacts.length < 3) return [];

  return Array.from({ length: 15 }, (_, index) => {
    const correct = facts[index % facts.length];
    const distractors = Array.from({ length: 3 }, (_, offset) => otherFacts[(index * 3 + offset) % otherFacts.length]);
    const answer = index % 4;
    const options = [...distractors];
    options.splice(answer, 0, correct);

    return {
      q: QUESTION_PROMPTS[index % QUESTION_PROMPTS.length],
      options,
      answer,
      explanation: `La respuesta correcta es: ${correct}`,
    };
  });
}
