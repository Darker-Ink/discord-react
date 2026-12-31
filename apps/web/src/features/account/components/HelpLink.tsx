import type { ReactNode } from 'react';
import { Anchor } from 'discord-mana';

interface HelpLinkProps {
  href: string;
  children: ReactNode;
}

/** A link in a sentence that opens in the browser. */
export const HelpLink = ({ href, children }: HelpLinkProps) => (
  <Anchor href={href} target="_blank">
    {children}
  </Anchor>
);
