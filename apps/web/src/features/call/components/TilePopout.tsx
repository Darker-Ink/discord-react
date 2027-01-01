import { parseStreamKey, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  PinUprightIcon,
  PinUprightSlashIcon,
  ThemeProvider,
  ThemeTypes,
  useElementSize,
  WindowReturnIcon,
} from 'discord-mana';
import { useEffect } from 'react';
import { useCall } from '@/features/call/hooks/useCall';
import { useIdle } from '@/features/call/hooks/useIdle';
import { useIsInCall } from '@/features/call/hooks/useIsInCall';
import { useTileMenu } from '@/features/call/hooks/useTileMenu';
import { getTileWindow } from '@/features/call/lib/callWindows';
import { HoldContext, IdleContext } from '@/features/call/lib/idle';
import type { TileParticipant } from '@/features/call/lib/types';
import { closePopoutWindow, PopoutWindow, setPopoutWindowOnTop, usePopoutWindow } from '@/features/popout-windows';
import { useUser } from '@/shared/hooks/useEntities';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { ParticipantTile } from './ParticipantTile';
import { TileButton } from './TileButton';
import styles from './TilePopout.module.css';

const PopoutTileButtons = ({ windowKey }: { windowKey: string }) => {
  const { isOnTop = false } = usePopoutWindow(windowKey) ?? {};

  return (
    <>
      {window.desktop && (
        <TileButton
          label={intl.string(isOnTop ? t.POPOUT_REMOVE_FROM_TOP : t.POPOUT_STAY_ON_TOP)}
          Icon={isOnTop ? PinUprightSlashIcon : PinUprightIcon}
          isPressed={isOnTop}
          onClick={() => setPopoutWindowOnTop(windowKey, !isOnTop)}
        />
      )}

      <TileButton
        label={intl.string(t.POPOUT_RETURN)}
        Icon={WindowReturnIcon}
        onClick={() => closePopoutWindow(windowKey)}
      />
    </>
  );
};

interface OpenTileProps {
  channel: Channel;
  participant: TileParticipant;
  windowKey: string;
}

const OpenTile = ({ channel, participant, windowKey }: OpenTileProps) => {
  const { id, kind, userId } = participant;
  const { ref, width = 0 } = useElementSize();
  const idle = useIdle();
  const username = useUser(userId)?.username ?? '';
  const { openTileMenu, tileMenu } = useTileMenu(channel, idle.hold);
  const isClosed = kind === 'stream' && !participant.isOpen;

  return (
    <PopoutWindow
      windowKey={windowKey}
      title={kind === 'stream' ? intl.formatToPlainString(t.CALL_TILE_POPOUT_STREAM_TITLE, { username }) : username}
    >
      <ThemeProvider theme={ThemeTypes.ONYX}>
        {(themeClass) => (
          <div
            ref={ref}
            className={`${themeClass} ${styles.tile}`}
            onMouseMove={idle.wake}
            onMouseDown={idle.wake}
            onMouseLeave={idle.rest}
          >
            <HoldContext.Provider value={idle.hold}>
              <IdleContext.Provider value={idle.isIdle}>
                <ParticipantTile
                  participant={participant}
                  channel={channel}
                  width={width}
                  isFocused
                  hasNoBorder
                  className={styles.tile}
                  onMenu={openTileMenu}
                  onClick={isClosed ? () => client.streams.watch(parseStreamKey(id), { isAdded: true }) : undefined}
                  buttons={<PopoutTileButtons windowKey={windowKey} />}
                />

                {tileMenu}
              </IdleContext.Provider>
            </HoldContext.Provider>
          </div>
        )}
      </ThemeProvider>
    </PopoutWindow>
  );
};

interface TilePopoutProps {
  channelId: string;
  participantId: string;
}

/** Someone in a call, or their screen, in a window of their own. It closes when they're gone. */
export const TilePopout = ({ channelId, participantId }: TilePopoutProps) => {
  const channel = useChannel(channelId);
  const isInCall = useIsInCall(channelId);
  const windowKey = getTileWindow(channelId, participantId);
  const participant = useCall(channelId).participants.find(({ id }) => id === participantId);
  const isOpen = isInCall && channel !== undefined && participant !== undefined && participant.kind !== 'activity';

  useEffect(() => {
    if (!isOpen) {
      closePopoutWindow(windowKey);
    }
  }, [isOpen, windowKey]);

  return isOpen && <OpenTile channel={channel} participant={participant} windowKey={windowKey} />;
};
