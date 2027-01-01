/** A page, counted from 0, or a gap between pages. */
export type PageLink = number | 'gap-before' | 'gap-after';

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** The pages around the open one, with the first and last. At most `limit` of them, gaps included. */
export const getPages = (page: number, count: number, limit: number, hidesLast = false): PageLink[] => {
  const after = Math.floor(limit / 2);
  const earliest = Math.max(0, count - limit);

  const first = Math.min(Math.max(0, page - (limit - 1 - after)), earliest);
  const last = Math.min(first + limit, count) - 1;

  return [
    ...(first > 0 ? ([0, 'gap-before'] as const) : []),
    ...range(first > 0 ? first + 2 : 0, last < count - 1 ? last - 2 : last),
    ...(last < count - 1 ? (['gap-after', ...(hidesLast ? [] : [count - 1])] as const) : []),
  ];
};
