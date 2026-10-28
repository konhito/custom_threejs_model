export const PETAL_COUNT = 6;

export function collectPetal(petals, number) {
  if (!Number.isInteger(number) || number < 1 || number > PETAL_COUNT || petals.includes(number)) return petals;
  return [...petals, number];
}

export function hasAllPetals(count) {
  return count === PETAL_COUNT;
}

export function replayCountry(countries, currentId, locale, random = Math.random) {
  if (locale === 'es') return countries.find(country => country.id === 'SPAIN');
  const others = countries.filter(country => country.id !== currentId);
  const pool = others.length ? others : countries;
  return pool[Math.floor(random() * pool.length)];
}
