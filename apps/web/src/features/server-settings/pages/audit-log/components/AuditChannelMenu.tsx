import { isCategory, Permissions, type Channel, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { openChannelSettings } from '@/features/channel-settings';
import { closeLayer } from '@/features/settings';
import { useCopyIdItem } from '@/shared/hooks/useCopyIdItem';
import { canInGuild } from '@/shared/lib/guildData';
import { openServer } from '@/shared/lib/openServer';

const MANAGE = [Permissions.ManageChannels, Permissions.ManageRoles, Permissions.ManageWebhooks];

interface AuditChannelMenuProps {
  channel: Channel;
  guild: Guild;
  onClose: () => void;
}

export const AuditChannelMenu = ({ channel, guild, onClose }: AuditChannelMenuProps) => {
  const copyIdItem = useCopyIdItem(intl.string(t.COPY_ID_CHANNEL), channel.id);
  const canSee = canInGuild(guild, Permissions.ViewChannel, channel);
  const canEdit = canSee && MANAGE.some((permission) => canInGuild(guild, permission, channel));

  const goToChannel = () => {
    void openServer(guild.id, channel.id);
    closeLayer();
  };

  return (
    <Menu navId="channel-context" aria-label={intl.string(t.CHANNEL_ACTIONS_MENU_LABEL)} onClose={onClose}>
      <MenuGroup>
        {canEdit && (
          <MenuItem
            id="edit-channel"
            label={intl.string(isCategory(channel) ? t.EDIT_CATEGORY : t.EDIT_CHANNEL)}
            action={() => openChannelSettings(channel.id)}
          />
        )}

        {!isCategory(channel) && (
          <MenuItem id="jump-to-channel" label={intl.string(t.JUMP_TO_CHANNEL)} action={goToChannel} />
        )}
      </MenuGroup>

      <MenuGroup>{copyIdItem}</MenuGroup>
    </Menu>
  );
};
