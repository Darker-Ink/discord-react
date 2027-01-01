/** Someone's shared screen. They share one at a time in a server. */
export interface StreamTarget {
  /** Null in a call. */
  guildId: string | null;

  channelId: string;
  ownerId: string;
}

/** How Discord calls a stream. */
export const getStreamKey = ({ guildId, channelId, ownerId }: StreamTarget) => {
  return guildId === null ? `call:${channelId}:${ownerId}` : `guild:${guildId}:${channelId}:${ownerId}`;
};

export const isStreamKey = (id: string) => /^(call|guild):/.test(id);

export const parseStreamKey = (streamKey: string): StreamTarget => {
  const parts = streamKey.split(':').slice(1);
  const [ownerId = '', channelId = '', guildId = null] = parts.reverse();

  return { guildId, channelId, ownerId };
};
