#!/usr/bin/env node
/*
 * Record trailer 2 frame by frame into an MP4 (1920×1080, 60 fps). Every frame is seeked with
 * trailer2.seek(f) and screenshotted through the Chrome DevTools Protocol, so the video is smooth
 * no matter how slow the machine is, and the same options always give the same video.
 *
 * Needs: Google Chrome, ffmpeg, and the site served locally:
 *   python3 -m http.server 5317 --directory website
 *   node website/trailer2/record.mjs --seed 1 --dur 27.5 --lang en --out mooshi-trailer2.mp4
 *
 * Options: --url (default http://localhost:5317/trailer2/)  --seed  --dur  --lang en|vi  --out
 *          CHROME=/path/to/chrome to use another browser binary.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const arg = (name, def) => {
  const i = process.argv.indexOf("--" + name);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : def;
};
const base = arg("url", "http://localhost:5317/trailer2/");
const seed = arg("seed", "1"), dur = arg("dur", "27.5"), lang = arg("lang", "en");
const out = resolve(arg("out", `mooshi-trailer2-seed${seed}-${lang}.mp4`));
const pageUrl = `${base}?hud=0&autoplay=0&seed=${seed}&dur=${dur}&lang=${lang}`;
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9300 + Math.floor(Math.random() * 500);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), "mooshi-rec-"));
const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1920,1080", "--mute-audio",
  "--no-first-run", "--no-default-browser-check", "about:blank",
], { stdio: "ignore" });
const cleanup = () => { try { chrome.kill(); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} };
process.on("exit", cleanup);
process.on("SIGINT", () => process.exit(130));
process.on("SIGTERM", () => process.exit(143));

// ---- CDP ----
let ws, nextId = 1;
const pending = new Map();
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res, rej) => pending.set(id, { res, rej, method }));
}
async function evaluate(expression) {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`${expression}: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
  return r.result.value;
}

async function main() {
  for (let i = 0; ; i++) { // wait for Chrome's debugger endpoint
    try { await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; }
    catch { if (i > 100) throw new Error("Chrome did not start (set CHROME=/path/to/chrome)"); await sleep(100); }
  }
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(pageUrl)}`, { method: "PUT" })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (!m.id || !pending.has(m.id)) return;
    const p = pending.get(m.id); pending.delete(m.id);
    m.error ? p.rej(new Error(`${p.method}: ${m.error.message}`)) : p.res(m.result);
  };
  await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send("Runtime.enable");

  console.log(`loading ${pageUrl}`);
  await evaluate(`new Promise((res, rej) => {
    const t0 = Date.now();
    (function poll() {
      if (window.trailer2) return res(true);
      if (Date.now() - t0 > 60000) return rej(new Error("trailer2 never became ready (is the site served?)"));
      setTimeout(poll, 100);
    })();
  })`);
  const frames = await evaluate("trailer2.frames");
  const fps = await evaluate("trailer2.fps");
  console.log(`recording ${frames} frames at ${fps} fps → ${out}`);

  const ff = spawn("ffmpeg", [
    "-y", "-loglevel", "error", "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", String(fps), "-i", "-",
    "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-color_range", "tv", // JPEG frames are full range; players expect TV range
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-movflags", "+faststart", out,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const ffDone = new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg exited " + c)))));

  const t0 = Date.now();
  for (let f = 0; f < frames; f++) {
    await evaluate(`trailer2.seek(${f})`);
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 95 });
    if (!ff.stdin.write(Buffer.from(data, "base64"))) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 60 === 59 || f === frames - 1) {
      const s = (Date.now() - t0) / 1000;
      process.stdout.write(`\r  ${f + 1}/${frames} frames · ${s.toFixed(0)}s elapsed · ~${((s / (f + 1)) * (frames - f - 1)).toFixed(0)}s left   `);
    }
  }
  ff.stdin.end();
  await ffDone;
  console.log(`\ndone: ${out}`);
  ws.close();
  process.exit(0); // Chrome is a child process: without this node waits on it forever
}

main().catch((e) => { console.error("\n" + e.message); process.exit(1); });
