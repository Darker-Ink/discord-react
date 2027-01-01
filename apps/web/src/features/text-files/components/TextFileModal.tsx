import { intl, t } from '@discord-react/intl';
import { BaseModal, ScrollerThin, type ModalRenderProps } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { describeBytesLeft } from '@/features/text-files/lib/describe';
import type { TextFile } from '@/features/text-files/lib/loadTextFile';
import { selectAllOnShortcut } from '@/features/text-files/lib/selectAllOnShortcut';
import type { TextFileView } from '@/features/text-files/lib/types';
import { FileControls } from './FileControls';
import { FileText } from './FileText';
import styles from './TextFileModal.module.css';

interface TextFileModalProps extends ModalRenderProps {
  url: string;
  fileName: string;
  fileSize: number;
  file: TextFile;
  initialView: TextFileView;
}

/** Everything of a text file that was loaded. */
export const TextFileModal = ({
  url,
  fileName,
  fileSize,
  file,
  initialView,
  transitionState,
  onClose,
}: TextFileModalProps) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(initialView);
  const rest = file.bytesLeft > 0 ? `... ${describeBytesLeft(file.bytesLeft)}` : '';

  useEffect(() => selectAllOnShortcut(textRef), []);

  return (
    <BaseModal
      transitionState={transitionState}
      onClose={onClose}
      size="xxl"
      aria-label={intl.string(t.PREVIEW_MODAL_LABEL)}
    >
      <div className={styles.content}>
        <ScrollerThin className={styles.text}>
          <div ref={textRef}>
            <FileText view={view} text={file.text} rest={rest} codeClassName={styles.code} />
          </div>
        </ScrollerThin>

        <FileControls
          url={url}
          fileName={fileName}
          fileSize={fileSize}
          view={view}
          onViewChange={(changes) => setView({ ...view, ...changes })}
          pickerAlign="bottom"
          className={styles.controls}
        />
      </div>
    </BaseModal>
  );
};
