/* views.js — one render function per page. Each returns HTML; charts
   are drawn after the HTML lands. One job: turn state into pages. */

'use strict';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function dot(cat) {
  var c = CATEGORIES[cat] || { color: '#6B7268', letter: '?' };
  return '<span class="dot" style="background:' + c.color + '">' + c.letter + '</span>';
}

function txRow(t) {
  var sign = t.type === 'income' ? '+' : '−';
  var cls = t.type === 'income' ? 'in' : 'out';
  return '<tr>' +
    '<td>' + esc(t.date) + '</td>' +
    '<td>' + dot(t.category) + ' ' + esc(t.desc) + '</td>' +
    '<td>' + esc(t.category) + '</td>' +
    '<td class="amt ' + cls + '">' + sign + money(t.amount) + '</td>' +
    '<td class="actions">' +
      '<button data-action="edit-tx" data-id="' + esc(t.id) + '">Edit</button>' +
      '<button data-action="delete-tx" data-id="' + esc(t.id) + '">Delete</button>' +
    '</td></tr>';
}

function monthOptions(selected) {
  var months = ['2026-10', '2026-11'];
  return months.map(function (m) {
    return '<option value="' + m + '"' + (m === selected ? ' selected' : '') + '>' +
      monthName(m) + '</option>';
  }).join('');
}

/* ---------------- Dashboard ---------------- */

function renderDashboard(state) {
  var sum = monthSummary(state, CURRENT_MONTH);
  var byCat = spendByCategory(state, CURRENT_MONTH);
  var slices = Object.keys(byCat).map(function (c) {
    return { label: c, value: byCat[c], color: CATEGORIES[c].color };
  }).sort(function (a, b) { return b.value - a.value; });
  var status = budgetStatus(state, CURRENT_MONTH);
  var over = status.filter(function (s) { return s.over; });
  var recent = txForMonth(state, CURRENT_MONTH)
    .slice().sort(function (a, b) { return b.date < a.date ? -1 : 1; }).slice(0, 8);
  var usedPct = sum.income > 0 ? Math.round(100 * sum.spent / sum.income) : 0;
  var top = slices.slice(0, 5);

  var alerts = over.length === 0
    ? '<p class="ok-note">Every category is inside its budget. Nice work.</p>'
    : over.map(function (s) {
        return '<p class="alert"><strong>' + esc(s.category) + ' is ' + money(s.used - s.budget) +
          ' over budget.</strong> ' + money(s.used) + ' spent of ' + money(s.budget) + ' planned.</p>';
      }).join('');

  return '' +
  '<section class="hero">' +
    '<p class="hero-kicker">November 2026 · The Alvarez household</p>' +
    '<h2>Left to spend</h2>' +
    '<p class="hero-big">' + money(sum.left) + '</p>' +
    '<p class="hero-sub">of ' + money(sum.income) + ' coming in this month · ' +
      sum.savedPct + '% set aside</p>' +
    '<div class="thermo" title="Spent ' + usedPct + '% of income">' +
      '<div class="thermo-fill" style="width:' + Math.min(100, usedPct) + '%"></div>' +
    '</div>' +
    '<p class="thermo-label"><span>Spent ' + money(sum.spent) + ' (' + usedPct + '%)</span>' +
      '<span>Left ' + money(sum.left) + '</span></p>' +
  '</section>' +
  '<section class="cards">' +
    '<div class="card stat"><p class="stat-label">Money in</p><p class="stat-num in">' + money(sum.income) + '</p><p class="stat-note">Salary, freelance, interest</p></div>' +
    '<div class="card stat"><p class="stat-label">Money out</p><p class="stat-num out">' + money(sum.spent) + '</p><p class="stat-note">' + txForMonth(state, CURRENT_MONTH).length + ' transactions</p></div>' +
    '<div class="card stat"><p class="stat-label">Planned spending</p><p class="stat-num">' + money0(Object.keys(state.budgets).reduce(function (a, k) { return a + state.budgets[k]; }, 0)) + '</p><p class="stat-note">' + over.length + ' categor' + (over.length === 1 ? 'y' : 'ies') + ' over budget</p></div>' +
    '<div class="card stat"><p class="stat-label">Biggest cost</p><p class="stat-num">' + money0(top.length ? top[0].value : 0) + '</p><p class="stat-note">' + (top.length ? esc(top[0].label) : '—') + ' this month</p></div>' +
  '</section>' +
  '<section class="grid2">' +
    '<div class="card"><h3>Where the money went</h3>' +
      '<canvas id="donut" class="donut" width="300" height="300" role="img" aria-label="Donut chart of spending by category"></canvas>' +
      '<ul class="legend">' + slices.map(function (s) {
        return '<li><span class="swatch" style="background:' + s.color + '"></span>' + esc(s.label) +
          ' <b>' + money(s.value) + '</b></li>';
      }).join('') + '</ul></div>' +
    '<div class="card"><h3>Watch out</h3>' + alerts +
      '<h3 class="mt">Bills coming up</h3><ul class="bills">' +
      state.bills.map(function (b) {
        return '<li><span>' + esc(b.label) + ' · due ' + esc(b.due) + '</span><b>' + money(b.amount) + '</b></li>';
      }).join('') + '</ul>' +
      '<p class="fine">Total coming up: ' + money(state.bills.reduce(function (a, b) { return a + b.amount; }, 0)) + '</p></div>' +
  '</section>' +
  '<section class="card"><h3>Six months at a glance</h3>' +
    '<canvas id="bars" class="bars" role="img" aria-label="Bar chart of income and spending for six months"></canvas>' +
    '<p class="fine">November is the strongest saving month since June: ' + money(sum.left) + ' left, ' +
      sum.savedPct + '% of income.</p></section>' +
  '<section class="card"><h3>Recent spending</h3>' +
    '<div class="tablewrap"><table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>' +
    recent.map(txRow).join('') + '</tbody></table></div>' +
    '<p class="fine"><a href="#/transactions">See all ' + txForMonth(state, CURRENT_MONTH).length + ' November transactions</a></p></section>';
}

function drawDashboard(state) {
  var sum = monthSummary(state, CURRENT_MONTH);
  var byCat = spendByCategory(state, CURRENT_MONTH);
  var slices = Object.keys(byCat).map(function (c) {
    return { label: c, value: byCat[c], color: CATEGORIES[c].color };
  }).sort(function (a, b) { return b.value - a.value; });
  var donut = document.getElementById('donut');
  if (donut) drawDonut(donut, slices, 'Spent', money0(sum.spent));
  var bars = document.getElementById('bars');
  if (bars) drawMonthBars(bars, trendMonths(state));
}

/* ---------------- Transactions ---------------- */

function renderTransactions(state, f) {
  var list = state.transactions.slice().sort(function (a, b) {
    return b.date < a.date ? -1 : (b.date > a.date ? 1 : 0);
  });
  if (f.month) list = list.filter(function (t) { return monthOf(t.date) === f.month; });
  if (f.type) list = list.filter(function (t) { return t.type === f.type; });
  if (f.category) list = list.filter(function (t) { return t.category === f.category; });
  if (f.q) {
    var q = f.q.toLowerCase();
    list = list.filter(function (t) {
      return (t.desc + ' ' + t.category).toLowerCase().indexOf(q) !== -1;
    });
  }
  var totalIn = sumWhere(list, 'income'), totalOut = sumWhere(list, 'expense');

  return '' +
  '<section class="card"><h2>Transactions</h2>' +
    '<p class="fine">Every dollar in and out, searchable. Add one below, or fix a mistake in place.</p>' +
    '<form id="tx-form" class="txform">' +
      '<input type="hidden" id="tx-id" value="">' +
      '<label>Date <input type="date" id="tx-date" value="2026-11-28" required></label>' +
      '<label>What <input type="text" id="tx-desc" placeholder="e.g. Weekly shop, Green Mart" maxlength="80" required></label>' +
      '<label>Category <select id="tx-category">' +
        EXPENSE_CATEGORIES.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') +
        INCOME_CATEGORIES.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') +
      '</select></label>' +
      '<label>Type <select id="tx-type"><option value="expense">Spending</option><option value="income">Income</option></select></label>' +
      '<label>Amount <input type="number" id="tx-amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '<span class="form-actions"><button type="submit" id="tx-submit">Add transaction</button>' +
      '<button type="button" id="tx-cancel" hidden>Cancel edit</button></span>' +
    '</form>' +
    '<p id="tx-msg" class="form-msg" aria-live="polite"></p>' +
  '</section>' +
  '<section class="card"><div class="filters">' +
    '<label>Search <input type="search" id="f-q" placeholder="Search description or category" value="' + esc(f.q || '') + '"></label>' +
    '<label>Type <select id="f-type"><option value="">All</option>' +
      '<option value="expense"' + (f.type === 'expense' ? ' selected' : '') + '>Spending</option>' +
      '<option value="income"' + (f.type === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
    '<label>Category <select id="f-category"><option value="">All categories</option>' +
      Object.keys(CATEGORIES).map(function (c) {
        return '<option' + (f.category === c ? ' selected' : '') + '>' + esc(c) + '</option>';
      }).join('') + '</select></label>' +
    '<label>Month <select id="f-month"><option value="">All months</option>' + monthOptions(f.month || '') + '</select></label>' +
  '</div>' +
  '<p class="fine">Showing <b>' + list.length + '</b> transactions · in <b class="in">' + money(totalIn) +
    '</b> · out <b class="out">' + money(totalOut) + '</b></p>' +
  (list.length === 0
    ? '<p class="empty">Nothing matches. Try clearing the search or a filter.</p>'
    : '<div class="tablewrap"><table class="tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>' +
      list.map(txRow).join('') + '</tbody></table></div>') +
  '</section>';
}

/* ---------------- Budgets ---------------- */

function renderBudgets(state) {
  var status = budgetStatus(state, CURRENT_MONTH);
  var totalBudget = status.reduce(function (a, s) { return a + s.budget; }, 0);
  var totalUsed = status.reduce(function (a, s) { return a + s.used; }, 0);
  var over = status.filter(function (s) { return s.over; });

  return '' +
  '<section class="card"><h2>Budgets for November</h2>' +
    '<p class="fine">The plan for the month: <b>' + money(totalBudget) + '</b>. Spent so far: <b>' + money(totalUsed) +
    '</b> — <b>' + money(totalBudget - totalUsed) + ' left</b> across all categories. ' +
    (over.length ? '<span class="over-note">' + over.length + ' categor' + (over.length === 1 ? 'y' : 'ies') +
      ' over budget.</span>' : 'Nothing over budget yet.') + '</p>' +
  '<div class="budget-grid">' +
  status.map(function (s, i) {
    return '<article class="budget-card' + (s.over ? ' is-over' : '') + '">' +
      '<header><h3>' + dot(s.category) + ' ' + esc(s.category) + '</h3>' +
      '<p class="budget-nums"><b>' + money(s.used) + '</b> of ' + money(s.budget) + '</p></header>' +
      '<canvas class="budget-bar" data-pct="' + s.pct + '" data-over="' + (s.over ? 1 : 0) + '"></canvas>' +
      '<p class="budget-state">' + (s.over
        ? '<span class="over-note">' + money(s.used - s.budget) + ' over — ' + s.pct + '% of budget used</span>'
        : money(s.left) + ' left · ' + s.pct + '% used') + '</p>' +
      '<label class="budget-edit">Monthly budget $ <input type="number" min="0" step="5" value="' + s.budget +
        '" data-budget-for="' + esc(s.category) + '"> ' +
        '<button data-action="save-budget" data-category="' + esc(s.category) + '">Update</button></label>' +
    '</article>';
  }).join('') +
  '</div></section>' +
  '<section class="card"><h3>How to read this</h3>' +
    '<p>A bar turns amber at 85% of the budget and red once it passes 100%. Groceries and Shopping are over this month — ' +
    'the Thanksgiving shop and the winter coats did it. The fix is not to feel bad about it: move money from a category ' +
    'with room left, or set a bigger budget next month and a smaller one somewhere else.</p></section>';
}

function drawBudgets() {
  document.querySelectorAll('canvas.budget-bar').forEach(function (c) {
    drawBudgetBar(c, Number(c.getAttribute('data-pct')), c.getAttribute('data-over') === '1');
  });
}

/* ---------------- Reports ---------------- */

function renderReports(state) {
  var nov = monthSummary(state, CURRENT_MONTH);
  var oct = monthSummary(state, '2026-10');
  var byCat = spendByCategory(state, CURRENT_MONTH);
  var byCatOct = spendByCategory(state, '2026-10');
  var rows = Object.keys(byCat).map(function (c) {
    var now = byCat[c], before = byCatOct[c] || 0;
    var delta = before > 0 ? Math.round(100 * (now - before) / before) : null;
    return { category: c, now: now, before: before, delta: delta };
  }).sort(function (a, b) { return b.now - a.now; });
  var biggest = state.transactions.filter(function (t) { return t.type === 'expense'; })
    .slice().sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5);
  var trend = trendMonths(state);
  var saved = nov.left;
  var insights = [];
  var g = byCat.Groceries || 0, gOct = byCatOct.Groceries || 0;
  if (gOct > 0) insights.push('Groceries cost ' + money(g) + ' in November, ' +
    (g >= gOct ? 'up ' : 'down ') + Math.abs(Math.round(100 * (g - gOct) / gOct)) + '% on October (' + money(gOct) + ').');
  var d = byCat['Dining Out'] || 0, dOct = byCatOct['Dining Out'] || 0;
  if (dOct > 0) insights.push('Dining out is ' + (d >= dOct ? 'up' : 'down') + ' ' +
    Math.abs(Math.round(100 * (d - dOct) / dOct)) + '% on October — the Thanksgiving dinner out was ' + money(64.30) + ' of it.');
  insights.push('The household saved ' + money(saved) + ' in November (' + nov.savedPct +
    '% of income), the best saving rate since June.');
  var over = budgetStatus(state, CURRENT_MONTH).filter(function (s) { return s.over; });
  if (over.length) insights.push(over.map(function (s) { return s.category; }).join(' and ') +
    (over.length === 1 ? ' is' : ' are') + ' over budget. Moving ' +
    money(over.reduce(function (a, s) { return a + (s.used - s.budget); }, 0)) +
    ' from categories with room left would balance the plan.');
  insights.push('Housing is the fixed cost that matters most: ' + money(1850) + ' of rent is ' +
    Math.round(100 * 1850 / nov.spent) + '% of all November spending.');

  return '' +
  '<section class="card"><h2>Reports — November vs October</h2>' +
    '<p class="fine">November: ' + money(nov.income) + ' in, ' + money(nov.spent) + ' out, ' + money(nov.left) +
    ' left. October: ' + money(oct.income) + ' in, ' + money(oct.spent) + ' out, ' + money(oct.left) + ' left.</p>' +
    '<canvas id="bars" class="bars" role="img" aria-label="Bar chart of income and spending for six months"></canvas>' +
  '</section>' +
  '<section class="grid2">' +
    '<div class="card"><h3>Spending by category</h3>' +
      '<table class="tx"><thead><tr><th>Category</th><th>November</th><th>October</th><th>Change</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var d = r.delta === null ? '—' : (r.delta >= 0 ? '+' : '') + r.delta + '%';
        var cls = r.delta === null ? '' : (r.delta > 10 ? 'out' : (r.delta < -10 ? 'in' : ''));
        return '<tr><td>' + dot(r.category) + ' ' + esc(r.category) + '</td><td class="amt">' + money(r.now) +
          '</td><td class="amt">' + money(r.before) + '</td><td class="amt ' + cls + '">' + d + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
    '<div class="card"><h3>Biggest single costs</h3><ol class="biggest">' +
      biggest.map(function (t) {
        return '<li><span>' + esc(t.desc) + ' · ' + esc(t.date) + '</span><b>' + money(t.amount) + '</b></li>';
      }).join('') + '</ol>' +
      '<h3 class="mt">What the numbers say</h3><ul class="insights">' +
      insights.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' +
  '</section>';
}

function drawReports(state) {
  var bars = document.getElementById('bars');
  if (bars) drawMonthBars(bars, trendMonths(state));
}

/* ---------------- My data ---------------- */

function renderData(state) {
  var count = state.transactions.length;
  var months = {};
  state.transactions.forEach(function (t) { months[monthOf(t.date)] = true; });
  return '' +
  '<section class="card"><h2>My data</h2>' +
    '<p class="fine">Everything on this site lives in this browser, on this device. ' +
    'Nothing is sent anywhere. ' + count + ' transactions across ' + Object.keys(months).length +
    ' months, taking ' + storageBytes() + ' bytes of local storage.</p>' +
    '<div class="data-actions">' +
      '<button data-action="export">Download my data (JSON)</button>' +
      '<label class="import-label">Import data <input type="file" id="import-file" accept=".json,application/json" hidden></label>' +
      '<button data-action="reset">Back to the sample household</button>' +
      '<button data-action="clear" class="danger">Clear everything</button>' +
    '</div>' +
    '<p id="data-msg" class="form-msg" aria-live="polite"></p>' +
    '<h3 class="mt">What is stored</h3>' +
    '<ul class="insights"><li>Transactions: date, description, category, type and amount.</li>' +
    '<li>Monthly budgets per category, and the closed months used for the trend chart.</li>' +
    '<li>Nothing else. No account, no tracking, no cookies.</li></ul>' +
    '<h3 class="mt">About this site</h3>' +
    '<p>The Alvarez household is a made-up family with realistic figures, so every page has real numbers to work with. ' +
    'Replace it with your own household: clear everything, add your income, set your budgets, and the dashboard, ' +
    'charts and reports follow your money, not ours.</p>' +
  '</section>';
}
