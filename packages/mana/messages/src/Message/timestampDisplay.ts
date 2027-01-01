import { createContext, useContext } from 'react';

export interface MessageTimestampDisplay {
  hasSeconds: boolean;

  /** Also next to messages that only show it while the mouse is on them. */
  isAlwaysShown: boolean;
}

/** How the times of all messages below it look. Discord has no setting for it. */
export const MessageTimestampContext = createContext<MessageTimestampDisplay>({
  hasSeconds: false,
  isAlwaysShown: false,
});

MessageTimestampContext.displayName = 'MessageTimestampContext';

export const useMessageTimestampDisplay = () => useContext(MessageTimestampContext);
