# Podcast Studio 1.2 RC — Balanced Speech Engine

- Version 1.2 adds a separate complete studio page and engine; the 1.0 and 1.1 source files are not modified.
- The original studio image and protected audio-manager code compare byte-for-byte equal to 1.1.
- Stable continuous geometry from 1.1 is retained. Default motion sliders 65% left, 45% right; an additional time-based filter dampens motion while allowing rapid closures.
- One individually registered upper-tooth strip per actor is derived from the photographed 1.0 SS reference. It is feathered and mapped only into the inner lip contour, using continuous exposure weights for appropriate sounds. No new generated images or synthetic drawn teeth. Default tooth exposure controls 72% left, 76% right; these are relative control settings, not measured tooth area.
- Version 1.0 and 1.1 modes are available in the same page without changing the existing audio routing. The old blink rig is retained.
- Browser validation: https://github.com/DKoenig44/Podcast-Studio/actions/runs/48786541424
- Synthetic identical 240-frame viseme transition sequence: cumulative maximum-landmark-per-frame motion 17.935 to 13.993 pixels left (22.0% reduction), 14.642 to 10.900 right (25.6% reduction). Peak frame displacement 0.575 to 0.387 left, 0.469 to 0.303 right. Corner-axis midpoint drift approximately zero. These are geometric measurements, not perceptual scores.
- Tooth exposure on/off test: E and SS patches show increased brightness on both characters; PP unchanged; neutral overlay has zero nontransparent pixels. Rendered contact sheet visually inspected; tooth visibility remains subtle, particularly right.
- Two synthesized German speech files: independent activation windows [20,0] and [0,22]; both active 17/20 sampled overlapping windows. No uncaught browser errors. Demo buttons, mode selection, slider controls and mobile viewport tested.
- Actual RODE/Focusrite hardware, OBS capture, natural German lip-sync, perceptual video quality and phone performance remain unverified. HeadAudio remains the existing optional English-trained model.
- Publication commit: 2ee20c77518b3336ede02c68d3d5f96ba0db820a. Pages deployment run: https://github.com/DKoenig44/Podcast-Studio/actions/runs/48786738196.
- Candidate: https://dkoenig44.github.io/Podcast-Studio/studio-1.2-rc.html
