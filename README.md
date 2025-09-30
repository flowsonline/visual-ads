# Orion — Social Media AI Studio (Vercel, Next.js Pages Router) — v1.1

Dark, Orion‑style wizard that composes copy (OpenAI), optional TTS preview, renders a static image or video via Shotstack templates, and shows a post preview with tips.

## One‑time Setup (GitHub → Vercel)

1. **Create a GitHub repo** and push this folder.
2. **Import to Vercel** → Framework: *Next.js*. No build settings needed.
3. **Environment Variables** (Settings → Environment Variables):
   - `OPENAI_API_KEY` — your OpenAI API key
   - `SHOTSTACK_API_KEY` — Shotstack key
   - `SHOTSTACK_HOST` — `https://api.shotstack.io`
   - `SHOTSTACK_ENV` — `v1` (or `stage` for sandbox)
4. **Deploy**.

> Webhook (optional): set the URL to `/api/shotstackWebhook` in the Shotstack dashboard.

## How it Works

- `/api/compose` → returns `{ headline, caption, hashtags[], script }`.
- `/api/tts` → returns `{ audioUrl }` (base64 mp3).
- `/api/renderTemplate` → sends a filled JSON template to Shotstack Edit API for **static PNG** (uses `templates/static.json`). Returns job id.
- `/api/renderVideo` → chooses a video template (square/reel/story/wide) and renders **MP4**.
- `/api/status?id=...` → polls the Shotstack render status and returns `{ status, url }` when completed.
- `/api/shotstackWebhook` → optional receiver for job lifecycle logs.

## Templates

Edit the JSON in `/templates/*.json`. Placeholders are replaced before sending:

- `{{headline}}`, `{{caption}}`
- `{{logoUrl}}`, `{{imageUrl}}`
- `{{paletteColor}}`
- `{{audioUrl}}` (for templates that include audio)

## Notes

- The UI expects a **public URL** for the logo/inspired image so Shotstack can fetch it.
- To use the sandbox, set `SHOTSTACK_ENV=stage`.
- Keep video templates simple first (8s) to avoid long queue times.
- This is pages‑router for maximal Vercel compatibility.
