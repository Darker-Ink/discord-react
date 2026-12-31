import { InlineNotice } from 'discord-mana';
import { useEffect, useState } from 'react';
import { tokenStorage } from '@/features/auth/lib/tokenStorage';
import { useClientStore } from '@/shared/hooks/useClientStore';

const useIsPersistent = () => {
  const [isPersistent, setIsPersistent] = useState(true);

  useEffect(() => {
    void tokenStorage.isPersistent().then(setIsPersistent);
  }, []);

  return isPersistent;
};

/** Why the user has to log in, and whether they'll have to again. */
export const SessionNotices = () => {
  const wasEnded = useClientStore('session', ({ logoutReason }) => logoutReason === 'invalid-token');
  const isPersistent = useIsPersistent();

  return (
    <>
      {wasEnded && <InlineNotice type="info" role="status" message="Discord ended your session. Log in again." />}

      {!isPersistent && (
        <InlineNotice
          type="warning"
          message="There's no keyring on this system to keep your login safe, so you'll be logged out when the app closes."
        />
      )}
    </>
  );
};
