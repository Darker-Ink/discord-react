const KEY = 'discord-react:starting-plugin';

/** The files of the plugins that could break the app at the moment. */
const starting = new Set<string>();

const save = () => {
  if (starting.size) {
    localStorage.setItem(KEY, JSON.stringify([...starting]));
  } else {
    localStorage.removeItem(KEY);
  }
};

/** Stays when the app hangs or crashes, so that the same plugin doesn't do it again the next time. */
export const markStarting = (file: string) => {
  starting.add(file);
  save();
};

export const unmarkStarting = (file: string) => {
  starting.delete(file);
  save();
};

/** The app works with all of them. */
export const unmarkAll = () => {
  starting.clear();
  save();
};

const parse = (saved: string): string[] => {
  try {
    return [JSON.parse(saved) as string | string[]].flat();
  } catch {
    // It was only the name of one file before.
    return [saved];
  }
};

/** The plugins that the app didn't survive, once. */
export const takeStartMark = () => {
  const saved = localStorage.getItem(KEY);

  localStorage.removeItem(KEY);

  return saved === null ? [] : parse(saved);
};
