import { useEffect, useRef, useState } from "react";

const CARDS = [
  ["Smart Calendar", "Plan your days", "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"],
  ["Tasks", "Stay on track", "M4 12l5 5L20 6"],
  ["Reminders", "Never miss out", "M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4"],
  ["Productivity", "See progress", "M5 20v-7M12 20V4M19 20v-11"],
];

const CSS = `
.hero h1{font-size:clamp(2.3rem,4.6vw,4.6rem);line-height:1.08;letter-spacing:-.045em;white-space:nowrap}
.hero h1 span{display:block;overflow:hidden;padding-bottom:.08em}
.hero h1 b{display:block;animation:up .9s .6s both cubic-bezier(.2,.8,.2,1)}
.hero h1 span+span b{font-weight:400;color:#5d656f;animation-delay:.75s}
@keyframes up{from{transform:translateY(110%)}}
.hero .chips{display:none}
.hero .btn{transition:transform .25s,box-shadow .25s}
.hero .btn:hover{transform:translateY(-3px);box-shadow:0 14px 28px #1d202433}
.hero>.hs{position:absolute;top:80px;bottom:0;right:2vw;width:50%;max-width:none;animation:none;perspective:1200px}
.hs-tilt{position:absolute;right:16%;bottom:6%;height:min(68%,520px);aspect-ratio:9/19;transform:rotateY(var(--x,0deg)) rotateX(var(--y,0deg));transform-style:preserve-3d;transition:transform .4s}
.hs-phone{position:relative;height:100%;padding:8px;border-radius:38px;background:linear-gradient(135deg,#f4f5f6,#6f7680 30%,#1b1e22 55%,#aab0b8);box-shadow:-28px 40px 60px #2a30404d;animation:sway 8s ease-in-out infinite alternate}
.hs-screen{position:relative;height:100%;overflow:hidden;border-radius:31px;background:#1b1e22;color:#fff;display:grid;place-items:center;text-align:center;font-size:14px}
.hs-screen img{width:100%;height:100%;object-fit:cover}
.hs-screen::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,#ffffff40,#ffffff00 38%)}
@keyframes sway{from{transform:rotateY(-18deg) translateY(0)}to{transform:rotateY(-6deg) translateY(-10px)}}
.hs-card{position:absolute;display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:14px;background:#ffffff99;border:1px solid #fff;backdrop-filter:blur(14px);box-shadow:0 14px 30px #3a405024;font-size:12px;line-height:1.35;pointer-events:auto;animation:bob 6s ease-in-out infinite alternate;transition:scale .25s}
.hs-card:hover{scale:1.07}
.hs-card b{display:block;font-size:13px}
.hs-card:nth-of-type(1){left:4%;top:8%}
.hs-card:nth-of-type(2){right:2%;top:16%;animation-delay:-2s}
.hs-card:nth-of-type(3){left:0;bottom:20%;animation-delay:-4s}
.hs-card:nth-of-type(4){right:0;bottom:9%;animation-delay:-1s}
@keyframes bob{to{translate:0 -10px}}
@media(max-width:900px){
.hero h1{font-size:9.5vw}
.hero>.hs{position:relative;order:-1;inset:auto;width:100%;height:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.hs-tilt{position:relative;right:auto;bottom:auto;grid-column:1/-1;justify-self:center;height:36svh;margin-bottom:12px}
.hero .hs-card{position:static;text-align:left}
}`;

export default function HeroStage({ shots }: { shots: string[] }) {
  const tilt = useRef<HTMLDivElement>(null);
  const [shot, setShot] = useState(0);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      tilt.current?.style.setProperty("--x", `${(e.clientX / window.innerWidth - 0.5) * 14}deg`);
      tilt.current?.style.setProperty("--y", `${(0.5 - e.clientY / window.innerHeight) * 10}deg`);
    };
    window.addEventListener("pointermove", move);
    const id = setInterval(() => setShot((s) => s + 1), 3500);
    return () => { window.removeEventListener("pointermove", move); clearInterval(id); };
  }, []);

  return (
    <div className="hs">
      <style>{CSS}</style>
      <div className="hs-tilt" ref={tilt}>
        <div className="hs-phone">
          <div className="hs-screen">
            {shots.length ? <img src={shots[shot % shots.length]} alt="DAYTIM app screen" /> : <p>App screenshots<br />coming soon</p>}
          </div>
        </div>
      </div>
      {CARDS.map(([title, text, path]) => (
        <div className="hs-card" key={title}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4b525c" strokeWidth="1.6" aria-hidden="true"><path d={path} /></svg>
          <div><b>{title}</b>{text}</div>
        </div>
      ))}
    </div>
  );
}