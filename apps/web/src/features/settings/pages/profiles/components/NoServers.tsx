import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import artwork from '@/features/settings/pages/profiles/assets/no-servers.svg';
import styles from './NoServers.module.css';

export const NoServers = () => (
  <div className={styles.container}>
    <img className={styles.artwork} src={artwork} alt="" />
    <Heading variant="heading-lg/semibold">{intl.string(t.USER_SETTINGS_NO_GUILDS_TITLE)}</Heading>
    <Text variant="body-md/normal">{intl.string(t.USER_SETTINGS_NO_GUILDS_DESCRIPTION)}</Text>
  </div>
);
