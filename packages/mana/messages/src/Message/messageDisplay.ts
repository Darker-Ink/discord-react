import { createContext, useContext } from 'react';

/**
 * The chat's message display setting (Appearance > Message Display): `true` draws every message below it like
 * the client's compact display. A message's own `compact` prop takes precedence.
 */
export const MessageDisplayCompactContext = createContext(false);

MessageDisplayCompactContext.displayName = 'MessageDisplayCompactContext';

export const useMessageDisplayCompact = (compact?: boolean) => {
  const listCompact = useContext(MessageDisplayCompactContext);
  return compact ?? listCompact;
};

/** Shows small avatars and role icons in the compact display, which leaves them out by default. */
export const CompactAvatarsContext = createContext(false);

CompactAvatarsContext.displayName = 'CompactAvatarsContext';
