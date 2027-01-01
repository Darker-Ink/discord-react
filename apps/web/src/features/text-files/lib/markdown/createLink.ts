import { containsDiscordLinks, sanitizeLinkText, validateLinkTarget } from 'discord-mana';
import type { ElementNode, LinkNode, MarkdownNode } from './types';

const MAX_TEXT = 1024;
const LINK_LIKE = /(?:https?|steam):\/\/[^\s<]/i;

export interface LinkSource {
  href: string;
  title: string;

  /** What it says, without its formatting. */
  text: string;

  children: MarkdownNode[];

  /** A formula can look like other text than what it says. */
  hasMath: boolean;

  /** `auto` is an address between `<` and `>`. */
  kind: 'link' | 'image' | 'auto';
}

/** Text that looks like an address could hide where the link really goes. */
const looksLikeLink = (text: string) => {
  return LINK_LIKE.test(sanitizeLinkText(text).fullySanitized) || containsDiscordLinks(text);
};

/** The link the way it was written, as plain text. */
const createPlainText = ({ href, title, children, kind }: LinkSource): ElementNode => {
  if (kind === 'auto') {
    return { type: 'element', tag: 'span', children: ['<', ...children, '>'] };
  }

  const shownTitle = title !== '' && title.length <= MAX_TEXT ? ` "${title}"` : '';

  return {
    type: 'element',
    tag: 'span',
    children: [kind === 'image' ? '![' : '[', ...children, `](${href}${shownTitle})`],
  };
};

/** Links that could be misleading stay text, with the same rules as links in messages. */
export const createLink = (source: LinkSource): LinkNode | ElementNode => {
  const { href, children, kind } = source;
  const target = validateLinkTarget(href);

  if (!target) {
    return createPlainText(source);
  }

  if (kind === 'auto') {
    return { type: 'link', href: target.target, title: target.displayTarget, children: [target.displayTarget] };
  }

  if (source.hasMath || source.text.length > MAX_TEXT || source.title.length > MAX_TEXT) {
    return createPlainText(source);
  }

  const text = sanitizeLinkText(source.text).whitespaceSanitized.trim();
  const title = sanitizeLinkText(source.title).whitespaceSanitized.trim();
  const isEmpty = children.length > 0 && text === '';

  if (isEmpty || looksLikeLink(text) || looksLikeLink(title)) {
    return createPlainText(source);
  }

  return {
    type: 'link',
    href: target.target,
    title: title || text || target.displayTarget,
    children: children.length > 0 ? children : [target.displayTarget],
  };
};
