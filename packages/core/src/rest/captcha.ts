import type { APIErrorBody } from './apiError';

export interface CaptchaChallenge {
  service: string;
  siteKey: string | null;
  sessionId?: string;

  /** Has to be passed to the captcha when it's there. */
  data?: string;

  token?: string;
  invisible: boolean;
}

/** Shows the challenge to the user. Resolves with their solution, or null when they close it. */
export type CaptchaHandler = (challenge: CaptchaChallenge) => Promise<string | null>;

/** Null when the error isn't a captcha. */
export const getCaptchaChallenge = (status: number, body: APIErrorBody): CaptchaChallenge | null => {
  if (status !== 400 || !('captcha_key' in body)) {
    return null;
  }

  return {
    service: String(body.captcha_service ?? 'hcaptcha'),
    siteKey: (body.captcha_sitekey as string | null | undefined) ?? null,
    sessionId: body.captcha_session_id as string | undefined,
    data: body.captcha_rqdata as string | undefined,
    token: body.captcha_rqtoken as string | undefined,
    invisible: body.should_serve_invisible === true,
  };
};

export const getCaptchaHeaders = (challenge: CaptchaChallenge, solution: string): Record<string, string> => ({
  'X-Captcha-Key': solution,
  ...(challenge.sessionId && { 'X-Captcha-Session-Id': challenge.sessionId }),
  ...(challenge.token && { 'X-Captcha-Rqtoken': challenge.token }),
});
