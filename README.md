# HOSHIYAR AI — Dhoka Shield

**Pehle Check, Phir Yakeen.**

Urdu-first scam protection web app Pakistani families ke liye. Call, WhatsApp
message, screenshot aur voice note check karke batati hai ke dhoka hai ya nahi,
kyun hai, aur ab kya karna hai — simple Roman Urdu mein.

CodeStorm Karachi Hackathon project.

## Kya kya hai is app mein

- **Home** — 4 check tools, aaj ka top scam alert, demo cases
- **Live Call Shield** — mic se caller ki awaz sun kar (Web Speech API,
  Urdu `ur-PK`), live transcript, **Identity Trust** aur **Scam Risk** ke
  2 meter, red flags, Urdu voice warning, Sample Spam Call demo
- **Message Check** — message paste karo, AI/heuristic analysis
- **Screenshot Check** — chat ki photo upload karo (Gemini vision)
- **Voice Note Check** — audio upload karo (Gemini)
- **Scan Result** — 2 meter, red flags, Roman Urdu explanation, safe steps,
  family alert share
- **Family Shield** — secret code word (hidden by default), trusted members
- **Emergency Help** — bank call script + FIA cybercrime complaint draft

## Chalana kaise hai (apne computer par)

Pehle [Node.js](https://nodejs.org) install karo (version 18 ya zyada).
Phir is folder mein terminal khol kar:

```bash
npm install
npm run dev
```

Phir browser mein kholo: http://localhost:3000

Bas. Bina kisi key ke app **Demo Mode** mein chalegi: message check local
heuristic analyzer se hoga, aur teeno demo cases + sample spam call
har haal mein chalenge.

## Gemini API key kaise dalni hai (Live AI ke liye)

Screenshot aur voice note check, aur zyada smart message analysis ke liye
Gemini key chahiye:

1. https://aistudio.google.com/apikey par jao aur API key banao.
2. Is folder mein `.env.example` file ko copy karke `.env.local` banao.
3. `.env.local` mein apni key likho:

```
GEMINI_API_KEY=tumhari_key_yahan
GEMINI_MODEL=gemini-2.5-flash
```

4. App dobara chalao (`npm run dev`). Result par "Gemini Live" likha ayega.

**Key kisi ko mat bhejo aur GitHub par mat dalo.** `.env.local` pehle se
`.gitignore` mein hai.

## Deploy kaise karein

**Option 1 — Vercel (sab se asan):**
1. Code GitHub par push karo.
2. vercel.com par repo import karo.
3. Environment Variables mein `GEMINI_API_KEY` dalo.
4. Deploy dabao, link mil jayega.

**Option 2 — Google Cloud Run (Cloud Shell se):**
```bash
npm run build
gcloud run deploy hoshiyar-ai --source . --region asia-south1 --allow-unauthenticated
```
Deploy ke baad Cloud Run ki settings mein `GEMINI_API_KEY` environment
variable bhi dalna hoga.

## Demo script (judge ke samne, 2 minute)

1. **Problem (20 sec):** "Pakistan mein roz log fake bank call aur voice
   clone se paisay kho dete hain. Buzurg sab se zyada target hote hain."
2. **Live Call Shield (40 sec):** Sample Spam Call chalao. Transcript likha
   ayega, risk meter 88+ tak jayega, Urdu warning sunegi.
3. **2 meter wali baat (20 sec):** "Hum sirf awaz par faisla nahi karte.
   Identity Trust aur Scam Risk alag alag hain, kyunke awaz clone ho sakti
   hai, family code word nahi."
4. **Asli message (15 sec):** School fee demo case dikhao, Risk 12.
   "App har cheez ko dhoka nahi kehti."
   "Paisay Bhej Diye?" wala bank script + FIA complaint draft.

## Sachai / Limitations (judge poochhe to ye bolna)

- App khud-ba-khud phone call nahi sun sakti. Android/iPhone is ki ijazat
  nahi dete. User call speaker par karke khud mic chalata hai.
- Sirf awaz se scammer confirm nahi ho sakta, voice clone mumkin hai.
  Is liye app risk batati hai aur **family code word + callback** se
  verification karwati hai.
  version mein user reports se live bane ga.
- Demo Mode mein message analysis keyword/heuristic based hai. Gemini key
  dalne se asal AI analysis chalta hai, result par mode saaf likha ata hai.
- Mic wala feature Chrome mein best chalta hai. Na chale to Sample Spam
  Call demo hamesha chalta hai.

## Tech

Next.js (App Router) + React, plain CSS, Web Speech API (speech-to-text +
Urdu text-to-speech), Gemini API (text/image/audio analysis), localStorage
(code word aur family members ke liye). Koi database/login nahi.
