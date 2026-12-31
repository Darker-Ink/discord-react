import { ChannelType } from 'discord-api-types/v10';
import { MessageFlags, type APIMessage } from 'discord-mana';

export type MessageReference = Pick<APIMessage, 'id' | 'channel_id'>;

export const isDirectMessage = (type: ChannelType) => type === ChannelType.DM || type === ChannelType.GroupDM;

/** Published from an announcement channel, so servers that follow it have a copy. */
export const isPublished = ({ flags = 0 }: Pick<APIMessage, 'flags'>) => (flags & MessageFlags.Crossposted) !== 0;
