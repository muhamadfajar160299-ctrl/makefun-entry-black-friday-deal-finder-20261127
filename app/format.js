// Money and discount formatting. One job: turn numbers into the strings
// the site shows, always the same way.
export function money(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "—";
  const cents = Math.round(v * 100) % 100;
  const whole = Math.floor(Math.abs(v)).toLocaleString("en-US");
  const sign = v < 0 ? "-" : "";
  return cents === 0 ? `${sign}$${whole}` : `${sign}$${whole}.${String(cents).padStart(2, "0")}`;
}

export function pctOff(sale, was) {
  const s = Number(sale);
  const w = Number(was);
  if (!Number.isFinite(s) || !Number.isFinite(w) || w <= 0 || s >= w) return 0;
  return Math.round(((w - s) / w) * 100);
}

export function saved(sale, was) {
  const s = Number(sale);
  const w = Number(was);
  if (!Number.isFinite(s) || !Number.isFinite(w) || w <= s) return 0;
  return Math.round((w - s) * 100) / 100;
}

export function signalLabel(signal) {
  if (signal === "NEW LOW") return "New low";
  if (signal === "STRONG") return "Strong deal";
  return "Routine sale";
}
