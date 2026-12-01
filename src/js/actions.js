import { $, readInputs, writeInputs, writeUrl, DEFAULTS } from "./state.js";
import { fINR } from "./format.js";
import { confettiFrom } from "./motion.js";

let flashTimer = null;
export function flash(msg) {
  const el = $("flash");
  if (!el) return;
  el.textContent = msg;
  if (flashTimer) clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { el.textContent = ""; }, 2500);
}

function copyResult() {
  const inputs = readInputs();
  const n = window.TaxCalc.computeNew(inputs);
  const o = window.TaxCalc.computeOld(inputs);
  const lines = [
    "Income Tax Calculator — Tax Year 2026-27",
    "Age band: " + inputs.age,
    "Gross salary: " + fINR(inputs.grossSalary),
    "Other income: " + fINR(inputs.otherIncome),
    "",
    "NEW regime:",
    "  Taxable income: " + fINR(n.taxableIncome),
    "  Total tax: " + fINR(n.totalTax),
    "  Monthly TDS: " + fINR(n.totalTax / 12),
    "  Effective rate: " + n.effectiveRate.toFixed(2) + "%",
    "",
    "OLD regime:",
    "  Taxable income: " + fINR(o.taxableIncome),
    "  Total tax: " + fINR(o.totalTax),
    "  Monthly TDS: " + fINR(o.totalTax / 12),
    "  Effective rate: " + o.effectiveRate.toFixed(2) + "%",
    "",
    $("verdict").textContent,
    "",
    "Source: https://shyamkotnana.com/tools/income-tax-calculator/"
  ];
  const text = lines.join("\n");
  navigator.clipboard && navigator.clipboard.writeText(text).then(() => {
    flash("Copied to clipboard.");
    confettiFrom($("copy-btn"), 18);
  }, () => {
    flash("Could not copy. Select and copy manually.");
  });
}

function shareLink() {
  writeUrl(readInputs());
  navigator.clipboard && navigator.clipboard.writeText(window.location.href).then(() => {
    flash("Link copied to clipboard.");
    confettiFrom($("share-btn"), 18);
  }, () => {
    flash("Could not copy link.");
  });
}

export function initActions(recalc) {
  $("copy-btn").addEventListener("click", copyResult);
  $("share-btn").addEventListener("click", shareLink);
  $("reset-btn").addEventListener("click", () => {
    writeInputs(DEFAULTS);
    window.history.replaceState(null, "", window.location.pathname);
    recalc();
    flash("Reset.");
  });
}
