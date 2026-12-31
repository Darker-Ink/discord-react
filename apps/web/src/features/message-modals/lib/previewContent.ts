import type { APIAttachment, APIEmbed, APIMessage } from 'discord-mana';
import type { ForwardSelection } from './forward';
import { pluralize } from '@/shared/lib/pluralize';

export type PreviewIcon = 'image' | 'images' | 'video' | 'file';

const hasContentType = ({ content_type: type }: APIAttachment, prefix: string) => type?.startsWith(prefix) ?? false;

const describeAttachments = (attachments: APIAttachment[]): { icon: PreviewIcon; text: string } | null => {
  if (attachments.length === 0) {
    return null;
  }

  const images = attachments.filter((attachment) => hasContentType(attachment, 'image/')).length;
  const videos = attachments.filter((attachment) => hasContentType(attachment, 'video/')).length;

  const imageText = pluralize(images, 'image');
  const videoText = pluralize(videos, 'video');

  if (images > 0 && videos > 0) {
    return { icon: 'images', text: `${imageText}, ${videoText}` };
  }

  if (videos > 0) {
    return { icon: 'video', text: videoText };
  }

  if (images > 0) {
    return { icon: images === 1 ? 'image' : 'images', text: imageText };
  }

  return { icon: 'file', text: pluralize(attachments.length, 'file') };
};

const getSelected = (attachments: APIAttachment[], embeds: APIEmbed[], selection: ForwardSelection) => ({
  attachments: attachments.filter(({ id }) => selection.attachmentIds?.includes(id)),
  embeds: embeds.filter((_, index) => selection.embedIndices?.includes(index)),
});

/** The little that a forward's preview shows of the message. A forwarded message shows what's in it. */
export const getPreviewContent = (message: APIMessage, selection?: ForwardSelection) => {
  const { content, attachments = [], embeds = [] } = message.message_snapshots?.[0]?.message ?? message;
  const shown = selection ? getSelected(attachments, embeds, selection) : { attachments, embeds };

  const embedText =
    shown.embeds
      .map(({ url }) => url)
      .filter(Boolean)
      .join('\n') || shown.embeds[0]?.description;

  const text = selection ? embedText : content || embedText;

  const [firstAttachment] = shown.attachments;

  const isMedia =
    firstAttachment && (hasContentType(firstAttachment, 'image/') || hasContentType(firstAttachment, 'video/'));

  const thumbnail = shown.embeds[0]?.thumbnail;

  return {
    text: text ?? '',
    summary: describeAttachments(shown.attachments),
    attachmentCount: shown.attachments.length,
    imageUrl: isMedia ? (firstAttachment.proxy_url ?? firstAttachment.url) : (thumbnail?.proxy_url ?? thumbnail?.url),
    isVideo: isMedia && hasContentType(firstAttachment, 'video/'),
  };
};
