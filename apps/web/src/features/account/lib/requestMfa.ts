import { defineModal } from '@/features/modals';
import { MfaCancelledError, type MfaChallenge } from './mfa';

export const mfaModal = defineModal(() =>
  import('@/features/account/components/mfa/MfaModal').then((module) => module.MfaModal),
);

/**
 * Asks for another check before something important, and gives the token to send the request again with (in the
 * `X-Discord-MFA-Authorization` header). Rejects with a `MfaCancelledError` when it's closed.
 */
export const requestMfa = (challenge: MfaChallenge) =>
  new Promise<string>((resolve, reject) => {
    mfaModal
      .open({ challenge, onToken: resolve }, { onCloseCallback: () => reject(new MfaCancelledError()) })
      .catch(reject);
  });
