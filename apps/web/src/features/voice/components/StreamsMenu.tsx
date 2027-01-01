import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, ScreenArrowIcon, ScreenXIcon } from 'discord-mana';
import { useStreamsOf } from '@/features/voice/hooks/useStreamsOf';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';

interface StreamsMenuProps {
  channel: Channel;
  onClose: () => void;
}

/** Stops shared screens, the user's own and the ones they watch. */
export const StreamsMenu = ({ channel, onClose }: StreamsMenuProps) => {
  const { ownKey, watched } = useStreamsOf(channel);
  const users = useClientStore('users', (state) => state.users);
  const members = useClientStore('members', (state) => state.members[channel.guild_id ?? '']);

  const getName = (userId: string) => (users[userId] ? getDisplayName(users[userId], members?.[userId]) : '');

  return (
    <Menu
      navId="manage-streams"
      aria-label={intl.string(ownKey ? t.STOP_STREAMING : t.SHARE_YOUR_SCREEN)}
      onClose={onClose}
    >
      <MenuGroup>
        {watched.map(({ key, ownerId }) => (
          <MenuItem
            key={key}
            id={key}
            label={intl.formatToPlainString(t.STOP_WATCHING_USER, { username: getName(ownerId) })}
            leadingAccessory={{ type: 'icon', icon: ScreenXIcon }}
            action={() => client.streams.stop(key)}
          />
        ))}
      </MenuGroup>

      <MenuGroup>
        {ownKey ? (
          <MenuItem
            id="stop-streaming"
            label={intl.string(t.STOP_STREAMING)}
            color="danger"
            leadingAccessory={{ type: 'icon', icon: ScreenXIcon }}
            action={() => client.streams.stop(ownKey)}
          />
        ) : (
          <MenuItem
            id="share-your-screen"
            label={intl.string(t.SHARE_YOUR_SCREEN)}
            leadingAccessory={{ type: 'icon', icon: ScreenArrowIcon }}
            action={() => void client.streams.start()}
          />
        )}
      </MenuGroup>
    </Menu>
  );
};
