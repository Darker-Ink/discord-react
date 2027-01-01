import { getNextOccurrenceId } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { GuildScheduledEventEntityType } from 'discord-api-types/v10';
import { Clickable, ListboxCheckboxIndicator, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { joinEvent } from '@/features/events/lib/joinEvent';
import type { EventDetails } from '@/features/events/lib/types';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { EventCard } from './EventCard';
import styles from './StartEventModal.module.css';

interface StartEventModalProps extends EventDetails, ModalRenderProps {
  onStarted?: () => void;
}

/** Starts an event and joins its channel. */
export const StartEventModal = ({ transitionState, onClose, onStarted, ...details }: StartEventModalProps) => {
  const { event } = details;
  const isStage = event.entity_type === GuildScheduledEventEntityType.StageInstance;
  const [notifyEveryone, setNotifyEveryone] = useState(isStage);

  const { submit, isPending, error } = useSubmit(async () => {
    await client.scheduledEvents.start(event, { notifyEveryone });
    joinEvent(event);
    onStarted?.();
  }, onClose);

  return (
    <Modal
      transitionState={transitionState}
      onClose={onClose}
      title={event.name}
      // Only public events say what they are, and those can't be made anymore.
      subtitle={intl.format(t.START_EVENT_CONFIRMATION, { privacyLevel: '', privacyLevelHook: () => null })}
      actions={[
        {
          variant: 'active',
          text: intl.string(t.START_EVENT),
          loading: isPending,
          onClick: () => void submit(),
        },
      ]}
      actionBarInput={
        isStage && (
          <Clickable className={styles.notify} onClick={() => setNotifyEveryone(!notifyEveryone)}>
            <ListboxCheckboxIndicator checked={notifyEveryone} />
            <Text variant="body-sm/normal">{intl.string(t.GUILD_NOTIFY_MEMBERS_ENABLED_NEW_V2)}</Text>
          </Clickable>
        )
      }
    >
      <EventCard
        details={{ ...details, creator: undefined, isNew: false }}
        occurrenceId={getNextOccurrenceId(event)}
        imageStyle="banner"
      />

      {error && (
        <Text className={styles.error} variant="body-sm/normal" color="text-feedback-critical">
          {error}
        </Text>
      )}
    </Modal>
  );
};
