import type { APIError } from './apiError';
import { getCaptchaChallenge, getCaptchaHeaders, type CaptchaHandler } from './captcha';
import { createMfaTokens, getMfaPrompt, MFA_HEADER, type MfaHandler } from './mfa';

/** Per request. Each captcha or two-factor prompt is one. */
const MAX_CHALLENGES = 5;

export interface ChallengeHandlers {
  /** Without it, captchas fail the request. */
  onCaptcha?: CaptchaHandler;

  /** Without it, requests that need another two-factor check fail. */
  onMfa?: MfaHandler;
}

/** Discord may want a captcha or a two-factor check before it does something. */
export const createChallenges = ({ onCaptcha, onMfa }: ChallengeHandlers) => {
  const mfaTokens = createMfaTokens();

  return {
    forgetMfa: mfaTokens.clear,

    /** Keeps what one request had to prove. */
    start: () => {
      let count = 0;
      let captchaHeaders: Record<string, string> = {};
      let mfaHeaders: Record<string, string> = {};

      const solveCaptcha = async ({ status, body }: APIError) => {
        const challenge = getCaptchaChallenge(status, body);
        const solution = challenge && (await onCaptcha?.(challenge));

        if (challenge && solution) {
          captchaHeaders = getCaptchaHeaders(challenge, solution);
        }

        return Boolean(solution);
      };

      const verify = async (error: APIError) => {
        const prompt = getMfaPrompt(error);

        if (!prompt || !onMfa) {
          return false;
        }

        // Discord didn't take the last token if this request already had one.
        const known = MFA_HEADER in mfaHeaders ? null : mfaTokens.get();

        if (!known) {
          mfaTokens.set(await onMfa(prompt));
        }

        mfaHeaders = { [MFA_HEADER]: mfaTokens.get() ?? '' };

        return true;
      };

      return {
        getHeaders: () => ({ ...captchaHeaders, ...mfaHeaders }),

        /** True when the error was about a challenge and the request can go out again with the answer. */
        answer: async (error: APIError) => {
          count += 1;

          return count <= MAX_CHALLENGES && ((await solveCaptcha(error)) || (await verify(error)));
        },
      };
    },
  };
};
