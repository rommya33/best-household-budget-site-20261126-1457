/* data.js — the Alvarez household's money: seed figures, storage, sums.
   One job: own the data. No DOM here, no charts here.
   November 2026 is the focus month: $6,850 in, $4,516.89 out, $2,333.11 left.
   The household: Daniel and Maya Alvarez, Sofia (11) and Leo (8), dog Milo.
   "Today" in the sample data is Friday 28 November 2026, day 28 of 30. */

'use strict';

var STORE_KEY = 'alvarez-budget-v2';
var CURRENT_MONTH = '2026-11';
var TODAY = '2026-11-28';
var DAY_OF_MONTH = 28;
var DAYS_IN_MONTH = 30;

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

/* Monthly plan: what the household means to spend, per category.
   The plan totals $4,850. Groceries and Shopping ran over it in November. */
var SEED_BUDGETS = {
  Groceries: 950, 'Dining Out': 220, Transport: 240, Housing: 1850,
  Utilities: 400, Entertainment: 150, Health: 200, Shopping: 250,
  Education: 180, Kids: 150, Pets: 160, Other: 100
};

/* Closed months, December 2025 to October 2026, for the trend chart
   and the savings-rate trend. November is computed live from the ledger. */
var SEED_MONTHS = [
  { month: '2025-12', income: 6300, spent: 5120 },
  { month: '2026-01', income: 6400, spent: 5210 },
  { month: '2026-02', income: 6350, spent: 4990 },
  { month: '2026-03', income: 6480, spent: 5120 },
  { month: '2026-04', income: 6520, spent: 5080 },
  { month: '2026-05', income: 6600, spent: 4960 },
  { month: '2026-06', income: 6400, spent: 4950 },
  { month: '2026-07', income: 6550, spent: 4720 },
  { month: '2026-08', income: 6610, spent: 5040 },
  { month: '2026-09', income: 6700, spent: 4610 },
  { month: '2026-10', income: 6120, spent: 4574.20 }
];

/* Savings goals: target, saved so far, and the monthly set-aside.
   The monthly rate is the household's own plan, not a promise. */
var SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 9000, saved: 6420, monthly: 300,
    note: 'Three months of fixed costs, for a bad month.' },
  { id: 'g2', name: 'Kitchen range', target: 1150, saved: 410, monthly: 95,
    note: 'The old range trips the breaker when the oven is on.' },
  { id: 'g3', name: 'Summer cabin week', target: 2400, saved: 880, monthly: 150,
    note: 'A week at the coast in July, booked by March.' },
  { id: 'g4', name: "Leo's new bike", target: 320, saved: 138, monthly: 40,
    note: 'Leo outgrew his bike in September.' }
];

/* The one debt: a store card, paid down $150 a month.
   The debt-free date is computed from balance, rate and payment. */
var SEED_DEBT = {
  name: 'Maple Store card', balance: 2100, apr: 0.199, payment: 150,
  note: 'The washing machine went on the store card in March.'
};

/* Net worth: what the household owns minus what it owes.
   The 12 points run December 2025 to November 2026. */
var SEED_NETWORTH = {
  assets: [
    { label: 'Checking', value: 4820 },
    { label: 'Emergency savings', value: 6420 },
    { label: 'Car — 2019 wagon', value: 8500 },
    { label: 'Retirement (401k)', value: 12400 }
  ],
  debts: [
    { label: 'Maple Store card', value: 2100 },
    { label: 'Car loan', value: 3200 }
  ],
  points: [22630, 23010, 23390, 23720, 24100, 24480, 24860, 25240, 25610, 25980, 26410, 26840]
};

/* Bills the household expects, 30 November to 22 December.
   status: 'auto' (auto-pay armed), 'due', or 'paid'. */
var SEED_BILLS = [
  { id: 'b01', label: 'Gym — family pass', due: '2026-11-30', amount: 45, status: 'due', category: 'Health' },
  { id: 'b02', label: 'December rent', due: '2026-12-01', amount: 1850, status: 'auto', category: 'Housing' },
  { id: 'b03', label: 'Internet — FiberHome', due: '2026-12-03', amount: 79, status: 'auto', category: 'Utilities' },
  { id: 'b04', label: 'Phone plan', due: '2026-12-05', amount: 96, status: 'auto', category: 'Utilities' },
  { id: 'b05', label: 'School lunches', due: '2026-12-07', amount: 65, status: 'due', category: 'Kids' },
  { id: 'b06', label: 'Soccer fees', due: '2026-12-08', amount: 45, status: 'due', category: 'Kids' },
  { id: 'b07', label: 'Electric bill', due: '2026-12-10', amount: 145, status: 'due', category: 'Utilities' },
  { id: 'b08', label: 'Car insurance', due: '2026-12-12', amount: 112, status: 'due', category: 'Transport' },
  { id: 'b09', label: 'Piano lessons', due: '2026-12-15', amount: 120, status: 'due', category: 'Education' },
  { id: 'b10', label: 'Water bill', due: '2026-12-18', amount: 68, status: 'due', category: 'Utilities' },
  { id: 'b11', label: 'Vet check, Milo', due: '2026-12-20', amount: 95, status: 'due', category: 'Pets' },
  { id: 'b12', label: 'Streaming subscription', due: '2026-12-22', amount: 15.99, status: 'auto', category: 'Entertainment' }
];

/* Recurring subscriptions, for the Bills page. */
var SEED_SUBSCRIPTIONS = [
  { label: 'Streaming subscription', amount: 15.99, cadence: 'monthly' },
  { label: 'Gym — family pass', amount: 45, cadence: 'monthly' },
  { label: 'Cloud storage', amount: 9.99, cadence: 'monthly' },
  { label: 'Music', amount: 10.99, cadence: 'monthly' }
];

/* Paydays the forecast counts on. */
var SEED_PAYDAYS = [
  { date: '2026-12-01', label: 'Salary — Daniel', amount: 3850 },
  { date: '2026-12-15', label: 'Salary — Maya', amount: 1550 },
  { date: '2026-12-25', label: 'Interest — savings account', amount: 300 }
];

/* November 2026, as it happened, 1st to 27th.
   Income $6,850.00, spending $4,516.89, left $2,333.11.
   Category totals: Housing 1850, Groceries 979.35, Utilities 385,
   Transport 199.10, Dining Out 185.35, Entertainment 73.99, Health 158.20,
   Shopping 274, Kids 110, Education 154.50, Pets 147.40. */
var SEED_TRANSACTIONS = [
  { id: 't001', date: '2026-11-01', desc: 'Salary — Daniel', category: 'Salary', type: 'income', amount: 3850 },
  { id: 't002', date: '2026-11-01', desc: 'November rent', category: 'Housing', type: 'expense', amount: 1850 },
  { id: 't003', date: '2026-11-02', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 34.20 },
  { id: 't004', date: '2026-11-02', desc: 'Weekly shop — dairy & eggs', category: 'Groceries', type: 'expense', amount: 28.15 },
  { id: 't005', date: '2026-11-02', desc: 'Weekly shop — pantry', category: 'Groceries', type: 'expense', amount: 33.85 },
  { id: 't006', date: '2026-11-02', desc: 'Weekly shop — bakery & meat', category: 'Groceries', type: 'expense', amount: 41.60 },
  { id: 't007', date: '2026-11-02', desc: 'Weekly shop — household', category: 'Groceries', type: 'expense', amount: 30.60 },
  { id: 't008', date: '2026-11-04', desc: 'Internet — FiberHome', category: 'Utilities', type: 'expense', amount: 79 },
  { id: 't009', date: '2026-11-05', desc: 'Bus pass — Daniel', category: 'Transport', type: 'expense', amount: 48 },
  { id: 't010', date: '2026-11-05', desc: 'Bus pass — Maya', category: 'Transport', type: 'expense', amount: 48 },
  { id: 't011', date: '2026-11-05', desc: 'Pizza — takeaway', category: 'Dining Out', type: 'expense', amount: 28 },
  { id: 't012', date: '2026-11-05', desc: 'Pizza — drinks', category: 'Dining Out', type: 'expense', amount: 18.50 },
  { id: 't013', date: '2026-11-06', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 31.10 },
  { id: 't014', date: '2026-11-06', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 26.40 },
  { id: 't015', date: '2026-11-06', desc: 'Weekly shop — pantry', category: 'Groceries', type: 'expense', amount: 30.60 },
  { id: 't016', date: '2026-11-06', desc: 'Weekly shop — meat', category: 'Groceries', type: 'expense', amount: 32.45 },
  { id: 't017', date: '2026-11-06', desc: 'Weekly shop — household', category: 'Groceries', type: 'expense', amount: 22.20 },
  { id: 't018', date: '2026-11-07', desc: 'Cinema tickets', category: 'Entertainment', type: 'expense', amount: 34 },
  { id: 't019', date: '2026-11-07', desc: 'Cinema snacks', category: 'Entertainment', type: 'expense', amount: 24 },
  { id: 't020', date: '2026-11-09', desc: 'Pharmacy — prescriptions', category: 'Health', type: 'expense', amount: 22.60 },
  { id: 't021', date: '2026-11-09', desc: 'Pharmacy — vitamins', category: 'Health', type: 'expense', amount: 15.60 },
  { id: 't022', date: '2026-11-10', desc: 'Winter coat — Sofia', category: 'Shopping', type: 'expense', amount: 96 },
  { id: 't023', date: '2026-11-10', desc: 'Winter coat — Leo', category: 'Shopping', type: 'expense', amount: 93 },
  { id: 't024', date: '2026-11-10', desc: 'Freelance — logo design', category: 'Freelance', type: 'income', amount: 650 },
  { id: 't025', date: '2026-11-10', desc: 'Electric — usage', category: 'Utilities', type: 'expense', amount: 86.40 },
  { id: 't026', date: '2026-11-10', desc: 'Electric — standing charge', category: 'Utilities', type: 'expense', amount: 55.20 },
  { id: 't027', date: '2026-11-11', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 33.25 },
  { id: 't028', date: '2026-11-11', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 29.80 },
  { id: 't029', date: '2026-11-11', desc: 'Weekly shop — pantry', category: 'Groceries', type: 'expense', amount: 28.40 },
  { id: 't030', date: '2026-11-11', desc: 'Weekly shop — meat', category: 'Groceries', type: 'expense', amount: 36.15 },
  { id: 't031', date: '2026-11-11', desc: 'Weekly shop — bakery', category: 'Groceries', type: 'expense', amount: 27.70 },
  { id: 't032', date: '2026-11-12', desc: 'Lunch with friends', category: 'Dining Out', type: 'expense', amount: 32.80 },
  { id: 't033', date: '2026-11-13', desc: 'Petrol', category: 'Transport', type: 'expense', amount: 32.10 },
  { id: 't034', date: '2026-11-13', desc: 'Petrol', category: 'Transport', type: 'expense', amount: 22.10 },
  { id: 't035', date: '2026-11-14', desc: 'School lunches — week 1', category: 'Kids', type: 'expense', amount: 38 },
  { id: 't036', date: '2026-11-14', desc: 'School lunches — week 2', category: 'Kids', type: 'expense', amount: 27 },
  { id: 't037', date: '2026-11-15', desc: 'Salary — Maya', category: 'Salary', type: 'income', amount: 1550 },
  { id: 't038', date: '2026-11-15', desc: 'Piano — Sofia', category: 'Education', type: 'expense', amount: 60 },
  { id: 't039', date: '2026-11-15', desc: 'Piano — Leo', category: 'Education', type: 'expense', amount: 60 },
  { id: 't040', date: '2026-11-16', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 29.90 },
  { id: 't041', date: '2026-11-16', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 24.60 },
  { id: 't042', date: '2026-11-16', desc: 'Weekly shop — pantry', category: 'Groceries', type: 'expense', amount: 19.80 },
  { id: 't043', date: '2026-11-16', desc: 'Weekly shop — meat', category: 'Groceries', type: 'expense', amount: 31.40 },
  { id: 't044', date: '2026-11-16', desc: 'Weekly shop — household', category: 'Groceries', type: 'expense', amount: 24.20 },
  { id: 't045', date: '2026-11-17', desc: 'Dentist check-up', category: 'Health', type: 'expense', amount: 120 },
  { id: 't046', date: '2026-11-18', desc: 'Thai — mains', category: 'Dining Out', type: 'expense', amount: 27.75 },
  { id: 't047', date: '2026-11-18', desc: 'Thai — starters', category: 'Dining Out', type: 'expense', amount: 14 },
  { id: 't048', date: '2026-11-19', desc: 'Vet visit, Milo', category: 'Pets', type: 'expense', amount: 95 },
  { id: 't049', date: '2026-11-20', desc: 'Water — usage', category: 'Utilities', type: 'expense', amount: 41.20 },
  { id: 't050', date: '2026-11-20', desc: 'Water — standing charge', category: 'Utilities', type: 'expense', amount: 27.20 },
  { id: 't051', date: '2026-11-21', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 36.15 },
  { id: 't052', date: '2026-11-21', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 27.40 },
  { id: 't053', date: '2026-11-21', desc: 'Weekly shop — meat', category: 'Groceries', type: 'expense', amount: 44.20 },
  { id: 't054', date: '2026-11-21', desc: 'Weekly shop — pantry', category: 'Groceries', type: 'expense', amount: 22.85 },
  { id: 't055', date: '2026-11-21', desc: 'Weekly shop — household', category: 'Groceries', type: 'expense', amount: 18 },
  { id: 't056', date: '2026-11-22', desc: 'Freelance — market stall', category: 'Freelance', type: 'income', amount: 500 },
  { id: 't057', date: '2026-11-22', desc: 'Streaming subscription', category: 'Entertainment', type: 'expense', amount: 15.99 },
  { id: 't058', date: '2026-11-23', desc: 'Running shoes', category: 'Shopping', type: 'expense', amount: 52 },
  { id: 't059', date: '2026-11-23', desc: 'Running socks', category: 'Shopping', type: 'expense', amount: 33 },
  { id: 't060', date: '2026-11-24', desc: 'Petrol', category: 'Transport', type: 'expense', amount: 48.90 },
  { id: 't061', date: '2026-11-24', desc: 'Workbooks', category: 'Education', type: 'expense', amount: 34.50 },
  { id: 't062', date: '2026-11-25', desc: 'Interest — savings account', category: 'Interest', type: 'income', amount: 300 },
  { id: 't063', date: '2026-11-25', desc: 'Soccer fees', category: 'Kids', type: 'expense', amount: 45 },
  { id: 't064', date: '2026-11-26', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 42.10 },
  { id: 't065', date: '2026-11-26', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 31.25 },
  { id: 't066', date: '2026-11-26', desc: 'Weekly shop — meat', category: 'Groceries', type: 'expense', amount: 58.40 },
  { id: 't067', date: '2026-11-26', desc: 'Weekly shop — pantry', category: 'Groceries', type: 'expense', amount: 26.50 },
  { id: 't068', date: '2026-11-26', desc: 'Weekly shop — household', category: 'Groceries', type: 'expense', amount: 18 },
  { id: 't069', date: '2026-11-26', desc: 'Thanksgiving dinner', category: 'Dining Out', type: 'expense', amount: 38.60 },
  { id: 't070', date: '2026-11-26', desc: 'Thanksgiving drinks', category: 'Dining Out', type: 'expense', amount: 25.70 },
  { id: 't071', date: '2026-11-27', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 33.15 },
  { id: 't072', date: '2026-11-27', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 25 },
  { id: 't073', date: '2026-11-27', desc: 'Phone — Daniel', category: 'Utilities', type: 'expense', amount: 54 },
  { id: 't074', date: '2026-11-27', desc: 'Phone — Maya', category: 'Utilities', type: 'expense', amount: 42 },
  { id: 't075', date: '2026-11-27', desc: 'Pet food — kibble', category: 'Pets', type: 'expense', amount: 31.20 },
  { id: 't076', date: '2026-11-27', desc: 'Pet food — treats', category: 'Pets', type: 'expense', amount: 21.20 },
  /* October 2026, for the month-to-month comparison.
     Income $6,120.00, spending $4,574.20, left $1,545.80. */
  { id: 't101', date: '2026-10-01', desc: 'Salary — Daniel', category: 'Salary', type: 'income', amount: 3850 },
  { id: 't102', date: '2026-10-01', desc: 'October rent', category: 'Housing', type: 'expense', amount: 1850 },
  { id: 't103', date: '2026-10-05', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 58.10 },
  { id: 't104', date: '2026-10-05', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 41 },
  { id: 't105', date: '2026-10-05', desc: 'Weekly shop — pantry', category: 'Groceries', type: 'expense', amount: 53 },
  { id: 't106', date: '2026-10-07', desc: 'Electric bill', category: 'Utilities', type: 'expense', amount: 128.40 },
  { id: 't107', date: '2026-10-08', desc: 'Car service', category: 'Transport', type: 'expense', amount: 320 },
  { id: 't108', date: '2026-10-09', desc: 'New tires', category: 'Transport', type: 'expense', amount: 480 },
  { id: 't109', date: '2026-10-12', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 52.85 },
  { id: 't110', date: '2026-10-12', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 38 },
  { id: 't111', date: '2026-10-12', desc: 'Weekly shop — meat', category: 'Groceries', type: 'expense', amount: 51 },
  { id: 't112', date: '2026-10-14', desc: 'Petrol', category: 'Transport', type: 'expense', amount: 51.30 },
  { id: 't113', date: '2026-10-15', desc: 'Salary — Maya', category: 'Salary', type: 'income', amount: 1550 },
  { id: 't114', date: '2026-10-16', desc: 'Piano — Sofia', category: 'Education', type: 'expense', amount: 60 },
  { id: 't115', date: '2026-10-16', desc: 'Piano — Leo', category: 'Education', type: 'expense', amount: 60 },
  { id: 't116', date: '2026-10-18', desc: 'Dinner out', category: 'Dining Out', type: 'expense', amount: 58.40 },
  { id: 't117', date: '2026-10-19', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 49.60 },
  { id: 't118', date: '2026-10-19', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 36 },
  { id: 't119', date: '2026-10-19', desc: 'Weekly shop — pantry', category: 'Groceries', type: 'expense', amount: 53 },
  { id: 't120', date: '2026-10-20', desc: 'School fees', category: 'Education', type: 'expense', amount: 210 },
  { id: 't121', date: '2026-10-21', desc: 'Freelance — poster design', category: 'Freelance', type: 'income', amount: 420 },
  { id: 't122', date: '2026-10-22', desc: 'Pharmacy', category: 'Health', type: 'expense', amount: 44.10 },
  { id: 't123', date: '2026-10-23', desc: 'Birthday gifts', category: 'Shopping', type: 'expense', amount: 95 },
  { id: 't124', date: '2026-10-24', desc: 'Cinema night', category: 'Entertainment', type: 'expense', amount: 47.50 },
  { id: 't125', date: '2026-10-25', desc: 'Dentist check-up', category: 'Health', type: 'expense', amount: 140 },
  { id: 't126', date: '2026-10-26', desc: 'Weekly shop — produce', category: 'Groceries', type: 'expense', amount: 61.20 },
  { id: 't127', date: '2026-10-26', desc: 'Weekly shop — dairy', category: 'Groceries', type: 'expense', amount: 44 },
  { id: 't128', date: '2026-10-26', desc: 'Weekly shop — meat', category: 'Groceries', type: 'expense', amount: 56 },
  { id: 't129', date: '2026-10-27', desc: 'Bus pass — Daniel', category: 'Transport', type: 'expense', amount: 48 },
  { id: 't130', date: '2026-10-27', desc: 'Bus pass — Maya', category: 'Transport', type: 'expense', amount: 48 },
  { id: 't131', date: '2026-10-28', desc: 'School lunches', category: 'Kids', type: 'expense', amount: 58 },
  { id: 't132', date: '2026-10-29', desc: 'Water bill', category: 'Utilities', type: 'expense', amount: 61.75 },
  { id: 't133', date: '2026-10-30', desc: 'Interest — savings account', category: 'Interest', type: 'income', amount: 300 },
  { id: 't134', date: '2026-10-30', desc: 'Vet visit, Milo', category: 'Pets', type: 'expense', amount: 88 },
  { id: 't135', date: '2026-10-31', desc: 'Halloween costumes', category: 'Shopping', type: 'expense', amount: 132 }
];

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map(function (t) { return Object.assign({}, t); }),
    budgets: Object.assign({}, SEED_BUDGETS),
    months: SEED_MONTHS.map(function (m) { return Object.assign({}, m); }),
    bills: SEED_BILLS.map(function (b) { return Object.assign({}, b); }),
    goals: SEED_GOALS.map(function (g) { return Object.assign({}, g); }),
    debt: Object.assign({}, SEED_DEBT),
    envelopes: null /* built from budgets + goals + debt on first use */
  };
}

function uid() {
  return 't' + Date.now().toString(36) + Math.floor(Math.random() * 1000000).toString(36);
}

function loadState() {
  try {
    var raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    var parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) return seedState();
    if (!Array.isArray(parsed.bills)) parsed.bills = SEED_BILLS.map(function (b) { return Object.assign({}, b); });
    if (!Array.isArray(parsed.goals)) parsed.goals = SEED_GOALS.map(function (g) { return Object.assign({}, g); });
    if (!parsed.debt) parsed.debt = Object.assign({}, SEED_DEBT);
    if (!Array.isArray(parsed.months)) parsed.months = SEED_MONTHS.map(function (m) { return Object.assign({}, m); });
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

function fullDate(dateStr) {
  var parts = dateStr.split('-');
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
}

function nextId(state) {
  var max = 0;
  state.transactions.forEach(function (t) {
    var n = parseInt(t.id.replace(/\D/g, ''), 10);
    if (!isNaN(n) && n > max) max = n;
  });
  return 't' + String(max + 1).padStart(3, '0');
}

/* ---- envelopes: zero-based. Every dollar of income gets a job.
   Category envelopes carry the monthly budgets; goal envelopes carry the
   monthly set-asides; the debt envelope carries the card payment; the
   buffer envelope holds whatever is left, so the plan always balances. ---- */

function envelopePlan(state) {
  var sum = monthSummary(state, CURRENT_MONTH);
  var list = [];
  var total = 0;
  Object.keys(state.budgets).forEach(function (cat) {
    var spent = spendByCategory(state, CURRENT_MONTH)[cat] || 0;
    var assigned = state.budgets[cat] || 0;
    list.push({ kind: 'spending', name: cat, assigned: assigned, spent: spent,
      left: assigned - spent, color: CATEGORIES[cat].color });
    total += assigned;
  });
  (state.goals || []).forEach(function (g) {
    list.push({ kind: 'goal', name: g.name, assigned: g.monthly, spent: 0,
      left: g.monthly, color: '#2F7D5B', goalId: g.id });
    total += g.monthly;
  });
  var debt = state.debt || SEED_DEBT;
  list.push({ kind: 'debt', name: debt.name + ' payment', assigned: debt.payment,
    spent: 0, left: debt.payment, color: '#B3402A' });
  total += debt.payment;
  var buffer = Math.max(0, sum.income - total);
  list.push({ kind: 'buffer', name: 'Next month buffer', assigned: buffer,
    spent: 0, left: buffer, color: '#6B7268' });
  total += buffer;
  return { envelopes: list, assigned: total, income: sum.income,
    unassigned: Math.max(0, sum.income - total) };
}

/* Move money between two envelopes. Amounts are the monthly assignments;
   the move is stored on the state so it survives a reload. */
function moveEnvelope(state, fromName, toName, amount) {
  if (!state.envelopeMoves) state.envelopeMoves = {};
  if (amount <= 0 || fromName === toName) return false;
  state.envelopeMoves[fromName] = (state.envelopeMoves[fromName] || 0) - amount;
  state.envelopeMoves[toName] = (state.envelopeMoves[toName] || 0) + amount;
  return true;
}

function envelopeAssigned(state, env) {
  var moves = state.envelopeMoves || {};
  return env.assigned + (moves[env.name] || 0);
}

/* ---- safe to spend: what is left after the jobs are done. ---- */

function safeToSpend(state) {
  var sum = monthSummary(state, CURRENT_MONTH);
  var goalsMonthly = (state.goals || []).reduce(function (a, g) { return a + g.monthly; }, 0);
  var debt = state.debt || SEED_DEBT;
  var billsBeforePayday = (state.bills || []).filter(function (b) {
    return b.status !== 'paid' && b.due < '2026-12-01';
  }).reduce(function (a, b) { return a + b.amount; }, 0);
  var safe = sum.left - goalsMonthly - debt.payment - billsBeforePayday;
  var daysToPayday = 3; /* Nov 28 to Dec 1 */
  return { left: sum.left, goalsMonthly: goalsMonthly, debtPayment: debt.payment,
    billsBeforePayday: billsBeforePayday, safe: safe,
    perDay: daysToPayday > 0 ? safe / daysToPayday : safe,
    daysToPayday: daysToPayday, paydayLabel: 'Dec 1 — Daniel, $3,850' };
}

/* ---- spending pace: day 28 of 30, and where the month lands. ---- */

function spendingPace(state) {
  var sum = monthSummary(state, CURRENT_MONTH);
  var plan = Object.keys(state.budgets).reduce(function (a, k) { return a + state.budgets[k]; }, 0);
  var daysElapsed = 27; /* transactions run to Nov 27 */
  var dailyAvg = daysElapsed > 0 ? sum.spent / daysElapsed : 0;
  var daysLeft = DAYS_IN_MONTH - daysElapsed;
  var projected = sum.spent + dailyAvg * daysLeft;
  return { day: DAY_OF_MONTH, daysInMonth: DAYS_IN_MONTH, spent: sum.spent,
    plan: plan, pctOfPlan: plan > 0 ? Math.round(100 * sum.spent / plan) : 0,
    monthPct: Math.round(100 * DAY_OF_MONTH / DAYS_IN_MONTH),
    dailyAvg: dailyAvg, daysLeft: daysLeft, projected: projected,
    overPlan: projected - plan };
}

/* ---- 50 / 30 / 20 split of income. ---- */

function fiftyThirtyTwenty(state) {
  var sum = monthSummary(state, CURRENT_MONTH);
  var byCat = spendByCategory(state, CURRENT_MONTH);
  var needsCats = ['Housing', 'Utilities', 'Groceries', 'Transport', 'Health', 'Kids', 'Education'];
  var wantsCats = ['Dining Out', 'Entertainment', 'Shopping', 'Pets', 'Other'];
  var needs = needsCats.reduce(function (a, c) { return a + (byCat[c] || 0); }, 0);
  var wants = wantsCats.reduce(function (a, c) { return a + (byCat[c] || 0); }, 0);
  var saved = sum.left;
  var income = sum.income || 1;
  return { needs: needs, wants: wants, saved: saved,
    needsPct: Math.round(100 * needs / income),
    wantsPct: Math.round(100 * wants / income),
    savedPct: Math.round(100 * saved / income) };
}

/* ---- savings goals: months to go from the monthly set-aside. ---- */

function goalEta(goal) {
  var remaining = Math.max(0, goal.target - goal.saved);
  if (remaining <= 0) return { months: 0, done: true, label: 'Funded' };
  var months = Math.ceil(remaining / goal.monthly);
  var names = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  /* "Today" is November 2026; count forward. */
  var idx = (10 + months) % 12; /* 10 = November (0-based) */
  var year = 2026 + Math.floor((10 + months) / 12);
  return { months: months, done: false, label: names[idx] + ' ' + year };
}

/* ---- debt payoff: months to zero and interest paid, by simulation. ---- */

function debtSchedule(debt) {
  var r = debt.apr / 12;
  var balance = debt.balance;
  var months = 0;
  var interest = 0;
  var guard = 0;
  while (balance > 0 && guard < 600) {
    var thisInterest = balance * r;
    interest += thisInterest;
    balance = balance + thisInterest - debt.payment;
    months += 1;
    guard += 1;
    if (balance < 0) balance = 0;
  }
  var names = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  var idx = (10 + months) % 12;
  var year = 2026 + Math.floor((10 + months) / 12);
  return { months: months, interest: interest, freeLabel: names[idx] + ' ' + year,
    totalPaid: debt.balance + interest };
}

/* ---- net worth: assets minus debts, and the 12-month trend. ---- */

function netWorth() {
  var assets = SEED_NETWORTH.assets.reduce(function (a, x) { return a + x.value; }, 0);
  var debts = SEED_NETWORTH.debts.reduce(function (a, x) { return a + x.value; }, 0);
  var now = assets - debts;
  var yearAgo = SEED_NETWORTH.points[0];
  return { assets: assets, debts: debts, now: now,
    change: now - yearAgo,
    changePct: yearAgo > 0 ? Math.round(100 * (now - yearAgo) / yearAgo) : 0,
    points: SEED_NETWORTH.points };
}

/* ---- December forecast: paydays and bills, in order, from the
   cash left at the end of November. Everyday spending is estimated
   from November's daily average. ---- */

function decemberForecast(state) {
  var sum = monthSummary(state, CURRENT_MONTH);
  /* Everyday spending: November's daily average excluding rent and
     utility bills, which December counts as bills of their own. */
  var byCat = spendByCategory(state, CURRENT_MONTH);
  var everydayDaily = (sum.spent - (byCat.Housing || 0) - (byCat.Utilities || 0)) / 27;
  var everyday = Math.round(everydayDaily * 31);
  var events = [];
  (SEED_PAYDAYS).forEach(function (p) {
    events.push({ date: p.date, label: p.label, amount: p.amount });
  });
  (state.bills || []).forEach(function (b) {
    if (b.status !== 'paid') events.push({ date: b.due, label: b.label, amount: -b.amount });
  });
  events.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  /* Running balance in date order, from the cash left at end of November. */
  var balance = sum.left;
  var low = balance, lowLabel = 'Nov 28 — today';
  events.forEach(function (e) {
    balance = Math.round((balance + e.amount) * 100) / 100;
    e.balance = balance;
    if (balance < low) { low = balance; lowLabel = fullDate(e.date); }
  });
  var endBalance = Math.round((balance - everyday) * 100) / 100;
  return { opening: sum.left, events: events, low: low, lowLabel: lowLabel,
    everydayEstimate: everyday, everydayDaily: everydayDaily, endBalance: endBalance,
    decemberIncome: SEED_PAYDAYS.reduce(function (a, p) { return a + p.amount; }, 0),
    decemberBills: (state.bills || []).filter(function (b) { return b.status !== 'paid'; })
      .reduce(function (a, b) { return a + b.amount; }, 0) };
}

/* ---- bills due in the next N days, unpaid. ---- */

function billsDueWithin(state, days) {
  var from = TODAY, to = '2026-12-12';
  return (state.bills || []).filter(function (b) {
    return b.status !== 'paid' && b.due >= from && b.due <= to;
  }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
}

function billsTotal(list) {
  return list.reduce(function (a, b) { return a + b.amount; }, 0);
}
