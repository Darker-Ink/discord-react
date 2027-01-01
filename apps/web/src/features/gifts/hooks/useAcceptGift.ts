import type { GiftCode } from '@discord/core';
import { useState } from 'react';
import { isWrapped, type AcceptStep } from '@/features/gifts/lib/acceptText';
import { client } from '@/shared/lib/client';
import { useClientStore } from '@/shared/hooks/useClientStore';

const getStep = (gift: GiftCode, isOpen: boolean, isAccepted: boolean, error: unknown): AcceptStep => {
  if (error) {
    return 'error';
  }

  if (isAccepted) {
    return 'success';
  }

  return isWrapped(gift) && !isOpen ? 'open' : 'confirm';
};

/** The way from a closed gift to one that the user has. `next` does what the button of each step is for. */
export const useAcceptGift = (gift: GiftCode, channelId: string | undefined, onDone: () => void) => {
  const [isOpen, setOpen] = useState(false);
  const [isAccepted, setAccepted] = useState(false);
  const [error, setError] = useState<unknown>();

  const isPending = useClientStore('gifts', (state) => state.acceptingCodes.includes(gift.code));
  const step = getStep(gift, isOpen, isAccepted, error);

  const accept = async () => {
    try {
      await client.gifts.accept(gift.code, channelId);
      setAccepted(true);
    } catch (reason) {
      setError(reason);
    }
  };

  const next = () => {
    if (step === 'open') {
      setOpen(true);
    } else if (step === 'confirm') {
      void accept();
    } else {
      onDone();
    }
  };

  return { step, error, isPending, next };
};
