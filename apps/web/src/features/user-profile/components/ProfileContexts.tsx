import {
  MessageMarkdownRendererContext,
  MessageResolversContext,
  renderMessageMarkdown,
  UserProfileActionsContext,
} from 'discord-mana';
import { useMemo, type ReactNode } from 'react';
import { useProfileActions } from '@/features/user-profile/hooks/useProfileActions';
import { createResolvers } from '@/shared/lib/resolvers';

interface ProfileContextsProps {
  guildId: string | null;
  children: ReactNode;
}

/** So that profiles look and work the same wherever they're opened. */
export const ProfileContexts = ({ guildId, children }: ProfileContextsProps) => {
  const actions = useProfileActions();
  const resolvers = useMemo(() => createResolvers(guildId), [guildId]);

  return (
    <MessageResolversContext.Provider value={resolvers}>
      <MessageMarkdownRendererContext.Provider value={renderMessageMarkdown}>
        <UserProfileActionsContext.Provider value={actions}>{children}</UserProfileActionsContext.Provider>
      </MessageMarkdownRendererContext.Provider>
    </MessageResolversContext.Provider>
  );
};
