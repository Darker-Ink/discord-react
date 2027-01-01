import { intl, t } from '@discord/i18n';
import { FieldSet, Spinner, Text } from 'discord-mana';
import { GameDataProvider } from '@/features/profile-widgets/components/games/GameDataProvider';
import { useTopGames } from '@/features/server-settings/pages/profile/hooks/useTopGames';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import type { ProfileSectionProps } from '@/features/server-settings/pages/profile/lib/sectionProps';
import { GameSelect } from './GameSelect';
import { GameTile } from './GameTile';
import styles from './GamesSection.module.css';

export const GamesSection = ({ profile, values, disabled }: ProfileSectionProps) => {
  const gameIds = values.game_application_ids;
  const topIds = useTopGames(profile.id);
  const suggestedIds = topIds?.filter((id) => !gameIds.includes(id)) ?? [];

  const change = (ids: string[]) => profileDraft.change({ game_application_ids: ids });

  return (
    <FieldSet
      label={intl.string(t.GUILD_PROFILE_SETTINGS_GAMES_TITLE)}
      description={intl.string(t.GUILD_PROFILE_SETTINGS_GAMES_DESCRIPTION)}
    >
      <GameSelect gameIds={gameIds} disabled={disabled} onChange={change} />

      <GameDataProvider gameIds={[...gameIds, ...suggestedIds]}>
        {gameIds.length > 0 && (
          <div className={styles.games}>
            {gameIds.map((id) => (
              <GameTile
                key={id}
                gameId={id}
                isSelected
                disabled={disabled}
                onClick={() => change(gameIds.filter((other) => other !== id))}
              />
            ))}
          </div>
        )}

        {!topIds && <Spinner />}

        {suggestedIds.length > 0 && (
          <>
            <div className={styles.separator} />

            <div className={styles.suggestions}>
              <Text variant="body-xs/semibold" color="text-muted">
                {intl.string(t.GUILD_PROFILE_SETTINGS_GAMES_SUGGESTED_GAMES_TITLE)}
              </Text>

              <div className={styles.games}>
                {suggestedIds.map((id) => (
                  <GameTile key={id} gameId={id} disabled={disabled} onClick={() => change([...gameIds, id])} />
                ))}
              </div>
            </div>
          </>
        )}
      </GameDataProvider>
    </FieldSet>
  );
};
