import { $ } from "./state.js";
import { fINR } from "./format.js";
import { tick, reducedMotion, gsap, ScrollTrigger } from "./motion.js";

function setStep(i) {
  document.querySelectorAll("#story .frame").forEach((f) => f.classList.toggle("is-active", Number(f.dataset.step) === i));
  document.querySelectorAll("#story-steps li").forEach((li, n) => li.classList.toggle("is-active", n === i));
}

export function initStory() {
  setStep(0);
  if (reducedMotion) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 980px)", () => {
    const story = $("story");
    story.classList.add("is-pinned");
    let current = 0;
    const st = ScrollTrigger.create({
      trigger: story,
      start: "top top",
      end: "+=1800",
      pin: story.querySelector(".story-pin"),
      onUpdate: (self) => {
        const i = Math.min(3, Math.floor(self.progress * 4));
        if (i === current) return;
        current = i;
        setStep(i);
        const frame = story.querySelector('.frame[data-step="' + i + '"]');
        gsap.fromTo(frame, { y: 40, rotation: i % 2 ? 3 : -3, scale: 0.92 }, { y: 0, rotation: 0, scale: 1, duration: 0.5, ease: "back.out(2)" });
      }
    });
    return () => {
      st.kill();
      story.classList.remove("is-pinned");
      document.querySelectorAll("#story .frame").forEach((f) => f.classList.add("is-active"));
      setStep(0);
    };
  });
  mm.add("(max-width: 979px)", () => {
    document.querySelectorAll("#story .frame").forEach((f) => f.classList.add("is-active"));
  });
}

export function renderStory(newRes) {
  tick($("st-gross"), newRes.grossTotalIncome, fINR);
  tick($("st-taxable"), newRes.taxableIncome, fINR);
  tick($("st-slab"), newRes.slabTax, fINR);
  tick($("st-total"), newRes.totalTax, fINR);
  $("st-ded").textContent = fINR(newRes.totalDeductions);
  let top = 0;
  newRes.slabBreakdown.forEach((b) => { if (b.slabIncome > 0) top = b.rate; });
  $("st-top").textContent = Math.round(top * 100) + "%";
  $("st-shield").textContent = fINR(newRes.rebate + newRes.marginalReliefRebate + newRes.marginalReliefSurcharge);
  $("st-extra").textContent = fINR(newRes.surcharge + newRes.cess);
}
