import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import {
  ArrowRight, ArrowUpRight, BarChart3, Bell, CalendarDays, Check, ChevronDown, Clock3, Download,
  Flame, Flag, Heart, Home, ListChecks, Menu, MessageCircle, Play, Send, Sparkles, Target,
  Trophy, X, Zap, Sunrise, MoonStar, NotebookPen, CircleCheckBig, PartyPopper, RotateCcw,
} from "lucide-react";
import logoUrl from "./assets/logo.png";
import characterUrl from "./assets/574b4d45517790d9-image_78f5c87b4a3b.webp";
import phoneUrl from "./assets/9bad6d35175683ec-image_53795412f748.webp";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });

function Reveal({ children, className = "", delay = 0, variant = "reveal" }: { children: ReactNode; className?: string; delay?: number; variant?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`${variant} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null); const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      if (reduced()) { setVal(to); return; }
      const start = performance.now();
      const tick = (t: number) => { const p = Math.min(1, (t - start) / 1500); setVal(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el); return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

function Magnetic({ children, onClick, dark = false }: { children: ReactNode; onClick: () => void; dark?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null);
  const move = (e: MouseEvent) => { const el = ref.current; if (!el || reduced()) return; const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px,${(e.clientY - r.top - r.height / 2) * 0.26}px)`; };
  return (
    <button ref={ref} onClick={onClick} onMouseMove={move} onMouseLeave={() => { if (ref.current) ref.current.style.transform = ""; }}
      className={`btn-primary shine inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-extrabold text-[15px] ${dark ? "bg-[var(--charcoal)] text-white" : "bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] text-white shadow-[0_16px_34px_-12px_rgba(255,106,0,.65)]"}`}>
      {children}
    </button>
  );
}

function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: MouseEvent) => { const el = ref.current; if (!el || reduced()) return; const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`; };
  return <div ref={ref} onMouseMove={move} onMouseLeave={() => { if (ref.current) ref.current.style.transform = ""; }} className={`transition-transform duration-300 ${className}`}>{children}</div>;
}

/* Lightweight particles, paused off-screen / reduced motion */
function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas || reduced()) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let raf = 0, running = false, w = 0, h = 0;
    const dots = Array.from({ length: 42 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6, s: .12 + Math.random() * .35, p: Math.random() * 6.28 }));
    const resize = () => { const r = canvas.parentElement?.getBoundingClientRect(); if (r) { w = canvas.width = r.width; h = canvas.height = r.height; } };
    resize(); window.addEventListener("resize", resize);
    const draw = (t: number) => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const y = ((d.y - t * 0.000012 * d.s) % 1 + 1) % 1;
        const x = d.x + Math.sin(t * 0.0006 + d.p) * 0.012;
        ctx.beginPath(); ctx.arc(x * w, y * h, d.r, 0, 6.29);
        ctx.fillStyle = `rgba(255,${130 + Math.round(60 * Math.sin(d.p))},40,${0.25 + 0.3 * Math.abs(Math.sin(t * 0.001 + d.p))})`; ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(draw); }
      else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
    });
    io.observe(canvas);
    return () => { io.disconnect(); running = false; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}

/* DAYTIM character: breathing, blink lids, head follows cursor, wave on click/hover, speaking bounce + mouth */
function Character({ tilt = { x: 0, y: 0 }, speaking = false, className = "w-36", label = "DAYTIM AI companion character — tap to wave" }: { tilt?: { x: number; y: number }; speaking?: boolean; className?: string; label?: string }) {
  const [waving, setWaving] = useState(false);
  const wave = () => { setWaving(false); requestAnimationFrame(() => setWaving(true)); setTimeout(() => setWaving(false), 1200); };
  return (
    <button type="button" onClick={wave} onMouseEnter={wave} aria-label={label}
      className={`relative block shrink-0 cursor-pointer ${className}`}
      style={{ transform: `perspective(700px) rotateY(${tilt.x * 16}deg) rotateX(${-tilt.y * 10}deg) translate(${tilt.x * 8}px,${tilt.y * 6}px)`, transition: "transform .35s cubic-bezier(.22,1,.36,1)" }}>
      <span className={`relative block ${speaking ? "speaking" : "breathe"} ${waving ? "waving" : ""}`}>
        <img src={characterUrl} alt="DAYTIM AI companion character" className="block w-full mix-blend-multiply" draggable={false} />
        {/* blink lids over the character's eyes */}
        <span aria-hidden className="blink-lid absolute rounded-[50%] bg-[#f7a94f]" style={{ left: "29.5%", top: "38.5%", width: "14%", height: "13%" }} />
        <span aria-hidden className="blink-lid absolute rounded-[50%] bg-[#f7a94f]" style={{ left: "54%", top: "33.5%", width: "14%", height: "13%" }} />
        {speaking && <span aria-hidden className="mouth-talk absolute rounded-[50%] bg-[#8a3b12]" style={{ left: "47.5%", top: "49.5%", width: "6%", height: "3.4%" }} />}
      </span>
    </button>
  );
}

/* ---------- rendered DAYTIM app UI (demo screens, built in HTML/CSS) ---------- */
type Screen = { id: string; name: string; icon: typeof Home; headline: string; desc: string; greeting: string; sub: string; metric: string; metricLabel: string; pct: number; rows: [string, string, string][]; kind: string };
const SCREENS: Screen[] = [
  { id: "home", name: "Home", icon: Home, headline: "Your whole day, at a glance.", desc: "Today's progress, what's next and quick actions — one calm home for everything.", greeting: "Good morning", sub: "Tuesday · 4 things today", metric: "68%", metricLabel: "of your day complete", pct: 68, kind: "ring", rows: [["Design review", "Next up · 11:00", "Event"], ["Finish project brief", "High priority · 9:30", "Task"], ["Morning walk", "12-day streak", "Habit"]] },
  { id: "tasks", name: "Tasks", icon: ListChecks, headline: "Take Control of Your Day.", desc: "Priorities, gentle reminders and the satisfaction of ticking things off.", greeting: "Today's tasks", sub: "3 of 5 done · keep going", metric: "60%", metricLabel: "tasks complete", pct: 60, kind: "tasks", rows: [["Finish project brief", "High · 9:30", "High"], ["Reply to Sam", "Medium · 12:00", "Med"], ["Book train tickets", "Low · Evening", "Low"]] },
  { id: "events", name: "Events", icon: CalendarDays, headline: "Never miss a date.", desc: "Important dates with their own reminders, surfaced before they become urgent.", greeting: "Coming up", sub: "This week at a glance", metric: "4", metricLabel: "events this week", pct: 45, kind: "events", rows: [["Mum's birthday", "Saturday · gift reminder on", "Sat"], ["Dentist", "Tuesday · 14:20", "Tue"], ["Flight to Lisbon", "In 12 days", "12d"]] },
  { id: "habits", name: "Habits", icon: Flame, headline: "Build Habits. Build Yourself.", desc: "Streaks and consistency views that make showing up feel rewarding.", greeting: "Your habits", sub: "Consistency is building", metric: "12", metricLabel: "day walking streak", pct: 86, kind: "habits", rows: [["Morning walk", "12-day streak", "🔥"], ["Read 10 pages", "8-day streak", "📚"], ["Meditate", "Done today", "✓"]] },
  { id: "goals", name: "Goals", icon: Target, headline: "Turn Your Goals Into Reality.", desc: "Milestones break big ambitions into today's next small step.", greeting: "Your goals", sub: "Progress you can see", metric: "72%", metricLabel: "toward your 10K", pct: 72, kind: "goals", rows: [["Run a 10K", "3 milestones left", "72%"], ["Save for a camera", "Halfway there", "54%"], ["Learn Spanish", "Level A2 reached", "A2"]] },
  { id: "insights", name: "Insights", icon: BarChart3, headline: "See your patterns.", desc: "Productivity and habit statistics turned into insight you can act on.", greeting: "This week", sub: "Your patterns, decoded", metric: "+18%", metricLabel: "more tasks completed", pct: 78, kind: "chart", rows: [["Best focus time", "9–11 am", "✨"], ["Habit consistency", "86% this week", "86%"], ["Insight", "Walks boost your focus", "💡"]] },
  { id: "ai", name: "AI Assistant", icon: Sparkles, headline: "Meet Your Intelligent Companion.", desc: "A companion that plans, prioritises and cheers you on — not another alarm.", greeting: "DAYTIM AI", sub: "Always in your corner", metric: "24/7", metricLabel: "gentle guidance", pct: 92, kind: "ai", rows: [["Plan my morning", "Walk first, then deep work ☀️", "AI"], ["I'm feeling behind", "Let's shrink today to three things", "AI"], ["Keep my streak alive", "10 minutes after lunch 🔥", "AI"]] },
];

function Ring({ pct, size = 92 }: { pct: number; size?: number }) {
  const r = 40, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 96 96" style={{ width: size, height: size }} className="-rotate-90" aria-hidden>
      <circle cx="48" cy="48" r={r} fill="none" stroke="#ffe4cc" strokeWidth="9" />
      <circle cx="48" cy="48" r={r} fill="none" stroke="url(#ringGrad)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: "stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)" }} />
      <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ff6a00" /><stop offset="100%" stopColor="#ffb25e" /></linearGradient></defs>
    </svg>
  );
}

function PhoneScreen({ screen }: { screen: Screen }) {
  return (
    <div key={screen.id} className="screen-in flex h-full flex-col px-5 pb-5 pt-4">
      <div className="flex items-center justify-between text-[11px] font-extrabold text-stone-500">
        <span>9:41</span>
        <span className="flex items-center gap-1.5"><img src={logoUrl} alt="" className="h-5 w-5 rounded-md object-contain" />DAYTIM</span>
        <Bell size={14} className="text-[#ff6a00]" />
      </div>
      <p className="mt-4 text-[12px] font-bold text-stone-400">{screen.sub}</p>
      <p className="font-display text-[22px] font-extrabold leading-tight">{screen.greeting}</p>

      <div className="mt-4 flex items-center gap-4 rounded-[1.6rem] bg-white p-4 shadow-sm ring-1 ring-orange-50">
        {screen.kind === "chart" ? (
          <div className="flex h-[92px] flex-1 items-end gap-1.5" aria-hidden>
            {[38, 55, 44, 68, 60, 86, 100].map((h, i) => <div key={i} className="row-in flex-1 rounded-t-lg bg-gradient-to-t from-[#ff6a00] to-[#ffb25e]" style={{ height: `${h}%`, animationDelay: `${i * 90}ms` }} />)}
          </div>
        ) : screen.kind === "habits" ? (
          <div className="grid flex-1 grid-cols-7 gap-1.5" aria-hidden>
            {Array.from({ length: 21 }, (_, i) => <span key={i} className={`row-in aspect-square rounded-md ${i < 17 ? "bg-gradient-to-br from-[#ff8a2a] to-[#ff6a00]" : "bg-orange-100"}`} style={{ animationDelay: `${i * 45}ms` }} />)}
          </div>
        ) : screen.kind === "ai" ? (
          <img src={characterUrl} alt="" className="h-[92px] w-[92px] shrink-0 object-cover mix-blend-multiply" />
        ) : (
          <div className="relative shrink-0"><Ring pct={screen.pct} /><span className="absolute inset-0 grid place-items-center font-display text-lg font-extrabold">{screen.metric}</span></div>
        )}
        <div className="min-w-0">
          {screen.kind !== "ring" && screen.kind !== "goals" && <p className="font-display text-2xl font-extrabold text-[#e65c00]">{screen.metric}</p>}
          <p className="text-[13px] font-bold leading-snug text-stone-500">{screen.metricLabel}</p>
          <span className="mt-2 inline-block rounded-full bg-orange-100 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#e65c00]">APP UI DEMO</span>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {screen.rows.map(([a, b, tag], i) => (
          <div key={a} className={`row-in flex items-center gap-3 p-3.5 shadow-sm ring-1 ring-orange-50 ${screen.kind === "ai" ? (i % 2 ? "ml-6 rounded-3xl rounded-br-md bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] text-white" : "mr-6 rounded-3xl rounded-bl-md bg-white") : "rounded-3xl bg-white"}`} style={{ animationDelay: `${150 + i * 130}ms` }}>
            {screen.kind === "tasks" && <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${i === 0 ? "bg-[#ff6a00] text-white" : "ring-2 ring-orange-200 text-transparent"}`}><Check size={13} strokeWidth={3.5} /></span>}
            {screen.kind === "events" && <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-orange-100 font-display text-[12px] font-extrabold text-[#e65c00]">{tag}</span>}
            {screen.kind !== "tasks" && screen.kind !== "events" && screen.kind !== "ai" && <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-orange-100 to-amber-50 text-[#e65c00]"><screen.icon size={17} /></span>}
            <span className="min-w-0 flex-1">
              <b className={`block truncate text-[14px] ${screen.kind === "tasks" && i === 0 ? "text-stone-400 line-through" : ""}`}>{a}</b>
              <span className={`block truncate text-[12px] ${screen.kind === "ai" && i % 2 ? "text-orange-50" : "text-stone-500"}`}>{b}</span>
              {screen.kind === "goals" && <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-orange-100"><span className="block h-full rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ffb25e] transition-all duration-1000" style={{ width: tag.endsWith("%") ? tag : "40%" }} /></span>}
            </span>
            {screen.kind !== "events" && screen.kind !== "ai" && <span className="shrink-0 rounded-full bg-orange-50 px-2 py-1 text-[11px] font-extrabold text-[#e65c00]">{tag}</span>}
          </div>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-around rounded-full bg-white/90 px-2 py-2.5 shadow-sm ring-1 ring-orange-50" aria-hidden>
        {[Home, ListChecks, CalendarDays, Flame, BarChart3].map((Icon, i) => (
          <span key={i} className={`grid h-8 w-8 place-items-center rounded-full ${SCREENS.indexOf(screen) === i || (screen.id === "goals" && i === 3) || (screen.id === "ai" && i === 0) ? "bg-gradient-to-br from-[#ff6a00] to-[#ff9a3d] text-white" : "text-stone-400"}`}><Icon size={16} /></span>
        ))}
      </div>
    </div>
  );
}

/* CSS 3D smartphone: metal edge, depth plate, glass sweep, soft shadow */
function Phone3D({ screen, rotateY = -14, rotateX = 4, width = 300, float = true }: { screen: Screen; rotateY?: number; rotateX?: number; width?: number; float?: boolean }) {
  return (
    <div className="perspective-1200 relative mx-auto" style={{ width, maxWidth: "86vw" }}>
      <div aria-hidden className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(255,138,42,.38),transparent_65%)] blur-2xl" />
      <div className={float ? "floaty-slow relative" : "relative"}>
        <div className="preserve-3d relative transition-transform duration-500 ease-out" style={{ transform: `rotateY(${rotateY}deg) rotateX(${rotateX}deg)` }}>
          {/* depth / metal back plate */}
          <div aria-hidden className="absolute inset-0 rounded-[3rem] bg-gradient-to-br from-stone-500 via-stone-700 to-stone-900" style={{ transform: "translateZ(-16px)" }} />
          <div aria-hidden className="absolute inset-y-6 -right-[7px] w-[14px] rounded-r-full bg-gradient-to-b from-stone-300 via-stone-500 to-stone-700" style={{ transform: "rotateY(72deg) translateZ(2px)" }} />
          <div aria-hidden className="absolute right-[-9px] top-28 h-16 w-[4px] rounded-full bg-stone-400" />
          <div aria-hidden className="absolute right-[-9px] top-48 h-10 w-[4px] rounded-full bg-stone-400" />
          {/* body */}
          <div className="relative rounded-[3rem] bg-gradient-to-br from-stone-700 via-[var(--charcoal)] to-black p-[10px] shadow-[0_60px_90px_-35px_rgba(120,55,0,.55)] ring-1 ring-white/30">
            <div className="relative overflow-hidden rounded-[2.55rem] bg-gradient-to-b from-[#fff4e8] via-[#fffaf4] to-white" style={{ height: width * 1.94, maxHeight: "72dvh" }}>
              <div aria-hidden className="absolute left-1/2 top-2.5 z-20 h-[22px] w-24 -translate-x-1/2 rounded-full bg-black" />
              <PhoneScreen screen={screen} />
              {/* glass reflection */}
              <div aria-hidden className="pointer-events-none absolute inset-0 z-30 bg-gradient-to-tr from-transparent via-white/10 to-white/25" />
              <div aria-hidden className="glass-sweep pointer-events-none absolute inset-y-0 z-30 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden className="mx-auto mt-7 h-7 w-3/4 rounded-[50%] bg-orange-900/25 blur-xl" style={{ transform: `translateX(${rotateY * -1.1}px) scaleX(${1 - Math.abs(rotateY) / 160})` }} />
    </div>
  );
}

const FAQS = [
  ["What is DAYTIM?", "DAYTIM is an intelligent daily life-management app that brings your tasks, events, habits and goals together in one place, with an AI companion that helps you plan and stay on track."],
  ["What features does DAYTIM offer?", "A daily home overview, task management with priorities and reminders, events with date-specific reminders, habit tracking with streaks, goals with milestones, and insights into your productivity and consistency."],
  ["How do reminders work?", "You can attach reminders to tasks and events. DAYTIM nudges you ahead of the moment that matters, so important things surface before they become urgent."],
  ["Can I track habits?", "Yes. Add daily habits, check them off each day, and follow your streaks and consistency over time in the Habits and Insights views."],
  ["Can I manage personal goals?", "Yes. Create a goal, split it into milestones, and watch your progress build as you complete each step."],
  ["What does the AI assistant do?", "The DAYTIM companion helps you organise your day — suggesting how to arrange tasks, keeping habits visible, and encouraging you toward your goals. It's designed to feel like a helpful partner, not another alarm."],
  ["Is DAYTIM available on Android?", "DAYTIM is being prepared for Android. The download section of this page will link to the official Google Play listing as soon as it is published — we won't link anywhere until it's live."],
  ["How can I contact support?", "Official support contact details will be published here soon. In the meantime, you can leave a message using the contact form on this page."],
];

const CHAT: Record<string, string> = {
  "Plan my morning": "Here's a gentle start: a 10-minute walk, then your highest-priority task at 9:30 while your focus is strongest. I've left a buffer before your 11:00 review. ☀️",
  "I'm feeling behind": "That's okay — let's shrink today to the three things that matter most and move the rest. Small wins first: want to start with the two-minute one?",
  "Keep my streak alive": "You're on a 12-day walking streak 🔥 A short walk after lunch keeps it going. Shall I remind you at 13:00?",
  "How are my goals doing?": "Your 10K goal is at 72% — one more long run this week hits your next milestone. Your savings goal crossed halfway yesterday. 🎉",
};

/* ===== HeroScene: layered 3D hero (added by apply-hero) ===== */
function HsCard({ className, z, delay, children }: { className: string; z: number; delay: number; children: ReactNode }) {
  return (
    <div className={`absolute ${className}`} style={{ transform: `translateZ(${z}px)` }}>
      <div className="hs-rise" style={{ animationDelay: `${delay}ms` }}>
        <div className="floaty flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-[0_24px_50px_-18px_rgba(120,55,0,.45)] ring-1 ring-orange-100" style={{ animationDelay: `${-delay / 400}s` }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function HeroScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const inView = useRef(true);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [scale, setScale] = useState(1);
  const n = SCREENS.length;

  useEffect(() => {
    const el = wrapRef.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / 540)));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = sectionRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { inView.current = e.isIntersecting; });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || reduced()) return;
    const id = window.setInterval(() => setIdx(i => (i + 1) % n), 4200);
    return () => window.clearInterval(id);
  }, [paused, n]);

  useEffect(() => {
    const scene = sceneRef.current; if (!scene) return;
    const still = reduced();
    let raf = 0, cx = 0, cy = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!inView.current) return;
      const p = pointer.current, t = (now - t0) / 1000;
      const tx = p.active ? p.x : still ? 0 : Math.sin(t * 0.6) * 0.35;
      const ty = p.active ? p.y : still ? 0 : Math.cos(t * 0.45) * 0.2;
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      const sy = Math.min(window.scrollY, 900);
      scene.style.transform = `translate3d(0,${sy * 0.1}px,0) rotateX(${(7 - cy * 10 + sy * 0.012).toFixed(2)}deg) rotateY(${(-6 + cx * 22 + sy * 0.02).toFixed(2)}deg)`;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const move = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5, active: true };
  };

  return (
    <section id="home" ref={sectionRef} className="relative overflow-hidden" onPointerMove={move} onPointerLeave={() => { pointer.current.active = false; }}>
      <div aria-hidden className="blob absolute -left-32 top-10 h-96 w-96 rounded-full bg-orange-200/60 blur-3xl" />
      <div aria-hidden className="blob absolute -right-24 top-72 h-[30rem] w-[30rem] rounded-full bg-amber-100 blur-3xl" style={{ animationDelay: "-6s" }} />
      <div aria-hidden className="absolute left-1/2 top-24 h-[36rem] w-[36rem] -translate-x-1/4 rounded-full bg-[radial-gradient(circle,rgba(255,138,42,.30),transparent_62%)] blur-2xl" />
      <div aria-hidden className="hs-grid absolute inset-x-0 bottom-0 h-[55%]" />
      <Particles />

      <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:pb-20 lg:pt-14">
        {/* copy */}
        <div className="relative z-20 text-center lg:text-left">
          <p className="hero-in inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-1.5 text-[13px] font-extrabold text-[#e65c00] shadow-sm"><Sparkles size={15} /> Your intelligent daily companion</p>
          <h1 className="mt-6 text-[clamp(2.7rem,7.4vw,5.2rem)] font-extrabold leading-[1.02] tracking-tight">
            {["Make", "Every", "Moment"].map((w, i) => <span key={w} className="word mr-[.22em]"><span style={{ animationDelay: `${500 + i * 140}ms` }}>{w}</span></span>)}
            <span className="word"><span className="bg-gradient-to-r from-[#ff6a00] via-[#ff8a2a] to-[#ffb25e] bg-clip-text text-transparent" style={{ animationDelay: "940ms" }}>Matter.</span></span>
          </h1>
          <p className="hero-in mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)] sm:text-xl lg:mx-0" style={{ animationDelay: "1.05s" }}>
            Your tasks. Your habits. Your goals. Your time. Everything comes together with DAYTIM.
          </p>
          <div className="hero-in mt-9 flex flex-wrap justify-center gap-3 lg:justify-start" style={{ animationDelay: "1.2s" }}>
            <Magnetic onClick={() => scrollTo("download")}><Download size={18} /> Download App</Magnetic>
            <Magnetic dark onClick={() => scrollTo("showcase")}>Watch it in 3D <ArrowRight size={18} /></Magnetic>
          </div>
          <dl className="hero-in mx-auto mt-12 grid max-w-md grid-cols-3 divide-x divide-orange-200/70 lg:mx-0" style={{ animationDelay: "1.35s" }}>
            {[[7, "", "App screens"], [24, "/7", "Gentle reminders"], [1, "", "Calm daily home"]].map(([num, s, label], i) => (
              <div key={label as string} className="px-2 text-center sm:px-4 lg:text-left lg:first:pl-0">
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-3xl font-extrabold text-[#e65c00]"><CountUp to={num as number} suffix={s as string} /></dd>
                <dd className="mt-1 text-[13px] font-bold text-stone-500">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 3D stage */}
        <div className="relative z-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div ref={wrapRef} className="relative mx-auto w-full max-w-[600px]" style={{ height: 680 * scale }}>
            <div className="absolute left-1/2 top-0" style={{ width: 600, height: 680, marginLeft: -300, transform: `scale(${scale})`, transformOrigin: "top center" }}>
              <div className="hs-persp absolute inset-0">
                <div ref={sceneRef} className="hs-scene absolute inset-0">
                  {/* floor: orbit rings + shadow */}
                  <div aria-hidden className="absolute left-[110px] top-[590px] h-[70px] w-[380px] rounded-[50%] bg-[radial-gradient(ellipse,rgba(120,55,0,.38),transparent_70%)] blur-xl" style={{ transform: "translateZ(-60px)" }} />
                  <div aria-hidden className="hs-ring absolute left-1/2 top-[610px] h-[560px] w-[560px] rounded-full border border-orange-300/60">
                    <span className="absolute left-1/2 top-[-8px] h-4 w-4 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#ffb25e] to-[#ff6a00] shadow-[0_0_22px_6px_rgba(255,122,20,.55)]" />
                  </div>
                  <div aria-hidden className="hs-ring hs-ring-r absolute left-1/2 top-[610px] h-[430px] w-[430px] rounded-full border-2 border-dashed border-orange-300/50" />

                  {/* phones, fanned in depth */}
                  <div className="absolute left-[-6px] top-[150px]" style={{ transform: "translateZ(-150px) scale(.84)" }}>
                    <div className="hs-rise" style={{ animationDelay: "700ms" }}><Phone3D screen={SCREENS[(idx + 2) % n]} rotateY={16} rotateX={3} width={230} float={false} /></div>
                  </div>
                  <div className="absolute left-[376px] top-[190px]" style={{ transform: "translateZ(-230px) scale(.8)" }}>
                    <div className="hs-rise" style={{ animationDelay: "850ms" }}><Phone3D screen={SCREENS[(idx + 4) % n]} rotateY={-24} rotateX={3} width={230} float={false} /></div>
                  </div>
                  <div className="absolute left-[160px] top-[40px]" style={{ transform: "translateZ(40px)" }}>
                    <div className="hs-rise" style={{ animationDelay: "450ms" }}><Phone3D screen={SCREENS[idx]} rotateY={-10} rotateX={3} width={280} /></div>
                  </div>

                  {/* glass cards, each at its own depth */}
                  <HsCard className="left-[30px] top-[56px] sm:left-[6px]" z={150} delay={1300}>
                    <svg width="42" height="42" viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="20" r="16" fill="none" stroke="#ffe3cc" strokeWidth="5" /><circle className="hs-ring-fill" cx="20" cy="20" r="16" fill="none" stroke="#ff6a00" strokeWidth="5" strokeLinecap="round" strokeDasharray="100.5" transform="rotate(-90 20 20)" /></svg>
                    <span className="text-[13px] leading-tight"><b className="block">Today's progress</b><span className="text-stone-500">68% complete</span></span>
                  </HsCard>
                  <HsCard className="right-[54px] top-[120px] sm:right-[8px]" z={190} delay={1500}>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-orange-100 to-amber-50 text-[#e65c00]"><Flame size={20} className="hs-flame" /></span>
                    <span className="text-[13px] leading-tight"><b className="block whitespace-nowrap"><CountUp to={12} />-day streak</b><span className="whitespace-nowrap text-stone-500">Morning walk</span></span>
                  </HsCard>
                  <HsCard className="left-[26px] top-[470px] sm:left-[0px]" z={210} delay={1700}>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-orange-100 to-amber-50 text-[#e65c00]"><Bell size={20} className="hs-bell" /></span>
                    <span className="text-[13px] leading-tight"><b className="block whitespace-nowrap">Design review</b><span className="whitespace-nowrap text-stone-500">Reminder · 11:00</span></span>
                  </HsCard>
                  <HsCard className="right-[46px] top-[500px] sm:right-[16px]" z={130} delay={1900}>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-orange-100 to-amber-50 text-[#e65c00]"><Target size={20} /></span>
                    <span className="text-[13px] leading-tight"><b className="block whitespace-nowrap">Run a 10K</b><span className="mt-1 block h-1.5 w-28 overflow-hidden rounded-full bg-orange-100"><span className="hs-bar block h-full rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ffb25e]" /></span></span>
                  </HsCard>
                </div>
              </div>
            </div>
          </div>
          <div className="relative z-20 mt-1 flex flex-col items-center gap-2" role="group" aria-label="App screens">
            <div className="flex items-center gap-2">
              {SCREENS.map((s, i) => (
                <button key={s.id} aria-label={`Show ${s.name} screen`} aria-pressed={idx === i} onClick={() => setIdx(i)}
                  className={`h-2.5 rounded-full transition-all duration-500 ${idx === i ? "w-9 bg-gradient-to-r from-[#ff6a00] to-[#ffb25e]" : "w-2.5 bg-orange-200 hover:bg-orange-300"}`} />
              ))}
            </div>
            <p className="text-[13px] font-extrabold text-stone-500" aria-live="polite">{SCREENS[idx].name} · rendered app UI demo</p>
          </div>
        </div>
      </div>

      <div aria-hidden className="relative border-y border-orange-100 bg-white/70 px-4 py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-8 gap-y-2 text-center font-display text-[13px] font-bold tracking-[.18em] text-stone-400">
          {["PLAN", "TRACK", "BUILD HABITS", "REACH GOALS", "STAY CALM", "MAKE IT MATTER"].map(w => <span key={w} className="flex items-center gap-8">{w}<span className="text-[#ff6a00]">✦</span></span>)}
        </div>
      </div>
    </section>
  );
}

function useViewport() {
  const [v, setV] = useState({ w: typeof window === "undefined" ? 1200 : window.innerWidth, h: typeof window === "undefined" ? 800 : window.innerHeight });
  useEffect(() => {
    const on = () => setV({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on); window.addEventListener("orientationchange", on);
    return () => { window.removeEventListener("resize", on); window.removeEventListener("orientationchange", on); };
  }, []);
  return v;
}

export default function App() {
  const [menu, setMenu] = useState(false);
  const vp = useViewport();
  const [progress, setProgress] = useState(0);
  const [mouse, setMouse] = useState({ x: -400, y: -400 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [heroScreen, setHeroScreen] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [showcase, setShowcase] = useState(0);
  const [faq, setFaq] = useState<number | null>(0);
  const [legal, setLegal] = useState<string | null>(null);
  const [downloadNote, setDownloadNote] = useState("");

  /* scroll-story */
  const storyRef = useRef<HTMLElement>(null);
  const [storyP, setStoryP] = useState(0);
  const storyIndex = Math.min(SCREENS.length - 1, Math.floor(storyP * SCREENS.length));

  /* scene A */
  const [tasks, setTasks] = useState([{ t: "Morning planning", meta: "Done at 8:05", done: true }, { t: "Finish project brief", meta: "High priority · 9:30", done: false }, { t: "30-minute walk", meta: "Habit · 13:00", done: false }, { t: "Read 10 pages", meta: "Evening wind-down", done: false }]);
  /* scene B */
  const [calLit, setCalLit] = useState(9);
  const [celebrate, setCelebrate] = useState(0);
  const calRef = useRef<HTMLDivElement>(null);
  /* scene C */
  const [goal, setGoal] = useState(18);
  const goalRef = useRef<HTMLDivElement>(null);
  /* scene D chat */
  const [chat, setChat] = useState<{ from: string; text: string }[]>([{ from: "ai", text: "Hi, I'm your DAYTIM companion 👋 Ask me to plan, prioritise or cheer you on." }]);
  const [typing, setTyping] = useState(false);
  const ask = (q: string) => {
    if (typing) return;
    setChat(c => [...c, { from: "me", text: q }]); setTyping(true);
    setTimeout(() => { setChat(c => [...c, { from: "ai", text: CHAT[q] }]); setTyping(false); }, reduced() ? 60 : 1150);
  };

  /* contact */
  const [form, setForm] = useState({ name: "", email: "", topic: "Feedback", message: "" });
  const [formState, setFormState] = useState<{ kind: string; msg: string } | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = "DAYTIM — Make Every Moment Matter";
    const meta = document.createElement("meta"); meta.name = "description";
    meta.content = "Your tasks. Your habits. Your goals. Your time. Everything comes together with DAYTIM.";
    document.head.appendChild(meta);
    (async () => { try { await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "records.list", args: { collection: "contact_messages", limit: 1 } }) }); } catch { /* preview */ } })();
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement;
        setProgress(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight));
        const el = storyRef.current;
        if (el) {
          const r = el.getBoundingClientRect();
          const total = el.offsetHeight - window.innerHeight;
          setStoryP(Math.min(1, Math.max(0, -r.top / Math.max(1, total))));
        }
      });
    };
    const onMove = (e: globalThis.MouseEvent) => setMouse({ x: e.clientX, y: e.clientY });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf); };
  }, []);

  /* hero auto-cycle */
  useEffect(() => {
    if (heroPaused || reduced()) return;
    const id = setInterval(() => setHeroScreen(s => (s + 1) % SCREENS.length), 3400);
    return () => clearInterval(id);
  }, [heroPaused]);

  /* scene B: light calendar sequentially when visible */
  useEffect(() => {
    const el = calRef.current; if (!el) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (reduced()) { setCalLit(21); return; }
        let n = 0; setCalLit(0);
        timer = setInterval(() => { n += 1; setCalLit(n); if (n >= 21) { clearInterval(timer); setCelebrate(c => c + 1); } }, 130);
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); if (timer) clearInterval(timer); };
  }, []);

  /* scene C: ring builds when visible */
  useEffect(() => {
    const el = goalRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      if (reduced()) { setGoal(72); return; }
      const start = performance.now();
      const tick = (t: number) => { const p = Math.min(1, (t - start) / 1800); setGoal(Math.round(18 + 54 * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    io.observe(el); return () => io.disconnect();
  }, []);

  const submit = async () => {
    if (form.name.trim().length < 2) return setFormState({ kind: "err", msg: "Please add your name." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setFormState({ kind: "err", msg: "Please enter a valid email address." });
    if (form.message.trim().length < 10) return setFormState({ kind: "err", msg: "Please write a message of at least 10 characters." });
    setSending(true); setFormState(null);
    try {
      const res = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "records.create", args: { collection: "contact_messages", value: { ...form, created: new Date().toISOString() } } }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || "Could not send");
      setFormState({ kind: "ok", msg: "Thank you — your message has been saved. We'll be in touch once support details are live." });
      setForm({ name: "", email: "", topic: "Feedback", message: "" });
    } catch {
      setFormState({ kind: "err", msg: "Your message couldn't be sent right now. Please try again in a moment." });
    } finally { setSending(false); }
  };

  const doneTasks = tasks.filter(t => t.done);
  const taskPct = Math.round((doneTasks.length / tasks.length) * 100);
  const nav = [["Home", "home"], ["Showcase", "showcase"], ["Features", "features"], ["AI Assistant", "ai"], ["About", "about"], ["Contact", "contact"]] as const;
  const heroFloat = [
    { icon: CircleCheckBig, title: "Today's progress", sub: "68% complete", cls: "left-0 top-16 sm:-left-6", delay: "1.15s", depth: 70 },
    { icon: Flame, title: "12-day streak", sub: "Morning walk", cls: "right-0 top-40 sm:-right-8", delay: "1.35s", depth: 95 },
    { icon: Bell, title: "Design review", sub: "Reminder · 11:00", cls: "left-0 bottom-36 sm:-left-10", delay: "1.55s", depth: 55 },
    { icon: Target, title: "Run a 10K", sub: "72% · milestone near", cls: "right-0 bottom-16 sm:-right-6", delay: "1.75s", depth: 80 },
  ];

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--cream)]" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      <div aria-hidden className="pointer-events-none fixed z-0 hidden h-[440px] w-[440px] rounded-full opacity-60 blur-3xl md:block" style={{ left: mouse.x - 220, top: mouse.y - 220, background: "radial-gradient(circle,rgba(255,154,61,.30),transparent 65%)" }} />
      <div aria-hidden className="fixed left-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-[#ff6a00] to-[#ffb25e]" style={{ width: `${progress * 100}%` }} />

      {/* NAV */}
      <header data-safe-area-sticky-top className="sticky z-50 border-b border-white/60 bg-white/75 backdrop-blur-xl" style={{ top: "var(--safe-area-inset-top)" }}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#home" className="flex items-center gap-2.5" aria-label="DAYTIM home">
            <img src={logoUrl} alt="DAYTIM logo" className="h-11 w-11 rounded-2xl object-contain shadow-md shadow-orange-200" />
            <span className="font-display text-xl font-extrabold tracking-[.14em]">DAYTIM</span>
          </a>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {nav.map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)} className="group relative rounded-full px-4 py-2 text-[15px] font-bold text-stone-600 transition hover:text-stone-900">
                {label}<span className="absolute inset-x-4 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded bg-[#ff6a00] transition-transform group-hover:scale-x-100" />
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => scrollTo("download")} className="btn-primary shine hidden items-center gap-2 rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200 sm:inline-flex">
              <Download size={16} /> Download
            </button>
            <button onClick={() => setMenu(!menu)} aria-label="Toggle menu" aria-expanded={menu} className="grid h-11 w-11 place-items-center rounded-full bg-orange-50 text-stone-800 lg:hidden">
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <div className={`overflow-hidden transition-all duration-500 lg:hidden ${menu ? "max-h-[26rem]" : "max-h-0"}`}>
          <nav className="space-y-1 px-4 pb-5" aria-label="Mobile">
            {nav.map(([label, id]) => (
              <button key={id} onClick={() => { setMenu(false); scrollTo(id); }} className="flex w-full items-center justify-between rounded-2xl bg-orange-50/70 px-4 py-3.5 text-left font-extrabold">{label}<ArrowUpRight size={17} className="text-[#ff6a00]" /></button>
            ))}
            <button onClick={() => { setMenu(false); scrollTo("download"); }} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] px-4 py-3.5 font-extrabold text-white"><Download size={17} /> Download App</button>
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        {/* ===== 3D HERO ===== */}
        <HeroScene />

        {/* ===== SCROLL-DRIVEN 3D STORY (pinned) ===== */}
        <section id="showcase" ref={storyRef} className="relative" style={{ height: "420vh" }} aria-label="Scroll through the DAYTIM app">
          <div className="sticky flex items-center overflow-hidden bg-gradient-to-b from-white via-[#fff4e8] to-[var(--cream)]" style={{ top: "var(--safe-area-inset-top)", height: "calc(100dvh - var(--safe-area-inset-top))" }}>
            <div aria-hidden className="blob absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-orange-200/50 blur-3xl" />
            <div aria-hidden className="absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_70%_45%,rgba(255,138,42,.28),transparent_60%)]" />
            <Particles />
            <div className="relative mx-auto grid w-full max-w-7xl items-center gap-3 px-4 pb-4 pt-[72px] sm:px-6 lg:grid-cols-2 lg:gap-6 lg:py-8">
              <div className="order-2 text-center lg:order-1 lg:text-left">
                <p className="font-display text-[13px] font-bold uppercase tracking-[.22em] text-[#e65c00]">
                  {String(storyIndex + 1).padStart(2, "0")} / {String(SCREENS.length).padStart(2, "0")} · {SCREENS[storyIndex].name}
                </p>
                <div key={storyIndex} className="headline-in">
                  <h2 className="mt-3 text-[clamp(1.9rem,5vw,3.6rem)] font-extrabold leading-[1.08] tracking-tight">{SCREENS[storyIndex].headline}</h2>
                  <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[var(--muted)] sm:text-lg lg:mx-0 [@media(max-height:700px)]:hidden lg:[@media(max-height:700px)]:block">{SCREENS[storyIndex].desc}</p>
                </div>
                <div className="mx-auto mt-7 max-w-md lg:mx-0">
                  <div className="h-2 overflow-hidden rounded-full bg-orange-100" role="progressbar" aria-valuenow={Math.round(storyP * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Story progress">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ffb25e]" style={{ width: `${storyP * 100}%` }} />
                  </div>
                  <div className="mt-4 flex flex-wrap justify-center gap-1.5 lg:justify-start">
                    {SCREENS.map((s, i) => (
                      <button key={s.id} aria-label={`Jump to ${s.name}`} aria-current={storyIndex === i}
                        onClick={() => { const el = storyRef.current; if (!el) return; const top = el.getBoundingClientRect().top + window.scrollY; window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * (i / (SCREENS.length - 1)) * 0.999, behavior: reduced() ? "auto" : "smooth" }); }}
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-extrabold transition-all ${storyIndex === i ? "bg-[var(--charcoal)] text-white scale-105" : "bg-white text-stone-500 ring-1 ring-orange-100 hover:ring-orange-300"}`}>
                        <s.icon size={13} className={storyIndex === i ? "text-[#ffb25e]" : "text-[#ff6a00]"} />{s.name}
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 hidden text-[13px] font-bold text-stone-400 lg:block">Keep scrolling — the phone turns with the story ↓</p>
                </div>
              </div>
              <div className="relative order-1 lg:order-2">
                <div style={{ transform: `scale(${0.92 + Math.sin(storyP * Math.PI) * 0.1}) translateY(${Math.sin(storyP * Math.PI * 2) * -10}px)`, transition: "transform .2s linear" }}>
                  <Phone3D screen={SCREENS[storyIndex]} rotateY={-24 + storyP * 48} rotateX={7 - storyP * 9} width={vp.w < 1024 ? Math.max(150, Math.min(250, Math.floor((vp.h - 450) / 1.94))) : 272} float={false} />
                </div>
                <div className="absolute -bottom-4 right-2 hidden sm:block" style={{ transform: `translateY(${storyP * -46}px) rotate(${storyP * 8 - 4}deg)` }}>
                  <Character tilt={{ x: storyP - .5, y: 0 }} className="w-24" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== FEATURE SHOWCASE TABS ===== */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-tight tracking-tight">One app for the<br />whole of your day</h2>
            <p className="mt-4 text-lg text-[var(--muted)]">Seven connected screens, one calm place. Tap through the rendered app UI demo.</p>
          </Reveal>
          <Reveal delay={120}>
            <div className="mt-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="App modules">
              {SCREENS.map((s, i) => (
                <button key={s.id} role="tab" aria-selected={showcase === i} onClick={() => setShowcase(i)}
                  className={`flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold transition-all ${showcase === i ? "bg-[var(--charcoal)] text-white shadow-lg scale-105" : "bg-white text-stone-600 ring-1 ring-orange-100 hover:ring-orange-300"}`}>
                  <s.icon size={17} className={showcase === i ? "text-[#ffb25e]" : "text-[#ff6a00]"} />{s.name}
                </button>
              ))}
            </div>
          </Reveal>
          <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
            <Reveal variant="reveal-l">
              <div key={showcase} className="headline-in text-center lg:text-left">
                <p className="font-display text-sm font-bold uppercase tracking-[.2em] text-[#e65c00]">{SCREENS[showcase].name} · Demo</p>
                <h3 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{SCREENS[showcase].headline}</h3>
                <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-[var(--muted)] lg:mx-0">{SCREENS[showcase].desc}</p>
                <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
                  <button onClick={() => setShowcase((showcase + 1) % SCREENS.length)} className="btn-primary inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] px-6 py-3 font-extrabold text-white">Next screen <ArrowRight size={17} /></button>
                  <button onClick={() => scrollTo("scene-tasks")} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-extrabold ring-1 ring-orange-200">Try the scenes</button>
                </div>
              </div>
            </Reveal>
            <Reveal variant="reveal-r">
              <Tilt><Phone3D screen={SCREENS[showcase]} rotateY={-13} rotateX={4} width={288} /></Tilt>
            </Reveal>
          </div>
        </section>

        {/* ===== SCENE A · TASKS ===== */}
        <section id="scene-tasks" className="relative overflow-hidden bg-white py-20 lg:py-24">
          <div aria-hidden className="blob absolute -right-28 top-10 h-80 w-80 rounded-full bg-orange-100 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal variant="reveal-l">
              <span className="grid h-14 w-14 place-items-center rounded-3xl bg-gradient-to-br from-[#ff6a00] to-[#ffb25e] text-white shadow-lg shadow-orange-200"><ListChecks size={26} /></span>
              <h2 className="mt-6 text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-tight tracking-tight">Take Control<br />of Your Day.</h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-[var(--muted)]">Tick a task and watch it glide into Completed while your day fills up. This is a website demonstration of the DAYTIM experience.</p>
              <div className="mt-8 flex items-center gap-5">
                <div className="relative"><Ring pct={taskPct} size={104} /><span className="absolute inset-0 grid place-items-center font-display text-xl font-extrabold">{taskPct}%</span></div>
                <div>
                  <p className="font-display text-lg font-extrabold" aria-live="polite">{doneTasks.length === tasks.length ? "All done — what a day! 🎉" : `${doneTasks.length} of ${tasks.length} complete`}</p>
                  <div className="mt-2 h-3 w-52 max-w-[60vw] overflow-hidden rounded-full bg-orange-100"><div className="h-full rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ffb25e] transition-all duration-700" style={{ width: `${taskPct}%` }} /></div>
                  <button onClick={() => setTasks(tasks.map(t => ({ ...t, done: false })))} className="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#e65c00]"><RotateCcw size={14} /> Reset the day</button>
                </div>
              </div>
            </Reveal>
            <Reveal variant="reveal-r">
              <Tilt>
                <div className="rounded-[2.4rem] bg-gradient-to-br from-orange-100 to-amber-50 p-5 sm:p-7">
                  <p className="font-display text-[12px] font-bold uppercase tracking-[.2em] text-[#e65c00]">To do</p>
                  <div className="mt-3 min-h-[3.5rem] space-y-3">
                    {tasks.filter(t => !t.done).map(t => (
                      <button key={t.t} onClick={() => setTasks(tasks.map(x => x.t === t.t ? { ...x, done: true } : x))}
                        className="pop-in flex w-full items-center gap-3 rounded-3xl bg-white p-4 text-left shadow-sm transition hover:shadow-md" aria-label={`Complete ${t.t}`}>
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full ring-2 ring-orange-200 text-transparent"><Check size={15} strokeWidth={3.5} /></span>
                        <span className="flex-1"><b className="block">{t.t}</b><span className="text-[13px] text-stone-500">{t.meta}</span></span>
                        <span className="text-[12px] font-extrabold text-[#ff6a00]">Tap to complete</span>
                      </button>
                    ))}
                    {tasks.every(t => t.done) && <p className="pop-in rounded-3xl bg-white/70 p-4 text-center font-bold text-stone-500">Nothing left — enjoy the calm ✨</p>}
                  </div>
                  <p className="mt-6 font-display text-[12px] font-bold uppercase tracking-[.2em] text-stone-400">Completed</p>
                  <div className="mt-3 space-y-3">
                    {doneTasks.map(t => (
                      <button key={t.t} onClick={() => setTasks(tasks.map(x => x.t === t.t ? { ...x, done: false } : x))}
                        className="pop-in flex w-full items-center gap-3 rounded-3xl bg-white/80 p-4 text-left shadow-sm" aria-label={`Reopen ${t.t}`}>
                        <span className="grid h-7 w-7 shrink-0 scale-110 place-items-center rounded-full bg-[#ff6a00] text-white"><Check size={15} strokeWidth={3.5} /></span>
                        <span className="flex-1 font-bold text-stone-400 line-through">{t.t}</span><span aria-hidden>✨</span>
                      </button>
                    ))}
                  </div>
                </div>
              </Tilt>
            </Reveal>
          </div>
        </section>

        {/* ===== SCENE B · HABITS ===== */}
        <section className="relative overflow-hidden py-20 lg:py-24">
          <div aria-hidden className="blob absolute -left-28 bottom-0 h-80 w-80 rounded-full bg-amber-100 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal variant="reveal-l" className="lg:order-2">
              <span className="grid h-14 w-14 place-items-center rounded-3xl bg-gradient-to-br from-[#ff6a00] to-[#ffb25e] text-white shadow-lg shadow-orange-200"><Flame size={26} /></span>
              <h2 className="mt-6 text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-tight tracking-tight">Build Habits.<br />Build Yourself.</h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-[var(--muted)]">Ten pages. Ten minutes. One walk. Watch three weeks of check-ins light up — then tap any day to make it your own.</p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <p className="font-display text-6xl font-extrabold text-[#e65c00]">{calLit}<span className="text-2xl text-stone-400"> / 21 days</span></p>
                <div className="relative"><Ring pct={Math.round((calLit / 21) * 100)} size={92} /><span className="absolute inset-0 grid place-items-center text-xl" aria-hidden>🔥</span></div>
              </div>
              <p className="mt-4 font-bold text-stone-500" aria-live="polite">{calLit >= 21 ? "21 days — milestone reached! 🏆" : calLit >= 12 ? "Consistency is building 🔥" : "Every check-in counts."}</p>
              <button onClick={() => { setCalLit(21); setCelebrate(c => c + 1); }} className="btn-primary mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--charcoal)] px-6 py-3 font-extrabold text-white"><PartyPopper size={17} /> Reach the milestone</button>
            </Reveal>
            <Reveal variant="reveal-r" className="lg:order-1">
              <div ref={calRef} className="perspective-1200 relative">
                {celebrate > 0 && (
                  <div key={celebrate} aria-hidden className="pointer-events-none absolute inset-x-6 top-0 z-20 flex justify-between">
                    {Array.from({ length: 26 }, (_, i) => (
                      <span key={i} className="confetti-dot block h-2.5 w-2.5 rounded-[3px]" style={{ background: ["#ff6a00", "#ffb25e", "#ffd9a8", "#e65c00"][i % 4], animationDelay: `${(i % 9) * 70}ms` }} />
                    ))}
                  </div>
                )}
                <Tilt>
                  <div className="rounded-[2.4rem] bg-white p-6 shadow-xl shadow-orange-100 ring-1 ring-orange-100 sm:p-8" style={{ transform: "rotateX(6deg)" }}>
                    <div className="flex items-center justify-between">
                      <p className="font-display text-lg font-extrabold">Morning walk</p>
                      <span className="flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1.5 text-sm font-extrabold text-[#e65c00]"><Flame size={15} /> {calLit}-day streak</span>
                    </div>
                    <div className="mt-5 grid grid-cols-7 gap-2 text-center text-[11px] font-extrabold text-stone-400">
                      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i}>{d}</span>)}
                    </div>
                    <div className="mt-2 grid grid-cols-7 gap-2">
                      {Array.from({ length: 21 }, (_, i) => (
                        <button key={i} aria-label={`Day ${i + 1}${i < calLit ? ", done" : ""}`} aria-pressed={i < calLit}
                          onClick={() => setCalLit(i < calLit ? i : i + 1)}
                          className={`grid aspect-square place-items-center rounded-2xl font-display text-sm font-extrabold transition-all duration-500 ${i < calLit ? "bg-gradient-to-br from-[#ff8a2a] to-[#ff6a00] text-white shadow-md shadow-orange-200 scale-105" : "bg-orange-50 text-stone-400 hover:bg-orange-100"}`}>
                          {i < calLit ? <Check size={16} strokeWidth={3.5} /> : i + 1}
                        </button>
                      ))}
                    </div>
                    <p className="mt-5 text-sm font-bold text-stone-500">Three weeks of showing up — that's how change happens.</p>
                  </div>
                </Tilt>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ===== SCENE C · GOALS ===== */}
        <section className="relative overflow-hidden bg-white py-20 lg:py-24">
          <div aria-hidden className="blob absolute -right-24 top-16 h-80 w-80 rounded-full bg-orange-100 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal variant="reveal-l">
              <span className="grid h-14 w-14 place-items-center rounded-3xl bg-gradient-to-br from-[#ff6a00] to-[#ffb25e] text-white shadow-lg shadow-orange-200"><Flag size={26} /></span>
              <h2 className="mt-6 text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-tight tracking-tight">Turn Your Goals<br />Into Reality.</h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-[var(--muted)]">Big ambitions become milestones, milestones become today's next step. Drag the progress and watch each checkpoint light up.</p>
              <div className="mt-8 max-w-md">
                <input type="range" min={0} max={100} value={goal} onChange={e => setGoal(+e.target.value)} aria-label="Goal progress" className="w-full" />
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={() => setGoal(g => Math.min(100, g + 10))} className="btn-primary rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] px-6 py-3 font-extrabold text-white">{goal >= 100 ? "Goal achieved! 🎉" : "Log today's run (+10%)"}</button>
                  {goal >= 100 && <button onClick={() => setGoal(0)} className="rounded-full bg-orange-50 px-6 py-3 font-extrabold text-[#e65c00]">Start a new goal</button>}
                </div>
              </div>
            </Reveal>
            <Reveal variant="reveal-r">
              <div ref={goalRef} className="perspective-1200 relative mx-auto max-w-[460px]">
                <Tilt>
                  <div className="relative rounded-[2.6rem] bg-gradient-to-br from-[#fff4e8] to-white p-8 text-center shadow-xl shadow-orange-100 ring-1 ring-orange-100">
                    <p className="font-display text-[12px] font-bold uppercase tracking-[.22em] text-[#e65c00]">Goal · Run a 10K 🏃</p>
                    <div className="relative mx-auto mt-5 w-max">
                      <Ring pct={goal} size={210} />
                      <div className="absolute inset-0 grid place-items-center">
                        <p className="font-display text-6xl font-extrabold">{goal}<span className="text-2xl text-stone-400">%</span></p>
                      </div>
                      {[{ p: 25, label: "2.5K", style: { right: "-6%", top: "16%" } }, { p: 50, label: "5K", style: { right: "-9%", bottom: "14%" } }, { p: 75, label: "7.5K", style: { left: "-9%", bottom: "14%" } }, { p: 100, label: "10K 🏁", style: { left: "-4%", top: "10%" } }].map(m => (
                        <span key={m.label} className={`absolute rounded-full px-3 py-1.5 text-[12px] font-extrabold shadow-md transition-all duration-700 ${goal >= m.p ? "bg-[var(--charcoal)] text-white scale-110" : "bg-white text-stone-400 ring-1 ring-orange-100"}`} style={m.style}>
                          {goal >= m.p ? "✓ " : ""}{m.label}
                        </span>
                      ))}
                    </div>
                    <p className="mt-5 font-bold text-stone-500" aria-live="polite">{goal >= 100 ? "You did it — 10K complete! 🏆" : goal >= 75 ? "Final stretch — one milestone left" : goal >= 50 ? "Halfway there. Keep the rhythm" : "Every run moves the ring"}</p>
                  </div>
                </Tilt>
                <div className="floaty absolute -left-3 -top-5 hidden items-center gap-2 rounded-3xl bg-white px-4 py-3 shadow-xl shadow-orange-200/60 sm:flex" style={{ ["--r" as string]: "-3deg" }}>
                  <Trophy size={18} className="text-[#ff6a00]" /><span className="text-[13px] leading-tight"><b className="block">Save for a camera</b><span className="text-stone-500">54% saved 📷</span></span>
                </div>
                <div className="floaty-slow absolute -bottom-5 -right-2 hidden items-center gap-2 rounded-3xl bg-white px-4 py-3 shadow-xl shadow-orange-200/60 sm:flex" style={{ ["--r" as string]: "2deg" }}>
                  <Zap size={18} className="text-[#ff6a00]" /><span className="text-[13px] leading-tight"><b className="block">Learn Spanish</b><span className="text-stone-500">Level A2 reached 💬</span></span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ===== SCENE D · AI COMPANION (charcoal) ===== */}
        <section id="ai" className="relative overflow-hidden bg-[var(--charcoal)] py-20 text-white lg:py-24">
          <div aria-hidden className="blob absolute -right-32 top-0 h-96 w-96 rounded-full bg-[#ff6a00]/25 blur-3xl" />
          <div aria-hidden className="blob absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-amber-500/15 blur-3xl" style={{ animationDelay: "-7s" }} />
          <Particles />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <Reveal variant="reveal-l" className="relative order-2 lg:order-1">
              <div className="relative mx-auto flex max-w-[520px] items-end justify-center">
                <div aria-hidden className="absolute inset-x-10 bottom-6 top-10 rounded-full bg-[#ff6a00]/25 blur-3xl" />
                <div className="relative z-10 -mr-10 mb-2 rounded-[2rem] bg-white/95 p-1.5 shadow-2xl">
                  <Character tilt={tilt} speaking={typing} className="w-44 sm:w-56" />
                </div>
                <div className="relative z-0 hidden xs:block sm:block" style={{ transform: "rotateY(-18deg)" }}>
                  <Phone3D screen={SCREENS[6]} rotateY={-20} rotateX={4} width={196} />
                </div>
                <span className="floaty absolute left-0 top-2 z-20 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-extrabold text-stone-800 shadow-xl"><Sparkles size={15} className="text-[#ff6a00]" /> {typing ? "Thinking…" : "Planning your day"}</span>
                <span className="floaty absolute bottom-2 right-0 z-20 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-extrabold text-stone-800 shadow-xl" style={{ animationDelay: "-2.5s" }}><Heart size={15} className="text-[#ff6a00]" /> Cheering you on</span>
              </div>
              <p className="mt-6 text-center text-sm font-bold text-stone-400">Move your cursor — your companion follows. Tap them to wave 👋</p>
            </Reveal>
            <div className="order-1 lg:order-2">
              <Reveal>
                <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-tight tracking-tight">Meet Your Intelligent<br /><span className="bg-gradient-to-r from-[#ff8a2a] to-[#ffc07a] bg-clip-text text-transparent">Companion.</span></h2>
                <p className="mt-4 text-lg text-stone-300">More than a reminder. A smarter companion for your everyday life.</p>
              </Reveal>
              <Reveal delay={140}>
                <div className="mt-8 rounded-[2rem] bg-white/[.07] p-5 ring-1 ring-white/10 backdrop-blur">
                  <p className="mb-4 flex items-center gap-2 text-sm font-extrabold tracking-wide text-stone-300"><MessageCircle size={16} className="text-[#ffb25e]" /> CONVERSATION PREVIEW · DEMO</p>
                  <div className="max-h-72 space-y-3 overflow-y-auto pr-1" aria-live="polite">
                    {chat.map((m, i) => (
                      <div key={i} className={`pop-in flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                        <p className={`max-w-[85%] rounded-3xl px-4 py-3 text-[15px] leading-relaxed [overflow-wrap:anywhere] ${m.from === "me" ? "rounded-br-md bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] font-semibold" : "rounded-bl-md bg-white/10"}`}>{m.text}</p>
                      </div>
                    ))}
                    {typing && <div className="flex w-max gap-1.5 rounded-3xl rounded-bl-md bg-white/10 px-4 py-3.5">{[0, 1, 2].map(i => <span key={i} className="typing-dot h-2 w-2 rounded-full bg-[#ffb25e]" style={{ animationDelay: `${i * 180}ms` }} />)}</div>}
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {Object.keys(CHAT).map(q => (
                      <button key={q} onClick={() => ask(q)} disabled={typing} className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/15 transition hover:bg-[#ff6a00] disabled:opacity-50">{q}</button>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <Reveal className="text-center"><h2 className="text-[clamp(2rem,5vw,3.4rem)] font-extrabold tracking-tight">How DAYTIM works</h2></Reveal>
          <div className="relative mt-14 grid gap-10 md:grid-cols-3">
            <svg aria-hidden className="absolute left-[16%] right-[16%] top-10 hidden h-6 w-[68%] md:block" viewBox="0 0 600 24" preserveAspectRatio="none"><path d="M0 12 Q 150 0 300 12 T 600 12" fill="none" stroke="#ffc07a" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" className="draw-line" /></svg>
            {[
              { icon: NotebookPen, step: "Step 1 · Plan", text: "Organize tasks, events and goals in one calm home for your day." },
              { icon: Clock3, step: "Step 2 · Track", text: "Monitor daily progress, check off habits and keep streaks alive." },
              { icon: Trophy, step: "Step 3 · Achieve", text: "Stay consistent, hit milestones and reach the goals that matter." },
            ].map((s, i) => (
              <Reveal key={s.step} delay={i * 160} className="relative text-center">
                <div className="pulse-ring relative z-10 mx-auto grid h-20 w-20 place-items-center rounded-[1.6rem] bg-gradient-to-br from-[#ff6a00] to-[#ffb25e] text-white shadow-xl shadow-orange-200"><s.icon size={32} /></div>
                <h3 className="mt-6 text-2xl font-extrabold">{s.step}</h3>
                <p className="mx-auto mt-2 max-w-xs text-[var(--muted)]">{s.text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-16">
            <div className="grid grid-cols-2 gap-6 rounded-[2.4rem] bg-white p-8 text-center shadow-sm ring-1 ring-orange-100 lg:grid-cols-4">
              {[[7, "", "Connected screens"], [3, "", "Simple steps"], [100, "%", "Focused on your day"], [1, "", "Intelligent companion"]].map(([n, s, label]) => (
                <div key={label as string}><p className="font-display text-4xl font-extrabold text-[#e65c00] sm:text-5xl"><CountUp to={n as number} suffix={s as string} /></p><p className="mt-1 text-sm font-bold text-stone-500">{label}</p></div>
              ))}
            </div>
          </Reveal>
          <Reveal className="mt-14">
            <Tilt className="overflow-hidden rounded-[2.4rem] shadow-xl shadow-orange-100">
              <img src={phoneUrl} alt="DAYTIM app home screen on a phone in warm morning light" className="max-h-[520px] w-full object-cover object-[50%_38%]" />
            </Tilt>
            <p className="mt-3 text-center text-sm font-bold text-stone-400">DAYTIM Home — progress ring, today's tasks and habit streaks in one glance.</p>
          </Reveal>
        </section>

        {/* ===== DOWNLOAD FINALE ===== */}
        <section id="download" className="px-4 pb-20 sm:px-6 lg:pb-24">
          <Reveal className="mx-auto max-w-7xl">
            <div className="grad-anim relative overflow-hidden rounded-[2.8rem] bg-gradient-to-br from-[#ff6a00] via-[#ff8a2a] to-[#ffb25e] px-6 py-14 text-white sm:px-12 lg:py-16">
              <div aria-hidden className="blob absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/20 blur-3xl" />
              <div aria-hidden className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
              <Particles />
              <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_.85fr]">
                <div className="text-center lg:text-left">
                  <h2 className="text-[clamp(2.2rem,6vw,4rem)] font-extrabold leading-tight tracking-tight">Your Better Day<br />Starts Here.</h2>
                  <p className="mx-auto mt-4 max-w-lg text-lg text-orange-50 lg:mx-0">Bring your tasks, habits, goals and reminders together with DAYTIM.</p>
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                    <button onClick={() => setDownloadNote("DAYTIM is coming soon to Google Play — the official store link will appear here the moment it's published.")}
                      className="btn-primary shine flex items-center gap-3 rounded-2xl bg-[var(--charcoal)] px-6 py-3.5 text-left shadow-2xl" aria-label="Google Play — coming soon">
                      <Play size={26} className="fill-white" />
                      <span className="leading-tight"><span className="block text-[11px] font-bold tracking-wider opacity-70">GOOGLE PLAY</span><span className="font-display font-extrabold">Coming Soon</span></span>
                    </button>
                    <p className="max-w-[240px] text-sm font-semibold text-orange-50">The official store listing will be linked here as soon as DAYTIM is published.</p>
                  </div>
                  {downloadNote && <p role="status" className="pop-in mx-auto mt-5 max-w-md rounded-2xl bg-white/20 px-4 py-3 font-bold backdrop-blur lg:mx-0">{downloadNote}</p>}
                </div>
                <div className="relative mx-auto">
                  <Phone3D screen={SCREENS[0]} rotateY={-15} rotateX={4} width={262} />
                  <div className="floaty absolute -left-8 bottom-14 z-20 flex items-center gap-2 rounded-3xl bg-white px-3.5 py-2.5 text-stone-800 shadow-xl" style={{ ["--r" as string]: "-3deg" }}>
                    <ListChecks size={17} className="text-[#ff6a00]" /><span className="text-[12px] leading-tight"><b className="block">4 of 6 tasks</b><span className="text-stone-500">done today</span></span>
                  </div>
                  <div className="floaty-slow absolute -right-4 top-16 z-20 flex items-center gap-2 rounded-3xl bg-white px-3.5 py-2.5 text-stone-800 shadow-xl" style={{ ["--r" as string]: "3deg" }}>
                    <Target size={17} className="text-[#ff6a00]" /><span className="text-[12px] leading-tight"><b className="block">Goal 72%</b><span className="text-stone-500">milestone near</span></span>
                  </div>
                  <div className="absolute -bottom-4 -left-6 z-20 rounded-[1.8rem] bg-white/95 p-1 shadow-2xl sm:-left-14">
                    <Character tilt={tilt} className="w-24 sm:w-28" label="DAYTIM companion waving — tap to wave back" />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ABOUT */}
        <section id="about" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:pb-24">
          <div className="grid gap-12 lg:grid-cols-[.9fr_1.1fr]">
            <Reveal variant="reveal-l">
              <p className="flex items-center gap-3"><img src={logoUrl} alt="DAYTIM logo" className="h-14 w-14 rounded-3xl object-contain shadow-lg shadow-orange-200" /><span className="font-display text-lg font-extrabold tracking-[.14em]">ABOUT DAYTIM</span></p>
              <h2 className="mt-6 text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-tight tracking-tight">Time is the one thing you can't get back.</h2>
              <div className="mt-6 flex items-center gap-3 text-[var(--muted)]"><Sunrise className="text-[#ff6a00]" /><span className="font-bold">Designed around one belief: a well-shaped day changes everything.</span></div>
            </Reveal>
            <Reveal variant="reveal-r">
              <p className="text-xl leading-relaxed text-stone-700">DAYTIM was designed around a simple belief: a well-shaped day changes everything. When your tasks, habits, events and goals live in one intelligent place — with a companion that helps rather than nags — staying organised stops feeling like work.</p>
              <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">It's built to help you manage daily life, develop consistent habits, track personal goals and make better use of your time, one moment at a time.</p>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {["Manage your daily life", "Stay organised, calmly", "Build consistent habits", "Track personal goals", "Improve productivity", "Make time count"].map(x => (
                  <li key={x} className="flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 font-bold shadow-sm ring-1 ring-orange-50"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-orange-100 text-[#e65c00]"><Check size={14} strokeWidth={3.5} /></span>{x}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-white py-20 lg:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Reveal className="text-center"><h2 className="text-[clamp(2rem,5vw,3.2rem)] font-extrabold tracking-tight">Questions, answered</h2></Reveal>
            <div className="mt-10 space-y-3">
              {FAQS.map(([q, a], i) => (
                <Reveal key={q} delay={i * 60}>
                  <div className={`overflow-hidden rounded-3xl ring-1 transition ${faq === i ? "bg-[var(--orange-soft)] ring-orange-200" : "bg-[var(--cream)] ring-orange-100"}`}>
                    <button onClick={() => setFaq(faq === i ? null : i)} aria-expanded={faq === i} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-display text-[17px] font-bold">
                      {q}<ChevronDown className={`shrink-0 text-[#ff6a00] transition-transform duration-500 ${faq === i ? "rotate-180" : ""}`} />
                    </button>
                    <div className={`grid transition-all duration-500 ${faq === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                      <div className="overflow-hidden"><p className="px-6 pb-6 leading-relaxed text-[var(--muted)]">{a}</p></div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-2">
            <Reveal variant="reveal-l">
              <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-tight tracking-tight">Say hello.<br />We'd love to hear from you.</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-[var(--muted)]">Questions, feedback, ideas for your perfect day — send them our way. Official support email and social channels will be published here soon.</p>
              <div className="mt-8 flex items-center gap-4">
                <div className="rounded-[1.8rem] bg-white p-1 shadow-xl shadow-orange-100 ring-1 ring-orange-50"><Character tilt={tilt} className="w-24" /></div>
                <p className="max-w-[220px] rounded-3xl rounded-bl-md bg-white px-4 py-3 font-bold shadow-sm ring-1 ring-orange-100">Your message helps shape DAYTIM 💬</p>
              </div>
              <p className="mt-8 flex items-center gap-2 text-sm font-bold text-stone-500"><MoonStar size={16} className="text-[#ff6a00]" /> Support details coming soon — no placeholder addresses, ever.</p>
            </Reveal>
            <Reveal variant="reveal-r">
              <form className="rounded-[2.2rem] bg-white p-6 shadow-xl shadow-orange-100 ring-1 ring-orange-100 sm:p-8" onSubmit={e => { e.preventDefault(); submit(); }} noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block"><span className="mb-1.5 block text-sm font-extrabold">Your name</span>
                    <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Alex Rivera" className="w-full rounded-2xl bg-[var(--cream)] px-4 py-3.5 font-semibold outline-none ring-1 ring-orange-100 transition focus:ring-2 focus:ring-[#ff6a00]" /></label>
                  <label className="block"><span className="mb-1.5 block text-sm font-extrabold">Email</span>
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="alex@example.com" className="w-full rounded-2xl bg-[var(--cream)] px-4 py-3.5 font-semibold outline-none ring-1 ring-orange-100 transition focus:ring-2 focus:ring-[#ff6a00]" /></label>
                </div>
                <label className="mt-4 block"><span className="mb-1.5 block text-sm font-extrabold">Topic</span>
                  <select value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })} className="w-full rounded-2xl bg-[var(--cream)] px-4 py-3.5 font-semibold outline-none ring-1 ring-orange-100 focus:ring-2 focus:ring-[#ff6a00]">
                    {["Feedback", "Support question", "Feature idea", "Partnership", "Other"].map(t => <option key={t}>{t}</option>)}
                  </select></label>
                <label className="mt-4 block"><span className="mb-1.5 block text-sm font-extrabold">Message</span>
                  <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={5} placeholder="Tell us what's on your mind…" className="w-full resize-none rounded-2xl bg-[var(--cream)] px-4 py-3.5 font-semibold outline-none ring-1 ring-orange-100 transition focus:ring-2 focus:ring-[#ff6a00]" /></label>
                {formState && <p role="status" className={`pop-in mt-4 rounded-2xl px-4 py-3 font-bold ${formState.kind === "ok" ? "bg-green-50 text-green-800 ring-1 ring-green-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"}`}>{formState.msg}</p>}
                <button type="submit" disabled={sending} className="btn-primary shine mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] py-4 font-extrabold text-white shadow-lg shadow-orange-200 disabled:opacity-60">
                  <Send size={18} /> {sending ? "Sending…" : "Send message"}
                </button>
              </form>
            </Reveal>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 bg-[var(--charcoal)] text-stone-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="flex items-center gap-2.5"><img src={logoUrl} alt="DAYTIM logo" className="h-11 w-11 rounded-2xl object-contain" /><span className="font-display text-xl font-extrabold tracking-[.14em] text-white">DAYTIM</span></p>
            <p className="mt-4 max-w-sm leading-relaxed">Plan your day, build better habits and achieve your goals with one intelligent companion. Make every moment matter.</p>
          </div>
          <nav aria-label="Footer">
            <h3 className="font-display font-extrabold text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 font-semibold">
              {nav.map(([label, id]) => <li key={id}><button onClick={() => scrollTo(id)} className="transition hover:text-[#ffb25e]">{label}</button></li>)}
              <li><button onClick={() => scrollTo("download")} className="transition hover:text-[#ffb25e]">Download</button></li>
            </ul>
          </nav>
          <div>
            <h3 className="font-display font-extrabold text-white">Legal</h3>
            <ul className="mt-4 space-y-2.5 font-semibold">
              <li><button onClick={() => setLegal("Privacy Policy")} className="transition hover:text-[#ffb25e]">Privacy Policy</button></li>
              <li><button onClick={() => setLegal("Terms and Conditions")} className="transition hover:text-[#ffb25e]">Terms and Conditions</button></li>
            </ul>
            <p className="mt-6 text-sm text-stone-500">Social channels coming soon.</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-6 text-center text-sm font-semibold text-stone-500">© {new Date().getFullYear()} DAYTIM. Make Every Moment Matter.</div>
      </footer>

      {/* LEGAL MODAL */}
      {legal && (
        <div className="fixed inset-0 z-[70] overflow-y-auto bg-black/50 backdrop-blur-sm pt-[max(1rem,var(--safe-area-inset-top))] pb-6" role="dialog" aria-modal="true" aria-label={legal}>
          <div className="flex min-h-full items-center justify-center px-4">
            <div className="pop-in w-full max-w-lg rounded-[2rem] bg-white p-8 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-2xl font-extrabold">{legal}</h2>
                <button onClick={() => setLegal(null)} aria-label="Close" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-50"><X size={19} /></button>
              </div>
              <p className="mt-4 leading-relaxed text-[var(--muted)]">The official DAYTIM {legal.toLowerCase()} will be published here before the app launches on Google Play. This placeholder is shown so no unfinished legal text is presented as final.</p>
              <button onClick={() => setLegal(null)} className="btn-primary mt-6 w-full rounded-full bg-gradient-to-r from-[#ff6a00] to-[#ff9a3d] py-3.5 font-extrabold text-white">Got it</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
