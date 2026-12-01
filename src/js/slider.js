import { $ } from "./state.js";
import { lakhLabel, lakhWords } from "./format.js";
import { animate } from "animejs";
import { reducedMotion } from "./motion.js";

const KNEE_V = 800;
const KNEE_S = 3000000;
const MAX_V = 1000;
const MAX_S = 10000000;

function toSalary(v) {
  if (v <= KNEE_V) return Math.round((v / KNEE_V) * KNEE_S / 5000) * 5000;
  return Math.round((KNEE_S + ((v - KNEE_V) / (MAX_V - KNEE_V)) * (MAX_S - KNEE_S)) / 50000) * 50000;
}

function toSlider(s) {
  if (s <= KNEE_S) return (s / KNEE_S) * KNEE_V;
  return Math.min(MAX_V, KNEE_V + ((s - KNEE_S) / (MAX_S - KNEE_S)) * (MAX_V - KNEE_V));
}

function edges() {
  const r = window.TAX_RULES_2026_27.newRegime;
  const slabEdges = r.slabs.filter((s) => s.upto !== Infinity).map((s) => s.upto);
  const surcharge = r.surcharge.map((s) => s.over).filter((x) => x <= MAX_S);
  return { slabEdges, surcharge };
}

let lastLevel = null;
let toastTimer = null;

export function initSlider(onSalary) {
  const slider = $("salarySlider");
  const box = $("grossSalary");
  const { slabEdges, surcharge } = edges();
  const markers = $("salary-markers");
  markers.innerHTML = slabEdges.concat(surcharge).map((e) => {
    const special = surcharge.includes(e);
    return '<div class="marker' + (special ? " special" : "") + '" data-edge="' + e + '" style="left:' +
      (toSlider(e) / MAX_V) * 100 + '%"><span>' + lakhLabel(e) + "</span></div>";
  }).join("");

  slider.addEventListener("input", () => {
    box.value = toSalary(Number(slider.value)) || "";
    box.dispatchEvent(new Event("input", { bubbles: true }));
  });
  slider.addEventListener("change", () => box.dispatchEvent(new Event("change", { bubbles: true })));

  document.querySelectorAll("[data-salary]").forEach((chip) => {
    chip.addEventListener("click", () => {
      box.value = chip.dataset.salary;
      box.dispatchEvent(new Event("input", { bubbles: true }));
      box.dispatchEvent(new Event("change", { bubbles: true }));
      onSalary && onSalary(chip);
    });
  });
}

export function syncSlider(inputs, newRes) {
  const slider = $("salarySlider");
  if (document.activeElement !== slider) slider.value = String(toSlider(inputs.grossSalary || 0));
  slider.setAttribute("aria-valuetext", lakhWords(inputs.grossSalary) || "zero");
  $("salary-words").textContent = lakhWords(inputs.grossSalary);

  document.querySelectorAll(".marker").forEach((m) => {
    m.classList.toggle("is-passed", newRes.taxableIncome > Number(m.dataset.edge));
  });
  document.querySelectorAll("[data-salary]").forEach((c) => {
    c.classList.toggle("is-on", Number(c.dataset.salary) === inputs.grossSalary);
  });

  let level = 0;
  newRes.slabBreakdown.forEach((b, i) => { if (b.slabIncome > 0) level = i; });
  const rate = newRes.slabBreakdown[level] ? newRes.slabBreakdown[level].rate : 0;
  if (lastLevel !== null && level !== lastLevel && newRes.taxableIncome > 0) {
    showToast((level > lastLevel ? "Level up! " : "Level down: ") + "LVL " + (level + 1) + " · " + Math.round(rate * 100) + "% slab");
  }
  lastLevel = level;
}

function showToast(text) {
  const t = $("level-toast");
  t.textContent = text;
  if (toastTimer) clearTimeout(toastTimer);
  if (reducedMotion) {
    t.style.opacity = "1";
  } else {
    animate(t, { opacity: { from: 0, to: 1 }, scale: { from: 0.4, to: 1 }, rotate: { from: -12, to: -3 }, duration: 420, ease: "outBack(2)" });
  }
  toastTimer = setTimeout(() => {
    if (reducedMotion) t.style.opacity = "0";
    else animate(t, { opacity: 0, y: -16, duration: 300, ease: "inQuad", onComplete: () => { t.style.transform = ""; } });
  }, 1400);
}
