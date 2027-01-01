import { ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GroupPlusIcon, HeaderBar } from 'discord-mana';
import { CallButtons } from '@/features/direct-calls';
import { openAddPeople } from '@/features/dms';
import { PinsButton } from '@/features/pins';
import { MembersButton } from './MembersButton';
import { ProfilePanelButton } from './ProfilePanelButton';

/** The buttons for a DM or group. */
export const PrivateToolbar = ({ channel }: { channel: Channel }) => {
  const isGroup = channel.type === ChannelType.GroupDM;

  return (
    <>
      <CallButtons channel={channel} />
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
