import { getStreamKey, type Stream } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem, ScreenXIcon } from 'discord-mana';
import { useOwnStream } from '@/features/screen-share/hooks/useOwnStream';
import { useOwnStreamItems } from '@/features/screen-share/hooks/useOwnStreamItems';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { getDisplayName } from '@/shared/lib/names';

interface ManageStreamsMenuProps {
  channelId: string;

  /** Only the streams of others. */
  isForOthers?: boolean;

  onClose: () => void;
}

/** The screens that the user watches in a call. When it's only the large one, it has a button of its own. */
const useWatchedStreams = (channelId: string) => {
  const ownId = useCurrentUser()?.id;
  const focusedId = useClientStore('callParticipants', ({ calls }) => calls[channelId]?.focusedId);

  const watched = useClientStore('streams', ({ streams }) => {
    return Object.values(streams).filter((stream) => stream.channelId === channelId && stream.ownerId !== ownId);
  });

  return watched.length === 1 && getStreamKey(watched[0]) === focusedId ? [] : watched;
};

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
