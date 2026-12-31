import { ChannelType, Permissions } from '@discord-react/core';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import { openCreateChannel } from '@/features/channels';
import { openInvite } from '@/features/invites';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

interface ListMenuProps {
  guildId: string;
  onClose: () => void;
}

/** For a right click next to the channels. */
export const ListMenu = ({ guildId, onClose }: ListMenuProps) => {
  const canManage = useGuildPermissions(guildId).can(Permissions.ManageChannels);
  const areMutedHidden = useGuildSettings(guildId)?.hide_muted_channels ?? false;

  return (
    <Menu navId="channel-list-menu" aria-label="Server Settings" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuCheckboxItem
          id="hide-muted"
          label="Hide Muted Channels"
          checked={areMutedHidden}
          action={() => void client.guilds.setMutedChannelsHidden(guildId, !areMutedHidden)}
        />
      </MenuGroup>

      <MenuGroup>
        {canManage && <MenuItem id="create-channel" label="Create Channel" action={() => openCreateChannel(guildId)} />}

        {canManage && (
          <MenuItem
            id="create-category"
            label="Create Category"
            action={() => openCreateChannel(guildId, { type: ChannelType.GuildCategory })}
          />
        )}

        <MenuItem id="invite" label="Invite to Server" action={() => openInvite(guildId)} />
      </MenuGroup>
    </Menu>
  );
};
