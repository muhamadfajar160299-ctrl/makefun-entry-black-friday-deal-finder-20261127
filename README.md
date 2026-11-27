[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/muhamadfajar160299-ctrl/makefun-entry-black-friday-deal-finder-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/muhamadfajar160299-ctrl/makefun-entry-black-friday-deal-finder-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# FridayFinder — Real Black Friday Deals, Checked Today

A static deal finder for Black Friday and Cyber Monday 2026. It lists 49 real
deals from Amazon, Best Buy, Walmart and Target — every price read on
27 Nov 2026 (19:00 WIB) from the named store or the deals source named on the
deal — with search, filters by category, store, discount and deal signal,
sorting, and a detail page for every deal.

Each deal carries an honest signal: **NEW LOW** (lowest price ever tracked),
**STRONG** (a genuinely strong price), **ROUTINE** (an ordinary sale price) or
**INFLATED** (usual price raised first — none of today's deals carry it), plus
one line of evidence and the source the price was read from.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
cd app && python3 -m http.server 8080
```

No build step, no network requests: every script, style and deal lives under
`app/`. Shop links open the store's search for the exact product.

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entry for the make.fun competition
[Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01).
