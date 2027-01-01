/** By the `gift_style` of a gift. */
const NAMES: Partial<Record<number, string>> = {
  1: 'snowglobe',
  2: 'box',
  3: 'cup',
  5: 'cake',
  6: 'chest',
  7: 'coffee',
  8: 'seasonal-box',
  9: 'seasonal-cake',
  10: 'seasonal-chest',
  11: 'seasonal-coffee',
  12: 'nitroween',
};

const DEFAULT = 'standard-box';

/** `action` opens it, the others are for waiting. */
export type GiftBoxState = 'idle' | 'loop' | 'action';

const addresses = import.meta.glob<string>('@/features/gifts/assets/boxes/*.json', {
  eager: true,
  query: '?url',
  import: 'default',
});

const byName = Object.fromEntries(
  Object.entries(addresses).map(([path, url]) => [path.split('/').at(-1)!.replace('.json', ''), url]),
);

/** The first ones are drawn smaller, have one animation only and a colored background. */
export const isFirstGiftBox = (style: number) => style >= 1 && style <= 3;

export const loadGiftBox = async (style: number, state: GiftBoxState): Promise<unknown> => {
  const name = NAMES[style] ?? DEFAULT;

  // The Halloween one has no loop of its own.
  const url = byName[`${name}-${state}`] ?? byName[`${name}-idle`] ?? byName[name]!;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`The gift box "${name}" didn't load`);
  }

  return response.json();
};
