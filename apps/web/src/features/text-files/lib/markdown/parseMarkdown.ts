import { isHighlightable, normalizeCodeLanguage } from 'discord-mana';
import MarkdownIt from 'markdown-it';
import { buildNodes } from './buildNodes';
import { addMathRules } from './mathRules';
import { createMathBudget, renderMath } from './renderMath';
import { trimNodes } from './trimNodes';
import type { MarkdownNode } from './types';

/** All code blocks together. */
const MAX_COLORED_CHARACTERS = 10_000;

const markdown = new MarkdownIt({ html: false, linkify: false, typographer: false }).use(addMathRules);

/** Renders the formulas and leaves colors only on as much code as is still fast. */
const createFinisher = () => {
  const math = createMathBudget();

  let coloredCharacters = MAX_COLORED_CHARACTERS;

  const keepLanguage = (language: string | undefined, code: string) => {
    if (!normalizeCodeLanguage(language) || !isHighlightable(code) || code.length > coloredCharacters) {
      return undefined;
    }

    coloredCharacters -= code.length;

    return language;
  };

  const finish = (node: MarkdownNode): MarkdownNode => {
    if (typeof node === 'string') {
      return node;
    }

    if ('children' in node) {
      return { ...node, children: node.children.map(finish) };
    }

    if (node.type === 'codeBlock') {
      return { ...node, language: keepLanguage(node.language, node.content) };
    }

    if (node.type === 'inlineMath' || node.type === 'mathBlock') {
      const html = renderMath(node.content, node.isDisplay, math);
      const language = !html && node.type === 'mathBlock' ? keepLanguage('latex', node.content) : undefined;

      return { ...node, html, language };
    }

    return node;
  };

  return finish;
};

/** Reads the whole markdown of files, which is more than what messages have: tables, formulas and images as links. */
export const parseMarkdown = (text: string) => trimNodes(buildNodes(markdown.parse(text, {}))).map(createFinisher());
