import { type Channel, type SearchPlace } from '@discord/core';
import { isStreamerModeHiding } from '@/shared/lib/streamerMode';

/** What a search from a channel goes through: its whole server, the DM, or all DMs when the user chose that. */
export const getSearchPlace = (channel: Channel, isCrossDm: boolean): SearchPlace => {
  if (channel.guild_id) {
    return { type: 'guild', id: channel.guild_id };
  }

  return isCrossDm ? { type: 'directMessages' } : { type: 'channel', id: channel.id };
};

/** Names of people aren't shown in streamer mode. */
export const canFindPeople = () => !isStreamerModeHiding('hidesPersonalInfo');

/** One DM has no channels to choose from. */
export const canFindChannels = ({ type }: SearchPlace) => {
  return type === 'guild' || (type === 'directMessages' && canFindPeople());
};
