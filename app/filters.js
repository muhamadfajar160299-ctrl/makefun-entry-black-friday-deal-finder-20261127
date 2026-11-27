// Filtering and sorting for the deal list. Pure functions over the deal array,
// so the grid, the counts and the detail page all share one definition of a match.
import { discountPct } from "./format.js";

export function defaultFilters() {
  return { query: "", category: "all", store: "all", minDiscount: 0, signal: "all", sort: "discount" };
}

export function applyFilters(deals, filters) {
  const q = filters.query.trim().toLowerCase();
  const kept = deals.filter((deal) => {
    if (filters.category !== "all" && deal.category !== filters.category) return false;
    if (filters.store !== "all" && deal.store !== filters.store) return false;
    if (filters.signal !== "all" && deal.signal !== filters.signal) return false;
    if (discountPct(deal) < filters.minDiscount) return false;
    if (q) {
      const hay = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return sortDeals(kept, filters.sort);
}

export function sortDeals(deals, sort) {
  const list = deals.slice();
  if (sort === "discount") list.sort((a, b) => discountPct(b) - discountPct(a) || a.sale - b.sale);
  else if (sort === "savings") list.sort((a, b) => (b.was - b.sale) - (a.was - a.sale));
  else if (sort === "price-low") list.sort((a, b) => a.sale - b.sale);
  else if (sort === "price-high") list.sort((a, b) => b.sale - a.sale);
  else if (sort === "new-low") list.sort((a, b) => (a.signal === "NEW LOW" ? 0 : 1) - (b.signal === "NEW LOW" ? 0 : 1) || discountPct(b) - discountPct(a));
  return list;
}

export function countBySignal(deals) {
  const counts = { "NEW LOW": 0, STRONG: 0, ROUTINE: 0, INFLATED: 0 };
  for (const deal of deals) {
    if (deal.signal in counts) counts[deal.signal] += 1;
  }
  return counts;
}

export function averageDiscount(deals) {
  if (deals.length === 0) return 0;
  const total = deals.reduce((sum, deal) => sum + discountPct(deal), 0);
  return Math.round(total / deals.length);
}

export function topDeal(deals) {
  if (deals.length === 0) return null;
  return sortDeals(deals, "discount")[0];
}
