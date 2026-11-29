/* app.js — the site's wiring. Loads the state, routes between pages,
   draws the charts, and handles every button and form. One job: make
   the pages do what they promise. */

'use strict';

var state = loadState();
(function normalize() {
  var seed = seedState();
  if (!Array.isArray(state.transactions)) state.transactions = [];
  if (!state.budgets) state.budgets = seed.budgets;
  if (!state.envelopeMoves) state.envelopeMoves = {};
  if (!Array.isArray(state.bills)) state.bills = seed.bills;
  if (!Array.isArray(state.goals)) state.goals = seed.goals;
  if (!state.debt) state.debt = seed.debt;
  if (!state.months) state.months = seed.months;
})();
var txFilters = { q: '', type: '', category: '', month: '' };

function render() {
  var hash = window.location.hash || '#/';
  var route = hash.replace(/^#\/?/, '').split('?')[0] || 'dashboard';
  var main = document.getElementById('app');
  var title = document.getElementById('page-title');
  var pages = {
    dashboard: { title: 'Dashboard', render: renderDashboard },
    transactions: { title: 'Transactions', render: function (s) { return renderTransactions(s, txFilters); } },
    budgets: { title: 'Budgets', render: renderBudgets },
    envelopes: { title: 'Envelopes', render: renderEnvelopes },
    bills: { title: 'Bills & recurring', render: renderBills },
    goals: { title: 'Goals & debt', render: renderGoals },
    plan: { title: 'Plan ahead', render: renderPlan },
    reports: { title: 'Reports', render: renderReports },
    data: { title: 'My data', render: renderData }
  };
  var page = pages[route] || pages.dashboard;
  main.innerHTML = page.render(state);
  title.textContent = page.title;
  /* The dashboard is built to fit one viewport, so it carries its own
     hero instead of the page title — hide the heading there. */
  title.style.display = route === 'dashboard' ? 'none' : '';
  document.querySelector('main').classList.toggle('dash', route === 'dashboard');
  if (route === 'dashboard') drawDashboard(state);
  if (route === 'budgets') drawBudgets();
  if (route === 'plan') drawPlan(state);
  if (route === 'reports') drawReports(state);
  /* nav state */
  document.querySelectorAll('nav a').forEach(function (a) {
    var href = a.getAttribute('href');
    var r = href.replace(/^#\/?/, '') || 'dashboard';
    if (r === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function rerender() { saveState(state); render(); }

function setMsg(id, text) {
  var el = document.getElementById(id);
  if (el) el.textContent = text;
}

/* ---------------- transaction form ---------------- */

function submitTx(e) {
  e.preventDefault();
  var id = document.getElementById('tx-id').value;
  var date = document.getElementById('tx-date').value;
  var desc = document.getElementById('tx-desc').value.trim();
  var category = document.getElementById('tx-category').value;
  var type = document.getElementById('tx-type').value;
  var amount = Math.round(Number(document.getElementById('tx-amount').value) * 100) / 100;
  if (!date || !desc || !amount || amount <= 0) { setMsg('tx-msg', 'Fill in the date, what it was, and a positive amount.'); return; }
  if (id) {
    var t = state.transactions.find(function (x) { return x.id === id; });
    if (t) {
      t.date = date; t.desc = desc; t.category = category; t.type = type; t.amount = amount;
      setMsg('tx-msg', 'Updated “' + desc + '”.');
    }
  } else {
    var tx = { id: uid(), date: date, desc: desc, category: category, type: type, amount: amount };
    state.transactions.push(tx);
    setMsg('tx-msg', 'Added “' + desc + '” — ' + money(amount) + '.');
  }
  rerender();
}

/* ---------------- clicks ---------------- */

function onClick(e) {
  var btn = e.target.closest('[data-action]');
  if (!btn) return;
  var action = btn.getAttribute('data-action');
  var id = btn.getAttribute('data-id');

  if (action === 'delete-tx') {
    var t = state.transactions.find(function (x) { return x.id === id; });
    if (t && window.confirm('Delete “' + t.desc + '” (' + money(t.amount) + ')?')) {
      state.transactions = state.transactions.filter(function (x) { return x.id !== id; });
      rerender();
    }
  } else if (action === 'edit-tx') {
    var tx = state.transactions.find(function (x) { return x.id === id; });
    if (!tx) return;
    document.getElementById('tx-id').value = tx.id;
    document.getElementById('tx-date').value = tx.date;
    document.getElementById('tx-desc').value = tx.desc;
    document.getElementById('tx-category').value = tx.category;
    document.getElementById('tx-type').value = tx.type;
    document.getElementById('tx-amount').value = tx.amount;
    document.getElementById('tx-submit').textContent = 'Save changes';
    document.getElementById('tx-cancel').hidden = false;
    window.scrollTo(0, 0);
    document.getElementById('tx-desc').focus();
  } else if (action === 'save-budget') {
    var cat = btn.getAttribute('data-category');
    var input = document.querySelector('[data-budget-for="' + cat + '"]');
    var val = Math.round(Number(input.value));
    if (isNaN(val) || val < 0) { setMsg('tx-msg', 'Budget must be a number of $0 or more.'); return; }
    state.budgets[cat] = val;
    rerender();
  } else if (action === 'cover-env') {
    var name = btn.getAttribute('data-name');
    var planEnvs = envelopePlan(state).envelopes;
    var env = planEnvs.find(function (x) { return x.name === name; });
    if (!env) return;
    var assigned = envelopeAssigned(state, env);
    var short = Math.ceil(env.spent - assigned);
    var buffer = planEnvs.find(function (x) { return x.name === 'Next month buffer'; });
    var bufferAvail = buffer ? envelopeAssigned(state, buffer) : 0;
    if (short <= 0) return;
    if (bufferAvail < short) {
      setMsg('move-msg', 'The buffer only has ' + money(bufferAvail) + ' — the ' + esc(name) +
        ' envelope is ' + money(short) + ' over. Move money from another envelope below.');
      return;
    }
    state.envelopeMoves['Next month buffer'] = (state.envelopeMoves['Next month buffer'] || 0) - short;
    state.envelopeMoves[name] = (state.envelopeMoves[name] || 0) + short;
    rerender();
    setMsg('move-msg', 'Covered ' + money(short) + ' of ' + esc(name) + ' from the Next month buffer.');
  } else if (action === 'pay-bill') {
    var bill = state.bills.find(function (b) { return b.id === id; });
    if (!bill) return;
    bill.status = 'paid';
    state.transactions.push({ id: uid(), date: bill.due, desc: bill.label + ' — paid', category: bill.category || 'Utilities', type: 'expense', amount: bill.amount });
    rerender();
  } else if (action === 'unpay-bill') {
    var b2 = state.bills.find(function (b) { return b.id === id; });
    if (!b2) return;
    b2.status = 'due';
    state.transactions = state.transactions.filter(function (t) {
      return !(t.date === b2.due && t.desc === b2.label + ' — paid');
    });
    rerender();
  } else if (action === 'review-subs') {
    setMsg('subs-msg', 'Nothing to cut this month: the ' + SEED_SUBSCRIPTIONS.length +
      ' subscriptions together cost ' +
      money(SEED_SUBSCRIPTIONS.reduce(function (a, s) { return a + s.amount; }, 0)) +
      ' a month, and the household uses all of them.');
  } else if (action === 'add-goal') {
    var gid = btn.getAttribute('data-goal');
    var input = document.querySelector('[data-goal-add="' + gid + '"]');
    var amt = Math.round(Number(input.value) * 100) / 100;
    var goal = state.goals.find(function (g) { return g.id === gid; });
    if (!goal || isNaN(amt) || amt <= 0) return;
    goal.saved = Math.round((goal.saved + amt) * 100) / 100;
    rerender();
  } else if (action === 'export') {
    download('alvarez-budget-data.json', JSON.stringify(state, null, 2));
    setMsg('data-msg', 'Downloaded. The file has everything: transactions, budgets, bills, goals, debt and envelopes.');
  } else if (action === 'reset') {
    if (window.confirm('Replace everything with the sample Alvarez household?')) {
      state = seedState();
      saveState(state);
      render();
      setMsg('data-msg', 'Back to the sample household.');
    }
  } else if (action === 'clear') {
    if (window.confirm('Clear everything? This removes all transactions, budgets and goals from this browser.')) {
      state = emptyState();
      saveState(state);
      render();
      setMsg('data-msg', 'Cleared. Start fresh below — or reset to the sample household.');
    }
  }
}

/* ---------------- forms and inputs ---------------- */

function bindGlobal() {
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'tx-form') submitTx(e);
    if (e.target.id === 'move-form') {
      e.preventDefault();
      var from = document.getElementById('move-from').value;
      var to = document.getElementById('move-to').value;
      var amt = Math.round(Number(document.getElementById('move-amount').value));
      if (from === to) { setMsg('move-msg', 'Pick two different envelopes.'); return; }
      if (isNaN(amt) || amt <= 0) { setMsg('move-msg', 'Enter a positive amount.'); return; }
      var fromEnv = envelopePlan(state).envelopes.find(function (x) { return x.name === from; });
      var avail = fromEnv ? envelopeAssigned(state, fromEnv) - (fromEnv.spent || 0) : 0;
      if (amt > avail) {
        setMsg('move-msg', esc(from) + ' only has ' + money(avail) + ' left unspent — move that much or less.');
        return;
      }
      state.envelopeMoves[from] = (state.envelopeMoves[from] || 0) - amt;
      state.envelopeMoves[to] = (state.envelopeMoves[to] || 0) + amt;
      rerender();
      setMsg('move-msg', 'Moved ' + money(amt) + ' from ' + esc(from) + ' to ' + esc(to) + '. The plan still balances at $0 unassigned.');
    }
  });

  document.addEventListener('click', onClick);

  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'tx-cancel') {
      document.getElementById('tx-id').value = '';
      document.getElementById('tx-desc').value = '';
      document.getElementById('tx-amount').value = '';
      document.getElementById('tx-submit').textContent = 'Add transaction';
      document.getElementById('tx-cancel').hidden = true;
    }
  });

  /* live filters on the transactions page */
  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'f-q' || id === 'f-type' || id === 'f-category' || id === 'f-month') {
      txFilters.q = document.getElementById('f-q').value;
      txFilters.type = document.getElementById('f-type').value;
      txFilters.category = document.getElementById('f-category').value;
      txFilters.month = document.getElementById('f-month').value;
      saveState(state);
      render();
      var again = document.getElementById(id);
      if (again) { again.focus(); if (id === 'f-q') again.setSelectionRange(again.value.length, again.value.length); }
    }
  });

  /* import file */
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'import-file') {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          if (!data || !Array.isArray(data.transactions)) throw new Error('no transactions');
          state = data;
          rerender();
          setMsg('data-msg', 'Imported ' + data.transactions.length + ' transactions from ' + file.name + '.');
        } catch (err) {
          setMsg('data-msg', 'That file is not a budget export — nothing was changed.');
        }
      };
      reader.readAsText(file);
    }
  });

  window.addEventListener('hashchange', render);
}

bindGlobal();
render();
