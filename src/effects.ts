import { animate as anime, stagger } from "animejs";
import { animate, hover, inView, press, scroll } from "motion";

const done = new WeakSet<Element>();
const panelText = new WeakMap<Element, string>();

// leave alone anything the site already moves with CSS
const free = (el: Element) => getComputedStyle(el).transform === "none";
const first = (el: Element) => !done.has(el) && !!done.add(el);

function scan() {
  // anime.js: top text comes in one piece after another
  const h1 = document.querySelector("#root h1");
  const hero = h1?.parentElement;
  if (h1 && hero && first(h1)) {
    const items = Array.from(hero.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && !el.querySelector(".hs-tilt, canvas") &&
        !el.matches(".hs-tilt, canvas") && free(el)
    );
    anime(items, { opacity: [0, 1], y: [40, 0], delay: stagger(140), duration: 900, ease: "outExpo" });
  }

  // Motion: headings and text rise as you scroll to them
  document.querySelectorAll<HTMLElement>("#root h2, #root h3, #root section p").forEach((el) => {
    if (hero?.contains(el) || el.closest(".pin, .deck, .core-panel") || !free(el) || !first(el)) return;
    el.style.opacity = "0";
    inView(el, () => {
      animate(el, { opacity: [0, 1], y: [36, 0] }, { duration: 0.7, ease: "easeOut" });
    });
  });

  // anime.js: bullet points slide in each time the topic changes
  document.querySelectorAll(".core-panel").forEach((panel) => {
    const text = panel.textContent ?? "";
    if (panelText.get(panel) === text) return;
    panelText.set(panel, text);
    const lines = panel.querySelectorAll("p, li");
    if (lines.length) anime(lines, { opacity: [0, 1], x: [-24, 0], delay: stagger(80), duration: 500, ease: "outCubic" });
  });

  // Motion: springy buttons and links
  document.querySelectorAll<HTMLElement>("#root button, #root a").forEach((el) => {
    if (!free(el) || !first(el)) return;
    const to = (scale: number) => {
      animate(el, { scale }, { type: "spring", stiffness: 400, damping: 18 });
    };
    hover(el, () => { to(1.05); return () => to(1); });
    press(el, () => { to(0.94); return () => to(1); });
  });
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // Motion: progress bar at the top of the page
  const bar = document.createElement("div");
  bar.style.cssText =
    "position:fixed;top:0;left:0;right:0;height:3px;z-index:9999;pointer-events:none;" +
    "transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#8a929d,#2b3038)";
  document.body.appendChild(bar);
  scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));

  let waiting = false;
  const queue = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; scan(); });
  };
  new MutationObserver(queue).observe(document.getElementById("root")!, {
    childList: true, subtree: true, characterData: true,
  });
  queue();
}