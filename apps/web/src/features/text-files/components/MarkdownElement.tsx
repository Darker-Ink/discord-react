import clsx from 'clsx';
import { markupStyles } from 'discord-mana';
import { createElement, type CSSProperties, type ReactNode } from 'react';
import type { ElementNode } from '@/features/text-files/lib/markdown/types';
import styles from './MarkdownView.module.css';

interface MarkdownElementProps {
  node: ElementNode;
  children: ReactNode;
}

export const MarkdownElement = ({ node, children }: MarkdownElementProps) => {
  const { tag, start = 1, isLoose, align } = node;
  const listClassName = clsx(styles.list, isLoose && styles.loose);

  switch (tag) {
    case 'blockquote':
      return (
        <div className={clsx(markupStyles.blockquoteContainer, styles.quote)}>
          <div className={markupStyles.blockquoteDivider} />
          <blockquote>{children}</blockquote>
        </div>
      );

    case 'ul':
      return <ul className={listClassName}>{children}</ul>;

    case 'ol': {
      const lastNumber = start + Math.max(node.children.length - 1, 0);

      // Makes space for long numbers.
      const style = { '--totalCharacters': String(lastNumber).length } as CSSProperties;

      return (
        <ol className={listClassName} start={start === 1 ? undefined : start} style={style}>
          {children}
        </ol>
      );
    }

    default:
      return createElement(tag, { style: align && { textAlign: align } }, children);
  }
};
