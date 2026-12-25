(function () {
  'use strict';
  var G = window.Goals, $ = function (id) { return document.getElementById(id); }, KEY = 'savings-goals-v1';
  var st = { goals: [], cur: 'OMR' }, editing = null;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.goals)) st = s; } catch (e) {}
  $('cur').value = st.cur || 'OMR';
  var fields = ['name', 'target', 'saved', 'deadline', 'monthly', 'rate'];
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dec() { return ['OMR', 'BHD', 'KWD'].indexOf(st.cur) >= 0 ? 3 : 2; }
  function money(v) { return st.cur + ' ' + Number(v).toLocaleString('en-US', { minimumFractionDigits: dec(), maximumFractionDigits: dec() }); }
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
      var row = el('div', 'row'), e1 = el('button', null, 'Edit'), dl = el('button', null, 'Delete'), add = el('button', null, 'Add saving');
      e1.type = dl.type = add.type = 'button'; e1.dataset.act = 'edit'; dl.dataset.act = 'del'; add.dataset.act = 'add';
      e1.onclick = function () { editing = g.id; fields.forEach(function (k) { $(k).value = g[k] == null ? '' : g[k]; }); $('formTitle').textContent = 'Edit goal'; $('cancel').hidden = false; };
      dl.onclick = function () { st.goals = st.goals.filter(function (x) { return x.id !== g.id; }); save(); render(); };
      add.onclick = function () { var v = Number(window.prompt('Amount saved now', g.monthly || '')); if (v > 0) { g.saved = Math.round(((Number(g.saved) || 0) + v) * 1000) / 1000; save(); render(); } };
      row.appendChild(add); row.appendChild(e1); row.appendChild(dl); d.appendChild(row); box.appendChild(d);
    });
    $('summary').textContent = st.goals.length ? st.goals.length + ' goal(s) · monthly saving needed to meet every date: ' + money(totalNeed) : '';
  }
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
