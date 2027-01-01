import { use, useEffect, type ReactNode } from 'react';
import { HoldContext } from '@/features/call/lib/idle';

/** Around what opens from a button of a call, so that the button stays as long as it's open. */
export const HeldPopout = ({ children }: { children: ReactNode }) => {
  const hold = use(HoldContext);

  useEffect(() => hold(), [hold]);

  return children;
};
