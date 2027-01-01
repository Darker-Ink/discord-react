import { FocusRing, Text } from 'discord-mana';
import arrow from '@/features/guilds/assets/arrow-right.svg';
import styles from './OptionRow.module.css';

interface OptionRowProps {
  /** An image's URL. */
  icon: string;

  label: string;
  onClick: () => void;
  autoFocus?: boolean;
}

export const OptionRow = ({ icon, label, onClick, autoFocus }: OptionRowProps) => (
  <FocusRing>
    <button type="button" className={styles.row} onClick={onClick} autoFocus={autoFocus}>
      <img className={styles.icon} src={icon} alt="" />

      <Text className={styles.label} variant="body-md/normal">
        {label}
      </Text>

      <img className={styles.arrow} src={arrow} alt="" />
    </button>
  </FocusRing>
);
