// compare.js — cross-store comparison logic for FridayFinder v2.
// Pure functions over the deals.json data. No DOM, no network.
export function bestOffer(product) {
  let best = null;
  for (const o of product.stores) {
    if (!best || o.sale < best.sale) best = o;
  }
  return best;
}

export function bestLinkedOffer(product) {
  // Cheapest offer that links to a real product page.
  let best = null;
  for (const o of product.stores) {
    if (!o.url) continue;
    if (!best || o.sale < best.sale) best = o;
  }
  return best || bestOffer(product);
}

export function linkedOffers(product) {
  return product.stores.filter((o) => o.url);
}

export function compareRows(product) {
  // All store offers for one product, cheapest first.
  // Each row: { store, sale, was, url, note, source, pct, isBest, isBestLinked, savesVsMax }
  const maxSale = Math.max(...product.stores.map((o) => o.sale));
  const best = bestOffer(product);
  const bestLinked = bestLinkedOffer(product);
  return [...product.stores]
    .sort((a, b) => a.sale - b.sale)
    .map((o) => ({
      store: o.store,
      sale: o.sale,
      was: o.was,
      url: o.url || null,
      note: o.note || null,
      source: o.source || null,
      pct: Math.round((1 - o.sale / o.was) * 1000) / 10,
      isBest: o === best,
      isBestLinked: o === bestLinked,
      savesVsMax: Math.round((maxSale - o.sale) * 100) / 100,
    }));
}

export function hasComparison(product) {
  return product.stores.length > 1;
}

export function multiStoreProducts(products) {
  return products.filter(hasComparison);
}

export function compareStats(products) {
  // How much a shopper saves by picking the cheapest store instead of the
  // most expensive one, summed across every product sold at 2+ stores.
  const multi = multiStoreProducts(products);
  let totalGap = 0;
  let gapCount = 0;
  for (const p of multi) {
    const prices = p.stores.map((o) => o.sale);
    const gap = Math.round((Math.max(...prices) - Math.min(...prices)) * 100) / 100;
    totalGap = Math.round((totalGap + gap) * 100) / 100;
    if (gap > 0) gapCount++;
  }
  return {
    multiCount: multi.length,
    gapCount,
    totalGap,
    bestGapProduct: multi
      .map((p) => {
        const prices = p.stores.map((o) => o.sale);
        return { id: p.id, name: p.name, gap: Math.round((Math.max(...prices) - Math.min(...prices)) * 100) / 100 };
      })
      .sort((a, b) => b.gap - a.gap)[0] || null,
  };
}

export function storeCoverage(products, stores) {
  // Per store: how many products it carries a price for, and how many times
  // it is the cheapest.
  return stores.map((store) => {
    let offers = 0;
    let cheapest = 0;
    for (const p of products) {
      const mine = p.stores.find((o) => o.store === store);
      if (!mine) continue;
      offers++;
      if (mine === bestOffer(p)) cheapest++;
    }
    return { store, offers, cheapest };
  });
}
