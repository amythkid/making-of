import test from 'node:test'; import assert from 'node:assert/strict'; import { match, change, plan } from '../film/match.js';
const ink = (t, x, y, p = t) => ({ k: 'ink', t, p, r: [x, y, 80, 20] }), box = (t, r, p = t, c = [0, 0, 0, 1]) => ({ k: 'box', t, r, p, c, id: '' });
const to = (A, B, i) => match(A, B).pairs.find(p => p[0] === i)?.[1];
test('text keeps its identity when it moves', () => assert.equal(to([ink('Save', 0, 0), ink('Cancel', 100, 0)], [ink('Cancel', 0, 300), ink('Save', 500, 300)], 0), 1));
test('repeated labels pair with the nearest', () => { const A = [ink('Cursor', 0, 0), ink('Cursor', 0, 100)], B = [ink('Cursor', 0, 110), ink('Cursor', 0, 10)]; assert.equal(to(A, B, 0), 1); assert.equal(to(A, B, 1), 0); });
test('edited copy is the same element', () => assert.equal(to([ink('Needs you 14', 0, 0, 'h1')], [ink('Needs you 11', 4, 0, 'h1')], 0), 0));
test('unrelated text enters and leaves', () => { const m = match([ink('Alpha', 0, 0, 'a')], [ink('Zebra', 900, 700, 'b')]); assert.deepEqual([m.pairs.length, m.left.length, m.entered.length], [0, 1, 1]); });
test('a resized panel is matched by its contents', () => assert.equal(to([box('Inbox Running Done', [0, 0, 260, 800], 'x')], [box('Inbox Running Done Team', [0, 0, 60, 800], 'y')], 0), 0));
test('no change has size 0', () => { const A = [ink('a', 0, 0)], B = [ink('a', 0, 0)]; assert.equal(change(A, B, match(A, B), 1280, 800).size, 0); });
test('plan is contiguous and fits', () => { const p = plan(Array.from({ length: 50 }, (_, i) => ({ size: (i % 7) / 7 })), 40); assert.ok(Math.abs(p.total - 40) < .01); p.steps.forEach((s, i) => { assert.ok(s.morph <= s.d); if (i) assert.ok(Math.abs(p.steps[i - 1].t + p.steps[i - 1].d - s.t) < 1e-9); }); });
test('a label stays with its row instead of jumping to a lookalike', () => {
  const A = [ink('Cursor', 300, 100), ink('Fix sign-in', 390, 100), ink('Cursor', 10, 400)], B = [ink('Cursor', 10, 110), ink('Cursor', 300, 400), ink('Fix sign-in', 390, 400)];
  assert.equal(to(A, B, 0), 1); assert.equal(to(A, B, 2), undefined); });
