import { getStreamKey, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ScreenXIcon } from 'discord-mana';
import { useCall } from '@/features/call/hooks/useCall';
import { ManageStreamsMenu, useWatchedStreams } from '@/features/screen-share';
import { useHoverIcon } from '@/shared/hooks/useAnimatedIcon';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { DISCONNECT } from '@/shared/lib/iconAnimations';
import { LargeButton } from './LargeButton';

/** Leaves the call. While the large tile is someone's screen, it stops watching that instead. */
export const LeaveButton = ({ channel }: { channel: Channel }) => {
  const { focusedId } = useCall(channel.id);
  const ownId = useCurrentUser()?.id;
  const watched = useWatchedStreams(channel.id);
  const shown = useClientStore('streams', ({ streams }) => (focusedId === null ? undefined : streams[focusedId]));
  const { icon, hoverProps } = useHoverIcon(DISCONNECT);

  const menu =
    watched.length > 0
      ? {
          render: (props: { onClose: () => void }) => (
            <ManageStreamsMenu {...props} channelId={channel.id} isForOthers />
          ),
        }
      : undefined;

  if (shown && shown.ownerId !== ownId) {
    return (
      <LargeButton
        label={intl.string(t.STOP_WATCHING)}
        icon={<ScreenXIcon size="custom" color="currentColor" />}
        color="red"
        onClick={() => client.streams.stop(getStreamKey(shown))}
        menu={menu}
      />
    );
  }

  return (
    <LargeButton
      label={intl.string(t.DISCONNECT_SELF)}
      icon={icon}
      color="red"
      onClick={() => client.voice.leave()}
      menu={menu}
      {...hoverProps}
    />
  );
};
