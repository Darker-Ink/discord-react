import { useState } from 'react';
import { GuildScheduledEventEntityType } from 'discord-api-types/v10';
import { Checkbox, type ModalRenderProps } from 'discord-mana';
import { startEvent } from '@/features/events/lib/actions';
import { getNextOccurrenceId } from '@/features/events/lib/occurrences';
import type { EventDetails } from '@/features/events/lib/types';
import { FormModal } from '@/features/modals';
import { EventCard } from './EventCard';

interface StartEventModalProps extends EventDetails, ModalRenderProps {
  onStarted?: () => void;
}

/** Starts an event and joins its channel. */
export const StartEventModal = ({ transitionState, onClose, onStarted, ...details }: StartEventModalProps) => {
  const { event, onJoinChannel } = details;
  const isStage = event.entity_type === GuildScheduledEventEntityType.StageInstance;
  const [notifyEveryone, setNotifyEveryone] = useState(isStage);

  const start = async () => {
    await startEvent(event, notifyEveryone);
    onJoinChannel?.();
    onStarted?.();
  };

  return (
    <FormModal
      transitionState={transitionState}
      onClose={onClose}
      title={event.name}
      subtitle={
        <>
          You are about to start this <strong>Private</strong> event
        </>
      }
      submitText="Start Event"
      submitVariant="active"
      cancelText={null}
      onSubmit={start}
      actionBarInput={
        isStage && (
          <Checkbox
            label="Notify @everyone"
            labelType="secondary"
            checked={notifyEveryone}
            onChange={setNotifyEveryone}
          />
        )
      }
    >
      <EventCard
        details={{ ...details, onJoinChannel: undefined }}
        occurrenceId={getNextOccurrenceId(event)}
        imageStyle="banner"
      />
    </FormModal>
  );
};
