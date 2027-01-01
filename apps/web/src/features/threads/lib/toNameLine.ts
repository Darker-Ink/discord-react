const LINE_BREAKS = /\r\n|[\r\n]/g;

/** Names are one line. The spaces at the ends stay while the user is still typing. */
export const toNameLine = (text: string, isDone: boolean) => {
  const line = text.replace(LINE_BREAKS, ' ');

  return isDone ? line.trim() : line;
};
