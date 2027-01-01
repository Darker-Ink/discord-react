import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ClickableContainer, Text } from 'discord-mana';
import { useNow } from '@/features/events/hooks/useNow';
import { getEventTime } from '@/features/events/lib/eventTime';
import type { EventDetails } from '@/features/events/lib/types';
import { EventMenuButton } from './EventMenuButton';
import { EventStatus } from './EventStatus';
import styles from './OccurrenceRow.module.css';

interface OccurrenceRowProps {
  details: EventDetails;
  occurrenceId: string;
  isSelected: boolean;
  onSelect: () => void;
}

export const OccurrenceRow = ({ details, occurrenceId, isSelected, onSelect }: OccurrenceRowProps) => {
  const { event } = details;
  const time = getEventTime(event, occurrenceId, useNow());
  const isCanceled = time.phase === 'canceled';

  return (
    <ClickableContainer
      aria-label={isCanceled ? `${time.startText}, ${intl.string(t.EVENT_CANCELED)}` : time.text}
      className={clsx(styles.row, { [styles.selected]: isSelected, [styles.canceled]: isCanceled })}
      onClick={(click) => {
        click.stopPropagation();

        if (!isCanceled) {
          onSelect();
        }
      }}
    >
      <EventStatus event={event} occurrenceId={occurrenceId} className={styles.time} />

      {isCanceled && (
        <Text className={styles.status} variant="body-sm/semibold" color="text-feedback-critical">
          {intl.string(t.EVENT_CANCELED)}
        </Text>
      )}

      <EventMenuButton
        details={details}
        occurrenceId={occurrenceId}
        label={intl.formatToPlainString(t.GUILD_EVENT_RECURRENCE_MORE_OPTIONS, { eventTime: time.startText })}
        variant="icon-only"
        size="sm"
        isInSeriesList
      />
    </ClickableContainer>
  );
};
