import { intl, t } from '@discord-react/intl';
import { Button, ButtonGroup, Text } from 'discord-mana';
import { useCountdown } from '@/features/auth/hooks/useCountdown';
import styles from './MfaCodeForm.module.css';

const WAIT = 10;

interface BackupCodeWarningProps {
  onContinue: () => void;

  /** Missing when there's only one method. */
  onOpenList?: () => void;
}

/** Every backup code only works once, so people have to be sure. */
export const BackupCodeWarning = ({ onContinue, onOpenList }: BackupCodeWarningProps) => {
  const seconds = useCountdown(WAIT);

  return (
    <>
      <div className={styles.content}>
        <Text className={styles.paragraphs} variant="body-md/normal">
          {intl.format(t.MFA_V2_BACKUP_ACK_CONTENT, {})}
        </Text>

        <Text variant="body-md/normal">
          {seconds > 0
            ? intl.format(t.MFA_V2_BACKUP_ACK_COUNTDOWN, { countdown: seconds })
            : intl.string(t.MFA_V2_BACKUP_ACK_READY)}
        </Text>
      </div>

      <footer className={styles.footer}>
        <ButtonGroup fullWidth>
          {onOpenList && <Button variant="secondary" text={intl.string(t.MFA_V2_GO_TO_SELECT)} onClick={onOpenList} />}

          <Button
            text={intl.string(t.MFA_V2_BACKUP_ACK_CONFIRM)}
            fullWidth
            disabled={seconds > 0}
            loading={seconds > 0}
            onClick={onContinue}
          />
        </ButtonGroup>
      </footer>
    </>
  );
};
