import { fINR } from "./format.js";

function rangeLabel(from, to) {
  if (to === Infinity) return "Above " + fINR(from);
  return fINR(from) + " – " + fINR(to);
}

function kv(label, value, cls) {
  return '<div class="kv' + (cls ? " " + cls : "") + '"><span>' + label + "</span><span>" + value + "</span></div>";
}

export function renderBoard(el, res, title, badge, regime) {
  el.className = "card board " + regime + (el.classList.contains("reveal") ? " reveal" : "");
  let html = '<div class="board-head"><h3>' + title + '</h3><span class="badge sticker mini tilt-r">' + badge + "</span></div>";
  html += '<div class="board-body">';
  html += kv("Gross total income", fINR(res.grossTotalIncome));
  res.deductionsApplied.forEach((d) => {
    if (d.amount > 0) html += kv("- " + d.label, fINR(d.amount), "subtle");
  });
  html += kv("Total deductions", "-" + fINR(res.totalDeductions));
  html += kv("Taxable income", fINR(res.taxableIncome));

  html += "<details open><summary>Slab-wise tax</summary><div class=\"table-scroll\" style=\"border:0;margin:0;border-radius:0\"><table><thead><tr><th>Band</th><th class=\"num\">Rate</th><th class=\"num\">Taxed amount</th><th class=\"num\">Tax</th></tr></thead><tbody>";
  res.slabBreakdown.forEach((b) => {
    html += '<tr class="' + (b.slabIncome > 0 ? "hit" : "") + '"><td>' + rangeLabel(b.from, b.to) + "</td>" +
      '<td class="num led">' + (b.rate * 100).toFixed(0) + "%</td>" +
      '<td class="num">' + fINR(b.slabIncome) + "</td>" +
      '<td class="num">' + fINR(b.slabTax) + "</td></tr>";
  });
  html += "</tbody></table></div></details>";

  html += kv("Tax before rebate", fINR(res.slabTax));
  if (res.rebate > 0) html += kv("Rebate", "-" + fINR(res.rebate));
  if (res.marginalReliefRebate > 0) html += kv("Marginal relief (rebate)", "-" + fINR(res.marginalReliefRebate));
  html += kv("Tax after rebate", fINR(res.taxAfterRebate));
  if (res.surcharge > 0 || res.surchargeRate > 0) {
    html += kv("Surcharge (" + (res.surchargeRate * 100).toFixed(0) + "%)", fINR(res.surcharge));
  }
  if (res.marginalReliefSurcharge > 0) html += kv("Marginal relief (surcharge)", "-" + fINR(res.marginalReliefSurcharge));
  html += kv("Health &amp; education cess (4%)", fINR(res.cess));
  html += kv("Total tax", fINR(res.totalTax), "total");
  html += kv("Monthly TDS (approx.)", fINR(res.totalTax / 12), "subtle");
  html += kv("Effective tax rate", res.effectiveRate.toFixed(2) + "%", "subtle");
  html += "</div>";

  const details = el.querySelector("details");
  const wasOpen = details ? details.open : true;
  el.innerHTML = html;
  el.querySelector("details").open = wasOpen;
}
