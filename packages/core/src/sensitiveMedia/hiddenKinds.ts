import { MessageReferenceType } from 'discord-api-types/v10';
import {
  getGraphicMediaFilters,
  getSexualMediaFilters,
  type MediaFilters,
  type MediaFilterSource,
  type MediaPlace,
} from '@core/account/mediaFilters';
import { ContentRedaction } from '@core/constants';
import { isPrivateChannel } from '@core/lib/channelTypes';
import type { Channel, Message } from '@core/types';

export type MediaKind = 'sexual' | 'graphic';

/** What the user doesn't want to see in each place. */
export type HiddenKinds = Record<MediaPlace, MediaKind[]>;

/** Discord's client only blurs what's set to be blocked. Its servers do the rest. */
const isHidden = (filters: MediaFilters, place: MediaPlace) => filters[place] !== ContentRedaction.SHOW;

export const getHiddenKinds = (source: MediaFilterSource): HiddenKinds => {
  const sexual = getSexualMediaFilters(source);
  const graphic = getGraphicMediaFilters(source);

  const getKinds = (place: MediaPlace) => {
    return [
      ...(isHidden(sexual, place) ? (['sexual'] as const) : []),
      ...(isHidden(graphic, place) ? (['graphic'] as const) : []),
    ];
  };

  return { friends: getKinds('friends'), others: getKinds('others'), guilds: getKinds('guilds') };
};

/** Who the media is from. For a forwarded message that's the first author, who is only known when its channel is loaded. */
export const getMediaAuthorId = (
  message: Message,
  getMessage: (channelId: string, messageId: string) => Message | undefined,
) => {
  const { author, message_reference: reference } = message;

  if (reference?.type !== MessageReferenceType.Forward) {
    return author.id;
  }

  return reference.message_id ? getMessage(reference.channel_id, reference.message_id)?.author.id : undefined;
};

/** Which of the user's settings counts. None for their own media. */
export const getMediaPlace = (
  channel: Channel | undefined,
  authorId: string | undefined,
  viewer: { userId: string | undefined; isFriend: (userId: string) => boolean },
): MediaPlace | null => {
  if (!channel || authorId === viewer.userId) {
    return null;
  }

  if (!isPrivateChannel(channel)) {
    return 'guilds';
  }

  return authorId && viewer.isFriend(authorId) ? 'friends' : 'others';
};
