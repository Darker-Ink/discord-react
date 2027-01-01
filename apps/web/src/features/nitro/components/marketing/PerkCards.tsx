import { intl, t } from '@discord/i18n';
import { Heading, isThemeLight, Text, useThemeContext } from 'discord-mana';
import { getPerkCards, getPerkPicture } from '@/features/nitro/lib/perkCards';
import styles from './PerkCards.module.css';

/** Cards with a picture for what Nitro has. */
export const PerkCards = () => {
  const { theme } = useThemeContext();

  return (
    <div className={styles.perks}>
      <Heading variant="heading-xxl/semibold" className={styles.title}>
        {intl.string(t.PREMIUM_MARKETING_PERKS_TITLE)}
      </Heading>

      <div className={styles.cards}>
        {getPerkCards().map(({ name, title, text }) => (
          <div key={name} className={styles.card}>
            <img className={styles[name]} src={getPerkPicture(name, isThemeLight(theme))} alt="" />

            <div>
              <Heading variant="heading-lg/semibold" className={styles.name}>
                {title}
              </Heading>

              <Text variant="body-sm/normal" className={styles.text}>
                {text}
              </Text>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
