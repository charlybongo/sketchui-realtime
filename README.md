# SketchUI Realtime — AI that turns prompts into live UI prototypes

**Short, showcaseable project**: A tiny web app where you type a prompt (e.g., “dashboard for property co‑ownership with real‑time value tracking”) and watch a UI prototype build itself *in real time* as the model streams HTML/CSS. Great for demonstrating **interfaces that respond to models live**, **AI‑assisted workflows**, and **visual systems shaped by code**.

https://user-images.githubusercontent.com/placeholder/demo.gif *(add a short loom/screencap here)*

## Why this is interesting
- **Realtime model → interface loop**: Every token updates a sandboxed preview, making the design process feel alive.
- **Tool, not toy**: The output is just HTML/CSS/JS, so you can export, tweak, or drop into any rapid prototyping workflow.
- **No‑key demo mode**: Run locally without any API key to see realistic streaming behavior.

## Quickstart
```bash
# 1) Install
npm i

# 2a) Demo mode (no API key needed)
npm run dev

# 2b) Live mode (OpenAI‑compatible)
# Create .env from example and set your key + model
cp .env.example .env
# edit .env
npm run dev
```

- Open **http://localhost:8787** and try prompts like:
  - “Mobile app to browse, co‑own, and track property values with real‑time updates”
  - “IAM admin panel for lifecycle events (provisioning, recertification, separation)”
  - “A dashboard to analyze churn with filters and a cohort chart”

## Project structure
```
sketchui-realtime
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── server.js
├── package.json
├── .env.example
├── LICENSE
└── README.md
```

## Live mode (OpenAI‑compatible)
- Uses a Chat Completions‑compatible streaming endpoint.
- Sends a system prompt that asks the model to output **single, self‑contained HTML** (with `<style>` and optional inline `<script>`).
- The server **accumulates** deltas and re‑broadcasts snapshots so the client can show a stable, updating preview.

> You can point at any OpenAI‑compatible provider by changing `LLM_BASE_URL` and `LLM_MODEL` in `.env`.

### Prompt contract (what the model should do)
We instruct the model to:
- Output **only** a complete `<!doctype html>...` document on each change.
- Stick to **vanilla HTML/CSS** (and small inline JS if needed).
- Include minimal visual polish (spacing, grid, CSS variables for tokens).
- Avoid external fetches/frameworks/CDNs (keeps it deterministic/offline‑friendly).

## Demo mode (no key)
When no `OPENAI_API_KEY` is present, the server simulates a realistic stream of UI states so you can record a demo quickly and reviewers can run it in seconds.

## Deployment
- **Vercel / Render / Fly.io**: Works as a Node server.
- **Ports**: defaults to `8787` (change via `PORT` env).

## License
MIT — see `LICENSE`.

---

### What to show on your application
- Link to your GitHub repo.
- 30s screen capture: typing a prompt → interface unfolds live.
- One paragraph on what you learned / why live model feedback matters for tool UX.
