# Changelog

Every update to Quantvero Portfolio, newest first. The live demo always runs the latest version: https://quantvero.github.io/portfolio-demo/

Versions follow MAJOR.MINOR.PATCH: a new feature raises MINOR, fixes and improvements raise PATCH.

## [1.20.1] - 2027-01-01

### Changed

- Holdings and Today: each asset class wears the same colour as on Year by year.
- Improvements to screens and layout.

### Fixed

- Year by year: a private fund still valued at cost is no longer compared with a benchmark, so multi-year totals agree with their years.
- Year by year: the table header no longer covers the first row on wide screens.

## [1.20.0] - 2027-01-01

### Added

- Year by year: each year's gain in rupees and per cent against the benchmark, by asset class, entity and holding, with a card on the overview

### Changed

- Improvements to command line tools, price and NAV updates, returns and XIRR, screens and layout and the public demo.

### Fixed

- Overview: a past period's breakdown now adds up to its own closing value, and the asset class filter matches the allocation class
- Prices: calendar year-end closes and sold funds' price history are now fetched

## [1.19.1] - 2027-01-01

### Changed

- Improvements to screens and layout.

### Fixed

- Net worth history no longer says every listed share is held at cost on a past date.

## [1.19.0] - 2027-01-01

### Added

- Allocation: open an asset class to see its sub-categories and holdings, add or rename sub-categories, and count a holding as a sub-category.
- Allocation: each row shows an inline bar against its target, and a preview panel lists its holdings; sub-categories can have targets; the chart and projections have their own panels.
- Allocation: add a sub-category straight from an open asset class in the table.
- Look-through: an Active vs passive tab compares Indian equity in active and passive funds with a family target, showing the drift and the amount to move.
- Reports: crypto has a tax section of its own
- A banner shows when a portfolio or Liquid only filter is on
- Advisory fee: an advised-from date per holding and a check badge on billing gaps
- Health flags closed holdings with money left and mismatched classes
- Alternates: each fund shows the date of its latest uploaded statement and when it was uploaded
- Advisors: an after-fees XIRR column, compared with each holding benchmark by default
- Allocation: each market-cap row opens the holdings and stocks behind it, with the steps from Indian equity to the split shown under the table
- Market-cap breakup: the entity filter also works on By stock, listing each entity's own stocks.
- Overview: the growth chart has 1Y, 3Y, 5Y and All ranges, follows the Period, and compares with Nifty 50 or Nifty 500.

### Changed

- Equity exposure: clearer column names in a stock's drill-down, a line saying how many holdings it comes through, and separate market cap and held-via filters.
- NSE's holiday list for the coming year added: SGB payouts due on an NSE holiday are recorded on the next working day.
- Look-through: Summary, Overlap, Fund houses and Managers tabs with column charts; fund portfolios and refresh buttons moved to a Back office Data and sources page.
- Tax: a fund's tax class follows its category and portfolio, and can be set by hand
- Tax: each portfolio is worked out on its own, with surcharge and cess
- Liquid only leaves out every illiquid holding
- Transactions: the ledger is paged and the add forms sit in a drawer
- Old pages redirect to their newer versions
- Exposure: the stock view shows each stock as a share of Indian equity, with the remainder as its own slice so it adds up to 100%
- Exposure: the sector and market-cap views are a share of Indian equity too, the same base as the stock view
- Exposure: market-cap groups read Large cap, Mid cap and Small cap
- Net worth history opens the full rebuilt growth series
- A listed share with a full price history is valued on a past date, and an ETF uses the exchange close when its NAV is stale.
- Improvements to allocation and your own asset classes, benchmark comparisons, command line tools, data feeds, data hygiene, holdings and valuation, look-through, net worth history, price and NAV updates, reading AIF and PMS statements, reading CAS statements, recording transactions, redemptions, reports, returns and XIRR, screens and layout, sign-in and security, spreadsheet import, storage, tax and capital gains, the public demo, versus benchmark and what-if scenario.
- Internal improvements.

### Fixed

- Allocation: the holdings preview panel now shows its contents in browsers that run an ad blocker.
- Class totals agree across the overview, allocation and exposure pages
- Index comparison chart uses a time-weighted index
- Net worth history is rebuilt from transactions, with estimates marked
- Pension imports book switches and charges as such
- Tax: locked pension and tax-saver units are no longer suggested for harvesting
- Advisor, custodian and fund manager names use one spelling
- Price feeds: one failing index no longer stops the others
- Statement imports no longer store account references in transaction notes
- Tax: a holding with nothing that identifies it shows its tax class as not known, and sold ones can be classed too
- Performance: a holding with no price on a period boundary is valued at its last earlier price and marked as estimated
- Totals: the XIRR report, the cash count and the day change use one allocation class and one calculation on every page
- Look-through and Allocation now work from one live calculation, so both show the same market-cap split
- Look-through: holdings counted as Indian equity are always included, and a fund without its own portfolio uses the same scheme's portfolio when one is loaded
- Market-cap breakup: every column of the side panel fits on a narrower window.
- Look-through: gold has its own line, new listings can be given a market cap, fund-of-funds are read through, and rows open a side panel.
- A year still running shows the return so far, and each year marks the estimated share at its year end.
- Net worth history uses the last earlier price when a close is stale, the same way a period does.

### Security

- The allocation feed and developer tools stay off unless switched on

## [1.18.2] - 2026-12-18

### Changed

- Improvements to screens and layout and storage.

### Fixed

- RBI Floating Rate Savings Bond: TDS by payout date (7.5% from 14 May 2020 to 31 Mar 2021, else 10%); a TDS edited on a payout is kept. New setting on the bond page: whether the first payout counts the purchase day. At maturity the last interest and the principal are booked automatically (the working day before when maturity is a holiday), and the bond's value drops by the principal.

## [1.18.1] - 2026-12-17

### Changed

- Improvements to look-through.

## [1.18.0] - 2026-12-17

### Added

- Fund portfolios (look-through): a second, official source - each fund house's own monthly portfolio file (13 fund houses read). Settings > Data feeds picks Kuvera or the fund houses' files; the other is the fallback. A fund one source has only an older month for takes the other's newer month, and the run names it.

### Changed

- Improvements to data feeds, look-through, screens and layout and storage.

## [1.17.3] - 2026-12-17

### Changed

- Improvements to data feeds, look-through and screens and layout.

### Fixed

- Fund portfolios (look-through) have a backup way to find a fund: a new fund the ISIN map does not list yet, or any fund while that map is down, is found in Kuvera's own fund list and confirmed by its ISIN. The Data feeds page names the backups.

## [1.17.2] - 2026-12-17

### Changed

- Sovereign Gold Bond payouts due on an NSE holiday are now recorded on the next working day, as the bank pays them; the NSE holiday list is in the app (2015-2026), and the Health page says when next year's list is still missing.
- Improvements to data hygiene, screens and layout and storage.

## [1.17.1] - 2026-12-17

### Changed

- Improvements to data hygiene, screens and layout and storage.

### Fixed

- Sovereign Gold Bond interest is recorded as the bank pays it: each payout is cut to the paisa (never rounded up), and a payout due on a Saturday or Sunday is recorded on the Monday after. Payouts already recorded were moved to these figures.

## [1.17.0] - 2026-12-17

### Added

- Advisor page: filters by portfolio, asset class (with 'Without alternates') and benchmark; every figure on the page follows them. The advisor is compared with the same money in Nifty 500 (or each holding's own benchmark): their XIRR, the benchmark's, the difference with Outperforming / Underperforming, and the gain against the same money, for the advisor, each portfolio and each holding. The All advisors list shows each advisor against Nifty 500.

### Changed

- Improvements to screens and layout.

### Fixed

- Advisor page: the 'Owner / tag' filter on the holdings (which mixed asset classes and custodians) is gone, and the four figure tiles now line up in one row.

## [1.16.0] - 2026-12-17

### Added

- RBI Floating Rate Savings Bonds: every purchase's interest on 1 Jan and 1 Jul is recorded as income with the bank's 10% TDS (RBI's rate for each half-year, the first part-period on 30/360, rounded as the bank does, so the net is the bank's credit); the holding shows the next payout, interest so far and each purchase's maturity, with an 'Each purchase' tab, a Payouts tab (gross / TDS / net), a section on the Payouts page and Due dates; a half-year rate RBI sets later is typed in on the holding page

### Changed

- Improvements to benchmark comparisons, command line tools, data hygiene, screens and layout and the public demo.

### Fixed

- RBI Floating Rate Savings Bonds count their interest in the gain and XIRR, and are no longer flagged 'valued at cost' or 'value 4+ months old' on the Review page: they are worth their face value

## [1.15.0] - 2026-12-16

### Added

- Allocation & IPS: an expected return a year (after tax) for each asset class, saved as you type; each class's value in 10 and 20 years; and the whole portfolio projected for 20 years, as held and at the target mix, under the chart

### Changed

- Improvements to allocation and your own asset classes, screens and layout and the public demo.

## [1.14.0] - 2026-12-16

### Added

- NPS: every scheme page shows the whole NPS account (value, money put in, XIRR on contributions only, each switch between schemes); a scheme that held nothing for years starts its chart where its current units began and says why
- Sovereign Gold Bonds: interest every six months is recorded from RBI's terms; the holding page shows the rate, next payout, payouts so far and the maturity date; Payouts lists every bond by maturity; Due dates include SGB interest

### Changed

- Versus benchmark: the table header stays on screen while you scroll, XIRR and gain each read as this holding / benchmark / difference, and the columns have set widths
- Improvements to benchmark comparisons, command line tools, data hygiene, holdings and valuation, reports, screens and layout and versus benchmark.
- Internal improvements.

### Fixed

- A holding sold out and bought again after a long break measures its yearly growth (CAGR) from the units held now

## [1.13.2] - 2026-12-16

### Changed

- Improvements to screens and layout.
- Internal improvements.

## [1.13.1] - 2026-12-16

### Changed

- Improvements to screens and layout.
- Internal improvements.

## [1.13.0] - 2026-12-15

### Added

- Allocation page: every section folds away (only the allocation itself starts open), a zero rebalance shows a dash, and you can add your own asset class (for example Crypto) with a value and who holds it, give it a target, update its value in place or remove it when unused; crypto is taxed as a virtual digital asset (30%)

### Changed

- Versus benchmark and each holding's Against panel compare gains, not end values: the holding's gain beside what the same purchases and sales would have gained in its benchmark, and the difference in rupees
- Improvements to allocation and your own asset classes, benchmark comparisons, holdings and valuation, screens and layout, spreadsheet import, tax and capital gains and versus benchmark.

### Fixed

- Alternate investments: the growth chart now draws the fund's own line (value plus payouts) from the first call to today, the XIRR tile and the benchmark panel both measure to the latest statement date so they agree, and the panel's figures no longer run together
- A holding whose purchases look entered in US dollars while its value is in rupees (value 25 times cost or more) now shows Check purchases instead of a huge XIRR, with a one-click convert at each purchase day's USD/INR close

## [1.12.1] - 2026-12-14

### Changed

- Improvements to benchmark comparisons, classification and benchmarks, data feeds, data hygiene, holdings and valuation, price and NAV updates, returns and XIRR, screens and layout and storage.
- Internal improvements.

### Fixed

- Holding charts: a holding valued by hand (PPF, bonds, insurance plans, statement-valued funds) now draws its own line from its purchase prices and the values entered for it, and the chart says so; a holding with no price at all shows a note that only the benchmark is drawn, instead of an empty legend entry

## [1.12.0] - 2026-12-14

### Added

- Advisor page: the advisor's XIRR next to the same money in each holding's own benchmark
- Versus benchmark: a Held for filter (6, 12, 24, 36 or 60+ months). The verdict tiles and the underperforming count then cover only the holdings held that long, so the funds that are not working stand out

### Changed

- Improvements to benchmark comparisons, command line tools, holdings and valuation, reading AIF and PMS statements, screens and layout, spreadsheet import, storage and versus benchmark.
- Internal improvements.

### Fixed

- A fund statement without a period line now dates its value by the statement's own date. A fund whose transactions came from a statement can confirm, in one click, that its value is that statement's, so the benchmark report no longer says Date unknown

## [1.11.2] - 2026-12-12

### Changed

- Settings: the contents now sit in a rail on the right that stays in view while you scroll, with the section on screen marked and a short summary (feeds needing attention, open alerts, next fetch); on a short window it folds to the five sections. Every change on Settings now saves on its own: data feeds (source, days, fallback, retry, alert after), fund-portfolio schedule, entities, benchmarks, limits and tax, and AI advanced. There are no Save buttons; each section says Saving / Saved at HH:MM, a wrong value is named under its box and the rest still saves, and the feed rows update at once (schedule wording, next fetch, status).
- Improvements to data feeds and screens and layout.
- Internal improvements.

## [1.11.1] - 2026-12-12

### Changed

- Improvements to price and NAV updates.

### Fixed

- Data feeds: the fund-by-fund NAV fetch (mfapi.in) asks a fund that failed once more in the same run, and a fallback that got only part of the data says so instead of 'both sources failed'

## [1.11.0] - 2026-12-12

### Added

- Settings, Data feeds: each feed now shows its status (Working, Failed and retrying, Alert, Missed fetch, Working on the fallback, Data missing) with the error printed under it; a new 'When a feed fails' section sets per feed the fallback source (tried in the same run), the retry interval and number of retries (a 15-minute server check retries failed feeds and catches up missed scheduled fetches) and how many failed tries in a row raise an alert; alerts show on the page, the Health page and the price strip of every page (and Telegram when set up) with an alert log; Settings opens with a contents list and every section links back to it

### Changed

- Improvements to command line tools, data feeds, data hygiene, price and NAV updates, screens and layout and storage.
- Internal improvements.

## [1.10.1] - 2026-12-12

### Changed

- Improvements to data feeds.

### Fixed

- Data feeds: the NAV Test reports the date most schemes in AMFI's file are at (overnight and liquid funds publish weekend NAVs dated ahead), with how many held funds are at it; test times show to a hundredth of a second.

## [1.10.0] - 2026-12-12

### Added

- Settings, Data feeds: every data feed (mutual fund NAVs, stock and ETF closes, benchmarks, US shares and USD/INR, ISIN registry, market-cap lists, fund portfolios) gets its own source and schedule (every day, Monday to Friday, every N days, set days of the month, once a week, or only by hand; morning, evening or both), its last fetch and data date, a Test button that asks the source without storing anything, and Fetch now. Tooltips explain each choice; the price strip and the health check follow the schedule set.

### Changed

- Improvements to command line tools, data feeds, data hygiene, price and NAV updates and screens and layout.

## [1.9.0] - 2026-12-11

### Added

- Allocation & IPS: large, mid and small cap targets for Indian equity, shown against the look-through with drift, status and an amount to rebalance; What-if shows where a new investment leaves them
- ETF holdings now show their stocks, sectors and market caps, read from an index fund on the same index, with the source named on the fund page

### Changed

- Alternate funds: the DPI and XIRR tiles switch between money in/out with payouts and the value against the same money in the benchmark (shown first); both totals now count payouts
- Versus benchmark: every column sorts, and Held shows months (or years with the switch)
- Improvements to benchmark comparisons, command line tools, look-through, reports, screens and layout, storage, the public demo, versus benchmark and what-if scenario.

## [1.8.1] - 2026-12-10

### Changed

- A fund's Details tab: a Benchmark card (how it was matched, the fund's category, the exact data series and how often it refreshes, why it was chosen) above the scheme details in two columns.
- Review list: restyled with four summary cards (value under review, unrealised gain with the combined XIRR, holdings pending discussion, main contact), To discuss / Discussed / All tabs, filters by benchmark verdict and by who to ask, a Tenure column showing the first investment and the last SIP date under the months, and Copy brief to paste the list into a message.
- Improvements to benchmark comparisons, price and NAV updates, review list and screens and layout.

## [1.8.0] - 2026-12-10

### Added

- Alternate fund page: DPI is the highlighted tile with TVPI under it, and clicking the XIRR tile swaps the money in and out chart for the fund's value against the same money in its benchmark.
- Review list: an Invested for column (months since the first investment, or since the last SIP instalment for a SIP) and a Who to ask column (the advisor, else the custodian); the actions sit on one line.
- Versus benchmark: a new page listing every holding against the same money in its own benchmark, grouped Underperforming, On par and Outperforming with the furthest behind first, with filters by asset class, advisor or custodian and name.

### Changed

- Allocation and IPS: a class off its target now says Under-allocated or Over-allocated (On target inside the band), on Allocation and IPS, the What-if page and the overview.
- Benchmarks: the spreadsheet import no longer stores a benchmark, so a holding starts on Auto; benchmarks an import stored earlier go back to Auto (ones a person picked stay), and the fund page says how its benchmark was found.
- What-if: every asset class can be picked (InvIT, real estate and the rest), the equity funds' own cash and debt is worked out on its own, and before and after are drawn as charts, the whole portfolio first and then the equity inside it.
- Improvements to benchmark comparisons, command line tools, data hygiene, price and NAV updates, review list, screens and layout, spreadsheet import, storage, versus benchmark and what-if scenario.

## [1.7.1] - 2026-12-09

### Changed

- A fund's page, Fund portfolio tab: instead of a long filterable table of every line, it now shows the fund's top 10 holdings (each with its sector, market cap and weight) next to two pie charts, one by industry and one by market cap (large / mid / small, global, and cash or other), read the same way as the Look-through page.
- Improvements to look-through and screens and layout.

## [1.7.0] - 2026-12-08

### Added

- What-if scenario (Intelligence menu, and from Allocation & IPS and Look-through): type up to five changes - money into a fund, stock or holding, or out of a holding, with amounts like 2cr or 50L - and see the equity large / mid / small cap split and Allocation & IPS now and after. Funds are read through to the stocks they hold (the latest disclosed portfolio, fetched when not already held); a name that is not found is estimated from its type. Nothing is saved.

### Changed

- Improvements to command line tools, look-through, screens and layout and what-if scenario.

## [1.6.0] - 2026-12-08

### Added

- Counts in allocation as: a holding can stay in its own asset class (for example an alternate fund, with its statements and TVPI) while Allocation and the investment policy count it in another class, such as Debt. Set it beside the asset class on the holding's page or in Edit holding.
- Review list: flag a holding to discuss from its page, with a note on what the issue is. The list sits under Intelligence with each holding's value, return and benchmark verdict, a count in the menu, and Discussed / Remove buttons.

### Changed

- Table filters are simpler: number columns offer largest / smallest, gainers / losers and value bands instead of every exact amount; dates filter by year or month; name columns get a Find box. The Holdings explorer filters by Entity and by Advisor / custodian, and its totals and group rows add up only the rows a filter leaves.
- Improvements to data hygiene, holdings and valuation, screens and layout, storage and the public demo.
- Internal improvements.

### Fixed

- Forms keep what you typed: when adding or editing a holding or recording a transaction is refused, the form comes back filled in with the reason inside it instead of an error page. Amount boxes show the number in lakh / crore while you type (40000000 reads Rs 4.00 Cr).

## [1.5.6] - 2026-12-08

### Changed

- Improvements to price and NAV updates and storage.

## [1.5.5] - 2026-12-08

### Changed

- Improvements to benchmark comparisons, price and NAV updates, screens and layout and storage.
- Internal improvements.

### Fixed

- Multi-asset funds that listed CRISIL Multi Asset Indices now compare against the balanced-advantage peer instead of showing No data

## [1.5.4] - 2026-12-07

### Changed

- Improvements to reading AIF and PMS statements and screens and layout.
- Internal improvements.

## [1.5.3] - 2026-12-07

### Changed

- Internal improvements.

### Fixed

- A fund statement a little longer than one local read is now split and read by the model on this server, instead of being refused.

## [1.5.2] - 2026-12-07

### Changed

- Improvements to screens and layout.

### Fixed

- On Overview, the filter row now sits fully under the search bar while scrolling, with no overlap.

## [1.5.1] - 2026-12-07

### Changed

- Improvements to screens and layout.

## [1.5.0] - 2026-12-07

### Added

- Each holding page now says how to change the asset class: pick it in the list next to Holdings; Allocation then counts the holding in that class.

### Changed

- Improvements to screens and layout.

### Fixed

- Saving allocation targets that do not add up to 100% no longer clears the boxes. The running total is shown as you type.
- On Overview and similar pages, the filter row now stays under the top bar while scrolling instead of covering the search box.

## [1.4.0] - 2026-12-07

### Added

- A holding page now has an asset-class dropdown, so a fund filed as Alternate can be moved into Indian Equity and Allocation counts it there.
- A holding page now has an asset-class dropdown, so a fund filed as Alternate can be moved into Indian Equity and Allocation counts it there.

### Changed

- Improvements to holdings and valuation and screens and layout.

## [1.3.0] - 2026-12-07

### Added

- Alternates have three transaction types of their own: capital returned (it goes back to uncalled and is not a sale), TDS paid by cancelling units (counted as TDS, not a sale) and expenses a fund recovers (they lower the income paid out). Statements and the record form use them.
- Any recorded transaction can be edited in place: every field, with the same checks as a new one (duplicates included), and each change is logged.

### Changed

- Improvements to command line tools, holdings and valuation, reading AIF and PMS statements, recording transactions, reports, returns and XIRR, screens and layout, spreadsheet import and storage.
- Internal improvements.

### Fixed

- Statement reader: income lines are saved with their TDS (gross in Amount, TDS in Charges) and must add up to the statement's total income payout; reading a statement again offers to replace payouts saved without their TDS.

### Security

- Transaction reasons never carry a folio, PAN or bank account number: the statement reader writes '<fund> SOA <date>: <line>', older reasons were cleaned, and a typed reason that contains one is refused.

## [1.2.0] - 2026-12-03

### Added

- Alternates: record an AIF's category (I, II or III) and whether it is close- or open-ended. A Category III AIF gets its own block on the Alternates page and a tooltip saying its tax is handled at the fund level; the tax page, the fund page and the capital-gains reports list it separately and never count tax or harvesting on it.

### Changed

- Improvements to holdings and valuation, price and NAV updates, reports, screens and layout, spreadsheet import, storage, tax and capital gains and the public demo.

### Fixed

- Saving a holding's edit form no longer changes its benchmark: a benchmark name such as 'BSE 500' was saved as a Yahoo symbol 'YF:BSE 500'. Benchmark names from a spreadsheet are now matched to the built-in benchmark they name, so their comparison has data.

## [1.1.6] - 2026-12-03

### Changed

- Improvements to screens and layout.

### Fixed

- On a phone or small tablet the menu now folds behind a Menu button in a slim bar that stays at the top, and opens as a drawer; pages start straight away instead of below the whole menu, and the top bar takes two short rows.
- The index card in the side menu no longer has a thick black bar under it.

## [1.1.5] - 2026-12-03

### Changed

- The home page now fits one screen: six headline numbers, how the portfolio has grown, your return against the market, and two cards side by side: a tabbed breakdown (by asset class, biggest holdings, payouts, net worth by quarter, year by year, how each number is worked out) and what needs your attention.
- In the public demo, the home page's tabs, its chart switch and each single choice (a period, a benchmark, a grouping) now open a real page instead of the self-hosted panel.
- Improvements to screens and layout and the public demo.

### Fixed

- The home page's income figure now adds fund payouts to dividends and interest, so it matches the breakdown shown under it; the weight bars in the breakdown now show; and on a phone the page no longer scrolls sideways.

## [1.1.4] - 2026-12-02

### Changed

- Improvements to the public demo.

### Fixed

- In the public demo, the pages that need your own install (importing, settings, account, adding or editing a holding) now open in the app's normal layout instead of an older one.

## [1.1.3] - 2026-12-02

### Changed

- A holding's page now fits one screen: six headline numbers, a chart, and tabs for payouts, transactions, lots, details and how each number is worked out; recording a transaction, updating a value or reading a statement opens in a side panel instead of making the page longer.
- Improvements to screens and layout and the public demo.

### Fixed

- Alternate fund pages now show committed, called (with a gauge), paid out, value now, TVPI and XIRR, plus a money-in and money-out chart, instead of units and open-lot gains that do not apply to a fund.

## [1.1.2] - 2026-12-02

### Changed

- "Pending" on alternate fund pages now reads "still to be called", so it cannot be mistaken for a pending payout.
- Improvements to screens and layout.

### Fixed

- Alternate fund pages no longer show an empty red bar under the statement upload, and say plainly when no payout has been recorded, with buttons to record one.

## [1.1.1] - 2026-12-02

### Changed

- Internal improvements.

## [1.1.0] - 2026-12-02

### Added

- Version history: every update now gets a version number, an entry in CHANGELOG.md and a GitHub release.

### Changed

- Improvements to price and NAV updates, reading AIF and PMS statements, recording transactions, screens and layout, sign-in and security, storage, tax and capital gains and the public demo.
- Internal improvements.

## [1.0.0] - 2026-11-26

### Added

- First public demo: a made-up family's portfolio with every holding, XIRR against each holding's own benchmark, look-through, alternates on TVPI and IRR, tax views and a data-hygiene queue.
- The demo is rebuilt every night, so its dates stay current; everything in it is invented.
- Self-hosted security: an access gate that hides even the sign-in page, required two-factor sign-in and encrypted off-server backups with a monthly restore test.
