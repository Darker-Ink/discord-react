import { Spinner } from 'discord-mana';
import { lazy, Suspense } from 'react';
import { isMarkdown } from '@/features/text-files/lib/describe';
import type { TextFileView } from '@/features/text-files/lib/types';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { CodeView } from './CodeView';
import styles from './FileText.module.css';

const MarkdownView = lazy(() => import('./MarkdownView').then((module) => ({ default: module.MarkdownView })));

interface FileTextProps {
  view: TextFileView;
  text: string;

  /** At the end, when there's more. */
  rest: string;

  /** Only for code, which has its own background. */
  codeClassName: string;
}

export const FileText = ({ view, text, rest, codeClassName }: FileTextProps) => {
  const code = (
    <CodeView text={text + rest} language={view.language} isWrapped={view.isWrapped} className={codeClassName} />
  );

  if (!view.isFormatted || !isMarkdown(view.language)) {
    return code;
  }

  return (
    <ErrorBoundary fallback={code}>
      <Suspense fallback={<Spinner className={styles.spinner} />}>
        <MarkdownView text={text} rest={rest.trim()} />
      </Suspense>
    </ErrorBoundary>
  );
};
