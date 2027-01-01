import { getNextOccurrenceId } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { BaseModal, ModalActionBar, ModalBody, ModalHeader, Tabs, type ModalRenderProps } from 'discord-mana';
import { useEventActions } from '@/features/events/hooks/useEventActions';
import { useLiveEvent } from '@/features/events/hooks/useLiveEvent';
import type { EventDetails } from '@/features/events/lib/types';
import type { Person } from '@/shared/lib/names';
import { EventImage } from './EventImage';
import { EventInfoTab } from './EventInfoTab';
import { EventMenuButton } from './EventMenuButton';
import { InterestedTab } from './InterestedTab';
import styles from './EventDetailsModal.module.css';

interface EventDetailsModalProps extends ModalRenderProps {
  details: EventDetails;

  /** The event of a series to show. The next one when it's left out. */
  occurrenceId?: string | null;

  /** The people already known to be interested. The rest is loaded. */
  interestedUsers?: Person[];

  initialTab?: EventTab;
}

type EventTab = 'info' | 'interested';

export const EventDetailsModal = ({
  details: givenDetails,
  occurrenceId: initialOccurrenceId,
  interestedUsers,
  initialTab = 'info',
  transitionState,
  onClose,
}: EventDetailsModalProps) => {
  const event = useLiveEvent(givenDetails.event, onClose);
  const details = { ...givenDetails, event };
  const [tab, setTab] = useState(initialTab);
  const [occurrenceId, setOccurrenceId] = useState(initialOccurrenceId ?? getNextOccurrenceId(event));
  const actions = useEventActions(details, occurrenceId, onClose);

  return (
    <BaseModal transitionState={transitionState} onClose={onClose} size="lg">
      <ModalHeader title={event.name} />
      <EventImage className={styles.image} event={event} size={2048} />

      <ModalBody>
        <Tabs
          aria-label={intl.string(t.OPTIONS)}
          selectedId={tab}
          onChange={setTab}
          panelAnimation="fade"
          items={[
            {
              id: 'info',
              label: intl.string(t.GUILD_EVENT_DETAILS_INFO_TAB_TITLE),

              panel: () => (
                <div className={styles.panel}>
                  <EventInfoTab
                    details={details}
                    occurrenceId={occurrenceId}
                    onSelectOccurrence={setOccurrenceId}
                    onOpenInterested={() => setTab('interested')}
                  />
                </div>
              ),
            },
            {
              id: 'interested',

              label: intl.formatToPlainString(t.GUILD_EVENT_DETAILS_USER_LIST_TAB_TITLE, {
                userCount: event.user_count ?? 0,
              }),

              panel: () => (
                <div className={styles.panel}>
                  <InterestedTab event={event} knownUsers={interestedUsers} />
                </div>
              ),
            },
          ]}
        />
      </ModalBody>

      <ModalActionBar
        leading={<EventMenuButton details={details} occurrenceId={occurrenceId} />}
        actions={actions.map((action) => ({ ...action, autoFocus: false }))}
      />
    </BaseModal>
  );
};
