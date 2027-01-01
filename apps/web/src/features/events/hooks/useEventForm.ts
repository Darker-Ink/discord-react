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
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface EventFormOptions extends EventFormData {
  event?: ScheduledEvent;
  onClose: () => void;
}

/** What's filled in, and saving it. */
export const useEventForm = ({ event, guild, inviteChannelId, onClose }: EventFormOptions) => {
  const [initialDraft] = useState(() => createDraft(event));
  const [draft, setDraft] = useState(initialDraft);
  const [inviteUrl, setInviteUrl] = useState<string>();

  const create = async () => {
    const created = await client.scheduledEvents.create(guild.id, toEventBody(draft));
    const channelId = draft.channelId ?? inviteChannelId;

    if (!created || !inviteChannelId || !channelId) {
      onClose();

      return;
    }

    const code = guild.vanity_url_code ?? (await createEventInvite(channelId)).code;

    setInviteUrl(getEventInviteUrl(code, created.id));
  };

  const update = async (current: ScheduledEvent) => {
    await client.scheduledEvents.update(current, toEventBody(draft));
    onClose();
  };

  const { submit, isPending, error } = useSubmit(() => (event ? update(event) : create()));

  const save = () => {
    if (event && draft.recurrenceRule && hasScheduleChanged(initialDraft, draft)) {
      void eventModals.editSeries.open({ onConfirm: () => update(event) });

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
    error,

    /** Set once the event is created, when they can invite people. */
    inviteUrl,
  };
};
