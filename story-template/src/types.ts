export type Layout = 'polaroid' | 'pinned' | 'bigLetter' | 'stat' | 'quote' | 'pageCurl';

export interface Scene {
  layout: Layout;
  /** The narrated sentence(s) for this scene. Must follow the voiceover order. */
  text: string;
  /** Word or phrase from `text` that is shown in the script font. */
  keyWord?: string;
  /** File name inside stories/<slug>/images/ */
  image?: string;
  /** polaroid: handwritten caption on the frame's bottom strip */
  caption?: string;
  /** bigLetter: the huge faded letter / number behind the cutout, e.g. "2004" */
  bigText?: string;
  /** stat: the number that counts up, e.g. "$1B", "10M", "98.6%" */
  stat?: string;
  /** pinned: text written on the paper note (narration then shows under it) */
  note?: string;
  /** stat without a number / bigLetter: several cutouts shown together */
  images?: string[];
  /** bigLetter: animated extras. "emails" = rejection emails flying out */
  decor?: 'emails';
  /** Force hook styling (bigger text + quick zoom). The first scene is a hook by default. */
  hook?: boolean;
}

export interface Story {
  title?: string;
  direction?: 'ltr' | 'rtl';
  scenes: Scene[];
}

export interface Word {
  word: string;
  start: number; // seconds
  end: number;
}

export interface Token {
  text: string;
  /** frame relative to the scene start at which the word is spoken */
  start: number;
  key: boolean;
}

export interface SceneTiming {
  start: number; // absolute frame
  end: number; // absolute frame (exclusive)
  tokens: Token[];
}

export interface StoryProps {
  slug: string;
  story?: Story;
  words?: Word[];
  timings?: SceneTiming[];
  hasVoice?: boolean;
  [key: string]: unknown;
}
