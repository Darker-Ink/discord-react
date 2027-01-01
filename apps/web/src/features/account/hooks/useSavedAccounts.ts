import { useEffect } from 'react';
import { useStore } from 'zustand';
import { accounts } from '@/shared/lib/accounts';

/** The accounts of this device. Finds out which of them have to log in again. */
export const useSavedAccounts = () => {
  useEffect(() => void accounts.check(), []);

  return useStore(accounts.store);
};
