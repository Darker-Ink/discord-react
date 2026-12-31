const MAX_CHANNELS = 20;

let recentIds: string[] = [];

/** Call it when a channel is opened. */
export const addRecentChannel = (channelId: string) => {
  recentIds = [channelId, ...recentIds.filter((id) => id !== channelId)].slice(0, MAX_CHANNELS);
};

/** The channels that were open before this one, the last one first. */
export const getRecentChannels = () => recentIds.filter((id) => !location.pathname.includes(id));
