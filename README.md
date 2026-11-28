# Alvarez Household Budget

[![Household Budget](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/rommya33/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/rommya33/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for the Alvarez family — November 2026. Every dollar has a job: see what came in, what went out, what is left, and which categories ran over their plan. It runs offline from its own static files, on a desktop and on a phone, and every control does what it says.

## What it does

- **Dashboard** — money left this month, money in and out, the plan vs. what was spent, a donut of spending by category, a six-month income-vs-spending chart, budget alerts, bills coming up, and recent transactions.
- **Transactions** — add, edit, and delete income and spending; search by description or category; filter by type, category, and month.
- **Budgets** — a monthly budget per category with a progress bar that turns amber at 85% and red over 100%; change any budget in place.
- **Reports** — November vs. October by category with the change in percent, the five biggest single costs, and plain-language insights.
- **My data** — export everything as JSON, import a previous export, reset to the sample household, or clear everything. All data lives in the browser's local storage; nothing is sent anywhere.

## The household

The Alvarez family is made up, with realistic figures: about $6,850 of income in November 2026, about $4,517 of spending, and two categories over budget (Groceries, $29 over; Shopping, $24 over). Replace it with your own household from the My data page.

## How it is built

- `app/index.html` — the shell and navigation
- `app/css/style.css` — the ledger look: ruled paper, pine ink, amber for what is left, red ink for overruns
- `app/js/data.js` — seed figures, storage, and sums
- `app/js/charts.js` — canvas donut and bar charts, no libraries
- `app/js/views.js` — one render function per page
- `app/js/app.js` — routing and wiring
- `main.ts` — copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-frontend.ts`

Serve `app/` with any static server and open `index.html`. No build step, no network requests.
