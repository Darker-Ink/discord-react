import { getStreamKey, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ScreenXIcon } from 'discord-mana';
import { useCall } from '@/features/call/hooks/useCall';
import { leaveEventChannel } from '@/features/events/lib/leaveEventChannel';
import { useOwnEventIn } from '@/features/events/hooks/useOwnEventIn';
import { ManageStreamsMenu, useWatchedStreams } from '@/features/screen-share';
import { useHoverIcon } from '@/shared/hooks/useAnimatedIcon';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { DISCONNECT } from '@/shared/lib/iconAnimations';
import { EventLeaveMenu } from './EventLeaveMenu';
import { LargeButton } from './LargeButton';

/** Leaves the call. While the large tile is someone's screen, it stops watching that instead. */
export const LeaveButton = ({ channel }: { channel: Channel }) => {
  const { focusedId } = useCall(channel.id);
  const ownId = useCurrentUser()?.id;
  const event = useOwnEventIn(channel.id);
  const watched = useWatchedStreams(channel.id);
  const shown = useClientStore('streams', ({ streams }) => (focusedId === null ? undefined : streams[focusedId]));
  const { icon, hoverProps } = useHoverIcon(DISCONNECT);

  const isWatching = shown !== undefined && shown.ownerId !== ownId;

  const streamsMenu =
    watched.length > (isWatching ? 1 : 0)
      ? {
          render: (props: { onClose: () => void }) => (
            <ManageStreamsMenu {...props} channelId={channel.id} isForOthers />
          ),
        }
      : undefined;

  const eventMenu = event && {
    isOverButton: true,
    render: (props: { onClose: () => void }) => <EventLeaveMenu {...props} event={event} />,
  };

  if (isWatching) {
    return (
      <LargeButton
        label={intl.string(t.STOP_WATCHING)}
        icon={<ScreenXIcon size="custom" color="currentColor" />}
        color="red"
        onClick={() => client.streams.stop(getStreamKey(shown))}
        menu={streamsMenu}
      />
    );
  }

  return (
    <LargeButton
      label={intl.string(t.DISCONNECT_SELF)}
      icon={icon}
      color="red"
      onClick={() => leaveEventChannel(channel)}
      menu={eventMenu ?? streamsMenu}
      {...hoverProps}
    />
  );
};
