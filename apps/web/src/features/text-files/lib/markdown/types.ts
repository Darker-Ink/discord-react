export interface ElementNode {
  type: 'element';
  tag: string;
  children: MarkdownNode[];

  /** Where a numbered list starts. */
  start?: number;

  /** A list with space between its items. */
  isLoose?: boolean;

  /** Of a table cell. */
  align?: 'left' | 'center' | 'right';
}

export interface LinkNode {
  type: 'link';
  href: string;
  title: string;
  children: MarkdownNode[];
}

export interface CodeNode {
  type: 'inlineCode' | 'codeBlock';
  content: string;

  /** Left out when the code has no colors. */
  language?: string;
}

export interface MathNode {
  type: 'inlineMath' | 'mathBlock';
  content: string;

  /** Bigger, like a formula on its own line. */
  isDisplay: boolean;

  /** Left out when the formula has a mistake or is too much work. */
  html?: string;

  /** For the code that's shown without the HTML. */
  language?: string;
}

export interface BreakNode {
  type: 'lineBreak' | 'divider';
}

/** A string is plain text. */
export type MarkdownNode = string | ElementNode | LinkNode | CodeNode | MathNode | BreakNode;
