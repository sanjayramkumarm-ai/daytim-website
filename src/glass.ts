import "./glass.css";

window.addEventListener("pointermove", (e) => {
  const el = (e.target as Element).closest<HTMLElement>(".btn, .apk, .deck-nav button");
  if (!el) return;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - box.left}px`);
  el.style.setProperty("--my", `${e.clientY - box.top}px`);
});