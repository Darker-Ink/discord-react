import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import styles from './CategoryFilter.module.css';
import { CountMenuButton, type CountMenuButtonProps } from './CountMenuButton';

/** The categories where there's no room for the list. */
export const CategoryFilter = (props: CountMenuButtonProps) => (
  <div className={styles.filter}>
    <Text variant="body-sm/medium" color="text-subtle">
      {intl.string(t.GLOBAL_DISCOVERY_SHOW)}
    </Text>

    <CountMenuButton {...props} />
  </div>
);
