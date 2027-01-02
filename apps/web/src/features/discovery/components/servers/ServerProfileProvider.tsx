import { GuildProfileActionsContext } from 'discord-mana';
import { useMemo, type ReactNode } from 'react';
import { visitServer } from '@/features/discovery/lib/enterServer';

interface ServerProfileProviderProps {
  onClose: () => void;
  children: ReactNode;
}

/** What the button in a server's profile does for public servers. Joining starts with looking around. */
export const ServerProfileProvider = ({ onClose, children }: ServerProfileProviderProps) => {
  const actions = useMemo(() => {
    const visit = (guildId: string) => {
      onClose();

      return visitServer(guildId);
    };

    return { onGoToGuild: visit, onJoinGuild: visit };
  }, [onClose]);

  return <GuildProfileActionsContext.Provider value={actions}>{children}</GuildProfileActionsContext.Provider>;
};
