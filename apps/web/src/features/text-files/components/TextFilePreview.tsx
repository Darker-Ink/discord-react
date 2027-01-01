import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { MaximizeIcon, ScrollerThin, Spinner, type TextFileRenderProps } from 'discord-mana';
import { useState } from 'react';
import { useTextFile } from '@/features/text-files/hooks/useTextFile';
import { describeBytesLeft, getExtension, isMarkdown } from '@/features/text-files/lib/describe';
import type { TextFile } from '@/features/text-files/lib/loadTextFile';
import type { TextFileView } from '@/features/text-files/lib/types';
import { textFileModals } from '@/features/text-files/modals';
import { ControlButton } from './ControlButton';
import { ExpandButton } from './ExpandButton';
import { FileControls } from './FileControls';
import { FileText } from './FileText';
import styles from './TextFilePreview.module.css';

const COLLAPSED_LINES = 6;
const EXPANDED_LINES = 100;

/** What's at the end of the text when there's more. */
const getRest = ({ bytesLeft }: TextFile, lineCount: number, isExpanded: boolean) => {
  if (bytesLeft > 0) {
    return `... ${describeBytesLeft(bytesLeft)}`;
  }

  return isExpanded && lineCount > EXPANDED_LINES
    ? `\n... ${intl.formatToPlainString(t.PREVIEW_LINES_LEFT, { lines: lineCount - EXPANDED_LINES })}`
    : '';
};

/** A text file in a message, with its first lines. */
export const TextFilePreview = ({ url, fileName, fileSize, contentType, className, fallback }: TextFileRenderProps) => {
  const { file, hasFailed } = useTextFile(url, contentType);
  const [isExpanded, setIsExpanded] = useState(false);

  const [view, setView] = useState<TextFileView>({
    language: getExtension(fileName),
    isWrapped: true,
    isFormatted: true,
  });

  if (hasFailed) {
    return fallback;
  }

  const isFormatted = view.isFormatted && isMarkdown(view.language);
  const lines = file?.text.split('\n') ?? [];
  const shownText = lines.slice(0, isExpanded ? EXPANDED_LINES : COLLAPSED_LINES).join('\n');

  return (
    <div className={clsx(styles.preview, className)}>
      <ScrollerThin className={clsx(styles.text, !isExpanded && !isFormatted && styles.collapsed)}>
        {file ? (
          <FileText
            view={view}
            text={shownText}
            rest={getRest(file, lines.length, isExpanded)}
            codeClassName={styles.code}
          />
        ) : (
          <Spinner className={styles.spinner} />
        )}
      </ScrollerThin>

      <FileControls
        url={url}
        fileName={fileName}
        fileSize={fileSize}
        view={view}
        onViewChange={(changes) => setView({ ...view, ...changes })}
        pickerAlign="top"
        className={styles.controls}
        extraButton={
          file && (
            <ControlButton
              label={intl.string(t.PREVIEW_WHOLE_FILE)}
              onClick={() => textFileModals.wholeFile.open({ url, fileName, fileSize, file, initialView: view })}
            >
              <MaximizeIcon size="sm" color="currentColor" />
            </ControlButton>
          )
        }
      >
        {(isExpanded || lines.length > COLLAPSED_LINES) && (
          <ExpandButton
            lineCount={lines.length}
            isWholeFile={file?.bytesLeft === 0}
            isExpanded={isExpanded}
            onChange={setIsExpanded}
          />
        )}
      </FileControls>
    </div>
  );
};
