import type { Channel } from '@discord/core';
import { ThemeProvider, ThemeTypes, useElementSize } from 'discord-mana';
import { useEffect, type ReactNode } from 'react';
import { useCall } from '@/features/call/hooks/useCall';
import { useIdle } from '@/features/call/hooks/useIdle';
import { useIsInCall } from '@/features/call/hooks/useIsInCall';
import { useCallShown } from '@/features/call/hooks/useCallShown';
import { useIsElsewhere } from '@/features/call/hooks/useIsElsewhere';
import { useTileMenu } from '@/features/call/hooks/useTileMenu';
import { useIsVideoOnly } from '@/features/call/lib/callScreens';
import { usePoppedOutIds } from '@/features/call/lib/callWindows';
import { getCallRoom } from '@/features/call/lib/callWidth';
import { clickTile } from '@/features/call/lib/clickTile';
import type { ClickTile, TileParticipant } from '@/features/call/lib/types';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useFullScreen } from '@/shared/hooks/useFullScreen';
import { CallControls } from './CallControls';
import { CallFrame } from './CallFrame';
import { CallGrid } from './CallGrid';
import { CallInviteButton } from './CallInviteButton';
import styles from './CallView.module.css';
import { CallVolumeButton } from './CallVolumeButton';
import { FocusedCall } from './FocusedCall';
import { FullScreenButton } from './FullScreenButton';
import { HiddenPeople } from './HiddenPeople';
import { PopoutButtons } from './PopoutButtons';
import { PoppedOutMessage } from './PoppedOutMessage';

interface CallViewProps {
  channel: Channel;

  /** Gets the large tile, if there's one. */
  renderHeader: (focused: TileParticipant | null) => ReactNode;

  /** In the lower left corner, next to the button to invite people. */
  startButtons?: ReactNode;

  /** To join the call, for when there's nothing else for it. */
  joinButtons?: ReactNode;

  /** In a DM with its messages under it there's only the large tile. */
  canShowRow?: boolean;

  /** Instead of the tiles, like before the user joined. */
  placeholder?: ReactNode;

  /** Over everything. */
  overlay?: ReactNode;
}

/** Everyone in a call, with the header and the buttons over them. */
export const CallView = ({
  channel,
  renderHeader,
  startButtons,
  joinButtons,
  canShowRow,
  placeholder,
  overlay,
}: CallViewProps) => {
  const { ref, width } = useElementSize();
  const call = useCall(channel.id);
  const isInCall = useIsInCall(channel.id);
  const isVideoOnly = useIsVideoOnly(channel.id);
  const isPoppedOut = useIsElsewhere(channel.id);
  const ownUserId = useCurrentUser()?.id;
  const idle = useIdle();
  const { leaveFullScreen } = useFullScreen();
  const { openTileMenu, tileMenu } = useTileMenu(channel, idle.hold);
  const { hasInvite, hasMoreButtons } = getCallRoom(width);

  const people = call.participants.filter((participant) => participant.kind !== 'activity');
  const poppedOutIds = usePoppedOutIds(channel.id);
  const remaining = people.filter(({ id }) => !poppedOutIds.has(id));
  const shown = isVideoOnly ? remaining.filter(({ hasVideo }) => hasVideo) : remaining;
  const focused = (isInCall && people.find(({ id }) => id === call.focusedId)) || null;
  const onClick: ClickTile = (participant, event) => clickTile(channel, participant, event);

  useEffect(() => leaveFullScreen, [leaveFullScreen]);

  useCallShown(channel.id, !isPoppedOut);

  const renderPeople = () => {
    if (isPoppedOut) {
      return <PoppedOutMessage width={width ?? 0} />;
    }

    if (focused) {
      return (
        <FocusedCall
          channel={channel}
          focused={focused}
          participants={shown}
          canShowRow={canShowRow}
          onClick={onClick}
          onMenu={openTileMenu}
        />
      );
    }

    return shown.length === 0 && people.length > 0 ? (
      <HiddenPeople channelId={channel.id} arePoppedOut={!isVideoOnly} />
    ) : (
      <CallGrid
        channel={channel}
        participants={shown}
        userCount={people.filter(({ kind }) => kind === 'user').length}
        onClick={onClick}
        onMenu={openTileMenu}
      />
    );
  };

  return (
    <ThemeProvider theme={ThemeTypes.ONYX}>
      {(themeClass) => (
        <div ref={ref} className={`${themeClass} ${styles.view}`}>
          <CallFrame
            channelId={channel.id}
            idle={idle}
            isAlwaysShown={!isInCall}
            hasShade={isInCall}
            header={renderHeader(focused)}
            bottomStart={
              isInCall && (
                <>
                  {hasInvite && <CallInviteButton channel={channel} isForStream={focused?.kind === 'stream'} />}
                  {startButtons}
                </>
              )
            }
            bottomCenter={isInCall ? <CallControls channel={channel} isSmall={!hasMoreButtons} /> : joinButtons}
            bottomEnd={
              isInCall && (
                <>
                  {focused && focused.userId !== ownUserId && <CallVolumeButton participant={focused} />}
                  <PopoutButtons channel={channel} />
                  {!isPoppedOut && <FullScreenButton />}
                </>
              )
            }
            overlay={overlay}
          >
            {placeholder ?? renderPeople()}
          </CallFrame>

          {tileMenu}
        </div>
      )}
    </ThemeProvider>
  );
};
