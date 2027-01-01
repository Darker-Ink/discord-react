import { isEventActive } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useRef, useState, type FormEvent, type RefObject } from 'react';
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
import { EVENT_FORM_KEY, getScheduleError, isLocationReady, toPreviewEvent } from '@/features/events/lib/eventDraft';
import type { EventFormData, ScheduledEvent } from '@/features/events/lib/types';
import { useCloseGuard } from '@/features/modals';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import type { Person } from '@/shared/lib/names';
import { Confetti } from '@/shared/components/Confetti';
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

const STEPS = [
  t.GUILD_EVENT_MODAL_PROGRESS_BAR_STEP_1,
  t.GUILD_EVENT_MODAL_PROGRESS_BAR_STEP_2,
  t.GUILD_EVENT_MODAL_PROGRESS_BAR_STEP_3,
];

const [LOCATION, INFO, REVIEW] = STEPS.keys();
const SHARE = STEPS.length;

export const EventFormModal = ({ event, creator, transitionState, onClose, ...data }: EventFormModalProps) => {
  const { draft, change, hasChanges, save, isSaving, errors, isCreated, inviteUrl } = useEventForm({
    ...data,
    event,
    onClose,
  });

  const hasStarted = !!event && isEventActive(event);
  const [step, setStep] = useState(hasStarted ? INFO : LOCATION);

  const formRef = useRef<HTMLFormElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const reviewRef = useRef<HTMLHeadingElement>(null);
  const currentUser = useCurrentUser();

  // Only once they can share it there's nothing to lose anymore.
  useCloseGuard(EVENT_FORM_KEY, () => isCreated && onClose());

  const scheduleError = getScheduleError(draft, !!event);
  const isInfoReady = !!draft.name.trim() && !scheduleError && (!event || hasChanges);
  const lastStep = [isLocationReady(draft), isInfoReady].findIndex((isReady) => !isReady);
  const lastOpenStep = lastStep === -1 ? REVIEW : lastStep;
  const isReview = step === REVIEW;
  const isStepReady = isReview || step < lastOpenStep;

  /** Saves it after the last step. */
  const goOn = () => {
    if (isReview) {
      save();
    } else if (isStepReady) {
      setStep(step + 1);
    }
  };

  const goNext = (submit: FormEvent) => {
    submit.preventDefault();
    submit.stopPropagation();
    goOn();
  };

  const focusTargets: (RefObject<HTMLElement | null> | undefined)[] = [locationRef, nameRef, reviewRef];

  const slides = [
    <Slide key={LOCATION} id={String(LOCATION)}>
      <div className={styles.step}>
        <LocationStep {...data} draft={draft} onChange={change} hasStarted={hasStarted} locationRef={locationRef} />
      </div>
    </Slide>,

    <Slide key={INFO} id={String(INFO)}>
      <div className={styles.info}>
        <InfoStep
          event={event}
          draft={draft}
          onChange={change}
          hasStarted={hasStarted}
          scheduleError={scheduleError}
          errors={errors}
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
            creator: creator ?? currentUser ?? undefined,
          }}
          error={errors.any}
          titleRef={reviewRef}
        />
      </div>
    </Slide>,

    <Slide key={SHARE} id={String(SHARE)}>
      <ShareStep inviteUrl={inviteUrl} expires={!data.guild.vanity_url_code} onClose={onClose} />
    </Slide>,
  ];

  return (
    <ModalRoot transitionState={transitionState} size={ModalSize.DYNAMIC}>
      {isCreated && <Confetti targetRef={formRef} />}

      <form ref={formRef} className={styles.form} onSubmit={goNext}>
        <ModalContent className={styles.content} scrollbarGutter={false}>
          {!isCreated && (
            <StepTabs
              steps={STEPS}
              current={step}
              canGoOn={isStepReady}
              onSelect={(index) => (index < step ? setStep(step - 1) : index > step && goOn())}
            />
          )}

          <Slides
            width={440}
            activeSlide={String(isCreated ? SHARE : step)}
            onSlideReady={(id) => focusTargets[Number(id)]?.current?.focus()}
          >
            {slides}
          </Slides>
        </ModalContent>

        {!isCreated && (
          <LegacyModalFooter className={styles.footer} direction={FlexDirection.HORIZONTAL}>
            {step !== LOCATION && (
              <div className={styles.back}>
                <TextButton variant="secondary" text={intl.string(t.BACK)} onClick={() => setStep(step - 1)} />
              </div>
            )}

            <div className={styles.buttons}>
              <Button variant="secondary" text={intl.string(t.CANCEL)} onClick={onClose} />

              <Button
                type="submit"
                text={intl.string(isReview ? (event ? t.SAVE_EVENT : t.SCHEDULE_EVENT) : t.NEXT)}
                disabled={!isStepReady}
                loading={isSaving}
              />
            </div>
          </LegacyModalFooter>
        )}
      </form>
    </ModalRoot>
  );
};
