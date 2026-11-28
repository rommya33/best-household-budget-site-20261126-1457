/* app.js — routing and wiring. One job: connect the pages to the data. */

'use strict';

var state = loadState();
var txFilter = { q: '', type: '', category: '', month: CURRENT_MONTH };

var ROUTES = {
  '/dashboard': { title: 'Dashboard', render: renderDashboard, draw: drawDashboard },
  '/transactions': { title: 'Transactions', render: function (s) { return renderTransactions(s, txFilter); }, draw: null },
  '/budgets': { title: 'Budgets', render: renderBudgets, draw: drawBudgets },
  '/reports': { title: 'Reports', render: renderReports, draw: drawReports },
  '/data': { title: 'My data', render: renderData, draw: null }
};

function currentRoute() {
  var hash = window.location.hash || '#/dashboard';
  var path = hash.slice(1);
  return ROUTES[path] ? path : '/dashboard';
}

function render() {
  var path = currentRoute();
  var route = ROUTES[path];
  var view = document.getElementById('view');
  view.innerHTML = route.render(state);
  document.querySelectorAll('nav a').forEach(function (a) {
    a.classList.toggle('active', a.getAttribute('href') === '#' + path);
    if (a.getAttribute('href') === '#' + path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (route.draw) route.draw(state);
  wireView(path);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

function setMsg(id, text) {
  var el = document.getElementById(id);
  if (el) el.textContent = text;
}

/* ---- transaction form ---- */

function wireTxForm() {
  var form = document.getElementById('tx-form');
  if (!form) return;
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var id = document.getElementById('tx-id').value;
    var date = document.getElementById('tx-date').value;
    var desc = document.getElementById('tx-desc').value.trim();
    var category = document.getElementById('tx-category').value;
    var type = document.getElementById('tx-type').value;
    var amount = Number(document.getElementById('tx-amount').value);
    if (!date || !desc || !(amount > 0)) {
      setMsg('tx-msg', 'Fill in the date, what it was, and an amount above zero.');
      return;
    }
    var note = '';
    if (id) {
      var tx = state.transactions.find(function (t) { return t.id === id; });
      if (tx) {
        tx.date = date; tx.desc = desc; tx.category = category; tx.type = type; tx.amount = amount;
        note = 'Updated: ' + desc + ' (' + money(amount) + ').';
      }
    } else {
      state.transactions.push({ id: nextId(state), date: date, desc: desc, category: category, type: type, amount: amount });
      note = 'Added: ' + desc + ' (' + money(amount) + ').';
    }
    rerender();
    setMsg('tx-msg', note);
  });
  var cancel = document.getElementById('tx-cancel');
  if (cancel) cancel.addEventListener('click', function () { render(); });
}

function wireFilters() {
  var q = document.getElementById('f-q');
  if (q) q.addEventListener('input', function () { txFilter.q = q.value; render(); var nq = document.getElementById('f-q'); if (nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); } });
  var t = document.getElementById('f-type');
  if (t) t.addEventListener('change', function () { txFilter.type = t.value; render(); });
  var c = document.getElementById('f-category');
  if (c) c.addEventListener('change', function () { txFilter.category = c.value; render(); });
  var m = document.getElementById('f-month');
  if (m) m.addEventListener('change', function () { txFilter.month = m.value; render(); });
}

/* ---- delegated clicks: edit/delete/save/export/reset/clear.
   Attached once; #view itself is never replaced. ---- */

function wireActionsOnce() {
  document.getElementById('view').addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    if (action === 'edit-tx') {
      var tx = state.transactions.find(function (t) { return t.id === btn.getAttribute('data-id'); });
      if (!tx) return;
      document.getElementById('tx-id').value = tx.id;
      document.getElementById('tx-date').value = tx.date;
      document.getElementById('tx-desc').value = tx.desc;
      document.getElementById('tx-category').value = tx.category;
      document.getElementById('tx-type').value = tx.type;
      document.getElementById('tx-amount').value = tx.amount;
      document.getElementById('tx-submit').textContent = 'Save changes';
      document.getElementById('tx-cancel').hidden = false;
      setMsg('tx-msg', 'Editing: ' + tx.desc + '. Change what you need, then save.');
      document.getElementById('tx-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (action === 'delete-tx') {
      var gone = state.transactions.find(function (t) { return t.id === btn.getAttribute('data-id'); });
      if (!gone) return;
      if (!window.confirm('Delete "' + gone.desc + '" (' + money(gone.amount) + ')?')) return;
      state.transactions = state.transactions.filter(function (t) { return t.id !== gone.id; });
      rerender();
      setMsg('tx-msg', 'Deleted: ' + gone.desc + '.');
    }
    if (action === 'save-budget') {
      var cat = btn.getAttribute('data-category');
      var input = document.querySelector('input[data-budget-for="' + cat + '"]');
      var val = input ? Number(input.value) : NaN;
      if (!(val >= 0)) return;
      state.budgets[cat] = val;
      rerender();
    }
    if (action === 'export') {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'alvarez-budget.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      setMsg('data-msg', 'Downloaded alvarez-budget.json with ' + state.transactions.length + ' transactions.');
    }
    if (action === 'reset') {
      if (!window.confirm('Replace everything with the sample Alvarez household?')) return;
      state = resetState();
      rerender();
      setMsg('data-msg', 'Back to the sample household.');
    }
    if (action === 'clear') {
      if (!window.confirm('Delete every transaction and budget? This cannot be undone.')) return;
      state = { transactions: [], budgets: {}, months: [], bills: [] };
      saveState(state);
      rerender();
      setMsg('data-msg', 'Everything cleared. Add your first transaction to begin.');
    }
  });
}

/* The import input is rebuilt on every render, so its listener is too. */
function wireImport() {
  var imp = document.getElementById('import-file');
  if (!imp) return;
  imp.addEventListener('change', function () {
    var file = imp.files && imp.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (!data || !Array.isArray(data.transactions) || typeof data.budgets !== 'object') throw new Error('bad file');
        state = {
          transactions: data.transactions,
          budgets: data.budgets,
          months: Array.isArray(data.months) ? data.months : [],
          bills: Array.isArray(data.bills) ? data.bills : []
        };
        rerender();
        setMsg('data-msg', 'Imported ' + state.transactions.length + ' transactions from ' + file.name + '.');
      } catch (e) {
        setMsg('data-msg', 'That file is not a budget export. Nothing was changed.');
      }
    };
    reader.readAsText(file);
  });
}

function wireView(path) {
  if (path === '/transactions') { wireTxForm(); wireFilters(); }
  if (path === '/data') { wireImport(); }
}

window.addEventListener('hashchange', render);
document.addEventListener('DOMContentLoaded', function () {
  wireActionsOnce();
  render();
});
