import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import {
  Avatar,
  ClickableContainer,
  getDefaultAvatarURL,
  GroupIcon,
  Heading,
  Text,
  Tooltip,
  type ClickableContainerProps,
} from 'discord-mana';
import { useInterestedCount } from '@/features/events/hooks/useInterestedCount';
import { useIsInEventChannel } from '@/features/events/hooks/useIsInEventChannel';
import { describeInterested } from '@/features/events/lib/describeInterested';
import type { EventDetails } from '@/features/events/lib/types';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { EventDescription } from './EventDescription';
import { EventImage } from './EventImage';
import { EventLocation } from './EventLocation';
import { EventSpeakers } from './EventSpeakers';
import { EventStatus } from './EventStatus';
import { OccurrenceList } from './OccurrenceList';
import styles from './EventCard.module.css';

interface EventCardProps extends Pick<ClickableContainerProps, 'onContextMenu'> {
  details: EventDetails;

  /** The event of a series to show the time of. */
  occurrenceId: string | null;

  /** Banners are higher. */
  imageStyle?: 'thumbnail' | 'banner';

  /** How a new event will look. */
  isPreview?: boolean;

  /** Buttons next to the channel. */
  actions?: ReactNode;

  onJoin?: () => void;

  /** Gets the event of the series that was clicked. Leaving it out makes the card a preview. */
  onOpen?: (occurrenceId: string | null) => void;
}

const Creator = ({ creator }: { creator: Person }) => (
  <Tooltip text={intl.formatToPlainString(t.GUILD_EVENT_CREATED_BY, { username: getDisplayName(creator) })}>
    <Avatar
      className={styles.creator}
      src={getDefaultAvatarURL(creator, 20)}
      size="SIZE_20"
      aria-label={creator.nick ?? creator.username}
    />
  </Tooltip>
);

const InterestedCount = ({ count }: { count: number }) => (
  <Tooltip text={describeInterested(count)} ariaHidden>
    <div className={styles.interested} role="group" aria-label={describeInterested(count)}>
      <GroupIcon size="xxs" color="currentColor" />
      <Text variant="body-sm/normal">{count}</Text>
    </div>
  </Tooltip>
);

export const EventCard = ({
  details,
  occurrenceId,
  imageStyle = 'thumbnail',
  isPreview = false,
  actions,
  onJoin,
  onOpen,
  onContextMenu,
}: EventCardProps) => {
  const { event, guild, channel, creator, isNew } = details;
  const interestedCount = useInterestedCount(event, occurrenceId);
  const isJoined = useIsInEventChannel(event);
  const isSeries = onOpen !== undefined && !!event.recurrence_rule;

  return (
    <ClickableContainer
      aria-label={event.name}
      className={clsx(styles.card, { [styles.preview]: isPreview, [styles.joined]: onOpen && isJoined })}
      onClick={() => onOpen?.(occurrenceId)}
      onContextMenu={onContextMenu}
    >
      <div className={clsx(styles.content, { [styles.series]: isSeries })}>
        <EventImage event={event} size={2048} className={clsx(styles.image, styles[imageStyle])} />

        <div className={styles.status}>
          <EventStatus event={event} occurrenceId={occurrenceId} isNew={isNew} showRepeat />
          <div className={styles.spacer} />
          {creator && <Creator creator={creator} />}
          <InterestedCount count={interestedCount} />
        </div>

        <Heading className={styles.name} variant="heading-lg/medium" color="text-strong" selectable>
          {event.name}
        </Heading>

        {event.description != null && (
          <EventDescription className={styles.description} text={event.description} guildId={guild.id} truncate />
        )}

        {onOpen && channel && <EventSpeakers event={event} channelId={channel.id} />}
        <hr className={styles.divider} />

        <div className={styles.footer}>
          <EventLocation {...details} onJoin={onJoin} />
          <div className={styles.actions}>{actions}</div>
        </div>

        {isSeries && <hr className={styles.divider} />}
      </div>

      {isSeries && <OccurrenceList details={details} onSelect={onOpen} scrolls />}
    </ClickableContainer>
  );
};
