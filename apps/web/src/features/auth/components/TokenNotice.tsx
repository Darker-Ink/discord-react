import { InlineNotice } from 'discord-mana';
import { useEffect, useState } from 'react';
import { tokenStorage } from '@/features/auth/lib/tokenStorage';

const useIsPersistent = () => {
  const [isPersistent, setIsPersistent] = useState(true);

  useEffect(() => {
    void tokenStorage.isPersistent().then(setIsPersistent);
  }, []);

  return isPersistent;
};

/** Says that the user has to log in again next time. */
export const TokenNotice = () => {
  const isPersistent = useIsPersistent();

  return (
    !isPersistent && (
      <InlineNotice
        type="warning"
        message="There's no keyring on this system to keep your login safe, so you'll be logged out when the app closes."
      />
    )
  );
};
