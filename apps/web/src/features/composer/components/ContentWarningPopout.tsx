import { intl, t } from '@discord-react/intl';
import { Button, CircleInformationIcon, Dialog, Text } from 'discord-mana';
import type { SubmitEvent } from 'react';
import type { ContentWarning } from '@/features/composer/lib/contentWarnings';
import styles from './ContentWarningPopout.module.css';

const LABEL_ID = 'content-warning';

interface ContentWarningPopoutProps {
  warning: ContentWarning;
  onAnswer: (shouldSend: boolean) => void;
}

/** Asks before sending something that can hurt, like a mention of everyone or a token. */
export const ContentWarningPopout = ({ warning, onAnswer }: ContentWarningPopoutProps) => {
  const send = (event: SubmitEvent) => {
    event.preventDefault();
    onAnswer(true);
  };

  return (
    <Dialog aria-labelledby={LABEL_ID}>
      <form className={styles.popout} onSubmit={send}>
        <div className={styles.body}>
          <div className={styles.title}>{intl.string(t.SELF_XSS_HEADER)}</div>

          <Text id={LABEL_ID} variant="body-sm/normal" className={styles.text}>
            {warning.text}
          </Text>

          <div className={styles.actions}>
            <div className={styles.action}>
              <Button variant="secondary" text={intl.string(t.EDIT_MESSAGE)} onClick={() => onAnswer(false)} />

              <Text variant="body-xs/normal" className={styles.hint}>
                {intl.format(t.EVERYONE_POPOUT_ESC, {})}
              </Text>
            </div>

            <div className={styles.action}>
              <Button type="submit" variant="primary" text={intl.string(t.EVERYONE_POPOUT_SEND_NOW)} autoFocus />

              <Text variant="body-xs/normal" className={styles.hint}>
                {intl.format(t.EVERYONE_POPOUT_ENTER, {})}
              </Text>
            </div>
          </div>
        </div>

        {warning.footer && (
          <div className={styles.footer}>
            <CircleInformationIcon size="xs" color="currentColor" className={styles.icon} />
            <Text variant="body-sm/normal">{warning.footer}</Text>
          </div>
        )}
      </form>
    </Dialog>
  );
};
