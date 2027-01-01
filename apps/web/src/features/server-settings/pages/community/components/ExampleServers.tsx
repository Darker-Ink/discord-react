import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Text } from 'discord-mana';
import house from '@/features/server-settings/pages/community/assets/community-house.svg';
import sparkles from '@/features/server-settings/pages/community/assets/community-sparkles.svg';
import { EXAMPLE_SERVERS } from '@/features/server-settings/pages/community/lib/exampleServers';
import styles from './ExampleServers.module.css';

/** A house with the names of communities around it. */
export const ExampleServers = () => (
  <div className={styles.banner}>
    <div role="group" aria-label={intl.string(t.GUILD_SETTINGS_COMMUNITY_INTRO_EXAMPLES_LABEL)}>
      {EXAMPLE_SERVERS.map(({ name, icon, side, x, y, isFaded }) => (
        <div
          key={name}
          className={clsx(styles.server, isFaded && styles.faded)}
          style={{ [side]: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
        >
          <div className={styles.icon}>
            <img src={icon} alt="" width={24} height={24} />
          </div>

          <Text tag="div" variant="body-xs/semibold" color="text-strong">
            {name}
          </Text>
        </div>
      ))}
    </div>

    <img className={styles.house} src={house} alt="" width={256} />
    <img className={styles.sparkles} src={sparkles} alt="" />
  </div>
);
