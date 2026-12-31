/** `pluralize(2, 'member')` gives "2 members". */
export const pluralize = (count: number, singular: string, plural = `${singular}s`) => {
  return `${count.toLocaleString()} ${count === 1 ? singular : plural}`;
};
