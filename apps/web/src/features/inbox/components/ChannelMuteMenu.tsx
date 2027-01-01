import { ChannelType, DIRECT_MESSAGES, getOverride, isPrivateChannel, type Channel } from '@discord/core';
import { Menu, MenuGroup } from 'discord-mana';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { renderChannelNotificationItems } from '@/shared/lib/renderChannelNotificationItems';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';

interface ChannelMuteMenuProps {
  channel: Channel;
  'aria-label': string;
  onClose: () => void;
}

/** Mutes a channel, its server or a conversation. */
export const ChannelMuteMenu = ({ channel, 'aria-label': label, onClose }: ChannelMuteMenuProps) => {
  const { id, type, guild_id: guildId = DIRECT_MESSAGES } = channel;
  const settings = useGuildSettings(guildId);
  const name = useChannelName(channel);

  const renderConversation = () => (
    <MenuGroup>
      {renderMuteItem({
        target: type === ChannelType.DM ? { name: `@${name}` } : 'conversation',
        settings: getOverride(settings, id),
        onChange: (muted, duration) => void client.guilds.setChannelMuted(DIRECT_MESSAGES, id, muted, duration),
      })}
    </MenuGroup>
  );

  const renderChannel = () => {
    const [mute, level] = renderChannelNotificationItems(channel, getOverride(settings, id));

    return [
      <MenuGroup key="channel">{mute}</MenuGroup>,

      <MenuGroup key="server">
        {renderMuteItem({
          target: 'server',
          settings,
          onChange: (muted, duration) => void client.guilds.setMuted(guildId, muted, duration),
        })}
      </MenuGroup>,

      <MenuGroup key="level">{level}</MenuGroup>,
    ];
  };

  return (
    <Menu navId="recents-notifications" aria-label={label} onClose={onClose} onSelect={onClose}>
      {isPrivateChannel(channel) ? renderConversation() : renderChannel()}
    </Menu>
  );
};
