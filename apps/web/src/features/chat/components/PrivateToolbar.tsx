import { ChannelType, type Channel } from '@discord-react/core';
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
      <HeaderBar.Icon icon={PhoneCallIcon} tooltip="Start Voice Call" onClick={notBuiltYet} />
      <HeaderBar.Icon icon={VideoIcon} tooltip="Start Video Call" onClick={notBuiltYet} />
      <PinsButton channelId={channel.id} />

      <HeaderBar.Icon
        icon={GroupPlusIcon}
        tooltip={isGroup ? 'Invite to Group DM' : 'Add to DM'}
        onClick={() => void openAddPeople(channel)}
      />

      {isGroup ? <MembersButton /> : <ProfilePanelButton />}
    </>
  );
};
