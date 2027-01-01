import { intl, t } from '@discord/i18n';
import { Text, XSmallIcon } from 'discord-mana';
import styles from './TaskExample.module.css';

/** What a task shouldn't be like. */
export const TaskExample = () => (
  <div className={styles.example}>
    <Text variant="body-sm/medium" color="text-default">
      {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_TODOS_BAD_EXAMPLE_REASON)}
    </Text>

    <div className={styles.task}>
      <div className={styles.icon}>
        <XSmallIcon size="md" color="currentColor" />
      </div>

      <div>
        <Text variant="body-md/semibold" color="text-strong">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_TODOS_BAD_EXAMPLE_TITLE)}
        </Text>

        <Text variant="body-xs/medium" color="text-muted">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_TODOS_BAD_EXAMPLE_CHANNEL)}
        </Text>
      </div>
    </div>
  </div>
);
