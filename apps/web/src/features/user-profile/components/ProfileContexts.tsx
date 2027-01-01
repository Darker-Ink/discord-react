import {
  MessageMarkdownRendererContext,
  renderMessageMarkdown,
  UserProfileActionsContext,
  type APIProfileUser,
} from 'discord-mana';
import { useMemo, type ReactNode } from 'react';
import { useProfileActions } from '@/features/user-profile/hooks/useProfileActions';
import { ResolversProvider } from '@/shared/components/ResolversProvider';
import { createResolvers } from '@/shared/lib/resolvers';

interface ProfileContextsProps {
  /** Whose profile it is. */
  user: APIProfileUser;

  guildId: string | null;
  children: ReactNode;
}

/** So that profiles look and work the same wherever they're opened. */
export const ProfileContexts = ({ user, guildId, children }: ProfileContextsProps) => {
  const actions = useProfileActions(user, guildId);
  const resolvers = useMemo(() => createResolvers(guildId), [guildId]);

  return (
    <ResolversProvider resolvers={resolvers}>
      <MessageMarkdownRendererContext.Provider value={renderMessageMarkdown}>
        <UserProfileActionsContext.Provider value={actions}>{children}</UserProfileActionsContext.Provider>
      </MessageMarkdownRendererContext.Provider>
    </ResolversProvider>
  );
};
