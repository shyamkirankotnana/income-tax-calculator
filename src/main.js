import "./styles/base.css";
import "./styles/components.css";
import "./styles/hero.css";
import "./styles/sections.css";

import { $, INPUT_FIELDS, readInputs, writeInputs, readUrl, scheduleUrlUpdate } from "./js/state.js";
import { fINR } from "./js/format.js";
import { initSmoothScroll, initScrollFx, initKeySquash, floatText } from "./js/motion.js";
import { renderArena, renderBreakeven, comeback, verdictText } from "./js/arena.js";
import { renderStairs } from "./js/stairs.js";
import { renderBoard } from "./js/scoreboard.js";
import { initPowerUps, renderPowerUps } from "./js/powerups.js";
import { initSlider, syncSlider } from "./js/slider.js";
import { initStory, renderStory } from "./js/story.js";
import { initMobileBar, renderMobileBar } from "./js/mobilebar.js";
import { initActions } from "./js/actions.js";
import { runSelfTests, renderSelfTests, logSelfTests } from "./js/selftest.js";

const calc = window.TaxCalc;
let committed = null;

function recalc() {
  const inputs = readInputs();
  const newRes = calc.computeNew(inputs);
  const oldRes = calc.computeOld(inputs);
  const be = calc.breakEvenDeductions(inputs);
  const cb = comeback(be, oldRes, newRes);

  renderArena(newRes, oldRes);
  renderBreakeven(cb, be);
  renderBoard($("new-card"), newRes, "New Regime", "Default", "new");
  renderBoard($("old-card"), oldRes, "Old Regime", "With deductions", "old");
  renderStairs(newRes, oldRes, inputs.age);
  renderPowerUps(inputs, oldRes, newRes, cb);
  syncSlider(inputs, newRes);
  renderStory(newRes);
  renderMobileBar(newRes, oldRes, verdictText(newRes, oldRes), cb);

  scheduleUrlUpdate(inputs);
  return { newRes, oldRes };
}

function onCommit(e) {
  const { newRes, oldRes } = recalc();
  if (committed) {
    const dNew = newRes.totalTax - committed.newTax;
    const dOld = oldRes.totalTax - committed.oldTax;
    const anchor = e.target.closest(".pu-card, .field") || e.target;
    const parts = [];
    if (Math.abs(dOld) >= 1) parts.push(["OLD " + (dOld < 0 ? "−" : "+") + fINR(Math.abs(dOld)), dOld < 0]);
    if (Math.abs(dNew) >= 1) parts.push(["NEW " + (dNew < 0 ? "−" : "+") + fINR(Math.abs(dNew)), dNew < 0]);
    parts.forEach(([text, good], i) => setTimeout(() => floatText(text, anchor, good), i * 160));
  }
  committed = { newTax: newRes.totalTax, oldTax: oldRes.totalTax };
}

function init() {
  const urlState = readUrl();
  if (urlState) writeInputs(urlState);

  const lenis = initSmoothScroll();
  initKeySquash();
  initSlider();
  initPowerUps(lenis);
  initMobileBar(lenis);
  initActions(recalc);

  INPUT_FIELDS.forEach((k) => {
    const el = $(k);
    if (!el) return;
    el.addEventListener("input", recalc);
    el.addEventListener("change", onCommit);
  });

  const first = recalc();
  committed = { newTax: first.newRes.totalTax, oldTax: first.oldRes.totalTax };

  initStory();
  initScrollFx();

  if (window.location.search.indexOf("selftest=1") !== -1) {
    const results = runSelfTests(calc);
    renderSelfTests($("selftest"), results);
    logSelfTests(results);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
