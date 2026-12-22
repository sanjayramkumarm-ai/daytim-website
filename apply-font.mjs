// DAYTIM font upgrade: makes Lora the font everywhere. Run from the project root:  node apply-font.mjs
import fs from "node:fs";

const CSS = "src/index.css", TW = "tailwind.config.js", HTML = "index.html";
if (!fs.existsSync(CSS)) { console.error("Run this from the project root (the folder with package.json and src/)."); process.exit(1); }

const STACK = "'Lora', Georgia, 'Times New Roman', serif";
const IMPORT = "@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&display=swap');";
const MARK = "/* ===== Lora everywhere (apply-font) ===== */";

// 1) index.css: one Lora import at the very top + overrides at the very end
let css = fs.readFileSync(CSS, "utf8");
if (css.includes(MARK)) { console.log("Lora is already applied in index.css."); }
else {
  fs.writeFileSync("src/index.css.bak", css);
  css = css.replace(/@import\s+url\([^)]*fonts\.googleapis[^)]*\)\s*;?\s*/g, "");
  css = IMPORT + "\n" + css;
  css += `\n\n${MARK}\nhtml,body,button,input,textarea,select{font-family:${STACK}}\nh1,h2,h3,h4,h5,h6,.font-display,.font-sans{font-family:${STACK}}\n`;
  fs.writeFileSync(CSS, css);
  console.log("index.css updated (backup: src/index.css.bak)");
}

// 2) Tailwind: make font-sans and font-display use Lora too
if (fs.existsSync(TW)) {
  let tw = fs.readFileSync(TW, "utf8");
  if (tw.includes("Lora")) console.log("tailwind.config.js already has Lora.");
  else if (/extend:\s*\{\s*\}/.test(tw)) {
    tw = tw.replace(/extend:\s*\{\s*\}/, `extend: { fontFamily: { sans: [${STACK.split(", ").map(s => JSON.stringify(s.replace(/'/g, ""))).join(", ")}], display: ["Lora", "Georgia", "serif"] } }`);
    fs.writeFileSync(TW, tw);
    console.log("tailwind.config.js updated");
  } else console.log("Skipped tailwind.config.js (custom setup). index.css override is enough.");
}

// 3) index.html: faster font loading
if (fs.existsSync(HTML)) {
  let h = fs.readFileSync(HTML, "utf8");
  if (!h.includes("fonts.gstatic.com")) {
    h = h.replace("</head>", `    <link rel="preconnect" href="https://fonts.googleapis.com" />\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n  </head>`);
    fs.writeFileSync(HTML, h);
    console.log("index.html updated");
  }
}
console.log("Done. Restart the dev server (Ctrl+C, then npm run dev) and hard refresh the browser (Ctrl+Shift+R).");
