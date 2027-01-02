import { ChannelType, hasFlag, INTERVIEW_CHANNEL_FLAG, type CallStream, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GroupPlusIcon, HeaderBar } from 'discord-mana';
import { LiveBadge } from '@/features/call';
import { CallButtons } from '@/features/direct-calls';
import { openAddPeople } from '@/features/dms';
import { InterviewToolbar } from '@/features/members';
import { PinsButton } from '@/features/pins';
import { useUser } from '@/shared/hooks/useEntities';
import { MembersButton } from './MembersButton';
import { ProfilePanelButton } from './ProfilePanelButton';

interface PrivateToolbarProps {
  channel: Channel;
  isInCall: boolean;

  /** The large screen of its call. */
  stream: CallStream | null;
}

/** The buttons for a DM or group. */
export const PrivateToolbar = ({ channel, isInCall, stream }: PrivateToolbarProps) => {
  const isGroup = channel.type === ChannelType.GroupDM;
  const recipient = useUser(channel.recipient_ids?.[0]);

  // Discord's own messages have nothing but the profile, which always shows.
  if (!isGroup && recipient?.system) {
    return null;
  }

  return (
    <>
      {hasFlag(channel.flags, INTERVIEW_CHANNEL_FLAG) && <InterviewToolbar channelId={channel.id} />}
      {stream && <LiveBadge stream={stream} size="large" hasQuality />}
      <CallButtons channel={channel} />
      <PinsButton channelId={channel.id} />

      {(isGroup || !recipient?.bot) && (
        <HeaderBar.Icon
          icon={GroupPlusIcon}
          tooltip={intl.string(isGroup ? t.INVITE_TO_GROUP_DM : t.ADD_TO_DM)}
          onClick={() => void openAddPeople(channel)}
        />
      )}

      {isGroup ? <MembersButton channel={channel} /> : <ProfilePanelButton channel={channel} isInCall={isInCall} />}
    </>
  );
};
