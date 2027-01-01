import clsx from 'clsx';
import { LocationIcon, Markdown, Text } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import styles from './EventLocation.module.css';

type EventLocationProps = Pick<EventDetails, 'event' | 'channel'> & { className?: string };

const ICON_SIZE = { size: 'custom', width: 20, height: 20, color: 'currentColor' } as const;

/** The channel, or the place when it's not on Discord. */
export const EventLocation = ({ event, channel, className }: EventLocationProps) => (
  <div className={clsx(styles.location, className)}>
    {channel ? (
      <ChannelIcon {...ICON_SIZE} className={styles.icon} channel={channel} />
    ) : (
      <LocationIcon {...ICON_SIZE} className={styles.icon} />
    )}

    <Text variant="body-sm/normal" color="none" lineClamp={1}>
      {channel ? (
        channel.name
      ) : (
        <Markdown content={event.entity_metadata?.location ?? ''} preset="guildEventLocation" inline />
      )}
    </Text>
  </div>
);
