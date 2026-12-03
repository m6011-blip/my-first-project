import {staticFile, delayRender, continueRender} from 'remotion';

const faces = [
  ['AmiriS', 'amiri-arabic-400-normal.woff2', '400'],
  ['AmiriS', 'amiri-arabic-700-normal.woff2', '700'],
  ['PlayfairS', 'playfair-display-latin-700-normal.woff2', '700'],
  ['PlayfairS', 'playfair-display-latin-900-normal.woff2', '900'],
  ['MonoS', 'space-mono-latin-700-normal.woff2', '700'],
];

const handle = delayRender('fonts');
Promise.all(
  faces.map(([fam, file, weight]) => {
    const f = new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {weight});
    return f.load().then((l) => document.fonts.add(l));
  }),
)
  .catch(() => {})
  .finally(() => continueRender(handle));
