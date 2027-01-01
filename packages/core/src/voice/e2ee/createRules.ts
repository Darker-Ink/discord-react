import { VoiceCloseCode, VoiceOpcode } from '@core/constants';
import type { EncryptionSetup } from './types';

/** After this many in a row, only a new connection helps. */
const MAX_INVALID_MESSAGES = 5;

/** When the encryption of a connection can't go on. */
export const createEncryptionRules = ({ isOptional, send, onFail }: EncryptionSetup) => {
  let invalidMessages = 0;

  return {
    /** Nobody can talk a call out of its encryption. Returns whether the version is fine. */
    isAllowed: (version: number, isStart: boolean) => {
      const allowed = version > 0 || (isStart && isOptional());

      if (!allowed) {
        onFail(VoiceCloseCode.DowngradeRefused);
      }

      return allowed;
    },

    resetInvalid: () => {
      invalidMessages = 0;
    },

    /** Returns whether to try again. */
    reportInvalid: (transitionId: number) => {
      invalidMessages += 1;

      if (invalidMessages >= MAX_INVALID_MESSAGES) {
        invalidMessages = 0;
        onFail(VoiceCloseCode.RepeatedInvalidMessages);

        return false;
      }

      send(VoiceOpcode.InvalidCommitWelcome, { transition_id: transitionId });

      return true;
    },
  };
};
