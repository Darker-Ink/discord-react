import { useState } from 'react';
import { intl, t } from '@discord-react/intl';
import { ModalRoot, type ModalRenderProps } from 'discord-mana';
import { ClaimForm } from './ClaimForm';
import { ConfirmationSent } from './ConfirmationSent';

/** Gives an account that was made without an email a way to log in again. */
export const ClaimAccountModal = ({ transitionState, onClose }: ModalRenderProps) => {
  const [claimedEmail, setClaimedEmail] = useState<string>();

  return (
    <ModalRoot transitionState={transitionState} aria-label={intl.string(t.FINISH_SIGNING_UP)}>
      {claimedEmail === undefined ? (
        <ClaimForm onClaimed={setClaimedEmail} onClose={onClose} />
      ) : (
        <ConfirmationSent email={claimedEmail} onClose={onClose} />
      )}
    </ModalRoot>
  );
};
