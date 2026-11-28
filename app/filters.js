// Filter, search and sort state for the deal list. One job: given the
// products and a state object, return the products to show, in order.
// State is mirrored to the URL query (?q=&cat=&store=&min=&signal=&sort=)
// so a filtered view is a shareable link.
import { pctOff, saved } from "./format.js";

export const SORTS = [
  { key: "best", label: "Best deals first" },
  { key: "pct", label: "Biggest % off" },
  { key: "saved", label: "Most dollars saved" },
  { key: "price-asc", label: "Lowest price" },
  { key: "price-desc", label: "Highest price" },
];

export function defaultState() {
  return { q: "", cat: "all", store: "all", min: 0, signal: "all", sort: "best" };
}

export function stateFromQuery(search) {
  const s = defaultState();
  const p = new URLSearchParams(search || "");
  if (p.get("q")) s.q = p.get("q");
  if (p.get("cat")) s.cat = p.get("cat");
  if (p.get("store")) s.store = p.get("store");
  const min = parseInt(p.get("min") || "0", 10);
  if (Number.isFinite(min) && min > 0) s.min = min;
  if (p.get("signal")) s.signal = p.get("signal");
  if (p.get("sort") && SORTS.some((x) => x.key === p.get("sort"))) s.sort = p.get("sort");
  return s;
}

export function stateToQuery(s) {
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  if (s.cat !== "all") p.set("cat", s.cat);
  if (s.store !== "all") p.set("store", s.store);
  if (s.min > 0) p.set("min", String(s.min));
  if (s.signal !== "all") p.set("signal", s.signal);
  if (s.sort !== "best") p.set("sort", s.sort);
  const q = p.toString();
  return q ? `?${q}` : "";
}

// A product's headline offer: its best (lowest) store price.
export function bestOffer(product) {
  let best = null;
  for (const o of product.stores) {
    if (!best || o.sale < best.sale) best = o;
  }
  return best;
}

export function productMatches(product, s) {
  const best = bestOffer(product);
  if (!best) return false;
  if (s.cat !== "all" && product.category !== s.cat) return false;
  if (s.store !== "all" && !product.stores.some((o) => o.store === s.store)) return false;
  if (s.signal !== "all" && product.signal !== s.signal) return false;
  if (s.min > 0 && pctOff(best.sale, best.was) < s.min) return false;
  if (s.q) {
    const hay = `${product.name} ${product.stores.map((o) => o.store).join(" ")}`.toLowerCase();
    const needles = s.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!needles.every((n) => hay.includes(n))) return false;
  }
  return true;
}

function signalRank(product) {
  if (product.signal === "NEW LOW") return 0;
  if (product.signal === "STRONG") return 1;
  return 2;
}

export function sortProducts(products, sortKey) {
  const arr = [...products];
  const best = (p) => bestOffer(p);
  if (sortKey === "pct") {
    arr.sort((a, b) => pctOff(best(b).sale, best(b).was) - pctOff(best(a).sale, best(a).was));
  } else if (sortKey === "saved") {
    arr.sort((a, b) => saved(best(b).sale, best(b).was) - saved(best(a).sale, best(a).was));
  } else if (sortKey === "price-asc") {
    arr.sort((a, b) => best(a).sale - best(b).sale);
  } else if (sortKey === "price-desc") {
    arr.sort((a, b) => best(b).sale - best(a).sale);
  } else {
    // Best deals first: signal, then % off, then dollars saved.
    arr.sort((a, b) => {
      const r = signalRank(a) - signalRank(b);
      if (r !== 0) return r;
      const p = pctOff(best(b).sale, best(b).was) - pctOff(best(a).sale, best(a).was);
      if (p !== 0) return p;
      return saved(best(b).sale, best(b).was) - saved(best(a).sale, best(a).was);
    });
  }
  return arr;
}

export function applyFilters(products, s) {
  return sortProducts(products.filter((p) => productMatches(p, s)), s.sort);
}
