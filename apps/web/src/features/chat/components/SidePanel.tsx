import { ChannelType, type Channel } from '@discord/core';
import { MemberList, useMemberListShown } from '@/features/member-list';
import { ProfilePanel, useProfilePanelShown } from '@/features/user-profile';

interface SidePanelProps {
  channel: Channel;

  /** Its call is over it, which leaves no room for a profile. */
  isInCall: boolean;
}

/** Who's in the channel, or the profile of the person in a DM. */
export const SidePanel = ({ channel, isInCall }: SidePanelProps) => {
  const isMemberListShown = useMemberListShown();
  const isProfileShown = useProfilePanelShown();
  const recipientId = channel.recipient_ids?.[0];

  if (channel.type === ChannelType.DM) {
    return isProfileShown && !isInCall && recipientId ? <ProfilePanel userId={recipientId} /> : null;
  }

  return isMemberListShown ? <MemberList channelId={channel.id} /> : null;
};
