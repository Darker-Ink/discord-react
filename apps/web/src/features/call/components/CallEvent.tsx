import { intl, t } from '@discord/i18n';
import { HeaderBar, Text } from 'discord-mana';
import { EventStatus } from '@/features/events';
import { findActiveEvent } from '@/features/events/lib/findActiveEvent';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './CallEvent.module.css';

/** The event that goes on in a voice channel, next to its name. */
export const CallEvent = ({ channelId }: { channelId: string }) => {
  const event = useClientStore('scheduledEvents', ({ scheduledEvents }) => findActiveEvent(scheduledEvents, channelId));

  return event ? (
    <div className={styles.event}>
      <HeaderBar.Divider className={styles.divider} />

      <EventStatus
        className={styles.status}
        event={event}
        occurrenceId={null}
        liveText={intl.string(t.LIVE_EVENT)}
        textVariant="body-md/semibold"
      />

      <Text className={styles.name} variant="body-md/normal" color="text-default">
        {event.name}
      </Text>
    </div>
  ) : null;
};
