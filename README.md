[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/muhamadfajar160299-ctrl/makefun-entry-black-friday-deal-finder-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/muhamadfajar160299-ctrl/makefun-entry-black-friday-deal-finder-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# FridayFinder — Real Black Friday Deals, Checked Today

A static deal finder for Black Friday and Cyber Monday 2026. It lists 46 real
deals from Amazon, Best Buy, Walmart and Target — every price re-checked on
28 Nov 2026 (14:30 WIB) from the named store or the deals source named on the
deal — with search, filters by category, store, discount and deal signal,
sorting, a detail page for every deal, and a cross-store comparison view.

Every deal links to the product's own page at that store — never a search.
16 products are sold at two or more of the four stores, and the comparison
view puts the same product side by side with each store's price, so the
cheapest store is visible at a glance. Where a store's price is reported by a
deals source but no product page could be verified, the price is shown
without a link and labelled as reported.

Each deal carries an honest signal: **NEW LOW** (lowest price ever tracked),
**STRONG** (a genuinely strong price) or **ROUTINE** (an ordinary sale price),
plus one line of evidence and the source the price was read from. Three deals
from the 27 Nov list did not survive re-checking (no verifiable product page
or live price) and are not listed.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
cd app && python3 -m http.server 8080
```

No build step, no network requests: every script, style and deal lives under
`app/`.

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entry for the make.fun competition
[Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01).
