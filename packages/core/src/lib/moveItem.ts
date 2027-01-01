/** Returns the same array when there's nothing to move. */
export const moveItem = <Item>(items: Item[], from: number, to: number): Item[] => {
  if (from === to || !(from in items) || !(to in items)) {
    return items;
  }

  return items.toSpliced(from, 1).toSpliced(to, 0, items[from]);
};
