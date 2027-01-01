import { SERVER_HUB_CHANNEL_TYPE } from '@core/constants';
import type { Channel } from '@core/types';
import { isCategory, isThread, isVocal } from './channelTypes';
import { compareSnowflakes } from './snowflake';

export interface ChannelGroup {
  /** Null for the channels above the first category. */
  category: Channel | null;

  channels: Channel[];
}

const comparePositions = (a: Channel, b: Channel) => {
  return (a.position ?? 0) - (b.position ?? 0) || compareSnowflakes(a.id, b.id);
};

/** Voice channels are under the others, whatever their position is. */
const compareChannels = (a: Channel, b: Channel) => {
  return Number(isVocal(a)) - Number(isVocal(b)) || comparePositions(a, b);
};

/** The one of the server's hub only shows on its page. */
const isListed = (channel: Channel) => {
  return !isCategory(channel) && !isThread(channel) && Number(channel.type) !== SERVER_HUB_CHANNEL_TYPE;
};

/** In the order of the channel list, without categories and threads. */
export const sortChannels = (channels: Channel[]) => channels.filter(isListed).sort(compareChannels);

/** The channels of a server in the order of the channel list. Empty categories are in it too. */
export const groupChannels = (channels: Channel[]): ChannelGroup[] => {
  const categories = channels.filter(isCategory).sort(comparePositions);
  const categoryIds = new Set(categories.map(({ id }) => id));
  const others = sortChannels(channels);

  const byCategory = Map.groupBy(others, ({ parent_id: id }) => (id && categoryIds.has(id) ? id : null));

  return [null, ...categories].map((category) => ({
    category,
    channels: byCategory.get(category?.id ?? null) ?? [],
  }));
};
