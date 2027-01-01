import type { CallStream } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Button, Heading, ThemeProvider, ThemeTypes } from 'discord-mana';
import artwork from '@/features/call/assets/stream-ended.svg';
import { client } from '@/shared/lib/client';
import styles from './EndedStream.module.css';

interface EndedStreamProps {
  stream: CallStream;

  /** Of the tile, in pixels. */
  width: number;
}

const getSize = (width: number) => (width < 550 ? 'small' : width < 1000 ? 'medium' : 'large');

/** The user watched it until it was over. */
export const EndedStream = ({ stream, width }: EndedStreamProps) => {
  const size = getSize(width);

  return (
    <ThemeProvider theme={ThemeTypes.ONYX} disableAdaptiveTheme>
      {(className) => (
        <div className={clsx(styles.ended, className)}>
          {size !== 'small' && (
            <div className={clsx(styles.artwork, styles[size])} style={{ backgroundImage: `url(${artwork})` }} />
          )}

          <Heading
            className={styles.title}
            variant={size === 'small' ? 'heading-sm/medium' : 'heading-lg/medium'}
            color="text-strong"
          >
            {intl.formatToPlainString(t.STREAM_ENDED_REFRESH, {})}
          </Heading>

          <Button
            variant="secondary"
            size={size === 'small' ? 'sm' : 'md'}
            text={intl.string(t.CLOSE_STREAM)}
            onClick={(event) => {
              event.stopPropagation();
              client.streams.stop(stream.id);
            }}
          />
        </div>
      )}
    </ThemeProvider>
  );
};
