import { $ } from "./state.js";
import { fINR } from "./format.js";
import { tick, pop, slam, confettiFrom } from "./motion.js";

let lastWinner = null;
let lastPop = 0;

export function verdictText(newRes, oldRes) {
  const diff = oldRes.totalTax - newRes.totalTax;
  if (diff > 0) return "New regime saves you " + fINR(diff) + " a year.";
  if (diff < 0) return "Old regime saves you " + fINR(-diff) + " a year.";
  return "Both regimes give the same tax.";
}

export function winnerOf(newRes, oldRes) {
  const diff = oldRes.totalTax - newRes.totalTax;
  return diff > 0 ? "new" : diff < 0 ? "old" : "draw";
}

export function renderArena(newRes, oldRes) {
  const max = Math.max(newRes.totalTax, oldRes.totalTax);
  $("bar-new").style.width = (max > 0 ? (newRes.totalTax / max) * 100 : 0) + "%";
  $("bar-old").style.width = (max > 0 ? (oldRes.totalTax / max) * 100 : 0) + "%";

  tick($("tax-new"), newRes.totalTax, fINR);
  tick($("tax-old"), oldRes.totalTax, fINR);
  $("sub-new").textContent = fINR(newRes.totalTax / 12) + " / month · " + newRes.effectiveRate.toFixed(2) + "%";
  $("sub-old").textContent = fINR(oldRes.totalTax / 12) + " / month · " + oldRes.effectiveRate.toFixed(2) + "%";

  const winner = winnerOf(newRes, oldRes);
  const fNew = $("fighter-new");
  const fOld = $("fighter-old");
  fNew.classList.toggle("is-winner", winner === "new");
  fNew.classList.toggle("is-loser", winner === "old");
  fOld.classList.toggle("is-winner", winner === "old");
  fOld.classList.toggle("is-loser", winner === "new");
  document.querySelector(".score.new").classList.toggle("is-win", winner === "new");
  document.querySelector(".score.old").classList.toggle("is-win", winner === "old");

  const sticker = $("save-sticker");
  const diff = Math.abs(oldRes.totalTax - newRes.totalTax);
  const hasIncome = newRes.grossTotalIncome > 0 || oldRes.grossTotalIncome > 0;
  sticker.classList.toggle("is-draw", winner === "draw");
  tick($("save-amt"), diff, fINR);
  $("save-with").textContent =
    winner === "new" ? "with the NEW regime" :
    winner === "old" ? "with the OLD regime" :
    hasIncome ? "It's a draw. Same tax." : "pick a salary to fight";
  sticker.querySelector(".save-top").textContent = winner === "draw" ? (hasIncome ? "DRAW!" : "READY?") : "YOU SAVE";

  $("verdict").textContent = verdictText(newRes, oldRes);

  if (lastWinner !== null && winner !== lastWinner) {
    slam(sticker);
    const crown = winner === "new" ? $("crown-new") : winner === "old" ? $("crown-old") : null;
    if (crown) {
      pop(crown, 1.4);
      confettiFrom(crown, 30);
    }
  } else if (lastWinner !== null && Date.now() - lastPop > 300) {
    lastPop = Date.now();
    pop(sticker, 1.06);
  }
  lastWinner = winner;
}

export function comeback(be, oldRes, newRes) {
  if (newRes.grossTotalIncome === 0 && oldRes.grossTotalIncome === 0) {
    return { pct: 0, full: false, label: "Enter a salary to start the battle." };
  }
  if (be.alreadyBetter) {
    return { pct: 100, full: true, label: "Old regime is level or ahead. Comeback complete!" };
  }
  if (!be.feasible) {
    return { pct: 0, full: false, label: "New regime is unbeatable at this income." };
  }
  const have = oldRes.totalDeductions;
  const pct = have + be.needed > 0 ? Math.min(99, Math.floor((have / (have + be.needed)) * 100)) : 0;
  return { pct, full: false, label: "Add " + fINR(be.needed) + " more deductions and the old regime wins." };
}

export function breakevenText(be) {
  if (be.alreadyBetter) {
    return "Old regime is already equal to or better than new regime. No extra deductions needed.";
  }
  if (!be.feasible) {
    return "At this income level the new regime wins no matter how many deductions you add.";
  }
  return "To match the new regime in the old regime, you would need about " +
    fINR(be.needed) + " more in old-regime deductions (on top of what you already entered).";
}

export function renderBreakeven(cb, be) {
  const fill = $("be-fill");
  fill.style.width = cb.pct + "%";
  fill.classList.toggle("is-full", cb.full);
  $("be-meter").setAttribute("aria-valuenow", String(cb.pct));
  $("be-pct").textContent = cb.pct + "%";
  $("be-label").textContent = cb.label;
  $("breakeven").textContent = breakevenText(be);
}
