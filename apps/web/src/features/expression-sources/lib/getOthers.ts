/** Two rows of six. */
const MAX_OTHERS = 12;

/** What to show next to an emoji or a sticker, from the same server. */
export const getOthers = <Item extends { id: string | null }>(items: Item[], shownId: string) => {
  return items.filter(({ id }) => id !== shownId).slice(0, MAX_OTHERS);
};
