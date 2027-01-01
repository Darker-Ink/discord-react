import { intl, t } from '@discord-react/intl';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem } from 'discord-mana';
import { renderCreateChannelItems } from '@/features/channels';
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
  const { can } = useGuildPermissions(guildId);
  const areMutedHidden = useGuildSettings(guildId)?.hide_muted_channels ?? false;

  return (
    <Menu
      navId="channel-list-menu"
      aria-label={intl.string(t.GUILD_ACTIONS_MENU_LABEL)}
      onClose={onClose}
      onSelect={onClose}
    >
      <MenuGroup>
        <MenuCheckboxItem
          id="hide-muted"
          label={intl.string(t.HIDE_MUTED_CHANNELS)}
          checked={areMutedHidden}
          action={() => void client.guilds.setMutedChannelsHidden(guildId, !areMutedHidden)}
        />
      </MenuGroup>

      <MenuGroup>
        {renderCreateChannelItems(guildId, can)}
        <MenuItem id="invite" label={intl.string(t.INVITE_TO_SERVER)} action={() => openInvite(guildId)} />
      </MenuGroup>
    </Menu>
  );
};
