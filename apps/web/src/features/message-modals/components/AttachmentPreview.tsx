import { AttachmentFileIcon } from 'discord-mana';
import { useObjectUrl } from '@/shared/hooks/useObjectUrl';
import styles from './AttachmentPreview.module.css';

export interface PreviewableAttachment {
  filename: string;
  type: 'image' | 'video' | 'file';

  /** For something that isn't uploaded yet. */
  file?: Blob;

  url?: string;
}

/** The picture itself, or an icon for other files. */
export const AttachmentPreview = ({ attachment }: { attachment: PreviewableAttachment }) => {
  const fileUrl = useObjectUrl(attachment.file);
  const url = fileUrl ?? attachment.url;

  if (attachment.type !== 'image') {
    return (
      <div className={styles.fileIcon}>
        <AttachmentFileIcon filename={attachment.filename} />
      </div>
    );
  }

  return url ? <img className={styles.image} src={url} alt="" /> : null;
};
