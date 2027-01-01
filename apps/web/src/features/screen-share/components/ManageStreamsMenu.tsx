import { getStreamKey, type Stream } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, ScreenXIcon } from 'discord-mana';
import { useOwnStream } from '@/features/screen-share/hooks/useOwnStream';
import { useOwnStreamItems } from '@/features/screen-share/hooks/useOwnStreamItems';
import { useWatchedStreams } from '@/features/screen-share/hooks/useWatchedStreams';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';

interface ManageStreamsMenuProps {
  channelId: string;

  /** Only the streams of others. */
  isForOthers?: boolean;

  onClose: () => void;
}

/** From the button to share a screen, and the one to leave. */
export const ManageStreamsMenu = ({ channelId, isForOthers = false, onClose }: ManageStreamsMenuProps) => {
  const watched = useWatchedStreams(channelId);
  const ownStream = useOwnStream();
  const ownItems = useOwnStreamItems();

  const people = useClientStore('voiceParticipants', ({ participants }) => {
    return Object.values(participants).flatMap((channels) => channels[channelId] ?? []);
  });

  const getName = ({ ownerId }: Stream) => {
    return (
      people.find(({ state }) => state.user_id === ownerId)?.name ??
      getDisplayName(client.stores.users.getState().users[ownerId])
    );
  };

  return (
    <Menu
      navId="manage-streams"
      aria-label={intl.string(ownStream ? t.STOP_STREAMING : t.SHARE_YOUR_SCREEN)}
      onClose={onClose}
      onSelect={undefined}
    >
      <MenuGroup>
        {watched.map((stream) => (
          <MenuItem
            key={stream.ownerId}
            id={stream.ownerId}
            label={intl.formatToPlainString(t.STOP_WATCHING_USER, { username: getName(stream) })}
            leadingAccessory={{ type: 'icon', icon: ScreenXIcon }}
            action={() => client.streams.stop(getStreamKey(stream))}
          />
        ))}
      </MenuGroup>

      {!isForOthers && ownItems}
    </Menu>
  );
};
