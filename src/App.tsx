import TimeCore from "./TimeCore";
import HeroStage from "./HeroStage";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Add your real links here. Empty links are never shown as fake buttons.
const APK_URL = "";
const EMAIL = "";
const GITHUB = "https://github.com/sanjayramkumarm-ai";

const LOGO = Object.values(import.meta.glob("./assets/logo.*", { eager: true, import: "default" }))[0] as string | undefined;
const SHOTS = Object.values(import.meta.glob("./screenshots/*.{png,jpg,jpeg,webp}", { eager: true, import: "default" })) as string[];
const PARTS = [
  ["Calendar", "Organize your days with clarity."],
  ["Tasks", "Turn your plans into action."],
  ["Events", "Keep every important moment together."],
  ["Reminders", "Remember what matters."],
  ["Productivity", "Understand your daily progress."],
];
const MORE = [
  ["Call alerts", "A call-style screen rings when a task is due. Respond or decline."],
  ["Message reminders", "A clear message on your phone tells you what is due."],
  ["Notification inbox", "Your reminder history stays until you delete it."],
  ["Habits", "Set a schedule and tick off each day."],
  ["Countdowns", "See how long is left until your big day."],
  ["Shared calendars", "Plan together with family, friends or work."],
  ["Streaks and badges", "Watch your progress build week by week."],
];
const NAV = [["Home", "home"], ["Showcase", "showcase"], ["Features", "features"], ["AI Assistant", "ai"], ["About", "about"], ["Contact", "contact"]];



function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const gen = new THREE.PMREMGenerator(gl);
    const env = gen.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    return () => { scene.environment = null; env.dispose(); gen.dispose(); };
  }, [gl, scene]);
  return null;
}

function tilt(e: React.PointerEvent<HTMLElement>) {
  const b = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
  e.currentTarget.style.transform = `perspective(800px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`;
}
const flat = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.transform = ""; };

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;800&display=swap");
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:#f4f5f6;color:#1d2024;font:16px/1.6 Manrope,sans-serif;overflow-x:clip}
a{color:inherit;text-decoration:none}
.gl{position:fixed;inset:0;z-index:0;transition:opacity .5s}
nav{position:fixed;top:0;left:0;right:0;z-index:5;display:flex;justify-content:space-between;align-items:center;padding:14px 5vw}
nav.on{background:#ffffffb3;backdrop-filter:blur(14px)}
.brand{display:flex;gap:10px;align-items:center;font-weight:800;letter-spacing:.15em}
.brand img{width:34px;height:34px;object-fit:contain;border-radius:8px}
.links{display:flex;gap:28px;font-weight:600}
.btn{display:inline-block;padding:12px 24px;border-radius:40px;background:#1d2024;color:#fff;font-weight:600;border:1px solid #1d2024;cursor:pointer}
.btn.ghost{background:#ffffff80;color:#1d2024;border-color:#c9ccd1}
.burger{display:none}
section{position:relative;z-index:1;padding:110px 6vw;scroll-margin-top:60px}
h1{font-size:clamp(2.6rem,6vw,5.4rem);line-height:1.05;letter-spacing:-.03em;margin:14px 0 20px}
h2{font-size:clamp(2rem,4vw,3.4rem);line-height:1.15;margin-bottom:20px}
.hero{min-height:100svh;display:flex;flex-direction:column;justify-content:center;pointer-events:none}
.hero>*{max-width:560px;animation:rise 1s .5s both}
.hero a{pointer-events:auto}
@keyframes rise{from{opacity:0;transform:translateY(30px)}}
.row{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
.chips{display:flex;gap:10px;flex-wrap:wrap;margin-top:36px;max-width:620px}
.glass{background:#ffffff99;border:1px solid #fff;border-radius:18px;padding:14px 18px;box-shadow:0 18px 40px #3a40501a;backdrop-filter:blur(12px)}
.core{height:400vh;padding-top:0;padding-bottom:0}
.pin{position:sticky;top:0;height:100svh;display:flex;flex-direction:column;justify-content:center}
.pin .glass{max-width:400px}
.solid{background:#f4f5f6}
.dark{background:#1b1e22;color:#eef0f3}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:18px}
.grid .glass{transition:transform .2s;min-height:220px}
.lead{max-width:620px;margin-bottom:36px}
.ai{display:grid;grid-template-columns:1fr 1fr;gap:40px}
.chat{display:flex;flex-direction:column;gap:12px;padding:24px;border-radius:24px;background:#fff;box-shadow:0 18px 40px #3a40501a}
.chat p{align-self:flex-start;max-width:85%;padding:10px 16px;border-radius:16px;background:#eceef1}
.chat p.me{align-self:flex-end;background:#1d2024;color:#fff}
.ai ul{list-style:none}
.ai li{padding:14px 0;border-bottom:1px solid #d9dce1}
.ai li b{display:block}
#features .grid{grid-template-columns:repeat(4,1fr)}
@media(max-width:900px){.ai{grid-template-columns:1fr}#features .grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:560px){#features .grid{grid-template-columns:1fr}}
.orb{width:70px;height:70px;border-radius:50%;margin-bottom:24px;background:radial-gradient(circle at 30% 30%,#fff,#c9ccd1 45%,#6d737c);box-shadow:0 14px 24px #0002}
.stage{display:flex;justify-content:center;perspective:1200px}
.phone{width:270px;aspect-ratio:9/19;border:10px solid #111316;border-radius:44px;overflow:hidden;background:#24282e;color:#fff;display:grid;place-items:center;text-align:center;box-shadow:0 40px 70px #0005;transition:transform .25s}
.phone img{width:100%;height:100%;object-fit:cover}
footer{position:relative;z-index:1;background:#1b1e22;color:#aeb3bb;padding:40px 6vw;display:flex;gap:24px;flex-wrap:wrap;justify-content:space-between}
.intro{position:fixed;inset:0;z-index:9;display:grid;place-items:center;background:#f4f5f6;pointer-events:none;animation:out 1.4s forwards;font-weight:800;letter-spacing:.5em}
@keyframes out{60%{opacity:1}to{opacity:0;visibility:hidden}}
@media(max-width:900px){
.burger{display:block;background:none;border:0;font:600 16px Manrope,sans-serif}
.links{display:none;position:absolute;top:100%;left:0;right:0;background:#fff;color:#1d2024;flex-direction:column;padding:20px 6vw;gap:14px}
.links.open{display:flex}
nav>.btn{display:none}
.hero{justify-content:flex-end;text-align:center;align-items:center;padding-bottom:50px}
.chips{display:none}
.pin{justify-content:flex-end;padding-bottom:40px}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.intro{display:none}}
`;

export default function App() {
  const scroll = useRef({ p: 0, part: -1 });
  const core = useRef<HTMLElement>(null);
  const [part, setPart] = useState(0);
  const [live, setLive] = useState(true);
  const [solidNav, setSolidNav] = useState(false);
  const [menu, setMenu] = useState(false);
  const [shot, setShot] = useState(0);
  const [small, setSmall] = useState(() => window.innerWidth <= 900);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    const on = () => {
      const r = core.current!.getBoundingClientRect();
      const p = THREE.MathUtils.clamp(-r.top / (r.height - window.innerHeight), 0, 1);
      const i = Math.min(Math.floor(p * PARTS.length), PARTS.length - 1);
      scroll.current = { p, part: r.top < window.innerHeight / 2 ? i : -1 };
      setPart(i);
      setLive(r.bottom > 0);
      setSolidNav(window.scrollY > 20);
      setSmall(window.innerWidth <= 900);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);

  useEffect(() => {
    if (SHOTS.length < 2) return;
    const id = setInterval(() => setShot((s) => (s + 1) % SHOTS.length), 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <div className="intro">DAYTIM</div>
      <div className="gl" style={{ opacity: live ? 1 : 0 }}>
        <Canvas camera={{ position: [0, 0, 9], fov: 40 }} dpr={[1, small ? 1.3 : 1.75]} frameloop={live ? "always" : "never"}
          eventSource={document.getElementById("root")!} eventPrefix="client"
          fallback={<p style={{ padding: 100 }}>3D is not available on this device.</p>}>
          <color attach="background" args={["#f4f5f6"]} />
          <Studio />
          <directionalLight position={[4, 5, 5]} intensity={1.5} />
          <TimeCore scroll={scroll} small={small} still={still} />
        </Canvas>
      </div>

      <nav className={solidNav || menu ? "on" : ""}>
        <a className="brand" href="#home">{LOGO && <img src={LOGO} alt="" />}DAYTIM</a>
        <div className={menu ? "links open" : "links"}>
          {NAV.map(([label, id]) => <a key={id} href={"#" + id} onClick={() => setMenu(false)}>{label}</a>)}
        </div>
        <a className="btn" href="#download">Download App</a>
        <button className="burger" onClick={() => setMenu(!menu)} aria-expanded={menu}>{menu ? "Close" : "Menu"}</button>
      </nav>

      <main>
        <section id="home" className="hero">
          <p>Your intelligent daily companion</p>
          <h1><span><b>Make Every</b></span><span><b>Moment Matter.</b></span></h1>
          <p>Your tasks. Your habits. Your goals. Your time. Everything comes together with DAYTIM.</p>
          <div className="row">
            <a className="btn" href="#download">Download App</a>
            <a className="btn ghost" href="#explore">Explore in 3D</a>
          </div>
          <HeroStage shots={SHOTS} /><div className="chips">
            {[["Smart Calendar", "Plan your days beautifully."], ["Tasks", "Stay on track with ease."], ["Reminders", "Never miss important events."], ["Productivity", "Track your progress."]].map(([a, b]) => (
              <div className="glass" key={a}><strong>{a}</strong><br />{b}</div>
            ))}
          </div>
        </section>

        <section id="explore" ref={core} className="core">
          <div className="pin">
            <h2>Discover the Power<br />of Your Time.</h2>
            <div className="glass"><h3>{PARTS[part][0]}</h3><p>{PARTS[part][1]}</p></div>
          </div>
        </section>

        <section id="features" className="solid">
          <h2>Everything in one place.</h2>
          <div className="grid">
            {[...PARTS, ...MORE].map(([a, b]) => (
              <div className="glass" key={a} onPointerMove={tilt} onPointerLeave={flat}><div className="orb" /><h3>{a}</h3><p>{b}</p></div>
            ))}
          </div>
        </section>

        <section id="showcase" className="dark">
          <h2>DAYTIM in your hand.</h2>
          <div className="stage">
            <div className="phone" onPointerMove={tilt} onPointerLeave={flat}>
              {SHOTS.length ? <img src={SHOTS[shot]} alt="DAYTIM app screen" /> : <p>App screenshots<br />coming soon</p>}
            </div>
          </div>
        </section>

        <section id="ai" className="solid">
          <h2>Your Smarter Daily Companion.</h2>
          <p className="lead">Talk to the DAYTIM assistant about your day. It helps you plan, decide what comes first and keep track of what is still left to do.</p>
          <div className="ai">
            <div className="chat">
              <small>Example conversation</small>
              <p className="me">Help me organize my day.</p>
              <p>Let's list your tasks, put the urgent ones first and leave time for your habits.</p>
              <p className="me">Remind me to submit my project at 6 pm.</p>
              <p>Sure. Please confirm: a task called Submit project, today at 6 pm.</p>
            </div>
            <ul>
              <li><b>Plan your day</b>Turn a busy list into a simple order.</li>
              <li><b>Chat or speak</b>Type your question or say it aloud.</li>
              <li><b>Manage tasks</b>Ask for changes and confirm before they happen.</li>
              <li><b>Daily briefing</b>Hear what is coming up today.</li>
              <li><b>Habit and goal insights</b>See where you are doing well.</li>
            </ul>
          </div>
        </section>

        <section id="about" className="solid">
          <h2>More Than a Calendar.</h2>
          <p style={{ maxWidth: 520 }}>DAYTIM brings everyday planning, tasks, events and productivity into one organized experience.</p>
        </section>

        <section id="download" className="dark">
          <h2>Your Time. Your Way.</h2>
          <p>Bring your days, tasks and plans together with DAYTIM.</p>
          <div className="row">{APK_URL ? <a className="btn ghost" style={{ color: "#fff" }} href={APK_URL}>Download Android APK</a> : <p>The Android download is coming soon.</p>}</div>
        </section>

        <section id="contact" className="solid">
          <h2>Contact and support</h2>
          <p>Send feedback or ask for help.</p>
          <div className="row">
            {EMAIL && <a className="btn" href={"mailto:" + EMAIL}>Email us</a>}
            <a className="btn ghost" href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </section>
      </main>

      <footer>
        <div><strong>DAYTIM</strong><br />Plan your days beautifully.</div>
        <div className="row" style={{ marginTop: 0 }}>{NAV.filter((n) => n[1] !== "ai" && n[1] !== "showcase").map(([l, id]) => <a key={id} href={"#" + id}>{l}</a>)}</div>
        <div>© {new Date().getFullYear()} DAYTIM</div>
      </footer>
    </>
  );
}