import { intl, t } from '@discord-react/intl';
import { Text } from 'discord-mana';
import styles from './NoSearchResults.module.css';

export const NoSearchResults = () => (
  <div className={styles.container}>
    <Text variant="body-sm/semibold" color="text-strong">
      {intl.string(t.USER_SETTINGS_NO_SEARCH_RESULTS_TITLE)}
    </Text>

    <Text variant="body-sm/normal" color="text-subtle">
      {intl.string(t.USER_SETTINGS_NO_SEARCH_RESULTS_BODY)}
    </Text>
  </div>
);
