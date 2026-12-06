# Asset licensing (blocker for any public release)

| Asset | Source | Rights found in file metadata | Status |
|---|---|---|---|
| `apps/web/public/avatar.vrm` (used by the desktop app via `scripts/sync-assets.mjs`) | VRoid Hub model, VRM 0.x, authors/title fields empty | `licenseName: Other`; VRoid Hub terms: credit **necessary**, modification allowed, **redistribution disallowed**, commercial use (personal and corporate) **disallowed** | **Not cleared.** Fine for internal development only. Bundling it in an installer that is given to others is redistribution. |
| `apps/web/public/avatarmale.vrm` (not used here) | VRoid Studio sample, pixiv VRoid Project | `avatarPermission: onlyAuthor`, commercial `personalNonProfit`, redistribution **false**, modification **prohibited**, credit required | Not used. Not cleared. |
| `Scenery.tsx` (trees, rocks, lanterns...) | Procedural three.js code in this repo | n/a | OK |
| Placeholder character (`src/stage/Character.tsx`) | Original primitives, written for this repo | n/a | OK; replace with final art |
| App icon (`app-icon.png`, `src-tauri/icons`) | Original, generated for this repo | n/a | OK; placeholder |
| Story text | Original | n/a | OK |
| three.js, React, `@pixiv/three-vrm`, Tauri | MIT / Apache-2.0 | permissive | Keep notices in a third-party license file for release |

Before a public playtest: replace `avatar.vrm` with a model whose license allows redistribution (own commission, CC0, or a VRoid model with redistribution allowed), or obtain written permission from the author. Until then do not publish the installer or the built exe. The model is git-ignored in `apps/desktop/public/` so it is not duplicated into this folder's history, but it is already tracked at `apps/web/public/avatar.vrm`.
