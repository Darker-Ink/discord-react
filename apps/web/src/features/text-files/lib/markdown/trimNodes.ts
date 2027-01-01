import type { MarkdownNode } from './types';

const MAX_LENGTH = 65_536;

const getLength = (node: MarkdownNode) => {
  if (typeof node === 'string') {
    return node.length;
  }

  if (node.type === 'link') {
    return node.href.length + node.title.length;
  }

  return 'content' in node ? node.content.length : 0;
};

const cut = (text: string, length: number) => `${text.slice(0, Math.max(length - 1, 0))}…`;

/** Everything up to the length that's still fine to show. */
export const trimNodes = (nodes: MarkdownNode[], budget = { length: MAX_LENGTH }): MarkdownNode[] => {
  const kept: MarkdownNode[] = [];

  for (const node of nodes) {
    if (budget.length <= 0) {
      break;
    }

    const available = budget.length;
    const isTooLong = getLength(node) > available;

    budget.length -= getLength(node);

    if (typeof node === 'string') {
      kept.push(isTooLong ? cut(node, available) : node);
    } else if (node.type === 'link' && budget.length <= 0) {
      kept.push('…');
    } else if ('children' in node) {
      kept.push({ ...node, children: trimNodes(node.children, budget) });
    } else if ('content' in node && isTooLong) {
      kept.push({ ...node, content: cut(node.content, available) });
    } else {
      kept.push(node);
    }
  }

  return kept;
};
