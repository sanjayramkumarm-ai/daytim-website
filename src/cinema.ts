import { createTimeline, stagger } from "animejs";
import { inView, scroll } from "motion";

const seen = new WeakSet<Element>();
const once = (q: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(q)).filter((el) => !seen.has(el) && seen.add(el));
const clamp = (n: number) => Math.min(Math.max(n, 0), 1);

function hero() {
  const p = window.innerWidth > 900 ? clamp(window.scrollY / window.innerHeight) : 0;
  document.querySelectorAll<HTMLElement>("#home > p, #home > h1, #home > .row").forEach((el, i) => {
    el.style.translate = p ? `0px ${-p * (60 + i * 25)}px` : "";
    el.style.filter = p ? `opacity(${1 - p * 0.9})` : "";
  });
  const phone = document.querySelector<HTMLElement>("#home .hs-tilt");
  if (phone) {
    phone.style.translate = `${-p * 14}vw ${p * 22}vh`;
    phone.style.scale = String(1 + p * 0.18);
  }
  // margin, because the cards' floating animation already uses translate
  document.querySelectorAll<HTMLElement>("#home .hs-card").forEach((el, i) => {
    el.style.marginTop = `${-p * (40 + i * 30)}px`;
  });
}

function scan() {
  // depth: blocks grow into place as they scroll up
  once("#features .grid > .glass, #ai .chat, #about .maker, #contact .form, #download .get").forEach((el) => {
    scroll((p: number) => { el.style.scale = String(0.9 + 0.1 * p); },
      { target: el, offset: ["start end", "start 0.65"] });
  });
  // contact: fields, then button
  once("#contact .form").forEach((form) => {
    const fields = Array.from(form.children) as HTMLElement[];
    fields.forEach((f) => (f.style.filter = "opacity(0)"));
    inView(form, () => {
      createTimeline().add(fields, {
        filter: ["opacity(0)", "opacity(1)"], translate: ["0px 24px", "0px 0px"],
        delay: stagger(90), duration: 600, ease: "outExpo",
      });
    }, { amount: 0.3 });
  });
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.addEventListener("scroll", () => requestAnimationFrame(hero), { passive: true });
  new MutationObserver(scan).observe(document.getElementById("root")!, { childList: true, subtree: true });
  requestAnimationFrame(scan);
}