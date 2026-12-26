import { animate as anime, stagger, svg } from "animejs";
import { animate, hover, inView, press, scroll } from "motion";

const done = new WeakSet<Element>();
const panels = new WeakMap<Element, string>();
const all = (q: string) => Array.from(document.querySelectorAll<HTMLElement>(q));
const once = (q: string) => all(q).filter((el) => !done.has(el) && done.add(el));

// "translate" never fights the transforms your site already uses
const hide = (els: HTMLElement[]) => els.forEach((el) => (el.style.opacity = "0"));
function reveal(q: string, from = "0px 40px", gap = 0.1) {
  once(q).forEach((el) => {
    hide([el]);
    const i = Array.from(el.parentElement!.children).indexOf(el);
    inView(el, () => {
      animate(el, { opacity: [0, 1], translate: [from, "0px 0px"] },
        { duration: 0.7, delay: Math.min(i, 5) * gap, ease: "easeOut" });
    });
  });
}

function chat(box: Element) {
  const bubbles = Array.from(box.querySelectorAll("p"));
  anime(bubbles, { opacity: [0, 1], translate: ["0px 24px", "0px 0px"], scale: [0.9, 1],
    delay: stagger(600), duration: 500, ease: "outBack" });
}

function scan() {
  // Hero: letters rise (anime.js), the rest follows
  once("#home h1").forEach((h1) => {
    h1.setAttribute("aria-label", h1.innerText.replace(/\s+/g, " "));
    h1.querySelectorAll("b").forEach((line) => {
      const letters = Array.from(line.textContent ?? "").map((c) => {
        const s = document.createElement("span");
        s.textContent = c;
        s.style.cssText = "display:inline-block;white-space:pre";
        return s;
      });
      line.style.animation = "none";
      line.replaceChildren(...letters);
    });
    h1.style.animation = "none";
    anime(h1.querySelectorAll("b span"), { opacity: [0, 1], translate: ["0px 100%", "0px 0%"],
      delay: stagger(40, { start: 900 }), duration: 700, ease: "outExpo" });
  });
  const intro = once("#home > p, #home > .row");
  if (intro.length) {
    intro.forEach((el) => (el.style.animation = "none"));
    hide(intro);
    anime(intro, { opacity: [0, 1], translate: ["0px 30px", "0px 0px"],
      delay: stagger(200, { start: 1100 }), duration: 900, ease: "outExpo" });
  }
  // Hero card icons draw themselves
  once(".hs-card path").forEach((p) => {
    anime(svg.createDrawable(p as unknown as SVGPathElement), {
      draw: ["0 0", "0 1"], delay: 1400, duration: 1400, ease: "inOutQuad" });
  });

  reveal("#root h2, #explore .core-intro, #ai .lead, #about .lede, #about .maker, #download .get > div:first-child");
  // Showcase
  reveal("#showcase .day-intro, #showcase .deck");
  reveal("#showcase .deck-nav button", "0px 20px", 0.08);
  // Features
  reveal("#features .grid > .glass", "0px 50px", 0.08);
  // About
  reveal("#about .flow > div", "-40px 0px", 0.15);
  // Contact
  reveal("#contact .faq details, #contact .form");

  // AI Assistant: replies arrive one by one, tap the chat to replay
  once("#ai .chat").forEach((box) => {
    hide(Array.from(box.querySelectorAll("p")));
    inView(box, () => { chat(box); }, { amount: 0.4 });
    box.style.cursor = "pointer";
    press(box, () => () => chat(box));
  });
  reveal("#ai li", "40px 0px");
  all("#ai li:not([data-fx])").forEach((li) => {
    li.dataset.fx = "1";
    hover(li, () => {
      animate(li, { paddingLeft: "14px" }, { duration: 0.2 });
      return () => { animate(li, { paddingLeft: "0px" }, { duration: 0.2 }); };
    });
  });

  // Contact: fields lift on focus, shake if something is missing
  once("#contact input, #contact textarea, #contact select").forEach((field) => {
    field.addEventListener("focus", () => animate(field, { scale: 1.02 }, { type: "spring", stiffness: 300 }));
    field.addEventListener("blur", () => animate(field, { scale: 1 }, { duration: 0.2 }));
    field.addEventListener("invalid", () =>
      anime(field, { translate: ["-10px", "10px", "-6px", "6px", "0px"], duration: 450 }));
  });

  // Time Core: bullet points slide in when the topic changes
  all(".core-panel").forEach((panel) => {
    const text = panel.textContent ?? "";
    if (panels.get(panel) === text) return;
    panels.set(panel, text);
    anime(panel.querySelectorAll("p, li"), { opacity: [0, 1], translate: ["-24px", "0px"],
      delay: stagger(80), duration: 500, ease: "outCubic" });
  });

  // Buttons: press feedback
  once("#root .btn, #root .apk, #root .deck-nav button").forEach((el) => {
    press(el, () => {
      animate(el, { scale: 0.94 }, { duration: 0.1 });
      return () => { animate(el, { scale: 1 }, { type: "spring", stiffness: 400, damping: 15 }); };
    });
  });
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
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