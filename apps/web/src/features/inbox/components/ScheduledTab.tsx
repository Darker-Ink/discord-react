import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { InboxList } from './InboxList';
import { InboxSpinner } from './InboxSpinner';
import { NothingScheduled } from './NothingScheduled';
import { ScheduledCard } from './ScheduledCard';

/** The ones that are sent last come first. */
export const ScheduledTab = () => {
  const { scheduledMessages, status } = useClientStore('scheduledMessages', (state) => state);

  // Nobody says when one was sent, so they're loaded every time.
  useEffect(() => void client.scheduledMessages.load(), []);

  if (status === 'loading' || status === 'unloaded') {
    return <InboxSpinner />;
  }

  const sorted = Object.values(scheduledMessages).sort(
    (a, b) => Date.parse(b.send_at_timestamp) - Date.parse(a.send_at_timestamp),
  );

  if (sorted.length === 0) {
    return <NothingScheduled />;
  }

  return (
    <InboxList id="inbox-scheduled">
      {sorted.map((scheduled) => (
        <ScheduledCard key={scheduled.scheduled_message_id} scheduled={scheduled} />
      ))}
    </InboxList>
  );
};
