import test from 'node:test';
import assert from 'node:assert/strict';
import { angelReaction } from '../lib/angelReaction.mjs';

test('reactions settle, respect reduced motion, and distinguish celebration from surprise', () => {
  for (const type of ['petal','guardian','guardian-protect','minion','complete']) {
    for (const time of [-1, 0, 4]) for (const value of Object.values(angelReaction(type,time))) assert.ok(Math.abs(value)<1e-12);
    for (const value of Object.values(angelReaction(type,0.6,true))) assert.ok(value === 0);
  }
  assert.ok(angelReaction('complete',1.5).arms > angelReaction('petal',0.9).arms);
  assert.ok(angelReaction('minion',0.9).lift < 0);
  assert.ok(angelReaction('guardian',0.9).arms > 0);
});
