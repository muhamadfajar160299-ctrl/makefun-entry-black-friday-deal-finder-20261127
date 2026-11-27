// FridayFinder: renders the deal grid, wires every filter, and routes deal
// detail pages on hash routes like #/deal/airpods-pro-3.
import { DEALS, META, CATEGORIES, STORES } from "./deals.js";
import { money, moneyExact, discountPct, savedAmount, signalClass, signalBlurb } from "./format.js";
import { defaultFilters, applyFilters, countBySignal, averageDiscount, topDeal } from "./filters.js";

const filters = defaultFilters();
const grid = document.getElementById("grid");
const resultLine = document.getElementById("result-line");
const detail = document.getElementById("detail");
const listView = document.getElementById("list-view");

function categoryLabel(key) {
  const found = CATEGORIES.find((c) => c.key === key);
  return found ? found.label : key;
}

function dealCard(deal) {
  const pct = discountPct(deal);
  const article = document.createElement("article");
  article.className = "card";
  article.innerHTML =
    '<div class="card-top"><span class="cat">' + categoryLabel(deal.category) + "</span>" +
    '<span class="pct">-' + pct + "%</span></div>" +
    '<h3 class="card-name"><a href="#/deal/' + deal.id + '">' + deal.name + "</a></h3>" +
    '<p class="card-store">' + deal.store + "</p>" +
    '<p class="card-price"><span class="sale">' + money(deal.sale) + '</span> <span class="was">' + moneyExact(deal.was) + "</span></p>" +
    '<p class="card-save">You save ' + moneyExact(savedAmount(deal)) + "</p>" +
    '<p class="card-signal"><span class="sig ' + signalClass(deal.signal) + '">' + deal.signal + "</span></p>" +
    '<p class="card-checked">Checked ' + META.checkedAtShort + " &middot; " + deal.source + "</p>" +
    '<a class="card-link" href="' + deal.link + '" target="_blank" rel="noopener">View at ' + deal.store + " &rarr;</a>";
  return article;
}

function renderStats() {
  const counts = countBySignal(DEALS);
  const best = topDeal(DEALS);
  document.getElementById("stat-deals").textContent = String(DEALS.length);
  document.getElementById("stat-avg").textContent = averageDiscount(DEALS) + "%";
  document.getElementById("stat-max").textContent = "-" + discountPct(best) + "%";
  document.getElementById("stat-stores").textContent = String(STORES.length);
  document.getElementById("stat-newlow").textContent = String(counts["NEW LOW"]);
  document.getElementById("stat-best").textContent = best.name + " — " + money(best.sale) + ", was " + moneyExact(best.was) + " (-" + discountPct(best) + "%) at " + best.store;
}

function renderGrid() {
  const shown = applyFilters(DEALS, filters);
  grid.innerHTML = "";
  for (const deal of shown) grid.appendChild(dealCard(deal));
  if (shown.length === 0) {
    resultLine.textContent = "No deals match those filters — try widening the discount or clearing the search.";
    grid.innerHTML = '<p class="empty">No deals match. Clear the search or lower the minimum discount.</p>';
  } else {
    resultLine.textContent = "Showing " + shown.length + " of " + DEALS.length + " deals, best discount first. All prices checked " + META.checkedAt + ".";
  }
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.category === filters.category);
  });
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    listView.hidden = false;
    detail.hidden = true;
    detail.innerHTML = "";
    return;
  }
  const pct = discountPct(deal);
  listView.hidden = true;
  detail.hidden = false;
  detail.innerHTML =
    '<p class="back"><a href="#">&larr; Back to all deals</a></p>' +
    '<div class="detail-card">' +
    '<p class="detail-cat">' + categoryLabel(deal.category) + " &middot; " + deal.store + "</p>" +
    "<h2>" + deal.name + "</h2>" +
    '<p class="detail-price"><span class="sale">' + money(deal.sale) + '</span> <span class="was">' + moneyExact(deal.was) + '</span> <span class="pct">-' + pct + "%</span></p>" +
    "<p>You save <strong>" + moneyExact(savedAmount(deal)) + "</strong> off the usual price of " + moneyExact(deal.was) + ".</p>" +
    '<p class="detail-signal"><span class="sig ' + signalClass(deal.signal) + '">' + deal.signal + "</span> " + signalBlurb(deal.signal) + ".</p>" +
    "<p><strong>Why this verdict:</strong> " + deal.evidence + "</p>" +
    "<p><strong>Checked:</strong> " + META.checkedAt + " — price read from " + deal.store + ", reported by " + deal.source + ".</p>" +
    '<p><a class="big-link" href="' + deal.link + '" target="_blank" rel="noopener">View this deal at ' + deal.store + " &rarr;</a></p>" +
    '<p class="fine">The shop link opens ' + deal.store + "'s search for this exact product. Prices move during the sale — confirm the price at checkout.</p>" +
    "</div>";
  window.scrollTo(0, 0);
}

function route() {
  const hash = window.location.hash;
  const match = hash.match(/^#\/deal\/([a-z0-9-]+)$/);
  if (match) renderDetail(match[1]);
  else {
    listView.hidden = false;
    detail.hidden = true;
    detail.innerHTML = "";
    renderGrid();
  }
}

function buildTabs() {
  const tabs = document.getElementById("tabs");
  for (const cat of CATEGORIES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tab";
    button.dataset.category = cat.key;
    button.textContent = cat.label;
    button.addEventListener("click", () => {
      filters.category = cat.key;
      renderGrid();
    });
    tabs.appendChild(button);
  }
}

function buildStoreOptions() {
  const select = document.getElementById("store-filter");
  for (const store of STORES) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store;
    select.appendChild(option);
  }
}

function wireFilters() {
  document.getElementById("search").addEventListener("input", (event) => {
    filters.query = event.target.value;
    renderGrid();
  });
  document.getElementById("store-filter").addEventListener("change", (event) => {
    filters.store = event.target.value;
    renderGrid();
  });
  document.getElementById("discount-filter").addEventListener("change", (event) => {
    filters.minDiscount = Number(event.target.value);
    renderGrid();
  });
  document.getElementById("signal-filter").addEventListener("change", (event) => {
    filters.signal = event.target.value;
    renderGrid();
  });
  document.getElementById("sort-filter").addEventListener("change", (event) => {
    filters.sort = event.target.value;
    renderGrid();
  });
  document.getElementById("clear-filters").addEventListener("click", () => {
    Object.assign(filters, defaultFilters());
    document.getElementById("search").value = "";
    document.getElementById("store-filter").value = "all";
    document.getElementById("discount-filter").value = "0";
    document.getElementById("signal-filter").value = "all";
    document.getElementById("sort-filter").value = "discount";
    renderGrid();
  });
}

function applyUrlPresets() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get("q");
  const cat = params.get("cat");
  const store = params.get("store");
  const min = params.get("min");
  const signal = params.get("signal");
  const sort = params.get("sort");
  if (q) { filters.query = q; document.getElementById("search").value = q; }
  if (cat && CATEGORIES.some((c) => c.key === cat)) filters.category = cat;
  if (store && STORES.includes(store)) { filters.store = store; document.getElementById("store-filter").value = store; }
  if (min && !Number.isNaN(Number(min))) { filters.minDiscount = Number(min); document.getElementById("discount-filter").value = String(Number(min)); }
  if (signal && ["NEW LOW", "STRONG", "ROUTINE"].includes(signal)) { filters.signal = signal; document.getElementById("signal-filter").value = signal; }
  if (sort && ["discount", "savings", "price-low", "price-high", "new-low"].includes(sort)) { filters.sort = sort; document.getElementById("sort-filter").value = sort; }
}

document.getElementById("checked-line").textContent = "All " + DEALS.length + " prices checked " + META.checkedAt + " from the named store or deals source. " + META.note;
document.getElementById("footer-note").textContent = META.note + " Sources: " + META.sources.join(", ") + ".";
renderStats();
buildTabs();
buildStoreOptions();
wireFilters();
applyUrlPresets();
window.addEventListener("hashchange", route);
route();
