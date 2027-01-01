import { clsx } from 'clsx';
import { FocusRing, Tooltip } from 'discord-mana';
import styles from './ConnectButton.module.css';

interface ConnectButtonProps {
  name: string;
  icon?: string;
  isRound?: boolean;
  isDisabled?: boolean;
  onClick: () => void;
}

/** The logo of a service as a button. */
export const ConnectButton = ({ name, icon, isRound = false, isDisabled = false, onClick }: ConnectButtonProps) => (
  <Tooltip text={name}>
    <div className={styles.wrapper}>
      <FocusRing>
        <button type="button" className={styles.button} aria-label={name} disabled={isDisabled} onClick={onClick}>
          <img className={clsx(styles.icon, isRound && styles.round)} src={icon} alt="" />
        </button>
      </FocusRing>
    </div>
  </Tooltip>
);
