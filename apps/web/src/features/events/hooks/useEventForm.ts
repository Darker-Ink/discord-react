import { useState } from 'react';
import { createEventInvite } from '@/features/events/lib/actions';
import {
  createDraft,
  hasScheduleChanged,
  isSameDraft,
  toEventBody,
  type DraftChange,
} from '@/features/events/lib/eventDraft';
import { getEventInviteUrl } from '@/features/events/lib/eventLinks';
import type { EventFormData, ScheduledEvent } from '@/features/events/lib/types';
import { eventModals } from '@/features/events/modals';
import { useFormSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface EventFormOptions extends EventFormData {
  event?: ScheduledEvent;
  onClose: () => void;
}

const SHOWN_FIELDS = ['name', 'description'];

/** What's filled in, and saving it. */
export const useEventForm = ({ event, guild, inviteChannelId, onClose }: EventFormOptions) => {
  const [initialDraft] = useState(() => createDraft(event));
  const [draft, setDraft] = useState(initialDraft);
  const [isCreated, setIsCreated] = useState(false);
  const [inviteUrl, setInviteUrl] = useState('');

  const create = async () => {
    const created = await client.scheduledEvents.create(guild.id, toEventBody(draft, true));
    const channelId = created?.channel_id ?? inviteChannelId;

    if (!created || !inviteChannelId || !channelId) {
      onClose();

      return;
    }

    setIsCreated(true);

    // The event exists by now, so a failing invite can't be an error of the form.
    const code = guild.vanity_url_code ?? (await createEventInvite(channelId).catch(() => null))?.code;

    if (code) {
      setInviteUrl(getEventInviteUrl(code, created.id));
    }
  };

  const update = async (current: ScheduledEvent) => {
    await client.scheduledEvents.update(current, toEventBody(draft, false));
    onClose();
  };

  const { submit, isPending, fieldErrors, error } = useFormSubmit(
    () => (event ? update(event) : create()),
    undefined,
    SHOWN_FIELDS,
  );

  const save = () => {
    if (event && draft.recurrenceRule && hasScheduleChanged(initialDraft, draft)) {
      void eventModals.editSeries.open({ onConfirm: () => void submit() });

      return;
    }

    void submit();
  };

  return {
    draft,
    change: (change: DraftChange) => setDraft((current) => ({ ...current, ...change })),
    hasChanges: !isSameDraft(initialDraft, draft),
    save,
    isSaving: isPending,

    errors: {
      name: fieldErrors.name ?? (fieldErrors.description ? undefined : error),
      description: fieldErrors.description,
      any: error ?? fieldErrors.name ?? fieldErrors.description,
    },

    /** It's there and they can invite people, with a link that comes a bit later. */
    isCreated,

    inviteUrl,
  };
};
