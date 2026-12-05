# Story template (Remotion) — TikTok 1080×1920, 30 fps

One folder per story → one MP4.

```
stories/<slug>/
  story.json     scenes (text, keyWord, layout, image, caption, bigText, stat)
  voice.mp3      your voiceover
  images/        PNG cutouts / photos
  words.json     created by `npm run transcribe <slug>`
assets/shadow.png   window-light + plant shadow (yours replaces the placeholder)
```

## Daily workflow
```bash
npm install
npm run transcribe my-story     # local Whisper -> stories/my-story/words.json
npm run still my-story          # one PNG per scene in out/stills (quick visual check)
npm run render my-story         # -> out/my-story.mp4
npm run studio                  # live preview (defaults to the "example" story)
```
`npm run assets` regenerates the placeholder shadow + example images (`--force` to overwrite).

## Whisper (local)
`pip install -U openai-whisper` (uses the `whisper` CLI) **or** whisper.cpp
(`whisper-cli` + `export WHISPER_CPP_MODEL=/path/ggml-small.en.bin`).
Options: `--model small --lang en --engine auto|openai|cpp`. Your script is passed as a prompt for better spelling.
Scene timing is aligned from the script to the transcript, so small mishearings are tolerated.
The example ships with placeholder timing and a silent voice.mp3 until you transcribe your own.

## story.json
```json
{ "direction": "ltr",
  "scenes": [
    {"layout":"quote","hook":true,"text":"Nobody believed in her idea.","keyWord":"believed"},
    {"layout":"polaroid","text":"…","keyWord":"couch","image":"photo.png","caption":"2019"},
    {"layout":"pinned","text":"…","keyWord":"plan","image":"optional.png"},
    {"layout":"bigLetter","text":"…","keyWord":"everything","bigText":"2021","image":"cutout.png"},
    {"layout":"stat","text":"…","keyWord":"downloaded","stat":"$10M"},
    {"layout":"pageCurl","text":"…","keyWord":"viral","image":"optional.png"}
  ]}
```
`text` of all scenes, joined, must follow the voiceover order. `keyWord` must appear in `text`.
The first scene is the hook (bigger text + quick zoom); set `"hook": true/false` to override.
`pageCurl` peels away at its end and reveals the next scene. Use `"direction":"rtl"` for Arabic (falls back to Cairo).
Aim for 30–45 s; `render` warns outside that range. Text stays inside the TikTok safe area (top 150, bottom 350, right 120).
