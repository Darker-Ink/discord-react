import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import type { TextFileView } from '@/features/text-files/lib/types';
import styles from './FileControls.module.css';
import { FileName } from './FileName';
import { LanguagePicker } from './LanguagePicker';
import { OptionsMenu } from './OptionsMenu';

interface FileControlsProps {
  url: string;
  fileName: string;
  fileSize: number;
  view: TextFileView;
  onViewChange: (changes: Partial<TextFileView>) => void;
  pickerAlign: 'top' | 'bottom';
  className?: string;

  /** Before the name. */
  children?: ReactNode;

  /** Next to the language. */
  extraButton?: ReactNode;
}

/** The bar under the text. */
export const FileControls = ({
  url,
  fileName,
  fileSize,
  view,
  onViewChange,
  pickerAlign,
  className,
  children,
  extraButton,
}: FileControlsProps) => (
  <div className={clsx(styles.bar, className)} role="group" aria-label={intl.string(t.PREVIEW_CONTROLS_LABEL)}>
    {children}
    <FileName name={fileName} size={fileSize} />

    <div className={styles.buttons}>
      <LanguagePicker value={view.language} align={pickerAlign} onChange={(language) => onViewChange({ language })} />
      {extraButton}

      <OptionsMenu
        url={url}
        fileName={fileName}
        isWrapped={view.isWrapped}
        onWrappedChange={(isWrapped) => onViewChange({ isWrapped })}
      />
    </div>
  </div>
);
