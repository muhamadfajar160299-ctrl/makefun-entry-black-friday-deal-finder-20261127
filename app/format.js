// Small formatting helpers for prices and discounts.
export function money(value) {
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, "");
}

export function moneyExact(value) {
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

export function savedAmount(deal) {
  return deal.was - deal.sale;
}

export function signalClass(signal) {
  if (signal === "NEW LOW") return "sig-new";
  if (signal === "STRONG") return "sig-strong";
  if (signal === "ROUTINE") return "sig-routine";
  return "sig-inflated";
}

export function signalBlurb(signal) {
  if (signal === "NEW LOW") return "Lowest price ever tracked";
  if (signal === "STRONG") return "A genuinely strong price";
  if (signal === "ROUTINE") return "An ordinary sale price";
  return "Usual price was raised first";
}
