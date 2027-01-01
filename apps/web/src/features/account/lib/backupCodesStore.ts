import type { BackupCode } from '@discord/core';
import { createStore } from 'zustand/vanilla';

interface BackupCodesState {
  /** Only while they're on the screen. */
  codes: BackupCode[];

  /** What new ones can be made with: the key that was mailed, and what goes with it. */
  proof: BackupCodesProof | null;
}

export interface BackupCodesProof {
  key: string;
  regenerateNonce: string;
}

export const backupCodesStore = createStore<BackupCodesState>(() => ({ codes: [], proof: null }));

export const showBackupCodes = (codes: BackupCode[], proof: BackupCodesProof | null = null) => {
  backupCodesStore.setState({ codes: codes.toSorted((a, b) => a.code.localeCompare(b.code)), proof });
};

export const forgetBackupCodes = () => backupCodesStore.setState({ codes: [], proof: null });
