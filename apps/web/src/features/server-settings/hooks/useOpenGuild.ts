import type { Guild } from '@discord/core';
import { createContext, use } from 'react';

export const OpenGuildContext = createContext<Guild | null>(null);

OpenGuildContext.displayName = 'OpenGuildContext';

/** The server whose settings are open. */
export const useOpenGuild = () => {
  const guild = use(OpenGuildContext);

  if (!guild) {
    throw new Error('useOpenGuild is only for the pages of the server settings');
  }

  return guild;
};
