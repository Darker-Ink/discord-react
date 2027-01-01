/** Whether all letters of the query are in the text in the same order, like "gnl" in "general". */
export const isFuzzyMatch = (query: string, text: string) => {
  const letters = text.toLowerCase();
  let index = -1;

  return [...query.toLowerCase()].every((letter) => {
    index = letters.indexOf(letter, index + 1);

    return index !== -1;
  });
};
