import clsx from 'clsx';
import { markupStyles, Text } from 'discord-mana';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';
import { parseMarkdown } from '@/features/text-files/lib/markdown/parseMarkdown';
import { MarkdownNodes } from './MarkdownNodes';
import styles from './MarkdownView.module.css';

interface MarkdownViewProps {
  text: string;

  /** At the end, when there's more. */
  rest: string;
}

/** Markdown with its formatting. Downloaded when it's first needed, because the parsers are big. */
export const MarkdownView = ({ text, rest }: MarkdownViewProps) => {
  const nodes = useMemo(() => parseMarkdown(text), [text]);

  return (
    <>
      <div className={clsx(markupStyles.markup, styles.markdown)}>
        <MarkdownNodes nodes={nodes} />
      </div>

      {rest !== '' && (
        <Text variant="body-sm/normal" color="text-subtle" className={styles.rest}>
          {rest}
        </Text>
      )}
    </>
  );
};
