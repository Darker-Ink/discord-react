import { ProfileWidgetDataContext, type ProfileWidgetDataProps } from 'discord-mana';
import { useMemo, type ReactNode } from 'react';
import { useGames } from '@/features/profile-widgets/hooks/useGames';

interface GameDataProviderProps {
  gameIds: string[];
  children: ReactNode;
}

/** Gives games to the covers in it, which only know their ids. */
export const GameDataProvider = ({ gameIds, children }: GameDataProviderProps) => {
  const games = useGames(gameIds);

  const data = useMemo(() => {
    const byId = Object.fromEntries(gameIds.map((id, index) => [id, games[index]]));

    return { games: byId as ProfileWidgetDataProps['widgetGames'] };
  }, [gameIds, games]);

  return <ProfileWidgetDataContext.Provider value={data}>{children}</ProfileWidgetDataContext.Provider>;
};
