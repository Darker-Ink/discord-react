import { useEffect, useState } from 'react';
import { intl, t } from '@discord-react/intl';
import { Text } from 'discord-mana';
import styles from './MfaBackupWarning.module.css';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

const WAIT_SECONDS = 10;

/** Backup codes only work once, so this makes people wait before they use one. */
export const MfaBackupWarning = ({ isReady: _isReady, onAnswer: _onAnswer, ...step }: MfaStepProps) => {
  const [secondsLeft, setSecondsLeft] = useState(WAIT_SECONDS);
  const isWaiting = secondsLeft > 0;

  useEffect(() => {
    if (!isWaiting) {
      return;
    }

    const timer = setInterval(() => setSecondsLeft((seconds) => seconds - 1), 1000);

    return () => clearInterval(timer);
  }, [isWaiting]);

  return (
    <MfaStep
      {...step}
      subtitle={intl.string(t.MFA_V2_BACKUP_ACK_SUBHEADER)}
      action={{
        text: intl.string(t.MFA_V2_BACKUP_ACK_CONFIRM),
        fullWidth: true,
        disabled: isWaiting,
        loading: isWaiting,
        onClick: () => step.onStepChange('backupCode'),
      }}
    >
      <Text className={styles.text} variant="body-md/normal">
        {intl.format(t.MFA_V2_BACKUP_ACK_CONTENT, {})}
      </Text>

      <Text variant="body-md/normal">
        {isWaiting
          ? intl.format(t.MFA_V2_BACKUP_ACK_COUNTDOWN, { countdown: secondsLeft })
          : intl.string(t.MFA_V2_BACKUP_ACK_READY)}
      </Text>
    </MfaStep>
  );
};
