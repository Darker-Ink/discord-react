import { session } from 'electron';

/** The dictionary of the app gets the same words as the page has, and no others. */
export const learnWords = async (words: string[]) => {
  const { defaultSession } = session;
  const known = new Set(await defaultSession.listWordsInSpellCheckerDictionary());
  const wanted = new Set(words);

  for (const word of known) {
    if (!wanted.has(word)) {
      defaultSession.removeWordFromSpellCheckerDictionary(word);
    }
  }

  for (const word of wanted) {
    if (!known.has(word)) {
      defaultSession.addWordToSpellCheckerDictionary(word);
    }
  }
};
