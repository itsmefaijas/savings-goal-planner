# Savings Goal Planner

Plan your savings goals: how much to put aside each month to hit a date, when you will reach a goal at your current pace, and progress for every goal on one page. Runs in the browser; nothing leaves your device.

**Live demo:** https://itsmefaijas.github.io/savings-goal-planner/

## Features

- Several goals, each with target, amount saved, target date and planned monthly saving
- Monthly amount needed to meet the date, with optional yearly return compounded monthly
- Months to reach the goal and the finish month at your planned pace, with an on-track check
- Total monthly saving needed across all goals
- Add saving or take money out, with a history for each goal and your real monthly pace
- Milestone badges at 25%, 50% and 75%
- "What if I save more?" shows how many months sooner you finish
- Split one monthly budget across goals, nearest target date first, and see any shortfall
- Backup and restore (JSON) and savings history CSV
- Edit and delete
- RO (Omani rial), AED, SAR, QAR, BHD, KWD, USD

## Use it in code

```js
const G = require('./goals.js');
G.requiredMonthly(10000, 0, 60, 6);      // ≈ 143.33 a month
G.plan({ target: 3000, saved: 600, monthly: 200, deadline: '2027-12-01' }, '2026-12-26');
```

## Run locally

Open `index.html`. Tests: `node --test` (Node 18+).

## License

MIT © Faijas · AutoTechServe
