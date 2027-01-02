import { ChannelType, type Channel, type SearchPlace } from '@discord/core';
import { useHasProfileRoom } from '@/features/chat/hooks/useHasProfileRoom';
import { MemberList, useMemberListShown } from '@/features/member-list';
import { SearchResults } from '@/features/search';
import { ProfilePanel, useProfilePanelShown } from '@/features/user-profile';

interface SidePanelProps {
  channel: Channel;

  /** Its call is over it, which leaves no room for a profile. */
  isInCall: boolean;

  /** Where a search was made that has results to show. */
  searchPlace: SearchPlace | undefined;
}

/** What was searched for, who's in the channel, or the profile of the person in a DM. */
export const SidePanel = ({ channel, isInCall, searchPlace }: SidePanelProps) => {
  const isMemberListShown = useMemberListShown();
  const isProfileShown = useProfilePanelShown();
  const hasProfileRoom = useHasProfileRoom() && !isInCall;
  const recipientId = channel.recipient_ids?.[0];

  if (searchPlace) {
    return <SearchResults channel={channel} place={searchPlace} />;
  }

  if (channel.type === ChannelType.DM) {
    return isProfileShown && hasProfileRoom && recipientId ? <ProfilePanel userId={recipientId} /> : null;
  }

  return isMemberListShown ? <MemberList channelId={channel.id} /> : null;
};
