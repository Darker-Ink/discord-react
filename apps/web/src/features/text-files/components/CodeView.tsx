import clsx from 'clsx';
import { Code } from './Code';
import styles from './CodeView.module.css';

interface CodeViewProps {
  text: string;

  /** A name or file extension. */
  language: string;

  isWrapped: boolean;
  className?: string;
}

export const CodeView = ({ text, language, isWrapped, className }: CodeViewProps) => (
  <Code text={text} language={language} className={clsx(styles.code, isWrapped && styles.wrapped, className)} />
);
