import { ChannelType, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { GroupPlusIcon, HeaderBar, PhoneCallIcon, VideoIcon } from 'discord-mana';
import { notBuiltYet } from '@/shared/lib/notBuiltYet';
import { openAddPeople } from '@/features/dms';
import { PinsButton } from '@/features/pins';
import { MembersButton } from './MembersButton';
import { ProfilePanelButton } from './ProfilePanelButton';

/** The buttons for a DM or group. */
export const PrivateToolbar = ({ channel }: { channel: Channel }) => {
  const isGroup = channel.type === ChannelType.GroupDM;

  return (
    <>
      <HeaderBar.Icon icon={PhoneCallIcon} tooltip={intl.string(t.START_VOICE_CALL)} onClick={notBuiltYet} />
      <HeaderBar.Icon icon={VideoIcon} tooltip={intl.string(t.START_VIDEO_CALL)} onClick={notBuiltYet} />
      <PinsButton channelId={channel.id} />

      <HeaderBar.Icon
        icon={GroupPlusIcon}
        tooltip={intl.string(isGroup ? t.INVITE_TO_GROUP_DM : t.ADD_TO_DM)}
        onClick={() => void openAddPeople(channel)}
      />

      {isGroup ? <MembersButton /> : <ProfilePanelButton />}
    </>
  );
};
