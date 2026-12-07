export const PETAL_COUNT = 6;

export function collectPetal(petals, number) {
  if (!Number.isInteger(number) || number < 1 || number > PETAL_COUNT || petals.includes(number)) return petals;
  return [...petals, number];
}

export function hasAllPetals(count) {
  return count === PETAL_COUNT;
}

export function replayCountry(countries, currentId, completedIds = [], random = Math.random) {
  const others = countries.filter(country => country.id !== currentId);
  const uncompleted = others.filter(country => !completedIds.includes(country.id));
  const pool = uncompleted.length ? uncompleted : others.length ? others : countries;
  return pool[Math.floor(random() * pool.length)];
}
