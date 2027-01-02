import { intl, t } from '@discord/i18n';
import { closeAllModals, Text } from 'discord-mana';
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
    title: intl.string(t.EDIT_ALL_EVENTS),
    subtitle: intl.string(t.GUILD_EVENT_EDIT_CONFIRM_BODY_CONFIRM),
    children: <Text variant="body-md/normal">{intl.format(t.GUILD_EVENT_EDIT_CONFIRM_BODY_EDIT_ALL_HINT, {})}</Text>,
    confirmText: intl.string(t.SAVE_EVENT),
    cancelText: intl.string(t.NEVERMIND),
    onConfirm,
  })),

  /** Cancels one event of a series, or everything without an occurrence. */
  cancel: defineConfirm(({ event, occurrenceId }: { event: ScheduledEvent; occurrenceId: string | null }) => {
    const isSeries = !!event.recurrence_rule && !occurrenceId;

    return {
      title: intl.string(t.GUILD_EVENT_DELETE_CONFIRM_HEADER),
      subtitle: intl.string(t.GUILD_EVENT_DELETE_CONFIRM_BODY),

      children: isSeries && (
        <Text variant="body-md/normal">{intl.format(t.GUILD_EVENT_DELETE_CONFIRM_BODY_IS_RECURRING, {})}</Text>
      ),

      confirmText: intl.string(isSeries ? t.DELETE_ALL_EVENTS : t.DELETE_EVENT),
      cancelText: intl.string(t.NEVERMIND),

      onConfirm: () => {
        return occurrenceId
          ? client.scheduledEvents.cancelOccurrence(event, occurrenceId)
          : client.scheduledEvents.cancel(event);
      },
    };
  }),

  end: defineConfirm(({ event }: { event: ScheduledEvent }) => ({
    title: intl.string(t.END_EVENT),
    subtitle: intl.string(t.GUILD_EVENT_EXTERNAL_END_PROMPT_TITLE),
    confirmText: intl.string(t.GUILD_EVENT_END_PROMPT_CONFIRM),

    onConfirm: async () => {
      await client.scheduledEvents.end(event);
      closeAllModals();
    },
  })),

  /** Asked when someone who can manage the event leaves its channel, and nobody else is in it. */
  endOnLeave: defineConfirm(({ event, onLeave }: { event: ScheduledEvent; onLeave: () => void }) => ({
    title: intl.string(t.GUILD_EVENT_END_PROMPT_TITLE),
    subtitle: intl.string(t.GUILD_EVENT_END_PROMPT_BODY),
    confirmText: intl.string(t.GUILD_EVENT_END_PROMPT_CONFIRM),
    cancelText: intl.string(t.GUILD_EVENT_END_PROMPT_CANCEL),
    onCancel: onLeave,

    onConfirm: async () => {
      await client.scheduledEvents.end(event);
      onLeave();
    },
  })),
};
