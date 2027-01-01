import { intl, t } from '@discord/i18n';
import { getAttachmentMosaicType, type APIAttachment, type APIEmbed, type APIMessage } from 'discord-mana';
import type { ForwardSelection } from './forward';
import { canGoWithoutEmbeds } from './forwardProblem';

export type PreviewIcon = 'image' | 'images' | 'video' | 'file';

const countType = (attachments: APIAttachment[], type: 'IMAGE' | 'VIDEO') => {
  return attachments.filter((attachment) => getAttachmentMosaicType(attachment, true) === type).length;
};

const describeAttachments = (attachments: APIAttachment[]): { icon: PreviewIcon; text: string } | null => {
  if (attachments.length === 0) {
    return null;
  }

  const images = countType(attachments, 'IMAGE');
  const videos = countType(attachments, 'VIDEO');

  if (images > 0 && videos > 0) {
    return {
      icon: 'images',
      text: intl.formatToPlainString(t.NUM_IMAGES_VIDEOS, { image_count: images, video_count: videos }),
    };
  }

  if (videos > 0) {
    return { icon: 'video', text: intl.formatToPlainString(t.NUM_VIDEOS, { count: videos }) };
  }

  if (images > 0) {
    return { icon: images === 1 ? 'image' : 'images', text: intl.formatToPlainString(t.NUM_IMAGES, { count: images }) };
  }

  return { icon: 'file', text: intl.formatToPlainString(t.NUM_ATTACHMENTS, { count: attachments.length }) };
};

const getText = (content: string, all: APIEmbed[], shown: APIEmbed[], { embedIndices }: ForwardSelection) => {
  const links = shown.flatMap(({ url }) => url ?? []).join('\n');
  const text = embedIndices || (content === '' && shown.length > 0) ? links : content;

  return text || (all[0]?.description ?? '');
};

/** Discord shows the pictures of these large under the text, so they don't count as a thumbnail. */
const TYPES_WITH_LARGE_PICTURE = new Set(['article', 'image']);

const getEmbedThumbnail = ({ type, thumbnail }: APIEmbed) => {
  return type && TYPES_WITH_LARGE_PICTURE.has(type) ? undefined : thumbnail?.proxy_url;
};

/** The little that a forward's preview shows of the message. A forwarded message shows what's in it. */
export const getPreviewContent = (
  message: APIMessage,
  selection: ForwardSelection = {},
  { canEmbed }: { canEmbed: boolean },
) => {
  const { attachmentIds, embedIndices } = selection;
  const { content, attachments = [], embeds = [] } = message.message_snapshots?.[0]?.message ?? message;

  const shownAttachments = attachments.filter(({ id }) => (attachmentIds ? attachmentIds.includes(id) : !embedIndices));

  const shownEmbeds = embeds.filter((_, index) => {
    return (canEmbed || !canGoWithoutEmbeds(message)) && (embedIndices ? embedIndices.includes(index) : !attachmentIds);
  });

  const [firstAttachment] = shownAttachments;
  const [firstEmbed] = shownEmbeds;
  const count = shownAttachments.length;

  return {
    text: attachmentIds ? '' : getText(content, embeds, shownEmbeds, selection),
    summary: describeAttachments(shownAttachments),
    attachmentCount: count,

    imageUrl: firstAttachment
      ? (firstAttachment.proxy_url ?? firstAttachment.url)
      : firstEmbed && getEmbedThumbnail(firstEmbed),

    isVideo: count > 0 && countType(shownAttachments, 'VIDEO') === count,
  };
};
