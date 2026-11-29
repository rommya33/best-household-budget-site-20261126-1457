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

/* ---------------- Dashboard: dense, one viewport ---------------- */

function renderDashboard(state) {
  var sum = monthSummary(state, CURRENT_MONTH);
  var safe = safeToSpend(state);
  var pace = spendingPace(state);
  var split = fiftyThirtyTwenty(state);
  var nw = netWorth();
  var byCat = spendByCategory(state, CURRENT_MONTH);
  var slices = Object.keys(byCat).map(function (c) {
    return { label: c, value: byCat[c], color: CATEGORIES[c].color };
  }).sort(function (a, b) { return b.value - a.value; });
  var status = budgetStatus(state, CURRENT_MONTH);
  var over = status.filter(function (s) { return s.over; });
  var due14 = billsDueWithin(state, 14);
  var dueTotal = billsTotal(due14);
  var recent = txForMonth(state, CURRENT_MONTH)
    .slice().sort(function (a, b) { return b.date < a.date ? -1 : 1; }).slice(0, 5);
  var usedPct = sum.income > 0 ? Math.round(100 * sum.spent / sum.income) : 0;
  var top = slices.slice(0, 5);
  var goals = state.goals || [];

  return '' +
  '<section class="hero hero-dense">' +
    '<div class="hero-left">' +
      '<p class="hero-kicker">November 2026 · The Alvarez household</p>' +
      '<h2>Safe to spend</h2>' +
      '<p class="hero-big">' + money(safe.safe) + '</p>' +
      '<p class="hero-sub"><b>' + money(safe.perDay) + ' a day</b> · ' + safe.daysToPayday +
      ' days to payday (' + esc(safe.paydayLabel) + ')</p>' +
    '</div>' +
    '<div class="hero-right">' +
      '<p class="hero-math">' + money(safe.left) + ' left − ' + money(safe.goalsMonthly) +
      ' goals − ' + money(safe.debtPayment) + ' card − ' + money(safe.billsBeforePayday) +
      ' bills before payday</p>' +
      '<div class="thermo" title="Spent ' + usedPct + '% of income">' +
        '<div class="thermo-fill" style="width:' + Math.min(100, usedPct) + '%"></div>' +
      '</div>' +
      '<p class="thermo-label"><span>Spent ' + money(sum.spent) + ' (' + usedPct + '%)</span>' +
        '<span>Left ' + money(sum.left) + ' · ' + sum.savedPct + '% set aside</span></p>' +
      (over.length
        ? '<p class="hero-alert">' + over.map(function (s) { return esc(s.category); }).join(' and ') +
          (over.length === 1 ? ' is' : ' are') + ' over budget — <a href="#/envelopes">cover it from the buffer →</a></p>'
        : '<p class="hero-ok">Every category is inside its budget.</p>') +
    '</div>' +
  '</section>' +
  '<section class="cards kpi4">' +
    '<div class="card stat"><p class="stat-label">Money in</p><p class="stat-num in">' + money(sum.income) +
    '</p><p class="stat-note">2 paydays + freelance</p></div>' +
    '<div class="card stat"><p class="stat-label">Money out</p><p class="stat-num out">' + money(sum.spent) +
    '</p><p class="stat-note">' + txForMonth(state, CURRENT_MONTH).length + ' entries this month</p></div>' +
    '<div class="card stat"><p class="stat-label">Saved this month</p><p class="stat-num">' + money(sum.left) +
    '</p><p class="stat-note">' + sum.savedPct + '% of income</p></div>' +
    '<div class="card stat"><p class="stat-label">Net worth</p><p class="stat-num">' + money(nw.now) +
    '</p><p class="stat-note">+' + money(nw.change) + ' in a year <canvas id="nw-spark" class="spark"></canvas></p></div>' +
  '</section>' +
  '<section class="grid4">' +
    '<div class="card widget"><h3>Bill radar — next 14 days</h3>' +
      '<ul class="bills compact">' + due14.slice(0, 3).map(function (b) {
        return '<li><span>' + esc(b.label) + ' · ' + fullDate(b.due) + '</span><b>' + money(b.amount) + '</b></li>';
      }).join('') + '</ul>' +
      '<p class="fine">' + due14.length + ' bills · ' + money0(dueTotal) + ' in 14 days · ' +
      '<a href="#/bills">all bills →</a></p></div>' +
    '<div class="card widget"><h3>Spending pace — day ' + pace.day + ' of ' + pace.daysInMonth + '</h3>' +
      '<canvas id="pace-bar" class="pacebar"></canvas>' +
      '<p class="widget-num">' + pace.pctOfPlan + '% of plan · ' + pace.monthPct + '% of month</p>' +
      '<p class="fine">Ends ' + money0(pace.projected) + ' — ' +
      (pace.overPlan > 0 ? money0(pace.overPlan) + ' over. ' : 'inside plan. ') +
      '<a href="#/budgets">Budgets →</a></p></div>' +
    '<div class="card widget"><h3>50 / 30 / 20 — live</h3>' +
      '<canvas id="split-dash" class="splitbar"></canvas>' +
      '<p class="widget-num">Needs <b>' + split.needsPct + '%</b> · Wants <b>' + split.wantsPct +
      '%</b> · Saved <b>' + split.savedPct + '%</b></p>' +
      '<p class="fine">Needs ' + split.needsPct + '% (target 50%). ' +
      '<a href="#/plan">Rebalance →</a></p></div>' +
    '<div class="card widget"><h3><a href="#/goals">Savings goals →</a></h3>' +
      goals.map(function (g) {
        var pct = g.target > 0 ? Math.round(100 * g.saved / g.target) : 0;
        return '<div class="goal-row"><div class="goal-head"><span>' + esc(g.name) + ' · ' + pct + '%</span><b>' +
          money0(g.saved) + ' / ' + money0(g.target) + '</b></div>' +
          '<div class="goalbar"><div class="goalbar-fill" style="width:' + Math.min(100, pct) + '%"></div></div></div>';
      }).join('') +
    '</div>' +
  '</section>' +
  '<section class="grid3">' +
    '<div class="card widget"><h3>Where the money went</h3>' +
      '<canvas id="donut" class="donut-sm" role="img" aria-label="Donut chart of spending by category"></canvas>' +
      '<ul class="legend compact">' + top.map(function (s) {
        return '<li><span class="swatch" style="background:' + s.color + '"></span>' + esc(s.label) +
          ' <b>' + money0(s.value) + '</b></li>';
      }).join('') + '</ul></div>' +
    '<div class="card widget"><h3><a href="#/transactions">Latest entries →</a></h3>' +
      '<ul class="bills compact">' + recent.slice(0, 4).map(function (t) {
        return '<li><span>' + dot(t.category) + ' ' + esc(t.desc) + '</span><b class="' +
          (t.type === 'income' ? 'in' : 'out') + '">' + (t.type === 'income' ? '+' : '−') +
          money(t.amount) + '</b></li>';
      }).join('') + '</ul></div>' +
    '<div class="card widget"><h3>Twelve months — income vs spending</h3>' +
      '<canvas id="bars" class="bars bars-sm" role="img" aria-label="Bar chart of income and spending for twelve months"></canvas>' +
      '<p class="fine">November saved ' + money0(sum.left) + ' — best month yet.</p></div>' +
  '</section>';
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
  var pace = spendingPace(state);
  var paceBar = document.getElementById('pace-bar');
  if (paceBar) drawPaceBar(paceBar, pace.pctOfPlan, pace.monthPct);
  var split = fiftyThirtyTwenty(state);
  var sp = document.getElementById('split-dash');
  if (sp) drawSplitBar(sp, split.needsPct, split.wantsPct, split.savedPct);
  var nw = netWorth();
  var spark = document.getElementById('nw-spark');
  if (spark) drawSparkline(spark, nw.points);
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
      '<label>What <input type="text" id="tx-desc" placeholder="e.g. Weekly shop — produce" maxlength="80" required></label>' +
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
    'with room left on the <a href="#/envelopes">Envelopes</a> page, or set a bigger budget next month and a smaller one somewhere else.</p></section>';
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
  var insights = [];
  function pctChange(now, before) {
    if (before <= 0) return null;
    return Math.round(100 * (now - before) / before);
  }
  var g = pctChange(byCat.Groceries || 0, byCatOct.Groceries || 0);
  if (g !== null) insights.push('Groceries cost ' + money(byCat.Groceries) + ' in November, ' +
    (g >= 0 ? 'up ' : 'down ') + Math.abs(g) + '% on October (' + money(byCatOct.Groceries) + '). ' +
    'The Thanksgiving shop is most of the jump.');
  var d = pctChange(byCat['Dining Out'] || 0, byCatOct['Dining Out'] || 0);
  if (d !== null) insights.push('Dining out is ' + (d >= 0 ? 'up ' : 'down') + ' ' + Math.abs(d) +
    '% on October — the Thanksgiving dinner out was ' + money(64.30) + ' of it.');
  var tr = pctChange(byCat.Transport || 0, byCatOct.Transport || 0);
  if (tr !== null) insights.push('Transport is ' + (tr >= 0 ? 'up ' : 'down') + ' ' + Math.abs(tr) +
    '% on October — October carried a car service and new tires (' + money(800) + ' between them).');
  insights.push('The household saved ' + money(nov.left) + ' in November (' + nov.savedPct +
    '% of income), the best saving rate of the year. October saved ' + money(oct.left) + ' (' + oct.savedPct + '%).');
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
    '<canvas id="bars" class="bars" role="img" aria-label="Bar chart of income and spending for twelve months"></canvas>' +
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
    '<li>Monthly budgets per category, bills and their paid status, savings goals, the debt, and envelope moves.</li>' +
    '<li>The closed months used for the trend chart.</li>' +
    '<li>Nothing else. No account, no tracking, no cookies.</li></ul>' +
    '<h3 class="mt">About this site</h3>' +
    '<p>The Alvarez household is a made-up family with realistic figures, so every page has real numbers to work with. ' +
    'Replace it with your own household: clear everything, add your income, set your budgets, and the dashboard, ' +
    'charts and reports follow your money, not ours.</p>' +
  '</section>';
}
