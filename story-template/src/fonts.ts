import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const loadAllFonts = () =>
  Promise.all([
    loadFont({family: 'Poppins', url: staticFile('fonts/poppins-latin-800-normal.woff2'), weight: '800'}),
    loadFont({family: 'Poppins', url: staticFile('fonts/poppins-latin-600-normal.woff2'), weight: '600'}),
    loadFont({family: 'Great Vibes', url: staticFile('fonts/great-vibes-latin-400-normal.woff2'), weight: '400'}),
    loadFont({family: 'Aref Ruqaa', url: staticFile('fonts/aref-ruqaa-arabic-700-normal.woff2'), weight: '700'}),
    loadFont({family: 'Cairo', url: staticFile('fonts/cairo-arabic-800-normal.woff2'), weight: '800'}),
  ]);
