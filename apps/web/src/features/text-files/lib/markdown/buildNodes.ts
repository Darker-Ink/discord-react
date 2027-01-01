import type { Token } from 'markdown-it';
import { createLink, type LinkSource } from './createLink';
import type { ElementNode, MarkdownNode } from './types';

/** What's left for the whole file, so that a strange one can't freeze the app. */
interface Budget {
  tokens: number;
  addressLength: number;
}

/** An element that isn't closed yet. */
interface Frame {
  token: Token | null;
  children: MarkdownNode[];

  /** The text in it, without formatting. */
  text: string;

  hasMath: boolean;
  isLoose: boolean;
}

const MAX_TOKENS = 5000;
const MAX_ADDRESS_LENGTH = 65_536;
const MAX_DEPTH = 99;

const TAGS = new Set('h1 h2 h3 h4 h5 h6 p ul ol li em strong s blockquote table thead tbody tr th td'.split(' '));

const createFrame = (token: Token | null): Frame => ({
  token,
  children: [],
  text: '',
  hasMath: false,
  isLoose: false,
});

const addText = (frame: Frame, text: string) => {
  frame.children.push(text);
  frame.text += text;
};

const addFormula = (frame: Frame, content: string, isDisplay: boolean) => {
  frame.children.push({ type: 'inlineMath', content, isDisplay });
  frame.text += content;
  frame.hasMath = true;
};

const getAttribute = (token: Token, name: string) => String(token.attrGet(name) ?? '');

const getAlign = (token: Token) => {
  return getAttribute(token, 'style').match(/text-align:\s*(left|center|right)/)?.[1] as ElementNode['align'];
};

const createLinkWithin = (budget: Budget, source: LinkSource): MarkdownNode => {
  budget.addressLength -= source.href.length;

  if (budget.addressLength < 0) {
    budget.tokens = 0;

    return { type: 'element', tag: 'span', children: source.children };
  }

  return createLink(source);
};

const createElement = ({ token, children, text, hasMath, isLoose }: Frame, budget: Budget): MarkdownNode => {
  const tag = token?.tag ?? 'span';

  if (token && tag === 'a') {
    const href = getAttribute(token, 'href');
    const title = getAttribute(token, 'title');
    const kind = token.markup === 'autolink' ? 'auto' : 'link';

    return createLinkWithin(budget, { href, title, text, children, kind, hasMath });
  }

  return {
    type: 'element',
    tag: TAGS.has(tag) ? tag : 'span',
    children,
    start: Number(token?.attrGet('start') ?? 1),
    isLoose,
    align: token ? getAlign(token) : undefined,
  };
};

/** Puts the last open element into the one around it. */
const closeFrame = (frames: Frame[], budget: Budget) => {
  const frame = frames.pop()!;
  const parent = frames.at(-1)!;

  parent.text += frame.text;
  parent.hasMath ||= frame.hasMath;

  // Paragraphs in a list without space between its items.
  if (frame.token?.hidden) {
    parent.children.push(...frame.children);
  } else {
    parent.children.push(createElement(frame, budget));
  }
};

const addImage = (frames: Frame[], token: Token, budget: Budget) => {
  const frame = frames.at(-1)!;
  const text = token.content;

  if (frames.some((open) => open.token?.tag === 'a')) {
    addText(frame, text);

    return;
  }

  const source: LinkSource = {
    href: getAttribute(token, 'src'),
    title: getAttribute(token, 'title'),
    text,
    children: text === '' ? [] : [text],
    kind: 'image',
    hasMath: false,
  };

  frame.children.push(createLinkWithin(budget, source));
};

const walk = (tokens: Token[], budget: Budget, depth: number): MarkdownNode[] => {
  const frames = [createFrame(null)];

  for (const token of tokens) {
    if (budget.tokens <= 0) {
      break;
    }

    budget.tokens -= 1;

    const frame = frames.at(-1)!;

    if (token.nesting === 1) {
      if (depth + frames.length >= MAX_DEPTH) {
        budget.tokens = 0;
        break;
      }

      if (token.tag === 'p' && !token.hidden && frame.token?.tag === 'li') {
        frames.at(-2)!.isLoose = true;
      }

      frames.push(createFrame(token));
      continue;
    }

    if (token.nesting === -1) {
      if (frames.length > 1) {
        closeFrame(frames, budget);
      }

      continue;
    }

    addLeaf(frames, token, budget, depth);
  }

  while (frames.length > 1) {
    closeFrame(frames, budget);
  }

  if (budget.tokens <= 0) {
    frames[0].children.push('…');
  }

  return frames[0].children;
};

/** Something that nothing else is in, apart from the formatted text of a line. */
const addLeaf = (frames: Frame[], token: Token, budget: Budget, depth: number) => {
  const frame = frames.at(-1)!;
  const { type, content } = token;

  switch (type) {
    case 'inline':
      frame.children.push(...walk(token.children ?? [], budget, depth + frames.length - 1));
      break;

    case 'code_inline':
      frame.children.push({ type: 'inlineCode', content });
      frame.text += content;
      break;

    case 'math_inline':
      addFormula(frame, content, false);
      break;

    case 'math_inline_double':
      addFormula(frame, content, true);
      break;

    case 'fence':
      frame.children.push({ type: 'codeBlock', content, language: token.info.trim().split(/\s+/)[0] || undefined });
      break;

    // Code with four spaces in front.
    case 'code_block':
      frame.children.push({ type: 'codeBlock', content });
      break;

    case 'math_block':
      frame.children.push({ type: 'mathBlock', content, isDisplay: true });
      break;

    case 'softbreak':
      addText(frame, ' ');
      break;

    case 'hardbreak':
      frame.children.push({ type: 'lineBreak' });
      frame.text += ' ';
      break;

    case 'hr':
      frame.children.push({ type: 'divider' });
      break;

    case 'image':
      addImage(frames, token, budget);
      break;

    default:
      if (content !== '') {
        addText(frame, content);
      }
  }
};

/** Turns markdown-it's flat list into a tree. */
export const buildNodes = (tokens: Token[]) => {
  return walk(tokens, { tokens: MAX_TOKENS, addressLength: MAX_ADDRESS_LENGTH }, 0);
};
