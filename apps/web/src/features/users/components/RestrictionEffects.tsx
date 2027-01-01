import { intl } from '@discord/i18n';
import { Text } from 'discord-mana';
import { RESTRICTIONS, type Restriction } from '@/features/users/lib/restrictions';
import styles from './RestrictionEffects.module.css';

export const RestrictionEffects = ({ restriction }: { restriction: Restriction }) => (
  <ul>
    {RESTRICTIONS[restriction].effects.map(({ icon: Icon, title, description }, index) => (
      <li key={index} className={styles.effect}>
        <Icon size="md" color="currentColor" className={styles.icon} />

        <div className={styles.text}>
          <Text variant="body-md/semibold" color="text-strong">
            {intl.string(title)}
          </Text>

          <Text variant="body-xs/medium" color="text-subtle">
            {intl.string(description)}
          </Text>
        </div>
      </li>
    ))}
  </ul>
);
