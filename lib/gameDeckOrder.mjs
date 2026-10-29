// A repeatable arc lets children learn the board without hidden chance deciding the outcome.
export const HOOKED_CARD_PATTERN = Object.freeze(["P", "P", "P", "G", "P", "M", "P", "P"]);

function stableIndex(value, length) {
  return [...value].reduce((total, character) => total + character.charCodeAt(0), 0) % length;
}

export function getHookedDeckChoices(countryId, minionCount, guardianCount) {
  return {
    pattern: HOOKED_CARD_PATTERN,
    minionIndex: stableIndex(countryId, minionCount),
    guardianIndex: stableIndex(`${countryId}-guardian`, guardianCount),
  };
}
