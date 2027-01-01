import { getOccurrenceId, getOccurrences } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { useMemo, useState } from 'react';
import { Heading, ScrollerThin, TextButton } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { OccurrenceRow } from './OccurrenceRow';
import styles from './OccurrenceList.module.css';

const PAGE_SIZE = 4;

interface OccurrenceListProps {
  details: EventDetails;
  selectedId?: string | null;
  onSelect: (occurrenceId: string) => void;

  /** Keeps the list at a fixed height. */
  scrolls?: boolean;
}

/** The next events of a series. */
export const OccurrenceList = ({ details, selectedId, onSelect, scrolls }: OccurrenceListProps) => {
  const { event } = details;
  const [count, setCount] = useState(PAGE_SIZE);

  // One more than shown, to know whether there are more.
  const occurrences = useMemo(
    () =>
      event.recurrence_rule
        ? getOccurrences(event.recurrence_rule, new Date(event.scheduled_start_time), count + 1)
        : [],
    [event, count],
  );

  const List = scrolls ? ScrollerThin : 'div';

  return (
    <div className={styles.occurrences}>
      <Heading className={styles.heading} variant="heading-xs/medium" color="text-default">
        {intl.string(t.GUILD_SCHEDULED_EVENT_REPEATS)}
      </Heading>

      <List className={scrolls ? styles.scroller : undefined}>
        {occurrences
          .slice(0, count)
          .map(getOccurrenceId)
          .map((id) => (
            <OccurrenceRow
              key={id}
              details={details}
              occurrenceId={id}
              isSelected={id === selectedId}
              onSelect={() => onSelect(id)}
            />
          ))}

        {occurrences.length > count && (
          <div className={styles.more}>
            <TextButton
              text={intl.string(t.GUILD_SCHEDULED_EVENT_VIEW_MORE_RECURRENCES)}
              textVariant="body-sm/medium"
              onClick={(click) => {
                click.stopPropagation();
                setCount(count + PAGE_SIZE);
              }}
            />
          </div>
        )}
      </List>
    </div>
  );
};
