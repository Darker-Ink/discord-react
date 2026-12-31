const NAMES = 3;

const people = (count: number) => `${count} ${count === 1 ? 'other' : 'others'}`;

/** "Otto, June, Kit and 4 others reacted with :leaves:" */
export const formatReactors = (names: string[], count: number, emojiName: string) => {
  const shown = names.slice(0, NAMES);
  const others = Math.max(0, count - shown.length);

  if (shown.length === 0) {
    return `${count} ${count === 1 ? 'person' : 'people'} reacted with ${emojiName}`;
  }

  const parts = others > 0 ? [...shown, people(others)] : shown;
  const last = parts.at(-1);

  return `${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${last}` : last} reacted with ${emojiName}`;
};
