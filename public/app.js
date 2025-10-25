const $ = (sel)=>document.querySelector(sel);
const promptEl = $("#prompt");
const goBtn = $("#go");
const stopBtn = $("#stop");
const statusEl = $("#status");
const iframe = $("#preview");

let controller = null;
let updateTimer = null;
let latestHTML = "<!doctype html><html><body style='font:14px system-ui;padding:20px'>Ready.</body></html>";

function writeIframe(html){
  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open(); doc.write(html); doc.close();
}

function throttlePreview(){
  if (updateTimer) return;
  updateTimer = setTimeout(()=>{
    writeIframe(latestHTML);
    updateTimer = null;
  }, 150);
}

async function generate(){
  if (controller) controller.abort();
  controller = new AbortController();
  statusEl.textContent = "streaming…";
  latestHTML = "<!doctype html><html><body style='font:14px system-ui;padding:20px'>Starting…</body></html>";
  writeIframe(latestHTML);

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: promptEl.value || "" }),
      signal: controller.signal
    });
    if (!res.ok) {
      statusEl.textContent = "error";
      writeIframe(`<!doctype html><html><body style='font:14px system-ui;padding:20px;color:crimson'>${res.status} ${res.statusText}</body></html>`);
      return;
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let sseBuffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      sseBuffer += decoder.decode(value, { stream: true });
      const parts = sseBuffer.split("\n\n");
      sseBuffer = parts.pop(); // keep tail
      for (const part of parts) {
        const lines = part.split("\n");
        let event = "message";
        let data = "";
        for (const line of lines) {
          if (line.startsWith("event:")) event = line.slice(6).trim();
          if (line.startsWith("data:")) data += line.slice(5).trim();
        }
        if (event === "end") {
          statusEl.textContent = "done";
          controller = null;
          return;
        }
        if (data) {
          try {
            const html = JSON.parse(data);
            latestHTML = html;
            throttlePreview();
          } catch {}
        }
      }
    }
    statusEl.textContent = "done";
  } catch (e) {
    if (e.name === "AbortError") {
      statusEl.textContent = "stopped";
    } else {
      statusEl.textContent = "error";
      writeIframe(`<!doctype html><html><body style='font:14px system-ui;padding:20px;color:crimson'>${String(e)}</body></html>`);
    }
  } finally {
    controller = null;
  }
}

goBtn.addEventListener("click", generate);
stopBtn.addEventListener("click", ()=> controller?.abort());
// Seed a helpful default prompt
promptEl.value = "Dashboard for property co‑ownership: browse properties, buy shares, track real‑time value, and see activity feed. Dark mode, cards, small chart.";
