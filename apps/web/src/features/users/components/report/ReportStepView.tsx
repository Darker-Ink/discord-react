import { intl, t, type PlainMessage } from '@discord/i18n';
import { useEffect, useRef, type FormEvent } from 'react';
import {
  Button,
  ButtonGroup,
  CloseButton,
  FlexDirection,
  Heading,
  InlineNotice,
  LegacyModalFooter,
  LegacyModalHeader,
  ModalContent,
  type ButtonProps,
} from 'discord-mana';
import type { ReportFlow } from '@/features/users/hooks/useReportFlow';
import { isComplete } from '@/features/users/lib/report/reportAnswers';
import { findElement, type ReportButton, type ReportNode } from '@/features/users/lib/report/reportMenu';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';
import { ReportContent } from './ReportContent';
import { ReportIntro } from './ReportIntro';
import styles from './ReportStepView.module.css';

interface MainButton extends Pick<ButtonProps, 'variant'> {
  text: PlainMessage;
}

const BUTTONS: Record<Exclude<ReportButton['type'], 'cancel'>, MainButton> = {
  next: { text: t.NEXT, variant: 'primary' },
  submit: { text: t.MOBILE_REPORTS_SUBMIT_REPORT, variant: 'critical-primary' },
  done: { text: t.DONE, variant: 'primary' },
};

/** The error is the last thing in the step. It gets its place a moment after it's there. */
const ERROR_SCROLL_DELAY = 50;

interface ReportStepViewProps {
  node: ReportNode;
  subject: ReportSubject;
  flow: ReportFlow;

  /** The slide doesn't move anymore. */
  isReady: boolean;

  onClose: () => void;
}

export const ReportStepView = ({ node, subject, flow, isReady, onClose }: ReportStepViewProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const { button, header } = node;
  const { error } = flow;

  const isSuccess = findElement(node, 'success') !== undefined;
  const canGoBack = flow.history.length > 0 && button?.type !== 'done';
  const mainButton = button && button.type !== 'cancel' ? BUTTONS[button.type] : null;
  const canContinue = isComplete(node, flow.getAnswers(node.id));

  // The button that was pressed is gone or turned off, so the focus would be lost.
  useEffect(() => {
    if (isReady) {
      (error ? errorRef : titleRef).current?.focus();
    }
  }, [isReady, error]);

  useEffect(() => {
    if (!error) {
      return;
    }

    const timer = setTimeout(() => {
      errorRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
    }, ERROR_SCROLL_DELAY);

    return () => clearTimeout(timer);
  }, [error]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!canContinue || flow.isSubmitting) {
      return;
    }

    if (button?.type === 'next') {
      flow.goTo(button.target);
    } else if (button?.type === 'submit') {
      void flow.submit();
    } else if (button?.type === 'done') {
      onClose();
    }
  };

  return (
    <form className={styles.step} onSubmit={handleSubmit}>
      <div className={styles.titleRow}>
        {header && (
          <Heading
            ref={titleRef}
            tabIndex={-1}
            className={styles.title}
            variant="heading-lg/semibold"
            color="text-strong"
          >
            {header}
          </Heading>
        )}
      </div>

      <div className={styles.close}>
        <CloseButton onClick={onClose} />
      </div>

      {!isSuccess && (
        <LegacyModalHeader separator={false} direction={FlexDirection.VERTICAL} className={styles.intro}>
          <ReportIntro node={node} subject={subject} />
        </LegacyModalHeader>
      )}

      <ModalContent className={styles.body}>
        {isSuccess && (
          <div className={styles.success}>
            <ReportIntro node={node} subject={subject} />
          </div>
        )}

        <ReportContent node={node} subject={subject} flow={flow} />

        {error && (
          <div ref={errorRef} tabIndex={-1}>
            <InlineNotice type="critical" role="alert" message={error} />
          </div>
        )}
      </ModalContent>

      {(canGoBack || mainButton) && (
        <LegacyModalFooter direction={FlexDirection.HORIZONTAL} className={styles.footer}>
          <ButtonGroup fullWidth>
            {canGoBack && (
              <Button
                type="button"
                variant="secondary"
                text={intl.string(t.BACK)}
                disabled={flow.isSubmitting}
                onClick={flow.goBack}
              />
            )}

            {mainButton && (
              <Button
                variant={mainButton.variant}
                text={intl.string(mainButton.text)}
                type="submit"
                disabled={!canContinue || flow.isSubmitting}
              />
            )}
          </ButtonGroup>
        </LegacyModalFooter>
      )}
    </form>
  );
};
