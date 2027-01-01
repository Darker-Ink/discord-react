import { RichTooltip, Switch, Text } from 'discord-mana';
import styles from './PauseSwitch.module.css';

interface PauseSwitchProps {
  title: string;
  description: string;
  isPaused: boolean;
  onChange: (isPaused: boolean) => void;

  /** Why it can't be changed. Null when it can, and left out when that's always so. */
  disabledText?: string | null;
}

/** Something moderators can stop for a while. */
export const PauseSwitch = ({ title, description, isPaused, onChange, disabledText }: PauseSwitchProps) => {
  const control = (
    <div className={styles.switch}>
      <Switch label={title} hideLabel checked={isPaused} disabled={Boolean(disabledText)} onChange={onChange} />
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.text}>
        <Text variant="body-md/semibold" color="text-strong" aria-hidden>
          {title}
        </Text>

        <Text variant="body-sm/normal" color="text-muted">
          {description}
        </Text>
      </div>

      {disabledText === undefined ? (
        control
      ) : (
        <RichTooltip body={disabledText} shouldShow={disabledText !== null} asContainer element="div">
          {control}
        </RichTooltip>
      )}
    </div>
  );
};
