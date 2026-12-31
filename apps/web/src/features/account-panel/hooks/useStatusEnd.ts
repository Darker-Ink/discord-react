import { useClientStore } from '@/shared/hooks/useClientStore';
import { formatStatusEnd } from '@/features/account-panel/lib/statusOptions';

/** Until when the user's status stays, as text. */
export const useStatusEnd = () => {
  const expiresAt = useClientStore('userSettings', ({ settings }) => settings?.status?.statusExpiresAtMs ?? 0n);

  return formatStatusEnd(Number(expiresAt));
};
