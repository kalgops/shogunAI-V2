# Asset status

## Shipped in the desktop app
All original to this repository: story text, CSS scene and placeholder character, app icon (`app-icon.png`, `src-tauri/icons/*`, generated from it). Replace the placeholder art and icon before a public release.

## Removed from this branch (`feat/first-playable-demo`)
- `apps/web/public/avatar.vrm`: VRoid Hub model; credit necessary, redistribution and commercial use disallowed.
- `apps/web/public/avatarmale.vrm`: VRoid Studio sample (pixiv VRoid Project); redistribution false, modification prohibited, commercial use personal/non-profit only.
- All earlier desktop screenshots (they showed `avatar.vrm`); replaced with screenshots of the 2D build.
- The desktop app no longer loads any VRM, three.js or the web avatar loader.

The web chat (`/chat`) still references `/avatar.vrm` and `/avatarmale.vrm`. With the files absent it now falls back to a plain capsule placeholder instead of failing (`VRMAvatar2.tsx` gained that fallback; `AvatarCanvas.tsx` already had one).

## Where the removed files still exist (not touched)
- `main` (`47a7b29`): `apps/web/public/avatar.vrm`, `apps/web/public/avatarmale.vrm`.
- Git history: the same files under `Frontend/public/` in `058a2e0`, under `apps/web/public/` in `47a7b29`, and `apps/web/public/avatar.vrm` in the earlier branch commit `824751d`; the first desktop commit also contains screenshots showing the avatar.
- Anyone who cloned or fetched those commits has copies. Removing them from history would need a history rewrite, which was intentionally not done.

## Other unreviewed assets on the branch (not used by the desktop app)
- `apps/web/public/models/*` face-api.js weights (face-api.js is MIT; verify the weights' provenance before shipping the web app).
- `apps/web/public/*.svg` and `apps/web/app/favicon.ico` are Next.js/Vercel template files.
