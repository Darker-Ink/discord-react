import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import styles from './NoEntries.module.css';

export const NoEntries = ({ hasError }: { hasError: boolean }) => (
  <div className={styles.empty}>
    <Heading variant="heading-lg/semibold" color="text-muted">
      {intl.string(
        hasError ? t.GUILD_SETTINGS_LABEL_AUDIT_LOG_ERROR_TITLE : t.GUILD_SETTINGS_LABEL_AUDIT_LOG_EMPTY_TITLE,
      )}
    </Heading>

    <Text variant="body-md/normal" color="text-muted" className={styles.note}>
      {intl.string(
        hasError ? t.GUILD_SETTINGS_LABEL_AUDIT_LOG_ERROR_BODY : t.GUILD_SETTINGS_LABEL_AUDIT_LOG_EMPTY_BODY,
      )}
    </Text>
  </div>
);
