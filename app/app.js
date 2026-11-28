// app.js — FridayFinder v2 rendering + routing.
// Views: #/ (all deals, filterable), #/compare (cross-store table),
// #/new-lows (NEW LOW only), #/deal/<id> (one product, all stores).
import { money, pctOff, saved, signalLabel } from "./format.js";
import {
  SORTS,
  defaultState,
  stateFromQuery,
  stateToQuery,
  bestOffer,
  applyFilters,
} from "./filters.js";
import {
  bestLinkedOffer,
  compareRows,
  hasComparison,
  multiStoreProducts,
  compareStats,
  storeCoverage,
} from "./compare.js";

let DATA = null;
let state = defaultState();
let route = "home";
let routeId = null;

const view = document.getElementById("view");

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function storeClass(store) {
  if (store === "Walmart") return "walmart";
  if (store === "Target") return "target";
  if (store === "Best Buy") return "bestbuy";
  return "";
}

function catLabel(id) {
  const c = DATA.categories.find((x) => x.id === id);
  return c ? c.label : id;
}

function signalClass(signal) {
  if (signal === "NEW LOW") return "new-low";
  if (signal === "STRONG") return "strong";
  return "routine";
}

function parseRoute() {
  const h = (location.hash || "#/").replace(/^#/, "");
  const parts = h.split("/").filter(Boolean);
  if (parts[0] === "compare") return { route: "compare", id: null };
  if (parts[0] === "new-lows") return { route: "new-lows", id: null };
  if (parts[0] === "deal" && parts[1]) return { route: "detail", id: parts[1] };
  return { route: "home", id: null };
}

function syncUrl() {
  const q = stateToQuery(state);
  history.replaceState(null, "", location.pathname + q + location.hash);
}

function fillMasthead() {
  const products = DATA.products;
  const newLows = products.filter((p) => p.signal === "NEW LOW").length;
  let pctSum = 0;
  let deepest = null;
  for (const p of products) {
    const b = bestOffer(p);
    const pct = pctOff(b.sale, b.was);
    pctSum += pct;
    if (!deepest || pct > deepest.pct) deepest = { name: p.name, pct };
  }
  const avg = Math.round(pctSum / products.length);
  const multi = multiStoreProducts(products).length;
  document.getElementById("stats").innerHTML =
    `<div><dt>Deals</dt><dd>${products.length}</dd></div>` +
    `<div><dt>Average discount</dt><dd>−${avg}%</dd></div>` +
    `<div><dt>New lows</dt><dd>${newLows}</dd></div>` +
    `<div><dt>Deepest cut</dt><dd>−${deepest.pct}% <small>${esc(deepest.name)}</small></dd></div>` +
    `<div><dt>Compared across stores</dt><dd>${multi} <small>products</small></dd></div>`;
  document.getElementById("checked-line").textContent =
    `${DATA.meta.checkedLabel} · Prices move during the sale — the store page is the final word.`;
  document.getElementById("sources-line").textContent =
    `Sources: 9to5Mac, The Verge, CNN, MacRumors, Slickdeals, DealNews, PC Guide and the stores' own listings. ` +
    `Three deals from our 27 Nov list were dropped after re-checking (no verifiable product page or live price) — ` +
    `we list fewer deals rather than link to a price we cannot verify.`;
}

function cardHtml(p) {
  const best = bestOffer(p);
  const linked = bestLinkedOffer(p);
  const pct = pctOff(best.sale, best.was);
  const save = saved(best.sale, best.was);
  const multi = hasComparison(p);
  const others = p.stores.filter((o) => o !== best);
  let also = "";
  if (multi) {
    const bits = others
      .slice(0, 3)
      .map((o) => `${esc(o.store)} ${money(o.sale)}`)
      .join(" · ");
    also = `<p class="also">Also at ${bits} — <a href="#/compare">compare all ${p.stores.length} stores</a></p>`;
  } else {
    also = `<p class="also">Only at ${esc(best.store)}.</p>`;
  }
  const bestTag = best.store === linked.store
    ? `<span class="best-tag">Best price</span>`
    : `<span class="best-tag">Best price ${money(best.sale)} at ${esc(best.store)}</span>`;
  return `<article class="card">
    <div class="card-top">
      <span class="cat">${esc(catLabel(p.category))}</span>
      <span class="store-badge ${storeClass(linked.store)}">${esc(linked.store)}</span>
    </div>
    <h2><a href="#/deal/${esc(p.id)}">${esc(p.name)}</a></h2>
    <div class="price-row">
      <span class="sale">${money(best.sale)}</span>
      <span class="was">${money(best.was)}</span>
      <span class="off">−${pct}%</span>
    </div>
    <span class="signal ${signalClass(p.signal)}">${esc(signalLabel(p.signal))}</span>
    <p class="evidence">${esc(p.evidence)}</p>
    ${also}
    <div class="card-foot">
      <a class="buy" href="${esc(linked.url)}" target="_blank" rel="noopener">View at ${esc(linked.store)} — ${money(linked.sale)}</a>
      <p class="meta">${bestTag} · save ${money(save)} · ${esc(p.source)}</p>
    </div>
  </article>`;
}

function controlsHtml() {
  const catChips = [{ id: "all", label: "All" }]
    .concat(DATA.categories)
    .map(
      (c) =>
        `<button type="button" class="chip${state.cat === c.id ? " active" : ""}" data-cat="${esc(c.id)}">${esc(c.label)}</button>`
    )
    .join("");
  const storeOpts = ["all"].concat(DATA.stores)
    .map((s) => `<option value="${esc(s)}"${state.store === s ? " selected" : ""}>${s === "all" ? "All stores" : esc(s)}</option>`)
    .join("");
  const signalOpts = [
    ["all", "Any signal"],
    ["NEW LOW", "New lows"],
    ["STRONG", "Strong deals"],
    ["ROUTINE", "Routine sales"],
  ]
    .map(([v, l]) => `<option value="${esc(v)}"${state.signal === v ? " selected" : ""}>${esc(l)}</option>`)
    .join("");
  const minOpts = [
    [0, "Any discount"],
    [20, "20% off or more"],
    [30, "30% off or more"],
    [40, "40% off or more"],
    [50, "50% off or more"],
  ]
    .map(([v, l]) => `<option value="${v}"${state.min === v ? " selected" : ""}>${esc(l)}</option>`)
    .join("");
  const sortOpts = SORTS.map(
    (s) => `<option value="${esc(s.key)}"${state.sort === s.key ? " selected" : ""}>${esc(s.label)}</option>`
  ).join("");
  return `<div class="controls">
    <input type="search" id="q" placeholder="Search deals — try “airpods”, “oled”, “dyson”…" value="${esc(state.q)}" aria-label="Search deals">
    <select id="store" aria-label="Store">${storeOpts}</select>
    <select id="signal" aria-label="Signal">${signalOpts}</select>
    <select id="min" aria-label="Minimum discount">${minOpts}</select>
    <select id="sort" aria-label="Sort">${sortOpts}</select>
    <div class="chips" id="chips">${catChips}</div>
  </div>
  <p class="count-line" id="count-line"></p>
  <div class="grid" id="grid"></div>`;
}

function renderGrid() {
  const list = applyFilters(DATA.products, state);
  const grid = document.getElementById("grid");
  const count = document.getElementById("count-line");
  if (!grid) return;
  if (list.length === 0) {
    count.textContent = "No deals match those filters.";
    grid.innerHTML = `<div class="empty"><p>No deals match. Try clearing the search or lowering the minimum discount.</p></div>`;
    return;
  }
  count.textContent = `Showing ${list.length} of ${DATA.products.length} deals. Every link opens the product's own page at that store.`;
  grid.innerHTML = list.map(cardHtml).join("");
}

function renderHome() {
  const heading = route === "new-lows"
    ? `<div class="section-head"><h1>New lows only</h1><p>The ${DATA.products.filter((p) => p.signal === "NEW LOW").length} deals at the lowest price ever recorded for that product.</p></div>`
    : `<div class="section-head"><h1>All deals</h1><p>Every price checked ${esc(DATA.meta.checkedLabel.replace("Checked ", ""))}. Click a deal to see it at every store.</p></div>`;
  view.innerHTML = heading + controlsHtml();
  document.getElementById("q").addEventListener("input", (e) => {
    state.q = e.target.value;
    syncUrl();
    renderGrid();
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    syncUrl();
    renderGrid();
  });
  document.getElementById("signal").addEventListener("change", (e) => {
    state.signal = e.target.value;
    syncUrl();
    renderGrid();
  });
  document.getElementById("min").addEventListener("change", (e) => {
    state.min = parseInt(e.target.value, 10) || 0;
    syncUrl();
    renderGrid();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    syncUrl();
    renderGrid();
  });
  document.getElementById("chips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.cat = btn.dataset.cat;
    document.querySelectorAll("#chips .chip").forEach((c) => c.classList.toggle("active", c.dataset.cat === state.cat));
    syncUrl();
    renderGrid();
  });
  renderGrid();
}

function renderCompare() {
  const multi = multiStoreProducts(DATA.products);
  const stats = compareStats(DATA.products);
  const coverage = storeCoverage(DATA.products, DATA.stores);
  const head = `<div class="section-head"><h1>Same product, four stores</h1>
    <p>${multi.length} products are sold at two or more of the four stores. Picking the cheapest store instead of the priciest saves up to $${stats.totalGap.toFixed(2)} across them — the biggest single gap is the ${esc(stats.bestGapProduct.name)} ($${stats.bestGapProduct.gap.toFixed(2)}). Green cells are the cheapest price for that product. A price with no link is reported by the cited source but has no verified product page at that store.</p></div>`;
  const rows = multi
    .map((p) => {
      const rowsByStore = {};
      for (const r of compareRows(p)) rowsByStore[r.store] = r;
      const cells = DATA.stores
        .map((s) => {
          const r = rowsByStore[s];
          if (!r) return `<td>—</td>`;
          const price = r.url
            ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${money(r.sale)}</a>`
            : money(r.sale);
          const was = `<br><span class="was">${money(r.was)}</span>`;
          const cls = r.isBest ? ` class="best-cell"` : "";
          return `<td${cls}>${price}${was}${r.isBest ? ` <span class="save">best</span>` : ""}</td>`;
        })
        .join("");
      const prices = p.stores.map((o) => o.sale);
      const gap = Math.round((Math.max(...prices) - Math.min(...prices)) * 100) / 100;
      return `<tr><td class="prod"><a href="#/deal/${esc(p.id)}">${esc(p.name)}</a></td>${cells}<td class="save">${gap > 0 ? `save $${gap.toFixed(2)}` : "tie"}</td></tr>`;
    })
    .join("");
  const table = `<table class="compare-table">
    <thead><tr><th>Product</th>${DATA.stores.map((s) => `<th>${esc(s)}</th>`).join("")}<th>Cheapest saves</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
  const cover = `<p class="count-line">${coverage.map((c) => `${esc(c.store)}: ${c.offers} deals, cheapest on ${c.cheapest}`).join(" · ")}.</p>`;
  view.innerHTML = head + table + cover;
}

function renderDetail() {
  const p = DATA.products.find((x) => x.id === routeId);
  if (!p) {
    view.innerHTML = `<p><a class="back" href="#/">&larr; All deals</a></p><div class="empty"><p>That deal is not in this list.</p></div>`;
    return;
  }
  const best = bestOffer(p);
  const rows = compareRows(p)
    .map((r) => {
      const link = r.url
        ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">View at ${esc(r.store)}</a>`
        : `<span title="${esc(r.source || "")}">Price reported — no verified product page</span>`;
      return `<tr${r.isBest ? ` class="best-cell"` : ""}>
        <td>${esc(r.store)}${r.isBest ? ` <span class="save">cheapest</span>` : ""}</td>
        <td>${money(r.sale)}</td>
        <td><span class="was">${money(r.was)}</span></td>
        <td>−${r.pct}%</td>
        <td>${link}</td>
        <td>${esc(r.note || r.source || "")}</td>
      </tr>`;
    })
    .join("");
  view.innerHTML = `<p><a class="back" href="#/">&larr; All deals</a></p>
  <article class="detail">
    <h1>${esc(p.name)}</h1>
    <p class="sub">${esc(p.blurb)}</p>
    <span class="signal ${signalClass(p.signal)}">${esc(signalLabel(p.signal))}</span>
    <dl class="kv">
      <dt>Best price</dt><dd>${money(best.sale)} at ${esc(best.store)} (was ${money(best.was)}, −${pctOff(best.sale, best.was)}%, save ${money(saved(best.sale, best.was))})</dd>
      <dt>Category</dt><dd>${esc(catLabel(p.category))}</dd>
      <dt>Why this is a deal</dt><dd>${esc(p.evidence)}</dd>
      <dt>Checked by</dt><dd>${esc(p.source)}</dd>
    </dl>
    <table class="compare-table">
      <thead><tr><th>Store</th><th>Price</th><th>Was</th><th>Off</th><th>Link</th><th>Note / source</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="count-line">Every link opens the product's own page at that store. Prices move during the sale — the price at checkout is the final word.</p>
  </article>`;
}

function render() {
  const r = parseRoute();
  route = r.route;
  routeId = r.id;
  if (route === "new-lows") state.signal = "NEW LOW";
  document.querySelectorAll(".views a").forEach((a) => {
    a.classList.toggle("active", a.dataset.view === route || (route === "detail" && a.dataset.view === "home"));
  });
  if (route === "compare") renderCompare();
  else if (route === "detail") renderDetail();
  else renderHome();
  window.scrollTo(0, 0);
}

async function init() {
  try {
    const res = await fetch("deals.json");
    if (!res.ok) throw new Error(`deals.json: ${res.status}`);
    DATA = await res.json();
  } catch (err) {
    view.innerHTML = `<div class="empty"><p>Could not load the deals data. Please reload the page.</p></div>`;
    return;
  }
  state = stateFromQuery(location.search);
  fillMasthead();
  window.addEventListener("hashchange", render);
  render();
}

init();
