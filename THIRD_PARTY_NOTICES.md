# THIRD_PARTY_NOTICES – Face Lab alpha
Status: development evaluation, not a licensed production bundle.
 
## Included / requested at runtime
- MediaPipe Tasks Vision 0.10.14, Google: Apache-2.0 package; https://github.com/google-ai-edge/mediapipe and https://www.apache.org/licenses/LICENSE-2.0. The optional button loads JS/WASM from jsDelivr and Face Landmarker model float16/1 from Google's model host. Model-specific terms and possible telemetry must be checked before production distribution. No new camera capture.
- HeadAudio 1.1.0, met4citizen: MIT per upstream README, https://github.com/met4citizen/HeadAudio . Optional lab mode loads code and model-en-mixed.bin from a pinned CDN path. The default training data is English; German accuracy and model/data rights for intended distribution remain to be verified. No weights or third-party code are committed here. No OpenAI/API key or cloud audio service is used.
- Playwright 1.51.1 (Apache-2.0): browser validation only, not part of the production web app.
 
## Evaluated but not integrated
- MuseTalk 1.5: https://github.com/TMElyralab/MuseTalk . README says MIT code and broadly usable weights, but separately flags HDTF commercialization issues and dependency licenses. Do not approve commercial deployment until those terms are resolved.
- LivePortrait: https://github.com/KlingAIResearch/LivePortrait/blob/main/LICENSE . InsightFace pretrained models have non-commercial research restrictions. Not bundled.
- Audio2Face-3D: https://github.com/NVIDIA/Audio2Face-3D . SDK/model/container licenses vary. Not bundled.
- TalkingHead: https://github.com/met4citizen/TalkingHead . 3D/avatar and text-based reference; no model adopted.
- Rhubarb Lip Sync: https://github.com/DanielSWolf/rhubarb-lip-sync/blob/master/LICENSE.md . MIT project with dependency notices; offline reference only.
- ONNX Runtime Web: https://onnxruntime.ai/docs/get-started/with-javascript/web.html . Potential inference provider; not bundled.
 
Original studio image is the user's existing project image. All source/reference crops remain unchanged in neutral state. Imported image/audio files remain in the browser or local preparation directory, and must not be committed to this public repository.
