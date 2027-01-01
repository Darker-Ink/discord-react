import { intl, t } from '@discord/i18n';
import { Spinner, Text } from 'discord-mana';
import { useSocialGames } from '@/features/settings/pages/messaging-permissions/hooks/useSocialGames';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './NoConnectedGames.module.css';

const CONNECTIONS_ARTICLE = '27893392334359';

export const NoConnectedGames = () => {
  if (useSocialGames().isLoading) {
    return <Spinner />;
  }

  return (
    <div className={styles.container}>
      <Text variant="body-md/medium" color="text-strong">
        {intl.string(t.NO_GAMES_CONNECTED)}
      </Text>

      <Text variant="body-sm/normal" color="text-muted">
        {intl.format(t.WANT_TO_CONNECT_A_GAME, { helpdeskArticle: helpArticle(CONNECTIONS_ARTICLE) })}
      </Text>
    </div>
  );
};
