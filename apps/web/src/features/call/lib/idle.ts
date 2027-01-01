import { createContext, useContext } from 'react';
import type { Idle } from '@/features/call/hooks/useIdle';

/** Whether the mouse hasn't moved over the call for a while, so what isn't a video can go. */
export const IdleContext = createContext(false);

IdleContext.displayName = 'IdleContext';

export const useIsIdle = () => useContext(IdleContext);

/** Keeps the buttons of a call there while something is open. */
export const HoldContext = createContext<Idle['hold']>(() => () => undefined);

HoldContext.displayName = 'HoldContext';
