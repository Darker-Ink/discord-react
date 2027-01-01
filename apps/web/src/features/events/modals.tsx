import { closeAllModals } from 'discord-mana';
import { defineConfirm, defineModal } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { EVENT_FORM_KEY } from './lib/eventDraft';
import type { ScheduledEvent } from './lib/types';

const eventForm = defineModal(() => import('./components/EventFormModal').then((module) => module.EventFormModal), {
  modalKey: EVENT_FORM_KEY,
  stackNextByDefault: true,
});

export const eventModals = {
  list: defineModal(() => import('./components/EventsModal').then((module) => module.EventsModal)),

  /** The same for a server the user is in. Open it with `openEvents`. */
  serverEvents: defineModal(() => import('./components/ServerEventsModal').then((module) => module.ServerEventsModal)),

  details: defineModal(() => import('./components/EventDetailsModal').then((module) => module.EventDetailsModal)),
  create: eventForm,
  edit: eventForm,
  start: defineModal(() => import('./components/StartEventModal').then((module) => module.StartEventModal)),
  rsvp: defineModal(() => import('./components/RsvpModal').then((module) => module.RsvpModal)),

  /** Moves one event of a series. */
  editOccurrence: defineModal(() =>
    import('./components/EditOccurrenceModal').then((module) => module.EditOccurrenceModal),
  ),

  /** Before saving a change to when a series happens. */
  editSeries: defineConfirm(({ onConfirm }: { onConfirm: () => unknown }) => ({
    title: 'Edit all Events in this Series',
    subtitle: 'Are you sure you want to edit this event?',
    children: (
      <>
        Editing this event will also <strong>update all events</strong> in this series.
      </>
    ),
    confirmText: 'Save Event',
    cancelText: 'Never Mind',
    onConfirm,
  })),

  /** Cancels one event of a series, or everything without an occurrence. */
  cancel: defineConfirm(({ event, occurrenceId }: { event: ScheduledEvent; occurrenceId: string | null }) => {
    const isSeries = !!event.recurrence_rule && !occurrenceId;

    return {
      title: 'Cancel Event?',
      subtitle: 'Are you sure you want to cancel this event?',
      children: isSeries && (
        <>
          Canceling this event will also <strong>cancel all events</strong> in this series.
        </>
      ),
      confirmText: isSeries ? 'Cancel all Events' : 'Cancel Event',
      cancelText: 'Never Mind',

      onConfirm: () => {
        return occurrenceId
          ? client.scheduledEvents.cancelOccurrence(event, occurrenceId)
          : client.scheduledEvents.cancel(event);
      },
    };
  }),

  end: defineConfirm(({ event }: { event: ScheduledEvent }) => ({
    title: 'End Event',
    subtitle: 'Are you sure you want to end the event?',
    confirmText: 'Yes, end the event',

    onConfirm: async () => {
      await client.scheduledEvents.end(event);
      closeAllModals();
    },
  })),

  /** Asked when the last one who can manage the event leaves its channel. */
  endOnLeave: defineConfirm(({ event, onLeave }: { event: ScheduledEvent; onLeave: () => void }) => ({
    title: 'Do you want to also end the event?',
    subtitle: 'If no one is in the channel, the event will automatically end once it feels lonely.',
    confirmText: 'Yes, end the event',
    cancelText: 'No, just disconnect',
    onCancel: onLeave,

    onConfirm: async () => {
      await client.scheduledEvents.end(event);
      onLeave();
    },
  })),
};
