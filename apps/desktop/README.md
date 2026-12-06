# Shogun AI Desktop (Tauri 2) - first playable

"The Promise You Don't Remember": one scene, one choice, two endings (about 3-5 minutes). Runs fully offline; the scene, story and character model are bundled into the executable. No browser tab, local server, account, microphone, camera, API key, backend or analytics.

## Prerequisites

- Node 20+ and npm
- Rust (stable) via https://rustup.rs
- Windows: Microsoft C++ Build Tools (MSVC + Windows SDK) and WebView2 (preinstalled on Windows 10/11)
- macOS (unverified): Xcode Command Line Tools

## Commands (from `apps/desktop`)

```
npm install
npm test                 # story graph + both branches (vitest)
npm run typecheck        # tsc --noEmit
npm run lint             # eslint src tests scripts
npm run tauri:dev        # dev window with hot reload
npm run tauri:build      # release build + installer (all targets for the host OS)
npx tauri build --bundles nsis   # Windows installer only
```

Output on Windows: `src-tauri/target/release/shogun-desktop.exe` (standalone, run it directly) and `src-tauri/target/release/bundle/nsis/Shogun AI_0.1.0_x64-setup.exe`.

`npm run dev`/`build` first run `scripts/sync-assets.mjs`, which copies `apps/web/public/avatar.vrm` into `public/` (git-ignored, see ASSETS.md). If the file is missing the game uses an original placeholder character.

## End-to-end test of the built app

```
set WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222
src-tauri\target\release\shogun-desktop.exe
npm run e2e -- cdp http://127.0.0.1:9222 shots desktop       # plays both branches, keyboard and mouse, takes screenshots
set VIEWPORT=390x800 && npm run e2e -- cdp http://127.0.0.1:9222 shots mobile
```
Add `--disable-gpu --disable-3d-apis --disable-webgl` to the env var to test with 3D unavailable. The script fails if any request leaves `tauri.localhost`/`localhost`.

## Layout

- `src/story/` - story data (`promise.ts`), types, and the pure deterministic reducer (`engine.ts`). No React.
- `src/stage/` - 3D scene. Reuses `apps/web/components/Scenery.tsx` and `apps/web/lib/LoadVRM.ts` through the `@web` alias (no copy, web app unchanged). `AvatarCanvas.tsx` is not reused because it depends on the chat theme, speech bubble and Next.js `styled-jsx`.
- `src/components/StageHost.tsx` - WebGL detection, error boundary and the 2D fallback.
- `src-tauri/` - Rust shell. Strict CSP (`default-src 'self'`), only `core:default` capability, no plugins.

## Fonts

The desktop app uses the system font stack (`system-ui`, Segoe UI, etc.) and loads no remote fonts. The web app's Google Fonts (`next/font/google` in `apps/web/app/layout.tsx`) are untouched and not used here.

## Controls

Enter/Space on the focused button advances; `1`/`2` choose; `R` restarts at an ending. Buttons are real `<button>` elements with visible focus; dialogue is in an `aria-live` region.

## macOS

Config and code are platform-neutral (`icon.icns` and `dmg`/`app` targets are included) but **macOS has not been built or tested**.
