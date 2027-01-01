import { intl, t } from '@discord/i18n';
import { BoostGemIcon, Heading, HeartIcon, ShieldUserIcon, Text } from 'discord-mana';
import badge from '@/features/boosts/assets/booster-badge.svg';
import styles from './BoosterPerks.module.css';

const ICON = { size: 'custom', width: 42, height: 42, color: 'currentColor', className: styles.icon } as const;

const PERKS = [
  {
    icon: <BoostGemIcon {...ICON} />,
    text: t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_BOOSTER_RECOGNITION_MEMBER_LIST_ICON,
  },
  {
    icon: <img className={styles.icon} src={badge} alt="" />,
    text: t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_BOOSTER_RECOGNITION_PROFILE_BADGE,
  },
  {
    icon: <ShieldUserIcon {...ICON} />,
    text: t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_BOOSTER_RECOGNITION_BOOSTER_ROLE,
  },
  {
    icon: <HeartIcon {...ICON} />,
    text: t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_BOOSTER_RECOGNITION_COMMUNITY_SUPPORT,
  },
];

/** What someone who boosts a server gets for it. */
export const BoosterPerks = () => (
  <div className={styles.perks}>
    <Heading variant="heading-xl/medium">
      {intl.string(t.BOOSTING_MARKETING_REDESIGN_EXPERIMENT_BOOSTER_RECOGNITION_HEADING)}
    </Heading>

    <div className={styles.cards}>
      {PERKS.map(({ icon, text }, index) => (
        <div key={index} className={styles.card}>
          {icon}

          <Text variant="body-sm/medium" color="text-muted" className={styles.text}>
            {intl.string(text)}
          </Text>
        </div>
      ))}
    </div>
  </div>
);
