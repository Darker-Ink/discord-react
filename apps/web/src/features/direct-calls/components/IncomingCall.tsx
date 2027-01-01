import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { animated, config, type SpringValue } from '@react-spring/web';
import { Button, Text, ThemeProvider, ThemeTypes, useSpring } from 'discord-mana';
import clsx from 'clsx';
import { useState } from 'react';
import { useLocation } from 'wouter';
import { useCallShortcut } from '@/features/direct-calls/hooks/useCallShortcut';
import { useCallState } from '@/features/direct-calls/hooks/useCallState';
import { useCameraCount } from '@/features/direct-calls/hooks/useCameraCount';
import { useWindowDrag } from '@/features/direct-calls/hooks/useWindowDrag';
import { getStartPosition, savePosition } from '@/features/direct-calls/lib/windowPosition';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { CallPicture } from './CallPicture';
import { CameraPreview } from './CameraPreview';
import styles from './IncomingCall.module.css';
import { JoinCallButtons } from './JoinCallButtons';
import { RingPulse } from './RingPulse';

const WIDTH = 232;
const HEIGHT = 267;
const HEIGHT_WITH_PREVIEW_BUTTON = 315;
const PREVIEW = { width: 475, height: 267 };

interface IncomingCallProps {
  channel: Channel;

  /** Its place in the list of calls. */
  index: number;

  /** To come and go. */
  motion: { opacity: SpringValue<number>; scale: SpringValue<number> };
}

/** The window about someone who calls. It can be dragged around. */
export const IncomingCall = ({ channel, index, motion }: IncomingCallProps) => {
  const { id } = channel;
  const [, navigate] = useLocation();
  const { mode } = useCallState(id);
  const hasCamera = useCameraCount() > 0;
  const [isPreviewing, setPreviewing] = useState(false);
  const [start] = useState(() => getStartPosition(index));
  const { ref, style, onPointerDown } = useWindowDrag<HTMLDivElement>({ start, onDrop: savePosition });
  const name = useChannelName(channel);
  const canPreview = mode === 'video' && hasCamera;
  const size = { width: WIDTH, height: canPreview ? HEIGHT_WITH_PREVIEW_BUTTON : HEIGHT };

  const { width, height, x } = useSpring(
    {
      width: isPreviewing ? PREVIEW.width : size.width,
      height: isPreviewing ? PREVIEW.height : size.height,
      x: isPreviewing ? (size.width - PREVIEW.width) / 2 : 0,
      config: { ...config.stiff, clamp: true },
    },
    'animate-always',
  );

  useCallShortcut('decline', () => void client.calls.stopRinging(id));

  const caller = (
    <>
      <RingPulse className={styles.picture} direction="incoming">
        <CallPicture channel={channel} size={isPreviewing ? 40 : 80} />
      </RingPulse>

      <div className={styles.titles}>
        <Text
          className={styles.title}
          variant={isPreviewing ? 'body-md/semibold' : 'body-lg/semibold'}
          color="text-strong"
        >
          {name}
        </Text>

        <Text
          className={styles.subtitle}
          variant={isPreviewing ? 'body-sm/normal' : 'body-md/normal'}
          color="text-default"
        >
          {intl.string(mode === 'video' ? t.INCOMING_VIDEO_CALL_ELLIPSIS : t.INCOMING_CALL_ELLIPSIS)}
        </Text>
      </div>
    </>
  );

  return (
    <div ref={ref} className={styles.window} style={style} onPointerDown={onPointerDown}>
      <ThemeProvider theme={isPreviewing ? ThemeTypes.DARK : undefined}>
        {(themeClass) => (
          <animated.div
            className={clsx(themeClass, styles.content, isPreviewing && styles.previewing)}
            style={{ ...motion, minWidth: width, minHeight: height, x }}
          >
            {isPreviewing && <CameraPreview />}
            <div className={styles.caller}>{caller}</div>

            <div className={styles.buttons}>
              <JoinCallButtons
                channelId={id}
                hasVideoButton={canPreview}
                isRinging
                isDismissFirst
                onJoin={() => navigate(getChannelPath(null, id))}
              />
            </div>

            {canPreview && !isPreviewing && (
              <div className={styles.previewButton}>
                <Button
                  variant="secondary"
                  size="sm"
                  text={intl.string(t.INCOMING_CALL_PREVIEW_CAMERA)}
                  fullWidth
                  onClick={() => setPreviewing(true)}
                />
              </div>
            )}
          </animated.div>
        )}
      </ThemeProvider>
    </div>
  );
};
