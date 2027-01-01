import { ChannelType, DIRECT_MESSAGES, getOverride, type Channel } from '@discord/core';
import { Menu, MenuGroup } from 'discord-mana';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';

interface ConversationMuteMenuProps {
  channel: Channel;
  'aria-label': string;
  onClose: () => void;
}

/** Discord shows the levels of a server's channel here too, but they do nothing. */
export const ConversationMuteMenu = ({ channel, 'aria-label': label, onClose }: ConversationMuteMenuProps) => {
  const { id, type } = channel;
  const settings = useGuildSettings(DIRECT_MESSAGES);
  const name = useChannelName(channel);

  return (
    <Menu navId="recents-notifications" aria-label={label} onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        {renderMuteItem({
          target: type === ChannelType.DM ? { name: `@${name}` } : 'conversation',
          settings: getOverride(settings, id),
          onChange: (muted, duration) => void client.guilds.setChannelMuted(DIRECT_MESSAGES, id, muted, duration),
        })}
      </MenuGroup>
    </Menu>
  );
};
