"use client";
import { useEffect, useRef, useState } from "react";
import { analyzeText, DEMO_CASES } from "../lib/analyzer";

// Clean line icons (no emojis). All icons use currentColor.
const ICON_PATHS = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9 21v-6h6v6" /></>,
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />,
  alert: <><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  message: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></>,
  mic: <><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0" /><path d="M12 19v3" /></>,
  shield: <path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z" />,
  check: <path d="M20 6 9 17l-5-5" />,
  flag: <><path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5" /></>,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /><path d="M3 3l18 18" /></>,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  play: <path d="M6 3l14 9-14 9z" fill="currentColor" stroke="none" />,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>,
  arrowLeft: <><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></>,
  volume: <><path d="M11 5 6 9H2v6h4l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>,
  key: <><circle cx="7.5" cy="15.5" r="4.5" /><path d="M11 12 21 2" /><path d="M14 9l3 3" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
};

function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  );
}

// HOSHIYAR AI logo: navy shield, teal ring, white check, amber dot.
function Logo({ size = 38, light = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="HOSHIYAR AI logo">
      <path d="M32 3 54 11v18c0 15-9.5 26-22 32C19.5 55 10 44 10 29V11Z"
        fill={light ? "#F6F3EA" : "#14263D"} />
      <path d="M32 8.5 49 14.5V29c0 12-7 20.8-17 25.5C22 49.8 15 41 15 29V14.5Z"
        fill="none" stroke="#3D9E98" strokeWidth="2.5" />
      <path d="M22 33 29.5 40.5 43 24.5" fill="none"
        stroke={light ? "#14263D" : "#FFFFFF"} strokeWidth="5"
        strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="15" r="2.6" fill="#D88B35" />
    </svg>
  );
}

const NAV = [
  { id: "home", label: "Home", icon: "home" },
  { id: "call", label: "Call Shield", icon: "shield" },
  { id: "emergency", label: "Emergency", icon: "alert" },
  { id: "family", label: "Family", icon: "users" },
];

function riskColor(v) { return v >= 65 ? "var(--red)" : v >= 38 ? "var(--amber)" : "var(--teal)"; }
function trustColor(v) { return v >= 60 ? "var(--teal)" : v >= 35 ? "var(--amber)" : "var(--red)"; }

function Meters({ trust, risk }) {
  return (
    <div className="meters">
      <div className="meter">
        <div className="num" style={{ color: trustColor(trust) }}>{trust}<span style={{ fontSize: 15, color: "var(--muted)" }}>/100</span></div>
        <div className="lbl">IDENTITY TRUST<br />Is the caller real?</div>
        <div className="bar"><i style={{ width: trust + "%", background: trustColor(trust) }} /></div>
      </div>
      <div className="meter">
        <div className="num" style={{ color: riskColor(risk) }}>{risk}<span style={{ fontSize: 15, color: "var(--muted)" }}>/100</span></div>
        <div className="lbl">SCAM RISK<br />How big is the danger?</div>
        <div className="bar"><i style={{ width: risk + "%", background: riskColor(risk) }} /></div>
      </div>
    </div>
  );
}

function speakEnglish(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    const v = window.speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith("en"));
    if (v) u.voice = v;
    u.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {}
}

async function copyText(text, toast, msg = "Copied") {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { toast("Copy failed. Please select the text and copy it."); }
}

export default function App() {
  const [view, setView] = useState("login");
  const [user, setUser] = useState(null);
  const [result, setResult] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef(null);

  function toast(m) {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 2600);
  }
  function showResult(r) { setResult(r); setView("result"); window.scrollTo(0, 0); }
  function go(v) { setView(v); window.scrollTo(0, 0); }

  useEffect(() => {
    try {
      const u = localStorage.getItem("hoshiyar_user");
      if (u) { setUser(JSON.parse(u)); setView("home"); }
    } catch {}
  }, []);

  function login(u) {
    setUser(u);
    try { localStorage.setItem("hoshiyar_user", JSON.stringify(u)); } catch {}
    go("home");
    toast(u.contact ? "Welcome. Logged in with " + u.contact : "Welcome, Guest");
  }
  function logout() {
    setUser(null);
    try { localStorage.removeItem("hoshiyar_user"); } catch {}
    go("login");
  }

  return (
    <div className="phone">
      <header className="topbar">
        <div className="logo"><Logo size={38} /></div>
        <div>
          <h1>HOSHIYAR AI</h1>
          <p>Scam Shield</p>
        </div>
        <span className={"pill" + (result?.mode === "gemini" ? " live" : "")}>
          {result?.mode === "gemini" ? "Gemini Live" : "Demo Mode"}
        </span>
      </header>

      {user && view !== "login" && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", fontSize: 13, color: "var(--muted)" }}>
          <Icon name={user.type === "phone" ? "phone" : "mail"} size={16} />
          <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {user.name ? user.name + " · " : ""}{user.contact || "Guest"}
          </span>
          <button onClick={logout} style={{ background: "none", border: "none", color: "var(--red)", fontWeight: 700, cursor: "pointer", font: "inherit" }}>Logout</button>
        </div>
      )}

      <main>
        {view === "login" && <Login onLogin={login} toast={toast} />}
        {view === "home" && <Home go={go} showResult={showResult} />}
        {view === "call" && <CallShield go={go} toast={toast} />}
        {view === "message" && <MessageCheck go={go} showResult={showResult} toast={toast} />}
        {view === "screenshot" && <MediaCheck kind="image" go={go} showResult={showResult} toast={toast} />}
        {view === "voice" && <MediaCheck kind="audio" go={go} showResult={showResult} toast={toast} />}
        {view === "result" && result && <ResultView r={result} go={go} toast={toast} />}
        {view === "family" && <Family toast={toast} />}
        {view === "emergency" && <Emergency go={go} toast={toast} user={user} />}
      </main>

      {view !== "login" && (
      <nav className="bottomnav">
        {NAV.map((n) => (
          <button key={n.id} className={view === n.id ? "active" : ""} onClick={() => go(n.id)}>
            <span className="nic"><Icon name={n.icon} size={22} /></span>{n.label}
          </button>
        ))}
      </nav>
      )}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}

function Login({ onLogin, toast }) {
  const [type, setType] = useState("email");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");

  function submit() {
    const c = contact.trim();
    if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) {
      toast("Please write a correct email address."); return;
    }
    if (type === "phone" && c.replace(/\D/g, "").length < 10) {
      toast("Please write a correct mobile number."); return;
    }
    onLogin({ name: name.trim(), contact: c, type });
  }

  return (
    <>
      <section className="hero" style={{ textAlign: "center" }}>
        <div className="shield" style={{ margin: "0 auto" }}><Logo size={76} light /></div>
        <div className="kicker">HOSHIYAR AI</div>
        <h2>Welcome</h2>
        <p>Login with your email or mobile number. When you report to FIA or your bank, the report will use this same email or number.</p>
      </section>

      <div className="card">
        <div className="row" style={{ marginBottom: 6 }}>
          <button className={"btn " + (type === "email" ? "teal" : "ghost")} onClick={() => setType("email")}>
            <Icon name="mail" size={18} /> Email
          </button>
          <button className={"btn " + (type === "phone" ? "teal" : "ghost")} onClick={() => setType("phone")}>
            <Icon name="phone" size={18} /> Mobile Number
          </button>
        </div>
        <label className="f">Your name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="" />
        <label className="f">{type === "email" ? "Your email" : "Your mobile number"}</label>
        <input type={type === "email" ? "email" : "tel"} value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder={type === "email" ? "you@example.com" : "+92 3XX XXXXXXX"} />
        <div style={{ height: 16 }} />
        <button className="btn teal" onClick={submit}>Login</button>
        <div style={{ height: 10 }} />
        <button className="btn ghost" onClick={() => onLogin({ name: "", contact: "", type: "guest" })}>
          Continue as Guest
        </button>
        <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 12, lineHeight: 1.55 }}>
          Demo login: no password needed. Your details stay on this device only.
          Real version will send a one-time code to verify your email or number.
        </p>
      </div>
    </>
  );
}

function Home({ go, showResult }) {
  return (
    <>
      <section className="hero">
        <div className="shield"><Logo size={68} light /></div>
        <div className="kicker">YOUR FAMILY SAFETY GUARD</div>
        <h2>Check First.<br />Trust Later.</h2>
        <p>Check any call, WhatsApp message, screenshot or voice note. Tap a button below.</p>
      </section>

      <h3 className="section">Check Now <span>4 Safe Tools</span></h3>
      <div className="grid2">
        <button className="action" onClick={() => go("call")}>
          <div className="ic red"><Icon name="phone" size={22} /></div><b>Check Call</b>
          <small>Listen to a live call</small>
        </button>
        <button className="action" onClick={() => go("message")}>
          <div className="ic teal"><Icon name="message" size={22} /></div><b>Check Message</b>
          <small>Paste WhatsApp or SMS</small>
        </button>
        <button className="action" onClick={() => go("screenshot")}>
          <div className="ic navy"><Icon name="image" size={22} /></div><b>Check Screenshot</b>
          <small>Upload a chat photo</small>
        </button>
        <button className="action" onClick={() => go("voice")}>
          <div className="ic amber"><Icon name="mic" size={22} /></div><b>Check Voice Note</b>
          <small>AI listens to the voice</small>
        </button>
      </div>

      <h3 className="section">Top Alert Today</h3>
      <div className="card">
        <span className="tag red">TODAY'S TOP ALERT</span>
        <span className="tag demo" style={{ marginLeft: 6 }}>DEMO DATA</span>
        <h4>Fake BISP and 8171 WhatsApp Links</h4>
        <p>Fake WhatsApp messages use the BISP name. Do not click any link. Do not share your OTP. Only trust 8171.</p>
        <div style={{ height: 12 }} />
        <button className="btn teal" onClick={() => go("message")}>Check a Message</button>
      </div>

      <button className="card" style={{ width: "100%", textAlign: "left", cursor: "pointer", font: "inherit", background: "var(--redbg)", borderColor: "#f3c2c2" }} onClick={() => go("emergency")}>
        <h4 style={{ color: "var(--red)" }}><span className="hicon"><Icon name="alert" size={18} /></span>Sent Money?</h4>
        <p>Bank call script and FIA complaint draft are here. Every minute counts.</p>
      </button>

      <h3 className="section">Demo Cases <span>Works Without Internet</span></h3>
      <div className="demo-row">
        {DEMO_CASES.map((d) => (
          <button key={d.id} className="demo-btn" onClick={() => showResult(d.result)}>
            <b>{d.title}</b><small>{d.subtitle} · Trust {d.result.identity_trust} · Risk {d.result.scam_risk}</small>
          </button>
        ))}
      </div>
    </>
  );
}

const SAMPLE_LINES = [
  "Hello, I am calling from Meezan Bank head office.",
  "Your ATM card will be blocked in 10 minutes.",
  "Tell me your 6-digit OTP code and CNIC number now for verification.",
  "Hurry. Do not tell anyone. Do not call anyone, or your account will be closed.",
];

// Caller number check: match with saved family numbers.
const DEFAULT_MEMBERS = [
  { name: "Mother", rel: "Mother", phone: "03001111111" },
  { name: "Bilal Ahmed", rel: "Son", phone: "03212222222" },
  { name: "Sana Tariq", rel: "Daughter", phone: "03333333333" },
];
// Demo reported spam numbers (real version will use user reports).
const REPORTED_NUMBERS = ["03459999999", "03000000000"];

function normalizePhone(n = "") {
  const d = String(n).replace(/\D/g, "");
  return d.slice(-10);
}
function maskPhone(n = "") {
  const d = normalizePhone(n);
  if (d.length < 10) return "+92 3XX XXXXXXX";
  return "+92 3" + d.slice(1, 3) + " XXXX" + d.slice(-3);
}
function loadMembers() {
  try {
    const m = localStorage.getItem("hoshiyar_members");
    if (m) {
      const parsed = JSON.parse(m);
      if (Array.isArray(parsed) && parsed.some((x) => normalizePhone(x.phone).length === 10)) return parsed;
    }
  } catch {}
  return DEFAULT_MEMBERS;
}
function checkCallerNumber(number, members) {
  const n = normalizePhone(number);
  if (n.length < 10) return { status: "empty", label: "Type the caller number. We will match it with your family numbers.", ctx: {} };
  const member = members.find((m) => normalizePhone(m.phone) === n);
  if (member) return { status: "family", label: "Saved Family Number: " + member.name + " (" + member.rel + ")", ctx: { savedNumber: true } };
  if (REPORTED_NUMBERS.some((r) => normalizePhone(r) === n))
    return { status: "reported", label: "Reported Spam Number. People reported this number before. (Demo Data)", ctx: { unknownNumber: true, reportedNumber: true } };
  return { status: "unknown", label: "Unknown Number. This number is not in your family list.", ctx: { unknownNumber: true } };
}

function CallShield({ go, toast }) {
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [sampleRunning, setSampleRunning] = useState(false);
  const [callerNumber, setCallerNumber] = useState("");
  const [members, setMembers] = useState(DEFAULT_MEMBERS);
  useEffect(() => { setMembers(loadMembers()); }, []);
  const callerCheck = checkCallerNumber(callerNumber, members);
  const recRef = useRef(null);
  const warnedRef = useRef(false);
  const timersRef = useRef([]);

  const analysis = transcript.trim()
    ? analyzeText(transcript, callerCheck.ctx)
    : { identity_trust: 45, scam_risk: 6, red_flags: [], scam_type: "" };

  useEffect(() => {
    if (analysis.scam_risk >= 70 && !warnedRef.current) {
      warnedRef.current = true;
      try { navigator.vibrate && navigator.vibrate([220, 110, 220]); } catch {}
      speakEnglish("Stop! This looks like a scam. Do not send money. End the call and call the saved number yourself.");
    }
    if (analysis.scam_risk < 40) warnedRef.current = false;
  }, [analysis.scam_risk]);

  useEffect(() => () => {
    timersRef.current.forEach(clearTimeout);
    try { recRef.current && recRef.current.stop(); } catch {}
  }, []);

  function startMic(lang = "ur-PK") {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setSupported(false); return; }
    const rec = new SR();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    let finalText = transcript;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += " " + e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      setTranscript((finalText + " " + interim).trim());
    };
    rec.onerror = (e) => {
      if ((e.error === "language-not-supported" || e.error === "not-allowed") && lang === "ur-PK") {
        toast("Urdu mic not found. Trying English mic.");
        startMic("en-US");
      } else if (e.error === "not-allowed") {
        toast("Please allow mic permission, then try again.");
        setListening(false);
      }
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    try { rec.start(); setListening(true); } catch { setSupported(false); }
  }

  function toggleMic() {
    if (listening) { try { recRef.current.stop(); } catch {} setListening(false); }
    else startMic();
  }

  function runSample() {
    timersRef.current.forEach(clearTimeout);
    setCallerNumber("03459999999");
    setTranscript("");
    setSampleRunning(true);
    let acc = "";
    SAMPLE_LINES.forEach((line, i) => {
      timersRef.current.push(setTimeout(() => {
        acc = (acc + " " + line).trim();
        setTranscript(acc);
        if (i === SAMPLE_LINES.length - 1) setSampleRunning(false);
      }, 900 * (i + 1)));
    });
  }

  return (
    <>
      <button className="back" onClick={() => go("home")}><span className="hicon"><Icon name="arrowLeft" size={16} /></span>Back</button>
      <h2 className="page-title">Live Call Shield</h2>
      <p className="page-sub">Put the call on <b>speaker</b>. Then tap the red button. The app listens with your permission. It cannot listen to calls by itself.</p>

      <div className="card">
        <h4><span className="hicon"><Icon name="phone" size={18} /></span>Caller Number Check</h4>
        <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>
          Type the number you see on your screen. We match it with your
          <b> saved family numbers</b>. A web app cannot read the call number itself.
          The Android version will do this automatically.
        </p>
        <label className="f">Caller number</label>
        <input type="tel" value={callerNumber} onChange={(e) => setCallerNumber(e.target.value)} placeholder="e.g. 0300 1111111" />
        <div style={{ height: 10 }} />
        <div className="row" style={{ flexWrap: "wrap" }}>
          <button className="btn ghost" onClick={() => setCallerNumber("03001111111")}>Demo: Mother's Number</button>
          <button className="btn ghost" onClick={() => setCallerNumber("03451234567")}>Demo: Unknown Number</button>
          <button className="btn ghost" onClick={() => setCallerNumber("03459999999")}>Demo: Reported Spam</button>
        </div>
        <div className="notice" style={{ marginTop: 12 }}>{callerCheck.label}</div>
        {callerCheck.status === "family" && (
          <p style={{ fontSize: 13, marginTop: 8 }}>Number matched. But a number can be fake (spoofed). If they ask for money, end the call and call this saved number yourself, or do a video call.</p>
        )}
      </div>

      <div className="card" style={{ textAlign: "center" }}>
        <span className="tag red">INCOMING · {callerNumber ? maskPhone(callerNumber) : "+92 3XX XXXXXXX"} ({callerCheck.status === "family" ? "Saved Family" : callerCheck.status === "reported" ? "Reported Spam" : "Unknown Number"})</span>
        <button className={"listen" + (listening ? " on" : "")} onClick={toggleMic}>
          <Icon name={listening ? "pause" : "mic"} size={30} />
          <span>{listening ? "LISTENING" : "CHECK CALL"}</span>
        </button>
        <p>{listening ? "Listening to the call. Tap to pause." : "Put the phone on speaker, then tap the button."}</p>
        {!supported && (
          <div className="notice" style={{ marginTop: 12, textAlign: "left" }}>
            Mic does not work in this browser. Please open in <b>Chrome</b>, or play the Sample Spam Call demo below. It works everywhere.
          </div>
        )}
        <div style={{ height: 12 }} />
        <button className="btn ghost" onClick={runSample} disabled={sampleRunning}>
          <Icon name="play" size={16} />
          {sampleRunning ? "Sample call is playing..." : "Play Sample Spam Call (Demo)"}
        </button>
      </div>

      <Meters trust={analysis.identity_trust} risk={analysis.scam_risk} />

      <div className="card">
        <h4>Live Call Words</h4>
        <div className="transcript">
          <span className="who">CALLER WORDS</span>
          {"\n"}{transcript || "Nothing heard yet. Start the mic or play the sample call."}
        </div>
        {analysis.red_flags.length > 0 && (
          <>
            <h4 style={{ marginTop: 16 }}>Red Flags Found</h4>
            {analysis.red_flags.map((f, i) => <div className="flag" key={i}><Icon name="flag" size={16} /><span>{f}</span></div>)}
          </>
        )}
      </div>

      {analysis.scam_risk >= 55 && (
        <div className="card" style={{ background: "var(--amberbg)", borderColor: "#f0d9ae" }}>
          <h4><span className="hicon"><Icon name="key" size={18} /></span>Ask This Now</h4>
          <p>Say: <b>"I will call you back on your saved number."</b> Then end the call and call the saved family number yourself. A scammer cannot receive that call.</p>
          <div style={{ height: 12 }} />
          <button className="btn navy" onClick={() => speakEnglish("Stop! This looks like a scam. Do not send money. End the call and call the saved number yourself.")}>
            <Icon name="volume" size={18} /> Hear Warning Again
          </button>
        </div>
      )}

      <button className="btn red" onClick={() => { copyText("HOSHIYAR AI Report: Suspicious call, Scam Risk " + analysis.scam_risk + "/100. Caller words: " + (transcript || "-"), toast, "Report copied"); go("emergency"); }}>
        End Call and Get Emergency Help
      </button>
    </>
  );
}

function MessageCheck({ go, showResult, toast }) {
  const [text, setText] = useState("");
  const [ctx, setCtx] = useState({ savedNumber: false, unknownNumber: false, codeWordOk: false, codeWordFail: false });
  const [busy, setBusy] = useState(false);

  async function analyze() {
    if (!text.trim()) { toast("First type or paste the message."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "text", text, context: ctx }),
      });
      const data = await res.json();
      showResult(data);
    } catch {
      showResult({ ...analyzeText(text, ctx), mode: "demo" });
    } finally { setBusy(false); }
  }

  const checks = [
    ["savedNumber", "This number is saved in my phone (family number)"],
    ["unknownNumber", "This is a new or unknown number"],
  ];

  return (
    <>
      <button className="back" onClick={() => go("home")}><span className="hicon"><Icon name="arrowLeft" size={16} /></span>Back</button>
      <h2 className="page-title">Check Message</h2>
      <p className="page-sub">Paste the suspicious WhatsApp or SMS message here. Do not type your CNIC or full bank number.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)}
        placeholder="Example: Mother, I am in hospital. Send money to this new number now..." />
      <label className="f">Tell us about the number (for Identity Trust)</label>
      {checks.map(([k, label]) => (
        <label className="check" key={k}>
          <input type="checkbox" checked={ctx[k]} onChange={(e) => setCtx({ ...ctx, [k]: e.target.checked })} />
          <span>{label}</span>
        </label>
      ))}
      <div style={{ height: 16 }} />
      <button className="btn teal" onClick={analyze} disabled={busy}>
        <Icon name="shield" size={18} /> {busy ? "Checking..." : "Check Now"}
      </button>
      <h3 className="section">Or Play a Demo Case</h3>
      <div className="demo-row">
        {DEMO_CASES.map((d) => (
          <button key={d.id} className="demo-btn" onClick={() => { setText(d.input); showResult(d.result); }}>
            <b>{d.title}</b><small>{d.subtitle}</small>
          </button>
        ))}
      </div>
    </>
  );
}

function MediaCheck({ kind, go, showResult, toast }) {
  const isImage = kind === "image";
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const dataRef = useRef(null);

  function onFile(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    setFileName(f.name);
    setNotice("");
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      dataRef.current = { data: url.split(",")[1], mimeType: f.type };
      if (isImage) setPreview(url);
    };
    reader.readAsDataURL(f);
  }

  async function analyze() {
    if (!dataRef.current) { toast(isImage ? "First select a screenshot." : "First select a voice note."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: kind, data: dataRef.current.data, mimeType: dataRef.current.mimeType }),
      });
      const data = await res.json();
      if (data.needsKey || !data.scam_type) setNotice(data.urdu_explanation || "Gemini key is needed.");
      else showResult(data);
    } catch {
      setNotice("No reply from server. Check your internet, or play a demo case.");
    } finally { setBusy(false); }
  }

  return (
    <>
      <button className="back" onClick={() => go("home")}><span className="hicon"><Icon name="arrowLeft" size={16} /></span>Back</button>
      <h2 className="page-title">{isImage ? "Check Screenshot" : "Check Voice Note"}</h2>
      <p className="page-sub">
        {isImage
          ? "Upload the suspicious chat screenshot. Gemini AI reads the text and checks for scam signs. Do not send a screenshot with CNIC or bank details."
          : "Upload the suspicious voice note. Gemini AI listens and checks for scam signs."}
      </p>
      <label className="upload">
        <Icon name={isImage ? "image" : "mic"} size={34} />
        {fileName ? <b>{fileName}</b> : (isImage ? "Tap to select a screenshot" : "Tap to select a voice note")}
        {preview && <img src={preview} alt="Screenshot preview" />}
        <input type="file" accept={isImage ? "image/*" : "audio/*"} onChange={onFile} style={{ display: "none" }} />
      </label>
      <div style={{ height: 14 }} />
      <button className="btn teal" onClick={analyze} disabled={busy}>
        <Icon name="shield" size={18} /> {busy ? "AI is checking..." : "Check Now"}
      </button>
      {notice && <div className="notice" style={{ marginTop: 14 }}>{notice}</div>}
      <h3 className="section">Demo Case (Works Without Key)</h3>
      <div className="demo-row">
        <button className="demo-btn" onClick={() => showResult(DEMO_CASES[1].result)}>
          <b>Demo: Fake Bank OTP {isImage ? "Screenshot" : "Voice Note"}</b>
          <small>Trust 8 · Risk 88 — ready demo result</small>
        </button>
        <button className="demo-btn" onClick={() => showResult(DEMO_CASES[0].result)}>
          <b>Demo: Fake Family Emergency</b>
          <small>Trust 15 · Risk 94 — ready demo result</small>
        </button>
      </div>
    </>
  );
}

function ResultView({ r, go, toast }) {
  const high = r.scam_risk >= 65;
  const alertText =
    "HOSHIYAR AI Alert\nScam Type: " + r.scam_type +
    "\nIdentity Trust: " + r.identity_trust + "/100 · Scam Risk: " + r.scam_risk + "/100" +
    "\n" + r.urdu_explanation +
    "\nCheck first. Trust later. Call the saved family number yourself before sending money.";

  async function familyAlert() {
    if (navigator.share) {
      try { await navigator.share({ title: "HOSHIYAR AI Alert", text: alertText }); return; } catch {}
    }
    copyText(alertText, toast, "Family alert copied. Send it on WhatsApp.");
  }

  return (
    <>
      <button className="back" onClick={() => go("home")}><span className="hicon"><Icon name="arrowLeft" size={16} /></span>Back</button>
      <h2 className="page-title">Scan Result</h2>
      <p className="page-sub">
        <span className={"tag " + (r.mode === "gemini" ? "teal" : "demo")}>
          {r.mode === "gemini" ? "GEMINI LIVE RESULT" : "DEMO MODE RESULT"}
        </span>
        {r.note ? " " + r.note : ""}
      </p>
      <div className="card" style={{ textAlign: "center" }}>
        <span className={"tag " + (high ? "red" : r.scam_risk >= 38 ? "amber" : "teal")}>
          {high ? "HIGH RISK · THIS LOOKS LIKE A SCAM" : r.scam_risk >= 38 ? "SUSPICIOUS · PLEASE VERIFY" : "LOW RISK"}
        </span>
        <h4 style={{ fontSize: 19 }}>{r.scam_type}</h4>
      </div>

      <Meters trust={r.identity_trust} risk={r.scam_risk} />

      <div className="card">
        <h4>Red Flags (Danger Signs)</h4>
        {(r.red_flags || []).map((f, i) => (
          <div className={"flag" + (high || r.scam_risk >= 38 ? "" : " ok")} key={i}>
            <Icon name={high || r.scam_risk >= 38 ? "flag" : "check"} size={16} /><span>{f}</span>
          </div>
        ))}
      </div>

      <div className="card">
        <h4><span className="hicon"><Icon name="message" size={18} /></span>Simple Explanation</h4>
        <p>{r.urdu_explanation}</p>
        <div style={{ height: 12 }} />
        <button className="btn ghost" onClick={() => speakEnglish(r.urdu_explanation)}>
          <Icon name="volume" size={18} /> Hear It
        </button>
      </div>

      <div className="card" style={{ background: "var(--tealbg)", borderColor: "#bfe0da" }}>
        <h4>Safe Next Steps</h4>
        <ol className="steps">
          {(r.safe_next_steps || []).map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </div>

      <button className="btn red" onClick={() => go("emergency")}>
        <Icon name="alert" size={18} /> Sent Money? Emergency Help
      </button>
      <button className="btn navy" onClick={familyAlert}>
        <Icon name="users" size={18} /> Send Alert to Family
      </button>
      <button className="btn ghost" onClick={() => go("message")}>Check Another Message</button>
    </>
  );
}

function Family({ toast }) {
  const [members, setMembers] = useState(DEFAULT_MEMBERS);
  const [newName, setNewName] = useState("");
  const [newRel, setNewRel] = useState("");
  const [newPhone, setNewPhone] = useState("");

  useEffect(() => {
    try {
      setMembers(loadMembers());
    } catch {}
  }, []);


  function addMember() {
    if (!newName.trim()) { toast("First type the name."); return; }
    if (normalizePhone(newPhone).length < 10) { toast("Type a correct mobile number, so call check can match it."); return; }
    const next = [...members, { name: newName.trim(), rel: newRel.trim() || "Family", phone: newPhone.trim() }];
    setMembers(next);
    try { localStorage.setItem("hoshiyar_members", JSON.stringify(next)); } catch {}
    setNewName(""); setNewRel(""); setNewPhone("");
    toast("Family member added.");
  }

  return (
    <>
      <h2 className="page-title">Family Shield</h2>
      <p className="page-sub">Save trusted family numbers here. Call check will match caller numbers with this list.</p>

      <h3 className="section">Trusted Family Members <span>Instant Alerts On</span></h3>
      {members.map((m, i) => (
        <div className="member" key={i}>
          <div className="avatar">{m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>
          <div style={{ flex: 1 }}>
            <b>{m.name}</b>
            <small>{m.rel} · {maskPhone(m.phone)}</small>
          </div>
          <span className="tag teal" style={{ margin: 0 }}>Protected</span>
        </div>
      ))}

      <div className="card">
        <h4>Add Trusted Family Member</h4>
        <label className="f">Name</label>
        <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Ahmed Raza" />
        <label className="f">Relation</label>
        <input type="text" value={newRel} onChange={(e) => setNewRel(e.target.value)} placeholder="e.g. Brother / Son / Daughter" />
        <label className="f">Mobile number (matched in call check, shown masked)</label>
        <input type="tel" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="e.g. 0300 1234567" />
        <div style={{ height: 14 }} />
        <button className="btn teal" onClick={addMember}>Add Trusted Family Member</button>
      </div>
    </>
  );
}

function Emergency({ go, toast, user }) {
  const [name, setName] = useState(user?.name || "");
  const [amount, setAmount] = useState("");
  const [number, setNumber] = useState("");
  const [summary, setSummary] = useState("");
  const [generated, setGenerated] = useState(false);

  const bankScript =
    "Hello, a suspicious transaction just happened from my account" +
    (amount ? " (Rs. " + amount + ")" : "") +
    ". Please freeze my account and ATM card now, and give me a dispute complaint number. My name is " +
    (name || "________") + "." +
    (user?.contact ? " You can contact me on " + user.contact + "." : "");

  const complaint =
    "To: FIA Cybercrime Wing (NCCIA)\n" +
    "Subject: Urgent Financial Fraud Report\n" +
    "Date: " + new Date().toLocaleDateString("en-GB") + "\n" +
    "Complainant: " + (name || "________") + "\n" +
    "Complainant Contact: " + (user?.contact || "________") + "\n" +
    "Suspect Number: " + (number || "+92 3XX XXXXXXX") + "\n" +
    "Amount: " + (amount ? "Rs. " + amount : "________") + "\n" +
    "Summary: " + (summary.trim() || "Caller impersonated bank/family, demanded OTP/money and triggered an unauthorized transfer.") + "\nRequesting immediate account trace and freeze.";

  return (
    <>
      <button className="back" onClick={() => go("home")}><span className="hicon"><Icon name="arrowLeft" size={16} /></span>Back</button>
      <h2 className="page-title">Emergency Help</h2>
      <div className="card" style={{ background: "var(--red)", borderColor: "var(--red)", color: "#fff" }}>
        <h4 style={{ color: "#fff", fontSize: 18 }}><span className="hicon"><Icon name="alert" size={18} /></span>Sent Money?</h4>
        <p style={{ color: "#ffe1e1" }}>Do not panic. Every minute counts. First call your bank now. Then file an FIA Cybercrime complaint.</p>
      </div>

      <div className="card">
        <h4>Your details (optional)</h4>
        <label className="f">Your name</label>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="" />
        <label className="f">Amount sent (Rs.)</label>
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="" />
        <label className="f">Scammer number</label>
        <input type="tel" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="+92 3XX XXXXXXX" />
        <label className="f">Summary: What happened?</label>
        <textarea rows={5} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Write in your own words. Who called you? What did they say? When did you send the money?" />
        <div style={{ height: 14 }} />
        <button className="btn teal" onClick={() => { setGenerated(true); toast("Script and complaint are ready."); }}>
          Make Script and Complaint
        </button>
      </div>

      <div className="card">
        <span className="tag amber">STEP 1 · FIRST 15 MINUTES</span>
        <h4>Bank Call Script</h4>
        <p style={{ marginBottom: 10 }}>Call your bank's official helpline and say this:</p>
        <pre className="draft">{bankScript}</pre>
        <div style={{ height: 12 }} />
        <button className="btn navy" onClick={() => copyText(bankScript, toast, "Bank script copied.")}>
          <Icon name="copy" size={18} /> Copy Bank Call Script
        </button>
      </div>

      <div className="card">
        <span className="tag teal">STEP 2 · FIA NCCIA REPORT</span>
        <h4>Cybercrime Complaint Draft</h4>
        <pre className="draft">{complaint}</pre>
        <div style={{ height: 12 }} />
        <button className="btn teal" onClick={() => copyText(complaint, toast, "Complaint draft copied.")}>
          <Icon name="copy" size={18} /> Copy Complaint Draft
        </button>
        <a className="btn navy" style={{ textDecoration: "none", marginTop: 10 }}
          href={"mailto:?subject=" + encodeURIComponent("Urgent Financial Fraud Report") + "&body=" + encodeURIComponent(complaint)}>
          <Icon name="mail" size={18} /> Send From My Email App
        </a>
        <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 8, lineHeight: 1.55 }}>
          This opens your own email app with the complaint ready. Write the FIA or bank
          email address there and press Send. The report will go from your own email
          {user?.contact ? " (" + user.contact + ")" : ""}.
        </p>
        <a className="btn red" href="tel:1991" style={{ textDecoration: "none", marginTop: 10 }}>
          <Icon name="phone" size={18} /> Call FIA Helpline 1991
        </a>
        <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 8, lineHeight: 1.55 }}>
          The call will go from your own mobile number, so FIA will see your number.
        </p>
      </div>
      {generated && <div className="notice">Script and complaint updated with your details. First bank call, then complaint.</div>}
    </>
  );
}
