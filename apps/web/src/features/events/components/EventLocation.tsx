import { intl, t } from '@discord-react/intl';
import clsx from 'clsx';
import { Clickable, LocationIcon, Markdown, Text, Tooltip } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import styles from './EventLocation.module.css';

type EventLocationProps = Pick<EventDetails, 'event' | 'channel' | 'canConnect' | 'onJoinChannel'> & {
  className?: string;
};

const ICON_SIZE = { size: 'custom', width: 20, height: 20 } as const;

/** The channel, or the place when it's not on Discord. */
export const EventLocation = ({ event, channel, canConnect = true, onJoinChannel, className }: EventLocationProps) => {
  if (!channel) {
    return (
      <div className={clsx(styles.location, styles.external, className)} onClick={(click) => click.stopPropagation()}>
        <LocationIcon
          {...ICON_SIZE}
          className={styles.icon}
          color="currentColor"
          aria-label={intl.string(t.GUILD_EVENT_LOCATION_A11Y_LABEL)}
        />

        <Text variant="body-sm/normal" color="none" lineClamp={1}>
          <Markdown content={event.entity_metadata?.location ?? ''} preset="guildEventLocation" inline />
        </Text>
      </div>
    );
  }

  const isLocked = !!onJoinChannel && !canConnect;

  return (
    <Tooltip text={intl.string(t.GUILD_EVENT_CANNOT_CONNECT)} shouldShow={isLocked} ariaHidden={!isLocked}>
      <Clickable
        className={clsx(
          styles.location,
          { [styles.clickable]: onJoinChannel && canConnect, [styles.locked]: isLocked },
          className,
        )}
        onClick={
          onJoinChannel &&
          ((click) => {
            click.stopPropagation();

            if (canConnect) {
              onJoinChannel();
            }
          })
        }
      >
        <ChannelIcon {...ICON_SIZE} className={styles.icon} channel={channel} />

        <Text variant="body-sm/normal" color="none" lineClamp={1}>
          {channel.name}
        </Text>
      </Clickable>
    </Tooltip>
  );
};
