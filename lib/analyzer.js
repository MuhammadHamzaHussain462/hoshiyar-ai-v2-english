// HOSHIYAR AI — local heuristic analyzer (Demo Mode fallback).
// Keyword/pattern based. With a Gemini key, the server uses Gemini.
// Score = number trust + conversation red flags + verification.
// NOTE: regex patterns keep Roman Urdu and Urdu-script keywords on purpose,
// so scam text in those languages is still detected. Only visible text is English.

const RULES = [
  { re: /\botp\b|o\s*t\s*p|one[-\s]?time (password|code)|verification code|tasdeeqi code|او ٹی پی|اوٹیپی|تصدیقی کوڈ|کوڈ بتائیں|کوڈ بتاؤ/i, w: 34, flag: "OTP / verification code was asked. A real bank never asks for OTP.", type: "Fake Bank OTP Scam" },
  { re: /\bpin\b|atm pin|card number|cvv|اے ٹی ایم پن|پن بتائیں|پن بتاؤ/i, w: 30, flag: "PIN / card details were asked.", type: "Fake Bank OTP Scam" },
  { re: /foran|foreign|jaldi|abhi ke abhi|immediately|urgent|hurry|right now|10 minute|das minute|in 10 minutes|within 10 minutes|فوراً|فورا|جلدی|ابھی کے ابھی|دس منٹ/i, w: 16, flag: "Too much hurry was created (urgent / right now).", type: null },
  { re: /kisi ko (mat|na) bata|call mat kar|kisi se baat mat|secret rakho|chhupa|do not tell (anyone|anybody)|don't tell|do not call anyone|keep (it )?secret|کسی کو مت بتانا|کسی کو نہ بتانا|کال مت کرنا|کسی سے بات مت|چھپا/i, w: 22, flag: "Caller said: do not tell anyone. This is a danger sign.", type: "Family Impersonation Scam" },
  { re: /account (band|block|freeze)|khata band|account band ho|account (will be )?(blocked|closed|frozen)|card (will be )?(blocked|closed)|اکاؤنٹ بند|اکاؤنٹ بلاک|کھاتہ بند|اکاؤنٹ فریز/i, w: 20, flag: "Threat: your account or card will be blocked.", type: "Fake Bank OTP Scam" },
  { re: /inaam|prize|jeet|lottery|lucky draw|mubarak ho.*(jeet|inaam)|you (have )?won|انعام|جیت گئے|لاٹری|مبارک ہو/i, w: 22, flag: "Fake prize or lottery offer.", type: "Prize Scam" },
  { re: /https?:\/\/|bit\.ly|tinyurl|link (par|pe) click|click (kar|karein|karo)|click (the|this) link|لنک پر کلک|کلک کریں|کلک کرو/i, w: 16, flag: "Caller asked to click an unknown link.", type: "Phishing Link Scam" },
  { re: /\bcnic\b|shanakhti card|شناختی کارڈ|سی این آئی سی/i, w: 14, flag: "CNIC number was asked.", type: "Identity Theft Scam" },
  { re: /hospital|emergency|accident|police (ne|station)|thana|ہسپتال|ایمرجنسی|حادثہ|پولیس|تھانہ/i, w: 16, flag: "Hospital / emergency story was used.", type: "Family Impersonation Scam" },
  { re: /(naya|naye|new) number|mera number badal|is number par (bhej|pais)|to this (new )?number|نیا نمبر|نئے نمبر|اس نمبر پر بھیج|نمبر بدل/i, w: 18, flag: "Money was asked on a new or unknown number.", type: "Family Impersonation Scam" },
  { re: /paisay bhej|paise bhej|paisay do|paise do|bhej (do|dein|dijiye)|bhejo|send money|send (rs\.?|pkr|[\d,]+)|transfer (kar|money|rs)|easypaisa|jazzcash|پیسے بھیجو|پیسے بھیج|پیسے دو|بھیج دو|رقم بھیج|ایزی پیسہ|جاز کیش/i, w: 14, flag: "Money transfer was asked.", type: null },
  { re: /bisp|8171|۸۱۷۱|benazir|ehsaas program|wazifa|احساس پروگرام|وظیفہ|بینظیر/i, w: 18, flag: "BISP / 8171 name was used. This scam is common now.", type: "BISP / 8171 Fraud" },
  { re: /job|naukri|interview fee|registration fee|visa fee|نوکری|انٹرویو فیس|ویزا فیس/i, w: 12, flag: "Fee was asked for a job or visa.", type: "Job Scam" },
  { re: /parcel|customs|delivery (charge|fee)|package ruk|پارسل|کسٹمز/i, w: 14, flag: "Money was asked for a parcel or customs.", type: "Parcel Scam" },
  { re: /investment|munafa|profit|double (pais|money)|trading|سرمایہ کاری|منافع|ڈبل پیسے/i, w: 16, flag: "Double profit investment offer.", type: "Investment Scam" },
  { re: /bijli (kat|band)|disconnection|meter (kat|band)|k-?electric|electricity (will be )?(cut|disconnected)|بجلی کٹ|بجلی بند|میٹر کٹ/i, w: 14, flag: "Threat to cut electricity and ask for bill payment.", type: "Utility Bill Scam" },
];

const SAFE_SIGNALS = [
  { re: /school|college|university|fees|fee slip|challan/i, note: "This looks like a normal school or college fee message." },
  { re: /kal (mil|baat)|ghar aa|khana|ammi|abu|bhai|behan|coming home|see you tomorrow/i, note: "This looks like normal family talk." },
];

export function analyzeText(text = "", context = {}) {
  const t = String(text || "");
  const flags = [];
  let risk = 6;
  let scamType = null;

  for (const rule of RULES) {
    if (rule.re.test(t)) {
      risk += rule.w;
      flags.push(rule.flag);
      if (!scamType && rule.type) scamType = rule.type;
    }
  }

  // Identity trust: number evidence
  let trust = 45;
  if (context.savedNumber) trust += 32;
  if (context.unknownNumber) trust -= 26;
  if (context.codeWordOk) trust += 28;
  if (context.codeWordFail) trust -= 30;
  if (context.reportedNumber) trust -= 24;

  // More red flags = less trust
  trust -= Math.min(30, flags.length * 7);

  let safeNote = null;
  for (const s of SAFE_SIGNALS) {
    if (s.re.test(t)) { safeNote = s.note; risk -= 8; trust += 10; break; }
  }

  risk = Math.max(2, Math.min(98, Math.round(risk)));
  trust = Math.max(2, Math.min(96, Math.round(trust)));
  if (!scamType) scamType = risk >= 55 ? "Suspicious Scam" : "No Clear Scam Found";
  if (flags.length === 0) flags.push(safeNote || "No big red flag found. Still, always verify first.");

  const high = risk >= 65;
  const mid = risk >= 38 && risk < 65;

  // Field name kept as urdu_explanation for API stability. Content is simple English.
  const urdu_explanation = high
    ? "This looks like a scam. It has the same signs scammers use: hurry, secrecy, or asking for OTP or money. Do not send money. End the call and call the saved number yourself."
    : mid
    ? "This is suspicious. It is not fully confirmed. Stop before sending money. Call back on the saved number, do a video call, and show it to an elder."
    : "No big scam sign found here. Still, if anyone asks for money or personal details, verify first. Check first. Trust later.";

  const safe_next_steps = high
    ? ["Do not send money or OTP.", "End the call. Call the saved number yourself.", "Do a video call to verify.", "Report this number and tell your family."]
    : mid
    ? ["Stop. Do not hurry.", "Do a video call to verify.", "Call the saved number and verify."]
    : ["If money is asked, verify first.", "Never share OTP or PIN with anyone."];

  return {
    scam_type: scamType,
    identity_trust: trust,
    scam_risk: risk,
    red_flags: flags.slice(0, 6),
    urdu_explanation,
    safe_next_steps,
    mode: "demo",
  };
}

export const DEMO_CASES = [
  {
    id: "family",
    title: "Fake Family Emergency",
    subtitle: "Demo case — voice clone scam",
    input: "Mother, I am in hospital. Send 50,000 to this new number now. Do not call anyone. Do not tell anyone.",
    result: {
      scam_type: "Family Impersonation / Voice Clone Scam",
      identity_trust: 15,
      scam_risk: 94,
      red_flags: [
        "Call came from a new, unknown number.",
        "Hospital emergency story was used.",
        "Money was asked in a hurry.",
        "\"Do not tell anyone\" — secrecy is a danger sign.",
      ],
      urdu_explanation:
        "This looks like a scam. The voice can sound real because voice clones are easy now. But the number is new, and the words have hurry and secrecy. Do not send money. End the call and call your son on his saved number.",
      safe_next_steps: [
        "Do not send money.",
        "Do a video call to verify.",
        "Call the saved number yourself.",
        "See the face on a video call.",
      ],
      mode: "demo",
    },
  },
  {
    id: "bank",
    title: "Fake Bank OTP",
    subtitle: "Demo case — account block threat",
    input: "Hello, I am calling from the bank head office. Your account will be blocked in 10 minutes. Tell me your 6-digit OTP code now for verification.",
    result: {
      scam_type: "Fake Bank OTP and Account Block Scam",
      identity_trust: 8,
      scam_risk: 88,
      red_flags: [
        "6-digit OTP was asked. A real bank never asks for OTP.",
        "Hurry threat: account will be blocked.",
        "Unverified personal mobile number.",
      ],
      urdu_explanation:
        "This is a fake call or message. A real bank, JazzCash or Easypaisa never asks for OTP, PIN or password on a call. Do not panic. You checked at the right time.",
      safe_next_steps: [
        "Block this number now. Do not reply.",
        "If you shared the OTP, call your bank helpline now.",
        "Warn the elders in your home about this scam.",
      ],
      mode: "demo",
    },
  },
  {
    id: "school",
    title: "Real School Fee Message",
    subtitle: "Demo case — this is not a scam",
    input: "Hello, this is a reminder from the school office. The last date for this month's school fees is the 10th. You can collect the fee slip from the school office. Thank you.",
    result: {
      scam_type: "No Clear Scam Found",
      identity_trust: 82,
      scam_risk: 12,
      red_flags: ["No big red flag found. Still, always verify first."],
      urdu_explanation:
        "This looks like a normal school fee reminder. No OTP was asked. No hurry was created. No money was asked on a new number. Still, always pay fees through the school's official way.",
      safe_next_steps: ["Pay fees in the school's official account or office.", "Do not send money to any personal number."],
      mode: "demo",
    },
  },
];
