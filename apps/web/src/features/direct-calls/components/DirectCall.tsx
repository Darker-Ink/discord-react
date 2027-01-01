import type { CallStream, CallUser, Channel } from '@discord/core';
import clsx from 'clsx';
import { useEffect, useRef, type ReactNode } from 'react';
import { CallView, useCall, useIsElsewhere, useIsInCall } from '@/features/call';
import { useCallState } from '@/features/direct-calls/hooks/useCallState';
import {
  getMaxCallHeight,
  MIN_CALL_HEIGHT,
  setChatHidden,
  useCallHeight,
  useIsChatHidden,
} from '@/features/direct-calls/lib/callArea';
import { useWindowHeight } from '@/shared/hooks/useWindowSize';
import { useFullScreen } from '@/shared/hooks/useFullScreen';
import { client } from '@/shared/lib/client';
import { CallResizer } from './CallResizer';
import { ChatToggle } from './ChatToggle';
import styles from './DirectCall.module.css';
import { JoinCallButtons } from './JoinCallButtons';
import { VoiceCall } from './VoiceCall';

interface DirectCallProps {
  channel: Channel;

  /** Gets the large screen, if there's one. */
  renderHeader: (stream: CallStream | null) => ReactNode;
}

/** The call of a DM or group, over its messages. */
export const DirectCall = ({ channel, renderHeader }: DirectCallProps) => {
  const { id } = channel;
  const ref = useRef<HTMLDivElement>(null);
  const height = useCallHeight();
  const windowHeight = useWindowHeight();
  const isInCall = useIsInCall(id);
  const { isFullScreen } = useFullScreen();
  const isChatHidden = useIsChatHidden(id);
  const { isIncoming } = useCallState(id);
  const { participants } = useCall(id);
  const people = participants.filter((participant): participant is CallUser => participant.kind === 'user');
  const isVideo = participants.some((participant) => participant.kind !== 'activity' && participant.hasVideo);
  const isPoppedOut = useIsElsewhere(id);
  const isCovering = isVideo && (isFullScreen || isChatHidden);

  useEffect(() => {
    if (!isVideo) {
      setChatHidden(id, false);
    }
  }, [id, isVideo]);

  // What's written under it isn't read.
  useEffect(() => {
    client.views.setCovered(id, isCovering);

    return () => client.views.setCovered(id, false);
  }, [id, isCovering]);

  const joinButtons = isInCall ? undefined : (
    <div className={styles.joinButtons}>
      <JoinCallButtons channelId={id} hasVideoButton isRinging={isIncoming} />
    </div>
  );

  return (
    <div
      ref={ref}
      className={clsx(
        styles.area,
        isVideo ? styles.video : styles.voice,
        isPoppedOut && styles.poppedOut,
        isCovering && styles.covering,
        isVideo && isFullScreen && styles.fullScreen,
      )}
      style={
        isCovering || height === null
          ? undefined
          : { minHeight: MIN_CALL_HEIGHT, maxHeight: getMaxCallHeight(windowHeight), height }
      }
    >
      {isVideo || isPoppedOut ? (
        <CallView
          channel={channel}
          renderHeader={(focused) => renderHeader(focused?.kind === 'stream' ? focused : null)}
          startButtons={<ChatToggle channelId={id} />}
          joinButtons={joinButtons}
          canShowRow={isCovering}
        />
      ) : (
        <VoiceCall channel={channel} people={people} header={renderHeader(null)} joinButtons={joinButtons} />
      )}

      {!isCovering && <CallResizer areaRef={ref} />}
    </div>
  );
};
