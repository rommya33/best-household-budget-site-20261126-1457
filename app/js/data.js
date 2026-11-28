/* data.js — the Alvarez household's money: seed figures, storage, sums.
   One job: own the data. No DOM here, no charts here. */

'use strict';

var STORE_KEY = 'alvarez-budget-v1';
var CURRENT_MONTH = '2026-11';

/* Categories: every expense and income kind the household uses.
   color drives the charts and the dots; letter is the small mark. */
var CATEGORIES = {
  Groceries:   { kind: 'expense', color: '#2F7D5B', letter: 'G' },
  'Dining Out': { kind: 'expense', color: '#C98A1B', letter: 'D' },
  Transport:   { kind: 'expense', color: '#4A7FA5', letter: 'T' },
  Housing:     { kind: 'expense', color: '#14332B', letter: 'H' },
  Utilities:   { kind: 'expense', color: '#7A6AA5', letter: 'U' },
  Entertainment: { kind: 'expense', color: '#C25E7A', letter: 'E' },
  Health:      { kind: 'expense', color: '#3E8E8A', letter: 'M' },
  Shopping:    { kind: 'expense', color: '#B3402A', letter: 'S' },
  Education:   { kind: 'expense', color: '#8A6D3B', letter: 'B' },
  Kids:        { kind: 'expense', color: '#5B8C5A', letter: 'K' },
  Pets:        { kind: 'expense', color: '#A5682A', letter: 'P' },
  Other:       { kind: 'expense', color: '#6B7268', letter: 'O' },
  Salary:      { kind: 'income', color: '#2F7D5B', letter: '$' },
  Freelance:   { kind: 'income', color: '#4A7FA5', letter: '$' },
  Interest:    { kind: 'income', color: '#C98A1B', letter: '$' }
};

var EXPENSE_CATEGORIES = Object.keys(CATEGORIES).filter(function (c) {
  return CATEGORIES[c].kind === 'expense';
});
var INCOME_CATEGORIES = Object.keys(CATEGORIES).filter(function (c) {
  return CATEGORIES[c].kind === 'income';
});

/* Monthly plan: what the household means to spend, per category. */
var SEED_BUDGETS = {
  Groceries: 950, 'Dining Out': 220, Transport: 240, Housing: 1850,
  Utilities: 400, Entertainment: 150, Health: 200, Shopping: 250,
  Education: 180, Kids: 150, Pets: 160, Other: 100
};

/* Closed months, for the trend chart. November is computed live. */
var SEED_MONTHS = [
  { month: '2026-06', income: 6400, spent: 4950 },
  { month: '2026-07', income: 6550, spent: 4720 },
  { month: '2026-08', income: 6610, spent: 5040 },
  { month: '2026-09', income: 6700, spent: 4610 },
  { month: '2026-10', income: 6720, spent: 4388 }
];

/* November 2026, as it happened, 1st to 27th. */
var SEED_TRANSACTIONS = [
  { id: 't001', date: '2026-11-01', desc: 'Salary — Daniel', category: 'Salary', type: 'income', amount: 3850 },
  { id: 't002', date: '2026-11-01', desc: 'November rent', category: 'Housing', type: 'expense', amount: 1850 },
  { id: 't003', date: '2026-11-02', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 168.40 },
  { id: 't004', date: '2026-11-03', desc: 'Internet bill', category: 'Utilities', type: 'expense', amount: 79 },
  { id: 't005', date: '2026-11-04', desc: 'Bus passes, both', category: 'Transport', type: 'expense', amount: 96 },
  { id: 't006', date: '2026-11-05', desc: 'Pizza night', category: 'Dining Out', type: 'expense', amount: 46.50 },
  { id: 't007', date: '2026-11-06', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 142.75 },
  { id: 't008', date: '2026-11-07', desc: 'Cinema, family of four', category: 'Entertainment', type: 'expense', amount: 58 },
  { id: 't009', date: '2026-11-08', desc: 'Pharmacy', category: 'Health', type: 'expense', amount: 38.20 },
  { id: 't010', date: '2026-11-09', desc: 'Winter coats for the kids', category: 'Shopping', type: 'expense', amount: 189 },
  { id: 't011', date: '2026-11-10', desc: 'Freelance — logo design', category: 'Freelance', type: 'income', amount: 650 },
  { id: 't012', date: '2026-11-10', desc: 'Electric bill', category: 'Utilities', type: 'expense', amount: 141.60 },
  { id: 't013', date: '2026-11-11', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 155.30 },
  { id: 't014', date: '2026-11-12', desc: 'Lunch with friends', category: 'Dining Out', type: 'expense', amount: 32.80 },
  { id: 't015', date: '2026-11-13', desc: 'Petrol', category: 'Transport', type: 'expense', amount: 54.20 },
  { id: 't016', date: '2026-11-14', desc: 'School lunches', category: 'Kids', type: 'expense', amount: 65 },
  { id: 't017', date: '2026-11-15', desc: 'Salary — Maya', category: 'Salary', type: 'income', amount: 1550 },
  { id: 't018', date: '2026-11-15', desc: 'Piano lessons', category: 'Education', type: 'expense', amount: 120 },
  { id: 't019', date: '2026-11-16', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 129.90 },
  { id: 't020', date: '2026-11-17', desc: 'Dentist check-up', category: 'Health', type: 'expense', amount: 120 },
  { id: 't021', date: '2026-11-18', desc: 'Takeaway Thai', category: 'Dining Out', type: 'expense', amount: 41.75 },
  { id: 't022', date: '2026-11-19', desc: 'Vet visit, Milo', category: 'Pets', type: 'expense', amount: 95 },
  { id: 't023', date: '2026-11-20', desc: 'Water bill', category: 'Utilities', type: 'expense', amount: 68.40 },
  { id: 't024', date: '2026-11-21', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 148.60 },
  { id: 't025', date: '2026-11-22', desc: 'Freelance — market stall', category: 'Freelance', type: 'income', amount: 500 },
  { id: 't026', date: '2026-11-22', desc: 'Streaming subscription', category: 'Entertainment', type: 'expense', amount: 15.99 },
  { id: 't027', date: '2026-11-23', desc: 'Running shoes', category: 'Shopping', type: 'expense', amount: 85 },
  { id: 't028', date: '2026-11-24', desc: 'Petrol', category: 'Transport', type: 'expense', amount: 48.90 },
  { id: 't029', date: '2026-11-24', desc: 'Workbooks', category: 'Education', type: 'expense', amount: 34.50 },
  { id: 't030', date: '2026-11-25', desc: 'Interest — savings account', category: 'Interest', type: 'income', amount: 300 },
  { id: 't031', date: '2026-11-25', desc: 'Soccer fees', category: 'Kids', type: 'expense', amount: 45 },
  { id: 't032', date: '2026-11-26', desc: 'Thanksgiving shop', category: 'Groceries', type: 'expense', amount: 176.25 },
  { id: 't033', date: '2026-11-26', desc: 'Thanksgiving dinner out', category: 'Dining Out', type: 'expense', amount: 64.30 },
  { id: 't034', date: '2026-11-27', desc: 'Pet food', category: 'Pets', type: 'expense', amount: 52.40 },
  { id: 't035', date: '2026-11-27', desc: 'Phone plan', category: 'Utilities', type: 'expense', amount: 96 },
  { id: 't036', date: '2026-11-27', desc: 'Top-up shop', category: 'Groceries', type: 'expense', amount: 58.15 },
  /* October, for the month-to-month comparison. */
  { id: 't101', date: '2026-10-01', desc: 'Salary — Daniel', category: 'Salary', type: 'income', amount: 3850 },
  { id: 't102', date: '2026-10-01', desc: 'October rent', category: 'Housing', type: 'expense', amount: 1850 },
  { id: 't103', date: '2026-10-05', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 152.10 },
  { id: 't104', date: '2026-10-07', desc: 'Electric bill', category: 'Utilities', type: 'expense', amount: 128.40 },
  { id: 't105', date: '2026-10-12', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 141.85 },
  { id: 't106', date: '2026-10-14', desc: 'Petrol', category: 'Transport', type: 'expense', amount: 51.30 },
  { id: 't107', date: '2026-10-15', desc: 'Salary — Maya', category: 'Salary', type: 'income', amount: 1550 },
  { id: 't108', date: '2026-10-16', desc: 'Piano lessons', category: 'Education', type: 'expense', amount: 120 },
  { id: 't109', date: '2026-10-18', desc: 'Dinner out', category: 'Dining Out', type: 'expense', amount: 58.40 },
  { id: 't110', date: '2026-10-19', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 138.60 },
  { id: 't111', date: '2026-10-21', desc: 'Freelance — poster design', category: 'Freelance', type: 'income', amount: 420 },
  { id: 't112', date: '2026-10-22', desc: 'Pharmacy', category: 'Health', type: 'expense', amount: 44.10 },
  { id: 't113', date: '2026-10-24', desc: 'Cinema night', category: 'Entertainment', type: 'expense', amount: 47.50 },
  { id: 't114', date: '2026-10-26', desc: 'Weekly shop, Green Mart', category: 'Groceries', type: 'expense', amount: 161.20 },
  { id: 't115', date: '2026-10-27', desc: 'Bus passes, both', category: 'Transport', type: 'expense', amount: 96 },
  { id: 't116', date: '2026-10-28', desc: 'School lunches', category: 'Kids', type: 'expense', amount: 58 },
  { id: 't117', date: '2026-10-29', desc: 'Water bill', category: 'Utilities', type: 'expense', amount: 61.75 },
  { id: 't118', date: '2026-10-30', desc: 'Interest — savings account', category: 'Interest', type: 'income', amount: 300 },
  { id: 't119', date: '2026-10-30', desc: 'Vet visit, Milo', category: 'Pets', type: 'expense', amount: 88 },
  { id: 't120', date: '2026-10-31', desc: 'Halloween costumes', category: 'Shopping', type: 'expense', amount: 132 }
];

/* Bills the household expects before the month ends. */
var SEED_BILLS = [
  { label: 'Internet bill', due: 'Dec 3', amount: 79 },
  { label: 'Electric bill', due: 'Dec 10', amount: 145 },
  { label: 'December rent', due: 'Dec 1', amount: 1850 },
  { label: 'Piano lessons', due: 'Dec 15', amount: 120 }
];

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map(function (t) { return Object.assign({}, t); }),
    budgets: Object.assign({}, SEED_BUDGETS),
    months: SEED_MONTHS.map(function (m) { return Object.assign({}, m); }),
    bills: SEED_BILLS.map(function (b) { return Object.assign({}, b); })
  };
}

function loadState() {
  try {
    var raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    var parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) return seedState();
    return parsed;
  } catch (e) {
    return seedState();
  }
}

function saveState(state) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    return false;
  }
}

function resetState() {
  var fresh = seedState();
  saveState(fresh);
  return fresh;
}

function storageBytes() {
  try {
    var raw = window.localStorage.getItem(STORE_KEY) || '';
    return new Blob([raw]).size;
  } catch (e) {
    return 0;
  }
}

/* ---- sums, all pure functions of a state ---- */

function monthOf(dateStr) { return dateStr.slice(0, 7); }

function txForMonth(state, month) {
  return state.transactions.filter(function (t) { return monthOf(t.date) === month; });
}

function sumWhere(list, type) {
  return list.reduce(function (acc, t) {
    return acc + (t.type === type ? t.amount : 0);
  }, 0);
}

function monthSummary(state, month) {
  var list = txForMonth(state, month);
  var income = sumWhere(list, 'income');
  var spent = sumWhere(list, 'expense');
  return { income: income, spent: spent, left: income - spent,
    savedPct: income > 0 ? Math.round(100 * (income - spent) / income) : 0 };
}

function spendByCategory(state, month) {
  var out = {};
  txForMonth(state, month).forEach(function (t) {
    if (t.type !== 'expense') return;
    out[t.category] = (out[t.category] || 0) + t.amount;
  });
  return out;
}

function budgetStatus(state, month) {
  var spent = spendByCategory(state, month);
  return EXPENSE_CATEGORIES.map(function (cat) {
    var budget = state.budgets[cat] || 0;
    var used = spent[cat] || 0;
    return { category: cat, budget: budget, used: used,
      left: budget - used, over: used > budget,
      pct: budget > 0 ? Math.round(100 * used / budget) : 0 };
  }).sort(function (a, b) { return b.used - a.used; });
}

function trendMonths(state) {
  var nov = monthSummary(state, CURRENT_MONTH);
  var rows = state.months.map(function (m) { return { month: m.month, income: m.income, spent: m.spent }; });
  rows.push({ month: CURRENT_MONTH, income: nov.income, spent: nov.spent });
  return rows;
}

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function monthName(month) {
  var parts = month.split('-');
  var names = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return names[Number(parts[1]) - 1] + ' ' + parts[0];
}

function shortMonth(month) {
  var parts = month.split('-');
  var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return names[Number(parts[1]) - 1];
}

function nextId(state) {
  var max = 0;
  state.transactions.forEach(function (t) {
    var n = parseInt(t.id.replace(/\D/g, ''), 10);
    if (!isNaN(n) && n > max) max = n;
  });
  return 't' + String(max + 1).padStart(3, '0');
}
