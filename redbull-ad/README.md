# Red Bull – "Give It Wings" · 30 s vertical spot (1080x1920, 30 fps)

**Deliverables**
- `final/RedBull_GiveItWings_30s_9x16_web.mp4` – delivery encode (master `RedBull_GiveItWings_30s_9x16.mp4`, 97 MB, is git-ignored; rebuild below)
- `final/thumbnail.png` – thumbnail (final product + slogan frame)
- `scenes/` – the 5 scene renders (git-ignored masters; regenerate with `render.py`)
- `audio/` – synthesized soundtrack (original, no licensing)
- `source/` – cleaned storyboard panels used as visual reference; `src/` – source code

**Rebuild:** `cd src && python3 render.py && python3 audio.py`, then concat scenes + mux `audio/soundtrack.wav` with ffmpeg (see git history / notes).

**Honest limitations**
- No live-action / AI-generated footage: the connected video-generation account had 7.45 credits and one 4-5 s clip costs 5-12, so a 30 s generated film was impossible. ElevenLabs returned 401, so audio is synthesized locally.
- Picture = the supplied storyboard stills animated with virtual-camera moves, speed ramps, whip cuts, grade, particles and kinetic type. Source panels are only ~600 px wide, so the image is softer than true 1080p footage; the athlete never actually moves/runs, and the can does not literally open (it is simulated by spray/flash/sound).
- Brand assets are taken from the storyboard (AI-rendered), not official artwork. Red Bull is a trademark; this is an unofficial concept piece.
