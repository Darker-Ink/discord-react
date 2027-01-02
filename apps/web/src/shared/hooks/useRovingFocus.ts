import { useListItem } from 'discord-mana';

/** Lets the arrow keys reach a link or button. It keeps its own role. */
export const useRovingFocus = (id: string) => {
  const { role: _role, ...props } = useListItem(id);

  return props;
};
