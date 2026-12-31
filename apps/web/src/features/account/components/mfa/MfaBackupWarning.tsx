import { useEffect, useState } from 'react';
import { Text } from 'discord-mana';
import styles from './MfaBackupWarning.module.css';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

const WAIT_SECONDS = 10;

/** Backup codes only work once, so this makes people wait before they use one. */
export const MfaBackupWarning = ({ isReady, onAnswer: _onAnswer, ...step }: MfaStepProps) => {
  const [secondsLeft, setSecondsLeft] = useState(WAIT_SECONDS);
  const isWaiting = secondsLeft > 0;

  useEffect(() => {
    if (!isReady || !isWaiting) {
      return;
    }

    const timer = setInterval(() => setSecondsLeft((seconds) => seconds - 1), 1000);

    return () => clearInterval(timer);
  }, [isReady, isWaiting]);

  return (
    <MfaStep
      {...step}
      subtitle="Slow down! Are you sure?"
      action={{
        text: "I'm sure, use a backup code",
        disabled: isWaiting,
        loading: isWaiting,
        onClick: () => step.onStepChange('backupCode'),
      }}
    >
      <div className={styles.text}>
        <Text variant="body-md/normal">
          Backup codes can only be used one time each and are for emergency access to your account!
        </Text>

        <Text variant="body-md/normal">
          If you have access to any of your other methods, select “Verify with something else” to go back.
        </Text>

        <Text variant="body-md/normal">
          {isWaiting ? (
            <>
              If you do not have access to any other methods, the button below will activate in{' '}
              <strong>{secondsLeft}</strong> seconds.
            </>
          ) : (
            'If you do not have access to any other methods, use the other button below to proceed.'
          )}
        </Text>
      </div>
    </MfaStep>
  );
};
