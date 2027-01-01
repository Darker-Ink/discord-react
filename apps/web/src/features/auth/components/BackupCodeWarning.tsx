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
        <Text className={styles.paragraph} variant="body-md/normal">
          Backup codes can only be used one time each and are for emergency access to your account!
        </Text>

        <Text variant="body-md/normal">
          If you have access to any of your other methods, select “Verify with something else” to go back.
        </Text>

        <Text variant="body-md/normal">
          {seconds > 0 ? (
            <>
              If you do not have access to any other methods, the button below will activate in{' '}
              <strong>{seconds}</strong> seconds.
            </>
          ) : (
            'If you do not have access to any other methods, use the other button below to proceed.'
          )}
        </Text>
      </div>

      <footer className={styles.footer}>
        <ButtonGroup fullWidth>
          {onOpenList && <Button variant="secondary" text="Verify with something else" onClick={onOpenList} />}

          <Button
            text="I'm sure, use a backup code"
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
