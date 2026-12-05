import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ENTRY = path.join(ROOT, 'src', 'index.ts');

export function slugArg() {
  const slug = process.argv.slice(2).find((a) => !a.startsWith('--'));
  if (!slug) {
    console.error('Usage: <command> <slug>   (a folder inside stories/)');
    process.exit(1);
  }
  const dir = path.join(ROOT, 'stories', slug);
  if (!fs.existsSync(dir)) {
    console.error(`stories/${slug}/ does not exist.`);
    process.exit(1);
  }
  return slug;
}

export function flag(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

/** Copy only what one render needs into .stage/public (smaller bundle, no symlink surprises). */
export function stage(slug) {
  const dst = path.join(ROOT, '.stage', 'public');
  fs.rmSync(dst, {recursive: true, force: true});
  fs.mkdirSync(path.join(dst, 'stories'), {recursive: true});
  fs.cpSync(path.join(ROOT, 'public', 'fonts'), path.join(dst, 'fonts'), {recursive: true});
  if (fs.existsSync(path.join(ROOT, 'assets'))) fs.cpSync(path.join(ROOT, 'assets'), path.join(dst, 'assets'), {recursive: true});
  fs.cpSync(path.join(ROOT, 'stories', slug), path.join(dst, 'stories', slug), {recursive: true});
  return dst;
}

export function browserExecutable() {
  if (process.env.BROWSER_EXECUTABLE) return process.env.BROWSER_EXECUTABLE;
  const p = '/opt/pw-browsers/chromium';
  return fs.existsSync(p) ? p : undefined;
}
