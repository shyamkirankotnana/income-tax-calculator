import { animate, utils } from "animejs";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initSmoothScroll() {
  if (reducedMotion) return null;
  const lenis = new Lenis({ autoRaf: false, lerp: 0.12 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function initScrollFx() {
  if (reducedMotion) return;
  gsap.utils.toArray("[data-parallax]").forEach((el) => {
    gsap.to(el, {
      y: () => Number(el.dataset.parallax) * 220,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
  });

  const reveals = gsap.utils.toArray(".reveal");
  gsap.set(reveals, { opacity: 0, y: 48, scale: 0.94 });
  ScrollTrigger.batch(reveals, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => gsap.to(batch, {
      opacity: 1, y: 0, scale: 1,
      rotation: () => gsap.utils.random(-1.2, 1.2),
      duration: 0.7,
      ease: "back.out(1.8)",
      stagger: 0.09
    })
  });
}

export { gsap, ScrollTrigger };

const ticks = new WeakMap();
export function tick(el, to, fmt) {
  if (!el) return;
  const st = ticks.get(el) || { v: 0, anim: null };
  ticks.set(el, st);
  if (st.anim) st.anim.pause();
  if (reducedMotion || Math.abs(st.v - to) < 1) {
    st.v = to;
    el.textContent = fmt(to);
    return;
  }
  st.anim = animate(st, {
    v: to,
    duration: 650,
    ease: "outExpo",
    onUpdate: () => { el.textContent = fmt(st.v); },
    onComplete: () => { el.textContent = fmt(to); }
  });
}

export function pop(el, amount = 1.12) {
  if (reducedMotion || !el) return;
  animate(el, { scale: [{ to: amount, duration: 120 }, { to: 1, duration: 500, ease: "outElastic(1, .5)" }] });
}

export function slam(el) {
  if (reducedMotion || !el) return;
  animate(el, {
    scale: { from: 2.4, to: 1 },
    opacity: { from: 0, to: 1 },
    duration: 520,
    ease: "outBack(2)"
  });
}

export function confetti(x, y, count = 26) {
  if (reducedMotion) return;
  const layer = document.getElementById("fx");
  const colors = ["#FFC93C", "#FF3D81", "#00C9A7", "#3FA9F5", "#FF7A1A", "#FFF3DC"];
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    p.className = "confetti";
    p.style.left = x + "px";
    p.style.top = y + "px";
    p.style.background = colors[i % colors.length];
    layer.appendChild(p);
    animate(p, {
      x: utils.random(-180, 180),
      y: [{ to: utils.random(-200, -60), duration: 420, ease: "outQuad" }, { to: utils.random(120, 280), duration: 800, ease: "inQuad" }],
      rotate: utils.random(-540, 540),
      opacity: [{ to: 1, duration: 900 }, { to: 0, duration: 320 }],
      onComplete: () => p.remove()
    });
  }
}

export function confettiFrom(el, count) {
  const r = el.getBoundingClientRect();
  confetti(r.left + r.width / 2, r.top + r.height / 2, count);
}

export function floatText(text, el, good) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight) return;
  const t = document.createElement("span");
  t.className = "pop-float";
  t.textContent = text;
  t.style.left = Math.max(8, Math.min(r.left + 8, window.innerWidth - 220)) + "px";
  t.style.top = r.top - 8 + "px";
  t.style.background = good ? "#00C9A7" : "#FF3D81";
  t.style.color = good ? "#170B26" : "#FFF3DC";
  document.getElementById("fx").appendChild(t);
  if (reducedMotion) { setTimeout(() => t.remove(), 1400); return; }
  animate(t, {
    y: -56,
    scale: [{ from: 0.4, to: 1.1, duration: 220 }, { to: 1, duration: 200 }],
    opacity: [{ to: 1, duration: 900 }, { to: 0, duration: 400 }],
    ease: "outQuad",
    onComplete: () => t.remove()
  });
}

let pressed = null;
function release() {
  if (!pressed) return;
  const k = pressed;
  pressed = null;
  k.classList.remove("is-pressed");
  if (!reducedMotion) animate(k, { scale: 1, duration: 650, ease: "outElastic(1, .4)" });
}

export function initKeySquash() {
  document.addEventListener("pointerdown", (e) => {
    const k = e.target.closest(".key");
    if (!k) return;
    pressed = k;
    k.classList.add("is-pressed");
    if (!reducedMotion) animate(k, { scale: 0.94, duration: 90, ease: "outQuad" });
  });
  ["pointerup", "pointercancel"].forEach((t) => document.addEventListener(t, release));
}
