# SPOTIFY — Spec Ad · BRIEF v1 (STEP 1, awaiting OK)

Status: nothing built, nothing downloaded, no credits spent.
Unfilled template fields use your defaults: "you pitch me 3 ideas", "you write it", "show me options" (voice), ~18 s + end card, Huel/Shopify/Spotify vibe. "Not like the last one" is applied: no curve, no product conveyor, no door bloom, no A→Z, no ticker.
Reference: the two images you sent (story-card set + vertical hero). Used for the mood only: dark stage, green glow, bold two-line type. I do not copy their invented app UI or their layouts that break Spotify's own rules (see §9).

## 1. Three ideas (recommended: A, with B as the finale)

**A. "Every Mood".** Three mood words roll in like a slot machine (focus / hustle / calm). The whole stage changes colour with each mood and an equalizer moves to the music. Message: *whatever your mood, there's a song for it.*
**B. "Press Play".** The three arcs of the Spotify symbol are the hero: they draw as sound waves, expand into a ring equalizer, then collapse into the logo. Message: *one tap and the world gets a soundtrack.*
**C. "Your Day, Scored".** A day timeline (7 am → midnight), each hour a different mood, ending on "Daily Mix". More UI-heavy and more dependent on real app screenshots.

## 2. Concept (A + B)
A black stage. The three logo arcs appear first as pure sound. Then three mood scenes, each with its own colour world and its own beat, driven by the real music of the ad (audio-reactive bars computed from the music stem, so picture and sound are locked). The moods collapse back into black, the arcs return, and the logo lands on black with a single green glow. Tap on "Press play".

## 3. Script (VO, ~9 s of speech, clear sentences)
> Morning focus. (beat)
> Midday hustle. (beat)
> Late-night calm. (beat)
> Whatever your mood, there's a song for it, and it's already waiting. (beat)
> Spotify. Press play.

No facts, numbers or prices (nothing to verify). "Spotify" respelled "Spot-ih-fy" only if the first take mispronounces it.

## 4. Beat sheet (v1 timings; picture re-timed to the real VO afterwards)
| t (s) | Beat | Picture | New motion | Sound |
|---|---|---|---|---|
| 0.0–1.0 | Arcs | Black → three arcs draw in as sound waves | Arc-by-arc stroke draw with trailing blur | Sub thump per arc, soft riser |
| 1.0–3.2 | "Morning focus." | Cool teal/blue world, slow waveform | Slot-roll word, colour wash from the arcs | Whoosh + roll ticks + soft hit |
| 3.2–5.4 | "Midday hustle." | Hot orange/red, fast bars | Hard colour snap on the beat, bars jump | Whoosh + punchy hit, groove enters |
| 5.4–7.6 | "Late-night calm." | Deep violet, smooth waves | Colour dissolve via radial wipe | Whoosh, pad swell |
| 7.6–10.4 | "Whatever your mood…" | The three colours become one ring equalizer around the centre | Audio-reactive ring (bars from real FFT) + parallax particles | Riser, tonal swell |
| 10.4–12.2 | Collapse | Colours drain to black, arcs return | Ring implodes into the arcs | Reverse whoosh, impact |
| 12.2–14.5 | Logo | Official logo on black, one green glow | Arcs become the symbol, wordmark resolves | Logo hit + shimmer, VO "Spotify." |
| 14.5–16.5 | "Press play." | Play button taps, single ripple, hold | One overshoot, then stillness | Click, ripple, last chord blooms |
| 16.5–18.5 | End card | "made by / riccardo bosso" (Spotify end card v2) | Per your template | Last chord ringing under it |

## 5. New animations (none reused from Amazon)
1. Logo arcs as sound: stroke draw → ring equalizer → implode.
2. Slot-roll mood words (vertical letter reels, not slides).
3. Mood colour worlds with radial wipes between them (not fades).
4. Audio-reactive bars driven by the actual music stem.
5. Particle parallax tied to the beat.
6. Play-button tap with one ripple and one overshoot.

## 6. Voice
ElevenLabs. Candidates: **Jessica** (you picked her for Amazon), Lauren, Siren, or "show me options". Estimate credits first, 2 takes in one call. Note: the ElevenLabs API key never worked from this environment, so for Jessica you generate the two takes in the ElevenLabs app and send the files; for other voices I can use Higgsfield's voices (different catalogue).

## 7. Music and sound
- **Music** (original, in code): ~100 BPM, a different key from Amazon (G minor → G major lift). Soft keys (focus), driving drums (hustle), pad (calm), full chord at the logo. Always ≥ 15 dB under the VO while words are spoken, no compressor on the music, VO untouched except HPF/presence.
- **SFX:** only from your library (`/Volumes/Extreme Pro/EDITING PACK/FOUR Editors Sound Effects`). It is not reachable from this cloud session: replug/attach, or send the files here. If not available I use Mixkit placeholders again, as for Amazon, and tell you.
- Whoosh into every word, slot-roll ticks, hit on every landing, colour-change sweeps, logo hit, play click.
- **Master:** -14 LUFS / -1 dBTP. Last time a final limiter was needed because the VO has high peaks; I will measure and tell you the gain reduction.

## 8. Assets list (for your OK before any download)
- **Logo:** official Spotify logo from the newsroom media kit: [Logo and brand assets](https://newsroom.spotify.com/media-kit/logo-and-brand-assets/) (Spotify_Full_Logo_RGB_Green/Black/White, Spotify_Primary_Logo_RGB_*). Check the usage terms there.
- **Colour:** logo green + black + white only. Green value must be taken from the official file (sources disagree: #1ED760 in a 2015 partner guide, #1DB954 elsewhere).
- **Product visuals:** real app screenshots only if the press kit provides them. Otherwise no UI at all (no invented screens).
- **Photos (optional):** photoreal headphones / hands from Unsplash or Pexels. Ask before downloading, log in `assets_in/CREDITS.md`.
- **No album art, no artist photos** (licensing).
- **Font:** SF Pro Display is not on the render machine → Inter Display stand-in (same as Amazon).
- **End card:** your Spotify end card v2 source (not available here; stand-in again unless you send it).

## 9. Brand-rule flags (from Spotify's own guidance)
Spotify's [design guidelines](https://developer.spotify.com/documentation/design) say, in summary: use the green logo only on black, white or a non-duotoned photo; never put it on a green background; never combine the brand green with other palette colours; never place the logo on album artwork. Your reference images show the green logo on a green background, so I deviate: the logo lands only on black, and the mood colours stay away from the logo. These rules are written for partners; this is a spec piece, not endorsed by Spotify.

## 10. Delivery and order of work
60 fps, 16:9 and 9:16, native 4K only if you ask (4K 60 fps does not play on every phone, as we saw). Order: brief → OK → assets OK → voice → PREVIEW v1 + contact sheet → feedback → finals + stems + README. Resolve project only if you ask (set playback to 60).

## 11. Open questions
1. Idea **A+B** (recommended), A, B or C?
2. Script OK?
3. Voice: Jessica again (you generate) or others?
4. App screenshots from the press kit: yes (if available) or no UI at all?
5. OK to download the logo kit and later a few Unsplash/Pexels photos?
