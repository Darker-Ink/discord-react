import clsx from 'clsx';
import {
  AttachmentIcon,
  CirclePlayIcon,
  ImageIcon,
  ImagesIcon,
  Markdown,
  markupStyles,
  Text,
  tokens,
  type APIMessage,
} from 'discord-mana';
import type { ForwardSelection } from '@/features/message-modals/lib/forward';
import { getPreviewContent } from '@/features/message-modals/lib/previewContent';
import { ForwardThumbnail } from './ForwardThumbnail';
import styles from './ForwardPreview.module.css';

const ICONS = { image: ImageIcon, images: ImagesIcon, video: CirclePlayIcon, file: AttachmentIcon };

interface ForwardPreviewProps {
  message: APIMessage;
  selection?: ForwardSelection;

  /** False when embeds aren't allowed where it goes. */
  canEmbed: boolean;
}

export const ForwardPreview = ({ message, selection, canEmbed }: ForwardPreviewProps) => {
  const { text, summary, attachmentCount, imageUrl, isVideo } = getPreviewContent(message, selection, { canEmbed });
  const SummaryIcon = summary && ICONS[summary.icon];

  return (
    <div className={styles.preview}>
      <div className={styles.content}>
        {text && (
          <div className={clsx(markupStyles.markup, styles.text, { [styles.withAttachments]: attachmentCount > 0 })}>
            <Markdown
              content={text}
              preset="forwardPreview"
              context={{ messageId: message.id, channelId: message.channel_id }}
            />
          </div>
        )}

        {summary && SummaryIcon && (
          <div className={styles.summary}>
            <SummaryIcon
              size="custom"
              width={text ? 18 : 20}
              height={text ? 18 : 20}
              color={tokens.colors.TEXT_MUTED}
            />

            <Text variant={text ? 'body-sm/medium' : 'body-md/medium'} color="text-muted">
              {summary.text}
            </Text>
          </div>
        )}
      </div>

      {imageUrl && <ForwardThumbnail url={imageUrl} isVideo={isVideo} others={attachmentCount - 1} />}
    </div>
  );
};
