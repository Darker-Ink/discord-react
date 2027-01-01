import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import styles from './PrivacyNote.module.css';

export const PrivacyNote = () => (
  <div className={styles.note}>
    <Heading className={styles.text} variant="heading-xs/medium" color="text-default">
      {intl.format(t.ONBOARDING_COVER_PRIVACY_POLICY, { privacyLink: DiscordURL.Privacy })}
    </Heading>
  </div>
);
