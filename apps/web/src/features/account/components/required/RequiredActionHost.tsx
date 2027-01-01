import { RequiredAction } from '@discord/core';
import { closeModal } from 'discord-mana';
import { useEffect } from 'react';
import { getVerificationWays } from '@/features/account/lib/requiredActions';
import { accountModals } from '@/features/account/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { RequiredActionScreen } from './RequiredActionScreen';

const AGREEMENTS_KEY = 'agreements';

/** Shows what Discord wants from the user before they can go on. */
export const RequiredActionHost = () => {
  const action = useClientStore('account', ({ requiredAction }) => requiredAction);
  const ways = getVerificationWays(action);
  const hasAgreements = action === RequiredAction.AcceptAgreements;

  useEffect(() => {
    if (!hasAgreements) {
      return;
    }

    void accountModals.agreements.open({}, { modalKey: AGREEMENTS_KEY });

    return () => {
      closeModal(AGREEMENTS_KEY);
    };
  }, [hasAgreements]);

  return ways.length > 0 && <RequiredActionScreen ways={ways} />;
};
