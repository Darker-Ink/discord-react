import { createContext, useContext } from 'react';

/** Whether the mouse didn't move for a while, so only the videos are shown. */
export const IdleContext = createContext(false);

IdleContext.displayName = 'CallIdleContext';

export const useIsIdle = () => useContext(IdleContext);
