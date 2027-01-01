import type { Message, OutgoingFile } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { AttachmentFileIcon, Clickable, formatFileSize, ProgressBar, Text, XSmallIcon } from 'discord-mana';
import { client } from '@/shared/lib/client';
import styles from './UploadProgress.module.css';

const getTitle = (files: OutgoingFile[]) =>
  files.length === 1 ? files[0].file.name : intl.formatToPlainString(t.UPLOADING_FILES, { count: files.length });

/** In a message while its files are going up. */
export const UploadProgress = ({ message }: { message: Message }) => {
  const { upload, sendState } = message;

  if (!upload) {
    return null;
  }

  const { files, progress } = upload;
  const size = files.reduce((sum, { file }) => sum + file.size, 0);

  return (
    <div className={styles.upload}>
      <AttachmentFileIcon filename={files[0].file.name} />

      <div className={styles.details}>
        <div className={styles.name}>
          <Text variant="body-md/normal" lineClamp={1}>
            {getTitle(files)}
          </Text>

          <Text variant="body-xs/normal" color="text-muted">
            {formatFileSize(size)}
          </Text>
        </div>

        {sendState === 'sending' && <ProgressBar value={progress * 100} aria-label={getTitle(files)} />}
      </div>

      <Clickable
        className={styles.cancel}
        aria-label={intl.string(t.CANCEL)}
        onClick={() => client.messages.discard(message)}
      >
        <XSmallIcon size="sm" color="currentColor" />
      </Clickable>
    </div>
  );
};
