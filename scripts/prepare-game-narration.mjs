import { readFileSync, writeFileSync } from 'node:fs';
import { countriesData, minionTypes } from '../lib/gameData.js';
import { getFlowerQuiz } from '../lib/flowerDetailsData.js';
import { getGuideMessage } from '../lib/gameGuide.mjs';

const lines = [];
for (const locale of ['es','en','fr','de','it','zh']) {
  const messages = JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url)));
  const add = (id, text) => lines.push({locale, id, text});
  const copy=messages.gameGuide;
  for (const key of ['welcome','rules','complete','details','quiz','result','garden','victory','correctAnswer','tryAgain']) add(key,copy[key]);
  for (let count=1;count<=6;count++) {
    for(const country of countriesData) add(`petal-${count}-${country.id}`,getGuideMessage({state:'playing',cardType:'petal',petalCount:count,copy,countryId:country.id}));
  }
  for (const key of ['guardianContinue','guardianSavedFull']) add(key,copy[key]);
  for (const {id,name:englishName} of minionTypes) {
    const name = copy.cardNames[id] || englishName;
    add(`minion-${id}`, copy.minionReset.replaceAll('{minionName}',name));
  }
  if (locale !== 'en' && locale !== 'es') continue;
  for (const country of locale === 'es' ? [{id:'SPAIN'}] : countriesData) {
   for (const [index,q] of (locale === 'es' ? messages.gamePilot.spain.quiz : getFlowerQuiz(country.id)).entries()) {
    add(`quiz-${country.id}-${index+1}`,`${q.q} ${q.options.map((option,i)=>`${String.fromCharCode(65+i)}: ${option}`).join('. ')}`);
    add(`quiz-${country.id}-${index+1}-correct`,`${messages.gamePilot.ui.correct}. ${q.explanation}`);
    add(`quiz-${country.id}-${index+1}-explanation`,`${messages.gamePilot.ui.didYouKnow}. ${q.explanation}`);
   }
  }
}
writeFileSync(new URL('../public/game-narration-script.json',import.meta.url),JSON.stringify(lines,null,2)+'\n');
console.log(`${lines.length} narration clips prepared`);
