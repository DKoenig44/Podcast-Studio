# Podcast Studio 2.0 RC — Evolution / milestone 1

## Baseline and preservation
- Approved 1.3 source blob: 93424872f265c100b1caff0feb744cfc34e80772. Exact copy on main: studio-1.3-original.html. Existing studio-1.3-rc.html now has only version navigation; removal of that nav yields byte-identical original source. Both backup branches created from pre-Evolution main.
- 1.4 source blob 623734bed0a537e7a438b8ae59b7817dde059a3f and 1.3 face engine e1768e2c99910371a7344fb35453102a97917092 still unchanged.
- 2.0 retains the 1.3 face engine, original picture and audio routing. The old keyboard handler was restricted to avoid conflicts with new shortcuts and text entry. No new audio capture or audio upload.

## Iterations and rationale
1. Production control: a separate director module renders optional digital camera crops, intro/pause/outro slates, editable title/topic lower third, manual ON AIR badge and local elapsed-time clock. Automatic speaker focus uses the existing speech flags, a dwell time and minimum cut interval. Default is wide/live without overlays. Clock and badge do not control or detect OBS recording.
2. OBS: extended 1.4 data channel with compact, sanitized director state. New independent session namespace avoids collisions with 1.4. Receiver resets to original wide live image after connection loss. Only animation and scene parameters plus user-entered overlay text are transmitted. No audio or video transmitted. The public PeerJS/CDN dependency remains; keep URL private.
3. Quality: clock updates quantized to seconds to reduce state traffic; duplicate rendering avoided; text capped at 100 characters and inserted with textContent, not HTML. Camera choice disables auto mode. Browser navigation is deliberately page-level, not an engine hot swap; microphones may need to be started again.
4. Body movement: source is a flat photograph. An empty-room generated concept was inspected and rejected because it differs visibly from the reference room. No fake sliding bodies, no fabricated walk cycles or unavailable UI controls. Next milestone requires a registered clean plate, foreground/occluder masks and coherent pose sequences for each actor. Use the original as the exact sitting frame.

## Actual verification
- Twelve deterministic director unit checks passed (camera/automatic switching, timer, reset, safe text and limits).
- Chromium integration run https://github.com/DKoenig44/Podcast-Studio/actions/runs/49049661992 passed: independent browser contexts over local PeerServer/WebRTC, clipboard, 1920x1080 clean OBS layout, pixel-identical sampled facial and blink canvas, mode/gain sync, disconnect/reconnect, no receiver microphone requests, no uncaught browser errors. Also verified camera state, lower thirds and literal text handling, all three scene slates, timer, automatic single/both speaker focus, mobile viewport and link to 1.3.
- Actual OBS/CEF, production public PeerJS service, real microphone hardware, Safari/iOS, perceptual body animation and performance benchmarks are not verified. Do not equate browser viewport tests with device tests.
- Main deployment completed successfully in https://github.com/DKoenig44/Podcast-Studio/actions/runs/49049905761. Direct live HTTP verification from this environment was blocked (web access and DNS). Therefore the Pages result is verified, not the public page response.
- Work was completed in a bounded interactive session, not a measured continuous 390-minute development run.

## Links
2.0 RC: https://dkoenig44.github.io/Podcast-Studio/studio-2.0-rc.html
1.3 + navigation: https://dkoenig44.github.io/Podcast-Studio/studio-1.3-rc.html
Exact original 1.3: https://dkoenig44.github.io/Podcast-Studio/studio-1.3-original.html
1.4: https://dkoenig44.github.io/Podcast-Studio/studio-1.4-rc.html

## Prioritized next work
- High: verify real OBS, including minimize/background behavior and actual public signaling; test reconnect on production networks.
- High: aligned empty plate + masks, body reference sequences and visual review; do not activate until realistic.
- Medium: Safari/WebKit and actual mobile device checks; measure end-to-end delay and resource use.
- Medium: optional low-risk production shortcuts and saved visual presets if user workflow warrants them.
- Low: decorative motion and virtual lighting; reject if distracts from podcast.
