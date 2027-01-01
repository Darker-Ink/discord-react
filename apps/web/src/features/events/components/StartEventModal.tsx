import { getNextOccurrenceId } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { GuildScheduledEventEntityType } from 'discord-api-types/v10';
import { Checkbox, type ModalRenderProps } from 'discord-mana';
import type { EventDetails } from '@/features/events/lib/types';
import { FormModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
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
    await client.scheduledEvents.start(event, { notifyEveryone });
    onJoinChannel?.();
    onStarted?.();
  };

  return (
    <FormModal
      transitionState={transitionState}
      onClose={onClose}
      title={event.name}
      subtitle={intl.format(t.START_EVENT_CONFIRMATION, {
        privacyLevel: intl.string(t.GUILD_EVENT_PRIVACY_PRIVATE),
        privacyLevelHook: (text) => text,
      })}
      submitText={intl.string(t.START_EVENT)}
      submitVariant="active"
      cancelText={null}
      onSubmit={start}
      actionBarInput={
        isStage && (
          <Checkbox
            label={intl.string(t.GUILD_NOTIFY_MEMBERS_ENABLED_NEW_V2)}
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
