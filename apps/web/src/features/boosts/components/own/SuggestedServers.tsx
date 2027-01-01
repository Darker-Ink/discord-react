import { intl, t } from '@discord/i18n';
import { BoostGemIcon, Button, Heading } from 'discord-mana';
import { boostServer } from '@/features/boosts/lib/boostServer';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { ServerSummary } from './ServerSummary';
import styles from './SuggestedServers.module.css';

const COUNT = 3;

/** A few of the user's servers that they could boost. */
export const SuggestedServers = () => {
  const guilds = useClientStore('guilds', (state) => Object.values(state.guilds).slice(0, COUNT));

  return (
    guilds.length > 0 && (
      <div className={styles.suggestions}>
        <Heading variant="heading-sm/semibold">
          {intl.string(t.GUILD_BOOSTING_USER_SETTINGS_RECOMMENDED_SERVERS_HEADING)}
        </Heading>

        <div className={styles.servers}>
          {guilds.map((guild) => (
            <div key={guild.id} className={styles.card}>
              <ServerSummary guild={guild} />

              <Button
                variant="secondary"
                size="sm"
                icon={BoostGemIcon}
                text={intl.string(t.GUILD_BOOSTING_USER_SETTINGS_BOOST_THIS_SERVER)}
                onClick={() => void boostServer(guild.id)}
              />
            </div>
          ))}
        </div>
      </div>
    )
  );
};
