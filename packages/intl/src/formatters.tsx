import { makeReactFormatter } from '@discord/intl';
import { Anchor, type AnchorProps } from 'discord-mana';
import type { ReactNode } from 'react';

type LinkTarget = AnchorProps['href'] | AnchorProps['onClick'] | Pick<AnchorProps, 'onClick' | 'onContextMenu'>;

const SAFE_PROTOCOL = /^(?:https?|mailto|discord):/i;

const getLinkProps = (target: LinkTarget): AnchorProps => {
  switch (typeof target) {
    case 'string':
      return { href: SAFE_PROTOCOL.test(target) || target.startsWith('/') ? target : undefined };

    case 'function':
      return { onClick: target };

    default:
      return { ...target };
  }
};

/** How markup in a message looks. Links take an address, a click handler, or an object with handlers. */
export const reactFormatter = makeReactFormatter({
  $b: (content, key) => <strong key={key}>{content}</strong>,
  $i: (content, key) => <em key={key}>{content}</em>,
  $del: (content, key) => <del key={key}>{content}</del>,
  $p: (content, key) => <p key={key}>{content}</p>,
  $code: (content, key) => <code key={key}>{content}</code>,

  $link: (content, key, [target]: ReactNode[]) => (
    <Anchor key={key} {...getLinkProps(target as LinkTarget)}>
      {content}
    </Anchor>
  ),
});
