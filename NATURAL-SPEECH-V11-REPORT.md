# Podcast Studio 1.1 RC – Natural Speech Engine

## Architecture
- Separate candidate page studio-1.1-rc.html, with the original 1.0 RC and 0.9 intact; backup/studio-1.0-rc records the main branch before these changes.
- Original studio WebP and the audio manager block are unchanged byte-for-byte. Existing microphone routing, controls and saved profiles are not rewritten.
- face-engine-v11.js retains the old 1.0 Renderer as an in-page compatibility mode and adds NaturalRenderer. Uses continuous all-class weighted geometry, time-dependent smoothing, per-landmark velocity limits, faster lip closure and a fixed mouth axis.
- New 4×4 vowel reference sheets per character, with 4 neutral guides and 12 active images per sheet. Both measured in Chromium. New right source images have a larger alignment residual (approx. 9–10 crop pixels) and cooler lighting: only their measured articulation guides the geometry; the original skin and lip pigment remain the visual reference. The left oral donor is a registered new image; the right oral donor remains the previously reviewed photographic texture. For F/V a single existing contact texture may be selected at small apertures; no artificial drawn cavity.
- 11 supported active viseme families × 4 stages × 2 actors = 88 precomputed geometries, plus 2 exact original neutral states. The target of 65 independent poses per actor is not reached. Umlauts and additional phonemes share the existing compatible viseme families; German model accuracy remains experimental.
- Stages are computed offline and stored in assets/visemes-v2/stages.js. The browser continuously interpolates them, using the existing photograph and registered reference textures. No inference-based video generation, additional software or continuous landmark detection in live use. HeadAudio is optional and its existing two-channel adapter is retained.
- Controls: independent intensity sliders (left 75%, right 55%), three actual articulation profiles, 1.0 RC compatibility, 0.9 legacy, neutral and blink toggle. Old blink rig retained.
- At the default settings the measured A aperture is ~11.56 original pixels left (65.5% of RC), ~9.06 right (46.4% of RC). Slider values are amplitude limits, not guarantees of aperture for every phoneme.

## Source and validation
Left reference fitting: https://github.com/DKoenig44/Podcast-Studio/actions/runs/48783200699
Right reference fitting: https://github.com/DKoenig44/Podcast-Studio/actions/runs/48784592484
Initial browser validation (before right reference integration and rounding refinements): https://github.com/DKoenig44/Podcast-Studio/actions/runs/48784117843
Final validation: https://github.com/DKoenig44/Podcast-Studio/actions/runs/48785197628

The prepared references were visually inspected in contact sheets. The first browser run passed with 0 neutral pixel differences, 0 differences outside its alpha overlay, independent synthesized German file signals and no uncaught errors. The final candidate requires the final run and user visual/hardware approval. No claim of perfect German phonetic accuracy, true hardware performance or photorealistic video. The existing HeadAudio/CDN license caveats remain. Temporary transfer files created in the user's Library were moved to trash after successful import.

## Use
Candidate: https://dkoenig44.github.io/Podcast-Studio/studio-1.1-rc.html
Existing 1.0: https://dkoenig44.github.io/Podcast-Studio/studio-1.0-rc.html
Original 0.9: https://dkoenig44.github.io/Podcast-Studio/
