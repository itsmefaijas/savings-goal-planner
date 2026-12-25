const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../goals.js');

test('month helpers', () => {
  assert.equal(G.monthsBetween('2026-12-26', '2027-12-26'), 12);
  assert.equal(G.monthsBetween('2026-12-26', '2027-12-27'), 13);
  assert.equal(G.monthsBetween('2027-05-01', '2027-01-01'), 0);
  assert.equal(G.addMonths('2027-01-31', 1), '2027-02-28');
});

test('required monthly', () => {
  assert.equal(G.requiredMonthly(1200, 0, 12, 0), 100);
  assert.equal(G.requiredMonthly(1000, 1500, 12, 0), 0);
  const p = G.requiredMonthly(10000, 0, 60, 6); // standard sinking fund
  assert.ok(Math.abs(p - 143.33) < 0.01, String(p));
});

test('months to reach and plan', () => {
  assert.equal(G.monthsToReach(1000, 100, 100, 0), 9);
  assert.equal(G.monthsToReach(1000, 0, 0, 0), Infinity);
  const r = G.plan({ target: 3000, saved: 600, monthly: 200, deadline: '2027-12-01' }, '2026-12-26');
  assert.equal(r.progress, 20); assert.equal(r.monthsToGoal, 12); assert.equal(r.finishDate, '2027-12-26');
  assert.equal(r.onTrack, false); assert.equal(r.monthsLeft, 12); assert.equal(r.needMonthly, 200);
});
