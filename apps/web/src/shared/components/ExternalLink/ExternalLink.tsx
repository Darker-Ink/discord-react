import type { ReactNode } from 'react';
import { Anchor } from 'discord-mana';

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
}

export const ExternalLink = ({ href, children }: ExternalLinkProps) => (
  <Anchor href={href} target="_blank">
    {children}
  </Anchor>
);
