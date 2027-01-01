import { intl, t } from '@discord/i18n';
import { Button, Heading, Text } from 'discord-mana';
import { client } from '@/shared/lib/client';
import styles from './ProfileError.module.css';

export const ProfileError = ({ guildId }: { guildId: string }) => (
  <main className={styles.error}>
    <div className={styles.header}>
      <Heading variant="heading-xl/semibold">{intl.string(t.GUILD_PROFILE_SETTINGS_LOAD_ERROR_TITLE)}</Heading>
      <Text variant="body-md/normal">{intl.string(t.GUILD_PROFILE_SETTINGS_LOAD_ERROR_DESCRIPTION)}</Text>
    </div>

    <Button
      variant="primary"
      text={intl.string(t.GUILD_PROFILE_SETTINGS_LOAD_ERROR_CTA_LABEL)}
      onClick={() => void client.joining.loadProfile(guildId, { force: true })}
    />
  </main>
);
