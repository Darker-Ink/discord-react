import { VerificationLayer } from 'discord-mana';
import { useEffect, useRef } from 'react';
import type { VerificationWay } from '@/features/account/lib/requiredActions';
import { accountModals } from '@/features/account/modals';

/** Some accounts have to verify both. Says that the phone is done, then goes on with the email. */
export const useEmailAfterPhone = (ways: VerificationWay[], openEmail: () => void) => {
  const lastWay = useRef(ways[0]);
  const way = ways[0];

  useEffect(() => {
    if (lastWay.current === 'phone' && way === 'email') {
      void accountModals.phoneVerified.open({}, { Layer: VerificationLayer, onCloseCallback: openEmail });
    }

    lastWay.current = way;
    // Only a change of the way counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [way]);
};
