import { useEffect } from 'react';
import { client } from '@/shared/lib/client';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** What a gift link gives. Links that don't work aren't asked for again. */
export const useGift = (code: string) => {
  useEffect(() => {
    if (!client.stores.gifts.getState().gifts[code]) {
      void client.gifts.load(code);
    }
  }, [code]);

  return useClientStore('gifts', (state) => state.gifts[code]);
};
