import clsx from 'clsx';
import { HighlightedCodeBlock, scrollbarStyles } from 'discord-mana';
import styles from './CodeView.module.css';

interface CodeViewProps {
  text: string;

  /** A name or file extension. */
  language: string;

  isWrapped: boolean;
  className?: string;
}

export const CodeView = ({ text, language, isWrapped, className }: CodeViewProps) => (
  <pre className={styles.block}>
    <HighlightedCodeBlock
      code={text}
      lang={language}
      className={clsx(
        scrollbarStyles.scrollbarGhostHairline,
        'hljs',
        styles.code,
        isWrapped && styles.wrapped,
        className,
      )}
    />
  </pre>
);
