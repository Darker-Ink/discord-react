import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, LocationIcon, Markdown, Text, Tooltip } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { getVocalChannelLabel } from '@/features/events/lib/getVocalChannelLabel';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { isPrivateChannel } from '@/shared/lib/channels';
import styles from './EventLocation.module.css';

interface EventLocationProps extends Pick<EventDetails, 'event' | 'channel' | 'canManage' | 'canConnect'> {
  /** Joins the channel. Leave it out for a preview. */
  onJoin?: () => void;
}

const ICON_SIZE = { size: 'custom', width: 20, height: 20, color: 'currentColor' } as const;

/** The channel, or the place when it's not on Discord. */
export const EventLocation = ({ event, channel, canManage, canConnect = true, onJoin }: EventLocationProps) => {
  if (!channel) {
    return (
      <Clickable className={styles.place} onClick={(click) => click.stopPropagation()}>
        <LocationIcon {...ICON_SIZE} className={styles.icon} aria-hidden />

        <Text tag="span" variant="body-sm/normal">
          <Markdown content={event.entity_metadata?.location ?? ''} preset="guildEventLocation" inline />
        </Text>
      </Clickable>
    );
  }

  const isLocked = onJoin !== undefined && !canConnect;
  const isPrivate = onJoin !== undefined && canConnect && !!canManage && isPrivateChannel(channel);

  return (
    <Tooltip text={intl.string(t.GUILD_EVENT_CANNOT_CONNECT)} shouldShow={isLocked} ariaHidden={!isLocked}>
      <Clickable
        className={clsx(styles.channel, { [styles.joinable]: onJoin && canConnect, [styles.locked]: isLocked })}
        onClick={
          onJoin &&
          ((click) => {
            click.stopPropagation();

            if (canConnect) {
              onJoin();
            }
          })
        }
      >
        <Tooltip
          text={intl.string(t.GUILD_EVENT_PRIVATE_CHANNEL_TOOLTIP)}
          shouldShow={isPrivate}
          ariaHidden={!isPrivate}
        >
          <ChannelIcon
            {...ICON_SIZE}
            className={styles.icon}
            channel={channel}
            aria-label={getVocalChannelLabel(channel)}
          />
        </Tooltip>

        <Text className={styles.name} variant="body-sm/normal" color="none">
          {channel.name}
        </Text>
      </Clickable>
    </Tooltip>
  );
};
