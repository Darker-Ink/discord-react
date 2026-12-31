import type { Channel } from '@discord-react/core';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { useUnreadIdsInside } from '@/features/channel-list/hooks/useUnreadIdsInside';
import { client } from '@/shared/lib/client';
import { renderCopyItem } from '@/shared/lib/renderCopyItem';
import { renderMuteItem } from '@/shared/lib/renderMuteItem';
import { getChannelLink } from '@/shared/lib/routes';

interface ThreadMenuProps {
  thread: Channel;
  onClose: () => void;
}

export const ThreadMenu = ({ thread, onClose }: ThreadMenuProps) => {
  const { id, member, guild_id: guildId = '' } = thread;
  const unreadIds = useUnreadIdsInside(guildId, id);
  const settings = member && { muted: false, ...member };

  return (
    <Menu navId="thread-menu" aria-label="Thread actions" onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        <MenuItem
          id="mark-read"
          label="Mark As Read"
          disabled={unreadIds.length === 0}
          action={() => void client.guilds.markRead(unreadIds)}
        />
      </MenuGroup>

      {member && (
        <MenuGroup>
          <MenuItem id="leave" label="Leave Thread" action={() => void client.threads.leave(id)} />

          {renderMuteItem({
            name: 'Thread',
            settings,
            onChange: (muted, duration) => void client.threads.setMuted(id, muted, duration),
          })}
        </MenuGroup>
      )}

      <MenuGroup>
        {renderCopyItem('Copy Link', getChannelLink(guildId, id))}
        {renderCopyItem('Copy Thread ID', id)}
      </MenuGroup>
    </Menu>
  );
};
