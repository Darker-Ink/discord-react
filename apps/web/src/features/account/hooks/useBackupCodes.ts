import { useStore } from 'zustand';
import { backupCodesStore } from '@/features/account/lib/backupCodesStore';

/** Empty until the user asked to see them. */
export const useBackupCodes = () => useStore(backupCodesStore, ({ codes }) => codes);
