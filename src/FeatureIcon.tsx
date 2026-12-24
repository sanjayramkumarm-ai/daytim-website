const PATHS: Record<string, string> = {
  "Calendar": "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  "Tasks": "M9 6h11M9 12h11M9 18h11M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2",
  "Events": "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z",
  "Reminders": "M6 17v-6a6 6 0 0112 0v6l2 1H4zM10 21h4",
  "Productivity": "M4 20V4M4 20h16M7 15l4-4 3 3 6-7",
  "Call alerts": "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2zM15 4a5 5 0 015 5M15 8a1 1 0 011 1",
  "Message reminders": "M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5",
  "Notification inbox": "M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5",
  "Habits": "M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-4 1-8z",
  "Countdowns": "M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9",
  "Shared calendars": "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M16 5a3 3 0 010 6M17 14a6 6 0 014 6",
  "Streaks and badges": "M12 15a6 6 0 100-12 6 6 0 000 12zM9 14l-2 7 5-3 5 3-2-7",
};

const CSS = `
.ficon{width:68px;height:68px;margin-bottom:24px;display:grid;place-items:center;border-radius:20px;color:#2b3038;background:linear-gradient(145deg,#fff,#c5cbd1);box-shadow:inset 0 2px 2px #fff,0 6px 0 #aeb4bc,0 16px 24px #3a40502e;transform:perspective(300px) rotateX(10deg) rotateY(-12deg);transition:transform .35s,background .35s,color .35s}
.glass:hover .ficon{transform:perspective(300px) rotateX(0) rotateY(0) translateY(-6px);background:linear-gradient(145deg,#3a414b,#15191d);color:#d8c39a}
`;

export default function FeatureIcon({ name }: { name: string }) {
  return (
    <div className="ficon" aria-hidden="true">
      <style>{CSS}</style>
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={PATHS[name] ?? PATHS["Calendar"]} />
      </svg>
    </div>
  );
}