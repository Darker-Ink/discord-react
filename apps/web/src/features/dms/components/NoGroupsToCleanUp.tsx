import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import styles from './NoGroupsToCleanUp.module.css';

export const NoGroupsToCleanUp = () => (
  <div className={styles.empty}>
    <Text variant="body-md/medium">{intl.string(t.CLEAN_UP_INACTIVE_GDMS_EMPTY_TITLE)}</Text>

    <Text variant="body-sm/medium" color="text-muted">
      {intl.string(t.CLEAN_UP_INACTIVE_GDMS_EMPTY_SUBTEXT)}
    </Text>
  </div>
);
