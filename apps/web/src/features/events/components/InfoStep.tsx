import type { Ref } from 'react';
import { Stack, TextArea, TextInput } from 'discord-mana';
import { changeStart, type DraftChange, type EventDraft } from '@/features/events/lib/eventDraft';
import { createRecurrenceRule, getRepeat } from '@/features/events/lib/recurrence';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { CoverImageField } from './CoverImageField';
import { ScheduleFields } from './ScheduleFields';
import { StepHeading } from './StepHeading';

interface InfoStepProps {
  event?: ScheduledEvent;
  draft: EventDraft;
  onChange: (change: DraftChange) => void;
  hasStarted: boolean;
  scheduleError?: string;
  nameRef: Ref<HTMLInputElement>;
}

export const InfoStep = ({ event, draft, onChange, hasStarted, scheduleError, nameRef }: InfoStepProps) => (
  <Stack gap={16}>
    <StepHeading title="What's your event about?" subtitle="Fill out the details of your event." />

    <TextInput
      label="Event Topic"
      required
      placeholder="What's your event?"
      maxLength={100}
      autoComplete="off"
      value={draft.name}
      onChange={(name) => onChange({ name })}
      inputRef={nameRef}
    />

    <ScheduleFields
      schedule={draft}
      onStartChange={(start) => onChange(changeStart(draft, start))}
      onEndChange={(end) => onChange({ end })}
      hasStarted={hasStarted}
      isSeries={!!draft.recurrenceRule}
      repeat={getRepeat(draft.recurrenceRule, draft.start)}
      onRepeatChange={(repeat) => onChange({ recurrenceRule: createRecurrenceRule(repeat, draft.start) })}
      error={scheduleError}
    />

    <TextArea
      label="Description"
      placeholder="Tell people a little more about your event. Markdown, new lines, and links are supported."
      maxLength={1000}
      autosize
      value={draft.description}
      onChange={(description) => onChange({ description })}
    />

    <CoverImageField eventId={event?.id} image={draft.image} onChange={(image) => onChange({ image })} />
  </Stack>
);
