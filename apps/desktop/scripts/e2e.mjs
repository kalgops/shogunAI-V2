// End-to-end playthrough of both branches.
//   Real app:  set WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222, launch the exe, then
//              node scripts/e2e.mjs cdp http://127.0.0.1:9222 <outDir> <label>
//   Browser:   node scripts/e2e.mjs url http://127.0.0.1:4173/?stage=off <outDir> <label>
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";

const [mode, target, out = "shots", label = "run"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

let browser, page;
if (mode === "cdp") {
  browser = await chromium.connectOverCDP(target);
  page = browser.contexts()[0].pages()[0];
} else {
  browser = await chromium.launch({ channel: "msedge", args: process.env.NO_GPU ? ["--disable-gpu", "--disable-webgl", "--disable-3d-apis"] : [] });
  page = await browser.newPage();
  if (process.env.BLOCK_VRM) await page.route("**/avatar.vrm", (r) => r.abort());
  await page.goto(target);
}

if (process.env.VIEWPORT) {
  const [w, h] = process.env.VIEWPORT.split("x").map(Number);
  await page.setViewportSize({ width: w, height: h });
}
const external = [];
page.on("request", (r) => {
  const u = new URL(r.url());
  if (!["tauri.localhost", "localhost", "127.0.0.1", "ipc.localhost"].includes(u.hostname) && !["data:", "blob:"].includes(u.protocol)) external.push(r.url());
});
await page.reload();
await page.waitForSelector(".title");

const shot = (name) => page.screenshot({ path: `${out}/${label}-${name}.png` });
const node = () => page.getAttribute("main.game", "data-node");
async function pressEnterAndWait() {
  await page.waitForFunction(() => document.activeElement?.tagName === "BUTTON");
  const before = await node();
  await page.keyboard.press("Enter");
  await page.waitForFunction((b) => document.querySelector("main.game")?.dataset.node !== b || !document.querySelector(".dialogue"), before);
}

async function playBranch(name, how) {
  await page.waitForSelector(".title");
  assert.equal(await page.locator("h1").innerText(), "The Promise You Don't Remember");
  if (name === "trust") {
    await page.waitForTimeout(4000); // let the 3D model load
    await shot("1-opening");
  }
  await page.waitForFunction(() => document.activeElement?.tagName === "BUTTON");
  await page.keyboard.press("Enter"); // Begin is auto-focused: keyboard-only start
  await page.waitForSelector(".dialogue");
  assert.equal(await node(), "open-1");
  let guard = 0;
  while ((await node()) !== "decision") {
    assert.ok(guard++ < 30, "never reached decision");
    await pressEnterAndWait();
  }
  await page.waitForTimeout(500);
  if (name === "trust") await shot("2-choice");
  assert.equal(await page.locator(".choice").count(), 2);
  await page.waitForFunction(() => document.activeElement?.tagName === "BUTTON");
  if (how === "key") await page.keyboard.press(name === "trust" ? "1" : "2");
  else await page.locator(`[data-choice=${name}]`).click();
  guard = 0;
  while (!(await page.locator(".ending").count())) {
    assert.ok(guard++ < 30, "never reached ending");
    await pressEnterAndWait();
  }
  await page.waitForTimeout(1200);
  const id = await page.getAttribute(".ending", "data-ending");
  await shot(`3-ending-${name}`);
  return { id, text: await page.locator(".ending").innerText() };
}

const trust = await playBranch("trust", "click");
assert.equal(trust.id, "kept-promise");
assert.match(trust.text, /Promise Kept/);
await page.keyboard.press("r"); // Restart via keyboard
await page.waitForSelector(".title");
assert.equal(await node(), "open-1");

const doubt = await playBranch("doubt", "key");
assert.equal(doubt.id, "honest-truth");
assert.match(doubt.text, /Truth Unspoken/);
assert.notEqual(trust.text, doubt.text);
await page.locator(".ending .btn.primary").click(); // Restart via button
await page.waitForSelector(".title");
assert.equal(await node(), "open-1");

const model = await page.getAttribute("main.game", "data-model");
const stage = await page.locator("[data-testid=stage] canvas").count();
const backdrop = await page.locator("[data-testid=backdrop]").count();
console.log(JSON.stringify({ label, trust: trust.id, doubt: doubt.id, model, canvas: stage, backdrop, externalRequests: external }, null, 1));
await browser.close().catch(() => {});
