import type { ReactNode } from 'react';
import { helpArticle } from '@/shared/lib/helpArticle';
import { ExternalLink } from './ExternalLink';

interface HelpLinkProps {
  /** The number in the article's address. */
  article: string;

  children: ReactNode;
}

/** A link to Discord's help center. */
export const HelpLink = ({ article, children }: HelpLinkProps) => (
  <ExternalLink href={helpArticle(article)}>{children}</ExternalLink>
);
