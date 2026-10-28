import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { getGuideMessage } from '../lib/gameGuide.mjs';

test('approved narration is bundled; Chinese retains device speech pending voice approval', () => {
  const script=JSON.parse(readFileSync(new URL('../public/game-narration-script.json',import.meta.url)));
  const audio=JSON.parse(readFileSync(new URL('../lib/gameGuideAudio.json',import.meta.url)));
  assert.equal(script.filter(line=>line.locale==='es').length,80);
  assert.equal(script.filter(line=>line.locale==='en').length,425);
  for(const locale of ['fr','de','it','zh']) assert.equal(script.filter(line=>line.locale===locale).length,65);
  for(const line of script){
    if(line.locale==='zh') continue;
    const src=audio[line.locale]?.[line.text];
    assert.ok(src,`${line.locale}: ${line.id}`);
    assert.ok(statSync(new URL(`../public${src}`,import.meta.url)).size>1000,src);
  }
  for(const locale of ['en','es','fr','de','it','zh']) {
    if(locale==='zh') { assert.deepEqual(audio.zh,{}); continue; }
    const copy=JSON.parse(readFileSync(new URL(`../messages/${locale}.json`,import.meta.url))).gameGuide;
    for(const key of ['welcome','rules','complete','details','quiz','result','garden','victory']) assert.ok(audio[locale][copy[key]],`${locale}: ${key}`);
    for(const countryId of Object.keys(copy.flowerFacts)) for(let petalCount=1;petalCount<=6;petalCount++) {
      const message=getGuideMessage({state:'playing',cardType:'petal',petalCount,copy,countryId});
      assert.ok(audio[locale][message],`${locale}: ${countryId} petal ${petalCount}`);
    }
  }
});
