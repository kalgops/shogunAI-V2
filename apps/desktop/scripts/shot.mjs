import { chromium } from "playwright-core";
const [url, out, w = "1280", h = "800", clicks = "0"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto(url);
await p.waitForSelector(".title");
await p.waitForTimeout(4000);
for (let i = 0; i < +clicks; i++) { await p.keyboard.press("Enter"); await p.waitForTimeout(150); }
await p.waitForTimeout(800);
await p.screenshot({ path: out });
await b.close();
