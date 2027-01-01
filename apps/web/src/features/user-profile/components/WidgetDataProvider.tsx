import { ProfileWidgetDataContext } from 'discord-mana';
import { useMemo, type ReactNode } from 'react';
import { useWidgetData } from '@/features/user-profile/hooks/useWidgetData';

interface WidgetDataProviderProps {
  userId: string;
  children: ReactNode;
}

/** For someone's widgets outside of their profile, which gives them their data itself. */
export const WidgetDataProvider = ({ userId, children }: WidgetDataProviderProps) => {
  const { widgetGames: games, widgetApplications: applications } = useWidgetData(userId);
  const data = useMemo(() => ({ games, applications }), [games, applications]);

  return <ProfileWidgetDataContext.Provider value={data}>{children}</ProfileWidgetDataContext.Provider>;
};
