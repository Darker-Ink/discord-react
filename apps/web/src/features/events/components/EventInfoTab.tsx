import { Heading } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { CreatorRow, InterestedRow, LocationRow, ServerRow } from './EventInfoRows';
import { EventDescription } from './EventDescription';
import { EventStatus } from './EventStatus';
import { OccurrenceList } from './OccurrenceList';
import styles from './EventInfoTab.module.css';

interface EventInfoTabProps {
  details: EventDetails;
  occurrenceId: string | null;
  interestedCount: number;
  onSelectOccurrence: (occurrenceId: string) => void;
  onOpenInterested: () => void;
  onClose: () => void;
}

export const EventInfoTab = ({
  details,
  occurrenceId,
  interestedCount,
  onSelectOccurrence,
  onOpenInterested,
  onClose,
}: EventInfoTabProps) => {
  const { event, guild, channel, creator } = details;

  return (
    <div className={styles.info}>
      <EventStatus event={event} occurrenceId={occurrenceId} showsEnd />

      <Heading className={styles.title} variant="heading-lg/semibold" color="text-strong">
        {event.name}
      </Heading>

      <div className={styles.rows}>
        <ServerRow event={event} guild={guild} onClose={onClose} />
        <LocationRow event={event} channel={channel} onClose={onClose} />
        <InterestedRow count={interestedCount} onClick={onOpenInterested} />
        {creator && <CreatorRow creator={creator} guildId={guild.id} />}

        {event.description != null && (
          <EventDescription className={styles.description} text={event.description} guildId={guild.id} />
        )}
      </div>

      {event.recurrence_rule && (
        <>
          <hr className={styles.divider} />
          <OccurrenceList details={details} selectedId={occurrenceId} onSelect={onSelectOccurrence} />
        </>
      )}
    </div>
  );
};
