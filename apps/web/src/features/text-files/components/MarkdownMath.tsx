import clsx from 'clsx';
import { ScrollerAuto } from 'discord-mana';
import type { MathNode } from '@/features/text-files/lib/markdown/types';
import { Code } from './Code';
import styles from './MarkdownMath.module.css';

/** KaTeX makes this HTML, with everything that could run or load something turned off. */
const toHtml = (html: string) => ({ __html: html });

export const MarkdownMath = ({ type, content, html, language }: MathNode) => {
  if (type === 'inlineMath') {
    return html ? (
      <span className={styles.math} dangerouslySetInnerHTML={toHtml(html)} />
    ) : (
      <code className="inline">{content}</code>
    );
  }

  return html ? (
    <ScrollerAuto className={clsx(styles.math, styles.block)} orientation="auto" tabIndex={0}>
      <span className={styles.content} dangerouslySetInnerHTML={toHtml(html)} />
    </ScrollerAuto>
  ) : (
    <Code text={content} language={language} />
  );
};
