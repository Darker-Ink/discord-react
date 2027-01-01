import { intl, t } from '@discord/i18n';
import { Clickable, Text, type TextVariant } from 'discord-mana';
import styles from './ReviewApplicationsLink.module.css';

interface ReviewApplicationsLinkProps {
  textVariant: TextVariant;
  onClick: () => void;
}

/** In the dialogs about applications that still wait for an answer. */
export const ReviewApplicationsLink = ({ textVariant, onClick }: ReviewApplicationsLinkProps) => (
  <Clickable className={styles.link} onClick={onClick}>
    <Text variant={textVariant} color="text-link">
      {intl.string(t.GUILD_SETTINGS_MEMBER_VERIFICATION_APPLICATIONS_TITLE)}
    </Text>
  </Clickable>
);
