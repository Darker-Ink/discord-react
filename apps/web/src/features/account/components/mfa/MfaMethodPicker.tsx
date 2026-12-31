import { ChevronSmallRightIcon, Clickable, Text } from 'discord-mana';
import { useFocusWhen } from '@/features/account/hooks/useFocusWhen';
import { MFA_METHOD_NAMES } from '@/features/account/lib/mfa';
import styles from './MfaMethodPicker.module.css';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

export const MfaMethodPicker = ({ isReady, onAnswer: _onAnswer, ...step }: MfaStepProps) => {
  const firstRef = useFocusWhen<HTMLElement>(isReady);

  return (
    <MfaStep {...step} subtitle="This extra step shows it's really you.">
      <div className={styles.list}>
        {step.challenge.methods.map(({ type }, index) => (
          <Clickable
            key={type}
            ref={index === 0 ? firstRef : undefined}
            className={styles.method}
            onClick={() => step.onStepChange(type)}
          >
            <Text variant="body-md/semibold" lineClamp={1}>
              {MFA_METHOD_NAMES[type]}
            </Text>

            <ChevronSmallRightIcon className={styles.arrow} size="custom" width={20} height={20} color="currentColor" />
          </Clickable>
        ))}
      </div>
    </MfaStep>
  );
};
