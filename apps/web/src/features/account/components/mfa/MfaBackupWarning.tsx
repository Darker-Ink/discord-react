import { useEffect, useState } from 'react';
import { intl, t } from '@discord-react/intl';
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
      <Text className={styles.text} tag="div" variant="body-md/normal">
        {intl.format(t.MFA_V2_BACKUP_ACK_CONTENT, {})}

        <p>
          {isWaiting
            ? intl.format(t.MFA_V2_BACKUP_ACK_COUNTDOWN, { countdown: secondsLeft })
            : intl.string(t.MFA_V2_BACKUP_ACK_READY)}
        </p>
      </Text>
    </MfaStep>
  );
};
