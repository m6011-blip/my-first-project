// npm run transcribe <slug> [--model small] [--lang en] [--engine auto|openai|cpp]
// voice.mp3 -> words.json  ([{word,start,end}] in seconds) using LOCAL Whisper.
//   openai-whisper (pip install -U openai-whisper)   -> `whisper` CLI
//   whisper.cpp (brew install whisper-cpp / build)   -> `whisper-cli` + a ggml model (env WHISPER_CPP_MODEL)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT, flag, slugArg} from './lib.mjs';

const slug = slugArg();
const dir = path.join(ROOT, 'stories', slug);
const voice = path.join(dir, 'voice.mp3');
if (!fs.existsSync(voice)) { console.error(`Missing ${path.relative(ROOT, voice)}`); process.exit(1); }

const model = flag('model', 'small');
const lang = flag('lang', 'en');
const engine = flag('engine', 'auto');
// The script is passed as a prompt: it makes Whisper spell names/numbers the way you wrote them.
let prompt = '';
try { prompt = JSON.parse(fs.readFileSync(path.join(dir, 'story.json'), 'utf8')).scenes.map((s) => s.text).join(' '); } catch {}

const has = (cmd) => spawnSync(cmd, ['--help'], {stdio: 'ignore'}).error === undefined;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'whisper-'));

/** exported shape-parsers are pure so they can be tested without Whisper */
export function parseOpenAI(json) {
  return (json.segments ?? []).flatMap((s) => (s.words ?? []).map((w) => ({word: w.word.trim(), start: w.start, end: w.end}))).filter((w) => w.word);
}
export function parseCpp(json) {
  return (json.transcription ?? [])
    .map((t) => ({word: t.text.trim(), start: t.offsets.from / 1000, end: t.offsets.to / 1000}))
    .filter((w) => w.word && !/^\[.*\]$/.test(w.word));
}

function runOpenAI() {
  const args = [voice, '--model', model, '--word_timestamps', 'True', '--output_format', 'json', '--output_dir', tmp, '--fp16', 'False', '--condition_on_previous_text', 'False'];
  if (lang !== 'auto') args.push('--language', lang);
  if (prompt) args.push('--initial_prompt', prompt);
  const r = spawnSync('whisper', args, {stdio: 'inherit'});
  if (r.status !== 0) throw new Error('whisper failed');
  return parseOpenAI(JSON.parse(fs.readFileSync(path.join(tmp, 'voice.json'), 'utf8')));
}

function runCpp() {
  const bin = has('whisper-cli') ? 'whisper-cli' : 'whisper-cpp';
  const modelPath = process.env.WHISPER_CPP_MODEL;
  if (!modelPath || !fs.existsSync(modelPath)) throw new Error('Set WHISPER_CPP_MODEL=/path/to/ggml-small.en.bin');
  const wav = path.join(tmp, 'voice.wav');
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', voice, '-ar', '16000', '-ac', '1', wav], {stdio: 'inherit'});
  const args = ['-m', modelPath, '-f', wav, '-oj', '-ml', '1', '-sow', '-of', path.join(tmp, 'out'), '-l', lang];
  if (prompt) args.push('--prompt', prompt);
  const r = spawnSync(bin, args, {stdio: 'inherit'});
  if (r.status !== 0) throw new Error(`${bin} failed`);
  return parseCpp(JSON.parse(fs.readFileSync(path.join(tmp, 'out.json'), 'utf8')));
}

let words;
try {
  if (engine === 'openai' || (engine === 'auto' && has('whisper'))) words = runOpenAI();
  else if (engine === 'cpp' || (engine === 'auto' && (has('whisper-cli') || has('whisper-cpp')))) words = runCpp();
  else {
    console.error('No local Whisper found. Install one of:\n  pip install -U openai-whisper\n  brew install whisper-cpp  (then export WHISPER_CPP_MODEL=/path/to/ggml-small.en.bin)');
    process.exit(1);
  }
} catch (e) {
  console.error(String(e.message ?? e));
  process.exit(1);
}
fs.writeFileSync(path.join(dir, 'words.json'), JSON.stringify(words, null, 1));
console.log(`wrote stories/${slug}/words.json — ${words.length} words, ${words.at(-1)?.end.toFixed(1)}s`);
