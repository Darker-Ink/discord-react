import type { MarkdownIt, StateBlock, StateInline } from 'markdown-it';

const DOLLAR = '$'.charCodeAt(0);
const BACKSLASH = '\\'.charCodeAt(0);

const isSpace = (character: string | undefined) => character !== undefined && /^\s$/.test(character);
const isDigit = (character: string | undefined) => character !== undefined && /^\d$/.test(character);

const isEscaped = (text: string, position: number) => {
  let start = position;

  while (start > 0 && text.charCodeAt(start - 1) === BACKSLASH) {
    start -= 1;
  }

  return (position - start) % 2 === 1;
};

/** The place of the dollar sign that ends the formula, or -1. With `$$` it's the first of the two. */
const findEnd = (text: string, start: number, isDouble: boolean) => {
  let position = text.indexOf('$', start);

  while (position !== -1 && (isEscaped(text, position) || (isDouble && text.charCodeAt(position + 1) !== DOLLAR))) {
    position = text.indexOf('$', position + 1);
  }

  return position;
};

/** `$x^2$` and `$$x^2$$` inside of text. Prices like `$5 and $10` stay as they are. */
const parseInline = (state: StateInline, isSilent: boolean) => {
  const { src: text, pos: start } = state;

  if (
    text.charCodeAt(start) !== DOLLAR ||
    isSpace(text[start + 1]) ||
    isDigit(text[start - 1]) ||
    isEscaped(text, start)
  ) {
    return false;
  }

  const isDouble = text.charCodeAt(start + 1) === DOLLAR;
  const size = isDouble ? 2 : 1;
  const end = findEnd(text, start + size, isDouble);
  const content = text.slice(start + size, end);

  // Only a single dollar sign has to be right at the formula.
  const hasSpaceAtEnd = !isDouble && isSpace(text[end - 1]);

  if (end === -1 || content === '' || hasSpaceAtEnd || isDigit(text[end + size])) {
    return false;
  }

  if (!isSilent) {
    Object.assign(state.push(isDouble ? 'math_inline_double' : 'math_inline', 'math', 0), { content });
  }

  state.pos = end + size;

  return true;
};

/** A formula between `$$`, on one or more lines without an empty one. */
const parseBlock = (state: StateBlock, startLine: number, endLine: number) => {
  const getLine = (line: number) => state.src.slice(state.bMarks[line] + state.tShift[line], state.eMarks[line]);

  if (state.sCount[startLine] - state.blkIndent >= 4 || !getLine(startLine).startsWith('$$')) {
    return false;
  }

  let line = startLine;

  while (!getLine(line).trim().endsWith('$$') || (line === startLine && getLine(line).trim().length < 4)) {
    line += 1;

    if (line >= endLine || getLine(line).trim() === '') {
      return false;
    }
  }

  const source = state.src.slice(state.bMarks[startLine] + state.tShift[startLine], state.eMarks[line]);

  state.line = line + 1;

  Object.assign(state.push('math_block', 'math', 0), {
    block: true,
    content: source.trim().slice(2, -2).trim(),
    map: [startLine, state.line],
  });

  return true;
};

export const addMathRules = (markdown: MarkdownIt) => {
  markdown.inline.ruler.before('escape', 'math_inline', parseInline);
  markdown.block.ruler.before('fence', 'math_block', parseBlock);
};
