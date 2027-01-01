import type { SpellingResult, TextEdit } from '@discord/core';
import { app, BrowserWindow, session } from 'electron';
import { listen } from '@desktop/ipc';
import { getMainWindow } from '@desktop/window';
import { TEXT_CHANNELS } from './channels';
import { findDictionaries } from './findDictionaries';
import { learnWords } from './learnWords';

const EDITS: TextEdit[] = ['cut', 'copy', 'paste'];

const isTextList = (value: unknown): value is string[] => {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
};

/** The window where the user is, which can be a popped out one. */
const getContents = () => (BrowserWindow.getFocusedWindow() ?? getMainWindow())?.webContents;

/** Checks the spelling and edits text for the page. Call this once the app is ready. */
export const serveText = () => {
  // The page shows the menu for all windows.
  app.on('browser-window-created', (_event, { webContents }) => {
    webContents.on('context-menu', (_menuEvent, { misspelledWord, dictionarySuggestions }) => {
      const result: SpellingResult = { word: misspelledWord, corrections: dictionarySuggestions };

      getMainWindow()?.webContents.send(TEXT_CHANNELS.spelling, result);
    });
  });

  session.defaultSession.on('spellcheck-dictionary-download-success', (_event, language) => {
    console.log(`Downloaded the dictionary for ${language}`);
  });

  session.defaultSession.on('spellcheck-dictionary-download-failure', (_event, language) => {
    console.error(`Couldn't download the dictionary for ${language}`);
  });

  listen(TEXT_CHANNELS.correct, (_event, word) => {
    if (typeof word === 'string') {
      getContents()?.replaceMisspelling(word);
    }
  });

  listen(TEXT_CHANNELS.edit, (_event, payload) => {
    const edit = EDITS.find((name) => name === payload);

    if (edit) {
      getContents()?.[edit]();
    }
  });

  listen(TEXT_CHANNELS.setLanguages, (_event, locales) => {
    // Macs find the language by themselves.
    if (isTextList(locales) && process.platform !== 'darwin') {
      const { defaultSession } = session;

      defaultSession.setSpellCheckerLanguages(findDictionaries(locales, defaultSession.availableSpellCheckerLanguages));
    }
  });

  listen(TEXT_CHANNELS.setLearnedWords, (_event, words) => {
    if (isTextList(words)) {
      void learnWords(words);
    }
  });
};
