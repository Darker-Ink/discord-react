/** Returns the same list when nothing in it changes. */
export const updateItems = <Item>(items: Item[], update: (item: Item) => Item): Item[] => {
  const next = items.map(update);

  return next.some((item, index) => item !== items[index]) ? next : items;
};
