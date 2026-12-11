# Podcast Studio 1.0 RC — Viseme Texture Engine

## Build and verification
- Candidate: studio-1.0-rc.html; stable index.html remains 0.9 (blob aa3405c9b588c32dd9a167173fa258bfa4c3c5de).
- Candidate publication commit on main: ac3fabc5687db427ea1f0a2961d28dc206f76f56.
- Original WebP and the existing audio engine code from statsPair through the controls/keyboard section are byte-identical.
- Existing backup/studio-0.9 and backup/studio-0.8-working-audio remain available.

## Architecture
- Two supplied generated atlas images (left 4x3, right 3x4) were cropped and registered offline using MediaPipe; 24/24 detections and registrations accepted by the numerical checks.
- Prepared assets: assets/visemes/viseme-atlas.js contains 12 reference poses per actor, individual inner/outer lip rings, fixed peripheral geometry, compact WebP patches, and registration diagnostics. Neutral uses the original image, not the generated neutral face.
- face-engine.js adapts Face Lab's local triangular warps, direct pose-to-pose geometry interpolation, one dominant oral texture, feathered masks and a bounded frame cache.
- HeadAudio 1.1.0 optionally connects to the existing analyser outputs, one node per physical channel, with acoustic fallback. No additional getUserMedia call. Model and module are downloaded from the pinned jsDelivr path; no audio upload is implemented. English-trained model, German inference experimental. License review for production remains pending as documented in THIRD_PARTY_NOTICES.md.
- The previous blink rig is retained and can be disabled. No new closed-eye photo references were supplied.
- All 12 keys per actor: neutral, PP, aa, E, O, U, FF, SS, CH, L, KG, relaxed. The neutral image is exact; the 11 active poses use the supplied generated texture references. Individual WebP patches are packaged together as a JS atlas, rather than 24 separate public URLs.
- Rendering is local Canvas 2D; no MediaPipe or neural image generation runs during live use. No extra software installation.
- Default RC mode is the new texture engine, with legacy 0.9 and neutral modes selectable without restarting audio.

## Actual tests
Preparation run: https://github.com/DKoenig44/Podcast-Studio/actions/runs/48686531864
RC browser run: https://github.com/DKoenig44/Podcast-Studio/actions/runs/48687202342
- Chromium: 24 pose images + 60 sampled transition frames = 84 visual checks. Both contact sheets visually inspected. Some exaggerated mouth shapes remain; not a claim of photorealistic live sync.
- Neutral differing pixels: 0. Outside alpha overlay: 0. The blink rig was disabled for these comparisons.
- Average 1.52 ms per individual texture draw in mixed cached/uncached benchmark; observed maximum 10 ms in the sampled visual sequence. This is not end-to-end latency or device FPS.
- Two synthesized German speech files passed channel independence: left active [24,0], right [0,25] sampled windows, simultaneous activity in 17/22 sampled windows; swapping detected. Both model instances initialized and emitted viseme classes; phonetic correctness was not independently labeled/scored.
- Manual single/both actor demos, desktop/mobile viewport and legacy switching passed. No uncaught browser errors.
- Still open: real RODE/Focusrite hardware test on the RC, iOS/Android/OBS performance, end-to-end lip-sync/latency, true natural speech and detailed perceptual video review. Profile/calibration code was preserved; these were not separately exercised in the RC browser run.
- Temporary source atlas transfer files created by this development process were moved to trash after successful GitHub import.

## Use
Open https://dkoenig44.github.io/Podcast-Studio/studio-1.0-rc.html . Test left/right/both; use the existing scan/start controls for actual microphones. In Gesichtsanimation choose compatibility mode to compare. For fully unchanged stable version open https://dkoenig44.github.io/Podcast-Studio/ .
