import { escapeRegExp, type SpellingResult } from '@discord/core';
import { intl } from '@discord/i18n';
import { spelling } from '@discord/settings';

const NOTHING: SpellingResult = { word: '', corrections: [] };
const MAX_CORRECTIONS = 5;

/** The menu doesn't wait longer than this. */
const PATIENCE = 500;

let tellResult: ((result: SpellingResult) => void) | null = null;

/** What's wrong with the word that was just right-clicked. */
export const waitForSpelling = () => {
  const { promise, resolve } = Promise.withResolvers<SpellingResult>();
  const timer = setTimeout(() => resolve(NOTHING), PATIENCE);

  // An earlier click doesn't open a menu anymore.
  tellResult = ({ word, corrections }) => {
    clearTimeout(timer);
    resolve({ word, corrections: corrections.slice(0, MAX_CORRECTIONS) });
  };

  return promise;
};

export const learnWord = (word: string) => {
  spelling.set('learnedWords', [...new Set([...spelling.get('learnedWords'), word.toLocaleLowerCase()])]);
};

export const forgetWord = (word: string) => {
  spelling.set(
    'learnedWords',
    spelling.get('learnedWords').filter((learned) => learned !== word),
  );
};

/** A word between other characters than letters and digits. */
export const findWord = (word: string) => {
  return new RegExp(`(?<![\\p{L}\\p{N}_])${escapeRegExp(word)}(?![\\p{L}\\p{N}_])`, 'gu');
};

/** The first word from the dictionary of the user that's in the text. */
export const findLearnedWord = (text: string) => {
  const lowerCaseText = text.toLocaleLowerCase();

  return spelling.get('learnedWords').find((word) => findWord(word).test(lowerCaseText));
};

/** Checks the spelling in the desktop app. Browsers do that by themselves. */
export const startSpelling = () => {
  const text = window.desktop?.text;

  if (!text) {
    return;
  }

  const showErrors = (isChecked: boolean) => {
    document.body.spellcheck = isChecked;
  };

  const updateLanguages = () => text.setLanguages([intl.currentLocale, ...navigator.languages]);

  text.onSpelling((result) => tellResult?.(result));

  spelling.subscribe('isChecked', showErrors);
  showErrors(spelling.get('isChecked'));

  spelling.subscribe('learnedWords', text.setLearnedWords);
  text.setLearnedWords(spelling.get('learnedWords'));

  intl.onLocaleChange(updateLanguages);
  updateLanguages();
};
