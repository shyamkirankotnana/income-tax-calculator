import { $ } from "./state.js";
import { fINR } from "./format.js";
import { tick } from "./motion.js";

export function initMobileBar(lenis) {
  const bar = $("mbar");
  const toggle = $("mbar-toggle");
  const panel = $("mbar-panel");
  bar.classList.add("is-hidden");

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
  });

  $("mbar-jump").addEventListener("click", (e) => {
    e.preventDefault();
    toggle.setAttribute("aria-expanded", "false");
    panel.hidden = true;
    if (lenis) lenis.scrollTo("#arena", { offset: -16 });
    else $("arena").scrollIntoView({ behavior: "auto", block: "start" });
  });

  let arenaVisible = true;
  const update = () => bar.classList.toggle("is-hidden", arenaVisible || document.body.classList.contains("drawer-open"));
  new IntersectionObserver((entries) => {
    arenaVisible = entries[0].isIntersecting;
    update();
  }, { threshold: 0.2 }).observe($("arena"));
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

export function renderMobileBar(newRes, oldRes, verdict, cb) {
  tick($("mbar-new"), newRes.totalTax, fINR);
  tick($("mbar-old"), oldRes.totalTax, fINR);
  const diff = oldRes.totalTax - newRes.totalTax;
  $("mbar-win").textContent = diff > 0 ? "NEW saves " + fINR(diff) : diff < 0 ? "OLD saves " + fINR(-diff) : "Draw";
  $("mbar-verdict").textContent = verdict;
  $("mbar-monthly").textContent = "Monthly TDS: new " + fINR(newRes.totalTax / 12) + ", old " + fINR(oldRes.totalTax / 12) + ".";
  $("mbar-be").textContent = cb.label;
}
