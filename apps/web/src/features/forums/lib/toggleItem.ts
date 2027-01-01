export const toggleItem = (items: string[], item: string) => {
  return items.includes(item) ? items.filter((other) => other !== item) : [...items, item];
};
