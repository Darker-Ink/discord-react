import { useId } from 'react';
import { RichTooltip, SwitchControl, Text } from 'discord-mana';
import styles from './PauseSwitch.module.css';

interface PauseSwitchProps {
  title: string;
  description: string;
  isPaused: boolean;
  onChange: (isPaused: boolean) => void;

  /** Why it can't be changed. */
  disabledText?: string;
}

/** Something moderators can stop for a while. */
export const PauseSwitch = ({ title, description, isPaused, onChange, disabledText }: PauseSwitchProps) => {
  const id = useId();

  return (
    <div className={styles.container}>
      <div className={styles.text}>
        <Text id={`${id}-title`} variant="body-md/semibold" color="text-strong">
          {title}
        </Text>

        <Text id={`${id}-description`} variant="body-sm/normal" color="text-muted">
          {description}
        </Text>
      </div>

      <RichTooltip body={disabledText} shouldShow={disabledText !== undefined} asContainer element="div">
        <div className={styles.switch}>
          <SwitchControl
            checked={isPaused}
            disabled={disabledText !== undefined}
            onChange={onChange}
            labelledBy={`${id}-title`}
            describedBy={`${id}-description`}
          />
        </div>
      </RichTooltip>
    </div>
  );
};
