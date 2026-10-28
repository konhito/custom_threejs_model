import { hasAllPetals } from './gameRules.mjs';

export function getGuideMessage({ state, cardType, petalCount, quizMessage, copy, minionName, countryId }) {
  const fact = copy.flowerFacts?.[countryId]?.[petalCount - 1] || '';
  if (state === 'flowerFormation' || (state === 'playing' && hasAllPetals(petalCount))) return fact ? `${copy.complete} ${fact}` : copy.complete;
  if (state === 'flowerDetails') return copy.details;
  if (state === 'quiz') return quizMessage || copy.quiz;
  if (state === 'globeAnimation') return copy.garden;
  if (state === 'completed') return copy.victory;
  if (cardType === 'minion') return copy.minionReset.replace('{minionName}', minionName);
  if (cardType === 'guardian-protect') return copy.guardianSavedFull;
  if (cardType === 'guardian') return copy.guardianContinue;
  if (cardType === 'petal') {
    return copy.progress.replace('{count}', petalCount).replace('{fact}', fact ? `${fact} ` : '');
  }
  return copy.welcome;
}
