import {
  findMessage,
  getHiddenReason,
  getMediaAuthorId,
  getMediaPlace,
  hasHiddenMedia,
  isFriend,
  readComponentScan,
  readEmbedScan,
  readFileScan,
  type HiddenReason,
  type MediaKind,
  type MediaScan,
  type Message,
} from '@discord/core';
import { ObscureReason, type MessageResolvers, type SensitiveMedia } from 'discord-mana';
import { useMemo } from 'react';
import { SensitiveMediaNotice } from '@/features/sensitive-media/components/SensitiveMediaNotice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel, useCurrentUser } from '@/shared/hooks/useEntities';

const NOTHING: MediaKind[] = [];

const REASONS: Record<HiddenReason, ObscureReason> = {
  sexual: ObscureReason.EXPLICIT_CONTENT,
  graphic: ObscureReason.GORE_CONTENT,
  unchecked: ObscureReason.POTENTIAL_EXPLICIT_CONTENT,
};

const readScan = (media: SensitiveMedia): MediaScan => {
  switch (media.kind) {
    case 'attachment':
      return readFileScan(media.media);

    case 'embed':
      return readEmbedScan({ ...media.media, content_scan_version: media.media.contentScanVersion });

    case 'component':
      return readComponentScan({ content_scan_metadata: media.media.contentScanMetadata });
  }
};

/** Blurs pictures and videos in a message that the user doesn't want to see, and ones that Discord is still checking. */
export const useSensitiveMedia = (
  message: Message,
): Pick<MessageResolvers, 'getSensitiveReason' | 'renderSensitiveNotice'> => {
  const channel = useChannel(message.channel_id);
  const userId = useCurrentUser()?.id;

  const authorId = useClientStore('messages', ({ histories }) => {
    return getMediaAuthorId(message, (channelId, id) => findMessage(histories[channelId], id));
  });

  const isFromFriend = useClientStore('relationships', (state) => authorId !== undefined && isFriend(state, authorId));
  const place = getMediaPlace(channel, authorId, { userId, isFriend: () => isFromFriend });
  const kinds = useClientStore('hiddenMedia', (hidden) => (place ? hidden[place] : NOTHING));

  // What Discord takes too long to check is shown.
  const currentVersion = useClientStore('mediaScans', (scans) => {
    return scans.overdue[message.id] ? null : scans.currentVersion;
  });

  return useMemo(() => {
    if (kinds.length === 0) {
      return {};
    }

    return {
      getSensitiveReason: (media) => {
        // Cards of apps aren't held back until they're checked.
        const waits = media.kind === 'attachment' || !message.author.bot;
        const reason = getHiddenReason(readScan(media), kinds, waits ? currentVersion : null);

        return reason && REASONS[reason];
      },

      renderSensitiveNotice: () => (hasHiddenMedia(message, kinds) ? <SensitiveMediaNotice message={message} /> : null),
    };
  }, [message, kinds, currentVersion]);
};
