import test from 'node:test';
import assert from 'node:assert/strict';
import { collectPetal, hasAllPetals, replayCountry } from '../lib/gameRules.mjs';
import { getGuideMessage } from '../lib/gameGuide.mjs';
import { readFileSync } from 'node:fs';
const guideCopy=Object.fromEntries(['en','es'].map(locale=>[locale,JSON.parse(readFileSync(new URL(`../messages/${locale}.json`,import.meta.url))).gameGuide]));

function* permutations(items) {
  if (!items.length) { yield []; return; }
  for (const item of items) for (const rest of permutations(items.filter(value => value !== item))) yield [item, ...rest];
}

test('all 720 reveal orders complete only on the sixth unique petal', () => {
  for (const order of permutations([1,2,3,4,5,6])) {
    let petals = [];
    order.forEach((number, index) => {
      petals = collectPetal(petals, number);
      assert.equal(hasAllPetals(petals.length), index === 5);
      assert.strictEqual(collectPetal(petals, number), petals);
      for (const locale of ['en', 'es']) {
        const message = getGuideMessage({ state:'playing', cardType:'petal', petalCount:petals.length, copy:guideCopy[locale] });
        assert.equal(message === guideCopy[locale].complete, index === 5);
      }
    });
  }
});

test('invalid petals do not advance progress and a reset requires six new petals', () => {
  let petals = [];
  for (const invalid of [0,7,-1,1.5,'6',null]) assert.strictEqual(collectPetal(petals,invalid),petals);
  petals = collectPetal(petals,6);
  assert.equal(hasAllPetals(petals.length),false);
  petals = [];
  for (const number of [5,4,3,2,1]) petals = collectPetal(petals,number);
  assert.equal(hasAllPetals(petals.length),false);
  assert.equal(hasAllPetals(collectPetal(petals,6).length),true);
});

test('Spanish replay stays in the translated pilot; English chooses another flower', () => {
  const countries = [{id:'SPAIN'},{id:'PERU'},{id:'GERMANY'}];
  assert.equal(replayCountry(countries,'SPAIN','es').id,'SPAIN');
  assert.equal(replayCountry(countries,'PERU','es').id,'SPAIN');
  assert.equal(replayCountry(countries,'SPAIN','en',()=>0).id,'PERU');
});
