import { intl, t } from '@discord/i18n';
import { Heading, Text } from 'discord-mana';
import sparkle from '@/features/nitro/assets/sparkle.svg';
import { GiveNitroButton } from '@/features/nitro/components/GiveNitroButton';
import { usePlanPrice } from '@/features/nitro/hooks/usePlanPrice';
import { GetNitroButton } from './GetNitroButton';
import styles from './NitroHero.module.css';

const SPARKLES = ['first', 'second', 'third', 'fourth'] as const;

/** The big picture on top of the page. */
export const NitroHero = () => {
  const price = usePlanPrice('basic');

  return (
    <div className={styles.hero}>
      <div className={styles.details}>
        <Heading variant="display-md" color="text-overlay-light">
          {intl.string(t.PREMIUM_MARKETING_HERO_HEADER_TITLE_V3)}
        </Heading>

        <Text variant="body-lg/normal" color="text-overlay-light" className={styles.text}>
          {intl.format(t.PREMIUM_MARKETING_HERO_HEADER_DESCRIPTION, { cheapestMonthlyPrice: price ?? '' })}
        </Text>

        <div className={styles.actions}>
          <GetNitroButton hasIcon className={styles.button} />
          <GiveNitroButton className={styles.button} />
        </div>
      </div>

      {SPARKLES.map((name) => (
        <img key={name} className={styles[name]} src={sparkle} alt="" />
      ))}
    </div>
  );
};
