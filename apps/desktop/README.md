# Shogun AI Desktop (Tauri 2) - first playable

"The Promise You Don't Remember": one scene, one choice, two endings (about 3-5 minutes). Everything is bundled in the executable: no browser, local server, account, microphone, camera, API key, backend or analytics. The scene is an original 2D night garden with a placeholder character drawn in CSS; no 3D and no third-party art or model files ship with the app.

## Install and play (Windows playtesters)

1. Run `Shogun AI_0.1.0_x64-setup.exe`. **The installer is unsigned**, so Windows SmartScreen shows "Windows protected your PC": choose *More info* then *Run anyway*. Only do this for a build you received directly from the team.
2. Launch "Shogun AI" from the Start menu. WebView2 is required (preinstalled on Windows 10/11).
3. Click **Begin**, press **Continue** (Enter/Space) through the story, then choose with the buttons or the `1`/`2` keys.
4. At an ending, **Restart** (button or `R`) returns to the title screen. Play both choices.
5. Uninstall from Settings > Apps, or run `uninstall.exe` in the install folder.

macOS: configuration is included (`icon.icns`, `app`/`dmg` targets) but **macOS has not been built or tested**.

## Offline test checklist

Run on a machine with the installer only (no dev server, no browser tab):

- [ ] Disconnect networking (airplane mode / unplug / disable adapter) **before** launching the installed app.
- [ ] App launches to the title screen; no error or blank window.
- [ ] Play choice 1 to "Ending 1: The Promise Kept"; Restart returns to the title.
- [ ] Play choice 2 to "Ending 2: The Truth Unspoken"; Restart returns to the title.
- [ ] Complete a run using only the keyboard (Enter, `1`/`2`, `R`) and one using only the mouse.
- [ ] Resize the window to its minimum (360 px wide): text and buttons stay readable and reachable.
- [ ] Check the install folder contains no `.vrm`, `.glb` or other model files.
- [ ] Reconnect networking; nothing prompts, updates or phones home.

## Build from source (from `apps/desktop`)

Prerequisites: Node 20+, Rust stable (rustup), and on Windows the Microsoft C++ Build Tools (MSVC + Windows SDK).

```
npm install
npm run typecheck
npm run lint
npm test                        # story graph + both branches (vitest)
npm run tauri:dev               # dev window
npx tauri build --bundles nsis  # -> src-tauri/target/release/bundle/nsis/Shogun AI_0.1.0_x64-setup.exe
```
Build output stays in git-ignored `src-tauri/target/` and `dist/`; do not commit installers or executables.

Automated play-through of the installed or built app (both branches, keyboard and mouse):
```
set WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222
"<install dir>\shogun-desktop.exe"
npm run e2e -- cdp http://127.0.0.1:9222 docs/screenshots desktop
set VIEWPORT=390x800 && npm run e2e -- cdp http://127.0.0.1:9222 docs/screenshots mobile
```
The script also records requests that leave localhost; this is an observation only, not a substitute for the offline checklist above.

## Layout

- `src/story/` - story data (`promise.ts`), types, pure deterministic reducer (`engine.ts`). No React.
- `src/components/Scene.tsx` + `src/styles.css` - the 2D scene and character.
- `src/App.tsx` - UI: title, dialogue, choices, endings, restart, keyboard handling.
- `src-tauri/` - Rust shell. Strict CSP (`default-src 'self'`), only `core:default` capability, no plugins.

Fonts: system font stack only; no remote fonts. The web app (`apps/web`) is a separate project and not used by the desktop app.

## Third-party notices (shipped in the app)

| Component | License |
|---|---|
| React, React DOM (bundled JS) | MIT |
| Tauri 2, wry, tao and Rust crates (compiled into `shogun-desktop.exe`) | Mostly MIT or Apache-2.0 (dual); also Unicode-3.0, Unlicense, Zlib, BSD-3-Clause, and a few MPL-2.0 crates (unmodified) |
| Microsoft WebView2 runtime | Not bundled; provided by Windows |
| Story text, scene, placeholder character, app icon | Original to this project; no third-party assets |

A complete per-crate list can be produced with `cargo metadata` or `cargo-about` in `src-tauri`; generate and attach it before any public release. See `ASSETS.md` for asset status.
