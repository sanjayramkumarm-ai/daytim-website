import type { FormEvent } from "react";

const APP = "https://github.com/sanjayramkumarm-ai/daytim";
const ISSUES = "https://github.com/sanjayramkumarm-ai/daytim-website/issues/new";

export const CSS = `
.split{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:start}
.lede{font-size:1.15rem;color:#5d656f;max-width:520px}
.rows>div{padding:22px 0;border-top:1px solid #d3d7dd}
.rows h3{margin-bottom:4px}
.panel{display:grid;grid-template-columns:1.2fr .8fr;gap:40px;align-items:center;padding:clamp(28px,5vw,64px);border-radius:36px;background:linear-gradient(135deg,#2b3038,#14171b);border:1px solid #ffffff1f}
.panel p{color:#b9bfc7;max-width:480px}
.panel ul{margin:22px 0 0 18px;color:#e5e9ed}
.gyro{height:260px;position:relative;perspective:800px}
.gyro i{position:absolute;inset:0;margin:auto;width:220px;height:220px;border-radius:50%;border:3px solid #c5cbd1;animation:gy 12s linear infinite}
.gyro i:nth-child(2){width:170px;height:170px;border-color:#c7b28e;animation-duration:9s;animation-direction:reverse}
.gyro i:nth-child(3){width:120px;height:120px;animation-duration:7s}
@keyframes gy{from{transform:rotateX(65deg) rotateY(0) rotateZ(0)}to{transform:rotateX(65deg) rotateY(360deg) rotateZ(360deg)}}
.form{display:grid;gap:12px;padding:28px;border-radius:24px;background:#fff;box-shadow:0 18px 40px #3a40501a}
.form input,.form select,.form textarea{width:100%;padding:12px 14px;border:1px solid #d3d7dd;border-radius:12px;font:inherit;background:#fff;color:#1d2024}
.faq{margin-top:28px}
.faq details{border-top:1px solid #d3d7dd;padding:16px 0}
.faq summary{cursor:pointer;font-weight:600}
.faq p{margin-top:8px;color:#5d656f}
@media(max-width:900px){.split,.panel{grid-template-columns:1fr}.gyro{display:none}}
`;

export function About() {
  return (
    <div className="split">
      <style>{CSS}</style>
      <div>
        <h2>One calm place for a busy day.</h2>
        <p className="lede">A date on a calendar is only part of your day. There is the task due at ten, the habit you want to keep and the birthday you must not forget. DAYTIM holds them together, so you can see what matters now.</p>
      </div>
      <div className="rows">
        <div><h3>Our vision</h3><p>Everyday planning that feels simple and clear.</p></div>
        <div><h3>Our mission</h3><p>Help you remember, act on and finish the things you plan.</p></div>
        <div><h3>Why DAYTIM</h3><p>Calendar, tasks, events, habits and reminders share one app.</p></div>
        <div><h3>Who builds it</h3><p>DAYTIM is built by Sanjayram CK with Flutter and Supabase.</p></div>
      </div>
    </div>
  );
}

export function Download({ apk }: { apk: string }) {
  return (
    <div className="panel">
      <div>
        <h2>Own your time, down to the minute.</h2>
        <p>Start the morning knowing what is ahead. End the evening knowing what you finished. DAYTIM is being built for Android to help with everything in between.</p>
        <ul>
          <li>Plan days, weeks and months</li>
          <li>Get call and message reminders</li>
          <li>Follow habits and streaks</li>
        </ul>
        <div className="row">
          {apk && <a className="btn ghost" style={{ color: "#fff" }} href={apk}>Download Android APK</a>}
          <a className="btn ghost" style={{ color: "#fff" }} href={APP} target="_blank" rel="noreferrer">Follow the app on GitHub</a>
        </div>
        {!apk && <p style={{ marginTop: 14 }}>The Android download is coming soon.</p>}
      </div>
      <div className="gyro" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}

export function Contact({ email }: { email: string }) {
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const title = encodeURIComponent(`[${d.get("type")}] ${d.get("subject")}`);
    const body = encodeURIComponent(`${d.get("message")}\n\nFrom: ${d.get("name")}`);
    if (email) window.location.href = `mailto:${email}?subject=${title}&body=${body}`;
    else window.open(`${ISSUES}?title=${title}&body=${body}`, "_blank", "noopener");
  };
  return (
    <div className="split">
      <div>
        <h2>Tell us what your day needs.</h2>
        <p className="lede">Found a bug, missing a feature or just have an idea? Every note helps shape what DAYTIM does next.</p>
        <div className="faq">
          <details><summary>What is DAYTIM?</summary><p>A calendar and productivity app for tasks, events, habits and reminders.</p></details>
          <details><summary>Is it on Android?</summary><p>It is being built for Android. A public download is not available yet.</p></details>
          <details><summary>How do reminders work?</summary><p>You can get a message or a call-style alert when something is due.</p></details>
        </div>
      </div>
      <form className="form" onSubmit={send}>
        <input name="name" required placeholder="Your name" aria-label="Your name" />
        <select name="type" aria-label="Category">
          <option>Feedback</option><option>Technical support</option><option>General</option><option>Business</option>
        </select>
        <input name="subject" required placeholder="Subject" aria-label="Subject" />
        <textarea name="message" required rows={5} placeholder="Your message" aria-label="Message" />
        <button className="btn">{email ? "Write email" : "Continue on GitHub"}</button>
        <small>{email ? "This opens your email app." : "This opens a public GitHub issue, so leave out private details."}</small>
      </form>
    </div>
  );
}