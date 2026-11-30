# TikTok follower-growth ad (@mohamad_5422), Spotify-inspired look

Goal: stop the scroll, hold attention for ~25 s, convert viewers to followers of **@mohamad_5422**. Not a Spotify ad.
Spec (from the director): 9:16, 1080×1920, 30 fps, ~25 s, 8 scenes of ~3 s, original or licensed music, strong final follow CTA, TikTok safe zones.

## Decisions and deviations (read these)
1. **No Spotify logo, name or app UI.** The look is Spotify-inspired (black, neon green #1ED760, big bold type, equalizer), but the video promotes a personal account. Using Spotify's logo or a copy of its app UI to attract followers would imply an affiliation that does not exist. The reveal in scene 1 is an original play-button emblem inside a reactive equalizer ring; the app UI in scenes 3 and 4 is a generic music-app mock-up drawn for this video.
2. **No Remotion.** I used the project's own deterministic canvas engine (same pipeline as the Amazon and Spotify spec ads): every text and the username live in `config.json`; `build/build_html.py` re-bakes the scene, `build/run.sh` renders and muxes.
3. **Scene 6 has no photographed person.** The hero is a drawn pair of headphones lit by the beat. A real person with headphones needs a stock photo (Unsplash/Pexels): I will only download it with your OK.
4. **Music** is original, made in code (A minor, 120 BPM, scene boundaries every 6 beats, build + drop into the CTA). **SFX** are Mixkit placeholders (your FOUR Editors library is not reachable from this cloud session). No copyrighted tracks.
5. **Audience note:** the CTA says "Follow for more music, discoveries, and daily inspiration", so it attracts music fans. If the account will sell ads to businesses, change the wording in `config.json` (s8.sub / s8.cta).
6. **Follow button:** a red "+" badge and a notification bell, as in TikTok's profile UI. It never shows a completed follow.

## Files
- `config.json` — username and every on-screen text.
- `build/` — scene template, audio (music_tt.py), mastering, render scripts.
- `preview/`, `final/` — outputs.
