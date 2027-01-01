import {
  ChannelType,
  isFriend,
  isPrivateChannel,
  isThread,
  isVocal,
  type Channel,
  type SearchPlace,
} from '@discord/core';
import { getChannelName } from '@/shared/lib/channelNames';
import { client } from '@/shared/lib/client';
import { getMatchScore } from '@/shared/lib/matchScore';
import { getSearchableChannels, getSearchName } from './searchableChannels';

/** Threads that ended, and that the user isn't in, come last. */
const getThreadPenalty = (channel: Channel) => {
  if (!isThread(channel)) {
    return 0;
  }

  return (channel.thread_metadata?.archived ? 3 : 0) + (channel.member ? 0 : 5);
};

/** DMs with one person come before groups, and friends before others. */
const getBoost = ({ type, recipient_ids: [recipientId = ''] = [] }: Channel) => {
  if (type !== ChannelType.DM) {
    return 1;
  }

  return isFriend(client.stores.relationships.getState(), recipientId) ? 1.3 : 1.1;
};

const getScore = (channel: Channel, query: string) => {
  const names = isPrivateChannel(channel) ? [getChannelName(channel), getSearchName(channel)] : [channel.name ?? ''];
  const score = Math.max(...names.map((name) => getMatchScore(name, query)));

  return score > 0 ? score * getBoost(channel) - getThreadPenalty(channel) : -Infinity;
};

const unquote = (text: string) => {
  return text
    .replace(/^"(.*?)"?$/, '$1')
    .replaceAll(/\\(.)/g, '$1')
    .replace(/^#/, '');
};

/** Channels to put behind `in:`. The one that's open comes first when nothing is written yet. */
export const findChannels = (text: string, place: SearchPlace, channelId: string, limit: number) => {
  const query = unquote(text);
  const channels = getSearchableChannels(place);
  const scores = new Map(channels.map((channel) => [channel, getScore(channel, query)]));

  // Servers keep the order of the channel list.
  const compareNames = (a: Channel, b: Channel) => {
    return place.type === 'directMessages' ? getSearchName(a).localeCompare(getSearchName(b)) : 0;
  };

  const found = channels
    .filter((channel) => scores.get(channel)! > -Infinity)
    .sort((a, b) => {
      return Number(isVocal(a)) - Number(isVocal(b)) || scores.get(b)! - scores.get(a)! || compareNames(a, b);
    });

  if (!query) {
    found.sort((a, b) => Number(b.id === channelId) - Number(a.id === channelId));
  }

  return found.slice(0, limit);
};
