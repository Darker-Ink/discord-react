import { ChannelType, type Channel } from '@discord-react/core';
import { closeConversation } from './closeConversation';
import { openLeaveGroup } from './openGroupModals';

/** Closes a DM, or asks first for a group because that leaves it. */
export const leaveConversation = (channel: Channel) => {
  return channel.type === ChannelType.GroupDM ? openLeaveGroup(channel) : closeConversation(channel.id);
};
