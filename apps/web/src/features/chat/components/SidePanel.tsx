import { ChannelType, type Channel } from '@discord-react/core';
import { MemberList, useMemberListShown } from '@/features/member-list';
import { ProfilePanel, useProfilePanelShown } from '@/features/user-profile';

/** Who's in the channel, or the profile of the person in a DM. */
export const SidePanel = ({ channel }: { channel: Channel }) => {
  const isMemberListShown = useMemberListShown();
  const isProfileShown = useProfilePanelShown();
  const recipientId = channel.recipient_ids?.[0];

  if (channel.type === ChannelType.DM) {
    return isProfileShown && recipientId ? <ProfilePanel userId={recipientId} /> : null;
  }

  return isMemberListShown ? <MemberList channelId={channel.id} /> : null;
};
