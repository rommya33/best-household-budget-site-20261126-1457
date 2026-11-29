/* views-tools.js — the new working pages: Envelopes, Bills, Goals & debt,
   Plan ahead. Each returns HTML; charts are drawn after the HTML lands.
   One job: turn state into tools the household can act on. */

'use strict';

function envBar(pct, over) {
  var cls = over ? 'env-over' : (pct >= 85 ? 'env-warn' : 'env-ok');
  return '<span class="envbar"><span class="' + cls + '" style="width:' +
    Math.min(100, pct) + '%"></span></span>';
}

/* ---------------- Envelopes ---------------- */

function renderEnvelopes(state) {
  var plan = envelopePlan(state);
  var moves = state.envelopeMoves || {};
  var rows = plan.envelopes.map(function (env) {
    var assigned = envelopeAssigned(state, env);
    var pct = assigned > 0 ? Math.round(100 * env.spent / assigned) : 0;
    var over = env.spent > assigned;
    var left = assigned - env.spent;
    var kindLabel = env.kind === 'spending' ? 'Spending' :
      env.kind === 'goal' ? 'Saving' : env.kind === 'debt' ? 'Debt' : 'Buffer';
    return '<tr>' +
      '<td><span class="dot" style="background:' + env.color + '">' +
        (env.kind === 'goal' ? '★' : env.kind === 'debt' ? '−' : '·') + '</span> ' +
        esc(env.name) + '</td>' +
      '<td>' + kindLabel + '</td>' +
      '<td class="amt">' + money(assigned) + '</td>' +
      '<td class="amt">' + money(env.spent) + '</td>' +
      '<td class="amt ' + (over ? 'out' : '') + '">' + (over ? '−' : '') + money(Math.abs(left)) + '</td>' +
      '<td class="envbar-cell">' + envBar(pct, over) + ' <span class="fine">' + pct + '%</span></td>' +
      '<td class="actions">' + (over
        ? '<button data-action="cover-env" data-name="' + esc(env.name) + '">Cover</button>'
        : '') + '</td></tr>';
  }).join('');

  var names = plan.envelopes.map(function (e) { return e.name; });
  var overEnvs = plan.envelopes.filter(function (e) { return e.spent > envelopeAssigned(state, e); });

  return '' +
  '<section class="card"><h2>Envelopes — every dollar has a job</h2>' +
    '<p class="fine">November income <b>' + money(plan.income) + '</b> is assigned to ' +
    '<b>' + money(plan.assigned) + '</b> of envelopes. <b>' + money(plan.unassigned) +
    ' left to assign — the plan balances.</b> Move money when life moves: take from an ' +
    'envelope with room left and cover one that ran over.</p>' +
    (overEnvs.length
      ? '<p class="alert"><strong>' + overEnvs.map(function (e) { return esc(e.name); }).join(' and ') +
        (overEnvs.length === 1 ? ' is' : ' are') + ' over.</strong> Use Cover to move money from the ' +
        'Next month buffer, or Move money below.</p>'
      : '<p class="ok-note">No envelope is over this month.</p>') +
    '<div class="tablewrap"><table class="tx"><thead><tr><th>Envelope</th><th>Kind</th>' +
    '<th class="amt">Assigned</th><th class="amt">Spent</th><th class="amt">Left</th><th>Used</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div></section>' +
  '<section class="card"><h3>Move money between envelopes</h3>' +
    '<form id="move-form" class="txform">' +
      '<label>From <select id="move-from">' +
        names.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') +
      '</select></label>' +
      '<label>To <select id="move-to">' +
        names.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') +
      '</select></label>' +
      '<label>Amount <input type="number" id="move-amount" min="1" step="1" placeholder="25" required></label>' +
      '<span class="form-actions"><button type="submit">Move money</button></span>' +
    '</form>' +
    '<p id="move-msg" class="form-msg" aria-live="polite"></p>' +
    '<h3 class="mt">How this works</h3>' +
    '<p>Each envelope holds the month’s plan for one thing. Spending comes out of its ' +
    'envelope, never out of the whole pot. When an envelope runs dry, move money from ' +
    'one with room left — the total assigned never changes, so the plan still balances ' +
    'at $0 unassigned. The buffer envelope is the shock absorber: it starts at ' +
    money(plan.envelopes[plan.envelopes.length - 1].assigned) + ' this month.</p>' +
  '</section>';
}

/* ---------------- Bills ---------------- */

function renderBills(state) {
  var due14 = billsDueWithin(state, 14);
  var dueTotal = billsTotal(due14);
  var all = (state.bills || []).slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  var rows = all.map(function (b) {
    var status = b.status === 'paid' ? '<span class="paid-tag">Paid ✓</span>'
      : b.status === 'auto' ? '<span class="auto-tag">Auto-pay armed</span>'
      : '<span class="due-tag">Due</span>';
    return '<tr>' +
      '<td>' + esc(b.label) + '</td>' +
      '<td>' + fullDate(b.due) + '</td>' +
      '<td class="amt">' + money(b.amount) + '</td>' +
      '<td>' + status + '</td>' +
      '<td class="actions">' + (b.status === 'paid'
        ? '<button data-action="unpay-bill" data-id="' + esc(b.id) + '">Undo</button>'
        : '<button data-action="pay-bill" data-id="' + esc(b.id) + '">Mark paid</button>') +
      '</td></tr>';
  }).join('');

  var subs = SEED_SUBSCRIPTIONS.map(function (s) {
    return '<li><span>' + esc(s.label) + ' · ' + esc(s.cadence) + '</span><b>' + money(s.amount) + '</b></li>';
  }).join('');
  var subsTotal = SEED_SUBSCRIPTIONS.reduce(function (a, s) { return a + s.amount; }, 0);

  return '' +
  '<section class="card"><h2>Bills &amp; recurring</h2>' +
    '<p class="fine">The next 14 days take <b>' + money(dueTotal) + '</b> out of the household ' +
    'across <b>' + due14.length + ' bills</b>. The biggest is December rent, ' + money(1850) +
    ', on Dec 1 — the same day Daniel is paid, so the money is there.</p>' +
    '<div class="tablewrap"><table class="tx"><thead><tr><th>Bill</th><th>Due</th>' +
    '<th class="amt">Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div>' +
    '<p class="fine">Marking a bill paid moves it out of the next-14-days total and into the ' +
    'ledger as a transaction, so the dashboard follows it too.</p></section>' +
  '<section class="grid2">' +
    '<div class="card"><h3>Bill radar — next 14 days</h3>' +
      '<ul class="bills">' + due14.map(function (b) {
        return '<li><span>' + esc(b.label) + ' · ' + fullDate(b.due) + '</span><b>' + money(b.amount) + '</b></li>';
      }).join('') + '</ul>' +
      '<p class="fine">Total coming up: <b>' + money(dueTotal) + '</b></p></div>' +
    '<div class="card"><h3>Subscriptions</h3><ul class="bills">' + subs + '</ul>' +
      '<p class="fine">Recurring total: <b>' + money(subsTotal) + ' a month</b>. ' +
      'Cancel one here and the money goes back to an envelope.</p>' +
      '<p><button data-action="review-subs">Review subscriptions</button> <span id="subs-msg" class="form-msg"></span></p></div>' +
  '</section>';
}

/* ---------------- Goals & debt ---------------- */

function renderGoals(state) {
  var goalCards = (state.goals || []).map(function (g) {
    var eta = goalEta(g);
    var pct = g.target > 0 ? Math.round(100 * g.saved / g.target) : 0;
    return '<article class="goal-card">' +
      '<header><h3>' + esc(g.name) + '</h3><p class="budget-nums"><b>' + money(g.saved) +
      '</b> of ' + money(g.target) + '</p></header>' +
      '<div class="goalbar"><div class="goalbar-fill" style="width:' + Math.min(100, pct) + '%"></div></div>' +
      '<p class="budget-state">' + pct + '% saved · ' + money(g.target - g.saved) + ' to go · ' +
      money(g.monthly) + ' a month</p>' +
      '<p class="fine">' + (eta.done ? 'Funded.' : 'On track for <b>' + eta.label + '</b> — ' +
        eta.months + ' months at this rate.') + ' ' + esc(g.note) + '</p>' +
      '<label class="budget-edit">Add to it $ <input type="number" min="0" step="5" value="" placeholder="25" data-goal-add="' + esc(g.id) + '"> ' +
      '<button data-action="add-goal" data-goal="' + esc(g.id) + '">Add</button></label>' +
    '</article>';
  }).join('');

  var debt = state.debt || SEED_DEBT;
  var sched = debtSchedule(debt);
  var debtPct = debt.balance > 0 ? Math.round(100 * (1 - debt.balance / 2100)) : 100;

  return '' +
  '<section class="card"><h2>Goals &amp; debt</h2>' +
    '<p class="fine">Four things the household is saving for, and one debt being paid down. ' +
    'Every goal shows what is saved, what is left, and the month it lands at the current ' +
    'monthly rate — no guessing.</p>' +
    '<div class="goal-grid">' + goalCards + '</div></section>' +
  '<section class="grid2">' +
    '<div class="card"><h3>' + esc(debt.name) + '</h3>' +
      '<p class="fine">' + esc(debt.note) + '</p>' +
      '<p class="stat-num out">' + money(debt.balance) + '</p>' +
      '<p class="fine">Balance · ' + (debt.apr * 100).toFixed(1) + '% APR · ' + money(debt.payment) +
      ' a month</p>' +
      '<div class="goalbar"><div class="goalbar-fill debt-fill" style="width:' + debtPct + '%"></div></div>' +
      '<p class="budget-state">' + debtPct + '% paid off</p>' +
      '<p><strong>Debt-free ' + sched.freeLabel + '</strong> — ' + sched.months +
      ' payments of ' + money(debt.payment) + ', ' + money(sched.interest) +
      ' of interest in total.</p>' +
      '<p class="fine">Paying ' + money(200) + ' a month instead would clear it ' +
      'about 4 months sooner and save about ' + money(95) + ' of interest.</p></div>' +
    '<div class="card"><h3>Where the goals stand</h3>' +
      '<ul class="bills">' + (state.goals || []).map(function (g) {
        var eta = goalEta(g);
        return '<li><span>' + esc(g.name) + ' · ' + (eta.done ? 'funded' : eta.label) +
          '</span><b>' + money(g.saved) + '</b></li>';
      }).join('') + '</ul>' +
      '<p class="fine">Total saved across goals: <b>' + money((state.goals || []).reduce(function (a, g) { return a + g.saved; }, 0)) +
      '</b>. Monthly set-asides: <b>' + money((state.goals || []).reduce(function (a, g) { return a + g.monthly; }, 0)) +
      '</b> — already inside the envelopes, so the money is spoken for before it is spent.</p></div>' +
  '</section>';
}

/* ---------------- Plan ahead ---------------- */

function renderPlan(state) {
  var fc = decemberForecast(state);
  var split = fiftyThirtyTwenty(state);
  var trend = trendMonths(state);
  var savedRates = trend.map(function (m) {
    return { month: m.month, rate: m.income > 0 ? Math.round(100 * (m.income - m.spent) / m.income) : 0 };
  });
  var best = savedRates.reduce(function (best, r) {
    return r.rate > best.rate ? r : best;
  }, savedRates[0]);
  var novRate = savedRates.find(function (r) { return r.month === CURRENT_MONTH; });
  var first6 = savedRates.slice(-6)[0];
  var trendNote = novRate && best.month === CURRENT_MONTH
    ? 'November saved <b>' + novRate.rate + '%</b> of income — the best rate this year.'
    : 'November saved <b>' + (novRate ? novRate.rate : 0) + '%</b> of income — second only to ' +
      esc(monthName(best.month)) + ' (' + best.rate + '%).';
  trendNote += ' The rate has climbed from ' + first6.rate + '% in ' + esc(monthName(first6.month)) +
    ' because spending fell faster than income.';

  var eventRows = fc.events.map(function (e) {
    return '<tr><td>' + fullDate(e.date) + '</td><td>' + esc(e.label) + '</td>' +
      '<td class="amt ' + (e.amount >= 0 ? 'in' : 'out') + '">' + (e.amount >= 0 ? '+' : '−') +
      money(Math.abs(e.amount)) + '</td><td class="amt">' + money(e.balance) + '</td></tr>';
  }).join('');

  return '' +
  '<section class="card"><h2>Plan ahead — December</h2>' +
    '<p class="fine">December is mapped before it starts: <b>' + money(fc.decemberIncome) +
    '</b> coming in, <b>' + money(fc.decemberBills) + '</b> of bills, about <b>' +
    money(fc.everydayEstimate) + '</b> of everyday spending at November’s pace (' +
    money(fc.everydayDaily) + ' a day, rent and bills counted separately). ' +
    'The month ends at about <b>' + money(fc.endBalance) + '</b>.</p>' +
    '<div class="cards kpi4">' +
      '<div class="card stat"><p class="stat-label">Low point</p><p class="stat-num">' + money(fc.low) +
      '</p><p class="stat-note">' + esc(fc.lowLabel) + ' — the day before payday</p></div>' +
      '<div class="card stat"><p class="stat-label">December income</p><p class="stat-num in">' + money(fc.decemberIncome) +
      '</p><p class="stat-note">Two paydays + interest</p></div>' +
      '<div class="card stat"><p class="stat-label">December bills</p><p class="stat-num out">' + money(fc.decemberBills) +
      '</p><p class="stat-note">' + fc.events.filter(function (e) { return e.amount < 0; }).length + ' bills, dated</p></div>' +
      '<div class="card stat"><p class="stat-label">Month end</p><p class="stat-num">' + money(fc.endBalance) +
      '</p><p class="stat-note">After bills + everyday spending</p></div>' +
    '</div></section>' +
  '<section class="grid2">' +
    '<div class="card"><h3>December, day by day</h3>' +
      '<div class="tablewrap"><table class="tx"><thead><tr><th>Date</th><th>What</th>' +
      '<th class="amt">Amount</th><th class="amt">Balance</th></tr></thead><tbody>' +
      eventRows + '</tbody></table></div>' +
      '<p class="fine">Balance after each dated event, before everyday spending. ' +
      'The low point is <b>' + money(fc.low) + ' on ' + esc(fc.lowLabel) + '</b> — after that ' +
      'every payday lifts it.</p></div>' +
    '<div class="card"><h3>Savings-rate trend — 6 months</h3>' +
      '<canvas id="savings-trend" class="bars" role="img" aria-label="Bar chart of the saving rate for six months"></canvas>' +
      '<p class="fine">' + trendNote + '</p>' +
      '<h3 class="mt">50 / 30 / 20 — where November landed</h3>' +
      '<canvas id="split-plan" class="splitbar"></canvas>' +
      '<p class="fine">Needs <b>' + split.needsPct + '%</b> · Wants <b>' + split.wantsPct +
      '%</b> · Saved <b>' + split.savedPct + '%</b>. Needs run 6 points over the 50% line — ' +
      'rent is the weight. Wants are light at 10%, so the extra went to savings.</p>' +
      '<h3 class="mt">Where November’s $6,850 went</h3>' +
      '<canvas id="waterfall" class="bars" role="img" aria-label="Waterfall chart of November income to what is left"></canvas>' +
      '<p class="fine">Income, then the spending blocks in order, then what is left standing. ' +
      'Rent is the step that matters most.</p></div>' +
  '</section>';
}

function drawPlan(state) {
  var trend = trendMonths(state).slice(-6);
  var cv = document.getElementById('savings-trend');
  if (cv) drawRateBars(cv, trend.map(function (m) {
    return { label: shortMonth(m.month), rate: m.income > 0 ? Math.round(100 * (m.income - m.spent) / m.income) : 0 };
  }));
  var split = fiftyThirtyTwenty(state);
  var sp = document.getElementById('split-plan');
  if (sp) drawSplitBar(sp, split.needsPct, split.wantsPct, split.savedPct);
  var wf = document.getElementById('waterfall');
  if (wf) {
    var byCat = spendByCategory(state, CURRENT_MONTH);
    var sum = monthSummary(state, CURRENT_MONTH);
    drawWaterfall(wf, [
      { label: 'Income', value: sum.income },
      { label: 'Housing', value: -(byCat.Housing || 0) },
      { label: 'Food', value: -((byCat.Groceries || 0) + (byCat['Dining Out'] || 0)) },
      { label: 'Transport', value: -(byCat.Transport || 0) },
      { label: 'Family', value: -((byCat.Kids || 0) + (byCat.Education || 0)) },
      { label: 'Health', value: -(byCat.Health || 0) },
      { label: 'Fun', value: -((byCat.Entertainment || 0) + (byCat.Shopping || 0)) },
      { label: 'Pets', value: -(byCat.Pets || 0) },
      { label: 'Left', value: sum.left }
    ]);
  }
}
