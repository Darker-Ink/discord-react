import type { ASTNode } from 'discord-mana';
import { stemWord } from './stemWord';

/** Words that are in nearly every message. */
const COMMON_WORDS = new Set(
  (
    'a an and are as at be but by for if in into is it no not of on or such that the their then there these they ' +
    'this to was will with'
  ).split(' '),
);

const normalize = (word: string) => {
  const name = word.replace(/['’＇]s$/i, '').toLowerCase();

  return name && !COMMON_WORDS.has(name) ? stemWord(name) : undefined;
};

/** The words of a search, without the ones that don't matter. */
export const getSearchedWords = (text: string) => {
  return new Set(
    text
      .split(/\W+/)
      .map(normalize)
      .filter((word) => word !== undefined),
  );
};

export interface HighlightedText {
  text: string;
  isHighlighted: boolean;
}

/** Cuts a text at the words that were searched for. */
export const splitHighlights = (text: string, words: ReadonlySet<string>): HighlightedText[] => {
  const pieces: HighlightedText[] = [];

  text.split(/(\W+)/).forEach((piece) => {
    const word = normalize(piece);
    const isHighlighted = word !== undefined && words.has(word);
    const last = pieces.at(-1);

    if (!isHighlighted && last && !last.isHighlighted) {
      last.text += piece;
    } else if (piece) {
      pieces.push({ text: piece, isHighlighted });
    }
  });

  return pieces;
};

const highlightNode = (node: ASTNode, words: ReadonlySet<string>): ASTNode => {
  if (Array.isArray(node.items)) {
    return { ...node, items: node.items.map((item: ASTNode[]) => highlightNodes(item, words)) };
  }

  if (Array.isArray(node.content)) {
    return { ...node, content: highlightNodes(node.content, words) };
  }

  if (typeof node.content !== 'string' || node.type === 'codeBlock') {
    return node;
  }

  const pieces = splitHighlights(node.content, words);

  if (!pieces.some(({ isHighlighted }) => isHighlighted)) {
    return node;
  }

  const content = pieces.map(({ text, isHighlighted }) => ({
    type: isHighlighted ? 'highlight' : 'text',
    content: text,
  }));

  return { ...node, content };
};

const highlightNodes = (nodes: ASTNode | ASTNode[], words: ReadonlySet<string>): ASTNode[] => {
  return [nodes].flat().map((node) => highlightNode(node, words));
};

/** Marks the searched words in what was parsed of a message. */
export const createHighlighter = (words: ReadonlySet<string>) => {
  return words.size > 0 ? (nodes: ASTNode[]) => highlightNodes(nodes, words) : undefined;
};
