/** Porter's stemmer for English (Porter2), which Discord's search uses too: "seeds" and "seed" are the same word. */

const VOWEL = '[aeiouy]';
const DOUBLE = /(?:bb|dd|ff|gg|mm|nn|pp|rr|tt)$/;

const EXCEPTIONS: Record<string, string> = {
  skis: 'ski',
  skies: 'sky',
  dying: 'die',
  lying: 'lie',
  tying: 'tie',
  idly: 'idl',
  gently: 'gentl',
  ugly: 'ugli',
  early: 'earli',
  only: 'onli',
  singly: 'singl',
};

const UNCHANGED = new Set(['sky', 'news', 'howe', 'atlas', 'cosmos', 'bias', 'andes']);
const UNCHANGED_LATER = new Set(['inning', 'outing', 'canning', 'herring', 'earring', 'proceed', 'exceed', 'succeed']);

const LONG_ENDINGS: [ending: RegExp, replacement: string][] = [
  [/ational$/, 'ate'],
  [/tional$/, 'tion'],
  [/enci$/, 'ence'],
  [/anci$/, 'ance'],
  [/abli$/, 'able'],
  [/entli$/, 'ent'],
  [/(?:ization|izer)$/, 'ize'],
  [/(?:ation|ator)$/, 'ate'],
  [/(?:alism|aliti|alli)$/, 'al'],
  [/fulness$/, 'ful'],
  [/(?:ousli|ousness)$/, 'ous'],
  [/(?:iveness|iviti)$/, 'ive'],
  [/(?:biliti|bli)$/, 'ble'],
  [/(?<=l)ogi$/, 'og'],
  [/fulli$/, 'ful'],
  [/lessli$/, 'less'],
  [/(?<=[cdeghkmnrt])li$/, ''],
];

const MIDDLE_ENDINGS: [ending: RegExp, replacement: string][] = [
  [/ational$/, 'ate'],
  [/tional$/, 'tion'],
  [/alize$/, 'al'],
  [/(?:icate|iciti|ical)$/, 'ic'],
  [/(?:ful|ness)$/, ''],
];

const LAST_ENDING = /(?:ement|ance|ence|able|ible|ment|(?<=[st])ion|ant|ent|ism|ate|iti|ous|ive|ize|al|er|ic)$/;

/** Where the part after the first vowel and consonant starts. */
const getRegion = (word: string, start = 0) => {
  const match = new RegExp(`${VOWEL}[^aeiouy]`).exec(word.slice(start));

  return match ? start + match.index + 2 : word.length;
};

const isShortSyllable = (word: string) => /(?:^|[^aeiouy])[aeiouy][^aeiouywxY]$|^[aeiouy][^aeiouy]$/.test(word);

const removePlural = (word: string) => {
  if (word.endsWith('sses')) {
    return word.slice(0, -2);
  }

  if (/ie[sd]$/.test(word)) {
    return word.slice(0, word.length > 4 ? -2 : -1);
  }

  return /[aeiouy].+s$/.test(word) && !/[us]s$/.test(word) ? word.slice(0, -1) : word;
};

const removeTense = (word: string, region: number) => {
  const ending = /(?:eedly|ingly|edly|eed|ing|ed)$/.exec(word)?.[0];

  if (!ending) {
    return word;
  }

  const stem = word.slice(0, -ending.length);

  if (ending.startsWith('eed')) {
    return stem.length >= region ? `${stem}ee` : word;
  }

  if (!new RegExp(VOWEL).test(stem)) {
    return word;
  }

  if (/(?:at|bl|iz)$/.test(stem)) {
    return `${stem}e`;
  }

  if (DOUBLE.test(stem)) {
    return stem.slice(0, -1);
  }

  return region >= stem.length && isShortSyllable(stem) ? `${stem}e` : stem;
};

const replaceEnding = (word: string, region: number, endings: [RegExp, string][]) => {
  const found = endings.find(([ending]) => ending.test(word));

  if (!found) {
    return word;
  }

  const stem = word.replace(found[0], '');

  return stem.length >= region ? `${stem}${found[1]}` : word;
};

const removeLastEnding = (word: string, region: number) => {
  const stem = word.replace(LAST_ENDING, '');

  return stem.length >= region ? stem : word;
};

const removeLastLetter = (word: string, first: number, second: number) => {
  const stem = word.slice(0, -1);

  if (word.endsWith('e')) {
    return stem.length >= second || (stem.length >= first && !isShortSyllable(stem)) ? stem : word;
  }

  return word.endsWith('ll') && stem.length >= second ? stem : word;
};

/** What a word in lower case has in common with its other forms. */
export const stemWord = (original: string) => {
  if (original.length < 3 || UNCHANGED.has(original)) {
    return original;
  }

  const exception = EXCEPTIONS[original];

  if (exception) {
    return exception;
  }

  // A `Y` is one that counts as a consonant.
  let word = original
    .replace(/^'/, '')
    .replace(/'(?:s'?)?$/, '')
    .replace(/^y|(?<=[aeiouy])y/g, 'Y');

  const first = /^(?:gener|commun|arsen)/.exec(word)?.[0].length ?? getRegion(word);
  const second = getRegion(word, first);

  word = removePlural(word);

  if (UNCHANGED_LATER.has(word)) {
    return word;
  }

  word = removeTense(word, first).replace(/(?<=.[^aeiouy])[yY]$/, 'i');
  word = replaceEnding(word, first, LONG_ENDINGS);

  word =
    word.endsWith('ative') && word.length - 5 >= second
      ? word.slice(0, -5)
      : replaceEnding(word, first, MIDDLE_ENDINGS);

  word = removeLastLetter(removeLastEnding(word, second), first, second);

  return word.toLowerCase();
};
