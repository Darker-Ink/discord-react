import { getNextOccurrenceId } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BaseModal, ModalActionBar, ModalBody, ModalHeader, Tabs, type ModalRenderProps } from 'discord-mana';
import { useEventActions } from '@/features/events/hooks/useEventActions';
import { useInterestedCount } from '@/features/events/hooks/useInterestedCount';
import { useLiveEvent } from '@/features/events/hooks/useLiveEvent';
import type { EventDetails } from '@/features/events/lib/types';
import { client } from '@/shared/lib/client';
import { EventImage } from './EventImage';
import { EventInfoTab } from './EventInfoTab';
import { EventMenuButton } from './EventMenuButton';
import { InterestedTab } from './InterestedTab';
import styles from './EventDetailsModal.module.css';

interface EventDetailsModalProps extends ModalRenderProps {
  details: EventDetails;

  /** The event of a series to show. The next one when it's left out. */
  occurrenceId?: string | null;
}

type EventTab = 'info' | 'interested';

export const EventDetailsModal = ({
  details: givenDetails,
  occurrenceId: initialOccurrenceId,
  transitionState,
  onClose,
}: EventDetailsModalProps) => {
  const event = useLiveEvent(givenDetails.event, onClose);
  const details = { ...givenDetails, event };
  const [tab, setTab] = useState<EventTab>('info');
  const [pickedId, setPickedId] = useState(initialOccurrenceId ?? null);
  const occurrenceId = pickedId ?? getNextOccurrenceId(event);
  const shownCount = useInterestedCount(event, occurrenceId);
  const interestedCount = useInterestedCount(event, pickedId);
  const contentRef = useRef<HTMLDivElement>(null);
  const actions = useEventActions(details, occurrenceId, { onActionTaken: onClose });

  useEffect(() => void client.scheduledEvents.loadOwnRsvps(event.guild_id).catch(() => undefined), [event.guild_id]);

  /** The link to it is gone then, so the tab gets the focus. */
  const openInterested = () => {
    flushSync(() => setTab('interested'));
    contentRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
  };

  return (
    <BaseModal transitionState={transitionState} onClose={onClose} size="lg" aria-label={event.name}>
      <ModalHeader title={event.name} />
      <EventImage className={styles.image} event={event} size={2048} />

      <ModalBody>
        <div ref={contentRef}>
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
                      interestedCount={shownCount}
                      onSelectOccurrence={setPickedId}
                      onOpenInterested={openInterested}
                      onClose={onClose}
                    />
                  </div>
                ),
              },
              {
                id: 'interested',

                label: intl.formatToPlainString(t.GUILD_EVENT_DETAILS_USER_LIST_TAB_TITLE, {
                  userCount: interestedCount,
                }),

                panel: () => (
                  <div className={styles.panel}>
                    <InterestedTab event={event} occurrenceId={pickedId} interestedCount={interestedCount} />
                  </div>
                ),
              },
            ]}
          />
        </div>
      </ModalBody>

      <ModalActionBar
        leading={
          <div className={styles.menu}>
            <EventMenuButton details={details} occurrenceId={occurrenceId} />
          </div>
        }
        actions={actions}
      />
    </BaseModal>
  );
};
