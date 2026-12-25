/* Savings goal maths. Browser: window.Goals. Node: require('./goals.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Goals = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /** whole months from date a to date b (ISO yyyy-mm-dd), counting a partial month as a month */
  function monthsBetween(a, b) {
    var x = a.split('-').map(Number), y = b.split('-').map(Number);
    var m = (y[0] - x[0]) * 12 + (y[1] - x[1]);
    if (y[2] > x[2]) m += 1;
    return Math.max(0, m);
  }
  function addMonths(iso, k) {
    var p = iso.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1 + k, 1));
    var last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    d.setUTCDate(Math.min(p[2], last));
    return d.toISOString().slice(0, 10);
  }
  /** monthly deposit to grow `saved` to `target` in n months at annual rate (percent), compounded monthly */
  function requiredMonthly(target, saved, n, annualPct) {
    var gap = target - saved; if (gap <= 0) return 0; if (n <= 0) return gap;
    var r = (Number(annualPct) || 0) / 1200;
    if (!r) return gap / n;
    var g = Math.pow(1 + r, n);
    return Math.max(0, (target - saved * g) * r / (g - 1));
  }
  /** months needed with a fixed monthly deposit; Infinity if it can never get there */
  function monthsToReach(target, saved, monthly, annualPct) {
    var r = (Number(annualPct) || 0) / 1200, bal = saved, m = 0;
    if (bal >= target) return 0;
    if (monthly <= 0 && r <= 0) return Infinity;
    while (bal < target - 1e-9) { bal = bal * (1 + r) + monthly; m++; if (m > 1200) return Infinity; }
    return m;
  }
  /** goal: {name,target,saved,deadline,monthly,rate}; today ISO */
  function plan(goal, today) {
    var target = Number(goal.target) || 0, saved = Number(goal.saved) || 0, rate = Number(goal.rate) || 0, monthly = Number(goal.monthly) || 0;
    var progress = target > 0 ? Math.min(100, saved / target * 100) : 0;
    var out = { progress: Math.round(progress * 10) / 10, remaining: Math.max(0, target - saved) };
    if (goal.deadline) { out.monthsLeft = monthsBetween(today, goal.deadline); out.needMonthly = requiredMonthly(target, saved, out.monthsLeft, rate); }
    if (monthly > 0 || rate > 0) {
      var m = monthsToReach(target, saved, monthly, rate);
      out.monthsToGoal = m; out.finishDate = isFinite(m) ? addMonths(today, m) : null;
      if (goal.deadline && out.finishDate) out.onTrack = out.finishDate <= goal.deadline;
    }
    return out;
  }
  return { monthsBetween: monthsBetween, addMonths: addMonths, requiredMonthly: requiredMonthly, monthsToReach: monthsToReach, plan: plan };
});
