import type { CallUser, Channel } from '@discord/core';
import { ThemeProvider, ThemeTypes, useElementSize } from 'discord-mana';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import { CallControls, CallFrame, getCallRoom, useIdle, useTileMenu } from '@/features/call';
import { CallAvatars } from './CallAvatars';
import styles from './DirectCall.module.css';

interface VoiceCallProps {
  channel: Channel;
  people: CallUser[];
  header: ReactNode;

  /** Undefined once the user is in the call. */
  joinButtons: ReactNode;
}

/** The call of a DM or group while nobody shares a camera or screen. Nothing of it disappears. */
export const VoiceCall = ({ channel, people, header, joinButtons }: VoiceCallProps) => {
  const { ref, width = 0 } = useElementSize();
  const idle = useIdle();
  const { openTileMenu, tileMenu } = useTileMenu(channel, idle.hold);

  return (
    <ThemeProvider theme={ThemeTypes.ONYX}>
      {(themeClass) => (
        <div ref={ref} className={clsx(themeClass, styles.content, styles.voice)}>
          <CallFrame
            channelId={channel.id}
            idle={idle}
            isAlwaysShown
            hasShade={false}
            header={header}
            bottomCenter={
              joinButtons ?? <CallControls channel={channel} isSmall={!getCallRoom(width).hasMoreButtons} />
            }
          >
            <CallAvatars people={people} width={width} onMenu={openTileMenu} />
          </CallFrame>

          {tileMenu}
        </div>
      )}
    </ThemeProvider>
  );
};
