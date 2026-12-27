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

  function round(v, d) { var f = Math.pow(10, d == null ? 3 : d); return Math.round(v * f) / f; }
  /** Split one monthly budget across goals: nearest target date first gets what it needs, the rest is shared evenly among unfinished goals. */
  function split(goals, budget, today, decimals) {
    var left = Number(budget) || 0, out = {};
    var open = goals.filter(function (g) { return (Number(g.target) || 0) > (Number(g.saved) || 0); });
    open.forEach(function (g) { out[g.id] = 0; });
    open.slice().filter(function (g) { return g.deadline; }).sort(function (a, b) { return a.deadline < b.deadline ? -1 : a.deadline > b.deadline ? 1 : 0; })
      .forEach(function (g) { var need = plan(g, today).needMonthly || 0, give = Math.min(need, left); out[g.id] += give; left -= give; });
    if (left > 0 && open.length) { var each = left / open.length; open.forEach(function (g) { out[g.id] += each; }); left = 0; }
    Object.keys(out).forEach(function (k) { out[k] = round(out[k], decimals); });
    var need = open.reduce(function (t, g) { return t + (plan(g, today).needMonthly || 0); }, 0);
    return { amounts: out, shortfall: round(Math.max(0, need - (Number(budget) || 0)), decimals) };
  }
  /** How many months sooner the goal is reached with an extra amount each month. */
  function whatIf(goal, extra, today) {
    var t = Number(goal.target) || 0, s = Number(goal.saved) || 0, m = Number(goal.monthly) || 0, r = Number(goal.rate) || 0;
    var now = monthsToReach(t, s, m, r), more = monthsToReach(t, s, m + (Number(extra) || 0), r);
    return { months: more, finishDate: isFinite(more) ? addMonths(today, more) : null, sooner: isFinite(now) && isFinite(more) ? now - more : null };
  }
  /** Highest milestone reached: 0, 25, 50, 75 or 100. */
  function milestone(progress) { return [100, 75, 50, 25].filter(function (x) { return progress >= x; })[0] || 0; }
  /** Add a deposit (or a withdrawal with a negative amount) to a goal's history and balance. */
  function deposit(goal, amount, date) {
    var a = Number(amount) || 0; if (!a) return goal;
    goal.history = (goal.history || []).concat([{ date: date, amount: a }]);
    goal.saved = round(Math.max(0, (Number(goal.saved) || 0) + a), 3);
    return goal;
  }
  /** Average saved per month over the history, from the first deposit to today. */
  function pace(goal, today) {
    var h = (goal.history || []).filter(function (x) { return x.date; });
    if (!h.length) return null;
    var first = h.map(function (x) { return x.date; }).sort()[0], months = Math.max(1, monthsBetween(first, today));
    return round(h.reduce(function (t, x) { return t + x.amount; }, 0) / months, 3);
  }

  return { split: split, whatIf: whatIf, milestone: milestone, deposit: deposit, pace: pace, monthsBetween: monthsBetween, addMonths: addMonths, requiredMonthly: requiredMonthly, monthsToReach: monthsToReach, plan: plan };
});
