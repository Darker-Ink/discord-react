import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import styles from './SpeakingMeter.module.css';

interface SpeakingMeterProps {
  isSpeaking: boolean;
  isDisabled: boolean;
  labelledBy: string;
  describedBy: string;
}

/** Fills up while others would hear the user. */
export const SpeakingMeter = ({ isSpeaking, isDisabled, labelledBy, describedBy }: SpeakingMeterProps) => {
  const isOn = isSpeaking && !isDisabled;

  return (
    <div
      role="meter"
      className={styles.meter}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={isOn ? 100 : 0}
      aria-valuetext={intl.string(isOn ? t.INPUT_SENSITIVITY_SPEAKING : t.INPUT_SENSITIVITY_NOT_SPEAKING)}
    >
      <div className={clsx(styles.bar, isOn && styles.isSpeaking, isDisabled && styles.isDisabled)} />
    </div>
  );
};
