# Third-party skills (installed after a manual review)
Source: https://github.com/iart-ai (MIT licence, (c) 2026 iart.ai). Installed unmodified, shallow clones, pinned commits:
- ad-video-skills cc80716: ad-creative-video, launch-video
- motion-design-skills b85e50c: motion-art-direction, logo-animation, shot-composition, color-motion, beat-sync-editing, animation-principles
- kinetic-typography-skills 2b79c81: kinetic-typography
- javascript-animation-skills 060f746: javascript-animation, soundtrack
- webgl-animation-skills 0041933: particle-system, shader-glsl, threejs-animation

Review notes: pattern scan for shell pipes, eval, credential access and exfiltration found nothing. Scripts (javascript-animation/scripts/*.mjs, soundtrack/scripts/sync-check.mjs) only run local Playwright/ffmpeg. One reference (soundtrack/references/ai-music.md) shows an optional OpenRouter API call that needs a key: do not use it without the owner's approval. Many references end with an iart.ai promo footer: ignore it.
Not installed: testimonial-video, remotion-video, motion-background, after-effects, shader/other packs, bangtutorial/bang-motion.
