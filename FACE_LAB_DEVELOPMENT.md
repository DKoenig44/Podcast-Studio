# Face Lab alpha – architecture and release gate
 
Production baseline: 1178c5e87018ce77acfaf68d7fe048bd4711f3f1 (Studio 0.9). 
Protected: index.html including audio routing, controls, scene and prior animation. Backup branches studio-0.8-working-audio and studio-0.9. Development branch feature/photorealistic-face-engine.
 
## Decision
1. Browser renderer: measured individual inner/outer lip rings, separate fixed peripheral ring, affine triangle mapping of reference textures, clipped real reference mouth interior. Neutral frame is untouched. No new black synthetic opening. Two distinct actor states.
2. Offline neural candidate: MuseTalk v1.5 to produce suitable frames from source crops, subject to model/dependency/data licensing and actual visual quality. LivePortrait could support eye references but its default InsightFace weights have commercial restrictions. Audio2Face-3D is a blendshape source, not a complete photo renderer, and requires a compatible runtime/rig.
3. Browser speech experiment: HeadAudio 1.1.0 uses trained MFCC/Gaussian prototypes rather than RMS-only animation. English training is not validation for German. A local file test and separate per-actor AudioWorklet nodes are isolated from the working microphone system. The adapter can later connect to the existing isolated audio nodes after visual validation. No second microphone capture.
4. ONNX Runtime Web potentially supports WASM/WebGPU; no assumption that arbitrary GPU models run on all phones. A local native GPU service is a separate future option, not something GitHub Pages runs.
 
Sources: official documentation and repository README/license pages linked in THIRD_PARTY_NOTICES.md. Demo listings and descriptions were inspected; their videos were not played or independently graded. No third-party model is claimed to have been executed for photorealistic frames.
 
## Verified measurement
- Chromium workflow run 48666315618 detected 478 landmarks per face from the actual embedded 1536×864 original.
- 20 outer and 20 inner lip points per character, eye contour points and alignment anchors are saved in face-landmarks.json.
- Mouth corner axes in image coordinates: left +20.55 degrees, right -20.26 degrees. These are projected 2D lip axes, not a measured physical 3D head pose.
- Both original closeups were rendered and visually inspected. Landmark positions broadly align to the lips; fine manual adjustments remain available.
- Browser run 48666050439: neutral pixel difference = 0; outside synthetic tested face crop difference = 0; overlay nonempty; browser errors = 0. Synthetic texture test verifies wiring, not photorealism.
- 18 pure geometry checks passed at implementation: fit, affine mapping, degenerate/inverted triangle rejection, ring topology, fixed boundary and neutral geometry.
- Browser validation source: face-lab-test.mjs; GitHub workflow Face Lab validation (development only). First runner attempt failed on unsupported Ubuntu 26.04, corrected to ubuntu-24.04.
 
## Local workflow
1. Open face-lab.html in browser. Existing measured contours are embedded; choose left/right and inspect before/after. Toggle debug and drag points if needed.
2. Generate real reference frames from the exact original crops, not screenshots of prior animation. Export PNG crops in lab, or run the preparation helper (Pillow required):
   python prepare_musetalk.py --index index.html --out C:/podcast-atlas --left-audio C:/private/left.wav --right-audio C:/private/right.wav
   This creates two local PNG crops and an inference config only; no model run.
3. In an independently installed and license-reviewed MuseTalk 1.5 environment with models and FFmpeg, use its documented normal inference:
   python -m scripts.inference --inference_config C:/podcast-atlas/musetalk-input.yaml --result_dir results/podcast --unet_model_path models/musetalkV15/unet.pth --unet_config models/musetalkV15/musetalk.json --version v15 --ffmpeg_path PATH_TO_FFMPEG_BIN
   Follow upstream installation docs. GPU availability, output naming, German speech quality and pose preservation need actual verification.
4. Local video import in lab: select character and intended viseme, choose a suitable video, pause at a good frame, capture it. Reject changed identity/lighting/pose, double contours, visible artifacts. The app aligns reference with eye/nose anchors. Export atlas JSON locally. Do not put personal audio/video into public GitHub.
5. Optional local audio file test: select a file per character and start. Without matching reference pose the face intentionally remains neutral, but estimated viseme is displayed. The model is not validated on German. No live microphone is initialized by the lab.
 
Suggested test phrases: "Moin, was geht?", "Mama macht morgen Mittagessen", "Peter packt beide Pakete", "Fünf schöne Bücher", "A E I O U Ä Ö Ü", "Ma Me Mi Mo Mu". Record locally with consent.
 
## Not completed / release gates
- No approved photorealistic mouth atlas is yet bundled. No actual reference lip-motion video was generated here. No GPU runtime is available in this environment.
- Mouth interiors, teeth, tongue and blink appearance are not verified; no claim of anatomical 3D reconstruction. The current lab visualizes eyelid landmarks; a new blink rig is still outstanding.
- The pose demonstration is reference interpolation, not a phonetic coarticulation implementation. German visemes, trained model timing, two live microphones, latency and mobile performance still need real verification.
- No production index.html changes and no release as version 1.0 until real speech/rendered sequences pass user visual review.

## Latest verified browser run
- Run 48666730844 completed successfully. Neutral pixel difference 0, outside crop 0, outside alpha mask 0, nonempty alpha pixels 12055 on a synthetic test. Both 478-point detections successful; no unhandled browser errors.
- Two independent HeadAudio adapter nodes initialized successfully with synthetic sources. No actual phonetic recognition test or two-microphone hardware test was conducted.
