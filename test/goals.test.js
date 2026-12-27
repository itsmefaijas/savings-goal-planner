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

test('split a monthly budget across goals', () => {
  const goals = [
    { id: 'a', target: 1200, saved: 0, deadline: '2027-12-26' },
    { id: 'b', target: 600, saved: 0, deadline: '2027-06-26' },
    { id: 'c', target: 100, saved: 100 }];
  const r = G.split(goals, 250, '2026-12-26', 2);
  assert.equal(r.amounts.b, 100 + 25); assert.equal(r.amounts.a, 100 + 25); assert.equal(r.amounts.c, undefined); assert.equal(r.shortfall, 0);
  assert.equal(G.split(goals, 150, '2026-12-26', 2).shortfall, 50);
  assert.equal(G.split(goals, 150, '2026-12-26', 2).amounts.b, 100);
});

test('what if, milestones, deposits and pace', () => {
  const w = G.whatIf({ target: 1000, saved: 0, monthly: 100 }, 100, '2027-01-01');
  assert.equal(w.months, 5); assert.equal(w.sooner, 5); assert.equal(w.finishDate, '2027-06-01');
  assert.equal(G.milestone(49), 25); assert.equal(G.milestone(100), 100); assert.equal(G.milestone(3), 0);
  const g = { target: 500, saved: 0 };
  G.deposit(g, 100, '2027-01-01'); G.deposit(g, 200, '2027-02-01'); G.deposit(g, -50, '2027-02-10');
  assert.equal(g.saved, 250); assert.equal(g.history.length, 3);
  assert.equal(G.pace(g, '2027-03-01'), 125);
  assert.equal(G.pace({}, '2027-03-01'), null);
});
