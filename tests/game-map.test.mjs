import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('the embedded Spanish garden map translates its title, continents, oceans and compass', () => {
  const html=readFileSync(new URL('../public/cartoon-world-map.html',import.meta.url),'utf8');
  const nodes=[...html.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map(match=>({textContent:match[1].trim()}));
  const document={documentElement:{lang:'en'},title:'',querySelectorAll:()=>nodes};
  const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  runInNewContext(script,{document,location:{search:'?lang=es'},URLSearchParams});
  const text=nodes.map(node=>node.textContent);
  assert.equal(document.documentElement.lang,'es');
  for(const label of ['Europa','América del Norte','América del Sur','África','Océano Índico','Antártida','Groenlandia','Ecuador','Trópico de Cáncer','Trópico de Capricornio','✦ MAPA DEL MUNDO ✦','O']) assert.ok(text.includes(label),label);
  for(const label of ['Europe','North America','Ocean','W','Equator','Tropic of Cancer','Tropic of Capricorn']) assert.ok(!text.includes(label),label);
});
