import { useRef, useState, type FormEvent } from 'react';
import {
  Button,
  FlexDirection,
  LegacyModalFooter,
  ModalContent,
  ModalRoot,
  ModalSize,
  Slide,
  Slides,
  TextButton,
  type ModalRenderProps,
} from 'discord-mana';
import { useEventForm } from '@/features/events/hooks/useEventForm';
import { getScheduleError, isLocationReady, toPreviewEvent } from '@/features/events/lib/eventDraft';
import { isActive } from '@/features/events/lib/occurrences';
import type { EventFormData, ScheduledEvent } from '@/features/events/lib/types';
import type { Person } from '@/shared/lib/userNames';
import { InfoStep } from './InfoStep';
import { LocationStep } from './LocationStep';
import { ReviewStep } from './ReviewStep';
import { ShareStep } from './ShareStep';
import { StepTabs } from './StepTabs';
import styles from './EventFormModal.module.css';

interface EventFormModalProps extends EventFormData, ModalRenderProps {
  /** Leave it out to create a new one. */
  event?: ScheduledEvent;

  creator?: Person;
}

const STEPS = ['Location', 'Event Info', 'Review'];
const [LOCATION, INFO, REVIEW] = STEPS.keys();
const SHARE = 'share';

export const EventFormModal = ({ event, creator, transitionState, onClose, ...data }: EventFormModalProps) => {
  const { draft, change, hasChanges, save, isSaving, error, inviteUrl } = useEventForm({ ...data, event, onClose });
  const hasStarted = !!event && isActive(event);
  const [step, setStep] = useState(hasStarted ? INFO : LOCATION);
  const nameRef = useRef<HTMLInputElement>(null);

  const scheduleError = getScheduleError(draft, !!event);
  const isInfoReady = !!draft.name.trim() && !scheduleError && (!event || hasChanges);
  const lastStep = [isLocationReady(draft), isInfoReady].findIndex((isReady) => !isReady);
  const lastOpenStep = lastStep === -1 ? REVIEW : lastStep;
  const isReview = step === REVIEW;

  const goNext = (submit: FormEvent) => {
    submit.preventDefault();
    submit.stopPropagation();

    if (isReview) {
      save();
    } else if (step < lastOpenStep) {
      setStep(step + 1);
    }
  };

  const slides = [
    <Slide key={LOCATION} id={String(LOCATION)}>
      <div className={styles.step}>
        <LocationStep {...data} draft={draft} onChange={change} hasStarted={hasStarted} />
      </div>
    </Slide>,

    <Slide key={INFO} id={String(INFO)}>
      <div className={styles.step}>
        <InfoStep
          event={event}
          draft={draft}
          onChange={change}
          hasStarted={hasStarted}
          scheduleError={scheduleError}
          nameRef={nameRef}
        />
      </div>
    </Slide>,

    <Slide key={REVIEW} id={String(REVIEW)}>
      <div className={styles.step}>
        <ReviewStep
          details={{
            ...data,
            event: toPreviewEvent(draft, data.guild.id, event),
            channel: data.channels?.find(({ id }) => id === draft.channelId),
            creator,
          }}
          error={error}
        />
      </div>
    </Slide>,

    <Slide key={SHARE} id={SHARE}>
      <ShareStep inviteUrl={inviteUrl ?? ''} expires={!data.guild.vanity_url_code} onClose={onClose} />
    </Slide>,
  ];

  return (
    <ModalRoot
      transitionState={transitionState}
      size={ModalSize.DYNAMIC}
      aria-label={event ? 'Edit Event' : 'Create Event'}
    >
      <form className={styles.form} onSubmit={goNext}>
        <ModalContent className={styles.content} scrollbarGutter={false}>
          {!inviteUrl && <StepTabs steps={STEPS} current={step} last={lastOpenStep} onSelect={setStep} />}

          <Slides
            width={440}
            activeSlide={inviteUrl ? SHARE : String(step)}
            onSlideReady={(id) => id === String(INFO) && nameRef.current?.focus()}
          >
            {slides}
          </Slides>
        </ModalContent>

        {!inviteUrl && (
          <LegacyModalFooter className={styles.footer} direction={FlexDirection.HORIZONTAL}>
            {step !== LOCATION && <TextButton variant="secondary" text="Back" onClick={() => setStep(step - 1)} />}

            <div className={styles.buttons}>
              <Button variant="secondary" text="Cancel" onClick={onClose} />

              <Button
                type="submit"
                text={isReview ? (event ? 'Save Event' : 'Create Event') : 'Next'}
                disabled={!isReview && step >= lastOpenStep}
                loading={isSaving}
              />
            </div>
          </LegacyModalFooter>
        )}
      </form>
    </ModalRoot>
  );
};
