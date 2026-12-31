import type { ReactNode } from 'react';
import { Anchor } from 'discord-mana';
import { helpArticle } from '@/shared/lib/helpArticle';

interface HelpLinkProps {
  /** The number of an article in Discord's help center. */
  article: string;

  children: ReactNode;
}

export const HelpLink = ({ article, children }: HelpLinkProps) => (
  <Anchor href={helpArticle(article)} target="_blank">
    {children}
  </Anchor>
);
