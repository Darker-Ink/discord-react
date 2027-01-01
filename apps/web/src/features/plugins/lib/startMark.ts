const KEY = 'discord-react:starting-plugin';

/** Stays when the app hangs or crashes, so that the same plugin doesn't do it again the next time. */
export const markStarting = (file: string) => localStorage.setItem(KEY, file);

export const unmarkStarting = () => localStorage.removeItem(KEY);

/** The plugin that the app didn't survive, once. */
export const takeStartMark = () => {
  const file = localStorage.getItem(KEY);

  unmarkStarting();

  return file;
};
