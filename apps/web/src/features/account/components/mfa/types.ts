import type { MfaChallenge, MfaMethodType } from '@/features/account/lib/mfa';
import type { MfaAnswer } from '@discord-react/core';

/** `backup` warns first, `backupCode` asks for the code. */
export type MfaStepId = MfaMethodType | 'list' | 'backupCode';

export interface MfaStepProps {
  challenge: MfaChallenge;
  onAnswer: (answer: MfaAnswer) => Promise<unknown>;
  onStepChange: (step: MfaStepId) => void;
  onClose: () => void;
  isEmbedded: boolean;

  /** The step has stopped moving, so a field can take the focus. */
  isReady: boolean;
}
