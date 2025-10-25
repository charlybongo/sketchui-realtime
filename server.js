import express from 'express';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
app.use(express.json());
app.use(express.static('public'));

const PORT = process.env.PORT || 8787;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const LLM_BASE_URL = process.env.LLM_BASE_URL || 'https://api.openai.com/v1';
const LLM_MODEL = process.env.LLM_MODEL || 'gpt-4o-mini';

/**
 * Send Server-Sent-Events (SSE)
 */
function sseInit(res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
}

/**
 * Streams demo HTML snapshots (no API key required).
 */
async function streamDemo(res, prompt) {
  sseInit(res);
  const frames = [
    `<!doctype html><html><head><meta charset="utf-8"><title>SketchUI</title>
      <style>
        :root { --bg:#0b1020; --fg:#e6e8ee; --muted:#8b93a7; --card:#151b2f; --acc:#6aa6ff; }
        html,body{height:100%;} body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 Inter,system-ui,sans-serif;}
        .wrap{padding:28px;max-width:1100px;margin:0 auto;}
        .title{font-weight:700;letter-spacing:.2px;font-size:18px;color:var(--muted);margin-bottom:16px}
        .card{background:var(--card);border-radius:14px;padding:18px;border:1px solid rgba(255,255,255,.06)}
        .grid{display:grid;grid-template-columns:2fr 3fr;gap:16px}
        .skeleton{background:linear-gradient(90deg,rgba(255,255,255,.06),rgba(255,255,255,.12),rgba(255,255,255,.06));height:14px;border-radius:6px;animation:sh 1.2s infinite}
        @keyframes sh{0%{background-position:-200px 0}100%{background-position:200px 0}}
      </style></head><body><div class="wrap">
      <div class="title">Building: ${prompt}</div>
      <div class="grid">
        <div class="card"><div class="skeleton" style="width:60%;margin-bottom:8px"></div><div class="skeleton" style="width:80%"></div></div>
        <div class="card"><div class="skeleton" style="width:30%;margin-bottom:8px"></div><div class="skeleton" style="width:90%"></div></div>
      </div>
    </div></body></html>`,
    `<!doctype html><html><head><meta charset="utf-8"><title>SketchUI</title>
      <style>
        :root { --bg:#0b1020; --fg:#e6e8ee; --muted:#8b93a7; --card:#151b2f; --acc:#6aa6ff; --chip:#1f2540;}
        html,body{height:100%;} body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 Inter,system-ui,sans-serif;}
        .wrap{padding:28px;max-width:1100px;margin:0 auto;}
        header{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
        .brand{font-weight:700;letter-spacing:.4px}
        .search{display:flex;gap:8px}
        input{background:#0f1430;color:var(--fg);border:1px solid #232a4a;border-radius:10px;padding:10px 12px;min-width:280px}
        button{background:var(--acc);color:#08112b;border:0;border-radius:10px;padding:10px 12px;font-weight:600;cursor:pointer}
        .grid{display:grid;grid-template-columns:2fr 3fr;gap:16px}
        .card{background:var(--card);border-radius:14px;padding:18px;border:1px solid rgba(255,255,255,.06)}
        .title{font-weight:600;color:var(--muted);margin-bottom:10px}
        .chip{background:var(--chip);display:inline-block;padding:6px 10px;border-radius:999px;font-size:12px;margin-right:6px}
      </style></head><body><div class="wrap">
        <header><div class="brand">SketchUI</div>
          <div class="search"><input placeholder="Search properties…"><button>Filter</button></div>
        </header>
        <div class="grid">
          <div class="card"><div class="title">Portfolio</div><span class="chip">Co‑owned: 3</span><span class="chip">Value: €1.2M</span></div>
          <div class="card"><div class="title">Activity</div><div style="height:140px;background:linear-gradient(180deg,#1e2748,#121830);border-radius:10px"></div></div>
        </div>
      </div></body></html>`,
    `<!doctype html><html><head><meta charset="utf-8"><title>SketchUI</title>
      <style>
        :root { --bg:#0b1020; --fg:#e6e8ee; --muted:#8b93a7; --card:#151b2f; --acc:#6aa6ff; --chip:#1f2540; --ok:#82ffa1; --warn:#ffd782;}
        html,body{height:100%;} body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 Inter,system-ui,sans-serif;}
        .wrap{padding:28px;max-width:1100px;margin:0 auto;}
        header{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
        .brand{font-weight:700;letter-spacing:.4px}
        .search{display:flex;gap:8px}
        input{background:#0f1430;color:var(--fg);border:1px solid #232a4a;border-radius:10px;padding:10px 12px;min-width:280px}
        button{background:var(--acc);color:#08112b;border:0;border-radius:10px;padding:10px 12px;font-weight:600;cursor:pointer}
        .grid{display:grid;grid-template-columns:2fr 3fr;gap:16px}
        .card{background:var(--card);border-radius:14px;padding:18px;border:1px solid rgba(255,255,255,.06)}
        .title{font-weight:600;color:var(--muted);margin-bottom:10px}
        .chip{background:var(--chip);display:inline-block;padding:6px 10px;border-radius:999px;font-size:12px;margin-right:6px}
        table{width:100%;border-collapse:separate;border-spacing:0 8px}
        td{background:#0f1430;padding:10px 12px;border:1px solid #232a4a}
        td:first-child{border-radius:10px 0 0 10px} td:last-child{border-radius:0 10px 10px 0}
        .up{color:var(--ok)} .down{color:var(--warn)}
      </style></head><body><div class="wrap">
        <header><div class="brand">SketchUI</div>
          <div class="search"><input placeholder="Search properties…"><button>Filter</button></div>
        </header>
        <div class="grid">
          <div class="card">
            <div class="title">Portfolio</div>
            <table>
              <tr><td>Berlin Loft</td><td>Co‑owners: 12</td><td class="up">+2.1%</td></tr>
              <tr><td>Munich Duplex</td><td>Co‑owners: 8</td><td class="down">‑0.4%</td></tr>
              <tr><td>Hamburg Harbor</td><td>Co‑owners: 16</td><td class="up">+1.3%</td></tr>
            </table>
          </div>
          <div class="card">
            <div class="title">Activity</div>
            <div style="height:160px;background:linear-gradient(180deg,#1e2748,#121830);border-radius:10px;position:relative;overflow:hidden">
              <div style="position:absolute;left:10%;bottom:20%;width:2px;height:40%;background:#4aa3ff"></div>
              <div style="position:absolute;left:30%;bottom:25%;width:2px;height:60%;background:#4aa3ff"></div>
              <div style="position:absolute;left:50%;bottom:10%;width:2px;height:30%;background:#4aa3ff"></div>
              <div style="position:absolute;left:70%;bottom:35%;width:2px;height:70%;background:#4aa3ff"></div>
            </div>
          </div>
        </div>
      </div></body></html>`
  ];

  for (let i = 0; i < frames.length; i++) {
    res.write(`data: ${JSON.stringify(frames[i])}\n\n`);
    await new Promise(r => setTimeout(r, 900));
  }
  res.write(`event: end\ndata: done\n\n`);
  res.end();
}

const SYSTEM_INSTRUCTIONS = `You are SketchUI, a UI prototyper.
Output a COMPLETE, STANDALONE HTML document each time you respond (<!doctype html>...).
- Use only vanilla HTML, CSS (inline <style>), and minimal inline <script> if truly needed.
- No external images, fonts, frameworks, or fetches.
- Include modest, tasteful styling and spacing.
- Prefer CSS variables for tokens.
- The interface should reflect the user's prompt; include realistic placeholders (tables/cards/forms).
- Keep JS minimal and deterministic.`;

/**
 * Streams live from an OpenAI-compatible chat completions endpoint, while
 * re-emitting stable snapshots to the client so the preview can be updated.
 */
async function streamLLM(res, userPrompt) {
  sseInit(res);

  const payload = {
    model: LLM_MODEL,
    stream: true,
    messages: [
      { role: "system", content: SYSTEM_INSTRUCTIONS },
      { role: "user", content: userPrompt }
    ]
  };

  const upstream = await fetch(`${LLM_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify(payload)
  });

  if (!upstream.ok || !upstream.body) {
    res.write(`data: ${JSON.stringify(`<!doctype html><html><body><pre>Upstream error: ${upstream.status} ${upstream.statusText}</pre></body></html>`)}\n\n`);
    res.write(`event: end\ndata: done\n\n`);
    res.end();
    return;
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let lastFlush = Date.now();

  function flushSnapshot() {
    if (!buffer.trim()) return;
    res.write(`data: ${JSON.stringify(buffer)}\n\n`);
    lastFlush = Date.now();
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    // Forward-parse SSE from OpenAI and append deltas
    const lines = chunk.split("\n");
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6).trim();
        if (data === "[DONE]") {
          flushSnapshot();
          res.write(`event: end\ndata: done\n\n`);
          res.end();
          return;
        }
        try {
          const json = JSON.parse(data);
          const delta = json?.choices?.[0]?.delta?.content || "";
          if (delta) {
            buffer += delta;
          }
        } catch {
          // ignore parse errors
        }
      }
    }
    // Throttle snapshots (every ~200ms)
    if (Date.now() - lastFlush > 200) {
      flushSnapshot();
    }
  }
  flushSnapshot();
  res.write(`event: end\ndata: done\n\n`);
  res.end();
}

app.post('/api/generate', async (req, res) => {
  const { prompt } = req.body || { prompt: "" };
  if (!OPENAI_API_KEY) {
    return streamDemo(res, prompt || "Demo: portfolio dashboard for property co‑ownership");
  }
  try {
    await streamLLM(res, String(prompt || ""));
  } catch (err) {
    console.error(err);
    sseInit(res);
    res.write(`data: ${JSON.stringify(`<!doctype html><html><body><pre>${String(err)}</pre></body></html>`)}\n\n`);
    res.write(`event: end\ndata: done\n\n`);
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`SketchUI Realtime listening on http://localhost:${PORT}`);
});
