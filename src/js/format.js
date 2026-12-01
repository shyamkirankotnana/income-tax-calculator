export const fINR = (x) => window.TaxCalc.formatINR(x);

export function shortINR(x) {
  const n = Math.round(x);
  if (n < 1000) return "₹" + n;
  if (n < 100000) return "₹" + trim(n / 1000, 1) + "K";
  if (n < 10000000) return "₹" + trim(n / 100000, 2) + "L";
  return "₹" + trim(n / 10000000, 2) + "Cr";
}

export function lakhLabel(n) {
  if (n >= 10000000) return trim(n / 10000000, 2) + "Cr";
  return trim(n / 100000, 2) + "L";
}

export function lakhWords(n) {
  if (!n || n < 1000) return "";
  if (n < 100000) return trim(n / 1000, 1) + " thousand";
  if (n < 10000000) return trim(n / 100000, 2) + " lakh";
  return trim(n / 10000000, 2) + " crore";
}

function trim(v, d) {
  return String(Number(v.toFixed(d)));
}
