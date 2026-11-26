# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/afox63375-maker/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/afox63375-maker/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

SakuKeluarga — a household budget site for a fictional Indonesian family (Keluarga Wijaya, Bandung). It runs entirely offline from static files: open `app/index.html` in a desktop browser or on a phone and everything works, no network request.

## What it does

Seven sections, each reached by a link in the top navigation:

- **Beranda** — monthly summary: income, spending, surplus and savings rate, a spending donut, the biggest budget envelopes, a 12-month income-vs-spending trend, the next bill due, and savings-goal progress.
- **Transaksi** — every income and expense line for the month, with category filters, income/expense filter, four sort orders, and a form that adds a transaction and updates the totals live.
- **Anggaran** — the envelope method: a monthly limit per category with a progress bar and remaining amount; edit any limit and the figures update at once.
- **Tabungan** — four savings goals with progress bars and contribution buttons (+Rp 100 rb / 250 rb / 500 rb) that move the totals live.
- **Tagihan** — upcoming bills with due dates and a "Tandai lunas" button that moves a bill to the paid history.
- **Laporan** — three tabs: spending per category, the 12-month trend table, and the five biggest expenses, plus concrete advice for next month.
- **Panduan** — the envelope method, the 50/30/20 rule applied to this household's real numbers, and how to use the site.

## The numbers

November 2026 (the default month; September and October are available in the month picker): income Rp 15.175.000, spending Rp 11.520.000, surplus Rp 3.655.000 (24%). Every total is computed from the same transaction rows in `app/data.js`, so the tables, envelopes and charts always agree. Charts are hand-written SVG in `app/charts.js` — no libraries, no external assets, system fonts only.

## Design

Original identity: warm paper background, deep green headers, gold accent, serif display type with a system sans for body text. The KPI grid collapses to two columns on tablets and one on phones; the navigation scrolls horizontally on narrow screens. All charts are the site's own SVG code — line, horizontal bars, vertical bars and donut — drawn from the same data the tables show.

## Files

- `main.ts` — the hand-in program (Node 22).
- `vendor/makefun-frontend.ts` — the kit's library, unchanged.
- `app/index.html`, `app/style.css`, `app/data.js`, `app/charts.js`, `app/main.js` — the site.
- `screenshots/` — real renders of the site running (desktop + phone).
- `LICENSE` — MIT.

## Run it

Serve `app/` with any static server and open `index.html`, or open the file directly:

```sh
cd app && python3 -m http.server 8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1hh4a8y6&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
