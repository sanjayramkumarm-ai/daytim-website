import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";

const DETAILS = [
  ["Calendar", "See your month at a glance and tap any date to add something new.", ["Quick add from the calendar", "Repeating events", "Shared calendars"]],
  ["Tasks", "Write down what needs doing, give it a due time and tick it off.", ["Due date and time", "Priorities", "Search, edit and delete"]],
  ["Events", "Keep meetings, birthdays and occasions on the right day.", ["Repeat when you need to", "Countdowns to big days", "Plan with family or friends"]],
  ["Reminders", "DAYTIM tells you in time, with a message or a call-style alert.", ["Respond or decline a call", "Message with the task name", "History in your inbox"]],
  ["Productivity", "Look back at your week and see what is going well.", ["Streaks, XP and badges", "Activity heatmap", "Weekly report"]],
] as const;

const DAY = [
  ["8:00 AM", "Plan the morning", "Open DAYTIM and see your tasks, events and habits for today."],
  ["10:00 AM", "Your phone rings", "A call alert tells you a task is due. Respond, or decline and get reminded again."],
  ["1:00 PM", "Stay on schedule", "Check your next event and add anything new in a few taps."],
  ["6:00 PM", "Finish your habits", "Tick off today's habits and keep your streak going."],
  ["9:00 PM", "Look back", "See what you completed and what can wait until tomorrow."],
];

const EXTRA = [
  "Plan a day, a week or a month, and spot busy days early.",
  "Break a big job into small steps and finish them one at a time.",
  "Keep the date and time together, so nothing important slips past.",
  "Choose a quiet message or a call-style alert that is hard to miss.",
  "Small wins add up. See your progress and keep going.",
];

export function CorePanel({ part }: { part: number }) {
  const [title, text, points] = DETAILS[part];
  return (
    <div className="glass core-panel">
      <h3>{title}</h3>
      <p>{text}</p><p className="extra">{EXTRA[part]}</p>
      <ul>{points.map((p) => <li key={p}>{p}</li>)}</ul>
    </div>
  );
}

const CSS = `
.pin .core-panel{max-width:460px;padding:24px 28px}
.core-panel ul{margin:14px 0 0 18px;color:#5d656f}
@media(max-width:900px){.core-panel ul{display:none}}
.day-intro{max-width:560px;color:#aeb3bb}
.deck{position:relative;height:340px;margin-top:40px;perspective:1400px;transform-style:preserve-3d}
.moment{position:absolute;left:50%;top:0;width:min(320px,76vw);height:320px;padding:28px;border-radius:28px;border:1px solid #ffffff26;background:linear-gradient(160deg,#3a4049,#23272d);color:#eef0f3;text-align:left;font:inherit;cursor:pointer;box-shadow:0 30px 60px #0007;transition:transform .7s cubic-bezier(.2,.8,.2,1),opacity .5s;display:flex;flex-direction:column;gap:12px}
.moment time{font-size:2.4rem;font-weight:800;color:#d8c39a}
.moment strong{font-size:1.35rem}
.moment span{color:#c3c8cf}
.moment img{flex:1;min-height:0;width:100%;object-fit:contain}
.deck-nav{display:flex;gap:10px;justify-content:center;margin-top:28px;flex-wrap:wrap}
.deck-nav button{padding:8px 16px;border-radius:30px;border:1px solid #ffffff30;background:none;color:#eef0f3;font:inherit;cursor:pointer}
.deck-nav button.on{background:#eef0f3;color:#1b1e22}
#showcase{overflow:clip}
@media(min-height:700px) and (prefers-reduced-motion:no-preference){.day-track{height:300vh}.day-pin{position:sticky;top:0;height:100svh;display:flex;flex-direction:column;justify-content:center;padding-top:50px}}
`;

export default function DayStory(_: { shots: string[] }) {
  const [at, setAt] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (matchMedia("(min-height:700px) and (prefers-reduced-motion:no-preference)").matches)
      setAt(Math.min(Math.floor(p * DAY.length), DAY.length - 1));
  });
  return (
    <>
      <style>{CSS}</style>
      <div className="day-track" ref={track}><div className="day-pin"><h2>A day with DAYTIM.</h2>
      <p className="day-intro">Follow an example day from the first coffee to the last tick. Choose a time or tap a card.</p>
      <div className="deck">
        {DAY.map(([time, title, text], i) => {
          const d = i - at;
          return (
            <button key={time} className="moment" onClick={() => setAt(i)} aria-current={d === 0}
              style={{ transform: `translateX(-50%) translateX(${d * 62}%) translateZ(${-Math.abs(d) * 180}px) rotateY(${d * -28}deg)`, opacity: Math.abs(d) > 2 ? 0 : 1 - Math.abs(d) * 0.3, zIndex: 10 - Math.abs(d) }}>
              <time>{time}</time>
              <strong>{title}</strong>
              <span>{text}</span>
            </button>
          );
        })}
      </div>
      <div className="deck-nav">
        {DAY.map(([time], i) => <button key={time} className={i === at ? "on" : ""} onClick={() => setAt(i)}>{time}</button>)}
      </div></div></div>
    </>
  );
}