import { MaxLength, createRecurrenceRule, getRepeat } from '@discord/core';
import { intl, t } from '@discord/i18n';
import type { Ref } from 'react';
import { HeadingLevel, Stack, Text, TextArea, TextInput } from 'discord-mana';
import { changeStart, type DraftChange, type EventDraft } from '@/features/events/lib/eventDraft';
import type { ScheduledEvent } from '@/features/events/lib/types';
import { CoverImageField } from './CoverImageField';
import { ScheduleFields } from './ScheduleFields';
import { StepHeading } from './StepHeading';
import styles from './InfoStep.module.css';

interface InfoStepProps {
  event?: ScheduledEvent;
  draft: EventDraft;
  onChange: (change: DraftChange) => void;
  hasStarted: boolean;
  scheduleError?: string;
  errors: { name?: string; description?: string };
  nameRef: Ref<HTMLInputElement>;
}

export const InfoStep = ({ event, draft, onChange, hasStarted, scheduleError, errors, nameRef }: InfoStepProps) => (
  <Stack gap={16}>
    <StepHeading title={intl.string(t.GUILD_EVENT_CREATE_HEADER)} subtitle={intl.string(t.GUILD_EVENT_CREATE_BODY)} />

    <TextInput
      label={intl.string(t.GUILD_EVENT_CREATE_TOPIC_LABEL)}
      required
      placeholder={intl.string(t.GUILD_EVENT_CREATE_TOPIC_PLACEHOLDER)}
      maxLength={MaxLength.EventName}
      autoComplete="off"
      value={draft.name}
      onChange={(name) => onChange({ name })}
      inputRef={nameRef}
      error={errors.name}
    />

    <ScheduleFields
      className={styles.schedule}
      schedule={draft}
      onStartChange={(start) => onChange(changeStart(draft, start))}
      onEndChange={(end) => onChange({ end })}
      hasStarted={hasStarted}
      isSeries={!!draft.recurrenceRule}
      repeat={getRepeat(draft.recurrenceRule, draft.start)}
      onRepeatChange={(repeat) => onChange({ recurrenceRule: createRecurrenceRule(repeat, draft.start) })}
    />

    {scheduleError && (
      <Text className={styles.scheduleError} variant="body-xs/normal" color="text-feedback-critical">
        {scheduleError}
      </Text>
    )}

    <TextArea
      label={intl.string(t.GUILD_EVENT_DESCRIPTION)}
      placeholder={intl.string(t.GUILD_EVENT_CREATE_DESCRIPTION_PLACEHOLDER)}
      maxLength={MaxLength.EventDescription}
      autosize
      value={draft.description}
      onChange={(description) => onChange({ description })}
      error={errors.description}
    />

    <HeadingLevel>
      <CoverImageField eventId={event?.id} image={draft.image} onChange={(image) => onChange({ image })} />
    </HeadingLevel>
  </Stack>
);
