// Copies the existing character model from the web app into public/ so it is bundled
// with the desktop app. The copy is git-ignored: the model's license forbids redistribution,
// so it must not be committed here or shipped publicly (see ASSETS.md).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = resolve(root, "../web/public/avatar.vrm");
const dst = resolve(root, "public/avatar.vrm");
mkdirSync(dirname(dst), { recursive: true });
if (existsSync(src)) {
  copyFileSync(src, dst);
  console.log("synced avatar.vrm");
} else {
  console.warn("avatar.vrm not found; the app will use the placeholder character");
}
