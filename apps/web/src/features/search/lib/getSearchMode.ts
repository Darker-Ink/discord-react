import type { SearchPart, SearchWord } from '@discord/core';

interface TextRange {
  start: number;
  end: number;
}

/** What the cursor is at. */
export type SearchMode =
  /** Nothing is written yet. */
  | { type: 'empty' }

  /** An answer for a filter. `range` is what's written of it. */
  | { type: 'answer'; word: SearchWord; query: string; range: TextRange }

  /** Everything else. `query` is a text that can become an answer. */
  | { type: 'text'; query: string; range: TextRange };

const getRange = ({ start, text }: SearchPart): TextRange => ({ start, end: start + text.length });

const toAnswer = (word: SearchWord, name: SearchPart, answer?: SearchPart): SearchMode => {
  const { end } = getRange(name);

  return {
    type: 'answer',
    word,
    query: answer?.text.trim() ?? '',
    range: answer ? getRange(answer) : { start: end, end },
  };
};

export const getSearchMode = (parts: SearchPart[], selection: TextRange): SearchMode => {
  if (parts.length === 0) {
    return { type: 'empty' };
  }

  const index = parts.findIndex((part) => {
    const { start, end } = getRange(part);

    return selection.start >= start && selection.start <= end && selection.end >= start && selection.end <= end;
  });

  const [previous, part, next] = [parts[index - 1], parts[index], parts[index + 1]];

  // More than one part is selected.
  if (!part) {
    return { type: 'text', query: '', range: { start: 0, end: 0 } };
  }

  if (part.kind === 'name' && part.word && next?.kind !== 'value') {
    return toAnswer(part.word, part, next?.kind === 'text' ? next : undefined);
  }

  if (part.kind === 'text' && previous?.kind === 'name' && previous.word) {
    return toAnswer(previous.word, previous, part);
  }

  const { start, end } = getRange(part);

  return part.kind === 'text'
    ? { type: 'text', query: part.text.trim(), range: { start, end } }
    : { type: 'text', query: '', range: { start: end, end } };
};
