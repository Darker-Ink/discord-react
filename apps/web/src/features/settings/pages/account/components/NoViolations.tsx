import { intl, t } from '@discord/i18n';
import { Heading, Text, TrophyIcon } from 'discord-mana';
import stars from '@/features/settings/pages/account/assets/trophy-stars.svg';
import styles from './NoViolations.module.css';

export const NoActiveViolations = () => (
  <div className={styles.empty}>
    <div className={styles.picture}>
      <div className={styles.circle}>
        <TrophyIcon size="md" color="currentColor" className={styles.trophy} />
      </div>

      <img className={styles.stars} src={stars} alt="" />
    </div>

    <Heading variant="heading-sm/semibold">{intl.string(t.SAFETY_HUB_VIOLATIONS_CONTAINER_EMPTY_STATE_ACTIVE)}</Heading>
    <Text variant="body-xs/normal">{intl.string(t.SAFETY_HUB_VIOLATIONS_CONTAINER_EMPTY_STATE_SUBTEXT_ACTIVE)}</Text>
  </div>
);

export const NoExpiredViolations = () => (
  <div className={styles.empty}>
    <Text variant="body-xs/normal">{intl.string(t.SAFETY_HUB_VIOLATIONS_CONTAINER_EMPTY_STATE_EXPIRED)}</Text>
  </div>
);
