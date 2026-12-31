import { MessageResolversContext, useMessageResolvers, type MessageResolvers } from 'discord-mana';
import { useMemo, type ReactNode } from 'react';

interface ResolversProviderProps {
  resolvers: MessageResolvers;
  children: ReactNode;
}

/** Adds to the resolvers from around it. The emoji artwork comes from there. */
export const ResolversProvider = ({ resolvers, children }: ResolversProviderProps) => {
  const outer = useMessageResolvers();
  const value = useMemo(() => ({ ...outer, ...resolvers }), [outer, resolvers]);

  return <MessageResolversContext.Provider value={value}>{children}</MessageResolversContext.Provider>;
};
