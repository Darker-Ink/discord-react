import type { User } from '@core/types';

/** `premium_type` of an account. Classic is what Nitro was at first, some people still have it. */
export const NitroType = {
  None: 0,
  Classic: 1,
  Nitro: 2,
  Basic: 3,
} as const;

export const hasNitro = (user: User | null) => (user?.premium_type ?? NitroType.None) !== NitroType.None;

/** The most characters a message can have. */
export const getMessageLimit = (user: User | null) => (user?.premium_type === NitroType.Nitro ? 4000 : 2000);
