import { intl, t } from '@discord/i18n';
import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Avatar, ClickableContainer, GroupIcon, Heading, Text, Tooltip, getDefaultAvatarURL } from 'discord-mana';
import { useIsInEventChannel } from '@/features/events/hooks/useIsInEventChannel';
import { describeInterested } from '@/features/events/lib/describeInterested';
import type { EventDetails } from '@/features/events/lib/types';
import { getDisplayName } from '@/shared/lib/names';
import { EventDescription } from './EventDescription';
import { EventImage } from './EventImage';
import { EventLocation } from './EventLocation';
import { EventStatus } from './EventStatus';
import { OccurrenceList } from './OccurrenceList';
import styles from './EventCard.module.css';

interface EventCardProps {
  details: EventDetails;

  /** The event of a series to show the time of. */
  occurrenceId: string | null;

  /** Banners are higher. */
  imageStyle?: 'thumbnail' | 'banner';

  /** Buttons next to the channel. */
  actions?: ReactNode;

  /** Gets the event of the series that was clicked. Leaving it out makes the card a preview. */
  onOpen?: (occurrenceId: string | null) => void;
}

const Creator = ({ creator }: { creator: NonNullable<EventDetails['creator']> }) => (
  <Tooltip text={intl.formatToPlainString(t.GUILD_EVENT_CREATED_BY, { username: getDisplayName(creator) })}>
    <Avatar src={getDefaultAvatarURL(creator, 20)} size="SIZE_20" aria-label={getDisplayName(creator)} />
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

export const EventCard = ({ details, occurrenceId, imageStyle = 'thumbnail', actions, onOpen }: EventCardProps) => {
  const { event, guild, creator, isNew } = details;
  const isJoined = useIsInEventChannel(event);

  const content = (
    <>
      <div className={styles.content}>
        <EventImage event={event} size={1024} className={clsx(styles.image, styles[imageStyle])} />

        <div className={styles.status}>
          <EventStatus event={event} occurrenceId={occurrenceId} className={styles.time} isNew={isNew} showRepeat />
          {creator && <Creator creator={creator} />}
          <InterestedCount count={event.user_count ?? 0} />
        </div>

        <Heading className={styles.name} variant="heading-lg/medium" color="text-strong">
          {event.name}
        </Heading>

        {event.description != null && (
          <EventDescription className={styles.description} text={event.description} guildId={guild.id} truncate />
        )}

        <hr className={styles.divider} />

        <div className={styles.footer}>
          <EventLocation {...details} />

          {actions && (
            // These don't open the event.
            <div className={styles.actions} onClick={(click) => click.stopPropagation()}>
              {actions}
            </div>
          )}
        </div>
      </div>

      {onOpen && event.recurrence_rule && (
        <div className={styles.series}>
          <OccurrenceList details={details} onSelect={onOpen} scrolls />
        </div>
      )}
    </>
  );

  if (!onOpen) {
    return <div className={styles.card}>{content}</div>;
  }

  return (
    <ClickableContainer
      aria-label={event.name}
      className={clsx(styles.card, styles.clickable, { [styles.joined]: isJoined })}
      onClick={() => onOpen(occurrenceId)}
    >
      {content}
    </ClickableContainer>
  );
};
