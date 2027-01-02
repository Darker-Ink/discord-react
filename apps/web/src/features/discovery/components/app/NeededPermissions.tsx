import { intl, t } from '@discord/i18n';
import { CheckmarkLargeIcon, Heading, Text } from 'discord-mana';
import styles from './NeededPermissions.module.css';

/** What the app wants to be able to do in a server. */
export const NeededPermissions = ({ permissions }: { permissions: { key: string; name: string }[] }) => (
  <section className={styles.section}>
    <Heading variant="heading-lg/semibold" color="text-strong">
      {intl.string(t.APP_DIRECTORY_PROFILE_REQUIRED_PERMISSIONS_HEADING)}
    </Heading>

    <div className={styles.box}>
      <Heading variant="heading-xs/semibold" color="text-strong">
        {intl.string(t.APP_DIRECTORY_PROFILE_REQUIRED_PERMISSIONS_SUB_HEADING)}
      </Heading>

      <div className={styles.grid}>
        {permissions.map(({ key, name }) => (
          <div key={key} className={styles.permission}>
            <CheckmarkLargeIcon className={styles.check} size="xs" color="currentColor" />
            <Text variant="body-sm/normal">{name}</Text>
          </div>
        ))}
      </div>
    </div>
  </section>
);
