import clsx from 'clsx';
import { HighlightedCodeBlock, scrollbarStyles } from 'discord-mana';

interface CodeProps {
  text: string;

  /** A name or file extension. */
  language?: string;

  className?: string;
}

export const Code = ({ text, language, className }: CodeProps) => (
  <pre>
    <HighlightedCodeBlock
      code={text}
      lang={language}
      className={clsx(scrollbarStyles.scrollbarGhostHairline, 'hljs', className)}
    />
  </pre>
);
