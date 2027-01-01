import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import gift from '@/features/nitro/assets/nitro-gift.svg';
import { GiveNitroButton } from '@/features/nitro/components/GiveNitroButton';
import styles from './GiveNitroCard.module.css';

/** An offer to give Nitro to someone. The button goes to Discord's page. */
export const GiveNitroCard = () => (
  <div className={styles.card}>
    <img className={styles.picture} src={gift} alt="" />

    <div className={styles.details}>
      <Heading variant="heading-xl/semibold" className={styles.title}>
        {intl.string(t.PREMIUM_TRIAL_MARKETING_EXPERIMENT_GIFT_HEADING)}
      </Heading>

      <Text variant="body-sm/normal" className={styles.text}>
        {intl.string(t.PREMIUM_TRIAL_MARKETING_EXPERIMENT_GIFT_BODY)}
      </Text>

      <GiveNitroButton className={styles.button} />
    </div>
  </div>
);
