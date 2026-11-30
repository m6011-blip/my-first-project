# Amazon — "A to Z" spec ad (final package)

Spec ad made for portfolio use. Not affiliated with or endorsed by Amazon.

## Files
| File | What |
|---|---|
| `Amazon_spec_FINAL_16x9.mp4` | 1920×1080, 60 fps, H.264 (CRF 12), AAC 320 kbps, 14.0 s (≈12 s ad + 2 s end card) |
| `Amazon_spec_FINAL_9x16.mp4` | 1080×1920, 60 fps, same edit, re-laid-out for vertical (content kept inside the 15–75 % height safe zone) |
| `Amazon_spec_master_audio_48k_24bit.wav` | Mastered stereo mix, -14 LUFS, true peak -1.2 dBTP |
| `stems/vo_stem_48k_float32.wav` | Jessica VO (HPF 90 Hz, +presence), at master gain |
| `stems/music_stem_48k_float32.wav` | Original music generated in code (D major), ducked around the voice |
| `stems/sfx_stem_48k_float32.wav` | All SFX, placed and ducked under the voice |

The three stems are 32-bit float at the same gain as the master, so `vo + music + sfx` = the master before its final peak limiter.

## Timeline
0–0.8 s dot → line · 0.8–2.4 "Everything you need." · 2.4–4.2 A→Z · 4.2–6.4 products ride the smile, "One tap, and it's on its way." · 6.4–7.8 "Right to your door." door + bloom · 7.8–12 logo, "Amazon. Delivered." · 12–14 end card.
Voice cues (s): 0.80 / 2.37 / 3.29 / 4.22 / 6.36 / 7.82 / 8.83 (see `brief/VO_TIMING.md`).

## Audio facts
- Loudness: -14.0 LUFS integrated, true peak -1.2 dBTP.
- Music sits 16.7–19.2 dB under the voice while words are spoken (target was ≥ 15 dB). Music has no compressor.
- SFX are ducked 15 dB under speech; in the weakest window ("Delivered.") they are about 7 dB under the voice.
- A final true-peak limiter (5 ms look-ahead) catches isolated voice transients: about 0.1 % of samples exceed the ceiling before limiting (pre-limiter peak ≈ +5 dBFS), so the heaviest peak is reduced by roughly 6–7 dB for a few milliseconds. No sustained gain reduction on the voice was intended, but check it by ear.

## Credits and licences
See `../assets_in/CREDITS.md`. Summary:
- Logo: Amazon logo SVG from Wikimedia Commons (trademark of Amazon.com, Inc.). Products: Wikimedia Commons photos (Fire TV Stick CC0, Kindle public domain, Echo Dot CC BY-SA 4.0, Ring CC BY-SA 4.0) cut out with rembg. CC BY-SA items need attribution if published (author names are on each file's Commons page).
- Voice: ElevenLabs "Jessica" from the director's free-tier account (free tier normally requires attribution and is non-commercial; check current terms).
- SFX: Mixkit (https://mixkit.co/license/ — re-check the wording before publishing).
- Music: original, generated in code.

## Known stand-ins (swap when you have the real thing)
1. **End card** is a stand-in built in the same style; the original "Spotify end card v2" source was not available.
2. **SFX** are Mixkit placeholders because the "FOUR Editors" library was not reachable.
3. **Product photos** are community photos from Commons (older Kindle model, dark Fire TV Stick lifted with brightness). Official press renders would look better.
4. **Font** is Inter Display, because SF Pro Display is not installed on the render machine.
5. **Logo** is the Commons SVG, not a press-kit file; the smile is revealed/animated rather than morphed from the line.

## Rebuild
`build/` holds everything: `scene.template.html` (canvas renderer, `#v` = vertical), `build_html.py`, `render.cjs` (Playwright, set `VERT=1` for 9:16), `music.py` (music, VO, SFX, ducking), `master.sh` (-14 LUFS), `encode.sh`.

## Not done (on request only)
DaVinci Resolve full project (layered tracks, stems per lane, markers). If you ask for it: set the playback frame rate to 60.
