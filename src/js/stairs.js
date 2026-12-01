import { $ } from "./state.js";
import { fINR, shortINR, lakhLabel } from "./format.js";
import { animate, stagger } from "animejs";
import { reducedMotion } from "./motion.js";

const MAX_COINS = 16;
const SHIELD_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" fill="#FFF3DC" stroke="#170B26" stroke-width="2.4" stroke-linejoin="round"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="#170B26" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLUS_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FF3D81" stroke="#170B26" stroke-width="2.4"/><path d="M12 7v10M7 12h10" stroke="#FFF3DC" stroke-width="2.6" stroke-linecap="round"/></svg>';

function newSteps() {
  let prev = 0;
  return window.TAX_RULES_2026_27.newRegime.slabs.map((s) => {
    const step = { from: prev, to: s.upto, rate: s.rate };
    prev = s.upto;
    return step;
  });
}

function oldSteps(age) {
  const o = window.TAX_RULES_2026_27.oldRegime;
  const ex = age === "below60" ? o.exemption.below60 : age === "60to79" ? o.exemption.senior60to79 : o.exemption.superSenior80plus;
  const bp = o.bandBreakpoints;
  const rt = o.bandRates;
  return [
    { from: 0, to: ex, rate: 0 },
    { from: ex, to: Math.max(ex, bp.p1), rate: rt.r1 },
    { from: Math.max(ex, bp.p1), to: bp.p2, rate: rt.r2 },
    { from: bp.p2, to: Infinity, rate: rt.r3 }
  ].filter((s) => s.to > s.from);
}

function niceUnit(maxAmount) {
  const raw = Math.max(1, maxAmount / 8);
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / pow;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
}

function coinCount(amount, unit) {
  if (amount <= 0) return 0;
  return Math.min(MAX_COINS, Math.max(1, Math.round(amount / unit)));
}

function buildPlan(res, steps, unit) {
  const cols = steps.map((s) => {
    const row = res.slabBreakdown.find((b) => b.from === s.from && b.to === s.to);
    const tax = row ? row.slabTax : 0;
    const hit = row ? row.slabIncome > 0 : false;
    return { step: s, tax, hit, coins: new Array(coinCount(tax, unit)).fill("coin") };
  });

  const blockedAmt = res.rebate + res.marginalReliefRebate;
  let blocked = res.taxAfterRebate === 0
    ? cols.reduce((n, c) => n + c.coins.length, 0)
    : blockedAmt > 0 ? Math.max(1, Math.round(blockedAmt / unit)) : 0;
  for (let i = cols.length - 1; i >= 0 && blocked > 0; i--) {
    for (let j = cols[i].coins.length - 1; j >= 0 && blocked > 0; j--) {
      cols[i].coins[j] = "coin blocked";
      blocked--;
    }
  }

  const extras = [];
  const sur = coinCount(res.surcharge + res.marginalReliefSurcharge, unit);
  const surBlocked = res.marginalReliefSurcharge > 0 ? Math.min(sur, Math.max(1, Math.round(res.marginalReliefSurcharge / unit))) : 0;
  for (let i = 0; i < sur; i++) extras.push(i < sur - surBlocked ? "coin sur" : "coin blocked");
  for (let i = 0; i < coinCount(res.cess, unit); i++) extras.push("coin cess");

  let top = -1;
  cols.forEach((c, i) => { if (c.hit) top = i; });
  return { cols, extras, top };
}

function stepLabel(s) {
  if (s.to === Infinity) return lakhLabel(s.from) + "+";
  return (s.from === 0 ? "0" : lakhLabel(s.from)) + "–" + lakhLabel(s.to);
}

function ensureColumns(container, count, regime) {
  container.className = "stairs " + regime;
  if (container.children.length === count) return;
  container.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const col = document.createElement("div");
    col.className = "step-col";
    col.innerHTML = '<div class="coin-pile"></div><div class="step-block"><span class="rate"></span><span class="amt"></span></div><div class="step-label"></div>';
    container.appendChild(col);
  }
}

function reconcileCoins(pile, types) {
  const existing = pile.children;
  const added = [];
  for (let i = 0; i < types.length; i++) {
    if (i < existing.length) {
      if (existing[i].className !== types[i]) existing[i].className = types[i];
    } else {
      const c = document.createElement("i");
      c.className = types[i];
      pile.appendChild(c);
      added.push(c);
    }
  }
  while (pile.children.length > types.length) pile.lastChild.remove();
  return added;
}

function renderRegime(regime, res, steps, unit) {
  const container = $("stairs-" + regime);
  const plan = buildPlan(res, steps, unit);
  ensureColumns(container, steps.length + 1, regime);
  const cols = container.children;
  let dropped = [];

  plan.cols.forEach((c, i) => {
    const col = cols[i];
    col.className = "step-col" + (c.hit ? " is-hit" : "") + (i === plan.top ? " is-top" : "");
    col.setAttribute("aria-label", stepLabel(c.step) + " at " + Math.round(c.step.rate * 100) + "%: " + fINR(c.tax));
    const block = col.querySelector(".step-block");
    block.style.height = 28 + c.step.rate * 420 + "px";
    block.querySelector(".rate").textContent = Math.round(c.step.rate * 100) + "%";
    block.querySelector(".amt").textContent = c.tax > 0 ? shortINR(c.tax) : "";
    col.querySelector(".step-label").textContent = stepLabel(c.step);
    dropped = dropped.concat(reconcileCoins(col.querySelector(".coin-pile"), c.coins));
  });

  const ex = cols[cols.length - 1];
  ex.className = "step-col extras";
  const exBlock = ex.querySelector(".step-block");
  exBlock.style.height = "28px";
  exBlock.querySelector(".rate").textContent = "+";
  exBlock.querySelector(".amt").textContent = "";
  ex.querySelector(".step-label").textContent = "Extras";
  ex.setAttribute("aria-label", "Surcharge " + fINR(res.surcharge) + ", cess " + fINR(res.cess));
  dropped = dropped.concat(reconcileCoins(ex.querySelector(".coin-pile"), plan.extras));

  if (!reducedMotion && dropped.length) {
    animate(dropped, {
      y: { from: -140, to: 0 },
      opacity: { from: 0, to: 1 },
      duration: 650,
      ease: "outBounce",
      delay: stagger(35)
    });
  }

  $("stairs-" + regime + "-total").textContent = fINR(res.totalTax);
  renderShields($("shields-" + regime), res);
}

function renderShields(el, res) {
  const items = [];
  if (res.rebate > 0) items.push(["shield", SHIELD_SVG, "Rebate blocks " + fINR(res.rebate)]);
  if (res.marginalReliefRebate > 0) items.push(["shield", SHIELD_SVG, "Marginal relief blocks " + fINR(res.marginalReliefRebate)]);
  if (res.surcharge > 0 || res.surchargeRate > 0) items.push(["shield extra", PLUS_SVG, "Surcharge " + (res.surchargeRate * 100).toFixed(0) + "% adds " + fINR(res.surcharge)]);
  if (res.marginalReliefSurcharge > 0) items.push(["shield", SHIELD_SVG, "Surcharge relief blocks " + fINR(res.marginalReliefSurcharge)]);
  if (res.cess > 0) items.push(["shield extra", PLUS_SVG, "4% cess adds " + fINR(res.cess)]);
  if (!items.length) items.push(["shield none", "", res.taxableIncome > 0 ? "No tax on this step yet. Nothing to block." : "No income yet. The stairs are empty."]);
  el.innerHTML = items.map(([cls, icon, text]) => '<span class="' + cls + '">' + icon + text + "</span>").join("");
}

export function renderStairs(newRes, oldRes, age) {
  const nSteps = newSteps();
  const oSteps = oldSteps(age);
  const biggest = Math.max(
    ...newRes.slabBreakdown.map((b) => b.slabTax),
    ...oldRes.slabBreakdown.map((b) => b.slabTax),
    newRes.surcharge + newRes.cess,
    oldRes.surcharge + oldRes.cess,
    1
  );
  const unit = niceUnit(biggest);
  $("coin-unit").textContent = "1 coin ≈ " + fINR(unit);
  renderRegime("new", newRes, nSteps, unit);
  renderRegime("old", oldRes, oSteps, unit);
}
