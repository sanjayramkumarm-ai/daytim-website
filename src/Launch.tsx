import { useEffect, useState } from "react";
import { CSS as BASE } from "./Closing";

const STEPS = [
  ["Plan", "Put tasks, events and habits on the right day, with a time if it needs one."],
  ["Get reminded", "A message or a call-style alert reaches you when something is due."],
  ["Get it done", "Respond, tick it off and the pending reminder stops."],
  ["Look back", "Streaks, badges and a weekly report show how your time went."],
];

const CSS = `
.story-head{display:grid;grid-template-columns:1.3fr 1fr;gap:48px;align-items:end}
.story-head h2{font-size:clamp(2.4rem,5vw,4.4rem);letter-spacing:-.035em;margin:0}
.flow{display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:64px}
.flow>div{border-top:2px solid #1d2024;padding-top:20px;transition:border-color .3s}
.flow>div:hover{border-color:#c7b28e}
.flow p{color:#5d656f}
.maker{margin-top:56px;padding:28px 32px;border-radius:24px;background:#fff;box-shadow:0 18px 40px #3a40501a;font-size:1.15rem}
.get{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}
.get h2{font-size:clamp(2.4rem,5vw,4.4rem);letter-spacing:-.035em}
.get p{color:#b9bfc7;max-width:520px}
.apk{display:inline-block;margin:28px 0 12px;padding:18px 34px;border-radius:50px;background:linear-gradient(135deg,#fff,#c5cbd1);color:#15191d;font-weight:800;box-shadow:0 18px 40px #0008}
.apk.off{opacity:.55}
.how{margin:22px 0 0 18px;color:#e5e9ed}
.dial{width:min(380px,80vw);aspect-ratio:1;margin:auto;border-radius:50%;padding:14px;transform:perspective(900px) rotateX(18deg);box-shadow:0 50px 70px #000a}
.dial>div{height:100%;border-radius:50%;background:radial-gradient(circle at 35% 25%,#3a414b,#15191d 70%);display:grid;place-content:center;text-align:center;box-shadow:inset 0 0 30px #000}
.dial b{font-size:3.2rem;letter-spacing:-.03em}
.dial span{color:#c7b28e}
@media(max-width:900px){.story-head,.get{grid-template-columns:1fr}.flow{grid-template-columns:1fr}}
`;

export function About() {
  return (
    <>
      <style>{BASE + CSS}</style>
      <div className="story-head">
        <h2>Built for the day you actually live.</h2>
        <p className="lede">Plans change, meetings run long and small tasks slip. DAYTIM keeps your calendar, tasks, habits and reminders together, so the next thing is always clear.</p>
      </div>
      <div className="flow">
        {STEPS.map(([title, text]) => <div key={title}><h3>{title}</h3><p>{text}</p></div>)}
      </div>
      <p className="maker">DAYTIM is designed and built by <strong>Sanjayram CK</strong> using Flutter and Supabase. The goal is simple: help people remember what matters and finish what they start.</p>
    </>
  );
}

function DayDial() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const done = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
  return (
    <div className="dial" style={{ background: `conic-gradient(#c7b28e ${done}%, #3b424c 0)` }}>
      <div>
        <span>Your day right now</span>
        <b>{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</b>
        <span>{Math.round(100 - done)}% still yours</span>
      </div>
    </div>
  );
}

export function Download({ apk }: { apk: string }) {
  const [file, setFile] = useState(apk);
  useEffect(() => {
    if (apk) return;
    fetch("/daytim.apk", { method: "HEAD" }).then((r) => {
      if (r.ok && !r.headers.get("content-type")?.includes("text/html")) setFile("/daytim.apk");
    }).catch(() => {});
  }, [apk]);
  return (
    <div className="get">
      <div>
        <h2>Your next hour starts here.</h2>
        <p>Get DAYTIM for Android directly as an APK. No store account needed: download, install and plan your first day.</p>
        {file ? <a className="apk" href={file} download>Download APK for Android</a> : <span className="apk off">APK coming soon</span>}
        <ol className="how">
          <li>Download the APK on your Android phone.</li>
          <li>Open it and allow installation from your browser if asked.</li>
          <li>Sign in and add your first task.</li>
        </ol>
      </div>
      <DayDial />
    </div>
  );
}