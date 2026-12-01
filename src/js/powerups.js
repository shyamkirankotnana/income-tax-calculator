import { $, readInputs } from "./state.js";
import { fINR } from "./format.js";
import { animate } from "animejs";
import { pop, confettiFrom, reducedMotion } from "./motion.js";

const prevState = new Map();
let prevCount = -1;
let lenisRef = null;
let lastFocus = null;

function capsFor(inputs) {
  const o = window.TAX_RULES_2026_27.oldRegime;
  const senior = inputs.age === "60to79" || inputs.age === "80plus";
  return {
    sec80C: o.caps.sec80C,
    sec80CCD1B: o.caps.sec80CCD1B,
    sec80DSelf: senior ? o.caps.health80D_selfSenior : o.caps.health80D_selfNormal,
    sec80DParents: inputs.parentsSenior ? o.caps.health80D_parentsSenior : o.caps.health80D_parentsNormal,
    homeLoanInterest: o.caps.homeLoanInterestSelfOccupied,
    savingsInterest: senior ? o.caps.savings80TTB : o.caps.savings80TTA,
    professionalTax: o.professionalTaxMax
  };
}

function setOpen(open) {
  const drawer = $("powerups");
  const scrim = $("pu-scrim");
  drawer.classList.toggle("is-open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  drawer.inert = !open;
  scrim.hidden = !open;
  $("pu-open").setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
  document.body.classList.toggle("drawer-open", open);
  if (lenisRef) open ? lenisRef.stop() : lenisRef.start();
  if (open) {
    lastFocus = document.activeElement;
    setTimeout(() => $("hraReceived").focus({ preventScroll: true }), reducedMotion ? 0 : 320);
  } else if (lastFocus) {
    lastFocus.focus({ preventScroll: true });
  }
}

export function initPowerUps(lenis) {
  lenisRef = lenis;
  $("pu-open").addEventListener("click", () => setOpen(true));
  $("pu-close").addEventListener("click", () => setOpen(false));
  $("pu-done").addEventListener("click", () => setOpen(false));
  $("pu-scrim").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("powerups").classList.contains("is-open")) setOpen(false);
  });
  document.querySelectorAll(".pu-max").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = $(btn.dataset.for);
      const caps = capsFor(readInputs());
      input.value = caps[btn.dataset.for];
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });
}

export function renderPowerUps(inputs, oldRes, newRes, cb) {
  const caps = capsFor(inputs);
  let count = 0;

  document.querySelectorAll(".pu-card").forEach((card) => {
    const key = card.dataset.pu;
    let on;
    let maxed = false;
    if (key === "hra") {
      on = inputs.hraReceived > 0 || inputs.rentPaid > 0;
      $("hra-note").textContent = "HRA exempt: " + fINR(oldRes.hraExempt) +
        (inputs.basicDa > 0 ? "." : ". Needs Basic + DA too (in Your income).");
    } else {
      const v = inputs[key] || 0;
      on = v > 0;
      if (card.dataset.cap) {
        const cap = caps[key];
        maxed = v >= cap;
        const fill = card.querySelector(".meter-fill");
        fill.style.width = Math.min(100, (v / cap) * 100) + "%";
        fill.classList.toggle("is-full", maxed);
        const btn = card.querySelector(".pu-max");
        btn.textContent = maxed ? "Maxed" : "Max " + fINR(cap);
        btn.classList.toggle("is-on", maxed);
      }
    }
    if (on) count++;
    card.classList.toggle("is-on", on);
    card.classList.toggle("is-maxed", maxed);

    const prev = prevState.get(key);
    const stamped = maxed || (on && !card.dataset.cap);
    if (prev && !prev.stamped && stamped) {
      const stamp = card.querySelector(".pu-stamp");
      if (!reducedMotion) {
        animate(stamp, { scale: { from: 2.6, to: 1 }, opacity: { from: 0, to: 1 }, duration: 420, ease: "outBack(2.4)" });
      }
      confettiFrom(stamp, 14);
    }
    prevState.set(key, { stamped });
  });

  const total = document.querySelectorAll(".pu-card").length;
  $("pu-count").textContent = count + "/" + total;
  if (prevCount !== -1 && count !== prevCount) pop($("pu-count"), 1.3);
  prevCount = count;

  $("pu-score-new").textContent = fINR(newRes.totalTax);
  $("pu-score-old").textContent = fINR(oldRes.totalTax);
  const fill = $("pu-be-fill");
  fill.style.width = cb.pct + "%";
  fill.classList.toggle("is-full", cb.full);
  $("pu-be-msg").textContent = cb.label;
}
