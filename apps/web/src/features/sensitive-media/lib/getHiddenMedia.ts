import { readEmbedScan, readFileScan, type Message, type MediaScan } from '@discord/core';
import type { HiddenMedia } from '@/features/message-modals';

const isSensitive = ({ isSexual, isGraphic }: MediaScan) => isSexual || isGraphic;

/** The pictures of a message that Discord's filter found something in. */
export const getHiddenMedia = ({ attachments, embeds }: Message): HiddenMedia[] => [
  ...attachments.filter((attachment) => isSensitive(readFileScan(attachment))),

  ...embeds.flatMap((embed, index) => {
    const media = embed.image ?? embed.thumbnail;

    return isSensitive(readEmbedScan(embed))
      ? { id: `embed_${index}`, filename: '', url: media?.proxy_url ?? media?.url ?? '', isEmbed: true }
      : [];
  }),
];
