import { intl, t, type PlainMessage } from '@discord/i18n';
import { useEffect, useRef, type FormEvent } from 'react';
import {
  Button,
  ButtonGroup,
  CircleCheckIcon,
  CloseButton,
  Heading,
  InlineNotice,
  ScrollerThin,
  Text,
  type ButtonProps,
} from 'discord-mana';
import type { ReportFlow } from '@/features/users/hooks/useReportFlow';
import { isComplete } from '@/features/users/lib/report/reportAnswers';
import { findElement, type ReportButton, type ReportNode } from '@/features/users/lib/report/reportMenu';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';
import { ReportContent } from './ReportContent';
import { ReportDisclaimer } from './ReportDisclaimer';
import { ReportMarkdown } from './ReportMarkdown';
import styles from './ReportStepView.module.css';

interface MainButton extends Pick<ButtonProps, 'variant'> {
  text: PlainMessage;
}

const BUTTONS: Record<Exclude<ReportButton['type'], 'cancel'>, MainButton> = {
  next: { text: t.NEXT, variant: 'primary' },
  submit: { text: t.MOBILE_REPORTS_SUBMIT_REPORT, variant: 'critical-primary' },
  done: { text: t.DONE, variant: 'primary' },
};

interface ReportStepViewProps {
  node: ReportNode;
  subject: ReportSubject;
  flow: ReportFlow;
  onClose: () => void;
}

export const ReportStepView = ({ node, subject, flow, onClose }: ReportStepViewProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { button, header, subheader, info } = node;

  const isSuccess = findElement(node, 'success') !== undefined;
  const canGoBack = flow.history.length > 0 && button?.type !== 'done';
  const mainButton = button && button.type !== 'cancel' ? BUTTONS[button.type] : null;

  // The button that was pressed is gone, so the focus would be lost.
  useEffect(() => titleRef.current?.focus(), []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!isComplete(node, flow.getAnswers(node.id))) {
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
      <div className={styles.close}>
        <CloseButton onClick={onClose} />
      </div>

      <ScrollerThin>
        <header className={styles.header}>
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

          {isSuccess && (
            <div className={styles.success}>
              <CircleCheckIcon size="custom" width={80} height={80} color="var(--text-feedback-positive)" />
            </div>
          )}

          {subheader && (
            <Text className={styles.subtitle} variant="body-md/normal" color="text-subtle">
              <ReportMarkdown text={subheader} />
            </Text>
          )}

          {button?.type === 'submit' && <ReportDisclaimer />}
        </header>

        <div className={styles.body}>
          {info && <InlineNotice type="info" role="none" message={<ReportMarkdown text={info} />} />}
          <ReportContent node={node} subject={subject} flow={flow} />
          {flow.error && <InlineNotice type="critical" role="alert" message={flow.error} />}
        </div>
      </ScrollerThin>

      {(canGoBack || mainButton) && (
        <footer className={styles.footer}>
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
                loading={flow.isSubmitting}
                disabled={!isComplete(node, flow.getAnswers(node.id))}
              />
            )}
          </ButtonGroup>
        </footer>
      )}
    </form>
  );
};
