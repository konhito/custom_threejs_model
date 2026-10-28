import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { locales, resolveLocale } from '../lib/localePreference.mjs';
import { getGuideMessage } from '../lib/gameGuide.mjs';

test('the global saved language wins, otherwise browser region languages match the JSON locales',()=>{
  assert.equal(resolveLocale('en',['es-ES']),'en');
  assert.equal(resolveLocale('es',['en-US']),'es');
  for(const locale of locales) assert.equal(resolveLocale(null,[`${locale}-XX`]),locale);
  assert.equal(resolveLocale(null,['nl-NL','fr-CA']),'fr');
  assert.equal(resolveLocale('invalid',['nl-NL']),'en');
});

test('each language JSON owns complete guide captions and count-based completion',()=>{
  const english=JSON.parse(readFileSync(new URL('../messages/en.json',import.meta.url))).gameGuide;
  for(const locale of locales){
    const copy=JSON.parse(readFileSync(new URL(`../messages/${locale}.json`,import.meta.url))).gameGuide;
    for(const key of Object.keys(english).filter(key=>typeof english[key]==='string')) assert.ok(typeof copy[key]==='string'&&copy[key].length,`${locale}.${key}`);
    const progress=getGuideMessage({state:'playing',cardType:'petal',petalCount:1,copy});
    assert.ok(!progress.includes('{count}'));
    assert.notEqual(progress,copy.complete);
    assert.equal(getGuideMessage({state:'playing',cardType:'petal',petalCount:6,copy}),copy.complete);
  }
});

test('all six collected petals teach different facts for the active flower in every language',()=>{
  for(const locale of locales){
    const copy=JSON.parse(readFileSync(new URL(`../messages/${locale}.json`,import.meta.url))).gameGuide;
    assert.equal(Object.keys(copy.flowerFacts).length,8);
    for(const [countryId,facts] of Object.entries(copy.flowerFacts)){
      assert.equal(facts.length,6);
      assert.equal(new Set(facts).size,6);
      for(let count=1;count<=6;count++) {
        const message=getGuideMessage({state:'playing',cardType:'petal',petalCount:count,copy,countryId});
        assert.ok(message.includes(facts[count-1]),`${locale}.${countryId}.${count}`);
        assert.ok(!message.includes('{fact}'));
        assert.equal(message.startsWith(copy.complete),count===6);
        if(count===6) assert.equal(getGuideMessage({state:'flowerFormation',petalCount:count,copy,countryId}),message);
      }
    }
  }
});
