import { analyzeText } from "../../../lib/analyzer";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are HOSHIYAR AI, an app that protects Pakistani families from phone, WhatsApp, voice-clone and OTP scams.
Check the user's message, screenshot or voice note.
Never confirm identity from voice or one word alone. Give identity trust from number evidence,
conversation red flags and verification.
Return only valid JSON, no extra text, in this shape:
{"scam_type":"...","identity_trust":0-100,"scam_risk":0-100,
"red_flags":["..."],"urdu_explanation":"in very simple, short English",
"safe_next_steps":["..."]}
Write scam_type, red_flags, urdu_explanation and safe_next_steps in very simple, short English only.
Use easy words. An elder with weak English must understand it.`;

async function callGemini({ type, text, data, mimeType, context }) {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const parts = [{ text: SYSTEM_PROMPT }];
  if (context && Object.keys(context).length) {
    parts.push({ text: "Context: " + JSON.stringify(context) });
  }
  if (type === "text") {
    parts.push({ text: "Check this message:\n" + (text || "") });
  } else if ((type === "image" || type === "audio") && data) {
    parts.push({ text: type === "image" ? "Check this screenshot. Read the text and give scam signs." : "Listen to this voice note. Give a short summary and scam signs." });
    parts.push({ inline_data: { mime_type: mimeType || (type === "image" ? "image/png" : "audio/mpeg"), data } });
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { response_mime_type: "application/json", temperature: 0.2 },
      }),
    }
  );
  if (!res.ok) throw new Error("Gemini API error: " + res.status);
  const json = await res.json();
  const raw = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
  return {
    scam_type: String(parsed.scam_type || "Suspicious Scam"),
    identity_trust: Math.max(0, Math.min(100, Number(parsed.identity_trust) || 0)),
    scam_risk: Math.max(0, Math.min(100, Number(parsed.scam_risk) || 0)),
    red_flags: Array.isArray(parsed.red_flags) ? parsed.red_flags.map(String).slice(0, 6) : [],
    urdu_explanation: String(parsed.urdu_explanation || ""),
    safe_next_steps: Array.isArray(parsed.safe_next_steps) ? parsed.safe_next_steps.map(String).slice(0, 6) : [],
    mode: "gemini",
  };
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  const { type = "text", text = "", data = null, mimeType = null, context = {} } = body || {};
  const hasKey = Boolean(process.env.GEMINI_API_KEY);

  if (!hasKey) {
    if (type === "text") {
      return Response.json({ ...analyzeText(text, context), mode: "demo" });
    }
    return Response.json({
      needsKey: true,
      mode: "demo",
      urdu_explanation:
        "Gemini API key is needed to check screenshots and voice notes. Put the key in the .env.local file (see README), then this feature will work live. For now, play a demo case below.",
    });
  }

  try {
    const result = await callGemini({ type, text, data, mimeType, context });
    return Response.json(result);
  } catch (e) {
    if (type === "text") {
      return Response.json({ ...analyzeText(text, context), mode: "demo", note: "No reply from Gemini. Showing Demo Mode result." });
    }
    return Response.json({
      needsKey: false,
      mode: "demo",
      urdu_explanation:
        "No reply from Gemini. Check your internet and API key, or play a demo case.",
    });
  }
}
