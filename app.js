(function () {
  'use strict';
  var G = window.Goals, $ = function (id) { return document.getElementById(id); }, KEY = 'savings-goals-v1';
  var st = { goals: [], cur: 'OMR' }, editing = null;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.goals)) st = s; } catch (e) {}
  if (st.cur === 'INR') st.cur = 'AED'; // the rupee is no longer offered: amounts stay, the label becomes AED
  $('cur').value = st.cur || 'OMR';
  var fields = ['name', 'target', 'saved', 'deadline', 'monthly', 'rate'];
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dec() { return ['OMR', 'BHD', 'KWD'].indexOf(st.cur) >= 0 ? 3 : 2; }
  function money(v) { return (st.cur === 'OMR' ? 'RO' : st.cur) + ' ' + Number(v).toLocaleString('en-US', { minimumFractionDigits: dec(), maximumFractionDigits: dec() }); }
  function dateText(iso) { return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function render() {
    var box = $('goals'), t = today(), totalNeed = 0; box.textContent = '';
    if (!st.goals.length) box.appendChild(el('p', 'note', 'No goals yet. Add one above.'));
    st.goals.forEach(function (g) {
      var p = G.plan(g, t), d = el('div', 'goal');
      d.appendChild(el('h3', null, g.name));
      var bar = el('div', 'bar'), fill = el('i'); fill.style.width = p.progress + '%'; bar.appendChild(fill); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuenow', p.progress); d.appendChild(bar);
      d.appendChild(el('p', null, money(g.saved || 0) + ' of ' + money(g.target) + ' (' + p.progress + '%) · ' + money(p.remaining) + ' to go'));
      if (p.needMonthly != null) { totalNeed += p.needMonthly; d.appendChild(el('p', null, 'To reach it by ' + dateText(g.deadline) + ': save ' + money(p.needMonthly) + ' a month for ' + p.monthsLeft + ' months.')); }
      if (p.monthsToGoal != null) {
        if (p.finishDate) {
          var line = el('p', null, 'At ' + money(g.monthly || 0) + ' a month you reach it in ' + p.monthsToGoal + ' months (' + dateText(p.finishDate) + '). ');
          if (p.onTrack != null) line.appendChild(el('span', p.onTrack ? 'ok' : 'late', p.onTrack ? 'On track' : 'Behind the target date'));
          d.appendChild(line);
        } else d.appendChild(el('p', 'late', 'With this monthly amount the goal is out of reach.'));
      }
      if (p.remaining === 0) d.appendChild(el('p', 'ok', 'Goal reached 🎉'));
      var ms = G.milestone(p.progress); if (ms && ms < 100) d.appendChild(el('span', 'badge', ms + '% milestone reached'));
      var pc = G.pace(g, t); if (pc != null) d.appendChild(el('p', 'note', 'Your real pace so far: ' + money(pc) + ' a month.'));
      if (Number(g.monthly) > 0 && p.remaining > 0) {
        var wi = el('p', 'note'), ex = el('input'); ex.type = 'number'; ex.min = '0'; ex.step = 'any'; ex.className = 'extra'; ex.placeholder = 'extra a month'; ex.setAttribute('aria-label', 'Extra saving a month for ' + g.name);
        var wo = el('span'); wi.appendChild(document.createTextNode('What if I save ')); wi.appendChild(ex); wi.appendChild(document.createTextNode(' more? ')); wi.appendChild(wo);
        ex.addEventListener('input', function () { var w = G.whatIf(g, ex.value, t); wo.textContent = Number(ex.value) > 0 && w.finishDate ? 'You reach it in ' + w.months + ' months (' + dateText(w.finishDate) + ')' + (w.sooner ? ', ' + w.sooner + ' month(s) sooner.' : '.') : ''; });
        d.appendChild(wi);
      }
      var dep = el('div', 'row'), amt = el('input'), add = el('button', null, 'Add saving'), take = el('button', null, 'Take out');
      amt.type = 'number'; amt.min = '0'; amt.step = 'any'; amt.placeholder = 'Amount'; amt.value = g.monthly || ''; amt.setAttribute('aria-label', 'Amount for ' + g.name);
      add.type = take.type = 'button'; add.dataset.act = 'add'; take.dataset.act = 'take';
      function move(sign) { var v = Number(amt.value); if (!(v > 0)) { amt.focus(); return; } G.deposit(g, sign * v, t); save(); render(); }
      add.onclick = function () { move(1); }; take.onclick = function () { move(-1); };
      dep.appendChild(amt); dep.appendChild(add); dep.appendChild(take); d.appendChild(dep);
      if (g.history && g.history.length) {
        var det = el('details'), ul = el('ul', 'history'); det.appendChild(el('summary', null, 'History (' + g.history.length + ')'));
        g.history.slice(-12).reverse().forEach(function (x) { ul.appendChild(el('li', x.amount < 0 ? 'late' : null, x.date + ': ' + (x.amount < 0 ? '−' : '+') + money(Math.abs(x.amount)))); });
        det.appendChild(ul); d.appendChild(det);
      }
      var row = el('div', 'row'), e1 = el('button', null, 'Edit'), dl = el('button', null, 'Delete');
      e1.type = dl.type = 'button'; e1.dataset.act = 'edit'; dl.dataset.act = 'del';
      e1.onclick = function () { editing = g.id; fields.forEach(function (k) { $(k).value = g[k] == null ? '' : g[k]; }); $('formTitle').textContent = 'Edit goal'; $('cancel').hidden = false; };
      dl.onclick = function () { st.goals = st.goals.filter(function (x) { return x.id !== g.id; }); save(); render(); };
      row.appendChild(e1); row.appendChild(dl); d.appendChild(row); box.appendChild(d);
    });
    $('summary').textContent = st.goals.length ? st.goals.length + ' goal(s) · monthly saving needed to meet every date: ' + money(totalNeed) : '';
    renderSplit();
  }
  var lastSplit = null;
  function renderSplit() {
    var b = Number($('budget').value), tb = $('splitTable'); tb.textContent = ''; lastSplit = null; $('useSplit').disabled = true;
    if (!(b > 0) || !st.goals.length) { $('splitStatus').textContent = st.goals.length ? 'Type a monthly budget to see the split.' : ''; return; }
    var r = lastSplit = G.split(st.goals, b, today(), dec());
    st.goals.forEach(function (g) { if (r.amounts[g.id] == null) return; var tr = el('tr'); tr.appendChild(el('td', null, g.name)); tr.appendChild(el('td', 'num', money(r.amounts[g.id]))); tb.appendChild(tr); });
    $('splitStatus').textContent = r.shortfall > 0 ? 'You are ' + money(r.shortfall) + ' a month short of meeting every target date.' : 'This budget covers every target date.';
    $('useSplit').disabled = !tb.children.length;
  }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  $('budget').addEventListener('input', function () { st.budget = $('budget').value; save(); renderSplit(); });
  $('useSplit').addEventListener('click', function () { if (!lastSplit) return; st.goals.forEach(function (g) { if (lastSplit.amounts[g.id] != null) g.monthly = lastSplit.amounts[g.id]; }); save(); render(); });
  $('exportJson').addEventListener('click', function () { download('savings-goals.json', JSON.stringify(st, null, 2), 'application/json'); });
  $('exportCsv').addEventListener('click', function () {
    var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }, rows = ['Goal,Date,Amount'];
    st.goals.forEach(function (g) { (g.history || []).forEach(function (x) { rows.push([q(g.name), q(x.date), x.amount].join(',')); }); });
    download('savings-history.csv', rows.join('\n') + '\n', 'text/csv');
  });
  $('importJson').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return;
    f.text().then(function (txt) {
      var d = JSON.parse(txt); if (!d || !Array.isArray(d.goals)) throw new Error('bad');
      st = { cur: typeof d.cur === 'string' ? d.cur : 'OMR', budget: d.budget || '', goals: d.goals.filter(function (g) { return g && g.name && g.id; }) };
      if (st.cur === 'INR') st.cur = 'AED'; $('cur').value = st.cur; $('budget').value = st.budget; save(); render(); $('backupMsg').textContent = 'Restored ' + st.goals.length + ' goal(s).';
    }).catch(function () { $('backupMsg').textContent = 'That file is not a savings goals backup.'; });
  });
  if (st.budget) $('budget').value = st.budget;
  function reset() { editing = null; fields.forEach(function (k) { $(k).value = k === 'saved' || k === 'rate' ? '0' : ''; }); $('formTitle').textContent = 'Add a goal'; $('cancel').hidden = true; }
  $('add').addEventListener('click', function () {
    var g = {}; fields.forEach(function (k) { g[k] = $(k).value; });
    $('err').hidden = true;
    if (!g.name.trim() || !(Number(g.target) > 0)) { $('err').textContent = 'Give the goal a name and a target amount.'; $('err').hidden = false; return; }
    ['target', 'saved', 'monthly', 'rate'].forEach(function (k) { g[k] = Number(g[k]) || 0; }); g.name = g.name.trim();
    if (editing) st.goals = st.goals.map(function (x) { return x.id === editing ? Object.assign({ id: x.id }, g) : x; });
    else { g.id = 'g' + Date.now().toString(36); st.goals.push(g); }
    save(); reset(); render();
  });
  $('cancel').addEventListener('click', reset);
  $('cur').addEventListener('change', function () { st.cur = $('cur').value; save(); render(); });
  render();
})();
