import type { Channel } from '@discord/core';
import clsx from 'clsx';
import { intl, t } from '@discord/i18n';
import { ArrowSmallLeftIcon, Clickable, Heading, Text, ThemeProvider, ThemeTypes } from 'discord-mana';
import { useIdle } from '@/features/call/hooks/useIdle';
import { useMainParticipant } from '@/features/call/hooks/useMainParticipant';
import { HoldContext } from '@/features/call/lib/idle';
import { openCall } from '@/features/call/lib/openCall';
import { SMALL_AVATAR_WIDTH } from '@/features/call/lib/tileSize';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { FloatingCallButtons } from './FloatingCallButtons';
import styles from './FloatingCallView.module.css';
import { StreamTile } from './StreamTile';
import { SwitchStreamButton } from './SwitchStreamButton';
import { UserTile } from './UserTile';

interface FloatingCallViewProps {
  channel: Channel;

  /** In pixels. */
  width: number;
}

/** Whoever matters most in a call, with a few buttons over them while the mouse moves. */
export const FloatingCallView = ({ channel, width }: FloatingCallViewProps) => {
  const name = useChannelName(channel);
  const participant = useMainParticipant(channel.id);
  const idle = useIdle();

  const open = () => openCall(channel, participant?.kind === 'stream' ? participant.id : undefined);

  const renderPicture = () => {
    if (participant?.kind === 'stream') {
      return (
        <StreamTile
          key={participant.id}
          participant={participant}
          width={width}
          fit="contain"
          isSelected={false}
          isPaused={false}
          onAdd={open}
        />
      );
    }

    return (
      participant && (
        <UserTile
          key={participant.id}
          participant={participant}
          channel={channel}
          width={Math.max(width, SMALL_AVATAR_WIDTH)}
          fit="contain"
          isVideoHidden={false}
          isPaused={false}
          isSpeaking={false}
          isHovered={false}
          isFaded={false}
          hasPulse={false}
        />
      )
    );
  };

  return (
    <HoldContext.Provider value={idle.hold}>
      <ThemeProvider theme={ThemeTypes.DARK}>
        {(themeClass) => (
          <div
            className={clsx(themeClass, styles.view, idle.isIdle && styles.idle)}
            onMouseMove={idle.wake}
            onMouseDown={idle.wake}
            onMouseLeave={idle.rest}
            onDoubleClick={open}
          >
            {renderPicture()}

            <div className={styles.controls}>
              <div className={styles.top}>
                <Clickable className={styles.title} onClick={open}>
                  <ArrowSmallLeftIcon
                    className={styles.back}
                    size="custom"
                    width={20}
                    height={20}
                    color="currentColor"
                    aria-label={intl.string(t.OPEN_IN_THEATER)}
                  />

                  <Heading className={styles.name} variant="heading-sm/medium" color="text-overlay-light">
                    {name}
                  </Heading>
                </Clickable>

                <SwitchStreamButton channel={channel} shownId={participant?.id} />
              </div>

              <div className={styles.bottom}>
                <div className={styles.person}>
                  {participant && channel.guild_id && (
                    <Text variant="body-md/normal" color="text-overlay-light" lineClamp={1}>
                      {participant.name}
                    </Text>
                  )}
                </div>

                <FloatingCallButtons channel={channel} participant={participant} />
              </div>
            </div>
          </div>
        )}
      </ThemeProvider>
    </HoldContext.Provider>
  );
};
