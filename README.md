# The Alvarez Household Budget — v2

[![Household Budget](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/rommya33/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/rommya33/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for the Alvarez family — Daniel &amp; Maya, Sofia (11), Leo (8), and Milo the dog, in Portland, Oregon. November 2026: **$6,850 in, $4,516.89 out, $2,333.11 set aside.**

## What is new in v2

Our v1 entry ranked 1,580 of 7,111. V2 is a rebuild around what the top of the leaderboard does and what a household actually needs:

- **A dense dashboard that fits one 1280×720 viewport** — no scrolling to see the whole month: safe-to-spend hero, four key figures, bill radar, spending pace, the 50/30/20 split, where the money went, savings goals, latest entries, and the twelve-month chart.
- **Safe to spend: $1,553.11 — $518 a day, 3 days to payday.** The hero number is what is left after the goals, the card payment, and the bills due before payday are taken out — not the raw balance.
- **Envelopes** — zero-based budgeting. November's income is assigned to the last dollar ($0 left to assign). Move money between envelopes; cover an over envelope from the buffer.
- **Bills &amp; recurring** — 12 dated bills with auto-pay status, a next-14-days radar ($2,437), and subscriptions. Mark a bill paid and it lands in the ledger.
- **Goals &amp; debt** — four named savings goals with a month each one lands, and a debt payoff planner: the Maple Store card is debt-free in April 2028.
- **Plan ahead** — December mapped day by day, with its low point ($2,288.11 on Nov 30, the day before payday) and the month-end balance.
- **Twelve months of data** — 111 transactions (76 in November, 35 in October) plus closed monthly totals back to December 2025, and a net worth of $26,840, up $4,210 in a year.
- **Phone navigation fixed** — v1 cut "Reports" to "Repo…" and hid "My data" on small screens. On a phone the nav is now a three-column grid where every link is visible.

## Pages

Dashboard · Transactions · Budgets · Envelopes · Bills · Goals &amp; debt · Plan ahead · Reports · My data.

Every page works: add, edit and delete transactions, filter and search, change budgets, move money between envelopes, pay bills, add to goals, export and import your data. Everything is stored in the browser's local storage — no account, no network, no cookies.

## How it is built

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` into the output directory and writes `dossier.json`. The site itself is plain HTML, CSS and JavaScript with canvas charts — no libraries, no network calls. The build is deterministic: two runs produce byte-identical output.

```
main.ts          entry point — builds /output/app, /output/screenshots, /output/dossier.json
app/index.html   shell: masthead, nav, footer
app/css/style.css  the ledger look: cream paper, forest green, serif numbers
app/js/data.js   the household: 111 transactions, budgets, bills, goals, debt, 12 months
app/js/charts.js canvas charts: donut, month bars, pace, 50/30/20, sparkline, waterfall
app/js/views.js  Dashboard, Transactions, Budgets, Reports, My data
app/js/views-tools.js  Envelopes, Bills, Goals & debt, Plan ahead
app/js/app.js    routing, state, and every button and form
vendor/makefun-frontend.ts  dossier builder (from the bounty kit)
screenshots/    four Playwright screenshots of the finished site
```

## The household

The Alvarez family is made up, with realistic figures, so every page has real numbers to work with. Clear everything on the My data page and the site follows your money instead.

## License

MIT — see [LICENSE](LICENSE).
