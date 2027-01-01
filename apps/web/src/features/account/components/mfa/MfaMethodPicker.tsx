import { intl, t } from '@discord-react/intl';
import { ChevronSmallRightIcon, Clickable, Text } from 'discord-mana';
import { MFA_METHOD_NAMES } from '@/features/account/lib/mfa';
import styles from './MfaMethodPicker.module.css';
import { MfaStep } from './MfaStep';
import type { MfaStepProps } from './types';

export const MfaMethodPicker = ({ isReady: _isReady, onAnswer: _onAnswer, ...step }: MfaStepProps) => (
  <MfaStep {...step} subtitle={intl.string(t.MFA_V2_SELECT_HEADER)}>
    {step.challenge.methods.map(({ type }) => (
      <Clickable key={type} className={styles.method} onClick={() => step.onStepChange(type)}>
        <Text variant="body-md/semibold" lineClamp={1}>
          {intl.string(MFA_METHOD_NAMES[type])}
        </Text>

        <ChevronSmallRightIcon className={styles.arrow} size="custom" width={20} height={20} color="currentColor" />
      </Clickable>
    ))}
  </MfaStep>
);
