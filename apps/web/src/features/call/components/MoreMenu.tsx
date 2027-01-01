import { ChannelType, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, UserPlusIcon } from 'discord-mana';
import { useCanInviteToVoice } from '@/features/call/hooks/useCanInviteToVoice';
import { useViewItems } from '@/features/call/hooks/useViewItems';
import { renderVoiceSettingsItem } from '@/features/call/lib/renderVoiceSettingsItem';
import { openInvite } from '@/features/invites';

interface MoreMenuProps {
  channel: Channel;
  onClose: () => void;
}

/** The rest of what the user can change about a call. */
export const MoreMenu = ({ channel, onClose }: MoreMenuProps) => {
  const { id, guild_id: guildId } = channel;
  const canInvite = useCanInviteToVoice(channel);
  const view = useViewItems(id);

  return (
    <Menu navId="more-settings-context" aria-label={intl.string(t.MORE_SETTINGS)} onClose={onClose}>
      <MenuGroup>
        {canInvite && guildId && (
          <MenuItem
            id="invite-friends"
            label={intl.string(t.INVITE_TO_VOICE)}
            leadingAccessory={{ type: 'icon', icon: UserPlusIcon }}
            action={() => openInvite(guildId, id)}
          />
        )}
      </MenuGroup>

      <MenuGroup>
        {view.grid}
        {view.ownCamera}
        {view.withoutVideo}
        {channel.type === ChannelType.GuildVoice && view.toasts}
      </MenuGroup>

      <MenuGroup>{renderVoiceSettingsItem()}</MenuGroup>
    </Menu>
  );
};
